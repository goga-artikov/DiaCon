import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import HealthProfileSchema from '../../schemas/HealthProfile.model';
import { HealthProfileResolver } from './health-profile.resolver';
import { HealthProfileService } from './health-profile.service';
import { AuthModule } from '../auth/auth.module';
import { MemberModule } from '../member/member.module';

@Module({
	imports: [
		MongooseModule.forFeature([{ name: 'HealthProfile', schema: HealthProfileSchema }]),
		AuthModule,
		MemberModule,
	],
	providers: [HealthProfileResolver, HealthProfileService],
	exports: [HealthProfileService],
})
export class HealthProfileModule {}
