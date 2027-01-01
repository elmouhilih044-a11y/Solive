import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';

describe('UsersService', () => {
    let service: UsersService;

    const prisma = {
        user: {
            findUnique: jest.fn()
        }
    };

    beforeEach(async () => {
        jest.resetAllMocks();

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UsersService,
                {
                    provide: PrismaService,
                    useValue: prisma
                }
            ]
        }).compile();

        service = module.get(UsersService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should find a user by email', async () => {
        const user = {
            email: 'admin@solive.test'
        };

        prisma.user.findUnique.mockResolvedValue(user);

        expect(
            await service.findByEmail(user.email)
        ).toEqual(user);
    });

    it('should return null for an unknown user', async () => {
        prisma.user.findUnique.mockResolvedValue(null);

        expect(
            await service.findByEmail('unknown@test.com')
        ).toBeNull();
    });

    it('should hash and verify a password', async () => {
        const password = 'Test1234!';
        const hash = await service.hashPassword(password);

        expect(hash).not.toBe(password);

        expect(
            await service.comparePassword(password, hash)
        ).toBe(true);

        expect(
            await service.comparePassword('wrong', hash)
        ).toBe(false);
    });
});
