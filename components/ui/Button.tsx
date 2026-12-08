import type { ReactNode } from "react";

type Props = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
};

const base = "display inline-flex min-h-11 items-center px-7 py-4 text-button tracking-label";

const variants = {
  primary: "bg-cta text-cta-fg",
  secondary: "border border-fg text-fg",
} as const;

export function Button({ href, children, variant = "primary" }: Props) {
  return (
    <a href={href} className={`${base} ${variants[variant]}`}>
      {children}
    </a>
  );
}
