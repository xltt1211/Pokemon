const state = {
  view: "pokedex",
  search: "",
  gen: null,
  type: "",
  classFilter: "",
  moveSearch: "",
  moveType: "",
  moveCat: "",
  selectedMon: null,
  selectedMove: null,
  typeMode: "attack",
  activeAttack: null,
  activeDefense: null,
  compare: [],
};

const $ = (id) => document.getElementById(id);

function hexToRgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function placeholderDataUri(color, text) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="160" height="160" fill="${color}" opacity="0.2"/><text x="80" y="98" font-size="42" text-anchor="middle" fill="${color}" font-family="sans-serif">${text}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

window.monImgError = function (img) {
  const id = img.dataset.id || "?";
  const color = img.dataset.color || "#9096a0";
  if (img.dataset.kind !== "small") {
    img.dataset.kind = "small";
    img.src = `assets/sprites/small/${id}.png`;
  } else {
    img.src = placeholderDataUri(color, `#${id}`);
  }
};

function typeBadge(type) {
  const color = TYPE_COLORS[type] || "#9096a0";
  return `<span class="type-badge" style="--type-color:${color}">${type}</span>`;
}

function num(id) {
  return `#${String(id).padStart(4, "0")}`;
}

function monImg(mon, cls = "", small = false) {
  const color = TYPE_COLORS[mon.types[0]];
  return `<img class="${cls}" src="assets/sprites/${small ? `small/${mon.id}` : mon.id}.png" alt="${mon.nameZh}" data-id="${mon.id}" data-color="${color}" loading="lazy" onerror="monImgError(this)">`;
}

function filteredPokemon() {
  const q = state.search.trim().toLowerCase();
  return POKEMON.filter((p) => {
    if (state.gen && p.generation !== state.gen) return false;
    if (state.type && !p.types.includes(state.type)) return false;
    if (state.classFilter === "legendary" && !p.legendary) return false;
    if (state.classFilter === "mythical" && !p.mythical) return false;
    if (q) {
      const hay = `${p.id} ${p.nameZh} ${p.nameEn} ${p.nameJp} ${p.pinyin}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderPokedex() {
  const list = filteredPokemon();
  $("result-count").textContent = `共 ${list.length} 只`;
  $("pokedex-grid").innerHTML = list
    .map((p) => {
      const soft = hexToRgba(TYPE_COLORS[p.types[0]], 0.13);
      const rarity = p.legendary ? `<span class="rarity">传说</span>` : p.mythical ? `<span class="rarity rarity-my">幻兽</span>` : "";
      return `<button class="mon-card" data-id="${p.id}" style="--soft:${soft}">
        <div class="mon-art">${monImg(p, "art-img")}</div>
        <div class="mon-meta">
          <div class="mon-num">${num(p.id)} · ${p.generation}代${rarity}</div>
          <div class="mon-name">${p.nameZh}</div>
          <div class="mon-en">${p.nameEn}</div>
          <div class="mon-types">${p.types.map(typeBadge).join("")}</div>
        </div>
      </button>`;
    })
    .join("");
  document.querySelectorAll(".mon-card").forEach((card) => {
    card.addEventListener("click", () => openDetail(Number(card.dataset.id)));
  });
}

function statBarRow(mon) {
  return STAT_META.map((s) => {
    const value = mon.stats[s.key];
    const pct = Math.round((value / 255) * 100);
    return `<div class="stat-row">
      <span class="stat-label">${s.label}</span>
      <div class="stat-track"><div class="stat-fill" style="--w:${pct}%;--c:${s.color}"></div></div>
      <span class="stat-value">${value}</span>
    </div>`;
  }).join("");
}

function resistanceGroups(mon) {
  const groups = { 0: [], 0.25: [], 0.5: [], 1: [], 2: [], 4: [] };
  TYPES.forEach((t) => {
    const m = monDefenseMultiplier(t, mon);
    if (groups[m] !== undefined) groups[m].push(t);
    else groups[1].push(t);
  });
  return groups;
}

function resistancePanel(mon) {
  const groups = resistanceGroups(mon);
  const rows = [
    [4, "4 倍弱点"],
    [2, "2 倍弱点"],
    [1, "普通"],
    [0.5, "0.5 倍抵抗"],
    [0.25, "0.25 倍抗性"],
    [0, "免疫"],
  ];
  return rows
    .map(([mult, label]) => {
      const types = groups[mult];
      if (!types.length) return "";
      const cls = mult === 0 ? "is-zero" : mult > 1 ? "is-weak" : mult < 1 ? "is-resist" : "";
      return `<div class="resist-row ${cls}"><span class="resist-label">${label}</span><span class="resist-types">${types.map(typeBadge).join("")}</span></div>`;
    })
    .join("");
}

function evoNodeHtml(id, isCurrent) {
  const node = getEvoNode(id);
  const color = TYPE_COLORS[node.types[0]] || "#9096a0";
  const soft = hexToRgba(color, 0.12);
  return `<div class="evo-node${isCurrent ? " is-current" : ""}" style="--soft:${soft}">
    <img src="assets/sprites/small/${id}.png" alt="${node.zh}" data-id="${id}" data-color="${color}" onerror="monImgError(this)">
    <div class="evo-zh">${node.zh}</div>
    <div class="evo-en">${node.en || num(id)}</div>
    <div class="evo-types">${node.types.map(typeBadge).join("")}</div>
  </div>`;
}

function evoChainHtml(mon) {
  return mon.evoChain
    .map((stage, i) => {
      const nodes = stage.map((id) => evoNodeHtml(id, id === mon.id)).join("");
      let arrow = "";
      if (i < mon.evoChain.length - 1) {
        const nextId = mon.evoChain[i + 1][0];
        const method = getEvoNode(nextId).method || "进化";
        arrow = `<div class="evo-arrow"><span class="evo-method">${method}</span></div>`;
      }
      return `<div class="evo-stage">${nodes}</div>${arrow}`;
    })
    .join("");
}

function learnsetHtml(mon) {
  return `<div class="panel">
    <h2 class="panel-title">招式学习 <span class="panel-note">示例</span></h2>
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>等级</th><th>招式</th><th>属性</th><th>分类</th><th>威力</th><th>命中</th><th>PP</th></tr></thead>
        <tbody>${mon.moves
          .map((row) => {
            const m = MOVES.find((x) => x.zh === row.move);
            return `<tr data-move="${m.zh}">
              <td>${row.level}</td>
              <td class="td-name">${m.zh}<span class="td-en">${m.en}</span></td>
              <td>${typeBadge(m.type)}</td>
              <td>${m.cat}</td>
              <td>${m.power ?? "—"}</td>
              <td>${m.accuracy ?? "—"}</td>
              <td>${m.pp}</td>
            </tr>`;
          })
          .join("")}</tbody>
      </table>
    </div>
  </div>`;
}

function openDetail(id) {
  const mon = POKEMON.find((p) => p.id === id);
  if (!mon) return;
  state.selectedMon = id;
  const soft = hexToRgba(TYPE_COLORS[mon.types[0]], 0.16);
  const total = statTotal(mon);
  $("detail-body").innerHTML = `
    <div class="detail-grid">
      <aside class="detail-art" style="--soft:${soft}">
        <div class="art-frame">${monImg(mon, "detail-img")}</div>
        <div class="detail-title">
          <div class="mon-num">${num(mon.id)} · 第 ${mon.generation} 世代${mon.legendary ? ' <span class="rarity">传说</span>' : mon.mythical ? ' <span class="rarity rarity-my">幻兽</span>' : ""}</div>
          <h1>${mon.nameZh}</h1>
          <div class="mon-en">${mon.nameEn} · ${mon.nameJp}</div>
          <div class="mon-types">${mon.types.map(typeBadge).join("")}</div>
        </div>
        <div class="info-grid">
          <div class="info-chip"><span>分类</span><strong>${mon.category}</strong></div>
          <div class="info-chip"><span>身高</span><strong>${mon.height} m</strong></div>
          <div class="info-chip"><span>体重</span><strong>${mon.weight} kg</strong></div>
          <div class="info-chip"><span>总和</span><strong>${total}</strong></div>
        </div>
      </aside>
      <div class="detail-main">
        <div class="panel">
          <h2 class="panel-title">种族值</h2>
          <div class="stat-list">${statBarRow(mon)}</div>
        </div>
        <div class="panel">
          <h2 class="panel-title">特性</h2>
          <div class="ability-list">
            ${mon.abilities.map((a) => `<span class="ability-chip">${a}</span>`).join("")}
            ${mon.hiddenAbility ? `<span class="ability-chip is-hidden">隐藏 · ${mon.hiddenAbility}</span>` : ""}
          </div>
        </div>
        <div class="panel">
          <h2 class="panel-title">属性抗性</h2>
          <div class="resist-list">${resistancePanel(mon)}</div>
        </div>
      </div>
    </div>
    <div class="panel">
      <h2 class="panel-title">进化链</h2>
      <div class="evo-chain">${evoChainHtml(mon)}</div>
    </div>
    ${learnsetHtml(mon)}
    <div class="panel">
      <h2 class="panel-title">图鉴描述</h2>
      <p class="flavor">${mon.flavor}</p>
    </div>
  `;
  switchView("detail");
  document.querySelectorAll("#detail-body [data-move]").forEach((row) => {
    row.addEventListener("click", () => {
      state.selectedMove = row.dataset.move;
      switchView("moves");
      renderMoves();
    });
  });
  window.scrollTo({ top: 0 });
}

function filteredMoves() {
  const q = state.moveSearch.trim().toLowerCase();
  return MOVES.filter((m) => {
    if (state.moveType && m.type !== state.moveType) return false;
    if (state.moveCat && m.cat !== state.moveCat) return false;
    if (q && !`${m.zh} ${m.en}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

function learnersOf(moveZh) {
  return POKEMON.filter((p) => p.moves.some((r) => r.move === moveZh));
}

function renderMoves() {
  const list = filteredMoves();
  $("moves-body").innerHTML = list
    .map((m) => {
      const active = state.selectedMove === m.zh;
      return `<tr class="${active ? "is-active" : ""}" data-move="${m.zh}">
        <td class="td-name">${m.zh}<span class="td-en">${m.en}</span></td>
        <td>${typeBadge(m.type)}</td>
        <td>${m.cat}</td>
        <td>${m.power ?? "—"}</td>
        <td>${m.accuracy ?? "—"}</td>
        <td>${m.pp}</td>
      </tr>`;
    })
    .join("");
  if (!list.some((m) => m.zh === state.selectedMove)) {
    state.selectedMove = list[0]?.zh ?? null;
  }
  renderMoveDetail();
  document.querySelectorAll("#moves-body [data-move]").forEach((row) => {
    row.addEventListener("click", () => {
      state.selectedMove = row.dataset.move;
      renderMoves();
    });
  });
}

function renderMoveDetail() {
  const m = MOVES.find((x) => x.zh === state.selectedMove);
  if (!m) {
    $("move-detail").innerHTML = `<p class="empty-tip">选择一个招式查看详情</p>`;
    return;
  }
  const learners = learnersOf(m.zh);
  const flags = [];
  if (m.priority !== 0) flags.push(`优先度 ${m.priority}`);
  if (m.contact) flags.push("接触");
  $("move-detail").innerHTML = `
    <div class="move-head">
      <h2>${m.zh}</h2>
      <div class="mon-en">${m.en}</div>
      <div class="mon-types">${typeBadge(m.type)}<span class="cat-chip">${m.cat}</span></div>
    </div>
    <dl class="move-stats">
      <div><dt>威力</dt><dd>${m.power ?? "—"}</dd></div>
      <div><dt>命中</dt><dd>${m.accuracy ?? "—"}</dd></div>
      <div><dt>PP</dt><dd>${m.pp}</dd></div>
    </dl>
    ${flags.length ? `<div class="flag-row">${flags.map((f) => `<span class="flag-chip">${f}</span>`).join("")}</div>` : ""}
    <p class="move-desc">${m.desc}</p>
    <h3 class="aside-title">可学习示例</h3>
    <div class="learner-list">
      ${learners.length ? learners.map((p) => `<button class="learner-chip" data-id="${p.id}">${monImg(p, "learner-img", true)}${p.nameZh}</button>`).join("") : `<span class="muted">—</span>`}
    </div>
  `;
  document.querySelectorAll(".learner-chip").forEach((btn) => {
    btn.addEventListener("click", () => openDetail(Number(btn.dataset.id)));
  });
}

function multCell(att, def) {
  const m = effectiveness(att, def);
  const active = (state.activeAttack === att && state.activeDefense === def) || (state.activeAttack === att && state.typeMode === "attack") || (state.activeDefense === def && state.typeMode === "defense");
  const cls = m === 0 ? "mult-0" : m === 0.5 ? "mult-half" : m === 2 ? "mult-two" : "";
  const label = m === 1 ? "" : m;
  return `<td class="mult-cell ${cls}${active ? " is-active" : ""}" data-att="${att}" data-def="${def}">${label}</td>`;
}

function renderTypeTable() {
  const head = `<tr><th class="corner"></th>${TYPES.map((t) => `<th class="type-col">${t}</th>`).join("")}</tr>`;
  const rows = TYPES.map(
    (att) => `<tr class="${state.activeAttack === att ? "is-active" : ""}"><th class="type-row">${att}</th>${TYPES.map((def) => multCell(att, def)).join("")}</tr>`,
  ).join("");
  $("type-table").innerHTML = `${head}${rows}`;

  document.querySelectorAll(".type-row").forEach((th) => {
    th.addEventListener("click", () => {
      if (state.typeMode === "attack") {
        state.activeAttack = th.textContent;
        state.activeDefense = null;
        renderTypeTable();
        renderTypeSummary();
      }
    });
  });
  document.querySelectorAll(".type-col").forEach((th) => {
    th.addEventListener("click", () => {
      if (state.typeMode === "defense") {
        state.activeDefense = th.textContent;
        state.activeAttack = null;
        renderTypeTable();
        renderTypeSummary();
      }
    });
  });
  document.querySelectorAll(".mult-cell").forEach((td) => {
    td.addEventListener("click", () => {
      state.activeAttack = td.dataset.att;
      state.activeDefense = td.dataset.def;
      renderTypeTable();
      renderTypeSummary();
    });
  });
}

function renderTypeSummary() {
  const box = $("type-summary");
  if (state.typeMode === "attack") {
    if (!state.activeAttack) {
      box.innerHTML = `<p class="summary-hint">点击左侧属性，查看它的打击面</p>`;
      return;
    }
    const att = state.activeAttack;
    const two = TYPES.filter((d) => effectiveness(att, d) === 2);
    const half = TYPES.filter((d) => effectiveness(att, d) === 0.5);
    const zero = TYPES.filter((d) => effectiveness(att, d) === 0);
    box.innerHTML = `
      <div class="summary-line">${typeBadge(att)} 打击面 · 克制 ${two.length} / 抵抗 ${half.length} / 无效 ${zero.length}</div>
      ${two.length ? `<div class="summary-row"><span class="sum-label sum-weak">2 倍</span>${two.map(typeBadge).join("")}</div>` : ""}
      ${half.length ? `<div class="summary-row"><span class="sum-label sum-resist">0.5 倍</span>${half.map(typeBadge).join("")}</div>` : ""}
      ${zero.length ? `<div class="summary-row"><span class="sum-label sum-zero">无效</span>${zero.map(typeBadge).join("")}</div>` : ""}
      ${state.activeDefense ? `<p class="summary-hint">${typeBadge(att)} 攻击 ${typeBadge(state.activeDefense)}：${effectiveness(att, state.activeDefense)} 倍</p>` : ""}
    `;
  } else {
    if (!state.activeDefense) {
      box.innerHTML = `<p class="summary-hint">点击顶部属性，查看它的防守面</p>`;
      return;
    }
    const def = state.activeDefense;
    const weak = TYPES.filter((a) => effectiveness(a, def) === 2);
    const resist = TYPES.filter((a) => effectiveness(a, def) === 0.5);
    const zero = TYPES.filter((a) => effectiveness(a, def) === 0);
    box.innerHTML = `
      <div class="summary-line">${typeBadge(def)} 防守面 · 弱点 ${weak.length} / 抵抗 ${resist.length} / 免疫 ${zero.length}</div>
      ${weak.length ? `<div class="summary-row"><span class="sum-label sum-weak">2 倍</span>${weak.map(typeBadge).join("")}</div>` : ""}
      ${resist.length ? `<div class="summary-row"><span class="sum-label sum-resist">0.5 倍</span>${resist.map(typeBadge).join("")}</div>` : ""}
      ${zero.length ? `<div class="summary-row"><span class="sum-label sum-zero">免疫</span>${zero.map(typeBadge).join("")}</div>` : ""}
      ${state.activeAttack ? `<p class="summary-hint">${typeBadge(state.activeAttack)} 攻击 ${typeBadge(def)}：${effectiveness(state.activeAttack, def)} 倍</p>` : ""}
    `;
  }
}

function renderCompare() {
  const mons = state.compare.map((id) => POKEMON.find((p) => p.id === id)).filter(Boolean);
  $("compare-slots").innerHTML =
    mons.length === 0
      ? `<p class="empty-tip">从列表添加 2-4 只宝可梦</p>`
      : mons
          .map(
            (p) => `<span class="slot-chip">
              ${monImg(p, "slot-img", true)}
              <span>${p.nameZh}</span>
              <button class="slot-remove" data-id="${p.id}" aria-label="移除">×</button>
            </span>`,
          )
          .join("");
  document.querySelectorAll(".slot-remove").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.compare = state.compare.filter((id) => id !== Number(btn.dataset.id));
      renderCompare();
    });
  });

  if (mons.length < 2) {
    $("compare-body").innerHTML = "";
    return;
  }
  const maxStat = Math.max(...mons.map((p) => statTotal(p)));
  const headers = mons
    .map((p) => `<th>${monImg(p, "head-img", true)}<span class="head-name">${p.nameZh}</span><span class="td-en">${num(p.id)}</span></th>`)
    .join("");
  const rows = STAT_META.map((s) => {
    return `<tr><th class="stat-head" style="--c:${s.color}">${s.label}</th>${mons
      .map((p) => {
        const v = p.stats[s.key];
        const w = Math.round((v / 255) * 100);
        return `<td><div class="cmp-cell"><div class="cmp-bar"><div class="cmp-fill" style="--w:${w}%;--c:${s.color}"></div></div><span class="cmp-val">${v}</span></div></td>`;
      })
      .join("")}</tr>`;
  }).join("");
  const totalRow = `<tr><th class="stat-head" style="--c:#20242e">总和</th>${mons
    .map((p) => `<td><div class="cmp-cell"><div class="cmp-bar"><div class="cmp-fill" style="--w:${Math.round((statTotal(p) / maxStat) * 100)}%;--c:#20242e"></div></div><span class="cmp-val">${statTotal(p)}</span></div></td>`)
    .join("")}</tr>`;
  $("compare-body").innerHTML = `<div class="table-wrap"><table class="compare-table"><thead><tr><th class="corner"></th>${headers}</tr></thead><tbody>${rows}${totalRow}</tbody></table></div>`;
}

function switchView(view) {
  state.view = view;
  document.querySelectorAll(".tab").forEach((tab) => tab.classList.toggle("is-active", tab.dataset.view === view));
  document.querySelectorAll("[data-view-panel]").forEach((panel) => panel.classList.toggle("is-active", panel.dataset.viewPanel === view));
}

function init() {
  const gens = [1, 2, 3, 4, 5, 6, 7, 8];
  $("gen-chips").innerHTML = `<button class="chip is-active" data-gen="">全部世代</button>${gens.map((g) => `<button class="chip" data-gen="${g}">${g}代</button>`).join("")}`;
  $("type-filter").innerHTML = `<option value="">全部属性</option>${TYPES.map((t) => `<option>${t}</option>`).join("")}`;
  $("move-type-filter").innerHTML = `<option value="">全部属性</option>${TYPES.map((t) => `<option>${t}</option>`).join("")}`;
  $("compare-select").innerHTML = POKEMON.map((p) => `<option value="${p.id}">${num(p.id)} ${p.nameZh}</option>`).join("");

  document.querySelectorAll("#gen-chips .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.gen = chip.dataset.gen ? Number(chip.dataset.gen) : null;
      document.querySelectorAll("#gen-chips .chip").forEach((c) => c.classList.toggle("is-active", c === chip));
      renderPokedex();
    });
  });
  $("search-input").addEventListener("input", (e) => {
    state.search = e.target.value;
    renderPokedex();
  });
  $("type-filter").addEventListener("change", (e) => {
    state.type = e.target.value;
    renderPokedex();
  });
  $("class-filter").addEventListener("change", (e) => {
    state.classFilter = e.target.value;
    renderPokedex();
  });
  $("detail-back").addEventListener("click", () => switchView("pokedex"));

  $("move-search").addEventListener("input", (e) => {
    state.moveSearch = e.target.value;
    renderMoves();
  });
  $("move-type-filter").addEventListener("change", (e) => {
    state.moveType = e.target.value;
    renderMoves();
  });
  $("move-cat-filter").addEventListener("change", (e) => {
    state.moveCat = e.target.value;
    renderMoves();
  });

  document.querySelectorAll("#type-mode .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.typeMode = btn.dataset.mode;
      state.activeAttack = null;
      state.activeDefense = null;
      document.querySelectorAll("#type-mode .seg-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderTypeTable();
      renderTypeSummary();
    });
  });

  $("compare-add").addEventListener("click", () => {
    const id = Number($("compare-select").value);
    if (!state.compare.includes(id) && state.compare.length < 4) {
      state.compare.push(id);
      renderCompare();
    }
  });
  $("compare-clear").addEventListener("click", () => {
    state.compare = [];
    renderCompare();
  });

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => switchView(tab.dataset.view));
  });

  renderPokedex();
  renderMoves();
  renderTypeTable();
  renderTypeSummary();
  renderCompare();
}

document.addEventListener("DOMContentLoaded", init);
