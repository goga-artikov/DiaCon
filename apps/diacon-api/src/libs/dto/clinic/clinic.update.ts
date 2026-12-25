import { Field, InputType, Int } from '@nestjs/graphql';
import { IsInt, IsNotEmpty, IsOptional, Length, Min } from 'class-validator';
import { ObjectId } from 'mongoose';
import { ClinicLocation, ClinicStatus, ClinicType } from '../../enums/clinic.enum';

@InputType()
export class ClinicUpdate {
	@IsNotEmpty()
	@Field(() => String)
	_id: ObjectId;

	@IsOptional()
	@Field(() => ClinicType, { nullable: true })
	clinicType?: ClinicType;

	@IsOptional()
	@Field(() => ClinicStatus, { nullable: true })
	clinicStatus?: ClinicStatus;

	@IsOptional()
	@Field(() => ClinicLocation, { nullable: true })
	clinicLocation?: ClinicLocation;

	@IsOptional()
	@Length(3, 100)
	@Field(() => String, { nullable: true })
	clinicAddress?: string;

	@IsOptional()
	@Length(3, 100)
	@Field(() => String, { nullable: true })
	clinicTitle?: string;

	@IsOptional()
	@Length(7, 20)
	@Field(() => String, { nullable: true })
	clinicPhone?: string;

	@IsOptional()
	@IsInt()
	@Min(0)
	@Field(() => Int, { nullable: true })
	clinicPrice?: number;

	@IsOptional()
	@Field(() => [String], { nullable: true })
	clinicImages?: string[];

	@IsOptional()
	@Length(5, 500)
	@Field(() => String, { nullable: true })
	clinicDesc?: string;

	deletedAt?: Date;
}
