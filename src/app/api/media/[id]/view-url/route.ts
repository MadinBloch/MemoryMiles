import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { media } from "@/lib/db/schema";
import { createViewUrl } from "@/lib/storage";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const [item] = await getDb().select({ objectKey: media.objectKey, status: media.status })
      .from(media).where(eq(media.id, id)).limit(1);
    if (!item || item.status !== "ready") return NextResponse.json({ error: "Media not found." }, { status: 404 });
    return NextResponse.json({ url: await createViewUrl(item.objectKey) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to open media.";
    return NextResponse.json({ error: message }, { status: message === "UNAUTHORIZED" ? 401 : 400 });
  }
}
