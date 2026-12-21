"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { MediaTile } from "./media-tile";

type Item = {
  id: string;
  originalFileName: string;
  mediaType: "image" | "video";
  status: "pending" | "ready" | "failed";
  caption: string | null;
};

export function MediaGallery({ items }: { items: Item[] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      item.originalFileName.toLowerCase().includes(needle) ||
      (item.caption ?? "").toLowerCase().includes(needle),
    );
  }, [items, query]);

  return (
    <section>
      <label className="gallery-search">
        <Search size={16}/>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search this album…"/>
      </label>
      {filtered.length === 0 ? (
        <div className="empty-state">{items.length ? "No files match your search." : "This album is empty. Upload photos or videos from the dashboard."}</div>
      ) : (
        <div className="media-grid">{filtered.map((item) => <MediaTile key={item.id} item={item}/>)}</div>
      )}
    </section>
  );
}
