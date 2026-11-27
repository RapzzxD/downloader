'use client';

import { useState } from 'react';
import { ChevronDown, Copy, Download, Link2 } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Salin Tautan Media',
    description:
      'Buka aplikasi Instagram atau TikTok, pilih Foto, Video, Reels, Carousel, atau Story publik, lalu tekan Bagikan → Salin Tautan.',
    icon: Copy,
  },
  {
    step: '02',
    title: 'Tempel & Proses URL',
    description:
      'Klik tombol "Paste" di kolom input di atas untuk menempel tautan secara otomatis, lalu tekan tombol "Download".',
    icon: Link2,
  },
  {
    step: '03',
    title: 'Pilih Format & Unduh',
    description:
      'Pilih format HD Video (MP4), Foto (JPG/PNG), Audio Only (MP3), atau Download All (ZIP) untuk album/carousel.',
    icon: Download,
  },
];

const FAQS = [
  {
    q: 'Apakah video TikTok yang diunduh bebas watermark?',
    a: 'Ya. Sistem ekstraktor kami mengambil stream video asli resolusi HD tanpa watermark TikTok, sekaligus menyediakan opsi unduhan Audio MP3 terpisah dan Photo Mode (Slide).',
  },
  {
    q: 'Jenis konten Instagram apa saja yang didukung?',
    a: 'Mendukung Post Foto tunggal, Video, Reels, IGTV, Carousel/Album (banyak foto & video sekaligus dalam format grid atau ZIP), serta Instagram Story dari akun publik.',
  },
  {
    q: 'Mengapa muncul pesan error saat mengunduh akun privat?',
    a: 'Demi menjaga privasi pengguna, hanya konten dari akun publik yang dapat diekstrak secara langsung. Akun yang dikunci (privat) memerlukan autentikasi pemilik akun.',
  },
  {
    q: 'Apakah file langsung terunduh atau hanya terbuka di tab baru?',
    a: 'Semua tombol unduhan melewati endpoint proxy streaming kami dengan header Content-Disposition: attachment sehingga browser langsung mengunduh file ke perangkat Anda.',
  },
  {
    q: 'Apakah layanan ini gratis dan ada batas pemakaian?',
    a: 'Sepenuhnya gratis tanpa perlu login. Untuk menjaga kestabilan server, kami menerapkan rate-limiting ringan per alamat IP.',
  },
];

export function SeoSections() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-20 px-4 pb-20 pt-8 sm:px-6">
      {/* Bagian Cara Penggunaan (3 Langkah Mudah) */}
      <section id="cara-penggunaan" aria-labelledby="how-to-title">
        <div className="text-center">
          <h2
            id="how-to-title"
            className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            Cara Penggunaan (3 Langkah Mudah)
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 sm:text-base">
            Simpan konten favorit Anda ke galeri tanpa perlu menginstal aplikasi tambahan.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-2xl font-extrabold text-slate-200 dark:text-slate-800">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bagian FAQ untuk SEO */}
      <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-3xl">
        <div className="text-center">
          <h2
            id="faq-title"
            className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            Pertanyaan yang Sering Diajukan (FAQ)
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 sm:text-base">
            Informasi lengkap seputar format unduhan, privasi, dan dukungan platform.
          </p>
        </div>

        <div className="mt-8 space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.q}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 transition hover:bg-slate-50 dark:text-white dark:hover:bg-slate-800/60 sm:text-base"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-indigo-500' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
