"use client";

import { useMemo, useState } from "react";
import {
  damageRange,
  statAfterStages,
  weatherMultiplier,
} from "@/lib/damage";
import { TypeBadge } from "@/components/TypeBadge";

type CalcPokemon = {
  id: number;
  nameZh: string;
  nameEn: string;
  type1: string;
  type2: string | null;
  spriteUrl: string | null;
  statsHp: number;
  statsAtk: number;
  statsDef: number;
  statsSpa: number;
  statsSpd: number;
  statsSpe: number;
};

type CalcMove = {
  id: number;
  nameZh: string;
  nameEn: string;
  typeName: string;
  cat: string;
  power: number | null;
  accuracy: number | null;
};

type TypeMap = Record<string, Record<string, number>>;

const STAGES = Array.from({ length: 13 }, (_, i) => i - 6);

export function DamageCalculator({
  pokemon,
  moves,
  typeMap,
}: {
  pokemon: CalcPokemon[];
  moves: CalcMove[];
  typeMap: TypeMap;
}) {
  const [attackerId, setAttackerId] = useState<number>(pokemon[0]?.id ?? 0);
  const [defenderId, setDefenderId] = useState<number>(pokemon[1]?.id ?? pokemon[0]?.id ?? 0);
  const [moveId, setMoveId] = useState<number>(() => moves.find((m) => m.power != null)?.id ?? moves[0]?.id ?? 0);
  const [level, setLevel] = useState(50);
  const [atkStage, setAtkStage] = useState(0);
  const [defStage, setDefStage] = useState(0);
  const [weather, setWeather] = useState("none");
  const [critical, setCritical] = useState(false);
  const [burn, setBurn] = useState(false);
  const [attackerQuery, setAttackerQuery] = useState("");
  const [defenderQuery, setDefenderQuery] = useState("");
  const [moveQuery, setMoveQuery] = useState("");
  const [catFilter, setCatFilter] = useState("");

  const attacker = pokemon.find((p) => p.id === attackerId);
  const defender = pokemon.find((p) => p.id === defenderId);
  const move = moves.find((m) => m.id === moveId);

  const filteredAttackers = useMemo(() => {
    const q = attackerQuery.trim();
    const list = pokemon.filter(
      (p) =>
        !q ||
        p.nameZh.includes(q) ||
        p.nameEn.toLowerCase().includes(q.toLowerCase()) ||
        String(p.id).includes(q),
    );
    return attacker && !list.some((p) => p.id === attacker.id) ? [attacker, ...list] : list;
  }, [pokemon, attackerQuery, attacker]);

  const filteredDefenders = useMemo(() => {
    const q = defenderQuery.trim();
    const list = pokemon.filter(
      (p) =>
        !q ||
        p.nameZh.includes(q) ||
        p.nameEn.toLowerCase().includes(q.toLowerCase()) ||
        String(p.id).includes(q),
    );
    return defender && !list.some((p) => p.id === defender.id) ? [defender, ...list] : list;
  }, [pokemon, defenderQuery, defender]);

  const filteredMoves = useMemo(() => {
    const q = moveQuery.trim();
    const list = moves.filter(
      (m) =>
        (!catFilter || m.cat === catFilter) &&
        (!q ||
          m.nameZh.includes(q) ||
          m.nameEn.toLowerCase().includes(q.toLowerCase())),
    );
    return move && !list.some((m) => m.id === move.id) ? [move, ...list] : list;
  }, [moves, moveQuery, catFilter, move]);

  const result = useMemo(() => {
    if (!attacker || !defender || !move || move.power == null) return null;
    const statKey = move.cat === "特殊" ? "statsSpa" : "statsAtk";
    const defKey = move.cat === "特殊" ? "statsSpd" : "statsDef";
    const atk = statAfterStages(attacker[statKey], atkStage);
    const def = statAfterStages(defender[defKey], defStage);
    const stab =
      attacker.type1 === move.typeName || attacker.type2 === move.typeName ? 1.5 : 1;
    const effectiveness =
      (typeMap[defender.type1]?.[move.typeName] ?? 1) *
      (defender.type2 ? (typeMap[defender.type2]?.[move.typeName] ?? 1) : 1);
    const weatherMod = weatherMultiplier(weather, move.typeName);
    const range = damageRange({
      level,
      power: move.power,
      attack: atk,
      defense: def,
      stab,
      effectiveness,
      critical,
      burn: burn && move.cat === "物理",
      weather: weatherMod,
      other: 1,
    });
    return {
      range,
      effectiveness,
      atk,
      def,
      hpPctMin: (range.min / defender.statsHp) * 100,
      hpPctMax: (range.max / defender.statsHp) * 100,
    };
  }, [attacker, defender, move, typeMap, atkStage, defStage, level, weather, critical, burn]);

  const effLabel =
    result == null
      ? ""
      : result.effectiveness === 0
        ? "免疫"
        : result.effectiveness >= 2
          ? `${result.effectiveness} 倍克制`
          : result.effectiveness < 1
            ? `${result.effectiveness} 倍抵抗`
            : "效果普通";

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-extrabold">对战参数</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            攻击方
            <input
              value={attackerQuery}
              onChange={(e) => setAttackerQuery(e.target.value)}
              placeholder="搜索编号 / 名称"
              className="rounded-lg border border-line bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-300 focus:bg-white"
            />
            <select
              value={attackerId}
              onChange={(e) => setAttackerId(Number(e.target.value))}
              className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
            >
              {filteredAttackers.map((p) => (
                <option key={p.id} value={p.id}>
                  #{String(p.id).padStart(4, "0")} {p.nameZh}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            防御方
            <input
              value={defenderQuery}
              onChange={(e) => setDefenderQuery(e.target.value)}
              placeholder="搜索编号 / 名称"
              className="rounded-lg border border-line bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-300 focus:bg-white"
            />
            <select
              value={defenderId}
              onChange={(e) => setDefenderId(Number(e.target.value))}
              className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
            >
              {filteredDefenders.map((p) => (
                <option key={p.id} value={p.id}>
                  #{String(p.id).padStart(4, "0")} {p.nameZh}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            招式
            <div className="flex gap-2">
              <input
                value={moveQuery}
                onChange={(e) => setMoveQuery(e.target.value)}
                placeholder="搜索招式"
                className="min-w-0 flex-1 rounded-lg border border-line bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-300 focus:bg-white"
              />
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="rounded-lg border border-line bg-white px-2 py-2 text-sm"
              >
                <option value="">全部</option>
                <option value="物理">物理</option>
                <option value="特殊">特殊</option>
                <option value="变化">变化</option>
              </select>
            </div>
            <select
              value={moveId}
              onChange={(e) => setMoveId(Number(e.target.value))}
              className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
            >
              {filteredMoves.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nameZh}（{m.power ?? "—"}）
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            等级
            <input
              type="number"
              min={1}
              max={100}
              value={level}
              onChange={(e) =>
                setLevel(Math.max(1, Math.min(100, Number(e.target.value) || 1)))
              }
              className="rounded-lg border border-line bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-300 focus:bg-white"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            攻击能力等级
            <select
              value={atkStage}
              onChange={(e) => setAtkStage(Number(e.target.value))}
              className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s > 0 ? `+${s}` : s}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            防御能力等级
            <select
              value={defStage}
              onChange={(e) => setDefStage(Number(e.target.value))}
              className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s > 0 ? `+${s}` : s}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            天气
            <select
              value={weather}
              onChange={(e) => setWeather(e.target.value)}
              className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
            >
              <option value="none">无天气</option>
              <option value="sun">大晴天</option>
              <option value="rain">下雨</option>
            </select>
          </label>

          <div className="flex items-end gap-4">
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={critical}
                onChange={(e) => setCritical(e.target.checked)}
                className="h-4 w-4"
              />
              会心一击
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={burn}
                onChange={(e) => setBurn(e.target.checked)}
                className="h-4 w-4"
              />
              灼伤
            </label>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-extrabold">伤害结果</h2>
        {!move?.power ? (
          <div className="text-sm text-muted">变化招式没有威力，无法计算伤害</div>
        ) : !result ? (
          <div className="text-sm text-muted">请选择攻击方、防御方与招式</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="text-xs font-bold text-muted">最低伤害</div>
                <div className="mt-1 text-3xl font-extrabold text-red-600">
                  {result.range.min}
                </div>
              </div>
              <div className="text-lg font-bold text-muted">~</div>
              <div className="text-center">
                <div className="text-xs font-bold text-muted">最高伤害</div>
                <div className="mt-1 text-3xl font-extrabold">{result.range.max}</div>
              </div>
            </div>
            <div className="flex flex-wrap items-start gap-2">
              <TypeBadge type={move.typeName} />
              <span
                className={
                  "rounded-lg px-2 py-0.5 text-xs font-bold " +
                  (result.effectiveness >= 2
                    ? "bg-red-50 text-red-700"
                    : result.effectiveness < 1 && result.effectiveness > 0
                      ? "bg-blue-50 text-blue-700"
                      : result.effectiveness === 0
                        ? "bg-gray-100 text-gray-700"
                        : "bg-slate-100 text-gray-700")
                }
              >
                {effLabel}
              </span>
              <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-bold text-gray-700">
                占 HP {result.hpPctMin.toFixed(1)}% ~ {result.hpPctMax.toFixed(1)}%
              </span>
              <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-bold text-gray-700">
                实际攻 {result.atk} / 防 {result.def}
              </span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
