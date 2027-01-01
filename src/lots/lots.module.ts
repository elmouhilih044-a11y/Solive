import { Module } from '@nestjs/common';
import { LotsService } from './lots.service';
import { LotsController } from './lots.controller';

import { ChantiersModule } from '../chantiers/chantiers.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [ChantiersModule, AuthModule],
  providers: [LotsService],
  controllers: [LotsController],
  exports: [LotsService],
})
export class LotsModule {}
