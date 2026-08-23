export const TYPE_ORDER = [
  "一般",
  "火",
  "水",
  "电",
  "草",
  "冰",
  "格斗",
  "毒",
  "地面",
  "飞行",
  "超能力",
  "虫",
  "岩石",
  "幽灵",
  "龙",
  "恶",
  "钢",
  "妖精",
];

export const TYPE_COLORS: Record<string, string> = {
  一般: "#9096a0",
  火: "#ee8130",
  水: "#6390f0",
  电: "#f7d02c",
  草: "#7ac74c",
  冰: "#96d9d6",
  格斗: "#c22e28",
  毒: "#a33ea1",
  地面: "#e2bf65",
  飞行: "#a98ff3",
  超能力: "#f95587",
  虫: "#a6b91a",
  岩石: "#b6a136",
  幽灵: "#735797",
  龙: "#6f35fc",
  恶: "#705746",
  钢: "#b7b7ce",
  妖精: "#d685ad",
};

export const STAT_META = [
  { key: "statsHp", label: "HP", color: "#e76f51" },
  { key: "statsAtk", label: "攻击", color: "#e63946" },
  { key: "statsDef", label: "防御", color: "#f4a261" },
  { key: "statsSpa", label: "特攻", color: "#457b9d" },
  { key: "statsSpd", label: "特防", color: "#2a9d8f" },
  { key: "statsSpe", label: "速度", color: "#d9a404" },
] as const;

export const GENERATIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
