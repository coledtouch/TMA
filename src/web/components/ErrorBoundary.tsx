/**
 * Last line of defence: if a screen throws while rendering, show a way out instead of a
 * blank page. An installed iPhone app has no "clear site data", so without this a bad
 * cached record would leave the app blank on every launch until it was deleted.
 */
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { clearAllCachedBootstraps } from '../hooks/useBootstrap';
import type { StorageMode } from '../lib/storage';

interface Props {
  mode: StorageMode;
  children: ReactNode;
}

export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    // The saved copy of the family's info may be what broke the screen: drop it, so the
    // reload below starts from the server. The sign-in is kept.
    clearAllCachedBootstraps(this.props.mode);
    console.error('TMA app crashed while rendering', error, info.componentStack);
  }

  override render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="crash" role="alert">
        <h1 className="crash-title">Something went wrong</h1>
        <p className="crash-text">The app hit a problem showing this screen. Your information is safe. Reloading usually fixes it.</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            // Back to Home: the screen that crashed may crash again.
            window.location.hash = '';
            window.location.reload();
          }}
        >
          Reload the app
        </button>
      </main>
    );
  }
}
