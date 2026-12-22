import "server-only";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import sharp from "sharp";
import { env, isStorageConfigured } from "@/lib/env";

function getClient() {
  if (!isStorageConfigured()) {
    throw new Error("Cloudflare R2 is not configured. Add the R2 credentials and endpoint to .env.local.");
  }
  return new S3Client({
    region: "auto",
    endpoint: env.R2_ENDPOINT,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY_ID!,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY!,
    },
  });
}

export async function createUploadUrl(key: string, contentType: string) {
  const command = new PutObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: key,
    ContentType: contentType,
  });
  return getSignedUrl(getClient(), command, { expiresIn: env.R2_PRESIGN_TTL_SECONDS });
}

export async function createViewUrl(key: string) {
  const command = new GetObjectCommand({ Bucket: env.R2_BUCKET_NAME, Key: key });
  return getSignedUrl(getClient(), command, { expiresIn: env.R2_PRESIGN_TTL_SECONDS });
}

export async function createDownloadUrl(key: string, fileName: string) {
  const safeName = fileName.replace(/[\r\n"]/g, "_").trim() || "memory";
  const fallbackName = safeName.replace(/[^\x20-\x7E]/g, "_");
  const disposition = \`attachment; filename="\${fallbackName}"; filename*=UTF-8''\${encodeURIComponent(safeName)}\`;
  const command = new GetObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: key,
    ResponseContentDisposition: disposition,
  });
  return getSignedUrl(getClient(), command, { expiresIn: env.R2_PRESIGN_TTL_SECONDS });
}

export async function verifyStoredObject(key: string, expectedSize: number, expectedType: string) {
  const result = await getClient().send(new HeadObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: key,
  }));
  if (result.ContentLength !== expectedSize || result.ContentType !== expectedType) {
    throw new Error("Uploaded file does not match the expected size or content type.");
  }
}

export async function deleteStoredObject(key: string) {
  await getClient().send(new DeleteObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: key,
  }));
}

export function thumbnailObjectKey(albumId: string, mediaId: string) {
  return `thumbnails/${albumId}/${mediaId}.webp`;
}

export async function createWebpThumbnail(sourceKey: string, thumbnailKey: string) {
  const client = getClient();
  try {
    await client.send(new HeadObjectCommand({ Bucket: env.R2_BUCKET_NAME, Key: thumbnailKey }));
    return false;
  } catch (error) {
    const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
    if (status !== 404 && (error as { name?: string }).name !== "NotFound") throw error;
  }

  const response = await client.send(new GetObjectCommand({ Bucket: env.R2_BUCKET_NAME, Key: sourceKey }));
  if (!response.Body) throw new Error("Original image could not be read from storage.");
  const input = Buffer.from(await response.Body.transformToByteArray());
  const output = await sharp(input, { limitInputPixels: 100_000_000 })
    .rotate()
    .resize(640, 640, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 76, effort: 4 })
    .toBuffer();

  await client.send(new PutObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: thumbnailKey,
    Body: output,
    ContentType: "image/webp",
    CacheControl: "public, max-age=31536000, immutable",
  }));
  return true;
}


export async function createExistingThumbnailViewUrl(key: string) {
  try {
    await getClient().send(new HeadObjectCommand({ Bucket: env.R2_BUCKET_NAME, Key: key }));
    return await createViewUrl(key);
  } catch (error) {
    const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
    if (status === 404 || (error as { name?: string }).name === "NotFound") return null;
    throw error;
  }
}
