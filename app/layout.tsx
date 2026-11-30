import type { Metadata } from "next";
import { SiteTypographyLoader } from "@/components/site-typography";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://wujudrumah.com"),
  title: "Wujud Rumah — Tiket Bangun",
  description: "Pilih paket gambar kerja, susun BOM bermerek, dan tebus manfaat material di toko mitra.",
  icons: { icon: { url: "/assets/wujud-stacked-transparent.png", type: "image/png" } },
  openGraph: {
    siteName: "Wujud Rumah",
    images: [{ url: "/assets/wujud-stacked-transparent.png", width: 720, height: 428, alt: "Wujud Rumah" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body><SiteTypographyLoader enabled={process.env.APP_SURFACE !== "admin"}/>{children}</body></html>;
}
