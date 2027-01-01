import {
    Injectable,
    BadRequestException,
    NotFoundException,
    ForbiddenException
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ChantiersService } from '../chantiers/chantiers.service';
import { CreateRapportDto } from './dto/create-rapport.dto';
import { Role, StatutChantier } from '../generated/prisma/client';
import type {
    JwtPayload,
    RapportJournalier
} from '../common/interfaces';

@Injectable()
export class RapportsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly chantiersService: ChantiersService
    ) {}

    async create(
        chantierId: string,
        dto: CreateRapportDto,
        user: JwtPayload
    ): Promise<RapportJournalier> {
        if (user.role !== Role.CHEF_CHANTIER) {
            throw new ForbiddenException('Action non autorisée');
        }

        const chantier = await this.chantiersService.findOne(
            chantierId,
            user
        );

        if (chantier.statut === StatutChantier.TERMINE) {
            throw new BadRequestException('Ce chantier est terminé');
        }

        return this.prisma.rapportJournalier.create({
            data: {
                ...dto,
                date: new Date(dto.date),
                chantierId,
                auteurId: user.sub
            }
        });
    }

    async findAll(
        chantierId: string,
        user: JwtPayload
    ): Promise<RapportJournalier[]> {
        await this.chantiersService.findOne(chantierId, user);

        return this.prisma.rapportJournalier.findMany({
            where: { chantierId },
            orderBy: { date: 'desc' }
        });
    }

    async findOne(
        id: string,
        user: JwtPayload
    ): Promise<RapportJournalier> {
        const rapport = await this.prisma.rapportJournalier.findUnique({
            where: { id }
        });

        if (!rapport) {
            throw new NotFoundException('Rapport introuvable');
        }

        await this.chantiersService.findOne(
            rapport.chantierId,
            user
        );

        return rapport;
    }
}
