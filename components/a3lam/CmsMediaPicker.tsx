"use client";

/* Picker renders sanitized external provider URLs; the existing image policy uses the same bounded exception. */
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from "react";
import type { FoundationMessages } from "@/lib/i18n/messages";
import { getSafePublicImageUrl } from "@/lib/media/public";

export type CmsMediaPickerItem = { id: string; publicUrl: string; originalName: string; altText: string; mimeType: string; sizeBytes: number; width: number | null; height: number | null; license: string; sourceUrl: string | null; visibility: "public" };

type PickerCopy = Pick<FoundationMessages, "adminCmsMediaSelect" | "adminCmsMediaPicker" | "adminCmsMediaCancel" | "adminCmsMediaUseSelected" | "adminCmsNoEligibleMedia" | "adminDatabaseError" | "adminCmsMediaPrivate"> & Partial<Pick<FoundationMessages, "adminMediaUploadLibrary" | "adminMediaSelect" | "adminMediaAltText" | "adminMediaSource" | "adminMediaLicense" | "adminMediaPublic" | "adminSaved" | "adminSaving">>;

type Props = {
  copy: PickerCopy;
  canSelect: boolean;
  canUpload?: boolean;
  onSelect: (item: CmsMediaPickerItem) => void;
};

export function CmsMediaPicker({ copy, canSelect, canUpload = false, onSelect }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<CmsMediaPickerItem[]>([]);
  const [selected, setSelected] = useState<CmsMediaPickerItem | null>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [altText, setAltText] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [license, setLicense] = useState("");

  async function fetchItems() {
    setError(""); setLoading(true);
    try {
      const response = await fetch(`/api/admin/media/picker?q=${encodeURIComponent(query.slice(0, 120))}`, { cache: "no-store" });
      if (!response.ok) throw new Error(copy.adminDatabaseError);
      const body = await response.json() as { items?: CmsMediaPickerItem[] };
      setItems(body.items ?? []);
    } catch (caught) { setError(caught instanceof Error ? caught.message : copy.adminDatabaseError); }
    finally { setLoading(false); }
  }

  async function open() {
    setError(""); setUploadError(""); setSelected(null); dialogRef.current?.showModal(); await fetchItems();
  }

  function close() {
    dialogRef.current?.close(); setSelected(null); setUploadError("");
  }

  function useSelected() {
    if (!selected) return;
    onSelect(selected); close();
  }

  async function uploadLogo() {
    const file = fileInputRef.current?.files?.[0];
    setUploadError("");
    if (!file) { setUploadError(copy.adminMediaSelect!); return; }
    if (!sourceUrl.trim() || !license.trim()) { setUploadError(`${copy.adminMediaSource} و${copy.adminMediaLicense}`); return; }
    setUploading(true);
    try {
      const body = new FormData();
      body.set("file", file);
      body.set("altText", altText);
      body.set("sourceUrl", sourceUrl.trim());
      body.set("license", license.trim());
      body.set("visibility", "public");
      const response = await fetch("/api/admin/media", { method: "POST", body });
      const result = await response.json().catch(() => ({})) as { asset?: CmsMediaPickerItem; message?: string };
      if (!response.ok || !result.asset) throw new Error(result.message || copy.adminDatabaseError);
      const item = result.asset;
      setItems((current) => [item, ...current]);
      setSelected(item);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setAltText(""); setSourceUrl(""); setLicense("");
    } catch (caught) { setUploadError(caught instanceof Error ? caught.message : copy.adminDatabaseError); }
    finally { setUploading(false); }
  }

  return <>
    <button className="button button-quiet" type="button" disabled={!canSelect} onClick={() => void open()}>{copy.adminCmsMediaSelect}</button>
    <dialog ref={dialogRef} className="cms-media-picker" aria-labelledby="cms-media-picker-title" onCancel={close}>
      <div className="cms-media-picker-header"><h2 id="cms-media-picker-title">{copy.adminCmsMediaPicker}</h2><button className="button button-quiet" type="button" onClick={close}>{copy.adminCmsMediaCancel}</button></div>
      {canUpload ? <section className="cms-media-picker-upload" aria-labelledby="cms-media-picker-upload-title"><h3 id="cms-media-picker-upload-title">{copy.adminMediaUploadLibrary}</h3><p className="admin-field-hint">{copy.adminMediaPublic}</p><div className="cms-media-picker-upload-grid"><label>{copy.adminMediaSelect}<input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" /></label><label>{copy.adminMediaAltText}<input value={altText} onChange={(event) => setAltText(event.target.value)} maxLength={1000} /></label><label>{copy.adminMediaSource}<input dir="ltr" type="url" value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} required /></label><label>{copy.adminMediaLicense}<input value={license} onChange={(event) => setLicense(event.target.value)} maxLength={300} required /></label></div><button className="button button-primary" type="button" onClick={() => void uploadLogo()} disabled={uploading}>{uploading ? (copy.adminSaving ?? copy.adminMediaUploadLibrary) : copy.adminMediaUploadLibrary}</button>{uploadError ? <p className="admin-alert" role="alert">{uploadError}</p> : null}</section> : null}
      <label><span>{copy.adminCmsMediaSelect}</span><input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void fetchItems(); } }} maxLength={120} /></label>
      {loading ? <p className="admin-field-hint" role="status">…</p> : null}
      {error ? <p className="admin-alert" role="alert">{error}</p> : null}
      {!loading && items.length === 0 ? <p className="admin-empty">{copy.adminCmsNoEligibleMedia}</p> : <div className="cms-media-picker-grid">{items.map((item) => { const image = getSafePublicImageUrl(item.publicUrl); return <button key={item.id} type="button" className={`cms-media-picker-item${selected?.id === item.id ? " is-selected" : ""}`} onClick={() => setSelected(item)}>{image ? <img src={image} alt={item.altText || item.originalName} width={160} height={100} /> : null}<strong>{item.originalName}</strong><small>{item.mimeType} · {item.sizeBytes.toLocaleString()} bytes</small></button>; })}</div>}
      {selected ? <aside className="cms-media-picker-detail"><strong>{selected.originalName}</strong><span>{selected.width && selected.height ? `${selected.width}×${selected.height}` : "—"}</span><span>{selected.license || copy.adminCmsMediaPrivate}</span><button className="button button-primary" type="button" onClick={useSelected}>{copy.adminCmsMediaUseSelected}</button></aside> : null}
    </dialog>
  </>;
}
