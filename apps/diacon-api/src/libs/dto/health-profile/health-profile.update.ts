import { Field, Float, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, Max, Min } from 'class-validator';
import { ObjectId } from 'mongoose';
import { glucoseLimit } from '../../config';
import { DiabetesType } from '../../enums/health-profile.enum';

@InputType()
export class HealthProfileUpdate {
	@IsOptional()
	@Field(() => DiabetesType, { nullable: true })
	diabetesType?: DiabetesType;

	@IsOptional()
	@Field(() => String, { nullable: true })
	doctorId?: ObjectId;
}

@InputType()
export class GlucoseTargetUpdate {
	@IsNotEmpty()
	@Field(() => String)
	memberId: ObjectId;

	@IsNotEmpty()
	@Min(glucoseLimit.min)
	@Max(glucoseLimit.max)
	@Field(() => Float)
	glucoseTargetMin: number;

	@IsNotEmpty()
	@Min(glucoseLimit.min)
	@Max(glucoseLimit.max)
	@Field(() => Float)
	glucoseTargetMax: number;
}
