import {
    Injectable,
    PipeTransform,
    BadRequestException
} from '@nestjs/common';
import { isUUID } from 'class-validator';

@Injectable()
export class UuidValidationPipe implements PipeTransform<string, string> {
    transform(value: string): string {
        if (!isUUID(value)) {
            throw new BadRequestException('Identifiant invalide');
        }

        return value;
    }
}
