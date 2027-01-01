import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import type { JwtPayload } from '../common/interfaces';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService
    ) {}

    async login(dto: LoginDto): Promise<{ accessToken: string }> {
        const user = await this.usersService.findByEmail(dto.email);

        if (!user) {
            throw new UnauthorizedException('Identifiants incorrects');
        }

        const validPassword = await this.usersService.comparePassword(
            dto.password,
            user.passwordHash
        );

        if (!validPassword) {
            throw new UnauthorizedException('Identifiants incorrects');
        }

        const payload: JwtPayload = {
            sub: user.id,
            email: user.email,
            role: user.role
        };

        return {
            accessToken: await this.jwtService.signAsync(payload)
        };
    }

    async getProfile(id: string) {
        const user = await this.usersService.findById(id);

        if (!user) {
            throw new UnauthorizedException('Utilisateur introuvable');
        }

        return user;
    }
}
