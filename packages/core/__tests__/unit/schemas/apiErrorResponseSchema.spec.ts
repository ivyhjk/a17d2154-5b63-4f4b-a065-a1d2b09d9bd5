import { describe, expect, it } from 'vitest';

import { apiErrorResponseSchema } from '../../../src/schemas/apiErrorResponseSchema.js';

describe('error response schema', () => {
  it('accepts an error message', () => {
    expect(
      apiErrorResponseSchema.safeParse({ error: 'Post 1 not found' }).data,
    ).toStrictEqual({ error: 'Post 1 not found' });
  });

  it.each([null, 'Example error', { error: 1 }, { message: 'Example error' }])(
    'rejects %j',
    (value) => {
      expect(apiErrorResponseSchema.safeParse(value).success).toBe(false);
    },
  );
});
