/** @type {import('next').NextConfig} */

// ============================================================
// GitHub Pages deployment config
// If deploying to https://<username>.github.io/<repo-name>/,
// set NEXT_PUBLIC_BASE_PATH=/<repo-name> as a build-time env var
// (also set in .github/workflows/deploy.yml).
// If deploying to a custom domain or to <username>.github.io
// (repo named exactly "<username>.github.io"), leave it empty.
// ============================================================
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  basePath,
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

module.exports = nextConfig;
