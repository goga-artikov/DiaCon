import { Field, Float, InputType, Int } from '@nestjs/graphql';
import { IsIn, IsInt, IsNotEmpty, IsOptional, Length, Max, Min } from 'class-validator';
import { ObjectId } from 'mongoose';
import { availableClinicSorts } from '../../config';
import { ClinicLocation, ClinicStatus, ClinicType } from '../../enums/clinic.enum';
import { Direction } from '../../enums/common.enum';

@InputType()
export class ClinicInput {
	@IsNotEmpty()
	@Field(() => ClinicType)
	clinicType: ClinicType;

	@IsNotEmpty()
	@Field(() => ClinicLocation)
	clinicLocation: ClinicLocation;

	@IsNotEmpty()
	@Length(3, 100)
	@Field(() => String)
	clinicAddress: string;

	@IsNotEmpty()
	@Length(3, 100)
	@Field(() => String)
	clinicTitle: string;

	@IsNotEmpty()
	@Length(7, 20)
	@Field(() => String)
	clinicPhone: string;

	@IsNotEmpty()
	@IsInt()
	@Min(0)
	@Field(() => Int)
	clinicPrice: number;

	@IsNotEmpty()
	@Field(() => [String])
	clinicImages: string[];

	@IsOptional()
	@Length(5, 500)
	@Field(() => String, { nullable: true })
	clinicDesc?: string;

	memberId?: ObjectId;
}

@InputType()
export class PricesRange {
	@Field(() => Int)
	start: number;

	@Field(() => Int)
	end: number;
}

@InputType()
class CLISearch {
	@IsOptional()
	@Field(() => [ClinicLocation], { nullable: true })
	locationList?: ClinicLocation[];

	@IsOptional()
	@Field(() => [ClinicType], { nullable: true })
	typeList?: ClinicType[];

	@IsOptional()
	@Field(() => PricesRange, { nullable: true })
	pricesRange?: PricesRange;

	@IsOptional()
	@Min(1)
	@Max(5)
	@Field(() => Float, { nullable: true })
	minRating?: number;

	@IsOptional()
	@Field(() => String, { nullable: true })
	text?: string;
}

@InputType()
export class ClinicsInquiry {
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	limit: number;

	@IsOptional()
	@IsIn(availableClinicSorts)
	@Field(() => String, { nullable: true })
	sort?: string;

	@IsOptional()
	@Field(() => Direction, { nullable: true })
	direction?: Direction;

	@IsNotEmpty()
	@Field(() => CLISearch)
	search: CLISearch;
}

@InputType()
class ALCLISearch {
	@IsOptional()
	@Field(() => ClinicStatus, { nullable: true })
	clinicStatus?: ClinicStatus;

	@IsOptional()
	@Field(() => [ClinicLocation], { nullable: true })
	clinicLocationList?: ClinicLocation[];
}

@InputType()
export class AllClinicsInquiry {
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	limit: number;

	@IsOptional()
	@IsIn(availableClinicSorts)
	@Field(() => String, { nullable: true })
	sort?: string;

	@IsOptional()
	@Field(() => Direction, { nullable: true })
	direction?: Direction;

	@IsNotEmpty()
	@Field(() => ALCLISearch)
	search: ALCLISearch;
}

@InputType()
export class OrdinaryInquiry {
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	limit: number;
}
