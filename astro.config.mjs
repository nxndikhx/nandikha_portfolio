import { defineConfig } from 'astro/config';
// Link previews need the site's full address. Vercel supplies it when it builds the site.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export default defineConfig({ site: host ? `https://${host}` : undefined, devToolbar: { enabled: false } });
