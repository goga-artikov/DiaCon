import { Module } from '@nestjs/common';
import { MemberModule } from './member/member.module';
import { ClinicModule } from './clinic/clinic.module';
import { HealthProfileModule } from './health-profile/health-profile.module';
import { GlucoseModule } from './glucose/glucose.module';
import { AuthModule } from './auth/auth.module';
import { CommentModule } from './comment/comment.module';
import { LikeModule } from './like/like.module';
import { ViewModule } from './view/view.module';
import { FollowModule } from './follow/follow.module';
import { BoardArticleModule } from './board-article/board-article.module';

@Module({
	imports: [
		MemberModule,
		AuthModule,
		ClinicModule,
		HealthProfileModule,
		GlucoseModule,
		BoardArticleModule,
		CommentModule,
		LikeModule,
		ViewModule,
		FollowModule,
	],
})
export class ComponentsModule {}
