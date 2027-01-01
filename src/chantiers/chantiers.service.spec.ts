import {
    ForbiddenException,
    NotFoundException,
    BadRequestException
} from '@nestjs/common';
import { ChantiersService } from './chantiers.service';
import { PrismaService } from '../prisma/prisma.service';
import { Role, StatutChantier } from '../generated/prisma/client';
import type { JwtPayload } from '../common/interfaces';

describe('ChantiersService', () => {
    const prisma = {
        chantier: {
            findFirst: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            findMany: jest.fn(),
            count: jest.fn()
        },
        user: {
            findUnique: jest.fn()
        },
        $transaction: jest.fn()
    };

    const service = new ChantiersService(
        prisma as unknown as PrismaService
    );

    const admin: JwtPayload = {
        sub: 'admin-id',
        email: 'admin@test.com',
        role: Role.ADMIN
    };

    const chef: JwtPayload = {
        sub: 'chef-id',
        email: 'chef@test.com',
        role: Role.CHEF_CHANTIER
    };

    const dto = {
        nom: 'Chantier test',
        description: 'Description test',
        ville: 'Marrakech',
        statut: StatutChantier.PLANIFIE,
        dateDebut: '2027-01-01',
        dateFinPrevue: '2027-12-31'
    };

    beforeEach(() => {
        jest.resetAllMocks();
    });

    it('should create a chantier as admin', async () => {
        prisma.chantier.create.mockResolvedValue({
            id: 'chantier-id',
            ...dto
        });

        const result = await service.create(dto, admin);

        expect(result.id).toBe('chantier-id');
    });

    it('should reject creation by chef', async () => {
        await expect(service.create(dto, chef))
            .rejects.toThrow(ForbiddenException);
    });

    it('should reject invalid dates', async () => {
        await expect(service.create({
            ...dto,
            dateFinPrevue: '2026-01-01'
        }, admin)).rejects.toThrow(BadRequestException);
    });

    it('should reject a missing chantier', async () => {
        prisma.chantier.findFirst.mockResolvedValue(null);

        await expect(service.findOne('missing-id', admin))
            .rejects.toThrow(NotFoundException);
    });

    it('should restrict chef access to assigned chantiers', async () => {
        prisma.chantier.findFirst.mockResolvedValue(null);

        await expect(service.findOne('chantier-id', chef))
            .rejects.toThrow(NotFoundException);

        expect(prisma.chantier.findFirst).toHaveBeenCalledWith({
            where: {
                id: 'chantier-id',
                chefChantierId: chef.sub
            }
        });
    });
});
