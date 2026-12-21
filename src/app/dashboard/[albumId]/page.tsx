import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { getDb } from "@/lib/db";
import { albums, media, sections } from "@/lib/db/schema";
import { MediaGallery } from "./media-gallery";

export const dynamic = "force-dynamic";

export default async function AlbumPage({ params }: { params: Promise<{ albumId: string }> }) {
  const { albumId } = await params;
  const db = getDb();
  const [album] = await db.select({
    id: albums.id, title: albums.title, description: albums.description,
    location: albums.location, startDate: albums.startDate, endDate: albums.endDate,
    sectionTitle: sections.title,
  }).from(albums).innerJoin(sections, eq(albums.sectionId, sections.id))
    .where(eq(albums.id, albumId)).limit(1);
  if (!album) notFound();
  const items = await db.select({
    id: media.id, originalFileName: media.originalFileName,
    mediaType: media.mediaType, status: media.status, caption: media.caption,
  }).from(media).where(eq(media.albumId, albumId)).orderBy(asc(media.sortOrder), asc(media.createdAt));

  return (
    <div className="dashboard-content">
      <Link className="back-link" href="/dashboard"><ArrowLeft size={16}/> Back to dashboard</Link>
      <header className="dashboard-header album-header">
        <div>
          <p className="eyebrow">{album.sectionTitle.toUpperCase()}</p>
          <h1>{album.title}</h1>
          <p className="muted">{album.location || "No location"}{album.description ? ` · ${album.description}` : ""}</p>
        </div>
        <span className="status-pill">{items.filter((item) => item.status === "ready").length} files</span>
      </header>
      <MediaGallery items={items}/>
    </div>
  );
}
