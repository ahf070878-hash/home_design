import { NextResponse } from "next/server";
import { isAdminMutationAuthorized } from "@/lib/admin-auth";
import { OTP_DELIVERY_SETTING_KEY, emailFromFor, parseOtpDeliverySettings } from "@/lib/otp-delivery-settings";
import { prisma } from "@/lib/prisma";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (!isAdminMutationAuthorized(request)) return NextResponse.json({ error: "Sesi atau token admin tidak valid." }, { status: 401 });
  const body = await request.json().catch(() => null) as { connector?: unknown; email?: unknown } | null;
  const connector = typeof body?.connector === "string" ? body.connector : "";
  const setting = await prisma.siteSetting.findUnique({ where: { key: OTP_DELIVERY_SETTING_KEY } });
  const config = parseOtpDeliverySettings(setting?.value);

  if (connector === "email") {
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const apiKey = process.env.RESEND_API_KEY;
    const from = emailFromFor(config);
    if (!config.emailEnabled) return NextResponse.json({ error: "Kanal email belum diaktifkan." }, { status: 400 });
    if (!emailPattern.test(email)) return NextResponse.json({ error: "Masukkan alamat email tujuan pengujian yang valid." }, { status: 400 });
    if (!apiKey || !from) return NextResponse.json({ error: "RESEND_API_KEY atau alamat pengirim belum disetel di Secret Manager." }, { status: 503 });
    const response = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to: [email], subject: "Uji konektor email Wujud Rumah", text: "Koneksi email Wujud Rumah berhasil. Ini adalah email pengujian dari panel admin." }) });
    if (!response.ok) return NextResponse.json({ error: "Resend menolak pengiriman. Periksa API key, domain pengirim, dan log Resend." }, { status: 502 });
    return NextResponse.json({ message: `Email uji dikirim ke ${email}.` });
  }

  if (connector === "waha") {
    if (!config.whatsappEnabled || !config.wahaBaseUrl) return NextResponse.json({ error: "Aktifkan WAHA dan isi URL HTTPS terlebih dahulu." }, { status: 400 });
    const token = process.env.WAHA_API_KEY?.trim();
    const response = await fetch(`${config.wahaBaseUrl}/api/sessions/${encodeURIComponent(config.wahaSession)}`, { headers: token ? { "X-Api-Key": token } : {}, signal: AbortSignal.timeout(10_000) }).catch(() => null);
    if (!response?.ok) return NextResponse.json({ error: "WAHA belum dapat dihubungi. Periksa URL, session, API key Secret Manager, dan akses jaringan Cloud Run." }, { status: 502 });
    const payload = await response.json().catch(() => ({})) as { status?: unknown };
    const status = typeof payload.status === "string" ? payload.status : "terhubung";
    return NextResponse.json({ message: `WAHA dapat dihubungi. Status session: ${status}.` });
  }

  return NextResponse.json({ error: "Jenis konektor tidak dikenal." }, { status: 400 });
}
