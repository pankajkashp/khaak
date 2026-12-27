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
        <p className="credit flex flex-wrap items-center justify-center gap-2 pt-2 md:gap-3">
          <span className="label whitespace-nowrap">{SITE.credit.by}</span>
          <span className="accent text-menu md:text-h2">{SITE.credit.name}</span>
          <svg viewBox="0 0 24 22" role="img" aria-label={SITE.credit.heart} className="heart w-6 shrink-0 fill-haldi">
            <path d="M12 21.5C5 16 1 12.2 1 7.4 1 3.7 3.8 1 7.2 1c2 0 3.7 1 4.8 2.6C13.1 2 14.8 1 16.8 1 20.2 1 23 3.7 23 7.4c0 4.8-4 8.6-11 14.1Z" />
          </svg>
        </p>
      </footer>
    </div>
  );
}
