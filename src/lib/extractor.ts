import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { DownloadResult, MediaItem, MediaType, Platform } from '@/types/media';
import { sanitizeFilename } from './validators';

const execFileAsync = promisify(execFile);

export class ExtractorError extends Error {
  code: 'PRIVATE_ACCOUNT' | 'NOT_FOUND' | 'EXTRACTION_FAILED';

  constructor(
    message: string,
    code: 'PRIVATE_ACCOUNT' | 'NOT_FOUND' | 'EXTRACTION_FAILED' = 'EXTRACTION_FAILED'
  ) {
    super(message);
    this.code = code;
  }
}

interface YtDlpFormat {
  url?: string;
  ext?: string;
  vcodec?: string;
  acodec?: string;
  height?: number;
  width?: number;
  format_note?: string;
  tbr?: number;
}

interface YtDlpJson {
  _type?: string;
  id?: string;
  title?: string;
  description?: string;
  uploader?: string;
  uploader_id?: string;
  channel?: string;
  thumbnail?: string;
  duration?: number;
  url?: string;
  ext?: string;
  width?: number;
  height?: number;
  formats?: YtDlpFormat[];
  entries?: YtDlpJson[];
}

function pickBestVideoFormat(formats: YtDlpFormat[] = []): YtDlpFormat | undefined {
  const combined = formats.filter(
    (f) => f.url && f.vcodec && f.vcodec !== 'none' && f.acodec && f.acodec !== 'none'
  );
  if (combined.length > 0) {
    return combined.sort((a, b) => (b.height ?? 0) - (a.height ?? 0) || (b.tbr ?? 0) - (a.tbr ?? 0))[0];
  }

  const videoOnly = formats.filter((f) => f.url && f.vcodec && f.vcodec !== 'none');
  if (videoOnly.length > 0) {
    return videoOnly.sort((a, b) => (b.height ?? 0) - (a.height ?? 0))[0];
  }

  return formats.find((f) => Boolean(f.url));
}

function pickBestAudioFormat(formats: YtDlpFormat[] = []): YtDlpFormat | undefined {
  const audioOnly = formats.filter(
    (f) => f.url && (!f.vcodec || f.vcodec === 'none') && f.acodec && f.acodec !== 'none'
  );
  if (audioOnly.length > 0) {
    return audioOnly.sort((a, b) => (b.tbr ?? 0) - (a.tbr ?? 0))[0];
  }
  return undefined;
}

function mapYtDlpError(stderr: string): ExtractorError {
  const lower = stderr.toLowerCase();
  if (
    lower.includes('private') ||
    lower.includes('login required') ||
    lower.includes('requested content is not available') ||
    lower.includes('cookies')
  ) {
    return new ExtractorError(
      'Akun bersifat privat atau konten memerlukan login/cookies untuk diakses.',
      'PRIVATE_ACCOUNT'
    );
  }
  if (lower.includes('404') || lower.includes('not found') || lower.includes('unable to extract')) {
    return new ExtractorError(
      'Media tidak ditemukan atau tautan sudah kedaluwarsa/dihapus.',
      'NOT_FOUND'
    );
  }
  return new ExtractorError(
    'Gagal mengekstrak media. Pastikan tautan publik dan valid.',
    'EXTRACTION_FAILED'
  );
}

/**
 * Ekstraktor berbasis yt-dlp (menggunakan execFile agar aman dari command injection).
 */
async function extractWithYtDlp(
  url: string,
  platform: Platform,
  isStory: boolean
): Promise<DownloadResult> {
  const ytdlpBin = process.env.YTDLP_PATH || 'yt-dlp';
  const args = [
    '--dump-single-json',
    '--no-warnings',
    '--no-call-home',
    '--user-agent',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  ];

  if (platform === 'instagram' && process.env.IG_COOKIES_PATH) {
    args.push('--cookies', process.env.IG_COOKIES_PATH);
  }

  args.push(url);

  let stdout = '';
  try {
    const result = await execFileAsync(ytdlpBin, args, {
      timeout: 25_000,
      maxBuffer: 10 * 1024 * 1024,
    });
    stdout = result.stdout;
  } catch (err: unknown) {
    const errorObj = err as { code?: string; stderr?: string; message?: string };
    if (errorObj.code === 'ENOENT') {
      throw new ExtractorError(
        'Binary yt-dlp tidak ditemukan di server. Silakan instal yt-dlp terlebih dahulu.',
        'EXTRACTION_FAILED'
      );
    }
    throw mapYtDlpError(errorObj.stderr || errorObj.message || '');
  }

  const data = JSON.parse(stdout) as YtDlpJson;
  const author = data.uploader || data.channel || 'Kreator';
  const authorHandle = data.uploader_id ? `@${data.uploader_id}` : undefined;
  const baseName = sanitizeFilename(`${platform}_${data.id || Date.now()}`);
  const title = (data.title || data.description || 'Media Tanpa Judul').slice(0, 140);

  // Kasus Carousel / Multi-item (playlist entries dari yt-dlp)
  if (data._type === 'playlist' && Array.isArray(data.entries) && data.entries.length > 0) {
    const items: MediaItem[] = data.entries.map((entry, idx) => {
      const bestVideo = pickBestVideoFormat(entry.formats);
      const mediaUrl = bestVideo?.url || entry.url || entry.thumbnail || '';
      const ext = bestVideo?.ext || entry.ext || 'mp4';
      const isImage = ['jpg', 'jpeg', 'png', 'webp'].includes(ext.toLowerCase());

      const mediaType: MediaType = isImage ? 'image' : 'video';

      return {
        id: entry.id || `item-${idx + 1}`,
        type: mediaType,
        url: mediaUrl,
        thumbnail: entry.thumbnail || data.thumbnail || mediaUrl,
        filename: `${baseName}_slide_${idx + 1}.${ext}`,
        width: bestVideo?.width || entry.width,
        height: bestVideo?.height || entry.height,
        quality: bestVideo?.height ? `${bestVideo.height}p` : undefined,
      };
    }).filter((item) => Boolean(item.url));

    const firstAudio = pickBestAudioFormat(data.entries[0]?.formats);

    return {
      platform,
      contentType: isStory ? 'story' : items.length > 1 ? 'carousel' : items[0]?.type || 'video',
      title,
      author,
      authorHandle,
      thumbnail: data.thumbnail || items[0]?.thumbnail || '',
      duration: data.duration,
      items,
      audioUrl: firstAudio?.url,
      audioFilename: firstAudio?.url ? `${baseName}_audio.mp3` : undefined,
      sourceUrl: url,
    };
  }

  // Kasus Single Video / Photo
  const bestVideo = pickBestVideoFormat(data.formats);
  const bestAudio = pickBestAudioFormat(data.formats);
  const mediaUrl = bestVideo?.url || data.url || '';

  if (!mediaUrl) {
    throw new ExtractorError(
      'Tidak dapat menemukan direct CDN URL untuk tautan ini.',
      'EXTRACTION_FAILED'
    );
  }

  const ext = bestVideo?.ext || data.ext || 'mp4';
  const isImage = ['jpg', 'jpeg', 'png', 'webp'].includes(ext.toLowerCase());

  return {
    platform,
    contentType: isStory ? 'story' : isImage ? 'image' : 'video',
    title,
    author,
    authorHandle,
    thumbnail: data.thumbnail || mediaUrl,
    duration: data.duration,
    items: [
      {
        id: data.id || 'main',
        type: isImage ? 'image' : 'video',
        url: mediaUrl,
        thumbnail: data.thumbnail || mediaUrl,
        filename: `${baseName}.${ext}`,
        width: bestVideo?.width || data.width,
        height: bestVideo?.height || data.height,
        quality: bestVideo?.height ? `${bestVideo.height}p HD` : 'HD',
      },
    ],
    audioUrl: bestAudio?.url,
    audioFilename: bestAudio?.url ? `${baseName}_audio.mp3` : undefined,
    sourceUrl: url,
  };
}

/**
 * Fallback / Ekstraktor khusus TikTok via API publik TikWM
 * Sangat berguna untuk TikTok Photo Mode (Slide) dan video tanpa watermark
 * apabila yt-dlp belum terinstal atau tidak mendukung slide foto.
 */
async function extractTikTokWithTikWM(url: string): Promise<DownloadResult> {
  const endpoint = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`;
  const res = await fetch(endpoint, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'Mozilla/5.0',
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new ExtractorError('Gagal menghubungi layanan ekstraktor TikTok.', 'EXTRACTION_FAILED');
  }

  const payload = (await res.json()) as {
    code: number;
    msg?: string;
    data?: {
      id?: string;
      title?: string;
      cover?: string;
      play?: string;
      hdplay?: string;
      music?: string;
      duration?: number;
      images?: string[];
      author?: {
        nickname?: string;
        unique_id?: string;
      };
    };
  };

  if (payload.code !== 0 || !payload.data) {
    throw new ExtractorError(
      payload.msg || 'Video TikTok tidak ditemukan atau bersifat privat.',
      'NOT_FOUND'
    );
  }

  const d = payload.data;
  const baseName = sanitizeFilename(`tiktok_${d.id || Date.now()}`);
  const author = d.author?.nickname || 'Kreator TikTok';
  const authorHandle = d.author?.unique_id ? `@${d.author.unique_id}` : undefined;
  const title = (d.title || 'TikTok Media').slice(0, 140);

  // TikTok Photo Mode / Slide
  if (Array.isArray(d.images) && d.images.length > 0) {
    const items: MediaItem[] = d.images.map((imgUrl, idx) => ({
      id: `slide-${idx + 1}`,
      type: 'image',
      url: imgUrl,
      thumbnail: imgUrl,
      filename: `${baseName}_slide_${idx + 1}.jpg`,
      quality: 'Original JPG',
    }));

    return {
      platform: 'tiktok',
      contentType: 'carousel',
      title,
      author,
      authorHandle,
      thumbnail: d.cover || items[0].url,
      items,
      audioUrl: d.music,
      audioFilename: d.music ? `${baseName}_audio.mp3` : undefined,
      sourceUrl: url,
    };
  }

  const videoUrl = d.hdplay || d.play;
  if (!videoUrl) {
    throw new ExtractorError('Tautan video TikTok tidak tersedia.', 'EXTRACTION_FAILED');
  }

  return {
    platform: 'tiktok',
    contentType: 'video',
    title,
    author,
    authorHandle,
    thumbnail: d.cover || '',
    duration: d.duration,
    items: [
      {
        id: d.id || 'tiktok-video',
        type: 'video',
        url: videoUrl,
        thumbnail: d.cover || '',
        filename: `${baseName}_no_watermark.mp4`,
        quality: d.hdplay ? '1080p HD (No Watermark)' : 'HD (No Watermark)',
      },
    ],
    audioUrl: d.music,
    audioFilename: d.music ? `${baseName}_audio.mp3` : undefined,
    sourceUrl: url,
  };
}

/**
 * Orkestrator utama ekstraksi media:
 * - Untuk TikTok: mencoba yt-dlp terlebih dahulu (atau langsung TikWM untuk /photo/ & fallback jika yt-dlp gagal/tidak ada).
 * - Untuk Instagram: menggunakan yt-dlp (mendukung Post, Reels, Carousel, & Story publik).
 */
export async function extractMedia(
  url: string,
  platform: Platform,
  isStory = false
): Promise<DownloadResult> {
  if (platform === 'tiktok') {
    const isPhotoSlide = /\/photo\//i.test(url);
    if (isPhotoSlide) {
      return extractTikTokWithTikWM(url);
    }
    try {
      return await extractWithYtDlp(url, platform, false);
    } catch {
      // Fallback ke TikWM jika yt-dlp belum terinstal atau gagal pada shortlink/slide
      return await extractTikTokWithTikWM(url);
    }
  }

  return extractWithYtDlp(url, platform, isStory);
}
