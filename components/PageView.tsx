import type { List, Paragraph, RootContent } from "mdast";
import { ToolStrip } from "./ToolStrip";
import { Breadcrumbs } from "./Breadcrumbs";
import { CallBand } from "./CallBand";
import { Callout } from "./Callout";
import { Hero } from "./Hero";
import { HomeLinkSections } from "./HomeLinkSections";
import { InfoCard } from "./InfoCard";
import { JsonLd } from "./JsonLd";
import { Section } from "./Section";
import { ServiceSidebar } from "./ServiceSidebar";
import { Blocks, SectionHeading, type RenderCtx } from "./markdown/Blocks";
import { Inline } from "./markdown/Inline";
import { getBreadcrumbs, getServices, shortName, type ContentPage } from "@/lib/content";
import { asLead, headingId, plainText } from "@/lib/mdast";
import { buildSchema } from "@/lib/schema";
import { splitBlocks, splitPage, splitSegments, type Block } from "@/lib/sections";
import { SITE } from "@/lib/site";

const LEGAL = new Set(["/privacy-policy/", "/terms/"]);
const EMERGENCY = "/emergency-leak-detection-lacey-wa/";

const ACTION_HEADING =
  /^(do this now|before you call|try this before you call|your first 10 minutes|a quick check|the five minute leak check|if you travel|quick toilet test|easy checks|if water is running right now|when you are away|step two: check the meter|leak or evaporation|a .+ leak check you can do)/i;
const URGENT_HEADING = /^(do this now|your first 10 minutes|if water is running right now)/i;

export function PageView({ page }: { page: ContentPage }) {
  const schema = <JsonLd data={buildSchema(page)} />;
  if (LEGAL.has(page.url)) {
    return (
      <>
        <LegalView page={page} />
        {schema}
      </>
    );
  }

  const parts = splitPage(page.tree, { glance: page.kind === "area" });
  const isHome = page.kind === "home";
  const isService = page.kind === "service";
  const location = page.kind === "area" ? `${shortName(page)}, ${SITE.city}, ${SITE.state}` : `${SITE.city}, ${SITE.state}`;
  const ctx: RenderCtx = { tone: "light", pageUrl: page.url };
  const symptomId = isHome ? "start-with-what-you-noticed" : undefined;

  const aside = parts.glance ? (
    <InfoCard
      title={<Inline nodes={parts.glance.heading.children} />}
      titleId={headingId(parts.glance.heading)}
      rows={parts.glance.table.children.slice(1).map((r) => ({
        label: plainText(r.children[0].children),
        value: <Inline nodes={r.children[1].children} />,
      }))}
    />
  ) : undefined;

  const sections = parts.segments.map((nodes, i) => (
    <Section key={i} tone={i % 2 === 0 ? "white" : "mist"} withSidebar={isService}>
      <SegmentView nodes={nodes} ctx={ctx} />
    </Section>
  ));

  return (
    <>
      <Hero
        h1={parts.h1}
        intro={parts.intro}
        pageUrl={page.url}
        location={location}
        variant={page.url === EMERGENCY ? "alert" : "default"}
        size={isHome ? "home" : "page"}
        crumbs={isHome ? undefined : getBreadcrumbs(page)}
        aside={aside}
        secondary={symptomId ? { href: `#${symptomId}`, label: "See what your clue means" } : undefined}
      />
      {isHome && <HomeLinkSections />}
      {isService ? (
        <div className="relative">
          {sections}
          <div className="pointer-events-none absolute inset-0 hidden lg:block">
            <div className="mx-auto flex h-full max-w-6xl items-start justify-end px-8 pt-20 pb-20">
              <div className="pointer-events-auto sticky top-[calc(var(--header-h)+1.5rem)]">
                <ServiceSidebar services={getServices().filter((s) => s.url !== page.url)} />
              </div>
            </div>
          </div>
        </div>
      ) : (
        sections
      )}
      {parts.band && <CallBand nodes={parts.band} />}
      {schema}
    </>
  );
}

function SegmentView({ nodes, ctx }: { nodes: RootContent[]; ctx: RenderCtx }) {
  const blocks = splitBlocks(nodes);
  return (
    <div className="space-y-14 md:space-y-16">
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} ctx={ctx} />
      ))}
    </div>
  );
}

function BlockView({ block, ctx }: { block: Block; ctx: RenderCtx }) {
  const id = block.heading ? headingId(block.heading) : undefined;
  const title = block.heading ? plainText(block.heading.children) : "";
  const inner: RenderCtx = { ...ctx, blockId: id };

  if (block.heading && ACTION_HEADING.test(title)) {
    return (
      <Callout urgent={URGENT_HEADING.test(title)} heading={<SectionHeading heading={block.heading} accent="alert" />}>
        <div className="mt-4">
          <Blocks nodes={block.nodes} ctx={{ ...inner, inCallout: true }} />
        </div>
      </Callout>
    );
  }

  if (ctx.pageUrl === "/" && id === "how-we-find-it") {
    const listIndex = block.nodes.findIndex((n) => n.type === "list" && n.ordered);
    const list = block.nodes[listIndex] as List | undefined;
    if (list) {
      const before = block.nodes.slice(0, listIndex);
      const after = block.nodes.slice(listIndex + 1);
      const result = after.length === 1 && after[0].type === "paragraph" ? after[0] : null;
      return (
        <div>
          <SectionHeading heading={block.heading!} />
          <div className="mt-5">
            <Blocks nodes={before} ctx={inner} />
          </div>
          <ToolStrip
            tools={list.children.map((item, i) => {
              const para = item.children[0] as Paragraph;
              const lead = asLead(para);
              return {
                key: String(i),
                title: <Inline nodes={lead ? lead.title : para.children} />,
                titleText: plainText(lead ? lead.title : para.children),
                body: lead ? <Inline nodes={lead.body} /> : null,
              };
            })}
            result={result ? <Inline nodes={result.children} tone="dark" /> : undefined}
          />
          {!result && after.length > 0 && (
            <div className="mt-8">
              <Blocks nodes={after} ctx={inner} />
            </div>
          )}
        </div>
      );
    }
  }

  if (ctx.pageUrl === "/" && id === "what-makes-lacey-homes-leak") {
    const lists = block.nodes.filter((n) => n.type === "list");
    const text = block.nodes.filter((n) => n.type !== "list");
    return (
      <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
          <SectionHeading heading={block.heading!} />
          <div className="mt-5 text-lg">
            <Blocks nodes={text} ctx={inner} />
          </div>
        </div>
        <Blocks nodes={lists} ctx={inner} />
      </div>
    );
  }

  return (
    <div>
      {block.heading && <SectionHeading heading={block.heading} />}
      {block.nodes.length > 0 && (
        <div className={block.heading ? "mt-5" : ""}>
          <Blocks nodes={block.nodes} ctx={inner} />
        </div>
      )}
    </div>
  );
}

function LegalView({ page }: { page: ContentPage }) {
  const [first, ...segments] = splitSegments(page.tree);
  const ctx: RenderCtx = { tone: "light", pageUrl: page.url, legal: true };
  const h1 = first.find((n) => n.type === "heading" && n.depth === 1);
  const intro = first.filter((n) => n !== h1);
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[46rem] px-5 pt-8 pb-16 sm:px-6 md:pt-12 md:pb-24">
        <Breadcrumbs crumbs={getBreadcrumbs(page)} tone="light" />
        <h1 className="mt-8 text-4xl font-semibold md:text-5xl">
          {h1?.type === "heading" && <Inline nodes={h1.children} />}
        </h1>
        <div className="mt-5 text-ink/85">
          <Blocks nodes={intro} ctx={ctx} />
        </div>
        {segments.map((nodes, i) => (
          <div key={i} className="mt-10 border-t border-line pt-10 [&_h2]:text-2xl md:[&_h2]:text-3xl">
            {splitBlocks(nodes).map((b, j) => (
              <div key={j} className="not-first:mt-8">
                {b.heading && <SectionHeading heading={b.heading} />}
                <div className={b.heading ? "mt-4" : ""}>
                  <Blocks nodes={b.nodes} ctx={ctx} />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
