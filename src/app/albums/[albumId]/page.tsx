import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { ArrowLeft, Camera, MapPin } from "lucide-react";
import { getDb } from "@/lib/db";
import { albums, media, sections } from "@/lib/db/schema";
import { createViewUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function PublicAlbumPage({ params }: { params: Promise<{ albumId: string }> }) {
  const { albumId } = await params;
  const db = getDb();
  const [album] = await db.select({ id: albums.id, title: albums.title, description: albums.description, location: albums.location, startDate: albums.startDate, sectionTitle: sections.title })
    .from(albums).innerJoin(sections, eq(albums.sectionId, sections.id)).where(eq(albums.id, albumId)).limit(1);
  if (!album) notFound();
  const items = await db.select({ id: media.id, objectKey: media.objectKey, originalFileName: media.originalFileName, mediaType: media.mediaType, status: media.status, caption: media.caption })
    .from(media).where(eq(media.albumId, albumId)).orderBy(asc(media.sortOrder), asc(media.createdAt));
  const ready = await Promise.all(items.filter(x=>x.status==="ready").map(async item=>({...item,url:await createViewUrl(item.objectKey)})));
  return <main className="album-public-shell"><header className="album-public-nav"><Link className="public-brand" href="/"><span className="brand-symbol">M</span><span>MemoryMiles</span></Link><Link className="album-back-home" href="/"><ArrowLeft size={15}/> All collections</Link></header><section className="album-public-heading"><Link className="back-link" href="/"><ArrowLeft size={15}/> Back to all collections</Link><span className="section-kicker">{album.sectionTitle}</span><h1>{album.title}</h1><p>{album.description || "A collection of saved moments."}</p><div className="public-album-meta">{album.location ? <span><MapPin size={14}/>{album.location}</span> : null}{album.startDate ? <span>{album.startDate}</span> : null}<span><Camera size={14}/>{ready.length} memories</span></div></section>{ready.length?<div className="public-media-grid">{ready.map(item=><figure className="public-media-item" key={item.id}>{item.mediaType==="image"?<img src={item.url} alt={item.caption||item.originalFileName} loading="lazy"/>:<video src={item.url} controls preload="metadata"/>}{item.caption?<figcaption>{item.caption}</figcaption>:null}</figure>)}</div>:<div className="public-empty">No memories in this album yet.</div>}</main>;
}