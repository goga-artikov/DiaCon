import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import moment from 'moment';
import { GlucoseLog, GlucoseLogs, GlucoseStats } from '../../libs/dto/glucose/glucose';
import { GlucoseLogInput, GlucoseLogsInquiry, GlucoseStatsInquiry } from '../../libs/dto/glucose/glucose.input';
import { GlucoseLogUpdate } from '../../libs/dto/glucose/glucose.update';
import { HealthProfile } from '../../libs/dto/health-profile/health-profile';
import { Direction, Message } from '../../libs/enums/common.enum';
import { GlucoseLevel } from '../../libs/enums/glucose.enum';
import { T } from '../../libs/types/common';
import { appUtcOffset } from '../../libs/config';
import { HealthProfileService } from '../health-profile/health-profile.service';

@Injectable()
export class GlucoseService {
	constructor(
		@InjectModel('GlucoseLog') private readonly glucoseLogModel: Model<GlucoseLog>,
		private readonly healthProfileService: HealthProfileService,
	) {}

	public async createGlucoseLog(memberId: ObjectId, input: GlucoseLogInput): Promise<GlucoseLog> {
		const profile = await this.healthProfileService.findAccessibleProfile(memberId);

		input.memberId = memberId;
		input.measuredAt = input.measuredAt ?? new Date();
		this.validateMeasuredAt(input.measuredAt);
		input.glucoseLevel = this.defineGlucoseLevel(input.glucoseValue, profile);

		try {
			return await this.glucoseLogModel.create(input);
		} catch (err) {
			console.log('Error, Service.model:', err.message);
			throw new BadRequestException(Message.CREATE_FAILED);
		}
	}

	public async updateGlucoseLog(memberId: ObjectId, input: GlucoseLogUpdate): Promise<GlucoseLog> {
		const { _id, glucoseValue, measuredAt } = input;
		if (measuredAt) this.validateMeasuredAt(measuredAt);
		if (glucoseValue) {
			const profile = await this.healthProfileService.findAccessibleProfile(memberId);
			input.glucoseLevel = this.defineGlucoseLevel(glucoseValue, profile);
		}

		const result = await this.glucoseLogModel
			.findOneAndUpdate({ _id: _id, memberId: memberId }, input, { new: true, runValidators: true })
			.exec();
		if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);

		return result;
	}

	public async removeGlucoseLog(memberId: ObjectId, glucoseLogId: ObjectId): Promise<GlucoseLog> {
		const result = await this.glucoseLogModel.findOneAndDelete({ _id: glucoseLogId, memberId: memberId }).exec();
		if (!result) throw new InternalServerErrorException(Message.REMOVE_FAILED);

		return result;
	}

	public async getGlucoseLogs(viewerId: ObjectId, input: GlucoseLogsInquiry): Promise<GlucoseLogs> {
		const { memberId, measureTypeList, levelList, periodsRange } = input.search;
		const profile = await this.healthProfileService.findAccessibleProfile(viewerId, memberId);

		const match: T = { memberId: profile.memberId };
		if (measureTypeList) match.measureType = { $in: measureTypeList };
		if (levelList) match.glucoseLevel = { $in: levelList };
		if (periodsRange) match.measuredAt = { $gte: periodsRange.start, $lte: periodsRange.end };

		const result = await this.glucoseLogModel
			.aggregate([
				{ $match: match },
				{ $sort: { measuredAt: input?.direction ?? Direction.DESC } },
				{
					$facet: {
						list: [{ $skip: (input.page - 1) * input.limit }, { $limit: input.limit }],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();
		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		return result[0];
	}

	public async getGlucoseStats(viewerId: ObjectId, input: GlucoseStatsInquiry): Promise<GlucoseStats> {
		const { memberId, period } = input;
		const profile = await this.healthProfileService.findAccessibleProfile(viewerId, memberId);

		const start = moment()
			.utcOffset(appUtcOffset)
			.startOf('day')
			.subtract(period - 1, 'days')
			.toDate();
		const countLevel = (level: GlucoseLevel) => ({ $sum: { $cond: [{ $eq: ['$glucoseLevel', level] }, 1, 0] } });
		const measures = {
			total: { $sum: 1 },
			average: { $avg: '$glucoseValue' },
			lowest: { $min: '$glucoseValue' },
			highest: { $max: '$glucoseValue' },
		};

		const [data] = await this.glucoseLogModel
			.aggregate([
				{ $match: { memberId: profile.memberId, measuredAt: { $gte: start } } },
				{
					$facet: {
						summary: [
							{
								$group: {
									_id: null,
									...measures,
									lowCount: countLevel(GlucoseLevel.LOW),
									normalCount: countLevel(GlucoseLevel.NORMAL),
									highCount: countLevel(GlucoseLevel.HIGH),
								},
							},
							{ $addFields: { average: { $round: ['$average', 1] } } },
						],
						days: [
							{
								$group: {
									_id: { $dateToString: { format: '%Y-%m-%d', date: '$measuredAt', timezone: appUtcOffset } },
									...measures,
								},
							},
							{ $sort: { _id: 1 } },
							{ $addFields: { date: '$_id', average: { $round: ['$average', 1] } } },
						],
					},
				},
			])
			.exec();

		const summary = data.summary[0] ?? { total: 0, lowCount: 0, normalCount: 0, highCount: 0 };
		return {
			...summary,
			inRangePercent: summary.total ? Math.round((summary.normalCount / summary.total) * 100) : null,
			glucoseTargetMin: profile.glucoseTargetMin,
			glucoseTargetMax: profile.glucoseTargetMax,
			days: data.days,
		};
	}

	private defineGlucoseLevel(glucoseValue: number, profile: HealthProfile): GlucoseLevel {
		if (glucoseValue < profile.glucoseTargetMin) return GlucoseLevel.LOW;
		if (glucoseValue > profile.glucoseTargetMax) return GlucoseLevel.HIGH;
		return GlucoseLevel.NORMAL;
	}

	private validateMeasuredAt(measuredAt: Date): void {
		if (measuredAt > new Date()) throw new BadRequestException(Message.FUTURE_MEASURE_DATE);
	}
}
