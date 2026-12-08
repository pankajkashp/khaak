import { SECTIONS } from "@/lib/config";
import { SectionShell } from "@/components/ui/SectionShell";
import { SPECS } from "@/lib/config";
import { SpecBox } from "@/components/ui/SpecBox";

const section = SECTIONS[2];

export function S3Layers() {
  return (
    <SectionShell section={section}>
      <dl className="grid grid-cols-2 gap-3">
        {SPECS.map((spec) => (
          <SpecBox key={spec.label} label={spec.label} value={spec.value} />
        ))}
      </dl>
    </SectionShell>
  );
}
