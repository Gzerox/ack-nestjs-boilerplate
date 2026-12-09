import { HttpStatus } from '@nestjs/common';
import { z } from 'zod';
import type { MessageValidationErrorDto } from '@common/message/dtos/message.validation-error.dto';
import type { MessageValidationImportErrorDto } from '@common/message/dtos/message.validation-import-error.dto';

/** @public */
export interface IDocOptions {
    summary?: string;
    operation?: string;
    deprecated?: boolean;
    description?: string;
    errors?: IDocResponseEntry[];
}

/** @public */
export interface IDocResponseEntry {
    httpStatus: HttpStatus;
    module: string;
    statusCode: number;
    statusCodeKey: string;
    messagePath: string;
    errors?: MessageValidationErrorDto[] | MessageValidationImportErrorDto[];
}

/** @public */
export interface IDocSuccessOptions {
    httpStatus: HttpStatus;
    messagePath: string;
    schema: z.ZodObject;
}
