import { registerEnumType } from '@nestjs/graphql';

export enum ClinicType {
	PUBLIC = 'PUBLIC',
	PRIVATE = 'PRIVATE',
}
registerEnumType(ClinicType, {
	name: 'ClinicType',
});

export enum ClinicStatus {
	ACTIVE = 'ACTIVE',
	HOLD = 'HOLD',
	DELETE = 'DELETE',
}
registerEnumType(ClinicStatus, {
	name: 'ClinicStatus',
});

export enum ClinicLocation {
	TASHKENT_CITY = 'TASHKENT_CITY',
	TASHKENT = 'TASHKENT',
	ANDIJAN = 'ANDIJAN',
	BUKHARA = 'BUKHARA',
	FERGANA = 'FERGANA',
	JIZZAKH = 'JIZZAKH',
	KARAKALPAKSTAN = 'KARAKALPAKSTAN',
	KASHKADARYA = 'KASHKADARYA',
	KHOREZM = 'KHOREZM',
	NAMANGAN = 'NAMANGAN',
	NAVOI = 'NAVOI',
	SAMARKAND = 'SAMARKAND',
	SIRDARYA = 'SIRDARYA',
	SURKHANDARYA = 'SURKHANDARYA',
}
registerEnumType(ClinicLocation, {
	name: 'ClinicLocation',
});
