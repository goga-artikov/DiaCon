import { Field, Float, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, Length, Max, Min } from 'class-validator';
import { ObjectId } from 'mongoose';
import { glucoseLimit } from '../../config';
import { GlucoseLevel, MeasureType } from '../../enums/glucose.enum';

@InputType()
export class GlucoseLogUpdate {
	@IsNotEmpty()
	@Field(() => String)
	_id: ObjectId;

	@IsOptional()
	@Min(glucoseLimit.min)
	@Max(glucoseLimit.max)
	@Field(() => Float, { nullable: true })
	glucoseValue?: number;

	@IsOptional()
	@Field(() => MeasureType, { nullable: true })
	measureType?: MeasureType;

	@IsOptional()
	@Length(1, 200)
	@Field(() => String, { nullable: true })
	glucoseNote?: string;

	@IsOptional()
	@Field(() => Date, { nullable: true })
	measuredAt?: Date;

	glucoseLevel?: GlucoseLevel;
}
