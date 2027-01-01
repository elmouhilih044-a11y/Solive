import { Module } from '@nestjs/common';
import { IncidentsService } from './incidents.service';
import { IncidentsController } from './incidents.controller';
import { AuthModule } from '../auth/auth.module';
import { ChantiersModule } from '../chantiers/chantiers.module';

@Module({
    imports: [AuthModule, ChantiersModule],
    controllers: [IncidentsController],
    providers: [IncidentsService]
})
export class IncidentsModule {}
