import { ButtonHTMLAttributes, PropsWithChildren } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
  loading?: boolean;
};

export default function Button({
  children,
  variant = "primary",
  loading,
  ...rest
}: PropsWithChildren<Props>) {
  const base = "px-3 py-2 rounded border";
  const style =
    variant === "primary"
      ? "bg-black text-white"
      : variant === "danger"
      ? "bg-red-600 text-white"
      : "bg-gray-200";
  return (
    <button
      aria-busy={!!loading}
      {...rest}
      className={`${base} ${style} ${rest.className ?? ""}`}
    >
      {loading ? "…" : children}
    </button>
  );
}
