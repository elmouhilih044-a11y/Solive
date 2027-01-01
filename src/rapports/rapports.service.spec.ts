import {
    BadRequestException,
    ForbiddenException
} from '@nestjs/common';
import { RapportsService } from './rapports.service';
import { PrismaService } from '../prisma/prisma.service';
import { ChantiersService } from '../chantiers/chantiers.service';
import { Role, StatutChantier } from '../generated/prisma/client';
import type { JwtPayload } from '../common/interfaces';

describe('RapportsService', () => {
    const prisma = {
        rapportJournalier: {
            create: jest.fn(),
            findMany: jest.fn()
        }
    };

    const chantiersService = {
        findOne: jest.fn()
    };

    const service = new RapportsService(
        prisma as unknown as PrismaService,
        chantiersService as unknown as ChantiersService
    );

    const chef: JwtPayload = {
        sub: 'chef-id',
        email: 'chef@test.com',
        role: Role.CHEF_CHANTIER
    };

    const dto = {
        date: '2027-01-01',
        meteo: 'Ensoleille',
        effectif: 10,
        commentaire: 'Travaux en cours',
        avancement: 30
    };

    beforeEach(() => {
        jest.resetAllMocks();
    });

    it('should create a report', async () => {
        chantiersService.findOne.mockResolvedValue({
            statut: StatutChantier.EN_COURS
        });

        prisma.rapportJournalier.create.mockResolvedValue({
            id: 'rapport-id',
            ...dto
        });

        const result = await service.create(
            'chantier-id',
            dto,
            chef
        );

        expect(result.id).toBe('rapport-id');
    });

    it('should reject reports for completed chantiers', async () => {
        chantiersService.findOne.mockResolvedValue({
            statut: StatutChantier.TERMINE
        });

        await expect(
            service.create('chantier-id', dto, chef)
        ).rejects.toThrow(BadRequestException);
    });

    it('should reject unauthorized report creation', async () => {
        await expect(service.create('chantier-id', dto, {
            ...chef,
            role: Role.ADMIN
        })).rejects.toThrow(ForbiddenException);
    });
});
