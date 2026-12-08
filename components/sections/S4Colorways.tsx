import { SECTIONS } from "@/lib/config";
import { SectionShell } from "@/components/ui/SectionShell";
import { COLORWAYS } from "@/lib/theme";

const section = SECTIONS[3];

export function S4Colorways() {
  return (
    <SectionShell section={section} backdrop={
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] hidden select-none md:grid place-items-center">
          <p className="font-deva text-display-xl leading-none text-word [grid-area:1/1]">{COLORWAYS[0].devanagari}</p>
          <p className="display text-display-xl text-word [grid-area:1/1]">{COLORWAYS[0].name}</p>
        </div>
      }>
      <ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Colorways">
        {COLORWAYS.map((c) => (
          <li key={c.id} className="label">
            {c.name}
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
