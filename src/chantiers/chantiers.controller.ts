import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../generated/prisma/client';
import { UuidValidationPipe } from '../common/pipes/uuid-validation.pipe';
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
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
@UseGuards(JwtAuthGuard, RolesGuard)
export class ChantiersController {
  constructor(private readonly chantiersService: ChantiersService) {}

  @Post()
  @Roles(Role.ADMIN, Role.CONDUCTEUR)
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

  @Delete(':id')
  @Roles(Role.ADMIN, Role.CONDUCTEUR)
  remove(
    @Param('id', UuidValidationPipe) id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.chantiersService.remove(id, request.user);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.CONDUCTEUR)
  update(
    @Param('id', UuidValidationPipe) id: string,
    @Body() dto: UpdateChantierDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<Chantier> {
    return this.chantiersService.update(id, dto, request.user);
  }
}
