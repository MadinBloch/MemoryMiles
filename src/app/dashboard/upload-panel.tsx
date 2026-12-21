"use client";

import { useRef, useState } from "react";
import { CloudUpload, FileImage, Film } from "lucide-react";

type AlbumOption = { id: string; title: string };

export function UploadPanel({ albums }: { albums: AlbumOption[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [albumId, setAlbumId] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    if (!albumId) { setMessage("Select an album first."); return; }
    setBusy(true); setMessage("");
    let completed = 0;
    try {
      for (const file of Array.from(files)) {
        const intentResponse = await fetch("/api/media/upload-url", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ albumId, fileName: file.name, mimeType: file.type, sizeBytes: file.size }),
        });
        const intent = await intentResponse.json();
        if (!intentResponse.ok) throw new Error(intent.error ?? `Could not prepare ${file.name}`);
        const putResponse = await fetch(intent.uploadUrl, {
          method: "PUT", headers: { "Content-Type": file.type }, body: file,
        });
        if (!putResponse.ok) throw new Error(`Upload failed for ${file.name}`);
        const completeResponse = await fetch("/api/media/complete", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mediaId: intent.mediaId }),
        });
        if (!completeResponse.ok) {
          const result = await completeResponse.json();
          throw new Error(result.error ?? `Could not finish ${file.name}`);
        }
        completed++;
      }
      setMessage(`${completed} file(s) uploaded successfully.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="upload-card">
      <label>Choose album<select value={albumId} onChange={(e)=>setAlbumId(e.target.value)}><option value="">Select album</option>{albums.map((a)=><option key={a.id} value={a.id}>{a.title}</option>)}</select></label>
      <button className="drop-zone" type="button" disabled={busy || albums.length === 0} onClick={()=>inputRef.current?.click()}>
        <CloudUpload size={30}/>
        <strong>{busy ? "Uploading files…" : "Choose photos or videos"}</strong>
        <span>Images and videos · Maximum file size set in environment</span>
        <div className="upload-types"><span><FileImage size={15}/> Photos</span><span><Film size={15}/> Videos</span></div>
      </button>
      <input ref={inputRef} hidden type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,video/mp4,video/webm,video/quicktime,video/x-m4v" onChange={(e)=>void upload(e.target.files)}/>
      {message ? <p className="upload-message" role="status">{message}</p> : null}
    </div>
  );
}
