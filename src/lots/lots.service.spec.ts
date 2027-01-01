import { LotsService } from './lots.service';
import { PrismaService } from '../prisma/prisma.service';
import { ChantiersService } from '../chantiers/chantiers.service';
import { Role } from '../generated/prisma/client';
import type { JwtPayload } from '../common/interfaces';

describe('LotsService', () => {
    const prisma = {
        lotTechnique: {
            aggregate: jest.fn()
        }
    };

    const chantiersService = {
        findOne: jest.fn()
    };

    const service = new LotsService(
        prisma as unknown as PrismaService,
        chantiersService as unknown as ChantiersService
    );

    const user: JwtPayload = {
        sub: 'admin-id',
        email: 'admin@test.com',
        role: Role.ADMIN
    };

    beforeEach(() => {
        jest.resetAllMocks();
        chantiersService.findOne.mockResolvedValue({
            id: 'chantier-id'
        });
    });

    it('should calculate global progress', async () => {
        prisma.lotTechnique.aggregate.mockResolvedValue({
            _avg: { avancement: 50 },
            _count: { id: 3 }
        });

        const result = await service.getAvancement(
            'chantier-id',
            user
        );

        expect(result.avancementGlobal).toBe(50);
        expect(result.nombreLots).toBe(3);
    });

    it('should return zero when there are no lots', async () => {
        prisma.lotTechnique.aggregate.mockResolvedValue({
            _avg: { avancement: null },
            _count: { id: 0 }
        });

        const result = await service.getAvancement(
            'chantier-id',
            user
        );

        expect(result.avancementGlobal).toBe(0);
    });
});
