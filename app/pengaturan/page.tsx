import { AdminConsole, adminStyles } from "@/components/admin-console";
import { HeroVideoSettings } from "@/components/hero-video-settings";
import { SiteContentSettings } from "@/components/site-content-settings";
import { TypographySettings } from "@/components/typography-settings";
import { OtpDeliverySettings } from "@/components/otp-delivery-settings";

export default function SettingsPage() {
  return <AdminConsole activeSection="settings"><div className={adminStyles.pageHeader}><div><p className={adminStyles.overline}>Konten situs customer</p><h1>Tampilan customer</h1><p>Kelola teks, media hero, OTP, dan sistem tipografi halaman publik pada port 3015.</p></div><span className={adminStyles.storageState}><i/>Tersimpan di PostgreSQL</span></div><section className={adminStyles.settingSection}><div className={adminStyles.sectionHeading}><h2>Verifikasi OTP</h2><p>Atur kanal Email dan WAHA WhatsApp tanpa menaruh token rahasia di browser.</p></div><OtpDeliverySettings/></section><section className={adminStyles.settingSection}><div className={adminStyles.sectionHeading}><h2>Teks halaman</h2><p>Atur copy header, hero, katalog, alur, dan footer tanpa mengubah kode.</p></div><SiteContentSettings/></section><section className={adminStyles.settingSection}><div className={adminStyles.sectionHeading}><h2>Media hero</h2><p>Video latar dan poster halaman utama.</p></div><HeroVideoSettings/></section><section className={adminStyles.settingSection}><div className={adminStyles.sectionHeading}><h2>Font dan warna</h2><p>Atur keluarga font, ukuran, ketebalan, dan warna teks customer.</p></div><TypographySettings/></section></AdminConsole>;
}
