"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CloudUpload, FileImage, Film, X, CheckCircle2, AlertCircle } from "lucide-react";

type AlbumOption = { id: string; title: string };
const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,video/mp4,video/webm,video/quicktime,video/x-m4v";
const formatSize = (bytes: number) => bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

export function UploadPanel({ albums }: { albums: AlbumOption[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [albumId, setAlbumId] = useState(albums.length === 1 ? albums[0].id : "");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [optimizationMessage, setOptimizationMessage] = useState("");

  function addFiles(list: FileList | null) {
    if (!list?.length) return;
    setFiles((current) => [...current, ...Array.from(list)]);
    setMessage("");
    setFailed(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeFile(index: number) {
    setFiles((current) => current.filter((_, i) => i !== index));
  }

  async function optimizeExistingPhotos() {
    setOptimizing(true);
    setOptimizationMessage("Preparing photo optimization…");
    let offset = 0;
    let total = 0;
    let failures = 0;
    try {
      while (true) {
        const response = await fetch("/api/media/thumbnails/backfill", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ offset }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Could not optimize photos.");
        total += result.processed;
        failures += result.failed;
        offset = result.nextOffset;
        setOptimizationMessage(`Checked ${total} photos…`);
        if (result.done || result.processed === 0) break;
      }
      setOptimizationMessage(failures ? `Finished. ${total - failures} optimized; ${failures} need retry.` : `Finished. ${total} photos checked and thumbnails are ready.`);
    } catch (error) {
      setOptimizationMessage(error instanceof Error ? error.message : "Optimization failed.");
    } finally {
      setOptimizing(false);
    }
  }

  async function startUpload() {
    if (!albumId) { setMessage("Please choose an album first."); setFailed(true); return; }
    if (!files.length) { setMessage("Please select at least one photo or video."); setFailed(true); return; }
    setBusy(true); setCompleted(0); setMessage(""); setFailed(false);
    let count = 0;
    try {
      for (const file of files) {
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
        count++;
        setCompleted(count);
      }
      setMessage(`${count} file(s) uploaded successfully.`);
      setFiles([]);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed. Please try again.");
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const totalSize = files.reduce((sum, file) => sum + file.size, 0);
  const progress = files.length ? Math.round((completed / files.length) * 100) : 0;

  return (
    <div className="upload-workflow">
      <section className="upload-step">
        <div className="upload-step-heading"><span className="upload-step-number">1</span><div><h3>Choose an album</h3><p>Select where these files should be saved.</p></div></div>
        {albums.length === 1 ? <div className="upload-fixed-album">{albums[0].title} <span>Selected album</span></div> : <select className="upload-album-select" value={albumId} onChange={(e) => setAlbumId(e.target.value)} disabled={busy || albums.length === 0}>
          <option value="">Select an album</option>
          {albums.map((album) => <option key={album.id} value={album.id}>{album.title}</option>)}
        </select>}
        {!albums.length ? <p className="upload-hint">No albums found. Create an album first.</p> : null}
      </section>

      <section className="upload-step">
        <div className="upload-step-heading"><span className="upload-step-number">2</span><div><h3>Select photos and videos</h3><p>You can select multiple files at once.</p></div></div>
        <button className="upload-select-button" type="button" disabled={busy || !albums.length} onClick={() => inputRef.current?.click()}>
          <CloudUpload size={21}/><span>Choose files from device</span>
        </button>
        <input ref={inputRef} hidden type="file" multiple accept={ACCEPT} onChange={(e) => addFiles(e.target.files)}/>
        <p className="upload-hint">Supported: JPG, PNG, WEBP, GIF, HEIC, MP4, MOV and WEBM.</p>
        {files.length > 0 ? <div className="upload-selected">
          <div className="upload-selected-heading"><strong>{files.length} selected {files.length === 1 ? "file" : "files"}</strong><span>{formatSize(totalSize)} total</span></div>
          <ul>{files.map((file, index) => <li key={`${file.name}-${file.size}-${index}`}><span className="upload-file-icon">{file.type.startsWith("video/") ? <Film size={17}/> : <FileImage size={17}/>}</span><span className="upload-file-name">{file.name}<small>{formatSize(file.size)}</small></span><button type="button" className="upload-remove-file" disabled={busy} onClick={() => removeFile(index)} aria-label={`Remove ${file.name}`}><X size={16}/></button></li>)}</ul>
        </div> : <div className="upload-empty-hint"><FileImage size={19}/><Film size={19}/><span>No files selected yet</span></div>}
      </section>

      <section className="upload-step upload-final-step">
        <div className="upload-step-heading"><span className="upload-step-number">3</span><div><h3>Start upload</h3><p>Check the album and selected files, then start.</p></div></div>
        <button className="primary-button upload-start-button" type="button" disabled={busy || optimizing || !files.length || !albumId} onClick={() => void startUpload()}>
          {busy ? `Uploading ${completed} of ${files.length}…` : `Upload ${files.length ? files.length + " file(s)" : "files"}`}
        </button>
        {busy ? <div className="upload-progress-wrap"><div className="upload-progress-label"><span>Files uploaded</span><strong>{completed} / {files.length}</strong></div><div className="upload-progress-track"><span style={{ width: `${progress}%` }}/></div></div> : null}
        {message ? <p className={`upload-message ${failed ? "is-error" : "is-success"}`} role="status">{failed ? <AlertCircle size={17}/> : <CheckCircle2 size={17}/>} {message}</p> : null}
        <div className="upload-existing-optimize"><button className="upload-select-button" type="button" disabled={busy || optimizing} onClick={() => void optimizeExistingPhotos()}>{optimizing ? "Optimizing existing photos…" : "Optimize existing photos"}</button>{optimizationMessage ? <p className="upload-hint" role="status">{optimizationMessage}</p> : <p className="upload-hint">Creates WebP thumbnails for existing JPG, PNG and WebP photos. Originals stay unchanged.</p>}</div>
      </section>
    </div>
  );
}
