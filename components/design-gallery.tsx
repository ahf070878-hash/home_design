"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpDown, Bath, BedDouble, Check, Layers3, Ruler, Search, SlidersHorizontal, TriangleAlert } from "lucide-react";
import { cities, fitReason, formatRupiah } from "@/lib/mock-data";
import { useMarketplaceStore } from "@/lib/store";
import { useDesigns } from "@/lib/use-designs";

type SortKey = "recommended" | "smallest" | "largest" | "price";

export function DesignGallery({ compact=false }: { compact?:boolean }) {
  const store = useMarketplaceStore();
  const { designs, loading, error } = useDesigns();
  const [width,setWidth]=useState(store.landWidth); const [length,setLength]=useState(store.landLength); const [city,setCity]=useState(store.city);
  const [query,setQuery]=useState(""); const [style,setStyle]=useState("Semua gaya"); const [sort,setSort]=useState<SortKey>("recommended");
  const [minArea,setMinArea]=useState(0); const [maxArea,setMaxArea]=useState(0); const [beds,setBeds]=useState(0); const [baths,setBaths]=useState(0);

  useEffect(()=>{const params=new URLSearchParams(window.location.search);setQuery(params.get("q") ?? "");setStyle(params.get("style") ?? "Semua gaya");setMinArea(Number(params.get("minArea"))||0);setMaxArea(Number(params.get("maxArea"))||0);setBeds(Number(params.get("beds"))||0);setBaths(Number(params.get("baths"))||0);},[]);
  const styles=useMemo(()=>["Semua gaya",...Array.from(new Set(designs.map(d=>d.style))).sort()], [designs]);
  const visible=useMemo(()=>{
    const normalized=query.trim().toLocaleLowerCase("id-ID");
    const result=designs.filter(d=>{const haystack=`${d.id} ${d.name} ${d.type} ${d.style} ${d.floors} lantai ${d.bedrooms} kamar`.toLocaleLowerCase("id-ID");return (!normalized||haystack.includes(normalized))&&(style==="Semua gaya"||d.style===style)&&(!minArea||d.type>=minArea)&&(!maxArea||d.type<=maxArea)&&(!beds||d.bedrooms>=beds)&&(!baths||d.bathrooms>=baths);});
    result.sort((a,b)=>sort==="smallest"?a.type-b.type:sort==="largest"?b.type-a.type:sort==="price"?a.price-b.price:0);
    return compact?result.slice(0,8):result;
  },[baths,beds,compact,designs,maxArea,minArea,query,sort,style]);

  const apply=()=>store.setLand(width,length,city);
  const fitCount=designs.filter(d=>!fitReason(d,store.landWidth,store.landLength)).length;
  return <>
    <div className="land-panel catalog-land-panel">
      <div className="land-panel-intro"><span className="land-icon"><Ruler size={22}/></span><div><strong>Cocokkan dengan lahan Anda</strong><small>Ukuran tersimpan selama Anda menjelajah.</small></div></div>
      <div className="field"><label htmlFor="width">Lebar (m)</label><input id="width" type="number" min="4" value={width} onChange={e=>setWidth(Number(e.target.value))}/></div>
      <div className="field"><label htmlFor="length">Panjang (m)</label><input id="length" type="number" min="6" value={length} onChange={e=>setLength(Number(e.target.value))}/></div>
      <div className="field"><label htmlFor="city">Kota / kecamatan</label><select id="city" value={city} onChange={e=>setCity(e.target.value)}>{cities.map(c=><option key={c.name}>{c.name}</option>)}</select></div>
      <button className="btn btn-primary" onClick={apply}>Terapkan ukuran</button>
    </div>

    <div className="catalog-toolbar">
      <label className="catalog-query"><Search size={18}/><span className="sr-only">Cari dalam katalog</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari nama atau type"/></label>
      <label><SlidersHorizontal size={17}/><span className="sr-only">Filter gaya</span><select value={style} onChange={e=>setStyle(e.target.value)}>{styles.map(value=><option key={value}>{value}</option>)}</select></label>
      <label><ArrowUpDown size={17}/><span className="sr-only">Urutkan desain</span><select value={sort} onChange={e=>setSort(e.target.value as SortKey)}><option value="recommended">Pilihan utama</option><option value="smallest">Type terkecil</option><option value="largest">Type terbesar</option><option value="price">Harga terendah</option></select></label>
    </div>

    {loading&&<div className="notice">Memuat katalog desain dari database…</div>}
    {error&&<div className="notice"><strong>{error}</strong> Coba muat ulang halaman.</div>}
    {!loading&&!error&&<div className="catalog-result-line"><p><strong>{visible.length} desain</strong> ditemukan{(minArea||maxArea||beds||baths)?<span className="criteria-summary"> · {minArea?`mulai ${minArea} m²`:""}{maxArea?` hingga ${maxArea} m²`:""}{beds?` · ${beds}+ KT`:""}{baths?` · ${baths}+ KM`:""}</span>:null}</p><p className="mono">{fitCount} dari {designs.length} muat di lahan {store.landWidth} × {store.landLength} m · {store.city}</p></div>}
    {!loading&&!error&&fitCount===0&&<div className="notice"><strong>Belum ada yang muat persis.</strong> Type terdekat tetap ditampilkan. Pilih “Adaptasi Custom” untuk mengajukan penyesuaian.</div>}
    {!loading&&!error&&visible.length===0&&<div className="catalog-empty"><Search size={28}/><h3>Desain belum ditemukan</h3><p>Coba kriteria lain. Semua desain akan kembali saat filter dihapus.</p><button className="btn" onClick={()=>{setQuery("");setStyle("Semua gaya");setMinArea(0);setMaxArea(0);setBeds(0);setBaths(0)}}>Hapus filter</button></div>}

    <div className="design-grid catalog-design-grid">{visible.map(d=>{const reason=fitReason(d,store.landWidth,store.landLength);return <article className={`design-card catalog-design-card ${reason?"unfit":""}`} key={d.id}>
      <div className="design-media"><Image src={d.image} alt={`Eksterior ${d.name}`} fill sizes="(max-width:768px) 100vw, 33vw"/><span className="plan-id">{d.id}</span>{reason?<span className="badge badge-danger fit-badge"><TriangleAlert size={13}/>{reason}</span>:<span className="badge badge-success fit-badge"><Check size={13}/>Muat di lahan</span>}</div>
      <div className="catalog-card-body">
        <div className="card-title-row"><div><p className="card-type">Type {d.type} · {d.style}</p><h3>{d.name}</h3></div><strong>{formatRupiah(d.price)}</strong></div>
        <dl className="plan-specs"><div><dt><BedDouble size={17}/>Kamar</dt><dd>{d.bedrooms}</dd></div><div><dt><Bath size={17}/>Mandi</dt><dd>{d.bathrooms}</dd></div><div><dt><Layers3 size={17}/>Lantai</dt><dd>{d.floors}</dd></div><div><dt><Ruler size={17}/>Ukuran</dt><dd>{d.width} × {d.length} m</dd></div></dl>
        <div className="card-actions"><Link className="btn mini btn-primary" href="/proses/3" onClick={()=>store.selectDesign(d.id)}>{reason?"Pilih type terdekat":"Lihat desain"}</Link>{reason&&<Link className="btn mini btn-warm" href="/proses/3" onClick={()=>{store.selectDesign(d.id);store.setCustomAdaptation(true)}}>Adaptasi custom</Link>}<button className="btn mini compare-button" onClick={()=>store.toggleCompare(d.id)}>Bandingkan {store.compareIds.includes(d.id)?"✓":""}</button></div>
      </div>
    </article>})}</div>
  </>;
}
