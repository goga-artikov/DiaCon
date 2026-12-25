import { registerEnumType } from '@nestjs/graphql';

export enum ViewGroup {
	MEMBER = 'MEMBER',
	ARTICLE = 'ARTICLE',
	CLINIC = 'CLINIC',
}
registerEnumType(ViewGroup, {
	name: 'ViewGroup',
});
