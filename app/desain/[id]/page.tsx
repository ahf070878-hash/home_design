import { DesignDetail } from "@/components/design-detail";
import { Footer, SiteNav } from "@/components/site-shell";
import { getSiteContent } from "@/lib/site-content-server";

export const dynamic = "force-dynamic";

export default async function DesignPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, content] = await Promise.all([params, getSiteContent()]);
  return <><SiteNav content={content.navigation}/><DesignDetail designId={id}/><Footer content={content.footer}/></>;
}
