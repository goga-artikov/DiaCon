import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import { Comment, Comments } from '../../libs/dto/comment/comment';
import { CommentInput, CommentsInquiry } from '../../libs/dto/comment/comment.input';
import { CommentUpdate } from '../../libs/dto/comment/comment.update';
import { Direction, Message } from '../../libs/enums/common.enum';
import { CommentGroup, CommentStatus } from '../../libs/enums/comment.enum';
import { T } from '../../libs/types/common';
import { lookupMember } from '../../libs/config';
import { MemberService } from '../member/member.service';
import { ClinicService } from '../clinic/clinic.service';
import { BoardArticleService } from '../board-article/board-article.service';

@Injectable()
export class CommentService {
	constructor(
		@InjectModel('Comment') private readonly commentModel: Model<Comment>,
		private readonly memberService: MemberService,
		private readonly clinicService: ClinicService,
		private readonly boardArticleService: BoardArticleService,
	) {}

	public async createComment(memberId: ObjectId, input: CommentInput): Promise<Comment> {
		input.memberId = memberId;
		await this.validateRating(input);

		let result: Comment = null;
		try {
			result = await this.commentModel.create(input);
		} catch (err) {
			console.log('Error, Service.model:', err.message);
			throw new BadRequestException(err.code === 11000 ? Message.ALREADY_REVIEWED : Message.CREATE_FAILED);
		}

		if (!result) throw new InternalServerErrorException(Message.CREATE_FAILED);
		await this.commentStatsModifier(result.commentGroup, result.commentRefId, 1);

		return result;
	}

	private async validateRating(input: CommentInput): Promise<void> {
		const { commentGroup, commentRating, commentRefId } = input;
		if (commentGroup !== CommentGroup.CLINIC) {
			if (commentRating) throw new BadRequestException(Message.RATING_ONLY_FOR_CLINIC);
			return;
		}

		if (!commentRating) throw new BadRequestException(Message.RATING_REQUIRED);
		const clinic = await this.clinicService.findActiveClinic(commentRefId);
		if (!clinic) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
	}

	public async updateComment(memberId: ObjectId, input: CommentUpdate): Promise<Comment> {
		const { _id, commentStatus, commentRating } = input;
		const search: T = { _id: _id, memberId: memberId, commentStatus: CommentStatus.ACTIVE };
		if (commentRating) search.commentGroup = CommentGroup.CLINIC;

		const result = await this.commentModel.findOneAndUpdate(search, input, { new: true }).exec();
		if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);

		if (commentStatus === CommentStatus.DELETE) {
			await this.commentStatsModifier(result.commentGroup, result.commentRefId, -1);
		} else if (commentRating) {
			await this.refreshClinicRating(result.commentRefId);
		}

		return result;
	}

	public async getComments(memberId: ObjectId, input: CommentsInquiry): Promise<Comments> {
		const { commentRefId } = input.search;
		const match: T = { commentRefId: commentRefId, commentStatus: CommentStatus.ACTIVE };
		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC };

		const result: Comments[] = await this.commentModel
			.aggregate([
				{ $match: match },
				{ $sort: sort },
				{
					$facet: {
						list: [
							{ $skip: (input.page - 1) * input.limit },
							{ $limit: input.limit },
							lookupMember,
							{ $unwind: '$memberData' },
						],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();
		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		return result[0];
	}

	/** ADMIN **/

	public async removeCommentByAdmin(input: ObjectId): Promise<Comment> {
		const result = await this.commentModel.findByIdAndDelete(input).exec();
		if (!result) throw new InternalServerErrorException(Message.REMOVE_FAILED);

		if (result.commentStatus === CommentStatus.ACTIVE) {
			await this.commentStatsModifier(result.commentGroup, result.commentRefId, -1);
		}

		return result;
	}

	private async commentStatsModifier(commentGroup: CommentGroup, commentRefId: ObjectId, modifier: number): Promise<void> {
		switch (commentGroup) {
			case CommentGroup.CLINIC:
				await this.clinicService.clinicStatsEditor({ _id: commentRefId, targetKey: 'clinicComments', modifier });
				await this.refreshClinicRating(commentRefId);
				break;
			case CommentGroup.ARTICLE:
				await this.boardArticleService.boardArticleStatsEditor({
					_id: commentRefId,
					targetKey: 'articleComments',
					modifier,
				});
				break;
			case CommentGroup.MEMBER:
				await this.memberService.memberStatsEditor({ _id: commentRefId, targetKey: 'memberComments', modifier });
				break;
		}
	}

	private async refreshClinicRating(clinicId: ObjectId): Promise<void> {
		const match: T = {
			commentGroup: CommentGroup.CLINIC,
			commentRefId: clinicId,
			commentStatus: CommentStatus.ACTIVE,
		};
		const result = await this.commentModel
			.aggregate([{ $match: match }, { $group: { _id: null, average: { $avg: '$commentRating' } } }])
			.exec();

		const clinicRating = result.length ? Math.round(result[0].average * 10) / 10 : 0;
		await this.clinicService.updateClinicRating(clinicId, clinicRating);
	}
}
