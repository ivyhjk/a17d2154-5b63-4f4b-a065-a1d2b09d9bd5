import { render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';

import PendingButton from '../../../src/components/PendingButton.js';

function renderPendingButton(isPending: boolean): void {
  render(
    createElement(PendingButton, {
      children: 'Crear',
      className: 'btn',
      isPending,
      type: 'button',
    }),
  );
}

describe('pending button', () => {
  it('is enabled when it is not pending', () => {
    renderPendingButton(false);

    expect(screen.getByRole('button', { name: 'Crear' })).toBeEnabled();
  });

  it('keeps its label as the accessible name and is disabled while pending', () => {
    renderPendingButton(true);

    expect(screen.getByRole('button', { name: 'Crear' })).toBeDisabled();
  });
});
