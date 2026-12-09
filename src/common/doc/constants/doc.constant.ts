import { HttpStatus } from '@nestjs/common';
import type { IDocResponseEntry } from '@common/doc/interfaces/doc.interface';
import { EnumAppStatusCodeError } from '@app/enums/app.status-code.enum';
import { EnumAwsStatusCodeError } from '@common/aws/enums/aws.status-code.enum';
import { EnumDatabaseStatusCodeError } from '@common/database/enums/database.status-code.enum';
import { EnumHelperStatusCodeError } from '@common/helper/enums/helper.status-code.enum';
import { EnumRedisStatusCodeError } from '@common/redis/enums/redis.status-code.enum';
import { EnumRequestStatusCodeError } from '@common/request/enums/request.status-code.enum';

/** @public */
export const DocResponseEntryMetaKey = 'DocResponseEntryMetaKey';

/** @public */
export const DocSecurityMetaKey = 'DocSecurityMetaKey';

/** @public */
export const DocErrorSchemaRef = '#/components/schemas/ResponseError';

/** @public */
export const DocExampleRefPrefix = '#/components/examples/';

/** @public */
export const DocGlobalErrors: IDocResponseEntry[] = [
    {
        httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
        module: 'app',
        statusCode: EnumAppStatusCodeError.unknown,
        statusCodeKey: EnumAppStatusCodeError[EnumAppStatusCodeError.unknown],
        messagePath: 'http.serverError.internalServerError',
    },
    {
        httpStatus: HttpStatus.REQUEST_TIMEOUT,
        module: 'request',
        statusCode: EnumRequestStatusCodeError.timeout,
        statusCodeKey:
            EnumRequestStatusCodeError[EnumRequestStatusCodeError.timeout],
        messagePath: 'http.clientError.requestTimeOut',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'request',
        statusCode: EnumRequestStatusCodeError.validation,
        statusCodeKey:
            EnumRequestStatusCodeError[EnumRequestStatusCodeError.validation],
        messagePath: 'request.error.validation',
        errors: [
            {
                key: 'tooSmall',
                property: 'email',
                message: 'email is shorter than the minimum length allowed.',
            },
        ],
    },
    {
        httpStatus: HttpStatus.TOO_MANY_REQUESTS,
        module: 'http',
        statusCode: HttpStatus.TOO_MANY_REQUESTS,
        statusCodeKey: 'tooManyRequests',
        messagePath: 'http.429',
    },
    {
        httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
        module: 'helper',
        statusCode: EnumHelperStatusCodeError.decryptFailed,
        statusCodeKey:
            EnumHelperStatusCodeError[EnumHelperStatusCodeError.decryptFailed],
        messagePath: 'helper.error.decryptFailed',
    },
    {
        httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
        module: 'helper',
        statusCode: EnumHelperStatusCodeError.encryptionSecretInvalid,
        statusCodeKey:
            EnumHelperStatusCodeError[
                EnumHelperStatusCodeError.encryptionSecretInvalid
            ],
        messagePath: 'helper.error.encryptionSecretInvalid',
    },
    {
        httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
        module: 'helper',
        statusCode: EnumHelperStatusCodeError.patternTokenMissing,
        statusCodeKey:
            EnumHelperStatusCodeError[
                EnumHelperStatusCodeError.patternTokenMissing
            ],
        messagePath: 'helper.error.patternTokenMissing',
    },
    {
        httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
        module: 'request',
        statusCode: EnumRequestStatusCodeError.schemaMissing,
        statusCodeKey:
            EnumRequestStatusCodeError[
                EnumRequestStatusCodeError.schemaMissing
            ],
        messagePath: 'request.error.schemaMissing',
    },
    {
        httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
        module: 'request',
        statusCode: EnumRequestStatusCodeError.contextMissing,
        statusCodeKey:
            EnumRequestStatusCodeError[
                EnumRequestStatusCodeError.contextMissing
            ],
        messagePath: 'request.error.contextMissing',
    },
    {
        httpStatus: HttpStatus.SERVICE_UNAVAILABLE,
        module: 'redis',
        statusCode: EnumRedisStatusCodeError.unavailable,
        statusCodeKey:
            EnumRedisStatusCodeError[EnumRedisStatusCodeError.unavailable],
        messagePath: 'redis.error.unavailable',
    },
    {
        httpStatus: HttpStatus.SERVICE_UNAVAILABLE,
        module: 'database',
        statusCode: EnumDatabaseStatusCodeError.unavailable,
        statusCodeKey:
            EnumDatabaseStatusCodeError[
                EnumDatabaseStatusCodeError.unavailable
            ],
        messagePath: 'database.error.unavailable',
    },
    {
        httpStatus: HttpStatus.SERVICE_UNAVAILABLE,
        module: 'aws',
        statusCode: EnumAwsStatusCodeError.unavailable,
        statusCodeKey:
            EnumAwsStatusCodeError[EnumAwsStatusCodeError.unavailable],
        messagePath: 'aws.error.unavailable',
    },
];
