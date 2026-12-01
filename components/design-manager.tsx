"use client";

import type { FormEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Download, Eye, EyeOff, FileImage, LoaderCircle, Pencil, Save, Trash2 } from "lucide-react";
import styles from "./admin-console.module.css";
import { DesignEditModal, type EditableDesign } from "./design-edit-modal";
import { DesignCustomerPreview } from "./design-customer-preview";
import { HomeDesignModal } from "./home-design-modal";

type AdminDesign = EditableDesign;

type MediaAsset = {
  fileName: string;
  displayName: string;
  url: string;
  kind: "image" | "video";
  uploadedAt: string;
  uploadedBy: string;
};

function formatAuditTime(value: string) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function DesignManager() {
  const [designs, setDesigns] = useState<AdminDesign[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [importing, setImporting] = useState(false);
  const [packageDesignId, setPackageDesignId] = useState("");
  const [packageName, setPackageName] = useState("");
  const [packageCaption, setPackageCaption] = useState("");
  const [packageAudience, setPackageAudience] = useState("ALL");
  const [packageFiles, setPackageFiles] = useState<File[]>([]);
  const [uploadingPackage, setUploadingPackage] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDesign, setEditingDesign] = useState<AdminDesign | null>(null);
  const [previewDesign, setPreviewDesign] = useState<AdminDesign | null>(null);
  const [actionId, setActionId] = useState("");
  const [message, setMessage] = useState("Memuat produk dan Pustaka Aset…");
  const packageInputRef = useRef<HTMLInputElement>(null);

  async function loadData() {
    return Promise.all([
      fetch("/api/admin/designs", { cache: "no-store" }).then((response) => {
        if (!response.ok) throw new Error();
        return response.json() as Promise<{ designs: AdminDesign[] }>;
      }),
      fetch("/api/admin/media", { cache: "no-store" }).then((response) => {
        if (!response.ok) throw new Error();
        return response.json() as Promise<{ assets: MediaAsset[] }>;
      }),
    ])
      .then(([designPayload, mediaPayload]) => {
        setDesigns(designPayload.designs);
        setMedia(mediaPayload.assets.filter((asset) => asset.kind === "image"));
        setSelected(Object.fromEntries(designPayload.designs.map((design) => [design.id, design.mainImageUrl])));
        setPackageDesignId((current) => current || designPayload.designs[0]?.id || "");
        setMessage(`${designPayload.designs.length} desain · ${mediaPayload.assets.filter((asset) => asset.kind === "image").length} gambar tersedia.`);
      })
      .catch(() => setMessage("Produk atau Pustaka Aset gagal dimuat."))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    void loadData();
  }, []);

  const mediaByUrl = useMemo(() => new Map(media.map((asset) => [asset.url, asset])), [media]);
  const externalImageCount = designs.filter((design) => design.mainImageUrl.startsWith("http")).length;
  const publishedCount = designs.filter((design) => design.isActive).length;
  const unpublishedCount = designs.length - publishedCount;
  const galleryImageCount = designs.reduce((total, design) => total + design.galleryImageUrls.length, 0);

  async function importCustomerImages() {
    setImporting(true);
    setMessage("Mengimpor gambar aktif customer ke Pustaka Aset…");
    const response = await fetch("/api/admin/designs/import-media", {
      method: "POST",
      headers: token ? { "x-settings-token": token } : undefined,
    });
    const payload = await response.json() as { importedImages?: number; updatedDesigns?: number; error?: string };
    if (!response.ok) {
      setMessage(payload.error ?? "Gambar customer gagal diimpor.");
      setImporting(false);
      return;
    }
    await loadData();
    setImporting(false);
    setMessage(`${payload.importedImages ?? 0} gambar masuk ke Pustaka Aset dan ${payload.updatedDesigns ?? 0} desain customer diperbarui.`);
  }

  async function saveImage(design: AdminDesign) {
    const mainImageUrl = selected[design.id];
    if (!mediaByUrl.has(mainImageUrl)) { setMessage("Pilih gambar dari Pustaka Aset terlebih dahulu."); return; }
    setSavingId(design.id);
    setMessage(`Menyimpan gambar ${design.code}…`);
    const response = await fetch("/api/admin/designs", {
      method: "PATCH",
      headers: { "content-type": "application/json", ...(token ? { "x-settings-token": token } : {}) },
      body: JSON.stringify({ id: design.id, mainImageUrl }),
    });
    const payload = await response.json() as { design?: AdminDesign; error?: string };
    if (!response.ok || !payload.design) {
      setMessage(payload.error ?? "Gambar desain gagal disimpan.");
      setSavingId("");
      return;
    }
    setDesigns((current) => current.map((item) => item.id === design.id ? payload.design! : item));
    setSavingId("");
    setMessage(`Gambar ${design.code} tersimpan dan menjadi sumber katalog customer.`);
  }

  async function togglePublish(design: AdminDesign) {
    setActionId(design.id);
    setMessage(design.isActive ? `Menarik publikasi ${design.code}…` : `Mempublikasikan ${design.code}…`);
    const response = await fetch("/api/admin/designs", {
      method: "PATCH",
      headers: { "content-type": "application/json", ...(token ? { "x-settings-token": token } : {}) },
      body: JSON.stringify({ id: design.id, isActive: !design.isActive }),
    });
    const payload = await response.json() as { design?: AdminDesign; error?: string };
    if (!response.ok || !payload.design) {
      setMessage(payload.error ?? "Status publikasi gagal diubah.");
      setActionId("");
      return;
    }
    setDesigns((current) => current.map((item) => item.id === design.id ? payload.design! : item));
    setActionId("");
    setMessage(`${design.code} ${payload.design.isActive ? "sudah dipublikasikan ke katalog customer" : "sudah ditarik dari katalog customer"}.`);
  }

  async function deleteDesign(design: AdminDesign) {
    if (!window.confirm(`Hapus desain ${design.code} · ${design.name}?\n\nAset di Pustaka Aset tidak ikut dihapus.`)) return;
    setActionId(design.id);
    setMessage(`Menghapus ${design.code}…`);
    const response = await fetch("/api/admin/designs", {
      method: "DELETE",
      headers: { "content-type": "application/json", ...(token ? { "x-settings-token": token } : {}) },
      body: JSON.stringify({ id: design.id }),
    });
    const payload = await response.json() as { deletedId?: string; error?: string };
    if (!response.ok || !payload.deletedId) {
      setMessage(payload.error ?? "Desain gagal dihapus.");
      setActionId("");
      return;
    }
    setDesigns((current) => current.filter((item) => item.id !== design.id));
    setSelected((current) => { const next = { ...current }; delete next[design.id]; return next; });
    setPackageDesignId((current) => current === design.id ? designs.find((item) => item.id !== design.id)?.id ?? "" : current);
    setActionId("");
    setMessage(`${design.code} berhasil dihapus. Aset medianya tetap tersimpan di Pustaka Aset.`);
  }

  async function uploadPackage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (packageFiles.length < 1 || packageFiles.length > 100) { setMessage("Pilih minimal 1 gambar; jumlah paket maksimal 100 gambar."); return; }
    setUploadingPackage(true);
    setMessage("Meng-upload paket arsitektur…");
    const body = new FormData();
    body.append("designId", packageDesignId);
    body.append("packageName", packageName);
    body.append("caption", packageCaption);
    body.append("audience", packageAudience);
    packageFiles.forEach((file) => body.append("files", file));
    const response = await fetch("/api/admin/designs/package", {
      method: "POST",
      headers: token ? { "x-settings-token": token } : undefined,
      body,
    });
    const payload = await response.json() as { design?: AdminDesign; uploadedImages?: number; error?: string };
    if (!response.ok || !payload.design) {
      setMessage(payload.error ?? "Paket arsitektur gagal di-upload.");
      setUploadingPackage(false);
      return;
    }
    await loadData();
    setPackageName("");
    setPackageCaption("");
    setPackageFiles([]);
    if (packageInputRef.current) packageInputRef.current.value = "";
    setUploadingPackage(false);
    setMessage(`${payload.design.code} menerima paket “${payload.design.mediaPackageName}” berisi ${payload.uploadedImages} gambar. Gambar pertama menjadi cover customer.`);
  }

  return <section className={styles.dataPanel} aria-busy={loading}>
    <div className={styles.productToolbar}>
      <div className={styles.field}>
        <label htmlFor="product-token">Token admin produksi</label>
        <input id="product-token" type="password" value={token} onChange={(event) => setToken(event.target.value)} autoComplete="off" placeholder="Kosongkan untuk pengembangan lokal"/>
      </div>
      <p className={styles.status} role="status">{message}</p>
      {externalImageCount > 0 && <button className={styles.primaryButton} type="button" disabled={importing} onClick={importCustomerImages}>
        {importing ? <LoaderCircle className={styles.spin} size={17}/> : <Download size={17}/>}
        {importing ? "Mengimpor…" : `Impor ${externalImageCount} gambar customer`}
      </button>}
      <button className={styles.primaryButton} type="button" onClick={() => setModalOpen(true)}><FileImage size={17}/>Tambah desain rumah</button>
    </div>

    {!loading && <section className={styles.productSummary} aria-label="Ringkasan produk dan desain">
      <div><FileImage size={18}/><span>Total produk</span><strong>{designs.length}</strong></div>
      <div><Eye size={18}/><span>Dipublikasikan</span><strong>{publishedCount}</strong></div>
      <div><EyeOff size={18}/><span>Belum dipublikasikan</span><strong>{unpublishedCount}</strong></div>
      <div><FileImage size={18}/><span>Total gambar paket</span><strong>{galleryImageCount}</strong></div>
    </section>}

    {modalOpen && <HomeDesignModal designs={designs} token={token} onClose={() => setModalOpen(false)} onUploaded={loadData} onMessage={setMessage}
      onRenamed={(id, name) => setDesigns((current) => current.map((design) => design.id === id ? { ...design, name } : design))}/>}
    {editingDesign && <DesignEditModal design={editingDesign} token={token} onClose={() => setEditingDesign(null)} onSaved={(updated) => { setDesigns((current) => current.map((item) => item.id === updated.id ? updated : item)); setEditingDesign(null); setMessage(`${updated.code} berhasil diperbarui.`); }}/>}
    {previewDesign && <DesignCustomerPreview design={previewDesign} onClose={() => setPreviewDesign(null)}/>}

    {false && <form className={styles.packageUploader} onSubmit={uploadPackage}>
      <div className={styles.packageHeading}><div><h2>Upload paket produk &amp; desain</h2><p>Satu paket dapat berisi jumlah gambar dinamis (minimal 1). Gambar pertama menjadi cover katalog customer.</p></div><span>{packageFiles.length} gambar</span></div>
      <div className={styles.packageFields}>
        <label><span>Produk desain</span><select value={packageDesignId} onChange={(event) => setPackageDesignId(event.target.value)}>{designs.map((design) => <option value={design.id} key={design.id}>{design.code} · Type {design.type} · {design.name}</option>)}</select></label>
        <label><span>Nama paket</span><input value={packageName} maxLength={80} onChange={(event) => setPackageName(event.target.value)} placeholder="Contoh: Paket Arsitektur Nara 2027"/></label>
        <label><span>Caption desain</span><textarea value={packageCaption} maxLength={240} onChange={(event) => setPackageCaption(event.target.value)} placeholder="Deskripsi singkat yang tampil di katalog customer" rows={2}/></label>
        <label><span>Visibilitas customer</span><select value={packageAudience} onChange={(event) => setPackageAudience(event.target.value)}><option value="ALL">Semua customer</option><option value="GUEST">Customer tanpa login</option><option value="AUTHENTICATED">Customer sudah login</option><option value="HIDDEN">Simpan, jangan tampilkan</option></select></label>
      <label className={styles.packageFileField}><span>Pilih gambar sekaligus</span><input ref={packageInputRef} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => { const files = Array.from(event.target.files ?? []); setPackageFiles(files); if (files.length > 100) setMessage("Maksimal 100 gambar dalam satu paket."); }}/></label>
      </div>
      {packageFiles.length > 0 && <ol className={styles.packageFileList}>{packageFiles.map((file, index) => <li key={`${file.name}-${index}`}><span>{index + 1}</span>{file.name}{index === 0 && <strong>Cover</strong>}</li>)}</ol>}
      <button className={styles.primaryButton} type="submit" disabled={uploadingPackage || !packageDesignId || !packageName.trim() || !packageCaption.trim() || packageFiles.length < 1 || packageFiles.length > 100}>
        {uploadingPackage ? <LoaderCircle className={styles.spin} size={17}/> : <FileImage size={17}/>}{uploadingPackage ? "Meng-upload paket…" : "Upload 1 paket"}
      </button>
    </form>}

    {loading ? <div className={styles.mediaEmpty}><LoaderCircle className={styles.spin} size={24}/><p>Memuat desain…</p></div> : <>
      {media.length === 0 && <div className={styles.productNotice}><FileImage size={20}/><span>Upload produk dan desain dilakukan melalui paket di atas. Pustaka Aset hanya untuk review dan pengelolaan file.</span></div>}
      <div className={styles.tableWrap}>
        <table className={`${styles.dataTable} ${styles.productTable}`}>
          <thead>
            <tr>
              <th scope="col">Produk</th>
              <th scope="col">Paket &amp; gambar</th>
              <th scope="col">Tanggal diunggah</th>
              <th scope="col">Gambar utama</th>
              <th scope="col">Status</th>
              <th scope="col" className={styles.actionColumn}>Aksi</th>
            </tr>
          </thead>
          <tbody>
      {designs.map((design) => {
        const selectedUrl = selected[design.id] ?? design.mainImageUrl;
        const changed = selectedUrl !== design.mainImageUrl;
        const packageAsset = mediaByUrl.get(design.galleryImageUrls[0] ?? design.mainImageUrl);
        const uploadedAt = packageAsset?.uploadedAt ?? design.createdAt;
        const uploadedBy = packageAsset?.uploadedBy ?? "Sistem / migrasi";
        return <tr key={design.id}>
          <td>
            <div className={styles.productCell}>
              <div className={styles.productThumbnail}><img src={selectedUrl} alt={`Eksterior ${design.name}`}/></div>
              <div className={styles.productIdentity}>
                <span>{design.code} · Type {design.type}</span>
                <strong>{design.name}</strong>
                <small>{design.style}</small>
              </div>
            </div>
          </td>
          <td><strong>{design.mediaPackageName ?? "Belum ada paket"}</strong><small>{design.galleryImageUrls.length} gambar</small></td>
          <td><time dateTime={uploadedAt}>{formatAuditTime(uploadedAt)}</time><small>oleh {uploadedBy}</small></td>
          <td>
            <label className={styles.productMediaField}>
              <span className={styles.visuallyHidden}>Gambar utama {design.name}</span>
              <select aria-label={`Gambar utama ${design.name}`} disabled={media.length === 0} value={mediaByUrl.has(selectedUrl) ? selectedUrl : ""} onChange={(event) => setSelected((current) => ({ ...current, [design.id]: event.target.value }))}>
                <option value="" disabled>Pilih gambar…</option>
                {media.map((asset) => <option value={asset.url} key={asset.url}>{asset.displayName}</option>)}
              </select>
            </label>
          </td>
          <td><span className={`${styles.dataBadge} ${design.isActive ? styles.badgeSuccess : styles.badgeNeutral}`}>{design.isActive ? "Aktif" : "Draft"}</span></td>
          <td>
            <div className={styles.productActions} aria-label={`Aksi ${design.name}`}>
              <button className={changed ? styles.iconPrimaryButton : styles.iconButton} type="button" title={savingId === design.id ? "Menyimpan gambar" : changed ? "Simpan gambar" : "Gambar tersimpan"} aria-label={savingId === design.id ? "Menyimpan gambar" : changed ? "Simpan gambar" : "Gambar tersimpan"} disabled={!changed || savingId === design.id || actionId === design.id} onClick={() => saveImage(design)}>
                {savingId === design.id ? <LoaderCircle className={styles.spin} size={16}/> : changed ? <Save size={16}/> : <Check size={16}/>}
              </button>
              <button className={styles.iconButton} type="button" title="Edit desain" aria-label={`Edit ${design.name}`} disabled={actionId === design.id} onClick={() => setEditingDesign(design)}><Pencil size={16}/></button>
              <button className={styles.iconButton} type="button" title="Lihat seperti customer" aria-label={`Lihat ${design.name} seperti customer`} onClick={() => setPreviewDesign(design)}><Eye size={16}/></button>
              <button className={design.isActive ? styles.iconButton : styles.iconPrimaryButton} type="button" title={design.isActive ? "Tarik publikasi" : "Publikasikan"} aria-label={`${design.isActive ? "Tarik publikasi" : "Publikasikan"} ${design.name}`} disabled={actionId === design.id} onClick={() => togglePublish(design)}>
                {actionId === design.id ? <LoaderCircle className={styles.spin} size={16}/> : design.isActive ? <EyeOff size={16}/> : <Eye size={16}/>}
              </button>
              <button className={styles.iconDangerButton} type="button" title="Hapus desain" aria-label={`Hapus ${design.name}`} disabled={actionId === design.id} onClick={() => deleteDesign(design)}><Trash2 size={16}/></button>
            </div>
          </td>
        </tr>;
      })}
          </tbody>
        </table>
      </div>
    </>}
  </section>;
}
