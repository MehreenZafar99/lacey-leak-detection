import type { Metadata } from "next";
import { PageView } from "@/components/PageView";
import { getAreaPages, getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return getAreaPages().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return pageMetadata(getPage(`/service-areas/${slug}/`));
}

export default async function NeighborhoodRoute({ params }: Props) {
  const { slug } = await params;
  return <PageView page={getPage(`/service-areas/${slug}/`)} />;
}
