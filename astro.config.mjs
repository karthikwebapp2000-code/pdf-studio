// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://tools.platform.dev',
  output: 'static',
  integrations: [
    tailwind(),
    sitemap({
      filter: (page) => !page.includes('/admin/'),
      changefreq: 'weekly',
      priority: 0.8,
    }),
  ],
  vite: {
    build: {
      target: 'esnext',
    },
    optimizeDeps: {
      exclude: ['@wasm/*'],
    },
    server: {
      fs: {
        allow: ['..'],
      },
    },
  },
});
