import { MfaPasskeyAuthenticationOptionsResponseSchema } from '@modules/mfa/dtos/response/mfa.passkey-authentication-options.response.dto';

describe('MfaPasskeyAuthenticationOptionsResponseSchema', () => {
    const row = {
        challenge: 'challengeQuartz',
        timeout: 60000,
        rpId: 'localhost',
        allowCredentials: [
            { id: 'credential-1', type: 'public-key', transports: ['usb'] },
        ],
        userVerification: 'required',
        hints: ['security-key'],
    };

    it('parses a row into exactly the declared fields', () => {
        const result = MfaPasskeyAuthenticationOptionsResponseSchema.parse(row);

        expect(result).toEqual(row);
    });

    it('parses a row carrying the challenge alone', () => {
        const result = MfaPasskeyAuthenticationOptionsResponseSchema.parse({
            challenge: 'challengeQuartz',
        });

        expect(result).toEqual({ challenge: 'challengeQuartz' });
    });

    it('strips an undeclared key', () => {
        const result = MfaPasskeyAuthenticationOptionsResponseSchema.parse({
            ...row,
            secret: 'token',
        });

        expect(result).toEqual(row);
    });
});
