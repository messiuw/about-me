import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { externalizeInline } from './src/integrations/externalize-inline.ts';

export default defineConfig({
  output: 'static',
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [react(), externalizeInline()],
});
