import { afterEach, describe, expect, it, vi } from 'vitest';

const DATABASE_URL = 'postgresql://posts:posts@localhost:5432/posts';

afterEach(() => {
  vi.resetModules();
});

describe('prisma client instance', () => {
  it('returns the same client every time the module is imported', async () => {
    vi.stubEnv('BACKEND_DATABASE_URL', DATABASE_URL);

    const first = await import('../../src/prisma.js');
    const second = await import('../../src/prisma.js');

    expect(second.default).toBe(first.default);
  });

  it('fails to load when BACKEND_DATABASE_URL is missing', async () => {
    vi.stubEnv('BACKEND_DATABASE_URL', '');

    await expect(import('../../src/prisma.js')).rejects.toThrow(
      'BACKEND_DATABASE_URL environment variable is required',
    );
  });
});
