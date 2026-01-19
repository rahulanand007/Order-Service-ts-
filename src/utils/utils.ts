export function generate4DigitOTP(): string {
    return Math.floor(1000 + Math.random() * 9000).toString();
}

import { randomInt } from 'crypto';

export const generateOtp = (length = 4): string => {
    const min = 10 ** (length - 1);
    const max = 10 ** length - 1;

    return randomInt(min, max + 1).toString();
};
