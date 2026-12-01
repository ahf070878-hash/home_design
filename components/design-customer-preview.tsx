"use client";

import { useEffect, useMemo, useState } from "react";
import { Bath, BedDouble, ChevronLeft, ChevronRight, FileCheck2, Layers3, Ruler, X } from "lucide-react";
import { formatRupiah } from "@/lib/mock-data";
import type { EditableDesign } from "./design-edit-modal";
import styles from "./admin-console.module.css";

type Props = { design: EditableDesign; onClose: () => void };

const deliverables = ["Gambar denah", "Tampak fasad", "Gambar kerja arsitektur", "RAB & spesifikasi BOM"];

export function DesignCustomerPreview({ design, onClose }: Props) {
  const images = useMemo(() => Array.from(new Set([design.mainImageUrl, ...design.galleryImageUrls].filter(Boolean))), [design]);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const activeUrl = images[activeImage] ?? design.mainImageUrl;
  const changeImage = (direction: number) => setActiveImage((current) => (current + direction + images.length) % images.length);

  return <div className={styles.customerPreviewBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className={styles.customerPreviewModal} role="dialog" aria-modal="true" aria-labelledby="customer-preview-title">
      <header className={styles.customerPreviewHeader}><div><span>Pratinjau customer</span><strong>Halaman detail produk</strong></div><button className={styles.compactButton} type="button" onClick={onClose} aria-label="Tutup pratinjau"><X size={16}/><span>Tutup</span></button></header>
      <div className={styles.customerPreviewBody}>
        <section className={styles.customerPreviewTop}>
          <div className={styles.customerPreviewGallery}>
            <div className={styles.customerPreviewImage}>
              {activeUrl ? <img src={activeUrl} alt={`${design.name} · gambar ${activeImage + 1}`}/> : <span>Belum ada gambar desain</span>}
              {images.length > 1 && <><button className={styles.customerPreviewPrevious} type="button" onClick={() => changeImage(-1)} aria-label="Gambar sebelumnya"><ChevronLeft size={20}/></button><button className={styles.customerPreviewNext} type="button" onClick={() => changeImage(1)} aria-label="Gambar berikutnya"><ChevronRight size={20}/></button></>}
              <span className={styles.customerPreviewCount}>{activeImage + 1} / {images.length || 1} gambar</span>
            </div>
            {images.length > 1 && <div className={styles.customerPreviewThumbs}>{images.map((image, index) => <button className={activeImage === index ? styles.customerPreviewThumbActive : ""} type="button" onClick={() => setActiveImage(index)} aria-label={`Lihat gambar ${index + 1}`} key={image}><img src={image} alt=""/></button>)}</div>}
          </div>
          <aside className={styles.customerPreviewSummary}>
            <p>{design.code} · Type {design.type}</p><h2 id="customer-preview-title">{design.name}</h2><span>{design.style} · minimum lahan {design.minLandWidthM} × {design.minLandLengthM} m</span>
            <dl className={styles.customerPreviewSpecs}><div><dt><BedDouble size={16}/>Kamar tidur</dt><dd>{design.bedrooms}</dd></div><div><dt><Bath size={16}/>Kamar mandi</dt><dd>{design.bathrooms}</dd></div><div><dt><Layers3 size={16}/>Lantai</dt><dd>{design.floors}</dd></div><div><dt><Ruler size={16}/>Luas type</dt><dd>{design.type} m²</dd></div></dl>
            <div className={styles.customerPreviewPrice}><span>Paket blueprint</span><strong>{formatRupiah(design.blueprintPrice)}</strong><small>Estimasi RAB {formatRupiah(design.baseRab)} tidak termasuk pembayaran paket.</small></div>
            <button className={styles.customerPreviewCta} type="button">Pilih desain ini</button>
          </aside>
        </section>
        <section className={styles.customerPreviewContent}><div><p>Denah &amp; visual</p><h3>{design.mediaPackageName || `Paket ${design.name}`}</h3><span>{design.mediaPackageCaption || "Telusuri visual fasad dan denah yang tersedia untuk menilai kecocokan desain dengan kebutuhan rumah Anda."}</span></div><div><p>Yang Anda terima</p><h3>Isi paket</h3><ul>{deliverables.map((item) => <li key={item}><FileCheck2 size={16}/>{item}</li>)}</ul></div></section>
      </div>
    </section>
  </div>;
}
