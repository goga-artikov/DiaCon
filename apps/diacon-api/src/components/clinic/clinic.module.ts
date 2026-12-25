import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import ClinicSchema from '../../schemas/Clinic.model';
import { ClinicResolver } from './clinic.resolver';
import { ClinicService } from './clinic.service';
import { AuthModule } from '../auth/auth.module';
import { ViewModule } from '../view/view.module';
import { LikeModule } from '../like/like.module';

@Module({
	imports: [MongooseModule.forFeature([{ name: 'Clinic', schema: ClinicSchema }]), AuthModule, ViewModule, LikeModule],
	providers: [ClinicResolver, ClinicService],
	exports: [ClinicService],
})
export class ClinicModule {}
