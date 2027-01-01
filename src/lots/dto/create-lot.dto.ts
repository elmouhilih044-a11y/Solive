import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  Min,
  Max,
} from 'class-validator';

export class CreateLotDto {
  @IsString()
  @IsNotEmpty()
  nom!: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(9999999999.99)
  budgetPrevu!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  avancement?: number;
}
