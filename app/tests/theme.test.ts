import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyTheme, getInitialTheme, THEME_STORAGE_KEY, toggleTheme } from '../src/ui/theme';

describe('DEngi theme management', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.head.innerHTML = '<meta name="color-scheme" content="dark" />';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('defaults to dark mode when no stored preference exists', () => {
    expect(getInitialTheme()).toBe('dark');
  });

  it('persists theme changes to localStorage, data-theme, and meta color-scheme', () => {
    applyTheme('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe(
      'light',
    );
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');

    const next = toggleTheme('light');
    expect(next).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('gracefully falls back to dark mode when localStorage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage blocked');
    });
    expect(getInitialTheme()).toBe('dark');
  });
});
