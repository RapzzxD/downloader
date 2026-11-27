import { NextRequest, NextResponse } from 'next/server';
import { isSafeRemoteMediaUrl, sanitizeFilename } from '@/lib/validators';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Endpoint Proxy/Streaming:
 * Mengambil file dari CDN eksternal dan mengalirkannya ke browser dengan header
 * `Content-Disposition: attachment` agar browser langsung mengunduh file,
 * bukan hanya membuka tab baru.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const targetUrl = searchParams.get('url');
  const rawFilename = searchParams.get('filename') || 'media.mp4';
  const inline = searchParams.get('inline') === '1';

  if (!targetUrl || !isSafeRemoteMediaUrl(targetUrl)) {
    return NextResponse.json(
      { error: 'URL media tidak valid atau tidak diizinkan.' },
      { status: 400 }
    );
  }

  const safeFilename = sanitizeFilename(rawFilename, 'media.mp4');

  try {
    const upstream = await fetch(targetUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: '*/*',
      },
      redirect: 'follow',
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: `Gagal mengunduh file dari CDN (HTTP ${upstream.status}).` },
        { status: 502 }
      );
    }

    const contentType =
      upstream.headers.get('content-type') || 'application/octet-stream';
    const contentLength = upstream.headers.get('content-length');

    const headers = new Headers();
    headers.set('Content-Type', contentType);
    headers.set('Cache-Control', 'no-store');
    if (contentLength) {
      headers.set('Content-Length', contentLength);
    }

    // Paksa unduhan langsung di browser (kecuali jika diminta inline untuk preview thumbnail)
    if (inline) {
      headers.set('Content-Disposition', `inline; filename="${safeFilename}"`);
    } else {
      headers.set('Content-Disposition', `attachment; filename="${safeFilename}"`);
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers,
    });
  } catch {
    return NextResponse.json(
      { error: 'Koneksi ke server CDN terputus saat streaming media.' },
      { status: 502 }
    );
  }
}
