import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AfroNile Artist Platform',
    short_name: 'AfroNile',
    description: 'Access exclusive music, cryptographic digital tickets, and merchandise directly from AfroNile.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0f0a08',
    theme_color: '#d95f30',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
      {
        src: '/icon',
        sizes: '32x32',
        type: 'image/png',
      },
    ],
  };
}
