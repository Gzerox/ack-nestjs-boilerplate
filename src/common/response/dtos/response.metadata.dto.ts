import { z } from 'zod';
import { EnumMessageLanguage } from '@common/message/enums/message.enum';
import { ResponseMetadataExample } from '@common/response/constants/response.constant';

/** @public */
export const ResponseMetadataSchema = z
    .object({
        language: z.enum(EnumMessageLanguage).meta({
            description: 'Language of the response message',
            example: ResponseMetadataExample.language,
        }),
        timestamp: z.iso.datetime({ offset: true }).meta({
            description: 'Timestamp of the response as an ISO-8601 string',
            example: ResponseMetadataExample.timestamp,
        }),
        timezone: z.string().meta({
            description: 'Timezone of the response',
            example: ResponseMetadataExample.timezone,
        }),
        version: z.string().meta({
            description: 'Version of the API',
            example: ResponseMetadataExample.version,
        }),
        repoVersion: z.string().meta({
            description: 'Repository version of the application',
            example: ResponseMetadataExample.repoVersion,
        }),
        requestId: z.string().nullable().meta({
            description: 'Unique ID of this request',
            example: ResponseMetadataExample.requestId,
        }),
        correlationId: z.string().nullable().meta({
            description: 'Correlation ID for distributed tracing',
            example: ResponseMetadataExample.correlationId,
        }),
    })
    .meta({
        id: 'ResponseMetadata',
        description: 'Contain metadata about API',
        example: ResponseMetadataExample,
    });

/** @public */
export type ResponseMetadataDto = z.infer<typeof ResponseMetadataSchema>;
