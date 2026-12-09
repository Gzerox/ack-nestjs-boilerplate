import { HttpStatus } from '@nestjs/common';
import { z } from 'zod';

/** @public */
export interface IDocOptions {
    summary?: string;
    operation?: string;
    deprecated?: boolean;
    description?: string;
    errors?: IDocErrorEntry[];
}

/** @public */
export interface IDocErrorEntry {
    httpStatus: HttpStatus;
    module: string;
    statusCode: number;
    statusCodeKey: string;
    messagePath: string;
}

/** @public */
export interface IDocSuccessOptions {
    httpStatus: HttpStatus;
    messagePath: string;
    schema: z.ZodObject;
}
