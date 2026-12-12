import { ArrowUpRight } from "lucide-react";
import "./premium-button.css";

export function PremiumButton({
  children,
  href,
  variant = "solid",
  context = "cream",
  disabled = false,
}: {
  children: React.ReactNode;
  href: string;
  variant?: "solid" | "outline";
  context?: "red" | "yellow" | "cream" | "green" | "dark";
  disabled?: boolean;
}) {
  const text = String(children);
  return (
    <a
      className={`premium-button premium-button--${variant} premium-button--on-${context}`}
      href={disabled ? undefined : href}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : undefined}
    >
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
