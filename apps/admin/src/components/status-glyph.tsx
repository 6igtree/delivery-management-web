import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const ring = <circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />;
const disc = <circle cx="7" cy="7" r="6.25" fill="currentColor" />;

// Delivery statuses use the backend's DeliveryStatus names, so
// glyphs[DeliveryStatus[value]] finds the entry. Key order is menu order.
export const glyphs = {
  ORDERED: {
    label: "受注",
    color: "text-gray-400",
    shape: (
      <circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="1.4 2.05" />
    ),
  },
  ASSIGNED: { label: "配車済み", color: "text-gray-500", shape: ring },
  IN_TRANSIT: {
    label: "配送中",
    color: "text-primary",
    shape: (
      <>
        {ring}
        <path d="M7 3.5a3.5 3.5 0 0 1 0 7z" fill="currentColor" />
      </>
    ),
  },
  COMPLETED: {
    label: "完了",
    color: "text-gray-400",
    shape: (
      <>
        {disc}
        <path
          d="M4.4 7.1 6.2 8.9 9.6 5.3"
          fill="none"
          className="stroke-gray-0"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
  },
  ABSENT: {
    label: "不在",
    color: "text-attn",
    shape: (
      <>
        {ring}
        <path d="M4.75 7h4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </>
    ),
  },
  CANCELED: {
    label: "キャンセル",
    color: "text-gray-300",
    shape: (
      <>
        {disc}
        <path d="M5 5l4 4M9 5l-4 4" className="stroke-gray-0" strokeWidth="1.5" strokeLinecap="round" />
      </>
    ),
  },
  ATTENTION: {
    label: "要対応",
    color: "text-attn",
    shape: (
      <>
        <rect x="1" y="1" width="12" height="12" rx="3" fill="currentColor" />
        <path d="M7 4v3.6" className="stroke-gray-0" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="7" cy="10" r="0.95" className="fill-gray-0" />
      </>
    ),
  },
} satisfies Record<string, { label: string; color: string; shape: ReactNode }>;

export type GlyphName = keyof typeof glyphs;

export function StatusGlyph({ status, className, ...props }: { status: GlyphName } & ComponentProps<"svg">) {
  const { label, color, shape } = glyphs[status];
  return (
    <svg
      viewBox="0 0 14 14"
      role="img"
      aria-label={label}
      className={cn("size-3.5 shrink-0", color, className)}
      {...props}
    >
      {shape}
    </svg>
  );
}

// The glyph with its label. ATTENTION reads in vermilion and takes its
// wording from children, such as 遅れ 25 分.
export function Status({
  status,
  children,
  className,
}: {
  status: GlyphName;
  children?: ReactNode;
  className?: string;
}) {
  const attention = status === "ATTENTION";
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap",
        attention ? "gap-1 font-medium text-attn" : "gap-1.5 text-gray-700",
        className,
      )}
    >
      <StatusGlyph status={status} aria-hidden />
      {children ?? glyphs[status].label}
    </span>
  );
}
