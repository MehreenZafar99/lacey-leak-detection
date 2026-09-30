import { PageView } from "@/components/PageView";
import { getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(getPage("/"));

export default function HomePage() {
  return <PageView page={getPage("/")} />;
}
