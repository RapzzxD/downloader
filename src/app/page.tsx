import { DownloadCloud } from 'lucide-react';
import { DownloaderHero } from '@/components/DownloaderHero';
import { SeoSections } from '@/components/SeoSections';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <a href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <DownloadCloud className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Snap<span className="text-indigo-600 dark:text-indigo-400">Flow</span>
            </span>
          </a>

          <nav className="flex items-center gap-4 sm:gap-6">
            <a
              href="#cara-penggunaan"
              className="hidden text-sm font-medium text-slate-600 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 sm:inline"
            >
              Cara Penggunaan
            </a>
            <a
              href="#faq"
              className="hidden text-sm font-medium text-slate-600 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 sm:inline"
            >
              FAQ
            </a>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <DownloaderHero />
        <SeoSections />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
        <div className="mx-auto max-w-5xl px-4">
          <p>
            © {new Date().getFullYear()} SnapFlow Downloader. Dibuat untuk pengunduhan
            media publik secara pribadi & non-komersial.
          </p>
        </div>
      </footer>
    </div>
  );
}
