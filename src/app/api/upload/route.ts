import { NextRequest, NextResponse } from 'next/server';
import { uploadToS3 } from '@/lib/s3';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    // Optional folder to organise uploads: 'vehicles' | 'brands' | 'categories' | 'products'
    const folder = (formData.get('folder') as string | null) || 'uploads';

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Generate a unique file name inside the given folder
    const fileExtension = file.name.split('.').pop() || 'png';
    const uniqueFileName = `${folder}/${crypto.randomUUID()}-${Date.now()}.${fileExtension}`;

    // Upload to S3
    const fileUrl = await uploadToS3(buffer, uniqueFileName, file.type);

    return NextResponse.json({ url: fileUrl }, { status: 200 });
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal Server Error' },
      { status: 500 }
    );
  }
}
