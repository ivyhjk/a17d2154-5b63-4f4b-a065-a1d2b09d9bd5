import { render, screen } from '@testing-library/react';
import { Search } from 'lucide-react';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';

import EmptyState from '../../../../../src/components/PostList/components/EmptyState.js';

describe('empty state', () => {
  it('shows its title as a heading and its description', () => {
    render(
      createElement(EmptyState, {
        description: 'Prueba con otro nombre o descripción.',
        icon: Search,
        title: 'Ningún post coincide con la búsqueda.',
      }),
    );

    expect(
      screen.getByRole('heading', {
        name: 'Ningún post coincide con la búsqueda.',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Prueba con otro nombre o descripción.'),
    ).toBeInTheDocument();
  });

  it('shows its action', () => {
    render(
      createElement(EmptyState, {
        action: createElement('button', { type: 'button' }, 'Quitar filtro'),
        description: 'Prueba con otro nombre o descripción.',
        icon: Search,
        title: 'Ningún post coincide con la búsqueda.',
      }),
    );

    expect(
      screen.getByRole('button', { name: 'Quitar filtro' }),
    ).toBeInTheDocument();
  });
});
