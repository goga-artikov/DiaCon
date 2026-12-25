import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { ObjectId } from 'mongoose';
import { GlucoseLevel, MeasureType } from '../../enums/glucose.enum';
import { TotalCounter } from '../member/member';

@ObjectType()
export class GlucoseLog {
	@Field(() => String)
	_id: ObjectId;

	@Field(() => String)
	memberId: ObjectId;

	@Field(() => Float)
	glucoseValue: number;

	@Field(() => GlucoseLevel)
	glucoseLevel: GlucoseLevel;

	@Field(() => MeasureType)
	measureType: MeasureType;

	@Field(() => String, { nullable: true })
	glucoseNote?: string;

	@Field(() => Date)
	measuredAt: Date;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;
}

@ObjectType()
export class GlucoseLogs {
	@Field(() => [GlucoseLog])
	list: GlucoseLog[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[];
}

@ObjectType()
export class GlucoseDay {
	@Field(() => String)
	date: string;

	@Field(() => Float)
	average: number;

	@Field(() => Float)
	lowest: number;

	@Field(() => Float)
	highest: number;

	@Field(() => Int)
	total: number;
}

@ObjectType()
export class GlucoseStats {
	@Field(() => Int)
	total: number;

	@Field(() => Float, { nullable: true })
	average?: number;

	@Field(() => Float, { nullable: true })
	lowest?: number;

	@Field(() => Float, { nullable: true })
	highest?: number;

	@Field(() => Int)
	lowCount: number;

	@Field(() => Int)
	normalCount: number;

	@Field(() => Int)
	highCount: number;

	@Field(() => Int, { nullable: true })
	inRangePercent?: number;

	@Field(() => Float)
	glucoseTargetMin: number;

	@Field(() => Float)
	glucoseTargetMax: number;

	@Field(() => [GlucoseDay])
	days: GlucoseDay[];
}
