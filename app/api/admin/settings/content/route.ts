import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminMutationAuthorized } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { parseSiteContent, SITE_CONTENT_SETTING_KEY } from "@/lib/site-content";

export async function GET() {
  const setting = await prisma.siteSetting.findUnique({ where: { key: SITE_CONTENT_SETTING_KEY } });
  return NextResponse.json(parseSiteContent(setting?.value));
}

export async function PUT(request: Request) {
  if (!isAdminMutationAuthorized(request)) return NextResponse.json({ error: "Sesi atau token admin tidak valid." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Data konten customer tidak valid." }, { status: 400 });

  const content = parseSiteContent(body);
  const setting = await prisma.siteSetting.upsert({
    where: { key: SITE_CONTENT_SETTING_KEY },
    update: { value: content },
    create: { key: SITE_CONTENT_SETTING_KEY, value: content },
  });
  revalidatePath("/");
  return NextResponse.json({ ...parseSiteContent(setting.value), updatedAt: setting.updatedAt });
}
