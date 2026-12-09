import { HttpStatus } from '@nestjs/common';
import { DiscoveryService, MetadataScanner } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import { mock } from 'vitest-mock-extended';
import type { MockProxy } from 'vitest-mock-extended';
import { DocErrors } from '@common/doc/decorators/doc.decorator';
import type { IDocResponseEntry } from '@common/doc/interfaces/doc.interface';
import { DocService } from '@common/doc/services/doc.service';
import { ResponseMetadataExample } from '@common/response/constants/response.constant';

describe('DocService', () => {
    const required: IDocResponseEntry = {
        httpStatus: HttpStatus.UNAUTHORIZED,
        module: 'apiKey',
        statusCode: 50700,
        statusCodeKey: 'xApiKeyRequired',
        messagePath: 'apiKey.error.xApiKey.required',
    };
    const validation: IDocResponseEntry = {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'request',
        statusCode: 50100,
        statusCodeKey: 'validation',
        messagePath: 'request.error.validation',
        errors: [{ key: 'tooSmall', property: 'email', message: 'too short' }],
    };
    const firstPrototype = { get: vi.fn(), helper: vi.fn() };
    const secondPrototype = { get: vi.fn() };
    const discoveryService: MockProxy<DiscoveryService> =
        mock<DiscoveryService>();
    const metadataScanner: MockProxy<MetadataScanner> = mock<MetadataScanner>();

    let service: DocService;

    beforeAll(() => {
        DocErrors(required, validation)({}, 'get', {
            value: firstPrototype.get,
        });
        DocErrors(required)({}, 'get', { value: secondPrototype.get });
    });

    beforeEach(async () => {
        discoveryService.getControllers.mockReturnValue([
            { instance: Object.create(firstPrototype) as object },
            { instance: Object.create(secondPrototype) as object },
        ] as ReturnType<DiscoveryService['getControllers']>);
        metadataScanner.getAllMethodNames
            .calledWith(firstPrototype)
            .mockReturnValue(['get', 'helper']);
        metadataScanner.getAllMethodNames
            .calledWith(secondPrototype)
            .mockReturnValue(['get']);

        const moduleRef: TestingModule = await Test.createTestingModule({
            providers: [
                DocService,
                { provide: DiscoveryService, useValue: discoveryService },
                { provide: MetadataScanner, useValue: metadataScanner },
            ],
        }).compile();

        service = moduleRef.get(DocService);
    });

    describe('getErrorComponents', () => {
        it('returns one complete example per recorded error, skipping a method with none', () => {
            expect(service.getErrorComponents().examples).toEqual({
                'apiKey.error.xApiKey.required': {
                    summary: '50700 — apiKey.error.xApiKey.required',
                    value: {
                        statusCode: 50700,
                        statusCodeKey: 'xApiKeyRequired',
                        module: 'apiKey',
                        message: 'apiKey.error.xApiKey.required',
                        metadata: ResponseMetadataExample,
                    },
                },
                'request.error.validation': {
                    summary: '50100 — request.error.validation',
                    value: {
                        statusCode: 50100,
                        statusCodeKey: 'validation',
                        module: 'request',
                        message: 'request.error.validation',
                        metadata: ResponseMetadataExample,
                        errors: validation.errors,
                    },
                },
            });
        });

        it('returns the error schema and every schema it references', () => {
            const { schemas } = service.getErrorComponents();

            expect(Object.keys(schemas).sort()).toEqual([
                'MessageValidationError',
                'MessageValidationImportError',
                'ResponseError',
                'ResponseMetadata',
            ]);
        });
    });
});
