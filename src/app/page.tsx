import Link from "next/link";
import { and, asc, count, desc, eq } from "drizzle-orm";
import { ArrowDown, ArrowUpRight, Camera, Film, Sparkles } from "lucide-react";
import { getDb } from "@/lib/db";
import { albums, media, sections } from "@/lib/db/schema";
import { createExistingThumbnailViewUrl, createViewUrl, thumbnailObjectKey } from "@/lib/storage";
import PublicLibrary from "./public-library";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = getDb();
  const [sectionRows, albumRows, latestRows, photoTotal, videoTotal, albumCounts] = await Promise.all([
    db.select().from(sections).orderBy(asc(sections.sortOrder), desc(sections.createdAt)),
    db.select().from(albums).orderBy(asc(albums.sortOrder), desc(albums.createdAt)),
    db.select({ id: media.id, albumId: media.albumId, objectKey: media.objectKey, mediaType: media.mediaType, originalFileName: media.originalFileName, caption: media.caption, createdAt: media.createdAt })
      .from(media).where(eq(media.status, "ready")).orderBy(desc(media.createdAt)).limit(24),
    db.select({ total: count() }).from(media).where(and(eq(media.status, "ready"), eq(media.mediaType, "image"))),
    db.select({ total: count() }).from(media).where(and(eq(media.status, "ready"), eq(media.mediaType, "video"))),
    db.select({ albumId: media.albumId, total: count() }).from(media).where(eq(media.status, "ready")).groupBy(media.albumId),
  ]);

  const [latest, covers] = await Promise.all([
    Promise.all(latestRows.map(async (item) => ({ ...item, url: await createViewUrl(item.objectKey), thumbnailUrl: item.mediaType === "image" ? await createExistingThumbnailViewUrl(thumbnailObjectKey(item.albumId, item.id)) : null }))),
    Promise.all(albumRows.map(async (album) => {
      const [cover] = await db.select({ id: media.id, objectKey: media.objectKey, mediaType: media.mediaType, caption: media.caption, originalFileName: media.originalFileName })
        .from(media).where(and(eq(media.albumId, album.id), eq(media.status, "ready")))
        .orderBy(desc(media.createdAt)).limit(1);
      return { albumId: album.id, url: cover ? await createViewUrl(cover.objectKey) : null, thumbnailUrl: cover ? await createExistingThumbnailViewUrl(thumbnailObjectKey(album.id, cover.id)) : null, mediaType: cover?.mediaType ?? null, alt: cover?.caption || cover?.originalFileName || album.title };
    })),
  ]);
  const counts = new Map(albumCounts.map((row) => [row.albumId, row.total]));
  const coverMap = new Map(covers.map((cover) => [cover.albumId, cover]));
  const photos = photoTotal[0]?.total ?? 0;
  const videos = videoTotal[0]?.total ?? 0;
  const albumCards = albumRows.map((album) => ({
    id: album.id, title: album.title, location: album.location,
    sectionId: album.sectionId, count: counts.get(album.id) ?? 0,
    coverUrl: coverMap.get(album.id)?.thumbnailUrl ?? coverMap.get(album.id)?.url ?? null,
    coverAlt: coverMap.get(album.id)?.alt ?? album.title,
  }));
  const prints = latest.filter((item) => item.mediaType === "image").slice(0, 3);

  return <main className="public-shell">
    <header className="public-nav"><Link className="public-brand" href="/"><span className="brand-symbol">M</span><span>MemoryMiles</span></Link><nav><a href="#collections">Collections</a><a href="#latest">Latest memories</a></nav></header>
    <section className="landing-hero">
      <div className="hero-copy-block"><span className="hero-kicker"><Sparkles size={14}/> A little place for a lifetime of moments</span><h1>Every mile leaves a memory.</h1><p>A growing library of places, people, celebrations and everyday moments. Take a look around.</p><a className="hero-cta" href="#collections">Explore the library <ArrowDown size={16}/></a><div className="hero-counts"><span><strong>{sectionRows.length}</strong> collections</span><span><strong>{albumRows.length}</strong> albums</span><span><strong>{photos + videos}</strong> memories</span></div></div>
      <div className="print-stack">{prints.length ? prints.map((item) => <Link className="print" href={`/albums/${item.albumId}`} key={item.id}><img src={item.thumbnailUrl || item.url} alt={item.caption || item.originalFileName}/><span>{item.caption || albumRows.find((a) => a.id === item.albumId)?.title || "A good day"}</span></Link>) : <div className="print"><div className="print-blank"><Camera size={38}/></div><span>Your first photo goes here</span></div>}</div>
    </section>
    <section className="library-strip"><div><span className="strip-label">A PERSONAL COLLECTION</span><strong>Memories worth revisiting.</strong></div><div className="strip-stats"><span><Camera size={16}/>{photos} photos</span><span><Film size={16}/>{videos} videos</span></div></section>
    <section className="collection-section" id="collections"><div className="section-title-row"><div><span className="section-kicker">BROWSE BY CHAPTER</span><h2>Collections</h2></div><p>Every collection holds a different part of the story.</p></div>
      <PublicLibrary sections={sectionRows.map(s=>({id:s.id,title:s.title,description:s.description}))} albums={albumCards}/>
    </section>
    <section className="latest-section" id="latest"><div className="section-title-row"><div><span className="section-kicker">RECENTLY ADDED</span><h2>Latest memories</h2></div><p>Fresh additions from across the library.</p></div>{latest.length?<div className="memory-masonry">{latest.map((item,index)=>{const album=albumRows.find(a=>a.id===item.albumId);return <Link className={`memory-tile memory-size-${index%5}`} href={`/albums/${item.albumId}`} key={item.id}>{item.mediaType==="image"?<img src={item.thumbnailUrl || item.url} alt={item.caption||item.originalFileName} loading="lazy" decoding="async"/>:<video src={item.url} muted preload="metadata"/>}<span className="memory-overlay"><strong>{item.caption||item.originalFileName}</strong><small>{album?.title||"Memory"}</small></span>{item.mediaType==="video"?<span className="video-chip"><Film size={13}/> Video</span>:null}</Link>})}</div>:<div className="public-empty">No photos or videos yet. New memories will appear here.</div>}</section>
    <footer className="public-footer"><Link className="public-brand" href="/"><span className="brand-symbol">M</span><span>MemoryMiles</span></Link><span>Made of moments. Kept with care.</span></footer>
  </main>;
}
