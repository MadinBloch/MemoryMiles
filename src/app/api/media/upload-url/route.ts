import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { albums, media } from "@/lib/db/schema";
import { createUploadUrl } from "@/lib/storage";
import { env } from "@/lib/env";
import { eq } from "drizzle-orm";

const schema = z.object({
  albumId: z.string().uuid(),
  fileName: z.string().min(1).max(255),
  mimeType: z.string().regex(/^(image\/(jpeg|png|webp|gif|heic|heif)|video\/(mp4|webm|quicktime|x-m4v))$/),
  sizeBytes: z.number().int().positive(),
});

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const input = schema.parse(await request.json());
    const maxBytes = env.R2_MAX_FILE_SIZE_MB * 1024 * 1024;
    if (input.sizeBytes > maxBytes) {
      return NextResponse.json({ error: `File exceeds the ${env.R2_MAX_FILE_SIZE_MB} MB limit.` }, { status: 413 });
    }
    const db = getDb();
    const [album] = await db.select({ id: albums.id }).from(albums).where(eq(albums.id, input.albumId)).limit(1);
    if (!album) return NextResponse.json({ error: "Album not found." }, { status: 404 });

    const mediaType = input.mimeType.startsWith("image/") ? "image" : "video";
    const id = crypto.randomUUID();
    const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120);
    const key = `original/${input.albumId}/${id}-${safeName}`;
    const [item] = await db.insert(media).values({
      id, albumId: input.albumId, objectKey: key, originalFileName: input.fileName,
      mimeType: input.mimeType, mediaType, sizeBytes: input.sizeBytes, status: "pending",
    }).returning({ id: media.id });

    const uploadUrl = await createUploadUrl(key, input.mimeType);
    return NextResponse.json({ mediaId: item.id, uploadUrl, objectKey: key });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to prepare upload.";
    return NextResponse.json({ error: message }, { status: message === "UNAUTHORIZED" ? 401 : 400 });
  }
}
