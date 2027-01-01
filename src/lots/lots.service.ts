import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { ChantiersService } from '../chantiers/chantiers.service';

import { CreateLotDto } from './dto/create-lot.dto';
import { UpdateLotDto } from './dto/update-lot.dto';

import { Role } from '../generated/prisma/client';

import type { LotTechnique, JwtPayload } from '../common/interfaces';

@Injectable()
export class LotsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly chantiersService: ChantiersService,
  ) {}

  async create(
    chantierId: string,
    dto: CreateLotDto,
    user: JwtPayload,
  ): Promise<LotTechnique> {
    this.checkWritePermission(user);

    await this.chantiersService.findOne(chantierId, user);

    return this.prisma.lotTechnique.create({
      data: {
        nom: dto.nom,
        budgetPrevu: dto.budgetPrevu,
        avancement: dto.avancement ?? 0,
        chantierId,
      },
    });
  }

  async findAll(chantierId: string, user: JwtPayload): Promise<LotTechnique[]> {
    await this.chantiersService.findOne(chantierId, user);

    return this.prisma.lotTechnique.findMany({
      where: {
        chantierId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string, user: JwtPayload): Promise<LotTechnique> {
    const lot = await this.prisma.lotTechnique.findFirst({
      where: {
        id,
        ...(user.role === Role.CHEF_CHANTIER
          ? {
              chantier: {
                chefChantierId: user.sub,
              },
            }
          : {}),
      },
    });

    if (!lot) {
      throw new NotFoundException('Lot technique introuvable');
    }

    return lot;
  }

  async update(
    id: string,
    dto: UpdateLotDto,
    user: JwtPayload,
  ): Promise<LotTechnique> {
    this.checkWritePermission(user);

    await this.findOne(id, user);

    return this.prisma.lotTechnique.update({
      where: {
        id,
      },
      data: {
        ...dto,
      },
    });
  }

  async getAvancement(
    chantierId: string,
    user: JwtPayload,
  ): Promise<{
    chantierId: string;
    nombreLots: number;
    avancementGlobal: number;
  }> {
    await this.chantiersService.findOne(chantierId, user);

    const result = await this.prisma.lotTechnique.aggregate({
      where: {
        chantierId,
      },
      _avg: {
        avancement: true,
      },
      _count: {
        id: true,
      },
    });

    return {
      chantierId,
      nombreLots: result._count.id,
      avancementGlobal: Number((result._avg.avancement ?? 0).toFixed(2)),
    };
  }

  private checkWritePermission(user: JwtPayload): void {
    if (user.role !== Role.ADMIN && user.role !== Role.CONDUCTEUR) {
      throw new ForbiddenException('Action non autorisée');
    }
  }
}
