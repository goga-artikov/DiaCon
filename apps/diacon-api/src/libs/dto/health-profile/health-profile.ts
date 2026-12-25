import { Field, Float, ObjectType } from '@nestjs/graphql';
import { ObjectId } from 'mongoose';
import { DiabetesType } from '../../enums/health-profile.enum';
import { GlucoseLog } from '../glucose/glucose';
import { Member, TotalCounter } from '../member/member';

@ObjectType()
export class HealthProfile {
	@Field(() => String)
	_id: ObjectId;

	@Field(() => String)
	memberId: ObjectId;

	@Field(() => String, { nullable: true })
	doctorId?: ObjectId;

	@Field(() => DiabetesType)
	diabetesType: DiabetesType;

	@Field(() => Float)
	glucoseTargetMin: number;

	@Field(() => Float)
	glucoseTargetMax: number;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	/** from aggregation **/

	@Field(() => Member, { nullable: true })
	memberData?: Member;

	@Field(() => Member, { nullable: true })
	doctorData?: Member;

	@Field(() => GlucoseLog, { nullable: true })
	lastGlucoseLog?: GlucoseLog;
}

@ObjectType()
export class HealthProfiles {
	@Field(() => [HealthProfile])
	list: HealthProfile[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[];
}
