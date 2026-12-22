import { NextResponse } from "next/server";
import { and, asc, eq, inArray } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { media } from "@/lib/db/schema";
import { createWebpThumbnail, thumbnailObjectKey } from "@/lib/storage";

export const runtime = "nodejs";
const BATCH_SIZE = 10;

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json().catch(() => ({}));
    const offset = Number(body.offset ?? 0);
    if (!Number.isInteger(offset) || offset < 0 || offset > 1000000) {
      return NextResponse.json({ error: "Invalid batch offset." }, { status: 400 });
    }
    const rows = await getDb().select({
      id: media.id, albumId: media.albumId, objectKey: media.objectKey, mimeType: media.mimeType,
    }).from(media)
      .where(and(
        eq(media.status, "ready"),
        eq(media.mediaType, "image"),
        inArray(media.mimeType, ["image/jpeg", "image/png", "image/webp"]),
      ))
      .orderBy(asc(media.createdAt), asc(media.id))
      .limit(BATCH_SIZE + 1)
      .offset(offset);

    const hasMore = rows.length > BATCH_SIZE;
    const batch = rows.slice(0, BATCH_SIZE);
    const results = await Promise.allSettled(batch.map(item =>
      createWebpThumbnail(item.objectKey, thumbnailObjectKey(item.albumId, item.id)),
    ));
    const failed = results.filter(result => result.status === "rejected").length;
    return NextResponse.json({
      processed: batch.length,
      failed,
      nextOffset: offset + batch.length,
      hasMore,
      done: !hasMore,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to optimize existing photos.";
    return NextResponse.json({ error: message }, { status: message === "UNAUTHORIZED" ? 401 : 400 });
  }
}
