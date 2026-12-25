import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { ObjectId } from 'mongoose';
import { ClinicService } from './clinic.service';
import { Clinic, Clinics } from '../../libs/dto/clinic/clinic';
import { AllClinicsInquiry, ClinicInput, ClinicsInquiry, OrdinaryInquiry } from '../../libs/dto/clinic/clinic.input';
import { ClinicUpdate } from '../../libs/dto/clinic/clinic.update';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { WithoutGuard } from '../auth/guards/without.guard';
import { AuthGuard } from '../auth/guards/auth.guard';
import { AuthMember } from '../auth/decorators/authMember.decorator';
import { MemberType } from '../../libs/enums/member.enum';
import { shapeIntoMongoObjectId } from '../../libs/config';

@Resolver()
export class ClinicResolver {
	constructor(private readonly clinicService: ClinicService) {}

	@UseGuards(WithoutGuard)
	@Query(() => Clinic)
	public async getClinic(@Args('clinicId') input: string, @AuthMember('_id') memberId: ObjectId): Promise<Clinic> {
		console.log('Query: getClinic');
		const clinicId = shapeIntoMongoObjectId(input);
		return await this.clinicService.getClinic(memberId, clinicId);
	}

	@UseGuards(WithoutGuard)
	@Query(() => Clinics)
	public async getClinics(
		@Args('input') input: ClinicsInquiry,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Clinics> {
		console.log('Query: getClinics');
		return await this.clinicService.getClinics(memberId, input);
	}

	@UseGuards(AuthGuard)
	@Query(() => Clinics)
	public async getFavorites(
		@Args('input') input: OrdinaryInquiry,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Clinics> {
		console.log('Query: getFavorites');
		return await this.clinicService.getFavorites(memberId, input);
	}

	@UseGuards(AuthGuard)
	@Query(() => Clinics)
	public async getVisited(
		@Args('input') input: OrdinaryInquiry,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Clinics> {
		console.log('Query: getVisited');
		return await this.clinicService.getVisited(memberId, input);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Clinic)
	public async likeTargetClinic(
		@Args('clinicId') input: string,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Clinic> {
		console.log('Mutation: likeTargetClinic');
		const likeRefId = shapeIntoMongoObjectId(input);
		return await this.clinicService.likeTargetClinic(memberId, likeRefId);
	}

	/** ADMIN **/

	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Mutation(() => Clinic)
	public async createClinicByAdmin(
		@Args('input') input: ClinicInput,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Clinic> {
		console.log('Mutation: createClinicByAdmin');
		input.memberId = memberId;
		return await this.clinicService.createClinicByAdmin(input);
	}

	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Query(() => Clinics)
	public async getAllClinicsByAdmin(@Args('input') input: AllClinicsInquiry): Promise<Clinics> {
		console.log('Query: getAllClinicsByAdmin');
		return await this.clinicService.getAllClinicsByAdmin(input);
	}

	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Mutation(() => Clinic)
	public async updateClinicByAdmin(@Args('input') input: ClinicUpdate): Promise<Clinic> {
		console.log('Mutation: updateClinicByAdmin');
		input._id = shapeIntoMongoObjectId(input._id);
		return await this.clinicService.updateClinicByAdmin(input);
	}

	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Mutation(() => Clinic)
	public async removeClinicByAdmin(@Args('clinicId') input: string): Promise<Clinic> {
		console.log('Mutation: removeClinicByAdmin');
		const clinicId = shapeIntoMongoObjectId(input);
		return await this.clinicService.removeClinicByAdmin(clinicId);
	}
}
