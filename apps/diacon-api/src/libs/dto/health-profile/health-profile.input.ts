import { Field, InputType, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, Min } from 'class-validator';
import { ObjectId } from 'mongoose';
import { DiabetesType } from '../../enums/health-profile.enum';

@InputType()
export class HealthProfileInput {
	@IsNotEmpty()
	@Field(() => DiabetesType)
	diabetesType: DiabetesType;

	@IsOptional()
	@Field(() => String, { nullable: true })
	doctorId?: ObjectId;

	memberId?: ObjectId;
}

@InputType()
export class PatientsInquiry {
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	limit: number;
}
