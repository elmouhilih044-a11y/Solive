import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
    let controller: AppController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [AppController],
            providers: [
                {
                    provide: AppService,
                    useValue: {
                        getHello: () => 'Solive API',
                        getHealth: async () => ({
                            status: 'ok',
                            database: 'connected'
                        })
                    }
                }
            ]
        }).compile();

        controller = module.get(AppController);
    });

    it('should return Solive API', () => {
        expect(controller.getHello()).toBe('Solive API');
    });

    it('should return the health status', async () => {
        expect(await controller.getHealth()).toEqual({
            status: 'ok',
            database: 'connected'
        });
    });
});
