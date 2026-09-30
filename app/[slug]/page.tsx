import type { Metadata } from "next";
import { PageView } from "@/components/PageView";
import { getPage, getRootLevelPages } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return getRootLevelPages().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return pageMetadata(getPage(`/${slug}/`));
}

export default async function ContentRoute({ params }: Props) {
  const { slug } = await params;
  return <PageView page={getPage(`/${slug}/`)} />;
}
