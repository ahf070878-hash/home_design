"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ChevronDown, HelpCircle, Search, Ticket, UserRound, X } from "lucide-react";
import { flowSteps } from "@/lib/mock-data";
import { useMarketplaceStore } from "@/lib/store";

function AccountModal({ open, onClose }: { open:boolean; onClose:()=>void }) {
  const store=useMarketplaceStore();
  const [tab,setTab]=useState<"signin"|"signup">("signin");
  const [name,setName]=useState(""); const [phone,setPhone]=useState("");
  useEffect(()=>{if(!open)return;const close=(event:KeyboardEvent)=>{if(event.key==="Escape")onClose()};document.addEventListener("keydown",close);return()=>document.removeEventListener("keydown",close)},[onClose,open]);
  if(!open)return null;
  const submit=(event:FormEvent)=>{event.preventDefault();store.saveProfile({fullName:name||store.profile?.fullName||"Pelanggan Wujud",phone,buildLocation:store.city,verified:false});window.location.assign("/proses/8")};
  return <div className="account-overlay" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)onClose()}}>
    <section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-title">
      <button className="account-close" type="button" onClick={onClose} aria-label="Tutup"><X size={20}/></button>
      <Image className="account-logo" src="/assets/wujud-horizontal-transparent.png" alt="Wujud Rumah" width={720} height={185} unoptimized/>
      <h2 id="account-title">Simpan perjalanan membangun Anda.</h2>
      <p>Pilihan lahan dan desain tetap aman saat Anda melanjutkan di perangkat lain.</p>
      <div className="account-tabs" role="tablist" aria-label="Akun pelanggan"><button type="button" role="tab" aria-selected={tab==="signin"} onClick={()=>setTab("signin")}>Masuk</button><button type="button" role="tab" aria-selected={tab==="signup"} onClick={()=>setTab("signup")}>Daftar</button></div>
      <form className="account-form" onSubmit={submit}>
        {tab==="signup"&&<div className="field"><label htmlFor="account-name">Nama lengkap</label><input id="account-name" required autoComplete="name" value={name} onChange={event=>setName(event.target.value)} placeholder="Nama Anda"/></div>}
        <div className="field"><label htmlFor="account-phone">Nomor ponsel</label><input id="account-phone" required minLength={8} inputMode="tel" autoComplete="tel" value={phone} onChange={event=>setPhone(event.target.value)} placeholder="08xxxxxxxxxx"/></div>
        {tab==="signup"&&<label className="account-check"><input type="checkbox" defaultChecked/> Kirim inspirasi desain dan penawaran Wujud Rumah.</label>}
        <button className="btn btn-primary account-submit" type="submit">{tab==="signin"?"Masuk dengan OTP":"Daftar dan verifikasi"}</button>
      </form>
      <small>Kode OTP diminta pada langkah berikutnya. Kami tidak membagikan nomor Anda.</small>
    </section>
  </div>;
}

export function SiteNav() {
  const [accountOpen,setAccountOpen]=useState(false);
  return <header className="nav">
    <div className="nav-utility"><div className="shell nav-utility-inner"><span>Paket desain siap bangun untuk lahan Indonesia</span><nav aria-label="Tautan bantuan"><Link href="/#cara-kerja">Cara kerja</Link><Link href="/kasir-mitra">Mitra material</Link><a href="https://admin.wujudrumah.com/admin/login">Masuk admin</a><Link href="/#bantuan"><HelpCircle size={14}/> Bantuan</Link></nav></div></div>
    <div className="shell nav-inner">
      <Link className="brand" href="/"><Image className="brand-logo" src="/assets/wujud-horizontal-transparent.png" alt="Wujud Rumah — Beranda" width={720} height={185} unoptimized/></Link>
      <form className="nav-search" action="/#katalog" method="get"><Search size={18}/><label className="sr-only" htmlFor="nav-query">Cari desain</label><input id="nav-query" name="q" placeholder="Cari type, gaya, atau luas"/><button type="submit">Cari</button></form>
      <button className="nav-account" type="button" onClick={()=>setAccountOpen(true)}><UserRound size={19}/><span>Masuk / Daftar</span></button>
      <Link className="btn btn-primary nav-start" href="/proses/2"><Ticket size={17}/> Mulai dari lahan</Link>
    </div>
    <nav className="catalog-nav shell" aria-label="Navigasi katalog"><Link href="/#katalog">Semua desain</Link><a href="/?q=36#katalog">Type 36–45</a><a href="/?q=60#katalog">Type 50–72</a><a href="/?q=90#katalog">Type 75–120</a><a href="/?style=Tropis#katalog">Gaya rumah <ChevronDown size={15}/></a><Link href="/#cara-kerja">Tentang paket desain</Link></nav>
    <AccountModal open={accountOpen} onClose={()=>setAccountOpen(false)}/>
  </header>;
}

export function FlowStrip({ active=1 }: { active?:number }) {
  return <div className="flow-strip"><ol className="shell flow-list">{flowSteps.map((step,index)=><li key={step}><Link href={index===0?"/":`/proses/${index+1}`} aria-current={active===index+1?"step":undefined}><span className="num">{String(index+1).padStart(2,"0")}</span><span>{step}</span></Link></li>)}</ol></div>;
}

export function Footer() { return <footer className="foot" id="bantuan"><p className="foot-line">Bangun dari keputusan yang bisa diperiksa.</p><div className="foot-meta"><Image className="brand-logo" src="/assets/wujud-horizontal-transparent.png" alt="Wujud Rumah" width={720} height={185} loading="lazy" unoptimized/><span>Blueprint marketplace · Wujud Rumah · 2026</span></div></footer>; }

export function StepRail({ active }: { active:number }) {
  return <aside className="step-rail"><p className="eyebrow">Proses konsumen</p><ol>{flowSteps.map((step,index)=><li key={step}><Link className={active===index+1?"active":""} href={index===0?"/":`/proses/${index+1}`}>{index+1}. {step}</Link></li>)}</ol></aside>;
}
