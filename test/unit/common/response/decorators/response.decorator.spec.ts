import { HttpStatus, RequestMethod } from '@nestjs/common';
import type { NestInterceptor, Type } from '@nestjs/common';
import {
    HTTP_CODE_METADATA,
    METHOD_METADATA,
    INTERCEPTORS_METADATA,
} from '@nestjs/common/constants';
import { DECORATORS } from '@nestjs/swagger';
import { z } from 'zod';
import { EnumFileExtensionDocument } from '@common/file/enums/file.enum';
import {
    ResponseDocErrors,
    ResponseMessagePathMetaKey,
    ResponsePaginationDocErrors,
    ResponseSchemaMetaKey,
} from '@common/response/constants/response.constant';
import { ResponsePaginationSchema } from '@common/response/dtos/response.pagination.dto';
import { ResponseInterceptor } from '@common/response/interceptors/response.interceptor';
import { ResponsePaginationInterceptor } from '@common/response/interceptors/response.pagination.interceptor';
import {
    Response,
    ResponseFile,
    ResponsePagination,
} from '@common/response/decorators/response.decorator';
import { createResponseFileInterceptorFromClass } from '@test/unit/helpers/test.unit.response.helper';
import { buildResponseFileInterceptorDoubles } from '@test/unit/helpers/test.unit.response.helper';
import {
    buildDecoratorTarget,
    getDocResponseEntries,
    getSuccessResponse,
} from '@test/unit/helpers/test.unit.decorator.helper';

describe('response.decorator', () => {
    describe('Response', () => {
        it('defaults to HTTP 200 and sets the message path and response interceptor for a non-POST handler', () => {
            const handler = vi.fn();
            Reflect.defineMetadata(METHOD_METADATA, RequestMethod.GET, handler);
            const { target, propertyKey, descriptor } =
                buildDecoratorTarget(handler);

            Response('response.default.path')(target, propertyKey, descriptor);

            expect(
                Reflect.getMetadata(ResponseMessagePathMetaKey, handler)
            ).toBe('response.default.path');
            expect(Reflect.getMetadata(INTERCEPTORS_METADATA, handler)).toEqual(
                [ResponseInterceptor]
            );
            expect(
                Reflect.getMetadata(ResponseSchemaMetaKey, handler)
            ).toBeUndefined();

            expect(getDocResponseEntries(handler)).toEqual(ResponseDocErrors);
            const response = getSuccessResponse(handler, HttpStatus.OK);
            expect(response.description).toBe('OK');
            expect(Object.keys(response.standardSchema.shape)).toEqual([
                'statusCode',
                'message',
                'metadata',
            ]);
        });

        it('defaults to HTTP 201 for a POST handler carrying no explicit @HttpCode', () => {
            const handler = vi.fn();
            Reflect.defineMetadata(
                METHOD_METADATA,
                RequestMethod.POST,
                handler
            );
            const { target, propertyKey, descriptor } =
                buildDecoratorTarget(handler);

            Response('response.created.path')(target, propertyKey, descriptor);

            expect(
                getSuccessResponse(handler, HttpStatus.CREATED).description
            ).toBe('Created');
        });

        it('honors an explicit @HttpCode over the POST default', () => {
            const handler = vi.fn();
            Reflect.defineMetadata(
                METHOD_METADATA,
                RequestMethod.POST,
                handler
            );
            Reflect.defineMetadata(
                HTTP_CODE_METADATA,
                HttpStatus.ACCEPTED,
                handler
            );
            const { target, propertyKey, descriptor } =
                buildDecoratorTarget(handler);

            Response('response.accepted.path')(target, propertyKey, descriptor);

            expect(
                getSuccessResponse(handler, HttpStatus.ACCEPTED).description
            ).toBe('Accepted');
        });

        it('keeps the HTTP 200 default when the descriptor value is not a function', () => {
            const handler: object = {};
            const { target, propertyKey, descriptor } =
                buildDecoratorTarget(handler);

            Response('response.non-function.path')(
                target,
                propertyKey,
                descriptor
            );

            expect(getSuccessResponse(handler, HttpStatus.OK).description).toBe(
                'OK'
            );
        });

        it('documents and sets the schema metadata when a schema is provided', () => {
            const handler = vi.fn();
            const { target, propertyKey, descriptor } =
                buildDecoratorTarget(handler);
            const schema = z.object({ id: z.string() });

            Response('response.schema.path', { schema })(
                target,
                propertyKey,
                descriptor
            );

            expect(Reflect.getMetadata(ResponseSchemaMetaKey, handler)).toBe(
                schema
            );
            expect(
                getSuccessResponse(handler, HttpStatus.OK).standardSchema.shape
                    .data
            ).toBe(schema);
        });
    });

    describe('ResponsePagination', () => {
        const schema = z.object({ id: z.string() });

        it('sets the message path, schema, and pagination interceptor metadata', () => {
            const handler = vi.fn();
            const { target, propertyKey, descriptor } =
                buildDecoratorTarget(handler);

            ResponsePagination('response.pagination.path', { schema })(
                target,
                propertyKey,
                descriptor
            );

            expect(
                Reflect.getMetadata(ResponseMessagePathMetaKey, handler)
            ).toBe('response.pagination.path');
            expect(Reflect.getMetadata(ResponseSchemaMetaKey, handler)).toBe(
                schema
            );
            expect(Reflect.getMetadata(INTERCEPTORS_METADATA, handler)).toEqual(
                [ResponsePaginationInterceptor]
            );

            expect(getDocResponseEntries(handler)).toEqual(
                ResponsePaginationDocErrors
            );
            const { shape } = getSuccessResponse(
                handler,
                HttpStatus.OK
            ).standardSchema;
            expect(shape.metadata).toBe(
                ResponsePaginationSchema.shape.metadata
            );
            expect(shape.data.safeParse([{ id: 'row-1' }]).success).toBe(true);
        });
    });

    describe('ResponseFile', () => {
        it('defaults to HTTP 200, the CSV mime type, and the file interceptor on the default row cap key for a non-POST handler', async () => {
            const handler = vi.fn();
            Reflect.defineMetadata(METHOD_METADATA, RequestMethod.GET, handler);
            const { target, propertyKey, descriptor } =
                buildDecoratorTarget(handler);

            ResponseFile()(target, propertyKey, descriptor);

            const interceptors = Reflect.getMetadata(
                INTERCEPTORS_METADATA,
                handler
            ) as Type<NestInterceptor>[];
            expect(interceptors).toHaveLength(1);
            const doubles = buildResponseFileInterceptorDoubles();
            await createResponseFileInterceptorFromClass(
                interceptors[0]!,
                doubles
            );
            expect(doubles.configService.get).toHaveBeenCalledWith(
                'file.maxDataExport'
            );
            const responses = Reflect.getMetadata(
                DECORATORS.API_RESPONSE,
                handler
            ) as Record<
                string,
                {
                    description: string;
                    content: Record<string, { schema: unknown }>;
                }
            >;
            expect(responses[String(HttpStatus.OK)]!.description).toBe('OK');
            expect(responses[String(HttpStatus.OK)]!.content).toEqual({
                'text/csv': { schema: { type: 'string', format: 'binary' } },
            });
        });

        it('binds the file interceptor to the given row cap config key', async () => {
            const handler = vi.fn();
            const { target, propertyKey, descriptor } =
                buildDecoratorTarget(handler);

            ResponseFile({ maxDataExportConfigKey: 'user.maxDataExport' })(
                target,
                propertyKey,
                descriptor
            );

            const interceptors = Reflect.getMetadata(
                INTERCEPTORS_METADATA,
                handler
            ) as Type<NestInterceptor>[];
            const doubles = buildResponseFileInterceptorDoubles();
            await createResponseFileInterceptorFromClass(
                interceptors[0]!,
                doubles
            );
            expect(doubles.configService.get).toHaveBeenCalledWith(
                'user.maxDataExport'
            );
        });

        it('defaults to HTTP 201 for a POST handler carrying no explicit @HttpCode', () => {
            const handler = vi.fn();
            Reflect.defineMetadata(
                METHOD_METADATA,
                RequestMethod.POST,
                handler
            );
            const { target, propertyKey, descriptor } =
                buildDecoratorTarget(handler);

            ResponseFile()(target, propertyKey, descriptor);

            const responses = Reflect.getMetadata(
                DECORATORS.API_RESPONSE,
                handler
            ) as Record<string, { description: string }>;
            expect(responses[String(HttpStatus.CREATED)]!.description).toBe(
                'Created'
            );
        });

        it('honors an explicit @HttpCode over the POST default', () => {
            const handler = vi.fn();
            Reflect.defineMetadata(
                METHOD_METADATA,
                RequestMethod.POST,
                handler
            );
            Reflect.defineMetadata(
                HTTP_CODE_METADATA,
                HttpStatus.ACCEPTED,
                handler
            );
            const { target, propertyKey, descriptor } =
                buildDecoratorTarget(handler);

            ResponseFile()(target, propertyKey, descriptor);

            const responses = Reflect.getMetadata(
                DECORATORS.API_RESPONSE,
                handler
            ) as Record<string, { description: string }>;
            expect(responses[String(HttpStatus.ACCEPTED)]!.description).toBe(
                'Accepted'
            );
        });

        it('keeps the HTTP 200 default when the descriptor value is not a function', () => {
            const handler: object = {};
            const { target, propertyKey, descriptor } =
                buildDecoratorTarget(handler);

            ResponseFile()(target, propertyKey, descriptor);

            const responses = Reflect.getMetadata(
                DECORATORS.API_RESPONSE,
                handler
            ) as Record<string, { description: string }>;
            expect(responses[String(HttpStatus.OK)]!.description).toBe('OK');
        });

        it('produces the requested extension mime type when one is given', () => {
            const handler = vi.fn();
            const { target, propertyKey, descriptor } =
                buildDecoratorTarget(handler);

            ResponseFile({ extension: EnumFileExtensionDocument.pdf })(
                target,
                propertyKey,
                descriptor
            );

            const responses = Reflect.getMetadata(
                DECORATORS.API_RESPONSE,
                handler
            ) as Record<
                string,
                { content: Record<string, { schema: unknown }> }
            >;
            expect(responses[String(HttpStatus.OK)]!.content).toEqual({
                'application/pdf': {
                    schema: { type: 'string', format: 'binary' },
                },
            });
        });
    });
});
