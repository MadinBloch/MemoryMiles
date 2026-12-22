"use client";

import { useEffect, useState } from "react";
import { Film, Image as ImageIcon, LoaderCircle, X, Trash2 } from "lucide-react";
import { deleteMedia } from "@/app/actions";

type Item = {
  id: string;
  originalFileName: string;
  mediaType: "image" | "video";
  status: "pending" | "ready" | "failed";
  caption: string | null;
};

export function MediaTile({ item }: { item: Item }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (item.status !== "ready") return;
    let active = true;
    fetch(`/api/media/${item.id}/view-url`)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Could not load file.");
        if (active) setUrl(result.url);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load file.");
      });
    return () => { active = false; };
  }, [item.id, item.status]);

  return (
    <>
      <article className="media-tile">
        <div className="media-preview">
          {url && item.mediaType === "image" ? (
            <button className="media-image-button" type="button" onClick={() => setOpen(true)} aria-label={`View ${item.originalFileName}`}>
              <img src={url} alt={item.caption || item.originalFileName} loading="lazy"/>
            </button>
          ) : null}
          {url && item.mediaType === "video" ? <video src={url} controls preload="metadata"/> : null}
          {!url ? <div className="media-placeholder">{error ? <span>{error}</span> : item.status === "ready" ? <LoaderCircle className="spin"/> : <span>{item.status === "pending" ? "Upload pending" : "Upload failed"}</span>}</div> : null}
          <span className="media-type">{item.mediaType === "image" ? <ImageIcon size={13}/> : <Film size={13}/>}</span>
        </div>
        <div className="media-tile-footer"><p className="media-name" title={item.caption || item.originalFileName}>{item.caption || item.originalFileName}</p>
          <form action={deleteMedia} onSubmit={(event) => { if (!window.confirm(`Delete "${item.originalFileName}" permanently? This cannot be undone.`)) event.preventDefault(); }}>
            <input type="hidden" name="id" value={item.id}/>
            <button className="media-delete-button" type="submit" aria-label={`Delete ${item.originalFileName}`}><Trash2 size={15}/><span>Delete</span></button>
          </form>
        </div>
      </article>
      {open && url ? (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={item.caption || item.originalFileName} onClick={() => setOpen(false)}>
          <button className="lightbox-close" type="button" aria-label="Close image" onClick={() => setOpen(false)}><X size={22}/></button>
          <img src={url} alt={item.caption || item.originalFileName} onClick={(event) => event.stopPropagation()}/>
          <p>{item.caption || item.originalFileName}</p>
        </div>
      ) : null}
    </>
  );
}
