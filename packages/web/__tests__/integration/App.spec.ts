import type { Post } from '@app/core/schemas/postSchema';
import examplePosts from '@app/testing/fixtures/examplePosts';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { createElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Root from '../../src/Root.js';
import { createAppStore } from '../../src/store/store.js';

const [firstPost, secondPost, thirdPost] = examplePosts;

const POSTS_URL = `${import.meta.env.VITE_API_URL}/posts`;

const initialPosts: Post[] = [firstPost, secondPost];

const createdPost: Post = thirdPost;

const fetchMock = vi.fn<typeof globalThis.fetch>();

function jsonResponse(body: unknown, status = 200): Response {
  return globalThis.Response.json(body, { status });
}

function respondWith(...responses: Response[]): void {
  for (const response of responses) {
    fetchMock.mockResolvedValueOnce(response);
  }
}

async function renderLoadedApp(): Promise<void> {
  render(createElement(Root, { store: createAppStore() }));

  await screen.findByRole('cell', { name: firstPost.name });
}

async function applySearch(user: UserEvent, value: string): Promise<void> {
  const filterInput = screen.getByRole('textbox', {
    name: 'Buscar por nombre o descripción',
  });

  await user.clear(filterInput);

  if (value !== '') {
    await user.type(filterInput, value);
  }

  await user.click(screen.getByRole('button', { name: 'Buscar' }));
}

async function submitCreatePostForm(user: UserEvent): Promise<void> {
  await user.type(
    screen.getByRole('textbox', { name: 'Nombre' }),
    thirdPost.name,
  );

  await user.type(
    screen.getByRole('textbox', { name: 'Descripción' }),
    thirdPost.description,
  );

  await user.click(screen.getByRole('button', { name: 'Crear' }));
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockRejectedValue(new Error('Unexpected request'));

  vi.stubGlobal('fetch', fetchMock);
});

describe('posts view loading', () => {
  it('lists the posts requesting the full list only once', async () => {
    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    expect(
      screen.getByRole('cell', { name: secondPost.name }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('cell', { name: firstPost.description }),
    ).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(POSTS_URL, {
      method: 'GET',
    });
  });

  it('shows the column headers from the visual proposal', async () => {
    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    const headers = within(screen.getByRole('table'))
      .getAllByRole('columnheader')
      .map((header) => header.textContent);

    expect(headers).toStrictEqual(['Nombre', 'Descripción', 'Acción']);
  });

  it('shows an error when the posts cannot be loaded', async () => {
    respondWith(jsonResponse({ error: 'Internal server error' }, 500));

    render(createElement(Root, { store: createAppStore() }));

    await expect(
      screen.findByText('No se pudieron cargar los posts.'),
    ).resolves.toBeInTheDocument();
  });
});

describe('posts view filter', () => {
  it('filters the posts by name only after pressing Buscar', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    await user.type(
      screen.getByRole('textbox', { name: 'Buscar por nombre o descripción' }),
      secondPost.name,
    );

    expect(
      screen.getByRole('cell', { name: firstPost.name }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(
      screen.queryByRole('cell', { name: firstPost.name }),
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole('cell', { name: secondPost.name }),
    ).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(POSTS_URL, {
      method: 'GET',
    });
  });

  it('shows every post again after clearing the filter', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    await applySearch(user, secondPost.name);
    await applySearch(user, '');

    expect(
      screen.getByRole('cell', { name: firstPost.name }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('cell', { name: secondPost.name }),
    ).toBeInTheDocument();
  });
});

describe('posts view filter without matches', () => {
  it('shows a message when no post matches the filter', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    await applySearch(user, 'Example post 4');

    expect(screen.getByText('No hay posts para mostrar.')).toBeInTheDocument();
  });
});

describe('posts view creation', () => {
  it('creates a post without requesting the full list again', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts), jsonResponse(createdPost, 201));

    await renderLoadedApp();

    await submitCreatePostForm(user);

    await expect(
      screen.findByRole('cell', { name: thirdPost.name }),
    ).resolves.toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenNthCalledWith(1, POSTS_URL, { method: 'GET' });
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      POSTS_URL,
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('clears the form after creating a post', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts), jsonResponse(createdPost, 201));

    await renderLoadedApp();

    await submitCreatePostForm(user);
    await screen.findByRole('cell', { name: thirdPost.name });

    expect(screen.getByRole('textbox', { name: 'Nombre' })).toHaveValue('');
    expect(screen.getByRole('textbox', { name: 'Descripción' })).toHaveValue(
      '',
    );
  });
});

describe('posts view creation rules', () => {
  it('keeps Crear disabled until both fields have text', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    const createButton = screen.getByRole('button', { name: 'Crear' });

    expect(createButton).toBeDisabled();

    await user.type(
      screen.getByRole('textbox', { name: 'Nombre' }),
      thirdPost.name,
    );

    expect(createButton).toBeDisabled();

    await user.type(
      screen.getByRole('textbox', { name: 'Descripción' }),
      firstPost.description,
    );

    expect(createButton).toBeEnabled();
  });

  it('keeps the form values and shows an error when creating fails', async () => {
    const user = userEvent.setup();

    respondWith(
      jsonResponse(initialPosts),
      jsonResponse({ error: 'Internal server error' }, 500),
    );

    await renderLoadedApp();

    await submitCreatePostForm(user);

    await expect(screen.findByRole('alert')).resolves.toHaveTextContent(
      'No se pudo crear el post.',
    );

    expect(screen.getByRole('textbox', { name: 'Nombre' })).toHaveValue(
      thirdPost.name,
    );
  });
});

describe('posts view deletion', () => {
  it('deletes a post without requesting the full list again', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts), jsonResponse(initialPosts[0]));

    await renderLoadedApp();

    await user.click(
      screen.getByRole('button', { name: `Eliminar ${firstPost.name}` }),
    );

    await waitFor(() => {
      expect(
        screen.queryByRole('cell', { name: firstPost.name }),
      ).not.toBeInTheDocument();
    });

    expect(
      screen.getByRole('cell', { name: secondPost.name }),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenNthCalledWith(1, POSTS_URL, { method: 'GET' });
    expect(fetchMock).toHaveBeenNthCalledWith(2, `${POSTS_URL}/1`, {
      method: 'DELETE',
    });
  });

  it('keeps the post and shows an error when deleting fails', async () => {
    const user = userEvent.setup();

    respondWith(
      jsonResponse(initialPosts),
      jsonResponse({ error: 'Post 1 not found' }, 404),
    );

    await renderLoadedApp();

    await user.click(
      screen.getByRole('button', { name: `Eliminar ${firstPost.name}` }),
    );

    await expect(screen.findByRole('alert')).resolves.toHaveTextContent(
      'No se pudo eliminar el post.',
    );

    expect(
      screen.getByRole('cell', { name: firstPost.name }),
    ).toBeInTheDocument();
  });
});
