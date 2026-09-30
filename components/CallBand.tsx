import type { RootContent } from "mdast";
import { CallButton } from "./CallButton";
import { ScanBackdrop } from "./ScanBackdrop";
import { HeadingCallContent } from "./markdown/Blocks";
import { Inline } from "./markdown/Inline";
import { asCallLine, asHeadingCall, headingId, plainText } from "@/lib/mdast";

/** Closing full width dark call band built from the page's last Markdown section. */
export function CallBand({ nodes }: { nodes: RootContent[] }) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-ink text-white">
      <ScanBackdrop id="band" scanLine={false} />
      <div className="mx-auto max-w-4xl px-5 py-16 text-center sm:px-6 md:py-24">
        {nodes.map((node, i) => {
          if (node.type === "heading") {
            const call = asHeadingCall(node);
            return (
              <h2 key={i} id={headingId(node)} className="text-3xl font-semibold md:text-5xl">
                {call ? <HeadingCallContent before={call.before} label={call.label} /> : <Inline nodes={node.children} tone="dark" />}
              </h2>
            );
          }
          if (node.type !== "paragraph") return null;
          const call = asCallLine(node);
          if (call) {
            const after = plainText(call.after);
            return (
              <div key={i} className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-4 first:mt-0">
                <CallButton size="xl" label={call.label} />
                {after && <p className="font-display text-xl font-medium text-white md:text-2xl">{after}</p>}
              </div>
            );
          }
          return (
            <p key={i} className="measure mx-auto mt-5 text-lg text-white/80">
              <Inline nodes={node.children} tone="dark" />
            </p>
          );
        })}
      </div>
    </section>
  );
}
