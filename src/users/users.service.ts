import { ConflictException, NotFoundException } from '@nestjs/common';
import { Role } from '../generated/prisma/client';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { User } from '../generated/prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}
  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(
    id: string,
  ): Promise<Pick<User, 'id' | 'nom' | 'email' | 'role'> | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        nom: true,
        email: true,
        role: true,
      },
    });
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  async comparePassword(
    password: string,
    passwordHash: string,
  ): Promise<boolean> {
    return bcrypt.compare(password, passwordHash);
  }

  async findAll(role?: Role) {
    return this.prisma.user.findMany({
      where: { role },
      select: {
        id: true,
        nom: true,
        email: true,
        role: true,
      },
    });
  }

  async create(dto: CreateUserDto) {
    const existing = await this.findByEmail(dto.email);

    if (existing) {
      throw new ConflictException('Email déjà utilisé');
    }

    return this.prisma.user.create({
      data: {
        nom: dto.nom,
        email: dto.email,
        role: dto.role,
        passwordHash: await this.hashPassword(dto.password),
      },
      select: {
        id: true,
        nom: true,
        email: true,
        role: true,
      },
    });
  }

  async update(id: string, dto: UpdateUserDto) {
    const user = await this.findById(id);

    if (!user) {
      throw new NotFoundException('Utilisateur introuvable');
    }

    if (dto.email && dto.email !== user.email) {
      const existing = await this.findByEmail(dto.email);

      if (existing) {
        throw new ConflictException('Email déjà utilisé');
      }
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        nom: dto.nom,
        email: dto.email,
        role: dto.role,
        passwordHash: dto.password
          ? await this.hashPassword(dto.password)
          : undefined,
      },
      select: {
        id: true,
        nom: true,
        email: true,
        role: true,
      },
    });
  }
}
