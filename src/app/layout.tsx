import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SnapFlow — All-in-One Instagram & TikTok Downloader Gratis (HD & Tanpa Watermark)',
  description:
    'Unduh Instagram Post, Reels, Carousel, Story publik, serta video TikTok tanpa watermark, Photo Slide, dan Audio MP3 secara gratis, cepat, dan berkualitas HD.',
  keywords: [
    'instagram downloader',
    'tiktok downloader tanpa watermark',
    'download reels instagram',
    'download story ig',
    'tiktok mp3 downloader',
    'carousel downloader',
  ],
  openGraph: {
    title: 'SnapFlow — All-in-One Social Media Downloader',
    description:
      'Download Instagram (Foto, Video, Reels, Carousel, Story) dan TikTok (No Watermark, Slide, MP3) dalam sekali klik.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const stored = localStorage.getItem('theme');
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                if (stored === 'dark' || (!stored && prefersDark)) {
                  document.documentElement.classList.add('dark');
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="min-h-screen font-sans selection:bg-indigo-500/20 selection:text-indigo-600 dark:selection:text-indigo-300">
        {children}
      </body>
    </html>
  );
}
