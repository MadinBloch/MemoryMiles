"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, X, Play, Download, LoaderCircle } from "lucide-react";

type Item = { id: string; url: string; thumbnailUrl: string | null; downloadUrl: string; originalFileName: string; mediaType: "image" | "video"; caption: string | null };

export default function PublicAlbumGallery({ items: initialItems, albumId, hasMore: initialHasMore }: { items: Item[]; albumId: string; hasMore: boolean }) {
  const [items, setItems] = useState(initialItems);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loadingMore, setLoadingMore] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const visible = items.map((item,index)=>({item,index})).filter(({item}) =>
    !query.trim() || (item.caption || item.originalFileName).toLowerCase().includes(query.trim().toLowerCase())
  );
  const current = active === null ? null : items[active];

  async function loadMore() {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const response = await fetch(`/api/albums/${albumId}/media?offset=${items.length}`);
      if (!response.ok) throw new Error("Could not load more memories.");
      const data: { items: Item[]; hasMore: boolean } = await response.json();
      setItems(previous => [...previous, ...data.items]);
      setHasMore(data.hasMore);
    } finally {
      setLoadingMore(false);
    }
  }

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
    {items.length > 8 ? <label className="public-gallery-search"><span>Find a memory</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search loaded memories…"/></label> : null}
    <div className="public-media-grid">
      {visible.map(({item,index})=><button className="public-media-item public-media-button" key={item.id} type="button" onClick={()=>setActive(index)} aria-label={`Open ${item.caption||item.originalFileName}`}>
        {item.mediaType==="image"?<img src={item.thumbnailUrl || item.url} alt={item.caption||item.originalFileName} loading="lazy" decoding="async"/>:<><video src={item.url} preload="none" muted aria-label={item.caption||item.originalFileName}/><span className="public-video-play"><Play size={20} fill="currentColor"/></span></>}
        {item.caption?<span className="public-media-caption">{item.caption}</span>:null}
      </button>)}
    </div>
    {!visible.length?<div className="public-empty">No memories match that search.</div>:null}
    {hasMore ? <div className="gallery-load-more"><button type="button" onClick={loadMore} disabled={loadingMore}>{loadingMore?<LoaderCircle size={17} className="spin"/>:null}{loadingMore?"Loading…":"Load more memories"}</button></div> : null}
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
        {current.mediaType==="image"?<img src={current.url} alt={current.caption||current.originalFileName} decoding="async"/>:<video src={current.url} controls autoPlay playsInline preload="auto"/>}
        <div className="memory-lightbox-caption"><span>{current.caption||current.originalFileName}</span><small>{active!+1} / {items.length}{hasMore ? " loaded" : ""}</small></div>
      </div>
      <button type="button" className="memory-lightbox-nav next" onClick={e=>{e.stopPropagation();setActive((active!+1)%items.length)}} aria-label="Next memory"><ArrowRight size={22}/></button>
    </div> : null}
  </>;
}
