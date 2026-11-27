'use client';

import { useState } from 'react';
import JSZip from 'jszip';
import {
  Archive,
  Check,
  Download,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Layers,
  Loader2,
  Music,
  User,
} from 'lucide-react';
import { DownloadResult, MediaItem } from '@/types/media';

interface ResultCardProps {
  result: DownloadResult;
}

function buildProxyUrl(url: string, filename: string, inline = false): string {
  const params = new URLSearchParams({
    url,
    filename,
  });
  if (inline) {
    params.set('inline', '1');
  }
  return `/api/proxy?${params.toString()}`;
}

export function ResultCard({ result }: ResultCardProps) {
  const [zipping, setZipping] = useState(false);
  const [zipDone, setZipDone] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);

  const isCarousel = result.items.length > 1;
  const primaryItem: MediaItem | undefined = result.items[0];

  const handleDownloadAllZip = async () => {
    if (zipping || result.items.length === 0) return;
    setZipping(true);
    setZipDone(false);
    setZipError(null);

    try {
      const zip = new JSZip();

      await Promise.all(
        result.items.map(async (item, idx) => {
          const proxyUrl = buildProxyUrl(item.url, item.filename);
          const response = await fetch(proxyUrl);
          if (!response.ok) {
            throw new Error(`Gagal mengunduh item #${idx + 1}`);
          }
          const blob = await response.blob();
          zip.file(item.filename, blob);
        })
      );

      const content = await zip.generateAsync({ type: 'blob' });
      const blobUrl = URL.createObjectURL(content);
      const anchor = document.createElement('a');
      anchor.href = blobUrl;
      anchor.download = `${result.platform}_carousel_${Date.now()}.zip`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(blobUrl);
      setZipDone(true);
      setTimeout(() => setZipDone(false), 3000);
    } catch {
      setZipError('Sebagian media gagal dikemas ke ZIP. Silakan unduh satu per satu.');
    } finally {
      setZipping(false);
    }
  };

  return (
    <section
      aria-label="Hasil Ekstraksi Media"
      className="animate-fade-in mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
    >
      {/* Header Preview */}
      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:p-6">
        <div className="relative aspect-[4/5] w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800 sm:w-44">
          {result.thumbnail ? (
            // Gunakan proxy inline agar terhindar dari blokir hotlink/CORS CDN
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={buildProxyUrl(result.thumbnail, 'thumbnail.jpg', true)}
              alt={result.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              <Film className="h-10 w-10" />
            </div>
          )}
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-medium capitalize text-white backdrop-blur-sm">
            {isCarousel && <Layers className="h-3 w-3" />}
            {result.platform} • {result.contentType}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                <User className="h-4 w-4 text-indigo-500" />
                {result.author}
              </span>
              {result.authorHandle && <span>({result.authorHandle})</span>}
            </div>

            <h3 className="mt-2 line-clamp-3 text-base font-semibold leading-snug text-slate-900 dark:text-white sm:text-lg">
              {result.title}
            </h3>

            <a
              href={result.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Lihat tautan asli <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {/* Tombol Format Unduhan Utama */}
          <div className="flex flex-wrap gap-2.5 pt-2">
            {!isCarousel && primaryItem && (
              <a
                href={buildProxyUrl(primaryItem.url, primaryItem.filename)}
                download={primaryItem.filename}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99]"
              >
                {primaryItem.type === 'video' ? (
                  <>
                    <Film className="h-4 w-4" />
                    Download HD Video (MP4)
                  </>
                ) : (
                  <>
                    <ImageIcon className="h-4 w-4" />
                    Download Foto (JPG/PNG)
                  </>
                )}
              </a>
            )}

            {isCarousel && (
              <button
                type="button"
                onClick={handleDownloadAllZip}
                disabled={zipping}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {zipping ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Mengemas ZIP ({result.items.length} file)...
                  </>
                ) : zipDone ? (
                  <>
                    <Check className="h-4 w-4" />
                    ZIP Berhasil Diunduh
                  </>
                ) : (
                  <>
                    <Archive className="h-4 w-4" />
                    Download All (ZIP • {result.items.length} Item)
                  </>
                )}
              </button>
            )}

            {result.audioUrl && (
              <a
                href={buildProxyUrl(
                  result.audioUrl,
                  result.audioFilename || 'audio.mp3'
                )}
                download={result.audioFilename || 'audio.mp3'}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                <Music className="h-4 w-4 text-rose-500" />
                Download Audio Only (MP3)
              </a>
            )}
          </div>

          {zipError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {zipError}
            </p>
          )}
        </div>
      </div>

      {/* Grid Item untuk Carousel / Photo Slide */}
      {isCarousel && (
        <div className="border-t border-slate-100 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/40 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Daftar Media ({result.items.length} Slide)
            </h4>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {result.items.map((item, index) => (
              <div
                key={item.id}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="relative aspect-square bg-slate-100 dark:bg-slate-800">
                  {item.thumbnail || item.type === 'image' ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={buildProxyUrl(
                        item.thumbnail || item.url,
                        `preview_${index + 1}.jpg`,
                        true
                      )}
                      alt={`Slide ${index + 1}`}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      <Film className="h-8 w-8" />
                    </div>
                  )}
                  <span className="absolute right-2 top-2 rounded-md bg-slate-900/75 px-1.5 py-0.5 text-[11px] font-medium text-white">
                    #{index + 1} • {item.type === 'video' ? 'MP4' : 'JPG'}
                  </span>
                </div>

                <div className="p-2.5">
                  <a
                    href={buildProxyUrl(item.url, item.filename)}
                    download={item.filename}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600 dark:bg-slate-800 dark:hover:bg-indigo-600"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {item.type === 'video' ? 'Unduh Video' : 'Unduh Foto'}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
