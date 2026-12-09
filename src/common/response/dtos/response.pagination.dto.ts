import { ResponseSchema } from '@common/response/dtos/response.dto';
import { ResponsePaginationMetadataSchema } from '@common/response/dtos/response.pagination-metadata.dto';
import type { ResponsePaginationMetadataDto } from '@common/response/dtos/response.pagination-metadata.dto';

/** @public */
export const ResponsePaginationSchema = ResponseSchema.extend({
    metadata: ResponsePaginationMetadataSchema,
});

/** @public */
export type ResponsePaginationDto<T> = {
    statusCode: number;
    message: string;
    metadata: ResponsePaginationMetadataDto;
    data: T[];
};
