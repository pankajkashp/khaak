import type { ReactNode } from "react";

type Props = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
};

const base = "display inline-flex min-h-13 items-center justify-center px-4 md:min-h-11 md:px-7 py-4 text-button tracking-label";

const variants = {
  primary: "bg-cta text-cta-fg",
  secondary: "border border-fg text-fg",
} as const;

export const buttonClass = (variant: keyof typeof variants = "primary") => `${base} ${variants[variant]}`;

export function Button({ href, children, variant = "primary" }: Props) {
  return (
    <a href={href} className={buttonClass(variant)}>
      {children}
    </a>
  );
}
