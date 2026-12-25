import { ObjectId } from 'bson';
import { ClinicStatus } from './enums/clinic.enum';
import { Direction } from './enums/common.enum';
import { T } from './types/common';

export const availableDoctorSorts = ['createdAt', 'updatedAt', 'memberLikes', 'memberViews', 'memberRank'];
export const availableMemberSorts = ['createdAt', 'updatedAt', 'memberLikes', 'memberViews'];

export const availableClinicSorts = [
	'createdAt',
	'updatedAt',
	'clinicLikes',
	'clinicViews',
	'clinicRating',
	'clinicRank',
	'clinicPrice',
];
export const availableBoardArticleSorts = ['createdAt', 'updatedAt', 'articleLikes', 'articleViews'];
export const availableCommentSorts = ['createdAt', 'updatedAt'];

export const appUtcOffset = '+05:00';
export const availableGlucosePeriods = [7, 14, 30, 90];
export const glucoseLimit = { min: 1, max: 35 };
export const defaultGlucoseTarget = { min: 3.9, max: 10 };

import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';

export const availableUploadTargets = ['member', 'article', 'clinic'];
export const validMimeTypes = ['image/png', 'image/jpg', 'image/jpeg'];
export const getSerialForImage = (filename: string) => {
	const ext = path.parse(filename).ext;
	return uuidv4() + ext;
};

export const shapeIntoMongoObjectId = (target: any) => {
	return typeof target === 'string' ? new ObjectId(target) : target;
};

export const lookupAuthMemberLiked = (memberId: T, targetRefId: string = '$_id') => {
	return {
		$lookup: {
			from: 'likes',
			let: {
				localLikeRefId: targetRefId,
				localMemberId: memberId,
				localMyFavorite: true,
			},
			pipeline: [
				{
					$match: {
						$expr: {
							$and: [{ $eq: ['$likeRefId', '$$localLikeRefId'] }, { $eq: ['$memberId', '$$localMemberId'] }],
						},
					},
				},
				{
					$project: {
						_id: 0,
						memberId: 1,
						likeRefId: 1,
						myFavorite: '$$localMyFavorite',
					},
				},
			],
			as: 'meLiked',
		},
	};
};

interface LookupAuthFollowed {
	followerId: T;
	followingId: string;
}

export const lookupAuthMemberFollowed = (input: LookupAuthFollowed) => {
	const { followerId, followingId } = input;

	return {
		$lookup: {
			from: 'follows',
			let: {
				localFollowerId: followerId,
				localFollowingId: followingId,
				localMyFavorite: true,
			},
			pipeline: [
				{
					$match: {
						$expr: {
							$and: [{ $eq: ['$followerId', '$$localFollowerId'] }, { $eq: ['$followingId', '$$localFollowingId'] }],
						},
					},
				},
				{
					$project: {
						_id: 0,
						followerId: 1,
						followingId: 1,
						myFollowing: '$$localMyFavorite',
					},
				},
			],
			as: 'meFollowed',
		},
	};
};

export const lookupMember = {
	$lookup: {
		from: 'members',
		localField: 'memberId',
		foreignField: '_id',
		as: 'memberData',
	},
};

export const lookupFollowingData = {
	$lookup: {
		from: 'members',
		localField: 'followingId',
		foreignField: '_id',
		as: 'followingData',
	},
};

export const lookupFollowerData = {
	$lookup: {
		from: 'members',
		localField: 'followerId',
		foreignField: '_id',
		as: 'followerData',
	},
};

export const lookupLastGlucoseLog = {
	$lookup: {
		from: 'glucoseLogs',
		localField: 'memberId',
		foreignField: 'memberId',
		pipeline: [{ $sort: { measuredAt: Direction.DESC } }, { $limit: 1 }],
		as: 'lastGlucoseLog',
	},
};

export const lookupClinic = {
	$lookup: {
		from: 'clinics',
		localField: 'clinicId',
		foreignField: '_id',
		pipeline: [{ $match: { clinicStatus: ClinicStatus.ACTIVE } }],
		as: 'clinicData',
	},
};
