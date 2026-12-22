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
    db.select({ mediaType: media.mediaType, status: media.status }).from(media),
  ]);
  const photos = mediaRows.filter((item) => item.status === "ready" && item.mediaType === "image").length;
  const videos = mediaRows.filter((item) => item.status === "ready" && item.mediaType === "video").length;

  return <div className="dashboard-content">
    <header className="dashboard-header"><div><p className="eyebrow">ADMIN HOME</p><h1>Dashboard</h1><p className="muted">Manage your memories from one place.</p></div><Link className="outline-button" href="/" target="_blank">View website <ArrowUpRight size={15}/></Link></header>
    <section className="stats-grid">
      <article className="stat-card"><span>Collections</span><strong>{sectionRows.length}</strong><FolderPlus size={19}/></article>
      <article className="stat-card"><span>Albums</span><strong>{albumRows.length}</strong><Images size={19}/></article>
      <article className="stat-card"><span>Photos</span><strong>{photos}</strong><Images size={19}/></article>
      <article className="stat-card"><span>Videos</span><strong>{videos}</strong><Film size={19}/></article>
    </section>
    <section className="dashboard-section"><div className="section-heading"><div><p className="eyebrow">QUICK ACTIONS</p><h2>What would you like to do?</h2></div></div>
      <div className="management-grid">
        <Link className="manage-card admin-action-card" href="/dashboard/collections"><FolderPlus size={25}/><h3>Manage collections</h3><p>Create, rename and organise your main folders.</p><span>Open collections <ArrowUpRight size={14}/></span></Link>
        <Link className="manage-card admin-action-card" href="/dashboard/albums"><Images size={25}/><h3>Manage albums</h3><p>Create albums and keep photos grouped together.</p><span>Open albums <ArrowUpRight size={14}/></span></Link>
        <Link className="manage-card admin-action-card" href="/dashboard/uploads"><Upload size={25}/><h3>Upload photos & videos</h3><p>Choose an album and add new memories.</p><span>Open uploads <ArrowUpRight size={14}/></span></Link>
      </div>
    </section>
  </div>;
}
