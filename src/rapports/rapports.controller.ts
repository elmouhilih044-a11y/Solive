import {
    Controller,
    Get,
    Post,
    Param,
    Body,
    Req,
    UseGuards
} from '@nestjs/common';
import type { Request } from 'express';
import { RapportsService } from './rapports.service';
import { CreateRapportDto } from './dto/create-rapport.dto';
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
export class RapportsController {
    constructor(
        private readonly rapportsService: RapportsService
    ) {}

    @Post('chantiers/:chantierId/rapports')
    @Roles(Role.CHEF_CHANTIER)
    create(
        @Param('chantierId', UuidValidationPipe) chantierId: string,
        @Body() dto: CreateRapportDto,
        @Req() request: AuthenticatedRequest
    ) {
        return this.rapportsService.create(
            chantierId,
            dto,
            request.user
        );
    }

    @Get('chantiers/:chantierId/rapports')
    findAll(
        @Param('chantierId', UuidValidationPipe) chantierId: string,
        @Req() request: AuthenticatedRequest
    ) {
        return this.rapportsService.findAll(
            chantierId,
            request.user
        );
    }

    @Get('rapports/:id')
    findOne(
        @Param('id', UuidValidationPipe) id: string,
        @Req() request: AuthenticatedRequest
    ) {
        return this.rapportsService.findOne(id, request.user);
    }
}
