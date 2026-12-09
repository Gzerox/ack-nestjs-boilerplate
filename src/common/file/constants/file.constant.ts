import { HttpStatus } from '@nestjs/common';
import bytes from 'bytes';
import type { IDocResponseEntry } from '@common/doc/interfaces/doc.interface';
import { EnumFileStatusCodeError } from '@common/file/enums/file.status-code.enum';

/** @public */
export const FileSizeInBytes: number = bytes('10mb') ?? 0;

/** @public */
export const FileMaxMultiple: number = 3;

/** @public */
export const FileSniffSizeInBytes: number = 4100;

/** @public */
export const FileUploadDocErrors: IDocResponseEntry[] = [
    {
        httpStatus: HttpStatus.UNSUPPORTED_MEDIA_TYPE,
        module: 'file',
        statusCode: EnumFileStatusCodeError.extensionInvalid,
        statusCodeKey:
            EnumFileStatusCodeError[EnumFileStatusCodeError.extensionInvalid],
        messagePath: 'file.error.extensionInvalid',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'file',
        statusCode: EnumFileStatusCodeError.required,
        statusCodeKey:
            EnumFileStatusCodeError[EnumFileStatusCodeError.required],
        messagePath: 'file.error.required',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'file',
        statusCode: EnumFileStatusCodeError.requiredExtractFirst,
        statusCodeKey:
            EnumFileStatusCodeError[
                EnumFileStatusCodeError.requiredExtractFirst
            ],
        messagePath: 'file.error.requiredExtractFirst',
    },
    {
        httpStatus: HttpStatus.PAYLOAD_TOO_LARGE,
        module: 'file',
        statusCode: EnumFileStatusCodeError.exceedMaxSizeUpload,
        statusCodeKey:
            EnumFileStatusCodeError[
                EnumFileStatusCodeError.exceedMaxSizeUpload
            ],
        messagePath: 'file.error.exceedMaxSizeUpload',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'file',
        statusCode: EnumFileStatusCodeError.exceedMaxFiles,
        statusCodeKey:
            EnumFileStatusCodeError[EnumFileStatusCodeError.exceedMaxFiles],
        messagePath: 'file.error.exceedMaxFiles',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'file',
        statusCode: EnumFileStatusCodeError.fieldUnexpected,
        statusCodeKey:
            EnumFileStatusCodeError[EnumFileStatusCodeError.fieldUnexpected],
        messagePath: 'file.error.fieldUnexpected',
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'file',
        statusCode: EnumFileStatusCodeError.multipartInvalid,
        statusCodeKey:
            EnumFileStatusCodeError[EnumFileStatusCodeError.multipartInvalid],
        messagePath: 'file.error.multipartInvalid',
    },
];

/** @public */
export const FileImportDocErrors: IDocResponseEntry[] = [
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'file',
        statusCode: EnumFileStatusCodeError.importInvalid,
        statusCodeKey:
            EnumFileStatusCodeError[EnumFileStatusCodeError.importInvalid],
        messagePath: 'file.error.importInvalid',
        errors: [
            {
                row: 3,
                errors: [
                    {
                        key: 'tooSmall',
                        property: 'email',
                        message:
                            'email is shorter than the minimum length allowed.',
                    },
                ],
            },
        ],
    },
    {
        httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
        module: 'file',
        statusCode: EnumFileStatusCodeError.exceedMaxDataImport,
        statusCodeKey:
            EnumFileStatusCodeError[
                EnumFileStatusCodeError.exceedMaxDataImport
            ],
        messagePath: 'file.error.exceedMaxDataImport',
    },
];

/** @public */
export const FileNonPrintableRegex = /[^ -~]/g;

/** @public */
export const FileUnsafeFilenameCharRegex = /["\\/]/g;
