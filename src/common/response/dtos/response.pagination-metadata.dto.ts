import { faker } from '@faker-js/faker';
import { z } from 'zod';
import { EnumMessageLanguage } from '@common/message/enums/message.enum';
import { ResponseMetadataSchema } from '@common/response/dtos/response.metadata.dto';
import { EnumPaginationType } from '@common/pagination/enums/pagination.enum';

/** @public */
export const ResponsePaginationMetadataSchema = ResponseMetadataSchema.extend({
    search: z.string().optional().meta({
        description: 'Active search query string.',
        example: faker.person.fullName(),
    }),
    filters: z
        .record(
            z.string(),
            z.union([
                z.string(),
                z.number(),
                z.boolean(),
                z.array(z.union([z.string(), z.number(), z.boolean()])),
                z.date(),
            ])
        )
        .optional()
        .meta({
            description: 'Active filter conditions applied to the query.',
            example: {},
        }),
    perPage: z.number().meta({
        description: 'Number of items per page.',
        example: 20,
    }),
    page: z.number().optional().meta({
        description: 'Current page number. Present only for offset pagination.',
        example: 1,
    }),
    totalPage: z.number().optional().meta({
        description:
            'Total number of pages. Present only for offset pagination.',
        example: 5,
    }),
    count: z.number().optional().meta({
        description: 'Total number of matching records.',
        example: 100,
    }),
    nextPage: z.number().optional().meta({
        description:
            'Next page number. Present only for offset pagination when hasNext is true.',
        example: 2,
    }),
    previousPage: z.number().optional().meta({
        description:
            'Previous page number. Present only for offset pagination when hasPrevious is true.',
        example: 1,
    }),
    nextCursor: z
        .string()
        .optional()
        .meta({
            description:
                'Encoded cursor token for the next page. Present only for cursor pagination when hasNext is true.',
            example: faker.string.alphanumeric(16),
        }),
    previousCursor: z
        .string()
        .optional()
        .meta({
            description:
                'Encoded cursor token for the previous page. Reserved for future use.',
            example: faker.string.alphanumeric(16),
        }),
    hasNext: z.boolean().meta({
        description: 'Indicates whether a next page exists.',
        example: true,
    }),
    hasPrevious: z.boolean().meta({
        description:
            'Indicates whether a previous page exists. Always false for cursor pagination.',
        example: false,
    }),
    orderBy: z.string().meta({
        description: 'Name of the sort preset applied to the query.',
        example: 'latest',
    }),
    availableSearch: z.array(z.string()).meta({
        description: 'Fields available for search.',
        example: ['name'],
    }),
    availableOrderBy: z.array(z.string()).meta({
        description: 'Sort preset names the list accepts.',
        example: ['latest', 'name'],
    }),
    type: z.enum(EnumPaginationType).meta({
        description: 'Pagination strategy used for this response.',
        example: EnumPaginationType.offset,
    }),
    computedAt: z.date().optional().meta({
        description:
            'When the stored result behind a generated list was computed. Absent before its first run and on any other list.',
        example: faker.date.past(),
    }),
}).meta({
    id: 'ResponsePaginationMetadata',
    description: 'Contain metadata about API',
    example: {
        language: EnumMessageLanguage.en,
        timestamp: '2022-08-10T14:22:17.231+07:00',
        timezone: 'Asia/Jakarta',
        version: '1',
        repoVersion: '1.0.0',
        requestId: '01966c9a-2b8d-7000-a957-4e1c1de0c8f7',
        correlationId: '01966c9a-2b8d-7000-a957-4e1c1de0c8f7',
        search: faker.person.fullName(),
        filters: {},
        perPage: 20,
        page: 1,
        totalPage: 5,
        count: 100,
        nextPage: 2,
        previousPage: 1,
        nextCursor: faker.string.alphanumeric(16),
        previousCursor: faker.string.alphanumeric(16),
        hasNext: true,
        hasPrevious: false,
        orderBy: 'latest',
        availableSearch: ['name'],
        availableOrderBy: ['latest', 'name'],
        type: EnumPaginationType.offset,
    },
});

/** @public */
export type ResponsePaginationMetadataDto = z.infer<
    typeof ResponsePaginationMetadataSchema
>;
