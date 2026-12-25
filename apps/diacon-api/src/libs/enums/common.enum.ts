import { registerEnumType } from '@nestjs/graphql';

export enum Message {
	SOMETHING_WENT_WRONG = 'Something went wrong!',
	NO_DATA_FOUND = 'No data found!',
	CREATE_FAILED = 'Create failed!',
	UPDATE_FAILED = 'Update failed!',
	REMOVE_FAILED = 'Remove failed!',
	UPLOAD_FAILED = 'Upload failed!',
	BAD_REQUEST = 'Bad Request',

	USED_MEMBER_NICK_OR_PHONE = 'This member nick or phone is already used, please try another one!',
	NO_MEMBER_NICK = 'No member with that member nick!',
	BLOCKED_USER = 'You have been blocked!',
	WRONG_PASSWORD = 'Wrong password, try again!',
	NOT_AUTHENTICATED = 'You are not authenticated, please login first!',
	TOKEN_NOT_EXIST = 'Bearer Token is not provided!',
	ONLY_SPECIFIC_ROLES_ALLOWED = 'Allowed only for members with specific roles!',
	NOT_ALLOWED_REQUEST = 'Not Allowed Request!',
	PROVIDE_ALLOWED_FORMAT = 'Please provide jpg, jpeg or png images!',
	SELF_SUBSCRIPTION_DENIED = 'Self subscription is denied!',

	CLINIC_ONLY_FOR_DOCTOR = 'Only a doctor can be assigned to a clinic!',
	RATING_REQUIRED = 'Rating from 1 to 5 is required for a clinic review!',
	RATING_ONLY_FOR_CLINIC = 'Rating is allowed only for a clinic review!',
	ALREADY_REVIEWED = 'You have already reviewed this clinic!',

	NO_HEALTH_PROFILE = 'Health profile is not found, please create it first!',
	PROFILE_EXISTS = 'Health profile already exists!',
	NO_DOCTOR = 'No active doctor with that id!',
	NOT_YOUR_PATIENT = 'This member is not your patient!',
	WRONG_GLUCOSE_TARGET = 'Minimum target must be lower than maximum target!',
	FUTURE_MEASURE_DATE = 'Measured date cannot be in the future!',
}

export enum Direction {
	ASC = 1,
	DESC = -1,
}
registerEnumType(Direction, { name: 'Direction' });
