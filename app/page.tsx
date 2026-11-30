import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Bath, BedDouble, FileStack, MoveDiagonal2, Ruler, ShieldCheck } from "lucide-react";
import { DesignGallery } from "@/components/design-gallery";
import { Footer, SiteNav } from "@/components/site-shell";

// The customer landing page changes with catalog releases. Rendering it per
// request prevents an upstream CDN from retaining an obsolete static shell.
export const dynamic = "force-dynamic";

const styleLinks = [
  { name: "Tropis", image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=82", copy: "Teduh, terbuka, dan cocok untuk iklim Indonesia." },
  { name: "Minimalis", image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=82", copy: "Ruang efisien dengan garis arsitektur yang bersih." },
  { name: "Japandi", image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=82", copy: "Hangat, tenang, dan fokus pada fungsi sehari-hari." },
  { name: "Nusantara", image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=900&q=82", copy: "Karakter lokal dengan kenyamanan masa kini." },
];

export default function HomePage() {
  return <>
    <SiteNav/>
    <main>
      <section className="catalog-hero">
        <div className="catalog-hero-media" aria-hidden="true"><Image src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=86" alt="" fill priority sizes="100vw"/></div>
        <div className="catalog-hero-shade"/>
        <div className="shell catalog-hero-content">
          <p className="eyebrow hero-kicker">Katalog paket desain rumah siap bangun</p>
          <h1>Temukan desain yang benar-benar muat di lahan Anda.</h1>
          <p>Jelajahi denah, fasad, spesifikasi, dan estimasi RAB. Masukkan ukuran lahan agar setiap desain menunjukkan kecocokan yang sebenarnya.</p>
          <form className="hero-plan-search" action="/#katalog" method="get">
            <label><MoveDiagonal2 size={20}/><span>Luas minimum<small>m²</small></span><input name="minArea" type="number" min="20" max="120" step="1" placeholder="36"/></label>
            <label><MoveDiagonal2 size={20}/><span>Luas maksimum<small>m²</small></span><input name="maxArea" type="number" min="20" max="300" step="1" placeholder="120"/></label>
            <label><BedDouble size={20}/><span>Kamar tidur</span><select name="beds" defaultValue=""><option value="">Semua</option><option value="2">2+</option><option value="3">3+</option><option value="4">4+</option><option value="5">5+</option></select></label>
            <label><Bath size={20}/><span>Kamar mandi</span><select name="baths" defaultValue=""><option value="">Semua</option><option value="1">1+</option><option value="2">2+</option><option value="3">3+</option><option value="4">4+</option></select></label>
            <button className="btn btn-primary" type="submit">Temukan desain</button>
          </form>
          <div className="hero-quick-links" aria-label="Pencarian populer"><span>Populer:</span><a href="/?q=36#katalog">Type 36</a><a href="/?style=Tropis#katalog">Rumah tropis</a><a href="/?q=2%20lantai#katalog">2 lantai</a></div>
        </div>
      </section>

      <section className="catalog-value-bar" aria-label="Keunggulan Wujud Rumah"><div className="shell value-bar-grid">
        <div><Ruler size={24}/><span><strong>Mulai dari lahan</strong>Hasil sesuai ukuran nyata</span></div>
        <div><FileStack size={24}/><span><strong>Dokumen lengkap</strong>DED, DWG, BOM, dan RAB</span></div>
        <div><BadgeCheck size={24}/><span><strong>Langkah 1–7 bebas login</strong>Pilihan tersimpan selama proses</span></div>
        <div><ShieldCheck size={24}/><span><strong>Biaya transparan</strong>Material tidak masuk checkout</span></div>
      </div></section>

      <section className="shell section style-browser" aria-labelledby="style-title">
        <div className="browse-heading"><div><p className="eyebrow">Jelajahi berdasarkan gaya</p><h2 id="style-title">Rumah untuk cara hidup Anda.</h2></div><Link className="text-link" href="#katalog">Lihat semua desain <ArrowRight size={17}/></Link></div>
        <div className="style-grid">{styleLinks.map(style => <a className="style-card" href={`/?style=${encodeURIComponent(style.name)}#katalog`} key={style.name}>
          <div className="style-card-media"><Image src={style.image} alt={`Rumah gaya ${style.name}`} fill sizes="(max-width: 700px) 50vw, 25vw"/></div>
          <div><h3>{style.name}</h3><p>{style.copy}</p><span>Jelajahi desain <ArrowRight size={15}/></span></div>
        </a>)}</div>
      </section>

      <section className="catalog-section" id="katalog"><div className="shell section">
        <div className="browse-heading catalog-heading"><div><p className="eyebrow">Katalog Wujud Rumah</p><h2>Desain rumah pilihan.</h2></div><p>Semua desain tetap ditampilkan. Jika tidak muat, Anda akan melihat kekurangan lebar atau panjang dan jalur adaptasinya.</p></div>
        <DesignGallery/>
      </div></section>

      <section className="shell section decision-section" id="cara-kerja">
        <div className="decision-copy"><p className="eyebrow">Dari pilihan menjadi bangunan</p><h2>Satu alur, tanpa biaya yang disamarkan.</h2><p>Pilih desain dan material sebagai spesifikasi. Checkout hanya mencakup paket blueprint serta adaptasi custom bila diperlukan.</p><Link className="btn btn-primary" href="/proses/2">Mulai dari ukuran lahan <ArrowRight size={18}/></Link></div>
        <ol className="decision-steps"><li><span>01</span><div><h3>Ukur dan cocokkan</h3><p>Masukkan lebar, panjang, serta lokasi pembangunan.</p></div></li><li><span>02</span><div><h3>Pilih dan bandingkan</h3><p>Tinjau maksimal tiga type, fasad, denah, dan estimasi RAB.</p></div></li><li><span>03</span><div><h3>Bayar dan bangun</h3><p>Dapatkan file kerja serta voucher QR material setelah pembayaran.</p></div></li></ol>
      </section>
    </main>
    <Footer/>
  </>;
}
