import { Schema } from 'mongoose';
import { DiabetesType } from '../libs/enums/health-profile.enum';
import { defaultGlucoseTarget } from '../libs/config';

const HealthProfileSchema = new Schema(
	{
		memberId: {
			type: Schema.Types.ObjectId,
			required: true,
			unique: true,
			ref: 'Member',
		},

		doctorId: {
			type: Schema.Types.ObjectId,
			index: true,
			ref: 'Member',
		},

		diabetesType: {
			type: String,
			enum: DiabetesType,
			required: true,
		},

		glucoseTargetMin: {
			type: Number,
			default: defaultGlucoseTarget.min,
		},

		glucoseTargetMax: {
			type: Number,
			default: defaultGlucoseTarget.max,
		},
	},
	{ timestamps: true, collection: 'healthProfiles' },
);

export default HealthProfileSchema;
