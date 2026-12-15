import { describe, expect, it } from 'vitest';

import { createPostInputSchema } from '../../../src/schemas/createPostInputSchema.js';

describe('create post input schema', () => {
  it('returns the trimmed name and description without extra fields', () => {
    expect(
      createPostInputSchema.safeParse({
        description: ' Example description 1 ',
        extra: true,
        name: ' Example post 1 ',
      }).data,
    ).toStrictEqual({
      description: 'Example description 1',
      name: 'Example post 1',
    });
  });

  it.each([
    undefined,
    null,
    'Example post 1',
    {},
    { name: 'Example post 1' },
    { description: 'Example description 1', name: 1 },
    { description: '   ', name: 'Example post 1' },
  ])('rejects %j', (value) => {
    expect(createPostInputSchema.safeParse(value).success).toBe(false);
  });
});
