import { Schema } from 'mongoose';
import { GlucoseLevel, MeasureType } from '../libs/enums/glucose.enum';

const GlucoseLogSchema = new Schema(
	{
		memberId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Member',
		},

		glucoseValue: {
			type: Number,
			required: true,
		},

		glucoseLevel: {
			type: String,
			enum: GlucoseLevel,
			required: true,
		},

		measureType: {
			type: String,
			enum: MeasureType,
			required: true,
		},

		glucoseNote: {
			type: String,
		},

		measuredAt: {
			type: Date,
			required: true,
		},
	},
	{ timestamps: true, collection: 'glucoseLogs' },
);

GlucoseLogSchema.index({ memberId: 1, measuredAt: -1 });

export default GlucoseLogSchema;
