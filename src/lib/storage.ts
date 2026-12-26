import "server-only";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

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

export async function deleteImage(key: string) {
  await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
}

export const imageUrl = (key: string) => `${process.env.AWS_ENDPOINT_URL_S3}/${BUCKET}/${key}`;

/** Saves a file in the private `assets` bucket and returns a download link that expires in 5 minutes. */
export async function shareAsset(key: string, body: string, contentType: string, filename: string) {
  await s3.send(new PutObjectCommand({ Bucket: "assets", Key: key, Body: body, ContentType: contentType }));
  const command = new GetObjectCommand({
    Bucket: "assets",
    Key: key,
    ResponseContentDisposition: `attachment; filename="${filename}"`,
  });
  return getSignedUrl(s3, command, { expiresIn: 300 });
}
