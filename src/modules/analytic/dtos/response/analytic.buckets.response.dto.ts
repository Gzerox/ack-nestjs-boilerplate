import { z } from 'zod';
import { AnalyticKeyCountResponseSchema } from '@modules/analytic/dtos/response/analytic.key-count.response.dto';

/** @public */
export const AnalyticBucketsResponseSchema = z
    .object({
        buckets: z.array(AnalyticKeyCountResponseSchema).meta({
            description: 'Counted buckets of the distribution',
            example: [{ key: 'email', count: 42 }],
        }),
    })
    .meta({ id: 'AnalyticBucketsResponse' });

/** @public */
export type AnalyticBucketsResponseDto = z.infer<
    typeof AnalyticBucketsResponseSchema
>;
