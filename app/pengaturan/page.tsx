import { AdminConsole, adminStyles } from "@/components/admin-console";
import { HeroVideoSettings } from "@/components/hero-video-settings";
import { SiteContentSettings } from "@/components/site-content-settings";
import { TypographySettings } from "@/components/typography-settings";
import { OtpDeliverySettings } from "@/components/otp-delivery-settings";

export default function SettingsPage() {
  return <AdminConsole activeSection="settings"><div className={adminStyles.pageHeader}><div><p className={adminStyles.overline}>Konten situs customer</p><h1>Setting</h1><p>Kelola konektor, teks, media hero, serta tipografi halaman publik dari satu tempat.</p></div><span className={adminStyles.storageState}><i/>Tersimpan di PostgreSQL</span></div><section id="konektor" className={adminStyles.settingSection}><div className={adminStyles.sectionHeading}><h2>Verifikasi &amp; konektor</h2><p>Atur kanal Email dan WAHA WhatsApp tanpa menaruh token rahasia di browser.</p></div><OtpDeliverySettings/></section><section id="konten" className={adminStyles.settingSection}><div className={adminStyles.sectionHeading}><h2>Konten &amp; teks</h2><p>Atur copy header, hero, katalog, alur, dan footer tanpa mengubah kode.</p></div><SiteContentSettings/></section><section id="hero" className={adminStyles.settingSection}><div className={adminStyles.sectionHeading}><h2>Media hero</h2><p>Video latar dan poster halaman utama.</p></div><HeroVideoSettings/></section><section id="tipografi" className={adminStyles.settingSection}><div className={adminStyles.sectionHeading}><h2>Tipografi &amp; warna</h2><p>Atur keluarga font, ukuran, ketebalan, dan warna teks customer.</p></div><TypographySettings/></section></AdminConsole>;
}
