import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Bath, BedDouble, FileStack, MoveDiagonal2, Ruler, ShieldCheck } from "lucide-react";
import { DesignGallery } from "@/components/design-gallery";
import { Footer, SiteNav } from "@/components/site-shell";
import { getSiteContent } from "@/lib/site-content-server";

// The customer landing page changes with catalog releases. Rendering it per
// request prevents an upstream CDN from retaining an obsolete static shell.
export const dynamic = "force-dynamic";

const styleLinks = [
  { name: "Tropis", image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=82" },
  { name: "Minimalis", image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=82" },
  { name: "Japandi", image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=82" },
  { name: "Nusantara", image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=900&q=82" },
];

const valueIcons = [Ruler, FileStack, BadgeCheck, ShieldCheck];

export default async function HomePage() {
  const content = await getSiteContent();
  return <>
    <SiteNav content={content.navigation}/>
    <main>
      <section className="catalog-hero">
        <div className="catalog-hero-media" aria-hidden="true"><Image src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=86" alt="" fill priority sizes="100vw"/></div>
        <div className="catalog-hero-shade"/>
        <div className="shell catalog-hero-content">
          <p className="eyebrow hero-kicker">{content.hero.eyebrow}</p>
          <h1>{content.hero.title}</h1>
          <p>{content.hero.description}</p>
          <form className="hero-plan-search" action="/#katalog" method="get">
            <label><MoveDiagonal2 size={20}/><span>Luas minimum<small>m²</small></span><input name="minArea" type="number" min="20" max="120" step="1" placeholder="36"/></label>
            <label><MoveDiagonal2 size={20}/><span>Luas maksimum<small>m²</small></span><input name="maxArea" type="number" min="20" max="300" step="1" placeholder="120"/></label>
            <label><BedDouble size={20}/><span>Kamar tidur</span><select name="beds" defaultValue=""><option value="">Semua</option><option value="2">2+</option><option value="3">3+</option><option value="4">4+</option><option value="5">5+</option></select></label>
            <label><Bath size={20}/><span>Kamar mandi</span><select name="baths" defaultValue=""><option value="">Semua</option><option value="1">1+</option><option value="2">2+</option><option value="3">3+</option><option value="4">4+</option></select></label>
            <button className="btn btn-primary" type="submit">{content.hero.submitButton}</button>
          </form>
          <div className="hero-quick-links" aria-label="Pencarian populer"><span>{content.hero.popularLabel}</span><a href="/?q=36#katalog">Type 36</a><a href="/?style=Tropis#katalog">Rumah tropis</a><a href="/?q=2%20lantai#katalog">2 lantai</a></div>
        </div>
      </section>

      <section className="catalog-value-bar" aria-label="Keunggulan Wujud Rumah"><div className="shell value-bar-grid">{content.valuePropositions.map((item, index) => { const Icon = valueIcons[index]; return <div key={index}><Icon size={24}/><span><strong>{item.title}</strong>{item.description}</span></div>; })}</div></section>

      <section className="shell section style-browser" aria-labelledby="style-title">
        <div className="browse-heading"><div><p className="eyebrow">{content.styleSection.eyebrow}</p><h2 id="style-title">{content.styleSection.title}</h2></div><Link className="text-link" href="#katalog">{content.styleSection.allDesignsLabel} <ArrowRight size={17}/></Link></div>
        <div className="style-grid">{styleLinks.map((style, index) => <a className="style-card" href={`/?style=${encodeURIComponent(style.name)}#katalog`} key={style.name}>
          <div className="style-card-media"><Image src={style.image} alt={`Rumah gaya ${style.name}`} fill sizes="(max-width: 700px) 50vw, 25vw"/></div>
          <div><h3>{style.name}</h3><p>{content.styleSection.descriptions[index]}</p><span>Jelajahi desain <ArrowRight size={15}/></span></div>
        </a>)}</div>
      </section>

      <section className="catalog-section" id="katalog"><div className="shell section">
        <div className="browse-heading catalog-heading"><div><p className="eyebrow">{content.catalog.eyebrow}</p><h2>{content.catalog.title}</h2></div><p>{content.catalog.description}</p></div>
        <DesignGallery/>
      </div></section>

      <section className="shell section decision-section" id="cara-kerja">
        <div className="decision-copy"><p className="eyebrow">{content.decision.eyebrow}</p><h2>{content.decision.title}</h2><p>{content.decision.description}</p><Link className="btn btn-primary" href="/proses/2">{content.decision.button} <ArrowRight size={18}/></Link></div>
        <ol className="decision-steps">{content.decision.steps.map((step, index) => <li key={index}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{step.title}</h3><p>{step.description}</p></div></li>)}</ol>
      </section>
    </main>
    <Footer content={content.footer}/>
  </>;
}
