import { NextRequest, NextResponse } from 'next/server';
import { getPresignedUrl } from '@/lib/s3';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ key: string[] }> }
) {
  try {
    const { key } = await context.params;
    // Join segments to reconstruct the full S3 key (e.g. "vehicles/uuid-ts.jpg")
    const fullKey = Array.isArray(key) ? key.join('/') : key;

    if (!fullKey) {
      return NextResponse.json({ error: 'Key is required' }, { status: 400 });
    }

    const presignedUrl = await getPresignedUrl(fullKey);
    return NextResponse.redirect(presignedUrl, 302);
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    return NextResponse.json({ error: 'Failed to access media' }, { status: 500 });
  }
}
