import { SECTIONS } from "@/lib/config";
import { RainSlider } from "@/components/ui/RainSlider";
import { RevealHeading } from "@/components/ui/RevealHeading";

const section = SECTIONS[4];
const headingId = `${section.id}-title`;

export function S5RainTest() {
  return (
    <section
      id={section.id}
      data-theme={section.theme}
      aria-labelledby={headingId}
      className="relative isolate flex flex-col md:min-h-svh bg-bg px-gutter pb-16 pt-section-top text-fg"
    >
      <div className="border-b border-line pb-4">
        <p className="label">
          {section.code} / {section.label}
        </p>
      </div>
      <div className="mb-8 mt-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <RevealHeading id={headingId} headline={section.headline} accent={section.accent} className="display text-display-m md:text-display" />
        <p className="max-w-measure">{section.body}</p>
      </div>
      <RainSlider />
    </section>
  );
}
