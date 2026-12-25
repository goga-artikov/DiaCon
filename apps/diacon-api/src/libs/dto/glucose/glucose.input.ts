import { Field, Float, InputType, Int } from '@nestjs/graphql';
import { IsIn, IsNotEmpty, IsOptional, Length, Max, Min } from 'class-validator';
import { ObjectId } from 'mongoose';
import { availableGlucosePeriods, glucoseLimit } from '../../config';
import { GlucoseLevel, MeasureType } from '../../enums/glucose.enum';
import { Direction } from '../../enums/common.enum';

@InputType()
export class GlucoseLogInput {
	@IsNotEmpty()
	@Min(glucoseLimit.min)
	@Max(glucoseLimit.max)
	@Field(() => Float)
	glucoseValue: number;

	@IsNotEmpty()
	@Field(() => MeasureType)
	measureType: MeasureType;

	@IsOptional()
	@Length(1, 200)
	@Field(() => String, { nullable: true })
	glucoseNote?: string;

	@IsOptional()
	@Field(() => Date, { nullable: true })
	measuredAt?: Date;

	memberId?: ObjectId;

	glucoseLevel?: GlucoseLevel;
}

@InputType()
export class PeriodsRange {
	@Field(() => Date)
	start: Date;

	@Field(() => Date)
	end: Date;
}

@InputType()
class GLISearch {
	@IsOptional()
	@Field(() => String, { nullable: true })
	memberId?: ObjectId;

	@IsOptional()
	@Field(() => [MeasureType], { nullable: true })
	measureTypeList?: MeasureType[];

	@IsOptional()
	@Field(() => [GlucoseLevel], { nullable: true })
	levelList?: GlucoseLevel[];

	@IsOptional()
	@Field(() => PeriodsRange, { nullable: true })
	periodsRange?: PeriodsRange;
}

@InputType()
export class GlucoseLogsInquiry {
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	limit: number;

	@IsOptional()
	@Field(() => Direction, { nullable: true })
	direction?: Direction;

	@IsNotEmpty()
	@Field(() => GLISearch)
	search: GLISearch;
}

@InputType()
export class GlucoseStatsInquiry {
	@IsOptional()
	@Field(() => String, { nullable: true })
	memberId?: ObjectId;

	@IsNotEmpty()
	@IsIn(availableGlucosePeriods)
	@Field(() => Int)
	period: number;
}
