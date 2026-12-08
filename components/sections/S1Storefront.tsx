import { SECTIONS } from "@/lib/config";
import { SectionShell } from "@/components/ui/SectionShell";

const section = SECTIONS[0];

export function S1Storefront() {
  return (
    <SectionShell section={section}>
    </SectionShell>
  );
}
