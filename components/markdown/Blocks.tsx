import type { Heading, List, ListItem, Paragraph, RootContent, Table } from "mdast";
import { Check, Crosshair } from "lucide-react";
import type { ReactNode } from "react";
import { Inline, type Tone } from "./Inline";
import { CallButton } from "@/components/CallButton";
import { ChipLinks } from "@/components/ChipLinks";
import { FaqAccordion, type FaqItem } from "@/components/FaqAccordion";
import { InfoCard } from "@/components/InfoCard";
import { ResponsiveTable, TableCards } from "@/components/ResponsiveTable";
import { AreaCard, ServiceCard } from "@/components/ServiceCard";
import { StepTrace, type Step } from "@/components/StepTrace";
import { SymptomGrid } from "@/components/SymptomGrid";
import {
  asCallLine,
  asChips,
  asHeadingCall,
  asLead,
  asLinkList,
  asQa,
  asSplitCall,
  headingId,
  headingLink,
  isHeading,
  isInfoTable,
  plainText,
  type Lead,
} from "@/lib/mdast";
import { CALL_LABEL, TEL_HREF } from "@/lib/site";

export interface RenderCtx {
  tone: Tone;
  pageUrl: string;
  /** id of the H2 the nodes sit under. */
  blockId?: string;
  inCallout?: boolean;
  /** Plain document styling (privacy, terms). */
  legal?: boolean;
}

const COST_URL = "/leak-detection-cost-lacey-wa/";

export function Blocks({ nodes, ctx }: { nodes: RootContent[]; ctx: RenderCtx }) {
  const out: ReactNode[] = [];
  let i = 0;
  while (i < nodes.length) {
    const node = nodes[i];
    const key = `${node.type}-${i}`;

    if (isHeading(node, 3)) {
      const groups: { heading: Heading; body: RootContent[] }[] = [];
      while (isHeading(nodes[i], 3)) {
        const heading = nodes[i] as Heading;
        i++;
        const body: RootContent[] = [];
        while (i < nodes.length && !(nodes[i].type === "heading" && (nodes[i] as Heading).depth <= 3)) {
          body.push(nodes[i]);
          i++;
        }
        groups.push({ heading, body });
      }
      out.push(<H3Groups key={key} groups={groups} ctx={ctx} />);
      continue;
    }

    if (node.type === "paragraph") {
      if (asQa(node) && !ctx.legal) {
        const items: FaqItem[] = [];
        while (nodes[i]?.type === "paragraph" && asQa(nodes[i] as Paragraph)) {
          const qa = asQa(nodes[i] as Paragraph)!;
          items.push({
            question: <Inline nodes={qa.question} />,
            answer: (
              <p>
                <Inline nodes={qa.answer} />
              </p>
            ),
            open: qa.openByDefault,
          });
          i++;
        }
        out.push(<FaqAccordion key={key} items={items} />);
        continue;
      }

      const chips = asChips(node);
      if (chips) {
        out.push(<ChipLinks key={key} chips={chips.map((l) => ({ url: l.url, label: plainText(l.children) }))} />);
        i++;
        continue;
      }

      const call = ctx.legal ? null : asCallLine(node);
      if (call) {
        out.push(
          <div key={key} className="flex flex-wrap items-center gap-x-4 gap-y-3 pt-2">
            <CallButton size="lg" label={call.label} variant={ctx.inCallout ? "ink" : "alert"} />
            {plainText(call.after) && (
              <p className="text-lg font-medium text-ink">
                <Inline nodes={trimLead(call.after)} tone={ctx.tone} />
              </p>
            )}
          </div>,
        );
        i++;
        continue;
      }

      const split = ctx.legal ? null : asSplitCall(node);
      if (split) {
        const color = ctx.tone === "dark" ? "text-white" : "text-ink";
        out.push(
          <div key={key} className={`flex flex-col items-center gap-4 pt-2 text-center text-lg ${color}`}>
            <p className="font-medium">{split.lead}</p>
            <CallButton size="lg" label={split.label} variant={ctx.inCallout ? "ink" : "alert"} />
            <p>{split.after}</p>
          </div>,
        );
        i++;
        continue;
      }

      const lead = asLead(node);
      if (lead && !ctx.legal && !ctx.inCallout) {
        const leads: Lead[] = [];
        let j = i;
        while (nodes[j]?.type === "paragraph" && asLead(nodes[j] as Paragraph)) {
          leads.push(asLead(nodes[j] as Paragraph)!);
          j++;
        }
        if (leads.length >= 2) {
          out.push(<FeatureCards key={key} leads={leads} ctx={ctx} />);
          i = j;
          continue;
        }
      }
      if (lead && ctx.legal) {
        out.push(
          <p key={key} className="measure">
            <strong className="block font-semibold text-ink">
              <Inline nodes={lead.title} />
            </strong>
            <Inline nodes={lead.body} tone={ctx.tone} />
          </p>,
        );
        i++;
        continue;
      }

      out.push(
        <p key={key} className="measure">
          <Inline nodes={node.children} tone={ctx.tone} />
        </p>,
      );
      i++;
      continue;
    }

    if (node.type === "list") out.push(<ListView key={key} list={node} ctx={ctx} />);
    else if (node.type === "table") out.push(<TableView key={key} table={node} ctx={ctx} />);
    else if ((node as RootContent).type === "heading") {
      out.push(<SectionHeading key={key} heading={node as unknown as Heading} tone={ctx.tone} />);
    }
    else if (node.type === "blockquote") {
      out.push(
        <blockquote key={key} className="measure border-l-4 border-signal pl-5 text-ink/85">
          <Blocks nodes={node.children} ctx={ctx} />
        </blockquote>,
      );
    }
    i++;
  }
  return <div className="flow">{out}</div>;
}

function trimLead(nodes: Paragraph["children"]): Paragraph["children"] {
  const [first, ...rest] = nodes;
  if (first?.type === "text") return [{ ...first, value: first.value.replace(/^\s+/, "") }, ...rest];
  return nodes;
}

export function SectionHeading({
  heading,
  tone = "light",
  accent = "signal",
}: {
  heading: Heading;
  tone?: Tone;
  accent?: "signal" | "alert";
}) {
  const id = headingId(heading);
  const color = tone === "dark" ? "text-white" : "text-ink";
  if (heading.depth === 3) {
    return (
      <h3 id={id} className={`text-xl font-semibold md:text-[1.4rem] ${color}`}>
        <Inline nodes={heading.children} tone={tone} />
      </h3>
    );
  }
  if (heading.depth >= 4) {
    return (
      <h4 id={id} className={`text-lg font-semibold ${color}`}>
        <Inline nodes={heading.children} tone={tone} />
      </h4>
    );
  }
  const bar = accent === "alert" ? "before:bg-alert" : "before:bg-signal";
  const call = asHeadingCall(heading);
  return (
    <h2
      id={id}
      className={`text-[1.8rem] leading-tight font-semibold md:text-[2.4rem] ${color} before:mb-4 before:block before:h-1 before:w-10 before:rounded-full before:content-[''] ${bar}`}
    >
      {call ? <HeadingCallContent before={call.before} label={call.label} /> : <Inline nodes={heading.children} tone={tone} />}
    </h2>
  );
}

export function HeadingCallContent({ before, label }: { before: string; label: string }) {
  return (
    <>
      {before && <span className="mb-4 block">{before}</span>}
      <a
        href={TEL_HREF}
        aria-label={CALL_LABEL}
        className="inline-flex min-h-16 items-center justify-center rounded-full bg-alert px-8 py-3 text-xl font-semibold text-ink shadow-[0_8px_24px_-10px_rgb(242_165_65/0.8)] transition-colors hover:bg-alert-hover md:text-2xl"
      >
        {label}
      </a>
    </>
  );
}

function FeatureCards({ leads, ctx }: { leads: Lead[]; ctx: RenderCtx }) {
  return (
    <ul role="list" className="flow-lg grid gap-4 md:grid-cols-2">
      {leads.map((lead, i) => (
        <li key={i} className="rounded-card border border-line bg-white p-5 shadow-card md:p-6">
          <div className="flex items-start gap-3">
            <Crosshair aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-signal" />
            <div>
              <p className="font-display text-lg leading-snug font-semibold text-ink">
                <Inline nodes={lead.title} />
              </p>
              <p className="mt-1.5 text-[0.975rem] leading-relaxed text-ink/80">
                <Inline nodes={lead.body} tone={ctx.tone} />
              </p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function H3Groups({ groups, ctx }: { groups: { heading: Heading; body: RootContent[] }[]; ctx: RenderCtx }) {
  const numbered = groups.every((g) => /^\d+\.\s/.test(plainText(g.heading.children)));
  if (numbered) {
    const steps: Step[] = groups.map((g) => ({
      title: (
        <h3 id={headingId(g.heading)} className="text-lg font-semibold md:text-xl">
          {plainText(g.heading.children).replace(/^\d+\.\s*/, "")}
        </h3>
      ),
      body: <Blocks nodes={g.body} ctx={ctx} />,
    }));
    const start = Number(plainText(groups[0].heading.children).match(/^(\d+)/)?.[1] ?? 1);
    return (
      <div className="flow-lg">
        <StepTrace steps={steps} start={start} tone={ctx.inCallout ? "alert" : "light"} />
      </div>
    );
  }

  if (groups.some((g) => headingLink(g.heading))) {
    return (
      <ul role="list" className="flow-lg grid gap-5 md:grid-cols-2">
        {groups.map((g, i) => {
          const link = headingLink(g.heading);
          if (!link) return null;
          return (
            <li key={i}>
              <ServiceCard url={link.url} title={plainText(link.children)} headingId={headingId(g.heading)}>
                <Blocks nodes={g.body} ctx={ctx} />
              </ServiceCard>
            </li>
          );
        })}
      </ul>
    );
  }

  if (groups.length === 1) {
    const g = groups[0];
    return (
      <div className="flow-lg">
        <SectionHeading heading={g.heading} tone={ctx.tone} />
        <div className="mt-3">
          <Blocks nodes={g.body} ctx={ctx} />
        </div>
      </div>
    );
  }

  const cols = groups.length >= 5 ? "md:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2";
  return (
    <div className={`flow-lg grid gap-4 ${cols}`}>
      {groups.map((g, i) => (
        <div key={i} className="rounded-card border border-line bg-white p-5 shadow-card md:p-6">
          <h3 id={headingId(g.heading)} className="flex items-center gap-2.5 text-lg font-semibold text-ink md:text-xl">
            <Crosshair aria-hidden="true" className="h-5 w-5 shrink-0 text-signal" />
            <Inline nodes={g.heading.children} />
          </h3>
          <div className="mt-2 text-[0.975rem]">
            <Blocks nodes={g.body} ctx={ctx} />
          </div>
        </div>
      ))}
    </div>
  );
}

function itemContent(item: ListItem, ctx: RenderCtx): ReactNode {
  const [first, ...rest] = item.children;
  if (first?.type === "paragraph" && rest.length === 0) return <Inline nodes={first.children} tone={ctx.tone} />;
  return <Blocks nodes={item.children} ctx={ctx} />;
}

function ListView({ list, ctx }: { list: List; ctx: RenderCtx }) {
  const links = asLinkList(list);
  if (links && !ctx.legal) {
    const withText = links.some((l) => plainText(l.description));
    if (withText) {
      return (
        <ul role="list" className="flow-lg grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((l) => (
            <li key={l.url}>
              <AreaCard url={l.url} title={l.title}>
                <p>
                  <Inline nodes={l.description} />
                </p>
              </AreaCard>
            </li>
          ))}
        </ul>
      );
    }
    return (
      <ul role="list" className="flow-lg grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((l) => (
          <li key={l.url}>
            <ServiceCard url={l.url} title={l.title} headingLevel="p" compact />
          </li>
        ))}
      </ul>
    );
  }

  if (list.ordered) {
    const steps: Step[] = list.children.map((item) => {
      const [first, ...rest] = item.children;
      const lead = first?.type === "paragraph" ? asLead(first) : null;
      if (lead && rest.length === 0) {
        return {
          title: <Inline nodes={lead.title} />,
          body: (
            <p className="measure text-ink/85">
              <Inline nodes={lead.body} tone={ctx.tone} />
            </p>
          ),
        };
      }
      return { body: <div className="measure">{itemContent(item, ctx)}</div> };
    });
    return <StepTrace steps={steps} start={list.start ?? 1} tone={ctx.inCallout ? "alert" : "light"} />;
  }

  const Icon = ctx.inCallout ? Check : Crosshair;
  return (
    <ul role="list" className="measure space-y-2.5">
      {list.children.map((item, i) => (
        <li key={i} className="flex gap-3">
          {ctx.legal ? (
            <span aria-hidden="true" className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-deep" />
          ) : (
            <span
              aria-hidden="true"
              className={`mt-[0.2em] flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${ctx.inCallout ? "bg-alert text-ink" : "bg-mist text-deep"}`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
            </span>
          )}
          <div className="min-w-0 flex-1">{itemContent(item, ctx)}</div>
        </li>
      ))}
    </ul>
  );
}

function TableView({ table, ctx }: { table: Table; ctx: RenderCtx }) {
  const [head, ...body] = table.children;
  const headers = head.children.map((c) => plainText(c.children));
  const rows = body.map((r) => r.children.map((c, i) => <Inline key={i} nodes={c.children} tone={ctx.tone} />));

  if (isInfoTable(table)) {
    return (
      <div className="flow-lg max-w-xl">
        <InfoCard
          rows={body.map((r) => ({ label: plainText(r.children[0].children), value: <Inline nodes={r.children[1].children} /> }))}
        />
      </div>
    );
  }

  if (ctx.pageUrl === "/" && ctx.blockId === "start-with-what-you-noticed" && headers.length === 3) {
    return (
      <SymptomGrid
        labels={[headers[0], headers[1], headers[2]]}
        symptoms={body.flatMap((r) => {
          const link = r.children[2].children.find((c) => c.type === "link");
          if (!link || link.type !== "link") return [];
          return [
            {
              url: link.url,
              noticed: <Inline nodes={r.children[0].children} />,
              pointsTo: <Inline nodes={r.children[1].children} />,
              linkLabel: plainText(link.children),
            },
          ];
        })}
      />
    );
  }

  if (ctx.pageUrl === "/service-areas/") return <TableCards headers={headers} rows={rows} />;

  const isCost = ctx.pageUrl === COST_URL;
  return (
    <div className="flow-lg">
      <ResponsiveTable headers={headers} rows={rows} highlightSecond={isCost} />
      {isCost && (
        <div className="mt-4 flex items-start gap-3 rounded-card border border-alert bg-alert-tint px-4 py-3.5 text-[0.95rem] text-ink">
          <span aria-hidden="true" className="mt-[0.55em] h-2 w-2 shrink-0 rounded-full bg-alert" />
          <p>
            All ranges are estimates, not quotes.{" "}
            <strong className="font-semibold">
              We always tell you the cost before any work starts, so nothing comes as a surprise.
            </strong>
          </p>
        </div>
      )}
    </div>
  );
}
