import { JSX } from "react";

type Props = JSX.IntrinsicElements["input"] & {
  label?: string;
  helperId?: string;
};
export default function Input({ label, helperId, ...props }: Props) {
  return (
    <label style={{ display: "block", marginBottom: 8 }}>
      {label && (
        <span style={{ display: "block", marginBottom: 4 }}>{label}</span>
      )}
      <input
        aria-describedby={helperId}
        {...props}
        style={{
          padding: 8,
          border: "1px solid #ccc",
          borderRadius: 6,
          width: "100%",
        }}
      />
    </label>
  );
}
