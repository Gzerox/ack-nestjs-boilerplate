import { Injectable } from '@nestjs/common';
import { DiscoveryService, MetadataScanner } from '@nestjs/core';
import type { SchemaObject } from '@nestjs/swagger';
import { createSchema } from 'zod-openapi';
import { DocResponseEntryMetaKey } from '@common/doc/constants/doc.constant';
import type {
    IDocErrorComponents,
    IDocErrorExample,
    IDocResponseEntry,
} from '@common/doc/interfaces/doc.interface';
import { ResponseMetadataExample } from '@common/response/constants/response.constant';
import { ResponseErrorSchema } from '@common/response/dtos/response.error.dto';

@Injectable()
export class DocService {
    constructor(
        private readonly discoveryService: DiscoveryService,
        private readonly metadataScanner: MetadataScanner
    ) {}

    private getRecordedErrors(): IDocResponseEntry[] {
        const controllers = this.discoveryService.getControllers();

        return controllers.flatMap(controller => {
            const prototype = Object.getPrototypeOf(
                controller.instance
            ) as Record<string, object>;
            const methodNames =
                this.metadataScanner.getAllMethodNames(prototype);

            return methodNames.flatMap(
                name =>
                    (Reflect.getMetadata(
                        DocResponseEntryMetaKey,
                        prototype[name]!
                    ) as IDocResponseEntry[] | undefined) ?? []
            );
        });
    }

    private buildExample(entry: IDocResponseEntry): IDocErrorExample {
        const errors = entry.errors ?? null;

        return {
            summary: `${entry.statusCode} — ${entry.messagePath}`,
            value: {
                statusCode: entry.statusCode,
                statusCodeKey: entry.statusCodeKey,
                module: entry.module,
                message: entry.messagePath,
                metadata: ResponseMetadataExample,
                ...(errors !== null && { errors }),
            },
        };
    }

    getErrorComponents(): IDocErrorComponents {
        const { components } = createSchema(ResponseErrorSchema, {
            io: 'output',
        });
        const entries = this.getRecordedErrors();

        return {
            schemas: components as unknown as Record<string, SchemaObject>,
            examples: Object.fromEntries(
                entries.map(entry => [
                    entry.messagePath,
                    this.buildExample(entry),
                ])
            ),
        };
    }
}
