import { STATUS_CODES } from 'node:http';
import { applyDecorators } from '@nestjs/common';
import {
    ApiHeaders,
    ApiOperation,
    ApiResponse,
    ApiSecurity,
} from '@nestjs/swagger';
import type {
    IDocOptions,
    IDocResponseEntry,
    IDocSuccessOptions,
} from '@common/doc/interfaces/doc.interface';
import { EnumMessageLanguage } from '@common/message/enums/message.enum';
import {
    DocGlobalErrors,
    DocResponseEntryMetaKey,
    DocSecurityMetaKey,
} from '@common/doc/constants/doc.constant';
import { faker } from '@faker-js/faker';
import { EnumRequestHeader } from '@common/request/enums/request.enum';
import { ResponseErrorSchema } from '@common/response/dtos/response.error.dto';

/** @public */
export function DocErrors(...entries: IDocResponseEntry[]): MethodDecorator {
    return (_target, _propertyKey, descriptor): void => {
        const method = descriptor.value as object;
        const stored =
            (Reflect.getMetadata(DocResponseEntryMetaKey, method) as
                IDocResponseEntry[] | undefined) ?? [];
        const recorded = new Map(
            [...stored, ...entries].map(entry => [
                `${entry.httpStatus}:${entry.statusCode}:${entry.messagePath}`,
                entry,
            ])
        );

        Reflect.defineMetadata(
            DocResponseEntryMetaKey,
            [...recorded.values()],
            method
        );
    };
}

/** @public */
export function DocSecurity(name: string): MethodDecorator {
    return (_target, _propertyKey, descriptor): void => {
        const method = descriptor.value as object;
        const stored =
            (Reflect.getMetadata(DocSecurityMetaKey, method) as
                string[] | undefined) ?? [];

        Reflect.defineMetadata(DocSecurityMetaKey, [...stored, name], method);
    };
}

/** @public */
export function DocSuccess({
    httpStatus,
    messagePath,
    schema,
}: IDocSuccessOptions): MethodDecorator {
    return ApiResponse({
        status: httpStatus,
        description: STATUS_CODES[httpStatus]!,
        standardSchema: schema.extend({
            statusCode: schema.shape.statusCode.meta({ example: httpStatus }),
            message: schema.shape.message.meta({ example: messagePath }),
        }),
    });
}

/** @public */
export function Doc(options?: IDocOptions): MethodDecorator {
    const summary = options?.summary ?? null;
    const deprecated = options?.deprecated ?? null;
    const description = options?.description ?? null;
    const operationId = options?.operation ?? null;
    const errors = options?.errors ?? [];

    const writeErrors: MethodDecorator = (
        target,
        propertyKey,
        descriptor
    ): void => {
        const entries = Reflect.getMetadata(
            DocResponseEntryMetaKey,
            descriptor.value as object
        ) as IDocResponseEntry[];
        const entriesByStatus = Map.groupBy(entries, entry => entry.httpStatus);

        for (const [httpStatus, statusEntries] of entriesByStatus) {
            ApiResponse({
                status: httpStatus,
                description: STATUS_CODES[httpStatus]!,
                standardSchema: ResponseErrorSchema,
                examples: Object.fromEntries(
                    statusEntries.map(entry => {
                        const sampleErrors = entry.errors ?? null;

                        return [
                            entry.messagePath,
                            {
                                summary: `${entry.statusCode} — ${entry.messagePath}`,
                                value: {
                                    statusCode: entry.statusCode,
                                    statusCodeKey: entry.statusCodeKey,
                                    module: entry.module,
                                    message: entry.messagePath,
                                    ...(sampleErrors !== null && {
                                        errors: sampleErrors,
                                    }),
                                },
                            },
                        ];
                    })
                ),
            })(target, propertyKey, descriptor);
        }
    };

    const writeSecurity: MethodDecorator = (
        target,
        propertyKey,
        descriptor
    ): void => {
        const names =
            (Reflect.getMetadata(
                DocSecurityMetaKey,
                descriptor.value as object
            ) as string[] | undefined) ?? [];

        if (names.length > 0) {
            ApiSecurity(Object.fromEntries(names.map(name => [name, []])))(
                target,
                propertyKey,
                descriptor
            );
        }
    };

    return applyDecorators(
        ApiOperation({
            ...(summary !== null && { summary }),
            ...(deprecated !== null && { deprecated }),
            ...(description !== null && { description }),
            ...(operationId !== null && { operationId }),
        }),
        ApiHeaders([
            {
                name: EnumRequestHeader.customLang,
                description: 'Custom language header',
                required: false,
                schema: {
                    default: EnumMessageLanguage.en,
                    example: EnumMessageLanguage.en,
                    type: 'string',
                },
            },
            {
                name: EnumRequestHeader.id,
                description:
                    'Request identifier; a valid value is kept, otherwise the server generates one',
                required: false,
                schema: {
                    example: faker.string.uuid(),
                    type: 'string',
                },
            },
            {
                name: EnumRequestHeader.correlationId,
                description:
                    'Correlation identifier for tracking requests across services',
                required: false,
                schema: {
                    example: faker.string.uuid(),
                    type: 'string',
                },
            },
        ]),
        DocErrors(...DocGlobalErrors, ...errors),
        writeErrors,
        writeSecurity
    );
}
