import { Module } from '@nestjs/common';
import { RapportsService } from './rapports.service';
import { RapportsController } from './rapports.controller';
import { AuthModule } from '../auth/auth.module';
import { ChantiersModule } from '../chantiers/chantiers.module';

@Module({
    imports: [AuthModule, ChantiersModule],
    controllers: [RapportsController],
    providers: [RapportsService]
})
export class RapportsModule {}
