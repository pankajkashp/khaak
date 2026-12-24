import { BACKDROP_WORD, PARTICLES, PRODUCT, SECTIONS } from "@/lib/config";
import { Button } from "@/components/ui/Button";
import { GustButton } from "@/components/ui/GustButton";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { HeroStage } from "@/components/three/HeroStage";

const section = SECTIONS[1];
const headingId = `${section.id}-title`;

export function S2Hero() {
  return (
    <section
      id={section.id}
      data-theme={section.theme}
      aria-labelledby={headingId}
      className="relative isolate flex flex-col md:min-h-svh overflow-hidden bg-bg px-gutter pb-10 pt-section-top text-fg"
    >
      <p
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[0.18em] right-0 z-0 hidden select-none md:block font-deva text-backdrop leading-none text-word"
      >
        {BACKDROP_WORD}
      </p>

      <div className="relative z-[2] flex items-baseline justify-between gap-6 border-b border-line pb-4">
        <p className="label">
          {section.code} / {section.label}
        </p>
        <p className="label hidden md:block">{PRODUCT.promise}</p>
      </div>

      <div className="relative mt-8 flex flex-1 flex-col gap-6 md:mt-12 md:grid md:grid-cols-12 md:grid-rows-[auto_1fr_auto] md:gap-x-6 md:gap-y-0">
        <RevealHeading
          as="h1"
          id={headingId}
          headline={section.headline}
          accent={section.accent}
          className="display relative z-[2] text-display-m md:col-span-10 md:col-start-1 md:row-start-1 md:text-display-lg"
        />

        <HeroStage className="w-full md:col-span-8 md:col-start-5 md:row-span-3 md:row-start-1 md:h-auto md:min-h-stage" />

        <div className="relative z-[2] flex flex-col gap-6 md:col-span-4 md:col-start-1 md:row-start-3 md:self-end">
          <p className="max-w-measure">{section.body}</p>
          <div className="grid gap-3 text-center md:flex md:flex-wrap md:gap-4">
            <Button href="#drop">Join Drop 01</Button>
            <Button href="#layers" variant="secondary">
              See the layers
            </Button>
          </div>
        </div>

        <div className="relative z-[2] flex items-end justify-between gap-6 border-t border-line pt-4 md:border-t-0 md:pt-0 md:col-span-6 md:col-start-7 md:row-start-3 md:self-end">
          <p className="label hidden rich:block">
            {PARTICLES.count.desktop.toLocaleString("en-IN")} points of dust.
            <br />
            Move through it.
          </p>
          <GustButton className="hidden self-start rich:block" />
          <p className="label flex w-full justify-between md:block md:w-auto md:text-right">
            <span className="md:block">{PRODUCT.name} / Haldi</span>
            <span className="md:block">{PRODUCT.price}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
