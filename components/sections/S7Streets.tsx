import { SECTIONS } from "@/lib/config";
import { CityWalk } from "@/components/ui/CityWalk";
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
      className="relative isolate bg-bg pb-16 pt-section-top text-fg md:pb-28"
    >
      <p className="label mx-gutter border-b border-line pb-4">
        {section.code} / {section.label}
      </p>
      <div className="mx-gutter mb-14 mt-10 flex flex-col gap-6 md:mb-20 md:flex-row md:items-end md:justify-between">
        <RevealHeading id={headingId} headline={section.headline} accent={section.accent} className="display text-display-m md:text-display-lg" />
        <p className="max-w-measure">{section.body}</p>
      </div>
      <CityWalk />
      <div className="hidden overflow-hidden px-gutter pt-32 md:block">
        <JellyGrid />
      </div>
    </section>
  );
}
