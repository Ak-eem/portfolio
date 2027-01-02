import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// index.html hardcodes the GitHub Pages origin in the head (canonical, og:url,
// og:image, twitter:image and the JSON-LD urls). At build time this plugin
// rewrites every absolute occurrence of it to the host serving this build:
//   SITE_URL -> VERCEL_PROJECT_PRODUCTION_URL / VERCEL -> GitHub Pages.
const GITHUB_PAGES_URL = 'https://ak-eem.github.io/portfolio/';
const DEFAULT_VERCEL_URL = 'https://portfolio-sepia-three-81.vercel.app/';

type EnvVars = Record<string, string | undefined>;

const env: EnvVars = (globalThis as unknown as { process?: { env?: EnvVars } }).process?.env ?? {};

function withTrailingSlash(url: string): string {
  return url.replace(/\/+$/, '') + '/';
}

function resolveSiteUrl(): string {
  if (env.SITE_URL) return withTrailingSlash(env.SITE_URL);
  const vercelHost = env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercelHost) return withTrailingSlash('https://' + vercelHost.replace(/^https?:\/\//, ''));
  if (env.VERCEL) return DEFAULT_VERCEL_URL;
  return GITHUB_PAGES_URL;
}

export default defineConfig({
  // Relative, so the same build works at the root on Vercel and under
  // /portfolio/ on GitHub Pages.
  base: './',
  plugins: [
    react(),
    {
      name: 'site-url',
      transformIndexHtml(html: string) {
        const siteUrl = resolveSiteUrl();
        return siteUrl === GITHUB_PAGES_URL ? html : html.split(GITHUB_PAGES_URL).join(siteUrl);
      },
    },
  ],
});
