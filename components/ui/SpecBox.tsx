export function SpecBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line px-4 py-3">
      <dt className="label opacity-80">{label}</dt>
      <dd className="label mt-1">{value}</dd>
    </div>
  );
}
