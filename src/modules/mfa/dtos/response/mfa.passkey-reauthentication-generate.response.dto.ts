import { z } from 'zod';
import { MfaPasskeyAuthenticationOptionsResponseSchema } from '@modules/mfa/dtos/response/mfa.passkey-authentication-options.response.dto';

/** @public */
export const MfaPasskeyReauthenticationGenerateResponseSchema = z
    .object({
        challengeToken: z.string().meta({
            description:
                'Challenge token to send back as passkeyChallengeToken with the assertion',
            example: '2b5b8933f0a44a94b3e1a96f8d2e2f21',
        }),
        expiresInMs: z.number().meta({
            description: 'Challenge token TTL in milliseconds',
            example: 300000,
        }),
        passkeyOptions: MfaPasskeyAuthenticationOptionsResponseSchema.meta({
            description:
                'Options to pass to navigator.credentials.get as JSON; allowCredentials lists the passkeys of the caller',
        }),
    })
    .meta({ id: 'MfaPasskeyReauthenticationGenerateResponse' });

/** @public */
export type MfaPasskeyReauthenticationGenerateResponseDto = z.infer<
    typeof MfaPasskeyReauthenticationGenerateResponseSchema
>;
