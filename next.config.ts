import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Optimisations pour la production
  compress: true,
  poweredByHeader: false,
  
  // Configuration des images
  images: {
    domains: [],
    formats: ['image/webp', 'image/avif'],
  },
  
  // Headers de sécurité
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ];
  },
  
  // Configuration pour Supabase
  serverExternalPackages: ['@supabase/supabase-js'],
};

export default nextConfig;
