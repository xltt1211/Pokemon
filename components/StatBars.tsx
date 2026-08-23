import { STAT_META } from "@/lib/constants";

type StatFields = {
  statsHp: number;
  statsAtk: number;
  statsDef: number;
  statsSpa: number;
  statsSpd: number;
  statsSpe: number;
};

export function StatBars({ stats }: { stats: StatFields }) {
  return (
    <div className="flex flex-col gap-2">
      {STAT_META.map((s) => {
        const value = stats[s.key] ?? 0;
        const pct = Math.min(100, Math.round((value / 255) * 100));
        return (
          <div key={s.key} className="grid grid-cols-[52px_1fr_40px] items-center gap-3">
            <span className="text-sm font-semibold text-muted">{s.label}</span>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full"
                style={{ width: `${pct}%`, backgroundColor: s.color }}
              />
            </div>
            <span className="text-right text-sm font-extrabold">{value}</span>
          </div>
        );
      })}
    </div>
  );
}
