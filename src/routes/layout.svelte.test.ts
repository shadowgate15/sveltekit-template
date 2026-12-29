import { createRawSnippet } from 'svelte';
import { beforeEach, describe, expect, test } from 'vitest';
import { commands } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import Layout from './+layout.svelte';

declare module 'vitest/browser' {
  interface BrowserCommands {
    emulateColorScheme: (colorScheme: 'light' | 'dark') => Promise<void>;
  }
}

const children = createRawSnippet(() => ({ render: () => '<p>page</p>' }));
const isDark = () => document.documentElement.classList.contains('dark');

describe('root layout', () => {
  beforeEach(async () => {
    localStorage.clear();
    await commands.emulateColorScheme('dark');
  });

  test('follows the system color scheme between dark and light', async () => {
    await render(Layout, { props: { children } as never });
    await expect.poll(isDark).toBe(true);

    await commands.emulateColorScheme('light');
    await expect.poll(isDark).toBe(false);

    await commands.emulateColorScheme('dark');
    await expect.poll(isDark).toBe(true);
  });
});
