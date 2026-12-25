import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { ObjectId } from 'mongoose';
import { ClinicLocation, ClinicStatus, ClinicType } from '../../enums/clinic.enum';
import { TotalCounter } from '../member/member';
import { MeLiked } from '../like/like';

@ObjectType()
export class Clinic {
	@Field(() => String)
	_id: ObjectId;

	@Field(() => ClinicType)
	clinicType: ClinicType;

	@Field(() => ClinicStatus)
	clinicStatus: ClinicStatus;

	@Field(() => ClinicLocation)
	clinicLocation: ClinicLocation;

	@Field(() => String)
	clinicAddress: string;

	@Field(() => String)
	clinicTitle: string;

	@Field(() => String)
	clinicPhone: string;

	@Field(() => Int)
	clinicPrice: number;

	@Field(() => [String])
	clinicImages: string[];

	@Field(() => String, { nullable: true })
	clinicDesc?: string;

	@Field(() => Int)
	clinicViews: number;

	@Field(() => Int)
	clinicLikes: number;

	@Field(() => Int)
	clinicComments: number;

	@Field(() => Float)
	clinicRating: number;

	@Field(() => Int)
	clinicRank: number;

	@Field(() => String)
	memberId: ObjectId;

	@Field(() => Date, { nullable: true })
	deletedAt?: Date;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	/** from aggregation **/

	@Field(() => [MeLiked], { nullable: true })
	meLiked?: MeLiked[];
}

@ObjectType()
export class Clinics {
	@Field(() => [Clinic])
	list: Clinic[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[];
}
