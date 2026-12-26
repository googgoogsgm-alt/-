/* accounting.js — ?v=163 1단계-B 지연 로딩 청크 · 원본 src/accounting.js · build.py 가 생성(직접 수정하지 말 것) */
(function () {
'use strict';
var G = window.__G;
var $ = G.$; var ACCT_DOOR = G.ACCT_DOOR; var FLOOR2_Y = G.FLOOR2_Y; var LAB_LOCK = G.LAB_LOCK; var MEETING_ROOM = G.MEETING_ROOM; var PANELS = G.PANELS; var adminDeviceMark = G.adminDeviceMark; var animateFigure = G.animateFigure; var hideOverlay = G.hideOverlay; var labLocked = G.labLocked; var makeFigure = G.makeFigure; var makeNameTag = G.makeNameTag; var maxAniso = G.maxAniso; var showBubble = G.showBubble; var showOverlay = G.showOverlay; var state = G.state; var toast = G.toast; var twBox = G.twBox; var twMarbleTexture = G.twMarbleTexture;
/* ══════════════════════════════════════════════════════════════════════════
   💼 (?v=122) 2층 본사 「경리과」 — 실시간 경리 현황판 · 세리 과장 · 경리 장부 창
   ──────────────────────────────────────────────────────────────────────────
   회장님 지시(2026-12-16 · 경리과 신설): "실무 장부 만들고 전시관 경리과에 실시간 연동"

   · 자리   2층 오션뷰 회의실 **동쪽**에 기둥·칸막이 없이 이어 붙인 사무실.
            회의실 동쪽 통유리를 4.4m 출입구로 열어 걸어서 드나든다(문짝 없음).
            x 8~20 · z -5~7 · 높이 4.6m · 바닥 FLOOR2_Y(12.0) — 회의실과 같은 층.
   · 내용   대형 실시간 경리 현황판(동쪽 벽) · 책상·모니터 · 서류 금고 · 세리 과장(AI)
   · 연동   accounting.json(경리과 장부) + positions.json(1층 매매 수익율과 같은 원천)을
            그때그때 읽어 **실제 값만** 그린다. 읽지 못하면 '동기화 중'으로 둔다.
   · 보안   방문자에게는 공개 가능한 1층 매매 수익율 요약 + 경리과 소개만.
            회장님 PIN(3층 연구실과 같은 인증 구조 · PANELS.verify)을 통과해야
            경비·수입/지출·예정 예산·세무 체크리스트·간이 전표가 열린다.
   ══════════════════════════════════════════════════════════════════════════ */

var ACCT = {
  VKEY: 'mg_acct_vouchers_v1',
  BOARD_EVERY: 20,                 /* 초 — 폰이 2D 캔버스를 덜어 내도 현황판이 검게 남지 않게 다시 그린다 */
  spec: null, group: null, fig: null, proxy: null,
  board: { cv: null, ctx: null, tex: null, mesh: null, scan: null },
  data: null, promise: null, at: 0,
  books: null, booksPromise: null,
  authed: false, open: false,
  drawnAt: -1e9, lastGreet: -1e9, greeted: false,
  vouchers: []
};

/* ── 자리 ─────────────────────────────────────────────────────────── */
function acctSpec() {
  if (!ACCT.spec) {
    ACCT.spec = {
      x0: MEETING_ROOM.x1, x1: 20.0, z0: MEETING_ROOM.z0, z1: MEETING_ROOM.z1,
      h: 4.6, y: FLOOR2_Y,
      door: { z0: ACCT_DOOR.z0, z1: ACCT_DOOR.z1 },            /* 회의실 동쪽 유리의 출입구 */
      desk: { x: 12.4, z: -2.2, w: 4.6, d: 1.4, top: 0.76 },
      board: { x: 19.72, z: 1.0, w: 7.6, h: 3.2 },       /* 동쪽 벽 전광판 */
      keeper: { x: 17.3, z: 5.95, ry: -2.1 },           /* 세리 과장 — 현황판 남쪽 끝 옆 */
      home: { x: 12.6, z: 3.2, yaw: -Math.PI / 2 }       /* 엘리베이터로 도착했을 때 서는 자리 */
    };
  }
  return ACCT.spec;
}

function acctInRoom(x, z) {
  var s = acctSpec();
  return x > s.x0 - 0.4 && x < s.x1 && z > s.z0 && z < s.z1;
}

/* ── 재질 ─────────────────────────────────────────────────────────── */
function acctMats() {
  if (ACCT.M) return ACCT.M;
  function m(c, rough, metal, em, ei) {
    var x = new THREE.MeshStandardMaterial({
      color: c, roughness: rough == null ? 0.8 : rough, metalness: metal || 0,
      emissive: em || 0x000000, emissiveIntensity: ei || 0
    });
    x.color.convertSRGBToLinear();
    if (em) x.emissive.convertSRGBToLinear();
    return x;
  }
  var floorTex = twMarbleTexture('#efe7d6', 'rgba(150,130,90,.30)', 2.4);
  floorTex.repeat.set(6, 6);
  ACCT.M = {
    floor: new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.3, metalness: 0.14 }),
    floorIn: m(0xe7d9b4, 0.28, 0.5),
    navy: m(0x16233a, 0.62, 0.18),
    navyDeep: m(0x0d1728, 0.7, 0.15),
    wall: m(0x1b2b42, 0.72, 0.12),
    gold: m(0xc9a227, 0.3, 0.75),
    goldDark: m(0x8a6f1e, 0.42, 0.6),
    wood: m(0x6b4a33, 0.55, 0.08),
    woodTop: m(0x8a6642, 0.42, 0.1),
    steel: m(0x9aa4b2, 0.34, 0.72),
    screen: m(0x0a1520, 0.22, 0.1),
    glow: new THREE.MeshBasicMaterial({ color: 0xfff3d8 }),
    teal: new THREE.MeshBasicMaterial({ color: 0x9be9e4 }),
    glass: new THREE.MeshStandardMaterial({ color: 0xc2e9f8, roughness: 0.05, metalness: 0.0,
      transparent: true, opacity: 0.11, depthWrite: false, side: THREE.DoubleSide })
  };
  return ACCT.M;
}

/* ══════════════════════════════════════════════════════════════════
   안쪽 — 바닥 · 벽 · 현황판 · 책상 · 금고 · 세리 과장
   ══════════════════════════════════════════════════════════════════ */
function acctBuildInterior() {
  if (ACCT.group) return ACCT.group;
  var S = acctSpec(), Y = S.y, M = acctMats();
  var g = new THREE.Group();
  g.name = 'accounting-2f';
  state.scene.add(g);
  ACCT.group = g;
  var w = S.x1 - S.x0, d = S.z1 - S.z0, cx = (S.x0 + S.x1) / 2, cz = (S.z0 + S.z1) / 2;

  /* 바닥 — 회의실과 같은 높이(윗면 = Y) */
  g.add(twBox(w, 0.4, d, cx, Y - 0.2, cz, M.floor));
  g.add(twBox(w - 0.9, 0.02, 0.08, cx, Y + 0.012, cz, M.floorIn));
  g.add(twBox(0.08, 0.02, d - 0.9, cx, Y + 0.012, cz, M.floorIn));
  /* 바닥 아래 기단 — 허공에 뜬 느낌 없이 회의실 기단과 이어 붙인다 */
  g.add(twBox(w, 3.0, d, cx, Y - 1.7, cz, M.navyDeep));

  /* 천장 + LED 띠 */
  g.add(twBox(w, 0.3, d, cx, Y + S.h + 0.15, cz, M.navyDeep));
  [-2.6, 0.8, 4.2].forEach(function (zz) {
    g.add(twBox(w - 3.4, 0.08, 0.5, cx, Y + S.h - 0.08, zz, M.glow));
  });
  for (var bx = S.x0 + 2.6; bx < S.x1; bx += 3.2) {
    g.add(twBox(0.14, 0.24, d - 0.5, bx, Y + S.h - 0.3, cz, M.goldDark));
  }

  /* 벽 — 북·남은 네이비 아래 띠 + 위는 통유리(바다가 보인다), 동쪽은 현황판을 거는 단단한 벽 */
  [S.z0, S.z1].forEach(function (z) {
    var inward = (z === S.z0) ? 0.19 : -0.19;
    g.add(twBox(w, 1.0, 0.34, cx, Y + 0.5, z, M.navy));
    g.add(twBox(w, 0.06, 0.34, cx, Y + 1.03, z, M.gold));
    var gh = S.h - 1.12;
    var pane = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, gh, 0.05), M.glass);
    pane.position.set(cx, Y + 1.06 + gh / 2, z + inward * 0.6);
    g.add(pane);
    for (var wz = 0; wz < 6; wz++) {
      var wx = S.x0 + 0.6 + wz * ((w - 1.2) / 5);
      g.add(twBox(0.08, gh, 0.5, wx, Y + 1.06 + gh / 2, z + inward, M.goldDark));
    }
    g.add(twBox(w, 0.16, 0.3, cx, Y + S.h - 0.1, z, M.navyDeep));
  });
  /* 동쪽 벽 — 현황판 뒤판 */
  g.add(twBox(0.36, S.h, d, S.x1, Y + S.h / 2, cz, M.wall));
  g.add(twBox(0.4, 1.0, d, S.x1 - 0.02, Y + 0.5, cz, M.navyDeep));
  g.add(twBox(0.42, 0.06, d, S.x1 - 0.02, Y + 1.03, cz, M.gold));

  /* 벽 충돌(2층) — 서쪽은 회의실 유리벽과 출입구 그대로 */
  state.colliders.push({ type: 'box', x: S.x1, z: cz, hw: 0.26, hd: d / 2, level: 2 });
  state.colliders.push({ type: 'box', x: cx, z: S.z0, hw: w / 2, hd: 0.26, level: 2 });
  state.colliders.push({ type: 'box', x: cx, z: S.z1, hw: w / 2, hd: 0.26, level: 2 });

  /* 조명 — 2층에만 필요한 두 점 + 은은한 하늘빛 */
  var p1 = new THREE.PointLight(0xfff2e0, 0.5, 22, 1.7); p1.position.set(cx - 1.2, Y + S.h - 0.8, cz); g.add(p1);
  var p2 = new THREE.PointLight(0xffe9c2, 0.42, 18, 1.8); p2.position.set(S.x1 - 2.4, Y + 2.6, cz + 2.6); g.add(p2);
  var hemi = new THREE.HemisphereLight(0xe8f6ff, 0x33445a, 0.75); hemi.position.set(cx, Y + 4, cz); g.add(hemi);

  acctBuildBoard(g, S, Y, M);
  acctBuildDesk(g, S, Y, M);
  acctBuildKeeper(g, S, Y);

  /* 입구 팻말 — 출입구 위(회의실 쪽) */
  var gateTag = makeNameTag('💼 경리과 · 눌러서 장부');
  gateTag.position.set(S.x0 + 0.55, Y + 2.92, 3.2);
  g.add(gateTag);

  /* 화분 두 그루 — 동선을 막지 않는 모서리에만 */
  [[S.x1 - 1.0, S.z1 - 1.0], [S.x1 - 1.0, S.z0 + 1.0]].forEach(function (p) {
    var pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.42, 14), M.wood);
    pot.position.set(p[0], Y + 0.21, p[1]); g.add(pot);
    var leaf = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0x3f7d4a, roughness: 0.85 }));
    leaf.scale.set(0.8, 1.15, 0.8);
    leaf.position.set(p[0], Y + 0.92, p[1]); g.add(leaf);
  });

  acctWatchContext();
  acctDrawBoard();
  acctLoad(false);      // 첫 화면부터 실제 값 — accounting.json + positions.json
  return g;
}

/* ── 실시간 경리 현황판(전광판) ─────────────────────────────────── */
function acctBuildBoard(g, S, Y, M) {
  var BW = S.board.w, BH = S.board.h;
  var bz = S.board.z, by = Y + 2.5;
  /* 깊이 버퍼(폰 16비트)가 화면판을 뒤판에 먹지 않게 판을 0.3m 이상 띄운다 — 3층 전광판과 같은 규칙 */
  g.add(twBox(0.16, BH + 0.5, BW + 0.5, S.x1 - 0.22, by, bz, M.navyDeep));
  g.add(twBox(0.22, 0.07, BW + 0.6, S.x1 - 0.5, by + BH / 2 + 0.24, bz, M.gold));
  g.add(twBox(0.22, 0.07, BW + 0.6, S.x1 - 0.5, by - BH / 2 - 0.24, bz, M.gold));
  g.add(twBox(0.22, BH + 0.6, 0.07, S.x1 - 0.5, by, bz - BW / 2 - 0.24, M.gold));
  g.add(twBox(0.22, BH + 0.6, 0.07, S.x1 - 0.5, by, bz + BW / 2 + 0.24, M.gold));

  var cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 448;
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = maxAniso;
  var mesh = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide }));
  mesh.position.set(S.x1 - 0.62, by, bz);
  mesh.rotation.y = -Math.PI / 2;                  /* 동쪽 벽에서 방 안쪽(-x)을 본다 */
  g.add(mesh);
  mesh.userData.hit = { kind: 'acct-board' };
  state.pickable.push(mesh);
  ACCT.board.cv = cv; ACCT.board.ctx = cv.getContext('2d');
  ACCT.board.tex = tex; ACCT.board.mesh = mesh;

  /* 현황판은 숫자가 생명이다 — 앞을 지나가는 장식(스캔 막대)은 두지 않는다.
     비스듬한 시점에서 막대 그림자가 숫자에 겹쳐 글자가 두 번 생긴 것처럼 보였다. */

  var tag = makeNameTag('💼 경리과 실시간 현황판 · 눌러서 장부');
  tag.position.set(S.x1 - 0.9, Y + S.h - 0.44, bz);
  g.add(tag);
}

/* ── 책상·모니터·금고 ───────────────────────────────────────────── */
function acctBuildDesk(g, S, Y, M) {
  var D = S.desk;
  /* 책상 상판 + 다리 */
  g.add(twBox(D.w, 0.07, D.d, D.x, Y + D.top, D.z, M.woodTop));
  g.add(twBox(D.w - 0.2, 0.04, D.d - 0.2, D.x, Y + D.top - 0.06, D.z, M.goldDark));
  [-1, 1].forEach(function (sx) {
    [-1, 1].forEach(function (sz) {
      g.add(twBox(0.08, D.top, 0.08, D.x + sx * (D.w / 2 - 0.14), Y + D.top / 2, D.z + sz * (D.d / 2 - 0.14), M.steel));
    });
  });
  /* 모니터 두 대 — 방 안쪽(+z)을 본다 */
  [-1.05, 0, 1.05].forEach(function (off, i) {
    var mx = D.x + off, mz = D.z + 0.1;
    g.add(twBox(0.1, 0.34, 0.1, mx, Y + D.top + 0.2, mz, M.steel));
    var scr = twBox(1.0, 0.62, 0.05, mx, Y + D.top + 0.62, mz, M.screen);
    g.add(scr);
    var glow = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.54),
      new THREE.MeshBasicMaterial({ color: i === 1 ? 0x2f6d63 : 0x1d3b4f, toneMapped: false }));
    glow.position.set(mx, Y + D.top + 0.62, mz + 0.031);
    g.add(glow);
  });
  /* 서류·장부 묶음·계산기 */
  g.add(twBox(0.5, 0.09, 0.36, D.x + 1.9, Y + D.top + 0.08, D.z + 0.12, M.goldDark));
  g.add(twBox(0.44, 0.07, 0.32, D.x + 1.88, Y + D.top + 0.16, D.z + 0.1, M.floorIn));
  g.add(twBox(0.3, 0.05, 0.24, D.x - 1.85, Y + D.top + 0.07, D.z + 0.14, M.steel));

  /* 의자 하나 — 책상 뒤(북쪽) */
  var ch = new THREE.Group();
  ch.position.set(D.x, Y, D.z - 1.15);
  ch.add(twBox(0.56, 0.1, 0.56, 0, 0.46, 0, M.navy));
  ch.add(twBox(0.56, 0.62, 0.08, 0, 0.82, -0.26, M.navy));
  ch.add(twBox(0.1, 0.44, 0.1, 0, 0.22, 0, M.steel));
  ch.add(twBox(0.5, 0.05, 0.5, 0, 0.03, 0, M.steel));
  g.add(ch);

  state.colliders.push({ type: 'box', x: D.x, z: D.z, hw: D.w / 2, hd: D.d / 2, level: 2 });
  state.colliders.push({ type: 'circle', x: D.x, z: D.z - 1.15, r: 0.42, level: 2 });

  /* 서류 금고 — 동쪽 벽 남쪽 모서리 */
  var sx = S.x1 - 1.0, sz = S.z1 - 1.5;
  g.add(twBox(0.9, 1.5, 0.9, sx, Y + 0.75, sz, M.navy));
  g.add(twBox(0.94, 0.06, 0.94, sx, Y + 1.53, sz, M.gold));
  var dial = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 10, 22), M.gold);
  dial.position.set(sx - 0.46, Y + 0.95, sz);
  dial.rotation.y = Math.PI / 2;
  g.add(dial);
  var tag = makeNameTag('🔐 서류·전표 금고');
  tag.position.set(sx, Y + 2.0, sz);
  tag.scale.set(0.9, 0.23, 1);
  g.add(tag);
  state.colliders.push({ type: 'box', x: sx, z: sz, hw: 0.5, hd: 0.5, level: 2 });
}

/* ── 세리 과장 — 경리과 담당 AI (금빛 로봇) ───────────────────────── */
function acctBuildKeeper(g, S, Y) {
  var home = S.keeper;
  var fig = makeFigure({ accent: 0xd8b344, name: '세리 과장' });
  fig.group.position.set(home.x, Y, home.z);
  fig.group.rotation.y = home.ry;
  g.add(fig.group);
  ACCT.fig = fig;
  ACCT.pos = new THREE.Vector3(home.x, Y, home.z);
  ACCT.yaw = home.ry;
  if (fig.tag) { fig.tag.userData.label = '세리 과장'; }
  var proxy = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 1.5, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  proxy.userData.hit = { kind: 'acct-keeper' };
  proxy.position.y = 0.78;
  fig.group.add(proxy);
  state.pickable.push(proxy);
  ACCT.proxy = proxy;
}

/* ══════════════════════════════════════════════════════════════════
   📊 현황판 그리기 — 실제 값만. 값이 없으면 '동기화 중'
   ══════════════════════════════════════════════════════════════════ */
function acctDrawBoard() {
  var ctx = ACCT.board.ctx;
  if (!ctx) return;
  var cv = ACCT.board.cv, W = cv.width, H = cv.height;
  var d = ACCT.data;
  var F = '900 %spx "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  function font(px) { return F.replace('%s', String(px)); }
  function usd(v) {
    var n = +v;
    if (!isFinite(n)) return '—';
    var a = Math.abs(n);
    var s = (a >= 1000) ? Math.round(a).toLocaleString('en-US') : a.toFixed(0);
    return (n > 0 ? '+$' : (n < 0 ? '-$' : '$')) + s;
  }
  function pct(v) {
    var n = +v;
    if (!isFinite(n)) return '—';
    return (n > 0 ? '+' : '') + n.toFixed(2) + '%';
  }
  function won(v) {
    var n = +v;
    if (!isFinite(n)) return '—';
    return Math.round(n).toLocaleString('ko-KR') + '원';
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  var bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#06121b');
  bg.addColorStop(0.55, '#0a2231');
  bg.addColorStop(1, '#071019');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(95,214,208,.07)'; ctx.lineWidth = 1;
  for (var gx = 0; gx < W; gx += 32) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
  for (var gy = 0; gy < H; gy += 32) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

  /* 제목 */
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#e7cd77'; ctx.font = font(34);
  ctx.fillText('💼 경리과 · 실시간 회사 장부', 36, 62);
  ctx.fillStyle = '#8fb8c9'; ctx.font = font(19);
  ctx.fillText(d && d.asof ? ('집계 ' + d.asof + ' · 확정 값만 적습니다') : '장부를 읽는 중…', 38, 92);
  ctx.strokeStyle = 'rgba(231,205,119,.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(36, 108); ctx.lineTo(W - 36, 108); ctx.stroke();

  if (!d) {
    ctx.fillStyle = '#cfe6f2'; ctx.font = font(30);
    ctx.fillText('경리 장부를 불러오는 중입니다…', 36, 190);
    ctx.fillStyle = '#7fa7b8'; ctx.font = font(20);
    ctx.fillText('accounting.json · positions.json 을 읽으면 여기에 실제 수치가 뜹니다.', 36, 228);
    acctFlush();
    return;
  }

  var m = d.market || {};
  var pnl = m.pnl_usd;

  /* 왼쪽 큰 숫자 — 평가손익(가장 먼저 보이는 회사 성적) */
  ctx.fillStyle = '#9fd9e8'; ctx.font = font(20);
  ctx.fillText('보유 포지션 평가손익 (미실현 · 1계약 기준)', 36, 146);
  ctx.fillStyle = (pnl > 0) ? '#5df0a6' : (pnl < 0 ? '#ff9b8a' : '#e8f4fb');
  ctx.font = font(66);
  ctx.fillText(usd(pnl), 34, 214);
  ctx.fillStyle = '#8fb8c9'; ctx.font = font(20);
  ctx.fillText((m.count || 0) + '종목 · ' + (m.win || 0) + '승 ' + (m.lose || 0) + '패 · ' +
    (m.breakeven_protect ? ('본절 보호 ' + m.breakeven_protect + '건 · ') : '') +
    '청산 전이라 매출 아님', 36, 246);

  /* 오른쪽 — 회사 수입·지출 (공개 가능한 요약 — 값은 update_accounting.py 가 장부에서 만든 headline) */
  var hl = d.headline || {};
  ctx.fillStyle = 'rgba(255,255,255,.05)';
  ctx.fillRect(560, 130, W - 596, 130);
  ctx.fillStyle = '#e7cd77'; ctx.font = font(20);
  ctx.fillText('회사 수입 · 지출', 578, 158);
  ctx.fillStyle = '#eafcff'; ctx.font = font(23);
  ctx.fillText(hl.books || '장부 집계 중…', 578, 194);
  ctx.fillStyle = '#9fd9e8'; ctx.font = font(18);
  ctx.fillText('호스팅 무료(GitHub Pages) · 유료 판매 전(신고 전)', 578, 228);

  /* 종목별 줄 — 아래 띠(390~448)와 절대 겹치지 않게 3줄을 276~372 안에 둔다 */
  var rows = (m.positions || []).slice(0, 3);
  var y0 = 282;
  ctx.fillStyle = '#8fb8c9'; ctx.font = font(17);
  ctx.fillText('종목 · 방향 · 진입 → 현재 · 수익률 · 평가손익', 36, y0 - 10);
  rows.forEach(function (p, i) {
    var y = y0 + 24 + i * 30;
    var up = (+p.pnl_usd >= 0);
    ctx.fillStyle = '#eafcff'; ctx.font = font(21);
    ctx.fillText((p.name || p.id) + ' ' + (p.side === 'sell' ? '매도' : '매수'), 36, y);
    ctx.fillStyle = '#8fb8c9'; ctx.font = font(18);
    ctx.fillText(String(p.entry_price) + ' → ' + String(p.price) + ' ' + (p.unit || ''), 300, y);
    ctx.fillStyle = up ? '#5df0a6' : '#ff9b8a'; ctx.font = font(21);
    ctx.fillText(pct(p.return_pct) + '  ' + usd(p.pnl_usd), 700, y);
  });
  if (!rows.length) {
    ctx.fillStyle = '#8fb8c9'; ctx.font = font(20);
    ctx.fillText('보유 포지션이 없습니다 — 1층 「매매중인 상품 수익율」과 같은 원천입니다.', 36, y0 + 24);
  }

  /* 아래 띠 — 세무·예정 예산·DKD (공개 가능한 상태만) — 띠는 376부터, 판 아래쪽에 여유 */
  var bandTop = 376;
  ctx.fillStyle = 'rgba(255,255,255,.04)';
  ctx.fillRect(0, bandTop, W, H - bandTop);
  ctx.fillStyle = '#e7cd77'; ctx.font = font(18);
  ctx.fillText('세무: ' + (hl.tax || '사업자등록 · 유사투자자문업 신고 대기'), 36, bandTop + 22);
  ctx.fillStyle = '#9fd9e8'; ctx.font = font(18);
  ctx.fillText((hl.budget || '예정 예산 집계 중') + '  ·  DKD ' +
    (d.dkd && d.dkd.total_supply ? (acctBigK(d.dkd.total_supply) + ' · 내부 포인트') : '내부 포인트(현금 환전 없음)'), 36, bandTop + 46);
  ctx.textAlign = 'left';

  acctFlush();
}

/* 1억 250만 처럼 큰 수를 한국식으로 — 전광판 띠에서 자리수를 줄인다 */
function acctBigK(n) {
  n = +n;
  if (!isFinite(n)) return '—';
  var eok = Math.floor(n / 1e8);
  var man = Math.round((n - eok * 1e8) / 1e4);
  var s = '';
  if (eok) s += eok + '억 ';
  if (man) s += man.toLocaleString('ko-KR') + '만';
  return s ? (s + ' 개') : (n.toLocaleString('ko-KR') + '개');
}

/* 안드로이드 폰이 2D 캔버스를 덜어 내도 텍스처가 살아 있게 한 번 픽셀을 읽어 확정한다(3층과 같은 규칙) */
function acctFlush() {
  try {
    var cv = ACCT.board.cv, ctx = ACCT.board.ctx;
    if (!cv || !ctx) return;
    ctx.getImageData(0, 0, 1, 1);
    if (ACCT.board.tex) ACCT.board.tex.needsUpdate = true;
    ACCT.drawnAt = state.elapsed;
  } catch (e) {}
}

function acctWatchContext() {
  var r = (typeof state !== 'undefined') ? state.renderer : null;
  var cv = r && r.domElement;
  if (!cv || cv.__acctCtxBound) return;
  cv.__acctCtxBound = true;
  cv.addEventListener('webglcontextrestored', function () {
    setTimeout(acctDrawBoard, 300);
    setTimeout(acctDrawBoard, 1500);
  });
}

/* ══════════════════════════════════════════════════════════════════
   🔄 자료 — accounting.json(장부) + positions.json(실시간 시세)
   ══════════════════════════════════════════════════════════════════ */
function acctNum(v) { var n = +v; return isFinite(n) ? n : null; }

/* positions.json → market 칸 (경리과 장부의 market 과 같은 규칙 · 화면에서는 이 값이 더 최신이다) */
function acctMarketFrom(po) {
  if (!po || !Array.isArray(po.positions)) return null;
  var rows = po.positions.map(function (p) {
    return {
      id: p.id, name: p.name, side: p.side, ticker: p.ticker, contract: p.contract,
      entry_date: p.entry_date, entry_price: acctNum(p.entry_price), price: acctNum(p.price),
      unit: p.unit, multiplier: p.multiplier, return_pct: acctNum(p.return_pct),
      pnl_usd: acctNum(p.pnl_usd), guard_status: p.guard_status,
      target1: acctNum(p.target1), stop_loss: acctNum(p.stop_loss),
      breakeven_protect: !!p.breakeven_protect
    };
  });
  var t = po.totals || {};
  var sum = 0;
  rows.forEach(function (r) { if (r.pnl_usd != null) sum += r.pnl_usd; });
  var win = 0, lose = 0;
  rows.forEach(function (r) { if (r.pnl_usd > 0) win++; else if (r.pnl_usd < 0) lose++; });
  return {
    asof: po.asof, source: po.source, basis: po.basis,
    count: (t.count != null ? t.count : rows.length),
    pnl_usd: (t.pnl_usd != null ? acctNum(t.pnl_usd) : Math.round(sum * 100) / 100),
    win: (t.win != null ? t.win : win), lose: (t.lose != null ? t.lose : lose),
    guard: t.guard || {}, breakeven_protect: t.breakeven_protect || 0,
    positions: rows
  };
}

function acctLoad(force) {
  if (!force && ACCT.data && state.elapsed - ACCT.at < 120) {
    if (ACCT.authed && !ACCT.books) return acctLoadBooks();
    return Promise.resolve(ACCT.data);
  }
  if (ACCT.promise) return ACCT.promise;
  if (location.protocol === 'file:' || !window.fetch) {
    acctDrawBoard();
    return Promise.resolve(ACCT.data);
  }
  var t = Date.now();
  ACCT.promise = Promise.all([
    fetch('accounting.json?v=' + t, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
    fetch('positions.json?v=' + t, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
  ]).then(function (res) {
    var book = res[0], po = res[1];
    var live = acctMarketFrom(po);
    var d = book || {};
    var merged = {
      asof: (live && live.asof) || d.asof || '',
      market: live || d.market || {},
      realized: d.realized || {},
      dkd: d.dkd || {},
      headline: d.headline || {},
      disclaimer: d.disclaimer || '',
      source_ok: !!book, market_live: !!live
    };
    ACCT.data = merged;
    ACCT.at = state.elapsed;
    ACCT.promise = null;
    acctDrawBoard();
    if (ACCT.open) acctRender();
    if (ACCT.authed) acctLoadBooks();
    return merged;
  }).catch(function () {
    ACCT.promise = null;
    acctDrawBoard();
    return ACCT.data;
  });
  return ACCT.promise;
}

/* 🔐 내부 장부(회사 수입·지출·예정 예산·세무) — 회장님 PIN 을 통과한 뒤에만 읽는다.
   공개 요약(accounting.json)과 파일을 나눠 둔 이유: 화면을 잠그는 것과 별개로,
   내부 금액이 담긴 파일은 인증 전에는 요청조차 하지 않는다(3F 연구실 lab_research.json 과 같은 방식). */
function acctLoadBooks(force) {
  if (!ACCT.authed) return Promise.resolve(null);
  if (!force && ACCT.books) return Promise.resolve(ACCT.books);
  if (ACCT.booksPromise) return ACCT.booksPromise;
  if (location.protocol === 'file:' || !window.fetch) return Promise.resolve(null);
  ACCT.booksPromise = fetch('accounting_books.json?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (b) {
      ACCT.books = b || null;
      ACCT.booksPromise = null;
      if (ACCT.data) acctDrawBoard();
      if (ACCT.open) acctRender();
      return ACCT.books;
    })
    .catch(function () { ACCT.booksPromise = null; return ACCT.books || null; });
  return ACCT.booksPromise;
}

/* ══════════════════════════════════════════════════════════════════
   💼 경리 장부 창 — 공개 요약 / 회장님 인증 뒤 내부 장부
   ══════════════════════════════════════════════════════════════════ */
function acctEsc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function acctUsd(v) {
  var n = +v;
  if (!isFinite(n)) return '—';
  var a = Math.abs(n);
  var s = (a >= 1000) ? Math.round(a).toLocaleString('en-US') : Math.round(a).toString();
  return (n > 0 ? '+$' : (n < 0 ? '-$' : '$')) + s;
}
function acctPct(v) {
  var n = +v;
  if (!isFinite(n)) return '—';
  return (n > 0 ? '+' : '') + n.toFixed(2) + '%';
}
function acctWon(v) {
  var n = +v;
  if (!isFinite(n)) return '—';
  return Math.round(n).toLocaleString('ko-KR') + '원';
}

function acctOpenLedger() {
  ACCT.open = true;
  ACCT.authed = !(typeof labLocked === 'function' && labLocked());
  showOverlay('acctModal');
  acctRender();
  if (ACCT.authed) acctLoadBooks(false);
  if (ACCT.data && state.elapsed - ACCT.at > 120) acctLoad(true);
  else acctLoad(false);
}

function acctClose() {
  ACCT.open = false;
  hideOverlay('acctModal');
}

function acctRender() {
  var d = ACCT.data;
  var stats = $('ac-stats'), body = $('ac-body'), sub = $('ac-sub'), foot = $('ac-foot');
  if (!stats || !body) return;
  var m = (d && d.market) || {};
  var pnl = m.pnl_usd;
  var upCls = (pnl > 0) ? 'up' : (pnl < 0 ? 'dn' : '');
  stats.innerHTML =
    '<span class="ac-stat"><i>평가손익(미실현)</i><b class="' + upCls + '">' + acctUsd(pnl) + '</b></span>' +
    '<span class="ac-stat"><i>보유</i><b>' + (m.count || 0) + '종목</b></span>' +
    '<span class="ac-stat"><i>성적</i><b>' + (m.win || 0) + '승 ' + (m.lose || 0) + '패</b></span>';
  if (sub) {
    sub.innerHTML = d
      ? ('집계 <b>' + acctEsc(d.asof || '—') + '</b> · ' +
         (d.market_live ? '1층 매매 수익율과 같은 원천(positions.json) 실시간' : 'accounting.json 기준') +
         ' · 확정 값만 적습니다')
      : '장부를 불러오는 중입니다…';
  }

  var html = '';

  /* ① 공개 — 1층 매매 수익율 요약 */
  html += '<div class="ac-sec"><div class="ac-h"><b>📈 매매 수익율 요약</b><span>방문자 공개</span></div>';
  if (m.positions && m.positions.length) {
    html += '<div class="ac-tbl"><div class="ac-tr ac-th"><span>종목</span><span>진입 → 현재</span><span>수익률</span><span>평가손익</span></div>';
    m.positions.forEach(function (p) {
      var up = (+p.pnl_usd >= 0);
      html += '<div class="ac-tr"><span><b>' + acctEsc(p.name || p.id) + '</b> <i>' +
        (p.side === 'sell' ? '매도' : '매수') + '</i></span><span>' +
        acctEsc(p.entry_price) + ' → ' + acctEsc(p.price) + '</span>' +
        '<span class="' + (up ? 'up' : 'dn') + '">' + acctPct(p.return_pct) + '</span>' +
        '<span class="' + (up ? 'up' : 'dn') + '">' + acctUsd(p.pnl_usd) + '</span></div>';
    });
    html += '</div>';
    html += '<p class="ac-note">1계약 기준 · 최신 시세로 계산한 <b>평가손익(미실현)</b>입니다 — 팔기 전에는 확정된 수익이 아니고, 회계상 매출도 아닙니다. 값의 시각은 ' +
      acctEsc(m.asof || '—') + '.</p>';
  } else {
    html += '<p class="ac-note">' + (d ? '지금은 보유 포지션이 없습니다.' : '장부를 읽지 못했습니다 — 잠시 뒤 다시 열어 주세요.') + '</p>';
  }
  html += '</div>';

  /* ② 경리과 소개 */
  html += '<div class="ac-sec ac-intro"><div class="ac-h"><b>💼 경리과</b><span>2F 본사</span></div>' +
    '<p>세리 과장이 회사 장부를 매일 맞춥니다. 매매 손익은 <b>1층 「매매중인 상품 수익율」과 같은 원천</b>에서, ' +
    '회사 수입·지출·예정 예산·세무 상태는 <b>실제로 확인된 값</b>만 적습니다. ' +
    '방문자에게는 이 매매 수익율 요약까지만 공개하고, 내부 장부는 회장님 인증 뒤에 열립니다.</p></div>';

  if (!ACCT.authed) {
    /* ③ 잠금 — 회장님 PIN (3층 연구실과 같은 인증 구조) */
    html += '<div class="ac-sec ac-lock">' +
      '<div class="ac-h"><b>🔐 회장님 전용</b><span>관리자 PIN</span></div>' +
      '<p class="ac-lock-p">인증하면 <b>경비·수입/지출 내역 · 예정 예산 · 세무 체크리스트 · 간이 전표 입력</b>이 열립니다. ' +
      '3층 변곡 연구실과 같은 관리자 PIN이며, 한 번 인증한 기기는 다시 묻지 않습니다.</p>' +
      '<div class="ac-pin"><input id="ac-pin" type="password" inputmode="numeric" maxlength="16" ' +
      'placeholder="관리자 PIN" autocomplete="off" enterkeyhint="done" aria-label="관리자 PIN">' +
      '<button type="button" id="ac-pin-go">🔓 인증</button></div>' +
      '<p class="ac-pin-msg" id="ac-pin-msg"></p>' +
      '<ul class="ac-lock-list">' +
      '<li>회사 수입·지출 장부 — ' + acctEsc(((d && d.headline) || {}).books || '확인된 값만 적습니다') + '</li>' +
      '<li>예정 예산 — 도메인·사업자·유사투자자문업 신고·세무 기장</li>' +
      '<li>세무·법무 체크리스트 (신고 전 확인 항목)</li>' +
      '<li>간이 전표 입력·보관 (이 기기 · JSON 내보내기)</li>' +
      '</ul></div>';
  } else {
    html += acctInternalHtml(d);
  }

  body.innerHTML = html;
  if (foot) {
    foot.innerHTML = (d && d.disclaimer) ? acctEsc(d.disclaimer) : '정보 제공용 · 개인 투자 상담이 아닙니다.';
  }
  acctBind();
}

/* ── 회장님 인증 뒤 내부 장부 ───────────────────────────────────── */
function acctInternalHtml(pub) {
  var b = ACCT.books;
  if (!b) {
    acctLoadBooks();
    return '<div class="ac-sec ac-auth"><div class="ac-h"><b>🔓 내부 장부</b><span>불러오는 중</span></div>' +
      '<p class="ac-note">회장님이 인증되었습니다 — 내부 장부 파일(accounting_books.json)을 읽는 중입니다…</p></div>';
  }
  var books = b.books || {}, exp = books.expense || {}, inc = books.income || {};
  var budget = (b.budget && b.budget.items) || [];
  var tax = (b.tax && b.tax.items) || [];
  var dkd = b.dkd || (pub && pub.dkd) || {};
  var realized = (pub && pub.realized) || {};
  var d = { budget: b.budget, tax: b.tax };
  var html = '';

  /* 회사 수입·지출 */
  html += '<div class="ac-sec ac-auth"><div class="ac-h"><b>🧾 회사 수입·지출 장부</b><span>실제로 오간 돈만</span></div>' +
    '<div class="ac-sums"><span>수입 <b>' + acctWon(inc.total_krw || 0) + '</b></span>' +
    '<span>지출 <b>' + acctWon(exp.total_krw || 0) + '</b></span>' +
    '<span>차액 <b class="' + ((+inc.total_krw - +exp.total_krw) < 0 ? 'dn' : 'up') + '">' +
    acctWon((+inc.total_krw || 0) - (+exp.total_krw || 0)) + '</b></span></div>';
  ['수입', '지출'].forEach(function (k) {
    var grp = (k === '수입') ? inc : exp;
    html += '<div class="ac-sub2"><b>' + k + '</b><span>' + acctWon(grp.total_krw || 0) + ' · ' +
      ((grp.items || []).length) + '건</span></div><ul class="ac-items">';
    (grp.items || []).forEach(function (it) {
      html += '<li><div class="ac-it-top"><b>' + acctEsc(it.item) + '</b><em>' +
        acctWon(it.amount_krw) + '</em></div>' +
        '<p>' + acctEsc(it.evidence || '') + (it.certainty ? (' <i>(' + acctEsc(it.certainty) + ')</i>') : '') + '</p></li>';
    });
    html += '</ul>';
  });
  if (books.note) html += '<p class="ac-note">' + acctEsc(books.note) + '</p>';
  html += '</div>';

  /* 예정 예산 */
  html += '<div class="ac-sec ac-sec-budget"><div class="ac-h"><b>🗓 예정 예산</b><span>집행 전 · 장부와 분리</span></div>' +
    '<p class="ac-note">' + acctEsc((d.budget && d.budget.status_note) || '아직 쓰지 않은 돈입니다.') + '</p><ul class="ac-items">';
  budget.forEach(function (b) {
    var amt = (b.amount_krw == null) ? '확인 필요'
      : (acctWon(b.amount_krw) + (b.amount_max_krw ? (' ~ ' + acctWon(b.amount_max_krw)) : ''));
    html += '<li><div class="ac-it-top"><b>' + acctEsc(b.item) + '</b><em>' + acctEsc(amt) + '</em></div>' +
      '<p>' + acctEsc(b.when || '') + ' · <i>' + acctEsc(b.certainty || '') + '</i><br>' + acctEsc(b.basis || '') + '</p></li>';
  });
  html += '</ul></div>';

  /* 세무·법무 체크리스트 */
  html += '<div class="ac-sec ac-sec-tax"><div class="ac-h"><b>🧮 세무·법무 체크리스트</b><span>' + tax.length + '항목</span></div>';
  if (d.tax && d.tax.note) html += '<p class="ac-note">' + acctEsc(d.tax.note) + '</p>';
  html += '<ul class="ac-tax">';
  tax.forEach(function (t) {
    var st = String(t.status || '');
    var cls = /완료|정리됨/.test(st) ? 'ok' : (/미완료|미비/.test(st) ? 'no' : 'warn');
    html += '<li class="' + cls + '"><div class="ac-it-top"><b>' + acctEsc(t.label) + '</b><em>' + acctEsc(st) + '</em></div>' +
      '<p>' + acctEsc(t.detail || '') + '</p></li>';
  });
  html += '</ul></div>';

  /* 실현 손익 */
  html += '<div class="ac-sec"><div class="ac-h"><b>💰 실현 손익</b><span>청산 기록만</span></div>' +
    '<p class="ac-note">' + acctEsc(realized.note || '청산 기록이 없습니다.') +
    (realized.asof ? (' <i>(기록 ' + acctEsc(realized.asof) + ')</i>') : '') + '</p></div>';

  /* DKD */
  html += '<div class="ac-sec"><div class="ac-h"><b>🪙 DKD · 거래소</b><span>회계 금액 0원</span></div>' +
    '<p class="ac-note"><b>' + acctEsc(dkd.stage || '1단계 — 내부 전용 포인트') + '</b> · 발행 ' +
    (dkd.total_supply ? Number(dkd.total_supply).toLocaleString('ko-KR') + '개 고정' : '—') +
    '<br>' + acctEsc(dkd.ledger_where || '') + '<br>' + acctEsc(dkd.exchange || '') +
    (dkd.supabase_note ? ('<br>' + acctEsc(dkd.supabase_note)) : '') + '</p></div>';

  /* 간이 전표 */
  var v = acctVouchersLoad();
  var vIn = 0, vOut = 0;
  v.forEach(function (x) { if (x.kind === 'in') vIn += +x.amount || 0; else vOut += +x.amount || 0; });
  html += '<div class="ac-sec ac-sec-v"><div class="ac-h"><b>📝 간이 전표</b><span>이 기기에 보관</span></div>' +
    '<div class="ac-sums small"><span>수입 <b>' + acctWon(vIn) + '</b></span><span>지출 <b>' + acctWon(vOut) + '</b></span>' +
    '<span>기록 <b>' + v.length + '건</b></span></div>' +
    '<div class="ac-form">' +
    '<label>날짜<input id="ac-v-date" type="date" value="' + acctToday() + '"></label>' +
    '<label>구분<select id="ac-v-kind"><option value="in">수입</option><option value="out" selected>지출</option></select></label>' +
    '<label>항목<input id="ac-v-item" type="text" maxlength="40" placeholder="예: 유사투자자문업 사전교육"></label>' +
    '<label>금액(원)<input id="ac-v-amt" type="number" inputmode="numeric" min="0" step="100" placeholder="0"></label>' +
    '<label class="wide">메모<input id="ac-v-memo" type="text" maxlength="60" placeholder="증빙·비고 (선택)"></label>' +
    '<button type="button" id="ac-v-add">＋ 전표 추가</button>' +
    '</div>' +
    '<p class="ac-note">전표는 <b>이 브라우저(localStorage)에만</b> 저장됩니다 — 서버로 보내지 않습니다. ' +
    '회사 장부(accounting.json)에 반영하려면 내보낸 JSON을 회장님 확인 뒤 옮겨 적습니다.</p>';
  if (v.length) {
    html += '<ul class="ac-vlist">';
    v.slice(0, 40).forEach(function (x) {
      html += '<li><span class="ac-vd">' + acctEsc(x.date) + '</span>' +
        '<span class="ac-vi">' + acctEsc(x.item) + (x.memo ? (' <i>' + acctEsc(x.memo) + '</i>') : '') + '</span>' +
        '<em class="' + (x.kind === 'in' ? 'up' : 'dn') + '">' + (x.kind === 'in' ? '+' : '-') + acctWon(x.amount) + '</em>' +
        '<button type="button" class="ac-vdel" data-id="' + acctEsc(x.id) + '" aria-label="삭제">✕</button></li>';
    });
    html += '</ul>';
  }
  html += '<button type="button" class="ac-export" id="ac-v-export">⬇ 전표 JSON 내보내기</button></div>';

  /* 회계 원칙 */
  var rules = (b.audit && b.audit.rules) || [];
  if (rules.length) {
    html += '<div class="ac-sec ac-sec-rule"><div class="ac-h"><b>⚖️ 경리과 회계 원칙</b><span>세리 과장</span></div><ul class="ac-rules">';
    rules.forEach(function (r) { html += '<li>' + acctEsc(r) + '</li>'; });
    html += '</ul></div>';
  }
  return html;
}

/* ── 창 안 이벤트 ─────────────────────────────────────────────────── */
function acctBind() {
  var m = $('acctModal');
  if (!m) return;
  var cl = $('ac-close');
  if (cl && !cl.__b) { cl.__b = 1; cl.addEventListener('click', acctClose); }
  if (!m.__b) {
    m.__b = 1;
    m.addEventListener('click', function (e) {
      if (e.target === m && performance.now() - state.modalOpenedAt > 400) acctClose();
    });
  }
  var go = $('ac-pin-go');
  if (go && !go.__b) { go.__b = 1; go.addEventListener('click', acctPinSubmit); }
  var pin = $('ac-pin');
  if (pin && !pin.__b) {
    pin.__b = 1;
    pin.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); acctPinSubmit(); } });
  }
  var add = $('ac-v-add');
  if (add && !add.__b) { add.__b = 1; add.addEventListener('click', acctVoucherAdd); }
  var ex = $('ac-v-export');
  if (ex && !ex.__b) { ex.__b = 1; ex.addEventListener('click', acctVoucherExport); }
  Array.prototype.forEach.call(m.querySelectorAll('.ac-vdel'), function (b) {
    if (b.__b) return;
    b.__b = 1;
    b.addEventListener('click', function () { acctVoucherDel(b.getAttribute('data-id')); });
  });
}

/* 🔐 회장님 PIN — 3층 연구실과 같은 인증 구조(PANELS.verify)를 그대로 쓴다 */
function acctPinSubmit() {
  var el = $('ac-pin'), msg = $('ac-pin-msg'), btn = $('ac-pin-go');
  if (!el || ACCT.busy) return;
  var pin = String(el.value || '').trim();
  if (pin.length < 4) { if (msg) msg.textContent = '관리자 PIN은 4자리 이상입니다.'; return; }
  ACCT.busy = true;
  if (btn) { btn.disabled = true; btn.textContent = '확인 중…'; }
  function done(res) {
    ACCT.busy = false;
    if (btn) { btn.disabled = false; btn.textContent = '🔓 인증'; }
    if (!res || !res.ok) {
      if (msg) {
        msg.textContent = (res && res.error === 'net')
          ? 'PIN 확인 서버에 연결하지 못했습니다 — 잠시 후 다시 시도해 주세요.'
          : '🔒 PIN이 맞지 않습니다. 회장님만 들어갈 수 있습니다.';
        msg.style.color = '#d65f52';
      }
      el.value = '';
      return;
    }
    try { if (typeof adminDeviceMark === 'function') adminDeviceMark(); } catch (e) {}
    try { localStorage.setItem('mg_admin_device_v1', '1'); } catch (e) {}
    if (typeof LAB_LOCK !== 'undefined') {
      LAB_LOCK.unlocked = true;
      try { if (typeof LAB_ORDER !== 'undefined') LAB_ORDER.pin = pin; } catch (e) {}
    }
    ACCT.authed = true;
    ACCT.books = null;
    if (msg) { msg.textContent = '🔓 인증되었습니다 — 내부 장부를 엽니다.'; msg.style.color = '#1f9e63'; }
    setTimeout(function () { acctRender(); acctLoadBooks(true); }, 420);
    toast('🔓 경리과 내부 장부 — 회장님 인증 완료', 2600);
  }
  try {
    if (typeof PANELS !== 'undefined' && PANELS && PANELS.verify) {
      PANELS.verify(pin).then(done).catch(function () { done({ ok: false, error: 'net' }); });
    } else done({ ok: false, error: 'net' });
  } catch (e) { done({ ok: false, error: 'net' }); }
}

/* ── 간이 전표 (이 기기 · localStorage) ───────────────────────────── */
function acctToday() {
  try {
    var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    return p;
  } catch (e) {
    var d2 = new Date();
    return d2.getFullYear() + '-' + ('0' + (d2.getMonth() + 1)).slice(-2) + '-' + ('0' + d2.getDate()).slice(-2);
  }
}
function acctVouchersLoad() {
  try {
    var d = JSON.parse(localStorage.getItem(ACCT.VKEY) || '{}');
    ACCT.vouchers = Array.isArray(d.list) ? d.list.filter(function (v) { return v && v.id && v.item; }) : [];
  } catch (e) { ACCT.vouchers = []; }
  return ACCT.vouchers;
}
function acctVouchersSave() {
  try { localStorage.setItem(ACCT.VKEY, JSON.stringify({ v: 1, list: ACCT.vouchers.slice(0, 200) })); } catch (e) {}
}
function acctVoucherAdd() {
  var date = ($('ac-v-date') || {}).value || acctToday();
  var kind = ($('ac-v-kind') || {}).value === 'in' ? 'in' : 'out';
  var item = String(($('ac-v-item') || {}).value || '').trim();
  var amt = Math.round(Math.abs(+($('ac-v-amt') || {}).value || 0));
  var memo = String(($('ac-v-memo') || {}).value || '').trim();
  if (!item) { toast('항목을 적어 주세요', 2200); try { $('ac-v-item').focus(); } catch (e) {} return; }
  if (!(amt > 0)) { toast('금액을 적어 주세요 (원)', 2200); try { $('ac-v-amt').focus(); } catch (e) {} return; }
  acctVouchersLoad();
  ACCT.vouchers.unshift({ id: 'v' + Date.now().toString(36), date: date, kind: kind, item: item, amount: amt, memo: memo });
  acctVouchersSave();
  toast('📝 전표 1건 — ' + (kind === 'in' ? '수입 ' : '지출 ') + acctWon(amt), 2400);
  acctRender();
}
function acctVoucherDel(id) {
  if (!id) return;
  if (!window.confirm('이 전표를 지울까요? 이 기기에서만 되돌릴 수 없습니다.')) return;
  acctVouchersLoad();
  ACCT.vouchers = ACCT.vouchers.filter(function (v) { return v.id !== id; });
  acctVouchersSave();
  acctRender();
}
function acctVoucherExport() {
  acctVouchersLoad();
  var payload = {
    kind: 'dokdo_acct_vouchers',
    company: '독도국제무역.com',
    exported_at: new Date().toISOString(),
    count: ACCT.vouchers.length,
    vouchers: ACCT.vouchers
  };
  var txt = JSON.stringify(payload, null, 2);
  try {
    var blob = new Blob([txt], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dokdo_acct_vouchers_' + acctToday() + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { try { URL.revokeObjectURL(a.href); a.remove(); } catch (e) {} }, 1200);
    toast('⬇ 전표 ' + ACCT.vouchers.length + '건을 JSON으로 내려받았습니다', 2800);
  } catch (e) {
    toast('⚠ 이 브라우저에서는 내려받기를 지원하지 않습니다', 2600);
  }
}

/* ══════════════════════════════════════════════════════════════════
   세리 과장 — 다가가거나 누르면 최신 장부를 한 줄로 브리핑한다
   ══════════════════════════════════════════════════════════════════ */
function acctBrief(speakIt) {
  var d = ACCT.data;
  var line;
  if (!d) {
    line = '경리과입니다. 장부를 불러오는 중이에요 — 잠시 뒤 다시 물어봐 주세요.';
  } else {
    var m = d.market || {};
    line = '경리과 세리입니다. 보유 ' + (m.count || 0) + '종목 평가손익 ' + acctUsd(m.pnl_usd) +
      ' (' + (m.win || 0) + '승 ' + (m.lose || 0) + '패 · 미실현). ' +
      ((d.headline || {}).books || '회사 수입·지출 장부 확인 중') + ', ' +
      ((d.headline || {}).budget || '') + ', 세무는 사업자등록·유사투자자문업 신고 대기입니다.';
  }
  if (ACCT.fig) showBubble(ACCT.fig, '세리 과장', line);
  if (speakIt !== false && !ACCT.open) toast('💼 ' + line, 4200);
  ACCT.lastGreet = state.elapsed;
  return line;
}

/* 매 프레임 — 대기 동작 · 다가오면 인사 · 현황판 스캔 · 단추 표시 */
function acctTick(dt) {
  var f = ACCT.fig;
  if (!f) return;
  var on2 = (state.floor === 2);
  if (f.group.visible !== on2) {
    f.group.visible = on2;
    if (!on2 && f.bubbleState) {
      f.bubbleState = null;
      f.bubble.sprite.visible = false;
      f.bubble.sprite.material.opacity = 0;
    }
  }
  if (!on2) { acctHud(false); return; }

  /* 다가오면 고개를 돌리고, 가까이 서면 한 번 브리핑한다(12초에 한 번까지) */
  var a = state.avatar ? state.avatar.position : null;
  var dist = 99;
  if (a) dist = Math.hypot(a.x - f.group.position.x, a.z - f.group.position.z);
  animateFigure(f, f.parts, dt, false, 0, state.elapsed);
  if (dist < 4.2) {
    var want = Math.atan2(a.x - f.group.position.x, a.z - f.group.position.z) - f.group.rotation.y;
    while (want > Math.PI) want -= Math.PI * 2;
    while (want < -Math.PI) want += Math.PI * 2;
    f.parts.head.rotation.y = want * 0.5;
  }
  if (dist < 2.9 && state.elapsed - ACCT.lastGreet > 12) {
    var fresh = !ACCT.data || (state.elapsed - ACCT.at > 120);
    if (fresh) acctLoad(true);
    acctBrief(true);
  }

  /* 현황판은 20초마다 다시 그려 올린다(폰이 2D 캔버스를 덜어 내도 검게 남지 않게) */
  if (state.elapsed - ACCT.drawnAt > ACCT.BOARD_EVERY) {
    ACCT.drawnAt = state.elapsed;
    if (!ACCT.data) acctLoad(false);
    else acctDrawBoard();
  }

  acctHud(dist < 9 || !!(a && a.x > 5));
}

/* 💼 경리 장부 단추 — 2층(경리과 근처)에서만 보인다 */
function acctHud(near) {
  var b = $('btn-acct');
  if (!b) return;
  var show = (state.floor === 2) && !!near;
  var cur = (b.style.display !== 'none');
  if (show !== cur) {
    b.style.display = show ? 'flex' : 'none';
    b.setAttribute('aria-hidden', show ? 'false' : 'true');
  }
}

/* 엘리베이터에서 경리과로 바로 서는 자리 */
function acctHomeSpawn() {
  var h = acctSpec().home;
  return { x: h.x, z: h.z, yaw: h.yaw, pitch: 0.06 };
}

/* ── 전역 공개 — template(__gallery·tower·로더)이 이 이름으로 읽는다 ── */
window.ACCT = ACCT; window.acctSpec = acctSpec; window.acctInRoom = acctInRoom; window.acctMats = acctMats; window.acctBuildInterior = acctBuildInterior; window.acctBuildBoard = acctBuildBoard;
window.acctBuildDesk = acctBuildDesk; window.acctBuildKeeper = acctBuildKeeper; window.acctDrawBoard = acctDrawBoard; window.acctBigK = acctBigK; window.acctFlush = acctFlush; window.acctWatchContext = acctWatchContext;
window.acctNum = acctNum; window.acctMarketFrom = acctMarketFrom; window.acctLoad = acctLoad; window.acctLoadBooks = acctLoadBooks; window.acctEsc = acctEsc; window.acctUsd = acctUsd;
window.acctPct = acctPct; window.acctWon = acctWon; window.acctOpenLedger = acctOpenLedger; window.acctClose = acctClose; window.acctRender = acctRender; window.acctInternalHtml = acctInternalHtml;
window.acctBind = acctBind; window.acctPinSubmit = acctPinSubmit; window.acctToday = acctToday; window.acctVouchersLoad = acctVouchersLoad; window.acctVouchersSave = acctVouchersSave; window.acctVoucherAdd = acctVoucherAdd;
window.acctVoucherDel = acctVoucherDel; window.acctVoucherExport = acctVoucherExport; window.acctBrief = acctBrief; window.acctTick = acctTick; window.acctHud = acctHud; window.acctHomeSpawn = acctHomeSpawn;
})();
