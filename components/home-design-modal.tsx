"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FileText, ImagePlus, Maximize2, MoveDown, MoveUp, Pencil, Plus, Save, Trash2, Upload, X } from "lucide-react";
import styles from "./home-design-modal.module.css";

type DesignOption = { id: string; code: string; name: string; type: number; style: string };
type ImageAsset = { id: string; file: File; name: string; caption: string; preview: string; cover: boolean };
type PlanAsset = { id: string; file: File; name: string; description: string; preview: string };
type PdfAsset = { id: string; file: File; name: string; type: string; description: string; access: string };

type Props = { designs: DesignOption[]; token: string; onClose: () => void; onUploaded: () => Promise<void>; onMessage: (message: string) => void; onRenamed: (id: string, name: string) => void };

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const formatRp = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

export function HomeDesignModal({ designs, token, onClose, onUploaded, onMessage, onRenamed }: Props) {
  const [designId, setDesignId] = useState(designs[0]?.id ?? "");
  const [productName, setProductName] = useState<string | null>(null);
  const [savingName, setSavingName] = useState(false);
  const [renameError, setRenameError] = useState("");
  const [renameStatus, setRenameStatus] = useState("");
  const renameButton = useRef<HTMLButtonElement>(null);
  const renameInput = useRef<HTMLInputElement>(null);
  const [packageName, setPackageName] = useState("");
  const [caption, setCaption] = useState("");
  const [audience, setAudience] = useState("ALL");
  const [images, setImages] = useState<ImageAsset[]>([]);
  const [plans, setPlans] = useState<PlanAsset[]>([]);
  const [documents, setDocuments] = useState<PdfAsset[]>([]);
  const [description, setDescription] = useState("");
  const [benefits, setBenefits] = useState([""]);
  const [normalPrice, setNormalPrice] = useState(3500000);
  const [promoPrice, setPromoPrice] = useState(2750000);
  const [publishing, setPublishing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("");
  const imageInput = useRef<HTMLInputElement>(null);
  const planInput = useRef<HTMLInputElement>(null);
  const pdfInput = useRef<HTMLInputElement>(null);
  const discount = normalPrice > 0 ? Math.max(0, ((normalPrice - promoPrice) / normalPrice) * 100) : 0;

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || savingName || event.isComposing) return;
      if (productName !== null) {
        setProductName(null);
        setRenameError("");
        renameButton.current?.focus();
      } else {
        onClose();
      }
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose, productName, savingName]);
  const selectedDesign = useMemo(() => designs.find((design) => design.id === designId), [designId, designs]);

  function cancelRename() {
    setProductName(null);
    setRenameError("");
    renameButton.current?.focus();
  }

  async function saveProductName() {
    if (!selectedDesign || productName === null || savingName) return;
    const name = productName.trim();
    if (!name) {
      setRenameError("Nama produk desain wajib diisi.");
      renameInput.current?.focus();
      return;
    }
    setSavingName(true);
    setRenameError("");
    try {
      const response = await fetch("/api/admin/designs", {
        method: "PATCH",
        headers: { "content-type": "application/json", ...(token ? { "x-settings-token": token } : {}) },
        body: JSON.stringify({ id: selectedDesign.id, name }),
      });
      const payload = await response.json() as { design?: DesignOption; error?: string };
      if (!response.ok || !payload.design) {
        setRenameError(payload.error ?? "Nama produk desain gagal disimpan.");
        return;
      }
      onRenamed(payload.design.id, payload.design.name);
      setProductName(null);
      setRenameStatus("Nama produk desain berhasil disimpan.");
    } catch {
      setRenameError("Nama produk desain gagal disimpan. Coba lagi.");
    } finally {
      setSavingName(false);
    }
  }

  function addImages(files: FileList | null) {
    if (!files) return;
    const next = Array.from(files).filter((file) => file.type.startsWith("image/")).map((file) => ({ id: uid(), file, name: file.name.replace(/\.[^.]+$/, ""), caption: "", preview: URL.createObjectURL(file), cover: false }));
    setImages((current) => current.length ? [...current, ...next] : next.map((item, index) => ({ ...item, cover: index === 0 })));
  }
  function addPlans(files: FileList | null) { if (!files) return; setPlans((current) => [...current, ...Array.from(files).filter((file) => file.type.startsWith("image/") || file.type === "application/pdf").map((file) => ({ id: uid(), file, name: file.name.replace(/\.[^.]+$/, ""), description: "", preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : "" }))]); }
  function addDocuments(files: FileList | null) { if (!files) return; setDocuments((current) => [...current, ...Array.from(files).filter((file) => file.type === "application/pdf").map((file) => ({ id: uid(), file, name: file.name.replace(/\.[^.]+$/, ""), type: "Dokumen Lainnya", description: "", access: "INTERNAL" }))]); }
  function updateImage(id: string, patch: Partial<ImageAsset>) { setImages((current) => current.map((asset) => asset.id === id ? { ...asset, ...patch } : patch.cover ? { ...asset, cover: false } : asset)); }
  function move<T extends { id: string }>(list: T[], setList: (next: T[]) => void, index: number, direction: -1 | 1) { const target = index + direction; if (target < 0 || target >= list.length) return; const next = [...list]; [next[index], next[target]] = [next[target], next[index]]; setList(next); }
  function close() { if (savingName) return; if (productName !== null || (!saved && (images.length || packageName || caption || plans.length || documents.length))) { if (!window.confirm("Perubahan belum disimpan. Tutup form?")) return; } onClose(); }
  function saveDraft() { localStorage.setItem("hunibangun-design-draft", JSON.stringify({ designId, packageName, caption, audience, description, benefits, normalPrice, promoPrice })); setSaved(true); onMessage("Draft desain tersimpan di browser ini."); }
  async function publish(event: React.FormEvent) {
    event.preventDefault(); setError("");
    if (productName !== null) {
      renameInput.current?.focus();
      setRenameError("Simpan nama produk atau batalkan edit sebelum memublikasikan paket.");
      return;
    }
    if (!designId || !packageName.trim() || !caption.trim() || images.length < 1) { setError("Pilih desain, isi nama paket, caption, dan minimal satu gambar."); return; }
    if (promoPrice > normalPrice) { setError("Harga promo tidak boleh lebih besar dari harga normal."); return; }
    setPublishing(true);
    const body = new FormData(); body.append("designId", designId); body.append("packageName", packageName.trim()); body.append("caption", caption.trim()); body.append("audience", audience); images.forEach((asset) => body.append("files", asset.file));
    const response = await fetch("/api/admin/designs/package", { method: "POST", headers: token ? { "x-settings-token": token } : undefined, body });
    const payload = await response.json() as { error?: string; uploadedImages?: number };
    if (!response.ok) { setError(payload.error ?? "Paket gagal disimpan."); setPublishing(false); return; }
    setSaved(true); await onUploaded(); setPublishing(false); onMessage(`${selectedDesign?.code ?? "Desain"} berhasil dipublikasikan dengan ${payload.uploadedImages ?? images.length} gambar.`); onClose();
  }

  return <div className={styles.backdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}><form className={styles.dialog} aria-labelledby="design-modal-title" onSubmit={publish}>
    <header className={styles.header}><div><p className={styles.eyebrow}>Produk &amp; desain</p><h2 id="design-modal-title">Tambah Desain Rumah</h2><p>Lengkapi informasi, gambar desain, denah, dokumen teknis, dan harga paket.</p></div><div className={styles.headerActions}><span className={styles.draft}>{saved ? "Tersimpan" : "Draft"}</span><button className={styles.iconButton} type="button" onClick={close} aria-label="Tutup"><X size={19}/></button></div></header>
    <div className={styles.body}>{error && <p className={styles.error} role="alert">{error}</p>}
      <section className={styles.section}><div className={styles.sectionHeader}><div><span className={styles.sectionIndex}>01 — INFORMASI DESAIN</span><h3>Identitas produk</h3></div></div><div className={styles.grid}><div className={styles.field}>
        <label htmlFor="design-select">Produk desain *</label>
        <select id="design-select" name="designId" value={designId} disabled={productName !== null} onChange={(event) => {
          setDesignId(event.target.value);
          setRenameStatus("");
        }} required>
          {designs.map((design) => <option key={design.id} value={design.id}>{design.code} · Type {design.type} · {design.name}</option>)}
        </select>
        <button ref={renameButton} className={`${styles.button} ${styles.renameButton}`} type="button"
          disabled={!selectedDesign || publishing || savingName} aria-expanded={productName !== null}
          aria-controls={productName !== null ? "rename-product" : undefined}
          onClick={() => {
            if (productName !== null) cancelRename();
            else if (selectedDesign) {
              setRenameStatus("");
              setProductName(selectedDesign.name);
            }
          }}>
          <Pencil size={15}/> {productName === null ? "Edit nama produk" : "Batal edit nama"}
        </button>
        {productName !== null && <div className={styles.field} id="rename-product">
          <label htmlFor="product-design-name">Nama produk desain baru</label>
          <input id="product-design-name" className={styles.renameInput} ref={renameInput} value={productName} maxLength={100} autoFocus
            readOnly={savingName} aria-invalid={renameError ? true : undefined}
            aria-describedby={renameError ? "rename-error" : undefined}
            onChange={(event) => {
              setProductName(event.target.value);
              setRenameError("");
            }}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
              void saveProductName();
            }}/>
          {renameError && <p className={styles.error} id="rename-error" role="alert">{renameError}</p>}
          <button className={`${styles.button} ${styles.primary} ${styles.renameButton}`} type="button" disabled={savingName} onClick={saveProductName}>
            {savingName ? "Menyimpan nama…" : "Simpan nama"}
          </button>
        </div>}
        <small className={styles.helper} role="status">{renameStatus}</small>
      </div><div className={styles.field}><label htmlFor="package-name">Nama desain/paket *</label><input id="package-name" name="packageName" value={packageName} onChange={(e) => setPackageName(e.target.value)} maxLength={80} required placeholder="Contoh: Paket The Serene House" /></div><div className={styles.field}><label htmlFor="style">Gaya arsitektur</label><select id="style" name="style" defaultValue={selectedDesign?.style}><option>Modern Minimalist</option><option>Modern Tropical</option><option>Industrial</option><option>Scandinavian</option><option>Japandi</option><option>Contemporary</option><option>Classic</option><option>Mediterranean</option><option>Custom</option></select></div><div className={styles.field}><label htmlFor="land-width">Lebar tanah (m)</label><input id="land-width" name="landWidth" type="number" min="1" step="0.1" placeholder="6" /></div><div className={styles.field}><label htmlFor="land-length">Panjang tanah (m)</label><input id="land-length" name="landLength" type="number" min="1" step="0.1" placeholder="12" /></div><div className={styles.field}><label htmlFor="building-area">Luas bangunan (m²)</label><input id="building-area" name="buildingArea" type="number" min="1" placeholder="96" /></div><div className={styles.field}><label htmlFor="floor-count">Jumlah lantai</label><input id="floor-count" name="floors" type="number" min="1" placeholder="1" /></div><div className={styles.field}><label htmlFor="bedrooms">Jumlah kamar tidur</label><input id="bedrooms" name="bedrooms" type="number" min="0" placeholder="3" /></div><div className={styles.field}><label htmlFor="bathrooms">Jumlah kamar mandi</label><input id="bathrooms" name="bathrooms" type="number" min="0" placeholder="2" /></div></div></section>
      <section className={styles.section}><div className={styles.sectionHeader}><div><span className={styles.sectionIndex}>02 — GALERI GAMBAR DESAIN</span><h3>Gambar paket · {images.length} gambar</h3><p>Nama gambar dapat disesuaikan dengan pola kode seperti T01, D01, I01.</p></div></div><div className={styles.upload}><input ref={imageInput} id="design-images" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={(e) => addImages(e.target.files)} /><label htmlFor="design-images"><ImagePlus size={24}/><span>Tarik dan lepas gambar desain di sini atau klik untuk memilih file.</span><small>JPG, JPEG, PNG, WEBP · jumlah dinamis</small></label></div><div className={styles.assetGrid}>{images.map((asset, index) => <article className={styles.assetCard} key={asset.id}><img className={styles.thumb} src={asset.preview} alt={asset.name}/><div className={styles.assetInfo}><input aria-label={`Nama gambar ${index + 1}`} value={asset.name} onChange={(e) => updateImage(asset.id, { name: e.target.value })} required/><input aria-label={`Caption gambar ${index + 1}`} value={asset.caption} onChange={(e) => updateImage(asset.id, { caption: e.target.value })} placeholder="Caption opsional"/><span className={styles.assetMeta}>{asset.file.name} · {Math.ceil(asset.file.size / 1024)} KB</span><div className={styles.assetActions}><button type="button" onClick={() => move(images, setImages, index, -1)} aria-label="Naik"><MoveUp size={13}/></button><button type="button" onClick={() => move(images, setImages, index, 1)} aria-label="Turun"><MoveDown size={13}/></button><button type="button" onClick={() => setPreview(asset.preview)} aria-label="Preview"><Maximize2 size={13}/></button><button type="button" className={styles.danger} onClick={() => setImages((current) => current.filter((item) => item.id !== asset.id))} aria-label="Hapus"><Trash2 size={13}/></button>{asset.cover ? <span className={styles.cover}>Cover customer</span> : <button type="button" onClick={() => updateImage(asset.id, { cover: true })}>Jadikan cover</button>}</div></div></article>)}</div><button className={styles.addButton} type="button" onClick={() => imageInput.current?.click()}><Plus size={16}/>Tambah Gambar Desain</button></section>
      <section className={styles.section}><div className={styles.sectionHeader}><div><span className={styles.sectionIndex}>03 — DENAH BANGUNAN</span><h3>Denah dinamis · {plans.length} file</h3></div></div><div className={styles.upload}><input ref={planInput} id="floor-plans" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple onChange={(e) => addPlans(e.target.files)} /><label htmlFor="floor-plans"><Upload size={22}/><span>Upload denah atau site plan</span><small>JPG, PNG, WEBP, PDF</small></label></div>{plans.map((plan, index) => <div className={styles.assetCard} key={plan.id} style={{ marginTop: 10, gridTemplateColumns: plan.preview ? "96px 1fr" : "1fr" }}>{plan.preview ? <img className={styles.thumb} src={plan.preview} alt={plan.name}/> : <FileText size={42}/>}<div className={styles.assetInfo}><input aria-label={`Nama denah ${index + 1}`} value={plan.name} onChange={(e) => setPlans((current) => current.map((item) => item.id === plan.id ? { ...item, name: e.target.value } : item))}/><input aria-label={`Keterangan denah ${index + 1}`} value={plan.description} onChange={(e) => setPlans((current) => current.map((item) => item.id === plan.id ? { ...item, description: e.target.value } : item))} placeholder="Keterangan denah"/><span className={styles.assetMeta}>{plan.file.name}</span><div className={styles.assetActions}><button type="button" onClick={() => move(plans, setPlans, index, -1)}><MoveUp size={13}/></button><button type="button" onClick={() => move(plans, setPlans, index, 1)}><MoveDown size={13}/></button><button type="button" className={styles.danger} onClick={() => setPlans((current) => current.filter((item) => item.id !== plan.id))}><Trash2 size={13}/></button></div></div></div>)}<button className={styles.addButton} type="button" onClick={() => planInput.current?.click()}><Plus size={16}/>Tambah Denah</button></section>
      <section className={styles.section}><div className={styles.sectionHeader}><div><span className={styles.sectionIndex}>04 — ARB DETAIL &amp; DOKUMEN TEKNIS</span><h3>Dokumen PDF · {documents.length} file</h3></div></div><div className={styles.upload}><input ref={pdfInput} id="technical-documents" type="file" accept="application/pdf" multiple onChange={(e) => addDocuments(e.target.files)} /><label htmlFor="technical-documents"><FileText size={22}/><span>Upload dokumen teknis PDF</span><small>ARB, gambar kerja, struktur, RAB, dan lainnya</small></label></div>{documents.map((doc, index) => <div className={styles.assetCard} key={doc.id} style={{ marginTop: 10, gridTemplateColumns: "1fr" }}><div className={styles.assetInfo}><strong>{doc.file.name}</strong><input aria-label={`Nama dokumen ${index + 1}`} value={doc.name} onChange={(e) => setDocuments((current) => current.map((item) => item.id === doc.id ? { ...item, name: e.target.value } : item))}/><select aria-label={`Jenis dokumen ${index + 1}`} value={doc.type} onChange={(e) => setDocuments((current) => current.map((item) => item.id === doc.id ? { ...item, type: e.target.value } : item))}><option>ARB Detail</option><option>Gambar Kerja Arsitektur</option><option>Detail Struktur</option><option>Rencana Anggaran Biaya (RAB)</option><option>Spesifikasi Material</option><option>Dokumen Lainnya</option></select><select aria-label={`Akses dokumen ${index + 1}`} value={doc.access} onChange={(e) => setDocuments((current) => current.map((item) => item.id === doc.id ? { ...item, access: e.target.value } : item))}><option value="PUBLIC">Public Preview</option><option value="BUYER">Hanya untuk Pembeli</option><option value="INTERNAL">Internal Admin</option></select><div className={styles.assetActions}><button type="button" onClick={() => window.open(URL.createObjectURL(doc.file), "_blank", "noopener,noreferrer")}>Preview PDF</button><button type="button" className={styles.danger} onClick={() => setDocuments((current) => current.filter((item) => item.id !== doc.id))}><Trash2 size={13}/>Hapus</button></div></div></div>)}<button className={styles.addButton} type="button" onClick={() => pdfInput.current?.click()}><Plus size={16}/>Tambah Dokumen PDF</button></section>
      <section className={styles.section}><div className={styles.sectionHeader}><div><span className={styles.sectionIndex}>05 — CAPTION &amp; DESKRIPSI</span><h3>Cerita desain</h3></div></div><div className={styles.grid}><div className={styles.field}><label htmlFor="caption">Caption singkat * ({caption.length}/240)</label><textarea id="caption" name="caption" maxLength={240} value={caption} onChange={(e) => setCaption(e.target.value)} required placeholder="Hunian tropis modern dengan pencahayaan alami..." /></div><div className={styles.field}><label htmlFor="description">Deskripsi lengkap</label><textarea id="description" name="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Masukkan deskripsi lengkap desain rumah..." /></div><div className={styles.field}><span>Keunggulan desain</span>{benefits.map((benefit, index) => <div key={index} style={{ display: "flex", gap: 6 }}><input aria-label={`Keunggulan ${index + 1}`} value={benefit} onChange={(e) => setBenefits((current) => current.map((item, i) => i === index ? e.target.value : item))} placeholder="Contoh: Sirkulasi udara silang"/><button className={styles.iconButton} type="button" onClick={() => setBenefits((current) => current.filter((_, i) => i !== index))} aria-label="Hapus keunggulan"><Trash2 size={14}/></button></div>)}<button className={styles.addButton} type="button" onClick={() => setBenefits((current) => [...current, ""])}><Plus size={14}/>Tambah keunggulan</button></div></div></section>
      <section className={styles.section}><div className={styles.sectionHeader}><div><span className={styles.sectionIndex}>06 — HARGA PAKET DESAIN</span><h3>Harga dan publikasi</h3></div></div><div className={styles.price}><div className={styles.field}><label htmlFor="normal-price">Harga normal (Rp)</label><input id="normal-price" type="number" min="0" value={normalPrice} onChange={(e) => setNormalPrice(Number(e.target.value))}/></div><div className={styles.field}><label htmlFor="promo-price">Harga promo (Rp)</label><input id="promo-price" type="number" min="0" value={promoPrice} onChange={(e) => setPromoPrice(Number(e.target.value))}/></div><div className={styles.field}><label htmlFor="audience">Tampilan desain untuk customer</label><select id="audience" value={audience} onChange={(e) => setAudience(e.target.value)}><option value="ALL">View general visitor · semua pengunjung</option><option value="AUTHENTICATED">View login user · customer yang masuk</option><option value="PAID">View &amp; download paid design · pembeli paket</option><option value="GUEST">View visitor tanpa login saja</option><option value="HIDDEN">Internal Admin · tidak tampil di customer</option></select><small className={styles.helper}>Pilihan “paid design” menyimpan gambar sebagai aset privat; akses pembeli diberikan melalui paket terbit.</small></div></div><div className={styles.summary}><span>Harga jual akhir</span><strong>{formatRp(promoPrice)}</strong><span>Hemat {formatRp(Math.max(0, normalPrice - promoPrice))} · Diskon {discount.toFixed(2).replace(".", ",")}%</span></div></section>
    </div><footer className={styles.footer}><span className={styles.notice}>{images.length + plans.length + documents.length} aset · perubahan belum tersimpan otomatis</span><div className={styles.footerActions}><button className={styles.button} type="button" onClick={close}>Batal</button><button className={styles.button} type="button" onClick={() => images[0] && setPreview(images.find((item) => item.cover)?.preview ?? images[0].preview)}><Maximize2 size={15}/>Preview</button><button className={styles.button} type="button" onClick={saveDraft}><Save size={15}/>Simpan Draft</button><button className={`${styles.button} ${styles.primary}`} type="submit" disabled={publishing}><Upload size={15}/>{publishing ? "Menyimpan…" : "Publikasikan Desain"}</button></div></footer>
    {preview && <div className={styles.backdrop} role="dialog" aria-label="Preview gambar" onClick={() => setPreview("")}><img src={preview} alt="Preview desain" style={{ maxWidth: "90vw", maxHeight: "85vh", borderRadius: 12 }}/></div>}
  </form></div>;
}
