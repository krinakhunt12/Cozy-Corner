import "server-only";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

export const BUCKET = "product-images";

// Credentials, endpoint and region come from the AWS_* variables Neon injects.
const s3 = new S3Client({ forcePathStyle: true });

export async function uploadImage(key: string, body: Uint8Array, contentType: string) {
  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
}

export const imageUrl = (key: string) => `${process.env.AWS_ENDPOINT_URL_S3}/${BUCKET}/${key}`;
