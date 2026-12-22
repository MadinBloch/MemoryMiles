"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, X, Play, Download } from "lucide-react";

type Item = { id: string; url: string; downloadUrl: string; originalFileName: string; mediaType: "image" | "video"; caption: string | null };

export default function PublicAlbumGallery({ items }: { items: Item[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const visible = items.map((item,index)=>({item,index})).filter(({item}) =>
    !query.trim() || (item.caption || item.originalFileName).toLowerCase().includes(query.trim().toLowerCase())
  );
  const current = active === null ? null : items[active];

  useEffect(() => {
    if (active === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowRight") setActive(index => index === null ? null : (index + 1) % items.length);
      if (event.key === "ArrowLeft") setActive(index => index === null ? null : (index - 1 + items.length) % items.length);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [active, items.length]);

  return <>
    {items.length > 8 ? <label className="public-gallery-search"><span>Find a memory</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search captions or file names…"/></label> : null}
    <div className="public-media-grid">
      {visible.map(({item,index})=><button className="public-media-item public-media-button" key={item.id} type="button" onClick={()=>setActive(index)} aria-label={`Open ${item.caption||item.originalFileName}`}>
        {item.mediaType==="image"?<img src={item.url} alt={item.caption||item.originalFileName} loading="lazy"/>:<><video src={item.url} preload="metadata" muted/><span className="public-video-play"><Play size={20} fill="currentColor"/></span></>}
        {item.caption?<span className="public-media-caption">{item.caption}</span>:null}
      </button>)}
    </div>
    {!visible.length?<div className="public-empty">No memories match that search.</div>:null}
    {current ? <div className="memory-lightbox" role="dialog" aria-modal="true" aria-label={current.caption||current.originalFileName} onClick={()=>setActive(null)}>
      <div className="memory-lightbox-toolbar" onClick={e=>e.stopPropagation()}>
        <span className="memory-lightbox-title">{current.caption||current.originalFileName}</span>
        <div className="memory-lightbox-actions">
          <a className="memory-download-button" href={current.downloadUrl} aria-label="Download this memory"><Download size={17}/><span>Download</span></a>
          <button type="button" className="memory-lightbox-close" onClick={()=>setActive(null)} aria-label="Close viewer"><X size={23}/></button>
        </div>
      </div>
      <button type="button" className="memory-lightbox-nav prev" onClick={e=>{e.stopPropagation();setActive((active!-1+items.length)%items.length)}} aria-label="Previous memory"><ArrowLeft size={22}/></button>
      <div className="memory-lightbox-content" onClick={e=>e.stopPropagation()}>
        {current.mediaType==="image"?<img src={current.url} alt={current.caption||current.originalFileName}/>:<video src={current.url} controls autoPlay playsInline/>}
        <div className="memory-lightbox-caption"><span>{current.caption||current.originalFileName}</span><small>{active!+1} / {items.length}</small></div>
      </div>
      <button type="button" className="memory-lightbox-nav next" onClick={e=>{e.stopPropagation();setActive((active!+1)%items.length)}} aria-label="Next memory"><ArrowRight size={22}/></button>
    </div> : null}
  </>;
}
