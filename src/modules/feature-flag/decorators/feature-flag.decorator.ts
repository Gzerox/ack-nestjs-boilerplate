import {
    FeatureFlagAnonymousIdHeaderName,
    FeatureFlagKeyPathMetaKey,
    FeatureFlagProtectedDocErrors,
} from '@modules/feature-flag/constants/feature-flag.constant';
import { FeatureFlagGuard } from '@modules/feature-flag/guards/feature-flag.guard';
import { SetMetadata, UseGuards, applyDecorators } from '@nestjs/common';
import { ApiHeader } from '@nestjs/swagger';
import { DocSecurityMetaKey } from '@common/doc/constants/doc.constant';
import { DocErrors } from '@common/doc/decorators/doc.decorator';
import { EnumAuthDocSecurityName } from '@modules/auth/enums/auth.enum';
import { FeatureFlagKeyEmptyException } from '@modules/feature-flag/exceptions/feature-flag.key-empty.exception';
import { FeatureFlagKeyNestedException } from '@modules/feature-flag/exceptions/feature-flag.key-nested.exception';
import type { EnumFeatureFlagKey } from '@modules/feature-flag/enums/feature-flag.enum';

/** @public */
export function FeatureFlagProtected(
    keyPath: EnumFeatureFlagKey
): MethodDecorator {
    const segments = keyPath.split('.');
    if (segments.some(segment => segment.length === 0)) {
        throw new FeatureFlagKeyEmptyException();
    } else if (segments.length > 1) {
        throw new FeatureFlagKeyNestedException();
    }

    const writeAnonymousIdHeader: MethodDecorator = (
        target,
        propertyKey,
        descriptor
    ): void => {
        const securityNames =
            (Reflect.getMetadata(
                DocSecurityMetaKey,
                descriptor.value as object
            ) as string[] | undefined) ?? [];

        if (!securityNames.includes(EnumAuthDocSecurityName.jwtAccess)) {
            ApiHeader({
                name: FeatureFlagAnonymousIdHeaderName,
                required: false,
                description:
                    'Anonymous visitor identifier, used for a partial rollout when the request carries no user',
            })(target, propertyKey, descriptor);
        }
    };

    return applyDecorators(
        UseGuards(FeatureFlagGuard),
        SetMetadata(FeatureFlagKeyPathMetaKey, keyPath),
        writeAnonymousIdHeader,
        DocErrors(...FeatureFlagProtectedDocErrors)
    );
}
