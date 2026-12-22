"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, Trash2, CheckSquare, Square } from "lucide-react";
import { deleteMediaBulk } from "@/app/actions";
import { MediaTile } from "./media-tile";

type Item = {
  id: string;
  originalFileName: string;
  mediaType: "image" | "video";
  status: "pending" | "ready" | "failed";
  caption: string | null;
};

export function MediaGallery({ items, albumId }: { items: Item[]; albumId: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      item.originalFileName.toLowerCase().includes(needle) ||
      (item.caption ?? "").toLowerCase().includes(needle),
    );
  }, [items, query]);
  const visibleIds = filtered.map((item) => item.id);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id));

  function toggleOne(id: string, checked: boolean) {
    setSelected((current) => checked ? [...new Set([...current, id])] : current.filter((value) => value !== id));
  }

  function toggleVisible(checked: boolean) {
    setSelected((current) => checked ? [...new Set([...current, ...visibleIds])] : current.filter((id) => !visibleIds.includes(id)));
  }

  function deleteSelected() {
    if (!selected.length || busy) return;
    if (!window.confirm(`Permanently delete ${selected.length} selected file(s)? This also removes them from cloud storage and cannot be undone.`)) return;
    const data = new FormData();
    data.set("albumId", albumId);
    selected.forEach((id) => data.append("ids", id));
    setMessage("");
    startTransition(async () => {
      try {
        await deleteMediaBulk(data);
        setSelected([]);
        setMessage("Selected files deleted.");
        router.refresh();
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Could not delete selected files.");
      }
    });
  }

  return (
    <section className="admin-media-gallery">
      <label className="gallery-search">
        <Search size={16}/>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search this album…"/>
      </label>
      {filtered.length > 0 ? <div className="media-bulk-toolbar">
        <label className="media-select-all"><input type="checkbox" checked={allVisibleSelected} onChange={(event) => toggleVisible(event.target.checked)} disabled={busy}/><span>{allVisibleSelected ? "Deselect visible" : "Select all visible"}</span></label>
        <span className="media-selected-count">{selected.length} selected</span>
        <button type="button" className="media-bulk-delete" disabled={!selected.length || busy} onClick={deleteSelected}><Trash2 size={15}/>{busy ? "Deleting…" : `Delete selected (${selected.length})`}</button>
      </div> : null}
      {message ? <p className="media-bulk-message" role="status">{message}</p> : null}
      {filtered.length === 0 ? (
        <div className="empty-state">{items.length ? "No files match your search." : "This album is empty. Upload photos or videos above."}</div>
      ) : (
        <div className="media-grid">{filtered.map((item) => <div className="media-select-card" key={item.id}>
          <label className="media-item-select"><input type="checkbox" checked={selected.includes(item.id)} onChange={(event) => toggleOne(item.id, event.target.checked)} disabled={busy}/><span>Select</span></label>
          <MediaTile item={item}/>
        </div>)}</div>
      )}
    </section>
  );
}
