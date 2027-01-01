import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    Logger
} from '@nestjs/common';
import type { Request } from 'express';
import { Observable, finalize } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
    private readonly logger = new Logger(LoggingInterceptor.name);

    intercept(
        context: ExecutionContext,
        next: CallHandler<unknown>
    ): Observable<unknown> {
        const request = context.switchToHttp().getRequest<Request>();
        const start = Date.now();

        return next.handle().pipe(
            finalize(() => {
                const duration = Date.now() - start;

                this.logger.log(
                    `${request.method} ${request.originalUrl} ${duration}ms`
                );
            })
        );
    }
}
