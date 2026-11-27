'use client';

import { useState } from 'react';
import {
  AlertCircle,
  ClipboardPaste,
  Download,
  Instagram,
  Loader2,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import { ApiErrorResponse, DownloadResult, FilterTab } from '@/types/media';
import { ResultCard } from './ResultCard';

const FILTER_TABS: { id: FilterTab; label: string; placeholder: string }[] = [
  {
    id: 'all',
    label: 'All',
    placeholder: 'Tempel tautan Instagram atau TikTok di sini...',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    placeholder: 'https://www.instagram.com/reel/... atau /p/...',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    placeholder: 'https://www.tiktok.com/@user/video/... atau vt.tiktok.com/...',
  },
  {
    id: 'story',
    label: 'Story',
    placeholder: 'https://www.instagram.com/stories/username/123456...',
  },
];

export function DownloaderHero() {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DownloadResult | null>(null);

  const currentTab =
    FILTER_TABS.find((t) => t.id === activeTab) ?? FILTER_TABS[0];

  const handlePaste = async () => {
    setError(null);
    if (!navigator.clipboard?.readText) {
      setError(
        'Browser tidak mendukung akses clipboard otomatis. Silakan tempel manual (Ctrl+V / Cmd+V).'
      );
      return;
    }
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setError('Clipboard kosong. Salin tautan Instagram atau TikTok terlebih dahulu.');
        return;
      }
      setUrl(text.trim());
    } catch {
      setError(
        'Izin clipboard ditolak browser. Silakan tempel tautan secara manual di kolom input.'
      );
    }
  };

  const handleClear = () => {
    setUrl('');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = url.trim();
    if (!trimmed) {
      setError('Masukkan tautan Instagram atau TikTok terlebih dahulu.');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed, filter: activeTab }),
      });

      const data = await res.json();

      if (!res.ok) {
        const errPayload = data as ApiErrorResponse;
        setError(errPayload.error || 'Gagal mengambil media dari tautan tersebut.');
        return;
      }

      setResult(data as DownloadResult);
    } catch {
      setError('Gagal terhubung ke server. Periksa koneksi internet Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-4xl px-4 pb-12 pt-10 sm:px-6 sm:pt-16">
      {/* Badge & Judul Hero */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          Gratis • Tanpa Watermark • Kualitas HD
        </div>

        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
          All-in-One{' '}
          <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-rose-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-rose-400">
            Social Media Downloader
          </span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 dark:text-slate-400 sm:text-lg">
          Unduh Instagram Post, Reels, Carousel, Story publik, serta TikTok tanpa
          watermark, Photo Slide, dan Audio MP3 dalam hitungan detik.
        </p>
      </div>

      {/* Tab Filter Opsional */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
        {FILTER_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setError(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {tab.id === 'instagram' && <Instagram className="h-3.5 w-3.5" />}
              {tab.id === 'tiktok' && <Video className="h-3.5 w-3.5" />}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Form Input URL Besar */}
      <form onSubmit={handleSubmit} className="mt-4">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-lg shadow-slate-200/60 transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none sm:flex-row sm:items-center">
          <div className="relative flex flex-1 items-center">
            <input
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError(null);
              }}
              placeholder={currentTab.placeholder}
              aria-label="URL Media Sosial"
              className="w-full bg-transparent py-3 pl-3 pr-24 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500 sm:text-base"
            />

            <div className="absolute right-1.5 flex items-center gap-1">
              {url ? (
                <button
                  type="button"
                  onClick={handleClear}
                  title="Hapus tautan"
                  aria-label="Clear URL"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePaste}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <ClipboardPaste className="h-3.5 w-3.5" />
                  Paste
                </button>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 sm:px-7 sm:text-base"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Memproses...
              </>
            ) : (
              <>
                <Download className="h-5 w-5" />
                Download
              </>
            )}
          </button>
        </div>
      </form>

      {/* Pesan Error Validasi / Ekstraksi */}
      {error && (
        <div
          role="alert"
          className="animate-fade-in mt-4 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Hasil Preview & Tombol Unduh */}
      {result && <ResultCard result={result} />}
    </section>
  );
}
