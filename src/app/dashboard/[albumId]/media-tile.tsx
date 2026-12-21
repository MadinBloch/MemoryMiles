"use client";

import { useEffect, useState } from "react";
import { Film, Image as ImageIcon, LoaderCircle } from "lucide-react";

type Item = { id: string; originalFileName: string; mediaType: "image" | "video"; status: "pending" | "ready" | "failed"; caption: string | null };

export function MediaTile({ item }: { item: Item }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (item.status !== "ready") return;
    let active = true;
    fetch(`/api/media/${item.id}/view-url`)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Could not load file.");
        if (active) setUrl(result.url);
      })
      .catch((err: unknown) => { if (active) setError(err instanceof Error ? err.message : "Could not load file."); });
    return () => { active = false; };
  }, [item.id, item.status]);

  return (
    <article className="media-tile">
      <div className="media-preview">
        {url && item.mediaType === "image" ? <img src={url} alt={item.caption || item.originalFileName} loading="lazy"/> : null}
        {url && item.mediaType === "video" ? <video src={url} controls preload="metadata"/> : null}
        {!url ? <div className="media-placeholder">{error ? <span>{error}</span> : item.status === "ready" ? <LoaderCircle className="spin"/> : <span>{item.status === "pending" ? "Upload pending" : "Upload failed"}</span>}</div> : null}
        <span className="media-type">{item.mediaType === "image" ? <ImageIcon size={13}/> : <Film size={13}/>}</span>
      </div>
      <p className="media-name">{item.caption || item.originalFileName}</p>
    </article>
  );
}
