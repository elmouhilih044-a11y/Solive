import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsDateString,
  IsOptional,
  IsUUID,
} from 'class-validator';

import { StatutChantier } from '../../generated/prisma/client';

export class CreateChantierDto {
  @IsString()
  @IsNotEmpty()
  nom!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsString()
  @IsNotEmpty()
  ville!: string;

  @IsOptional()
  @IsEnum(StatutChantier)
  statut?: StatutChantier;

  @IsDateString()
  dateDebut!: string;

  @IsDateString()
  dateFinPrevue!: string;

  @IsOptional()
  @IsUUID()
  chefChantierId?: string | null;
}
