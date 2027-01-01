/* dokdo_cave_maze.js — ?v=189 1단계-B 지연 로딩 청크 · 원본 src/dokdo_cave_maze.js · build.py 가 생성(직접 수정하지 말 것) */
(function () {
'use strict';
var G = window.__G;
/* ══════════════════════════════════════════════════════════════════════════
   💠 ⚔️ (?v=188) 수정 장벽 · 거대 수호 수정 베기 — 회장님 지시(2027-01-01 16:34~16:38)
     "🔥 1번(동굴 베기) + 2번(어디서든 휘두르기) 둘 다 한 번에 넣기!" · "성검 아닌 다른것도 단계별로 기와 임펙트가 휘황찬란하게 커지게 해"
     · 복도에 빛나는 「수정 장벽(Crystal Seal)」 2곳 + 출구 바로 앞 칸에 「거대 수호 수정(Guardian Crystal)」 1개를 세운다.
       — 수정 장벽은 통행을 막고, 부수면 길이 열린다. 수호 수정은 복도 한쪽으로 비켜 서서 통로를 막지 않는다.
       — 스위치 3 · 보물상자 3 · 출구 · 121/121 BFS 연결성은 100% 그대로(미로 데이터 무변경).
     · 2.0m 안으로 가면 문맥 단추 「⚔️ 베기 · Slash」 가 뜬다(먼 곳에서는 숨김 — 기존 스위치·상자·출구 단추와 같은 자리).
     · 베기: 장착 무기 등급(실버 완드 · 골드 셉터 · 프리즘 수정봉 · 신화 성검 — 없으면 기본 손빛)에 맞춘 4단계 스케일업 검기
       (메인 전시관과 같은 빌더·효과음·등급표를 window.__G.slashTools 로 공유) + 수정 파편 폭발 + 경쾌한 파쇄음.
     · 부수는 횟수 — 수정 장벽: 무기 보유 시 1방(신화는 화려한 일격) · 무기 없는 방문객도 최대 2방이면 확실히 부서져 막히지 않는다.
       거대 수호 수정: 신화 1방 · 다른 무기 2방 · 맨손 3방.
     · 보상(하루 1회 · localStorage 'dokdo_cave_maze_v1' 의 seal[0..1] · guard · KST 날짜 바뀌면 초기화):
       수정 장벽 +10 DKD(개당 1일 1회) · 거대 수호 수정 +20 DKD(1일 1회).
     · 저사양 dokdo_low_fx=1 — 파편 수·검기 파티클만 축소하고 정상 동작.
   ══════════════════════════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════════════════════════
   🕳️ (?v=186) 독도 해식동굴 횃불·보물 미로 — Dokdo Sea-Cave Torch & Treasure Maze
   ──────────────────────────────────────────────────────────────────────────
   회장님 지시(2027-01-01 10:00~10:03):
     "독도에 굴을  미로 처럼 만들어서 재미 있는 게임을 한번 구성 해"
     "두개를 함께 넣어" (① 보물찾기 & 스위치 탈출 · 제한시간 없음 힐링+탐험  ② 어둠 속 횃불 미로 · 손전등+야광 광석)
     "클릭 단추도  해당 위치에 맞춰 나타나게 해 나머지는 숨겨" · "스마트폰 이 버벅 거리지는 않지?"
   · 지연 로딩 청크(js/dokdo_cave_maze.js?v=186) — 독도 섬 입장 단추를 눌러 동굴에 들어갈 때만 로드.
   · 동굴이 열려 있는 동안 본관 animate() 는 caveMazeFrame() 이 화면을 맡아 본관 렌더·틱을 멈춘다(GPU 절약).
     닫으면 씬·렌더러를 dispose 하고 본관으로 즉시 복귀. 상시 루프 0.
   · 11×11 격자 완전 미로(재귀 백트래커 · KST 날짜 시드 → 매일 새 미로) · 100% 연결(BFS 검증).
   · 입구 → 고대 물개 스위치 3곳 → 숨겨진 보물상자 3곳 → 황금 출구. 스위치 3/3 → 황금 문 개방.
   · 보물상자 +10 DKD (1일 1회 · 상자별) · 탈출 +30 DKD (1일 1회) · clears · bestSteps 영구 저장(localStorage 'dokdo_cave_maze_v1').
   · 탈출 시 dokdo_quest_v1 의 '🏝️ 독도 섬 · 등대 탐방' 퀘스트 자동 완료(questEvent('dokdo')).
   · localStorage 'dokdo_low_fx' === '1' → 파티클·광원·해상도 축소(절전).
   · 무료 체험(0 DKD) · DKD는 전시관 내부 포인트 · 투자 권유 아님.
   ══════════════════════════════════════════════════════════════════════════ */

var CAVE_KEY = 'dokdo_cave_maze_v1';
var CAVE_N = 11;             /* 11×11 칸 */
var CAVE_P = 2.4;            /* 칸 간격(m) — 복도 폭 2.4m */
var CAVE_U = CAVE_P / 2;     /* 격자 1칸(벽 격자) 폭(m) = 1.2 */
var CAVE_T = 0.5;            /* 바위 벽 두께(m) */
var CAVE_H = 3.15;           /* 천장 높이(m) */
var CAVE_R = 0.34;           /* 플레이어 충돌 반지름(m) */
var CAVE_SPEED = 2.65;       /* 걷기 속도(m/s) */
var CAVE_TURN = 2.7;         /* 조이스틱 좌우 회전(rad/s) */
var CAVE_EYE = 1.52;         /* 1인칭 눈높이(m) */
var CAVE_NEAR = 1.62;        /* 문맥 단추가 뜨는 거리(m) */
var CAVE_STRIDE = 0.75;      /* 걸음 1보 = 0.75m */
var CAVE_PAL = [0x22d3ee, 0x38bdf8, 0xa855f7, 0xe879f9, 0xf472b6, 0x2dd4bf, 0xfbbf24, 0x818cf8, 0x34d399];
var CAVE_FLASH_LABEL = ['🔦 불빛 · 보통 · Normal', '🔦 불빛 · 강하게 · Strong', '🔦 불빛 · 끔 · Off'];
var CAVE_VIEW_LABEL = ['👁 3인칭 · 3rd Person', '👁 1인칭 · 1st Person'];   /* 👁 (?v=189) 단추에 '누르면 바뀔 시점'을 적는다 */

var CAVE_SAVE = { loaded: false, day: '', chest: [false, false, false], exit: false, clears: 0, bestSteps: 0, seal: [false, false], guard: false };

var CAVE = {
  open: false, built: false, bound: false, frames: 0, seq: 0,
  ymd: '', seed: 0, S: null,
  start: { r: 0, c: 0 }, exit: { r: 0, c: 0, dir: { dx: 0, dz: 1 } }, exitPos: { x: 0, z: 0, yaw: 0 },
  switches: [], chests: [],
  player: { x: 0, z: 0, yaw: 0, pitch: 0.04 },
  visited: {}, visitedN: 0, steps: 0, walked: 0, bob: 0,
  flash: 0, doorOpen: false, doorT: 0, won: false, switchesOn: 0, chestsOpened: 0,
  stick: { x: 0, y: 0, on: false, id: null, cx: 0, cy: 0 }, keys: {}, drag: null,
  near: null, actKey: '', hintUntil: 0, statsKey: '', miniDirty: true, miniLast: -1,
  lowFx: false,
  scene: null, camera: null, renderer: null, spot: null, p1: null, p2: null, cone: null, dust: null, dustBase: null, dustN: 0,
  rockTex: null, floorTex: null, haloTex: null, beamTex: null, portalTex: null, portalCtx: null, portalLast: -9,
  portalMat: null, bars: [], exitBeam: null, exitHalo: null, exitGroup: null,
  haloPts: null, haloMat: null, crystalMesh: null, crystalCount: 0, clusterCount: 0,
  lights: [], startRing: null, t0: 0, elapsed: 0,
  seals: [], guardian: null, path: [], fx: [], frags: [], slashCd: 0, shakeT: 0, shakeAmp: 0, sealOcta: null, sealTex: null, sealCount: 0, slashes: 0, lastSlash: null,
  el: {}, miniCtx: null,
  view: 0, av: null, walk: 0, avSpeed: 0, avPrevX: null, avPrevZ: null, maxFx: 3, camClamped: false, lastPurge: null,
  sparkles: [], lastTap: null, ray: null, rayNdc: null, ac: null, crystalData: null, gemToastAt: -9
};

/* ── 브리지 헬퍼 (메인 스코프 window.__G 의 getter) ─────────────────────── */
function caveBridge() { return (typeof window !== 'undefined' && window.__G) ? window.__G : {}; }
function caveToast(msg, ms) { try { var g = caveBridge(); if (g.toast) g.toast(msg, ms || 2600); } catch (e) {} }
function caveReward(amt, why) { try { var g = caveBridge(); if (g.dkdReward) return g.dkdReward(amt, why, true); } catch (e) {} return 0; }
function caveQuest(kind) { try { var g = caveBridge(); if (g.questEvent) return g.questEvent(kind); } catch (e) {} return false; }
function caveToday() {
  try { var g = caveBridge(); if (g.trKstDate) return g.trKstDate(); } catch (e) {}
  try {
    var n = new Date(), k = new Date(n.getTime() + (n.getTimezoneOffset() + 540) * 60000);
    return k.getFullYear() + '-' + ('0' + (k.getMonth() + 1)).slice(-2) + '-' + ('0' + k.getDate()).slice(-2);
  } catch (e2) { return '2027-01-01'; }
}
function caveLowFxRead() {
  try {
    var v = localStorage.getItem('dokdo_low_fx');
    if (v === '1') return true;
    if (v === '0') return false;
  } catch (e) {}
  try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e2) { return false; }
}
function caveRnd(seed) {
  var a = (seed >>> 0) || 1;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function caveSeedFromYmd(ymd) {
  var s = String(ymd || '2027-01-01'), h = 2166136261;
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) || 101;
}
function caveR2(v) { return Math.round(v * 100) / 100; }
function caveLin(c, hex) { c.setHex(hex); if (c.convertSRGBToLinear) c.convertSRGBToLinear(); return c; }
function caveHexLin(hex) { return caveLin(new THREE.Color(), hex); }
function caveGxX(gx) { return (gx - CAVE_N) * CAVE_U; }
function caveGzZ(gz) { return (gz - CAVE_N) * CAVE_U; }
function caveCellX(c) { return caveGxX(2 * c + 1); }
function caveCellZ(r) { return caveGzZ(2 * r + 1); }
function caveCellOf(x, z) {
  var gx = Math.round(x / CAVE_U + CAVE_N), gz = Math.round(z / CAVE_U + CAVE_N);
  if (gx < 1 || gz < 1 || gx > 2 * CAVE_N - 1 || gz > 2 * CAVE_N - 1) return null;
  if ((gx % 2) !== 1 || (gz % 2) !== 1) return null;
  return { r: (gz - 1) / 2, c: (gx - 1) / 2 };
}

/* ══════════════════════════════════════════════════════════════════════════
   미로 생성 · 배치 · BFS 검증
   ══════════════════════════════════════════════════════════════════════════ */
function caveCarve(seed) {
  var N = CAVE_N, rnd = caveRnd(seed), gz, gx, r, c, i;
  var S = [];
  for (gz = 0; gz < 2 * N + 1; gz++) { S.push([]); for (gx = 0; gx < 2 * N + 1; gx++) S[gz].push(1); }
  var vis = [];
  for (r = 0; r < N; r++) { vis.push([]); for (c = 0; c < N; c++) vis[r].push(false); }
  var stack = [{ r: 0, c: 0 }];
  vis[0][0] = true; S[1][1] = 0;
  while (stack.length) {
    var cur = stack[stack.length - 1], nb = [];
    if (cur.r > 0 && !vis[cur.r - 1][cur.c]) nb.push({ r: cur.r - 1, c: cur.c, dr: -1, dc: 0 });
    if (cur.r < N - 1 && !vis[cur.r + 1][cur.c]) nb.push({ r: cur.r + 1, c: cur.c, dr: 1, dc: 0 });
    if (cur.c > 0 && !vis[cur.r][cur.c - 1]) nb.push({ r: cur.r, c: cur.c - 1, dr: 0, dc: -1 });
    if (cur.c < N - 1 && !vis[cur.r][cur.c + 1]) nb.push({ r: cur.r, c: cur.c + 1, dr: 0, dc: 1 });
    if (!nb.length) { stack.pop(); continue; }
    /* 살짝 직진 편향 — 너무 잘게 꺾이지 않는 긴 회랑이 섞이게 */
    var pick = nb[Math.floor(rnd() * nb.length)];
    if (nb.length > 1 && rnd() < 0.24) {
      for (i = 0; i < nb.length; i++) if (nb[i].dr === cur.lr && nb[i].dc === cur.lc) { pick = nb[i]; break; }
    }
    vis[pick.r][pick.c] = true;
    S[2 * pick.r + 1][2 * pick.c + 1] = 0;
    S[2 * cur.r + 1 + pick.dr][2 * cur.c + 1 + pick.dc] = 0;
    stack.push({ r: pick.r, c: pick.c, lr: pick.dr, lc: pick.dc });
  }
  return S;
}
function caveCellNeighbors(S, r, c) {
  var out = [], N = CAVE_N;
  if (c + 1 < N && S[2 * r + 1][2 * c + 2] === 0) out.push({ r: r, c: c + 1, dx: 1, dz: 0 });
  if (c - 1 >= 0 && S[2 * r + 1][2 * c] === 0) out.push({ r: r, c: c - 1, dx: -1, dz: 0 });
  if (r + 1 < N && S[2 * r + 2][2 * c + 1] === 0) out.push({ r: r + 1, c: c, dx: 0, dz: 1 });
  if (r - 1 >= 0 && S[2 * r][2 * c + 1] === 0) out.push({ r: r - 1, c: c, dx: 0, dz: -1 });
  return out;
}
function caveBfs(S, sr, sc) {
  var N = CAVE_N, dist = [], r, c;
  for (r = 0; r < N; r++) { dist.push([]); for (c = 0; c < N; c++) dist[r].push(-1); }
  var q = [{ r: sr, c: sc }], order = q;
  dist[sr][sc] = 0;
  for (var qi = 0; qi < q.length; qi++) {
    var cur = q[qi], nb = caveCellNeighbors(S, cur.r, cur.c);
    for (var i = 0; i < nb.length; i++) {
      if (dist[nb[i].r][nb[i].c] < 0) { dist[nb[i].r][nb[i].c] = dist[cur.r][cur.c] + 1; q.push({ r: nb[i].r, c: nb[i].c }); }
    }
  }
  return { dist: dist, order: order };
}
/* 시작 → 스위치 3 · 보물상자 3 · 출구 배치 — 모두 서로 다른 칸, BFS 로 100% 도달 보장 */
function cavePlan(S, seed) {
  var N = CAVE_N, r, c, i;
  var bfs = caveBfs(S, 0, 0), dist = bfs.dist, order = bfs.order, maxD = 0;
  for (i = 0; i < order.length; i++) { var d0 = dist[order[i].r][order[i].c]; if (d0 > maxD) maxD = d0; }
  var chosen = { '0,0': 1 };
  /* 출구 — 가장 먼 칸(동률이면 BFS 후순위) */
  var exit = { r: 0, c: 0 }, exitD = -1;
  for (i = 0; i < order.length; i++) {
    var cell = order[i], d = dist[cell.r][cell.c];
    if (d >= exitD) { exitD = d; exit = { r: cell.r, c: cell.c }; }
  }
  chosen[exit.r + ',' + exit.c] = 1;
  /* 출구가 바라볼 이웃(들어오는 방향) — 열린 이웃 중 아무 하나(가장 먼 쪽 = 부모) */
  var exitNb = caveCellNeighbors(S, exit.r, exit.c);
  var exitDir = exitNb.length ? { dx: exitNb[0].dx, dz: exitNb[0].dz } : { dx: 0, dz: 1 };
  /* 막다른 길 목록 (deg 1) */
  var dead = [];
  for (i = 0; i < order.length; i++) {
    var cc = order[i], dd = dist[cc.r][cc.c], deg = caveCellNeighbors(S, cc.r, cc.c).length;
    if (deg === 1 && dd >= 4 && !chosen[cc.r + ',' + cc.c]) dead.push({ r: cc.r, c: cc.c, d: dd });
  }
  var rnd = caveRnd((seed ^ 0x5bd1e995) >>> 0);
  function pick(target, list, minD) {
    var best = null, bd = 1e9;
    for (var j = 0; j < list.length; j++) {
      var it = list[j], k = it.r + ',' + it.c;
      if (chosen[k] || dist[it.r][it.c] < (minD || 0)) continue;
      var score = Math.abs(it.d - target) + rnd() * 1.2;
      if (score < bd) { bd = score; best = it; }
    }
    return best;
  }
  /* 고대 물개 스위치 3개 — 거리 3구간(초반·중반·후반)에 고르게 */
  var swTargets = [maxD * 0.30, maxD * 0.56, maxD * 0.80], swList = [];
  for (i = 0; i < swTargets.length; i++) {
    var sp = pick(swTargets[i], dead, 3);
    if (!sp) { /* 막다른 길이 모자라면 전체 칸에서 */
      var all = [];
      for (var oi = 0; oi < order.length; oi++) all.push({ r: order[oi].r, c: order[oi].c, d: dist[order[oi].r][order[oi].c] });
      sp = pick(swTargets[i], all, 3);
    }
    if (sp) { chosen[sp.r + ',' + sp.c] = 1; swList.push({ r: sp.r, c: sp.c, d: dist[sp.r][sp.c] }); }
  }
  /* 숨겨진 보물상자 3개 — 남은 막다른 길에서 거리 순으로 3개(고르게) */
  var chestList = [];
  var rest = [];
  for (i = 0; i < dead.length; i++) if (!chosen[dead[i].r + ',' + dead[i].c]) rest.push(dead[i]);
  rest.sort(function (a, b) { return a.d - b.d || (a.r - b.r) || (a.c - b.c); });
  if (rest.length >= 3) {
    chestList.push(rest[Math.floor((rest.length - 1) * 0.15)], rest[Math.floor((rest.length - 1) * 0.52)], rest[rest.length - 1]);
  } else {
    for (i = 0; i < rest.length; i++) chestList.push(rest[i]);
  }
  if (chestList.length < 3) {
    var all2 = [];
    for (i = 0; i < order.length; i++) all2.push({ r: order[i].r, c: order[i].c, d: dist[order[i].r][order[i].c] });
    var ct = [maxD * 0.45, maxD * 0.70, maxD * 0.95];
    for (i = 0; chestList.length < 3 && i < ct.length; i++) {
      var cp = pick(ct[i], all2, 3);
      if (cp) { chosen[cp.r + ',' + cp.c] = 1; chestList.push({ r: cp.r, c: cp.c, d: dist[cp.r][cp.c] }); }
    }
  }
  /* 중복 방지(안전) — 다시 고른 칸 표시 */
  for (i = 0; i < chestList.length; i++) chosen[chestList[i].r + ',' + chestList[i].c] = 1;
  return { start: { r: 0, c: 0 }, exit: exit, exitD: exitD, exitDir: exitDir, switches: swList.slice(0, 3), chests: chestList.slice(0, 3), maxD: maxD, dist: dist };
}
function caveBfsCheck(S, plan) {
  var N = CAVE_N, bfs = caveBfs(S, plan.start.r, plan.start.c), reach = 0, r, c;
  for (r = 0; r < N; r++) for (c = 0; c < N; c++) if (bfs.dist[r][c] >= 0) reach++;
  var targets = [], okAll = true, i;
  for (i = 0; i < plan.switches.length; i++) { var s = plan.switches[i], sd = bfs.dist[s.r][s.c]; targets.push({ kind: 'switch', r: s.r, c: s.c, dist: sd }); if (sd < 0) okAll = false; }
  for (i = 0; i < plan.chests.length; i++) { var ch = plan.chests[i], cd = bfs.dist[ch.r][ch.c]; targets.push({ kind: 'chest', r: ch.r, c: ch.c, dist: cd }); if (cd < 0) okAll = false; }
  var ed = bfs.dist[plan.exit.r][plan.exit.c]; targets.push({ kind: 'exit', r: plan.exit.r, c: plan.exit.c, dist: ed }); if (ed < 0) okAll = false;
  return { n: N * N, reachable: reach, connected: reach === N * N, allTargetsReachable: okAll && reach === N * N, targets: targets, sweeps: plan.switches.length === 3 && plan.chests.length === 3, seed: CAVE.seed, ymd: CAVE.ymd };
}

/* ══════════════════════════════════════════════════════════════════════════
   💠 (?v=188) 수정 장벽 · 거대 수호 수정 배치 계획 — 출구로 가는 BFS 최단 경로 위
   · 수정 장벽 2곳: 경로 34% · 70% 지점의 복도 입구(칸 사이 문턱) 중앙 — 길을 막는다
   · 거대 수호 수정 1개: 출구 바로 앞 칸(path[L-2])에서 진행 방향의 수직으로 0.62m 비켜 — 통로는 막지 않는다
   · 미로 데이터(S)는 건드리지 않으므로 121/121 연결·스위치 3·상자 3·출구는 그대로다.
   ══════════════════════════════════════════════════════════════════════════ */
function cavePath(S, sr, sc, er, ec) {
  var prev = {}, seen = {}, q = [{ r: sr, c: sc }]; seen[sr + ',' + sc] = 1;
  for (var qi = 0; qi < q.length; qi++) {
    var cur = q[qi];
    if (cur.r === er && cur.c === ec) break;
    var nb = caveCellNeighbors(S, cur.r, cur.c);
    for (var i = 0; i < nb.length; i++) {
      var k = nb[i].r + ',' + nb[i].c;
      if (seen[k]) continue;
      seen[k] = 1; prev[k] = cur.r + ',' + cur.c; q.push({ r: nb[i].r, c: nb[i].c });
    }
  }
  var out = [], k2 = er + ',' + ec, guard = 0;
  while (k2 && guard++ < 400) { var p = k2.split(','); out.push({ r: +p[0], c: +p[1] }); k2 = prev[k2]; }
  out.reverse();
  return out;
}
function cavePlanCrystals(S, plan) {
  var path = cavePath(S, plan.start.r, plan.start.c, plan.exit.r, plan.exit.c);
  var L = path.length, seals = [], guardian = null, i;
  function edgeAt(idx) {
    var a = path[idx], b = path[idx + 1];
    var ax = caveCellX(a.c), az = caveCellZ(a.r), bx = caveCellX(b.c), bz = caveCellZ(b.r);
    return { idx: idx, a: a, b: b, x: (ax + bx) / 2, z: (az + bz) / 2,
      dx: Math.sign(b.c - a.c), dz: Math.sign(b.r - a.r), yaw: Math.atan2(b.c - a.c, b.r - a.r) };
  }
  if (L >= 6) {
    var i1 = Math.max(1, Math.round((L - 1) * 0.34));
    var i2 = Math.round((L - 1) * 0.70);
    if (i2 <= i1) i2 = Math.min(L - 2, i1 + 2);
    if (i2 >= L - 1) i2 = L - 2;
    if (i2 <= i1) i2 = i1 + 1;
    if (i1 >= 1 && i1 <= L - 2) seals.push(edgeAt(i1));
    if (i2 >= 1 && i2 <= L - 2 && i2 !== i1) seals.push(edgeAt(i2));
  } else if (L >= 3) {
    seals.push(edgeAt(1));
  }
  if (L >= 2) {
    var gi = L - 2, gc = path[gi], nx = path[gi + 1];
    var gx = caveCellX(gc.c), gz = caveCellZ(gc.r);
    var ddx = Math.sign(nx.c - gc.c), ddz = Math.sign(nx.r - gc.r);
    var px = ddz, pz = -ddx;                      /* 진행 방향의 오른편 */
    guardian = { r: gc.r, c: gc.c, cellX: gx, cellZ: gz, x: gx + px * 0.62, z: gz + pz * 0.62 };
  } else {
    guardian = { r: plan.exit.r, c: plan.exit.c, cellX: caveCellX(plan.exit.c), cellZ: caveCellZ(plan.exit.r),
      x: caveCellX(plan.exit.c) + 0.62, z: caveCellZ(plan.exit.r) };
  }
  return { path: path, seals: seals, guardian: guardian };
}
/* 봉인 마법 평면 텍스처 — 다이아몬드 문양 + 수직 광선 */
function caveSealTex() {
  return caveCanvasTex(128, 160, function (c, w, h) {
    c.clearRect(0, 0, w, h);
    /* 배경을 꽉 채우는 발광 없이 — 얄은 문양선 + 광선만 또렷하게(벽에 바짝 붙어도 하얗게 날리지 않게) */
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(w / 2, 14); c.lineTo(w - 14, h / 2); c.lineTo(w / 2, h - 14); c.lineTo(14, h / 2); c.closePath(); c.stroke();
    c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(w / 2, 30); c.lineTo(w - 30, h / 2); c.lineTo(w / 2, h - 30); c.lineTo(30, h / 2); c.closePath(); c.stroke();
    for (var i = 0; i < 5; i++) {
      var x = 18 + i * (w - 36) / 4;
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h);
      c.strokeStyle = 'rgba(255,255,255,' + (0.10 + 0.07 * (i % 2)) + ')'; c.lineWidth = 1.0; c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.arc(w / 2, h / 2, 6, 0, 6.29); c.fill();
    for (var k = 0; k < 6; k++) {
      var a = k * Math.PI / 3;
      c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * 9, h / 2 + Math.sin(a) * 9); c.lineTo(w / 2 + Math.cos(a) * 22, h / 2 + Math.sin(a) * 22);
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.8; c.stroke();
    }
  });
}

/* ══════════════════════════════════════════════════════════════════════════
   저장 — localStorage 'dokdo_cave_maze_v1'
   · chest[0..2] · exit : KST 날짜가 바뀌면 오늘 몫만 초기화(1일 1회 중복 방지)
   · clears · bestSteps : 영구 기록
   ══════════════════════════════════════════════════════════════════════════ */
function caveSaveLoad() {
  var today = caveToday(), d = null;
  try { d = JSON.parse(localStorage.getItem(CAVE_KEY) || '{}'); } catch (e) { d = null; }
  if (!d || typeof d !== 'object') d = {};
  var ch = (d.chest && typeof d.chest === 'object') ? d.chest : {};
  var sl = (d.seal && typeof d.seal === 'object') ? d.seal : {};
  CAVE_SAVE.day = typeof d.day === 'string' ? d.day : '';
  CAVE_SAVE.chest = [!!(ch[0] || ch['0']), !!(ch[1] || ch['1']), !!(ch[2] || ch['2'])];
  CAVE_SAVE.seal = [!!(sl[0] || sl['0']), !!(sl[1] || sl['1'])];
  CAVE_SAVE.guard = !!d.guard;
  CAVE_SAVE.exit = !!d.exit;
  CAVE_SAVE.clears = Math.max(0, Math.floor(+d.clears || 0));
  CAVE_SAVE.bestSteps = Math.max(0, Math.floor(+d.bestSteps || 0));
  CAVE_SAVE.loaded = true;
  if (CAVE_SAVE.day !== today) {
    CAVE_SAVE.day = today; CAVE_SAVE.chest = [false, false, false]; CAVE_SAVE.exit = false;
    CAVE_SAVE.seal = [false, false]; CAVE_SAVE.guard = false;
    caveSaveWrite();
  }
  return CAVE_SAVE;
}
function caveSaveWrite() {
  try {
    localStorage.setItem(CAVE_KEY, JSON.stringify({
      v: 1, day: CAVE_SAVE.day, chest: [!!CAVE_SAVE.chest[0], !!CAVE_SAVE.chest[1], !!CAVE_SAVE.chest[2]],
      seal: [!!CAVE_SAVE.seal[0], !!CAVE_SAVE.seal[1]], guard: !!CAVE_SAVE.guard,
      exit: !!CAVE_SAVE.exit, clears: CAVE_SAVE.clears, bestSteps: CAVE_SAVE.bestSteps
    }));
  } catch (e) {}
}
function caveChestClaimedN() {
  var n = 0;
  for (var i = 0; i < 3; i++) if (CAVE_SAVE.chest[i]) n++;
  return n;
}

/* ══════════════════════════════════════════════════════════════════════════
   절차 텍스처 (한 번만 생성 · 저비용 256px)
   ══════════════════════════════════════════════════════════════════════════ */
function caveCanvasTex(w, h, draw) {
  var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  var c = cv.getContext('2d'); draw(c, w, h);
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  try { var g = caveBridge(); tex.anisotropy = Math.min(4, (g && g.maxAniso) || 4); } catch (e) {}
  return tex;
}
function caveRockTex() {
  return caveCanvasTex(256, 256, function (c, w, h) {
    var rnd = caveRnd(90210), i, k, dx, dy;
    c.fillStyle = '#3d4658'; c.fillRect(0, 0, w, h);
    /* 넓은 밝고 어두운 암반 얼룩 — 타일 이음매 없이 3×3 되풀이 */
    for (i = 0; i < 150; i++) {
      var x = rnd() * w, y = rnd() * h, r = 8 + rnd() * 30, a = 0.12 + rnd() * 0.26, light = rnd() < 0.46;
      c.fillStyle = light ? 'rgba(170,192,222,' + a.toFixed(3) + ')' : 'rgba(6,10,20,' + a.toFixed(3) + ')';
      for (dx = -1; dx <= 1; dx++) for (dy = -1; dy <= 1; dy++) {
        c.beginPath(); c.ellipse(x + dx * w, y + dy * h, r, r * (0.40 + rnd() * 0.5), rnd() * 3.14, 0, 6.29); c.fill();
      }
    }
    /* 작은 광물 알갱이 반점 */
    for (i = 0; i < 420; i++) {
      var gx2 = rnd() * w, gy2 = rnd() * h, gr = 1 + rnd() * 2.4;
      c.fillStyle = rnd() < 0.5 ? 'rgba(190,215,240,0.18)' : 'rgba(4,8,16,0.22)';
      c.beginPath(); c.arc(gx2, gy2, gr, 0, 6.29); c.fill();
    }
    /* 지층 줄무늬 */
    for (i = 0; i < 18; i++) {
      var yy = rnd() * h;
      c.strokeStyle = rnd() < 0.5 ? 'rgba(6,10,18,' + (0.22 + rnd() * 0.28).toFixed(3) + ')' : 'rgba(150,175,205,' + (0.10 + rnd() * 0.16).toFixed(3) + ')';
      c.lineWidth = 1.2 + rnd() * 3.0;
      c.beginPath(); c.moveTo(0, yy);
      for (var xx = 16; xx <= w; xx += 16) c.lineTo(xx, yy + Math.sin(xx * 0.05 + i * 1.7) * 7 + (rnd() - 0.5) * 5);
      c.stroke();
    }
    /* 균열 */
    for (i = 0; i < 12; i++) {
      var cx = rnd() * w, cy = rnd() * h, ang = rnd() * 6.28;
      c.strokeStyle = 'rgba(2,4,10,0.72)'; c.lineWidth = 1.6 + rnd() * 1.2; c.beginPath(); c.moveTo(cx, cy);
      for (k = 0; k < 7; k++) { cx += Math.cos(ang + (rnd() - 0.5) * 1.0) * 10; cy += Math.sin(ang + (rnd() - 0.5) * 1.0) * 10; c.lineTo(cx, cy); }
      c.stroke();
    }
    /* 반짝이는 광석 가루 */
    for (i = 0; i < 42; i++) { c.fillStyle = 'rgba(150,235,255,' + (0.35 + rnd() * 0.5).toFixed(2) + ')'; c.fillRect(rnd() * w, rnd() * h, 1.6, 1.6); }
  });
}
function caveFloorTex() {
  return caveCanvasTex(256, 256, function (c, w, h) {
    var rnd = caveRnd(77123), i, dx, dy;
    c.fillStyle = '#262f3e'; c.fillRect(0, 0, w, h);
    for (i = 0; i < 150; i++) {
      var x = rnd() * w, y = rnd() * h, r = 6 + rnd() * 26, a = 0.10 + rnd() * 0.22, light = rnd() < 0.40;
      c.fillStyle = light ? 'rgba(120,165,198,' + a.toFixed(3) + ')' : 'rgba(4,8,16,' + a.toFixed(3) + ')';
      for (dx = -1; dx <= 1; dx++) for (dy = -1; dy <= 1; dy++) {
        c.beginPath(); c.ellipse(x + dx * w, y + dy * h, r, r * 0.55, rnd() * 3.14, 0, 6.29); c.fill();
      }
    }
    /* 젖은 바닥 물결 하이라이트 */
    for (i = 0; i < 30; i++) {
      c.strokeStyle = 'rgba(100,215,240,' + (0.10 + rnd() * 0.16).toFixed(3) + ')'; c.lineWidth = 1 + rnd() * 2;
      var yy = rnd() * h; c.beginPath(); c.moveTo(0, yy);
      for (var xx = 20; xx <= w; xx += 20) c.lineTo(xx, yy + Math.sin(xx * 0.06 + i) * 5);
      c.stroke();
    }
    for (i = 0; i < 26; i++) { c.fillStyle = 'rgba(160,235,255,' + (0.25 + rnd() * 0.35).toFixed(2) + ')'; c.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
  });
}
function caveHaloTex() {
  var t = caveCanvasTex(64, 64, function (c, w, h) {
    var g = c.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.28, 'rgba(255,255,255,0.6)');
    g.addColorStop(0.62, 'rgba(255,255,255,0.16)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  t.encoding = THREE.LinearEncoding || t.encoding;
  return t;
}
function caveBeamTex() {
  var cv = document.createElement('canvas'); cv.width = 8; cv.height = 128;
  var c = cv.getContext('2d');
  var g = c.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.42, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.8, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0.5)');
  c.fillStyle = g; c.fillRect(0, 0, 8, 128);
  var tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.LinearEncoding || tex.encoding; return tex;
}
function caveGlyphTex() {
  return caveCanvasTex(128, 128, function (c, w, h) {
    c.clearRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.globalAlpha = 0.95;
    c.beginPath(); c.arc(0, 0, 46, 0, 6.29); c.stroke();
    c.beginPath(); c.arc(0, 0, 32, 0, 6.29); c.stroke();
    c.save(); c.rotate(0.785); c.strokeRect(-17, -17, 34, 34); c.restore();
    for (var i = 0; i < 8; i++) {
      var a = i * 0.7854; c.beginPath();
      c.moveTo(Math.cos(a) * 32, Math.sin(a) * 32); c.lineTo(Math.cos(a) * 46, Math.sin(a) * 46); c.stroke();
    }
    c.beginPath(); c.arc(0, 0, 9, 0, 6.29); c.fillStyle = '#ffffff'; c.fill();
  });
}

/* ══════════════════════════════════════════════════════════════════════════
   절차 3D 씬
   ══════════════════════════════════════════════════════════════════════════ */
function caveDisposeScene() {
  /* 👁 (?v=189) 빌려온 내 아바타는 씬을 버리기 전에 원래 자리로 복원 */
  try { caveAvatarRestore(); } catch (eAvD) {}
  /* 👆 (?v=189) 보석 반짝임 파티클 정리 */
  try { for (var sp0 = 0; sp0 < CAVE.sparkles.length; sp0++) caveRemoveSparkle(CAVE.sparkles[sp0]); CAVE.sparkles = []; } catch (eSpD) {}
  /* 💠 ⚔️ (?v=188) 검기 FX(메인과 공유하는 지오메트리·텍스처)는 먼저 정리하고, 공유 표식이 붙은 오브젝트는 traverse dispose 에서 건너뛴다 */
  var tools = caveSlashTools(), i;
  for (i = 0; i < CAVE.fx.length; i++) { try { if (tools && tools.dispose) tools.dispose(CAVE.fx[i].u); } catch (eF) {} }
  CAVE.fx = [];
  for (i = 0; i < CAVE.frags.length; i++) { try { CAVE.frags[i].mat.dispose(); } catch (eG) {} }
  CAVE.frags = [];
  CAVE.seals = []; CAVE.guardian = null; CAVE.sealOcta = null; CAVE.path = []; CAVE.slashCd = 0; CAVE.shakeT = 0;
  try {
    if (CAVE.scene) {
      CAVE.scene.traverse(function (o) {
        if (o.userData && o.userData.sharedFx) return;
        if (o.geometry && o.geometry.dispose) { try { o.geometry.dispose(); } catch (e) {} }
        if (o.material) {
          var ms = Array.isArray(o.material) ? o.material : [o.material];
          for (var i = 0; i < ms.length; i++) {
            var m = ms[i];
            if (!m) continue;
            for (var k in m) { if (m[k] && m[k].isTexture) { try { m[k].dispose(); } catch (e2) {} } }
            try { if (m.dispose) m.dispose(); } catch (e3) {}
          }
        }
      });
    }
  } catch (e) {}
  CAVE.scene = null; CAVE.camera = null; CAVE.spot = null; CAVE.p1 = null; CAVE.p2 = null;
  CAVE.cone = null; CAVE.dust = null; CAVE.dustBase = null; CAVE.dustN = 0;
  CAVE.haloPts = null; CAVE.haloMat = null; CAVE.floorPts = null; CAVE.crystalMesh = null;
  CAVE.lights = []; CAVE.bars = []; CAVE.exitBeam = null; CAVE.exitHalo = null; CAVE.exitGroup = null;
  CAVE.portalMat = null; CAVE.portalTex = null; CAVE.portalCtx = null; CAVE.rockTex = null; CAVE.floorTex = null; CAVE.exitRune = null;
  CAVE.haloTex = null; CAVE.beamTex = null; CAVE.startRing = null; CAVE.sealTex = null; CAVE.inMap = null;
  CAVE.built = false;
}

function caveMainRenderer() {
  /* 본관 THREE.WebGLRenderer 를 그대로 쓴다(별도 WebGL 컨텍스트 0 → 모바일 GPU·컨텍스트 한도 안전).
     동굴이 열려 있는 동안 본관 animate 는 caveMazeFrame() 이 화면을 맡아 본관 씬은 렌더하지 않는다. */
  try { var g = caveBridge(); return (g.state && g.state.renderer) ? g.state.renderer : null; } catch (e) { return null; }
}
function caveBuildScene() {
  if (CAVE.built) return;
  var THREE = window.THREE;
  if (!THREE) return;
  CAVE.lowFx = caveLowFxRead();
  CAVE.ymd = caveToday();
  CAVE.seed = caveSeedFromYmd(CAVE.ymd);
  CAVE.S = caveCarve(CAVE.seed);
  var plan = cavePlan(CAVE.S, CAVE.seed);
  CAVE.plan = plan;
  CAVE.start = { r: plan.start.r, c: plan.start.c };
  CAVE.exit = { r: plan.exit.r, c: plan.exit.c, dir: plan.exitDir };
  CAVE.switches = []; CAVE.chests = [];

  var N = CAVE_N, S = CAVE.S, gx, gz, r, c, i;
  var renderer = caveMainRenderer();
  if (!renderer) return;
  CAVE.renderer = renderer;

  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x02050c, CAVE.lowFx ? 0.060 : 0.043);
  CAVE.scene = scene;
  var camera = new THREE.PerspectiveCamera(74, 1, 0.05, 70);
  camera.rotation.order = 'YXZ';
  CAVE.camera = camera;
  scene.add(camera);

  scene.add(new THREE.AmbientLight(caveHexLin(0x4a6288), CAVE.lowFx ? 9.5 : 8.0));

  /* 손전등(횃불) — 카메라에 붙은 원뿔형 스포트라이트 */
  var spot = new THREE.SpotLight(caveHexLin(0xffe0b8), 3.4, 28, 0.62, 0.76, 1.0);
  spot.position.set(0.14, -0.10, 0.05);
  spot.target.position.set(0, -0.30, -1);
  camera.add(spot); camera.add(spot.target);
  CAVE.spot = spot;

  /* 팔레트 빛을 내는 다이내믹 포인트 라이트 2개 — 매 프레임 가장 가까운 발광체로 재배치(발광체 수만큼 라이트를 늘리지 않는다) */
  var p1 = new THREE.PointLight(caveHexLin(0x22d3ee), 0, 8, 1.6); scene.add(p1); CAVE.p1 = p1;
  var p2 = new THREE.PointLight(caveHexLin(0xa855f7), 0, 8, 1.6); scene.add(p2); CAVE.p2 = p2;

  /* 텍스처 */
  CAVE.rockTex = caveRockTex(); CAVE.rockTex.wrapS = CAVE.rockTex.wrapT = THREE.RepeatWrapping; CAVE.rockTex.repeat.set(1.5, 1.25);
  CAVE.floorTex = caveFloorTex(); CAVE.floorTex.wrapS = CAVE.floorTex.wrapT = THREE.RepeatWrapping; CAVE.floorTex.repeat.set(11, 11);
  CAVE.haloTex = caveHaloTex();
  CAVE.beamTex = caveBeamTex();
  var glyphTex = caveGlyphTex();

  /* 바닥 · 천장 */
  var span = (2 * N + 1) * CAVE_U;
  var floor = new THREE.Mesh(new THREE.PlaneGeometry(span, span), new THREE.MeshPhongMaterial({ map: CAVE.floorTex, color: 0x7c8ea8, shininess: 8, specular: 0x1b2534 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0; scene.add(floor);
  var ceil = new THREE.Mesh(new THREE.PlaneGeometry(span, span), new THREE.MeshPhongMaterial({ map: CAVE.rockTex, color: 0x4f5b72, shininess: 2, specular: 0x0b0f16 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.y = CAVE_H; scene.add(ceil);

  /* 벽 — 단단한 격자 칸을 InstancedMesh 하나로(드로우콜 1) */
  var solids = [];
  for (gz = 0; gz < 2 * N + 1; gz++) for (gx = 0; gx < 2 * N + 1; gx++) if (S[gz][gx] === 1) solids.push([gx, gz]);
  var wallMat = new THREE.MeshPhongMaterial({ map: CAVE.rockTex, color: 0x9aa9c2, shininess: 4, specular: 0x121a26 });
  var wallMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), wallMat, solids.length);
  var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eul = new THREE.Euler(), vp = new THREE.Vector3(), vs = new THREE.Vector3();
  var col = new THREE.Color();
  for (i = 0; i < solids.length; i++) {
    gx = solids[i][0]; gz = solids[i][1];
    var hx = (gx % 2 === 0) ? CAVE_T : CAVE_P;
    var hz = (gz % 2 === 0) ? CAVE_T : CAVE_P;
    vp.set(caveGxX(gx), CAVE_H / 2, caveGzZ(gz));
    vs.set(hx, CAVE_H, hz);
    m4.compose(vp, q.identity(), vs);
    wallMesh.setMatrixAt(i, m4);
    /* 미세한 밝기 차이 — 반복 티를 줄인다 */
    var vsh = 0.80 + ((gx * 7 + gz * 13) % 5) * 0.05;
    col.setRGB(vsh * 0.95, vsh * 0.98, vsh * 1.04);
    if (wallMesh.setColorAt) wallMesh.setColorAt(i, col);
  }
  wallMesh.instanceMatrix.needsUpdate = true;
  if (wallMesh.instanceColor) wallMesh.instanceColor.needsUpdate = true;
  scene.add(wallMesh); CAVE.wallMesh = wallMesh;

  /* 야광 광석·무지개 수정 클러스터 — 벽면에 박힌 InstancedMesh + 가산(Additive) 빛무리 Points */
  var objCells = {};
  objCells[(2 * CAVE.start.r + 1) + ',' + (2 * CAVE.start.c + 1)] = 1;
  objCells[(2 * CAVE.exit.r + 1) + ',' + (2 * CAVE.exit.c + 1)] = 1;
  for (i = 0; i < plan.switches.length; i++) objCells[(2 * plan.switches[i].r + 1) + ',' + (2 * plan.switches[i].c + 1)] = 1;
  for (i = 0; i < plan.chests.length; i++) objCells[(2 * plan.chests[i].r + 1) + ',' + (2 * plan.chests[i].c + 1)] = 1;
  var rnd = caveRnd((CAVE.seed ^ 0x2545f491) >>> 0);
  var crystals = [], halos = [];
  function addCluster(wx, wz, nx, nz) { /* (nx,nz) = 벽에서 복도 쪽으로 나오는 법선 */
    var cnt = CAVE.lowFx ? 2 : (2 + Math.floor(rnd() * 3));
    var rainbow = rnd() < 0.30;
    var baseC = CAVE_PAL[Math.floor(rnd() * CAVE_PAL.length)];
    var px = wx + nx * (CAVE_T / 2 + 0.10), pz = wz + nz * (CAVE_T / 2 + 0.10);
    var tx = nz, tz = -nx;      /* 벽을 따라 흐르는 축 */
    for (var k = 0; k < cnt; k++) {
      var off = (k - (cnt - 1) / 2) * 0.26 + (rnd() - 0.5) * 0.12;
      var along = off, out = (rnd() - 0.5) * 0.14;
      var w = 0.085 + rnd() * 0.08, hh = 0.20 + rnd() * 0.26;
      var cl = rainbow ? CAVE_PAL[(Math.floor(rnd() * CAVE_PAL.length))] : baseC;
      if (rnd() < 0.35) cl = CAVE_PAL[(Math.floor(rnd() * CAVE_PAL.length))];
      crystals.push({
        x: px + tx * along + nx * out, y: hh * 0.84, z: pz + tz * along + nz * out,
        sx: w, sy: hh, sz: w, ry: rnd() * 6.28, rx: (rnd() - 0.5) * 0.5 + nx * 0.18, rz: (rnd() - 0.5) * 0.5 - nz * 0.18, color: cl
      });
    }
    halos.push({ x: px, y: 0.62, z: pz, color: baseC, s: 1.0 });
    CAVE.lights.push({ x: px, y: 0.8, z: pz, color: baseC, strength: 0.80 });
    CAVE.clusterCount++;
  }
  for (gz = 0; gz < 2 * N + 1; gz++) {
    for (gx = 0; gx < 2 * N + 1; gx++) {
      if (S[gz][gx] !== 1) continue;
      if (gx % 2 === 0 && gz % 2 === 0) continue;      /* 기둥 칸은 제외 */
      var isV = (gx % 2 === 0);                        /* 세로 벽(좌우에 복도) / 가로 벽(위아래에 복도) */
      var sides = [];
      if (isV) {
        if (gx - 1 >= 0 && S[gz][gx - 1] === 0 && objCells[(gx - 1) + ',' + gz] !== 1) sides.push({ nx: -1, nz: 0 });
        if (gx + 1 <= 2 * N && S[gz][gx + 1] === 0 && objCells[(gx + 1) + ',' + gz] !== 1) sides.push({ nx: 1, nz: 0 });
      } else {
        if (gz - 1 >= 0 && S[gz - 1][gx] === 0 && objCells[gx + ',' + (gz - 1)] !== 1) sides.push({ nx: 0, nz: -1 });
        if (gz + 1 <= 2 * N && S[gz + 1][gx] === 0 && objCells[gx + ',' + (gz + 1)] !== 1) sides.push({ nx: 0, nz: 1 });
      }
      if (!sides.length) continue;
      var chance = CAVE.lowFx ? 0.32 : 0.62;
      if (rnd() > chance) continue;
      var sideD = sides[Math.floor(rnd() * sides.length)];
      addCluster(caveGxX(gx), caveGzZ(gz), sideD.nx, sideD.nz);
    }
  }
  /* 수정 인스턴스 */
  var octa = new THREE.OctahedronGeometry(1, 0);
  /* 면마다 밝기를 달리한 버텍스 컬러 — 값싼 기본 재질에서도 보석처럼 각진 면이 살아난다 */
  (function () {
    var posA = octa.attributes.position, nn = posA.count, cols = new Float32Array(nn * 3);
    var shade = [1.0, 0.80, 0.65, 0.92, 0.74, 1.0, 0.60, 0.86, 0.7, 0.95, 0.68, 0.82];
    for (var f = 0; f < nn; f += 3) {
      var cy = (posA.getY(f) + posA.getY(f + 1) + posA.getY(f + 2)) / 3;
      var b0 = shade[(f / 3) % shade.length] * (cy > 0.1 ? 1.10 : 0.82);
      for (var k2 = 0; k2 < 3; k2++) { cols[(f + k2) * 3] = b0; cols[(f + k2) * 3 + 1] = b0; cols[(f + k2) * 3 + 2] = b0; }
    }
    octa.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  })();
  var crMat = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, toneMapped: false });
  var crMesh = new THREE.InstancedMesh(octa, crMat, crystals.length);
  for (i = 0; i < crystals.length; i++) {
    var cr = crystals[i];
    eul.set(cr.rx, cr.ry, cr.rz); q.setFromEuler(eul);
    vp.set(cr.x, cr.y, cr.z); vs.set(cr.sx, cr.sy, cr.sz);
    m4.compose(vp, q, vs);
    crMesh.setMatrixAt(i, m4);
    caveLin(col, cr.color);
    if (crMesh.setColorAt) crMesh.setColorAt(i, col);
  }
  crMesh.instanceMatrix.needsUpdate = true;
  if (crMesh.instanceColor) crMesh.instanceColor.needsUpdate = true;
  scene.add(crMesh); CAVE.crystalMesh = crMesh; CAVE.crystalCount = crystals.length; CAVE.crystalData = crystals;   /* 👆 (?v=189) 터치 반짝임용 */

  /* 빛무리(가산 Points) — 모든 수정 halo 를 1 드로우콜로 */
  var hg = new THREE.BufferGeometry();
  var hpos = new Float32Array(halos.length * 3), hcol = new Float32Array(halos.length * 3);
  var tmpC = new THREE.Color();
  for (i = 0; i < halos.length; i++) {
    hpos[i * 3] = halos[i].x; hpos[i * 3 + 1] = halos[i].y; hpos[i * 3 + 2] = halos[i].z;
    caveLin(tmpC, halos[i].color);
    hcol[i * 3] = tmpC.r; hcol[i * 3 + 1] = tmpC.g; hcol[i * 3 + 2] = tmpC.b;
  }
  hg.setAttribute('position', new THREE.BufferAttribute(hpos, 3));
  hg.setAttribute('color', new THREE.BufferAttribute(hcol, 3));
  var hm = new THREE.PointsMaterial({ size: 0.95, map: CAVE.haloTex, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, sizeAttenuation: true, toneMapped: false });
  var hp = new THREE.Points(hg, hm);
  hp.renderOrder = 3;
  scene.add(hp); CAVE.haloPts = hp; CAVE.haloMat = hm;
  /* 바닥에 번지는 수정빛(가산 · 한 드로우콜) */
  var fpos = new Float32Array(halos.length * 3);
  for (i = 0; i < halos.length; i++) { fpos[i * 3] = halos[i].x; fpos[i * 3 + 1] = 0.055; fpos[i * 3 + 2] = halos[i].z; }
  var fg2 = new THREE.BufferGeometry();
  fg2.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
  fg2.setAttribute('color', new THREE.BufferAttribute(hcol.slice(0), 3));
  var fm2 = new THREE.PointsMaterial({ size: 1.55, map: CAVE.haloTex, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, sizeAttenuation: true, toneMapped: false });
  var fp2 = new THREE.Points(fg2, fm2); fp2.renderOrder = 2; scene.add(fp2); CAVE.floorPts = fp2;

  /* 부유하는 먼지·빛가루 (플레이어 주위) */
  var dn = CAVE.lowFx ? 34 : 120;
  CAVE.dustN = dn; CAVE.dustBase = [];
  var dpos = new Float32Array(dn * 3);
  for (i = 0; i < dn; i++) CAVE.dustBase.push([(rnd() - 0.5) * 14, 0.3 + rnd() * 2.6, (rnd() - 0.5) * 14, rnd() * 6.28]);
  var dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  var dm = new THREE.PointsMaterial({ color: caveHexLin(0xbfe8ff), size: 0.055, map: CAVE.haloTex, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false });
  var dp = new THREE.Points(dg, dm); dp.frustumCulled = false; dp.renderOrder = 4;
  scene.add(dp); CAVE.dust = dp;

  /* 손전등 빛기둥 콘(가시화) — 카메라에 붙는다 */
  var coneH = 4.4;
  var coneGeo = new THREE.ConeGeometry(1.5, coneH, 18, 1, true);
  var coneMat = new THREE.MeshBasicMaterial({ map: CAVE.beamTex, color: caveHexLin(0xffe2b0), transparent: true, opacity: 0.10, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  var cone = new THREE.Mesh(coneGeo, coneMat);
  cone.rotation.x = -Math.PI / 2 - 0.27;
  cone.position.set(0, -0.10, -coneH / 2 - 0.04);
  cone.renderOrder = 6;
  camera.add(cone); CAVE.cone = cone;

  /* ── 입구 바닥 링(출발점 표시) ── */
  var sr = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 6, 22), new THREE.MeshBasicMaterial({ color: caveHexLin(0x38e8ff), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  sr.rotation.x = Math.PI / 2; sr.position.set(caveCellX(CAVE.start.c), 0.04, caveCellZ(CAVE.start.r));
  scene.add(sr); CAVE.startRing = sr;

  /* ── 고대 물개 스위치 3개 ── */
  var stoneMat = new THREE.MeshPhongMaterial({ color: caveHexLin(0x6d7a92), shininess: 6, specular: 0x1e2838 });
  for (i = 0; i < plan.switches.length; i++) {
    var sp = plan.switches[i], sx = caveCellX(sp.c), sz = caveCellZ(sp.r);
    var grp = new THREE.Group(); grp.position.set(sx, 0, sz);
    var ped = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.44, 0.55, 8), stoneMat); ped.position.y = 0.275; grp.add(ped);
    var ringMat = new THREE.MeshBasicMaterial({ color: caveHexLin(0x2c6b82), toneMapped: false });
    var ring = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.055, 8, 22), ringMat); ring.rotation.x = Math.PI / 2; ring.position.y = 0.60; grp.add(ring);
    var glyphMat = new THREE.MeshBasicMaterial({ map: glyphTex, color: caveHexLin(0x4d8ea6), transparent: true, depthWrite: false, toneMapped: false });
    var glyph = new THREE.Mesh(new THREE.CircleGeometry(0.20, 20), glyphMat); glyph.rotation.x = -Math.PI / 2; glyph.position.y = 0.606; grp.add(glyph);
    var beamMat = new THREE.MeshBasicMaterial({ map: CAVE.beamTex, color: caveHexLin(0xffdf8a), transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    var beam = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.30, 2.7, 10, 1, true), beamMat); beam.position.y = 0.62 + 1.35; beam.visible = false; grp.add(beam);
    var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: CAVE.haloTex, color: caveHexLin(0xffdf8a), transparent: true, opacity: 1.0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    halo.scale.set(1.0, 1.0, 1); halo.position.y = 0.95; halo.visible = false; grp.add(halo);
    scene.add(grp);
    var emit = { x: sx, y: 1.0, z: sz, color: 0x2aa0c4, strength: 0.5 };
    CAVE.lights.push(emit);
    CAVE.switches.push({ r: sp.r, c: sp.c, x: sx, z: sz, on: false, grp: grp, ringMat: ringMat, glyphMat: glyphMat, beam: beam, halo: halo, emit: emit });
  }

  /* ── 숨겨진 DKD 보물상자 3개 (빛기둥으로 힌트) ── */
  var woodMat = new THREE.MeshPhongMaterial({ color: caveHexLin(0x8a5a2e), shininess: 5, specular: 0x1a1208 });
  var goldMat = new THREE.MeshPhongMaterial({ color: caveHexLin(0xe8b93a), emissive: caveHexLin(0x3a2806), emissiveIntensity: 0.9, shininess: 26, specular: caveHexLin(0x6b5726) });
  for (i = 0; i < plan.chests.length; i++) {
    var cp = plan.chests[i], cx = caveCellX(cp.c), cz = caveCellZ(cp.r);
    var cg = new THREE.Group(); cg.position.set(cx, 0, cz); cg.rotation.y = (i * 1.7) % 6.28;
    var box = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.36, 0.46), woodMat); box.position.y = 0.18; cg.add(box);
    var band = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.50), goldMat); band.position.y = 0.37; cg.add(band);
    var lock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.05), goldMat); lock.position.set(0, 0.30, 0.245); cg.add(lock);
    var lidG = new THREE.Group(); lidG.position.set(0, 0.40, -0.24);
    var lid = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.15, 0.48), goldMat); lid.position.set(0, 0.075, 0.24); lidG.add(lid);
    cg.add(lidG);
    var gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), new THREE.MeshBasicMaterial({ color: caveHexLin(0x67e8f9), toneMapped: false }));
    gem.position.y = 0.52; gem.visible = false; cg.add(gem);
    var pillarMat = new THREE.MeshBasicMaterial({ map: CAVE.beamTex, color: caveHexLin(0xffd166), transparent: true, opacity: 0.11, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    var pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.36, 3.0, 12, 1, true), pillarMat); pillar.position.y = 1.85; cg.add(pillar);
    var chal = new THREE.Sprite(new THREE.SpriteMaterial({ map: CAVE.haloTex, color: caveHexLin(0xffd166), transparent: true, opacity: 0.60, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    chal.scale.set(1.0, 1.0, 1); chal.position.y = 0.95; cg.add(chal);
    scene.add(cg);
    var em = { x: cx, y: 1.1, z: cz, color: 0xffc84a, strength: 0.55 };
    CAVE.lights.push(em);
    CAVE.chests.push({ r: cp.r, c: cp.c, x: cx, z: cz, on: false, lidT: 0, grp: cg, lidG: lidG, gem: gem, pillar: pillar, pillarMat: pillarMat, halo: chal, emit: em });
  }

  /* ── 황금 출구 문 ── */
  var ex = caveCellX(CAVE.exit.c), ez = caveCellZ(CAVE.exit.r);
  var dir = CAVE.exit.dir || { dx: 0, dz: 1 };       /* 출구 칸으로 들어오는 열린 이웃 방향 */
  var yawIn = Math.atan2(dir.dx, dir.dz);            /* 이웃→출구로 들어오는 진행 방향 */
  var eg = new THREE.Group();
  var doorX = ex - dir.dx * 0.52, doorZ = ez - dir.dz * 0.52;
  eg.position.set(doorX, 0, doorZ);
  eg.rotation.y = yawIn;                              /* 문이 들어오는 길 쪽(+Z 로컬)을 바라본다 */
  var colMat = new THREE.MeshPhongMaterial({ color: caveHexLin(0xf0c14a), emissive: caveHexLin(0x6b4a0e), emissiveIntensity: 1.0, shininess: 30, specular: caveHexLin(0x6b5726) });
  var postL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.5, 0.42), colMat); postL.position.set(-0.80, 1.25, 0); eg.add(postL);
  var postR = postL.clone(); postR.position.x = 0.80; eg.add(postR);
  var lintel = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.40, 0.50), colMat); lintel.position.set(0, 2.62, 0); eg.add(lintel);
  var crest = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.44, 4), colMat); crest.position.set(0, 3.02, 0); crest.rotation.y = 0.785; eg.add(crest);
  /* 문양 룬 — 앞면 작은 마법진 */
  var runeMat = new THREE.MeshBasicMaterial({ map: glyphTex, color: caveHexLin(0xffe9a0), transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
  var rune = new THREE.Mesh(new THREE.CircleGeometry(0.26, 20), runeMat); rune.position.set(0, 2.62, 0.26); eg.add(rune); CAVE.exitRune = rune;
  /* 무지개 프리즘 문(포탈) */
  var pcv = document.createElement('canvas'); pcv.width = 96; pcv.height = 144;
  CAVE.portalCtx = pcv.getContext('2d');
  var ptex = new THREE.CanvasTexture(pcv); ptex.encoding = THREE.sRGBEncoding;
  CAVE.portalTex = ptex;
  var pmat = new THREE.MeshBasicMaterial({ map: ptex, color: caveHexLin(0x3b4c62), transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  CAVE.portalMat = pmat;
  var portal = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 2.16), pmat); portal.position.set(0, 1.22, 0.03); eg.add(portal);
  /* 잠금 황금 창살 3겹 */
  var barMat = new THREE.MeshPhongMaterial({ color: caveHexLin(0x9a7a34), emissive: caveHexLin(0x2a1e06), emissiveIntensity: 0.8, shininess: 20, specular: caveHexLin(0x443618) });
  CAVE.bars = [];
  for (i = 0; i < 3; i++) {
    var bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.11, 0.09), barMat); bar.position.set(0, 0.62 + i * 0.62, 0.12); eg.add(bar);
    CAVE.bars.push(bar);
  }
  /* 개방 빛기둥 + 빛무리 */
  var ebeamMat = new THREE.MeshBasicMaterial({ map: CAVE.beamTex, color: caveHexLin(0xffe08a), transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  var ebeam = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1.0, 5.0, 16, 1, true), ebeamMat); ebeam.position.set(0, 2.5, -0.28); eg.add(ebeam); CAVE.exitBeam = ebeam;
  var ehalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: CAVE.haloTex, color: caveHexLin(0xffd166), transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  ehalo.scale.set(1.6, 1.6, 1); ehalo.position.set(0, 1.45, -0.10); eg.add(ehalo); CAVE.exitHalo = ehalo;
  scene.add(eg); CAVE.exitGroup = eg;
  CAVE.exitPos = { x: doorX, z: doorZ, yaw: yawIn };
  var eemit = { x: ex, y: 1.4, z: ez, color: 0xffd166, strength: 0.7 };
  CAVE.lights.push(eemit); CAVE.exitEmit = eemit;

  cavePaintPortal(0);
  /* 💠 ⚔️ (?v=188) 수정 장벽 2곳 · 거대 수호 수정 1개 */
  try { caveBuildCrystals(plan); } catch (eCr) {}
  CAVE.built = true;
  CAVE.frames = 0;
}

function cavePaintPortal(t) {
  var c = CAVE.portalCtx; if (!c) return;
  var w = 96, h = 144, i, x, y;
  c.clearRect(0, 0, w, h);
  var cols = ['#ff4d6d', '#ff9f1c', '#ffe066', '#7cf5a4', '#3ae3ff', '#6d8bff', '#c77dff', '#ff7ce5'];
  for (i = 0; i < 13; i++) {
    y = (i / 13) * h;
    var ci = (i + Math.floor(t * 1.4)) % cols.length;
    c.fillStyle = cols[ci]; c.globalAlpha = 0.78;
    c.beginPath();
    for (x = 0; x <= w; x += 8) { var yy = y + Math.sin(x * 0.09 + t * 2.0 + i) * 8; if (x === 0) c.moveTo(x, yy); else c.lineTo(x, yy); }
    for (x = w; x >= 0; x -= 8) c.lineTo(x, y + 13 + Math.sin(x * 0.09 + t * 2.0 + i + 1.2) * 8);
    c.closePath(); c.fill();
  }
  c.globalAlpha = 1;
  var g = c.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, w * 0.74);
  g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.42, 'rgba(255,255,255,0.26)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (CAVE.portalTex) CAVE.portalTex.needsUpdate = true;
}

/* ══════════════════════════════════════════════════════════════════════════
   💠 ⚔️ (?v=188) 수정 장벽 · 거대 수호 수정 — 생성 · 베기 · 파쇄 · 보상
   ══════════════════════════════════════════════════════════════════════════ */
function caveWeaponKind() {
  try { var g = caveBridge(); if (g.auraHandKind) return g.auraHandKind() || ''; } catch (e) {}
  return '';
}
function caveSlashTools() {
  try { var g = caveBridge(); return g.slashTools || null; } catch (e) {}
  return null;
}
function caveCrystalHpMax(wkind, isGuard) {
  if (isGuard) return wkind === 'mythic' ? 1 : (wkind ? 2 : 3);
  return wkind ? 1 : 2;      /* 수정 장벽 — 무기 보유 시 1방 · 맨손도 2방이면 부서져 막히지 않는다 */
}
function caveCrystalBlock(x, z) {
  var i;
  for (i = 0; i < CAVE.seals.length; i++) {
    var s = CAVE.seals[i];
    if (s.broken) continue;
    if (Math.hypot(x - s.x, z - s.z) < 1.05) return true;
  }
  var g = CAVE.guardian;
  if (g && !g.broken && Math.hypot(x - g.x, z - g.z) < 0.58) return true;
  return false;
}
function caveBuildCrystals(plan) {
  var THREE = window.THREE;
  if (!THREE || !plan) return;
  var pcs = cavePlanCrystals(CAVE.S, plan);
  CAVE.path = pcs.path;
  CAVE.seals = []; CAVE.guardian = null; CAVE.fx = []; CAVE.frags = [];
  var rnd = caveRnd((CAVE.seed ^ 0x7f4a7c15) >>> 0), i, k;
  var sealTex = caveSealTex(); CAVE.sealTex = sealTex;
  var octa = CAVE.sealOcta || new THREE.OctahedronGeometry(1, 0); CAVE.sealOcta = octa;

  for (i = 0; i < pcs.seals.length; i++) {
    var e = pcs.seals[i];
    var grp = new THREE.Group(); grp.position.set(e.x, 0, e.z); grp.rotation.y = e.yaw;
    var colBase = i === 0 ? 0x38bdf8 : 0xa855f7;
    var cols = i === 0 ? [0x22d3ee, 0x38bdf8, 0x818cf8, 0x2dd4bf] : [0xa855f7, 0xe879f9, 0x38bdf8, 0x2dd4bf];
    var nC = CAVE.lowFx ? 5 : 8;
    for (k = 0; k < nC; k++) {
      var fx = (k / (nC - 1) - 0.5) * 1.86 + (rnd() - 0.5) * 0.12;
      var hh = (k === Math.floor(nC / 2)) ? 2.02 : (0.80 + rnd() * 0.85);
      var cc = cols[k % cols.length];
      var cm = new THREE.MeshPhongMaterial({ color: new THREE.Color(cc).multiplyScalar(0.38), emissive: cc, emissiveIntensity: 0.42, shininess: 30, specular: 0x1a2a3a, transparent: true, opacity: 0.93 });
      var m = new THREE.Mesh(octa, cm);
      m.position.set(fx, hh * 0.5 * 0.90 + 0.08, (rnd() - 0.5) * 0.24);
      m.scale.set(0.115 + rnd() * 0.075, hh * 0.5, 0.10 + rnd() * 0.065);
      m.rotation.set((rnd() - 0.5) * 0.40, rnd() * 6.28, (rnd() - 0.5) * 0.5);
      grp.add(m);
    }
    var em = new THREE.MeshBasicMaterial({ map: sealTex, color: 0x57b9ff, transparent: true, opacity: 0.30, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
    var plane = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 2.45), em); plane.position.set(0, 1.28, 0); plane.renderOrder = 5; grp.add(plane);
    var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: CAVE.haloTex, color: colBase, transparent: true, opacity: 0.36, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    halo.scale.set(1.15, 1.15, 1); halo.position.set(0, 1.3, 0.05); grp.add(halo);
    var ringMat = new THREE.MeshBasicMaterial({ color: colBase, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    var ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.0, 40), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; ring.scale.set(1.28, 1.28, 1); grp.add(ring);
    CAVE.scene.add(grp);
    var emit = { x: e.x, y: 1.2, z: e.z, color: colBase, strength: 0.5 };
    CAVE.lights.push(emit);
    CAVE.seals.push({ i: i, x: e.x, z: e.z, yaw: e.yaw, r1: e.a.r, c1: e.a.c, r2: e.b.r, c2: e.b.c, broken: false, hits: 0, hp: 0,
      grp: grp, plane: plane, planeMat: em, halo: halo, ringMat: ringMat, emit: emit, color: colBase, flash: 0 });
  }
  if (pcs.guardian) {
    var g = pcs.guardian;
    var gg = new THREE.Group(); gg.position.set(g.x, 0, g.z);
    var gcols = [0xffd166, 0xffb347, 0xffe08a, 0x67e8f9, 0xc084fc];
    var bigM = new THREE.MeshPhongMaterial({ color: new THREE.Color(gcols[0]).multiplyScalar(0.38), emissive: 0xffc233, emissiveIntensity: 0.42, shininess: 36, specular: 0x1a2a3a, transparent: true, opacity: 0.94 });
    var big = new THREE.Mesh(octa, bigM); big.position.set(0, 0.88, 0); big.scale.set(0.34, 0.90, 0.34); big.rotation.y = 0.5; gg.add(big);
    var nS = CAVE.lowFx ? 3 : 5;
    for (k = 0; k < nS; k++) {
      var a = k / nS * Math.PI * 2 + 0.4, rr = 0.30 + (k % 2) * 0.12, hh2 = 0.45 + (k % 3) * 0.18;
      var gcc = gcols[(k + 1) % gcols.length];
      var sm = new THREE.Mesh(octa, new THREE.MeshPhongMaterial({ color: new THREE.Color(gcc).multiplyScalar(0.38), emissive: gcc, emissiveIntensity: 0.42, shininess: 30, specular: 0x1a2a3a, transparent: true, opacity: 0.93 }));
      sm.position.set(Math.cos(a) * rr, hh2 * 0.55, Math.sin(a) * rr);
      sm.scale.set(0.11, hh2 * 0.72, 0.11); sm.rotation.set((rnd() - 0.5) * 0.4, a, (rnd() - 0.5) * 0.4);
      gg.add(sm);
    }
    var torMat = new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    var tor = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.03, 6, 36), torMat); tor.rotation.x = Math.PI / 2 - 0.4; tor.position.y = 1.0; gg.add(tor);
    var gh = new THREE.Sprite(new THREE.SpriteMaterial({ map: CAVE.haloTex, color: 0xffd166, transparent: true, opacity: 0.38, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    gh.scale.set(1.3, 1.3, 1); gh.position.set(0, 1.05, 0.05); gg.add(gh);
    var grMat2 = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    var gr2 = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.0, 40), grMat2); gr2.rotation.x = -Math.PI / 2; gr2.position.y = 0.05; gr2.scale.set(0.95, 0.95, 1); gg.add(gr2);
    CAVE.scene.add(gg);
    var gemit = { x: g.x, y: 1.15, z: g.z, color: 0xffd166, strength: 0.6 };
    CAVE.lights.push(gemit);
    CAVE.guardian = { r: g.r, c: g.c, x: g.x, z: g.z, broken: false, hits: 0, hp: 0, grp: gg, tor: tor, torMat: torMat, halo: gh, ring2: gr2, ringMat2: grMat2, emit: gemit, color: 0xffd166, flash: 0 };
  }
  CAVE.sealCount = CAVE.seals.length + (CAVE.guardian ? 1 : 0);
}

/* 1인칭 검기 이펙트 — 메인 전시관과 같은 4단계 빌더(slashTools.build)·스텝·효과음 */
function caveSpawnSlashFx(tierId, obj) {
  var tools = caveSlashTools();
  if (!tools || !tools.build) return null;
  var fx;
  try { fx = tools.build(tierId, CAVE.lowFx); } catch (e) { return null; }
  var u = fx.obj, p = CAVE.player;
  var yaw = Math.atan2(obj.x - p.x, obj.z - p.z);
  var dx = Math.sin(yaw), dz = Math.cos(yaw);
  /* 1인칭 눈앞은 검기가 화면을 덮으므로 — 1.5m 앞에 놓고 전체를 0.22배로 줄인다(단계 비율은 그대로)
     👁 ⚔️ (?v=189) 3인칭에서는 카메라 뒤에서도 보이게 0.40배 · 2.0m 앞에 띄운다 */
  var SC = CAVE.view === 1 ? 0.40 : 0.22;
  var dist = CAVE.view === 1 ? 2.0 : 1.5;
  u.g = fx.group;                                   /* ⚔️ (?v=189) 그룹 역참조 — 스텝·제거가 이 그룹을 움직이고 지운다 */
  u.dirX = dx; u.dirZ = dz;
  u.baseX = p.x + dx * dist; u.baseY = 0; u.baseZ = p.z + dz * dist;
  u.travel = u.travel * SC;
  fx.group.position.set(u.baseX, CAVE.view === 1 ? 1.14 : 1.10, u.baseZ);
  fx.group.rotation.y = yaw;
  fx.group.scale.setScalar(SC);
  /* 좁은 복도 1인칭 — 바닥 파동 링은 반지름을 0.34배로 줄이고 전체 밤기를 살짝 낮춘다(가산광이 좁은 화면에서 하얗게 날리지 않게) */
  var i;
  for (i = 0; i < u.rings.length; i++) { u.rings[i].s0 *= 0.34; u.rings[i].s1 *= 0.34; u.rings[i].op *= 0.72; }
  for (i = 0; i < u.crescents.length; i++) {
    var cmat = u.crescents[i].mesh.material;
    if (cmat && cmat.blending === THREE.AdditiveBlending) u.crescents[i].op *= 0.42;   /* 가산 광채 레이어는 더 낮게(어두운 동굴에서 하양으로 날리지 않게) */
    else u.crescents[i].op *= 0.94;
  }
  if (u.flash) u.flash.op *= 0.34;
  if (u.pillar) u.pillar.op *= 0.60;
  try { fx.group.traverse(function (o) { if (o.userData) o.userData.sharedFx = true; }); } catch (eSf) {}
  CAVE.scene.add(fx.group);
  /* ⚔️ (?v=189) 동시 검기 상한(3개) — 넘치면 가장 오래된 것부터 깨끗이 제거 */
  while (CAVE.fx.length >= (CAVE.maxFx || 3)) {
    var oldF = CAVE.fx.shift();
    try { if (oldF.u) oldF.u.g = oldF.u.g || oldF.g; if (tools && tools.dispose) tools.dispose(oldF.u); } catch (eOld) {}
    try { if (oldF.g && oldF.g.parent) oldF.g.parent.remove(oldF.g); } catch (eOldG) {}
  }
  CAVE.fx.push({ u: u, g: fx.group, age: 0, life: u.life, bornAt: caveWallNow() });
  if (u.lv >= 4 && !CAVE.lowFx) { CAVE.shakeT = 0.12; CAVE.shakeAmp = 0.05; }
  return u;
}
/* 수정 파편 폭발 — 작은 팔면체 조각이 튀어오르며 사라진다(저사양은 수 축소) */
function caveCrystalShatter(obj, mul) {
  var THREE = window.THREE;
  if (!THREE || !CAVE.scene || !obj.grp) return;
  var n = CAVE.lowFx ? 6 : 18, i;
  var base = obj.grp.position;
  for (i = 0; i < n; i++) {
    var col = (i % 3 === 1) ? 0xffffff : ((i % 3 === 2) ? 0x67e8f9 : (obj.color || 0x7fdcff));
    var mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.92, toneMapped: false });
    var m = new THREE.Mesh(CAVE.sealOcta, mat);
    var sx = (0.045 + Math.random() * 0.075) * mul;
    m.scale.set(sx, sx * (1.3 + Math.random() * 1.0), sx);
    m.position.set(base.x + (Math.random() - 0.5) * 1.25 * mul, 0.40 + Math.random() * 1.5 * mul, base.z + (Math.random() - 0.5) * 0.30);
    m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    CAVE.scene.add(m);
    CAVE.frags.push({ m: m, mat: mat, age: 0, life: 0.85 + Math.random() * 0.4, bornAt: caveWallNow(),
      vx: (Math.random() - 0.5) * 3.4 * mul, vy: 1.3 + Math.random() * 2.6, vz: (Math.random() - 0.5) * 3.4 * mul,
      rx: (Math.random() - 0.5) * 7, rz: (Math.random() - 0.5) * 7 });
  }
}
function caveCrystalSlash(kindKey, idx) {
  if (!CAVE.open || CAVE.won) return false;
  if (CAVE.slashCd > 0) return false;
  var obj = kindKey === 'guardian' ? CAVE.guardian : CAVE.seals[idx];
  if (!obj || obj.broken) return false;
  var wkind = caveWeaponKind();
  var tools = caveSlashTools();
  var tierId = (tools && tools.tier && tools.tier[wkind]) ? wkind : 'none';
  obj.hp = caveCrystalHpMax(wkind, kindKey === 'guardian');
  obj.hits++;
  obj.flash = 1;
  CAVE.slashCd = 0.42;
  CAVE.slashes++;
  CAVE.lastSlash = { kind: kindKey, idx: idx || 0, tier: tierId, hits: obj.hits, hp: obj.hp, at: Math.round(CAVE.elapsed * 100) / 100 };
  caveSpawnSlashFx(tierId, obj);
  if (tools && tools.sfx) { try { tools.sfx(tierId); } catch (e) {} }
  if (obj.hits >= obj.hp) {
    caveCrystalBreak(kindKey, idx, tierId);
  } else {
    caveToast('💠 수정에 금이 갔다! 한 번 더 베면 부서져요 (' + obj.hits + '/' + obj.hp + ') · Cracked — one more!', 2200);
  }
  CAVE.miniDirty = true;
  return true;
}
function caveCrystalBreak(kindKey, idx, tierId) {
  var obj = kindKey === 'guardian' ? CAVE.guardian : CAVE.seals[idx];
  if (!obj || obj.broken) return false;
  obj.broken = true;
  if (obj.grp) obj.grp.visible = false;
  if (obj.emit) obj.emit.strength = 0;
  var isG = kindKey === 'guardian';
  caveCrystalShatter(obj, isG ? 1.35 : 1.0);
  caveSaveLoad();
  var reward = 0, msg = '';
  if (isG) {
    if (!CAVE_SAVE.guard) { CAVE_SAVE.guard = true; caveSaveWrite(); reward = caveReward(20, '💠 해식동굴 거대 수호 수정 · Guardian Crystal'); }
    msg = reward ? ('💠 거대 수호 수정 격파! +' + reward + ' DKD · Guardian Crystal Shattered')
                 : '💠 거대 수호 수정 격파! (오늘 보상은 이미 받았어요 — 내일 다시 +20 DKD) · Guardian Crystal Shattered';
  } else {
    if (!CAVE_SAVE.seal[idx]) { CAVE_SAVE.seal[idx] = true; caveSaveWrite(); reward = caveReward(10, '💠 해식동굴 수정 장벽 · Crystal Seal'); }
    msg = reward ? ('💠 수정 장벽 파쇄! 길이 열렸어요 · +' + reward + ' DKD · Crystal Seal Broken')
                 : '💠 수정 장벽 파쇄! 길이 열렸어요 (오늘 보상은 이미 받았어요 — 내일 다시 +10 DKD) · Crystal Seal Broken';
  }
  caveToast(msg, 3200);
  cavePaintObjects(); caveHudPaint(true);
  return true;
}
function caveCrystalReset() {
  var i;
  for (i = 0; i < CAVE.seals.length; i++) {
    var s = CAVE.seals[i]; s.broken = false; s.hits = 0; s.hp = 0; s.flash = 0;
    if (s.grp) s.grp.visible = true;
    if (s.emit) s.emit.strength = 0.5;
  }
  var g = CAVE.guardian;
  if (g) { g.broken = false; g.hits = 0; g.hp = 0; g.flash = 0; if (g.grp) g.grp.visible = true; if (g.emit) g.emit.strength = 0.6; }
  for (i = 0; i < CAVE.frags.length; i++) { try { if (CAVE.frags[i].m.parent) CAVE.frags[i].m.parent.remove(CAVE.frags[i].m); CAVE.frags[i].mat.dispose(); } catch (e) {} }
  CAVE.frags = [];
  var tools = caveSlashTools();
  for (i = 0; i < CAVE.fx.length; i++) { try { if (tools && tools.dispose) tools.dispose(CAVE.fx[i].u); } catch (e2) {} }
  CAVE.fx = [];
  CAVE.slashCd = 0; CAVE.shakeT = 0;
}
function caveSlashTick(dt) {
  var i;
  if (CAVE.slashCd > 0) CAVE.slashCd = Math.max(0, CAVE.slashCd - dt);
  var tools = CAVE.fx.length ? caveSlashTools() : null;
  var nowMs = caveWallNow();
  for (i = CAVE.fx.length - 1; i >= 0; i--) {
    var f = CAVE.fx[i]; f.age += dt;
    var wallGone = f.bornAt && (nowMs - f.bornAt) >= (f.life + 0.25) * 1000;
    if (f.age >= f.life || wallGone) {
      try { if (f.u) f.u.g = f.u.g || f.g; if (tools && tools.dispose) tools.dispose(f.u); } catch (e1) {}
      try { if (f.g && f.g.parent) f.g.parent.remove(f.g); } catch (e1g) {}
      CAVE.fx.splice(i, 1); continue;
    }
    try { if (tools && tools.step) tools.step(f.u, f.age); } catch (e2) {}
  }
  for (i = CAVE.frags.length - 1; i >= 0; i--) {
    var fr = CAVE.frags[i]; fr.age += dt;
    if (fr.age >= fr.life) {
      try { if (fr.m.parent) fr.m.parent.remove(fr.m); fr.mat.dispose(); } catch (e3) {}
      CAVE.frags.splice(i, 1); continue;
    }
    fr.vy -= 6.4 * dt;
    fr.m.position.x += fr.vx * dt; fr.m.position.y += fr.vy * dt; fr.m.position.z += fr.vz * dt;
    if (fr.m.position.y < 0.08) { fr.m.position.y = 0.08; fr.vy = -fr.vy * 0.35; }
    fr.m.rotation.x += fr.rx * dt; fr.m.rotation.z += fr.rz * dt;
    fr.mat.opacity = Math.max(0, 1 - fr.age / fr.life);
  }
  /* 수정 숨쉬기 · 피격 섬광 */
  for (i = 0; i < CAVE.seals.length; i++) {
    var sl = CAVE.seals[i]; if (sl.broken) continue;
    if (sl.flash > 0) sl.flash = Math.max(0, sl.flash - dt * 3.0);
    var fl = sl.flash;
    if (sl.halo) {
      var hs = 1.10 + 0.10 * Math.sin(CAVE.elapsed * 2.6 + i * 1.7) + fl * 0.5;
      sl.halo.scale.set(hs, hs, 1);
      sl.halo.material.opacity = 0.30 + 0.08 * Math.sin(CAVE.elapsed * 3.1 + i) + fl * 0.3;
    }
    if (sl.planeMat) sl.planeMat.opacity = 0.24 + 0.08 * Math.sin(CAVE.elapsed * 2.2 + i * 1.3) + fl * 0.34;
    if (sl.ringMat) sl.ringMat.opacity = 0.36 + 0.14 * Math.sin(CAVE.elapsed * 2.8 + i) + fl * 0.3;
  }
  var gd = CAVE.guardian;
  if (gd && !gd.broken) {
    if (gd.flash > 0) gd.flash = Math.max(0, gd.flash - dt * 3.0);
    var gf = gd.flash;
    gd.tor.rotation.z = CAVE.elapsed * 0.8;
    gd.halo.material.opacity = 0.32 + 0.08 * Math.sin(CAVE.elapsed * 2.4) + gf * 0.3;
    var gsr = 0.9 + 0.10 * Math.sin(CAVE.elapsed * 2.0) + gf * 0.4;
    gd.ring2.scale.set(gsr, gsr, 1);
    gd.ringMat2.opacity = 0.40 + 0.14 * Math.sin(CAVE.elapsed * 2.9) + gf * 0.3;
    gd.torMat.opacity = 0.46 + 0.12 * Math.sin(CAVE.elapsed * 3.3) + gf * 0.2;
  }
}

/* ══════════════════════════════════════════════════════════════════════════
   충돌 · 이동
   ══════════════════════════════════════════════════════════════════════════ */
function caveSolidCell(gx, gz) {
  if (gx < 0 || gz < 0 || gx > 2 * CAVE_N || gz > 2 * CAVE_N) return true;
  return CAVE.S[gz][gx] === 1;
}
function caveHitAt(px, pz) {
  var N = CAVE_N, P = CAVE_P, U = CAVE_U, r = CAVE_R, S = CAVE.S;
  var cgx = Math.floor(px / U + N + 0.5), cgz = Math.floor(pz / U + N + 0.5), gx, gz;
  for (gz = cgz - 1; gz <= cgz + 1; gz++) for (gx = cgx - 1; gx <= cgx + 1; gx++) {
    if (!caveSolidCell(gx, gz)) continue;
    var cx = caveGxX(gx), cz = caveGzZ(gz);
    var hx = (gx % 2 === 0) ? CAVE_T / 2 : P / 2;
    var hz = (gz % 2 === 0) ? CAVE_T / 2 : P / 2;
    var dx = Math.abs(px - cx) - hx, dz = Math.abs(pz - cz) - hz;
    if (dx < 0) dx = 0; if (dz < 0) dz = 0;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}
function caveMove(dx, dz) {
  var p = CAVE.player, moved = 0;
  if (dx) { if (!caveHitAt(p.x + dx, p.z) && !caveCrystalBlock(p.x + dx, p.z)) { p.x += dx; moved += Math.abs(dx); } }
  if (dz) { if (!caveHitAt(p.x, p.z + dz) && !caveCrystalBlock(p.x, p.z + dz)) { p.z += dz; moved += Math.abs(dz); } }
  if (moved > 0) {
    CAVE.walked += moved; CAVE.bob += moved * 2.4;
    var ns = Math.floor(CAVE.walked / CAVE_STRIDE);
    if (ns !== CAVE.steps) { CAVE.steps = ns; caveHudPaint(); }
    var cc = caveCellOf(p.x, p.z);
    if (cc) {
      var k = cc.r + ',' + cc.c;
      if (!CAVE.visited[k]) { CAVE.visited[k] = 1; CAVE.visitedN++; CAVE.miniDirty = true; }
    }
  }
  return moved;
}

/* ══════════════════════════════════════════════════════════════════════════
   상태 → 3D 비주얼
   ══════════════════════════════════════════════════════════════════════════ */
function cavePaintObjects() {
  if (!CAVE.built) return;
  var i;
  for (i = 0; i < CAVE.switches.length; i++) {
    var s = CAVE.switches[i], on = !!s.on;
    caveLin(s.ringMat.color, on ? 0xffd76a : 0x2c6b82);
    caveLin(s.glyphMat.color, on ? 0xfff3c4 : 0x4d8ea6);
    s.glyphMat.opacity = on ? 1 : 0.8;
    s.beam.visible = on; s.halo.visible = on;
    s.emit.color = on ? 0xffd76a : 0x2aa0c4; s.emit.strength = on ? 0.9 : 0.5;
  }
  for (i = 0; i < CAVE.chests.length; i++) {
    var ch = CAVE.chests[i], o = !!ch.on;
    ch.pillar.visible = !o;
    ch.gem.visible = o;
    ch.lidG.rotation.x = o ? -1.9 : 0;
    caveLin(ch.halo.material.color, o ? 0x7ef0ff : 0xffd166);
    ch.halo.material.opacity = o ? 0.75 : 0.60;
    ch.halo.scale.set(o ? 0.9 : 1.0, o ? 0.9 : 1.0, 1);
    ch.halo.position.y = o ? 0.72 : 0.95;
    ch.emit.color = o ? 0x5fe2ff : 0xffc84a; ch.emit.strength = o ? 0.5 : 0.55;
  }
  /* 💠 (?v=188) 수정 장벽 · 거대 수호 수정 — 부서진 것은 숨기고 빛을 거둔다 */
  for (i = 0; i < CAVE.seals.length; i++) {
    var sl = CAVE.seals[i];
    if (sl.grp) sl.grp.visible = !sl.broken;
    if (sl.emit) sl.emit.strength = sl.broken ? 0 : 0.5;
  }
  if (CAVE.guardian) {
    if (CAVE.guardian.grp) CAVE.guardian.grp.visible = !CAVE.guardian.broken;
    if (CAVE.guardian.emit) CAVE.guardian.emit.strength = CAVE.guardian.broken ? 0 : 0.6;
  }
  /* 출구 문 */
  var open = !!CAVE.doorOpen;
  if (CAVE.exitBeam) CAVE.exitBeam.material.opacity = open ? 0.10 : 0.0;
  if (CAVE.exitHalo) CAVE.exitHalo.material.opacity = open ? 0.50 : 0.0;
  if (CAVE.portalMat) { caveLin(CAVE.portalMat.color, open ? 0xffffff : 0x3b4c62); CAVE.portalMat.opacity = open ? 0.70 : 0.18; }
  for (i = 0; i < CAVE.bars.length; i++) { CAVE.bars[i].visible = !open; CAVE.bars[i].scale.x = 1; }
  if (CAVE.exitEmit) { CAVE.exitEmit.color = open ? 0xffe08a : 0x997a3c; CAVE.exitEmit.strength = open ? 1.0 : 0.7; }
  if (CAVE.startRing) CAVE.startRing.material.opacity = 0.8;
}

/* ══════════════════════════════════════════════════════════════════════════
   문맥 단추(가까운 위치에서만) · 행동
   ══════════════════════════════════════════════════════════════════════════ */
function caveFindNear() {
  var p = CAVE.player, best = null, bd = CAVE_NEAR, i, d, k;
  for (i = 0; i < CAVE.switches.length; i++) {
    var s = CAVE.switches[i]; if (s.on) continue;
    d = Math.hypot(p.x - s.x, p.z - s.z);
    if (d < bd) { bd = d; k = 'sw' + i; best = { kind: 'switch', idx: i, key: k, label: '🔘 스위치 켜기 · Switch', off: false }; }
  }
  for (i = 0; i < CAVE.chests.length; i++) {
    var c = CAVE.chests[i]; if (c.on) continue;
    d = Math.hypot(p.x - c.x, p.z - c.z);
    if (d < bd) { bd = d; k = 'ch' + i; best = { kind: 'chest', idx: i, key: k, label: '💎 상자 열기 · Open', off: false }; }
  }
  d = Math.hypot(p.x - CAVE.exitPos.x, p.z - CAVE.exitPos.z);
  if (d < bd + 0.35) {
    k = CAVE.doorOpen ? 'exit-open' : ('exit-lock-' + CAVE.switchesOn);
    best = { kind: 'exit', idx: 0, key: k, label: CAVE.doorOpen ? '🚪 황금 문 통과 · Enter' : ('🔒 황금 문 · 스위치 ' + CAVE.switchesOn + '/3'), off: !CAVE.doorOpen };
  }
  /* 💠 ⚔️ (?v=188) 수정 장벽 · 거대 수호 수정 — 2.0m 안이면 「⚔️ 베기 · Slash」 문맥 단추 */
  var cryBest = null, cryD = 2.0;
  for (i = 0; i < CAVE.seals.length; i++) {
    var sl = CAVE.seals[i]; if (sl.broken) continue;
    d = Math.hypot(p.x - sl.x, p.z - sl.z);
    if (d < cryD) { cryD = d; cryBest = { kind: 'seal', idx: i, key: 'seal' + i, label: '⚔️ 베기 · Slash', off: false }; }
  }
  if (CAVE.guardian && !CAVE.guardian.broken) {
    d = Math.hypot(p.x - CAVE.guardian.x, p.z - CAVE.guardian.z);
    if (d < cryD) { cryD = d; cryBest = { kind: 'guardian', idx: 0, key: 'guardian', label: '⚔️ 베기 · Slash', off: false }; }
  }
  if (cryBest && (!best || cryD < bd)) { bd = cryD; best = cryBest; }
  return best;
}
function caveNearChanged(nr) {
  var el = CAVE.el.act; if (!el) return;
  var key = nr ? nr.key : '';
  if (key === CAVE.actKey) return;
  CAVE.actKey = key;
  if (!nr) { el.classList.add('hidden'); return; }
  el.classList.remove('hidden');
  el.setAttribute('data-kind', nr.kind);
  el.setAttribute('data-key', nr.key);
  el.classList.toggle('off', !!nr.off);
  el.textContent = nr.label;
}
function caveSwitchOn(idx) {
  var s = CAVE.switches[idx]; if (!s || s.on) return false;
  s.on = true; CAVE.switchesOn++;
  CAVE.lightsDirty = true;
  cavePaintObjects(); caveHudPaint(); CAVE.miniDirty = true;
  if (CAVE.switchesOn >= 3 && !CAVE.doorOpen) {
    CAVE.doorOpen = true; CAVE.doorT = 0;
    caveToast('✨ 스위치 3/3 — 황금 문이 열렸어요! 이제 황금 출구로! · Golden gate open', 3600);
    caveHudPaint();
  } else {
    caveToast('🔘 고대 물개 스위치 ' + CAVE.switchesOn + '/3 켜짐 · Ancient seal ' + CAVE.switchesOn + '/3', 2400);
  }
  return true;
}
function caveChestOpen(idx) {
  var c = CAVE.chests[idx]; if (!c || c.on) return false;
  c.on = true; CAVE.chestsOpened++;
  CAVE.lightsDirty = true;
  caveSaveLoad();
  if (!CAVE_SAVE.chest[idx]) {
    CAVE_SAVE.chest[idx] = true; caveSaveWrite();
    caveReward(10, '💎 해식동굴 보물상자 · Sea-Cave Treasure');
    caveToast('💎 보물상자 +10 DKD · 오늘 ' + caveChestClaimedN() + '/3 · Treasure +10 DKD', 3200);
  } else {
    caveToast('💎 오늘 몫은 이미 받은 보물상자예요 — DKD는 내일 다시 (+0 DKD)', 3000);
  }
  cavePaintObjects(); caveHudPaint(); CAVE.miniDirty = true;
  return true;
}
function caveContextAct() {
  if (!CAVE.open || CAVE.won) return false;
  var nr = caveFindNear();
  if (!nr) return false;
  if (nr.kind === 'switch') return caveSwitchOn(nr.idx);
  if (nr.kind === 'chest') return caveChestOpen(nr.idx);
  if (nr.kind === 'seal') return caveCrystalSlash('seal', nr.idx);
  if (nr.kind === 'guardian') return caveCrystalSlash('guardian', 0);
  if (nr.kind === 'exit') {
    if (!CAVE.doorOpen) {
      caveToast('🔒 황금 문이 잠겨 있어요 — 고대 물개 스위치를 3개 모두 켜세요 (' + CAVE.switchesOn + '/3)', 2800);
      return false;
    }
    caveWin();
    return true;
  }
  return false;
}

/* ══════════════════════════════════════════════════════════════════════════
   탈출 성공 — 무지개 프리즘 축하 · +30 DKD(1일 1회) · clears/bestSteps · 퀘스트 연동
   ══════════════════════════════════════════════════════════════════════════ */
function caveConfettiBuild() {
  var el = CAVE.el.confetti; if (!el) return;
  el.innerHTML = '';
  if (CAVE.lowFx) return;
  var cols = ['#ff4d6d', '#ff9f1c', '#ffe066', '#7cf5a4', '#3ae3ff', '#6d8bff', '#c77dff', '#ff7ce5', '#ffd166'];
  var html = '', i;
  for (i = 0; i < 34; i++) {
    var l = (i * 37) % 100, dl = (i % 9) * 0.12, dur = 2.2 + (i % 5) * 0.45, c = cols[i % cols.length];
    var w = 6 + (i % 4) * 3, h = 9 + (i % 3) * 4, r = (i * 53) % 360;
    html += '<i style="left:' + l + '%;background:' + c + ';width:' + w + 'px;height:' + h + 'px;animation-delay:' + dl.toFixed(2) + 's;animation-duration:' + dur.toFixed(2) + 's;--rot:' + r + 'deg"></i>';
  }
  el.innerHTML = html;
}
function caveWin() {
  if (CAVE.won) return false;
  CAVE.won = true;
  CAVE.stick.x = 0; CAVE.stick.y = 0; CAVE.stick.on = false; CAVE.keys = {};
  caveSaveLoad();
  var first = !CAVE_SAVE.exit, reward = 0;
  if (first) { CAVE_SAVE.exit = true; reward = caveReward(30, '🕳️ 해식동굴 탈출 보상 · Sea-Cave Escape'); }
  CAVE_SAVE.clears = Math.max(0, CAVE_SAVE.clears) + 1;
  var newBest = false;
  if (!CAVE_SAVE.bestSteps || CAVE.steps < CAVE_SAVE.bestSteps) { CAVE_SAVE.bestSteps = CAVE.steps; newBest = true; }
  caveSaveWrite();
  try { caveQuest('dokdo'); } catch (e) {}
  var st = CAVE.el.winStats, rw = CAVE.el.winReward;
  if (st) {
    st.innerHTML =
      '<span class="cw-pill"><b>🚶</b> ' + CAVE.steps + '걸음 <em>steps</em></span>' +
      '<span class="cw-pill"><b>🔘</b> 스위치 3/3 <em>seals</em></span>' +
      '<span class="cw-pill"><b>💎</b> 보물상자 ' + CAVE.chestsOpened + '/3 <em>chests</em></span>';
  }
  if (rw) {
    rw.innerHTML =
      '<div class="cw-reward-main">' + (reward ? ('🌈 +' + reward + ' DKD · 이번 탈출 보상') : '🌈 탈출 보상은 오늘 이미 받았어요 (내일 다시 +30 DKD)') + '</div>' +
      '<div class="cw-reward-sub">🏆 클리어 ' + CAVE_SAVE.clears + '회 · 최고 기록 ' + CAVE_SAVE.bestSteps + '걸음' + (newBest ? ' · ✨ 신기록!' : '') + ' · 오늘 보물상자 ' + caveChestClaimedN() + '/3</div>';
  }
  if (CAVE.el.win) CAVE.el.win.classList.remove('hidden');
  caveConfettiBuild();
  if (reward) caveToast('🎉 해식동굴 탈출 성공! +' + reward + ' DKD · 🚶 ' + CAVE.steps + '걸음', 4200);
  else caveToast('🎉 해식동굴 탈출 성공! 🚶 ' + CAVE.steps + '걸음 · 오늘 탈출 보상은 이미 수령', 3600);
  return true;
}

/* ══════════════════════════════════════════════════════════════════════════
   라운드 리셋 · HUD · 미니맵
   ══════════════════════════════════════════════════════════════════════════ */
function caveRunReset() {
  var i, N = CAVE_N;
  for (i = 0; i < CAVE.switches.length; i++) CAVE.switches[i].on = false;
  for (i = 0; i < CAVE.chests.length; i++) { CAVE.chests[i].on = false; CAVE.chests[i].lidT = 0; }
  CAVE.switchesOn = 0; CAVE.chestsOpened = 0; CAVE.doorOpen = false; CAVE.doorT = 0; CAVE.won = false;
  CAVE.steps = 0; CAVE.walked = 0; CAVE.bob = 0;
  CAVE.visited = {}; CAVE.visitedN = 0; CAVE.miniDirty = true;
  var p = CAVE.player;
  p.x = caveCellX(CAVE.start.c); p.z = caveCellZ(CAVE.start.r);
  var nb = caveCellNeighbors(CAVE.S, CAVE.start.r, CAVE.start.c);
  var dir = nb.length ? nb[0] : { dx: 0, dz: 1 };
  p.yaw = Math.atan2(dir.dx, dir.dz); p.pitch = 0.03;
  CAVE.visited[CAVE.start.r + ',' + CAVE.start.c] = 1; CAVE.visitedN = 1;
  CAVE.stick.x = 0; CAVE.stick.y = 0; CAVE.stick.on = false; CAVE.keys = {}; CAVE.drag = null;
  CAVE.near = null; CAVE.actKey = '';
  if (CAVE.el.win) CAVE.el.win.classList.add('hidden');
  if (CAVE.el.act) CAVE.el.act.classList.add('hidden');
  if (CAVE.el.stickKnob) CAVE.el.stickKnob.style.transform = 'translate(-50%,-50%)';
  caveCrystalReset();
  cavePaintObjects();
  caveHudPaint(true);
  /* 👁 ⚔️ (?v=189) 다시 도전 — 검기 정리 · 빌려온 아바타를 시작 칸으로 */
  try { cavePurgeFx('run-reset'); } catch (ePr) {}
  if (CAVE.av) {
    CAVE.avPrevX = CAVE.player.x; CAVE.avPrevZ = CAVE.player.z; CAVE.avSpeed = 0; CAVE.walk = 0;
    if (CAVE.av.grp) { CAVE.av.grp.position.set(CAVE.player.x, 0, CAVE.player.z); CAVE.av.grp.rotation.set(0, CAVE.player.yaw, 0); }
  }
}
function caveHudPaint(force) {
  var el = CAVE.el;
  var slN = 0, si;
  for (si = 0; si < CAVE.seals.length; si++) if (CAVE.seals[si].broken) slN++;
  if (CAVE.guardian && CAVE.guardian.broken) slN++;
  var key = CAVE.switchesOn + '|' + CAVE.chestsOpened + '|' + CAVE.steps + '|' + (CAVE.doorOpen ? 1 : 0) + '|' + slN;
  if (!force && key === CAVE.statsKey) return;
  CAVE.statsKey = key;
  if (el.swN) el.swN.textContent = '🔘 ' + CAVE.switchesOn + '/3';
  if (el.chN) el.chN.textContent = '💎 ' + CAVE.chestsOpened + '/3';
  if (el.slN) el.slN.textContent = '💠 ' + slN + '/' + CAVE.sealCount;
  if (el.stN) el.stN.textContent = '🚶 ' + CAVE.steps;
  if (el.flash) el.flash.textContent = CAVE_FLASH_LABEL[CAVE.flash] + '';
  if (el.title) el.title.textContent = '🕳️ 독도 해식동굴 미궁 · Dokdo Sea-Cave Maze';
}
function caveMiniDraw() {
  var cv = CAVE.el.mini, c = CAVE.miniCtx;
  if (!cv || !c || !CAVE.S) return;
  var W = cv.width, H = cv.height, N = CAVE_N, S = CAVE.S;
  var pad = 12, span = W - pad * 2, pitch = span / (2 * N + 1), i, r, cc, gx, gz;
  c.clearRect(0, 0, W, H);
  /* 내가 지나간 길 — 방문한 칸 바닥 + 그 칸을 둘러싼 벽선만 (안개 걷힘) */
  for (var key in CAVE.visited) {
    if (!CAVE.visited.hasOwnProperty(key)) continue;
    var pr = key.split(','), vr = +pr[0], vc = +pr[1];
    gx = 2 * vc + 1; gz = 2 * vr + 1;
    c.fillStyle = 'rgba(62,214,255,0.26)';
    c.fillRect(pad + gx * pitch, pad + gz * pitch, pitch, pitch);
    /* 4방향 벽선 */
    c.strokeStyle = 'rgba(255,216,122,0.95)'; c.lineWidth = 2;
    var x0 = pad + gx * pitch, y0 = pad + gz * pitch, x1 = x0 + pitch, y1 = y0 + pitch;
    if (S[gz][gx - 1] === 1) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0, y1); c.stroke(); }
    if (S[gz][gx + 1] === 1) { c.beginPath(); c.moveTo(x1, y0); c.lineTo(x1, y1); c.stroke(); }
    if (S[gz - 1][gx] === 1) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.stroke(); }
    if (S[gz + 1][gx] === 1) { c.beginPath(); c.moveTo(x0, y1); c.lineTo(x1, y1); c.stroke(); }
  }
  /* 시작점 */
  c.fillStyle = '#7cf5a4';
  c.beginPath(); c.arc(pad + (2 * CAVE.start.c + 1 + 0.5) * pitch, pad + (2 * CAVE.start.r + 1 + 0.5) * pitch, pitch * 0.62, 0, 6.29); c.fill();
  /* 켠 스위치 · 연 상자만 표시 */
  for (i = 0; i < CAVE.switches.length; i++) if (CAVE.switches[i].on) {
    c.fillStyle = '#ffd76a';
    c.beginPath(); c.arc(pad + (2 * CAVE.switches[i].c + 1.5) * pitch, pad + (2 * CAVE.switches[i].r + 1.5) * pitch, pitch * 0.82, 0, 6.29); c.fill();
  }
  for (i = 0; i < CAVE.chests.length; i++) if (CAVE.chests[i].on) {
    c.fillStyle = '#67e8f9';
    var mx = pad + (2 * CAVE.chests[i].c + 1.5) * pitch, my = pad + (2 * CAVE.chests[i].r + 1.5) * pitch, d = pitch * 0.9;
    c.beginPath(); c.moveTo(mx, my - d); c.lineTo(mx + d, my); c.lineTo(mx, my + d); c.lineTo(mx - d, my); c.closePath(); c.fill();
  }
  /* 황금 출구 — 문이 열렸거나 출구 칸을 찾았을 때 */
  if (CAVE.doorOpen || CAVE.visited[CAVE.exit.r + ',' + CAVE.exit.c]) {
    c.fillStyle = CAVE.doorOpen ? '#ffe066' : 'rgba(255,224,102,0.7)';
    c.beginPath(); c.arc(pad + (2 * CAVE.exit.c + 1.5) * pitch, pad + (2 * CAVE.exit.r + 1.5) * pitch, pitch * 1.0, 0, 6.29); c.fill();
  }
  /* 플레이어 화살표 */
  var p = CAVE.player;
  var gpx = p.x / CAVE_U + N, gpz = p.z / CAVE_U + N;
  var sx = pad + (gpx + 0.5) * pitch, sy = pad + (gpz + 0.5) * pitch;
  var fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(sx, sy, pitch * 0.72, 0, 6.29); c.fill();
  c.strokeStyle = '#2aa0c4'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + fx * pitch * 2.2, sy + fz * pitch * 2.2); c.stroke();
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(sx + fx * pitch * 2.2, sy + fz * pitch * 2.2, pitch * 0.42, 0, 6.29); c.fill();
}

/* ══════════════════════════════════════════════════════════════════════════
   프레임 (본관 animate 가 대신 호출) — 열려 있을 때만 구동
   ══════════════════════════════════════════════════════════════════════════ */
function caveMazeFrame(dt) {
  if (!CAVE.open) return false;
  try { caveFxWallCheck(); } catch (eWc) {}   /* ⚔️ (?v=189) 벽시계 만료 — 프레임이 멈춰도 검기·파편이 남지 않는다 */
  if (document.hidden) return true;
  if (!CAVE.built || !CAVE.renderer) return true;
  dt = Math.min(dt || 0.016, 0.05);
  CAVE.elapsed += dt; CAVE.frames++;
  caveUpdate(dt);
  try { CAVE.renderer.render(CAVE.scene, CAVE.camera); } catch (e) {}
  return true;
}
function caveUpdate(dt) {
  var p = CAVE.player, st = CAVE.stick, k = CAVE.keys, i;
  /* ── 입력 → 이동/회전 ── */
  if (!CAVE.won) {
    var fwd = (st.y || 0) + ((k.w || k.arrowup) ? 1 : 0) - ((k.s || k.arrowdown) ? 1 : 0);
    var turn = (st.x || 0) + ((k.d || k.arrowright) ? 1 : 0) - ((k.a || k.arrowleft) ? 1 : 0);
    if (fwd > 1) fwd = 1; if (fwd < -1) fwd = -1;
    if (turn > 1) turn = 1; if (turn < -1) turn = -1;
    if (turn) p.yaw -= turn * CAVE_TURN * dt;
    if (Math.abs(fwd) > 0.02) {
      var sp = CAVE_SPEED * (fwd < 0 ? 0.72 : 1) * fwd;
      caveMove(Math.sin(p.yaw) * sp * dt, Math.cos(p.yaw) * sp * dt);
    }
  }
  /* ── 카메라 — 1인칭(기본) ↔ 3인칭 추격(👁 단추 · ?v=189) ── */
  if (CAVE.view === 1) {
    caveUpdateThirdPerson(dt);
  } else {
    if (CAVE.av && CAVE.av.grp) CAVE.av.grp.visible = false;
    var bobY = Math.sin(CAVE.bob) * 0.032;
    CAVE.camera.position.set(p.x, CAVE_EYE + bobY, p.z);
    CAVE.camera.rotation.y = p.yaw + Math.PI;
    CAVE.camera.rotation.x = p.pitch;
    CAVE.camera.rotation.z = 0;
    CAVE.camClamped = false;
  }
  /* ⚔️ (?v=188) 신화 성검 일격 — 가벼운 화면 진동(120ms) */
  if (CAVE.shakeT > 0) {
    CAVE.shakeT = Math.max(0, CAVE.shakeT - dt);
    var shk = CAVE.shakeAmp * (CAVE.shakeT / 0.12);
    CAVE.camera.position.x += Math.sin(CAVE.elapsed * 93) * shk;
    CAVE.camera.position.y += Math.cos(CAVE.elapsed * 79) * shk * 0.7;
  }
  /* 💠 ⚔️ (?v=188) 수정 장벽 · 거대 수호 수정 — 검기 FX · 파편 · 숨쉬기 */
  caveSlashTick(dt);
  /* 👆 (?v=189) 보석 터치 반짝임 파티클 */
  caveSparkleTick(dt);
  /* ── 손전등(횃불) ── */
  var fl = 1 + 0.045 * Math.sin(CAVE.elapsed * 17.3) + 0.03 * Math.sin(CAVE.elapsed * 7.1 + 1.3);
  var spot = CAVE.spot;
  if (spot) {
    if (CAVE.flash === 2) { spot.intensity = 0; }
    else if (CAVE.flash === 1) { spot.intensity = 5.2 * fl; spot.angle = 0.74; spot.distance = 32; }
    else { spot.intensity = 3.4 * fl; spot.angle = 0.62; spot.distance = 28; }
    if (CAVE.cone) { CAVE.cone.visible = CAVE.flash !== 2 && !CAVE.lowFx; CAVE.cone.material.opacity = CAVE.flash === 1 ? 0.17 * fl : 0.11 * fl; }
  }
  /* 👁 (?v=189) 3인칭 — 손전등을 카메라(내 뒤)가 아니라 내 몸 앞에서 앞쪽으로 비춘다(가까이 있는 내 등을 태워 하얗게 날리지 않게) */
  if (CAVE.view === 1) {
    if (spot) { spot.position.set(0.08, -0.06, -2.15); spot.target.position.set(0, -0.22, -6.4); }
    if (CAVE.cone) CAVE.cone.position.set(0.04, -0.09, -4.44);
  } else {
    if (spot) { spot.position.set(0.14, -0.10, 0.05); spot.target.position.set(0, -0.30, -1); }
    if (CAVE.cone) CAVE.cone.position.set(0, -0.10, -2.24);
  }
  /* ── 황금 문 개방 애니메이션 ── */
  if (CAVE.doorOpen && CAVE.doorT < 1) {
    CAVE.doorT = Math.min(1, CAVE.doorT + dt * 1.15);
    for (i = 0; i < CAVE.bars.length; i++) {
      var b = CAVE.bars[i];
      b.scale.x = Math.max(0.02, 1 - CAVE.doorT);
      b.position.y = 0.62 + i * 0.62 + CAVE.doorT * 0.35;
      if (CAVE.doorT >= 1) b.visible = false;
    }
    if (CAVE.exitBeam) CAVE.exitBeam.material.opacity = 0.10 * CAVE.doorT;
    if (CAVE.exitHalo) CAVE.exitHalo.material.opacity = 0.50 * CAVE.doorT;
    if (CAVE.portalMat) CAVE.portalMat.opacity = 0.18 + 0.52 * CAVE.doorT;
  }
  /* ── 포탈 무지개 프리즘 캔버스 ── */
  var pt = (CAVE.lowFx ? 0.28 : 0.11);
  if (CAVE.elapsed - CAVE.portalLast > pt) { CAVE.portalLast = CAVE.elapsed; cavePaintPortal(CAVE.elapsed); }
  /* ── 빛무리 숨쉬기 ── */
  if (CAVE.haloMat) CAVE.haloMat.opacity = 0.80 + 0.10 * Math.sin(CAVE.elapsed * 2.2);
  if (CAVE.exitRune) CAVE.exitRune.material.opacity = 0.6 + 0.3 * Math.sin(CAVE.elapsed * 2.6);
  /* ── 스위치·상자 미세 연출 ── */
  for (i = 0; i < CAVE.switches.length; i++) {
    var s = CAVE.switches[i];
    if (s.halo.visible) { var hs = 0.95 + 0.14 * Math.sin(CAVE.elapsed * 3.2 + i); s.halo.scale.set(hs, hs, 1); }
  }
  for (i = 0; i < CAVE.chests.length; i++) {
    var ch = CAVE.chests[i];
    if (ch.on) {
      if (ch.lidT < 1) ch.lidT = Math.min(1, ch.lidT + dt * 3.2);
      ch.lidG.rotation.x = -1.9 * (0.5 - 0.5 * Math.cos(Math.PI * ch.lidT));
      ch.gem.position.y = 0.62 + 0.06 * Math.sin(CAVE.elapsed * 3.1 + i);
      ch.gem.rotation.y = CAVE.elapsed * 1.6 + i;
    } else {
      ch.pillarMat.opacity = 0.09 + 0.03 * Math.sin(CAVE.elapsed * 2.4 + i * 1.4);
    }
  }
  /* ── 다이내믹 포인트 라이트 2개 — 가까운 발광체로 재배치 ── */
  if (CAVE.p1) {
    var near = [], L = CAVE.lights;
    for (i = 0; i < L.length; i++) {
      var e = L[i], dx = e.x - p.x, dz = e.z - p.z, d2 = dx * dx + dz * dz;
      if (d2 < 64) near.push({ e: e, d2: d2 });
    }
    near.sort(function (a, b) { return a.d2 - b.d2; });
    for (i = 0; i < 2; i++) {
      var lt = i === 0 ? CAVE.p1 : CAVE.p2;
      if (!lt) continue;
      if (CAVE.lowFx && i === 1) { lt.intensity = 0; continue; }
      var ne = near[i];
      if (!ne) { lt.intensity = 0; continue; }
      var dd = Math.sqrt(ne.d2);
      lt.position.set(ne.e.x, ne.e.y || 1.2, ne.e.z);
      caveLin(lt.color, ne.e.color);
      lt.intensity = (ne.e.strength || 0.8) * Math.max(0, 1 - dd / 8.5) * (CAVE.lowFx ? 1.4 : 2.0);
    }
  }
  /* ── 먼지·빛가루 ── */
  if (CAVE.dust && CAVE.dustBase) {
    var arr = CAVE.dust.geometry.attributes.position.array, n = CAVE.dustN;
    for (i = 0; i < n; i++) {
      var b0 = CAVE.dustBase[i], ph = b0[3] + CAVE.elapsed * 0.35;
      var ox = ((b0[0] + Math.sin(ph + i) * 0.5 + 7) % 14 + 14) % 14 - 7;
      var oz = ((b0[2] + Math.cos(ph * 0.8 + i * 0.7) * 0.5 + 7) % 14 + 14) % 14 - 7;
      var oy = b0[1] + Math.sin(ph * 1.3 + i * 0.3) * 0.25;
      arr[i * 3] = p.x + ox; arr[i * 3 + 1] = oy; arr[i * 3 + 2] = p.z + oz;
    }
    CAVE.dust.geometry.attributes.position.needsUpdate = true;
  }
  /* ── 가까운 오브젝트 문맥 단추 ── */
  if (!CAVE.won) {
    var nr = caveFindNear();
    CAVE.near = nr;
    caveNearChanged(nr);
  }
  /* ── 미니맵 · HUD ── */
  if (CAVE.miniDirty || CAVE.elapsed - CAVE.miniLast > 0.14) { CAVE.miniDirty = false; CAVE.miniLast = CAVE.elapsed; caveMiniDraw(); }
  caveHudPaint();
  /* ── 안내 문구 자동 숨김 ── */
  if (CAVE.el.hint && CAVE.el.hint.classList.contains('show') && CAVE.elapsed > CAVE.hintUntil) CAVE.el.hint.classList.remove('show');
}

/* ══════════════════════════════════════════════════════════════════════════
   입력 (조이스틱 · 드래그 시점 · 키보드) — 동굴이 열려 있을 때만
   ══════════════════════════════════════════════════════════════════════════ */
function caveStickSet(ev) {
  var st = CAVE.stick, el = CAVE.el.stick;
  var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  var max = r.width * 0.34;
  var dx = ev.clientX - cx, dy = ev.clientY - cy, d = Math.hypot(dx, dy);
  if (d > max) { dx = dx / d * max; dy = dy / d * max; d = max; }
  st.x = dx / max; st.y = -dy / max;
  if (CAVE.el.stickKnob) CAVE.el.stickKnob.style.transform = 'translate(calc(-50% + ' + dx.toFixed(1) + 'px), calc(-50% + ' + dy.toFixed(1) + 'px))';
}
function caveOnStickDown(ev) {
  ev.preventDefault(); ev.stopPropagation();
  var st = CAVE.stick; st.on = true; st.id = ev.pointerId;
  try { CAVE.el.stick.setPointerCapture(ev.pointerId); } catch (e) {}
  caveStickSet(ev);
}
function caveOnStickMove(ev) { if (!CAVE.stick.on || ev.pointerId !== CAVE.stick.id) return; ev.preventDefault(); caveStickSet(ev); }
function caveOnStickUp(ev) {
  if (ev.pointerId !== CAVE.stick.id) return;
  var st = CAVE.stick; st.on = false; st.id = null; st.x = 0; st.y = 0;
  if (CAVE.el.stickKnob) CAVE.el.stickKnob.style.transform = 'translate(-50%,-50%)';
}
function caveOnCvDown(ev) {
  var t = ev.target;
  if (t !== CAVE.el.root && !(t && t.id === 'caveVignette')) return;
  /* 👆 (?v=189) 탭/드래그 구분 — 12px 넘게 움직여야 시점 회전(드래그) 시작, 짧게 톡 누르면 3D 터치 */
  CAVE.drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, sx: ev.clientX, sy: ev.clientY, t: caveWallNow(), moved: false };
  try { CAVE.el.root.setPointerCapture(ev.pointerId); } catch (e) {}
}
function caveOnCvMove(ev) {
  var d = CAVE.drag; if (!d || ev.pointerId !== d.id) return;
  var dx = ev.clientX - d.x, dy = ev.clientY - d.y; d.x = ev.clientX; d.y = ev.clientY;
  if (!d.moved && Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy) > CAVE_TAP_MOVE) d.moved = true;
  if (!d.moved) return;
  CAVE.player.yaw -= dx * 0.0048;
  CAVE.player.pitch = Math.max(-0.7, Math.min(0.7, CAVE.player.pitch - dy * 0.0032));
}
function caveOnCvUp(ev) {
  var d = CAVE.drag; if (!d || ev.pointerId !== d.id) return;
  CAVE.drag = null;
  var moved = Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy);
  var held = caveWallNow() - d.t;
  if (!d.moved && moved < CAVE_TAP_MOVE && held < CAVE_TAP_MS) {
    try { caveTapAt(ev.clientX, ev.clientY); } catch (eT) {}
  }
}
function caveOnKeyDown(ev) {
  if (!CAVE.open) return;
  var k = String(ev.key || '').toLowerCase();
  if (k === 'escape') { caveMazeClose(); return; }
  if (k === 'f') { caveFlashCycle(); return; }
  if (k === 'v') { caveViewToggle(); return; }
  if (k === ' ' || k === 'enter') { if (!CAVE.won) { caveContextAct(); ev.preventDefault(); } return; }
  if (k === 'w' || k === 'a' || k === 's' || k === 'd' || k === 'arrowup' || k === 'arrowdown' || k === 'arrowleft' || k === 'arrowright') {
    CAVE.keys[k] = true; ev.preventDefault();
  }
}
function caveOnKeyUp(ev) { var k = String(ev.key || '').toLowerCase(); if (CAVE.keys[k]) delete CAVE.keys[k]; }
function caveBindInput() {
  var el = CAVE.el;
  if (!CAVE.bound) {
    CAVE.bound = true;
    el.root.addEventListener('pointerdown', caveOnCvDown);
    el.root.addEventListener('pointermove', caveOnCvMove);
    el.root.addEventListener('pointerup', caveOnCvUp);
    el.root.addEventListener('pointercancel', caveOnCvUp);
    el.stick.addEventListener('pointerdown', caveOnStickDown);
    el.stick.addEventListener('pointermove', caveOnStickMove);
    el.stick.addEventListener('pointerup', caveOnStickUp);
    el.stick.addEventListener('pointercancel', caveOnStickUp);
    el.close.addEventListener('click', caveMazeClose);
    el.flash.addEventListener('click', function (ev) { ev.stopPropagation(); caveFlashCycle(); });
    if (el.view) el.view.addEventListener('click', function (ev) { ev.stopPropagation(); caveViewToggle(); });
    el.act.addEventListener('click', function (ev) { ev.stopPropagation(); caveContextAct(); });
    if (el.winAgain) el.winAgain.addEventListener('click', function () { caveRunReset(); });
    if (el.winClose) el.winClose.addEventListener('click', caveMazeClose);
    window.addEventListener('keydown', caveOnKeyDown);
    window.addEventListener('keyup', caveOnKeyUp);
  }
}
function caveFlashCycle() {
  CAVE.flash = (CAVE.flash + 1) % 3;
  if (CAVE.el.flash) CAVE.el.flash.textContent = CAVE_FLASH_LABEL[CAVE.flash];
  caveToast(CAVE.flash === 2 ? '🔦 불빛을 껐어요 — 야광 광석빛만 보여요 · Torch off' : ('🔦 ' + CAVE_FLASH_LABEL[CAVE.flash]), 1800);
  return CAVE.flash;
}

/* ══════════════════════════════════════════════════════════════════════════
   👁 ⚔️ (?v=189) 동굴 1인칭 ↔ 3인칭 시점 + 검기 벽시계 정리
   · 회장님 제보(2027-01-01 19:38 실기기 캡처): "시점 버튼 없어" · "검기가 남아 안 없어져"
   · 우상단 「🔦 불빛」 아래 「👁 3인칭 / 1인칭」 단추로 전환(입장 기본 1인칭 그대로).
   · 3인칭: 본관의 내 아바타(회장님 토끼 + 신화 성검·오라)를 동굴 씬에 잠시 빌려와 플레이어 뒤 2.45m·위 약 1.7m
     추격 카메라로 따라간다. 벽 격자(0.20m 여유)에 걸리면 카메라를 벽 앞까지 당겨 절대 벽 밖으로 나가지 않는다.
     동굴을 닫을 때 아바타의 원래 부모·위치·회전·크기·보이기를 100% 복원한다.
   ══════════════════════════════════════════════════════════════════════════ */
function caveWallNow() {
  try { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); } catch (e) { return Date.now(); }
}
function caveViewLabel() {
  if (CAVE.el.view) CAVE.el.view.textContent = CAVE_VIEW_LABEL[CAVE.view === 1 ? 1 : 0];
}
function caveViewSet(v) {
  CAVE.view = (v === 1) ? 1 : 0;
  caveViewLabel();
  if (CAVE.av && CAVE.av.grp) CAVE.av.grp.visible = (CAVE.view === 1);
  if (CAVE.view === 1) { CAVE.avPrevX = CAVE.player.x; CAVE.avPrevZ = CAVE.player.z; CAVE.avSpeed = 0; }
  CAVE.camClamped = false;
  return CAVE.view;
}
function caveViewToggle() {
  var v = caveViewSet(CAVE.view === 1 ? 0 : 1);
  caveToast(v === 1 ? '👁 3인칭 시점 — 내 캐릭터를 뒤에서 따라갑니다 · 3rd Person'
                     : '👁 1인칭 시점 — 내 눈으로 직접 봅니다 · 1st Person', 1700);
  return v;
}
/* 내 아바타를 동굴 씬에 잠시 빌려온다 — 보이는 모습(토끼·성검·오라) 그대로, 원래 상태는 av 에 저장 */
function caveAvatarBorrow() {
  if (CAVE.av) return CAVE.av;
  var g = caveBridge(), st = g.state;
  var fig = st && st.fig, grp = fig && fig.group;
  if (!grp || !CAVE.scene) return null;
  CAVE.av = { grp: grp, fig: fig, parts: st.avatarParts || (fig && fig.parts) || null, parent: grp.parent || st.scene,
    pos: grp.position.clone(), quat: grp.quaternion.clone(), scale: grp.scale.clone(), visible: grp.visible };
  try { grp.traverse(function (o) { if (o.userData) o.userData.sharedFx = true; }); } catch (e1) {}
  try { if (grp.parent) grp.parent.remove(grp); } catch (e2) {}
  try { CAVE.scene.add(grp); } catch (e3) {}
  grp.position.set(CAVE.player.x, 0, CAVE.player.z);
  grp.rotation.set(0, CAVE.player.yaw, 0);
  grp.scale.set(1, 1, 1);
  grp.visible = (CAVE.view === 1);
  CAVE.avPrevX = CAVE.player.x; CAVE.avPrevZ = CAVE.player.z; CAVE.avSpeed = 0; CAVE.walk = 0;
  return CAVE.av;
}
/* 빌려온 아바타를 원래 자리(본관 씬·위치·회전·크기·보이기)로 100% 복원 */
function caveAvatarRestore() {
  var av = CAVE.av; if (!av) return false;
  CAVE.av = null;
  try { if (av.grp.parent) av.grp.parent.remove(av.grp); } catch (e1) {}
  try {
    av.grp.position.copy(av.pos);
    av.grp.quaternion.copy(av.quat);
    av.grp.scale.copy(av.scale);
    av.grp.visible = av.visible;
    if (av.parent) av.parent.add(av.grp);
    else { var st = caveBridge().state; if (st && st.scene) st.scene.add(av.grp); }
  } catch (e2) {}
  return true;
}
/* ⚔️ (?v=189) 동굴 검기 벽시계 만료 — age 가 멈춰도(frames 0·탭 숨김) life+0.25초 뒤 반드시 지운다 */
function caveFxWallCheck() {
  if (!CAVE.fx.length && !CAVE.frags.length) return;
  var nowMs = caveWallNow(), i, tools = null;
  for (i = CAVE.fx.length - 1; i >= 0; i--) {
    var f = CAVE.fx[i];
    if (f.bornAt && (nowMs - f.bornAt) >= (f.life + 0.25) * 1000) {
      if (!tools) tools = caveSlashTools();
      try { if (f.u) f.u.g = f.u.g || f.g; if (tools && tools.dispose) tools.dispose(f.u); } catch (e1) {}
      try { if (f.g && f.g.parent) f.g.parent.remove(f.g); } catch (e2) {}
      CAVE.fx.splice(i, 1);
    }
  }
  for (i = CAVE.frags.length - 1; i >= 0; i--) {
    var fr = CAVE.frags[i];
    if (fr.bornAt && (nowMs - fr.bornAt) >= (fr.life + 0.25) * 1000) {
      try { if (fr.m && fr.m.parent) fr.m.parent.remove(fr.m); if (fr.mat && fr.mat.dispose) fr.mat.dispose(); } catch (e3) {}
      CAVE.frags.splice(i, 1);
    }
  }
}
function cavePurgeFx(reason) {
  var i, tools = CAVE.fx.length ? caveSlashTools() : null;
  for (i = CAVE.fx.length - 1; i >= 0; i--) {
    var f = CAVE.fx[i];
    try { if (f.u) f.u.g = f.u.g || f.g; if (tools && tools.dispose) tools.dispose(f.u); } catch (e1) {}
    try { if (f.g && f.g.parent) f.g.parent.remove(f.g); } catch (e2) {}
  }
  CAVE.fx = [];
  for (i = CAVE.frags.length - 1; i >= 0; i--) {
    var fr = CAVE.frags[i];
    try { if (fr.m && fr.m.parent) fr.m.parent.remove(fr.m); if (fr.mat && fr.mat.dispose) fr.mat.dispose(); } catch (e3) {}
  }
  CAVE.frags = [];
  for (i = CAVE.sparkles.length - 1; i >= 0; i--) { try { caveRemoveSparkle(CAVE.sparkles[i]); } catch (eSp) {} }
  CAVE.sparkles = [];
  CAVE.slashCd = 0; CAVE.shakeT = 0; CAVE.lastPurge = reason || '';
  return 0;
}
/* 3인칭 카메라 충돌 — 벽 격자 + 미로 밖(반지름 0.20m 여유) */
function caveCamBlocked(x, z) {
  var N = CAVE_N, U = CAVE_U, S = CAVE.S;
  if (!S) return true;
  var cgx = Math.floor(x / U + N + 0.5), cgz = Math.floor(z / U + N + 0.5), gx, gz;
  for (gz = cgz - 1; gz <= cgz + 1; gz++) for (gx = cgx - 1; gx <= cgx + 1; gx++) {
    if (gx < 0 || gz < 0 || gx > 2 * N || gz > 2 * N) return true;
    if (S[gz][gx] !== 1) continue;
    var cx = caveGxX(gx), cz = caveGzZ(gz);
    var hx = (gx % 2 === 0) ? CAVE_T / 2 : CAVE_P / 2;
    var hz = (gz % 2 === 0) ? CAVE_T / 2 : CAVE_P / 2;
    var dx = Math.abs(x - cx) - hx, dz = Math.abs(z - cz) - hz;
    if (dx < 0) dx = 0; if (dz < 0) dz = 0;
    if (dx * dx + dz * dz < 0.20 * 0.20) return true;
  }
  return false;
}
/* ══════════════════════════════════════════════════════════════════════════
   👆 (?v=189) 동굴 3D 직접 터치 — 화면에 보이는 수정·상자·스위치·보석을 손가락으로 톡
   · 회장님 제보(2027-01-01 20:46 실기기 캡처): "보석을 텃치해도 반응이 없어"
   · 짧은 탭(손가락 이동 < 12px · 350ms 미만)만 인식 — 시점 드래그(12px 넘게 움직임)와 구분.
   · 수정 장벽·거대 수호 수정: 4m 안이면 즉시 베기(⚔️) · 상자·스위치: 4m 안이면 즉시 열기/켜기 · 4m 밖이면 안내 토스트.
   · 장식 야광 수정(벽의 보석): 반짝이 파티클 + 은은한 차임 + "💎 영롱한 독도 수정이 반짝여요!"
   ══════════════════════════════════════════════════════════════════════════ */
var CAVE_TOUCH_REACH = 4.0;
var CAVE_TAP_MOVE = 12, CAVE_TAP_MS = 350;
function cavePickAt(cx, cy) {
  var THREE = window.THREE;
  if (!THREE || !CAVE.scene || !CAVE.camera || !CAVE.el.root) return null;
  if (!CAVE.ray) { CAVE.ray = new THREE.Raycaster(); CAVE.rayNdc = new THREE.Vector2(); }
  var rc = CAVE.el.root.getBoundingClientRect();
  if (!rc.width || !rc.height) return null;
  CAVE.rayNdc.set(((cx - rc.left) / rc.width) * 2 - 1, -((cy - rc.top) / rc.height) * 2 + 1);
  try { CAVE.ray.setFromCamera(CAVE.rayNdc, CAVE.camera); } catch (e) { return null; }
  var ray = CAVE.ray, i, j, hs, best = null;
  function consider(obj, kind, idx, recursive) {
    try { hs = ray.intersectObject(obj, recursive !== false); } catch (e2) { return; }
    for (j = 0; j < hs.length; j++) {
      var h = hs[j];
      if (!h || !isFinite(h.distance)) continue;
      if (!best || h.distance < best.distance) {
        var pt = h.point || { x: 0, y: 0, z: 0 };
        best = { kind: kind, idx: idx, distance: h.distance, hx: pt.x, hy: pt.y, hz: pt.z, instanceId: (h.instanceId != null ? h.instanceId : -1) };
      }
      break;      /* 이 물체의 가장 가까운 교차점만 후보 */
    }
  }
  for (i = 0; i < CAVE.seals.length; i++) if (CAVE.seals[i].grp && CAVE.seals[i].grp.visible && !CAVE.seals[i].broken) consider(CAVE.seals[i].grp, 'seal', i, true);
  if (CAVE.guardian && CAVE.guardian.grp && CAVE.guardian.grp.visible && !CAVE.guardian.broken) consider(CAVE.guardian.grp, 'guardian', 0, true);
  for (i = 0; i < CAVE.switches.length; i++) if (CAVE.switches[i].grp) consider(CAVE.switches[i].grp, 'switch', i, true);
  for (i = 0; i < CAVE.chests.length; i++) if (CAVE.chests[i].grp) consider(CAVE.chests[i].grp, 'chest', i, true);
  if (CAVE.crystalMesh) consider(CAVE.crystalMesh, 'gem', -1, false);
  return best;
}
function caveRemoveSparkle(sp) {
  if (!sp) return;
  try { if (sp.pts && sp.pts.parent) sp.pts.parent.remove(sp.pts); } catch (e1) {}
  try { if (sp.pts && sp.pts.geometry) sp.pts.geometry.dispose(); } catch (e2) {}
  try { if (sp.mat && sp.mat.dispose) sp.mat.dispose(); } catch (e3) {}
}
/* 장식 야광 수정 터치 — 반짝이 파티클 폭발(작은 별가루가 피어오르며 사라진다) */
function caveGemSparkle(x, y, z, colorHex) {
  var THREE = window.THREE;
  if (!THREE || !CAVE.scene) return;
  try {
    var n = CAVE.lowFx ? 6 : 14, i;
    var pos = new Float32Array(n * 3), col = new Float32Array(n * 3), vel = new Float32Array(n * 3);
    var base = new THREE.Color(colorHex || 0xffe9a6);
    for (i = 0; i < n; i++) {
      pos[i * 3] = x + (Math.random() - 0.5) * 0.16;
      pos[i * 3 + 1] = y + (Math.random() - 0.5) * 0.16;
      pos[i * 3 + 2] = z + (Math.random() - 0.5) * 0.16;
      var a = Math.random() * 6.2832, sp = 0.35 + Math.random() * 0.9;
      vel[i * 3] = Math.cos(a) * sp; vel[i * 3 + 1] = 0.55 + Math.random() * 1.15; vel[i * 3 + 2] = Math.sin(a) * sp;
      var cc = (i % 3 === 0) ? new THREE.Color(0xffffff) : base;
      col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    var m = new THREE.PointsMaterial({ size: 0.17, map: CAVE.haloTex, vertexColors: true, transparent: true, opacity: 1.0,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, toneMapped: false });
    var pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 9;
    CAVE.scene.add(pts);
    CAVE.sparkles.push({ pts: pts, mat: m, pos: pos, vel: vel, n: n, age: 0, life: 0.75, bornAt: caveWallNow() });
    while (CAVE.sparkles.length > 8) { caveRemoveSparkle(CAVE.sparkles.shift()); }
  } catch (e) {}
}
function caveSparkleTick(dt) {
  if (!CAVE.sparkles || !CAVE.sparkles.length) return;
  var nowMs = caveWallNow(), i, k;
  for (i = CAVE.sparkles.length - 1; i >= 0; i--) {
    var s = CAVE.sparkles[i]; s.age += dt;
    var wallGone = s.bornAt && (nowMs - s.bornAt) >= (s.life + 0.25) * 1000;
    if (s.age >= s.life || wallGone) { caveRemoveSparkle(s); CAVE.sparkles.splice(i, 1); continue; }
    var p = Math.min(1, s.age / s.life), arr = s.pos;
    for (k = 0; k < s.n; k++) {
      arr[k * 3] += s.vel[k * 3] * dt;
      arr[k * 3 + 1] += s.vel[k * 3 + 1] * dt;
      arr[k * 3 + 2] += s.vel[k * 3 + 2] * dt;
      s.vel[k * 3 + 1] -= 1.5 * dt;
    }
    s.pts.geometry.attributes.position.needsUpdate = true;
    s.mat.opacity = Math.max(0, 1 - p * p);
    s.mat.size = 0.17 * (1 - 0.40 * p);
  }
}
/* 은은한 보석 차임 — 기존 AudioContext 가 있으면 재사용, 없으면 하나만 만들어 재사용 */
function caveAudioCtx() {
  try {
    var g = caveBridge();
    if (g.AMBIENCE && g.AMBIENCE.ctx) return g.AMBIENCE.ctx;
    if (g.DECK_SURF && g.DECK_SURF.ctx) return g.DECK_SURF.ctx;
    if (g.SPACE_AUDIO && g.SPACE_AUDIO.ctx) return g.SPACE_AUDIO.ctx;
  } catch (e) {}
  try { var t = caveSlashTools(); var S = t && t.state ? t.state() : null; if (S && S.ac) return S.ac; } catch (e2) {}
  try {
    if (!CAVE.ac) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) CAVE.ac = new AC(); }
    return CAVE.ac || null;
  } catch (e3) { return null; }
}
function caveGemChime(colorHex) {
  try {
    var ctx = caveAudioCtx(); if (!ctx) return false;
    if (ctx.state === 'suspended') { var pr = ctx.resume(); if (pr && pr.catch) pr.catch(function () {}); }
    var t0 = ctx.currentTime + 0.01, i;
    var freqs = [1568, 2093, 2637, 3136];
    var idx = Math.abs(Math.floor((colorHex || 0) / 1000)) % freqs.length, f = freqs[idx];
    for (i = 0; i < 2; i++) {
      var o = ctx.createOscillator(), gg = ctx.createGain(), at = t0 + i * 0.05;
      o.type = i ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(f * (i ? 1.5 : 1), at);
      gg.gain.setValueAtTime(0.0001, at);
      gg.gain.exponentialRampToValueAtTime(i ? 0.05 : 0.085, at + 0.02);
      gg.gain.exponentialRampToValueAtTime(0.0001, at + 0.30);
      o.connect(gg);
      if (ctx.createStereoPanner) { var pn = ctx.createStereoPanner(); pn.pan.value = i ? 0.25 : -0.2; gg.connect(pn); pn.connect(ctx.destination); }
      else gg.connect(ctx.destination);
      o.start(at); o.stop(at + 0.34);
    }
    return true;
  } catch (e) { return false; }
}
/* 짧은 탭 → 3D 레이캐스트 → 대상별 반응 */
function caveTapAt(cx, cy) {
  if (!CAVE.open || CAVE.won) return null;
  var pick = cavePickAt(cx, cy);
  if (!pick) return null;
  var p = CAVE.player, dist = Math.hypot(pick.hx - p.x, pick.hz - p.z);
  CAVE.lastTap = { kind: pick.kind, idx: pick.idx, dist: Math.round(dist * 100) / 100, at: Math.round((CAVE.elapsed || 0) * 100) / 100 };
  if (pick.kind === 'gem') {
    var cd = (CAVE.crystalData && pick.instanceId >= 0) ? CAVE.crystalData[pick.instanceId] : null;
    caveGemSparkle(pick.hx, pick.hy, pick.hz, cd ? cd.color : 0xffe9a6);
    caveGemChime(cd ? cd.color : 0);
    if ((CAVE.elapsed || 0) - (CAVE.gemToastAt || -9) > 2.2) {
      CAVE.gemToastAt = CAVE.elapsed || 0;
      caveToast('💎 영롱한 독도 수정이 반짝여요! · Dokdo crystal sparkles', 1900);
    }
    CAVE.lastTap.result = 'gem';
    return 'gem';
  }
  if (dist > CAVE_TOUCH_REACH) {
    CAVE.lastTap.result = 'far';
    caveToast('조금 더 가까이 다가가서 터치해 주세요! ✨ · Come a little closer', 2000);
    return 'far';
  }
  if (pick.kind === 'seal' || pick.kind === 'guardian') {
    var ok = caveCrystalSlash(pick.kind, pick.idx);
    if (!ok && CAVE.slashCd > 0) caveToast('⚔️ 잠깐 — 칼을 다시 들 준비 중이에요! · One moment', 900);
    CAVE.lastTap.result = ok ? 'slash' : 'busy';
    return CAVE.lastTap.result;
  }
  if (pick.kind === 'switch') {
    var sw = CAVE.switches[pick.idx];
    if (sw && sw.on) { CAVE.lastTap.result = 'already'; caveToast('🔘 이미 켜져 있는 스위치예요!', 1400); return 'already'; }
    var ok2 = caveSwitchOn(pick.idx); CAVE.lastTap.result = ok2 ? 'switch' : 'noop';
    return CAVE.lastTap.result;
  }
  if (pick.kind === 'chest') {
    var ch = CAVE.chests[pick.idx];
    if (ch && ch.on) { CAVE.lastTap.result = 'already'; caveToast('💎 이미 열어 본 보물상자예요!', 1400); return 'already'; }
    var ok3 = caveChestOpen(pick.idx); CAVE.lastTap.result = ok3 ? 'chest' : 'noop';
    return CAVE.lastTap.result;
  }
  return null;
}
/* 3인칭 추격 카메라 — 내 아바타 배치·걷기 애니메이션·벽 앞으로 당긴 카메라 */
function caveUpdateThirdPerson(dt) {
  var p = CAVE.player, cam = CAVE.camera;
  var av = CAVE.av || caveAvatarBorrow();
  if (av && av.grp) {
    var grp = av.grp, g = caveBridge(), st = g.state;
    grp.visible = true;
    grp.position.set(p.x, 0, p.z);
    grp.rotation.set(0, p.yaw, 0);
    var px = (CAVE.avPrevX == null) ? p.x : CAVE.avPrevX, pz = (CAVE.avPrevZ == null) ? p.z : CAVE.avPrevZ;
    var mvx = p.x - px, mvz = p.z - pz;
    CAVE.avPrevX = p.x; CAVE.avPrevZ = p.z;
    var spd = dt > 0.0001 ? Math.min(8, Math.hypot(mvx, mvz) / dt) : 0;
    CAVE.avSpeed += (spd - CAVE.avSpeed) * Math.min(1, dt * 10);
    CAVE.walk += dt * Math.max(0.4, spd) * 1.9;
    try { if (g.animateFigure && av.fig) g.animateFigure(av.fig, av.parts || (st && st.avatarParts), dt, CAVE.walk, CAVE.avSpeed, CAVE.elapsed); } catch (eA) {}
    try { if (g.auraTick) g.auraTick(dt); } catch (eU) {}
  }
  var fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
  var pivotY = 1.25;
  var elev = Math.max(0.08, Math.min(0.95, 0.22 - p.pitch * 0.95));
  var D = 2.45, backH = Math.cos(elev) * D, camUp = Math.sin(elev) * D;
  var maxH = 0, t, step = 0.12;
  for (t = step; t <= backH + 0.001; t += step) {
    if (caveCamBlocked(p.x - fx * t, p.z - fz * t)) break;
    maxH = t;
  }
  if (maxH < 0.5) maxH = Math.min(backH, 0.5);
  var ratio = backH > 0.01 ? maxH / backH : 1;
  var camX = p.x - fx * maxH, camZ = p.z - fz * maxH;
  var camY = pivotY + camUp * (0.62 + 0.38 * ratio);
  if (camY > CAVE_H - 0.30) camY = CAVE_H - 0.30;
  cam.position.set(camX, camY + Math.sin(CAVE.bob) * 0.02, camZ);
  var lookY = Math.max(0.42, Math.min(2.55, 1.18 + p.pitch * 1.6));
  cam.lookAt(p.x + fx * 1.15, lookY, p.z + fz * 1.15);
  CAVE.camClamped = (ratio < 0.999);
}

/* ══════════════════════════════════════════════════════════════════════════
   열기 / 닫기
   ══════════════════════════════════════════════════════════════════════════ */
function caveBindEls() {
  var $ = function (id) { return document.getElementById(id); };
  var el = CAVE.el;
  el.root = $('caveMaze'); el.mini = $('caveMini'); el.stats = $('caveStats');
  el.swN = $('caveSwN'); el.chN = $('caveChN'); el.slN = $('caveSlN'); el.stN = $('caveStN');
  el.close = $('caveClose'); el.flash = $('caveFlash'); el.view = $('caveView'); el.act = $('caveAct'); el.title = $('caveTitle');
  el.hint = $('caveHint'); el.stick = $('caveStick'); el.stickKnob = $('caveStickKnob');
  el.win = $('caveWin'); el.winStats = $('caveWinStats'); el.winReward = $('caveWinReward');
  el.winAgain = $('caveWinAgain'); el.winClose = $('caveWinClose'); el.confetti = $('caveConfetti');
  if (el.mini && !CAVE.miniCtx) CAVE.miniCtx = el.mini.getContext('2d');
}
function caveResize() {
  if (!CAVE.camera) return;
  var w = window.innerWidth, h = window.innerHeight;
  CAVE.camera.aspect = w / Math.max(1, h);
  CAVE.camera.updateProjectionMatrix();
}
function caveMazeOpen() {
  if (CAVE.open) return true;
  if (!window.THREE) { caveToast('⚠️ 3D 엔진을 불러오지 못했어요'); return false; }
  caveBindEls();
  if (!CAVE.el.root) return false;
  caveSaveLoad();
  caveBuildScene();
  if (!CAVE.built) return false;
  try {
    var rr = CAVE.renderer;
    if (CAVE.prevDpr == null) CAVE.prevDpr = rr.getPixelRatio();
    if (CAVE.lowFx && rr.getPixelRatio() !== 1) rr.setPixelRatio(1);
    if (CAVE.prevClear == null) { CAVE.prevClear = rr.getClearColor(new THREE.Color()).getHex(); CAVE.prevAlpha = rr.getClearAlpha(); }
    rr.setClearColor(0x02040a, 1);
  } catch (eR) {}
  CAVE.open = true; CAVE.elapsed = 0; CAVE.frames = 0; CAVE.portalLast = -9;
  /* ⚔️ (?v=189) 동굴에 들어가면 본관 검기·보물 빛줄기를 즉시 정리(본관 animate 가 멈추므로 얼어붙은 채 남지 않게) */
  try { var st0 = caveSlashTools(); if (st0 && st0.purgeField) st0.purgeField('cave-open'); } catch (eSl0) {}
  document.body.classList.add('cave-open');
  CAVE.el.root.classList.remove('hidden');
  caveBindInput();
  window.addEventListener('resize', caveResize);
  caveResize();
  caveRunReset();
  /* 👁 (?v=189) 입장 기본 1인칭 · 내 아바타를 동굴 씬에 잠시 빌려온다(3인칭 전환용 · 1인칭에선 숨김) */
  try { caveViewSet(0); caveAvatarBorrow(); } catch (eAv0) {}
  CAVE.hintUntil = 6.5;
  if (CAVE.el.hint) { CAVE.el.hint.classList.add('show'); }
  CAVE.elapsed = 0; CAVE.miniLast = -1; CAVE.statsKey = '';
  /* 첫 프레임 즉시 렌더 */
  try { CAVE.elapsed = 0.016; caveUpdate(0.016); CAVE.renderer.render(CAVE.scene, CAVE.camera); } catch (e) {}
  return true;
}
function caveMazeClose() {
  if (!CAVE.open) return false;
  CAVE.open = false;
  try { if (CAVE.el.root) CAVE.el.root.classList.add('hidden'); } catch (e) {}
  try { if (CAVE.el.win) CAVE.el.win.classList.add('hidden'); } catch (e2) {}
  try { document.body.classList.remove('cave-open'); } catch (e3) {}
  try { window.removeEventListener('resize', caveResize); } catch (e4) {}
  try { caveAvatarRestore(); } catch (eAv) {}   /* 👁 (?v=189) 빌려온 아바타를 원래 자리로 100% 복원 */
  caveDisposeScene();
  try {
    var r = CAVE.renderer;
    if (r) {
      if (CAVE.prevDpr != null && r.getPixelRatio() !== CAVE.prevDpr) r.setPixelRatio(CAVE.prevDpr);
      if (CAVE.prevClear != null) r.setClearColor(CAVE.prevClear, CAVE.prevAlpha == null ? 1 : CAVE.prevAlpha);
    }
  } catch (eR) {}
  CAVE.prevClear = null; CAVE.prevDpr = null;
  caveToast('🏝️ 독도 섬으로 돌아왔어요 · Back to Dokdo Island', 2200);
  return true;
}

/* ══════════════════════════════════════════════════════════════════════════
   검증·디버그 API — window.CAVE_API / __gallery.cave
   ══════════════════════════════════════════════════════════════════════════ */
function caveApiState() {
  var p = CAVE.player, cc = caveCellOf(p.x, p.z), r = CAVE.built ? CAVE.renderer : null, c = CAVE.camera;
  var act = CAVE.el.act;
  return {
    open: !!CAVE.open, built: !!CAVE.built, lowFx: !!CAVE.lowFx, seed: CAVE.seed, ymd: CAVE.ymd, n: CAVE_N,
    player: { x: caveR2(p.x), z: caveR2(p.z), yaw: Math.round(p.yaw * 1000) / 1000, pitch: Math.round(p.pitch * 1000) / 1000, cell: cc },
    switchesOn: CAVE.switchesOn, chestsOpened: CAVE.chestsOpened, doorOpen: !!CAVE.doorOpen, doorT: Math.round(CAVE.doorT * 100) / 100,
    won: !!CAVE.won, steps: CAVE.steps, visited: CAVE.visitedN,
    flash: CAVE.flash, flashLabel: CAVE.el.flash ? CAVE.el.flash.textContent : '',
    near: CAVE.near ? { kind: CAVE.near.kind, idx: CAVE.near.idx, key: CAVE.near.key, label: CAVE.near.label } : null,
    actShown: !!(act && !act.classList.contains('hidden') && act.getClientRects().length > 0),
    actLabel: act ? act.textContent : '',
    start: { r: CAVE.start.r, c: CAVE.start.c, x: CAVE.built ? caveCellX(CAVE.start.c) : 0, z: CAVE.built ? caveCellZ(CAVE.start.r) : 0 },
    exit: { r: CAVE.exit.r, c: CAVE.exit.c, x: caveR2(CAVE.exitPos.x), z: caveR2(CAVE.exitPos.z), yaw: CAVE.exitPos.yaw },
    switches: CAVE.switches.map(function (s, i) { return { i: i, r: s.r, c: s.c, x: s.x, z: s.z, on: !!s.on }; }),
    chests: CAVE.chests.map(function (s, i) { return { i: i, r: s.r, c: s.c, x: s.x, z: s.z, on: !!s.on }; }),
    seals: CAVE.seals.map(function (s, i) { return { i: i, r1: s.r1, c1: s.c1, r2: s.r2, c2: s.c2, x: caveR2(s.x), z: caveR2(s.z), yaw: Math.round(s.yaw * 1000) / 1000, broken: !!s.broken, hits: s.hits, hp: s.hp, flash: Math.round((s.flash || 0) * 100) / 100, visible: !!(s.grp && s.grp.visible), emit: s.emit ? s.emit.strength : 0, color: s.color }; }),
    guardian: CAVE.guardian ? { r: CAVE.guardian.r, c: CAVE.guardian.c, x: caveR2(CAVE.guardian.x), z: caveR2(CAVE.guardian.z), broken: !!CAVE.guardian.broken, hits: CAVE.guardian.hits, hp: CAVE.guardian.hp, flash: Math.round((CAVE.guardian.flash || 0) * 100) / 100, visible: !!(CAVE.guardian.grp && CAVE.guardian.grp.visible), emit: CAVE.guardian.emit ? CAVE.guardian.emit.strength : 0 } : null,
    sealCount: CAVE.sealCount, sealsBroken: (function () { var n = 0; for (var i = 0; i < CAVE.seals.length; i++) if (CAVE.seals[i].broken) n++; if (CAVE.guardian && CAVE.guardian.broken) n++; return n; })(),
    weaponKind: caveWeaponKind(), slashes: CAVE.slashes, lastSlash: CAVE.lastSlash, slashCd: Math.round(CAVE.slashCd * 1000) / 1000,
    fx: CAVE.fx.map(function (f) { return { kind: f.u.kind, lv: f.u.lv, age: Math.round(f.age * 1000) / 1000, life: f.u.life, crescents: f.u.crescents.length, rings: f.u.rings.length, sparks: f.u.sparks ? f.u.sparks.n : 0, meteors: f.u.meteors ? f.u.meteors.n : 0, pillar: !!f.u.pillar }; }),
    fxN: CAVE.fx.length, frags: CAVE.frags.length, shakeT: Math.round(CAVE.shakeT * 1000) / 1000,
    sceneFx: (function () { var n = 0; if (CAVE.scene) CAVE.scene.traverse(function (o) { if (o && o.name && o.name.indexOf('slash_fx_') === 0) n++; }); return n; })(),
    maxFx: CAVE.maxFx || 3, camBlocked: c ? !!caveCamBlocked(c.position.x, c.position.z) : false,
    pathLen: CAVE.path ? CAVE.path.length : 0,
    slN: CAVE.el.slN ? CAVE.el.slN.textContent : '',
    lights: { spot: CAVE.spot ? Math.round(CAVE.spot.intensity * 100) / 100 : 0, spotAngle: CAVE.spot ? CAVE.spot.angle : 0, p1: CAVE.p1 ? Math.round(CAVE.p1.intensity * 100) / 100 : 0, p2: CAVE.p2 ? Math.round(CAVE.p2.intensity * 100) / 100 : 0 },
    draw: r ? { calls: r.info.render.calls, tris: r.info.render.triangles, frames: CAVE.frames, dpr: r.getPixelRatio(), cw: r.domElement ? r.domElement.width : 0, ch: r.domElement ? r.domElement.height : 0 } : null,
    geom: { crystals: CAVE.crystalCount, clusters: CAVE.clusterCount, dust: CAVE.dustN, emitters: CAVE.lights.length, bars: CAVE.bars.length },
    mini: { shown: !!(CAVE.el.mini && CAVE.el.mini.getClientRects().length > 0), w: CAVE.el.mini ? CAVE.el.mini.width : 0, visited: CAVE.visitedN },
    cam: c ? { fov: c.fov, aspect: Math.round(c.aspect * 1000) / 1000, x: caveR2(c.position.x), y: caveR2(c.position.y), z: caveR2(c.position.z), clamped: !!CAVE.camClamped } : null,
    view: CAVE.view, viewLabel: CAVE.el.view ? CAVE.el.view.textContent : '',
    avatar: CAVE.av ? { borrowed: true, inScene: !!(CAVE.av.grp && CAVE.av.grp.parent === CAVE.scene), visible: !!(CAVE.av.grp && CAVE.av.grp.visible), x: caveR2(CAVE.av.grp.position.x), z: caveR2(CAVE.av.grp.position.z) } : { borrowed: false },
    lastPurge: CAVE.lastPurge || null,
    lastTap: CAVE.lastTap ? JSON.parse(JSON.stringify(CAVE.lastTap)) : null,
    sparkles: CAVE.sparkles ? CAVE.sparkles.length : 0, touchReach: CAVE_TOUCH_REACH,
    winShown: !!(CAVE.el.win && !CAVE.el.win.classList.contains('hidden')),
    winStats: CAVE.el.winStats ? CAVE.el.winStats.textContent : '',
    winReward: CAVE.el.winReward ? CAVE.el.winReward.textContent : '',
    confetti: CAVE.el.confetti ? CAVE.el.confetti.children.length : 0,
    saved: JSON.parse(JSON.stringify(CAVE_SAVE))
  };
}
function caveApiLayout() {
  if (!CAVE.built || !CAVE.S) return null;
  function dirs(r, c) { return caveCellNeighbors(CAVE.S, r, c).map(function (n) { return { dx: n.dx, dz: n.dz }; }); }
  return {
    seed: CAVE.seed, ymd: CAVE.ymd, n: CAVE_N,
    start: { r: CAVE.start.r, c: CAVE.start.c, x: caveCellX(CAVE.start.c), z: caveCellZ(CAVE.start.r), dirs: dirs(CAVE.start.r, CAVE.start.c) },
    exit: { r: CAVE.exit.r, c: CAVE.exit.c, x: caveCellX(CAVE.exit.c), z: caveCellZ(CAVE.exit.r), doorX: CAVE.exitPos.x, doorZ: CAVE.exitPos.z, dirs: dirs(CAVE.exit.r, CAVE.exit.c) },
    switches: CAVE.switches.map(function (s, i) { return { i: i, r: s.r, c: s.c, x: s.x, z: s.z, dirs: dirs(s.r, s.c) }; }),
    chests: CAVE.chests.map(function (s, i) { return { i: i, r: s.r, c: s.c, x: s.x, z: s.z, dirs: dirs(s.r, s.c) }; }),
    seals: CAVE.seals.map(function (s, i) { return { i: i, r1: s.r1, c1: s.c1, r2: s.r2, c2: s.c2, x: s.x, z: s.z, yaw: s.yaw }; }),
    guardian: CAVE.guardian ? { r: CAVE.guardian.r, c: CAVE.guardian.c, x: CAVE.guardian.x, z: CAVE.guardian.z } : null,
    path: (CAVE.path || []).map(function (c) { return { r: c.r, c: c.c }; })
  };
}
function caveApiGo(where) {
  if (!CAVE.built) return null;
  var p = CAVE.player, tgt = null;
  if (!where || where === 'start') { tgt = { x: caveCellX(CAVE.start.c), z: caveCellZ(CAVE.start.r) }; var sdir = caveCellNeighbors(CAVE.S, CAVE.start.r, CAVE.start.c)[0]; if (sdir) p.yaw = Math.atan2(sdir.dx, sdir.dz); }
  else if (where === 'exit') tgt = { x: caveCellX(CAVE.exit.c), z: caveCellZ(CAVE.exit.r) };
  else if (typeof where === 'string' && where.indexOf('switch') === 0) { var si = +where.slice(6) || 0; var s = CAVE.switches[si]; if (s) tgt = { x: s.x, z: s.z }; }
  else if (typeof where === 'string' && where.indexOf('chest') === 0) { var ci = +where.slice(5) || 0; var ch = CAVE.chests[ci]; if (ch) tgt = { x: ch.x, z: ch.z }; }
  else if (where === 'guardian' && CAVE.guardian) tgt = { x: CAVE.guardian.x, z: CAVE.guardian.z };
  else if (typeof where === 'string' && where.indexOf('seal') === 0) { var li = +where.slice(4) || 0; var sls = CAVE.seals[li]; if (sls) tgt = { x: sls.x, z: sls.z }; }
  else if (where && typeof where === 'object' && isFinite(where.x) && isFinite(where.z)) tgt = { x: +where.x, z: +where.z };
  if (!tgt) return null;
  p.x = tgt.x; p.z = tgt.z;
  if (where && typeof where === 'object' && isFinite(where.yaw)) p.yaw = +where.yaw;
  else if (where && where !== 'start') {
    /* 오브젝트를 바라보도록 */
    var fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
    if (where === 'exit') { var dx = CAVE.exitPos.x - p.x, dz = CAVE.exitPos.z - p.z; if (Math.hypot(dx, dz) > 0.05) p.yaw = Math.atan2(dx, dz); }
  }
  var cc = caveCellOf(p.x, p.z);
  if (cc) { var k = cc.r + ',' + cc.c; if (!CAVE.visited[k]) { CAVE.visited[k] = 1; CAVE.visitedN++; } }
  CAVE.miniDirty = true; CAVE.near = null; CAVE.actKey = '~';
  return { x: p.x, z: p.z, yaw: p.yaw };
}
function caveApiSetPlayer(x, z, yaw, pitch) {
  var p = CAVE.player;
  if (isFinite(x)) p.x = +x; if (isFinite(z)) p.z = +z; if (isFinite(yaw)) p.yaw = +yaw; if (isFinite(pitch)) p.pitch = +pitch;
  return { x: p.x, z: p.z, yaw: p.yaw, pitch: p.pitch };
}
function caveApiObject() {
  return {
    KEY: CAVE_KEY,
    open: caveMazeOpen,
    close: caveMazeClose,
    state: caveApiState,
    layout: caveApiLayout,
    grid: function () { return CAVE.S ? CAVE.S.map(function (row) { return row.slice(); }) : null; },
    verify: function () {
      if (!CAVE.built || !CAVE.plan) {
        /* 아직 안 열었으면 저장 없이 계산만 해 본다(날짜 시드) */
        var ymd = caveToday(), seed = caveSeedFromYmd(ymd), S = caveCarve(seed), plan = cavePlan(S, seed);
        var keep = { seed: CAVE.seed, ymd: CAVE.ymd };
        CAVE.seed = seed; CAVE.ymd = ymd;
        var v0 = caveBfsCheck(S, plan);
        CAVE.seed = keep.seed; CAVE.ymd = keep.ymd;
        return v0;
      }
      return caveBfsCheck(CAVE.S, CAVE.plan);
    },
    go: caveApiGo,
    setPlayer: caveApiSetPlayer,
    face: function (x, z) {
      var dx = x - CAVE.player.x, dz = z - CAVE.player.z;
      CAVE.player.yaw = Math.atan2(dx, dz); return CAVE.player.yaw;
    },
    act: caveContextAct,
    reset: function () { caveRunReset(); return true; },
    near: function () { return CAVE.near ? { kind: CAVE.near.kind, idx: CAVE.near.idx, key: CAVE.near.key, label: CAVE.near.label } : null; },
    flash: caveFlashCycle,
    setFlash: function (n) { CAVE.flash = ((+n || 0) % 3 + 3) % 3; if (CAVE.el.flash) CAVE.el.flash.textContent = CAVE_FLASH_LABEL[CAVE.flash]; return CAVE.flash; },
    frame: function (dt) { return caveMazeFrame(dt || 0.016); },
    save: function () { caveSaveLoad(); return { day: CAVE_SAVE.day, chest: CAVE_SAVE.chest.slice(), seal: CAVE_SAVE.seal.slice(), guard: !!CAVE_SAVE.guard, exit: CAVE_SAVE.exit, clears: CAVE_SAVE.clears, bestSteps: CAVE_SAVE.bestSteps }; },
    resetSave: function () {
      try { localStorage.removeItem(CAVE_KEY); } catch (e) {}
      CAVE_SAVE.loaded = false; CAVE_SAVE.day = ''; CAVE_SAVE.chest = [false, false, false]; CAVE_SAVE.seal = [false, false]; CAVE_SAVE.guard = false; CAVE_SAVE.exit = false; CAVE_SAVE.clears = 0; CAVE_SAVE.bestSteps = 0;
      caveSaveLoad(); return caveApiObject().save();
    },
    slashes: function () { return { slashes: CAVE.slashes, last: CAVE.lastSlash, fx: CAVE.fx.length, frags: CAVE.frags.length, cd: CAVE.slashCd }; },
    view: caveViewToggle,
    setView: function (v) { return caveViewSet(v); },
    purgeFx: cavePurgeFx,
    tapAt: function (cx, cy) { return caveTapAt(cx, cy); },
    screen: function (x, y, z) {
      var THREE = window.THREE; if (!THREE || !CAVE.camera || !CAVE.el.root) return null;
      var v = new THREE.Vector3(x, y, z).project(CAVE.camera), rc = CAVE.el.root.getBoundingClientRect();
      return { x: Math.round(rc.left + (v.x * 0.5 + 0.5) * rc.width), y: Math.round(rc.top + (-v.y * 0.5 + 0.5) * rc.height), front: v.z < 1, ndcZ: Math.round(v.z * 1000) / 1000 };
    },
    gems: function () { return (CAVE.crystalData || []).map(function (c, i) { return { i: i, x: caveR2(c.x), y: caveR2(c.y), z: caveR2(c.z), color: c.color }; }); },
    lowFx: function () { return CAVE.lowFx; }
  };
}
try { if (typeof window !== 'undefined') window.CAVE_API = caveApiObject(); } catch (e) {}

/* ── 전역 공개 — template(__gallery·tower·로더)이 이 이름으로 읽는다 ── */
window.CAVE_KEY = CAVE_KEY; window.CAVE_N = CAVE_N; window.CAVE_P = CAVE_P; window.CAVE_U = CAVE_U; window.CAVE_T = CAVE_T; window.CAVE_H = CAVE_H;
window.CAVE_R = CAVE_R; window.CAVE_SPEED = CAVE_SPEED; window.CAVE_TURN = CAVE_TURN; window.CAVE_EYE = CAVE_EYE; window.CAVE_NEAR = CAVE_NEAR; window.CAVE_STRIDE = CAVE_STRIDE;
window.CAVE_PAL = CAVE_PAL; window.CAVE_FLASH_LABEL = CAVE_FLASH_LABEL; window.CAVE_VIEW_LABEL = CAVE_VIEW_LABEL; window.CAVE_SAVE = CAVE_SAVE; window.CAVE = CAVE; window.caveBridge = caveBridge;
window.caveToast = caveToast; window.caveReward = caveReward; window.caveQuest = caveQuest; window.caveToday = caveToday; window.caveLowFxRead = caveLowFxRead; window.caveRnd = caveRnd;
window.caveSeedFromYmd = caveSeedFromYmd; window.caveR2 = caveR2; window.caveLin = caveLin; window.caveHexLin = caveHexLin; window.caveGxX = caveGxX; window.caveGzZ = caveGzZ;
window.caveCellX = caveCellX; window.caveCellZ = caveCellZ; window.caveCellOf = caveCellOf; window.caveCarve = caveCarve; window.caveCellNeighbors = caveCellNeighbors; window.caveBfs = caveBfs;
window.cavePlan = cavePlan; window.caveBfsCheck = caveBfsCheck; window.cavePath = cavePath; window.cavePlanCrystals = cavePlanCrystals; window.caveSealTex = caveSealTex; window.caveSaveLoad = caveSaveLoad;
window.caveSaveWrite = caveSaveWrite; window.caveChestClaimedN = caveChestClaimedN; window.caveCanvasTex = caveCanvasTex; window.caveRockTex = caveRockTex; window.caveFloorTex = caveFloorTex; window.caveHaloTex = caveHaloTex;
window.caveBeamTex = caveBeamTex; window.caveGlyphTex = caveGlyphTex; window.caveDisposeScene = caveDisposeScene; window.caveMainRenderer = caveMainRenderer; window.caveBuildScene = caveBuildScene; window.cavePaintPortal = cavePaintPortal;
window.caveWeaponKind = caveWeaponKind; window.caveSlashTools = caveSlashTools; window.caveCrystalHpMax = caveCrystalHpMax; window.caveCrystalBlock = caveCrystalBlock; window.caveBuildCrystals = caveBuildCrystals; window.caveSpawnSlashFx = caveSpawnSlashFx;
window.caveCrystalShatter = caveCrystalShatter; window.caveCrystalSlash = caveCrystalSlash; window.caveCrystalBreak = caveCrystalBreak; window.caveCrystalReset = caveCrystalReset; window.caveSlashTick = caveSlashTick; window.caveSolidCell = caveSolidCell;
window.caveHitAt = caveHitAt; window.caveMove = caveMove; window.cavePaintObjects = cavePaintObjects; window.caveFindNear = caveFindNear; window.caveNearChanged = caveNearChanged; window.caveSwitchOn = caveSwitchOn;
window.caveChestOpen = caveChestOpen; window.caveContextAct = caveContextAct; window.caveConfettiBuild = caveConfettiBuild; window.caveWin = caveWin; window.caveRunReset = caveRunReset; window.caveHudPaint = caveHudPaint;
window.caveMiniDraw = caveMiniDraw; window.caveMazeFrame = caveMazeFrame; window.caveUpdate = caveUpdate; window.caveStickSet = caveStickSet; window.caveOnStickDown = caveOnStickDown; window.caveOnStickMove = caveOnStickMove;
window.caveOnStickUp = caveOnStickUp; window.caveOnCvDown = caveOnCvDown; window.caveOnCvMove = caveOnCvMove; window.caveOnCvUp = caveOnCvUp; window.caveOnKeyDown = caveOnKeyDown; window.caveOnKeyUp = caveOnKeyUp;
window.caveBindInput = caveBindInput; window.caveFlashCycle = caveFlashCycle; window.caveWallNow = caveWallNow; window.caveViewLabel = caveViewLabel; window.caveViewSet = caveViewSet; window.caveViewToggle = caveViewToggle;
window.caveAvatarBorrow = caveAvatarBorrow; window.caveAvatarRestore = caveAvatarRestore; window.caveFxWallCheck = caveFxWallCheck; window.cavePurgeFx = cavePurgeFx; window.caveCamBlocked = caveCamBlocked; window.CAVE_TOUCH_REACH = CAVE_TOUCH_REACH;
window.CAVE_TAP_MOVE = CAVE_TAP_MOVE; window.CAVE_TAP_MS = CAVE_TAP_MS; window.cavePickAt = cavePickAt; window.caveRemoveSparkle = caveRemoveSparkle; window.caveGemSparkle = caveGemSparkle; window.caveSparkleTick = caveSparkleTick;
window.caveAudioCtx = caveAudioCtx; window.caveGemChime = caveGemChime; window.caveTapAt = caveTapAt; window.caveUpdateThirdPerson = caveUpdateThirdPerson; window.caveBindEls = caveBindEls; window.caveResize = caveResize;
window.caveMazeOpen = caveMazeOpen; window.caveMazeClose = caveMazeClose; window.caveApiState = caveApiState; window.caveApiLayout = caveApiLayout; window.caveApiGo = caveApiGo; window.caveApiSetPlayer = caveApiSetPlayer;
window.caveApiObject = caveApiObject;
})();
