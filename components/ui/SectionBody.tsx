import type { SectionDef } from "@/lib/config";

export function SectionBody({ section }: { section: SectionDef }) {
  const calm = section.calm?.body;
  if (!calm) return section.body;
  return (
    <>
      <span className="hidden rich:inline">{section.body}</span>
      <span className="rich:hidden">{calm}</span>
    </>
  );
}
