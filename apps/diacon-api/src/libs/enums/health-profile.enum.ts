import { registerEnumType } from '@nestjs/graphql';

export enum DiabetesType {
	TYPE_1 = 'TYPE_1',
	TYPE_2 = 'TYPE_2',
	GESTATIONAL = 'GESTATIONAL',
	PREDIABETES = 'PREDIABETES',
}
registerEnumType(DiabetesType, {
	name: 'DiabetesType',
});
