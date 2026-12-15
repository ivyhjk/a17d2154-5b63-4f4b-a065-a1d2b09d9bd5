import { describe, expect, it } from 'vitest';

import { postSchema } from '../../../src/schemas/postSchema.js';

describe('post schema', () => {
  it('accepts a post', () => {
    const post = {
      description: 'Example description 1',
      id: 1,
      name: 'Example post 1',
    };

    expect(postSchema.safeParse(post).data).toStrictEqual(post);
  });

  it.each([
    null,
    'Example post 1',
    { description: 'Example description 1', id: '1', name: 'Example post 1' },
    { description: 'Example description 1', id: 0, name: 'Example post 1' },
    { id: 1, name: 'Example post 1' },
  ])('rejects %j', (value) => {
    expect(postSchema.safeParse(value).success).toBe(false);
  });
});
