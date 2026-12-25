import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Member } from '../../diacon-api/src/libs/dto/member/member';
import { Clinic } from '../../diacon-api/src/libs/dto/clinic/clinic';
import { MemberStatus, MemberType } from '../../diacon-api/src/libs/enums/member.enum';
import { ClinicStatus } from '../../diacon-api/src/libs/enums/clinic.enum';

@Injectable()
export class BatchService {
	constructor(
		@InjectModel('Clinic') private readonly clinicModel: Model<Clinic>,
		@InjectModel('Member') private readonly memberModel: Model<Member>,
	) {}

	public async batchRollback(): Promise<void> {
		await this.clinicModel.updateMany({ clinicStatus: ClinicStatus.ACTIVE }, { clinicRank: 0 }).exec();

		await this.memberModel
			.updateMany({ memberStatus: MemberStatus.ACTIVE, memberType: MemberType.DOCTOR }, { memberRank: 0 })
			.exec();
	}

	public async batchTopClinics(): Promise<void> {
		const clinics: Clinic[] = await this.clinicModel.find({ clinicStatus: ClinicStatus.ACTIVE, clinicRank: 0 }).exec();

		const promisedList = clinics.map(async (ele: Clinic) => {
			const { _id, clinicRating, clinicLikes, clinicViews } = ele;
			const rank = Math.round(clinicRating * 10) + clinicLikes * 2 + clinicViews * 1;
			return await this.clinicModel.findByIdAndUpdate(_id, { clinicRank: rank }).exec();
		});

		await Promise.all(promisedList);
	}

	public async batchTopDoctors(): Promise<void> {
		const doctors: Member[] = await this.memberModel
			.find({ memberType: MemberType.DOCTOR, memberStatus: MemberStatus.ACTIVE, memberRank: 0 })
			.exec();

		const promisedList = doctors.map(async (ele: Member) => {
			const { _id, memberFollowers, memberArticles, memberLikes, memberViews } = ele;
			const rank = memberFollowers * 5 + memberArticles * 3 + memberLikes * 2 + memberViews * 1;
			return await this.memberModel.findByIdAndUpdate(_id, { memberRank: rank }).exec();
		});

		await Promise.all(promisedList);
	}

	public getHello(): string {
		return 'Welcome to DiaCon BATCH Server!';
	}
}
