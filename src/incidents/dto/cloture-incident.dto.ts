import { IsString, IsNotEmpty } from 'class-validator';

export class ClotureIncidentDto {
    @IsString()
    @IsNotEmpty()
    commentaireCloture!: string;
}
