import { UuidValidationPipe } from "../common/pipes/uuid-validation.pipe";
import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';

import { LotsService } from './lots.service';
import { CreateLotDto } from './dto/create-lot.dto';
import { UpdateLotDto } from './dto/update-lot.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import type { JwtPayload, LotTechnique } from '../common/interfaces';

type AuthenticatedRequest = Request & {
  user: JwtPayload;
};

@Controller()
@UseGuards(JwtAuthGuard)
export class LotsController {
  constructor(private readonly lotsService: LotsService) {}

  @Post('chantiers/:chantierId/lots')
  create(
    @Param('chantierId', UuidValidationPipe)
    chantierId: string,

    @Body() dto: CreateLotDto,

    @Req() request: AuthenticatedRequest,
  ): Promise<LotTechnique> {
    return this.lotsService.create(chantierId, dto, request.user);
  }

  @Get('chantiers/:chantierId/lots')
  findAll(
    @Param('chantierId', UuidValidationPipe)
    chantierId: string,

    @Req() request: AuthenticatedRequest,
  ): Promise<LotTechnique[]> {
    return this.lotsService.findAll(chantierId, request.user);
  }

  @Get('lots/:id')
  findOne(
    @Param('id', UuidValidationPipe) id: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<LotTechnique> {
    return this.lotsService.findOne(id, request.user);
  }

  @Patch('lots/:id')
  update(
    @Param('id', UuidValidationPipe) id: string,
    @Body() dto: UpdateLotDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<LotTechnique> {
    return this.lotsService.update(id, dto, request.user);
  }

  @Get('chantiers/:chantierId/avancement')
  getAvancement(
    @Param('chantierId', UuidValidationPipe)
    chantierId: string,

    @Req() request: AuthenticatedRequest,
  ): Promise<{
    chantierId: string;
    nombreLots: number;
    avancementGlobal: number;
  }> {
    return this.lotsService.getAvancement(chantierId, request.user);
  }
}
