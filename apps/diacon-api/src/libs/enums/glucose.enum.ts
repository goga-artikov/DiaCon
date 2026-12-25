import { registerEnumType } from '@nestjs/graphql';

export enum MeasureType {
	FASTING = 'FASTING',
	BEFORE_MEAL = 'BEFORE_MEAL',
	AFTER_MEAL = 'AFTER_MEAL',
	BEDTIME = 'BEDTIME',
	RANDOM = 'RANDOM',
}
registerEnumType(MeasureType, {
	name: 'MeasureType',
});

export enum GlucoseLevel {
	LOW = 'LOW',
	NORMAL = 'NORMAL',
	HIGH = 'HIGH',
}
registerEnumType(GlucoseLevel, {
	name: 'GlucoseLevel',
});
