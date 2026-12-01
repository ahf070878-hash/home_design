import { createHash, randomInt } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { OTP_DELIVERY_SETTING_KEY, emailFromFor, parseOtpDeliverySettings } from "@/lib/otp-delivery-settings";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const expiryMinutes = 10;

function codeHash(email: string, code: string) {
  return createHash("sha256").update(`${process.env.EMAIL_OTP_SECRET}:${email}:${code}`).digest("hex");
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { email?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!emailPattern.test(email) || email.length > 254) {
    return Response.json({ error: "Masukkan alamat email yang valid." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const otpSettings = parseOtpDeliverySettings((await prisma.siteSetting.findUnique({ where: { key: OTP_DELIVERY_SETTING_KEY } }))?.value);
  const from = emailFromFor(otpSettings);
  const secret = process.env.EMAIL_OTP_SECRET;
  if (!otpSettings.emailEnabled || !apiKey || !from || !secret || secret.length < 32) {
    return Response.json({ error: "Layanan OTP email belum dikonfigurasi. Silakan hubungi tim Wujud Rumah." }, { status: 503 });
  }

  const existing = await prisma.emailOtpChallenge.findUnique({ where: { email } });
  if (existing && Date.now() - existing.updatedAt.getTime() < 60_000) {
    return Response.json({ error: "Tunggu satu menit sebelum meminta kode baru." }, { status: 429 });
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const expiresAt = new Date(Date.now() + expiryMinutes * 60_000);
  await prisma.emailOtpChallenge.upsert({
    where: { email },
    create: { email, codeHash: codeHash(email, code), expiresAt },
    update: { codeHash: codeHash(email, code), expiresAt, attempts: 0 },
  });

  const delivery = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Kode OTP Wujud Rumah",
      text: `Kode OTP Anda: ${code}. Kode ini berlaku selama ${expiryMinutes} menit. Jangan bagikan kode ini kepada siapa pun.`,
    }),
  });

  if (!delivery.ok) {
    await prisma.emailOtpChallenge.delete({ where: { email } }).catch(() => undefined);
    return Response.json({ error: "OTP belum dapat dikirim. Silakan coba lagi beberapa saat lagi." }, { status: 502 });
  }

  return Response.json({ message: `OTP dikirim ke ${email}.`, expiresInMinutes: expiryMinutes });
}
