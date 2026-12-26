/* farm.js — ?v=164 1단계-B 지연 로딩 청크 · 원본 src/farm.js · build.py 가 생성(직접 수정하지 말 것) */
(function () {
'use strict';
var G = window.__G;
var $ = G.$; var DKD = G.DKD; var RANK = G.RANK; var dkdFmt = G.dkdFmt; var dkdReward = G.dkdReward; var hideOverlay = G.hideOverlay; var maxAniso = G.maxAniso; var showOverlay = G.showOverlay; var state = G.state; var toast = G.toast; var trKstDate = G.trKstDate; var twBox = G.twBox; var twCyl = G.twCyl; var twTextTexture = G.twTextTexture;
/* ══════════════════════════════════════════════════════════════════════════
   🌾 독도 해변 농장 (?v=71) — 1층 야외 해변 데크 남쪽으로 이어지는 해변 농장
   ──────────────────────────────────────────────────────────────────────────
   (2026-12-07 지시: "농장 만들어줘" · "장소는 1층 해변 데크로 나가 농장 입구를
    만들고 그 입구에는 씨앗과 농기구를 파는 상점, 그 옆 상점에는 수확한
    농산물을 사는 상점" · "농산물 종류는 쌀,배추,고추,사과,배")

   · 동선  데크 남쪽 난간(x 41.2~50.8)을 열고 바다 위 목재 부두(다리)를 놓아
           해변 섬(농장)으로 걸어 들어간다. 섬 위에서 논·밭·과수원을 오간다.
   · 입구  🌾 아치 입구 → 왼쪽 🌱 씨앗·농기구 나눔 상점(무료) /
           오른쪽 🧺 농산물 매입 상점(기본 10 DKD − 수수료 2 DKD = +8 DKD)
   · 재배  논(쌀) · 밭(배추·고추) · 과수원(사과·배) — 칸을 눌러 심고·물 주고·수확
   · 저장  localStorage 'mg_farm_v1' (심은 작물·가방·도감·오늘 판매 횟수)
   · DKD   판매 대금·도감 보너스는 dkdReward() 한 곳을 지나 지갑·서버 원장에 반영
   ══════════════════════════════════════════════════════════════════════════ */

var FARM = {
  KEY: 'mg_farm_v1',
  X0: 24.4, X1: 66, Z0: 88.4, Z1: 134,
  WALK_Z1: 133.2,                 // 걸어 다닐 수 있는 남쪽 끝
  PIER: { x0: 41.6, x1: 50.4, z0: 79.4, z1: 88.6 },
  GATE: { x0: 41.2, x1: 50.8, z: 88.7 },
  SELL: 10, FEE: 2, GOLDEN_X: 2, DAILY: 10, DEX_BONUS: 15, GOLDEN_RATE: 0.10,
  GRAB_SEEDS: 3,
  plots: [], st: null, group: null, uiTimer: null, tickTimer: null,
  openPlot: null, receipt: null, M: null
};

/* 🌾🥬🌶️🍎🍐 — 성장 시간(초)은 작물마다 다르게, 매입가는 5종 모두 같다(확정) */
FARM.crops = [
  { id: 'cabbage', name: '배추', emoji: '🥬', grow: 30, kind: 'field' },
  { id: 'chili', name: '고추', emoji: '🌶️', grow: 40, kind: 'field' },
  { id: 'rice', name: '쌀', emoji: '🌾', grow: 50, kind: 'paddy' },
  { id: 'apple', name: '사과', emoji: '🍎', grow: 60, kind: 'orchard' },
  { id: 'pear', name: '배', emoji: '🍐', grow: 70, kind: 'orchard' }
];
FARM.tools = [
  { id: 'hoe', name: '호미', emoji: '⛏️', desc: '수확에 필요' },
  { id: 'can', name: '물뿌리개', emoji: '💧', desc: '물 주기 · 성장 2배' }
];

function farmCrop(id) {
  for (var i = 0; i < FARM.crops.length; i++) if (FARM.crops[i].id === id) return FARM.crops[i];
  return null;
}
function farmCropsOfKind(kind) {
  return FARM.crops.filter(function (c) { return c.kind === kind; });
}
function farmKindName(kind) {
  return kind === 'paddy' ? '논' : (kind === 'field' ? '밭' : '과수원');
}
function farmKindIcon(kind) {
  return kind === 'paddy' ? '🌾' : (kind === 'field' ? '🥬' : '🍎');
}
function farmNow() { return Date.now(); }
function farmSecs(ms) {
  var n = Math.max(0, Math.ceil(ms / 1000));
  if (n >= 60) return Math.floor(n / 60) + '분 ' + (n % 60) + '초';
  return n + '초';
}

/* ── 재질 ─────────────────────────────────────────────────────────────── */
function farmMats() {
  if (FARM.M) return FARM.M;
  function m(c, r, mt) {
    var x = new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.9 : r, metalness: mt || 0 });
    x.color.convertSRGBToLinear();
    return x;
  }
  FARM.M = {
    wood: m(0x9a7550, 0.86, 0.04),
    woodDark: m(0x63452c, 0.9, 0.03),
    woodLight: m(0xb8936a, 0.84, 0.04),
    soil: m(0x6a5038, 0.97),
    soilWet: m(0x463527, 0.95),
    grass: m(0x5f9150, 0.94),
    grassDark: m(0x3f6b38, 0.95),
    sand: m(0xd8c69c, 0.97),
    rock: m(0x8f8b81, 0.92),
    water: new THREE.MeshStandardMaterial({ color: 0x2a7d8c, transparent: true, opacity: 0.62, roughness: 0.09, metalness: 0.22 }),
    leaf: m(0x2f7a3a, 0.92),
    leafLight: m(0x64a84a, 0.9),
    leafGold: m(0xd3ab35, 0.86),
    stalk: m(0x4f7f34, 0.93),
    stalkGold: m(0xc9a63f, 0.86),
    apple: m(0xc62828, 0.52, 0.04),
    pear: m(0xd9c04a, 0.5, 0.04),
    chili: m(0xc0392b, 0.5, 0.04),
    cabbage: m(0x8dbf62, 0.9),
    cabbageIn: m(0xd9e9ad, 0.86),
    straw: m(0xd6b56a, 0.94),
    cloth: m(0x2f6f9e, 0.94),
    cloth2: m(0x9e5a2f, 0.94),
    clothRed: m(0xb4433a, 0.94),
    white: m(0xf2efe2, 0.86),
    metal: m(0x9aa3ad, 0.42, 0.55),
    gold: m(0xc9a227, 0.34, 0.5)
  };
  return FARM.M;
}

/* ── 바닥 텍스처(섬 흙·풀) ────────────────────────────────────────────── */
function farmGroundTexture() {
  var S = 256, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  var c = cv.getContext('2d');
  c.fillStyle = '#6e9a58'; c.fillRect(0, 0, S, S);
  for (var i = 0; i < 240; i++) {
    var g = 70 + Math.random() * 70;
    c.fillStyle = 'rgba(' + Math.floor(g * 0.55) + ',' + Math.floor(g + 30) + ',' + Math.floor(g * 0.55) + ',.5)';
    c.fillRect(Math.random() * S, Math.random() * S, 2 + Math.random() * 8, 2 + Math.random() * 8);
  }
  for (var k = 0; k < 40; k++) {
    c.fillStyle = 'rgba(150,124,86,' + (0.12 + Math.random() * 0.2) + ')';
    c.beginPath();
    c.arc(Math.random() * S, Math.random() * S, 3 + Math.random() * 9, 0, Math.PI * 2);
    c.fill();
  }
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

/* ── 재배 구역 정의 (논 6 · 밭 6 · 과수원 8 = 20칸) ──────────────────── */
function farmPlotDefs() {
  var defs = [], cols, rows, i, j, n = 0;
  /* 논 — 서쪽 x 25.1~42.8, z 103~120 (3열 × 2줄) */
  cols = [27.7, 33.9, 40.1];
  rows = [106.7, 116.3];
  for (j = 0; j < rows.length; j++) for (i = 0; i < cols.length; i++) {
    defs.push({ idx: n++, kind: 'paddy', x: cols[i], z: rows[j], w: 5.2, d: 7.4, no: (j * 3 + i + 1) });
  }
  /* 밭 — 동쪽 x ~65.4, z 103~120 (3열 × 2줄) */
  cols = [51.5, 57.2, 62.9];
  for (j = 0; j < rows.length; j++) for (i = 0; i < cols.length; i++) {
    defs.push({ idx: n++, kind: 'field', x: cols[i], z: rows[j], w: 5.0, d: 7.4, no: (j * 3 + i + 1) });
  }
  /* 과수원 — 남쪽 z 122.5~132.5, 중앙 통로(x 44~48)를 비켜 4열 × 2줄 */
  cols = [29.6, 37.4, 54.4, 62.2];
  rows = [124.8, 130.2];
  for (j = 0; j < rows.length; j++) for (i = 0; i < cols.length; i++) {
    defs.push({ idx: n++, kind: 'orchard', x: cols[i], z: rows[j], w: 6.4, d: 4.6, no: (j * 4 + i + 1) });
  }
  return defs;
}

/* ── 저장 ─────────────────────────────────────────────────────────────── */
function farmBlankInv() {
  var o = { seeds: {}, tools: {}, crops: {}, gold: {} };
  FARM.crops.forEach(function (c) { o.seeds[c.id] = 0; o.crops[c.id] = 0; o.gold[c.id] = 0; });
  FARM.tools.forEach(function (t) { o.tools[t.id] = false; });
  return o;
}
FARM.load = function () {
  var d = {};
  try { d = JSON.parse(localStorage.getItem(FARM.KEY) || '{}') || {}; } catch (e) { d = {}; }
  var st = {
    plots: [], inv: farmBlankInv(), dex: {},
    sellDate: '', sold: 0, dexBonus: false, harvested: 0, soldTotal: 0
  };
  var n = FARM.plotDefs.length;
  if (Array.isArray(d.plots)) {
    for (var i = 0; i < n; i++) {
      var p = d.plots[i];
      st.plots.push(p && farmCrop(p.crop) ? {
        crop: p.crop, at: +p.at || 0, ready: +p.ready || 0, watered: !!p.watered
      } : null);
    }
  } else {
    for (var j = 0; j < n; j++) st.plots.push(null);
  }
  var inv = d.inv || {};
  FARM.crops.forEach(function (c) {
    st.inv.seeds[c.id] = Math.max(0, Math.floor(+(inv.seeds || {})[c.id] || 0));
    st.inv.crops[c.id] = Math.max(0, Math.floor(+(inv.crops || {})[c.id] || 0));
    st.inv.gold[c.id] = Math.max(0, Math.floor(+(inv.gold || {})[c.id] || 0));
  });
  FARM.tools.forEach(function (t) { st.inv.tools[t.id] = !!((inv.tools || {})[t.id]); });
  if (d.dex && typeof d.dex === 'object') {
    FARM.crops.forEach(function (c) { if (d.dex[c.id]) st.dex[c.id] = true; });
  }
  st.sellDate = typeof d.sellDate === 'string' ? d.sellDate : '';
  st.sold = Math.max(0, Math.floor(+d.sold || 0));
  st.dexBonus = !!d.dexBonus;
  st.harvested = Math.max(0, Math.floor(+d.harvested || 0));
  st.soldTotal = Math.max(0, Math.floor(+d.soldTotal || 0));
  FARM.st = st;
  FARM.dayRoll();
};
FARM.save = function () {
  if (!FARM.st) return;
  try { localStorage.setItem(FARM.KEY, JSON.stringify(FARM.st)); } catch (e) {}
};
/* 한국 시간 자정이 지나면 오늘 판매 횟수를 되돌린다 */
FARM.dayRoll = function () {
  if (!FARM.st) return false;
  var today = trKstDate();
  if (FARM.st.sellDate !== today) {
    FARM.st.sellDate = today;
    FARM.st.sold = 0;
    FARM.save();
    return true;
  }
  return false;
};
function farmSold() { FARM.dayRoll(); return FARM.st.sold; }
function farmSoldLeft() { return Math.max(0, FARM.DAILY - farmSold()); }

/* ══════════════════════════════════════════════════════════════════════
   🌍 3D — 섬 · 부두 · 입구 · 상점 · 논밭 · 과수원
   ══════════════════════════════════════════════════════════════════════ */
function buildDokdoFarm() {
  if (FARM.group) return FARM.group;
  if (!state.scene) return null;
  FARM.plotDefs = farmPlotDefs();
  FARM.load();
  var g = new THREE.Group();
  g.name = 'dokdo-farm';
  state.scene.add(g);
  FARM.group = g;
  buildFarmIsland(g);
  buildFarmPier(g);
  buildFarmGate(g);
  buildFarmShop(g, {
    x: 35.4, z: 95.2, w: 6.4, d: 4.4, shop: 'seed',
    title: '🌱 씨앗 · 농기구 나눔 상점',
    sub: '누구나 무료 · 호미 · 물뿌리개 · 씨앗 5종',
    cloth: farmMats().cloth, awning: [0x2f7a3a, 0xf2efe2]
  });
  buildFarmShop(g, {
    x: 55.0, z: 95.2, w: 6.4, d: 4.4, shop: 'buy',
    title: '🧺 농산물 매입 상점',
    sub: '5종 각 10 DKD − 수수료 2 = +8 DKD',
    cloth: farmMats().cloth2, awning: [0x9e5a2f, 0xf2efe2]
  });
  buildFarmDecor(g);
  buildFarmPlots(g);
  farmBind();
  farmTick();
  if (!FARM.tickTimer) FARM.tickTimer = setInterval(farmTick, 1000);
  return g;
}

/* ① 섬 — 바다 위에 솟은 해변 땅(흙 둑 + 풀 윗면 + 바위) */
function buildFarmIsland(g) {
  var M = farmMats();
  var cx = (FARM.X0 + FARM.X1) / 2, cz = (FARM.Z0 + FARM.Z1) / 2;
  var w = FARM.X1 - FARM.X0, d = FARM.Z1 - FARM.Z0;
  /* 흙 둑 — 물에 잠긴 아래쪽 */
  var skirt = new THREE.Mesh(new THREE.BoxGeometry(w + 1.0, 3.4, d + 1.0), M.sand);
  skirt.position.set(cx, -1.7, cz);
  g.add(skirt);
  /* 모래 물가 — 풀보다 살짝 넓게 */
  var sand = new THREE.Mesh(new THREE.PlaneGeometry(w + 2.2, d + 2.2), M.sand);
  sand.rotation.x = -Math.PI / 2;
  sand.position.set(cx, 0.045, cz);
  g.add(sand);
  /* 풀·흙 윗면 */
  var tex = farmGroundTexture();
  tex.repeat.set(9, 10);
  var groundMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0.02 });
  groundMat.color.set(0xa9b79a).convertSRGBToLinear();
  var ground = new THREE.Mesh(new THREE.PlaneGeometry(w, d), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(cx, 0.075, cz);
  g.add(ground);
  /* 흙길 — 부두에서 입구, 중앙 통로 */
  function path(x0, x1, z0, z1) {
    var len = z1 - z0;
    var m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, len),
      new THREE.MeshStandardMaterial({ color: 0x8a7458, roughness: 0.97 }));
    m.material.color.convertSRGBToLinear();
    m.rotation.x = -Math.PI / 2;
    m.position.set((x0 + x1) / 2, 0.09, (z0 + z1) / 2);
    g.add(m);
  }
  path(41.2, 51.0, 88.4, 101.6);     // 입구 광장 길
  path(43.6, 48.6, 101.0, 122.4);    // 논·밭 사이 중앙 통로
  path(43.2, 49.0, 121.4, 133.2);    // 과수원 길
  /* 섬 가장자리 바위 — 직선 실루엣을 깬다 */
  var rocks = [
    [24.0, 90.5, 2.2], [24.2, 104.0, 1.7], [24.1, 120.5, 2.0], [24.4, 131.0, 1.6],
    [66.4, 91.5, 1.9], [66.6, 108.0, 2.3], [66.3, 123.5, 1.8], [65.6, 133.4, 1.5],
    [31.0, 134.4, 2.0], [45.5, 134.6, 1.6], [58.0, 134.3, 2.1], [40.0, 86.6, 1.3],
    [52.5, 87.0, 1.4], [24.6, 96.5, 1.4], [66.2, 100.0, 1.5]
  ];
  rocks.forEach(function (r, i) {
    var s = r[2];
    var m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), i % 3 ? M.rock : M.sand);
    m.position.set(r[0], -0.1 + s * 0.18, r[1]);
    m.rotation.set(i * 0.7, i * 1.3, i * 0.4);
    m.scale.set(1, 0.55 + (i % 3) * 0.1, 0.9);
    g.add(m);
  });
  /* 낮은 풀 더미 — 칸 사이 빈 자리 */
  [[26.5, 99.5], [63.5, 99.8], [26.6, 121.6], [63.8, 121.5], [46.0, 133.0], [43.0, 100.5]].forEach(function (p, i) {
    for (var k = 0; k < 4; k++) {
      var t = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 4), i % 2 ? M.leaf : M.grassDark);
      t.position.set(p[0] + (k - 1.5) * 0.22, 0.24, p[1] + ((k % 2) - 0.5) * 0.24);
      g.add(t);
    }
  });
}

/* ② 부두 — 데크 남쪽 난간 틈에서 농장 입구까지 놓인 목재 다리 */
function buildFarmPier(g) {
  var M = farmMats();
  var P = FARM.PIER, w = P.x1 - P.x0, d = P.z1 - P.z0, cx = (P.x0 + P.x1) / 2;
  /* 바닥 널 */
  var plankMat = new THREE.MeshStandardMaterial({ color: 0xa9835a, roughness: 0.88, metalness: 0.03 });
  plankMat.color.convertSRGBToLinear();
  for (var z = P.z0; z < P.z1 - 0.01; z += 0.72) {
    var d2 = Math.min(0.64, P.z1 - z);
    var pl = new THREE.Mesh(new THREE.PlaneGeometry(w, d2), plankMat);
    pl.rotation.x = -Math.PI / 2;
    pl.position.set(cx, 0.08, z + d2 / 2);
    g.add(pl);
  }
  /* 받침 기둥 — 물속까지 */
  for (var zz = P.z0 + 1.2; zz <= P.z1; zz += 2.4) {
    [P.x0 + 0.35, P.x1 - 0.35].forEach(function (x) {
      g.add(twCyl(x, zz, 0.16, -2.6, 2.9, 8, M.woodDark, 0.16));
    });
  }
  /* 양쪽 난간 — 기둥 + 두 줄 손잡이 */
  [P.x0, P.x1].forEach(function (x) {
    for (var z2 = P.z0 + 0.5; z2 <= P.z1 - 0.2; z2 += 1.9) {
      g.add(twBox(0.13, 1.12, 0.13, x, 0.62, z2, M.wood));
    }
    g.add(twBox(0.1, 0.09, d, x, 1.16, (P.z0 + P.z1) / 2, M.woodLight));
    g.add(twBox(0.08, 0.07, d, x, 0.66, (P.z0 + P.z1) / 2, M.woodLight));
    state.colliders.push({ type: 'box', x: x, z: (P.z0 + P.z1) / 2, hw: 0.14, hd: d / 2, level: 1 });
  });
  /* 데크 쪽 안내판 — '이쪽으로 농장' */
  var intro = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.86),
    new THREE.MeshBasicMaterial({
      map: twTextTexture([
        { text: '🌾 독도 해변 농장', size: 84, color: '#fff3cf' },
        { text: '↓ 이 다리로 걸어 들어가세요', size: 46, color: '#e7cd77' }
      ], { W: 1024, H: 300, bg: '#12301c' }),
      toneMapped: false
    }));
  intro.position.set(39.0, 2.35, 79.2);
  intro.rotation.y = 0.28;
  g.add(intro);
  g.add(twBox(0.14, 2.5, 0.14, 39.0, 1.15, 79.3, M.woodDark));
}

/* ③ 입구 — 아치 나무 문 + 간판 */
function buildFarmGate(g) {
  var M = farmMats();
  var G = FARM.GATE, mid = (G.x0 + G.x1) / 2;
  [G.x0, G.x1].forEach(function (x) {
    g.add(twBox(0.46, 4.5, 0.46, x, 2.25, G.z, M.wood));
    g.add(twBox(0.66, 0.22, 0.66, x, 0.11, G.z, M.woodDark));
    state.colliders.push({ type: 'circle', x: x, z: G.z, r: 0.42, level: 1 });
  });
  g.add(twBox(G.x1 - G.x0 + 0.9, 0.34, 0.4, mid, 4.36, G.z, M.wood));
  /* 아치 곡선 — 짧은 목재 조각으로 */
  for (var i = 0; i <= 10; i++) {
    var t = i / 10, a = Math.PI * t;
    var x = G.x0 + (G.x1 - G.x0) * t;
    var y = 4.5 + Math.sin(a) * 0.9;
    var seg = twBox(0.86, 0.22, 0.34, x, y, G.z, M.woodLight);
    seg.rotation.z = -Math.cos(a) * 0.55;
    g.add(seg);
  }
  var sign = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 2.1),
    new THREE.MeshBasicMaterial({
      map: twTextTexture([
        { text: '🌾 독도 해변 농장', size: 116, color: '#fff8e2' },
        { text: '씨앗·농기구 무료 · 수확한 농산물 매입', size: 46, color: '#ffe9a8' }
      ], { W: 1400, H: 350, bg: '#14401f' }),
      toneMapped: false
    }));
  sign.position.set(mid, 3.35, G.z - 0.26);
  sign.rotation.y = Math.PI;      // 데크(북쪽)에서 걸어오며 읽는다
  g.add(sign);
  var sign2 = sign.clone();
  sign2.position.set(mid, 3.35, G.z + 0.26);
  sign2.rotation.y = 0;
  g.add(sign2);
  /* 매다는 깃발 두 줄 */
  [1, -1].forEach(function (s) {
    g.add(twBox(0.06, 0.06, 1.6, mid + s * 3.4, 3.9, G.z, M.woodLight));
  });
  /* (?v=71) 문 아래 좌우 안내 — 폰의 좁은 화면에서도 두 상점 위치를 알 수 있게 */
  [['← 🌱 씨앗·농기구 · 무료', -1, 41.9], ['🧺 농산물 매입 →', 1, 50.1]].forEach(function (t) {
    var s = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.6),
      new THREE.MeshBasicMaterial({
        map: twTextTexture([{ text: t[0], size: 64, color: '#2a1b00' }],
          { W: 720, H: 150, bg: '#f2d470', glow: false }),
        toneMapped: false
      }));
    s.position.set(t[2], 2.28, G.z - 0.3);
    s.rotation.y = Math.PI;
    g.add(s);
    var back = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.6),
      new THREE.MeshBasicMaterial({ color: 0x3d2b18, toneMapped: false }));
    back.position.set(t[2], 2.28, G.z - 0.26);
    g.add(back);
  });
}

/* ④ 상점 — 열린 부스(기둥·차양·카운터·간판·상인) */
function buildFarmShop(g, spec) {
  var M = farmMats();
  var w = spec.w, d = spec.d;
  var x0 = spec.x - w / 2, x1 = spec.x + w / 2;
  var z0 = spec.z - d / 2, z1 = spec.z + d / 2;
  var grp = new THREE.Group();
  grp.name = 'farm-shop-' + spec.shop;
  g.add(grp);

  /* 바닥 — 다진 흙 */
  var floor = new THREE.Mesh(new THREE.PlaneGeometry(w + 1.0, d + 1.0),
    new THREE.MeshStandardMaterial({ color: 0x9b8566, roughness: 0.97 }));
  floor.material.color.convertSRGBToLinear();
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(spec.x, 0.1, spec.z);
  grp.add(floor);

  /* 기둥 4개 + 뒷벽 + 옆벽 */
  [[x0 + 0.2, z0 + 0.2], [x1 - 0.2, z0 + 0.2], [x0 + 0.2, z1 - 0.2], [x1 - 0.2, z1 - 0.2]].forEach(function (p) {
    grp.add(twBox(0.2, 3.0, 0.2, p[0], 1.6, p[1], M.wood));
  });
  var back = twBox(w - 0.2, 2.6, 0.16, spec.x, 1.42, z1 - 0.22, M.woodDark);
  grp.add(back);
  [x0 + 0.12, x1 - 0.12].forEach(function (x) {
    grp.add(twBox(0.14, 2.6, d - 0.5, x, 1.42, spec.z, M.woodDark));
  });
  /* 차양 천 — 앞으로 살짝 내민 지붕 */
  var roof = twBox(w + 1.1, 0.16, d + 1.3, spec.x, 3.16, spec.z - 0.18, M.woodDark);
  roof.rotation.x = -0.09;
  grp.add(roof);
  for (var i = 0; i < 8; i++) {
    var stripe = twBox((w + 1.0) / 8, 0.5, 0.1, x0 - 0.5 + (i + 0.5) * ((w + 1.0) / 8), 2.86, z0 - 0.86,
      i % 2 ? M.white : (spec.awning && spec.awning[0] ? new THREE.MeshStandardMaterial({ color: spec.awning[0], roughness: 0.94 }) : M.cloth));
    grp.add(stripe);
  }
  /* 카운터 */
  var counter = twBox(w - 1.2, 1.02, 0.78, spec.x, 0.51, z0 + 0.55, M.woodLight);
  grp.add(counter);
  grp.add(twBox(w - 1.0, 0.1, 0.92, spec.x, 1.06, z0 + 0.55, M.woodDark));
  counter.userData.hit = { kind: 'farm-shop', shop: spec.shop };
  state.pickable.push(counter);

  /* 간판 — 누르면 열린다 */
  var sign = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.5, 1.12),
    new THREE.MeshBasicMaterial({
      map: twTextTexture([
        { text: spec.title, size: 86, color: '#fff6dc' },
        { text: spec.sub, size: 44, color: '#ffe6a6' }
      ], { W: 1100, H: 260, bg: spec.shop === 'seed' ? '#14401f' : '#3a2410' }),
      toneMapped: false
    }));
  sign.position.set(spec.x, 2.62, z0 - 0.16);
  sign.rotation.y = Math.PI;
  grp.add(sign);
  sign.userData.hit = { kind: 'farm-shop', shop: spec.shop };
  state.pickable.push(sign);
  var signBack = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.5, 1.12),
    new THREE.MeshBasicMaterial({ color: 0x2a2016, toneMapped: false }));
  signBack.position.set(spec.x, 2.62, z0 - 0.1);
  grp.add(signBack);

  /* '눌러서 열기' 작은 팻말 */
  var tap = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.42),
    new THREE.MeshBasicMaterial({
      map: twTextTexture([{ text: '👆 눌러서 열기', size: 96, color: '#241c00' }],
        { W: 640, H: 140, bg: '#e7cd77', glow: false }),
      toneMapped: false
    }));
  tap.position.set(spec.x, 1.3, z0 + 0.52);
  tap.rotation.y = Math.PI;
  grp.add(tap);
  tap.userData.hit = { kind: 'farm-shop', shop: spec.shop };
  state.pickable.push(tap);

  /* 상인 NPC */
  var npc = new THREE.Group();
  npc.position.set(spec.x + 1.2, 0.1, z0 + 1.5);
  npc.rotation.y = Math.PI;       // 손님(북쪽)을 본다
  npc.add(twCyl(0, 0, 0.28, 0, 1.02, 10, spec.cloth, 0.26));
  npc.add(twBox(0.44, 0.34, 0.28, 0, 0.98, 0.02, spec.cloth));
  var head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), M.sand);
  head.position.set(0, 1.32, 0);
  npc.add(head);
  var hat = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.16, 12), M.straw);
  hat.position.set(0, 1.48, 0);
  npc.add(hat);
  [-1, 1].forEach(function (s) {
    var arm = twBox(0.1, 0.44, 0.1, s * 0.3, 1.06, 0.06, spec.cloth);
    arm.rotation.z = s * 0.32;
    npc.add(arm);
  });
  var face = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), M.woodDark);
  face.position.set(-0.07, 1.34, 0.17); npc.add(face);
  var face2 = face.clone(); face2.position.x = 0.07; npc.add(face2);
  npc.children[0].userData.hit = { kind: 'farm-shop', shop: spec.shop };
  state.pickable.push(npc.children[0]);
  grp.add(npc);

  /* 카운터 위 물건 */
  if (spec.shop === 'seed') {
    for (var s = 0; s < 5; s++) {
      var bag = twBox(0.24, 0.3, 0.18, x0 + 1.5 + s * 0.62, 1.26, z0 + 0.55, s % 2 ? M.white : M.straw);
      grp.add(bag);
      var cr = twBox(0.26, 0.06, 0.2, x0 + 1.5 + s * 0.62, 1.42, z0 + 0.55, M.leaf);
      grp.add(cr);
    }
    var hoe = twBox(0.05, 0.05, 1.5, x1 - 2.1, 1.2, z0 + 0.5, M.wood);
    hoe.rotation.x = 0.06; grp.add(hoe);
    grp.add(twBox(0.3, 0.2, 0.06, x1 - 2.1, 1.22, z0 - 0.16, M.metal));
    var can = twCyl(x1 - 1.2, z0 + 0.55, 0.2, 1.08, 0.32, 10, M.metal, 0.2);
    grp.add(can);
    grp.add(twBox(0.06, 0.06, 0.36, x1 - 1.0, 1.3, z0 + 0.4, M.metal));
  } else {
    [[x0 + 1.6, 0], [x0 + 2.7, 1], [x0 + 3.8, 0], [x0 + 4.9, 1]].forEach(function (p, i) {
      var basket = twCyl(p[0], z0 + 0.55, 0.34, 1.1, 0.3, 10, M.straw, 0.36);
      grp.add(basket);
      for (var k = 0; k < 4; k++) {
        var fruit = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), i % 2 ? M.apple : M.pear);
        fruit.position.set(p[0] + (k - 1.5) * 0.13, 1.44, z0 + 0.55 + ((k % 2) - 0.5) * 0.14);
        grp.add(fruit);
      }
    });
  }
  /* 기둥·뒷벽 충돌 */
  state.colliders.push({ type: 'box', x: spec.x, z: z0 + 0.55, hw: (w - 1.2) / 2, hd: 0.45, level: 1 });
  state.colliders.push({ type: 'box', x: spec.x, z: z1 - 0.2, hw: w / 2, hd: 0.2, level: 1 });
  return grp;
}

/* ⑤ 소품 — 우물 · 허수아비 · 표지판 · 건초 · 나무 상자 */
function buildFarmDecor(g) {
  var M = farmMats();
  /* 우물 — 통로 서쪽 */
  var wx = 39.4, wz = 99.4;
  g.add(twCyl(wx, wz, 1.24, 0.1, 0.86, 20, M.rock, 1.24));
  g.add(twCyl(wx, wz, 1.06, 0.9, 0.1, 20, M.soilWet, 1.06));
  g.add(twCyl(wx, wz, 0.92, 0.2, 0.66, 20, M.water, 0.92));
  [0, 1].forEach(function (i) {
    g.add(twBox(0.16, 2.0, 0.16, wx + (i ? 1.0 : -1.0), 1.0, wz, M.woodDark));
  });
  g.add(twBox(2.2, 0.18, 0.5, wx, 2.02, wz, M.wood));
  g.add(twCyl(wx, wz, 0.05, 2.05, 0.7, 6, M.metal, 0.05));
  state.colliders.push({ type: 'circle', x: wx, z: wz, r: 1.4, level: 1 });
  /* 허수아비 */
  var sx = 26.8, sz = 101.6;
  g.add(twCyl(sx, sz, 0.09, 0.1, 2.3, 6, M.woodDark, 0.09));
  g.add(twBox(1.7, 0.1, 0.1, sx, 1.6, sz, M.woodDark));
  g.add(twBox(0.66, 0.8, 0.3, sx, 1.5, sz, M.clothRed));
  g.add(twCyl(sx, sz, 0.32, 1.95, 0.12, 12, M.straw, 0.32));
  var sHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), M.straw);
  sHead.position.set(sx, 2.16, sz); g.add(sHead);
  [-1, 1].forEach(function (s) {
    g.add(twBox(0.5, 0.08, 0.08, sx + s * 0.5, 1.62, sz, M.straw));
  });
  state.colliders.push({ type: 'circle', x: sx, z: sz, r: 0.35, level: 1 });
  /* 표지판 — 논 · 밭 · 과수원 */
  function signpost(x, z, text, ry) {
    g.add(twBox(0.12, 1.5, 0.12, x, 0.8, z, M.woodDark));
    var s = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.52),
      new THREE.MeshBasicMaterial({
        map: twTextTexture([{ text: text, size: 96, color: '#fff4d4' }],
          { W: 640, H: 170, bg: '#3d2b18', glow: false }),
        toneMapped: false, side: THREE.DoubleSide
      }));
    s.position.set(x, 1.6, z);
    s.rotation.y = ry || 0;
    g.add(s);
    state.colliders.push({ type: 'circle', x: x, z: z, r: 0.2, level: 1 });
  }
  signpost(42.6, 102.1, '🌾 논', 0.35);
  signpost(49.4, 102.1, '🥬 밭', -0.35);
  signpost(42.9, 121.5, '🍎 과수원', 0.4);
  /* 건초 더미 · 나무 상자 — 매입 상점 옆 */
  [[61.6, 91.4], [63.2, 92.6]].forEach(function (p, i) {
    var bale = twCyl(p[0], p[1], 0.62, 0.1, 1.0, 12, M.straw, 0.62);
    bale.rotation.z = Math.PI / 2;
    bale.position.y = 0.72;
    g.add(bale);
  });
  [[59.0, 91.0], [59.9, 91.9]].forEach(function (p) {
    g.add(twBox(0.7, 0.7, 0.7, p[0], 0.45, p[1], M.wood));
    g.add(twBox(0.74, 0.08, 0.74, p[0], 0.82, p[1], M.woodDark));
  });
  /* 울타리 — 바다 쪽 세 면 + 입구 양옆 */
  function fence(x0, z0, x1, z1) {
    var len = Math.hypot(x1 - x0, z1 - z0);
    var n = Math.max(2, Math.round(len / 3.2));
    for (var i = 0; i <= n; i++) {
      var t = i / n;
      g.add(twBox(0.14, 1.12, 0.14, x0 + (x1 - x0) * t, 0.62, z0 + (z1 - z0) * t, M.wood));
    }
    [0.92, 0.55].forEach(function (h) {
      var b = twBox(0.07, 0.1, len, 0, 0, 0, M.woodLight);
      b.position.set((x0 + x1) / 2, h, (z0 + z1) / 2);
      b.rotation.y = Math.atan2(x1 - x0, z1 - z0);
      g.add(b);
    });
    state.colliders.push({
      type: 'box', x: (x0 + x1) / 2, z: (z0 + z1) / 2,
      hw: Math.abs(x1 - x0) / 2 + 0.12, hd: Math.abs(z1 - z0) / 2 + 0.12, level: 1
    });
  }
  fence(24.9, 89.0, 24.9, FARM.Z1 - 0.4);           // 서쪽
  fence(65.5, 89.0, 65.5, FARM.Z1 - 0.4);           // 동쪽
  fence(24.9, FARM.Z1 - 0.4, 65.5, FARM.Z1 - 0.4);  // 남쪽
  fence(24.9, 88.9, 41.0, 88.9);                    // 북쪽 — 입구 왼쪽
  fence(51.0, 88.9, 65.5, 88.9);                    // 북쪽 — 입구 오른쪽
}

/* ⑥ 논·밭·과수원 칸 */
function buildFarmPlots(g) {
  var M = farmMats();
  FARM.plots = [];
  FARM.plotDefs.forEach(function (d, i) {
    var p = { def: d, idx: i, grp: new THREE.Group(), stages: {}, shown: 0, mark: null };
    p.grp.position.set(d.x, 0.08, d.z);
    g.add(p.grp);
    farmPlotBase(p);
    /* 누르는 자리 — 눈에 보이지 않는 상자(칸 전체) */
    var pick = new THREE.Mesh(new THREE.BoxGeometry(d.w, 1.3, d.d),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    pick.position.set(d.x, 0.65, d.z);
    pick.userData.hit = { kind: 'farm-plot', plot: i };
    g.add(pick);
    state.pickable.push(pick);
    FARM.plots.push(p);
  });
}

function farmPlotBase(p) {
  var M = farmMats(), d = p.def, w = d.w, dd = d.d;
  if (d.kind === 'paddy') {
    /* 물이 고인 논 — 흙 두렁 + 물 + 모 흙 */
    p.grp.add(twBox(w, 0.28, dd, 0, 0.12, 0, M.soilWet));
    var water = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.5, dd - 0.5), M.water);
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.27;
    p.grp.add(water);
    p.water = water;
    [[0, -dd / 2 + 0.11], [0, dd / 2 - 0.11]].forEach(function (q) {
      p.grp.add(twBox(w + 0.2, 0.3, 0.24, q[0], 0.28, q[1], M.grassDark));
    });
    [[-w / 2 + 0.11, 0], [w / 2 - 0.11, 0]].forEach(function (q) {
      p.grp.add(twBox(0.24, 0.3, dd + 0.2, q[0], 0.28, q[1], M.grassDark));
    });
  } else if (d.kind === 'field') {
    /* 이랑이 파인 밭 */
    p.grp.add(twBox(w, 0.24, dd, 0, 0.1, 0, M.soil));
    for (var i = 0; i < 4; i++) {
      p.grp.add(twBox(w - 0.3, 0.16, 0.42, 0, 0.26, -dd / 2 + 0.9 + i * (dd - 1.8) / 3, M.soilWet));
    }
    [[0, -dd / 2 + 0.08], [0, dd / 2 - 0.08]].forEach(function (q) {
      p.grp.add(twBox(w + 0.14, 0.2, 0.16, q[0], 0.2, q[1], M.grass));
    });
  } else {
    /* 과수원 — 흙 둔덕 */
    p.grp.add(twCyl(0, 0, w / 2 - 0.2, 0.06, 0.16, 18, M.soil, w / 2 - 0.2));
    p.grp.add(twCyl(0, 0, 0.5, 0.16, 0.12, 12, M.soilWet, 0.5));
  }
}

/* 성장 단계 그리기 — 단계 그룹은 처음 필요할 때 한 번만 만든다 */
function farmStageGroup(p, stage) {
  if (p.stages[stage]) return p.stages[stage];
  var M = farmMats(), d = p.def, crop = farmCrop(p.state.crop);
  var grp = new THREE.Group();
  var rnd = farmRnd(p.idx * 37 + stage * 11);
  var i, k;
  if (d.kind === 'paddy') {
    /* 벼 — 얇은 잎 여러 포기(새싹 → 푸른 벼 → 황금 이삭) */
    var gold = stage >= 3;
    var mat = gold ? M.stalkGold : (stage === 1 ? M.leafLight : M.stalk);
    var hgt = stage === 1 ? 0.34 : (stage === 2 ? 0.62 : 0.86);
    var rad = stage === 1 ? 0.05 : (stage === 2 ? 0.055 : 0.06);
    var spots = [];
    for (i = 0; i < 12; i++) {
      var gx = i % 4, gz = Math.floor(i / 4);
      spots.push([-d.w / 2 + 0.85 + gx * ((d.w - 1.7) / 3),
                  -d.d / 2 + 1.15 + gz * ((d.d - 2.3) / 2)]);
    }
    spots.forEach(function (sp, si) {
      var blade = new THREE.Mesh(new THREE.ConeGeometry(rad, hgt, 4), mat);
      blade.position.set(sp[0] + (rnd() - 0.5) * 0.16, 0.28 + hgt / 2, sp[1] + (rnd() - 0.5) * 0.16);
      blade.rotation.z = (rnd() - 0.5) * 0.22;
      blade.rotation.x = (rnd() - 0.5) * 0.18;
      grp.add(blade);
      if (stage >= 2) {
        var b2 = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.9, hgt * 0.8, 4), mat);
        b2.position.set(sp[0] + 0.13, 0.28 + hgt * 0.4, sp[1] + 0.11);
        b2.rotation.z = 0.24;
        grp.add(b2);
      }
      if (gold && si % 2 === 0) {
        var ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), M.stalkGold);
        ear.scale.set(0.7, 2.2, 0.7);
        ear.position.set(sp[0], 0.28 + hgt + 0.07, sp[1]);
        grp.add(ear);
      }
    });
  } else if (d.kind === 'field') {
    if (p.state.crop === 'cabbage') {
      var heads = [[-1.2, -1.9], [1.2, -1.9], [-1.2, 0.4], [1.2, 0.4], [-1.2, 2.3], [1.2, 2.3]];
      var r = stage === 1 ? 0.16 : (stage === 2 ? 0.26 : 0.38);
      heads.forEach(function (h, hi) {
        var outer = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 7), M.cabbage);
        outer.scale.set(1.15, stage >= 3 ? 0.92 : 0.8, 1.15);
        outer.position.set(h[0], 0.26 + r * 0.7, h[1]);
        outer.rotation.y = hi * 0.7;
        grp.add(outer);
        if (stage >= 2) {
          var inner = new THREE.Mesh(new THREE.SphereGeometry(r * 0.62, 8, 6), M.cabbageIn);
          inner.scale.set(1, 0.9, 1);
          inner.position.set(h[0], 0.3 + r * 0.86, h[1]);
          grp.add(inner);
        }
      });
    } else {
      /* 고추 — 줄기 + 잎 + 열매 */
      var spots = [[-1.3, -1.8], [1.3, -1.8], [-1.3, 0.5], [1.3, 0.5], [0, 2.3]];
      var bh = stage === 1 ? 0.32 : (stage === 2 ? 0.56 : 0.78);
      spots.forEach(function (s, si) {
        var stem = twCyl(s[0], s[1], 0.045, 0.24, bh, 6, M.stalk, 0.035);
        grp.add(stem);
        for (k = 0; k < 3; k++) {
          var lf = new THREE.Mesh(new THREE.SphereGeometry(0.15, 7, 5), M.leaf);
          lf.scale.set(1.25, 0.55, 1.25);
          lf.position.set(s[0] + Math.cos(k * 2.1 + si) * 0.14, 0.3 + bh * (0.55 + k * 0.18), s[1] + Math.sin(k * 2.1 + si) * 0.14);
          grp.add(lf);
        }
        if (stage >= 3) {
          for (k = 0; k < 4; k++) {
            var ch = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 5), M.chili);
            ch.position.set(s[0] + Math.cos(k * 1.6 + si) * 0.19, 0.3 + bh * 0.82, s[1] + Math.sin(k * 1.6 + si) * 0.19);
            ch.rotation.x = Math.PI;
            ch.rotation.z = (k - 1.5) * 0.18;
            grp.add(ch);
          }
        } else if (stage === 2) {
          for (k = 0; k < 3; k++) {
            var fl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), M.white);
            fl.position.set(s[0] + Math.cos(k * 2.1) * 0.15, 0.34 + bh * 0.9, s[1] + Math.sin(k * 2.1) * 0.15);
            grp.add(fl);
          }
        }
      });
    }
  } else {
    /* 과수원 — 묘목 → 잎 무성한 나무 → 열매 */
    var fruitMat = p.state.crop === 'apple' ? M.apple : M.pear;
    var th = stage === 1 ? 0.9 : (stage === 2 ? 2.0 : 2.6);
    grp.add(twCyl(0, 0, stage === 1 ? 0.06 : 0.14, 0.14, th, 7, M.woodDark, stage === 1 ? 0.05 : 0.1));
    if (stage === 1) {
      for (k = 0; k < 3; k++) {
        var sm = new THREE.Mesh(new THREE.SphereGeometry(0.2, 7, 5), M.leafLight);
        sm.position.set(Math.cos(k * 2.1) * 0.16, 0.92 + k * 0.1, Math.sin(k * 2.1) * 0.16);
        sm.scale.set(1.2, 0.8, 1.2);
        grp.add(sm);
      }
    } else {
      var cr = stage === 2 ? 0.85 : 1.15;
      var lumps = [[0, 0, 0], [0.75, 0.1, 0.2], [-0.62, -0.05, 0.42], [0.12, 0.36, -0.68], [-0.3, 0.28, 0.62]];
      lumps.forEach(function (l, li) {
        var ball = new THREE.Mesh(new THREE.SphereGeometry(cr * (li ? 0.7 : 1), 9, 7), li % 2 ? M.leaf : M.leafLight);
        ball.position.set(l[0], th + 0.2 + l[1], l[2]);
        grp.add(ball);
      });
      if (stage >= 3) {
        for (k = 0; k < 7; k++) {
          var fr = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), fruitMat);
          var ang = k * 0.9 + 0.4;
          /* 열매는 잎 덩어리 **바깥 면**에 달려야 보인다 */
          fr.position.set(Math.cos(ang) * (1.02 + (k % 3) * 0.12),
                          th + 0.02 + (k % 4) * 0.24,
                          Math.sin(ang) * (1.0 + (k % 2) * 0.14));
          fr.scale.set(1, p.state.crop === 'pear' ? 1.25 : 1, 1);
          grp.add(fr);
        }
      }
    }
  }
  p.stages[stage] = grp;
  p.grp.add(grp);
  return grp;
}

/* 칸 하나의 지금 상태를 그림에 반영 */
function farmApplyPlot(p) {
  var s = p.state;
  var want = 0, ready = false;
  if (s) {
    var span = Math.max(1, s.ready - s.at);
    var f = (farmNow() - s.at) / span;
    want = f >= 1 ? 3 : (f >= 0.66 ? 3 : (f >= 0.33 ? 2 : 1));
    ready = farmNow() >= s.ready;
  }
  if (p.shown !== want) {
    for (var k in p.stages) if (p.stages[k]) p.stages[k].visible = false;
    if (want > 0) farmStageGroup(p, want).visible = true;
    p.shown = want;
  }
  /* 다 자란 칸 — 금빛 표시가 위아래로 떠 있는다 */
  if (ready && !p.mark) {
    var mk = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffe08a, toneMapped: false }));
    mk.position.set(p.def.x, 1.5 + (p.def.kind === 'orchard' ? 2.4 : 0), p.def.z);
    FARM.group.add(mk);
    p.mark = mk;
  }
  if (p.mark) p.mark.visible = ready;
}

/* 1초마다 — 성장 단계·수확 표시 갱신 */
function farmTick() {
  if (!FARM.st || !FARM.plots.length) return;
  FARM.dayRoll();
  for (var i = 0; i < FARM.plots.length; i++) {
    var p = FARM.plots[i];
    p.state = FARM.st.plots[i];
    farmApplyPlot(p);
  }
  /* 창(farmModal)은 farmUiTick 이 숫자만 갱신한다 — 여기서 통째로 다시 그리면
     누르려던 버튼이 사라져 탭이 먹히지 않는다. */
}

/* 매 프레임 — 작물이 바람에 살랑이고, 수확 표시가 떠오른다 */
function updateFarm(dt) {
  if (!FARM.plots.length || state.floor !== 1) return;
  var t = state.elapsed;
  for (var i = 0; i < FARM.plots.length; i++) {
    var p = FARM.plots[i];
    if (p.shown > 0 && p.stages[p.shown]) {
      var g2 = p.stages[p.shown];
      g2.rotation.z = Math.sin(t * 1.3 + i * 1.7) * 0.018;
      g2.rotation.x = Math.cos(t * 1.1 + i * 1.1) * 0.012;
    }
    if (p.mark && p.mark.visible) {
      p.mark.position.y = 1.5 + (p.def.kind === 'orchard' ? 2.4 : 0) + Math.sin(t * 2.1 + i) * 0.12;
      p.mark.rotation.y += dt * 1.6;
    }
  }
}

/* 작은 난수기 — 칸마다 같은 모양이 나오게 */
function farmRnd(seed) {
  var s = (seed * 9301 + 49297) % 233280;
  return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

/* 걸을 수 있는 남쪽 끝 — 데크(80) ↔ 부두 ↔ 농장(133.2) */
function farmWalkMaxZ(x, z) {
  if (state.floor !== 1) return null;
  if (x < FARM.X0 || x > FARM.X1) return null;
  if (x > FARM.PIER.x0 - 0.6 && x < FARM.PIER.x1 + 0.6) return FARM.WALK_Z1;
  if (z != null && z > FARM.Z0 - 0.6) return FARM.WALK_Z1;
  return 79.4;
}

/* ══════════════════════════════════════════════════════════════════════
   🎮 동작 — 심기 · 물주기 · 수확 · 판매 · 무료 나눔
   ══════════════════════════════════════════════════════════════════════ */
function farmGrantSeeds(cropId, n) {
  var inv = FARM.st.inv;
  FARM.crops.forEach(function (c) {
    if (cropId && c.id !== cropId) return;
    inv.seeds[c.id] += n;
  });
  FARM.save();
}
function farmGrantTool(id) {
  FARM.st.inv.tools[id] = true;
  FARM.save();
}
function farmPlotLabel(i) {
  var d = FARM.plotDefs[i];
  return d.no + '번 ' + farmKindName(d.kind);
}
function farmPlant(i, cropId) {
  var d = FARM.plotDefs[i], crop = farmCrop(cropId);
  if (!d || !crop || crop.kind !== d.kind) return false;
  if (FARM.st.plots[i]) { toast('이미 자라고 있는 자리입니다'); return false; }
  if (FARM.st.inv.seeds[cropId] <= 0) { toast('씨앗이 없습니다 — 입구 상점에서 무료로 받아 가세요'); return false; }
  FARM.st.inv.seeds[cropId]--;
  var now = farmNow();
  FARM.st.plots[i] = { crop: cropId, at: now, ready: now + crop.grow * 1000, watered: false };
  FARM.save();
  FARM.plots[i].state = FARM.st.plots[i];
  farmApplyPlot(FARM.plots[i]);
  toast('🌱 ' + crop.emoji + ' ' + crop.name + ' 씨앗을 심었습니다 · ' + crop.grow + '초 뒤 수확', 2600);
  return true;
}
function farmWater(i) {
  var s = FARM.st.plots[i];
  if (!s) return false;
  if (s.watered) { toast('이미 물을 준 작물입니다'); return false; }
  if (!FARM.st.inv.tools.can) { toast('물뿌리개가 필요합니다 — 상점에서 무료로 받아 가세요'); return false; }
  var now = farmNow(), left = Math.max(0, s.ready - now);
  s.ready = now + Math.round(left / 2);
  s.watered = true;
  FARM.save();
  farmApplyPlot(FARM.plots[i]);
  return true;
}
function farmHarvest(i) {
  var s = FARM.st.plots[i], crop = s && farmCrop(s.crop);
  if (!s || !crop) return null;
  if (farmNow() < s.ready) return null;
  if (!FARM.st.inv.tools.hoe) { toast('호미가 필요합니다 — 상점에서 무료로 받아 가세요'); return null; }
  var golden = Math.random() < FARM.GOLDEN_RATE;
  if (golden) FARM.st.inv.gold[crop.id]++; else FARM.st.inv.crops[crop.id]++;
  FARM.st.harvested++;
  FARM.st.dex[crop.id] = true;
  /* 🏆 (?v=93) 주간 랭킹판 — 수확한 순간 기록(기본 10 · 황금 20 DKD 상당) */
  if (typeof RANK !== 'undefined' && RANK.bump) RANK.bump(golden ? 'gold' : 'crop', golden ? FARM.SELL * FARM.GOLDEN_X : FARM.SELL, crop.name);
  FARM.st.plots[i] = null;
  FARM.save();
  FARM.plots[i].state = null;
  farmApplyPlot(FARM.plots[i]);
  /* 📖 도감 완성 — 5종을 모두 한 번 이상 수확하면 1회 +15 DKD */
  var dexDone = FARM.crops.every(function (c) { return !!FARM.st.dex[c.id]; });
  if (dexDone && !FARM.st.dexBonus) {
    FARM.st.dexBonus = true;
    FARM.save();
    dkdReward(FARM.DEX_BONUS, '🌾 농산물 도감 5종 완성 보너스', true);
    setTimeout(function () { toast('📖 도감 5종 완성! 보너스 +' + FARM.DEX_BONUS + ' DKD', 4200); }, 700);
  }
  return { crop: crop, golden: golden };
}
/* 판매 — 기본 10 DKD, 황금 20 DKD, 1건마다 수수료 2 DKD 공제 */
function farmSell(cropId, golden) {
  var crop = farmCrop(cropId);
  if (!crop) return null;
  var bag = golden ? FARM.st.inv.gold : FARM.st.inv.crops;
  if (!bag[cropId]) return null;
  FARM.dayRoll();
  if (FARM.st.sold >= FARM.DAILY) {
    toast('오늘 판매 한도(' + FARM.DAILY + '회)를 모두 채웠습니다. 내일 자정에 초기화됩니다', 3600);
    return null;
  }
  var base = FARM.SELL * (golden ? FARM.GOLDEN_X : 1);
  var net = base - FARM.FEE;
  bag[cropId]--;
  FARM.st.sold++;
  FARM.st.soldTotal++;
  FARM.save();
  dkdReward(Math.max(0, net), '🧺 ' + crop.name + (golden ? ' (황금)' : '') + ' 판매 · 수수료 ' + FARM.FEE + ' DKD 공제', true);
  FARM.receipt = { crop: crop, golden: !!golden, base: base, fee: FARM.FEE, net: Math.max(0, net), at: farmNow() };
  toast('🧾 ' + crop.emoji + ' ' + crop.name + (golden ? ' (황금)' : '') + ' ' + base + ' − ' + FARM.FEE + ' = +' + net + ' DKD', 3200);
  return FARM.receipt;
}

/* ══════════════════════════════════════════════════════════════════════
   🪟 상점·밭 창 (farmModal)
   ══════════════════════════════════════════════════════════════════════ */
function farmOpen(mode, idx) {
  if (!FARM.st) FARM.load();
  farmTick();
  FARM.openPlot = (mode === 'plot' && idx >= 0 && idx < FARM.plotDefs.length) ? +idx : null;
  farmRender();
  showOverlay('farmModal');
  if (!FARM.uiTimer) FARM.uiTimer = setInterval(farmUiTick, 1000);
}
function farmClose() {
  hideOverlay('farmModal');
  if (FARM.uiTimer) { clearInterval(FARM.uiTimer); FARM.uiTimer = null; }
  FARM.openPlot = null;
}
/* 1초마다 — 숫자만 가볍게 갱신한다(버튼을 통째로 다시 그리면 누르는 순간 사라져
   탭이 먹히지 않는다). 수확할 때가 되었을 때만 카드 전체를 다시 그린다. */
function farmUiTick() {
  if ($('farmModal').classList.contains('hidden')) { farmClose(); return; }
  farmTick();
  farmBalHtml();
  var i = FARM.openPlot;
  if (i == null) return;
  var s = FARM.st.plots[i];
  var el = $('fm-pc-time');
  if (!s) return;
  var left = Math.max(0, s.ready - farmNow());
  var ready = left <= 0;
  var wantReady = el ? el.getAttribute('data-ready') === '1' : null;
  if (el && wantReady !== String(ready)) { farmRender(); return; }   // 다 자람 ↔ 자라는 중 전환만 다시 그린다
  if (el && !ready) el.textContent = '자라는 중 · ' + farmSecs(left) + ' 남음';
}

function farmBalHtml() {
  var b = $('fm-bal');
  if (b) b.textContent = dkdFmt(DKD.balance);
  var s = $('fm-sold');
  if (s) s.textContent = farmSold() + '/' + FARM.DAILY;
  var sn = $('fm-sold-note');
  if (sn) sn.textContent = farmSoldLeft() > 0 ? ('오늘 ' + farmSoldLeft() + '회 더 팔 수 있어요')
    : '오늘 판매 한도(10회)를 모두 채웠습니다. 내일 자정에 초기화됩니다';
}

function farmRender() {
  if (!FARM.st) FARM.load();
  FARM.dayRoll();
  farmBalHtml();

  /* ── 칸 카드 ── */
  var box = $('fm-plot');
  if (box) {
    if (FARM.openPlot == null) { box.innerHTML = ''; box.classList.add('hidden'); }
    else {
      box.classList.remove('hidden');
      box.innerHTML = farmPlotCard(FARM.openPlot);
    }
  }

  /* ── 영수증 ── */
  var rc = $('fm-receipt');
  if (rc) {
    if (!FARM.receipt) { rc.innerHTML = ''; rc.classList.add('hidden'); }
    else {
      var r = FARM.receipt;
      rc.classList.remove('hidden');
      rc.innerHTML = '<b>🧾 마지막 판매</b>' +
        '<span>' + r.crop.emoji + ' ' + r.crop.name + (r.golden ? ' · 황금' : '') +
        ' · 판매가 <b>' + r.base + '</b> − 수수료 <b>' + r.fee + '</b> = 실수령 <b>+' + r.net + ' DKD</b></span>';
    }
  }

  /* ── 씨앗·농기구 ── */
  var seeds = $('fm-seeds');
  if (seeds) {
    seeds.innerHTML = FARM.crops.map(function (c) {
      return '<div class="fm-item"><span class="em">' + c.emoji + '</span>' +
        '<span class="nm"><b>' + c.name + ' 씨앗</b><span>' + farmKindName(c.kind) + ' · ' + c.grow + '초 · 보유 ' + FARM.st.inv.seeds[c.id] + '개</span></span>' +
        '<button type="button" data-fm="seed:' + c.id + '">+3 무료</button></div>';
    }).join('');
  }
  var tools = $('fm-tools');
  if (tools) {
    tools.innerHTML = FARM.tools.map(function (t) {
      var has = !!FARM.st.inv.tools[t.id];
      return '<div class="fm-item' + (has ? ' owned' : '') + '"><span class="em">' + t.emoji + '</span>' +
        '<span class="nm"><b>' + t.name + '</b><span>' + t.desc + '</span></span>' +
        (has ? '<span class="fm-owned">보유 중</span>'
             : '<button type="button" data-fm="tool:' + t.id + '">무료로 받기</button>') + '</div>';
    }).join('') +
      '<div class="fm-item"><span class="em">🎁</span><span class="nm"><b>씨앗·농기구 전부 받기</b><span>씨앗 5종 각 3개 + 호미 + 물뿌리개</span></span>' +
      '<button type="button" data-fm="all">전부 받기</button></div>';
  }

  /* ── 매입 상점 ── */
  var sell = $('fm-sell');
  if (sell) {
    var left = farmSoldLeft();
    var rows = '';
    FARM.crops.forEach(function (c) {
      var n = FARM.st.inv.crops[c.id], gn = FARM.st.inv.gold[c.id];
      var net = FARM.SELL - FARM.FEE, gnet = FARM.SELL * FARM.GOLDEN_X - FARM.FEE;
      rows += '<div class="fm-item"><span class="em">' + c.emoji + '</span>' +
        '<span class="nm"><b>' + c.name + '</b><span>보유 ' + n + '개 · 판매가 ' + FARM.SELL + ' − 수수료 ' + FARM.FEE + ' = <b>+' + net + ' DKD</b></span></span>' +
        '<button type="button" data-fm="sell:' + c.id + ':0"' + (n > 0 && left > 0 ? '' : ' disabled') + '>팔기 +' + net + '</button></div>';
      if (gn > 0) {
        rows += '<div class="fm-item gold"><span class="em">✨' + c.emoji + '</span>' +
          '<span class="nm"><b>황금 ' + c.name + '</b><span>보유 ' + gn + '개 · 판매가 ' + (FARM.SELL * FARM.GOLDEN_X) + ' − 수수료 ' + FARM.FEE + ' = <b>+' + gnet + ' DKD</b></span></span>' +
          '<button type="button" data-fm="sell:' + c.id + ':1"' + (left > 0 ? '' : ' disabled') + '>팔기 +' + gnet + '</button></div>';
      }
    });
    if (!FARM.st.inv.crops || FARM.crops.every(function (c) { return !FARM.st.inv.crops[c.id] && !FARM.st.inv.gold[c.id]; })) {
      rows += '<p class="fm-empty">아직 수확한 농산물이 없어요 — 논·밭·과수원에서 수확해 오세요.</p>';
    }
    sell.innerHTML = rows;
    var note = $('fm-sold-note');
    if (note) note.textContent = left > 0 ? ('오늘 ' + left + '회 더 팔 수 있어요') : '오늘 판매 한도(10회)를 모두 채웠습니다. 내일 자정에 초기화됩니다';
  }

  /* ── 도감 ── */
  var dex = $('fm-dex');
  if (dex) {
    var doneN = 0;
    dex.innerHTML = FARM.crops.map(function (c) {
      var on = !!FARM.st.dex[c.id];
      if (on) doneN++;
      return '<div class="fm-dexc' + (on ? ' on' : '') + '"><span class="em">' + c.emoji + '</span>' +
        '<b>' + c.name + '</b><span>' + (on ? '✓ 수확' : '미수확') + '</span></div>';
    }).join('');
    var dn = $('fm-dexnote');
    if (dn) {
      dn.textContent = FARM.st.dexBonus ? '5종 완성 ✓ 보너스 +' + FARM.DEX_BONUS + ' DKD 지급 완료'
        : (doneN + '/5 수확 · 모두 모으면 +' + FARM.DEX_BONUS + ' DKD');
    }
  }
}

function farmPlotCard(i) {
  var d = FARM.plotDefs[i], s = FARM.st.plots[i];
  var head = '<div class="fm-pc-top"><span class="em">' + farmKindIcon(d.kind) + '</span><div>' +
    '<b>' + farmPlotLabel(i) + '</b><span>';
  var acts = '';
  if (!s) {
    head += '빈 자리 · 씨앗을 심어 보세요</span></div></div>';
    var opts = farmCropsOfKind(d.kind);
    var none = opts.every(function (c) { return FARM.st.inv.seeds[c.id] <= 0; });
    if (none) {
      acts += '<button type="button" class="fm-cta" data-fm="grab:' + d.kind + '">🌱 씨앗 무료로 받기</button>';
    }
    acts += '<div class="fm-plant">' + opts.map(function (c) {
      var n = FARM.st.inv.seeds[c.id];
      return '<button type="button" data-fm="plant:' + i + ':' + c.id + '"' + (n > 0 ? '' : ' disabled') +
        '>' + c.emoji + ' ' + c.name + ' 심기<span>' + c.grow + '초 · 씨앗 ' + n + '개</span></button>';
    }).join('') + '</div>';
    if (FARM.st.inv.seeds[opts[0].id] <= 0) {
      acts += '<p class="fm-hint">입구 상점에서 씨앗을 무료로 받아 가세요 — 여기서 바로 받아도 됩니다.</p>';
    }
  } else {
    var crop = farmCrop(s.crop);
    var left = Math.max(0, s.ready - farmNow());
    var ready = left <= 0;
    head += '<span id="fm-pc-time" data-ready="' + (ready ? '1' : '0') + '">' +
      (ready ? '다 자랐어요 · 수확할 수 있습니다' : '자라는 중 · ' + farmSecs(left) + ' 남음') + '</span></span></div></div>';
    acts += '<div class="fm-pc-crop"><span class="em">' + crop.emoji + '</span><div>' +
      '<b>' + crop.name + '</b><span>' + (ready ? '수확 준비 완료' : (s.watered ? '💧 물을 준 작물 (성장 2배)' : '물을 주면 남은 시간이 절반으로')) + '</span></div></div>';
    if (!ready) {
      acts += '<div class="fm-row2">' +
        '<button type="button" class="fm-cta"' + (s.watered ? ' disabled' : '') + ' data-fm="water:' + i + '">' +
        (s.watered ? '💧 물 줌' : (FARM.st.inv.tools.can ? '💧 물주기 · 시간 반으로' : '💧 물뿌리개 받고 물주기')) + '</button>' +
        '</div>';
    } else {
      acts += '<div class="fm-row2">' +
        '<button type="button" class="fm-cta" data-fm="harvest:' + i + '">' +
        (FARM.st.inv.tools.hoe ? '🧺 수확하기' : '🛠 호미 받고 수확하기') + '</button>' +
        '</div>';
    }
  }
  return '<div class="fm-plotcard">' + head + acts + '</div>';
}

/* 버튼 하나하나 처리 — modal 안쪽 클릭을 한 곳에서 받는다 */
function farmAct(act) {
  if (!act) return;
  var p = act.split(':');
  var k = p[0];
  if (k === 'seed') {
    farmGrantSeeds(p[1], FARM.GRAB_SEEDS);
    toast('🌱 ' + farmCrop(p[1]).name + ' 씨앗 ' + FARM.GRAB_SEEDS + '개를 무료로 받았습니다', 2200);
    farmRender();
  } else if (k === 'tool') {
    farmGrantTool(p[1]);
    var t = FARM.tools.filter(function (x) { return x.id === p[1]; })[0];
    toast((t ? t.emoji + ' ' + t.name : '농기구') + '를 무료로 받았습니다', 2200);
    farmRender();
  } else if (k === 'all') {
    farmGrantSeeds(null, FARM.GRAB_SEEDS);
    farmGrantTool('hoe'); farmGrantTool('can');
    toast('🎁 씨앗 5종 각 ' + FARM.GRAB_SEEDS + '개 + 호미 + 물뿌리개를 받았습니다', 3000);
    farmRender();
  } else if (k === 'grab') {
    farmCropsOfKind(p[1]).forEach(function (c) { farmGrantSeeds(c.id, FARM.GRAB_SEEDS); });
    toast('🌱 씨앗 ' + FARM.GRAB_SEEDS + '개씩 무료로 받았습니다', 2200);
    farmRender();
  } else if (k === 'plant') {
    if (farmPlant(+p[1], p[2])) farmRender();
  } else if (k === 'water') {
    if (!FARM.st.inv.tools.can) farmGrantTool('can');
    if (farmWater(+p[1])) { toast('💧 물을 주었습니다 · 남은 시간이 절반으로 줄었습니다', 2600); farmRender(); }
  } else if (k === 'harvest') {
    if (!FARM.st.inv.tools.hoe) farmGrantTool('hoe');
    var r = farmHarvest(+p[1]);
    if (r) {
      toast((r.golden ? '✨ 황금 ' : '🧺 ') + r.crop.emoji + ' ' + r.crop.name + '을 수확했습니다' +
        (r.golden ? ' — 매입가 2배!' : ''), 3200);
      farmRender();
    } else {
      toast('아직 다 자라지 않았습니다');
    }
  } else if (k === 'sell') {
    var rec = farmSell(p[1], p[2] === '1');
    if (rec) farmRender();
  } else if (k === 'close') {
    farmClose();
  }
}

function farmBind() {
  var m = $('farmModal');
  if (!m || m.__fmBound) return;
  m.__fmBound = true;
  var cl = $('fm-close');
  if (cl) cl.addEventListener('click', farmClose);
  m.addEventListener('click', function (e) {
    if (e.target === m && performance.now() - state.modalOpenedAt > 400) farmClose();
  });
  var sheet = m.querySelector('.fm-sheet');
  if (sheet) sheet.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-fm]') : null;
    if (!el) return;
    farmAct(el.getAttribute('data-fm'));
  });
}

/* ── 전역 공개 — template(__gallery·tower·로더)이 이 이름으로 읽는다 ── */
window.FARM = FARM; window.farmCrop = farmCrop; window.farmCropsOfKind = farmCropsOfKind; window.farmKindName = farmKindName; window.farmKindIcon = farmKindIcon; window.farmNow = farmNow;
window.farmSecs = farmSecs; window.farmMats = farmMats; window.farmGroundTexture = farmGroundTexture; window.farmPlotDefs = farmPlotDefs; window.farmBlankInv = farmBlankInv; window.farmSold = farmSold;
window.farmSoldLeft = farmSoldLeft; window.buildDokdoFarm = buildDokdoFarm; window.buildFarmIsland = buildFarmIsland; window.buildFarmPier = buildFarmPier; window.buildFarmGate = buildFarmGate; window.buildFarmShop = buildFarmShop;
window.buildFarmDecor = buildFarmDecor; window.buildFarmPlots = buildFarmPlots; window.farmPlotBase = farmPlotBase; window.farmStageGroup = farmStageGroup; window.farmApplyPlot = farmApplyPlot; window.farmTick = farmTick;
window.updateFarm = updateFarm; window.farmRnd = farmRnd; window.farmWalkMaxZ = farmWalkMaxZ; window.farmGrantSeeds = farmGrantSeeds; window.farmGrantTool = farmGrantTool; window.farmPlotLabel = farmPlotLabel;
window.farmPlant = farmPlant; window.farmWater = farmWater; window.farmHarvest = farmHarvest; window.farmSell = farmSell; window.farmOpen = farmOpen; window.farmClose = farmClose;
window.farmUiTick = farmUiTick; window.farmBalHtml = farmBalHtml; window.farmRender = farmRender; window.farmPlotCard = farmPlotCard; window.farmAct = farmAct; window.farmBind = farmBind;
})();
