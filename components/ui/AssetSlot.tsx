export function AssetSlot({ assets, className = "" }: { assets: readonly string[]; className?: string }) {
  if (assets.length === 0) return null;
  return (
    <figure
      className={`flex items-end justify-between gap-4 border border-dashed border-line p-4 ${className}`}
      aria-label="Asset placeholder"
    >
      <figcaption className="label whitespace-nowrap">Asset pending</figcaption>
      <ul className="label text-right">
        {assets.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
    </figure>
  );
}
