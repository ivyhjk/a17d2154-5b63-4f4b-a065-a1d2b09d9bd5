import process from 'node:process';

import { type Post, postSchema } from '@app/core/schemas/postSchema';
import examplePosts from '@app/testing/fixtures/examplePosts';
import {
  type APIRequestContext,
  expect,
  type Locator,
  type Page,
  test,
} from '@playwright/test';

const [firstPost, secondPost] = examplePosts;

const POSTS_PATH = '/api/posts';
const POSTS_URL = `${process.env['VITE_API_URL'] ?? ''}/posts`;
const RANDOM_SUFFIX_LIMIT = 1_000_000;
const createdPostIds: number[] = [];

function uniqueName(label: string): string {
  const suffix = Math.floor(Math.random() * RANDOM_SUFFIX_LIMIT);

  return `${label} ${Date.now()}-${suffix}`;
}

function isPostsEndpoint(url: string): boolean {
  return new globalThis.URL(url).pathname === POSTS_PATH;
}

function trackPostsListRequests(page: Page): () => number {
  let requestCount = 0;

  page.on('request', (request) => {
    if (request.method() === 'GET' && isPostsEndpoint(request.url())) {
      requestCount += 1;
    }
  });

  return () => requestCount;
}

function postCell(page: Page, text: string): Locator {
  return page.getByRole('cell', { exact: true, name: text });
}

function readCreatedPost(body: unknown): Post {
  const post = postSchema.parse(body);

  createdPostIds.push(post.id);

  return post;
}

async function createPostThroughApi(
  request: APIRequestContext,
  name: string,
): Promise<Post> {
  const response = await request.post(POSTS_URL, {
    data: { description: firstPost.description, name },
  });

  expect(response.status()).toBe(201);

  return readCreatedPost(await response.json());
}

async function submitCreatePostForm(page: Page, name: string): Promise<Post> {
  await page.getByRole('textbox', { exact: true, name: 'Nombre' }).fill(name);

  await page
    .getByRole('textbox', { exact: true, name: 'Descripción' })
    .fill(secondPost.description);

  const responsePromise = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' && isPostsEndpoint(response.url()),
  );

  await page.getByRole('button', { name: 'Crear' }).click();

  const response = await responsePromise;

  return readCreatedPost(await response.json());
}

async function deletePostFromView(page: Page, name: string): Promise<void> {
  await page.getByRole('button', { name: `Eliminar ${name}` }).click();

  await page
    .getByRole('dialog')
    .getByRole('button', { exact: true, name: 'Eliminar' })
    .click();
}

async function applySearch(page: Page, value: string): Promise<void> {
  await page
    .getByRole('textbox', { name: 'Buscar por nombre o descripción' })
    .fill(value);

  await page.getByRole('button', { name: 'Buscar' }).click();
}

test.afterEach(async ({ request }) => {
  const ids = createdPostIds.splice(0);

  await Promise.all(
    ids.map(async (id) => {
      await request.delete(`${POSTS_URL}/${id}`);
    }),
  );
});

test('requests the full post list once while creating, deleting and filtering', async ({
  page,
  request,
}) => {
  const existingPost = await createPostThroughApi(
    request,
    uniqueName(firstPost.name),
  );

  const countListRequests = trackPostsListRequests(page);

  await page.goto('/');

  const newPost = await submitCreatePostForm(page, uniqueName(secondPost.name));

  await deletePostFromView(page, newPost.name);

  await expect(postCell(page, newPost.name)).toHaveCount(0);

  await applySearch(page, existingPost.name);

  await expect(postCell(page, existingPost.name)).toBeVisible();

  expect(countListRequests()).toBe(1);
});

test('requests the full post list again after reloading the view', async ({
  page,
  request,
}) => {
  const existingPost = await createPostThroughApi(
    request,
    uniqueName(firstPost.name),
  );

  const countListRequests = trackPostsListRequests(page);

  await page.goto('/');

  await expect(postCell(page, existingPost.name)).toBeVisible();

  await page.reload();

  await expect(postCell(page, existingPost.name)).toBeVisible();

  expect(countListRequests()).toBe(2);
});

test('creates a post from the form and stores it', async ({ page }) => {
  await page.goto('/');

  const post = await submitCreatePostForm(page, uniqueName(firstPost.name));

  await expect(postCell(page, post.name)).toBeVisible();

  await expect(
    page.getByRole('textbox', { exact: true, name: 'Nombre' }),
  ).toHaveValue('');

  await page.reload();

  await expect(postCell(page, post.name)).toBeVisible();
});

test('filters the posts by name when pressing Buscar', async ({
  page,
  request,
}) => {
  const matchingPost = await createPostThroughApi(
    request,
    uniqueName(firstPost.name),
  );

  const otherPost = await createPostThroughApi(
    request,
    uniqueName(secondPost.name),
  );

  await page.goto('/');

  await page
    .getByRole('textbox', { name: 'Buscar por nombre o descripción' })
    .fill(matchingPost.name.toUpperCase());

  await expect(postCell(page, otherPost.name)).toBeVisible();

  await page.getByRole('button', { name: 'Buscar' }).click();

  await expect(postCell(page, matchingPost.name)).toBeVisible();
  await expect(postCell(page, otherPost.name)).toHaveCount(0);
});

test('deletes a post', async ({ page, request }) => {
  const post = await createPostThroughApi(request, uniqueName(firstPost.name));

  await page.goto('/');

  await deletePostFromView(page, post.name);

  await expect(postCell(page, post.name)).toHaveCount(0);

  await page.reload();

  await expect(page.getByText('Cargando posts')).toHaveCount(0);
  await expect(postCell(page, post.name)).toHaveCount(0);
});

test.describe('on a small screen', () => {
  test.use({ viewport: { height: 667, width: 375 } });

  test('shows and hides the create form when pressing Crear post', async ({
    page,
    request,
  }) => {
    // With posts in the list, the create section starts collapsed.
    await createPostThroughApi(request, uniqueName(firstPost.name));
    await page.goto('/');

    const createForm = page.getByRole('form', { name: 'Crear post' });
    const toggle = page.getByRole('button', { name: 'Crear post' });

    await expect(createForm).toBeHidden();

    await toggle.click();

    await expect(createForm).toBeVisible();

    await toggle.click();

    await expect(createForm).toBeHidden();
  });
});
