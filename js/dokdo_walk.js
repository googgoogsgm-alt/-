/* dokdo_walk.js — ?v=202 1단계-B 지연 로딩 청크 · 원본 src/dokdo_walk.js · build.py 가 생성(직접 수정하지 말 것) */
(function () {
'use strict';
var G = window.__G;
var $ = G.$; var state = G.state; var toast = G.toast; var I18N = G.I18N; var setLayerDeep = G.setLayerDeep; var OUT_LAYER = G.OUT_LAYER; var SEA_Y = G.SEA_Y; var teleport = G.teleport; var updateCamera = G.updateCamera; var fontOf = G.fontOf; var maxAniso = G.maxAniso; var DECK_SURF = G.DECK_SURF; var TW = G.TW; var twTextTexture = G.twTextTexture; var animateFigure = G.animateFigure; var makeGull = G.makeGull; var POWER = G.POWER;
/* ══════════════════════════════════════════════════════════════════════════
   ⛴ (?v=164) 독도 연락선 — 탑승 가능한 외곽 일주 유람선
   ──────────────────────────────────────────────────────────────────────────
   회장님 지시(2026-12-27 00:23): "배를 타고 독도 외곽으로 한바퀴 도는 코스 만들어"
     · 동도 선착장(다리 끝)에서 「⛴ 배 타기」 → 갑판 전망 자리로 탑승(지붕 관통 없음)
     · 외곽 일주 항로(약 784m · 한 바퀴 88초 · 약 9.0m/s): 선착장 남서 물길 → 서도 서쪽 바다
       → 북쪽 바다 → 동도 동쪽 바다 → 남동 해역 → 동도 바깥 암초 동쪽 수로 → 선착장 동쪽 물길
       (완주할 때마다 서↔동 정박 자리를 번갈아 정박하고, 다음 바퀴는 반대 방향으로 돈다)
     · 탑승 중: ⏸ 정지 / ▶ 다시 운항 · ⚓ 내리기(선착장 안전 좌표로 복귀) · 📸 엽서 · 🧘 파도 소리만
       · 화면을 끌면 360° 자유 시선(배 기준 상대 방향) · 1인칭 ↔ 3인칭 그대로
     · 미니맵: 탑승 중에는 섬 전체·외곽 항로 점선·배 위치 화살표를 함께 보여 준다
     · 동도·서도 바깥 암초 22곳은 고정 시드로 배치 — 항로가 매 접속마다 달라지지 않는다
   ══════════════════════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════════════════════
   🌉 (?v=162) 독도 연결 다리 · 독도 일주 자연 탐방로 · 조수 징검다리 · 연락선 ·
        오늘의 등대(엽서) · 오늘의 바람 · 파도 소리 Zen 모드 · 우상단 미니맵
   ──────────────────────────────────────────────────────────────────────────
   회장님 확정 지시(2026-12-26 21:14~21:20):
     본관 해변데크 ↔ 독도(동도) 선착장을 잇는 낮고 단정한 목재 연결 다리,
     동도↔서도 사이 수면의 조수 징검다리, 일주 탐방로(자동 산책),
     선착장 연락선 1척, 괭이갈매기·해국·지질 도감 4곳, 오늘의 등대와 날짜 엽서,
     오늘의 바람 표지석, 파도 소리 Zen 모드, 작은 우상단 미니맵.

   · 역할 분리 — 섬은 비워 둔 자연·힐링. 타워·카페·놀이기구·광고·매매/수익률/
     적중 표지석·정치/영토/태극기/군사 연출 0.
   · 새 안내·도감 카드·엽서 문구·버튼 전부 KO/EN/JA (I18N.t).
   · 저폴리 + InstancedMesh(판자·난간 기둥·파일) 위주 — 지연 청크(js/dokdo_walk.js)로
     해변 데크에 들어갈 때만 받는다. 기존 데크·타워·활공장·독도라이트·중앙홀 무변경.
   · 좌표(월드 m): 다리 (59.5,-42.8)→(69.2,-326.2) · 선착장 (64.6..74.8, -334.3..-325.6)
     · 일주 루프 27점(수면 위 목재 데크, y 1.02) · 등대 바위 (56.9,-340.4) y2.1
     · 조수 징검다리 (44.4,-346.85)↔(40.45,-341.85) 6돌 · 연락선 (76.6,-332.4)
   · 수위는 접속 시각 기준 12.4시간 주기 '시각화 연출'(±0.13m) — 실제 기상·조위 API 미연동.
   ══════════════════════════════════════════════════════════════════════════ */

var DK = {
  built: false, group: null,
  BR0: { x: 59.5, z: -42.8, y: 0.14 },
  BR1: { x: 69.2, z: -326.2, y: 1.02 },
  DY: 1.02,
  DOCK: { x0: 64.6, x1: 74.8, z0: -334.3, z1: -325.6 },
  LH: { x: 56.9, z: -340.4, r: 2.9, top: 2.1, platformR: 2.2, stairZ0: -336.95, stairZ1: -338.25 },
  STONE_Y: 0.50, STONE_R: 0.68,
  SA: { x: 44.4, z: -346.85 }, SB: { x: 40.45, z: -341.85 }, STONE_N: 6,
  FERRY: { x: 76.6, z: -332.4 },
  VIEW: { x: 77.2, z: -340.3 },
  LOOP: [
    [69.6, -330.2], [65.8, -332.3], [61.2, -334.1], [58.4, -335.4], [54.8, -336.9], [50.8, -337.9],
    [46.6, -338.7], [43.2, -339.7], [40.7, -341.3], [39.3, -343.4], [39.1, -345.4], [41.4, -346.5],
    [44.5, -346.6], [48.0, -347.9], [50.8, -348.3], [54.4, -348.6], [58.0, -349.4], [61.4, -350.5],
    [64.2, -349.3], [67.0, -346.9], [70.3, -345.5], [73.8, -343.1], [77.2, -340.3], [79.2, -337.2],
    [77.8, -333.9], [74.6, -332.2], [71.5, -330.7]
  ],
  shapes: [], loopSegs: [], loopLen: 0,
  stones: [], gulls: [], plaques: [], signs: [], cards: {}, views: {},
  ship: null, cone: null, lamp: null, glow: null, stoneFoam: [],
  tideOff: 0, tideAt: -1,
  mini: { cv: null, ctx: null, el: null, last: -1, shown: false, w: 100, h: 100 },
  el: {}, near: null, lastNearKey: '', chipsShown: '', lastChips: '',
  auto: { on: false, s: 0, lap: 0, justOn: 0 },
  zen: false, wind: null,
  postcard: { last: null, url: '' },
  animal: null,
  /* ⛴ (?v=164) 외곽 일주 연락선 상태 */
  RIDE: {
    on: false, state: 'docked', berth: 0, s: 0, dir: 1, paused: false, lap: 0,
    len: 0, curve: [], cum: [], pts: [], yawOff: 0, lastYaw: 0, yawCur: 0, deckY: 0.62,
    cruise: 9.3, seat: { x: 0.62, y: 0.72, z: 1.85 }, wake: [], wakeN: 18, camDist0: 0,
    speed: 0, shipX: 0, shipY: 0, shipZ: 0, lapT0: 0, lapClock: 0, lastLapMs: 0, autoAt: 0, dockWait: 0
  },
  flowers: null,
  caveEntrance: null,   // 🕳️ (?v=186) 해식동굴 입구 아치(남쪽 해안 탐방로 바깥) — dkBuildCaveEntrance
  qZoneOn: false        // 📜 (?v=184) 「독도 섬 · 등대 탐방」 퀘스트 — 섬·연락선 구역 진입을 한 번만 알린다
};

/* ── 작은 유틸 ─────────────────────────────────────────────── */
function dkClamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function dkLerp(a, b, t) { return a + (b - a) * t; }
function dkKst() { var n = new Date(); return new Date(n.getTime() + (n.getTimezoneOffset() + 540) * 60000); }
function dkPad2(n) { return (n < 10 ? '0' : '') + n; }
function dkYmd(k) { k = k || dkKst(); return k.getFullYear() + '-' + dkPad2(k.getMonth() + 1) + '-' + dkPad2(k.getDate()); }
function dkYmdDot(k) { k = k || dkKst(); return k.getFullYear() + '.' + dkPad2(k.getMonth() + 1) + '.' + dkPad2(k.getDate()); }
function dkSrgb(c) { var x = new THREE.Color(c); if (x.convertSRGBToLinear) x.convertSRGBToLinear(); return x; }
function dkStd(color, rough, metal) {
  var m = new THREE.MeshStandardMaterial({ color: dkSrgb(color), roughness: rough == null ? 0.86 : rough, metalness: metal || 0 });
  return m;
}

/* ── 수위 연출 — 접속 시각(KST) 기준 12.42시간 주기, ±0.13m (실제 조위 아님) ── */
function dkTideOffset(k) {
  k = k || dkKst();
  var hours = k.getHours() + k.getMinutes() / 60 + k.getSeconds() / 3600;
  return Math.sin((hours / 12.42) * Math.PI * 2) * 0.13;
}
function dkWaterY() { var tw = TW; return ((tw && tw.SEA_DECK != null) ? tw.SEA_DECK : -0.35) + DK.tideOff; }
function dkStoneTop() { return Math.max(DK.STONE_Y, dkWaterY() + 0.62); }

/* ══════════════════════════════════════════════════════════════
   ⛴ (?v=164) 독도 연락선 · 외곽 일주 항로
   · A = 선착장 남서 물길(62.8,-318.6) · B = 선착장 동쪽 물길(80.5,-329.3)
   · A → 남쪽 물길 → 서도 서쪽 바다 → 북쪽 바다 → 동도 동쪽 바다 → 남동 해역
       → 동도 바깥 암초 동쪽 수로 → 선착장 동쪽 물길  (약 784m · 한 바퀴 88초 · 약 9.0m/s)
   · 완주할 때마다 A ↔ B 번갈아 정박하고 다음 바퀴는 반대 방향으로 돈다.
   · 좌표는 동도·서도 3D 암반(고정 시드 20261012) 실측 회피선 기준 —
     선체(폭 2.9m·길이 8.2m) 네 모서리까지 암반 2.8m·다리 1.4m·선착장·탐방로 1.9m 이상
   ══════════════════════════════════════════════════════════════ */
var DK_ROUTE = [
  [62.8, -318.6], [59.0, -311.5], [54.0, -305.5], [46.0, -299.0], [34.0, -293.0], [20.0, -288.5], [5.0, -285.5],
  [-12.0, -284.5], [-30.0, -287.5], [-46.0, -294.5], [-58.0, -304.0], [-70.0, -316.5], [-82.0, -331.0],
  [-93.0, -348.0], [-101.0, -366.0], [-104.0, -387.0], [-103.0, -408.0], [-97.0, -428.0], [-86.0, -446.0],
  [-70.0, -457.0], [-50.0, -466.0], [-28.0, -472.0], [-6.0, -476.0], [16.0, -478.0], [40.0, -480.0],
  [66.0, -479.0], [90.0, -474.0], [113.0, -466.0], [133.0, -453.0], [150.0, -437.0], [162.0, -418.0],
  [167.0, -398.0], [167.0, -377.0], [162.0, -356.0], [154.0, -338.0], [144.0, -322.0], [132.0, -308.0],
  [119.0, -297.0], [107.0, -293.0], [101.0, -299.0], [99.0, -308.0], [99.0, -318.0], [100.0, -326.0],
  [98.0, -330.5], [93.0, -331.5], [88.0, -331.0], [84.0, -330.5], [82.0, -330.0]
];

function dkWrapPi(a) { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; }

/* 스플라인(Catmull-Rom)을 조밀하게 펴서 누적 거리표를 만든다 */
function dkBuildRide() {
  var P = DK_ROUTE, R = DK.RIDE, sp = 26, i, k, t, t2, t3;
  R.pts = P;
  var cur = [];
  for (i = 0; i < P.length - 1; i++) {
    var p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (k = 0; k < sp; k++) {
      t = k / sp; t2 = t * t; t3 = t2 * t;
      cur.push([
        0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
      ]);
    }
  }
  cur.push([P[P.length - 1][0], P[P.length - 1][1]]);
  var cum = [0], L = 0;
  for (i = 1; i < cur.length; i++) {
    L += Math.hypot(cur[i][0] - cur[i - 1][0], cur[i][1] - cur[i - 1][1]);
    cum.push(L);
  }
  R.curve = cur; R.cum = cum; R.len = L;
  R.s = 0; R.berth = 0; R.state = 'docked'; R.dir = 1; R.paused = false;
  R.yawCur = dkRideHeadingAt(0, 1); R.lastYaw = R.yawCur;
}
function dkRideAt(s) {
  var R = DK.RIDE, cur = R.curve, cum = R.cum, n = cur.length;
  if (!n) return { x: 0, z: 0, dx: 0, dz: 0 };
  s = dkClamp(s, 0, R.len);
  var lo = 0, hi = n - 1, mid;
  while (lo + 1 < hi) { mid = (lo + hi) >> 1; if (cum[mid] <= s) lo = mid; else hi = mid; }
  var a = cur[lo], b = cur[hi], seg = cum[hi] - cum[lo], t = seg > 1e-6 ? (s - cum[lo]) / seg : 0;
  return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, dx: b[0] - a[0], dz: b[1] - a[1] };
}
function dkRideHeadingAt(s, dir) {
  var R = DK.RIDE, a = dkRideAt(Math.max(0, s - 1.5)), b = dkRideAt(Math.min(R.len, s + 1.5));
  var dx = (b.x - a.x) * dir, dz = (b.z - a.z) * dir;
  if (Math.abs(dx) + Math.abs(dz) < 1e-5) { dx = a.dx * dir; dz = a.dz * dir; }
  return Math.atan2(dx, dz);
}
/* 지금 서 있는 자리가 선착장(또는 다리 끝)이고 배가 정박 중일 때만 탑승 가능 */
function dkRideCanBoard() {
  var R = DK.RIDE, a = state.avatar;
  if (R.on || R.state === 'sailing' || !a || state.floor !== 1) return false;
  var D = DK.DOCK;
  return a.position.x > D.x0 - 2.6 && a.position.x < D.x1 + 2.6 &&
         a.position.z > D.z0 - 2.6 && a.position.z < D.z1 + 4.5;
}
function dkRideBoard() {
  if (!dkRideCanBoard()) return false;
  var R = DK.RIDE, b = R.berth;
  R.on = true; R.paused = false; R.state = 'sailing'; R.autoAt = 0; R.dockWait = 0;
  R.s = b === 0 ? 0 : R.len; R.dir = b === 0 ? 1 : -1;
  R.lapT0 = state.elapsed;
  var yaw = dkRideHeadingAt(R.s, R.dir);
  R.yawCur = yaw; R.yawOff = 0; R.lastYaw = yaw;
  state.yaw = yaw; state.pitch = 0.22;
  state.seated = null; state.vel.set(0, 0, 0); state.stick.x = 0; state.stick.y = 0;
  if (DK.auto && DK.auto.on) dkAutoWalkToggle(false);
  if (!state.firstPerson && !R.camDist0) { R.camDist0 = state.camDist || 4.3; state.camDist = 8.2; }
  toast(I18N.t('dk_ride_go'), 3600);
  dkApplyLang();
  return true;
}
function dkRideDisembark() {
  var R = DK.RIDE; if (!R.on) return false;
  /* ⛴ (?v=169) 한 바퀴를 마치고 선착장에 정박한 배에서 내릴 때는 배를 그 정박 자리(동·서)에 그대로 둔다 —
     내린 뒤 다시 「⛴ 배 타기 · 독도 연락선」을 누르면 그 자리에서 반대 방향으로 다음 한 바퀴를 돈다.
     항해 도중에 내리는 경우에만 선착장 앞 기본 정박 자리(berth 0)로 되돌린다. */
  var atBerth = R.state === 'docked';
  R.on = false; R.paused = false; R.speed = 0; R.autoAt = 0; R.dockWait = 0;
  if (!atBerth) { R.state = 'docked'; R.berth = 0; R.s = 0; R.dir = 1; R.yawCur = dkRideHeadingAt(0, 1); }
  if (R.camDist0) { state.camDist = R.camDist0; R.camDist0 = 0; }
  R.lastYaw = R.yawCur; R.yawOff = 0;
  /* 선착장 안전 좌표 — 내려서 바라보면 연락선이 정박 중인 자리를 향한다 */
  var sx = DK.DOCK.x0 + 5.6, sz = DK.DOCK.z0 + 4.4;
  var bp = DK_ROUTE[R.berth === 0 ? 0 : DK_ROUTE.length - 1];
  var face = Math.atan2(bp[0] - sx, bp[1] - sz);
  dkGo(sx, sz, face, 0.08);
  toast(I18N.t('dk_ride_off'), 2600);
  dkApplyLang();
  return true;
}
function dkRidePauseToggle() {
  var R = DK.RIDE; if (!R.on || R.state !== 'sailing') return false;
  R.paused = !R.paused;
  toast(I18N.t(R.paused ? 'dk_ride_paused' : 'dk_ride_resumed'), 2200);
  dkApplyLang();
  return R.paused;
}
function dkRideContinue() {
  var R = DK.RIDE; if (!R.on || R.state !== 'docked') return false;
  R.state = 'sailing'; R.paused = false; R.dir = R.berth === 0 ? 1 : -1; R.autoAt = 0; R.dockWait = 0;
  R.lapT0 = state.elapsed; R.lapClock = 0;
  toast(I18N.t('dk_ride_go'), 3000);
  dkApplyLang();
  return true;
}
function dkRideDock(b) {
  var R = DK.RIDE;
  R.state = 'docked'; R.berth = b; R.s = b === 0 ? 0 : R.len; R.dir = b === 0 ? 1 : -1;
  R.paused = false; R.lap++; R.speed = 0;
  R.lastLapMs = Math.round((R.lapClock || 0) * 1000); R.lapClock = 0;
  /* ⛴ (?v=169) 한 바퀴를 완주해 선착장에 도착하면 그대로 정박(정지 상태 유지)한다 — 자동 재출항 금지.
     다음 항해는 사용자가 배 위(또는 내린 뒤 선착장)에서 「⛴ 배 타기 · 독도 연락선」을 눌러야만 출발한다. */
  R.dockWait = 0;
  if (R.on) toast(I18N.t('dk_ride_done'), 4600);
  dkApplyLang();
}
/* updateMovement 맨 앞 훅 — 탑승 중이면 자유 이동 대신 배를 따라간다 */
function dkRideMove(dt) {
  var R = DK.RIDE; if (!R.on) return false;
  if (!state.avatar) return false;
  state.stick.x = 0; state.stick.y = 0;
  var k = state.keys;
  if (k) { k.w = false; k.a = false; k.s = false; k.d = false; k.arrowup = false; k.arrowdown = false; k.arrowleft = false; k.arrowright = false; }
  state.vel.set(0, 0, 0);
  state.walk += dt * 1.1; state.speedSmooth = 0;
  try { animateFigure(state.fig, state.avatarParts, dt, state.walk, 0, state.elapsed); } catch (e) {}
  return true;
}

/* ── 걷기 네트워크 — 캡슐(선분+반폭)·원·직사각형 ────────────── */
function dkSegNearest(ax, az, bx, bz, x, z) {
  var dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
  var t = L2 > 1e-9 ? dkClamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1) : 0;
  var px = ax + dx * t, pz = az + dz * t;
  return { t: t, px: px, pz: pz, d: Math.hypot(x - px, z - pz) };
}

function dkBuildShapes() {
  var S = [];
  /* 1) 연결 다리 — 출발 높이 0.14 → 선착장 1.02 */
  S.push({ t: 'cap', ax: DK.BR0.x, az: DK.BR0.z, bx: DK.BR1.x, bz: DK.BR1.z, hw: 1.45, ya: DK.BR0.y, yb: DK.BR1.y, id: 'bridge' });
  /* 2) 동도 선착장 */
  S.push({ t: 'rect', x0: DK.DOCK.x0, x1: DK.DOCK.x1, z0: DK.DOCK.z0, z1: DK.DOCK.z1, y: DK.DY, id: 'dock' });
  /* 3) 등대 바위 계단 → 4) 등대 바위 윗면 */
  S.push({ t: 'cap', ax: DK.LH.x, az: DK.LH.stairZ0, bx: DK.LH.x, bz: DK.LH.stairZ1, hw: 0.5, ya: DK.DY, yb: DK.LH.top, id: 'stair' });
  S.push({ t: 'circ', x: DK.LH.x, z: DK.LH.z, r: 2.2, y: DK.LH.top, id: 'rock' });   /* (?v=165) 시각 데크(z H.z)와 중심 일치 — 예전 z+0.2 때문에 북쪽 가장자리 20cm 가 안 보이는 상판이었다 */
  /* 5) 일주 루프 — 27점 닫힌 고리 (수면 위 목재 데크, y = DY) — 징검다리보다 우선(데크 위가 꺼지지 않게) */
  var L = DK.LOOP, N = L.length, segs = [], total = 0;
  for (var k = 0; k < N; k++) {
    var a = L[k], b = L[(k + 1) % N];
    var d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segs.push({ i: k, ax: a[0], az: a[1], bx: b[0], bz: b[1], len: d, s0: total });
    total += d;
    /* (?v=165) 선착장 바닥 안에 들어오는 세 구간(25→26, 26→0, 0→1)은 걷기 판정에서 뺀다 —
       선착장 사각형이 그 자리를 그대로 덮고, 캡슐 끝(반경 1.05)은 선착장 동쪽 난간 밖 물 위까지 삐져나와
       보이지 않는 상판을 걷게 했다. 나머지 24개 구간(1→2 … 24→25)은 보이는 상판과 1:1. */
    if (k === 25 || k === 26 || k === 0) continue;
    S.push({ t: 'cap', ax: a[0], az: a[1], bx: b[0], bz: b[1], hw: 1.05, ya: DK.DY, yb: DK.DY, id: 'loop' + k });
  }
  DK.loopSegs = segs; DK.loopLen = total;
  /* 6) 조수 징검다리 — 6돌 (루프 난간 밖 물 위에서만 유효) */
  var n = DK.STONE_N, len = Math.hypot(DK.SB.x - DK.SA.x, DK.SB.z - DK.SA.z);
  for (var i = 0; i < n; i++) {
    var u = (i + 0.5) / n;
    var sx = dkLerp(DK.SA.x, DK.SB.x, u), sz = dkLerp(DK.SA.z, DK.SB.z, u);
    S.push({ t: 'circ', x: sx, z: sz, r: DK.STONE_R, y: DK.STONE_Y, id: 'stone' + i, dyn: 'stone', u: u, len: len });
  }
  DK.shapes = S;
}

function dkShapeGround(sh, x, z) {
  var e = 0.04;                       // 경계 부동소수점 여유 — 가장자리 클램프 지점에서도 바닥이 사라지지 않게
  if (sh.t === 'cap') {
    var r = dkSegNearest(sh.ax, sh.az, sh.bx, sh.bz, x, z);
    if (r.d <= sh.hw + e) return dkLerp(sh.ya, sh.yb, r.t);
    return null;
  }
  if (sh.t === 'circ') {
    if (Math.hypot(x - sh.x, z - sh.z) <= sh.r + e) return sh.dyn === 'stone' ? dkStoneTop() : sh.y;
    return null;
  }
  if (sh.t === 'rect') {
    if (x >= sh.x0 - e && x <= sh.x1 + e && z >= sh.z0 - e && z <= sh.z1 + e) return sh.y;
    return null;
  }
  return null;
}

/* 현재 서 있는 자리의 걷기 높이 — 네트워크 밖이면 null */
function dkGroundAt(x, z) {
  if (DK.RIDE && DK.RIDE.on) return DK.RIDE.deckY;   /* ⛴ 탑승 중 — 갑판 높이 */
  var S = DK.shapes;
  for (var i = 0; i < S.length; i++) {
    var y = dkShapeGround(S[i], x, z);
    if (y != null) return y;
  }
  return null;
}

/* 다리·섬 구역 판정 — 해변데크 북쪽 끝(다리 입구) 너머는 모두 이 구역 */
function dkInZone(x, z) {
  if (typeof state === 'undefined' || !state || state.floor !== 1) return false;
  if (DK.RIDE && DK.RIDE.on) return true;            /* ⛴ 연락선 탑승 중 — 미니맵·Zen 허용 */
  return z < -42.6 && x > 30 && x < 110;
}

/* WORLD 클램프 대신 — 다리·섬 구역에서는 걷기 네트워크(난간 안쪽)로만 가두고
   가장자리에서는 미끄러지듯 경계를 따라 걷게 한다. 처리하면 true. */
function dkClampWorld(p) {
  if (typeof state === 'undefined' || !state || state.floor !== 1) return false;
  if (DK.RIDE && DK.RIDE.on) return true;            /* ⛴ 탑승 중 — 배 위 좌표를 그대로 둔다 */
  if (p.z > -42.6) return false;
  var S = DK.shapes, best = null, bestD = Infinity;
  for (var i = 0; i < S.length; i++) {
    var sh = S[i], out = null;
    if (sh.t === 'cap') {
      var r = dkSegNearest(sh.ax, sh.az, sh.bx, sh.bz, p.x, p.z);
      if (r.d <= sh.hw) return true;               // 안쪽 — 그대로
      out = { d: r.d - sh.hw, x: r.px + (p.x - r.px) / r.d * sh.hw, z: r.pz + (p.z - r.pz) / r.d * sh.hw };
    } else if (sh.t === 'circ') {
      var dc = Math.hypot(p.x - sh.x, p.z - sh.z);
      if (dc <= sh.r) return true;
      out = { d: dc - sh.r, x: sh.x + (p.x - sh.x) / dc * sh.r, z: sh.z + (p.z - sh.z) / dc * sh.r };
    } else if (sh.t === 'rect') {
      var cx = dkClamp(p.x, sh.x0, sh.x1), cz = dkClamp(p.z, sh.z0, sh.z1);
      var dr = Math.hypot(p.x - cx, p.z - cz);
      if (dr <= 0.0001) return true;
      out = { d: dr, x: cx, z: cz };
    }
    if (out && out.d < bestD) { bestD = out.d; best = out; }
  }
  if (best) { p.x = best.x; p.z = best.z; }
  return true;
}

/* ── 재질·지오메트리 도우미 ─────────────────────────────────── */
function dkCanvasTex(w, h, draw) {
  var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  var c = cv.getContext('2d');
  draw(c, w, h);
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  try { tex.anisotropy = Math.min(8, maxAniso || 4); } catch (e) {}
  return tex;
}

function dkPlaqueMesh(keyId, opt) {
  opt = opt || {};
  var W = opt.w || 512, H = opt.h || 128, PW = opt.pw || 1.5, PH = opt.ph || 0.375;
  var tex = dkCanvasTex(W, H, function (c, w, h) { dkDrawPlaque(c, w, h, keyId, opt); });
  var mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, side: THREE.DoubleSide });
  var m = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), mat);
  m.userData.dkPlaque = { keyId: keyId, opt: opt, tex: tex };
  DK.plaques.push(m);
  return m;
}

function dkDrawPlaque(c, w, h, keyId, opt) {
  c.clearRect(0, 0, w, h);
  var txt = I18N.t(keyId) || '';
  var font = '900 ' + Math.round(h * 0.42) + 'px ' + fontOf();
  c.font = font;
  var fs = Math.round(h * 0.42);
  while (fs > 12 && c.measureText(txt).width > w * 0.90) { fs -= 2; c.font = '900 ' + fs + 'px ' + fontOf(); }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 8;
  c.fillStyle = opt.color || '#f7efdc';
  c.fillText(txt, w / 2, h * 0.5);
  c.shadowBlur = 0;
  /* 좌우 얇은 금선 */
  c.strokeStyle = 'rgba(240,210,122,0.65)'; c.lineWidth = Math.max(2, h * 0.02);
  c.beginPath(); c.moveTo(w * 0.06, h * 0.5); c.lineTo(w * 0.06 + w * 0.06, h * 0.5); c.stroke();
  c.beginPath(); c.moveTo(w * 0.88, h * 0.5); c.lineTo(w * 0.94, h * 0.5); c.stroke();
}

/* ══════════════════════════════════════════════════════════════
   건설 — 다리 · 선착장 · 일주 데크 · 징검다리 · 등대 바위 · 연락선
   ══════════════════════════════════════════════════════════════ */
function dkBuildBridge(g) {
  var dx = DK.BR1.x - DK.BR0.x, dz = DK.BR1.z - DK.BR0.z;
  var L = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz);
  var dy = DK.BR1.y - DK.BR0.y, pitch = Math.atan2(dy, L);
  var outer = new THREE.Group();
  outer.position.set(DK.BR0.x, DK.BR0.y, DK.BR0.z);
  outer.rotation.y = yaw;
  var inner = new THREE.Group();
  inner.rotation.x = -pitch;
  outer.add(inner);
  g.add(outer);
  DK.views.bridgeGroup = outer;

  var wood = dkStd(0xa97f4f, 0.88, 0.02);
  var woodDark = dkStd(0x6f5334, 0.9, 0.02);
  var rail = dkStd(0xc4a877, 0.82, 0.02);
  var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), scl = new THREE.Vector3(1, 1, 1);
  var eul = new THREE.Euler();

  /* ① 판자 — InstancedMesh 1개 (간격 0.62m) */
  var nP = Math.floor(L / 0.62);
  var plankGeo = new THREE.BoxGeometry(3.3, 0.075, 0.56, 1, 1, 1);
  var planks = new THREE.InstancedMesh(plankGeo, wood, nP);
  for (var i = 0; i < nP; i++) {
    var z = 0.35 + i * 0.62;
    pos.set(0, -0.0375, z); q.setFromEuler(eul.set(0, 0, 0)); scl.set(1, 1, 1);
    m4.compose(pos, q, scl); planks.setMatrixAt(i, m4);
  }
  planks.instanceMatrix.needsUpdate = true;
  inner.add(planks);

  /* ② 세로 들보 2개 (다리 전장) */
  [1.45, -1.45].forEach(function (sx) {
    var beam = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, L), woodDark);
    beam.position.set(sx, -0.2, L / 2); inner.add(beam);
  });
  /* 양 끝 받침 · 출발 턱 */
  var lip = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.1, 0.5), woodDark);
  lip.position.set(0, -0.02, 0.05); inner.add(lip);

  /* ③ 난간 기둥 — InstancedMesh (4m 간격, 높이 0.92) */
  var railH = 0.92, postStep = 4.0, nPost = Math.floor(L / postStep) + 1;
  var postMat = new THREE.MeshStandardMaterial({ color: dkSrgb(0xc4a877), roughness: 0.82, metalness: 0.02 });
  var posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, railH + 0.1, 0.09), postMat, nPost * 2);
  var pi = 0;
  for (var k = 0; k < nPost; k++) {
    var pz = k * postStep;
    for (var s = -1; s <= 1; s += 2) {
      pos.set(s * 1.64, (railH + 0.1) / 2 - 0.05, pz); q.setFromEuler(eul.set(0, 0, 0)); scl.set(1, 1, 1);
      m4.compose(pos, q, scl); posts.setMatrixAt(pi++, m4);
    }
  }
  posts.instanceMatrix.needsUpdate = true;
  inner.add(posts);

  /* ④ 난간 손잡이(위) · 가운데 가로대 — 각 좌우 1개씩 긴 상자 */
  [1.64, -1.64].forEach(function (sx) {
    var top = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, L), rail);
    top.position.set(sx, railH, L / 2); inner.add(top);
    var mid = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.045, L), rail);
    mid.position.set(sx, railH * 0.56, L / 2); inner.add(mid);
  });

  /* ⑤ 물속 파일 — InstancedMesh (8m 간격 양쪽) */
  var pileStep = 8.0, nPileRow = Math.floor(L / pileStep);
  var piles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.15, 2.7, 7), woodDark, nPileRow * 2);
  var qi = 0;
  for (var p2 = 0; p2 < nPileRow; p2++) {
    var zz = 4 + p2 * pileStep;
    for (var s2 = -1; s2 <= 1; s2 += 2) {
      pos.set(s2 * 1.45, -1.25, zz); q.setFromEuler(eul.set(0, 0, 0)); scl.set(1, 1, 1);
      m4.compose(pos, q, scl); piles.setMatrixAt(qi++, m4);
    }
  }
  piles.instanceMatrix.needsUpdate = true;
  inner.add(piles);

  /* ⑥ 다리 입구 표지 (해변데크 쪽, 남쪽을 본다) */
  var gate = new THREE.Group();
  gate.position.set(DK.BR0.x, 0.02, DK.BR0.z + 0.55);
  var gm = dkStd(0x6f5334, 0.85, 0.03);
  [-2.25, 2.25].forEach(function (gx) {
    var post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 0.14), gm);
    post.position.set(gx, 0.75, 0); gate.add(post);
    var cap = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.2), dkStd(0xe2cfa8, 0.8, 0.03));
    cap.position.set(gx, 1.53, 0); gate.add(cap);
  });
  var bar = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.12, 0.12), gm);
  bar.position.set(0, 1.42, 0); gate.add(bar);
  var plq = dkPlaqueMesh('dk_sign_bridge', { w: 512, h: 112, pw: 2.9, ph: 0.63 });
  plq.position.set(0, 1.44, 0.08); plq.rotation.y = 0; gate.add(plq);
  g.add(gate);
  DK.views.gate = gate;
}

function dkBuildDock(g) {
  var D = DK.DOCK, w = D.x1 - D.x0, d = D.z1 - D.z0, cx = (D.x0 + D.x1) / 2, cz = (D.z0 + D.z1) / 2;
  var wood = dkStd(0xc79a66, 0.88, 0.02), woodDark = dkStd(0x8a6a48, 0.9, 0.02), rail = dkStd(0xc4a877, 0.82, 0.02);
  var grp = new THREE.Group(); g.add(grp);
  /* 판자 바닥 — 결이 보이게 얇은 줄 9장 */
  var n = 12, step = d / n;
  for (var i = 0; i < n; i++) {
    var p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.075, step - 0.03), wood);
    p.position.set(cx, DK.DY - 0.0375, D.z0 + (i + 0.5) * step); grp.add(p);
  }
  /* 테두리 들보 */
  [[cx, D.z0 - 0.06, w + 0.2, 0.14], [cx, D.z1 + 0.06, w + 0.2, 0.14]].forEach(function (b) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(b[2], 0.24, b[3]), woodDark); m.position.set(b[0], DK.DY - 0.17, b[1]); grp.add(m);
  });
  [[D.x0 - 0.06, cz], [D.x1 + 0.06, cz]].forEach(function (b) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, d + 0.2), woodDark); m.position.set(b[0], DK.DY - 0.17, b[1]); grp.add(m);
  });
  /* 파일 8개 */
  for (var px = 0; px < 3; px++) for (var pz = 0; pz < 2; pz++) {
    var pile = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.8, 7), woodDark);
    pile.position.set(D.x0 + 0.5 + px * (w - 1.0) / 2, DK.DY - 1.42, D.z0 + 0.5 + pz * (d - 1.0)); grp.add(pile);
  }
  /* 난간 — 물 쪽 3면 (북쪽 = 다리 입구, 서쪽 = 일주 데크 출구는 비움) */
  function railRun(x0, z0, x1, z1, gapAt) {
    var len = Math.hypot(x1 - x0, z1 - z0), rx = (x1 - x0) / len, rz = (z1 - z0) / len, ry = Math.atan2(rx, rz);
    var nP = Math.max(2, Math.round(len / 1.9));
    for (var i = 0; i <= nP; i++) {
      var t = i / nP, xx = x0 + (x1 - x0) * t, zz = z0 + (z1 - z0) * t;
      var post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.92, 0.09), rail);
      post.position.set(xx, DK.DY + 0.42, zz); grp.add(post);
    }
    var bar = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.07, len), rail);
    bar.position.set((x0 + x1) / 2, DK.DY + 0.86, (z0 + z1) / 2); bar.rotation.y = ry; grp.add(bar);
    var mid = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, len), rail);
    mid.position.set((x0 + x1) / 2, DK.DY + 0.50, (z0 + z1) / 2); mid.rotation.y = ry; grp.add(mid);
  }
  /* (?v=165) 난간을 실제 출입구에 맞춘다 — 예전엔 ① 북쪽(z0) 가운데 2.2m 가 이유 없이 비어 있고
     ② 남쪽 연결 다리 입구 틈(68.7~73.7)이 다리 중심(69.2)과 어긋나 왼쪽 난간이 다리 폭(67.55~70.85)을 1m 넘게 막았으며
     ③ 서쪽(x0)은 난간이 아예 없어 보이지 않는 벽에 막힌 듯했다.
     → 북쪽은 빈틈없이, 남쪽은 연결 다리 폭에 딱 맞춘 틈, 동쪽은 탐방로 출구(z -333.4~-331.0)만,
       서쪽은 탐방로 연결 구간(노드1→2) 자리(z -333.9~-331.7)만 비우고 난간을 세운다. */
  railRun(D.x0 + 0.08, D.z0 + 0.08, D.x1 - 0.08, D.z0 + 0.08);        // 북쪽(바다 쪽) — 빈틈없이
  railRun(D.x1 - 0.08, D.z0 + 0.08, D.x1 - 0.08, -333.40);            // 동쪽 끝 — 북쪽 토막
  railRun(D.x1 - 0.08, -331.00, D.x1 - 0.08, D.z1 - 0.08);            // 동쪽 끝 — 남쪽 토막 (일주 탐방로 동쪽 출구)
  railRun(D.x0 + 0.08, D.z1 - 0.08, 67.54, D.z1 - 0.08);              // 남쪽 — 연결 다리 입구 왼쪽
  railRun(70.86, D.z1 - 0.08, D.x1 - 0.08, D.z1 - 0.08);              // 남쪽 — 연결 다리 입구 오른쪽
  railRun(D.x0 + 0.08, -331.70, D.x0 + 0.08, D.z1 - 0.08);            // 서쪽 — 탐방로 서쪽 출구 남쪽 토막
  /* 선착장 표지 · 오늘의 바람 표지석 */
  var signPost = new THREE.Group();
  signPost.position.set(D.x0 + 1.0, DK.DY, D.z1 - 1.0);
  var sp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 1.25, 6), woodDark); sp.position.y = 0.625; signPost.add(sp);
  var plq = dkPlaqueMesh('dk_sign_dock', { w: 512, h: 112, pw: 1.7, ph: 0.37 });
  plq.position.set(0, 1.42, 0.02); plq.rotation.y = -0.5; signPost.add(plq);
  grp.add(signPost);
  DK.views.dockSign = signPost;
}

function dkBuildLoop(g) {
  var L = DK.LOOP, N = L.length, wood = dkStd(0xc79a66, 0.88, 0.02), woodDark = dkStd(0x8a6a48, 0.9, 0.02), rail = dkStd(0xc4a877, 0.82, 0.02);
  var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), scl = new THREE.Vector3(1, 1, 1), eul = new THREE.Euler();
  /* 판자 — 노드 1→2(선착장에서 나가는 연결 구간) → 노드 25(74.6,-332.2).
     (?v=165) 예전에는 노드 2부터 그려 선착장 서쪽 가장자리(x 64.6)와 탐방로 첫 판자(61.2,-334.1) 사이
     약 3.3m 가 빈 물이었는데 걷기 판정(노드 1→2 캡슐)은 그 빈 물 위를 걸을 수 있었다
     (회장님 제보 16962 "다리가 끊어져 있는데 내가 공중에 떠있네"). 이제 노드 1→2 구간의
     선착장 안쪽과 겹치는 앞부분만 선착장 가장자리에서 잘라 실제 판자·난간·기둥·파일을 이어 붙인다 —
     보이는 상판과 걷기 판정(반폭 1.05)이 1:1로 맞는다. */
  var i0 = 1, i1 = 25, planksPos = [], railsPos = [], postsPos = [], pilesPos = [];
  var __cn = (function () {      // 연결 구간 1→2 의 잘라내기 위치(단위: 구간 비율 t)
    var a = L[1], b = L[2], tEdge = (DK.DOCK.x0 - a[0]) / (b[0] - a[0]);   // 중심선이 선착장 서쪽 가장자리를 지나는 t
    return { t0: dkClamp(tEdge - 0.12, 0, 0.9), tRail: dkClamp(tEdge + 0.08, 0, 0.95) };
  })();
  for (var k = i0; k < i1; k++) {
    var a = L[k], b = L[(k + 1) % N];
    var dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz);
    var isCn = (k === 1);
    var tA = isCn ? __cn.t0 : 0, tR = isCn ? __cn.tRail : 0;
    var segLen = (1 - tA) * len, railLen = (1 - tR) * len;
    var drop = (k === 1) ? 0.008 : ((k % 2) ? 0.003 : 0);   // 연결 구간 8mm · 홀수 구간 3mm 낮춰 이음매 z-파이팅 없음
    var np = Math.max(1, Math.round(segLen / 0.62));
    /* (?v=165) 판자 길이를 간격(segLen/np)에 맞춰 구간 시작·끝(노드)까지 빈틈없이 깐다 —
       예전 0.54 판자는 노드 앞뒤로 7cm 씩 비고 판자 사이사이도 8cm 뜨어,
       굽은 곳 노드의 둥근 걷기 판정(반지름 1.05) 바깥 모서리 부분이 빈 물로 뚫려 보였다. */
    var pLen = (segLen / np) + 0.02;
    for (var j = 0; j < np; j++) {
      var t = tA + (1 - tA) * (j + 0.5) / np;
      planksPos.push([a[0] + dx * t, DK.DY - 0.035 - drop, a[1] + dz * t, yaw, pLen / 0.54]);
    }
    /* 난간 — 양옆 (연결 구간은 선착장 가장자리 바깥부터) */
    var nx = dz / len, nz = -dx / len;
    var rax = a[0] + dx * tR, raz = a[1] + dz * tR;
    for (var s = -1; s <= 1; s += 2) {
      var off = 1.02 * s;
      var ax = rax + nx * off, az = raz + nz * off, bx = b[0] + nx * off, bz = b[1] + nz * off;
      railsPos.push([(ax + bx) / 2, DK.DY + 0.84 - drop, (az + bz) / 2, yaw, railLen]);
      var nP = Math.max(1, Math.round(railLen / 2.1));
      for (var p = 0; p <= nP; p++) {
        var tp = p / nP;
        postsPos.push([ax + (bx - ax) * tp, DK.DY + 0.40 - drop, az + (bz - az) * tp]);
      }
    }
    /* 파일 */
    var nF = Math.max(1, Math.round(segLen / 4.2));
    for (var f = 0; f <= nF; f++) {
      var tf = tA + (1 - tA) * f / nF;
      pilesPos.push([a[0] + dx * tf, DK.DY - 1.35 - drop, a[1] + dz * tf]);
    }
    /* 세로 들보 */
    var beam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, segLen), woodDark);
    beam.position.set(a[0] + dx * (tA + 1) / 2, DK.DY - 0.17 - drop, a[1] + dz * (tA + 1) / 2); beam.rotation.y = yaw; g.add(beam);
  }
  var plankMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(2.24, 0.07, 0.54), wood, planksPos.length);
  planksPos.forEach(function (r, idx) {
    pos.set(r[0], r[1], r[2]); q.setFromEuler(eul.set(0, r[3], 0)); scl.set(1, 1, r[4] || 1);
    m4.compose(pos, q, scl); plankMesh.setMatrixAt(idx, m4);
  });
  plankMesh.instanceMatrix.needsUpdate = true; g.add(plankMesh);

  var railMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.075, 0.065, 1), rail, railsPos.length);
  railsPos.forEach(function (r, idx) {
    pos.set(r[0], r[1], r[2]); q.setFromEuler(eul.set(0, r[3], 0)); scl.set(1, 1, r[4]);
    m4.compose(pos, q, scl); railMesh.setMatrixAt(idx, m4);
  });
  railMesh.instanceMatrix.needsUpdate = true; g.add(railMesh);

  var postMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.085, 0.86, 0.085), rail, postsPos.length);
  postsPos.forEach(function (r, idx) {
    pos.set(r[0], r[1], r[2]); q.setFromEuler(eul.set(0, 0, 0)); scl.set(1, 1, 1);
    m4.compose(pos, q, scl); postMesh.setMatrixAt(idx, m4);
  });
  postMesh.instanceMatrix.needsUpdate = true; g.add(postMesh);

  var pileMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.13, 2.6, 7), woodDark, pilesPos.length);
  pilesPos.forEach(function (r, idx) {
    pos.set(r[0], r[1], r[2]); q.setFromEuler(eul.set(0, 0, 0)); scl.set(1, 1, 1);
    m4.compose(pos, q, scl); pileMesh.setMatrixAt(idx, m4);
  });
  pileMesh.instanceMatrix.needsUpdate = true; g.add(pileMesh);

  /* ⬤ (?v=165) 굽은 곳 노드 둥근 판 — 걷기 판정은 노드마다 반지름 1.05 원(캡슐 끝)인데 판자는 각 구간 직사각형이라
     굽는 바깥쪽 모서리에 부채꼴 빈 물이 뚫려 있었다(노드10·17·23 등). 노드마다 반지름 1.10 둥근 판을
     판자보다 6mm 낮게 깔아 걷기 판정과 보이는 상판을 1:1 로 맞춘다(일직선 구간에선 판자 폭 안에 묻혀 안 보인다). */
  var padPos = [];
  for (var pk = 2; pk <= 24; pk++) padPos.push(L[pk]);
  var padMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.10, 1.10, 0.07, 14), wood, padPos.length);
  padPos.forEach(function (pt, idx) {
    pos.set(pt[0], DK.DY - 0.035 - 0.006, pt[1]); q.setFromEuler(eul.set(0, 0, 0)); scl.set(1, 1, 1);
    m4.compose(pos, q, scl); padMesh.setMatrixAt(idx, m4);
  });
  padMesh.instanceMatrix.needsUpdate = true; g.add(padMesh);

  /* 전망 포인트 — (77.2,-340.3) 곁의 살짝 넓은 쉼터 판 + 벤치 + 표지 */
  var V = DK.VIEW;
  var vdeck = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 0.075, 16), wood);
  vdeck.position.set(V.x, DK.DY - 0.035, V.z + 0.55); g.add(vdeck);
  var bench = new THREE.Group(); bench.position.set(V.x + 0.9, DK.DY, V.z + 1.25); bench.rotation.y = -0.9;
  var bs = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, 0.4), woodDark); bs.position.y = 0.42; bench.add(bs);
  [-0.62, 0.62].forEach(function (bx) { var leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.36), woodDark); leg.position.set(bx, 0.21, 0); bench.add(leg); });
  g.add(bench);
  var vpost = new THREE.Group(); vpost.position.set(V.x - 0.6, DK.DY, V.z - 0.85);
  var vp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 1.2, 6), woodDark); vp.position.y = 0.6; vpost.add(vp);
  var vplq = dkPlaqueMesh('dk_sign_view', { w: 384, h: 112, pw: 1.25, ph: 0.365 }); vplq.position.set(0, 1.38, 0); vplq.rotation.y = 0.9; vpost.add(vplq);
  g.add(vpost);
  DK.views.viewDeck = vdeck;
}

function dkBuildStones(g) {
  var rockA = dkStd(0x53504a, 0.96, 0.02), rockB = dkStd(0x67635a, 0.95, 0.02);
  var n = DK.STONE_N;
  for (var i = 0; i < n; i++) {
    var u = (i + 0.5) / n;
    var sx = dkLerp(DK.SA.x, DK.SB.x, u), sz = dkLerp(DK.SA.z, DK.SB.z, u);
    var r = 0.62 + (i % 3) * 0.06;
    var geo = new THREE.CylinderGeometry(r, r + 0.16, 0.52, 9, 1, false);
    var m = new THREE.Mesh(geo, i % 2 ? rockA : rockB);
    m.position.set(sx, DK.STONE_Y - 0.26, sz);
    m.rotation.y = i * 0.7;
    m.scale.set(1, 1, 0.86 + (i % 2) * 0.12);
    g.add(m);
    /* 물가 포말 링 (수위 연출에 따라 오르내림) */
    var foam = new THREE.Mesh(new THREE.RingGeometry(r * 0.88, r * 1.28, 18),
      new THREE.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.38, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
    foam.rotation.x = -Math.PI / 2;
    foam.position.set(sx, dkWaterY() + 0.03, sz);
    g.add(foam); DK.stoneFoam.push(foam);
    DK.stones.push({ x: sx, z: sz, y: DK.STONE_Y, r: r });
  }
  /* 양 끝 작은 나무 계단 (데크 1.02 → 돌 0.50) — 2칸 */
  [[DK.SA, 0.42], [DK.SB, -0.42]].forEach(function (e) {
    var pt = e[0], dir = e[1];
    var len = Math.hypot(DK.SB.x - DK.SA.x, DK.SB.z - DK.SA.z);
    var ux = (DK.SB.x - DK.SA.x) / len, uz = (DK.SB.z - DK.SA.z) / len;
    for (var k = 0; k < 2; k++) {
      var st = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.07, 0.3), dkStd(0xc79a66, 0.88, 0.02));
      st.position.set(pt.x + ux * dir * (0.15 + k * 0.34), DK.DY - 0.13 - k * 0.24, pt.z + uz * dir * (0.15 + k * 0.34));
      st.rotation.y = Math.atan2(ux, uz);
      g.add(st);
    }
  });
}

function dkBuildLighthouse(g) {
  var H = DK.LH, top = H.top, gy = new THREE.Group();
  gy.position.set(H.x, 0, H.z); g.add(gy);
  DK.views.lhGroup = gy;

  /* ① 등대 바위 — 낮은 현무암 바위섬 (저폴리) */
  var rockGeo = new THREE.IcosahedronGeometry(H.r, 1);
  var pos = rockGeo.attributes.position;
  for (var i = 0; i < pos.count; i++) {
    var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    var n = 1 + 0.10 * Math.sin(x * 2.3 + y * 1.7) + 0.07 * Math.sin(z * 3.1 + 1.3);
    pos.setXYZ(i, x * n, y * n * 0.62, z * n);
  }
  rockGeo.computeVertexNormals();
  var rock = new THREE.Mesh(rockGeo, dkStd(0x4d4a45, 0.97, 0.02));
  rock.position.y = top - H.r * 0.62;
  gy.add(rock);

  /* ② 등대 바위 윗면 — 작은 나무 전망 데크 */
  var deck = new THREE.Mesh(new THREE.CylinderGeometry(H.platformR, H.platformR, 0.08, 18), dkStd(0xc79a66, 0.88, 0.02));
  deck.position.y = top - 0.04; gy.add(deck);
  /* 데크 난간 — 북쪽(계단 입구) 비움 */
  for (var a = 0; a < 14; a++) {
    var ang = -Math.PI * 0.30 + (a / 13) * Math.PI * 1.60;    // 남쪽 반원 위주
    var rr = H.platformR - 0.08;
    var post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.8, 0.07), dkStd(0xc4a877, 0.82, 0.02));
    post.position.set(Math.sin(ang) * rr, top + 0.38, Math.cos(ang) * rr * 1.0); gy.add(post);
  }
  var ring = new THREE.Mesh(new THREE.TorusGeometry(H.platformR - 0.08, 0.035, 6, 26, Math.PI * 1.62), dkStd(0xc4a877, 0.82, 0.02));
  ring.rotation.x = Math.PI / 2; ring.rotation.z = Math.PI * 0.68; ring.position.y = top + 0.78; gy.add(ring);

  /* ③ 계단 — 데크(1.02) → 바위 윗면(2.1), 5칸
     (?v=165) 예전에는 gy 그룹이 이미 (H.x,0,H.z) 에 놓여 있는데도 자식 좌표를 절대 좌표(H.x, …, z)로 넣어
     계단·기둥 10개·손잡이 2개가 먼바다(≈114,-678) 하늘에 둥둥 떠 있었다 — 등대 바위 자리로 바로잡는다. */
  var stZ0 = H.stairZ0, stZ1 = H.stairZ1, nStep = 5;
  for (var s = 0; s < nStep; s++) {
    var t = (s + 0.5) / nStep;
    var st = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.34), dkStd(0xb08655, 0.86, 0.02));
    st.position.set(0, dkLerp(DK.DY, top, t) - 0.03, dkLerp(stZ0, stZ1, t) - H.z); gy.add(st);
    var lg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.06), dkStd(0x8a6a48, 0.9, 0.02));
    lg.position.set(-0.48, dkLerp(DK.DY, top, t) - 0.3, dkLerp(stZ0, stZ1, t) - H.z); gy.add(lg);
    var lg2 = lg.clone(); lg2.position.x = 0.48; gy.add(lg2);
  }
  /* 계단 양옆 손잡이 */
  [-0.5, 0.5].forEach(function (sx) {
    var len = Math.hypot(stZ1 - stZ0, top - DK.DY);
    var hand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, len), dkStd(0xc4a877, 0.82, 0.02));
    hand.position.set(sx, (DK.DY + top) / 2 + 0.86, (stZ0 + stZ1) / 2 - H.z);
    hand.rotation.x = Math.atan2(top - DK.DY, stZ1 - stZ0) * -1;
    gy.add(hand);
  });

  /* ④ 오늘의 등대 — 작고 단정한 하얀 둥근 등대 (4.1m) · 기둥 충돌 원(등대 몸통을 뚫고 지나가지 않게) */
  try { state.colliders.push({ type: 'circle', x: H.x, z: H.z - 0.05, r: 1.02, level: 1 }); } catch (eC) {}
  var lh = new THREE.Group(); lh.position.set(0, top, 0.35); gy.add(lh);
  var white = dkStd(0xf1efe6, 0.72, 0.05), navy = dkStd(0x1c3350, 0.62, 0.18), glassM = dkStd(0x24384e, 0.25, 0.4);
  var body = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.98, 3.3, 14), white);
  body.position.y = 1.65; lh.add(body);
  var band = new THREE.Mesh(new THREE.CylinderGeometry(0.80, 0.87, 0.46, 14), navy);
  band.position.y = 1.72; lh.add(band);
  var door = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.82, 0.1), navy);
  door.position.set(0, 0.45, 0.94); lh.add(door);
  var gallery = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.1, 14), navy);
  gallery.position.y = 3.34; lh.add(gallery);
  var lampRoom = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.78, 12), glassM);
  lampRoom.position.y = 3.78; lh.add(lampRoom);
  var roof = new THREE.Mesh(new THREE.ConeGeometry(0.76, 0.62, 12), navy);
  roof.position.y = 4.48; lh.add(roof);
  var finial = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), dkStd(0xe8c66a, 0.4, 0.5));
  finial.position.y = 4.86; lh.add(finial);
  var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff1c4, toneMapped: false }));
  lamp.position.y = 3.78; lh.add(lamp);
  DK.lamp = lamp;
  /* 은은한 램프 후광 */
  var glowTex = dkCanvasTex(64, 64, function (c, w, h) {
    var rg = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    rg.addColorStop(0, 'rgba(255,244,205,0.95)'); rg.addColorStop(0.42, 'rgba(255,232,170,0.30)'); rg.addColorStop(1, 'rgba(255,232,170,0)');
    c.fillStyle = rg; c.fillRect(0, 0, w, h);
  });
  var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }));
  glow.position.y = 3.78; glow.scale.set(3.4, 3.4, 1); lh.add(glow); DK.glow = glow;

  /* ⑤ (?v=202) 등대 회전 빔 — 안쪽 밝은 원뿔 + 바깥 넓고 부드러운 볼륨 원뿔 2겹 (부드러운 볼륨 라이트 콘) */
  var coneH = 30, coneGeo = new THREE.ConeGeometry(2.6, coneH, 18, 1, true);
  coneGeo.translate(0, -coneH / 2, 0);
  var coneMat = new THREE.MeshBasicMaterial({ color: 0xffefc2, transparent: true, opacity: 0.12, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false });
  var cone = new THREE.Mesh(coneGeo, coneMat);
  var pivot = new THREE.Group(); pivot.position.y = 3.78; pivot.add(cone);
  cone.rotation.x = Math.PI / 2;          // 원뿔 축(로컬 -y) → +z 방향 빔
  var cone2H = 46, cone2Geo = new THREE.ConeGeometry(5.4, cone2H, 22, 1, true);
  cone2Geo.translate(0, -cone2H / 2, 0);
  var cone2Mat = new THREE.MeshBasicMaterial({ color: 0xffe6b0, transparent: true, opacity: 0.05, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false });
  var cone2 = new THREE.Mesh(cone2Geo, cone2Mat);
  cone2.rotation.x = Math.PI / 2;
  pivot.add(cone2);
  lh.add(pivot); DK.cone = pivot; DK.coneMat = coneMat; DK.cone2Mat = cone2Mat;
  /* 등대 이름 표지 */
  var plq = dkPlaqueMesh('dk_sign_lh', { w: 384, h: 112, pw: 1.05, ph: 0.31, color: '#f7efdc' });
  plq.position.set(0, top + 0.62, 1.28); plq.rotation.y = 0; gy.add(plq);
}

/* ⛴ (?v=169) 독도 연락선 3D 업그레이드 — 유선형 단면 선체(도장 띠·판 이음매 텍스처) ·
   목재 갑판 · 스테인리스 난간 · 유리창 객실/조타실 · 레이더 돛대 · 항해등(좌현 홍·우현 녹·마스트 백) ·
   깔때기 · 구명튜브 4개 · 뱃머리 깃대(+기존 착지 y 그대로) · 뱃머리 포말.
   · 외형 치수는 그대로(길이 8.2 · 최대폭 2.9) — 외곽 항로 충돌 판정·탑승 자리(0.62, 0.72, 1.85) 불변.
   · 텍스처는 모두 캔버스 절차 생성(추가 다운로드 0 · 라이선스 이슈 0). */
function dkBuildFerry(g) {
  var grp = new THREE.Group(); grp.name = 'dk-ferry'; g.add(grp);

  /* ── 치수 함수 — 뱃머리 +z, 물결/착지 기준 유지 ── */
  function sheerY(z) { return 0.72 + 0.30 * Math.pow(Math.max(0, z - 2.15) / 1.95, 2) + 0.05 * Math.pow(Math.max(0, -z - 2.6) / 1.5, 2); }
  function keelY(z) { return -0.52 + 0.50 * Math.pow(Math.max(0, z - 0.9) / 3.2, 2); }
  function halfW(z) {
    if (z <= 0.5) { var t = dkClamp((z + 4.1) / 1.8, 0, 1); return 1.45 - 0.14 * (1 - t); }
    var u = (z - 0.5) / 3.6; return 1.45 * Math.pow(Math.max(0, 1 - u * u), 0.62);
  }

  /* ── 캔버스 텍스처(절차 생성 · 공유) ── */
  var hullTex = dkCanvasTex(512, 256, function (c, w, h) {
    function band(v0, v1, col) { c.fillStyle = col; c.fillRect(0, h * (1 - v1), w, h * (v1 - v0)); }
    band(0, 0.14, '#7f261c');            // 수면 아래 방오 도장
    band(0.14, 0.185, '#eef2ee');         // 흘수선 흰 띠
    band(0.185, 0.80, '#17385c');         // 선체 남색
    band(0.80, 0.90, '#f2f4ef');          // 상단 흰 띠
    band(0.90, 1.0, '#0f2946');           // 건현 위 남색 캡
    c.strokeStyle = 'rgba(4,14,28,0.30)'; c.lineWidth = 1;
    for (var x = 24; x < w; x += 42) { c.beginPath(); c.moveTo(x, h * 0.20); c.lineTo(x, h * 0.10); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,0.07)';
    for (var x2 = 45; x2 < w; x2 += 42) { c.beginPath(); c.moveTo(x2, h * 0.20); c.lineTo(x2, h * 0.10); c.stroke(); }
    var seed = 11; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 140; i++) {
      c.fillStyle = 'rgba(255,255,255,' + (0.015 + rnd() * 0.035).toFixed(3) + ')';
      c.fillRect(rnd() * w, h * (0.12 + rnd() * 0.70), 1.2, 6 + rnd() * 26);
    }
  });
  hullTex.wrapS = THREE.RepeatWrapping; hullTex.repeat.set(3, 1);
  var woodTex = dkCanvasTex(256, 256, function (c, w, h) {
    c.fillStyle = '#b98d5f'; c.fillRect(0, 0, w, h);
    var seed = 5; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 8; i++) {
      c.fillStyle = (i % 2) ? 'rgba(90,58,30,0.18)' : 'rgba(255,225,180,0.10)';
      c.fillRect(0, i * h / 8, w, h / 8);
      c.fillStyle = 'rgba(60,38,18,0.45)'; c.fillRect(0, i * h / 8, w, 1.5);
    }
    for (var j = 0; j < 160; j++) {
      c.fillStyle = 'rgba(70,45,22,' + (0.04 + rnd() * 0.10).toFixed(3) + ')';
      c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 4 + rnd() * 16);
    }
  });
  woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping;
  var glassTex = dkCanvasTex(128, 64, function (c, w, h) {
    var gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#bfe3f5'); gr.addColorStop(0.42, '#4d7d9c'); gr.addColorStop(0.46, '#1d3346'); gr.addColorStop(1, '#0e1c2a');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.32)';
    c.beginPath(); c.moveTo(w * 0.14, 0); c.lineTo(w * 0.36, 0); c.lineTo(w * 0.14, h); c.lineTo(0, h); c.closePath(); c.fill();
  });
  var winTex = dkCanvasTex(128, 80, function (c, w, h) {
    c.fillStyle = '#12283b'; c.fillRect(0, 0, w, h);                 // 짙은 남색 창틀
    var b = 7;
    var gr = c.createLinearGradient(0, b, 0, h - b);
    gr.addColorStop(0, '#c3e6f7'); gr.addColorStop(0.40, '#5b8baa'); gr.addColorStop(0.46, '#233a4f'); gr.addColorStop(1, '#0f1e2c');
    c.fillStyle = gr; c.fillRect(b, b, w - b * 2, h - b * 2);
    c.fillStyle = 'rgba(255,255,255,0.34)';
    c.beginPath(); c.moveTo(b + w * 0.08, b); c.lineTo(b + w * 0.30, b); c.lineTo(b + w * 0.10, h - b); c.lineTo(b, h - b); c.closePath(); c.fill();
  });
  var ringTex = dkCanvasTex(64, 16, function (c, w, h) {
    c.fillStyle = '#e8ece9'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#cf412f';
    for (var i = 0; i < 8; i += 2) c.fillRect(i * w / 8, 0, w / 8, h);
  });

  var hullM = new THREE.MeshStandardMaterial({ map: hullTex, roughness: 0.42, metalness: 0.30 });
  var whiteM = dkStd(0xf0f3ef, 0.55, 0.08);
  var navyM = dkStd(0x143252, 0.55, 0.22);
  var deckM = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.80, metalness: 0.02 });
  var winM = new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.10, metalness: 0.72, emissive: 0x0e2333, emissiveIntensity: 0.30 });
  var metalM = dkStd(0xd5dde4, 0.28, 0.85);
  var darkM = dkStd(0x1a2736, 0.5, 0.2);
  var goldM = dkStd(0xe8c66a, 0.35, 0.55);
  var ringM = new THREE.MeshStandardMaterial({ map: ringTex, roughness: 0.6, metalness: 0.05 });
  var flagM = new THREE.MeshBasicMaterial({ color: dkSrgb(0x2a5f9e), side: THREE.DoubleSide, toneMapped: false });
  var navRed = new THREE.MeshBasicMaterial({ color: 0xff4136, toneMapped: false });
  var navGreen = new THREE.MeshBasicMaterial({ color: 0x37e06a, toneMapped: false });
  var navWhite = new THREE.MeshBasicMaterial({ color: 0xfff3c4, toneMapped: false });

  /* ── ① 선체 — 단면 20곳을 이은 유선형 (뱃머리로 갈수록 좁고 들린다) ── */
  var ZS = [-4.1, -3.6, -3.0, -2.4, -1.8, -1.2, -0.6, 0.0, 0.5, 1.0, 1.5, 2.0, 2.4, 2.8, 3.1, 3.4, 3.65, 3.85, 4.0, 4.1];
  var R = 11, stations = [], si, j;
  for (si = 0; si < ZS.length; si++) {
    var z = ZS[si], w = halfW(z), yb = keelY(z), yt = sheerY(z), H = yt - yb;
    stations.push({ z: z, yb: yb, yt: yt, pts: [
      [0, yb], [0.52 * w, yb + 0.04 * H], [0.86 * w, yb + 0.18 * H], [w, yb + 0.48 * H], [0.99 * w, yt - 0.12 * H], [0.94 * w, yt],
      [-0.94 * w, yt], [-0.99 * w, yt - 0.12 * H], [-w, yb + 0.48 * H], [-0.86 * w, yb + 0.18 * H], [-0.52 * w, yb + 0.04 * H]
    ] });
  }
  var vtx = [], uvs = [], idx = [];
  for (si = 0; si < stations.length; si++) {
    var st = stations[si];
    for (j = 0; j < R; j++) {
      var pt = st.pts[j];
      vtx.push(pt[0], pt[1], st.z);
      uvs.push(si / (stations.length - 1), (pt[1] - st.yb) / (st.yt - st.yb));
    }
  }
  for (si = 0; si < stations.length - 1; si++) {
    for (j = 0; j < R - 1; j++) {
      if (j === 5) continue;                             // 갑판 위(양현 사이)는 비운다
      var ia = si * R + j, ib = (si + 1) * R + j, ic = (si + 1) * R + j + 1, id = si * R + j + 1;
      idx.push(ia, ic, ib, ia, id, ic);
    }
  }
  var hullGeo = new THREE.BufferGeometry();
  hullGeo.setAttribute('position', new THREE.Float32BufferAttribute(vtx, 3));
  hullGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  hullGeo.setIndex(idx); hullGeo.computeVertexNormals();
  var hull = new THREE.Mesh(hullGeo, hullM); hull.name = 'dk-ferry-hull'; grp.add(hull);

  /* ── ② 갑판 — 목재 판자 텍스처, 뱃머리로 오르는 시어(sheer)를 따라간다 ── */
  var deckShape = new THREE.Shape();
  deckShape.moveTo(halfW(ZS[0]) * 0.995, -ZS[0]);
  for (si = 1; si < ZS.length; si++) deckShape.lineTo(halfW(ZS[si]) * 0.995, -ZS[si]);
  for (si = ZS.length - 1; si >= 0; si--) deckShape.lineTo(-halfW(ZS[si]) * 0.995, -ZS[si]);
  var deckGeo = new THREE.ShapeGeometry(deckShape, 1);
  deckGeo.rotateX(-Math.PI / 2);
  var dpa = deckGeo.attributes.position, duv = deckGeo.attributes.uv;
  for (si = 0; si < dpa.count; si++) {
    var dz = dpa.getZ(si);
    dpa.setY(si, sheerY(dz) - 0.012);
    duv.setXY(si, dpa.getX(si) * 0.45, dz * 0.85);
  }
  deckGeo.computeVertexNormals();
  grp.add(new THREE.Mesh(deckGeo, deckM));

  /* ── ③ 건현재(난간 밑 테두리) — 선체 위 가장자리를 따라가는 튜브 ── */
  var rimPts = [];
  for (si = 0; si < ZS.length; si++) rimPts.push(new THREE.Vector3(halfW(ZS[si]) * 0.95, sheerY(ZS[si]) + 0.015, ZS[si]));
  for (si = ZS.length - 2; si >= 0; si--) rimPts.push(new THREE.Vector3(-halfW(ZS[si]) * 0.95, sheerY(ZS[si]) + 0.015, ZS[si]));
  var rimCurve = new THREE.CatmullRomCurve3(rimPts, true, 'catmullrom', 0.5);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(rimCurve, 90, 0.052, 6, true), navyM));

  /* ── ④ 난간 — 스테인리스 상·중 레일(튜브) + 기둥(InstancedMesh) ── */
  function railCurve(side, hgt, z0, z1) {
    var ps = [];
    for (var k = 0; k < 13; k++) {
      var zz = z0 + (z1 - z0) * k / 12;
      ps.push(new THREE.Vector3(side * halfW(zz) * 0.84, sheerY(zz) + hgt, zz));
    }
    return new THREE.CatmullRomCurve3(ps, false, 'catmullrom', 0.5);
  }
  [-1, 1].forEach(function (sd) {
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(railCurve(sd, 0.55, -3.85, 3.2), 46, 0.024, 5, false), metalM));
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(railCurve(sd, 0.30, -3.85, 3.2), 46, 0.018, 5, false), metalM));
  });
  var postZ = [-3.85, -3.0, -2.15, -1.3, -0.45, 0.4, 1.25, 2.1, 2.85, 3.2];
  var posts = [];
  postZ.forEach(function (zz) { posts.push([halfW(zz) * 0.84, sheerY(zz) + 0.275, zz]); posts.push([-halfW(zz) * 0.84, sheerY(zz) + 0.275, zz]); });
  [-0.85, 0, 0.85].forEach(function (xx) { posts.push([xx * halfW(-3.92) * 0.84, sheerY(-3.92) + 0.275, -3.92]); });
  var postMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.022, 0.024, 0.56, 5), metalM, posts.length);
  var pm4 = new THREE.Matrix4();
  posts.forEach(function (pp, pi) { pm4.makeTranslation(pp[0], pp[1], pp[2]); postMesh.setMatrixAt(pi, pm4); });
  postMesh.instanceMatrix.needsUpdate = true; grp.add(postMesh);
  /* 선미 난간 (가로 레일) */
  var sternRail = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-halfW(-3.92) * 0.84, sheerY(-3.92) + 0.55, -3.92),
    new THREE.Vector3(0, sheerY(-3.92) + 0.57, -3.94),
    new THREE.Vector3(halfW(-3.92) * 0.84, sheerY(-3.92) + 0.55, -3.92)
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(sternRail, 12, 0.024, 5, false), metalM));

  /* ── ⑤ 둥근 모서리 박스 도우미 (객실·조타실) ── */
  function roundRect(hx, hz, zc, r) {
    var s = new THREE.Shape(), cy = -zc;
    s.moveTo(-hx + r, cy - hz); s.lineTo(hx - r, cy - hz); s.quadraticCurveTo(hx, cy - hz, hx, cy - hz + r);
    s.lineTo(hx, cy + hz - r); s.quadraticCurveTo(hx, cy + hz, hx - r, cy + hz);
    s.lineTo(-hx + r, cy + hz); s.quadraticCurveTo(-hx, cy + hz, -hx, cy + hz - r);
    s.lineTo(-hx, cy - hz + r); s.quadraticCurveTo(-hx, cy - hz, -hx + r, cy - hz);
    return s;
  }
  function extrudeUp(shape, h, bevel) {
    var geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: true, bevelSize: bevel || 0.001, bevelThickness: bevel || 0.001, bevelSegments: 2, curveSegments: 6 });
    geo.rotateX(-Math.PI / 2);   // extrude +z → +y · shape (x, -z) → 월드 (x, 0, z)
    return geo;
  }
  /* 객실 — 흰 유선형 블록 */
  var cabinH = 1.0;
  var cabin = new THREE.Mesh(extrudeUp(roundRect(0.95, 1.55, -0.68, 0.18), cabinH, 0.035), whiteM);
  cabin.position.y = 0.71; grp.add(cabin);
  var roof1 = new THREE.Mesh(extrudeUp(roundRect(1.02, 1.63, -0.68, 0.2), 0.075, 0.018), whiteM);
  roof1.position.y = 1.72; grp.add(roof1);
  /* 조타실(브리지) — 객실 위 작은 블록 + 지붕 */
  var bridge = new THREE.Mesh(extrudeUp(roundRect(0.68, 0.60, 0.05, 0.12), 0.58, 0.025), whiteM);
  bridge.position.y = 1.80; grp.add(bridge);
  var roof2 = new THREE.Mesh(extrudeUp(roundRect(0.76, 0.68, 0.05, 0.14), 0.065, 0.015), whiteM);
  roof2.position.y = 2.385; grp.add(roof2);
  var roofTrim = new THREE.Mesh(extrudeUp(roundRect(0.72, 0.64, 0.05, 0.13), 0.045, 0.008), navyM);
  roofTrim.position.y = 2.40; grp.add(roofTrim);

  /* ── ⑥ 유리창 — 객실 양현 4칸·앞 2칸, 조타실 정면 3칸·양옆 2칸 ── */
  function winPlane(w, h) { return new THREE.PlaneGeometry(w, h); }
  var sideWinGeo = winPlane(0.58, 0.38), frontWinGeo = winPlane(0.5, 0.34), brFrontGeo = winPlane(0.33, 0.27), brSideGeo = winPlane(0.42, 0.27);
  /* 베벨(0.035/0.025) 바깥면에 바짝 붙여야 창이 객실 벽에 묻히지 않는다 */
  [-1, 1].forEach(function (sd) {
    [-1.72, -1.05, -0.38, 0.29].forEach(function (zz) {
      var m = new THREE.Mesh(sideWinGeo, winM);
      m.position.set(sd * 0.988, 1.36, zz); m.rotation.y = sd * Math.PI / 2; grp.add(m);
    });
  });
  [-0.43, 0.43].forEach(function (xx) {
    var m = new THREE.Mesh(frontWinGeo, winM); m.position.set(xx, 1.32, 0.910); grp.add(m);
  });
  [-0.41, 0, 0.41].forEach(function (xx) {
    var m = new THREE.Mesh(brFrontGeo, winM); m.position.set(xx, 2.13, 0.679); grp.add(m);
  });
  [-1, 1].forEach(function (sd) {
    [-0.22, 0.27].forEach(function (zz) {
      var m = new THREE.Mesh(brSideGeo, winM);
      m.position.set(sd * 0.709, 2.13, zz); m.rotation.y = sd * Math.PI / 2; grp.add(m);
    });
  });
  /* 선미 쪽(탑승 중 3인칭 카메라가 가장 오래 보는 면) — 객실 뒤 유리창 2칸 · 조타실 뒤 창 2칸 · 뒤 출입문 */
  [-0.43, 0.43].forEach(function (xx) {
    var m = new THREE.Mesh(frontWinGeo, winM); m.position.set(xx, 1.32, -2.268); m.rotation.y = Math.PI; grp.add(m);
  });
  [-0.2, 0.2].forEach(function (xx) {
    var m = new THREE.Mesh(brFrontGeo, winM); m.position.set(xx, 2.13, -0.578); m.rotation.y = Math.PI; grp.add(m);
  });
  var rearDoor = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.86, 0.03), dkStd(0xd9dfe2, 0.6, 0.1));
  rearDoor.position.set(0, 1.16, -2.272); grp.add(rearDoor);
  var rearDoorWin = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), winM);
  rearDoorWin.position.set(0, 1.36, -2.290); rearDoorWin.rotation.y = Math.PI; grp.add(rearDoorWin);

  /* ── ⑦ 레이더 돛대 · 안테나 · 항해등 ── */
  var mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.74, 6), darkM); mastPole.position.set(0, 2.78, 0.02); grp.add(mastPole);
  var radarBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.055, 0.075), whiteM); radarBar.position.set(0, 2.90, 0.02); grp.add(radarBar);
  var radarDome = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 7), whiteM); radarDome.position.set(0, 2.63, 0.06); grp.add(radarDome);
  var ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.56, 4), darkM); ant.position.set(0.27, 2.72, -0.2); grp.add(ant);
  var ant2 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.44, 4), darkM); ant2.position.set(-0.27, 2.66, -0.2); grp.add(ant2);
  var topLight = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), navWhite); topLight.position.set(0, 3.17, 0.02); grp.add(topLight);
  /* 좌현(+x) 홍색 · 우현(-x) 녹색 · 선미 백색 */
  var navHousing = new THREE.BoxGeometry(0.05, 0.13, 0.11);
  var portL = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), navRed); portL.position.set(0.71, 2.06, 0.16); grp.add(portL);
  var portH = new THREE.Mesh(navHousing, darkM); portH.position.set(0.685, 2.06, 0.16); grp.add(portH);
  var stbdL = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), navGreen); stbdL.position.set(-0.71, 2.06, 0.16); grp.add(stbdL);
  var stbdH = new THREE.Mesh(navHousing, darkM); stbdH.position.set(-0.685, 2.06, 0.16); grp.add(stbdH);
  var sternL = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), navWhite); sternL.position.set(0, 1.86, -2.26); grp.add(sternL);

  /* ── ⑧ 깔때기(연돌) — 살짝 뒤로 기운 남색 + 흰 띠 + 금장 테 ── */
  var funG = new THREE.Group(); funG.position.set(0, 1.76, -1.55); funG.rotation.x = -0.10; grp.add(funG);
  var fun = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.235, 0.84, 14), navyM); fun.position.y = 0.42; funG.add(fun);
  var funBand = new THREE.Mesh(new THREE.CylinderGeometry(0.202, 0.208, 0.15, 14), whiteM); funBand.position.y = 0.60; funG.add(funBand);
  var funRim = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.055, 14), goldM); funRim.position.y = 0.855; funG.add(funRim);
  var funCap = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 12), darkM); funCap.position.y = 0.885; funG.add(funCap);

  /* ── ⑨ 구명튜브 4개 (줄무늬 텍스처 토러스) ── */
  var ringGeo = new THREE.TorusGeometry(0.165, 0.055, 8, 18);
  [[1, -1.70], [1, -0.05], [-1, -1.70], [-1, -0.05]].forEach(function (rp) {
    var ring = new THREE.Mesh(ringGeo, ringM);
    ring.position.set(rp[0] * 1.02, 1.04, rp[1]); ring.rotation.y = Math.PI / 2; grp.add(ring);
  });

  /* ── ⑩ 뱃머리 — 깃대(기존 착지 y 그대로: 받침 0.80 · 깃대 중심 1.62 · 깃발 2.52) · 깃발 · 계선주 ── */
  var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 2.3, 6), darkM); mast.position.set(0, 1.62, 3.12); grp.add(mast);
  var mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 0.14, 8), goldM); mastBase.position.set(0, 0.80, 3.12); grp.add(mastBase);
  var flag = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.26, 4, 2), flagM); flag.position.set(0.3, 2.52, 3.12); grp.add(flag);
  DK.flag = flag;
  var bollGeo = new THREE.CylinderGeometry(0.045, 0.05, 0.16, 7);
  [[0.26, 2.7], [-0.26, 2.7], [0.34, 1.1], [-0.34, 1.1]].forEach(function (bp) {
    var bl = new THREE.Mesh(bollGeo, darkM);
    bl.position.set(bp[0], sheerY(bp[1]) + 0.07, bp[1]); grp.add(bl);
    var bh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.03, 7), darkM);
    bh.position.set(bp[0], sheerY(bp[1]) + 0.15, bp[1]); grp.add(bh);
  });

  /* ── ⑪ 이름 표지 — 객실 앞 윗면(뱃머리 쪽) ── */
  var nm = dkPlaqueMesh('dk_sign_ferry', { w: 384, h: 96, pw: 1.04, ph: 0.245 });
  nm.position.set(0, 1.59, 0.913); nm.rotation.y = 0; grp.add(nm);

  /* ── ⑫ 자세 — 뱃머리(+z) 진행 방향 회전(Y) 뒤에 앞뒤 기울기(X)·좌우 흔들림(Z) ── */
  grp.rotation.order = 'YXZ';
  DK.ship = grp;
  /* 물가 포말 — 배를 따라다니는 고리(그룹으로 감싸 진행 방향에 맞춰 회전) */
  var foamG = new THREE.Group(); g.add(foamG);
  var foam = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.3, 22), new THREE.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.26, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  foam.rotation.x = -Math.PI / 2; foam.scale.set(0.95, 2.6, 1);
  foamG.add(foam);
  DK.shipFoam = foamG; DK.shipFoamRing = foam;
  /* 선미 물보라 꼬리 — 항로를 따라 잠시 남는 흰 포말 18개 */
  DK.RIDE.wake = [];
  if (!DK.wakeTex) {
    DK.wakeTex = dkCanvasTex(64, 64, function (c, w, h) {
      var rg = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
      rg.addColorStop(0, 'rgba(255,255,255,0.95)'); rg.addColorStop(0.45, 'rgba(232,246,255,0.55)'); rg.addColorStop(1, 'rgba(232,246,255,0)');
      c.fillStyle = rg; c.fillRect(0, 0, w, h);
    });
  }
  var wakeGeo = new THREE.PlaneGeometry(2.6, 2.6);
  for (var wi = 0; wi < DK.RIDE.wakeN; wi++) {
    var wm = new THREE.Mesh(wakeGeo, new THREE.MeshBasicMaterial({ map: DK.wakeTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
    wm.rotation.x = -Math.PI / 2; wm.visible = false; wm.renderOrder = 2;
    g.add(wm); DK.RIDE.wake.push(wm);
  }
  /* 뱃머리 포말 — 항해 중에만 뱃머리 양옆에 하얗게 이는 물보라 */
  var bowFoam = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.7), new THREE.MeshBasicMaterial({ map: DK.wakeTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  bowFoam.rotation.x = -Math.PI / 2; bowFoam.position.set(0, -0.20, 3.75); bowFoam.renderOrder = 2; bowFoam.visible = false;
  grp.add(bowFoam); DK.shipBowFoam = bowFoam;

  dkBuildRide();
  grp.position.set(DK_ROUTE[0][0], dkWaterY() + 0.26, DK_ROUTE[0][1]);
  grp.rotation.y = DK.RIDE.yawCur;
}

/* ⛴ (?v=169) 괭이갈매기 5마리 — 본관 갈매기와 같은 고디테일 모델(2단 관절 날개 · 깃털 텍스처)을
   공유한다(makeGull, index.template.html). 만 위를 천천히 선회하며 손목이 한 박자 늦게 꺾인다. */
function dkBuildGulls(g) {
  if (typeof makeGull !== 'function') return;
  var courses = [
    { cx: 58, cz: -338, r: 15, y: 8.5, sp: 1.9 },
    { cx: 62, cz: -337, r: 22, y: 12.5, sp: 2.0 },
    { cx: 54, cz: -341, r: 11, y: 6.5, sp: 1.7 },
    { cx: 66, cz: -333, r: 18, y: 14.0, sp: 2.1 },
    { cx: 50, cz: -336, r: 24, y: 10.0, sp: 1.8 }
  ];
  for (var i = 0; i < courses.length; i++) {
    var c = courses[i];
    var bird = makeGull(0.62 + (i % 3) * 0.09, true);
    g.add(bird);
    DK.gulls.push({ g: bird, cx: c.cx, cz: c.cz, r: c.r, y: c.y, sp: c.sp, az: i * 1.37, ph: i * 0.9 });
  }
}

/* 해국(갯국) 군락 — 잎 뭉치 + 연보라 꽃 (InstancedMesh 2개) */
var DK_HW_SPOTS = [
  [44, -334, 13.0], [46, -334, 14.0], [48, -334, 14.0], [50, -334, 16.0], [46, -336, 12.0], [48, -336, 13.0], [50, -336, 14.0],
  [45.5, -335, 13.5], [47.5, -335.5, 13.6], [49, -335, 14.6], [43.4, -335.2, 13.2], [51.2, -335.6, 15.2],
  [48, -318, 13.0], [50, -318, 14.0], [52, -318, 13.0], [54, -318, 13.0], [56, -318, 12.0], [50, -320, 18.0], [52, -320, 17.0],
  [54, -320, 16.0], [56, -320, 15.0], [50, -322, 19.0], [52, -322, 16.0], [54, -322, 18.0], [56, -322, 15.0], [52, -324, 19.0],
  [54, -324, 18.0], [56, -324, 15.0], [52, -326, 18.0], [54, -326, 17.0], [56, -326, 16.0], [54, -328, 18.0], [56, -328, 17.0],
  [36, -348, 22.0], [38, -348, 22.0], [40, -348, 23.0], [42, -348, 23.0], [44, -348, 23.0], [46, -348, 22.0], [38, -350, 23.0],
  [40, -350, 23.0], [42, -350, 24.0], [44, -350, 25.0], [46, -350, 24.0], [36, -346, 13.0], [34.4, -338, 18.5], [36, -337, 16.0],
  [86, -340, 15.0], [88, -340, 17.0], [86, -342, 12.0], [88, -342, 16.0], [86, -338, 16.0], [88, -338, 18.0], [84, -344, 12.0]
];
function dkBuildFlowers(g) {
  /* 🌸 해국(갯국) 군락 — (?v=165) 예전에는 DK_HW_SPOTS 의 y(12~25m)가 고정값이라 섬이 데크 바다(-0.35m)에
     내려앉은 지금은 바위와 상관없이 하늘에 둥둥 떠 있었다(회장님 제보 16960 "하늘위 파란 것들이 많이 떠 있는데 뭐야?").
     이제 실제 독도 암석(isl.userData.rocks)에 위→아래 Raycaster 를 쏘아 표면 높이를 얻은 자리에만 심고,
     바위가 닿지 않거나(물 위) · 급경사면 · 물에 잠기는 발치는 건너뛴다. */
  var isl = (typeof state !== 'undefined' && state) ? state.vistaIsland : null;
  var rocks = (isl && isl.userData && isl.userData.rocks) ? isl.userData.rocks : [];
  var spots = [];
  var surfaceAt = null;
  if (isl && rocks.length) {
    var rc = new THREE.Raycaster(); rc.layers.enableAll();
    var down = new THREE.Vector3(0, -1, 0), rp = new THREE.Vector3();
    isl.updateMatrixWorld(true);
    /* 섬이 2층 바다(9m)에 있든 데크 바다(-0.35m)에 있든, 데크 해수면 기준 높이로 환산한다 */
    var seaDeck = (typeof TW !== 'undefined' && TW && TW.SEA_DECK != null) ? TW.SEA_DECK : -0.35;
    var shift = isl.position.y - seaDeck;
    surfaceAt = function (x, z) {
      rc.set(rp.set(x, 400, z), down);
      var hh = rc.intersectObjects(rocks, false);
      return hh.length ? hh[0].point.y - shift : null;
    };
    for (var si = 0; si < DK_HW_SPOTS.length; si++) {
      var sp0 = DK_HW_SPOTS[si];
      var y0 = surfaceAt(sp0[0], sp0[1]);
      if (y0 == null || y0 < 0.8) continue;                        // 바위 없음(물 위) · 물에 잠기는 발치 → 제외
      var steep = false;
      for (var qd = 0; qd < 4; qd++) {
        var qy = surfaceAt(sp0[0] + [0.6, -0.6, 0, 0][qd], sp0[1] + [0, 0, 0.6, -0.6][qd]);
        if (qy == null || Math.abs(qy - y0) > 1.1) { steep = true; break; }
      }
      if (steep) continue;
      spots.push([sp0[0], sp0[1], y0]);
    }
  }
  if (!spots.length) return;
  /* 무작위로 살짝 옮긴 자리에서 표면 높이를 다시 재서, 잎이 바위에서 떠 있지 않게 한다(?v=165) */
  var seed = 7;
  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  var placed = [];
  for (var pi = 0; pi < spots.length; pi++) {
    var sx0 = spots[pi][0] + (rnd() - 0.5) * 1.4, sz0 = spots[pi][1] + (rnd() - 0.5) * 1.2;
    var jy = surfaceAt ? surfaceAt(sx0, sz0) : spots[pi][2];
    if (jy == null || jy < 0.8 || Math.abs(jy - spots[pi][2]) > 0.9) continue;
    placed.push([sx0, sz0, jy]);
  }
  if (!placed.length) return;
  spots = placed;
  var leaf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.36, 0), dkStd(0x3d6a45, 0.95, 0.0), spots.length);
  var bloomN = spots.length * 3;
  var bloom = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.085, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0 }), bloomN);
  var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), e = new THREE.Euler();
  var cols = [new THREE.Color(dkSrgb(0xc7b4ea)), new THREE.Color(dkSrgb(0xe7dbf7)), new THREE.Color(dkSrgb(0xd9a9cf))];
  var bi = 0;
  /* ① 초록 잎을 먼저 모두 배치한다 */
  for (var i = 0; i < spots.length; i++) {
    var sp = spots[i], sx = sp[0], sz = sp[1], sy = sp[2] + 0.06;   // 잎 아랫면이 바위에 0.14m 정도 묻혀 빈틈 없음
    p.set(sx, sy, sz); q.setFromEuler(e.set(0, rnd() * 6.3, 0)); s.set(1.0 + rnd() * 0.5, 0.55, 1.0 + rnd() * 0.5);
    m4.compose(p, q, s); leaf.setMatrixAt(i, m4);
  }
  leaf.instanceMatrix.needsUpdate = true;
  g.add(leaf); g.add(bloom);
  leaf.updateMatrixWorld(true);
  /* ② 🌸 (?v=167) 회장님 실기기 제보(16972 "바위 위 하얀것 뭐야 하늘에 떠 있네") —
     예전에는 꽃송이를 잎 중심에서 위 0.22~0.40m · 옆으로 ±0.3m 띄워 줄기 없이 놓아
     잎 윗면(중심 +0.17m)보다 높이 떠 있는 꽃이 태반이었다.
     이제 잎 메시에 위→아래 레이캐스트를 쏘아 실제 잎 윗면을 찾고, 꽃 중심을 그 표면에 0.02m 묻어 박는다 —
     잎이 어느 각도로 돌아가 있고 옆으로 늘어나 있어도 허공에 뜬 꽃송이는 0개. */
  var rcF = new THREE.Raycaster(); rcF.layers.enableAll();
  var downF = new THREE.Vector3(0, -1, 0), fromF = new THREE.Vector3();
  var fFloat = 0, fMiss = 0, fMinOverlap = 0;
  for (var fi = 0; fi < spots.length; fi++) {
    var fp = spots[fi], fx = fp[0], fz = fp[1], fy = fp[2] + 0.06;
    for (var k = 0; k < 3; k++) {
      var hitF = null;
      for (var tryN = 0; tryN < 4 && !hitF; tryN++) {
        /* 잎 발자국(반지름 0.36~0.54m) 안쪽에서만 찾는다 — 4번째에는 중심 바로 위 */
        var ang = rnd() * 6.2832, rad = tryN === 3 ? 0 : (0.05 + rnd() * 0.22) * (tryN === 2 ? 0.4 : 1);
        fromF.set(fx + Math.cos(ang) * rad, fy + 3.0, fz + Math.sin(ang) * rad);
        rcF.set(fromF, downF);
        var hhF = rcF.intersectObject(leaf, false);
        if (hhF.length) hitF = hhF[0];
      }
      var by = hitF ? hitF.point.y - 0.02 : fy + 0.12;
      var ysF = 0.85 + rnd() * 0.3, halfH = 0.085 * ysF;
      if (hitF) { var overlap = (hitF.point.y + halfH) - by; if (overlap < fMinOverlap || fMinOverlap === 0) fMinOverlap = overlap; }
      else fMiss++;
      /* 꽃 아랫면이 잎 윗면 위로 완전히 떠 있으면 부유 — 빌드 때 수치로 센다(검증용) */
      if (hitF && (by - halfH) > hitF.point.y + 0.005) fFloat++;
      p.set(hitF ? hitF.point.x : fx, by, hitF ? hitF.point.z : fz);
      q.setFromEuler(e.set(rnd() * 3, rnd() * 3, 0)); s.set(1 + rnd() * 0.4, ysF, 1 + rnd() * 0.4);
      m4.compose(p, q, s); bloom.setMatrixAt(bi, m4);
      bloom.setColorAt(bi, cols[(fi + k) % 3]); bi++;
    }
  }
  bloom.instanceMatrix.needsUpdate = true;
  if (bloom.instanceColor) bloom.instanceColor.needsUpdate = true;
  DK.flowers = { leaves: spots.length, blooms: bi, floating: fFloat, miss: fMiss, sink: 0.02, minOverlap: +fMinOverlap.toFixed(3) };
}

/* ── 표지석 · 도감 포인트 (눈높이 작은 돌 + 나무 기둥 + 작은 판) ── */
function dkLoopEdge(nodeIdx, side, off) {
  /* 루프 nodeIdx 점에서 진행 방향의 법선 쪽(데크 가장자리)으로 off 만큼 — side +1 = 오른쪽(바깥) */
  var L = DK.LOOP, N = L.length, a = L[nodeIdx], b = L[(nodeIdx + 1) % N];
  var dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
  var nx = dz / len, nz = -dx / len;
  var px = a[0] + nx * side * off, pz = a[1] + nz * side * off;
  var ry = Math.atan2(-nx * side, -nz * side);       // 판이 데크 안쪽을 본다
  return { x: px, z: pz, ry: ry };
}
function dkBuildSigns(g) {
  var stoneM = dkStd(0x59554f, 0.95, 0.02), woodDark = dkStd(0x6f5334, 0.9, 0.02), goldM = dkStd(0xe8c66a, 0.45, 0.35);
  var e1 = dkLoopEdge(4, -1, 0.96), e2 = dkLoopEdge(9, 1, 0.96), e3 = dkLoopEdge(17, 1, 0.96), e4 = dkLoopEdge(22, -1, 0.96);
  /* id, 제목 키, 위치(x,z,y), 판이 바라보는 방향(yaw) */
  var defs = [
    { id: 'coast', key: 'dk_sign_coast', x: 66.4, z: -327.6, y: DK.DY, ry: 0.9 },
    { id: 'flower', key: 'dk_sign_flower', x: e1.x, z: e1.z, y: DK.DY, ry: e1.ry },
    { id: 'arch', key: 'dk_sign_arch', x: e2.x, z: e2.z, y: DK.DY, ry: e2.ry },
    { id: 'column', key: 'dk_sign_column', x: e3.x, z: e3.z, y: DK.DY, ry: e3.ry }
  ];
  defs.forEach(function (d, idx) {
    var grp = new THREE.Group(); grp.position.set(d.x, d.y, d.z); grp.rotation.y = d.ry;
    /* 작은 돌 표지 */
    var st = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), stoneM); st.scale.set(1.1, 0.8, 0.9); st.position.y = 0.14; grp.add(st);
    /* 나무 기둥 + 작은 판 (눈높이 ~1.15m) */
    var post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.15, 6), woodDark); post.position.y = 0.575; grp.add(post);
    var cap = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), goldM); cap.position.y = 1.17; grp.add(cap);
    var plq = dkPlaqueMesh(d.key, { w: 512, h: 128, pw: 1.0, ph: 0.25 });
    plq.position.set(0, 1.24, 0.03); grp.add(plq);
    g.add(grp);
    DK.signs.push({ id: d.id, x: d.x, z: d.z, y: d.y, grp: grp });
  });

  /* 🍃 오늘의 바람 표지석 — 선착장 남동쪽 (작은 돌 + 묵직한 판) */
  var wgrp = new THREE.Group(); wgrp.position.set(71.4, DK.DY, -333.2); wgrp.rotation.y = -0.55;
  var w1 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), stoneM); w1.scale.set(1.2, 0.75, 0.9); w1.position.y = 0.22; wgrp.add(w1);
  var w2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), stoneM); w2.position.set(0.55, 0.16, 0.25); wgrp.add(w2);
  var wp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), woodDark); wp.position.y = 0.75; wgrp.add(wp);
  var wpl = dkPlaqueMesh('dk_sign_wind', { w: 512, h: 160, pw: 1.15, ph: 0.36 });
  wpl.position.set(0, 1.2, 0.04); wgrp.add(wpl);
  g.add(wgrp);
  DK.views.windStone = wgrp;
}

/* 🕳️ (?v=186) 독도 해식동굴 입구 — 일주 탐방로 남쪽 해안가 바깥 바다 쪽에 야광 수정 아치·동굴 어귀.
   「🕳️ 동굴 미로 입장」 단추(index.template.html — 독도 섬에서만 보임)를 누르면 지연 청크 js/dokdo_cave_maze.js 가
   이 동굴 안으로 이어지는 1인칭 3D 미로를 연다. */
function dkBuildCaveEntrance(g) {
  var e = dkLoopEdge(14, 1, 2.15);          /* 남쪽 해안 탐방로 바깥쪽(바다 쪽) · 난간 밖 1.1m */
  var grp = new THREE.Group();
  grp.position.set(e.x, DK.DY - 0.42, e.z);
  grp.rotation.y = e.ry;                    /* 탐방로(데크) 쪽을 바라본다 */
  var rockM = dkStd(0x3a465d, 0.92, 0.05), rockD = dkStd(0x232d3f, 0.95, 0.04);
  /* 좌우 바위 기둥 — 밑동은 바다 속까지 내려간다 */
  [-0.82, 0.82].forEach(function (sx, i) {
    var pil = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.46, 4.0, 7), i ? rockM : rockD);
    pil.position.set(sx, 0.8, 0); pil.rotation.z = sx > 0 ? -0.05 : 0.05; grp.add(pil);
    var cap = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), rockM);
    cap.position.set(sx, 2.55, 0.05); cap.scale.set(1.1, 0.85, 1.0); grp.add(cap);
  });
  /* 반원 아치 */
  var arch = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.27, 8, 20, Math.PI), rockM);
  arch.position.set(0, 2.34, 0); grp.add(arch);
  /* 동굴 어귀 — 안이 보이지 않는 짙은 남색 */
  var mouth = new THREE.Mesh(new THREE.CircleGeometry(0.74, 22), new THREE.MeshBasicMaterial({ color: 0x030810, transparent: true, opacity: 0.96, side: THREE.DoubleSide, depthWrite: false }));
  mouth.position.set(0, 1.05, -0.02); grp.add(mouth);
  /* 야광 수정 — 청록·보라·분홍·민트·금 (가산 빛무리 포함) */
  var glowTex = dkCanvasTex(64, 64, function (c, w, h) {
    var gg = c.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2);
    gg.addColorStop(0, 'rgba(255,255,255,1)'); gg.addColorStop(0.35, 'rgba(255,255,255,0.55)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gg; c.fillRect(0, 0, w, h);
  });
  var cols = [0x22d3ee, 0xa855f7, 0xf472b6, 0x2dd4bf, 0x818cf8, 0xfbbf24];
  var specs = [
    [-0.86, 0.55, 0.22, 0], [0.84, 0.72, 0.20, 1], [-0.72, 2.32, 0.18, 2], [0.78, 2.18, 0.17, 3],
    [0.04, 3.34, 0.20, 4], [-1.02, 1.35, 0.15, 5], [1.02, 1.5, 0.14, 0]
  ];
  specs.forEach(function (sp, i) {
    var cr = new THREE.Mesh(new THREE.OctahedronGeometry(sp[2], 0), new THREE.MeshBasicMaterial({ color: cols[sp[3]], toneMapped: false }));
    cr.position.set(sp[0], sp[1], 0.34); cr.scale.set(1, 2.1, 1); cr.rotation.z = (i % 2 ? 0.28 : -0.28); grp.add(cr);
    var sp2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: cols[sp[3]], transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    sp2.scale.set(0.95, 0.95, 1); sp2.position.set(sp[0], sp[1] + 0.05, 0.42); grp.add(sp2);
  });
  /* 입구 안내 명패 — 아치 위 */
  var ptex = dkCanvasTex(512, 128, function (c, w, h) {
    c.clearRect(0, 0, w, h);
    var t = '🕳️ 해식동굴 미로 · Sea-Cave Maze', fs = 46;
    c.font = '900 ' + fs + 'px ' + fontOf();
    while (fs > 16 && c.measureText(t).width > w * 0.9) { fs -= 2; c.font = '900 ' + fs + 'px ' + fontOf(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = 'rgba(40,215,255,0.95)'; c.shadowBlur = 16; c.fillStyle = '#e4fbff';
    c.fillText(t, w / 2, h * 0.5);
  });
  var sign = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.425), new THREE.MeshBasicMaterial({ map: ptex, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  sign.position.set(0, 3.76, 0.10); grp.add(sign);
  g.add(grp);
  DK.caveEntrance = { x: e.x, z: e.z, ry: e.ry, y: DK.DY - 0.42, grp: grp };
  DK.views.caveEntrance = grp;
}

/* ══════════════════════════════════════════════════════════════
   DOM · CSS — 칩 · 알약 · 카드 · 엽서 · Zen 바 · 미니맵
   ══════════════════════════════════════════════════════════════ */
function dkInjectCss() {
  if (document.getElementById('dkStyle')) return;
  var st = document.createElement('style'); st.id = 'dkStyle';
  st.textContent = [
    /* 📱 (?v=174) 회장님 지시 "캐릭터 가리는 단추는 항상 제일밑으로 하고 부득이 한 경우 항상 작은 버튼이 위로 큰 버튼은 아래에 배치해"
       — 해변데크·다리 위 칩(⚡ 빠른 이동 · 🧘 파도 소리만)이 bottom 142px 에서 캐릭터 몸통·다리를 가리던 것을
       맨 아래(하단 고지 줄 바로 위 24px · 왼쪽 조이스틱 끝 96px ↔ 오른쪽 단추 줄 시작까지의 안전 칸 가운데)로 내렸다.
       390px 폭에서 두 단추를 나란히 두면 안전 칸(약 178px)보다 넓어(208px) 겹치므로 세로로 쌓는다 —
       작은 단추(🧘 파도 소리만 92px)가 위(order 1) · 큰 단추(⚡ 독도 선착장으로 등 107px)가 아래(order 2). */
    '#dkChips{position:fixed;left:calc(50% - 10px);transform:translateX(-50%);bottom:calc(24px + env(safe-area-inset-bottom));z-index:13;display:none;flex-direction:column;align-items:center;flex-wrap:nowrap;gap:4px;justify-content:center;width:max-content;max-width:96vw;pointer-events:none}',
    '#dkChips.show{display:flex}',
    '#dkChips button{pointer-events:auto;border:1px solid rgba(240,210,122,.8);background:rgba(9,22,38,.86);color:#f6e3a3;font-family:inherit;font-size:10.5px;font-weight:900;border-radius:999px;padding:4px 8px;line-height:1.25;box-shadow:0 4px 12px rgba(4,10,20,.30);white-space:nowrap;-webkit-tap-highlight-color:transparent}',
    '#dkChips button:active{transform:scale(.96)}',
    '#dkChips button.on{background:linear-gradient(140deg,#f6e3a3,#d9bd63);color:#241c00}',
    '#dkChipZen{order:1}#dkChipFast{order:2}#dkChipAuto{order:1}#dkChipShot{order:2}',
    /* ⚓ (?v=170) 회장님 지시 "내리기 엽서 버튼을 밑으로 내려 배치" — 연락선 탑승 중(body.dk-riding) 「⚓ 내리기 · 📸 엽서」 두 단추는
       가로 한 줄 그대로 맨 아래(고지 줄 위 24px · 가운데). 선실·유리창을 가리지 않고, 정박 중 「E ⛴ 배 타기 · 독도 연락선」 알약(58px)과도 세로 간격을 둔다. */
    'body.dk-riding #dkChips{left:50%;flex-direction:row;bottom:calc(24px + env(safe-area-inset-bottom))}',
    /* 📱 (?v=174) 다리 끝 선착장처럼 「E ⛴ 배 타기 · 독도 연락선」 알약(#dkNear, bottom 58px · 높이 28.6px)이 함께 뜨는 자리에서는
       칩 두 단추를 알약 위(bottom 92px = 58 + 28.6 + 5)에 쌓아 겹침을 없앤다 — 작은 🧘 파도 소리만(92) 위 · 큰 ⚡ 빠른 이동(85~107) 아래.
       연락선 탑승 중(body.dk-riding)에는 알약(58px)과 가로 칩 바(?v=170, 24px)가 세로로 이미 분리되어 있어 그대로 둔다. */
    'body.dk-near-on:not(.dk-riding) #dkChips{bottom:calc(92px + env(safe-area-inset-bottom))}',
    /* 좁은 폰(≤400px)에서는 두 단추를 살짝 조여 좌우 조이스틱·1인칭 단추와 여유 간격을 남긴다(특히 일본어 「ポストカード」) */
    '@media (max-width:400px){body.dk-riding #dkChips{gap:4px}body.dk-riding #dkChips button{padding:5px 7px;font-size:10px}}',
    '#dkNear{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(58px + env(safe-area-inset-bottom));z-index:13;display:none;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;border:0;background:rgba(255,255,255,.95);color:#12213a;font-family:inherit;font-size:11.5px;font-weight:900;line-height:1.2;box-shadow:0 4px 14px rgba(9,15,28,.20);white-space:nowrap;max-width:min(92vw,460px);overflow:hidden;text-overflow:ellipsis;-webkit-tap-highlight-color:transparent}',
    '#dkNear.show{display:flex}',
    '#dkNear .k{flex:0 0 auto;font-size:10.5px;font-weight:900;background:#e8c66a;color:#241c00;border-radius:5px;padding:1px 6px}',
    '#dkNear:active{transform:translateX(-50%) scale(.97)}',
    '#dkMini{position:fixed;right:calc(8px + env(safe-area-inset-right));top:calc(80px + env(safe-area-inset-top));z-index:13;width:100px;height:100px;border-radius:16px;display:none;border:1px solid rgba(240,210,122,.55);background:rgba(7,18,32,.78);box-shadow:0 6px 18px rgba(4,10,20,.32);overflow:hidden;pointer-events:none}',
    '#dkMini canvas{display:block;width:100px;height:100px}',
    '#dkCard{position:fixed;inset:0;z-index:60;display:none;align-items:flex-end;justify-content:center;background:rgba(4,10,20,.42)}',
    '#dkCard.show{display:flex}',
    '#dkCard .dkc{width:min(94vw,430px);max-height:78vh;overflow:auto;margin:0 0 14px;background:linear-gradient(160deg,#0d2138,#0a1a2e);color:#eef4fb;border:1px solid rgba(240,210,122,.6);border-radius:20px;padding:16px 16px 12px;box-shadow:0 14px 40px rgba(0,0,0,.45);font-family:inherit}',
    '#dkCard .dkc h3{margin:0 0 8px;font-size:16px;font-weight:900;color:#f6e3a3;letter-spacing:-.2px;line-height:1.3}',
    '#dkCard .dkc ol{margin:0;padding-left:18px;font-size:13px;line-height:1.55;color:#e6eef8}',
    '#dkCard .dkc ol li{margin:0 0 6px}',
    '#dkCard .dkc .src{margin-top:8px;padding-top:8px;border-top:1px solid rgba(240,210,122,.22);font-size:10.5px;line-height:1.45;color:#9fb6cf}',
    '#dkCard .dkc .note{margin-top:5px;font-size:11px;line-height:1.45;color:#8fd3e6}',
    '#dkCard .dkc .row{display:flex;justify-content:flex-end;margin-top:10px}',
    '#dkCard .dkc button{border:0;border-radius:999px;padding:8px 16px;font-family:inherit;font-size:12.5px;font-weight:900;background:linear-gradient(140deg,#f6e3a3,#d9bd63);color:#241c00}',
    '#dkPoster{position:fixed;inset:0;z-index:62;display:none;align-items:center;justify-content:center;background:rgba(4,10,20,.72);padding:14px}',
    '#dkPoster.show{display:flex}',
    '#dkPoster .dkp{width:min(94vw,420px);max-height:92vh;overflow:auto;background:#0a1a2e;border:1px solid rgba(240,210,122,.6);border-radius:18px;padding:12px;color:#eef4fb;font-family:inherit}',
    '#dkPoster .dkp img{display:block;width:100%;height:auto;border-radius:10px}',
    '#dkPoster .dkp .meta{font-size:10.5px;color:#9fb6cf;margin:8px 2px 8px;line-height:1.45}',
    '#dkPoster .dkp .row{display:flex;gap:8px;justify-content:flex-end}',
    '#dkPoster .dkp a,#dkPoster .dkp button{display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:999px;padding:9px 14px;font-family:inherit;font-size:12px;font-weight:900;text-decoration:none}',
    '#dkPoster .dkp a{background:linear-gradient(140deg,#f6e3a3,#d9bd63);color:#241c00}',
    '#dkPoster .dkp button{background:rgba(255,255,255,.12);color:#eef4fb}',
    '#dkZenBar{position:fixed;left:50%;transform:translateX(-50%);top:calc(10px + env(safe-area-inset-top));z-index:66;display:none;align-items:center;gap:8px;padding:7px 8px 7px 14px;border-radius:999px;background:rgba(7,18,32,.62);border:1px solid rgba(240,210,122,.45);color:#eaf3ff;font-family:inherit;font-size:11.5px;font-weight:800;white-space:nowrap;max-width:94vw}',
    'body.dk-zen #dkZenBar{display:flex}',
    'body.dk-zen > *:not(#scene):not(#vignette):not(#dkZenBar):not(#dkPoster):not(#dkCard):not(#toast){display:none!important}',
    '#dkZenBar button{border:0;border-radius:999px;width:28px;height:28px;background:rgba(240,210,122,.9);color:#241c00;font-weight:900;font-size:13px}',
    'body.dk-zen #dkChips,body.dk-zen #dkNear,body.dk-zen #dkMini{display:none!important}'
  ].join('\n');
  document.head.appendChild(st);
}

function dkBuildDom() {
  dkInjectCss();
  var wrap = document.createElement('div');
  wrap.innerHTML = [
    '<div id="dkChips" role="toolbar"></div>',
    '<button type="button" id="dkNear"><span class="k">E</span><span id="dkNearTxt"></span></button>',
    '<div id="dkMini"><canvas width="200" height="200"></canvas></div>',
    '<div id="dkCard" role="dialog" aria-modal="true"><div class="dkc"><h3 id="dkCardT"></h3><ol id="dkCardL"></ol><div class="src" id="dkCardS"></div><div class="note" id="dkCardN"></div><div class="row"><button type="button" id="dkCardX"></button></div></div></div>',
    '<div id="dkPoster" role="dialog" aria-modal="true"><div class="dkp"><img id="dkPosterImg" alt=""><div class="meta" id="dkPosterMeta"></div><div class="row"><a id="dkPosterDl" href="#" download="dokdo-lighthouse-postcard.png"></a><button type="button" id="dkPosterX"></button></div></div></div>',
    '<div id="dkZenBar"><span id="dkZenTxt"></span><button type="button" id="dkZenX" aria-label="✕">✕</button></div>'
  ].join('');
  while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
  var E = DK.el;
  E.chips = document.getElementById('dkChips');
  E.near = document.getElementById('dkNear'); E.nearTxt = document.getElementById('dkNearTxt');
  E.mini = document.getElementById('dkMini'); E.miniCv = E.mini.querySelector('canvas'); E.miniCtx = E.miniCv.getContext('2d');
  E.card = document.getElementById('dkCard'); E.cardT = document.getElementById('dkCardT'); E.cardL = document.getElementById('dkCardL');
  E.cardS = document.getElementById('dkCardS'); E.cardN = document.getElementById('dkCardN'); E.cardX = document.getElementById('dkCardX');
  E.poster = document.getElementById('dkPoster'); E.posterImg = document.getElementById('dkPosterImg'); E.posterMeta = document.getElementById('dkPosterMeta');
  E.posterDl = document.getElementById('dkPosterDl'); E.posterX = document.getElementById('dkPosterX');
  E.zenBar = document.getElementById('dkZenBar'); E.zenTxt = document.getElementById('dkZenTxt'); E.zenX = document.getElementById('dkZenX');

  /* 칩 4개 — 빠른 이동/연락선 · 자동 산책/내리기 · 엽서(탑승 중) · Zen — 한 줄 컴팩트 바로 정리(?v=164) */
  E.chipFast = document.createElement('button'); E.chipFast.type = 'button'; E.chipFast.id = 'dkChipFast';
  E.chipAuto = document.createElement('button'); E.chipAuto.type = 'button'; E.chipAuto.id = 'dkChipAuto';
  E.chipShot = document.createElement('button'); E.chipShot.type = 'button'; E.chipShot.id = 'dkChipShot';
  E.chipZen = document.createElement('button'); E.chipZen.type = 'button'; E.chipZen.id = 'dkChipZen';
  E.chips.appendChild(E.chipFast); E.chips.appendChild(E.chipAuto); E.chips.appendChild(E.chipShot); E.chips.appendChild(E.chipZen);

  E.chipFast.addEventListener('click', function (ev) {
    ev.stopPropagation();
    if (DK.RIDE.on) { if (DK.RIDE.state === 'docked') dkRideContinue(); else dkRidePauseToggle(); }
    else dkFastTravel();
  });
  E.chipAuto.addEventListener('click', function (ev) {
    ev.stopPropagation();
    if (DK.RIDE.on) dkRideDisembark(); else dkAutoWalkToggle();
  });
  E.chipShot.addEventListener('click', function (ev) { ev.stopPropagation(); dkMakePostcard(); });
  E.chipZen.addEventListener('click', function (ev) { ev.stopPropagation(); dkZenToggle(true); });
  E.near.addEventListener('click', function (ev) { ev.stopPropagation(); dkNearAction(); });
  E.cardX.addEventListener('click', function () { dkCloseCard(); });
  E.card.addEventListener('click', function (ev) { if (ev.target === E.card) dkCloseCard(); });
  E.posterX.addEventListener('click', function () { E.poster.classList.remove('show'); document.body.classList.remove('modal-open'); });
  E.poster.addEventListener('click', function (ev) { if (ev.target === E.poster) { E.poster.classList.remove('show'); document.body.classList.remove('modal-open'); } });
  E.zenX.addEventListener('click', function (ev) { ev.stopPropagation(); dkZenToggle(false); });

  /* Zen 모드 — 화면 탭으로 즉시 복귀 */
  window.addEventListener('pointerdown', function (ev) {
    if (!DK.zen) return;
    if (ev.target && ev.target.closest && ev.target.closest('#dkZenBar')) return;
    dkZenToggle(false);
  }, true);
  /* E 키 — 가까운 표지·엽서 동작 */
  window.addEventListener('keydown', function (ev) {
    if (DK.zen) return;
    var k = (ev.key || '').toLowerCase();
    if (k === 'e' && DK.near && !document.body.classList.contains('modal-open')) { dkNearAction(); }
  });
  /* 조이스틱을 잡으면 자동 산책 정지 */
  var stk = document.getElementById('stick');
  if (stk) stk.addEventListener('pointerdown', function () { if (DK.auto.on) dkAutoWalkToggle(false); }, true);
  window.addEventListener('keydown', function (ev) {
    var k = (ev.key || '').toLowerCase();
    if (DK.auto.on && (k === 'w' || k === 'a' || k === 's' || k === 'd' || k === 'arrowup' || k === 'arrowdown' || k === 'arrowleft' || k === 'arrowright')) dkAutoWalkToggle(false);
  });
  dkApplyLang();
}

/* ══════════════════════════════════════════════════════════════
   도감 카드 · 오늘의 바람 · 엽서 · Zen · 자동 산책 · 미니맵
   ══════════════════════════════════════════════════════════════ */
var DK_CARD_IDS = ['coast', 'column', 'arch', 'flower', 'bay'];

function dkWindIndex(dateStr) {
  var h = 0;
  for (var i = 0; i < dateStr.length; i++) h = (h * 31 + dateStr.charCodeAt(i)) % 1000003;
  return h % 10;
}
function dkTodayWind() {
  var d = dkYmd();
  var idx = dkWindIndex(d);
  return { date: d, idx: idx, text: I18N.t('dk_w' + (idx + 1)) };
}

function dkOpenCard(id) {
  var E = DK.el;
  if (id === 'wind') {
    var w = dkTodayWind();
    E.cardT.textContent = I18N.t('dk_todaywind_title');
    E.cardL.innerHTML = '';
    var li = document.createElement('li'); li.textContent = w.text; E.cardL.appendChild(li);
    E.cardS.textContent = '';
    E.cardN.textContent = I18N.t('dk_todaywind_sub').replace('{date}', w.date);
    E.card.classList.add('show'); document.body.classList.add('modal-open'); state.modalOpenedAt = performance.now();
    return;
  }
  var titleKey = 'dk_c_' + id + '_t';
  E.cardT.textContent = I18N.t(titleKey);
  E.cardL.innerHTML = '';
  for (var k = 1; k <= 3; k++) { var l = document.createElement('li'); l.textContent = I18N.t('dk_c_' + id + '_' + k); E.cardL.appendChild(l); }
  E.cardS.textContent = I18N.t('dk_src_label') + ' · ' + I18N.t('dk_c_' + id + '_s') + '  |  ' + I18N.t('dk_chk_label') + ' 2026-12-26';
  var note = '';
  if (id === 'bay') {
    var cm = Math.round(DK.tideOff * 100);
    note = I18N.t('dk_tide_note').replace('{cm}', (cm >= 0 ? '+' : '') + cm) + '\n' + I18N.t('dk_bay_tide_line');
  } else if (id === 'flower') {
    note = I18N.t('dk_flower_tide_line');
  }
  E.cardN.textContent = note;
  E.cardN.style.whiteSpace = 'pre-line';
  E.card.classList.add('show'); document.body.classList.add('modal-open'); state.modalOpenedAt = performance.now();
}
function dkCloseCard() {
  var E = DK.el; if (E.card) E.card.classList.remove('show');
  if (!E.poster || !E.poster.classList.contains('show')) document.body.classList.remove('modal-open');
}

/* 함수 ── 글자 폭에 맞춰 글씨 크기 줄이기 ── */
function dkFitFont(c, text, weight, size, font, maxW) {
  var fs = size;
  c.font = weight + ' ' + fs + 'px ' + font;
  while (fs > 8 && c.measureText(text).width > maxW) { fs -= 1; c.font = weight + ' ' + fs + 'px ' + font; }
  return fs;
}

/* ── 📸 오늘의 등대 엽서 — 현재 화면을 고해상도로 한 번 더 그려 + 날짜 엽서 프레임 → PNG ── */
function dkMakePostcard() {
  var r = state.renderer, sc = state.scene, cam = state.camera;
  if (!r || !sc || !cam) return { ok: false };
  var gl = r.getContext ? r.getContext() : null;
  if (gl && gl.isContextLost && gl.isContextLost()) { toast(I18N.t('dk_postcard_fail'), 2600); return { ok: false }; }
  var vw = window.innerWidth || 390, vh = window.innerHeight || 844;
  var pr0 = r.getPixelRatio ? r.getPixelRatio() : 1, sz0 = r.getSize(new THREE.Vector2()), asp0 = cam.aspect;
  var ih = 1500, iw = Math.round(ih * (vw / vh));
  var glc = r.domElement, done = false;
  /* 엽서 여백 */
  var padX = Math.round(iw * 0.055), padT = Math.round(ih * 0.035), padB = Math.round(ih * 0.105);
  var W = iw + padX * 2, H = ih + padT + padB;
  var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  var c = cv.getContext('2d');
  var bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0c2138'); bg.addColorStop(1, '#071626');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  try {
    /* 고해상도로 한 프레임 그리고 — 복원 전에 gl 캔버스를 바로 엽서에 복사한다 */
    r.setPixelRatio(1); r.setSize(iw, ih, false);
    cam.aspect = iw / ih; cam.updateProjectionMatrix();
    r.render(sc, cam);
    c.drawImage(glc, 0, 0, iw, ih, padX, padT, iw, ih);
    done = true;
  } catch (e0) { done = false; }
  finally {
    /* 원래 화면 크기·화각으로 즉시 복원 */
    try { r.setPixelRatio(pr0); r.setSize(sz0.x, sz0.y, false); cam.aspect = asp0; cam.updateProjectionMatrix(); r.render(sc, cam); } catch (eR) {}
  }
  if (!done) { toast(I18N.t('dk_postcard_fail'), 2600); return { ok: false }; }
  var pw = iw, ph = ih;
  c.strokeStyle = 'rgba(240,210,122,0.9)'; c.lineWidth = Math.max(2, Math.round(W * 0.004));
  c.strokeRect(padX - 1, padT - 1, pw + 2, ph + 2);
  var FONT = fontOf();
  var kk = dkKst();
  var ymd = dkYmdDot(kk);
  var brand = '독도국제무역 · Dokdo International Trade';
  var sub = I18N.t('dk_postcard_title2');
  var place = I18N.t('dk_postcard_place');
  var rowA = padT + ph + padB * 0.36, rowB = padT + ph + padB * 0.70;
  c.textBaseline = 'middle';
  /* 오른쪽 열(날짜·장소) 먼저 재서 왼쪽 열 최대 폭 결정 */
  var sizeD = Math.round(padB * 0.30), sizeP = Math.round(padB * 0.215);
  c.font = '900 ' + sizeD + 'px ' + FONT; var wD = c.measureText(ymd).width;
  c.font = '700 ' + sizeP + 'px ' + FONT; var wP = c.measureText(place).width;
  var rightW = Math.max(wD, wP);
  var leftMax = W - padX * 2 - rightW - Math.round(W * 0.03);
  c.textAlign = 'left'; c.fillStyle = '#f6e3a3';
  var sb = dkFitFont(c, brand, '900', Math.round(padB * 0.30), FONT, leftMax);
  c.fillText(brand, padX, rowA);
  c.fillStyle = '#cfe1f0';
  dkFitFont(c, sub, '800', Math.round(padB * 0.23), FONT, leftMax);
  c.fillText(sub, padX, rowB);
  c.textAlign = 'right'; c.fillStyle = '#f6e3a3';
  dkFitFont(c, ymd, '900', sizeD, FONT, W);
  c.fillText(ymd, W - padX, rowA);
  c.fillStyle = '#cfe1f0';
  dkFitFont(c, place, '700', sizeP, FONT, W);
  c.fillText(place, W - padX, rowB);
  var url = '';
  try { url = cv.toDataURL('image/png'); } catch (e1) {}
  if (!url || url.length < 5000) { toast(I18N.t('dk_postcard_fail'), 2600); return { ok: false }; }
  var fn = 'dokdo-lighthouse-postcard-' + dkYmd(kk).replace(/-/g, '') + '.png';
  DK.postcard.last = { filename: fn, w: W, h: H, len: url.length, at: Date.now() };
  DK.postcard.url = url;
  var E = DK.el;
  E.posterImg.src = url;
  E.posterDl.setAttribute('href', url); E.posterDl.setAttribute('download', fn);
  E.posterDl.textContent = I18N.t('dk_postcard_save');
  E.posterX.textContent = I18N.t('dk_close');
  E.posterMeta.textContent = I18N.t('dk_postcard_meta').replace('{w}', W).replace('{h}', H).replace('{date}', ymd);
  E.poster.classList.add('show'); document.body.classList.add('modal-open'); state.modalOpenedAt = performance.now();
  return { ok: true, filename: fn, w: W, h: H, len: url.length };
}

/* ── Zen 모드 — HUD 전부 숨기고 파도·바람 소리만 ── */
function dkWindStart() {
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!DK.wind) {
      var ctx = new AC();
      var len = Math.floor(ctx.sampleRate * 4);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = buf.getChannelData(0), last = 0;
      for (var i = 0; i < len; i++) {
        var w = Math.random() * 2 - 1;
        last = (last + 0.02 * w) / 1.02;         // 브라운 노이즈 — 낮게 웅웅대는 바람
        d[i] = last * 3.2;
      }
      var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 460; lp.Q.value = 0.6;
      var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 70;
      var g = ctx.createGain(); g.gain.value = 0.0001;
      src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(ctx.destination);
      src.start();
      DK.wind = { ctx: ctx, src: src, gain: g, lp: lp };
    }
    var wnd = DK.wind;
    if (wnd.ctx.state === 'suspended') wnd.ctx.resume().catch(function () {});
    var t = wnd.ctx.currentTime;
    wnd.gain.gain.cancelScheduledValues(t);
    wnd.gain.gain.setValueAtTime(Math.max(0.0001, wnd.gain.gain.value), t);
    wnd.gain.gain.linearRampToValueAtTime(0.085, t + 1.8);
  } catch (e) {}
}
function dkWindStop() {
  try {
    if (!DK.wind) return;
    var wnd = DK.wind, t = wnd.ctx.currentTime;
    wnd.gain.gain.cancelScheduledValues(t);
    wnd.gain.gain.setValueAtTime(Math.max(0.0001, wnd.gain.gain.value), t);
    wnd.gain.gain.linearRampToValueAtTime(0.0001, t + 0.5);
  } catch (e) {}
}
function dkZenToggle(on) {
  on = (on == null) ? !DK.zen : !!on;
  if (on && !dkDynamicZone()) { on = false; }
  DK.zen = on;
  document.body.classList.toggle('dk-zen', on);
  if (on) {
    if (DK.auto.on) dkAutoWalkToggle(false);
    dkCloseCard();
    var E = DK.el;
    E.zenTxt.textContent = I18N.t('dk_zen_tip');
    E.zenX.textContent = '✕';
    dkWindStart();
    try { DECK_SURF.want = true; DECK_SURF.start(); } catch (e2) {}
    toast(I18N.t('dk_zen_enter'), 2600);
  } else {
    dkWindStop();
  }
  return DK.zen;
}

/* ── 자동 산책 — 일주 루프를 걷는다(조이스틱 입력을 흉내 내 실제 이동 코드를 그대로 탄다) ── */
function dkLoopPoint(s) {
  var L = DK.loopLen, f = ((s % L) + L) % L, segs = DK.loopSegs;
  for (var i = 0; i < segs.length; i++) {
    var sg = segs[i];
    if (f <= sg.s0 + sg.len || i === segs.length - 1) {
      var t = sg.len > 0 ? dkClamp((f - sg.s0) / sg.len, 0, 1) : 0;
      return { x: dkLerp(sg.ax, sg.bx, t), z: dkLerp(sg.az, sg.bz, t), yaw: Math.atan2(sg.bx - sg.ax, sg.bz - sg.az) };
    }
  }
  return { x: DK.LOOP[0][0], z: DK.LOOP[0][1], yaw: 0 };
}
function dkLoopNearestS(x, z) {
  var segs = DK.loopSegs, best = { d: Infinity, s: 0 };
  for (var i = 0; i < segs.length; i++) {
    var sg = segs[i], r = dkSegNearest(sg.ax, sg.az, sg.bx, sg.bz, x, z);
    if (r.d < best.d) best = { d: r.d, s: sg.s0 + r.t * sg.len };
  }
  return best;
}
function dkAutoWalkToggle(on) {
  on = (on == null) ? !DK.auto.on : !!on;
  if (on) {
    if (!dkIslandZone()) { dkGo(DK.DOCK.x0 + 3.2, -331.4, -1.9, 0.05); }
    var a = state.avatar;
    var nr = dkLoopNearestS(a.position.x, a.position.z);
    if (nr.d > 2.5) { dkGo(DK.LOOP[2][0], DK.LOOP[2][1], -2.6, 0.05); nr = dkLoopNearestS(state.avatar.position.x, state.avatar.position.z); }
    DK.auto.on = true; DK.auto.s = nr.s; DK.auto.lap = 0; DK.auto.justOn = state.elapsed;
    if (DK.zen) dkZenToggle(false);
    toast(I18N.t('dk_auto_tip'), 3000);
  } else {
    DK.auto.on = false;
    try { state.stick.x = 0; state.stick.y = 0; } catch (e) {}
  }
  dkApplyLang();
  return DK.auto.on;
}

/* ── 빠른 이동 (다리 건너뛰기 · 해변데크로) ── */
function dkFastTravel() {
  var a = state.avatar; if (!a) return;
  var x = a.position.x, z = a.position.z;
  if (z > -42.6) {                     // 해변데크 — 다리 입구 근처 → 선착장으로
    dkGo(DK.DOCK.x0 + 3.0, -328.6, -1.75, 0.06);
    toast(I18N.t('dk_toast_arrive_dock'), 2600);
  } else if (z > -326.5) {             // 다리 위 → 건너편(더 가까운 쪽)으로
    if (z > -186) { dkGo(DK.DOCK.x0 + 3.0, -328.6, -1.75, 0.06); toast(I18N.t('dk_toast_arrive_dock'), 2400); }
    else { dkGo(DK.BR0.x, DK.BR0.z + 1.6, Math.PI, 0.05); toast(I18N.t('dk_toast_arrive_deck'), 2400); }
  } else {                             // 섬 → 해변데크
    dkGo(DK.BR0.x, DK.BR0.z + 2.4, 0.0, 0.05);
    toast(I18N.t('dk_toast_arrive_deck'), 2400);
  }
}

function dkGo(px, pz, yaw, pitch) {
  if (DK.auto.on) DK.auto.on = false;
  try { teleport({ x: px, z: pz, yaw: yaw, pitch: pitch == null ? 0.08 : pitch }); } catch (e) {}
  var y = dkGroundAt(px, pz);
  if (y != null) {
    state.floorY = y;
    if (state.avatar) state.avatar.position.y = y;
    if (state.camPos) state.camPos.y = y + 2.0;
    try { updateCamera(1); } catch (e2) {}
  }
}

/* ── 구역 판정 (다리 위 / 섬 위) ── */
function dkIslandZone() {
  var a = state.avatar; if (!a || state.floor !== 1) return false;
  var z = a.position.z; return z < -326.3 && z > -360 && a.position.x > 30 && a.position.x < 110;
}
function dkDynamicZone() { var a = state.avatar; return !!(a && dkInZone(a.position.x, a.position.z)); }

/* ── 가까운 상호작용 ── */
function dkFindNear() {
  var a = state.avatar; if (!a || state.floor !== 1) return null;
  /* ⛴ (?v=169) 정박 중인 배 위 — E 「⛴ 배 타기 · 독도 연락선」을 누르면 다음 항해(반대 방향)를 출발한다 */
  if (DK.RIDE.on && DK.RIDE.state === 'docked') return { kind: 'board', key: 'dk_ride_board', dist: 0 };
  if (dkRideCanBoard()) return { kind: 'board', key: 'dk_ride_board', dist: 0 };   /* ⛴ 선착장 · 다리 끝 — 배 타기 */
  var x = a.position.x, z = a.position.z, out = null, best = 99;
  for (var i = 0; i < DK.signs.length; i++) {
    var s = DK.signs[i], d = Math.hypot(x - s.x, z - s.z);
    if (d < 2.9 && d < best) { best = d; out = { kind: 'card', id: s.id, key: 'dk_sign_' + s.id, dist: d }; }
  }
  var ws = DK.views.windStone;
  if (ws) { var dw = Math.hypot(x - ws.position.x, z - ws.position.z); if (dw < 2.6 && dw < best) { best = dw; out = { kind: 'wind', x: ws.position.x, z: ws.position.z, key: 'dk_sign_wind', dist: dw }; } }
  var dl = Math.hypot(x - DK.LH.x, z - (DK.LH.z - 0.1));
  if (dl < 2.35 && a.position.y > 1.6) { if (dl < best) { best = dl; out = { kind: 'postcard', x: DK.LH.x, z: DK.LH.z, key: 'dk_near_postcard', dist: dl }; } }
  var dv = Math.hypot(x - DK.VIEW.x, z - (DK.VIEW.z + 0.55));
  if (dv < 2.4 && dv < best) { best = dv; out = { kind: 'card', id: 'bay', x: DK.VIEW.x, z: DK.VIEW.z, key: 'dk_sign_bay', dist: dv }; }
  return out;
}
function dkNearAction() {
  var n = DK.near; if (!n) return;
  if (n.kind === 'board') { if (DK.RIDE.on) dkRideContinue(); else dkRideBoard(); }
  else if (n.kind === 'card') dkOpenCard(n.id);
  else if (n.kind === 'wind') dkOpenCard('wind');
  else if (n.kind === 'postcard') dkMakePostcard();
}

/* ── 미니맵 ── */
/* ⛴ (?v=164) 탑승·항해 중 미니맵 — 섬 전체 + 외곽 일주 항로(연한 점선) + 배 위치 화살표 */
function dkDrawMiniRide(c, W, H) {
  var x0 = -112, x1 = 182, z0 = -494, z1 = -262;        // 294 × 232 m
  var s = Math.min(W / (x1 - x0), H / (z1 - z0));
  var ox = (W - (x1 - x0) * s) / 2, oz = (H - (z1 - z0) * s) / 2;
  function mx(x) { return ox + (x - x0) * s; }
  function mz(z) { return oz + (z - z0) * s; }
  c.clearRect(0, 0, W, H);
  c.fillStyle = '#0a2036'; c.fillRect(0, 0, W, H);
  /* 섬 (기존 미니맵 육지 격자 — 2m 셀, x 26..98 · z -360..-294) */
  var M = DK_MINI_MASK, rows = M.length, cols = M[0].length, r, q, line, zz, xx;
  c.fillStyle = '#3d5a4c';
  for (r = 0; r < rows; r++) {
    line = M[r]; zz = -294 - r * 2;
    for (q = 0; q < cols; q++) {
      if (line.charCodeAt(q) === 49) {
        xx = 26 + q * 2;
        c.fillRect(mx(xx) - 0.4, mz(zz) - 2 * s - 0.4, 2 * s + 0.8, 2 * s + 0.8);
      }
    }
  }
  /* 일주 탐방로 · 선착장 */
  c.strokeStyle = 'rgba(255,209,102,0.7)'; c.lineWidth = 1.3; c.beginPath();
  for (var li = 0; li < DK.LOOP.length; li++) {
    var lp = DK.LOOP[li];
    if (li === 0) c.moveTo(mx(lp[0]), mz(lp[1])); else c.lineTo(mx(lp[0]), mz(lp[1]));
  }
  c.closePath(); c.stroke();
  c.fillStyle = '#f6e3a3';
  c.fillRect(mx(DK.DOCK.x0), mz(DK.DOCK.z0), (DK.DOCK.x1 - DK.DOCK.x0) * s, (DK.DOCK.z1 - DK.DOCK.z0) * s);
  /* 외곽 일주 항로 — 연한 점선 */
  c.save();
  c.strokeStyle = 'rgba(150,220,255,0.92)'; c.lineWidth = 1.7; c.setLineDash([4, 3]);
  c.beginPath();
  var cur = DK.RIDE.curve;
  for (var i = 0; i < cur.length; i += 5) {
    if (i === 0) c.moveTo(mx(cur[i][0]), mz(cur[i][1])); else c.lineTo(mx(cur[i][0]), mz(cur[i][1]));
  }
  c.lineTo(mx(DK_ROUTE[DK_ROUTE.length - 1][0]), mz(DK_ROUTE[DK_ROUTE.length - 1][1]));
  c.stroke();
  c.restore();
  /* 정박 자리 (서·동) */
  c.fillStyle = '#8fe3ff';
  c.beginPath(); c.arc(mx(DK_ROUTE[0][0]), mz(DK_ROUTE[0][1]), 2.8, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(mx(DK_ROUTE[DK_ROUTE.length - 1][0]), mz(DK_ROUTE[DK_ROUTE.length - 1][1]), 2.8, 0, Math.PI * 2); c.fill();
  /* 배 위치 화살표 */
  var R = DK.RIDE, sp = dkRideAt(R.s);
  c.save(); c.translate(mx(sp.x), mz(sp.z)); c.rotate(Math.PI - R.yawCur);
  c.fillStyle = '#ffffff'; c.strokeStyle = '#0d2a4a'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(0, -11); c.lineTo(7.5, 8.5); c.lineTo(0, 4.2); c.lineTo(-7.5, 8.5); c.closePath(); c.fill(); c.stroke();
  c.restore();
}
function dkDrawMini() {
  var E = DK.el, cv = E.miniCv, c = E.miniCtx; if (!cv || !c) return;
  var W = cv.width, H = cv.height;
  if (DK.RIDE && DK.RIDE.on) { dkDrawMiniRide(c, W, H); return; }
  var x0 = 26, x1 = 98, z0 = -360, z1 = -294;       // 72 × 66 m
  function mx(x) { return (x - x0) / (x1 - x0) * W; }
  function mz(z) { return (z - z0) / (z1 - z0) * H; }   // 북쪽(-360)이 위 · 남쪽(-294)이 아래
  c.clearRect(0, 0, W, H);
  /* 바다 */
  c.fillStyle = '#0a2036'; c.fillRect(0, 0, W, H);
  /* 육지 격자 (2m 셀) */
  var M = DK_MINI_MASK, rows = M.length, cols = M[0].length;
  c.fillStyle = '#3d5a4c';
  for (var r = 0; r < rows; r++) {
    var line = M[r], zz = z1 - r * 2;
    for (var q = 0; q < cols; q++) {
      if (line.charCodeAt(q) === 49) {
        var xx = x0 + q * 2;
        c.fillRect(mx(xx) - 0.3, mz(zz) - 0.3, (2 / (x1 - x0)) * W + 0.6, (2 / (z1 - z0)) * H + 0.6);
      }
    }
  }
  var a = state.avatar, px = a ? a.position.x : DK.DOCK.x0 + 3, pz = a ? a.position.z : -330;
  var onBridge = pz > -326.0;
  if (onBridge) {
    /* 다리 위 — 다리 진행 막대 (남쪽 해변데크 ↔ 북쪽 동도 선착장) */
    var bx = W * 0.5, topY = H * 0.18, botY = H * 0.86;
    c.strokeStyle = 'rgba(240,210,122,0.85)'; c.lineWidth = 4; c.beginPath(); c.moveTo(bx, botY); c.lineTo(bx, topY); c.stroke();
    c.fillStyle = '#3d5a4c';
    c.beginPath(); c.ellipse(bx, H * 0.07, W * 0.30, H * 0.10, 0, 0, Math.PI * 2); c.fill();     // 독도(위)
    c.beginPath(); c.ellipse(bx, H * 0.95, W * 0.36, H * 0.08, 0, 0, Math.PI * 2); c.fill();    // 해변데크(아래)
    var tt = dkClamp((pz - (-42.8)) / (-326.2 - (-42.8)), 0, 1);
    var ty = dkLerp(botY, topY, tt);
    /* 내 위치 화살표 (북쪽 고정) */
    var yawB = state.yaw || 0;
    c.save(); c.translate(bx, ty); c.rotate(Math.PI - yawB);
    c.fillStyle = '#ffd166'; c.strokeStyle = '#1a1206'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(0, -11); c.lineTo(7.5, 8); c.lineTo(0, 4); c.lineTo(-7.5, 8); c.closePath(); c.fill(); c.stroke();
    c.restore();
    c.fillStyle = '#f6e3a3'; c.beginPath(); c.arc(bx, topY, 4.2, 0, Math.PI * 2); c.fill();
    return;
  }
  /* 조수 징검다리 (점) */
  c.fillStyle = '#efe6cf';
  for (var s = 0; s < DK.stones.length; s++) { var stn = DK.stones[s]; c.beginPath(); c.arc(mx(stn.x), mz(stn.z), 3.2, 0, Math.PI * 2); c.fill(); }
  /* 연결 다리 (남쪽으로 뻗는 선) */
  c.strokeStyle = 'rgba(240,210,122,0.8)'; c.lineWidth = 3.4;
  c.beginPath(); c.moveTo(mx(DK.DOCK.x0 + 5.1), mz(-330)); c.lineTo(mx(DK.BR0.x), mz(z0)); c.stroke();
  /* 일주 루프 */
  c.strokeStyle = '#ffd166'; c.lineWidth = 2.6; c.beginPath();
  for (var i = 0; i < DK.LOOP.length; i++) {
    var p = DK.LOOP[i]; if (i === 0) c.moveTo(mx(p[0]), mz(p[1])); else c.lineTo(mx(p[0]), mz(p[1]));
  }
  c.closePath(); c.stroke();
  /* 선착장 · 등대 · 전망 */
  c.fillStyle = '#f6e3a3';
  c.fillRect(mx(DK.DOCK.x0), mz(DK.DOCK.z1), (DK.DOCK.x1 - DK.DOCK.x0) / (x1 - x0) * W, (DK.DOCK.z1 - DK.DOCK.z0) / (z1 - z0) * H);
  c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(mx(DK.LH.x), mz(DK.LH.z), 5.0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(255,243,196,0.55)'; c.lineWidth = 2; c.beginPath(); c.arc(mx(DK.LH.x), mz(DK.LH.z), 8.5, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#8fe3ff'; c.beginPath(); c.arc(mx(DK.VIEW.x), mz(DK.VIEW.z), 3.6, 0, Math.PI * 2); c.fill();
  /* 내 위치 화살표 */
  var yaw = state.yaw || 0;
  c.save(); c.translate(mx(px), mz(pz)); c.rotate(Math.PI - yaw);
  c.fillStyle = '#ffd166'; c.strokeStyle = '#1a1206'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(0, -12); c.lineTo(8, 9); c.lineTo(0, 4.5); c.lineTo(-8, 9); c.closePath(); c.fill(); c.stroke();
  c.restore();
}

/* ── 언어 바꾸면 즉시 다시 칠하기 ── */
function dkApplyLang() {
  var E = DK.el; if (!E.chips) return;
  E.chipZen.textContent = I18N.t('dk_chip_zen');
  E.chipZen.title = I18N.t('dk_chip_zen_title');
  E.chipAuto.textContent = DK.auto.on ? I18N.t('dk_chip_auto_stop') : I18N.t('dk_chip_auto');
  if (E.chipShot) E.chipShot.textContent = I18N.t('dk_chip_shot');
  if (E.chipShot) E.chipShot.title = I18N.t('dk_postcard_title2');
  if (DK.RIDE.on) {
    var R = DK.RIDE;
    E.chipFast.textContent = R.state === 'docked' ? I18N.t('dk_chip_ride_again') : (R.paused ? I18N.t('dk_chip_ride_go') : I18N.t('dk_chip_ride_stop'));
    E.chipFast.classList.toggle('on', R.state === 'docked' || R.paused);
    /* ⛴ (?v=167) 연락선 탑승 바에는 ⚓ 내리기 · 📸 엽서만 — 정지/다시 운항·파도 소리만 숨김 */
    E.chipFast.style.display = 'none';
    E.chipAuto.textContent = I18N.t('dk_chip_ride_off');
    E.chipAuto.style.display = '';
    E.chipShot.style.display = '';
    E.chipZen.style.display = 'none';
  } else if (E.chipShot) {
    /* 🧹 (?v=169) 독도 섬에서는 「🏖️ 해변데크로」·「🚶 자동 산책」 단추 삭제 — 캐릭터를 정면으로 가렸다(회장님 제보 16986).
       섬을 이동할 때는 상단 구역 탭 「🏖️ 해변데크」를 그대로 쓴다. */
    var onIsland0 = dkIslandZone();
    E.chipFast.style.display = onIsland0 ? 'none' : '';
    E.chipAuto.style.display = 'none';
    E.chipShot.style.display = 'none';
    E.chipZen.style.display = onIsland0 ? 'none' : '';   /* 🧘 파도 소리만 — (?v=167) 독도 섬 하단 바에서 삭제 */
  }
  if (E.zenTxt) E.zenTxt.textContent = I18N.t('dk_zen_tip');
  if (E.cardX) E.cardX.textContent = I18N.t('dk_close');
  if (E.posterX) E.posterX.textContent = I18N.t('dk_close');
  if (E.zenX) E.zenX.setAttribute('aria-label', I18N.t('dk_close'));
  if (E.near) E.near.setAttribute('aria-label', I18N.t('dk_near_aria'));
  DK.lastChips = ''; DK.lastNearKey = '\u0001';
  /* 3D 판자 글씨 다시 그리기 */
  for (var i = 0; i < DK.plaques.length; i++) {
    var pl = DK.plaques[i], u = pl.userData.dkPlaque; if (!u) continue;
    var cv = u.tex.image, c = cv.getContext('2d');
    dkDrawPlaque(c, cv.width, cv.height, u.keyId, u.opt);
    u.tex.needsUpdate = true;
  }
  /* 미니맵 캔버스 */
  if (E.miniCtx) dkDrawMini();
}

/* ══════════════════════════════════════════════════════════════
   매 프레임 — 수위 · 연락선 · 갈매기 · 등대 · 칩 · 미니맵 · 자동 산책
   ══════════════════════════════════════════════════════════════ */
/* ⛴ (?v=164) 매 프레임 — 연락선 진행 · 자세(파도 흔들림) · 선미 포말 · 탑승 아바타 */
function dkRideTick(dt, seaLv, t) {
  var R = DK.RIDE, ship = DK.ship; if (!ship || !R.len) return;
  /* ⛴ (?v=169) 정박 중에는 저절로 다시 출항하지 않는다 — 한 바퀴 완주 후 정박 유지,
     다음 출항은 E 「⛴ 배 타기 · 독도 연락선」(dkNearAction → dkRideContinue/dkRideBoard)으로만 */
  /* ① 진행 (정박 중에는 멈춤, 출발·입항 24m 구간은 부드럽게 가감속) */
  if (R.state === 'sailing' && !R.paused) {
    var dEnd = R.dir > 0 ? (R.len - R.s) : R.s;
    var dStart = R.dir > 0 ? R.s : (R.len - R.s);
    var dn = Math.min(dEnd, dStart);
    var e = dkClamp(dn / 24, 0, 1); e = e * e * (3 - 2 * e);
    R.speed = R.cruise * (0.26 + 0.74 * e);
    R.s += R.dir * R.speed * dt;
    R.lapClock = (R.lapClock || 0) + dt;
    if (R.dir > 0 && R.s >= R.len) { R.s = R.len; dkRideDock(1); }
    else if (R.dir < 0 && R.s <= 0) { R.s = 0; dkRideDock(0); }
  } else if (R.state === 'docked') { R.speed = 0; }

  /* ② 배 위치 · 진행 방향 회전 · 은은한 파도 흔들림 */
  var p = dkRideAt(R.s);
  var tgt = dkRideHeadingAt(R.s, R.dir);
  var dfy = dkWrapPi(tgt - R.yawCur);
  var kf = 1 - Math.exp(-(R.state === 'docked' ? 2.4 : 4.8) * dt);
  R.yawCur = dkWrapPi(R.yawCur + dfy * kf);
  var bob = Math.sin(t * 0.85 + 0.5) * (R.state === 'sailing' ? 0.085 : 0.06);
  var sy = seaLv + 0.26 + bob;
  R.shipX = p.x; R.shipY = sy; R.shipZ = p.z;
  ship.position.set(p.x, sy, p.z);
  ship.rotation.y = R.yawCur;
  ship.rotation.x = Math.sin(t * 0.5 + 1.1) * 0.016 + (R.state === 'sailing' ? Math.min(0.018, R.speed * 0.002) : 0);
  ship.rotation.z = Math.sin(t * 0.62) * 0.026;
  /* ⛴ (?v=169) 깃발 펄럭임 · 뱃머리 포말(항해 중에만) */
  if (DK.flag) DK.flag.rotation.y = Math.sin(t * 5.2) * 0.30 + Math.sin(t * 2.3) * 0.10;
  if (DK.shipBowFoam) {
    var sailingNow = R.state === 'sailing' && !R.paused;
    DK.shipBowFoam.visible = sailingNow;
    if (sailingNow) DK.shipBowFoam.material.opacity = 0.30 + 0.28 * Math.min(1, R.speed / 6) + 0.07 * Math.sin(t * 6.5);
  }
  if (DK.shipFoam) { DK.shipFoam.position.set(p.x, seaLv + 0.04, p.z); DK.shipFoam.rotation.y = R.yawCur; }
  if (DK.shipFoamRing) DK.shipFoamRing.material.opacity = (R.state === 'sailing' ? 0.30 : 0.18) + 0.08 * Math.sin(t * 1.1);

  /* ③ 선미 물보라(포말) 궤적 — 항해 중에만, 뒤로 갈수록 옅어짐 (카메라 바로 앞 칸은 감춤) */
  var moving = R.state === 'sailing' && !R.paused && R.speed > 0.4;
  var camP = (state.camera && state.camera.position) ? state.camera.position : null;
  for (var wi = 0; wi < R.wake.length; wi++) {
    var w = R.wake[wi], back = 4.8 + wi * 1.55;
    var ws = R.s - R.dir * back;
    if (!moving || ws < 0 || ws > R.len) { if (w.visible) w.visible = false; continue; }
    var wp = dkRideAt(ws), fade = 1 - wi / R.wake.length;
    if (camP && Math.hypot(wp.x - camP.x, wp.z - camP.z) < 4.2) { if (w.visible) w.visible = false; continue; }
    w.visible = true;
    w.position.set(wp.x, seaLv + 0.03 + wi * 0.001, wp.z);
    w.scale.setScalar(0.45 + wi * 0.07);
    w.material.opacity = 0.30 * fade * fade * Math.min(1, R.speed / 5);
  }

  /* ④ 탑승 중 아바타 — 갑판 전망 자리 고정 + 시선은 배 기준 상대 방향 */
  if (R.on) {
    var h = R.yawCur, cs = Math.cos(h), sn = Math.sin(h), S = R.seat;
    var wx = p.x + S.x * cs + S.z * sn;
    var wz = p.z - S.x * sn + S.z * cs;
    var dy = sy + S.y;
    R.deckY = dy;
    var a = state.avatar;
    if (a) {
      a.position.set(wx, dy, wz);
      a.rotation.y = h;
      state.floorY = dy;
    }
    var dyy = dkWrapPi(state.yaw - R.lastYaw);
    R.yawOff = dkWrapPi(R.yawOff + dyy);
    state.yaw = dkWrapPi(h + R.yawOff);
    R.lastYaw = state.yaw;
  }
}

function dkTick(dt) {
  if (!DK.built) return;
  var t = state.elapsed || 0;
  /* ⚡ (?v=179) 독도 배타기 구역 절전 — 탑승 중이거나 선착장/섬 근처 시야일 때만 연락선·등대·섬 갈매기를 움직인다 */
  var pwFerry = (typeof POWER !== 'undefined' && POWER) ? !!POWER.ferry.active : true;
  /* 🌊 (?v=202) 야외 장면 분리(해변데크·나무다리·독도 섬) 중에는 등대 회전 빔·글로우가 언제나 살아 있다 */
  var pwBeam = pwFerry || !!(window.__G && window.__G.OUT_ISO && window.__G.OUT_ISO.on);

  /* ① 수위 연출 (±0.13m · 12.4시간 주기) — 해변데크 바다면·돌 포말도 함께 오르내림 */
  var kst = dkKst(), hours = kst.getHours() + kst.getMinutes() / 60 + kst.getSeconds() / 3600;
  if (Math.abs(hours - DK.tideAt) > 0.004) {
    DK.tideAt = hours;
    DK.tideOff = dkTideOffset(kst);
    if (TW && TW.lowerSea) TW.lowerSea.position.y = (TW.SEA_DECK != null ? TW.SEA_DECK : -0.35) + DK.tideOff;
    for (var f = 0; f < DK.stoneFoam.length; f++) DK.stoneFoam[f].position.y = dkWaterY() + 0.03;
  }

  /* ② 등대 불빛 · 회전 빔 2겹 — ⚡ (?v=179) 배타기 구역일 때만 · 🌊 (?v=202) 야외 장면 분리 중에는 다리 위에서도 */
  if (pwBeam) {
    if (DK.cone) DK.cone.rotation.y = t * 0.26;
    if (DK.coneMat) DK.coneMat.opacity = 0.10 + 0.05 * (0.5 + 0.5 * Math.sin(t * 1.7));
    if (DK.cone2Mat) DK.cone2Mat.opacity = 0.040 + 0.022 * (0.5 + 0.5 * Math.sin(t * 1.7 + 0.8));
    if (DK.glow) { var gp = 0.72 + 0.28 * Math.abs(Math.sin(t * 0.9)); DK.glow.material.opacity = gp; DK.glow.scale.set(3.0 + 0.6 * gp, 3.0 + 0.6 * gp, 1); }
  }

  /* ③ ⛴ 연락선 — 외곽 일주 항로 주행 · 파도 흔들림 · 선미 포말 · 탑승 아바타 동기화
     ⚡ (?v=179) 탑승 중이거나 선착장/섬 근처일 때만(정박 중 멀리 있으면 정지) */
  if (DK.ship && pwFerry) {
    var seaLv = (state.floor === 1 && TW && TW.deckMode) ? TW.SEA_DECK : SEA_Y;
    dkRideTick(dt, seaLv, t);
  }

  /* ④ (?v=169) 괭이갈매기 5마리 — 만 위를 천천히 선회 · 2단 관절 날개(손목이 늦게 꺾임) — ⚡ (?v=179) 배타기 구역일 때만 */
  if (pwFerry) for (var gi = 0; gi < DK.gulls.length; gi++) {
    var b = DK.gulls[gi], az = b.az + t * (b.sp / b.r);
    var rr = b.r + Math.sin(t * 0.21 + b.ph) * 1.6;
    b.g.position.set(b.cx + Math.sin(az) * rr, b.y + Math.sin(t * 0.33 + b.ph) * 0.8, b.cz - Math.cos(az) * rr);
    b.g.rotation.y = Math.atan2(-Math.sin(az), Math.cos(az));
    b.g.rotation.z = 0.12 + Math.sin(t * 0.4 + b.ph) * 0.03;
    var fl = Math.sin(t * 3.1 + b.ph), glide = 0.10 + 0.04 * Math.sin(t * 0.3 + b.ph);
    var w = (Math.sin(t * 0.5 + b.ph) > -0.2) ? fl * 0.5 : 0;
    var ang = glide + w;
    var lag = Math.sin(t * 3.1 - 0.9 + b.ph) * 0.20 * (w !== 0 ? 1 : 0);
    var gw = b.g.userData.wings;
    if (gw) {
      for (var gk = 0; gk < 2; gk++) {
        var wg = gw[gk], sg = wg.userData.sign || 1;
        wg.rotation.x = ang * sg;
        if (wg.userData.outer) wg.userData.outer.rotation.x = (ang * 0.55 + lag) * sg;
      }
    }
  }

  /* ⑤ 구역 · 칩 · 미니맵 · 알약 */
  var a = state.avatar;
  var inZone = !!(a && dkInZone(a.position.x, a.position.z));
  var island = dkIslandZone();
  /* 🧹 (?v=167) 독도 섬·연락선 화면 단추 정리 — 몸통 클래스로 상단 「🚀 달·화성 분점」(#spb-chip)과
     「✨ 독도라이트」(#btn-dokdolight) 를 숨긴다(index.template.html CSS 가 받는다 — 회장님 지시 16972).
     섬을 벗어나거나 배에서 내리면 바로 해제된다. */
  var bclDK = document.body.classList, ridingCls = DK.RIDE.on;
  if (bclDK.contains('dk-island') !== island) bclDK.toggle('dk-island', island);
  if (bclDK.contains('dk-riding') !== ridingCls) bclDK.toggle('dk-riding', ridingCls);
  /* 📜 (?v=184) 「독도 섬 · 등대 탐방」 — 섬에 들어오거나 연락선에 오르는 순간 한 번만 알린다(판정·보상은 전시관 본체 questEvent) */
  var qOn = !!(island || ridingCls);
  if (qOn !== DK.qZoneOn) {
    DK.qZoneOn = qOn;
    if (qOn) { try { if (window.__G && window.__G.questEvent) window.__G.questEvent('dokdo'); } catch (eQ) {} }
  }
  /* ⛴ 먼바다 풍경 배(해변데크 동쪽 바다·2층 창밖용)는 섬·다리·연락선 구역에서 잠시 감춘다 —
     먼바다 배가 섬과 항로 사이를 지나가지 않게(해변데크로 돌아가면 updateShips 가 다시 보인다) */
  if (state.floor === 1 && state.vistaShips && (inZone || DK.RIDE.on)) {
    for (var vs = 0; vs < state.vistaShips.length; vs++) {
      var vg = state.vistaShips[vs].g; if (vg && vg.visible) vg.visible = false;
    }
  }
  var onBridge = inZone && !island;
  var nearDeckEntry = !!(a && state.floor === 1 && a.position.z > -42.6 && a.position.z < -30 && Math.hypot(a.position.x - DK.BR0.x, a.position.z - (DK.BR0.z + 2)) < 12);
  var zoneKey = inZone ? (island ? 'island' : 'bridge') : (nearDeckEntry ? 'entry' : '');
  if (zoneKey !== DK.chipsShown) { DK.chipsShown = zoneKey; }

  var E = DK.el;
  var riding = DK.RIDE.on;
  /* 🧹 (?v=169) 독도 섬(걷기·정박 중)에서는 하단 칩 바를 통째로 숨긴다 — 해변데크로·자동 산책 단추가 캐릭터를 가렸다 */
  var showChips = riding || (zoneKey !== '' && !island);
  E.chips.classList.toggle('show', showChips && !DK.zen);
  if (showChips) {
    var fastKey = zoneKey === 'entry' ? 'dk_chip_fast_to_island' : (zoneKey === 'island' ? 'dk_chip_back_deck' : (a.position.z > -186 ? 'dk_chip_fast_bridge' : 'dk_chip_fast_off'));
    var sig = riding ? ('r' + DK.RIDE.state + (DK.RIDE.paused ? 'p' : 'n') + DK.RIDE.berth)
                     : (fastKey + (island ? '1' : '0') + (DK.auto.on ? 'a' : 'b'));
    if (DK.lastChips !== sig) {
      DK.lastChips = sig;
      if (riding) {
        var RR = DK.RIDE;
        E.chipFast.textContent = RR.state === 'docked' ? I18N.t('dk_chip_ride_again') : (RR.paused ? I18N.t('dk_chip_ride_go') : I18N.t('dk_chip_ride_stop'));
        E.chipFast.classList.toggle('on', RR.state === 'docked' || RR.paused);
        /* ⛴ (?v=167) 「⏸ 정지 / ▶ 다시 운항」 단추 삭제 — 배는 자동으로 자연스럽게 외곽 일주 순환 */
        E.chipFast.style.display = 'none';
        E.chipAuto.textContent = I18N.t('dk_chip_ride_off');
        E.chipAuto.style.display = '';
        E.chipAuto.classList.remove('on');
        E.chipShot.textContent = I18N.t('dk_chip_shot');
        E.chipShot.style.display = '';
        /* 🧘 파도 소리만 — (?v=167) 연락선 탑승 바에서 삭제 */
        E.chipZen.style.display = 'none';
      } else {
        E.chipFast.textContent = I18N.t(fastKey);
        E.chipFast.style.display = '';
        /* 🧹 (?v=169) 「🚶 자동 산책」 단추 삭제 — 칩 바는 다리 위·입구의 빠른 이동과 Zen 만 남는다 */
        E.chipAuto.style.display = 'none';
        E.chipAuto.textContent = DK.auto.on ? I18N.t('dk_chip_auto_stop') : I18N.t('dk_chip_auto');
        E.chipAuto.classList.toggle('on', DK.auto.on);
        E.chipShot.style.display = 'none';
        /* 🧘 파도 소리만 — (?v=167) 독도 섬 하단 바에서 삭제 (다리 위·입구에서는 그대로) */
        E.chipZen.style.display = island ? 'none' : '';
      }
    }
  } else if (DK.lastChips !== 'off') {
    /* 🧹 (?v=169) 칩 바가 숨는 구역(독도 섬 등)에서도 단추 표시 상태는 꺼 둔다 — 다음 구역에서 옛 단추가 남지 않게 */
    DK.lastChips = 'off';
    E.chipFast.style.display = 'none'; E.chipAuto.style.display = 'none';
    E.chipShot.style.display = 'none'; E.chipZen.style.display = 'none';
  }

  var miniOn = inZone && !DK.zen;
  if (miniOn !== DK.mini.shown) { DK.mini.shown = miniOn; E.mini.style.display = miniOn ? 'block' : 'none'; }
  if (miniOn && t - DK.mini.last > 0.11) { DK.mini.last = t; dkDrawMini(); }

  /* 가까운 표지 · 엽서 알약 */
  var nr = (inZone || nearDeckEntry) ? dkFindNear() : null;
  DK.near = nr;
  var nk = nr ? (nr.kind + ':' + (nr.id || nr.key)) : '';
  if (nk !== DK.lastNearKey) {
    DK.lastNearKey = nk;
    if (nr) {
      var label = I18N.t(nr.key);
      if (nr.kind === 'card' || nr.kind === 'wind') label = I18N.t('dk_near_prefix') + label;
      E.nearTxt.textContent = label;
      E.near.classList.add('show');
      E.near.style.display = '';
      document.body.classList.add('dk-near-on');           /* (?v=174) 칩 바를 알약 위로 올림 */
    } else { E.near.classList.remove('show'); document.body.classList.remove('dk-near-on'); }
  } else if (nr && nr.kind === 'postcard') {
    /* 엽서 알약 문구는 고정 — 언어 변경은 dkApplyLang 에서 lastNearKey 초기화로 처리 */
  }

  /* ⑥ 자동 산책 — 루프를 따라 조이스틱을 흉내 낸다 */
  if (DK.auto.on) {
    if (!island || state.floor !== 1 || document.body.classList.contains('modal-open')) {
      if (!island) dkAutoWalkToggle(false);
    } else {
      var sp = 1.38 * dt;
      DK.auto.s += sp;
      if (DK.auto.s >= DK.loopLen) { DK.auto.s -= DK.loopLen; DK.auto.lap++; if (DK.auto.lap >= 1) { dkAutoWalkToggle(false); toast(I18N.t('dk_auto_done'), 3000); } }
      if (DK.auto.on) {
        var ahead = dkLoopPoint(DK.auto.s + 2.4), cur = dkLoopPoint(DK.auto.s);
        var dxv = ahead.x - a.position.x, dzv = ahead.z - a.position.z, dl = Math.hypot(dxv, dzv) || 1;
        dxv /= dl; dzv /= dl;
        var tgtYaw = Math.atan2(dxv, dzv);
        var diff = ((tgtYaw - state.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
        state.yaw += diff * Math.min(1, dt * 4.5);
        /* 카메라 기준 이동 축으로 변환해 state.stick 에 넣는다 (updateMovement 가 그대로 소비) */
        var sy = Math.sin(state.yaw), cy = Math.cos(state.yaw);
        var iz = dxv * sy + dzv * cy, ix = -dxv * cy + dzv * sy;
        state.stick.x = ix * 0.30; state.stick.y = iz * 0.30;
      }
    }
  }

  /* ⑦ Zen — 바람 소리 아주 천천히 숨쉬기 */
  if (DK.zen && DK.wind) {
    var wv = 0.085 * (0.72 + 0.28 * Math.sin(t * 0.35));
    try { DK.wind.gain.gain.setTargetAtTime(wv, DK.wind.ctx.currentTime, 0.4); } catch (eW) {}
  }

  /* ⑧ 섬 그룹 가시성 — 2층 라이브 방송 중(섬 3D 가림)에는 함께 숨김 */
  if (DK.group) {
    var vis = !state.vistaIsland || state.vistaIsland.visible;
    if (DK.group.visible !== vis) DK.group.visible = vis;
  }
}

/* ══════════════════════════════════════════════════════════════
   시작
   ══════════════════════════════════════════════════════════════ */
function dkInit() {
  if (DK.built) return DK.group;
  if (!state || !state.scene) return null;
  try {
    dkBuildShapes();
    var g = new THREE.Group(); g.name = 'dk-walk'; state.scene.add(g);
    DK.group = g;
    dkBuildBridge(g);
    dkBuildDock(g);
    dkBuildLoop(g);
    dkBuildStones(g);
    dkBuildLighthouse(g);
    dkBuildFerry(g);
    dkBuildGulls(g);
    dkBuildFlowers(g);
    dkBuildSigns(g);
    dkBuildCaveEntrance(g);   /* 🕳️ (?v=186) 독도 해식동굴 입구 아치 */
    setLayerDeep(g, OUT_LAYER);
    dkBuildDom();
    DK.built = true;
    try { window.DK_API = dkApiObject(); } catch (e) {}
    return g;
  } catch (e) {
    try { console.error('[dk] init', e); } catch (e2) {}
    DK.built = false;
    return null;
  }
}

/* 검증·디버그용 API — __gallery.dokdo */
function dkApiObject() {
  return {
    get state() {
      var a = state.avatar;
      return { built: DK.built, zone: a ? dkInZone(a.position.x, a.position.z) : false, island: dkIslandZone(),
        onBridge: !!(a && dkInZone(a.position.x, a.position.z) && !dkIslandZone()),
        pos: a ? { x: +a.position.x.toFixed(2), y: +a.position.y.toFixed(2), z: +a.position.z.toFixed(2) } : null,
        floorY: state.floorY, auto: DK.auto.on, lap: DK.auto.lap, zen: DK.zen, mini: DK.mini.shown,
        chips: DK.el.chips ? DK.el.chips.classList.contains('show') : false,
        chipTexts: DK.el.chips ? Array.prototype.map.call(DK.el.chips.children, function (b) { return b.style.display === 'none' ? '' : b.textContent; }) : [],
        near: DK.near ? { kind: DK.near.kind, id: DK.near.id || DK.near.key, label: DK.el.nearTxt ? DK.el.nearTxt.textContent : '' } : null,
        tideOff: +DK.tideOff.toFixed(3), waterY: +dkWaterY().toFixed(3), stoneTop: +dkStoneTop().toFixed(3),
        loopLen: +DK.loopLen.toFixed(1), bridgeLen: +Math.hypot(DK.BR1.x - DK.BR0.x, DK.BR1.z - DK.BR0.z).toFixed(1),
        postcard: DK.postcard.last, plaques: DK.plaques.length, signs: DK.signs.map(function (s) { return s.id; }),
        gulls: DK.gulls.length, stones: DK.stones.length, shapes: DK.shapes.length, flowers: DK.flowers,
        ride: { on: DK.RIDE.on, state: DK.RIDE.state, berth: DK.RIDE.berth, s: +DK.RIDE.s.toFixed(1), dir: DK.RIDE.dir,
          paused: DK.RIDE.paused, lap: DK.RIDE.lap, len: +DK.RIDE.len.toFixed(1), speed: +DK.RIDE.speed.toFixed(2),
          yaw: +DK.RIDE.yawCur.toFixed(3), ship: [+DK.RIDE.shipX.toFixed(2), +DK.RIDE.shipY.toFixed(2), +DK.RIDE.shipZ.toFixed(2)],
          deckY: +DK.RIDE.deckY.toFixed(2), lapMs: DK.RIDE.lastLapMs, yawOff: +DK.RIDE.yawOff.toFixed(3), camDist: state.camDist } };
    },
    go: function (where) {
      if (where === 'deck') dkGo(DK.BR0.x, DK.BR0.z + 2.4, 0, 0.05);
      else if (where === 'entry') dkGo(DK.BR0.x, DK.BR0.z + 1.5, Math.PI, 0.05);
      else if (where === 'bridgeMid') dkGo((DK.BR0.x + DK.BR1.x) / 2, (DK.BR0.z + DK.BR1.z) / 2, Math.PI, 0.06);
      else if (where === 'dock') dkGo(DK.DOCK.x0 + 3.0, -328.8, -1.75, 0.06);
      else if (where === 'lighthouse') dkGo(DK.LH.x - 1.0, DK.LH.z + 1.25, -2.35, 0.05);
      else if (where === 'stones') dkGo((DK.SA.x + DK.SB.x) / 2, (DK.SA.z + DK.SB.z) / 2, -0.9, 0.10);
      else if (where === 'view') dkGo(DK.VIEW.x, DK.VIEW.z + 0.9, -1.85, 0.05);
      else if (where === 'loop') dkGo(DK.LOOP[4][0], DK.LOOP[4][1], -2.4, 0.06);
      return this.state.pos;
    },
    ground: function (x, z) { return dkGroundAt(x, z); },
    cards: DK_CARD_IDS.concat(['wind']),
    openCard: dkOpenCard, closeCard: dkCloseCard, nearAction: dkNearAction,
    openWind: function () { dkOpenCard('wind'); },
    wind: dkTodayWind,
    postcard: dkMakePostcard,
    closePoster: function () { DK.el.poster.classList.remove('show'); document.body.classList.remove('modal-open'); },
    zen: dkZenToggle, auto: dkAutoWalkToggle, fast: dkFastTravel,
    flowers: function () { return DK.flowers; },
    board: dkRideBoard, disembark: dkRideDisembark, ridePause: dkRidePauseToggle, rideContinue: dkRideContinue,
    canBoard: dkRideCanBoard,
    rideSeek: function (s) { var R = DK.RIDE; R.s = dkClamp(s, 0, R.len); R.state = 'sailing'; R.lapT0 = state.elapsed; return +R.s.toFixed(1); },
    rideRoute: function () { return DK_ROUTE; },
    rideAt: function (s) { var p = dkRideAt(s); return { x: +p.x.toFixed(2), z: +p.z.toFixed(2) }; },
    autoSeek: function (s) { if (!DK.auto.on) dkAutoWalkToggle(true); DK.auto.s = Math.max(0, Math.min(DK.loopLen - 0.01, s)); return +DK.auto.s.toFixed(2); },
    tick: function (dt, n) { for (var i = 0; i < (n || 1); i++) { try { dkTick(dt || 0.05); } catch (e) {} } return true; },
    applyLang: dkApplyLang,
    texts: function () {
      return {
        chips: ['dk_chip_fast_to_island', 'dk_chip_fast_bridge', 'dk_chip_fast_off', 'dk_chip_back_deck', 'dk_chip_auto', 'dk_chip_auto_stop', 'dk_chip_zen'].map(function (k) { return I18N.t(k); }),
        signs: ['dk_sign_bridge', 'dk_sign_dock', 'dk_sign_lh', 'dk_sign_view', 'dk_sign_ferry', 'dk_sign_wind', 'dk_sign_coast', 'dk_sign_flower', 'dk_sign_arch', 'dk_sign_column'].map(function (k) { return I18N.t(k); }),
        cards: DK_CARD_IDS.map(function (id) { return [I18N.t('dk_c_' + id + '_t'), I18N.t('dk_c_' + id + '_1'), I18N.t('dk_c_' + id + '_2'), I18N.t('dk_c_' + id + '_3'), I18N.t('dk_c_' + id + '_s')]; }),
        wind: dkTodayWind().text, zen: I18N.t('dk_zen_tip'), post: [I18N.t('dk_postcard_title2'), I18N.t('dk_postcard_place'), I18N.t('dk_postcard_save'), I18N.t('dk_postcard_meta')]
      };
    },
    geo: function () { return { BR0: DK.BR0, BR1: DK.BR1, DOCK: DK.DOCK, LH: DK.LH, VIEW: DK.VIEW, FERRY: DK.FERRY, SA: DK.SA, SB: DK.SB, LOOP: DK.LOOP }; },
    caveEntrance: function () { return DK.caveEntrance ? { x: +DK.caveEntrance.x.toFixed(2), z: +DK.caveEntrance.z.toFixed(2), ry: +DK.caveEntrance.ry.toFixed(3), y: +DK.caveEntrance.y.toFixed(2) } : null; }
  };
}

/* ⑦ 미니맵 육지 격자 — probe 실측 높이 지도에서 뽑은 2m 셀 (x 26..98 · z -360..-294) */
var DK_MINI_MASK = [
  '0000000000000000000000000000000000000',
  '0000000000000010000000000000000000000',
  '0000000000000111000000000000000000000',
  '0000000000001111110000000000000000000',
  '0000000000111111111100000000000000000',
  '0000000111111111111111000000000000000',
  '0000000111111111111111100000000000000',
  '0000001111111111111111100000000000000',
  '1111001111111111111111100000000000000',
  '1111001111111111111111100000000000000',
  '1111111111111111111111000000000000000',
  '1111111111111111111111100000000000000',
  '1111111111111111111111000000000000000',
  '1111111111111111111111000000000000001',
  '1111111111111111111110000000000000011',
  '1111111111111111111000000000000000111',
  '1110011111111111111111111001000000111',
  '1100000011111111111111111111000000111',
  '1000000001111111111111111111000001111',
  '0000000001000011111111111111100001111',
  '1000000000000011111111111111100001111',
  '1110000000000011111111111111100001111',
  '1110000000000011111111111111100000111',
  '1111000000000011111111111111100001111',
  '1111000000000011111111111111100001111',
  '1111000000000011111111111111000011111',
  '1111100000000001111111111111111111111',
  '1111111111100000111111111111111111111',
  '1111111111111111011111111111111111111',
  '1111111111111111110111111111111111111',
  '1111111111111111111111111111111111111',
  '1111111111111111111111111111111111111',
  '1111111111111111111111111111111111111',
  '1111111111111111111111111111111111111'
];

/* ── 전역 공개 — template(__gallery·tower·로더)이 이 이름으로 읽는다 ── */
window.DK = DK; window.dkClamp = dkClamp; window.dkLerp = dkLerp; window.dkKst = dkKst; window.dkPad2 = dkPad2; window.dkYmd = dkYmd;
window.dkYmdDot = dkYmdDot; window.dkSrgb = dkSrgb; window.dkStd = dkStd; window.dkTideOffset = dkTideOffset; window.dkWaterY = dkWaterY; window.dkStoneTop = dkStoneTop;
window.DK_ROUTE = DK_ROUTE; window.dkWrapPi = dkWrapPi; window.dkBuildRide = dkBuildRide; window.dkRideAt = dkRideAt; window.dkRideHeadingAt = dkRideHeadingAt; window.dkRideCanBoard = dkRideCanBoard;
window.dkRideBoard = dkRideBoard; window.dkRideDisembark = dkRideDisembark; window.dkRidePauseToggle = dkRidePauseToggle; window.dkRideContinue = dkRideContinue; window.dkRideDock = dkRideDock; window.dkRideMove = dkRideMove;
window.dkSegNearest = dkSegNearest; window.dkBuildShapes = dkBuildShapes; window.dkShapeGround = dkShapeGround; window.dkGroundAt = dkGroundAt; window.dkInZone = dkInZone; window.dkClampWorld = dkClampWorld;
window.dkCanvasTex = dkCanvasTex; window.dkPlaqueMesh = dkPlaqueMesh; window.dkDrawPlaque = dkDrawPlaque; window.dkBuildBridge = dkBuildBridge; window.dkBuildDock = dkBuildDock; window.dkBuildLoop = dkBuildLoop;
window.dkBuildStones = dkBuildStones; window.dkBuildLighthouse = dkBuildLighthouse; window.dkBuildFerry = dkBuildFerry; window.dkBuildGulls = dkBuildGulls; window.DK_HW_SPOTS = DK_HW_SPOTS; window.dkBuildFlowers = dkBuildFlowers;
window.dkLoopEdge = dkLoopEdge; window.dkBuildSigns = dkBuildSigns; window.dkBuildCaveEntrance = dkBuildCaveEntrance; window.dkInjectCss = dkInjectCss; window.dkBuildDom = dkBuildDom; window.DK_CARD_IDS = DK_CARD_IDS;
window.dkWindIndex = dkWindIndex; window.dkTodayWind = dkTodayWind; window.dkOpenCard = dkOpenCard; window.dkCloseCard = dkCloseCard; window.dkFitFont = dkFitFont; window.dkMakePostcard = dkMakePostcard;
window.dkWindStart = dkWindStart; window.dkWindStop = dkWindStop; window.dkZenToggle = dkZenToggle; window.dkLoopPoint = dkLoopPoint; window.dkLoopNearestS = dkLoopNearestS; window.dkAutoWalkToggle = dkAutoWalkToggle;
window.dkFastTravel = dkFastTravel; window.dkGo = dkGo; window.dkIslandZone = dkIslandZone; window.dkDynamicZone = dkDynamicZone; window.dkFindNear = dkFindNear; window.dkNearAction = dkNearAction;
window.dkDrawMiniRide = dkDrawMiniRide; window.dkDrawMini = dkDrawMini; window.dkApplyLang = dkApplyLang; window.dkRideTick = dkRideTick; window.dkTick = dkTick; window.dkInit = dkInit;
window.dkApiObject = dkApiObject; window.DK_MINI_MASK = DK_MINI_MASK;
})();
