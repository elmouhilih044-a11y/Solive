import {
    IsString,
    IsNotEmpty,
    IsEnum
} from 'class-validator';
import {
    TypeIncident,
    GraviteIncident
} from '../../generated/prisma/client';

export class CreateIncidentDto {
    @IsString()
    @IsNotEmpty()
    titre!: string;

    @IsString()
    @IsNotEmpty()
    description!: string;

    @IsEnum(TypeIncident)
    type!: TypeIncident;

    @IsEnum(GraviteIncident)
    gravite!: GraviteIncident;
}
