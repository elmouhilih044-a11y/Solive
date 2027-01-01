import {
    Injectable,
    CanActivate,
    ExecutionContext,
    UnauthorizedException
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../../generated/prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator';
import type { JwtPayload } from '../../common/interfaces';

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private readonly reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        const roles = this.reflector.getAllAndOverride<Role[]>(
            ROLES_KEY,
            [context.getHandler(), context.getClass()]
        );

        if (!roles || roles.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest<{
            user?: JwtPayload;
        }>();

        if (!request.user) {
            throw new UnauthorizedException();
        }

        return roles.includes(request.user.role);
    }
}
