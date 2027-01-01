import { IsOptional, IsString, IsEnum, IsInt, Min, Max } from 'class-validator';

import { Type } from 'class-transformer';
import { StatutChantier } from '../../generated/prisma/client';

export class QueryChantierDto {
  @IsOptional()
  @IsString()
  ville?: string;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(StatutChantier)
  statut?: StatutChantier;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 10;
}
