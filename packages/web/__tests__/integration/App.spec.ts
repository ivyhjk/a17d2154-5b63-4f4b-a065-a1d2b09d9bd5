import type { Post } from '@app/core/schemas/postSchema';
import examplePosts from '@app/testing/fixtures/examplePosts';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { createElement } from 'react';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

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

async function deletePost(user: UserEvent, post: Post): Promise<void> {
  await user.click(
    screen.getByRole('button', { name: `Eliminar ${post.name}` }),
  );

  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', {
      name: 'Eliminar',
    }),
  );
}

beforeAll(() => {
  // jsdom does not implement showModal, so this stub only opens the dialog.
  Object.assign(globalThis.HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement): void {
      this.open = true;
    },
  });
});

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

  it('announces that the posts are loading', () => {
    fetchMock.mockReturnValueOnce(
      new Promise<Response>(() => {
        // The request stays pending until the test ends.
      }),
    );

    render(createElement(Root, { store: createAppStore() }));

    expect(screen.getByRole('status')).toHaveTextContent('Cargando posts');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('shows an alert when the posts cannot be loaded', async () => {
    respondWith(jsonResponse({ error: 'Internal server error' }, 500));

    render(createElement(Root, { store: createAppStore() }));

    await expect(screen.findByRole('alert')).resolves.toHaveTextContent(
      'No se pudieron cargar los posts. Recarga la página.',
    );
  });

  it('shows an empty state instead of the table when there are no posts', async () => {
    respondWith(jsonResponse([]));

    render(createElement(Root, { store: createAppStore() }));

    await expect(
      screen.findByRole('heading', { name: 'Crea tu primer post' }),
    ).resolves.toBeInTheDocument();

    expect(screen.getByRole('status')).toHaveTextContent(
      'Escribe un nombre y una descripción en el formulario de abajo.',
    );

    expect(screen.queryByRole('table')).not.toBeInTheDocument();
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

  it('shows Limpiar búsqueda only while the filter input has text', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    expect(
      screen.queryByRole('button', { name: 'Limpiar búsqueda' }),
    ).not.toBeInTheDocument();

    await user.type(
      screen.getByRole('textbox', { name: 'Buscar por nombre o descripción' }),
      secondPost.name,
    );

    expect(
      screen.getByRole('button', { name: 'Limpiar búsqueda' }),
    ).toBeInTheDocument();
  });

  it('removes the filter and focuses the input after pressing Limpiar búsqueda', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    await applySearch(user, secondPost.name);
    await user.click(screen.getByRole('button', { name: 'Limpiar búsqueda' }));

    const filterInput = screen.getByRole('textbox', {
      name: 'Buscar por nombre o descripción',
    });

    expect(filterInput).toHaveValue('');
    expect(filterInput).toHaveFocus();
    expect(
      screen.getByRole('cell', { name: firstPost.name }),
    ).toBeInTheDocument();
  });

  it('removes the filter when pressing Escape in the filter input', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    await applySearch(user, secondPost.name);
    await user.click(
      screen.getByRole('textbox', { name: 'Buscar por nombre o descripción' }),
    );
    await user.keyboard('{Escape}');

    expect(
      screen.getByRole('textbox', { name: 'Buscar por nombre o descripción' }),
    ).toHaveValue('');
    expect(
      screen.getByRole('cell', { name: firstPost.name }),
    ).toBeInTheDocument();
  });

  it('shows how many posts match the filter', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    await applySearch(user, secondPost.name);

    expect(screen.getByRole('status')).toHaveTextContent('1 de 2 posts');
  });
});

describe('posts view filter without matches', () => {
  it('shows an empty state instead of the table when no post matches the filter', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    await applySearch(user, 'Example post 4');

    expect(
      screen.getByRole('heading', {
        name: 'Ningún post coincide con la búsqueda.',
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole('status')).toHaveTextContent(
      'Prueba con otro nombre o descripción.',
    );

    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('shows every post and empties the filter after pressing Quitar filtro', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    await applySearch(user, 'Example post 4');
    await user.click(screen.getByRole('button', { name: 'Quitar filtro' }));

    expect(
      screen.getByRole('cell', { name: firstPost.name }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('textbox', { name: 'Buscar por nombre o descripción' }),
    ).toHaveValue('');

    expect(
      screen.queryByRole('button', { name: 'Quitar filtro' }),
    ).not.toBeInTheDocument();
  });
});

describe('posts view create section', () => {
  it('starts collapsed and controls the create form', async () => {
    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    const toggle = screen.getByRole('button', { name: 'Crear post' });

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute(
      'aria-controls',
      screen.getByRole('form', { name: 'Crear post' }).id,
    );
  });

  it('expands and collapses when pressing Crear post', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    const toggle = screen.getByRole('button', { name: 'Crear post' });

    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('starts expanded when there are no posts', async () => {
    respondWith(jsonResponse([]));

    render(createElement(Root, { store: createAppStore() }));

    await screen.findByRole('heading', { name: 'Crea tu primer post' });

    expect(screen.getByRole('button', { name: 'Crear post' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('stays expanded after creating the first post', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse([]), jsonResponse(createdPost, 201));

    render(createElement(Root, { store: createAppStore() }));

    await screen.findByRole('heading', { name: 'Crea tu primer post' });
    await submitCreatePostForm(user);
    await screen.findByRole('cell', { name: thirdPost.name });

    expect(screen.getByRole('button', { name: 'Crear post' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('collapses when pressing Crear post even if there are no posts', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse([]));

    render(createElement(Root, { store: createAppStore() }));

    await screen.findByRole('heading', { name: 'Crea tu primer post' });

    const toggle = screen.getByRole('button', { name: 'Crear post' });

    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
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
  it('shows an error for each empty field instead of creating the post', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    await user.click(screen.getByRole('button', { name: 'Crear' }));

    expect(
      screen.getByRole('textbox', { name: 'Nombre' }),
    ).toHaveAccessibleDescription('Ingresa un nombre.');

    expect(
      screen.getByRole('textbox', { name: 'Descripción' }),
    ).toHaveAccessibleDescription('Ingresa una descripción.');

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(POSTS_URL, {
      method: 'GET',
    });
  });

  it('marks only the empty fields as invalid', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    await user.type(
      screen.getByRole('textbox', { name: 'Nombre' }),
      thirdPost.name,
    );
    await user.type(screen.getByRole('textbox', { name: 'Descripción' }), ' ');
    await user.click(screen.getByRole('button', { name: 'Crear' }));

    expect(screen.getByRole('textbox', { name: 'Nombre' })).toBeValid();
    expect(screen.getByRole('textbox', { name: 'Descripción' })).toBeInvalid();
  });

  it('clears the error of a field when typing in it', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    await user.click(screen.getByRole('button', { name: 'Crear' }));
    await user.type(
      screen.getByRole('textbox', { name: 'Nombre' }),
      thirdPost.name,
    );

    expect(screen.getByRole('textbox', { name: 'Nombre' })).toBeValid();
    expect(
      screen.getByRole('textbox', { name: 'Nombre' }),
    ).toHaveAccessibleDescription('');
    expect(screen.getByRole('textbox', { name: 'Descripción' })).toBeInvalid();
  });

  it('disables Crear while the post is being created', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    fetchMock.mockReturnValueOnce(
      new Promise<Response>(() => {
        // The request stays pending until the test ends.
      }),
    );

    await renderLoadedApp();

    await submitCreatePostForm(user);

    expect(screen.getByRole('button', { name: 'Crear' })).toBeDisabled();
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
      'No se pudo crear el post. Inténtalo de nuevo.',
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

    await deletePost(user, firstPost);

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

  it('disables Eliminar while the post is being deleted', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    fetchMock.mockReturnValueOnce(
      new Promise<Response>(() => {
        // The request stays pending until the test ends.
      }),
    );

    await renderLoadedApp();

    await deletePost(user, firstPost);

    expect(
      screen.getByRole('button', { name: `Eliminar ${firstPost.name}` }),
    ).toBeDisabled();
  });

  it('keeps the post and shows an error when deleting fails', async () => {
    const user = userEvent.setup();

    respondWith(
      jsonResponse(initialPosts),
      jsonResponse({ error: 'Post 1 not found' }, 404),
    );

    await renderLoadedApp();

    await deletePost(user, firstPost);

    await expect(screen.findByRole('alert')).resolves.toHaveTextContent(
      'No se pudo eliminar el post. Inténtalo de nuevo.',
    );

    expect(
      screen.getByRole('cell', { name: firstPost.name }),
    ).toBeInTheDocument();
  });

  it('asks for confirmation before deleting a post', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    await user.click(
      screen.getByRole('button', { name: `Eliminar ${firstPost.name}` }),
    );

    expect(
      screen.getByRole('dialog', { name: `¿Eliminar "${firstPost.name}"?` }),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(POSTS_URL, {
      method: 'GET',
    });
  });

  it('keeps the post when the deletion is cancelled', async () => {
    const user = userEvent.setup();

    respondWith(jsonResponse(initialPosts));

    await renderLoadedApp();

    await user.click(
      screen.getByRole('button', { name: `Eliminar ${firstPost.name}` }),
    );
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.getByRole('cell', { name: firstPost.name }),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(POSTS_URL, {
      method: 'GET',
    });
  });
});
