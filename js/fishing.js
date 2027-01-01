/* fishing.js — ?v=185 1단계-B 지연 로딩 청크 · 원본 src/fishing.js · build.py 가 생성(직접 수정하지 말 것) */
(function () {
'use strict';
var G = window.__G;
var $ = G.$; var DKD = G.DKD; var RANK = G.RANK; var dkdFmt = G.dkdFmt; var dkdReward = G.dkdReward; var hideOverlay = G.hideOverlay; var showOverlay = G.showOverlay; var state = G.state; var toast = G.toast; var trKstDate = G.trKstDate; var I18N = G.I18N; var twBox = G.twBox; var twCyl = G.twCyl; var twTextTexture = G.twTextTexture;
function farmMats() { return window.farmMats.apply(this, arguments); }
/* ══════════════════════════════════════════════════════════════════════════
   🎣 (?v=75) 1층 해변 데크 · 농장 부두 낚시터 10곳
   ──────────────────────────────────────────────────────────────────────────
   (2026-12-07 지시: "낚시터 10곳 정도 만들어 / 고등어(5독도코인), 볼락(10),
    참치(15), 상어(20), 독도새우(30) / 잡는 즉시 코인 지급 / 하루에 10회 낚시 가능")

   · 자리  해변 데크 남쪽 난간 6곳(부두 양옆) · 동쪽 난간 2곳 ·
           농장 부두 동쪽 난간 1곳 · 농장 남쪽 물가 1곳 = 10곳
   · 생김  나무 좌대(걸상·발판) · 낚싯대 + 릴 + 낚싯줄 · 양동이 ·
           물 위 부표와 물결 링(둥실둥실) · 번호 이름표(🎣 낚시터 1~10)
   · 놀이  낚시터를 누르거나 다가가 E → 찌 던지기 → 1~1.5초 입질 대기 →
           챔질·릴링 → 어획 결과(모달). 잡는 순간 dkdReward() 로 즉시 지급.
   · 제한  한국 시간(Asia/Seoul) 자정 기준 하루 10회 — localStorage 'mg_fish_v1'
   · 손맛  (?v=79) 진동(navigator.vibrate) — 던질 때 톡, 입질에 톡-톡, 포획에
           어종 등급별 짜릿한 패턴. 포획 순간 낚시 화면이 0.35초 짧게 흔들린다.
   ══════════════════════════════════════════════════════════════════════════ */

var FISH = {
  KEY: 'mg_fish_v1',
  DAILY: 10,
  WALK: 2.6,                 // 이만큼 다가가면 E 안내가 뜬다
  REACH: 5.2,                // 이보다 멀리서 누르면 가까이 오라는 안내
  spots: [], group: null, st: null,
  cur: -1, phase: 'idle', busy: false, result: null, timers: [], seq: 0
};

/* 🐟 어종 5종 — 흔한 물고기일수록 확률이 높고, 귀한 어종일수록 낮다(합 100%)
   vib = (?v=79) 챔질·포획 순간의 진동 패턴(ms 켜짐/꺼짐 교대) — 등급이 높을수록 길고 짜릿하다 */
FISH.species = [
  { id: 'mackerel', name: '고등어', emoji: '🐟', reward: 5, pct: 34, color: '#8fbfd6', vib: [80, 40, 120] },
  { id: 'rockfish', name: '볼락', emoji: '🐠', reward: 10, pct: 26, color: '#e39a6b', vib: [100, 45, 160] },
  { id: 'tuna', name: '참치', emoji: '🐡', reward: 15, pct: 20, color: '#4f7fbf', vib: [120, 40, 80, 40, 220] },
  { id: 'shark', name: '상어', emoji: '🦈', reward: 20, pct: 13, color: '#7d8b99', vib: [150, 35, 100, 35, 150, 35, 280] },
  { id: 'shrimp', name: '독도새우', emoji: '🦐', reward: 30, pct: 7, color: '#d9534f', vib: [90, 40, 90, 40, 140, 50, 320] }
];

/* 📳 (?v=79) 손맛 진동 — Vibration API 가 없는 브라우저(아이폰 사파리 등)에서도 조용히 넘어간다 */
function fishVibrate(pat) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      return navigator.vibrate(pat);
    }
  } catch (e) { /* 미지원·권한 없음 — 낚시는 진동 없이 그대로 진행 */ }
  return false;
}
function fishVib(id) {
  var s = fishSpecies(id);
  return fishVibrate(s && s.vib ? s.vib : [80, 40, 120]);
}
/* 포획 순간 0.35초 타격감 — 낚시 화면(무대)이 짧게 흔들린다 */
function fishHitFx() {
  var st = $('fs-stage');
  if (!st) return;
  st.classList.remove('fs-hit');
  void st.offsetWidth;
  st.classList.add('fs-hit');
  setTimeout(function () { st.classList.remove('fs-hit'); }, 420);
}

/* 10곳 — x·z 는 좌대 중심, ry 는 낚싯대가 향하는 바다 쪽 방향(로컬 +z) */
FISH.defs = [
  { x: 28.6, z: 79.42, ry: 0 },                 // 1 해변 데크 남쪽 난간(부두 서쪽)
  { x: 33.4, z: 79.42, ry: 0 },                 // 2
  { x: 38.2, z: 79.42, ry: 0 },                 // 3
  { x: 53.2, z: 79.42, ry: 0 },                 // 4 해변 데크 남쪽 난간(부두 동쪽)
  { x: 57.4, z: 79.42, ry: 0 },                 // 5
  { x: 61.6, z: 79.42, ry: 0 },                 // 6
  { x: 65.55, z: 48.0, ry: Math.PI / 2 },       // 7 동쪽 난간
  { x: 65.55, z: 64.0, ry: Math.PI / 2 },       // 8 동쪽 난간
  { x: 49.7, z: 84.2, ry: Math.PI / 2 },        // 9 농장 부두 동쪽 난간
  { x: 48.6, z: 133.3, ry: 0 }                  // 10 농장 남쪽 물가
];

function fishSpecies(id) {
  for (var i = 0; i < FISH.species.length; i++) if (FISH.species[i].id === id) return FISH.species[i];
  return null;
}
function fishSecsToMidnight() {
  var now = new Date();
  var kst = new Date(now.getTime() + 9 * 3600 * 1000);             // UTC+9 벽시계
  var mins = (24 * 60) - (kst.getUTCHours() * 60 + kst.getUTCMinutes());
  if (mins >= 60) return Math.floor(mins / 60) + '시간 ' + (mins % 60) + '분';
  return Math.max(1, mins) + '분';
}

/* ── 오늘 횟수 · 도감 (한국 시간 자정에 횟수만 새로 채운다) ────────────── */
FISH.load = function () {
  var d = {};
  try { d = JSON.parse(localStorage.getItem(FISH.KEY) || '{}') || {}; } catch (e) { d = {}; }
  var dex = {};
  FISH.species.forEach(function (s) {
    dex[s.id] = Math.max(0, Math.floor(+((d.dex || {})[s.id]) || 0));
  });
  FISH.st = {
    date: typeof d.date === 'string' ? d.date : '',
    casts: Math.max(0, Math.floor(+d.casts || 0)),
    dex: dex,
    total: Math.max(0, Math.floor(+d.total || 0))
  };
  FISH.dayRoll();
};
FISH.save = function () {
  if (!FISH.st) return;
  try { localStorage.setItem(FISH.KEY, JSON.stringify(FISH.st)); } catch (e) {}
};
FISH.dayRoll = function () {
  if (!FISH.st) return false;
  var today = trKstDate();
  if (FISH.st.date !== today) {
    FISH.st.date = today;
    FISH.st.casts = 0;
    FISH.save();
    return true;
  }
  return false;
};
function fishLeft() {
  if (!FISH.st) FISH.load();
  FISH.dayRoll();
  return Math.max(0, FISH.DAILY - FISH.st.casts);
}

/* ══════════════════════════════════════════════════════════════════════
   🌊 3D — 좌대 · 낚싯대 · 양동이 · 부표 · 이름표
   ══════════════════════════════════════════════════════════════════════ */
function fishMats() {
  if (FISH.M) return FISH.M;
  var M = farmMats();
  function m(c, r, mt) {
    var x = new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.9 : r, metalness: mt || 0 });
    x.color.convertSRGBToLinear();
    return x;
  }
  FISH.M = {
    wood: M.wood, woodDark: M.woodDark, woodLight: M.woodLight,
    red: m(0xb8402f, 0.72, 0.04),
    blue: m(0x2b6f9e, 0.7, 0.05),
    white: m(0xf3f0e4, 0.8),
    metal: m(0x9aa3ad, 0.42, 0.5),
    water: new THREE.MeshBasicMaterial({ color: 0x0d4560, transparent: true, opacity: 0.9 }),
    line: new THREE.LineBasicMaterial({ color: 0xeef4f6, transparent: true, opacity: 0.6 })
  };
  return FISH.M;
}

function buildDokdoFishing() {
  if (FISH.group || !state.scene) return null;
  FISH.load();
  var g = new THREE.Group();
  g.name = 'dokdo-fishing';
  state.scene.add(g);
  FISH.group = g;
  FISH.spots = [];
  FISH.defs.forEach(function (d, i) { buildFishingSpot(g, d, i); });
  fishBind();
  return g;
}

function buildFishingSpot(g, d, i) {
  var M = fishMats();
  var grp = new THREE.Group();
  grp.name = 'fishing-spot-' + (i + 1);
  grp.position.set(d.x, 0, d.z);
  grp.rotation.y = d.ry;
  g.add(grp);

  /* 좌대 발판 — 난간 앞 목재 널 */
  grp.add(twBox(2.3, 0.12, 0.95, 0, 0.07, -0.3, M.woodLight));
  for (var p = 0; p < 3; p++) {
    grp.add(twBox(2.26, 0.035, 0.03, 0, 0.14, -0.64 + p * 0.31, M.woodDark));
  }
  /* 걸상 */
  grp.add(twBox(0.7, 0.1, 0.5, 0, 0.5, -0.92, M.wood));
  [[-0.28, -1.12], [0.28, -1.12], [-0.28, -0.72], [0.28, -0.72]].forEach(function (q) {
    grp.add(twBox(0.08, 0.48, 0.08, q[0], 0.24, q[1], M.woodDark));
  });
  /* 낚싯대 받침 + 낚싯대 + 릴 */
  grp.add(twCyl(0.5, 0.03, 0.05, 0.06, 0.36, 8, M.metal, 0.05));
  var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 2.3, 6), M.woodLight);
  rod.position.set(0.5, 0.95, 0.55);
  rod.rotation.x = 0.72;
  grp.add(rod);
  var reel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 12), M.metal);
  reel.position.set(0.5, 1.0, 0.16);
  reel.rotation.z = Math.PI / 2;
  grp.add(reel);
  var handle = twBox(0.05, 0.05, 0.24, 0.63, 0.98, 0.1, M.woodDark);
  grp.add(handle);

  /* 낚싯줄 — 낚싯대 끝에서 물 위 부표까지 */
  var lineGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0.5, 1.75, 1.31),
    new THREE.Vector3(0.5, -0.1, 2.4)
  ]);
  grp.add(new THREE.Line(lineGeo, M.line));

  /* 양동이 — 오른쪽에 두어 정면에서 낚싯대와 함께 보인다 */
  grp.add(twCyl(1.02, -0.12, 0.28, 0.06, 0.5, 14, M.red, 0.31));
  grp.add(twCyl(1.02, -0.12, 0.24, 0.54, 0.03, 14, M.water, 0.24));
  grp.add(twBox(0.05, 0.05, 0.5, 1.02, 0.72, -0.12, M.metal));

  /* 바닥에 놓인 생선 바구니 */
  grp.add(twCyl(-0.05, -0.72, 0.3, 0.06, 0.24, 12, M.straw || M.woodLight, 0.32));

  /* 물 위 부표 + 물결 링 */
  var bob = new THREE.Group();
  bob.position.set(0.5, -0.12, 2.4);
  var bTop = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.2, 10), M.red);
  bob.add(bTop);
  var bBand = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.06, 10), M.white);
  bBand.position.y = -0.03;
  bob.add(bBand);
  grp.add(bob);

  var rings = [];
  [[0.24, 0.3], [0.42, 0.48]].forEach(function (r, ri) {
    var ring = new THREE.Mesh(new THREE.RingGeometry(r[0], r[1], 26),
      new THREE.MeshBasicMaterial({ color: 0xdff3fa, transparent: true, opacity: 0.45 - ri * 0.12, side: THREE.DoubleSide, toneMapped: false, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0.5, -0.33, 2.4);
    grp.add(ring);
    rings.push(ring);
  });

  /* 이름표 — 데크 끝에서도 한눈에 보이게 큰 금빛 팻말(좌대 왼쪽) */
  [-1.72, -0.08].forEach(function (x) {
    grp.add(twBox(0.09, 2.1, 0.09, x, 1.05, 0.02, M.woodDark));
  });
  /* 🎣 (?v=169) 게시판 — 해변데크 낚시는 「독도 바다낚시 대회」 미니앱으로 교체 (전시관 DKD · 하루 10회 아님) */
  var signTitle = I18N.t('fish_sign_title') || '🎣 독도 바다낚시 대회';
  var signSub = I18N.t('fish_sign_sub') || '눌러서 참가 · 60초 스피드 대회';
  var board = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.78),
    new THREE.MeshBasicMaterial({
      map: twTextTexture([
        { text: signTitle, size: 76, color: '#12303c', glow: false },
        { text: signSub, size: 40, color: '#2b4b2e', glow: false }
      ], { W: 900, H: 350, bg: '#f2d470', glow: false }),
      toneMapped: false, side: THREE.DoubleSide
    }));
  board.position.set(-0.9, 1.95, 0.0);
  board.rotation.y = Math.PI;
  grp.add(board);
  var boardBack = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.78),
    new THREE.MeshBasicMaterial({ color: 0x3d2b18, toneMapped: false }));
  boardBack.position.set(-0.9, 1.95, 0.03);
  grp.add(boardBack);

  /* 누르는 자리 — 보이지 않는 상자 */
  var pick = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.7, 3.2),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  pick.position.set(0, 1.35, 0.55);
  pick.userData.hit = { kind: 'fishing', spot: i };
  grp.add(pick);
  state.pickable.push(pick);

  var ax = d.x + Math.sin(d.ry) * -1.45;
  var az = d.z + Math.cos(d.ry) * -1.45;
  FISH.spots.push({
    idx: i, x: d.x, z: d.z, ry: d.ry, grp: grp,
    anchor: { x: ax, z: az }, bob: bob, rings: rings
  });
}

/* 매 프레임 — 부표가 둥실둥실, 물결 링이 퍼졌다 사라진다 */
function updateFishing(dt) {
  if (!FISH.spots.length || state.floor !== 1) return;
  var t = state.elapsed;
  var px = state.avatar ? state.avatar.position.x : 0;
  var pz = state.avatar ? state.avatar.position.z : 0;
  for (var i = 0; i < FISH.spots.length; i++) {
    var sp = FISH.spots[i];
    if (Math.abs(sp.x - px) > 70 || Math.abs(sp.z - pz) > 70) continue;
    sp.bob.position.y = -0.12 + Math.sin(t * 1.7 + i * 1.3) * 0.05;
    sp.bob.rotation.z = Math.sin(t * 1.1 + i) * 0.14;
    for (var r = 0; r < sp.rings.length; r++) {
      var k = (t * 0.55 + i * 0.2 + r * 0.5) % 1;
      var s = 0.75 + k * 1.5;
      sp.rings[r].scale.set(s, s, s);
      sp.rings[r].material.opacity = (0.45 - r * 0.12) * (1 - k);
    }
  }
}

/* 가까운 낚시터 — 없으면 null */
function fishNearest(x, z) {
  var best = null, bd = FISH.WALK;
  for (var i = 0; i < FISH.spots.length; i++) {
    var sp = FISH.spots[i];
    var d = Math.hypot(x - sp.anchor.x, z - sp.anchor.z);
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}
function fishDistTo(i) {
  var sp = FISH.spots[i];
  if (!sp || !state.avatar) return 999;
  return Math.hypot(state.avatar.position.x - sp.anchor.x, state.avatar.position.z - sp.anchor.z);
}
function fishTry(i) {
  if (!FISH.spots.length) buildDokdoFishing();
  if (i == null || !FISH.spots[i]) return;
  if (fishDistTo(i) > FISH.REACH) {
    toast('🎣 낚시터 ' + (i + 1) + ' 가까이 가서 눌러 주세요', 2600);
    return;
  }
  /* 🎣 (?v=169) 해변데크 낚시 → 「독도 바다낚시 대회」 미니앱(fishing_derby.html) 오버레이로 교체 */
  fishDerbyOpen(i);
}

/* ══════════════════════════════════════════════════════════════════════
   🏆 (?v=169) 독도 바다낚시 대회 — 미니앱 오버레이(iframe)
   ──────────────────────────────────────────────────────────────────────
   · 스토어 출시작 「독도 바다낚시 대회」(mini-apps/dokdo-fishing-derby)의 사본
     루트 fishing_derby.html 을 전시관 안에서 전체 화면 오버레이 iframe 으로 연다.
   · 전시관 DKD 지갑과 미니앱 전용 pt 는 섞지 않는다 — 포인트는 오직 미니앱
     localStorage(dfd_*) 에만 저장되고, 전시관은 dkdReward() 를 부르지 않는다.
   · 전시관의 현재 언어(KO·EN·JA)를 ?lang= 으로 전달한다.
   ══════════════════════════════════════════════════════════════════════ */
function fishDerbyLang() {
  try { return (I18N && I18N.get) ? I18N.get() : 'ko'; } catch (e) { return 'ko'; }
}
function fishDerbyOpen(i) {
  var m = $('derbyModal'); if (!m) return false;
  var t = $('derbyBarT'), s = $('derbyBarS'), x = $('derbyClose'), f = $('derbyFrame');
  if (t) t.textContent = I18N.t('derby_bar_title') || '🎣 독도 바다낚시 대회';
  if (s) s.textContent = I18N.t('derby_bar_sub') || '';
  if (x) x.textContent = I18N.t('derby_close') || '✕ 전시장으로';
  if (f) {
    var src = 'fishing_derby.html?lang=' + encodeURIComponent(fishDerbyLang()) + '&embed=1&v=181&spot=' + ((i == null ? 0 : i) + 1);
    if (f.getAttribute('data-src') !== src) { f.setAttribute('data-src', src); f.src = src; }
  }
  FISH.cur = (i == null ? 0 : i);
  FISH.derbyOpen = true;
  /* 📜 (?v=184) 「부두 낚시 한 판」 — 독도 바다낚시 대회를 열면 일일 탐험 퀘스트 완료(판정·보상은 전시관 본체 questEvent) */
  try { if (window.__G && window.__G.questEvent) window.__G.questEvent('fishing'); } catch (eQ) {}
  showOverlay('derbyModal');
  try { if (window.DK && window.DK.auto && window.DK.auto.on && typeof window.dkAutoWalkToggle === 'function') window.dkAutoWalkToggle(false); } catch (e) {}
  try { if (window.DK && window.DK.zen && typeof window.dkZenToggle === 'function') window.dkZenToggle(false); } catch (e2) {}
  return true;
}
function fishDerbyClose() {
  var m = $('derbyModal'); if (!m) return false;
  FISH.derbyOpen = false;
  hideOverlay('derbyModal');
  /* iframe 을 내려 소리·타이머를 즉시 멈춘다 — 다음에 열면 새로 불러온다(진행 기록은 localStorage 에 남는다) */
  var f = $('derbyFrame');
  if (f) { f.removeAttribute('data-src'); f.src = 'about:blank'; }
  return true;
}

/* ══════════════════════════════════════════════════════════════════════
   🪟 낚시 창 — 던지기 · 입질 · 챔질 · 결과
   ══════════════════════════════════════════════════════════════════════ */
function fishClearTimers() {
  for (var i = 0; i < FISH.timers.length; i++) clearTimeout(FISH.timers[i]);
  FISH.timers = [];
}
function fishLater(fn, ms) {
  FISH.timers.push(setTimeout(fn, ms));
}
function fishSetPhase(p, text) {
  FISH.phase = p;
  var m = $('fishModal');
  if (m) {
    m.classList.remove('fs-cast', 'fs-wait', 'fs-bite', 'fs-reel', 'fs-result');
    if (p !== 'idle') m.classList.add('fs-' + p);
  }
  var st = $('fs-status');
  if (st && text) st.textContent = text;
}

function fishOpen(i) {
  if (!FISH.st) FISH.load();
  if (!FISH.spots.length) buildDokdoFishing();
  FISH.cur = (i == null ? 0 : i);
  FISH.result = null;
  FISH.busy = false;
  fishClearTimers();
  fishRender();
  showOverlay('fishModal');
  if (fishLeft() <= 0) {
    fishSetPhase('idle', '오늘 낚시 10회를 모두 사용했습니다 — 한국 시간 자정(00:00)에 다시 채워집니다');
  } else {
    fishSetPhase('idle', '낚싯대를 던져 보세요');
    fishLater(function () { fishCast(); }, 320);
  }
}

function fishClose() {
  fishClearTimers();
  FISH.busy = false;
  FISH.phase = 'idle';
  hideOverlay('fishModal');
}

/* 찌 던지기 → 1~1.5초 입질 대기 → 챔질 → 릴링 → 어획 */
function fishCast() {
  if (FISH.busy) return false;
  if (!FISH.st) FISH.load();
  FISH.dayRoll();
  if (fishLeft() <= 0) {
    fishRender();
    fishSetPhase('idle', '오늘 낚시 10회를 모두 사용했습니다 — 한국 시간 자정(00:00)에 다시 채워집니다');
    return false;
  }
  FISH.busy = true;
  FISH.result = null;
  FISH.st.casts++;
  FISH.save();
  fishRender();
  fishSetPhase('cast', '🎣 찌를 던졌습니다...');
  fishVibrate([18]);                                   // (?v=79) 던진 순간의 가벼운 시작 피드백
  var seq = ++FISH.seq;
  fishLater(function () {
    if (seq !== FISH.seq) return;
    fishSetPhase('wait', '찌가 둥실둥실 — 입질을 기다리는 중...');
  }, 700);
  var biteAt = 700 + 1000 + Math.floor(Math.random() * 500);
  fishLater(function () {
    if (seq !== FISH.seq) return;
    fishSetPhase('bite', '입질! 지금 챔질!!');
    fishVibrate([35, 60, 45]);                         // (?v=79) 톡-톡, 입질이 온 느낌
  }, biteAt);
  fishLater(function () {
    if (seq !== FISH.seq) return;
    fishSetPhase('reel', '🌀 릴링 — 끌어올리는 중...');
  }, biteAt + 420);
  fishLater(function () {
    if (seq !== FISH.seq) return;
    fishResolve();
  }, biteAt + 980);
  return true;
}

function fishRoll() {
  var r = Math.random() * 100, acc = 0;
  for (var i = 0; i < FISH.species.length; i++) {
    acc += FISH.species[i].pct;
    if (r < acc) return FISH.species[i];
  }
  return FISH.species[0];
}

function fishResolve() {
  var sp = fishRoll();
  if (!FISH.st) FISH.load();
  FISH.st.dex[sp.id] = (FISH.st.dex[sp.id] || 0) + 1;
  FISH.st.total++;
  FISH.save();
  dkdReward(sp.reward, '🎣 낚시 · ' + sp.emoji + ' ' + sp.name, true);   // 잡는 즉시 지갑·원장에 적립
  if (typeof RANK !== 'undefined' && RANK.bump) RANK.bump('fish', sp.reward, sp.name);   // 🏆 (?v=93) 주간 랭킹판
  FISH.result = {
    species: sp, reward: sp.reward, at: Date.now(),
    balance: DKD.balance, left: fishLeft()
  };
  FISH.busy = false;
  fishSetPhase('result', sp.emoji + ' ' + sp.name + '을(를) 낚았습니다! +' + dkdFmt(sp.reward) + ' DKD');
  fishVib(sp.id);                                      // (?v=79) 어종 등급별 짜릿한 손맛
  fishHitFx();                                         // (?v=79) 0.35초 타격감 흔들림
  fishRender(true);
}

function fishRender(pop) {
  if (!FISH.st) FISH.load();
  FISH.dayRoll();
  var left = fishLeft();
  var sp = FISH.spots[FISH.cur];
  var title = $('fs-title');
  if (title) title.textContent = '낚시터 ' + ((FISH.cur >= 0 ? FISH.cur : 0) + 1) + '번 · 바다낚시';
  var bal = $('fs-bal');
  if (bal) bal.textContent = dkdFmt(DKD.balance);
  var lf = $('fs-left');
  if (lf) lf.textContent = left + '/' + FISH.DAILY + '회';
  var note = $('fs-note');
  if (note) {
    note.textContent = left > 0
      ? '오늘 ' + left + '회 더 낚시할 수 있어요 · 한국 시간 자정(00:00)에 10회로 새로 채워집니다'
      : '오늘 낚시 10회를 모두 사용했습니다 · 자정(한국 시간 00:00)에 다시 채워집니다 · 약 ' + fishSecsToMidnight() + ' 남음';
  }
  /* 결과 카드 */
  var box = $('fs-result');
  if (box) {
    if (!FISH.result) { box.innerHTML = ''; box.classList.add('hidden'); }
    else {
      var s = FISH.result.species;
      box.classList.remove('hidden');
      box.innerHTML =
        '<div class="fs-rc-emoji">' + s.emoji + '</div>' +
        '<div class="fs-rc-txt"><b>' + s.name + ' 획득!</b>' +
        '<span>독도코인 <b>+' + dkdFmt(FISH.result.reward) + ' DKD</b> 즉시 지급 · 지갑 잔액 <b>' +
        dkdFmt(FISH.result.balance) + ' DKD</b></span></div>';
      if (pop) { box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop'); }
    }
  }
  /* 도감 */
  var dex = $('fs-dex');
  if (dex) {
    dex.innerHTML = FISH.species.map(function (s) {
      var n = FISH.st.dex[s.id] || 0;
      return '<div class="fs-dexc' + (n ? ' on' : '') + '">' +
        '<span class="em">' + s.emoji + '</span><b>' + s.name + '</b>' +
        '<span class="rw">+' + s.reward + ' DKD</span>' +
        '<span class="ct">' + (n ? n + '마리' : '—') + '</span></div>';
    }).join('');
  }
  var total = $('fs-total');
  if (total) total.textContent = '지금까지 ' + FISH.st.total + '마리';
  /* 던지기 단추 */
  var btn = $('fs-cast');
  if (btn) {
    btn.disabled = left <= 0 || FISH.busy;
    btn.textContent = FISH.busy ? '🎣 낚는 중...'
      : (left > 0 ? '🎣 다시 던지기 (' + left + '회 남음)' : '오늘 낚시 완료 — 자정에 초기화');
  }
  var hint = $('fs-spot');
  if (hint) hint.textContent = sp ? ('낚시터 ' + (FISH.cur + 1) + ' · 하루 10회 · 즉시 DKD 지급') : '';
}

function fishBind() {
  /* 🏆 (?v=169) 독도 바다낚시 대회 오버레이 — 닫기 단추 · 바깥 탭 · Esc · 미니앱의 close 메시지 */
  var dm = $('derbyModal');
  if (dm && !dm.__derbyBound) {
    dm.__derbyBound = true;
    var dx = $('derbyClose');
    if (dx) dx.addEventListener('click', function (ev) { ev.stopPropagation(); fishDerbyClose(); });
    dm.addEventListener('click', function (e) { if (e.target === dm) fishDerbyClose(); });
    window.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !dm.classList.contains('hidden')) fishDerbyClose();
    });
    window.addEventListener('message', function (ev) {
      if (!ev || !ev.data || ev.data.type !== 'dfd-close') return;
      var f = $('derbyFrame');
      if (f && f.contentWindow && ev.source === f.contentWindow) fishDerbyClose();
    });
  }
  var m = $('fishModal');
  if (!m || m.__fsBound) return;
  m.__fsBound = true;
  var cl = $('fs-close');
  if (cl) cl.addEventListener('click', fishClose);
  m.addEventListener('click', function (e) {
    if (e.target === m && performance.now() - state.modalOpenedAt > 400) fishClose();
  });
  var cast = $('fs-cast');
  if (cast) cast.addEventListener('click', function () { fishCast(); });
  var dexBtn = $('fs-dex-toggle');
  if (dexBtn) dexBtn.addEventListener('click', function () {
    var d = $('fs-dex-wrap');
    if (!d) return;
    d.classList.toggle('open');
    dexBtn.textContent = d.classList.contains('open') ? '📖 도감 접기' : '📖 낚시 도감 보기';
  });
}

/* ── 전역 공개 — template(__gallery·tower·로더)이 이 이름으로 읽는다 ── */
window.FISH = FISH; window.fishVibrate = fishVibrate; window.fishVib = fishVib; window.fishHitFx = fishHitFx; window.fishSpecies = fishSpecies; window.fishSecsToMidnight = fishSecsToMidnight;
window.fishLeft = fishLeft; window.fishMats = fishMats; window.buildDokdoFishing = buildDokdoFishing; window.buildFishingSpot = buildFishingSpot; window.updateFishing = updateFishing; window.fishNearest = fishNearest;
window.fishDistTo = fishDistTo; window.fishTry = fishTry; window.fishDerbyLang = fishDerbyLang; window.fishDerbyOpen = fishDerbyOpen; window.fishDerbyClose = fishDerbyClose; window.fishClearTimers = fishClearTimers;
window.fishLater = fishLater; window.fishSetPhase = fishSetPhase; window.fishOpen = fishOpen; window.fishClose = fishClose; window.fishCast = fishCast; window.fishRoll = fishRoll;
window.fishResolve = fishResolve; window.fishRender = fishRender; window.fishBind = fishBind;
})();
