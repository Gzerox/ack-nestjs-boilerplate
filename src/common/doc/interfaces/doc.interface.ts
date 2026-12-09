import { HttpStatus } from '@nestjs/common';
import type { SchemaObject } from '@nestjs/swagger';
import { z } from 'zod';
import type { MessageValidationErrorDto } from '@common/message/dtos/message.validation-error.dto';
import type { MessageValidationImportErrorDto } from '@common/message/dtos/message.validation-import-error.dto';
import type { ResponseErrorDto } from '@common/response/dtos/response.error.dto';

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

/** @public */
export interface IDocErrorExample {
    summary: string;
    value: ResponseErrorDto;
}

/** @public */
export interface IDocErrorComponents {
    schemas: Record<string, SchemaObject>;
    examples: Record<string, IDocErrorExample>;
}
