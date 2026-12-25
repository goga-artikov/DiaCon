import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import moment from 'moment';
import { Clinic, Clinics } from '../../libs/dto/clinic/clinic';
import { AllClinicsInquiry, ClinicInput, ClinicsInquiry, OrdinaryInquiry } from '../../libs/dto/clinic/clinic.input';
import { ClinicUpdate } from '../../libs/dto/clinic/clinic.update';
import { Direction, Message } from '../../libs/enums/common.enum';
import { ClinicStatus } from '../../libs/enums/clinic.enum';
import { ViewGroup } from '../../libs/enums/view.enum';
import { LikeGroup } from '../../libs/enums/like.enum';
import { LikeInput } from '../../libs/dto/like/like.input';
import { StatisticModifier, T } from '../../libs/types/common';
import { lookupAuthMemberLiked } from '../../libs/config';
import { ViewService } from '../view/view.service';
import { LikeService } from '../like/like.service';

@Injectable()
export class ClinicService {
	constructor(
		@InjectModel('Clinic') private readonly clinicModel: Model<Clinic>,
		private readonly viewService: ViewService,
		private readonly likeService: LikeService,
	) {}

	public async getClinic(memberId: ObjectId, clinicId: ObjectId): Promise<Clinic> {
		const targetClinic = await this.findActiveClinic(clinicId);
		if (!targetClinic) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		if (memberId) {
			const viewInput = { memberId: memberId, viewRefId: clinicId, viewGroup: ViewGroup.CLINIC };
			const newView = await this.viewService.recordView(viewInput);
			if (newView) {
				await this.clinicStatsEditor({ _id: clinicId, targetKey: 'clinicViews', modifier: 1 });
				targetClinic.clinicViews++;
			}

			const likeInput = { memberId: memberId, likeRefId: clinicId, likeGroup: LikeGroup.CLINIC };
			targetClinic.meLiked = await this.likeService.checkLikeExistence(likeInput);
		}

		return targetClinic;
	}

	public async findActiveClinic(clinicId: ObjectId): Promise<Clinic | null> {
		const search: T = { _id: clinicId, clinicStatus: ClinicStatus.ACTIVE };
		return await this.clinicModel.findOne(search).lean<Clinic>().exec();
	}

	public async getClinics(memberId: ObjectId, input: ClinicsInquiry): Promise<Clinics> {
		const match: T = { clinicStatus: ClinicStatus.ACTIVE };
		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC };

		this.shapeMatchQuery(match, input);
		console.log('match:', match);

		const result = await this.clinicModel
			.aggregate([
				{ $match: match },
				{ $sort: sort },
				{
					$facet: {
						list: [
							{ $skip: (input.page - 1) * input.limit },
							{ $limit: input.limit },
							lookupAuthMemberLiked(memberId, '$_id'),
						],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();
		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		return result[0];
	}

	private shapeMatchQuery(match: T, input: ClinicsInquiry): void {
		const { locationList, typeList, pricesRange, minRating, text } = input.search;
		if (locationList) match.clinicLocation = { $in: locationList };
		if (typeList) match.clinicType = { $in: typeList };

		if (pricesRange) match.clinicPrice = { $gte: pricesRange.start, $lte: pricesRange.end };
		if (minRating) match.clinicRating = { $gte: minRating };

		if (text) match.clinicTitle = { $regex: new RegExp(text, 'i') };
	}

	public async getFavorites(memberId: ObjectId, input: OrdinaryInquiry): Promise<Clinics> {
		return await this.likeService.getFavoriteClinics(memberId, input);
	}

	public async getVisited(memberId: ObjectId, input: OrdinaryInquiry): Promise<Clinics> {
		return await this.viewService.getVisitedClinics(memberId, input);
	}

	public async likeTargetClinic(memberId: ObjectId, likeRefId: ObjectId): Promise<Clinic> {
		const target = await this.findActiveClinic(likeRefId);
		if (!target) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		const input: LikeInput = {
			memberId: memberId,
			likeRefId: likeRefId,
			likeGroup: LikeGroup.CLINIC,
		};

		const modifier = await this.likeService.toggleLike(input);
		const result = await this.clinicStatsEditor({ _id: likeRefId, targetKey: 'clinicLikes', modifier: modifier });

		if (!result) throw new InternalServerErrorException(Message.SOMETHING_WENT_WRONG);
		return result;
	}

	/** ADMIN **/

	public async createClinicByAdmin(input: ClinicInput): Promise<Clinic> {
		try {
			return await this.clinicModel.create(input);
		} catch (err) {
			console.log('Error, Service.model:', err.message);
			throw new BadRequestException(Message.CREATE_FAILED);
		}
	}

	public async getAllClinicsByAdmin(input: AllClinicsInquiry): Promise<Clinics> {
		const { clinicStatus, clinicLocationList } = input.search;
		const match: T = {};
		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC };

		if (clinicStatus) match.clinicStatus = clinicStatus;
		if (clinicLocationList) match.clinicLocation = { $in: clinicLocationList };

		const result = await this.clinicModel
			.aggregate([
				{ $match: match },
				{ $sort: sort },
				{
					$facet: {
						list: [{ $skip: (input.page - 1) * input.limit }, { $limit: input.limit }],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();
		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		return result[0];
	}

	public async updateClinicByAdmin(input: ClinicUpdate): Promise<Clinic> {
		const search: T = { _id: input._id, clinicStatus: { $ne: ClinicStatus.DELETE } };
		if (input.clinicStatus === ClinicStatus.DELETE) input.deletedAt = moment().toDate();

		const result = await this.clinicModel.findOneAndUpdate(search, input, { new: true }).exec();
		if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);

		return result;
	}

	public async removeClinicByAdmin(clinicId: ObjectId): Promise<Clinic> {
		const search: T = { _id: clinicId, clinicStatus: ClinicStatus.DELETE };
		const result = await this.clinicModel.findOneAndDelete(search).exec();
		if (!result) throw new InternalServerErrorException(Message.REMOVE_FAILED);

		return result;
	}

	public async clinicStatsEditor(input: StatisticModifier): Promise<Clinic> {
		const { _id, targetKey, modifier } = input;
		return await this.clinicModel.findByIdAndUpdate(_id, { $inc: { [targetKey]: modifier } }, { new: true }).exec();
	}

	public async updateClinicRating(clinicId: ObjectId, clinicRating: number): Promise<void> {
		await this.clinicModel.findByIdAndUpdate(clinicId, { clinicRating: clinicRating }).exec();
	}
}
