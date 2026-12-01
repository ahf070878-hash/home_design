import { NextResponse } from "next/server";
import { isAdminMutationAuthorized } from "@/lib/admin-auth";
import { OTP_DELIVERY_SETTING_KEY, parseOtpDeliverySettings } from "@/lib/otp-delivery-settings";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const setting = await prisma.siteSetting.findUnique({ where: { key: OTP_DELIVERY_SETTING_KEY } });
  return NextResponse.json(parseOtpDeliverySettings(setting?.value));
}

export async function PUT(request: Request) {
  if (!isAdminMutationAuthorized(request)) return NextResponse.json({ error: "Sesi atau token admin tidak valid." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Konfigurasi OTP tidak valid." }, { status: 400 });
  const value = parseOtpDeliverySettings(body);
  if (!value.emailEnabled && !value.whatsappEnabled) return NextResponse.json({ error: "Aktifkan minimal satu kanal OTP." }, { status: 400 });
  if (value.whatsappEnabled && !value.wahaBaseUrl) return NextResponse.json({ error: "URL WAHA HTTPS wajib diisi saat WhatsApp diaktifkan." }, { status: 400 });
  const setting = await prisma.siteSetting.upsert({ where: { key: OTP_DELIVERY_SETTING_KEY }, update: { value }, create: { key: OTP_DELIVERY_SETTING_KEY, value } });
  return NextResponse.json({ ...parseOtpDeliverySettings(setting.value), updatedAt: setting.updatedAt });
}
