import { SECTIONS } from "@/lib/config";
import { SectionBody } from "@/components/ui/SectionBody";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { SketchLens } from "@/components/ui/SketchLens";

const section = SECTIONS[5];
const headingId = `${section.id}-title`;

export function S6Sketch() {
  return (
    <section
      id={section.id}
      data-theme={section.theme}
      aria-labelledby={headingId}
      className="relative isolate flex flex-col md:min-h-svh justify-between gap-10 overflow-hidden bg-bg px-gutter pb-16 pt-section-top text-fg"
    >
      <div>
        <p className="label border-b border-line pb-4">
          {section.code} / {section.label}
        </p>
        <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <RevealHeading id={headingId} headline={section.headline} accent={section.accent} className="display text-display-m md:text-display" />
          <p className="max-w-measure">
            <SectionBody section={section} />
          </p>
        </div>
      </div>
      <div className="mx-auto w-full max-w-lens">
        <SketchLens />
      </div>
    </section>
  );
}
