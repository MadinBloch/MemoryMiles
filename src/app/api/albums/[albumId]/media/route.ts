import { NextRequest, NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { albums, media } from "@/lib/db/schema";
import { createDownloadUrl, createExistingThumbnailViewUrl, createViewUrl, thumbnailObjectKey } from "@/lib/storage";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 36;

export async function GET(request: NextRequest, { params }: { params: Promise<{ albumId: string }> }) {
  const { albumId } = await params;
  const offset = Number(request.nextUrl.searchParams.get("offset") ?? "0");
  if (!Number.isInteger(offset) || offset < 0 || offset > 100000) return NextResponse.json({ error: "Invalid page." }, { status: 400 });
  const db = getDb();
  const [album] = await db.select({ id: albums.id }).from(albums).where(eq(albums.id, albumId)).limit(1);
  if (!album) return NextResponse.json({ error: "Album not found." }, { status: 404 });
  const rows = await db.select({ id: media.id, objectKey: media.objectKey, originalFileName: media.originalFileName, mediaType: media.mediaType, status: media.status, caption: media.caption })
    .from(media).where(and(eq(media.albumId, albumId), eq(media.status, "ready"))).orderBy(asc(media.sortOrder), asc(media.createdAt)).limit(PAGE_SIZE + 1).offset(offset);
  const hasMore = rows.length > PAGE_SIZE;
  const items = await Promise.all(rows.filter(x=>x.status==="ready").slice(0, PAGE_SIZE).map(async item=>({
    id:item.id, originalFileName:item.originalFileName, mediaType:item.mediaType, caption:item.caption,
    url:await createViewUrl(item.objectKey), thumbnailUrl: item.mediaType === "image" ? await createExistingThumbnailViewUrl(thumbnailObjectKey(albumId, item.id)) : null, downloadUrl:await createDownloadUrl(item.objectKey,item.originalFileName),
  })));
  return NextResponse.json({ items, hasMore }, { headers: { "Cache-Control": "private, no-store" } });
}
