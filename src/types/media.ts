export type Platform = 'instagram' | 'tiktok';

export type FilterTab = 'all' | 'instagram' | 'tiktok' | 'story';

export type MediaType = 'video' | 'image';

export interface MediaItem {
  id: string;
  type: MediaType;
  url: string;
  thumbnail?: string;
  filename: string;
  width?: number;
  height?: number;
  quality?: string;
}

export interface DownloadResult {
  platform: Platform;
  contentType: 'video' | 'image' | 'carousel' | 'story';
  title: string;
  author: string;
  authorHandle?: string;
  thumbnail: string;
  duration?: number;
  /** Item media utama atau daftar item jika carousel/album */
  items: MediaItem[];
  /** Tautan audio MP3 terpisah jika tersedia */
  audioUrl?: string;
  audioFilename?: string;
  sourceUrl: string;
}

export interface ApiErrorResponse {
  error: string;
  code:
    | 'INVALID_URL'
    | 'PRIVATE_ACCOUNT'
    | 'NOT_FOUND'
    | 'RATE_LIMITED'
    | 'EXTRACTION_FAILED'
    | 'FILTER_MISMATCH';
}
