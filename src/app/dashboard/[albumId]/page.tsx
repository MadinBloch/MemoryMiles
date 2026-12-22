import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { ArrowLeft, Images, Film, Upload } from "lucide-react";
import { getDb } from "@/lib/db";
import { albums, media, sections } from "@/lib/db/schema";
import { MediaGallery } from "./media-gallery";
import { UploadPanel } from "../upload-panel";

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
  const ready = items.filter((item) => item.status === "ready");
  const photos = ready.filter((item) => item.mediaType === "image").length;
  const videos = ready.filter((item) => item.mediaType === "video").length;

  return (
    <div className="dashboard-content">
      <Link className="back-link" href="/dashboard/albums"><ArrowLeft size={16}/> Back to albums</Link>
      <header className="dashboard-header album-header">
        <div>
          <p className="eyebrow">{album.sectionTitle.toUpperCase()}</p>
          <h1>{album.title}</h1>
          <p className="muted">{album.location || "No location"}{album.description ? ` · ${album.description}` : ""}</p>
        </div>
        <div className="album-admin-counts"><span><Images size={15}/>{photos} photos</span><span><Film size={15}/>{videos} videos</span></div>
      </header>

      <section className="dashboard-section album-upload-section">
        <div className="section-heading"><div><p className="eyebrow">ADD TO THIS ALBUM</p><h2><Upload size={19}/> Upload photos & videos</h2><p className="muted">Files uploaded here will be saved directly in “{album.title}”.</p></div></div>
        <UploadPanel albums={[{ id: album.id, title: album.title }]}/>
      </section>

      <section className="dashboard-section album-files-section">
        <div className="section-heading"><div><p className="eyebrow">ALBUM CONTENTS</p><h2>Your files</h2><p className="muted">You can preview or delete each photo and video below.</p></div><span className="status-pill">{items.length} total files</span></div>
        <MediaGallery items={items} albumId={album.id}/>
      </section>
    </div>
  );
}
