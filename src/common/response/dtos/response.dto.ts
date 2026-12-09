import { z } from 'zod';
import { ResponseMetadataSchema } from '@common/response/dtos/response.metadata.dto';
import type { ResponseMetadataDto } from '@common/response/dtos/response.metadata.dto';

/** @public */
export const ResponseSchema = z.object({
    statusCode: z.number().meta({
        description: 'return specific status code for every endpoints',
        example: 200,
    }),
    message: z.string().meta({
        description: 'Message base on language',
        example: 'message endpoint',
    }),
    metadata: ResponseMetadataSchema,
});

/** @public */
export type ResponseDto<T> = {
    statusCode: number;
    message: string;
    metadata: ResponseMetadataDto;
    data?: T;
};
