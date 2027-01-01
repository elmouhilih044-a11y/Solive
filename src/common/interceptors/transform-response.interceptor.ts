import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler
} from '@nestjs/common';
import { Observable, map } from 'rxjs';
import type { ApiResponse } from '../interfaces';

@Injectable()
export class TransformResponseInterceptor<T>
    implements NestInterceptor<T, ApiResponse<T>> {

    intercept(
        context: ExecutionContext,
        next: CallHandler<T>
    ): Observable<ApiResponse<T>> {
        return next.handle().pipe(
            map(data => ({
                success: true,
                data,
                timestamp: new Date().toISOString()
            }))
        );
    }
}
