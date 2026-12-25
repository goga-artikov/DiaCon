import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import GlucoseLogSchema from '../../schemas/GlucoseLog.model';
import { GlucoseResolver } from './glucose.resolver';
import { GlucoseService } from './glucose.service';
import { AuthModule } from '../auth/auth.module';
import { HealthProfileModule } from '../health-profile/health-profile.module';

@Module({
	imports: [
		MongooseModule.forFeature([{ name: 'GlucoseLog', schema: GlucoseLogSchema }]),
		AuthModule,
		HealthProfileModule,
	],
	providers: [GlucoseResolver, GlucoseService],
	exports: [GlucoseService],
})
export class GlucoseModule {}
