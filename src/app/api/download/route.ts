import { NextRequest, NextResponse } from 'next/server';
import { extractMedia, ExtractorError } from '@/lib/extractor';
import { checkRateLimit } from '@/lib/rate-limit';
import { validateSocialUrl } from '@/lib/validators';
import { ApiErrorResponse, FilterTab } from '@/types/media';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers.get('x-real-ip') || '127.0.0.1';
}

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);
  const rate = checkRateLimit(clientIp);

  if (!rate.allowed) {
    const body: ApiErrorResponse = {
      error: `Terlalu banyak permintaan. Silakan coba lagi dalam ${rate.retryAfterSeconds} detik.`,
      code: 'RATE_LIMITED',
    };
    return NextResponse.json(body, {
      status: 429,
      headers: {
        'Retry-After': String(rate.retryAfterSeconds),
        'X-RateLimit-Remaining': '0',
      },
    });
  }

  let payload: { url?: unknown; filter?: unknown };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json<ApiErrorResponse>(
      { error: 'Payload JSON tidak valid.', code: 'INVALID_URL' },
      { status: 400 }
    );
  }

  if (typeof payload.url !== 'string') {
    return NextResponse.json<ApiErrorResponse>(
      { error: 'Field "url" wajib berupa string.', code: 'INVALID_URL' },
      { status: 400 }
    );
  }

  const allowedFilters: FilterTab[] = ['all', 'instagram', 'tiktok', 'story'];
  const filter: FilterTab = allowedFilters.includes(payload.filter as FilterTab)
    ? (payload.filter as FilterTab)
    : 'all';

  const validation = validateSocialUrl(payload.url, filter);
  if (!validation.valid || !validation.platform || !validation.normalizedUrl) {
    return NextResponse.json<ApiErrorResponse>(
      {
        error: validation.error || 'URL tidak valid.',
        code: filter !== 'all' ? 'FILTER_MISMATCH' : 'INVALID_URL',
      },
      { status: 400 }
    );
  }

  try {
    const result = await extractMedia(
      validation.normalizedUrl,
      validation.platform,
      Boolean(validation.isStory)
    );

    return NextResponse.json(result, {
      status: 200,
      headers: {
        'X-RateLimit-Remaining': String(rate.remaining),
      },
    });
  } catch (err: unknown) {
    if (err instanceof ExtractorError) {
      const status =
        err.code === 'PRIVATE_ACCOUNT' ? 403 : err.code === 'NOT_FOUND' ? 404 : 500;
      return NextResponse.json<ApiErrorResponse>(
        { error: err.message, code: err.code },
        { status }
      );
    }

    return NextResponse.json<ApiErrorResponse>(
      {
        error: 'Terjadi kesalahan internal saat memproses media.',
        code: 'EXTRACTION_FAILED',
      },
      { status: 500 }
    );
  }
}
