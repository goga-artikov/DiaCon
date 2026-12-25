import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { ObjectId } from 'mongoose';
import { GlucoseService } from './glucose.service';
import { GlucoseLog, GlucoseLogs, GlucoseStats } from '../../libs/dto/glucose/glucose';
import { GlucoseLogInput, GlucoseLogsInquiry, GlucoseStatsInquiry } from '../../libs/dto/glucose/glucose.input';
import { GlucoseLogUpdate } from '../../libs/dto/glucose/glucose.update';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { AuthMember } from '../auth/decorators/authMember.decorator';
import { MemberType } from '../../libs/enums/member.enum';
import { shapeIntoMongoObjectId } from '../../libs/config';

@Resolver()
export class GlucoseResolver {
	constructor(private readonly glucoseService: GlucoseService) {}

	@Roles(MemberType.USER)
	@UseGuards(RolesGuard)
	@Mutation(() => GlucoseLog)
	public async createGlucoseLog(
		@Args('input') input: GlucoseLogInput,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<GlucoseLog> {
		console.log('Mutation: createGlucoseLog');
		return await this.glucoseService.createGlucoseLog(memberId, input);
	}

	@Roles(MemberType.USER)
	@UseGuards(RolesGuard)
	@Mutation(() => GlucoseLog)
	public async updateGlucoseLog(
		@Args('input') input: GlucoseLogUpdate,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<GlucoseLog> {
		console.log('Mutation: updateGlucoseLog');
		input._id = shapeIntoMongoObjectId(input._id);
		return await this.glucoseService.updateGlucoseLog(memberId, input);
	}

	@Roles(MemberType.USER)
	@UseGuards(RolesGuard)
	@Mutation(() => GlucoseLog)
	public async removeGlucoseLog(
		@Args('glucoseLogId') input: string,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<GlucoseLog> {
		console.log('Mutation: removeGlucoseLog');
		const glucoseLogId = shapeIntoMongoObjectId(input);
		return await this.glucoseService.removeGlucoseLog(memberId, glucoseLogId);
	}

	@UseGuards(AuthGuard)
	@Query(() => GlucoseLogs)
	public async getGlucoseLogs(
		@Args('input') input: GlucoseLogsInquiry,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<GlucoseLogs> {
		console.log('Query: getGlucoseLogs');
		input.search.memberId = shapeIntoMongoObjectId(input.search.memberId);
		return await this.glucoseService.getGlucoseLogs(memberId, input);
	}

	@UseGuards(AuthGuard)
	@Query(() => GlucoseStats)
	public async getGlucoseStats(
		@Args('input') input: GlucoseStatsInquiry,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<GlucoseStats> {
		console.log('Query: getGlucoseStats');
		input.memberId = shapeIntoMongoObjectId(input.memberId);
		return await this.glucoseService.getGlucoseStats(memberId, input);
	}
}
