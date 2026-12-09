import { z } from 'zod';

/** @public */
export const MfaPasskeyAuthenticationOptionsResponseSchema = z
    .object({
        challenge: z.string().meta({
            description: 'Base64url challenge the authenticator signs',
            example: 'challengeQuartz',
        }),
        timeout: z.number().exactOptional(),
        rpId: z.string().exactOptional(),
        allowCredentials: z
            .array(
                z.object({
                    id: z.string(),
                    type: z.string(),
                    transports: z.array(z.string()).exactOptional(),
                })
            )
            .exactOptional(),
        userVerification: z.string().exactOptional(),
        hints: z.array(z.string()).exactOptional(),
    })
    .meta({ id: 'MfaPasskeyAuthenticationOptionsResponse' });

/** @public */
export type MfaPasskeyAuthenticationOptionsResponseDto = z.infer<
    typeof MfaPasskeyAuthenticationOptionsResponseSchema
>;
