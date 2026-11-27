import { FilterTab, Platform } from '@/types/media';

/**
 * Regex resmi untuk memvalidasi URL Instagram:
 * - Post / Foto / Carousel: https://www.instagram.com/p/CODE/
 * - Reels: https://www.instagram.com/reel/CODE/ atau /reels/CODE/
 * - IGTV: https://www.instagram.com/tv/CODE/
 * - Story publik: https://www.instagram.com/stories/USERNAME/STORY_ID/
 */
export const INSTAGRAM_URL_REGEX =
  /^https?:\/\/(?:www\.|m\.)?instagram\.com\/(?:(?:p|reel|reels|tv)\/[A-Za-z0-9_-]+|stories\/[A-Za-z0-9._]+\/\d+)\/?(?:\?.*)?$/i;

/**
 * Regex resmi untuk memvalidasi URL TikTok:
 * - Video / Photo Slide: https://www.tiktok.com/@username/video/123456 atau /photo/123456
 * - Shortlink: https://vm.tiktok.com/CODE/ atau https://vt.tiktok.com/CODE/
 * - Mobile / T-link: https://m.tiktok.com/v/123456.html atau https://www.tiktok.com/t/CODE/
 */
export const TIKTOK_URL_REGEX =
  /^https?:\/\/(?:(?:www\.|m\.)?tiktok\.com\/(?:@[\w.-]+\/(?:video|photo)\/\d+|v\/\d+\.html|t\/[A-Za-z0-9]+)|(?:vm|vt)\.tiktok\.com\/[A-Za-z0-9_-]+)\/?(?:\?.*)?$/i;

export interface UrlValidationResult {
  valid: boolean;
  platform?: Platform;
  isStory?: boolean;
  normalizedUrl?: string;
  error?: string;
}

export function validateSocialUrl(
  rawUrl: string,
  filter: FilterTab = 'all'
): UrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'URL tidak boleh kosong.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: 'Format URL tidak valid. Pastikan diawali dengan https://',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      valid: false,
      error: 'Hanya protokol HTTP/HTTPS yang didukung.',
    };
  }

  const isInstagram = INSTAGRAM_URL_REGEX.test(trimmed);
  const isTikTok = TIKTOK_URL_REGEX.test(trimmed);

  if (!isInstagram && !isTikTok) {
    return {
      valid: false,
      error:
        'URL harus berasal dari domain resmi Instagram (instagram.com) atau TikTok (tiktok.com, vm.tiktok.com, vt.tiktok.com).',
    };
  }

  const platform: Platform = isInstagram ? 'instagram' : 'tiktok';
  const isStory = isInstagram && /\/stories\//i.test(parsed.pathname);

  if (filter === 'instagram' && platform !== 'instagram') {
    return {
      valid: false,
      error: 'Tab filter saat ini diset ke Instagram, tetapi tautan berasal dari TikTok.',
    };
  }

  if (filter === 'tiktok' && platform !== 'tiktok') {
    return {
      valid: false,
      error: 'Tab filter saat ini diset ke TikTok, tetapi tautan berasal dari Instagram.',
    };
  }

  if (filter === 'story' && !isStory) {
    return {
      valid: false,
      error:
        'Tab filter Story hanya menerima tautan Instagram Story (instagram.com/stories/username/...).',
    };
  }

  return {
    valid: true,
    platform,
    isStory,
    normalizedUrl: trimmed,
  };
}

/**
 * Validasi URL tujuan pada endpoint /api/proxy untuk mencegah SSRF.
 * Hanya mengizinkan HTTPS/HTTP ke host publik (bukan localhost atau IP privat).
 */
export function isSafeRemoteMediaUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return false;
    }

    const hostname = parsed.hostname.toLowerCase();
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname === '::1' ||
      hostname.endsWith('.local') ||
      /^10\./.test(hostname) ||
      /^192\.168\./.test(hostname) ||
      /^169\.254\./.test(hostname) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname)
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

export function sanitizeFilename(name: string, fallback = 'media'): string {
  const cleaned = name
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 80);
  return cleaned || fallback;
}
