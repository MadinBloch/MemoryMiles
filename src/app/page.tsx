import Link from "next/link";
import { and, asc, count, desc, eq } from "drizzle-orm";
import { ArrowDown, ArrowUpRight, Camera, Film, LockKeyhole, Sparkles } from "lucide-react";
import { getDb } from "@/lib/db";
import { albums, media, sections } from "@/lib/db/schema";
import { createViewUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = getDb();
  const [sectionRows, albumRows, mediaRows, photoTotal, videoTotal] = await Promise.all([
    db.select().from(sections).orderBy(asc(sections.sortOrder), desc(sections.createdAt)),
    db.select().from(albums).orderBy(asc(albums.sortOrder), desc(albums.createdAt)),
    db.select({ id: media.id, albumId: media.albumId, objectKey: media.objectKey, mediaType: media.mediaType, originalFileName: media.originalFileName, caption: media.caption, status: media.status, createdAt: media.createdAt })
      .from(media).where(eq(media.status, "ready")).orderBy(desc(media.createdAt)).limit(48),
    db.select({ total: count() }).from(media).where(and(eq(media.status, "ready"), eq(media.mediaType, "image"))),
    db.select({ total: count() }).from(media).where(and(eq(media.status, "ready"), eq(media.mediaType, "video"))),
  ]);
  const urls = await Promise.all(mediaRows.map(async (item) => ({ ...item, url: await createViewUrl(item.objectKey) })));
  const byAlbum = new Map<string, typeof urls>();
  for (const item of urls) byAlbum.set(item.albumId, [...(byAlbum.get(item.albumId) ?? []), item]);
  const photos = photoTotal[0]?.total ?? 0;
  const videos = videoTotal[0]?.total ?? 0;
  const prints = urls.filter((item) => item.mediaType === "image").slice(0, 3);

  return <main className="public-shell">
    <header className="public-nav"><Link className="public-brand" href="/"><span className="brand-symbol">M</span><span>MemoryMiles</span></Link><nav><a href="#collections">Collections</a><a href="#latest">Latest memories</a><Link className="admin-entry" href="/login"><LockKeyhole size={15}/> Admin</Link></nav></header>
    <section className="landing-hero">
      <div className="hero-copy-block"><span className="hero-kicker"><Sparkles size={14}/> A little place for a lifetime of moments</span><h1>Every mile leaves a memory.</h1><p>A growing library of places, people, celebrations and everyday moments. Take a look around.</p><a className="hero-cta" href="#collections">Explore the library <ArrowDown size={16}/></a><div className="hero-counts"><span><strong>{sectionRows.length}</strong> collections</span><span><strong>{albumRows.length}</strong> albums</span><span><strong>{photos + videos}</strong> memories</span></div></div>
      <div className="print-stack">{prints.length ? prints.map((item) => <Link className="print" href={`/albums/${item.albumId}`} key={item.id}><img src={item.url} alt={item.caption || item.originalFileName}/><span>{item.caption || albumRows.find((a) => a.id === item.albumId)?.title || "A good day"}</span></Link>) : <div className="print"><div className="print-blank"><Camera size={38}/></div><span>Your first photo goes here</span></div>}</div></section>
    <section className="library-strip"><div><span className="strip-label">A PERSONAL COLLECTION</span><strong>Memories worth revisiting.</strong></div><div className="strip-stats"><span><Camera size={16}/>{photos} photos</span><span><Film size={16}/>{videos} videos</span></div></section>
    <section className="collection-section" id="collections"><div className="section-title-row"><div><span className="section-kicker">BROWSE BY CHAPTER</span><h2>Collections</h2></div><p>Every collection holds a different part of the story.</p></div>
      {sectionRows.length ? sectionRows.map((section,index)=>{const children=albumRows.filter(a=>a.sectionId===section.id);return <section className="collection-block" key={section.id}><div className="collection-heading"><span className="collection-index">{String(index+1).padStart(2,"0")}</span><div><h3>{section.title}</h3><p>{section.description || "A collection of moments to remember."}</p></div><span className="album-count">{children.length} albums</span></div>{children.length ? <div className="album-grid">{children.map((album,i)=>{const items=byAlbum.get(album.id)??[];const cover=items.find(x=>x.mediaType==="image")??items[0];return <Link className="album-card" href={`/albums/${album.id}`} key={album.id} style={{animationDelay:`${i*70}ms`}}><div className="album-cover">{cover?<img src={cover.url} alt={cover.caption||album.title} loading="lazy"/>:<div className="album-cover-empty"><Camera size={25}/></div>}<span className="cover-count">{items.length} items</span><span className="album-open"><ArrowUpRight size={18}/></span></div><div className="album-card-copy"><div><h4>{album.title}</h4><p>{album.location||section.title}</p></div><ArrowUpRight size={17}/></div></Link>})}</div>:<p className="no-albums">Albums will appear in this collection when added.</p>}</section>}) : <div className="public-empty">The library is getting ready. New memories will show up here soon.</div>}
    </section>
    <section className="latest-section" id="latest"><div className="section-title-row"><div><span className="section-kicker">RECENTLY ADDED</span><h2>Latest memories</h2></div><p>Fresh additions from across the library.</p></div>{urls.length?<div className="memory-masonry">{urls.slice(0,18).map((item,index)=>{const album=albumRows.find(a=>a.id===item.albumId);return <Link className={`memory-tile memory-size-${index%5}`} href={`/albums/${item.albumId}`} key={item.id}>{item.mediaType==="image"?<img src={item.url} alt={item.caption||item.originalFileName} loading="lazy"/>:<video src={item.url} muted preload="metadata"/>}<span className="memory-overlay"><strong>{item.caption||item.originalFileName}</strong><small>{album?.title||"Memory"}</small></span>{item.mediaType==="video"?<span className="video-chip"><Film size={13}/> Video</span>:null}</Link>})}</div>:<div className="public-empty">No photos or videos yet. Add them from the admin dashboard and they will appear here.</div>}</section>
    <footer className="public-footer"><Link className="public-brand" href="/"><span className="brand-symbol">M</span><span>MemoryMiles</span></Link><span>Made of moments. Kept with care.</span><Link href="/login">Admin access <ArrowUpRight size={13}/></Link></footer>
  </main>;
}