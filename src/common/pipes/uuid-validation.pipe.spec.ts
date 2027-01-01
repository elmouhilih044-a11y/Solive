import { BadRequestException } from '@nestjs/common';
import { UuidValidationPipe } from './uuid-validation.pipe';

describe('UuidValidationPipe', () => {
    const pipe = new UuidValidationPipe();

    it('should accept a valid UUID', () => {
        const id = '394fa147-a432-4f6a-8d16-35946bb9248c';

        expect(pipe.transform(id)).toBe(id);
    });

    it('should reject an invalid UUID', () => {
        expect(() => pipe.transform('123')).toThrow(
            BadRequestException
        );
    });

    it('should reject an empty value', () => {
        expect(() => pipe.transform('')).toThrow(
            BadRequestException
        );
    });
});
