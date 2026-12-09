import { Global, Module } from '@nestjs/common';
import type { DynamicModule } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { DocService } from '@common/doc/services/doc.service';

/** Shared module: DocService for the OpenAPI document builder in src/swagger.ts. */
@Global()
@Module({})
export class DocModule {
    static forRoot(): DynamicModule {
        return {
            module: DocModule,
            controllers: [],
            providers: [DocService],
            exports: [DocService],
            imports: [DiscoveryModule],
        };
    }
}
