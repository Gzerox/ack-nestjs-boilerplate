import { GUARDS_METADATA } from '@nestjs/common/constants';
import { DocResponseEntryMetaKey } from '@common/doc/constants/doc.constant';
import { DocSecurity } from '@common/doc/decorators/doc.decorator';
import type { IDocResponseEntry } from '@common/doc/interfaces/doc.interface';
import { HttpStatus } from '@nestjs/common';
import { FeatureFlagKeyPathMetaKey } from '@modules/feature-flag/constants/feature-flag.constant';
import { EnumFeatureFlagKey } from '@modules/feature-flag/enums/feature-flag.enum';
import { EnumFeatureFlagStatusCodeError } from '@modules/feature-flag/enums/feature-flag.status-code.enum';
import { FeatureFlagGuard } from '@modules/feature-flag/guards/feature-flag.guard';
import { FeatureFlagProtected } from '@modules/feature-flag/decorators/feature-flag.decorator';
import { FeatureFlagKeyEmptyException } from '@modules/feature-flag/exceptions/feature-flag.key-empty.exception';
import { FeatureFlagKeyNestedException } from '@modules/feature-flag/exceptions/feature-flag.key-nested.exception';

describe('feature-flag.decorator', () => {
    describe('FeatureFlagProtected', () => {
        const handler = vi.fn();
        const descriptor: PropertyDescriptor = {
            value: handler,
            writable: true,
            enumerable: false,
            configurable: true,
        };

        beforeAll(() => {
            FeatureFlagProtected(EnumFeatureFlagKey.changePassword)(
                {},
                'handler',
                descriptor
            );
        });

        it('mounts FeatureFlagGuard and stores the bare key on the metadata key', () => {
            expect(Reflect.getMetadata(GUARDS_METADATA, handler)).toEqual([
                FeatureFlagGuard,
            ]);
            expect(
                Reflect.getMetadata(FeatureFlagKeyPathMetaKey, handler)
            ).toBe(EnumFeatureFlagKey.changePassword);
        });

        it('documents the disabled error at 404 and the notConfigured error at 500', () => {
            const entries = Reflect.getMetadata(
                DocResponseEntryMetaKey,
                handler
            ) as IDocResponseEntry[];

            expect(entries).toEqual([
                {
                    httpStatus: HttpStatus.NOT_FOUND,
                    statusCode: EnumFeatureFlagStatusCodeError.disabled,
                    module: 'featureFlag',
                    statusCodeKey: 'disabled',
                    messagePath: 'featureFlag.error.disabled',
                },
                {
                    httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
                    statusCode: EnumFeatureFlagStatusCodeError.notConfigured,
                    module: 'featureFlag',
                    statusCodeKey: 'notConfigured',
                    messagePath: 'featureFlag.error.notConfigured',
                },
            ]);
        });

        it('documents the anonymous id header as optional on a route with no access token', () => {
            const publicDescriptor: PropertyDescriptor = { value: vi.fn() };
            DocSecurity('xApiKey')({}, 'handler', publicDescriptor);

            FeatureFlagProtected(EnumFeatureFlagKey.signUp)(
                {},
                'handler',
                publicDescriptor
            );

            expect(
                Reflect.getMetadata(
                    'swagger/apiParameters',
                    publicDescriptor.value
                )
            ).toEqual([
                expect.objectContaining({
                    name: 'x-anonymous-id',
                    in: 'header',
                    required: false,
                }),
            ]);
        });

        it('documents no anonymous id header on a route with an access token', () => {
            const userDescriptor: PropertyDescriptor = { value: vi.fn() };
            DocSecurity('xApiKey')({}, 'handler', userDescriptor);
            DocSecurity('accessToken')({}, 'handler', userDescriptor);

            FeatureFlagProtected(EnumFeatureFlagKey.changePassword)(
                {},
                'handler',
                userDescriptor
            );

            expect(
                Reflect.getMetadata(
                    'swagger/apiParameters',
                    userDescriptor.value
                )
            ).toBeUndefined();
        });

        it('throws at evaluation on an empty key', () => {
            expect(() =>
                FeatureFlagProtected('' as EnumFeatureFlagKey)
            ).toThrow(FeatureFlagKeyEmptyException);
        });

        it('throws at evaluation on a dotted key', () => {
            expect(() =>
                FeatureFlagProtected('login.google' as EnumFeatureFlagKey)
            ).toThrow(FeatureFlagKeyNestedException);
        });
    });
});
