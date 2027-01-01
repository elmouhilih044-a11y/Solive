import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

describe('AuthController', () => {
    let controller: AuthController;

    const authService = {
        login: jest.fn(),
        getProfile: jest.fn()
    };

    beforeEach(async () => {
        jest.resetAllMocks();

        const module: TestingModule = await Test.createTestingModule({
            controllers: [AuthController],
            providers: [
                {
                    provide: AuthService,
                    useValue: authService
                }
            ]
        })
        .overrideGuard(JwtAuthGuard)
        .useValue({
            canActivate: () => true
        })
        .compile();

        controller = module.get(AuthController);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    it('should return an access token', async () => {
        const dto = {
            email: 'admin@solive.test',
            password: 'Test1234!'
        };

        authService.login.mockResolvedValue({
            accessToken: 'test-token'
        });

        await expect(controller.login(dto)).resolves.toEqual({
            accessToken: 'test-token'
        });

        expect(authService.login).toHaveBeenCalledWith(dto);
    });
});
