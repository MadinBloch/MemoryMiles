import { desc } from "drizzle-orm";
import { createViewUrl } from "@/lib/storage";
import Link from "next/link";
import { FolderPlus, Images, Film, Upload, ArrowUpRight } from "lucide-react";
import { getDb } from "@/lib/db";
import { albums, media, sections } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const db = getDb();
  const [sectionRows, albumRows, mediaRows] = await Promise.all([
    db.select({ id: sections.id }).from(sections),
    db.select({ id: albums.id }).from(albums),
    db.select({ id: media.id, albumId: media.albumId, objectKey: media.objectKey, mediaType: media.mediaType, name: media.originalFileName, status: media.status }).from(media).orderBy(desc(media.createdAt)),
  ]);
  const photos = mediaRows.filter((item) => item.status === "ready" && item.mediaType === "image").length;
  const videos = mediaRows.filter((item) => item.status === "ready" && item.mediaType === "video").length;
  const recent = await Promise.all(mediaRows.filter((item) => item.status === "ready").slice(0, 8).map(async (item) => ({ ...item, url: await createViewUrl(item.objectKey) })));

  return <div className="dashboard-content">
    <header className="dashboard-header"><div><h1>Welcome back</h1><p>{photos + videos ? `You have saved ${photos + videos} memories so far.` : "Upload your first photo or video to begin."}</p></div><Link className="upload-cta" href="/dashboard/uploads"><Upload size={17}/> Upload memories</Link><Link className="outline-button" href="/" target="_blank">View website <ArrowUpRight size={15}/></Link></header>
    <section className="stats-grid">
      <article className="stat-card"><span>Collections</span><strong>{sectionRows.length}</strong><FolderPlus size={19}/></article>
      <article className="stat-card"><span>Albums</span><strong>{albumRows.length}</strong><Images size={19}/></article>
      <article className="stat-card"><span>Photos</span><strong>{photos}</strong><Images size={19}/></article>
      <article className="stat-card"><span>Videos</span><strong>{videos}</strong><Film size={19}/></article>
    </section>
    {recent.length > 0 && <section className="dashboard-section"><div className="section-heading"><h2>Recently added</h2></div><div className="recent-strip">{recent.map((item) => <Link href={`/dashboard/${item.albumId}`} key={item.id}>{item.mediaType === "image" ? <img src={item.url} alt={item.name}/> : <video src={item.url} muted preload="metadata" aria-label={item.name}/>}</Link>)}</div></section>}
    <section className="dashboard-section"><div className="section-heading"><div><h2>What would you like to do?</h2></div></div>
      <div className="management-grid">
        <Link className="manage-card admin-action-card" href="/dashboard/collections"><FolderPlus size={25}/><h3>Manage collections</h3><p>Create, rename and organise your main folders.</p><span>Open collections <ArrowUpRight size={14}/></span></Link>
        <Link className="manage-card admin-action-card" href="/dashboard/albums"><Images size={25}/><h3>Manage albums</h3><p>Create albums and keep photos grouped together.</p><span>Open albums <ArrowUpRight size={14}/></span></Link>
        <Link className="manage-card admin-action-card" href="/dashboard/uploads"><Upload size={25}/><h3>Upload photos & videos</h3><p>Choose an album and add new memories.</p><span>Open uploads <ArrowUpRight size={14}/></span></Link>
      </div>
    </section>
  </div>;
}
