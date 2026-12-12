import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ErrorBoundary } from '@/components/ErrorBoundary';

function BrokenChild(): React.ReactElement {
  throw new Error('boom from child');
}

describe('ErrorBoundary', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders the error message and stack instead of a blank page', () => {
    // React reports caught render errors through console.error; keep test output clean.
    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <BrokenChild />
      </ErrorBoundary>
    );

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeTruthy();
    expect(screen.getByTestId('error-boundary-message').textContent).toContain('boom from child');
    expect(screen.getByTestId('error-boundary-stack').textContent).toContain('boom from child');
    expect(screen.getByTestId('error-boundary-component-stack').textContent).toContain('BrokenChild');
  });
});
