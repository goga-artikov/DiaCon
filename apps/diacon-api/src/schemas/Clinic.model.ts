import { Schema } from 'mongoose';
import { ClinicLocation, ClinicStatus, ClinicType } from '../libs/enums/clinic.enum';

const ClinicSchema = new Schema(
	{
		clinicType: {
			type: String,
			enum: ClinicType,
			required: true,
		},

		clinicStatus: {
			type: String,
			enum: ClinicStatus,
			default: ClinicStatus.ACTIVE,
		},

		clinicLocation: {
			type: String,
			enum: ClinicLocation,
			required: true,
		},

		clinicAddress: {
			type: String,
			required: true,
		},

		clinicTitle: {
			type: String,
			required: true,
		},

		clinicPhone: {
			type: String,
			required: true,
		},

		clinicPrice: {
			type: Number,
			required: true,
		},

		clinicImages: {
			type: [String],
			required: true,
		},

		clinicDesc: {
			type: String,
		},

		clinicViews: {
			type: Number,
			default: 0,
		},

		clinicLikes: {
			type: Number,
			default: 0,
		},

		clinicComments: {
			type: Number,
			default: 0,
		},

		clinicRating: {
			type: Number,
			default: 0,
		},

		clinicRank: {
			type: Number,
			default: 0,
		},

		memberId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Member',
		},

		deletedAt: {
			type: Date,
		},
	},
	{ timestamps: true, collection: 'clinics' },
);

ClinicSchema.index({ clinicLocation: 1, clinicTitle: 1, clinicAddress: 1 }, { unique: true });

export default ClinicSchema;
