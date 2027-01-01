import {
    ForbiddenException,
    BadRequestException
} from '@nestjs/common';
import { IncidentsService } from './incidents.service';
import { PrismaService } from '../prisma/prisma.service';
import { ChantiersService } from '../chantiers/chantiers.service';
import {
    Role,
    StatutNonConformite
} from '../generated/prisma/client';
import type { JwtPayload } from '../common/interfaces';

describe('IncidentsService', () => {
    const prisma = {
        nonConformite: {
            findUnique: jest.fn(),
            update: jest.fn()
        }
    };

    const chantiersService = {
        findOne: jest.fn()
    };

    const service = new IncidentsService(
        prisma as unknown as PrismaService,
        chantiersService as unknown as ChantiersService
    );

    const admin: JwtPayload = {
        sub: 'admin-id',
        email: 'admin@test.com',
        role: Role.ADMIN
    };

    beforeEach(() => {
        jest.resetAllMocks();
    });

    it('should move an incident to EN_CORRECTION', async () => {
        prisma.nonConformite.findUnique.mockResolvedValue({
            id: 'incident-id',
            chantierId: 'chantier-id',
            statut: StatutNonConformite.OUVERTE
        });

        prisma.nonConformite.update.mockResolvedValue({
            statut: StatutNonConformite.EN_CORRECTION
        });

        const result = await service.updateStatut(
            'incident-id',
            { statut: StatutNonConformite.EN_CORRECTION },
            admin
        );

        expect(result.statut)
            .toBe(StatutNonConformite.EN_CORRECTION);
    });

    it('should close an incident in correction', async () => {
        prisma.nonConformite.findUnique.mockResolvedValue({
            id: 'incident-id',
            chantierId: 'chantier-id',
            statut: StatutNonConformite.EN_CORRECTION
        });

        prisma.nonConformite.update.mockResolvedValue({
            statut: StatutNonConformite.CLOTUREE
        });

        const result = await service.cloturer(
            'incident-id',
            { commentaireCloture: 'Probleme resolu' },
            admin
        );

        expect(result.statut).toBe(StatutNonConformite.CLOTUREE);
    });

    it('should reject direct closure of an open incident', async () => {
        prisma.nonConformite.findUnique.mockResolvedValue({
            id: 'incident-id',
            chantierId: 'chantier-id',
            statut: StatutNonConformite.OUVERTE
        });

        await expect(service.cloturer(
            'incident-id',
            { commentaireCloture: 'Test' },
            admin
        )).rejects.toThrow(BadRequestException);
    });

    it('should prevent chef from closing incidents', async () => {
        await expect(service.cloturer(
            'incident-id',
            { commentaireCloture: 'Test' },
            {
                ...admin,
                role: Role.CHEF_CHANTIER
            }
        )).rejects.toThrow(ForbiddenException);
    });
});
