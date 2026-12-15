import { describe, expect, it } from 'vitest';

import { Prisma } from '../../../src/generated/prisma/client.js';
import isRecordNotFoundError from '../../../src/utils/isRecordNotFoundError.js';

function createKnownRequestError(
  code: string,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('Prisma request failed', {
    clientVersion: Prisma.prismaVersion.client,
    code,
  });
}

describe('record not found error check', () => {
  it('accepts the Prisma P2025 error', () => {
    expect(isRecordNotFoundError(createKnownRequestError('P2025'))).toBe(true);
  });

  it.each([createKnownRequestError('P1001'), new Error('P2025'), 'P2025'])(
    'rejects %s',
    (error) => {
      expect(isRecordNotFoundError(error)).toBe(false);
    },
  );
});
