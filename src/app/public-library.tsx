"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Camera, Search, X } from "lucide-react";

type Section = { id: string; title: string; description: string | null };
type Album = { id: string; title: string; location: string | null; sectionId: string; count: number; coverUrl: string | null; coverAlt: string };

export default function PublicLibrary({ sections, albums }: { sections: Section[]; albums: Album[] }) {
  const [query, setQuery] = useState("");
  const [activeSection, setActiveSection] = useState("all");
  const filtered = useMemo(() => albums.filter((album) =>
    (activeSection === "all" || album.sectionId === activeSection) &&
    (!query.trim() || [album.title, album.location ?? ""].some(value => value.toLowerCase().includes(query.trim().toLowerCase())))
  ), [albums, activeSection, query]);

  return <div className="public-library">
    <div className="library-controls">
      <label className="library-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search albums or places…" aria-label="Search albums or places"/>{query ? <button type="button" onClick={()=>setQuery("")} aria-label="Clear search"><X size={15}/></button> : null}</label>
      <div className="library-filters" aria-label="Filter collections">
        <button type="button" className={activeSection==="all"?"active":""} onClick={()=>setActiveSection("all")}>All albums <span>{albums.length}</span></button>
        {sections.map(section=><button type="button" key={section.id} className={activeSection===section.id?"active":""} onClick={()=>setActiveSection(section.id)}>{section.title}<span>{albums.filter(a=>a.sectionId===section.id).length}</span></button>)}
      </div>
    </div>
    {sections.filter(section=>activeSection==="all"||section.id===activeSection).map(section=>{
      const children=filtered.filter(album=>album.sectionId===section.id);
      if (!children.length) return null;
      return <section className="collection-block" key={section.id}>
        <div className="collection-heading"><span className="collection-index">{String(sections.indexOf(section)+1).padStart(2,"0")}</span><div><h3>{section.title}</h3><p>{section.description || "A collection of moments to remember."}</p></div><span className="album-count">{children.length} albums</span></div>
        <div className="album-grid">{children.map(album=><Link className="album-card" href={`/albums/${album.id}`} key={album.id}>
          <div className="album-cover">{album.coverUrl?<img src={album.coverUrl} alt={album.coverAlt} loading="lazy"/>:<div className="album-cover-empty"><Camera size={25}/></div>}<span className="cover-count">{album.count} {album.count===1?"memory":"memories"}</span><span className="album-open"><ArrowUpRight size={18}/></span></div>
          <div className="album-card-copy"><div><h4>{album.title}</h4><p>{album.location||section.title}</p></div><ArrowUpRight size={17}/></div>
        </Link>)}</div>
      </section>;
    })}
    {!filtered.length?<div className="public-empty"><strong>No albums found.</strong><span>Try another search or choose a different collection.</span></div>:null}
  </div>;
}
