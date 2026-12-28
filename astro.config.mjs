import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

const [owner, repository] = (process.env.GITHUB_REPOSITORY || '').split('/');
const pages = process.env.GITHUB_ACTIONS === 'true' && owner && repository;
const project = pages && repository.toLowerCase() !== owner.toLowerCase() + '.github.io';
const custom = process.env.PUBLIC_SITE_URL ? new URL(process.env.PUBLIC_SITE_URL) : null;
if (custom && (custom.protocol !== 'https:' || custom.search || custom.hash || custom.username || custom.password)) {
  throw new Error('PUBLIC_SITE_URL must be an HTTPS site URL without credentials, query or fragment.');
}
const site = custom?.origin || (pages ? 'https://' + owner.toLowerCase() + '.github.io' : undefined);
const base = custom?.pathname ?? (project ? '/' + repository : '/');

export default defineConfig({
  output: 'static',
  ...(site ? { site, integrations: [sitemap()] } : {}),
  base,
  trailingSlash: 'always',
});
