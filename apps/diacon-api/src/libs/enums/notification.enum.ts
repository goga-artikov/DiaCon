import { registerEnumType } from '@nestjs/graphql';

export enum NotificationType {
	LIKE = 'LIKE',
	COMMENT = 'COMMENT',
	BOOKING = 'BOOKING',
	MESSAGE = 'MESSAGE',
	GLUCOSE_ALERT = 'GLUCOSE_ALERT',
	GLUCOSE_REMINDER = 'GLUCOSE_REMINDER',
}
registerEnumType(NotificationType, {
	name: 'NotificationType',
});

export enum NotificationStatus {
	WAIT = 'WAIT',
	READ = 'READ',
}
registerEnumType(NotificationStatus, {
	name: 'NotificationStatus',
});

export enum NotificationGroup {
	MEMBER = 'MEMBER',
	ARTICLE = 'ARTICLE',
	CLINIC = 'CLINIC',
	BOOKING = 'BOOKING',
	GLUCOSE = 'GLUCOSE',
}
registerEnumType(NotificationGroup, {
	name: 'NotificationGroup',
});
