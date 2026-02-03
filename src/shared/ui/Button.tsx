import type { ButtonHTMLAttributes } from "react";
import clsx from "clsx";
import { useDevLogOnce } from "../logging/useDevLogOnce";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
};

export default function Button({ className, variant = "secondary", ...props }: Props) {
  useDevLogOnce("[Button::render]");

  const base =
    "inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const variants: Record<NonNullable<Props["variant"]>, string> = {
    primary: "bg-slate-900 text-white hover:bg-slate-800 focus:ring-slate-900",
    secondary: "bg-white text-slate-900 ring-1 ring-slate-200 hover:bg-slate-50 focus:ring-slate-900",
    danger: "bg-rose-600 text-white hover:bg-rose-500 focus:ring-rose-600",
  };

  return <button className={clsx(base, variants[variant], className)} {...props} />;
}

