import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { mockConfig, resetMockDb } from '../api/athletesApi';

// jsdom has no layout engine: provide the browser APIs our components use.
window.matchMedia ??= ((query: string) => ({
  matches: false, // tests run as "desktop"
  media: query,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia;

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

beforeEach(() => {
  mockConfig.latencyMs = 0;
  mockConfig.failOn.clear();
  resetMockDb();
});

afterEach(() => cleanup());
