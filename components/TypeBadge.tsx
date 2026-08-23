import { TYPE_COLORS } from "@/lib/constants";

export function TypeBadge({ type }: { type: string }) {
  const color = TYPE_COLORS[type] ?? "#9096a0";
  return (
    <span
      className="inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-bold text-white"
      style={{ backgroundColor: color }}
    >
      {type}
    </span>
  );
}
