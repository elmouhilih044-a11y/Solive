import { IsEnum } from 'class-validator';
import { StatutNonConformite } from '../../generated/prisma/client';

export class UpdateStatutDto {
    @IsEnum(StatutNonConformite)
    statut!: StatutNonConformite;
}
