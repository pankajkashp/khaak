import { SECTIONS } from "@/lib/config";
import { JellyGrid } from "@/components/ui/JellyGrid";
import { RevealHeading } from "@/components/ui/RevealHeading";

const section = SECTIONS[6];
const headingId = `${section.id}-title`;

export function S7Streets() {
  return (
    <section
      id={section.id}
      data-theme={section.theme}
      aria-labelledby={headingId}
      className="relative isolate overflow-hidden bg-bg px-gutter pb-28 pt-section-top text-fg"
    >
      <p className="label border-b border-line pb-4">
        {section.code} / {section.label}
      </p>
      <div className="mb-14 mt-10 flex flex-col gap-6 md:mb-20 md:flex-row md:items-end md:justify-between">
        <RevealHeading id={headingId} headline={section.headline} accent={section.accent} className="display text-display-m md:text-display-lg" />
        <p className="max-w-measure">{section.body}</p>
      </div>
      <JellyGrid />
    </section>
  );
}
