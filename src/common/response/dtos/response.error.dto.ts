import { z } from 'zod';
import { MessageValidationErrorSchema } from '@common/message/dtos/message.validation-error.dto';
import { MessageValidationImportErrorSchema } from '@common/message/dtos/message.validation-import-error.dto';
import { EnumRequestStatusCodeError } from '@common/request/enums/request.status-code.enum';
import { ResponseSchema } from '@common/response/dtos/response.dto';

/** @public */
export const ResponseErrorSchema = ResponseSchema.extend({
    statusCode: ResponseSchema.shape.statusCode.meta({
        example: EnumRequestStatusCodeError.validation,
    }),
    message: ResponseSchema.shape.message.meta({
        example: 'request.error.validation',
    }),
    data: z.unknown().optional(),
    module: z.string().meta({
        description: 'Owning module of the error',
        example: 'user',
    }),
    statusCodeKey: z.string().meta({
        description: 'Status-code enum key of the error',
        example: 'notFound',
    }),
    errors: z
        .union([
            z.array(MessageValidationErrorSchema),
            z.array(MessageValidationImportErrorSchema),
        ])
        .optional()
        .meta({
            description:
                'Field errors of a request body, or row errors of an imported file',
        }),
}).meta({ id: 'ResponseError' });

/** @public */
export type ResponseErrorDto = z.infer<typeof ResponseErrorSchema>;
