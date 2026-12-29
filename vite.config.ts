import { svelteDevtools } from '@sveltejs/vite-devtools-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import type { BrowserCommand } from 'vitest/node';
import { playwright } from '@vitest/browser-playwright';
import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';

const playwright_endpoint = process.env.PLAYWRIGHT_WS_ENDPOINT;

const emulateColorScheme: BrowserCommand<[colorScheme: 'light' | 'dark']> = async (
  { page },
  colorScheme,
) => {
  await page.emulateMedia({ colorScheme });
};

export default defineConfig({
  plugins: [
    svelteDevtools(),
    tailwindcss(),
    sveltekit({
      compilerOptions: {
        // Force runes mode for the project, except for libraries. Can be removed in svelte 6.
        runes: ({ filename }) =>
          filename.split(/[/\\]/).includes('node_modules') ? undefined : true,
      },

      // adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
      // If your environment is not supported, or you settled on a specific environment, switch out the adapter.
      // See https://svelte.dev/docs/kit/adapters for more information about adapters.
      adapter: adapter(),
    }),
  ],
  test: {
    expect: { requireAssertions: true },
    projects: [
      {
        extends: './vite.config.ts',
        test: {
          name: 'client',
          browser: {
            enabled: true,
            provider: playwright({
              connectOptions: playwright_endpoint
                ? { wsEndpoint: playwright_endpoint, exposeNetwork: '<loopback>' }
                : undefined,
            }),
            instances: [{ browser: 'chromium', headless: true }],
            commands: { emulateColorScheme },
          },
          include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
          exclude: ['src/lib/server/**'],
        },
        // Pre-bundle the browser test dependencies before the first test loads. A dependency
        // first discovered mid-run makes Vite re-bundle and reload, and test files already
        // importing the old bundle fail with "Failed to fetch dynamically imported module".
        optimizeDeps: {
          include: ['cn', 'mode-watcher', 'tailwind-variants'],
        },
      },

      {
        extends: './vite.config.ts',
        test: {
          name: 'server',
          environment: 'node',
          include: ['src/**/*.{test,spec}.{js,ts}'],
          exclude: ['src/**/*.svelte.{test,spec}.{js,ts}'],
        },
      },
    ],
  },
  devtools: { apply: 'serve', clientAuth: true },
});
