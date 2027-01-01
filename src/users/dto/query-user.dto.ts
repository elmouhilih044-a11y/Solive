import { IsEnum, IsOptional } from 'class-validator';
import { Role } from '../../generated/prisma/client';

export class QueryUserDto {
  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}
