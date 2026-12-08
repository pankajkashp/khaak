import { FOOTER_WORDS, PRODUCT, SECTIONS, SITE } from "@/lib/config";
import { SectionShell } from "@/components/ui/SectionShell";
import { Button } from "@/components/ui/Button";

const section = SECTIONS[8];

export function S9Drop() {
  return (
    <div data-theme={section.theme} className="bg-bg text-fg">
      <SectionShell
        section={section}
        aside={
          <div className="flex flex-col gap-3">
            <p className="label">UK sizes</p>
            <ul className="flex flex-wrap gap-2" aria-label="Sizes">
              {PRODUCT.sizes.map((size) => (
                <li key={size} className="label grid size-11 place-items-center border border-line">
                  {size}
                </li>
              ))}
            </ul>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-6">
          <Button href="#drop">Join the waitlist</Button>
          <p className="label">
            {PRODUCT.name} / {PRODUCT.price}
          </p>
        </div>
      </SectionShell>

      <footer className="flex flex-col gap-10 px-gutter pb-10 pt-16">
        <p className="display text-display-lg flex flex-col md:flex-row md:flex-wrap md:gap-x-6">
          {FOOTER_WORDS.map((word) => (
            <span key={word}>{word}</span>
          ))}
        </p>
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
