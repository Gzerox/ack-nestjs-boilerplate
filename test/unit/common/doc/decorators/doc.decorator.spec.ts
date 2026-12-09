import { HttpStatus } from '@nestjs/common';
import { z } from 'zod';
import { createSchema } from 'zod-openapi';
import { EnumAwsStatusCodeError } from '@common/aws/enums/aws.status-code.enum';
import { EnumDatabaseStatusCodeError } from '@common/database/enums/database.status-code.enum';
import { EnumRequestStatusCodeError } from '@common/request/enums/request.status-code.enum';
import { EnumRedisStatusCodeError } from '@common/redis/enums/redis.status-code.enum';
import {
    Doc,
    DocErrors,
    DocSecurity,
    DocSuccess,
} from '@common/doc/decorators/doc.decorator';
import type { IDocResponseEntry } from '@common/doc/interfaces/doc.interface';
import {
    DocResponseEntryMetaKey,
    DocSecurityMetaKey,
} from '@common/doc/constants/doc.constant';
import { getHeaderParameterNames } from '@test/unit/helpers/test.unit.decorator.helper';
import { ResponseErrorSchema } from '@common/response/dtos/response.error.dto';
import { EnumRequestHeader } from '@common/request/enums/request.enum';

const ApiResponseMetaKey = 'swagger/apiResponse';
const ApiOperationMetaKey = 'swagger/apiOperation';
const ApiParametersMetaKey = 'swagger/apiParameters';
const ApiSecurityMetaKey = 'swagger/apiSecurity';

interface IApiResponseEntry {
    description: string;
    standardSchema?: z.ZodObject;
    content?: Record<string, { schema: unknown; examples: unknown }>;
}

interface IMethodDescriptor {
    value: () => void;
}

describe('doc.decorator', () => {
    const required: IDocResponseEntry = {
        httpStatus: HttpStatus.UNAUTHORIZED,
        module: 'apiKey',
        statusCode: 11,
        statusCodeKey: 'required',
        messagePath: 'apiKey.error.required',
    };
    const invalid: IDocResponseEntry = {
        ...required,
        statusCode: 12,
        statusCodeKey: 'invalid',
        messagePath: 'apiKey.error.invalid',
    };
    const notFound: IDocResponseEntry = {
        httpStatus: HttpStatus.NOT_FOUND,
        module: 'user',
        statusCode: 13,
        statusCodeKey: 'notFound',
        messagePath: 'user.error.notFound',
    };

    describe('DocErrors', () => {
        it('records every entry in the given order and writes no response', () => {
            const descriptor: IMethodDescriptor = { value: vi.fn() };

            DocErrors(required, notFound)({}, 'exampleMethod', descriptor);

            expect(
                Reflect.getMetadata(DocResponseEntryMetaKey, descriptor.value)
            ).toEqual([required, notFound]);
            expect(
                Reflect.getMetadata(ApiResponseMetaKey, descriptor.value)
            ).toBeUndefined();
        });

        it('appends to the recorded entries and records a repeated entry once', () => {
            const descriptor: IMethodDescriptor = { value: vi.fn() };

            DocErrors(required)({}, 'exampleMethod', descriptor);
            DocErrors(required, invalid)({}, 'exampleMethod', descriptor);

            expect(
                Reflect.getMetadata(DocResponseEntryMetaKey, descriptor.value)
            ).toEqual([required, invalid]);
        });
    });

    describe('DocSecurity', () => {
        it('appends the scheme name and writes no security requirement', () => {
            const descriptor: IMethodDescriptor = { value: vi.fn() };

            DocSecurity('xApiKey')({}, 'exampleMethod', descriptor);
            DocSecurity('accessToken')({}, 'exampleMethod', descriptor);

            expect(
                Reflect.getMetadata(DocSecurityMetaKey, descriptor.value)
            ).toEqual(['xApiKey', 'accessToken']);
            expect(
                Reflect.getMetadata(ApiSecurityMetaKey, descriptor.value)
            ).toBeUndefined();
        });
    });

    describe('DocSuccess', () => {
        it('writes the envelope with the route status and message path as examples', () => {
            const descriptor: IMethodDescriptor = { value: vi.fn() };

            DocSuccess({
                httpStatus: HttpStatus.CREATED,
                messagePath: 'user.create',
                schema: z.object({
                    statusCode: z.number(),
                    message: z.string(),
                    data: z.object({ id: z.string() }),
                }),
            })({}, 'exampleMethod', descriptor);

            const responses = Reflect.getMetadata(
                ApiResponseMetaKey,
                descriptor.value
            ) as Record<number, IApiResponseEntry>;
            const response = responses[HttpStatus.CREATED]!;
            expect(response.description).toBe('Created');
            expect(
                createSchema(response.standardSchema!, { io: 'output' }).schema
            ).toMatchObject({
                properties: {
                    statusCode: { example: HttpStatus.CREATED },
                    message: { example: 'user.create' },
                    data: { properties: { id: { type: 'string' } } },
                },
            });
        });
    });

    describe('Doc', () => {
        it('composes the operation, header and global-error decorators on the method', () => {
            const descriptor: IMethodDescriptor = { value: vi.fn() };

            Doc({
                summary: 'Test operation',
                operation: 'testOperation',
                description: 'A test operation',
                deprecated: true,
            })({}, 'exampleMethod', descriptor);

            const operation = Reflect.getMetadata(
                ApiOperationMetaKey,
                descriptor.value
            ) as Record<string, unknown>;
            expect(operation).toMatchObject({
                summary: 'Test operation',
                operationId: 'testOperation',
                description: 'A test operation',
                deprecated: true,
            });

            const headers = Reflect.getMetadata(
                ApiParametersMetaKey,
                descriptor.value
            ) as { name: string; in: string }[];
            expect(getHeaderParameterNames(headers)).toEqual([
                EnumRequestHeader.customLang,
                EnumRequestHeader.id,
                EnumRequestHeader.correlationId,
            ]);

            const stored = Reflect.getMetadata(
                DocResponseEntryMetaKey,
                descriptor.value
            ) as IDocResponseEntry[];
            expect(stored.length).toBeGreaterThan(1);
        });

        it('writes one response per status, each recorded error as one inline example', () => {
            const descriptor: IMethodDescriptor = { value: vi.fn() };

            DocErrors(required)({}, 'exampleMethod', descriptor);
            DocErrors(required, invalid, notFound)(
                {},
                'exampleMethod',
                descriptor
            );
            Doc()({}, 'exampleMethod', descriptor);

            const responses = Reflect.getMetadata(
                ApiResponseMetaKey,
                descriptor.value
            ) as Record<number, IApiResponseEntry>;
            expect(responses[HttpStatus.UNAUTHORIZED]).toEqual({
                description: 'Unauthorized',
                standardSchema: ResponseErrorSchema,
                examples: {
                    'apiKey.error.required': {
                        summary: '11 — apiKey.error.required',
                        value: {
                            statusCode: 11,
                            statusCodeKey: 'required',
                            module: 'apiKey',
                            message: 'apiKey.error.required',
                        },
                    },
                    'apiKey.error.invalid': {
                        summary: '12 — apiKey.error.invalid',
                        value: {
                            statusCode: 12,
                            statusCodeKey: 'invalid',
                            module: 'apiKey',
                            message: 'apiKey.error.invalid',
                        },
                    },
                },
            });
            expect(responses[HttpStatus.NOT_FOUND]).toEqual({
                description: 'Not Found',
                standardSchema: ResponseErrorSchema,
                examples: {
                    'user.error.notFound': {
                        summary: '13 — user.error.notFound',
                        value: {
                            statusCode: 13,
                            statusCodeKey: 'notFound',
                            module: 'user',
                            message: 'user.error.notFound',
                        },
                    },
                },
            });
        });

        it('adds the errors sample of a validation entry to its example', () => {
            const descriptor: IMethodDescriptor = { value: vi.fn() };
            const errors = [
                { key: 'tooSmall', property: 'email', message: 'too short' },
            ];

            DocErrors({
                httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
                module: 'request',
                statusCode: 14,
                statusCodeKey: 'validation',
                messagePath: 'request.error.sample',
                errors,
            })({}, 'exampleMethod', descriptor);
            Doc()({}, 'exampleMethod', descriptor);

            const responses = Reflect.getMetadata(
                ApiResponseMetaKey,
                descriptor.value
            ) as Record<
                number,
                { examples: Record<string, { value: { errors?: unknown } }> }
            >;
            expect(
                responses[HttpStatus.UNPROCESSABLE_ENTITY]!.examples[
                    'request.error.sample'
                ]!.value.errors
            ).toEqual(errors);
        });

        it.each([
            ['both schemes', ['xApiKey', 'accessToken']],
            ['the one scheme', ['xApiKey']],
        ])(
            'writes one security requirement holding %s recorded',
            (_label, names) => {
                const descriptor: IMethodDescriptor = { value: vi.fn() };
                for (const name of names) {
                    DocSecurity(name)({}, 'exampleMethod', descriptor);
                }

                Doc()({}, 'exampleMethod', descriptor);

                const security = Reflect.getMetadata(
                    ApiSecurityMetaKey,
                    descriptor.value
                ) as Record<string, string[]>[];
                expect(security).toHaveLength(1);
                expect(Object.keys(security[0]!)).toEqual(names);
            }
        );

        it('writes no security requirement when no scheme is recorded', () => {
            const descriptor: IMethodDescriptor = { value: vi.fn() };

            Doc()({}, 'exampleMethod', descriptor);

            expect(
                Reflect.getMetadata(ApiSecurityMetaKey, descriptor.value)
            ).toBeUndefined();
        });

        it.each([
            [
                HttpStatus.SERVICE_UNAVAILABLE,
                'redis',
                EnumRedisStatusCodeError.unavailable,
                'unavailable',
                'redis.error.unavailable',
            ],
            [
                HttpStatus.SERVICE_UNAVAILABLE,
                'database',
                EnumDatabaseStatusCodeError.unavailable,
                'unavailable',
                'database.error.unavailable',
            ],
            [
                HttpStatus.SERVICE_UNAVAILABLE,
                'aws',
                EnumAwsStatusCodeError.unavailable,
                'unavailable',
                'aws.error.unavailable',
            ],
            [
                HttpStatus.INTERNAL_SERVER_ERROR,
                'request',
                EnumRequestStatusCodeError.contextMissing,
                'contextMissing',
                'request.error.contextMissing',
            ],
            [
                HttpStatus.TOO_MANY_REQUESTS,
                'http',
                HttpStatus.TOO_MANY_REQUESTS,
                'tooManyRequests',
                'http.429',
            ],
        ])(
            'records the global error at status %i of module %s',
            (httpStatus, module, statusCode, statusCodeKey, messagePath) => {
                const descriptor: IMethodDescriptor = { value: vi.fn() };

                Doc()({}, 'exampleMethod', descriptor);

                expect(
                    Reflect.getMetadata(
                        DocResponseEntryMetaKey,
                        descriptor.value
                    )
                ).toContainEqual({
                    httpStatus,
                    module,
                    statusCode,
                    statusCodeKey,
                    messagePath,
                });
            }
        );

        it('documents every entry the errors option lists after the global kit', () => {
            const descriptor: IMethodDescriptor = { value: vi.fn() };

            Doc({ summary: 'test operation', errors: [required, notFound] })(
                {},
                'exampleMethod',
                descriptor
            );

            const stored = Reflect.getMetadata(
                DocResponseEntryMetaKey,
                descriptor.value
            ) as IDocResponseEntry[];
            expect(stored.slice(-2)).toEqual([required, notFound]);

            const responses = Reflect.getMetadata(
                ApiResponseMetaKey,
                descriptor.value
            ) as Record<number, IApiResponseEntry>;
            expect(responses[HttpStatus.UNAUTHORIZED]).toBeDefined();
            expect(responses[HttpStatus.NOT_FOUND]).toBeDefined();
        });

        it('documents no endpoint error when the errors option is absent', () => {
            const descriptor: IMethodDescriptor = { value: vi.fn() };

            Doc({ summary: 'test operation' })({}, 'exampleMethod', descriptor);

            const responses = Reflect.getMetadata(
                ApiResponseMetaKey,
                descriptor.value
            ) as Record<number, IApiResponseEntry>;
            expect(responses[HttpStatus.BAD_REQUEST]).toBeUndefined();
            expect(responses[HttpStatus.FORBIDDEN]).toBeUndefined();
        });
    });
});
