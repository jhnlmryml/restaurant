import { ArrowUpRight } from "lucide-react";

export function PremiumButton({
  children,
  href,
  variant = "solid",
}: {
  children: React.ReactNode;
  href: string;
  variant?: "solid" | "outline";
}) {
  const text = String(children);
  return (
    <a className={`premium-button premium-button--${variant}`} href={href}>
      <span className="premium-button__surface">
        <span className="premium-button__copy">
          <span className="premium-button__label">{text}</span>
          <span className="premium-button__label premium-button__label--roll" aria-hidden="true">
            {text}
          </span>
        </span>
        <span className="premium-button__arrow" aria-hidden="true">
          <ArrowUpRight size={14} strokeWidth={1.6} />
        </span>
      </span>
    </a>
  );
}