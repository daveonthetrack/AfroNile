import type { Metadata, Viewport } from 'next';
import { Inter, Abyssinica_SIL, Anton, DM_Mono } from 'next/font/google';
import './globals.css';
import './artist-design.css';
import './editorial-pages.css';
import './story-room.css';
import './admin-workspace.css';
import { NavigationBar } from '../components/shared/navigation-bar';
import { GlobalAudioPlayer } from '../components/shared/global-audio-player';
import { CartDrawer } from '../modules/commerce/components/cart-drawer';
import { SiteFooter } from '../components/shared/site-footer';
import { site } from '@/lib/site';
import { MainContainer } from '../components/shared/main-container';

const fontSans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const fontPoster = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-poster',
  display: 'swap',
});

const fontMono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

const fontDisplay = Abyssinica_SIL({
  subsets: ['latin', 'ethiopic'],
  weight: '400',
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://afronile.live'),
  title: 'AfroNile | African Root. Global Grooves.',
  description:
    'African Root. A global groove. Discover music, live shows and official merchandise from AfroNile.',
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/favicon.ico',
    shortcut: '/favicon.ico',
  },
  openGraph: {
    title: 'AfroNile | African Root. Global Grooves.',
    description:
      'African Root. A global groove. Discover music, live shows and official merchandise from AfroNile.',
    url: '/',
    siteName: 'AfroNile',
    images: [{ url: '/Hero.jpg', width: 1200, height: 630, alt: 'AfroNile Hero' }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AfroNile | African Root. Global Grooves.',
    description:
      'African Root. A global groove. Discover music, live shows and official merchandise from AfroNile.',
    images: ['/Hero.jpg'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${fontSans.variable} ${fontDisplay.variable} ${fontPoster.variable} ${fontMono.variable} dark scroll-smooth`}
    >
      <body className="flex flex-col min-h-screen bg-background text-foreground font-sans antialiased overflow-x-hidden">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'MusicGroup',
              name: site.name,
              url: site.url,
              description: site.description,
              genre: ['Afrobeat', 'Funk', 'Soul', 'Jazz'],
              email: site.email,
            }).replace(/</g, '\u003c'),
          }}
        />
        <NavigationBar />
        <MainContainer>{children}</MainContainer>
        <SiteFooter />
        <GlobalAudioPlayer />
        <CartDrawer />
      </body>
    </html>
  );
}
