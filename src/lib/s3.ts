import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Ensure the S3 client is only initialized if the environment variables are present
// This prevents build errors if the variables are not set during deployment
const createS3Client = () => {
  if (
    !process.env.AWS_REGION ||
    !process.env.AWS_ACCESS_KEY_ID ||
    !process.env.AWS_SECRET_ACCESS_KEY
  ) {
    console.warn('AWS credentials are not fully configured. S3 client will not be initialized.');
    return null;
  }

  return new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });
};

const s3Client = createS3Client();

/**
 * Uploads a file to AWS S3
 * @param fileBuffer The buffer of the file to upload
 * @param fileName The name of the file to save in S3
 * @param contentType The MIME type of the file
 * @returns The public URL of the uploaded file
 */
export async function uploadToS3(
  fileBuffer: Buffer,
  fileName: string,
  contentType: string
): Promise<string> {
  if (!s3Client) {
    throw new Error('S3 Client is not initialized. Please check your AWS credentials in .env');
  }

  const bucketName = process.env.AWS_S3_BUCKET_NAME;

  if (!bucketName) {
    throw new Error('AWS_S3_BUCKET_NAME is not configured in .env');
  }

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: fileName,
    Body: fileBuffer,
    ContentType: contentType,
  });

  await s3Client.send(command);

  // Return a local proxy URL that will redirect to the presigned S3 URL
  return `/api/media/${fileName}`;
}

/**
 * Generates a temporary presigned URL to read a private file from S3
 * @param fileName The name of the file in S3
 * @returns The temporary presigned URL
 */
export async function getPresignedUrl(fileName: string): Promise<string> {
  if (!s3Client) {
    throw new Error('S3 Client is not initialized');
  }

  const bucketName = process.env.AWS_S3_BUCKET_NAME;

  if (!bucketName) {
    throw new Error('AWS_S3_BUCKET_NAME is not configured');
  }

  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: fileName,
  });

  // Generate a signed URL that expires in 1 hour (3600 seconds)
  return await getSignedUrl(s3Client, command, { expiresIn: 3600 });
}
