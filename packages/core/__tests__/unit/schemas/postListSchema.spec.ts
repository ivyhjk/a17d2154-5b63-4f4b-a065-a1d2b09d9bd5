import { describe, expect, it } from 'vitest';

import { postListSchema } from '../../../src/schemas/postListSchema.js';

describe('post list schema', () => {
  it.each([
    [[]],
    [[{ description: 'Example description 1', id: 1, name: 'Example post 1' }]],
  ])('accepts %j', (value) => {
    expect(postListSchema.safeParse(value).success).toBe(true);
  });

  it.each([null, { id: 1 }, [{ id: 1 }]])('rejects %j', (value) => {
    expect(postListSchema.safeParse(value).success).toBe(false);
  });
});
