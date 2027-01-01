import {
    Injectable,
    NotFoundException,
    BadRequestException,
    ForbiddenException
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ChantiersService } from '../chantiers/chantiers.service';
import { CreateIncidentDto } from './dto/create-incident.dto';
import { UpdateStatutDto } from './dto/update-statut.dto';
import { ClotureIncidentDto } from './dto/cloture-incident.dto';
import {
    Role,
    StatutNonConformite
} from '../generated/prisma/client';
import type {
    JwtPayload,
    NonConformite
} from '../common/interfaces';

@Injectable()
export class IncidentsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly chantiersService: ChantiersService
    ) {}

    async create(
        chantierId: string,
        dto: CreateIncidentDto,
        user: JwtPayload
    ): Promise<NonConformite> {
        await this.chantiersService.findOne(chantierId, user);

        return this.prisma.nonConformite.create({
            data: {
                ...dto,
                chantierId,
                auteurId: user.sub,
                statut: StatutNonConformite.OUVERTE
            }
        });
    }

    async findAll(
        chantierId: string,
        user: JwtPayload
    ): Promise<NonConformite[]> {
        await this.chantiersService.findOne(chantierId, user);

        return this.prisma.nonConformite.findMany({
            where: { chantierId },
            orderBy: { createdAt: 'desc' }
        });
    }

    async findOne(
        id: string,
        user: JwtPayload
    ): Promise<NonConformite> {
        const incident = await this.prisma.nonConformite.findUnique({
            where: { id }
        });

        if (!incident) {
            throw new NotFoundException('Incident introuvable');
        }

        await this.chantiersService.findOne(
            incident.chantierId,
            user
        );

        return incident;
    }

    async updateStatut(
        id: string,
        dto: UpdateStatutDto,
        user: JwtPayload
    ): Promise<NonConformite> {
        this.checkPermission(user);

        const incident = await this.findOne(id, user);

        if (
            incident.statut !== StatutNonConformite.OUVERTE ||
            dto.statut !== StatutNonConformite.EN_CORRECTION
        ) {
            throw new BadRequestException('Transition de statut invalide');
        }

        return this.prisma.nonConformite.update({
            where: { id },
            data: { statut: dto.statut }
        });
    }

    async cloturer(
        id: string,
        dto: ClotureIncidentDto,
        user: JwtPayload
    ): Promise<NonConformite> {
        this.checkPermission(user);

        const incident = await this.findOne(id, user);

        if (incident.statut !== StatutNonConformite.EN_CORRECTION) {
            throw new BadRequestException(
                'L’incident doit être en correction'
            );
        }

        return this.prisma.nonConformite.update({
            where: { id },
            data: {
                statut: StatutNonConformite.CLOTUREE,
                commentaireCloture: dto.commentaireCloture,
                dateCloture: new Date(),
                clotureParId: user.sub
            }
        });
    }

    private checkPermission(user: JwtPayload): void {
        if (
            user.role !== Role.ADMIN &&
            user.role !== Role.CONDUCTEUR
        ) {
            throw new ForbiddenException('Action non autorisée');
        }
    }
}
