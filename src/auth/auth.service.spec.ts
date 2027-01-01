import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { Role } from '../generated/prisma/client';

describe('AuthService', () => {
    let service: AuthService;

    const usersService = {
        findByEmail: jest.fn(),
        comparePassword: jest.fn()
    };

    const jwtService = {
        signAsync: jest.fn()
    };

    beforeEach(async () => {
        jest.resetAllMocks();

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                {
                    provide: UsersService,
                    useValue: usersService
                },
                {
                    provide: JwtService,
                    useValue: jwtService
                }
            ]
        }).compile();

        service = module.get(AuthService);
    });

    const dto = {
        email: 'admin@solive.test',
        password: 'Test1234!'
    };

    const user = {
        id: 'user-id',
        email: dto.email,
        passwordHash: 'hashed-password',
        role: Role.ADMIN
    };

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should return a token with valid credentials', async () => {
        usersService.findByEmail.mockResolvedValue(user);
        usersService.comparePassword.mockResolvedValue(true);
        jwtService.signAsync.mockResolvedValue('test-token');

        await expect(service.login(dto)).resolves.toEqual({
            accessToken: 'test-token'
        });
    });

    it('should reject an unknown email', async () => {
        usersService.findByEmail.mockResolvedValue(null);

        await expect(service.login(dto)).rejects.toThrow(
            UnauthorizedException
        );
    });

    it('should reject an incorrect password', async () => {
        usersService.findByEmail.mockResolvedValue(user);
        usersService.comparePassword.mockResolvedValue(false);

        await expect(service.login(dto)).rejects.toThrow(
            UnauthorizedException
        );

        expect(jwtService.signAsync).not.toHaveBeenCalled();
    });
});
