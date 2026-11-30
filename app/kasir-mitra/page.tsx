import { CashierPortal } from "@/components/partner-portals";
import { Footer, SiteNav } from "@/components/site-shell";
import { getSiteContent } from "@/lib/site-content-server";
export const dynamic = "force-dynamic";
export default async function CashierPage(){const content=await getSiteContent();return <><SiteNav content={content.navigation}/><CashierPortal/><Footer content={content.footer}/></>}
