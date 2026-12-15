import { stderr } from 'node:process';

import examplePosts from '@app/testing/fixtures/examplePosts';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockReset } from 'vitest-mock-extended';

import createApp from '../../src/app.js';
import {
  Prisma,
  type PrismaClient,
} from '../../src/generated/prisma/client.js';

const [firstPost, , thirdPost] = examplePosts;

const prisma = await vi.hoisted(async () => {
  const { mockDeep } = await import('vitest-mock-extended');
  return mockDeep<PrismaClient>();
});

vi.mock(import('../../src/prisma.js'), () => ({
  default: prisma,
}));

const CORS_ORIGIN = 'http://localhost:5173';
const app = createApp(CORS_ORIGIN);

beforeEach(() => {
  mockReset(prisma);
});

describe('cross-origin requests', () => {
  it('allows requests from the configured origin', async () => {
    prisma.post.findMany.mockResolvedValue([]);

    const response = await request(app)
      .get('/api/posts')
      .set('Origin', CORS_ORIGIN);

    expect(response.headers['access-control-allow-origin']).toBe(CORS_ORIGIN);
  });
});

describe('listing posts with GET /api/posts', () => {
  it('returns every post ordered by id as camelCase JSON', async () => {
    prisma.post.findMany.mockResolvedValue([firstPost]);

    const response = await request(app).get('/api/posts');

    expect(response.status).toBe(200);
    expect(response.body).toStrictEqual([firstPost]);
    expect(prisma.post.findMany).toHaveBeenCalledExactlyOnceWith({
      orderBy: { id: 'asc' },
    });
  });

  it('responds 500 when the database fails', async () => {
    vi.spyOn(stderr, 'write').mockReturnValue(true);

    prisma.post.findMany.mockRejectedValue(new Error('Connection lost'));

    const response = await request(app).get('/api/posts');

    expect(response.status).toBe(500);
    expect(response.body).toStrictEqual({ error: 'Internal server error' });
  });
});

describe('creating posts with POST /api/posts', () => {
  it('stores the trimmed post and returns it', async () => {
    prisma.post.create.mockResolvedValue(thirdPost);

    const response = await request(app)
      .post('/api/posts')
      .send({
        description: ` ${thirdPost.description} `,
        name: ` ${thirdPost.name} `,
      });

    expect(response.status).toBe(201);
    expect(response.body).toStrictEqual(thirdPost);
    expect(prisma.post.create).toHaveBeenCalledExactlyOnceWith({
      data: { description: thirdPost.description, name: thirdPost.name },
    });
  });

  it.each([
    {},
    { name: firstPost.name },
    { description: firstPost.description, name: '  ' },
  ])('responds 422 for the body %j', async (body) => {
    const response = await request(app).post('/api/posts').send(body);

    expect(response.status).toBe(422);
    expect(response.body).toStrictEqual({
      error: 'name and description must be non-empty strings',
    });
    expect(prisma.post.create).not.toHaveBeenCalled();
  });

  it('responds 400 when the body is malformed JSON', async () => {
    const response = await request(app)
      .post('/api/posts')
      .set('Content-Type', 'application/json')
      .send('{"name": ');

    expect(response.status).toBe(400);
    expect(response.body).toStrictEqual({ error: 'Malformed JSON body' });
  });
});

describe('deleting posts with DELETE /api/posts/:id', () => {
  it('deletes the post and returns it', async () => {
    prisma.post.delete.mockResolvedValue(firstPost);

    const response = await request(app).delete('/api/posts/1');

    expect(response.status).toBe(200);
    expect(response.body).toStrictEqual(firstPost);
    expect(prisma.post.delete).toHaveBeenCalledExactlyOnceWith({
      where: { id: 1 },
    });
  });

  it('responds 404 when the post does not exist', async () => {
    prisma.post.delete.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Record not found', {
        clientVersion: Prisma.prismaVersion.client,
        code: 'P2025',
      }),
    );

    const response = await request(app).delete('/api/posts/99');

    expect(response.status).toBe(404);
    expect(response.body).toStrictEqual({ error: 'Post 99 not found' });
  });

  it.each(['abc', '0', '-1', '1.5'])(
    'responds 400 for the id %s',
    async (id) => {
      const response = await request(app).delete(`/api/posts/${id}`);

      expect(response.status).toBe(400);
      expect(response.body).toStrictEqual({
        error: 'id must be a positive integer',
      });
      expect(prisma.post.delete).not.toHaveBeenCalled();
    },
  );
});

describe('unsupported methods', () => {
  it.each([
    ['put', '/api/posts', 'GET, HEAD, POST'],
    ['delete', '/api/posts', 'GET, HEAD, POST'],
    ['get', '/api/posts/1', 'DELETE'],
    ['patch', '/api/posts/1', 'DELETE'],
  ] as const)('responds 405 to %s %s', async (method, path, allow) => {
    const response = await request(app)[method](path);

    expect(response.status).toBe(405);
    expect(response.headers['allow']).toBe(allow);
    expect(response.body).toStrictEqual({ error: 'Method not allowed' });
  });
});
