import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Gera build autocontido usado pelo Dockerfile do frontend.
  output: 'standalone',
  poweredByHeader: false,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
