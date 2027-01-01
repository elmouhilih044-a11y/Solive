import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateChantierDto } from './dto/create-chantier.dto';
import { UpdateChantierDto } from './dto/update-chantier.dto';
import { QueryChantierDto } from './dto/query-chantier.dto';

import { Prisma, Role } from '../generated/prisma/client';

import type {
  Chantier,
  JwtPayload,
  PaginatedResponse,
} from '../common/interfaces';

@Injectable()
export class ChantiersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateChantierDto, user: JwtPayload): Promise<Chantier> {
    this.checkWritePermission(user);

    const dateDebut = new Date(dto.dateDebut);
    const dateFinPrevue = new Date(dto.dateFinPrevue);

    this.validateDates(dateDebut, dateFinPrevue);

    if (dto.chefChantierId) {
      await this.validateChef(dto.chefChantierId);
    }

    return this.prisma.chantier.create({
      data: {
        ...dto,
        dateDebut,
        dateFinPrevue,
      },
    });
  }

  async findAll(
    query: QueryChantierDto,
    user: JwtPayload,
  ): Promise<PaginatedResponse<Chantier>> {
    const { search, statut, ville, page, limit } = query;

    const where: Prisma.ChantierWhereInput = {};

    if (user.role === Role.CHEF_CHANTIER) {
      where.chefChantierId = user.sub;
    }

    if (statut) {
      where.statut = statut;
    }

    if (ville) {
      where.ville = {
        equals: ville,
        mode: 'insensitive',
      };
    }

    if (search) {
      where.OR = [
        {
          nom: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          ville: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ];
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.chantier.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.chantier.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string, user: JwtPayload) {
    const chantier = await this.prisma.chantier.findFirst({
      where: { id },
      include: {
        lots: true,
        rapports: {
          orderBy: { date: 'desc' },
          take: 5,
        },
      },
    });

    if (!chantier) {
      throw new NotFoundException('Chantier introuvable');
    }

    if (
      user.role === Role.CHEF_CHANTIER &&
      chantier.chefChantierId !== user.sub
    ) {
      throw new ForbiddenException('Chantier non affecté');
    }

    return chantier;
  }

  async remove(id: string, user: JwtPayload): Promise<Chantier> {
    this.checkWritePermission(user);
    await this.findOne(id, user);

    return this.prisma.$transaction(async (tx) => {
      await tx.nonConformite.deleteMany({ where: { chantierId: id } });
      await tx.rapportJournalier.deleteMany({ where: { chantierId: id } });
      await tx.lotTechnique.deleteMany({ where: { chantierId: id } });
      return tx.chantier.delete({ where: { id } });
    });
  }

  async update(
    id: string,
    dto: UpdateChantierDto,
    user: JwtPayload,
  ): Promise<Chantier> {
    this.checkWritePermission(user);

    const chantier = await this.findOne(id, user);

    const dateDebut = dto.dateDebut
      ? new Date(dto.dateDebut)
      : chantier.dateDebut;

    const dateFinPrevue = dto.dateFinPrevue
      ? new Date(dto.dateFinPrevue)
      : chantier.dateFinPrevue;

    this.validateDates(dateDebut, dateFinPrevue);

    if (dto.chefChantierId) {
      await this.validateChef(dto.chefChantierId);
    }

    return this.prisma.chantier.update({
      where: { id },
      data: {
        ...dto,
        dateDebut,
        dateFinPrevue,
      },
    });
  }

  private checkWritePermission(user: JwtPayload): void {
    if (user.role !== Role.ADMIN && user.role !== Role.CONDUCTEUR) {
      throw new ForbiddenException('Action non autorisée');
    }
  }

  private validateDates(dateDebut: Date, dateFinPrevue: Date): void {
    if (dateFinPrevue < dateDebut) {
      throw new BadRequestException(
        'La date de fin doit être supérieure ou égale à la date de début',
      );
    }
  }

  private async validateChef(id: string): Promise<void> {
    const chef = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!chef || chef.role !== Role.CHEF_CHANTIER) {
      throw new BadRequestException('Chef de chantier invalide');
    }
  }
}
