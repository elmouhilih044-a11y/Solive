import { UuidValidationPipe } from "../common/pipes/uuid-validation.pipe";
import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';

import { ChantiersService } from './chantiers.service';
import { CreateChantierDto } from './dto/create-chantier.dto';
import { UpdateChantierDto } from './dto/update-chantier.dto';
import { QueryChantierDto } from './dto/query-chantier.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import type {
  JwtPayload,
  Chantier,
  PaginatedResponse,
} from '../common/interfaces';

type AuthenticatedRequest = Request & {
  user: JwtPayload;
};

@Controller('chantiers')
@UseGuards(JwtAuthGuard)
export class ChantiersController {
  constructor(private readonly chantiersService: ChantiersService) {}

  @Post()
  create(
    @Body() dto: CreateChantierDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<Chantier> {
    return this.chantiersService.create(dto, request.user);
  }

  @Get()
  findAll(
    @Query() query: QueryChantierDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<PaginatedResponse<Chantier>> {
    return this.chantiersService.findAll(query, request.user);
  }

  @Get(':id')
  findOne(
    @Param('id', UuidValidationPipe) id: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<Chantier> {
    return this.chantiersService.findOne(id, request.user);
  }

  @Patch(':id')
  update(
    @Param('id', UuidValidationPipe) id: string,
    @Body() dto: UpdateChantierDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<Chantier> {
    return this.chantiersService.update(id, dto, request.user);
  }
}
