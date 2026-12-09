import { HttpStatus } from '@nestjs/common';
import type { IDocResponseEntry } from '@common/doc/interfaces/doc.interface';
import { EnumFileExtensionDocument } from '@common/file/enums/file.enum';
import { EnumFileStatusCodeError } from '@common/file/enums/file.status-code.enum';
import { EnumMessageLanguage } from '@common/message/enums/message.enum';
import { EnumPaginationStatusCodeError } from '@common/pagination/enums/pagination.status-code.enum';
import { EnumResponseStatusCodeError } from '@common/response/enums/response.status-code.enum';
import type { IResponseFileMediaTypes } from '@common/response/interfaces/response.interface';

/** @public */
export const ResponseMessagePathMetaKey = 'ResponseMessagePathMetaKey';

/** @public */
export const ResponseSchemaMetaKey = 'ResponseSchemaMetaKey';

/** @public */
export const ResponseMetadataExample = {
    language: EnumMessageLanguage.en,
    timestamp: '2022-08-10T14:22:17.231+07:00',
    timezone: 'Asia/Jakarta',
    version: '1',
    repoVersion: '1.0.0',
    requestId: '01966c9a-2b8d-7000-a957-4e1c1de0c8f7',
    correlationId: '01966c9a-2b8d-7000-a957-4e1c1de0c8f7',
};

/** @public */
export const ResponseFileMediaTypes: IResponseFileMediaTypes = {
    [EnumFileExtensionDocument.csv]: 'text/csv',
    [EnumFileExtensionDocument.pdf]: 'application/pdf',
};

/** @public */
export const ResponseDocErrors: IDocResponseEntry[] = [
    {
        httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
        module: 'response',
        statusCode: EnumResponseStatusCodeError.serialization,
        statusCodeKey:
            EnumResponseStatusCodeError[
                EnumResponseStatusCodeError.serialization
            ],
        messagePath: 'response.error.serialization',
    },
];

/** @public */
export const ResponsePaginationDocErrors: IDocResponseEntry[] = [
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'pagination',
        statusCode: EnumPaginationStatusCodeError.filterInvalidValue,
        statusCodeKey:
            EnumPaginationStatusCodeError[
                EnumPaginationStatusCodeError.filterInvalidValue
            ],
        messagePath: 'pagination.error.filterInvalidValue',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'pagination',
        statusCode: EnumPaginationStatusCodeError.invalidPerPage,
        statusCodeKey:
            EnumPaginationStatusCodeError[
                EnumPaginationStatusCodeError.invalidPerPage
            ],
        messagePath: 'pagination.error.invalidPerPage',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'pagination',
        statusCode: EnumPaginationStatusCodeError.perPageExceedsMaximum,
        statusCodeKey:
            EnumPaginationStatusCodeError[
                EnumPaginationStatusCodeError.perPageExceedsMaximum
            ],
        messagePath: 'pagination.error.perPageExceedsMaximum',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'pagination',
        statusCode: EnumPaginationStatusCodeError.perPageCannotBeLessThanOne,
        statusCodeKey:
            EnumPaginationStatusCodeError[
                EnumPaginationStatusCodeError.perPageCannotBeLessThanOne
            ],
        messagePath: 'pagination.error.perPageCannotBeLessThanOne',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'pagination',
        statusCode: EnumPaginationStatusCodeError.invalidPage,
        statusCodeKey:
            EnumPaginationStatusCodeError[
                EnumPaginationStatusCodeError.invalidPage
            ],
        messagePath: 'pagination.error.invalidPage',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'pagination',
        statusCode: EnumPaginationStatusCodeError.pageExceedsMaximum,
        statusCodeKey:
            EnumPaginationStatusCodeError[
                EnumPaginationStatusCodeError.pageExceedsMaximum
            ],
        messagePath: 'pagination.error.pageExceedsMaximum',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'pagination',
        statusCode: EnumPaginationStatusCodeError.pageCannotBeLessThanOne,
        statusCodeKey:
            EnumPaginationStatusCodeError[
                EnumPaginationStatusCodeError.pageCannotBeLessThanOne
            ],
        messagePath: 'pagination.error.pageCannotBeLessThanOne',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'pagination',
        statusCode: EnumPaginationStatusCodeError.invalidCursorPaginationParams,
        statusCodeKey:
            EnumPaginationStatusCodeError[
                EnumPaginationStatusCodeError.invalidCursorPaginationParams
            ],
        messagePath: 'pagination.error.invalidCursorPaginationParams',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'pagination',
        statusCode: EnumPaginationStatusCodeError.cursorTooLong,
        statusCodeKey:
            EnumPaginationStatusCodeError[
                EnumPaginationStatusCodeError.cursorTooLong
            ],
        messagePath: 'pagination.error.cursorTooLong',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'pagination',
        statusCode: EnumPaginationStatusCodeError.invalidCursorFormat,
        statusCodeKey:
            EnumPaginationStatusCodeError[
                EnumPaginationStatusCodeError.invalidCursorFormat
            ],
        messagePath: 'pagination.error.invalidCursorFormat',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'pagination',
        statusCode: EnumPaginationStatusCodeError.invalidCursorData,
        statusCodeKey:
            EnumPaginationStatusCodeError[
                EnumPaginationStatusCodeError.invalidCursorData
            ],
        messagePath: 'pagination.error.invalidCursorData',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'pagination',
        statusCode: EnumPaginationStatusCodeError.failedToDecodeCursor,
        statusCodeKey:
            EnumPaginationStatusCodeError[
                EnumPaginationStatusCodeError.failedToDecodeCursor
            ],
        messagePath: 'pagination.error.failedToDecodeCursor',
    },
    {
        httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
        module: 'response',
        statusCode: EnumResponseStatusCodeError.serialization,
        statusCodeKey:
            EnumResponseStatusCodeError[
                EnumResponseStatusCodeError.serialization
            ],
        messagePath: 'response.error.serialization',
    },
    {
        httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
        module: 'response',
        statusCode: EnumResponseStatusCodeError.paginationShapeInvalid,
        statusCodeKey:
            EnumResponseStatusCodeError[
                EnumResponseStatusCodeError.paginationShapeInvalid
            ],
        messagePath: 'response.error.paginationShapeInvalid',
    },
    {
        httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
        module: 'response',
        statusCode: EnumResponseStatusCodeError.paginationTypeInvalid,
        statusCodeKey:
            EnumResponseStatusCodeError[
                EnumResponseStatusCodeError.paginationTypeInvalid
            ],
        messagePath: 'response.error.paginationTypeInvalid',
    },
];

/** @public */
export const ResponseFileDocErrors: IDocResponseEntry[] = [
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'file',
        statusCode: EnumFileStatusCodeError.exceedMaxDataExport,
        statusCodeKey:
            EnumFileStatusCodeError[
                EnumFileStatusCodeError.exceedMaxDataExport
            ],
        messagePath: 'file.error.exceedMaxDataExport',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'file',
        statusCode: EnumFileStatusCodeError.exceedMaxSizeExport,
        statusCodeKey:
            EnumFileStatusCodeError[
                EnumFileStatusCodeError.exceedMaxSizeExport
            ],
        messagePath: 'file.error.exceedMaxSizeExport',
    },
];
