import { createHash, timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/prisma";

function codeHash(email: string, code: string) {
  return createHash("sha256").update(`${process.env.EMAIL_OTP_SECRET}:${email}:${code}`).digest("hex");
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { email?: unknown; code?: unknown; fullName?: unknown; buildLocation?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const code = typeof body?.code === "string" ? body.code.trim() : "";
  const fullName = typeof body?.fullName === "string" ? body.fullName.trim().slice(0, 120) : "";
  const buildLocation = typeof body?.buildLocation === "string" ? body.buildLocation.trim().slice(0, 160) : "";
  if (!email || !/^\d{6}$/.test(code)) return Response.json({ error: "Masukkan kode OTP enam digit." }, { status: 400 });
  if (!fullName || !buildLocation) return Response.json({ error: "Nama lengkap dan lokasi bangun wajib diisi." }, { status: 400 });
  if (!process.env.EMAIL_OTP_SECRET || process.env.EMAIL_OTP_SECRET.length < 32) return Response.json({ error: "Layanan OTP email belum dikonfigurasi." }, { status: 503 });

  const challenge = await prisma.emailOtpChallenge.findUnique({ where: { email } });
  if (!challenge || challenge.expiresAt <= new Date()) {
    if (challenge) await prisma.emailOtpChallenge.delete({ where: { email } });
    return Response.json({ error: "Kode OTP sudah kedaluwarsa. Minta kode baru." }, { status: 400 });
  }
  if (challenge.attempts >= 5) return Response.json({ error: "Terlalu banyak percobaan. Minta kode OTP baru." }, { status: 429 });

  const expected = Buffer.from(challenge.codeHash, "hex");
  const actual = Buffer.from(codeHash(email, code), "hex");
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    await prisma.emailOtpChallenge.update({ where: { email }, data: { attempts: { increment: 1 } } });
    return Response.json({ error: "Kode OTP tidak tepat." }, { status: 400 });
  }
  await prisma.emailOtpChallenge.delete({ where: { email } });
  const user = await prisma.user.upsert({
    where: { email },
    create: { fullName, email, buildLocation, otpStatus: "VERIFIED", otpVerifiedAt: new Date() },
    update: { fullName, buildLocation, otpStatus: "VERIFIED", otpVerifiedAt: new Date() },
  });
  return Response.json({ verified: true, customerId: user.id });
}
