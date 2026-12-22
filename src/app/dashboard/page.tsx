import { and, desc, count, eq } from "drizzle-orm";
import { createViewUrl } from "@/lib/storage";
import Link from "next/link";
import { FolderPlus, Images, Film, Upload, ArrowUpRight } from "lucide-react";
import { getDb } from "@/lib/db";
import { albums, media, sections } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const db = getDb();
  const [sectionRows, albumRows, photoRows, videoRows, recentRows] = await Promise.all([
    db.select({ total: count() }).from(sections),
    db.select({ total: count() }).from(albums),
    db.select({ total: count() }).from(media).where(and(eq(media.status, "ready"), eq(media.mediaType, "image"))),
    db.select({ total: count() }).from(media).where(and(eq(media.status, "ready"), eq(media.mediaType, "video"))),
    db.select({ id: media.id, albumId: media.albumId, objectKey: media.objectKey, mediaType: media.mediaType, name: media.originalFileName }).from(media).where(eq(media.status, "ready")).orderBy(desc(media.createdAt)).limit(8),
  ]);
  const photos = photoRows[0]?.total ?? 0;
  const videos = videoRows[0]?.total ?? 0;
  const recent = await Promise.all(recentRows.map(async item => ({ ...item, url: await createViewUrl(item.objectKey) })));

  return <div className="dashboard-content">
    <header className="dashboard-header"><div><p className="eyebrow">YOUR MEMORY LIBRARY</p><h1>Welcome back</h1><p>{photos + videos ? `You have saved ${photos + videos} memories so far.` : "Upload your first photo or video to begin."}</p></div><Link className="upload-cta" href="/dashboard/uploads"><Upload size={17}/> Upload memories</Link><Link className="outline-button" href="/" target="_blank">View website <ArrowUpRight size={15}/></Link></header>
    <section className="stats-grid">
      <article className="stat-card"><span>Collections</span><strong>{sectionRows[0]?.total ?? 0}</strong><FolderPlus size={19}/></article>
      <article className="stat-card"><span>Albums</span><strong>{albumRows[0]?.total ?? 0}</strong><Images size={19}/></article>
      <article className="stat-card"><span>Photos</span><strong>{photos}</strong><Images size={19}/></article>
      <article className="stat-card"><span>Videos</span><strong>{videos}</strong><Film size={19}/></article>
    </section>
    {recent.length > 0 ? <section className="dashboard-section"><div className="section-heading"><div><p className="eyebrow">LATEST UPLOADS</p><h2>Recently added</h2></div><Link href="/dashboard/uploads" className="outline-button">Upload more</Link></div><div className="recent-strip">{recent.map(item=><Link href={`/dashboard/${item.albumId}`} key={item.id}>{item.mediaType==="image"?<img src={item.url} alt={item.name}/>:<video src={item.url} muted preload="metadata" aria-label={item.name}/>}</Link>)}</div></section> : <section className="dashboard-section"><div className="empty-state"><strong>Your library is empty</strong><span>Create a collection, add an album and upload your first memories.</span><Link className="primary-button" href="/dashboard/collections">Create collection</Link></div></section>}
    <section className="dashboard-section"><div className="section-heading"><div><p className="eyebrow">QUICK ACTIONS</p><h2>Manage your library</h2></div></div>
      <div className="management-grid">
        <Link className="manage-card admin-action-card" href="/dashboard/collections"><FolderPlus size={25}/><h3>Collections</h3><p>Create and organise your main folders.</p><span>Manage collections <ArrowUpRight size={14}/></span></Link>
        <Link className="manage-card admin-action-card" href="/dashboard/albums"><Images size={25}/><h3>Albums</h3><p>Create albums and keep related memories together.</p><span>Manage albums <ArrowUpRight size={14}/></span></Link>
        <Link className="manage-card admin-action-card" href="/dashboard/uploads"><Upload size={25}/><h3>Upload files</h3><p>Add photos and videos to an album.</p><span>Upload memories <ArrowUpRight size={14}/></span></Link>
      </div>
    </section>
  </div>;
}
