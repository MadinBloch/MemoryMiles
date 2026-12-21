import Link from "next/link";
import { asc, desc } from "drizzle-orm";
import { FolderPlus, Images, Film, Plus, ArrowUpRight, Pencil, ChevronUp, ChevronDown } from "lucide-react";
import { getDb } from "@/lib/db";
import { albums, media, sections } from "@/lib/db/schema";
import { createAlbum, createSection, updateAlbum, updateSection, deleteAlbum, deleteSection, moveAlbum, moveSection } from "@/app/actions";
import { UploadPanel } from "./upload-panel";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const db = getDb();
  const [sectionRows, albumRows, mediaRows] = await Promise.all([
    db.select().from(sections).orderBy(asc(sections.sortOrder), desc(sections.createdAt)),
    db.select().from(albums).orderBy(asc(albums.sortOrder), desc(albums.createdAt)),
    db.select({ id: media.id, mediaType: media.mediaType, status: media.status }).from(media),
  ]);
  const readyCount = mediaRows.filter((item) => item.status === "ready").length;
  const photoCount = mediaRows.filter((item) => item.status === "ready" && item.mediaType === "image").length;
  const videoCount = mediaRows.filter((item) => item.status === "ready" && item.mediaType === "video").length;

  return (
    <div className="dashboard-content">
      <header className="dashboard-header">
        <div><p className="eyebrow">YOUR PRIVATE SPACE</p><h1>Good to see you.</h1><p className="muted">Keep the moments you never want to lose.</p></div>
        <Link className="outline-button" href="/">View home</Link>
      </header>
      <section className="stats-grid">
        <article className="stat-card"><span>Collections</span><strong>{sectionRows.length}</strong><FolderPlus size={19}/></article>
        <article className="stat-card"><span>Albums</span><strong>{albumRows.length}</strong><Images size={19}/></article>
        <article className="stat-card"><span>Photos</span><strong>{photoCount}</strong><Images size={19}/></article>
        <article className="stat-card"><span>Videos</span><strong>{videoCount}</strong><Film size={19}/></article>
      </section>
      <section className="dashboard-section">
        <div className="section-heading"><div><p className="eyebrow">ORGANISE</p><h2>Collections</h2></div></div>
        <div className="management-grid">
          <form action={createSection} className="manage-card">
            <h3><Plus size={17}/> New collection</h3>
            <label>Collection name<input name="title" placeholder="e.g. Travel Memories" required minLength={2} maxLength={120}/></label>
            <label>Description<textarea name="description" placeholder="A short description (optional)" rows={2}/></label>
            <button className="primary-button" type="submit">Create collection</button>
          </form>
          <form action={createAlbum} className="manage-card">
            <h3><Plus size={17}/> New album</h3>
            <label>Collection<select name="sectionId" required defaultValue=""><option value="" disabled>Select collection</option>{sectionRows.map((s)=><option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
            <label>Album name<input name="title" placeholder="e.g. Goa trip 2026" required minLength={2} maxLength={160}/></label>
            <label>Location<input name="location" placeholder="Optional"/></label>
            <div className="date-fields"><label>From<input name="startDate" type="date"/></label><label>To<input name="endDate" type="date"/></label></div>
            <label>Description<textarea name="description" placeholder="Optional details about this album" rows={2}/></label>
            <button className="primary-button" type="submit" disabled={sectionRows.length === 0}>Create album</button>
          </form>
        </div>
      </section>
      <section className="dashboard-section">
        <div className="section-heading"><div><p className="eyebrow">YOUR LIBRARY</p><h2>Collections & albums</h2></div><span className="muted">{readyCount} saved files</span></div>
        {sectionRows.length === 0 ? <div className="empty-state">No collections yet. Create your first collection above.</div> : (
          <div className="collection-list">
            {sectionRows.map((section) => {
              const children = albumRows.filter((album) => album.sectionId === section.id);
              return <article className="collection-row" key={section.id}>
                <div className="collection-top"><div className="collection-info"><span className="collection-icon"><FolderPlus size={18}/></span><div><h3>{section.title}</h3><p>{section.description || "No description"} · {children.length} albums</p></div></div><div className="order-actions"><form action={moveSection}><input type="hidden" name="id" value={section.id}/><input type="hidden" name="direction" value="up"/><button className="icon-action" type="submit" aria-label="Move collection up"><ChevronUp size={15}/></button></form><form action={moveSection}><input type="hidden" name="id" value={section.id}/><input type="hidden" name="direction" value="down"/><button className="icon-action" type="submit" aria-label="Move collection down"><ChevronDown size={15}/></button></form></div></div>
                <details className="edit-details">
                  <summary><Pencil size={13}/> Edit collection</summary>
                  <form action={updateSection} className="inline-edit-form">
                    <input type="hidden" name="id" value={section.id}/>
                    <label>Name<input name="title" defaultValue={section.title} required minLength={2} maxLength={120}/></label>
                    <label>Description<textarea name="description" defaultValue={section.description || ""} rows={2}/></label>
                    <button className="primary-button" type="submit">Save collection</button>
                  </form>
                </details>
                <form action={deleteSection} className="delete-form">
                  <input type="hidden" name="id" value={section.id}/>
                  <button className="text-danger" type="submit">Delete collection and its albums</button>
                </form>
                {children.map((album) => <div className="album-row" key={album.id}>
                  <div><Link href={`/dashboard/${album.id}`}><strong>{album.title} <ArrowUpRight size={12} className="inline-icon"/></strong></Link><span>{album.location || "No location"}{album.startDate ? ` · ${album.startDate}` : ""}</span></div>
                  <div className="album-actions"><div className="order-actions"><form action={moveAlbum}><input type="hidden" name="id" value={album.id}/><input type="hidden" name="direction" value="up"/><button className="icon-action" type="submit" aria-label="Move album up"><ChevronUp size={13}/></button></form><form action={moveAlbum}><input type="hidden" name="id" value={album.id}/><input type="hidden" name="direction" value="down"/><button className="icon-action" type="submit" aria-label="Move album down"><ChevronDown size={13}/></button></form></div>
                    <details className="edit-details">
                      <summary><Pencil size={12}/> Edit</summary>
                      <form action={updateAlbum} className="inline-edit-form">
                        <input type="hidden" name="id" value={album.id}/>
                        <label>Title<input name="title" defaultValue={album.title} required minLength={2} maxLength={160}/></label>
                        <label>Location<input name="location" defaultValue={album.location || ""}/></label>
                        <label>From<input name="startDate" type="date" defaultValue={album.startDate || ""}/></label>
                        <label>To<input name="endDate" type="date" defaultValue={album.endDate || ""}/></label>
                        <label>Description<textarea name="description" defaultValue={album.description || ""} rows={2}/></label>
                        <button className="primary-button" type="submit">Save album</button>
                      </form>
                    </details>
                    <form action={deleteAlbum}><input type="hidden" name="id" value={album.id}/><button className="text-danger" type="submit">Delete</button></form>
                  </div>
                </div>)}
              </article>;
            })}
          </div>
        )}
      </section>
      <section className="dashboard-section">
        <div className="section-heading"><div><p className="eyebrow">ADD TO YOUR STORY</p><h2>Upload photos & videos</h2></div></div>
        <UploadPanel albums={albumRows.map((a)=>({id:a.id,title:a.title}))}/>
      </section>
    </div>
  );
}
