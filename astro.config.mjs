import { defineConfig } from 'astro/config';
import { origen, base } from './configuracion.mjs';

export default defineConfig({
  site: origen,
  base,
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
