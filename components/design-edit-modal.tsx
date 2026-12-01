"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, Save, X } from "lucide-react";
import styles from "./home-design-modal.module.css";

export type EditableDesign = {
  id: string;
  code: string;
  name: string;
  type: number;
  style: string;
  minLandWidthM: number;
  minLandLengthM: number;
  floors: number;
  bedrooms: number;
  bathrooms: number;
  blueprintPrice: number;
  baseRab: number;
  mainImageUrl: string;
  mediaPackageName: string | null;
  mediaPackageCaption: string | null;
  galleryImageUrls: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

type Props = { design: EditableDesign; token: string; onClose: () => void; onSaved: (design: EditableDesign) => void };

export function DesignEditModal({ design, token, onClose, onSaved }: Props) {
  const [form, setForm] = useState({
    code: design.code, name: design.name, type: design.type, style: design.style,
    minLandWidthM: design.minLandWidthM, minLandLengthM: design.minLandLengthM,
    floors: design.floors, bedrooms: design.bedrooms, bathrooms: design.bathrooms,
    blueprintPrice: design.blueprintPrice, baseRab: design.baseRab,
    mediaPackageName: design.mediaPackageName ?? "", mediaPackageCaption: design.mediaPackageCaption ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const handler = (event: KeyboardEvent) => { if (event.key === "Escape" && !saving) onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, saving]);

  function setText(field: "code" | "name" | "style" | "mediaPackageName" | "mediaPackageCaption", value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function setNumber(field: "type" | "minLandWidthM" | "minLandLengthM" | "floors" | "bedrooms" | "bathrooms" | "blueprintPrice" | "baseRab", value: string) {
    setForm((current) => ({ ...current, [field]: Number(value) }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const response = await fetch("/api/admin/designs", {
      method: "PATCH",
      headers: { "content-type": "application/json", ...(token ? { "x-settings-token": token } : {}) },
      body: JSON.stringify({ id: design.id, ...form }),
    });
    const payload = await response.json() as { design?: EditableDesign; error?: string };
    if (!response.ok || !payload.design) {
      setError(payload.error ?? "Perubahan desain gagal disimpan.");
      setSaving(false);
      return;
    }
    onSaved(payload.design);
  }

  return <div className={styles.backdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose(); }}>
    <form className={styles.dialog} aria-labelledby="edit-design-title" onSubmit={submit}>
      <header className={styles.header}>
        <div><p className={styles.eyebrow}>Produk &amp; desain</p><h2 id="edit-design-title">Edit Desain Rumah</h2><p>Perbarui identitas, kebutuhan lahan, spesifikasi, dan harga desain.</p></div>
        <button className={styles.iconButton} type="button" onClick={onClose} disabled={saving} aria-label="Tutup"><X size={19}/></button>
      </header>
      <div className={`${styles.body} ${styles.editorBody}`}>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.editorFields}>
        <section className={styles.section}>
          <div className={styles.sectionHeader}><div><span className={styles.sectionIndex}>01 — IDENTITAS</span><h3>Informasi desain</h3></div></div>
          <div className={styles.grid}>
            <div className={styles.field}><label htmlFor="edit-code">Kode desain *</label><input id="edit-code" value={form.code} maxLength={40} onChange={(event) => setText("code", event.target.value)} required/></div>
            <div className={styles.field}><label htmlFor="edit-name">Nama desain *</label><input id="edit-name" value={form.name} maxLength={100} onChange={(event) => setText("name", event.target.value)} required/></div>
            <div className={styles.field}><label htmlFor="edit-style">Gaya arsitektur *</label><input id="edit-style" value={form.style} maxLength={80} onChange={(event) => setText("style", event.target.value)} required/></div>
            <div className={styles.field}><label htmlFor="edit-type">Luas type (m²) *</label><input id="edit-type" type="number" min="1" step="1" value={form.type} onChange={(event) => setNumber("type", event.target.value)} required/></div>
            <div className={styles.field}><label htmlFor="edit-width">Lebar lahan minimum (m) *</label><input id="edit-width" type="number" min="1" step="0.1" value={form.minLandWidthM} onChange={(event) => setNumber("minLandWidthM", event.target.value)} required/></div>
            <div className={styles.field}><label htmlFor="edit-length">Panjang lahan minimum (m) *</label><input id="edit-length" type="number" min="1" step="0.1" value={form.minLandLengthM} onChange={(event) => setNumber("minLandLengthM", event.target.value)} required/></div>
          </div>
        </section>
        <section className={styles.section}>
          <div className={styles.sectionHeader}><div><span className={styles.sectionIndex}>02 — SPESIFIKASI &amp; PAKET</span><h3>Ringkasan yang tampil ke customer</h3><p>Luas type, kebutuhan lahan, kamar, harga blueprint, dan RAB tampil di halaman detail.</p></div></div>
          <div className={styles.grid}>
            <div className={styles.field}><label htmlFor="edit-floors">Jumlah lantai *</label><input id="edit-floors" type="number" min="1" step="1" value={form.floors} onChange={(event) => setNumber("floors", event.target.value)} required/></div>
            <div className={styles.field}><label htmlFor="edit-bedrooms">Kamar tidur *</label><input id="edit-bedrooms" type="number" min="0" step="1" value={form.bedrooms} onChange={(event) => setNumber("bedrooms", event.target.value)} required/></div>
            <div className={styles.field}><label htmlFor="edit-bathrooms">Kamar mandi *</label><input id="edit-bathrooms" type="number" min="0" step="1" value={form.bathrooms} onChange={(event) => setNumber("bathrooms", event.target.value)} required/></div>
            <div className={styles.field}><label htmlFor="edit-price">Harga blueprint (Rp) *</label><input id="edit-price" type="number" min="0" step="1000" value={form.blueprintPrice} onChange={(event) => setNumber("blueprintPrice", event.target.value)} required/></div>
            <div className={styles.field}><label htmlFor="edit-rab">Estimasi RAB dasar (Rp) *</label><input id="edit-rab" type="number" min="0" step="1000" value={form.baseRab} onChange={(event) => setNumber("baseRab", event.target.value)} required/></div>
          </div>
        </section>
        <section className={styles.section}>
          <div className={styles.sectionHeader}><div><span className={styles.sectionIndex}>03 — GALERI &amp; NARASI</span><h3>Judul bagian visual customer</h3><p>Gambar paket diatur melalui Tambah desain rumah.</p></div></div>
          <div className={styles.grid}>
            <div className={styles.field}><label htmlFor="edit-package">Nama paket</label><input id="edit-package" value={form.mediaPackageName} maxLength={80} onChange={(event) => setText("mediaPackageName", event.target.value)}/></div>
            <div className={styles.field}><label htmlFor="edit-caption">Caption paket</label><textarea id="edit-caption" value={form.mediaPackageCaption} maxLength={240} onChange={(event) => setText("mediaPackageCaption", event.target.value)}/></div>
          </div>
        </section>
        </div>
        <aside className={styles.customerPreview} aria-label="Pratinjau detail customer">
          <p className={styles.sectionIndex}>PRATINJAU CUSTOMER</p>
          <div className={styles.previewImage}>{design.mainImageUrl ? <img src={design.mainImageUrl} alt="Pratinjau desain"/> : <span>Belum ada cover</span>}</div>
          <p className={styles.previewCode}>{form.code} · Type {form.type}</p><h3>{form.name || "Nama desain"}</h3><p>{form.style || "Gaya arsitektur"} · lahan {form.minLandWidthM} × {form.minLandLengthM} m</p>
          <dl><div><dt>Kamar</dt><dd>{form.bedrooms}</dd></div><div><dt>Mandi</dt><dd>{form.bathrooms}</dd></div><div><dt>Lantai</dt><dd>{form.floors}</dd></div></dl>
          <strong>Rp{new Intl.NumberFormat("id-ID").format(form.blueprintPrice)}</strong><small>{form.mediaPackageName || "Nama paket galeri"}</small>
        </aside>
      </div>
      <footer className={styles.footer}><span className={styles.notice}>Status publikasi diatur dari daftar desain.</span><div className={styles.footerActions}><button className={styles.button} type="button" onClick={onClose} disabled={saving}>Batal</button><button className={`${styles.button} ${styles.primary}`} type="submit" disabled={saving}>{saving ? <LoaderCircle size={15}/> : <Save size={15}/>} {saving ? "Menyimpan…" : "Simpan perubahan"}</button></div></footer>
    </form>
  </div>;
}
