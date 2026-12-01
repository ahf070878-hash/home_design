import { NextResponse } from "next/server";
import { AdminRole } from "@/generated/prisma/client";
import { hashAdminPassword, readAdminSessionFromRequest } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const roles = new Set<AdminRole>(Object.values(AdminRole));
const additiveRoles = ["OPERATIONS", "CUSTOMER_SERVICE"] as const;

function isStrongPassword(value: string) {
  return value.length >= 12 && /[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value) && /[^a-zA-Z\d]/.test(value);
}

async function ensureAdditiveRoles() {
  // Cloud Run does not run Prisma migrations during a revision rollout. These are
  // PostgreSQL enum additions only: idempotent and non-destructive for existing users.
  for (const role of additiveRoles) {
    await prisma.$executeRawUnsafe(`ALTER TYPE "AdminRole" ADD VALUE IF NOT EXISTS '${role}'`);
  }
}

export async function POST(request: Request) {
  const session = readAdminSessionFromRequest(request);
  if (!session) return NextResponse.json({ error: "Sesi admin tidak valid atau sudah berakhir." }, { status: 401 });
  if (session.role !== "ADMIN") return NextResponse.json({ error: "Hanya Administrator yang dapat membuat akun internal." }, { status: 403 });

  const body = await request.json().catch(() => null) as { displayName?: unknown; email?: unknown; password?: unknown; role?: unknown } | null;
  const displayName = typeof body?.displayName === "string" ? body.displayName.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const role = typeof body?.role === "string" && roles.has(body.role as AdminRole) ? body.role as AdminRole : null;
  if (!displayName || displayName.length > 100 || /[\u0000-\u001f\u007f]/.test(displayName)) return NextResponse.json({ error: "Nama staf wajib diisi dan maksimal 100 karakter." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ error: "Email kantor tidak valid." }, { status: 400 });
  if (!isStrongPassword(password) || password.length > 128) return NextResponse.json({ error: "Password minimal 12 karakter dan harus memuat huruf besar, huruf kecil, angka, serta simbol." }, { status: 400 });
  if (!role) return NextResponse.json({ error: "Pilih peran internal yang valid." }, { status: 400 });

  try {
    if (additiveRoles.includes(role as typeof additiveRoles[number])) await ensureAdditiveRoles();
    const user = await prisma.adminUser.create({ data: { displayName, email, passwordHash: hashAdminPassword(password), role }, select: { id: true, displayName: true, email: true, role: true } });
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && error.code === "P2002") return NextResponse.json({ error: "Email tersebut sudah digunakan oleh user internal." }, { status: 409 });
    return NextResponse.json({ error: "Akun internal belum dapat dibuat. Coba lagi." }, { status: 500 });
  }
}
