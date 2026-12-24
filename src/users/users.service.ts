import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { User } from '../generated/prisma/client';
import * as bcrypt from 'bcrypt'

@Injectable()
export class UsersService {
    constructor(private readonly prisma: PrismaService) { }
    async findByEmail(email: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { email },

        })
    }

    async findById(id: string): Promise<Pick<User, 'id' | 'nom' | 'email' | 'role'> | null> {
        return this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                nom: true,
                email: true,
                role: true


            }
        })
    }

    async hashPassword(password: string): Promise<string> {
        return bcrypt.hash(password, 12)
    }

    async comparePassword(password: string, passwordHash: string): Promise<boolean> {
        return bcrypt.compare(password, passwordHash)
    }

}
