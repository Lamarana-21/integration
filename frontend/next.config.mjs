import { fileURLToPath } from 'node:url';

/** @type {import('next').NextConfig} */

// Évite que Turbopack prenne le package-lock.json à la racine du dépôt comme racine du projet.
const frontendRoot = fileURLToPath(new URL('.', import.meta.url));

// Origine du backend : locale par défaut, URL Render en production.
const API_ORIGIN = process.env.API_BACKEND_URL ?? 'http://127.0.0.1:8000';

function storageRemotePattern(origin) {
  try {
    const url = new URL(origin);
    return {
      protocol: url.protocol.replace(':', ''),
      hostname: url.hostname,
      ...(url.port ? { port: url.port } : {}),
      pathname: '/storage/**',
    };
  } catch {
    return {
      protocol: 'http',
      hostname: '127.0.0.1',
      port: '8000',
      pathname: '/storage/**',
    };
  }
}

const nextConfig = {
  turbopack: {
    root: frontendRoot,
  },
  typescript: {
    ignoreBuildErrors: false, // On active la vérification TypeScript en prod
  },
  images: {
    unoptimized: true,
    remotePatterns: [storageRemotePattern(API_ORIGIN)],
  },
  // Désactive complètement le badge/toast flottant de développement Next.js ("1 Insight", etc.)
  devIndicators: false,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${API_ORIGIN}/api/:path*`,
      },
    ];
  },
  // En-têtes de sécurité HTTP
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
