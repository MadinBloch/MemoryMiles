import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { media } from "@/lib/db/schema";
import { verifyStoredObject } from "@/lib/storage";

const schema = z.object({ mediaId: z.string().uuid() });

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const { mediaId } = schema.parse(await request.json());
    const db = getDb();
    const [item] = await db.select({
      id: media.id, objectKey: media.objectKey, sizeBytes: media.sizeBytes,
      mimeType: media.mimeType, status: media.status,
    }).from(media).where(eq(media.id, mediaId)).limit(1);
    if (!item) return NextResponse.json({ error: "Media record not found." }, { status: 404 });
    if (item.status === "ready") return NextResponse.json({ ok: true });
    await verifyStoredObject(item.objectKey, item.sizeBytes, item.mimeType);
    await db.update(media).set({ status: "ready" }).where(eq(media.id, mediaId));
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to complete upload.";
    return NextResponse.json({ error: message }, { status: message === "UNAUTHORIZED" ? 401 : 400 });
  }
}
