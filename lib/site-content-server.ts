import "server-only";
import { prisma } from "@/lib/prisma";
import { parseSiteContent, SITE_CONTENT_SETTING_KEY } from "@/lib/site-content";

export async function getSiteContent() {
  const setting = await prisma.siteSetting.findUnique({ where: { key: SITE_CONTENT_SETTING_KEY } });
  return parseSiteContent(setting?.value);
}
