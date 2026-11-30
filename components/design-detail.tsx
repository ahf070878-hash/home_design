"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Bath, BedDouble, Check, ChevronLeft, ChevronRight, FileCheck2, Layers3, Ruler, WalletCards } from "lucide-react";
import { formatRupiah } from "@/lib/mock-data";
import { useMarketplaceStore } from "@/lib/store";
import { useDesigns } from "@/lib/use-designs";

type Props = { designId: string };

const deliverables = ["Gambar denah", "Tampak fasad", "Gambar kerja arsitektur", "RAB & spesifikasi BOM"];

export function DesignDetail({ designId }: Props) {
  const { designs, loading, error } = useDesigns();
  const store = useMarketplaceStore();
  const design = designs.find((item) => item.id === designId);
  const images = useMemo(() => design ? Array.from(new Set([design.image, ...(design.galleryImages ?? [])])) : [], [design]);
  const [activeImage, setActiveImage] = useState(0);

  if (loading) return <main className="shell detail-state"><p>Memuat detail desain…</p></main>;
  if (error || !design) return <main className="shell detail-state"><h1>Desain tidak ditemukan</h1><p>{error || "Desain ini mungkin sudah tidak dipublikasikan."}</p><Link className="btn btn-primary" href="/#katalog">Kembali ke katalog</Link></main>;

  const activeUrl = images[activeImage] ?? design.image;
  const choose = (adaptation = false) => {
    store.selectDesign(design.id);
    store.setCustomAdaptation(adaptation);
  };

  return <main className="detail-page">
    <div className="shell detail-breadcrumb"><Link href="/#katalog">Katalog desain</Link><span>/</span><span>{design.name}</span></div>
    <section className="shell detail-top">
      <div className="detail-gallery" aria-label={`Galeri ${design.name}`}>
        <div className="detail-main-image"><Image src={activeUrl} alt={`${design.name} · gambar ${activeImage + 1}`} fill priority sizes="(max-width: 900px) 100vw, 62vw"/>
          {images.length > 1 && <><button className="detail-image-nav previous" type="button" aria-label="Gambar sebelumnya" onClick={() => setActiveImage((current) => (current - 1 + images.length) % images.length)}><ChevronLeft/></button><button className="detail-image-nav next" type="button" aria-label="Gambar berikutnya" onClick={() => setActiveImage((current) => (current + 1) % images.length)}><ChevronRight/></button></>}
          <span className="detail-image-count">{activeImage + 1} / {images.length} gambar</span>
        </div>
        {images.length > 1 && <div className="detail-thumbnails">{images.map((image, index) => <button type="button" className={index === activeImage ? "active" : ""} onClick={() => setActiveImage(index)} key={image} aria-label={`Lihat gambar ${index + 1}`}><Image src={image} alt="" fill sizes="110px"/></button>)}</div>}
      </div>
      <aside className="detail-summary">
        <p className="eyebrow">{design.id} · Type {design.type}</p>
        <h1>{design.name}</h1>
        <p className="detail-style">{design.style} · minimum lahan {design.width} × {design.length} m</p>
        <dl className="detail-spec-grid"><div><dt><BedDouble size={18}/>Kamar tidur</dt><dd>{design.bedrooms}</dd></div><div><dt><Bath size={18}/>Kamar mandi</dt><dd>{design.bathrooms}</dd></div><div><dt><Layers3 size={18}/>Lantai</dt><dd>{design.floors}</dd></div><div><dt><Ruler size={18}/>Luas type</dt><dd>{design.type} m²</dd></div></dl>
        <div className="detail-price"><span>Paket blueprint</span><strong>{formatRupiah(design.price)}</strong><small>Estimasi RAB {formatRupiah(design.baseRab)} tidak termasuk pembayaran paket.</small></div>
        <Link className="btn btn-primary detail-cta" href="/proses/3" onClick={() => choose()}>Pilih desain ini</Link>
        <Link className="detail-adapt-link" href="/proses/3" onClick={() => choose(true)}>Butuh penyesuaian lahan? Ajukan adaptasi custom</Link>
      </aside>
    </section>

    <section className="detail-band"><div className="shell detail-overview"><div><Ruler/><span><strong>Kebutuhan lahan</strong>{design.width} × {design.length} m minimum</span></div><div><WalletCards/><span><strong>Harga paket</strong>Hanya blueprint & adaptasi opsional</span></div><div><FileCheck2/><span><strong>File pembelian</strong>Dikirim ke email & tersedia di akun</span></div></div></section>

    <section className="shell detail-content">
      <div className="detail-primary">
        <section className="detail-section"><p className="eyebrow">Denah &amp; visual</p><h2>{design.mediaPackageName || `Paket ${design.name}`}</h2><p>{design.mediaPackageCaption || "Telusuri visual fasad dan denah yang tersedia untuk menilai kecocokan desain dengan kebutuhan rumah Anda."}</p>{images.length > 1 && <div className="detail-image-grid">{images.slice(1, 5).map((image, index) => <button type="button" onClick={() => setActiveImage(index + 1)} key={image}><Image src={image} alt={`${design.name} · visual ${index + 2}`} fill sizes="(max-width: 700px) 50vw, 25vw"/></button>)}</div>}</section>
        <section className="detail-section"><p className="eyebrow">Varian yang tersedia</p><h2>Sesuaikan karakter hunian</h2><div className="detail-variant-grid"><div><h3>Varian fasad</h3>{design.facadeVariants.length ? <ul>{design.facadeVariants.map((variant) => <li key={variant}><Check size={16}/>{variant}</li>)}</ul> : <p>Varian fasad akan dikonfirmasi bersama tim desain.</p>}</div><div><h3>Varian denah</h3>{design.layoutVariants.length ? <ul>{design.layoutVariants.map((variant) => <li key={variant}><Check size={16}/>{variant}</li>)}</ul> : <p>Denah mengikuti paket desain yang dipilih.</p>}</div></div></section>
      </div>
      <aside className="detail-side"><section><p className="eyebrow">Rincian bangunan</p><h2>Spesifikasi utama</h2><dl><div><dt>Gaya arsitektur</dt><dd>{design.style}</dd></div><div><dt>Ukuran lahan minimum</dt><dd>{design.width} × {design.length} m</dd></div><div><dt>Jumlah lantai</dt><dd>{design.floors} lantai</dd></div><div><dt>Kamar tidur</dt><dd>{design.bedrooms} kamar</dd></div><div><dt>Kamar mandi</dt><dd>{design.bathrooms} kamar</dd></div></dl></section><section><p className="eyebrow">Yang Anda terima</p><h2>Isi paket</h2><ul className="detail-deliverables">{deliverables.map((item) => <li key={item}><FileCheck2 size={17}/>{item}</li>)}</ul><small>Isi final disesuaikan dengan paket yang dipilih saat checkout.</small></section></aside>
    </section>
  </main>;
}
