import {
    IsDateString,
    IsString,
    IsNotEmpty,
    IsInt,
    IsNumber,
    Min,
    Max
} from 'class-validator';

export class CreateRapportDto {
    @IsDateString()
    date!: string;

    @IsString()
    @IsNotEmpty()
    meteo!: string;

    @IsInt()
    @Min(0)
    effectif!: number;

    @IsString()
    @IsNotEmpty()
    commentaire!: string;

    @IsNumber()
    @Min(0)
    @Max(100)
    avancement!: number;
}
