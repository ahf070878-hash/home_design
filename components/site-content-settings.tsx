"use client";

import { type FormEvent, useEffect, useState } from "react";
import { Check, LoaderCircle, RotateCcw, Save } from "lucide-react";
import { DEFAULT_SITE_CONTENT, type SiteContent } from "@/lib/site-content";
import styles from "./admin-console.module.css";

type SaveState = "idle" | "loading" | "success" | "error";

function Field({ label, value, onChange, multiline = false }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean }) {
  return <div className={styles.field}><label>{label}</label>{multiline ? <textarea rows={3} value={value} onChange={(event) => onChange(event.target.value)}/> : <input value={value} onChange={(event) => onChange(event.target.value)}/>}</div>;
}

export function SiteContentSettings() {
  const [content, setContent] = useState<SiteContent>(() => structuredClone(DEFAULT_SITE_CONTENT));
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [message, setMessage] = useState("Memuat konten customer…");

  useEffect(() => {
    fetch("/api/admin/settings/content")
      .then(async (response) => { if (!response.ok) throw new Error(); return response.json() as Promise<SiteContent>; })
      .then((value) => { setContent(value); setMessage("Konten customer aktif berhasil dimuat."); })
      .catch(() => { setSaveState("error"); setMessage("Konten gagal dimuat. Nilai bawaan ditampilkan."); });
  }, []);

  function changed() { setSaveState("idle"); }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveState("loading");
    setMessage("Menyimpan konten customer…");
    const response = await fetch("/api/admin/settings/content", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(content) });
    const payload = await response.json() as SiteContent & { error?: string };
    if (!response.ok) { setSaveState("error"); setMessage(payload.error ?? "Konten gagal disimpan."); return; }
    setContent(payload);
    setSaveState("success");
    setMessage("Konten customer sudah diperbarui dan siap tampil di halaman publik.");
  }

  return <form className={styles.formCard} onSubmit={save}>
    <header className={styles.cardHeader}><h2>Teks halaman customer</h2><p>Perubahan disimpan sebagai konfigurasi dinamis di PostgreSQL. Kosongkan tidak diperbolehkan; nilai kosong akan memakai teks bawaan.</p></header>

    <div className={styles.contentEditorGroup}><h3>Header dan navigasi</h3><div className={styles.controlGrid}>
      {([
        ["utilityTagline", "Teks baris atas"], ["searchPlaceholder", "Placeholder pencarian"], ["searchButton", "Tombol pencarian"], ["accountButton", "Tombol akun"], ["startButton", "Tombol mulai"], ["allDesigns", "Menu semua desain"], ["smallTypes", "Menu type kecil"], ["mediumTypes", "Menu type menengah"], ["largeTypes", "Menu type besar"], ["styles", "Menu gaya"], ["about", "Menu tentang"],
      ] as const).map(([key, label]) => <Field key={key} label={label} value={content.navigation[key]} onChange={(value) => { setContent((current) => ({ ...current, navigation: { ...current.navigation, [key]: value } })); changed(); }}/>)}</div></div>

    <div className={styles.contentEditorGroup}><h3>Hero utama</h3><div className={styles.controlGrid}>
      <Field label="Label hero" value={content.hero.eyebrow} onChange={(value) => { setContent((current) => ({ ...current, hero: { ...current.hero, eyebrow: value } })); changed(); }}/>
      <Field label="Judul hero" value={content.hero.title} onChange={(value) => { setContent((current) => ({ ...current, hero: { ...current.hero, title: value } })); changed(); }}/>
      <Field label="Deskripsi hero" multiline value={content.hero.description} onChange={(value) => { setContent((current) => ({ ...current, hero: { ...current.hero, description: value } })); changed(); }}/>
      <Field label="Tombol pencarian hero" value={content.hero.submitButton} onChange={(value) => { setContent((current) => ({ ...current, hero: { ...current.hero, submitButton: value } })); changed(); }}/>
      <Field label="Label pencarian populer" value={content.hero.popularLabel} onChange={(value) => { setContent((current) => ({ ...current, hero: { ...current.hero, popularLabel: value } })); changed(); }}/>
    </div></div>

    <div className={styles.contentEditorGroup}><h3>Keunggulan</h3><div className={styles.controlGrid}>{content.valuePropositions.map((item, index) => <div className={styles.nestedEditor} key={index}><strong>Keunggulan {index + 1}</strong><Field label="Judul" value={item.title} onChange={(value) => { setContent((current) => ({ ...current, valuePropositions: current.valuePropositions.map((entry, itemIndex) => itemIndex === index ? { ...entry, title: value } : entry) })); changed(); }}/><Field label="Penjelasan" value={item.description} onChange={(value) => { setContent((current) => ({ ...current, valuePropositions: current.valuePropositions.map((entry, itemIndex) => itemIndex === index ? { ...entry, description: value } : entry) })); changed(); }}/></div>)}</div></div>

    <div className={styles.contentEditorGroup}><h3>Gaya dan katalog</h3><div className={styles.controlGrid}>
      <Field label="Label bagian gaya" value={content.styleSection.eyebrow} onChange={(value) => { setContent((current) => ({ ...current, styleSection: { ...current.styleSection, eyebrow: value } })); changed(); }}/>
      <Field label="Judul bagian gaya" value={content.styleSection.title} onChange={(value) => { setContent((current) => ({ ...current, styleSection: { ...current.styleSection, title: value } })); changed(); }}/>
      <Field label="Tautan semua desain" value={content.styleSection.allDesignsLabel} onChange={(value) => { setContent((current) => ({ ...current, styleSection: { ...current.styleSection, allDesignsLabel: value } })); changed(); }}/>
      {content.styleSection.descriptions.map((description, index) => <Field key={index} label={`Deskripsi ${["Tropis", "Minimalis", "Japandi", "Nusantara"][index]}`} value={description} onChange={(value) => { setContent((current) => ({ ...current, styleSection: { ...current.styleSection, descriptions: current.styleSection.descriptions.map((entry, itemIndex) => itemIndex === index ? value : entry) } })); changed(); }}/>) }
      <Field label="Label katalog" value={content.catalog.eyebrow} onChange={(value) => { setContent((current) => ({ ...current, catalog: { ...current.catalog, eyebrow: value } })); changed(); }}/>
      <Field label="Judul katalog" value={content.catalog.title} onChange={(value) => { setContent((current) => ({ ...current, catalog: { ...current.catalog, title: value } })); changed(); }}/>
      <Field label="Penjelasan katalog" multiline value={content.catalog.description} onChange={(value) => { setContent((current) => ({ ...current, catalog: { ...current.catalog, description: value } })); changed(); }}/>
    </div></div>

    <div className={styles.contentEditorGroup}><h3>Alur dan footer</h3><div className={styles.controlGrid}>
      <Field label="Label bagian alur" value={content.decision.eyebrow} onChange={(value) => { setContent((current) => ({ ...current, decision: { ...current.decision, eyebrow: value } })); changed(); }}/>
      <Field label="Judul bagian alur" value={content.decision.title} onChange={(value) => { setContent((current) => ({ ...current, decision: { ...current.decision, title: value } })); changed(); }}/>
      <Field label="Penjelasan alur" multiline value={content.decision.description} onChange={(value) => { setContent((current) => ({ ...current, decision: { ...current.decision, description: value } })); changed(); }}/>
      <Field label="Tombol alur" value={content.decision.button} onChange={(value) => { setContent((current) => ({ ...current, decision: { ...current.decision, button: value } })); changed(); }}/>
      {content.decision.steps.map((step, index) => <div className={styles.nestedEditor} key={index}><strong>Langkah {index + 1}</strong><Field label="Judul" value={step.title} onChange={(value) => { setContent((current) => ({ ...current, decision: { ...current.decision, steps: current.decision.steps.map((entry, itemIndex) => itemIndex === index ? { ...entry, title: value } : entry) } })); changed(); }}/><Field label="Penjelasan" value={step.description} onChange={(value) => { setContent((current) => ({ ...current, decision: { ...current.decision, steps: current.decision.steps.map((entry, itemIndex) => itemIndex === index ? { ...entry, description: value } : entry) } })); changed(); }}/></div>)}
      <Field label="Slogan footer" value={content.footer.tagline} onChange={(value) => { setContent((current) => ({ ...current, footer: { ...current.footer, tagline: value } })); changed(); }}/>
      <Field label="Keterangan footer" value={content.footer.meta} onChange={(value) => { setContent((current) => ({ ...current, footer: { ...current.footer, meta: value } })); changed(); }}/>
    </div></div>

    <div className={styles.actions}><button className={styles.primaryButton} type="submit" disabled={saveState === "loading"}>{saveState === "loading" ? <LoaderCircle className={styles.spin} size={17}/> : saveState === "success" ? <Check size={17}/> : <Save size={17}/>} {saveState === "loading" ? "Menyimpan…" : saveState === "success" ? "Tersimpan" : "Simpan teks customer"}</button><button className={styles.secondaryButton} type="button" onClick={() => { setContent(structuredClone(DEFAULT_SITE_CONTENT)); setSaveState("idle"); setMessage("Teks bawaan dipulihkan di formulir. Klik Simpan untuk menerapkan."); }}><RotateCcw size={17}/>Gunakan bawaan</button></div>
    <p className={`${styles.status} ${saveState === "error" ? styles.error : saveState === "success" ? styles.success : ""}`} role="status">{message}</p>
  </form>;
}
