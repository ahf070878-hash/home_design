import { ConsumerFlow } from "@/components/consumer-flow";
import { Footer, FlowStrip, SiteNav } from "@/components/site-shell";
import { getSiteContent } from "@/lib/site-content-server";

export default async function ProcessPage({ params }:{params:Promise<{step:string}>}) { const [{step},content]=await Promise.all([params,getSiteContent()]); const current=Math.min(10,Math.max(2,Number(step)||2)); return <><SiteNav content={content.navigation}/><FlowStrip active={current}/><ConsumerFlow step={current}/><Footer content={content.footer}/></>; }
