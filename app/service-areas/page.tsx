import { PageView } from "@/components/PageView";
import { getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(getPage("/service-areas/"));

export default function ServiceAreasHub() {
  return <PageView page={getPage("/service-areas/")} />;
}
