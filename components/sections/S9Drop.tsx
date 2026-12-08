import { PRODUCT, SECTIONS, SITE } from "@/lib/config";
import { SectionShell } from "@/components/ui/SectionShell";
import { Countdown } from "@/components/ui/Countdown";
import { Waitlist } from "@/components/ui/Waitlist";
import { FallingWords } from "@/components/ui/FallingWords";

const section = SECTIONS[8];

export function S9Drop() {
  return (
    <div data-theme={section.theme} className="bg-bg text-fg">
      <SectionShell section={section} stage={<Waitlist />}>
        <Countdown />
        <p className="label">
          {PRODUCT.name} / {PRODUCT.price}
        </p>
      </SectionShell>

      <footer className="flex flex-col gap-10 px-gutter pb-10 pt-16">
        <FallingWords />
        <div className="flex flex-col justify-between gap-4 border-t border-line pt-6 md:flex-row">
          <p className="label">{SITE.concept}</p>
          <p className="label">
            {SITE.name} / {PRODUCT.promise}
          </p>
        </div>
      </footer>
    </div>
  );
}
