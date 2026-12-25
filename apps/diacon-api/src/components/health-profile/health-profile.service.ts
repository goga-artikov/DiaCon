import { BadRequestException, ForbiddenException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import { HealthProfile, HealthProfiles } from '../../libs/dto/health-profile/health-profile';
import { HealthProfileInput, PatientsInquiry } from '../../libs/dto/health-profile/health-profile.input';
import { GlucoseTargetUpdate, HealthProfileUpdate } from '../../libs/dto/health-profile/health-profile.update';
import { Message } from '../../libs/enums/common.enum';
import { GlucoseLevel } from '../../libs/enums/glucose.enum';
import { lookupLastGlucoseLog, lookupMember } from '../../libs/config';
import { MemberService } from '../member/member.service';

@Injectable()
export class HealthProfileService {
	constructor(
		@InjectModel('HealthProfile') private readonly healthProfileModel: Model<HealthProfile>,
		private readonly memberService: MemberService,
	) {}

	public async createHealthProfile(memberId: ObjectId, input: HealthProfileInput): Promise<HealthProfile> {
		if (input.doctorId) await this.validateDoctor(input.doctorId);

		input.memberId = memberId;
		try {
			return await this.healthProfileModel.create(input);
		} catch (err) {
			console.log('Error, Service.model:', err.message);
			throw new BadRequestException(err.code === 11000 ? Message.PROFILE_EXISTS : Message.CREATE_FAILED);
		}
	}

	public async updateHealthProfile(memberId: ObjectId, input: HealthProfileUpdate): Promise<HealthProfile> {
		if (input.doctorId) await this.validateDoctor(input.doctorId);

		const result = await this.healthProfileModel
			.findOneAndUpdate({ memberId: memberId }, input, { new: true, runValidators: true })
			.exec();
		if (!result) throw new InternalServerErrorException(Message.NO_HEALTH_PROFILE);

		return result;
	}

	public async getHealthProfile(viewerId: ObjectId, patientId?: ObjectId): Promise<HealthProfile> {
		const profile = await this.findAccessibleProfile(viewerId, patientId);

		profile.memberData = await this.memberService.getMember(null, profile.memberId);
		if (profile.doctorId) profile.doctorData = await this.memberService.findActiveDoctor(profile.doctorId);

		return profile;
	}

	public async findAccessibleProfile(viewerId: ObjectId, patientId?: ObjectId): Promise<HealthProfile> {
		const isOwner = !patientId || String(patientId) === String(viewerId);
		if (isOwner) {
			const profile = await this.healthProfileModel.findOne({ memberId: viewerId }).lean<HealthProfile>().exec();
			if (!profile) throw new InternalServerErrorException(Message.NO_HEALTH_PROFILE);
			return profile;
		}

		const doctor = await this.memberService.findActiveDoctor(viewerId);
		const profile = doctor
			? await this.healthProfileModel.findOne({ memberId: patientId, doctorId: viewerId }).lean<HealthProfile>().exec()
			: null;
		if (!profile) throw new ForbiddenException(Message.NOT_YOUR_PATIENT);

		return profile;
	}

	private async validateDoctor(doctorId: ObjectId): Promise<void> {
		const doctor = await this.memberService.findActiveDoctor(doctorId);
		if (!doctor) throw new BadRequestException(Message.NO_DOCTOR);
	}

	/** DOCTOR **/

	public async getMyPatients(doctorId: ObjectId, input: PatientsInquiry): Promise<HealthProfiles> {
		const { page, limit } = input;
		const doctor = await this.memberService.findActiveDoctor(doctorId);
		if (!doctor) throw new ForbiddenException(Message.NOT_ALLOWED_REQUEST);

		const result = await this.healthProfileModel
			.aggregate([
				{ $match: { doctorId: doctorId } },
				lookupLastGlucoseLog,
				{ $unwind: { path: '$lastGlucoseLog', preserveNullAndEmptyArrays: true } },
				{
					$addFields: {
						needsAttention: { $in: ['$lastGlucoseLog.glucoseLevel', [GlucoseLevel.LOW, GlucoseLevel.HIGH]] },
					},
				},
				{ $sort: { needsAttention: -1, 'lastGlucoseLog.measuredAt': -1, _id: 1 } },
				{
					$facet: {
						list: [{ $skip: (page - 1) * limit }, { $limit: limit }, lookupMember, { $unwind: '$memberData' }],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();
		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		return result[0];
	}

	public async updateGlucoseTarget(doctorId: ObjectId, input: GlucoseTargetUpdate): Promise<HealthProfile> {
		const { memberId, glucoseTargetMin, glucoseTargetMax } = input;
		if (glucoseTargetMin >= glucoseTargetMax) throw new BadRequestException(Message.WRONG_GLUCOSE_TARGET);

		const doctor = await this.memberService.findActiveDoctor(doctorId);
		const result = doctor
			? await this.healthProfileModel
					.findOneAndUpdate(
						{ memberId: memberId, doctorId: doctorId },
						{ glucoseTargetMin, glucoseTargetMax },
						{ new: true },
					)
					.exec()
			: null;
		if (!result) throw new ForbiddenException(Message.NOT_YOUR_PATIENT);

		return result;
	}
}
