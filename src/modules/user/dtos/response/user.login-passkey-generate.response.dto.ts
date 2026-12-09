import { z } from 'zod';
import { MfaPasskeyAuthenticationOptionsResponseSchema } from '@modules/mfa/dtos/response/mfa.passkey-authentication-options.response.dto';

/** @public */
export const UserLoginPasskeyGenerateResponseSchema = z
    .object({
        challengeToken: z.string().meta({
            description: 'Challenge token to send back with the passkey login',
            example: '2b5b8933f0a44a94b3e1a96f8d2e2f21',
        }),
        expiresInMs: z.number().meta({
            description: 'Challenge token TTL in milliseconds',
            example: 300000,
        }),
        passkeyOptions: MfaPasskeyAuthenticationOptionsResponseSchema.meta({
            description:
                'Options to pass to navigator.credentials.get as JSON; allowCredentials is empty so the authenticator offers its discoverable passkeys',
        }),
    })
    .meta({ id: 'UserLoginPasskeyGenerateResponse' });

/** @public */
export type UserLoginPasskeyGenerateResponseDto = z.infer<
    typeof UserLoginPasskeyGenerateResponseSchema
>;
