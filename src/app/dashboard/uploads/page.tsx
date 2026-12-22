import Link from "next/link";
import { asc } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { getDb } from "@/lib/db";
import { albums } from "@/lib/db/schema";
import { UploadPanel } from "../upload-panel";
export const dynamic = "force-dynamic";
export default async function UploadsPage() {
 const rows=await getDb().select({id:albums.id,title:albums.title}).from(albums).orderBy(asc(albums.title));
 return <div className="dashboard-content"><Link className="back-link" href="/dashboard"><ArrowLeft size={16}/> Dashboard</Link><header className="dashboard-header"><div><p className="eyebrow">ADD NEW MEMORIES</p><h1>Upload photos & videos</h1><p className="muted">Choose an album, then select files from your device.</p></div><span className="status-pill">{rows.length} albums</span></header><section className="dashboard-section"><div className="section-heading"><div><h2>Upload files</h2><p className="muted">Your files are stored in private cloud storage.</p></div></div><UploadPanel albums={rows}/></section>{!rows.length?<div className="empty-state">No albums available. <Link href="/dashboard/albums">Create an album first.</Link></div>:null}</div>;
}