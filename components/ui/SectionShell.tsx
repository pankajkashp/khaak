import type { ReactNode } from "react";
import type { SectionDef } from "@/lib/config";
import { AssetSlot } from "./AssetSlot";
import { RevealHeading } from "./RevealHeading";

type Props = {
  section: SectionDef;
  backdrop?: ReactNode;
  aside?: ReactNode;
  stage?: ReactNode;
  children?: ReactNode;
  headingLevel?: "h1" | "h2";
};

export function SectionShell({ section, backdrop, aside, stage, children, headingLevel = "h2" }: Props) {
  const headingId = `${section.id}-title`;
  return (
    <section
      id={section.id}
      data-theme={section.theme}
      aria-labelledby={headingId}
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-bg px-gutter pb-12 pt-section-top text-fg md:pb-16"
    >
      {backdrop}
      <div className="relative z-[2] flex items-baseline justify-between gap-6 border-b border-line pb-4">
        <p className="label">
          {section.code} / {section.label}
        </p>
        {section.release === "later" && <p className="label">If time · v1.1</p>}
      </div>

      <div className="relative z-[2] mt-10 grid flex-1 grid-cols-1 content-between gap-10 md:mt-14 md:grid-cols-12 md:gap-x-6">
        <RevealHeading
          as={headingLevel}
          id={headingId}
          headline={section.headline}
          accent={section.accent}
          className="display text-display-m md:col-span-12 md:text-display-lg"
        />

        <div className="flex flex-col gap-8 md:col-span-5 md:self-end">
          <p className="max-w-measure">{section.body}</p>
          {children}
        </div>

        <div className="flex flex-col justify-end gap-6 md:col-span-6 md:col-start-7 md:self-end">
          {stage}
          {aside}
          {!stage && <AssetSlot assets={section.assets} className="min-h-40 md:min-h-56" />}
        </div>
      </div>
    </section>
  );
}
