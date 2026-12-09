import { HttpStatus } from '@nestjs/common';
import type { IDocResponseEntry } from '@common/doc/interfaces/doc.interface';
import { EnumAuthStatusCodeError } from '@modules/auth/enums/auth.status-code.enum';
import { EnumSessionStatusCodeError } from '@modules/session/enums/session.status-code.enum';

/** @public */
export const AuthJwtAccessGuardKey = 'AuthJwtAccessGuardKey';

/** @public */
export const AuthJwtRefreshGuardKey = 'AuthJwtRefreshGuardKey';

/** @public */
export const AuthJwtAccessContextStoreKey = 'AuthJwtAccessContextStoreKey';

/** @public */
export const AuthJwtRefreshContextStoreKey = 'AuthJwtRefreshContextStoreKey';

/** @public */
export const AuthSocialContextStoreKey = 'AuthSocialContextStoreKey';

/** @public */
export const AuthProviderNetworkErrorCodes: ReadonlySet<string> = new Set([
    'ECONNREFUSED',
    'ECONNRESET',
    'ENOTFOUND',
    'ETIMEDOUT',
    'EAI_AGAIN',
    'EHOSTUNREACH',
    'ENETUNREACH',
]);

/** @public */
export const AuthJwksErrorName = 'JwksError';

/** @public */
export const AuthGoogleCertificateErrorPrefix =
    'Failed to retrieve verification certificates';

/** @public */
export const AuthJwtAccessProtectedDocErrors: IDocResponseEntry[] = [
    {
        httpStatus: HttpStatus.UNAUTHORIZED,
        module: 'auth',
        statusCode: EnumAuthStatusCodeError.jwtAccessTokenInvalid,
        statusCodeKey:
            EnumAuthStatusCodeError[
                EnumAuthStatusCodeError.jwtAccessTokenInvalid
            ],
        messagePath: 'auth.error.accessTokenUnauthorized',
    },
    {
        httpStatus: HttpStatus.UNAUTHORIZED,
        module: 'session',
        statusCode: EnumSessionStatusCodeError.revoked,
        statusCodeKey:
            EnumSessionStatusCodeError[EnumSessionStatusCodeError.revoked],
        messagePath: 'session.error.revoked',
    },
    {
        httpStatus: HttpStatus.SERVICE_UNAVAILABLE,
        module: 'auth',
        statusCode: EnumAuthStatusCodeError.providerUnavailable,
        statusCodeKey:
            EnumAuthStatusCodeError[
                EnumAuthStatusCodeError.providerUnavailable
            ],
        messagePath: 'auth.error.providerUnavailable',
    },
];

/** @public */
export const AuthJwtRefreshProtectedDocErrors: IDocResponseEntry[] = [
    {
        httpStatus: HttpStatus.UNAUTHORIZED,
        module: 'auth',
        statusCode: EnumAuthStatusCodeError.jwtRefreshTokenInvalid,
        statusCodeKey:
            EnumAuthStatusCodeError[
                EnumAuthStatusCodeError.jwtRefreshTokenInvalid
            ],
        messagePath: 'auth.error.refreshTokenUnauthorized',
    },
    {
        httpStatus: HttpStatus.SERVICE_UNAVAILABLE,
        module: 'auth',
        statusCode: EnumAuthStatusCodeError.providerUnavailable,
        statusCodeKey:
            EnumAuthStatusCodeError[
                EnumAuthStatusCodeError.providerUnavailable
            ],
        messagePath: 'auth.error.providerUnavailable',
    },
];

/** @public */
export const AuthSocialGoogleProtectedDocErrors: IDocResponseEntry[] = [
    {
        httpStatus: HttpStatus.UNAUTHORIZED,
        module: 'auth',
        statusCode: EnumAuthStatusCodeError.socialGoogleInvalid,
        statusCodeKey:
            EnumAuthStatusCodeError[
                EnumAuthStatusCodeError.socialGoogleInvalid
            ],
        messagePath: 'auth.error.socialGoogleInvalid',
    },
    {
        httpStatus: HttpStatus.UNAUTHORIZED,
        module: 'auth',
        statusCode: EnumAuthStatusCodeError.socialGoogleRequired,
        statusCodeKey:
            EnumAuthStatusCodeError[
                EnumAuthStatusCodeError.socialGoogleRequired
            ],
        messagePath: 'auth.error.socialGoogleRequired',
    },
    {
        httpStatus: HttpStatus.UNAUTHORIZED,
        module: 'auth',
        statusCode: EnumAuthStatusCodeError.socialNonceInvalid,
        statusCodeKey:
            EnumAuthStatusCodeError[EnumAuthStatusCodeError.socialNonceInvalid],
        messagePath: 'auth.error.socialNonceInvalid',
    },
    {
        httpStatus: HttpStatus.NOT_IMPLEMENTED,
        module: 'auth',
        statusCode: EnumAuthStatusCodeError.socialGoogleNotConfigured,
        statusCodeKey:
            EnumAuthStatusCodeError[
                EnumAuthStatusCodeError.socialGoogleNotConfigured
            ],
        messagePath: 'auth.error.socialGoogleNotConfigured',
    },
    {
        httpStatus: HttpStatus.SERVICE_UNAVAILABLE,
        module: 'auth',
        statusCode: EnumAuthStatusCodeError.providerUnavailable,
        statusCodeKey:
            EnumAuthStatusCodeError[
                EnumAuthStatusCodeError.providerUnavailable
            ],
        messagePath: 'auth.error.providerUnavailable',
    },
];

/** @public */
export const AuthSocialGithubProtectedDocErrors: IDocResponseEntry[] = [
    {
        httpStatus: HttpStatus.UNAUTHORIZED,
        module: 'auth',
        statusCode: EnumAuthStatusCodeError.socialGithubInvalid,
        statusCodeKey:
            EnumAuthStatusCodeError[
                EnumAuthStatusCodeError.socialGithubInvalid
            ],
        messagePath: 'auth.error.socialGithubInvalid',
    },
    {
        httpStatus: HttpStatus.UNAUTHORIZED,
        module: 'auth',
        statusCode: EnumAuthStatusCodeError.socialGithubEmailUnverified,
        statusCodeKey:
            EnumAuthStatusCodeError[
                EnumAuthStatusCodeError.socialGithubEmailUnverified
            ],
        messagePath: 'auth.error.socialGithubEmailUnverified',
    },
    {
        httpStatus: HttpStatus.UNAUTHORIZED,
        module: 'auth',
        statusCode: EnumAuthStatusCodeError.socialGithubRequired,
        statusCodeKey:
            EnumAuthStatusCodeError[
                EnumAuthStatusCodeError.socialGithubRequired
            ],
        messagePath: 'auth.error.socialGithubRequired',
    },
    {
        httpStatus: HttpStatus.UNAUTHORIZED,
        module: 'auth',
        statusCode: EnumAuthStatusCodeError.socialNonceInvalid,
        statusCodeKey:
            EnumAuthStatusCodeError[EnumAuthStatusCodeError.socialNonceInvalid],
        messagePath: 'auth.error.socialNonceInvalid',
    },
    {
        httpStatus: HttpStatus.NOT_IMPLEMENTED,
        module: 'auth',
        statusCode: EnumAuthStatusCodeError.socialGithubNotConfigured,
        statusCodeKey:
            EnumAuthStatusCodeError[
                EnumAuthStatusCodeError.socialGithubNotConfigured
            ],
        messagePath: 'auth.error.socialGithubNotConfigured',
    },
    {
        httpStatus: HttpStatus.SERVICE_UNAVAILABLE,
        module: 'auth',
        statusCode: EnumAuthStatusCodeError.providerUnavailable,
        statusCodeKey:
            EnumAuthStatusCodeError[
                EnumAuthStatusCodeError.providerUnavailable
            ],
        messagePath: 'auth.error.providerUnavailable',
    },
];

/** @public */
export const AuthSocialGithubGrantUrlPattern =
    'https://api.github.com/applications/{clientId}/grant';

/** @public */
export const AuthSocialGithubApiVersion = '2026-03-10';

/** @public */
export const AuthSocialGithubRateLimitExhaustedRemaining = '0';

/** @public */
export const AuthSocialGithubClientErrorCodes: ReadonlySet<string> = new Set([
    'bad_verification_code',
    'redirect_uri_mismatch',
]);

/** @public */
export const AuthSocialGithubApiMediaType = 'application/vnd.github+json';

/** @public */
export const AuthSocialGithubEmailUnverifiedErrorCode = 'unverified_user_email';

/** @public */
export const AuthSocialGoogleClientErrorCodes: ReadonlySet<string> = new Set([
    'invalid_grant',
    'redirect_uri_mismatch',
]);

/** @public */
export const AuthSocialAuthorizationCodeGrantType = 'authorization_code';

/** @public */
export const AuthSocialCodeVerifierRegex = /^[A-Za-z0-9\-._~]+$/;

/** @public */
export const AuthPasswordContextWordSeparatorRegex = /[^\p{L}\p{N}]+/u;
