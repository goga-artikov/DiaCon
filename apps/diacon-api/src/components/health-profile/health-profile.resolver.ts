import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { ObjectId } from 'mongoose';
import { HealthProfileService } from './health-profile.service';
import { HealthProfile, HealthProfiles } from '../../libs/dto/health-profile/health-profile';
import { HealthProfileInput, PatientsInquiry } from '../../libs/dto/health-profile/health-profile.input';
import { GlucoseTargetUpdate, HealthProfileUpdate } from '../../libs/dto/health-profile/health-profile.update';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { AuthMember } from '../auth/decorators/authMember.decorator';
import { MemberType } from '../../libs/enums/member.enum';
import { shapeIntoMongoObjectId } from '../../libs/config';

@Resolver()
export class HealthProfileResolver {
	constructor(private readonly healthProfileService: HealthProfileService) {}

	@Roles(MemberType.USER)
	@UseGuards(RolesGuard)
	@Mutation(() => HealthProfile)
	public async createHealthProfile(
		@Args('input') input: HealthProfileInput,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<HealthProfile> {
		console.log('Mutation: createHealthProfile');
		return await this.healthProfileService.createHealthProfile(memberId, input);
	}

	@Roles(MemberType.USER)
	@UseGuards(RolesGuard)
	@Mutation(() => HealthProfile)
	public async updateHealthProfile(
		@Args('input') input: HealthProfileUpdate,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<HealthProfile> {
		console.log('Mutation: updateHealthProfile');
		return await this.healthProfileService.updateHealthProfile(memberId, input);
	}

	@UseGuards(AuthGuard)
	@Query(() => HealthProfile)
	public async getHealthProfile(
		@Args('memberId', { nullable: true }) input: string,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<HealthProfile> {
		console.log('Query: getHealthProfile');
		const patientId = shapeIntoMongoObjectId(input);
		return await this.healthProfileService.getHealthProfile(memberId, patientId);
	}

	/** DOCTOR **/

	@Roles(MemberType.DOCTOR)
	@UseGuards(RolesGuard)
	@Query(() => HealthProfiles)
	public async getMyPatients(
		@Args('input') input: PatientsInquiry,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<HealthProfiles> {
		console.log('Query: getMyPatients');
		return await this.healthProfileService.getMyPatients(memberId, input);
	}

	@Roles(MemberType.DOCTOR)
	@UseGuards(RolesGuard)
	@Mutation(() => HealthProfile)
	public async updateGlucoseTarget(
		@Args('input') input: GlucoseTargetUpdate,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<HealthProfile> {
		console.log('Mutation: updateGlucoseTarget');
		input.memberId = shapeIntoMongoObjectId(input.memberId);
		return await this.healthProfileService.updateGlucoseTarget(memberId, input);
	}
}
