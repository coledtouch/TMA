// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

function Broken(): never {
  throw new Error('boom');
}

describe('ErrorBoundary', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows a way out instead of a blank page, and drops the saved copy that may have caused it', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    localStorage.setItem('tma.cache.parent@example.com', '{"bad":true}');
    localStorage.setItem('tma.session', 'token');
    render(
      <ErrorBoundary mode="live">
        <Broken />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('button', { name: 'Reload the app' })).toBeInTheDocument();
    expect(localStorage.getItem('tma.cache.parent@example.com')).toBeNull();
    // The sign-in is kept.
    expect(localStorage.getItem('tma.session')).toBe('token');
  });

  it('renders its children when nothing fails', () => {
    render(
      <ErrorBoundary mode="live">
        <p>fine</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('fine')).toBeInTheDocument();
  });
});
