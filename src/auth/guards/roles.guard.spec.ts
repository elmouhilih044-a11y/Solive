import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { Role } from '../../generated/prisma/client';

describe('RolesGuard', () => {
    const reflector = new Reflector();
    const guard = new RolesGuard(reflector);

    function createContext(role: Role): ExecutionContext {
        return {
            getHandler: jest.fn(),
            getClass: jest.fn(),
            switchToHttp: () => ({
                getRequest: () => ({
                    user: { role }
                })
            })
        } as unknown as ExecutionContext;
    }

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should allow access without required roles', () => {
        jest.spyOn(reflector, 'getAllAndOverride')
            .mockReturnValue(undefined);

        expect(
            guard.canActivate(createContext(Role.CHEF_CHANTIER))
        ).toBe(true);
    });

    it('should allow an administrator', () => {
        jest.spyOn(reflector, 'getAllAndOverride')
            .mockReturnValue([Role.ADMIN]);

        expect(
            guard.canActivate(createContext(Role.ADMIN))
        ).toBe(true);
    });

    it('should reject an unauthorized role', () => {
        jest.spyOn(reflector, 'getAllAndOverride')
            .mockReturnValue([Role.ADMIN]);

        expect(
            guard.canActivate(createContext(Role.CHEF_CHANTIER))
        ).toBe(false);
    });
});
