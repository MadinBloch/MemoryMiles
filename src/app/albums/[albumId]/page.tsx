import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { ArrowLeft, Camera, MapPin } from "lucide-react";
import PublicAlbumGallery from "./public-album-gallery";
import { getDb } from "@/lib/db";
import { albums, media, sections } from "@/lib/db/schema";
import { createDownloadUrl, createExistingThumbnailViewUrl, createViewUrl, thumbnailObjectKey } from "@/lib/storage";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 36;

export default async function PublicAlbumPage({ params }: { params: Promise<{ albumId: string }> }) {
  const { albumId } = await params;
  const db = getDb();
  const [album] = await db.select({ id: albums.id, title: albums.title, description: albums.description, location: albums.location, startDate: albums.startDate, sectionTitle: sections.title })
    .from(albums).innerJoin(sections, eq(albums.sectionId, sections.id)).where(eq(albums.id, albumId)).limit(1);
  if (!album) notFound();
  const rows = await db.select({ id: media.id, objectKey: media.objectKey, originalFileName: media.originalFileName, mediaType: media.mediaType, status: media.status, caption: media.caption })
    .from(media).where(and(eq(media.albumId, albumId), eq(media.status, "ready"))).orderBy(asc(media.sortOrder), asc(media.createdAt)).limit(PAGE_SIZE + 1);
  const hasMore = rows.length > PAGE_SIZE;
  const ready = await Promise.all(rows.filter(x=>x.status==="ready").slice(0, PAGE_SIZE).map(async item=>({
    id:item.id, originalFileName:item.originalFileName, mediaType:item.mediaType, caption:item.caption,
    url:await createViewUrl(item.objectKey), thumbnailUrl: item.mediaType === "image" ? await createExistingThumbnailViewUrl(thumbnailObjectKey(albumId, item.id)) : null, downloadUrl:await createDownloadUrl(item.objectKey,item.originalFileName),
  })));
  return <main className="album-public-shell"><header className="album-public-nav"><Link className="public-brand" href="/"><span className="brand-symbol">M</span><span>MemoryMiles</span></Link><Link className="album-back-home" href="/"><ArrowLeft size={15}/> All collections</Link></header><section className="album-public-heading"><Link className="back-link" href="/"><ArrowLeft size={15}/> Back to all collections</Link><span className="section-kicker">{album.sectionTitle}</span><h1>{album.title}</h1><p>{album.description || "A collection of saved moments."}</p><div className="public-album-meta">{album.location ? <span><MapPin size={14}/>{album.location}</span> : null}{album.startDate ? <span>{album.startDate}</span> : null}<span><Camera size={14}/>{ready.length}{hasMore?"+":""} memories loaded</span></div></section>{ready.length?<PublicAlbumGallery items={ready} albumId={albumId} hasMore={hasMore}/>:<div className="public-empty">No memories in this album yet.</div>}</main>;
}
