import {
    Controller,
    Get,
    Post,
    Patch,
    Body,
    Param,
    Req,
    UseGuards
} from '@nestjs/common';
import type { Request } from 'express';
import { IncidentsService } from './incidents.service';
import { CreateIncidentDto } from './dto/create-incident.dto';
import { UpdateStatutDto } from './dto/update-statut.dto';
import { ClotureIncidentDto } from './dto/cloture-incident.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../generated/prisma/client';
import { UuidValidationPipe } from '../common/pipes/uuid-validation.pipe';
import type { JwtPayload } from '../common/interfaces';

type AuthenticatedRequest = Request & {
    user: JwtPayload;
};

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class IncidentsController {
    constructor(
        private readonly incidentsService: IncidentsService
    ) {}

    @Post('chantiers/:chantierId/incidents')
    create(
        @Param('chantierId', UuidValidationPipe) chantierId: string,
        @Body() dto: CreateIncidentDto,
        @Req() request: AuthenticatedRequest
    ) {
        return this.incidentsService.create(
            chantierId,
            dto,
            request.user
        );
    }

    @Get('chantiers/:chantierId/incidents')
    findAll(
        @Param('chantierId', UuidValidationPipe) chantierId: string,
        @Req() request: AuthenticatedRequest
    ) {
        return this.incidentsService.findAll(
            chantierId,
            request.user
        );
    }

    @Get('incidents/:id')
    findOne(
        @Param('id', UuidValidationPipe) id: string,
        @Req() request: AuthenticatedRequest
    ) {
        return this.incidentsService.findOne(id, request.user);
    }

    @Patch('incidents/:id/statut')
    @Roles(Role.ADMIN, Role.CONDUCTEUR)
    updateStatut(
        @Param('id', UuidValidationPipe) id: string,
        @Body() dto: UpdateStatutDto,
        @Req() request: AuthenticatedRequest
    ) {
        return this.incidentsService.updateStatut(
            id,
            dto,
            request.user
        );
    }

    @Patch('incidents/:id/cloture')
    @Roles(Role.ADMIN, Role.CONDUCTEUR)
    cloturer(
        @Param('id', UuidValidationPipe) id: string,
        @Body() dto: ClotureIncidentDto,
        @Req() request: AuthenticatedRequest
    ) {
        return this.incidentsService.cloturer(
            id,
            dto,
            request.user
        );
    }
}
