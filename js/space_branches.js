/* space_branches.js — ?v=199 1단계-B 지연 로딩 청크 · 원본 src/space_branches.js · build.py 가 생성(직접 수정하지 말 것) */
(function () {
'use strict';
var G = window.__G;
var $ = G.$; var CN_PIPED = G.CN_PIPED; var DKD = G.DKD; var MAT = G.MAT; var PANELS = G.PANELS; var PNL = G.PNL; var SPACE_AUDIO = G.SPACE_AUDIO; var animateFigure = G.animateFigure; var animateSeatedAny = G.animateSeatedAny; var chairmanRemembered = G.chairmanRemembered; var chatName = G.chatName; var cnFetchJson = G.cnFetchJson; var cnFmtDur = G.cnFmtDur; var dkdLoad = G.dkdLoad; var dkdReward = G.dkdReward; var exchClose = G.exchClose; var exchOpen = G.exchOpen; var exchPaintKiosk = G.exchPaintKiosk; var hideOverlay = G.hideOverlay; var makeFigure = G.makeFigure; var makeRabbitFigure = G.makeRabbitFigure; var maxAniso = G.maxAniso; var pnlLoad = G.pnlLoad; var setActiveZone = G.setActiveZone; var showOverlay = G.showOverlay; var state = G.state; var teleport = G.teleport; var toast = G.toast; var trKstDate = G.trKstDate; var updateBlink = G.updateBlink; var makeVisitorFigure = G.makeVisitorFigure; var savedAvatarShape = G.savedAvatarShape; var savedAvatarColor = G.savedAvatarColor; var POWER = G.POWER; var twLuxMats = G.twLuxMats;
/* ══════════════════════════════════════════════════════════════════════════
   🚀 (?v=100) 우주 포털 · 🌙 달 분점 · 🔴 화성 분점 · 1~2초 시간 터널
   ──────────────────────────────────────────────────────────────────────────
   회장님 지시(2026-12-13)
     · "🚀 달·화성 분점 둘 다 짓기 (사실감 질감·조명 포함)"
     · "우주포털을 지날때 순간 이동 시키지 말고 1~2초 정도 시간 터널을 지나는
        효과를 만들어 진행해"

   구성
     ① 본점 1층 야외 해변 데크의 🚀 우주 포털(아치) — 동선·시야를 가리지 않는 자리
     ② 시간 터널 — 1.78초. 원통형 워프 터널(에너지 링·광속 별빛 파티클) +
        카메라 FOV 줌 + 도착 직전 화이트·블루 글로우 페이드. 터널 동안 조작 잠금.
     ③ 🌙 달 분점 — 크레이터 월면 + 별·푸른 지구 + 태극기·회사 깃발 +
        투명 유리 돔 본부 + positions.json 실시간 전광판 + 월면 로버 + 저중력 점프
     ④ 🔴 화성 분점 — 붉은 사구·협곡 + 주황빛 FogExp2 + 포보스·데이모스 +
        지오데식 기지 + 태양광 패널 + 움직이는 로버 + 기지 안내 전광판

   성능(안드로이드 폰 60fps)
     · 분점은 **별도 씬**으로 만든다. 분점에 있는 동안 본점 씬은 visible=false 이고
       아예 렌더하지 않으므로, 본점 오브젝트 수백 개의 드로우콜이 0 이 된다
       (본점 오브젝트 visible=false 와 같은 목적을 더 확실하게 달성).
     · 텍스처는 CanvasTexture 한 장씩(외부 HDR·이미지 다운로드 없음).
     · 분점 씬은 처음 포털에 다가갈 때 한 번만 만든다(첫 진입 지연 최소화).
   ══════════════════════════════════════════════════════════════════════════ */

var SPB = {
  /* 🚀 포털 자리 — 1층 야외 데크 남쪽 테라스(농장 가는 길 동쪽 빈 터).
     파라솔(58,56)·벤치(38,55)·가로등(50,70)·화분(60,46)에서 7m 이상 떨어져
     기존 동선과 바다 전망을 가리지 않는다. */
  gate: { x: 53.5, z: 62.0, ry: -0.52 },
  mode: null,              // null | 'moon' | 'mars'
  phase: 'idle',           // 'idle' | 'warp' | 'in'
  warp: null,
  scenes: {}, cams: {}, built: {},
  sky: {}, stars: {},           /* (?v=120) 하늘 반구·별 — 유튜브 돔 모드에서 잠시 걷는다 */
  pos: new THREE.Vector3(0, 0, 0), vy: 0, ground: 0, bob: 0, walkPh: 0,
  /* 🪶 (?v=135) 자유 우주 비행 — 이륙·무중력 유영·고도 연동 별빛·별가루 트레일 */
  fly: false, flyLanding: false, flyVx: 0, flyVz: 0, flyAltK: 0, flyFxOn: false,
  flyUpHeld: false, flyDnHeld: false, flyStartAt: 0,
  flyCol: null, flyTrail: null, starTwinkle: {},
  /* (?v=101) 시점 · 궤도차 — 분점에서도 1인칭 ↔ 3인칭, 로버 탑승/하차 */
  third: false,            // false = 1인칭(기본) · true = 3인칭(내 아바타가 보인다)
  ride: null,              // null | { kind, h, v } — 탑승 중이면 내 몸이 로버가 된다
  fig: {},                 // 분점별 내 아바타(3인칭에서만 보인다)
  rovers: {},              // (?v=101) 분점별 궤도차 3대 — 평소 정차, 방문객이 타고 직접 운전
  /* (?v=105) 궤도차 운전석 — **앉은 자세**. 지붕 태양광 판(2.1×1.15, 윗면 y≈1.70, z 0.35) 가운데
     살짝 뒤에 엉덩이를 대고 앉고, 굽힌 다리는 판 위로 앞으로 뻗는다.
     · 로봇: 골반 아래(0.525)가 판에 닿도록 y=1.20 → 발(회전 뒤 y +0.50)이 판 위 1.70 에 닿는다
     · 토끼: 골반 아래(0.402)가 판에 닿도록 y=1.32 (복셀 비율이 달라 따로 둔다) */
  seat: { x: 0, z: 0.16 },
  seatY: { robot: 1.20, rabbit: 1.32, gull: 1.28, researcher: 1.20, trader: 1.20 },
  rideRv: null,            // 타고 있는 로버 기록
  face: 0,                 // 아바타가 바라보는 방향
  known: {},               // 이번 방문에서 이미 만든 아바타
  /* 돔·문 치수 — 씬을 지을 때 쓰고 충돌도 같은 값을 쓴다(벽과 문이 정확히 맞물린다)
     (?v=115) 회장님 지시 "공간을 좀더 확장 시켜" — 달 돔 9.2→13.5m(1.47배),
     화성 돔 8.4→12.3m(1.46배). 반경·문·바닥·충돌·이동 한계를 모두 이 값에서 끌어 쓴다. */
  geo: {
    moon: { domeR: 13.5, wallR: 13.44, door: 2.90, doorH: 4.20, lim: 152, vest: null,
            solids: [{ x: 0, z: 0.5, r: 3.72 }] },
    mars: { domeR: 12.3, wallR: 12.26, door: 2.46, doorH: 3.15, lim: 170,
            vest: { half: 2.47, z0: 6.30, z1: 12.55 }, solids: [{ x: 0, z: -6.6, r: 2.4 }] }
  },
  spawn: { moon: { x: 0, z: 24.5, yaw: Math.PI }, mars: { x: 0, z: 27.5, yaw: Math.PI } },
  /* (?v=115) 🌌 돔 스크린 — 우주 브리핑(3D 반구 캔버스) ↔ 유튜브 돔 시어터 */
  /* (?v=116) 360° 풀 돔 스크린 — 본체 반구 + 오로라 반구 + 시세 띠 */
  dome: { on: false, mode: 'brief', ambient: false, mesh: {}, frame: {}, halo: {}, lit: {}, cv: {}, ctx: {},
          tex: {}, aur: {}, aurTex: {}, tick: {}, tkTex: {}, clutter: {},
          paintedAt: 0, dom: null },
  saved: null,
  dom: {},
  boards: [],
  exch: null,              // (?v=105) 달 본부 돔 안 「상품 정보 거래소」 3D 키오스크
  hint: null,
  ac: null
};

/* ── 작은 도우미 ─────────────────────────────────────────────── */
function spbClamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
function spbCv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function spbRng(seed) {
  var s = (seed || 1) >>> 0;
  return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function spbFont(px, bold) {
  return (bold ? 'bold ' : '') + px + 'px "Pretendard","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
}
function spbTex(cv, srgb) {
  var t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb !== false) t.encoding = THREE.sRGBEncoding;
  if (typeof maxAniso === 'number') t.anisotropy = maxAniso;
  return t;
}

/* ══════════════════════════════════════════════════════════════════════════
   (?v=101) 돔 문 개구부 · 충돌 — "들어갈 땐 문, 나올 때도 문으로만"
   ──────────────────────────────────────────────────────────────────────────
   회장님 지시(2026-12-13)
     · "화성에 지어진 건물 입구로 들어가긴 하는데 나올땐 문이 아닌 건물 벽으로 나와져"
   원인
     · 예전 충돌은 반지름만 보고 **안쪽에서 바깥쪽으로 밀어내는 방식**이었다.
       그래서 안에서 벽을 밀면 8.4m 벽을 뛰어넘는 9.1m 자리로 순간이동해 벽을 뚫고 나왔다.
     · 돔 반구에는 문 구멍 자체가 없어서 유리·패널 벽을 그대로 지나갔다.
   고침
     · 돔을 '문이 뚫린 아래 벽 띠 + 위쪽 반구'로 나눠 짓는다(문 폭·높이가 충돌과 같은 값).
     · 충돌은 선분이 벽(반지름)을 넘는지 보고, 문 개구부(|x| ≤ 문폭, z > 0)가 아니면
       **벽을 따라 미끄러지게** 한다 — 안에서도 밖에서도 벽을 뚫지 못한다.
     · 화성 현관 복도 벽도 같은 방식으로 막는다.
   ══════════════════════════════════════════════════════════════════════════ */
function spbGeo(kind) { return SPB.geo[kind] || SPB.geo.moon; }
/* (?v=115) 확장된 돔 반경 — 짓는 쪽(그래픽)과 충돌·카메라가 같은 값을 쓴다 */
function spbR(kind) { return spbGeo(kind).domeR; }

/* 반구 돔 — 아래 벽 띠에 정면(+z) 문 구멍을 진짜로 뚫는다 */
function spbDomeShell(R, doorHalfW, doorH, seg, mat) {
  var G = new THREE.Group();
  var rTop = Math.sqrt(Math.max(0.04, R * R - doorH * doorH));
  var gap = 2 * Math.asin(spbClamp(doorHalfW / ((R + rTop) * 0.5), 0, 0.95));
  var band = new THREE.Mesh(
    new THREE.CylinderGeometry(rTop, R, doorH, seg, 1, true, gap / 2, Math.PI * 2 - gap), mat);
  band.position.y = doorH / 2;
  G.add(band);
  var t0 = Math.acos(spbClamp(doorH / R, 0, 1));   /* 문 높이까지의 천정 각 */
  var cap = new THREE.Mesh(
    new THREE.SphereGeometry(R, seg, 16, 0, Math.PI * 2, 0, t0), mat);   /* 절대 꼭대기 → 문 높이 */
  G.add(cap);
  G.userData.gap = gap;
  return G;
}

/* 아래 벽 띠에 쓰는 원기둥(문이 뚫린) — 기초·현관 테두리용 */
function spbDoorBand(rTop, rBottom, h, seg, mat, doorHalfW, radiusAt) {
  var gap = 2 * Math.asin(spbClamp(doorHalfW / Math.max(0.3, radiusAt), 0, 0.95));
  var m = new THREE.Mesh(
    new THREE.CylinderGeometry(rTop, rBottom, h, seg, 1, true, gap / 2, Math.PI * 2 - gap), mat);
  m.userData.gap = gap;
  return m;
}

/* 고리(토러스)에 문 구멍을 낸다 — 회전이 헷갈리지 않게 부모 그룹으로 돌린다 */
function spbDoorTorus(R, tube, seg, mat, gap) {
  var G = new THREE.Group();
  var t = new THREE.Mesh(new THREE.TorusGeometry(R, tube, 8, seg, Math.PI * 2 - gap), mat);
  t.rotation.x = Math.PI / 2;
  G.add(t);
  G.rotation.y = -(Math.PI / 2 + gap / 2);   /* 구멍 가운데가 +z(문 앞) */
  return G;
}

/* 내부 기둥·콘솔 같은 원형 장애물 — 살짝 밀어내기만 한다(순간이동 없음) */
function spbResolveSolids(g, x, z) {
  var list = g.solids || [];
  for (var i = 0; i < list.length; i++) {
    var c = list[i], dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz);
    if (d < c.r && d > 0.0001) { x = c.x + dx / d * c.r; z = c.z + dz / d * c.r; }
  }
  return [x, z];
}

/* 화성 현관 복도 벽(양옆) — 복도 구간 안에서만 막는다 */
function spbResolveVest(g, x0, z0, x1, z1) {
  var v = g.vest;
  if (!v) return [x1, z1];
  for (var s = -1; s <= 1; s += 2) {
    var w = s * v.half, a = x0 - w, b = x1 - w;
    if (a * b >= 0) continue;                       /* 벽을 넘지 않는다 */
    var t = a / (a - b), cz = z0 + (z1 - z0) * t;
    if (cz < v.z0 || cz > v.z1) continue;           /* 복도 벽 구간 밖 */
    x1 = w + (a > 0 ? 0.02 : -0.02);                /* 벽 앞에 세운다 */
  }
  return [x1, z1];
}

/* 돔 원형 벽 — 문 개구부로만 통과, 아니면 벽을 따라 미끄러진다 */
function spbResolveDome(g, x0, z0, x1, z1) {
  var R = g.wallR, hw = g.door;
  var r0 = Math.hypot(x0, z0), r1 = Math.hypot(x1, z1);
  if (r0 < 0.0001) return [x1, z1];
  var in0 = r0 < R, in1 = r1 < R;
  if (in0 !== in1) {
    var t = (R - r0) / ((r1 - r0) || 0.000001);
    var cx = x0 + (x1 - x0) * t, cz = z0 + (z1 - z0) * t;
    if (!(cz > 0 && Math.abs(cx) <= hw)) {
      /* 벽에 막힘 — 반지름 방향 성분을 지우고 접선으로만 움직인다 */
      var ux = x0 / r0, uz = z0 / r0;
      var dx = x1 - x0, dz = z1 - z0;
      var rad = dx * ux + dz * uz;
      x1 = x0 + dx - rad * ux;
      z1 = z0 + dz - rad * uz;
    }
  }
  /* 문 밖에서는 벽 두께 0.22m 안쪽으로 파고들지 못하게 */
  var rr = Math.hypot(x1, z1);
  if (!(z1 > 0 && Math.abs(x1) <= hw) && rr > 0.0001) {
    var k = 1;
    if (in0 && rr > R - 0.22) k = (R - 0.22) / rr;
    else if (!in0 && rr < R + 0.22) k = (R + 0.22) / rr;
    if (k !== 1) { x1 *= k; z1 *= k; }
  }
  return [x1, z1];
}

/* 한 걸음 — 복도 벽 → 돔 벽 → 내부 장애물 → 세계 경계 순서로 통과/미끄러짐을 정한다 */
function spbMoveTo(kind, x0, z0, x1, z1) {
  var g = spbGeo(kind);
  var r = spbResolveVest(g, x0, z0, x1, z1);
  r = spbResolveDome(g, x0, z0, r[0], r[1]);
  r = spbResolveSolids(g, r[0], r[1]);
  var dd = Math.hypot(r[0], r[1]);
  if (dd > g.lim) { r[0] = r[0] / dd * g.lim; r[1] = r[1] / dd * g.lim; }
  return r;
}

/* ══════════════════════════════════════════════════════════════════════════
   ① 절차적 질감 — 외부 파일 없이 코드로 만드는 사실감 재료
   ══════════════════════════════════════════════════════════════════════════ */

/* 🌑 달 월면 — 회색 레골리스 + 크레이터. 색(map)과 요철(bump)을 같은 크레이터로. */
function spbMoonGroundTex() {
  var S = 1024, cv = spbCv(S, S), g = cv.getContext('2d');
  var BS = 512, bv = spbCv(BS, BS), b = bv.getContext('2d');
  g.fillStyle = '#7a7a7f'; g.fillRect(0, 0, S, S);
  b.fillStyle = '#7f7f7f'; b.fillRect(0, 0, BS, BS);
  var rnd = spbRng(11), i, x, y, r;
  for (i = 0; i < 12000; i++) {
    x = rnd() * S; y = rnd() * S; r = 0.5 + rnd() * 2.4;
    g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.09)' : 'rgba(38,38,44,.13)';
    g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
  }
  for (i = 0; i < 90; i++) {
    x = rnd() * S; y = rnd() * S; r = 10 + Math.pow(rnd(), 2.1) * 78;
    var grd = g.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.12, x, y, r);
    grd.addColorStop(0, 'rgba(46,46,52,.55)');
    grd.addColorStop(0.55, 'rgba(66,66,72,.40)');
    grd.addColorStop(0.80, 'rgba(226,226,232,.26)');
    grd.addColorStop(1, 'rgba(150,150,156,0)');
    g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
    var sc = BS / S, bx = x * sc, br = r * sc;
    var bg = b.createRadialGradient(bx, y * sc, br * 0.08, bx, y * sc, br);
    bg.addColorStop(0, 'rgba(28,28,28,.85)');
    bg.addColorStop(0.6, 'rgba(70,70,70,.6)');
    bg.addColorStop(0.8, 'rgba(235,235,235,.9)');
    bg.addColorStop(1, 'rgba(130,130,130,0)');
    b.fillStyle = bg; b.beginPath(); b.arc(bx, y * sc, br, 0, 6.2832); b.fill();
  }
  var map = spbTex(cv), bump = spbTex(bv, false);
  return { map: map, bump: bump };
}

/* 🔴 화성 — 붉은 모래 + 사구 자국. 색과 요철을 같은 결로. */
function spbMarsGroundTex() {
  var S = 1024, cv = spbCv(S, S), g = cv.getContext('2d');
  var BS = 512, bv = spbCv(BS, BS), b = bv.getContext('2d');
  g.fillStyle = '#9c4226'; g.fillRect(0, 0, S, S);
  b.fillStyle = '#808080'; b.fillRect(0, 0, BS, BS);
  var rnd = spbRng(29), i, x, y;
  /* 모래 입자 — 큰 결보다 미세한 알갱이가 실사감을 만든다 */
  for (i = 0; i < 22000; i++) {
    x = rnd() * S; y = rnd() * S;
    g.fillStyle = rnd() < 0.5 ? 'rgba(226,146,104,.11)' : 'rgba(84,32,18,.13)';
    g.fillRect(x, y, 1 + rnd() * 1.8, 1 + rnd() * 1.8);
  }
  /* 바람결 — 짧고 끊긴 잔물결(긴 줄무늬는 나뭇결처럼 보인다) */
  for (i = 0; i < 1500; i++) {
    var sx = rnd() * S, sy = rnd() * S, len = 12 + rnd() * 70;
    var amp2 = 1 + rnd() * 3, tilt = (rnd() - 0.5) * 0.25;
    g.beginPath();
    for (x = 0; x <= len; x += 6) g.lineTo(sx + x, sy + x * tilt + Math.sin(x * 0.25 + i) * amp2);
    g.strokeStyle = rnd() < 0.5 ? 'rgba(214,132,92,.10)' : 'rgba(92,36,20,.12)';
    g.lineWidth = 0.8 + rnd() * 1.6; g.stroke();
  }
  /* 굵은 모래 물마루 — 드문드문 넓게 */
  for (i = 0; i < 12; i++) {
    y = rnd() * S;
    g.beginPath();
    var amp = 4 + rnd() * 10, ph = rnd() * 6.28, k = 0.004 + rnd() * 0.004;
    for (x = 0; x <= S; x += 18) g.lineTo(x, y + Math.sin(x * k + ph) * amp);
    g.strokeStyle = rnd() < 0.5 ? 'rgba(210,128,88,.10)' : 'rgba(90,34,18,.11)';
    g.lineWidth = 6 + rnd() * 12; g.stroke();
  }
  for (i = 0; i < 120; i++) {                  /* 자잘한 자갈 */
    x = rnd() * S; y = rnd() * S;
    var rr = 2 + rnd() * 6;
    g.fillStyle = 'rgba(74,30,20,.45)';
    g.beginPath(); g.ellipse(x, y, rr, rr * 0.62, rnd() * 3, 0, 6.2832); g.fill();
    g.fillStyle = 'rgba(236,178,136,.26)';
    g.beginPath(); g.ellipse(x - rr * 0.2, y - rr * 0.28, rr * 0.6, rr * 0.32, 0, 0, 6.2832); g.fill();
  }
  /* 요철 — 같은 위치의 잔물결을 회색으로 */
  for (i = 0; i < 1500; i++) {
    var bx = rnd() * BS, by = rnd() * BS, bl = 6 + rnd() * 34;
    b.beginPath();
    for (x = 0; x <= bl; x += 4) b.lineTo(bx + x, by + Math.sin(x * 0.3 + i) * 1.6);
    b.strokeStyle = rnd() < 0.5 ? 'rgba(235,235,235,.30)' : 'rgba(40,40,40,.30)';
    b.lineWidth = 0.8 + rnd() * 1.8; b.stroke();
  }
  return { map: spbTex(cv), bump: spbTex(bv, false) };
}

/* 본점 사실감 — 대리석(바닥) · 목재 · 금속 브러시 결 */
function spbMarbleTex() {
  var S = 512, cv = spbCv(S, S), g = cv.getContext('2d');
  var bv = spbCv(256, 256), b = bv.getContext('2d');
  g.fillStyle = '#eae4d8'; g.fillRect(0, 0, S, S);
  b.fillStyle = '#808080'; b.fillRect(0, 0, 256, 256);
  var rnd = spbRng(53);
  for (var i = 0; i < 34; i++) {
    var x0 = rnd() * S, y0 = rnd() * S, len = 120 + rnd() * 380, ang = rnd() * 6.28;
    var x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
    var xm = (x0 + x1) / 2 + (rnd() - 0.5) * 160, ym = (y0 + y1) / 2 + (rnd() - 0.5) * 160;
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(xm, ym, x1, y1);
    g.strokeStyle = 'rgba(150,138,118,' + (0.10 + rnd() * 0.16) + ')';
    g.lineWidth = 1 + rnd() * 3.4; g.stroke();
    b.beginPath(); b.moveTo(x0 / 2, y0 / 2); b.quadraticCurveTo(xm / 2, ym / 2, x1 / 2, y1 / 2);
    b.strokeStyle = 'rgba(40,40,40,.45)'; b.lineWidth = 0.8 + rnd() * 1.6; b.stroke();
  }
  for (i = 0; i < 2600; i++) {
    g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(160,148,126,.10)';
    g.fillRect(rnd() * S, rnd() * S, 2 + rnd() * 3, 1 + rnd() * 2);
  }
  return { map: spbTex(cv), bump: spbTex(bv, false), rough: null };
}

function spbWoodTex() {
  var S = 512, cv = spbCv(S, S), g = cv.getContext('2d');
  var bv = spbCv(256, 256), b = bv.getContext('2d');
  g.fillStyle = '#4b2c1a'; g.fillRect(0, 0, S, S);
  b.fillStyle = '#8a8a8a'; b.fillRect(0, 0, 256, 256);
  var rnd = spbRng(97);
  for (var i = 0; i < 220; i++) {
    var y0 = rnd() * S, amp = 2 + rnd() * 7, ph = rnd() * 6.28, k = 0.008 + rnd() * 0.02;
    g.beginPath(); b.beginPath();
    for (var x = 0; x <= S; x += 8) {
      var yy = y0 + Math.sin(x * k + ph) * amp;
      if (x === 0) { g.moveTo(x, yy); b.moveTo(x / 2, yy / 2); }
      else { g.lineTo(x, yy); b.lineTo(x / 2, yy / 2); }
    }
    g.strokeStyle = rnd() < 0.5 ? 'rgba(96,58,34,.55)' : 'rgba(32,18,10,.55)';
    g.lineWidth = 0.8 + rnd() * 2.6; g.stroke();
    b.strokeStyle = rnd() < 0.5 ? 'rgba(232,232,232,.4)' : 'rgba(40,40,40,.4)';
    b.lineWidth = 0.6 + rnd() * 1.6; b.stroke();
  }
  return { map: spbTex(cv), bump: spbTex(bv, false) };
}

function spbBrushTex() {
  var S = 256, cv = spbCv(S, S), g = cv.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S);
  var rnd = spbRng(131);
  for (var i = 0; i < 900; i++) {
    g.strokeStyle = 'rgba(0,0,0,' + (0.03 + rnd() * 0.07) + ')';
    g.lineWidth = 0.5 + rnd();
    var y = rnd() * S;
    g.beginPath(); g.moveTo(0, y); g.lineTo(S, y + (rnd() - 0.5) * 2); g.stroke();
  }
  var t = spbTex(cv, false);
  t.repeat.set(3, 1);
  return t;
}

/* 🌍 지구 — 푸른 바다 · 대륙 · 구름띠 (달 분점 하늘) */
function spbEarthTex() {
  var W = 1024, H = 512, cv = spbCv(W, H), g = cv.getContext('2d');
  var grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, '#0d5b9e'); grd.addColorStop(0.5, '#1a83c9'); grd.addColorStop(1, '#0d5b9e');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  var rnd = spbRng(7);
  function blob(cx, cy, r, col) {
    g.fillStyle = col;
    g.beginPath();
    for (var a = 0; a <= 6.2832 + 0.01; a += 0.18) {
      var rr = r * (0.72 + rnd() * 0.5);
      var x = cx + Math.cos(a) * rr * 1.25, y = cy + Math.sin(a) * rr * 0.8;
      if (a === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath(); g.fill();
  }
  var land = '#3b8a48';
  blob(180, 170, 62, land); blob(230, 250, 44, land);      /* 아시아·유럽 */
  blob(300, 330, 40, '#4f9b4c');                            /* 아프리카 */
  blob(520, 200, 52, land); blob(560, 300, 38, land);       /* 아메리카 */
  blob(760, 150, 46, land); blob(830, 330, 40, '#468f44');  /* 오세아니아 */
  for (var i = 0; i < 190; i++) {                           /* 구름 */
    var cx = rnd() * W, cy = 60 + rnd() * (H - 120), r = 8 + rnd() * 34;
    g.fillStyle = 'rgba(255,255,255,' + (0.20 + rnd() * 0.38) + ')';
    g.beginPath(); g.ellipse(cx, cy, r * 1.5, r * 0.6, 0, 0, 6.2832); g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,.9)';                     /* 극지 */
  g.fillRect(0, 0, W, 26); g.fillRect(0, H - 26, W, 26);
  g.fillStyle = 'rgba(120,200,255,.35)';
  g.fillRect(0, 0, W, 8); g.fillRect(0, H - 8, W, 8);
  return spbTex(cv);
}

/* 🇰🇷 태극기 */
function spbTaegeukTex() {
  var W = 512, H = 341, cv = spbCv(W, H), g = cv.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
  var cx = W / 2, cy = H / 2, r = H * 0.26;
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 6.2832); g.clip();
  g.fillStyle = '#cd2e3a'; g.fillRect(cx - r, cy - r, r * 2, r * 2);
  g.fillStyle = '#0047a0'; g.beginPath(); g.arc(cx - r, cy, r, 0, 6.2832); g.fill();
  g.fillStyle = '#cd2e3a'; g.beginPath(); g.arc(cx + r, cy, r, 0, 6.2832); g.fill();
  g.fillStyle = '#0047a0'; g.beginPath(); g.arc(cx - r / 1.9, cy, r, 0, 6.2832); g.fill();
  g.fillStyle = '#cd2e3a'; g.beginPath(); g.arc(cx + r / 1.9, cy, r, 0, 6.2832); g.fill();
  g.restore();
  /* 사괘 — 검은 막대 3개씩 */
  function trig(x, y, ang, bars) {
    g.save(); g.translate(x, y); g.rotate(ang);
    for (var i = 0; i < 3; i++) {
      var by = (i - 1) * H * 0.042;
      g.fillStyle = '#111';
      if (bars[i] === 1) g.fillRect(-W * 0.05, by - H * 0.013, W * 0.1, H * 0.026);
      else {
        g.fillRect(-W * 0.05, by - H * 0.013, W * 0.040, H * 0.026);
        g.fillRect(W * 0.010, by - H * 0.013, W * 0.040, H * 0.026);
      }
    }
    g.restore();
  }
  var dx = W * 0.225, dy = H * 0.235, rot = Math.atan2(H * 0.265 * 2, W * 0.49);
  trig(cx - dx, cy - dy, rot, [1, 1, 1]);
  trig(cx + dx, cy - dy, -rot, [0, 1, 0]);
  trig(cx - dx, cy + dy, -rot, [1, 0, 1]);
  trig(cx + dx, cy + dy, rot, [0, 0, 0]);
  return spbTex(cv);
}

/* 🏢 독도국제무역 깃발 */
function spbCompanyFlagTex() {
  var W = 512, H = 341, cv = spbCv(W, H), g = cv.getContext('2d');
  var grd = g.createLinearGradient(0, 0, W, H);
  grd.addColorStop(0, '#0f1724'); grd.addColorStop(1, '#1b2b46');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#c9a227'; g.lineWidth = 6; g.strokeRect(14, 14, W - 28, H - 28);
  g.strokeStyle = '#e7cd77'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath();                          /* ㄷ 로고 */
  g.moveTo(W / 2 - 56, H / 2 - 60); g.lineTo(W / 2 + 56, H / 2 - 60);
  g.lineTo(W / 2 + 56, H / 2 + 4); g.lineTo(W / 2 - 56, H / 2 + 4);
  g.stroke();
  g.fillStyle = '#fff'; g.font = spbFont(46, true); g.textAlign = 'center';
  g.fillText('독도국제무역', W / 2, H / 2 + 74);
  g.fillStyle = '#e7cd77'; g.font = spbFont(26, false);
  g.fillText('DOKDO INTERNATIONAL TRADE', W / 2, H / 2 + 108);
  return spbTex(cv);
}

/* (?v=101) 정식 회사 로고 깃발 — 회장님이 보내 주신 로고 이미지를 그대로 쓴다.
   텍스처가 도착하기 전에는 캔버스 깃발을 달고, 도착하면 그 자리에서 교체한다. */
var SPB_LOGO = { tex: null, busy: false, flags: [] };
function spbLogoTexture() {
  if (SPB_LOGO.busy) return SPB_LOGO.tex;
  SPB_LOGO.busy = true;
  try {
    var ld = new THREE.TextureLoader();
    ld.setCrossOrigin('anonymous');
    ld.load('./dokdo-logo-flag.jpg', function (t) {
      try {
        t.encoding = THREE.sRGBEncoding;
        if (typeof maxAniso === 'number') t.anisotropy = maxAniso;
        t.needsUpdate = true;
        SPB_LOGO.tex = t;
        for (var i = 0; i < SPB_LOGO.flags.length; i++) {
          var m = SPB_LOGO.flags[i];
          if (!m) continue;
          m.map = t;
          m.needsUpdate = true;
        }
      } catch (e) {}
    }, undefined, function () { /* 실패하면 캔버스 깃발을 그대로 둔다 */ });
  } catch (e) {}
  return SPB_LOGO.tex;
}

/* 🌌 달의 밤하늘 — 별·은하수 */
function spbMoonSkyTex() {
  var W = 2048, H = 1024, cv = spbCv(W, H), g = cv.getContext('2d');
  var grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, '#01030a'); grd.addColorStop(0.55, '#050b1a'); grd.addColorStop(1, '#0b1226');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  /* 은하수 띠 */
  g.save();
  g.translate(W * 0.5, H * 0.62); g.rotate(-0.42);
  for (var i = 0; i < 220; i++) {
    var rx = (Math.random() - 0.5) * W * 1.3, ry = (Math.random() - 0.5) * 190;
    var rr = 40 + Math.random() * 220;
    var rg = g.createRadialGradient(rx, ry, 0, rx, ry, rr);
    rg.addColorStop(0, 'rgba(150,178,235,.030)');
    rg.addColorStop(1, 'rgba(150,178,235,0)');
    g.fillStyle = rg;
    g.beginPath(); g.ellipse(rx, ry, rr, rr * 0.55, 0, 0, 6.2832); g.fill();
  }
  g.restore();
  var rnd = spbRng(3);
  /* 별은 spbStars() 가 3D 점으로 따로 그린다 — 여기는 은하수·먼지 결만 */
  for (var i2 = 0; i2 < 900; i2++) {
    var x = rnd() * W, y = rnd() * H;
    g.fillStyle = 'rgba(200,214,240,' + (0.03 + rnd() * 0.05).toFixed(2) + ')';
    g.beginPath(); g.arc(x, y, 0.6 + rnd() * 1.1, 0, 6.2832); g.fill();
  }
  return spbTex(cv);
}

/* ✨ 별은 3D 점(Points)으로 — 하늘 텍스처를 확대할 때 생기는 뭉개짐이 없다 */
/* 별 — Points 두 겹(은은한 별 1500 + 밝은 별 150). (?v=120) 유튜브 돔 모드에서
   잠시 걷어 두려고 분점별로 목록에 담아 둔다 */
function spbStars(scene, kind) {
  var made = [];
  function layer(n, size, bright, seed) {
    var pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    var rnd = spbRng(seed);
    for (var i = 0; i < n; i++) {
      var u = rnd() * 2 - 1, a = rnd() * 6.2832;
      var r = Math.sqrt(Math.max(0, 1 - u * u));
      var R = 780;
      pos[i * 3] = Math.cos(a) * r * R;
      pos[i * 3 + 1] = u * R * 0.95 + 40;
      pos[i * 3 + 2] = Math.sin(a) * r * R;
      var t = rnd();
      col[i * 3] = bright ? 1.0 : (0.80 + t * 0.20);
      col[i * 3 + 1] = bright ? 0.97 : (0.84 + t * 0.16);
      col[i * 3 + 2] = bright ? 0.94 : (0.90 + t * 0.10);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    var pts = new THREE.Points(geo, new THREE.PointsMaterial({
      size: size, map: spbDotTex(), vertexColors: true, transparent: true,
      opacity: bright ? 0.95 : 0.82, depthWrite: false, sizeAttenuation: false,
      blending: THREE.AdditiveBlending, fog: false
    }));
    pts.frustumCulled = false;
    pts.userData.baseOpacity = bright ? 0.95 : 0.82;
    pts.userData.baseSize = size;
    scene.add(pts);
    made.push(pts);
  }
  layer(1500, 2.2, false, 5);
  layer(150, 3.6, true, 13);
  if (kind && SPB.stars) SPB.stars[kind] = made;
  return made;
}

/* 🪶 (?v=135) 개별 반짝임 별 — 화성 우주 비행용 3번째 별 겹(260개).
   궤도 별과 같은 반지름(760)에 띄우고, 고도가 오를 때만 색이 밝아지며 하나하나 반짝인다. */
function spbStarTwinkle(scene, kind) {
  var n = 260, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), base = new Float32Array(n * 3);
  var phase = new Float32Array(n), speed = new Float32Array(n);
  var rnd = spbRng(77), i;
  for (i = 0; i < n; i++) {
    var u = rnd() * 2 - 1, a = rnd() * 6.2832;
    var r = Math.sqrt(Math.max(0, 1 - u * u)), R = 760;
    pos[i * 3] = Math.cos(a) * r * R;
    pos[i * 3 + 1] = u * R * 0.95 + 40;
    pos[i * 3 + 2] = Math.sin(a) * r * R;
    var c = rnd();
    var cr = c < 0.5 ? 0.85 : (c < 0.8 ? 1.0 : 0.95);
    var cg = c < 0.5 ? 0.92 : (c < 0.8 ? 0.92 : 0.78);
    var cb = c < 0.5 ? 1.0 : (c < 0.8 ? 0.78 : 0.85);
    base[i * 3] = cr; base[i * 3 + 1] = cg; base[i * 3 + 2] = cb;
    var b = 0.55 + rnd() * 0.45;
    col[i * 3] = cr * b; col[i * 3 + 1] = cg * b; col[i * 3 + 2] = cb * b;
    phase[i] = rnd() * 6.2832;
    speed[i] = 1.6 + rnd() * 3.4;
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  var pts = new THREE.Points(geo, new THREE.PointsMaterial({
    size: 2.9, map: spbDotTex(), vertexColors: true, transparent: true, opacity: 0,
    depthWrite: false, sizeAttenuation: false, blending: THREE.AdditiveBlending, fog: false
  }));
  pts.frustumCulled = false;
  pts.userData.baseOpacity = 1.0;
  pts.userData.baseSize = 2.9;
  pts.userData.twinkle = true;
  scene.add(pts);
  if (SPB.stars) {
    if (!SPB.stars[kind]) SPB.stars[kind] = [];
    SPB.stars[kind].push(pts);
  }
  if (!SPB.starTwinkle) SPB.starTwinkle = {};
  SPB.starTwinkle[kind] = { pts: pts, base: base, phase: phase, speed: speed, n: n };
  return pts;
}

/* 🔴 화성 하늘 — 주황 먼지 대기 + 태양 */
function spbMarsSkyTex() {
  var W = 2048, H = 1024, cv = spbCv(W, H), g = cv.getContext('2d');
  var grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, '#2a1208'); grd.addColorStop(0.35, '#7a3418');
  grd.addColorStop(0.62, '#c9713a'); grd.addColorStop(0.82, '#e0996a'); grd.addColorStop(1, '#c98a63');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  var rnd = spbRng(17);
  for (var i = 0; i < 260; i++) {            /* 먼지 띠 */
    var y = H * 0.25 + rnd() * H * 0.55;
    g.fillStyle = 'rgba(255,196,150,' + (0.02 + rnd() * 0.05) + ')';
    g.beginPath(); g.ellipse(rnd() * W, y, 120 + rnd() * 420, 6 + rnd() * 22, 0, 0, 6.2832); g.fill();
  }
  var sx = W * 0.24, sy = H * 0.30;          /* 태양 */
  var sg = g.createRadialGradient(sx, sy, 0, sx, sy, 210);
  sg.addColorStop(0, 'rgba(255,248,230,.95)');
  sg.addColorStop(0.10, 'rgba(255,226,170,.55)');
  sg.addColorStop(0.42, 'rgba(255,170,110,.16)');
  sg.addColorStop(1, 'rgba(255,150,90,0)');
  g.fillStyle = sg; g.beginPath(); g.arc(sx, sy, 210, 0, 6.2832); g.fill();
  return spbTex(cv);
}

/* 🚀 시간 터널 벽 — 길이 방향 광선 + 에너지 링 */
function spbTunnelTex() {
  var S = 512, cv = spbCv(S, S), g = cv.getContext('2d');
  g.fillStyle = '#000000'; g.fillRect(0, 0, S, S);
  var rnd = spbRng(41);
  for (var i = 0; i < 130; i++) {            /* 길이 방향 광선 */
    var x = rnd() * S, w = 1 + rnd() * 7;
    var lg = g.createLinearGradient(0, 0, 0, S);
    lg.addColorStop(0, 'rgba(120,220,255,0)');
    lg.addColorStop(0.35, 'rgba(160,235,255,' + (0.10 + rnd() * 0.30) + ')');
    lg.addColorStop(0.75, 'rgba(190,240,255,' + (0.10 + rnd() * 0.28) + ')');
    lg.addColorStop(1, 'rgba(120,220,255,0)');
    g.fillStyle = lg; g.fillRect(x, 0, w, S);
  }
  for (i = 0; i < 9; i++) {                  /* 에너지 링 */
    var y = (i / 9) * S + rnd() * 14;
    var rg = g.createLinearGradient(0, y - 16, 0, y + 16);
    rg.addColorStop(0, 'rgba(140,225,255,0)');
    rg.addColorStop(0.5, 'rgba(215,248,255,.62)');
    rg.addColorStop(1, 'rgba(140,225,255,0)');
    g.fillStyle = rg; g.fillRect(0, y - 16, S, 32);
  }
  return spbTex(cv);
}

/* 포털·링 안쪽 소용돌이 */
function spbSwirlTex(hueA, hueB) {
  var S = 256, cv = spbCv(S, S), g = cv.getContext('2d');
  g.clearRect(0, 0, S, S);
  var cx = S / 2, cy = S / 2;
  for (var i = 0; i < 40; i++) {
    var a0 = Math.random() * 6.2832, r0 = Math.random() * S * 0.48, w = 2 + Math.random() * 14;
    g.beginPath();
    for (var t = 0; t < 1; t += 0.05) {
      var ang = a0 + t * 4.4, r = r0 * (0.15 + t * 0.95);
      g.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
    }
    g.strokeStyle = (i % 2 ? hueA : hueB);
    g.lineWidth = w; g.stroke();
  }
  g.globalCompositeOperation = 'destination-in';
  var rg = g.createRadialGradient(cx, cy, 0, cx, cy, S / 2);
  rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(0.75, 'rgba(0,0,0,.85)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg; g.fillRect(0, 0, S, S);
  return spbTex(cv);
}

/* 글자판(간판·전광판 머리) — 작은 3D 안내판 */
function spbTextTex(lines, opt) {
  opt = opt || {};
  var W = opt.W || 1024, H = opt.H || 320;
  var cv = spbCv(W, H), g = cv.getContext('2d');
  g.fillStyle = opt.bg || '#0a1622'; g.fillRect(0, 0, W, H);
  if (opt.border !== false) {
    g.strokeStyle = opt.border || '#c9a227'; g.lineWidth = 8;
    g.strokeRect(6, 6, W - 12, H - 12);
  }
  var y = H * (opt.size ? 0.30 : 0.32);
  for (var i = 0; i < lines.length; i++) {
    var L = lines[i];
    g.fillStyle = L.color || '#ffffff';
    g.font = spbFont(L.size || (i === 0 ? 74 : 42), !!L.bold || i === 0);
    g.textAlign = 'center';
    g.fillText(L.text, W / 2, y);
    y += (L.gap || (L.size || (i === 0 ? 74 : 42)) * 1.42);
  }
  return spbTex(cv);
}

/* ══════════════════════════════════════════════════════════════════════════
   ② PMREM 절차적 환경 반사맵 — 외부 HDR 없이 유리·금속 반사
   ══════════════════════════════════════════════════════════════════════════ */
function spbEnvMap(palette) {
  if (!state.renderer || !THREE.PMREMGenerator) return null;
  try {
    var sc = new THREE.Scene();
    var sky = new THREE.Mesh(
      new THREE.SphereGeometry(60, 24, 16),
      new THREE.MeshBasicMaterial({ map: spbSkyGradTex(palette), side: THREE.BackSide })
    );
    sc.add(sky);
    var sun = new THREE.Mesh(new THREE.PlaneGeometry(palette.sun || 26, palette.sun || 26),
      new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
    sun.position.set(-26, 26, -22); sun.lookAt(0, 0, 0); sc.add(sun);
    var warm = new THREE.Mesh(new THREE.PlaneGeometry(34, 10),
      new THREE.MeshBasicMaterial({ color: palette.warm || 0xffe3b0, toneMapped: false }));
    warm.position.set(20, 8, 26); warm.lookAt(0, 0, 0); sc.add(warm);
    var floor = new THREE.Mesh(new THREE.CircleGeometry(60, 24),
      new THREE.MeshBasicMaterial({ color: palette.floor || 0x6f7b8c, side: THREE.DoubleSide }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -6; sc.add(floor);
    var pm = new THREE.PMREMGenerator(state.renderer);
    pm.compileCubemapShader();
    var rt = pm.fromScene(sc, 0.08, 0.1, 200);
    var tex = rt.texture;
    pm.dispose();
    return tex;
  } catch (e) { return null; }
}
function spbSkyGradTex(palette) {
  var W = 256, H = 128, cv = spbCv(W, H), g = cv.getContext('2d');
  var grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, palette.top || '#7fa6d8');
  grd.addColorStop(0.55, palette.mid || '#cfe0f5');
  grd.addColorStop(1, palette.bot || '#8d97a6');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  var t = new THREE.CanvasTexture(cv);
  t.encoding = THREE.sRGBEncoding;
  return t;
}

/* ══════════════════════════════════════════════════════════════════════════
   ③ 본점 사실감 업그레이드 — 기존 재질에 요철·반사만 더한다(형태·배치 불변)
   ══════════════════════════════════════════════════════════════════════════ */
function spbMainRealism() {
  try {
    var env = spbEnvMap({ top: '#7f97b8', mid: '#c3d2e6', bot: '#6b7686', warm: 0xffe9c4, sun: 16 });
    var envB = spbEnvMap({ top: '#070b14', mid: '#0d1524', bot: '#121a26', warm: 0x6f86a8, sun: 6 });
    var mar = spbMarbleTex(), wood = spbWoodTex(), brush = spbBrushTex();
    SPB.env = env;
    SPB.envBranch = envB;
    /* PMREM 가상 환경맵 — 씬 전체 IBL(유리·금속·바닥 반사). 밝기 변화를 막기 위해 은은한 톤으로 */
    if (state.scene && envB) state.scene.environment = envB;
    if (MAT) {
      if (MAT.floor) {
        MAT.floor.bumpMap = mar.bump; MAT.floor.bumpScale = 0.022;
        MAT.floor.roughness = 0.36; MAT.floor.metalness = 0.08;
        if (env) { MAT.floor.envMap = env; MAT.floor.envMapIntensity = 0.42; }
        MAT.floor.needsUpdate = true;
      }
      ['gold', 'goldDark', 'frame'].forEach(function (k) {
        var m = MAT[k];
        if (m && env) { m.envMap = env; m.envMapIntensity = (k === 'frame' ? 0.5 : 0.9); m.needsUpdate = true; }
      });
    }
    if (typeof twLuxMats === 'function') {
      var M = twLuxMats();
      if (M && env) {
        var cfg = {
          champagne: 1.0, brass: 0.95, glass: 1.25, ivory: 0.55, blackMarble: 0.6, walnut: 0.32,
          pot: 0.5, crystal: 0.9
        };
        for (var k in cfg) {
          if (!M[k]) continue;
          M[k].envMap = env; M[k].envMapIntensity = cfg[k];
          if (M[k].roughness != null && k === 'glass') M[k].roughness = 0.035;
          M[k].needsUpdate = true;
        }
        if (M.ivory) { M.ivory.bumpMap = mar.bump; M.ivory.bumpScale = 0.012; }
        if (M.blackMarble) { M.blackMarble.bumpMap = mar.bump; M.blackMarble.bumpScale = 0.010; }
        if (M.walnut) { M.walnut.bumpMap = wood.bump; M.walnut.bumpScale = 0.03; }
      }
      if (M && M.brass && brush) { M.brass.roughnessMap = brush; M.brass.needsUpdate = true; }
    }
    /* 3단 조명 — 주광(기존) + 보조광(기존) + 은은한 반사광(새 가장자리 빛).
       본점 인테리어 밝기는 그대로 두고 실루엣에만 결을 준다. */
    if (state.scene && !SPB.rimLight) {
      var rim = new THREE.DirectionalLight(0xd9e8ff, 0.16);
      rim.position.set(28, 22, -34);
      state.scene.add(rim);
      SPB.rimLight = rim;
      var warm = new THREE.DirectionalLight(0xffe6c4, 0.10);
      warm.position.set(-30, 16, 30);
      state.scene.add(warm);
      SPB.warmLight = warm;
    }
    if (state.renderer) state.renderer.toneMappingExposure = 1.08;
  } catch (e) { /* 사실감 업그레이드는 실패해도 전시관은 그대로 열린다 */ }
}

/* ══════════════════════════════════════════════════════════════════════════
   ④ 본점 데크의 🚀 우주 포털
   ══════════════════════════════════════════════════════════════════════════ */
function spbBuildGate() {
  if (SPB.gateGroup) return;
  var M = (typeof twLuxMats === 'function') ? twLuxMats() : null;
  var g = new THREE.Group();
  g.name = 'space-portal';
  g.position.set(SPB.gate.x, 0, SPB.gate.z);
  g.rotation.y = SPB.gate.ry;
  state.scene.add(g);
  SPB.gateGroup = g;

  var steel = new THREE.MeshStandardMaterial({ color: 0xd6dce6, roughness: 0.28, metalness: 0.9 });
  var dark = new THREE.MeshStandardMaterial({ color: 0x16202e, roughness: 0.35, metalness: 0.7 });
  var gold = new THREE.MeshStandardMaterial({ color: 0xe8cf98, roughness: 0.22, metalness: 0.85,
    emissive: 0x4a3a12, emissiveIntensity: 0.5 });
  if (SPB.env) { steel.envMap = SPB.env; steel.envMapIntensity = 1.1; dark.envMap = SPB.env; dark.envMapIntensity = 0.8; gold.envMap = SPB.env; gold.envMapIntensity = 1.0; }

  var HW = 3.2, H = 5.6;
  /* 다리 2개 — 아래는 넓고 위로 가늘게 */
  [-1, 1].forEach(function (s) {
    var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.46, H, 10), steel);
    leg.position.set(s * HW, H / 2, 0);
    g.add(leg);
    var foot = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.74, 0.26, 12), dark);
    foot.position.set(s * HW, 0.13, 0);
    g.add(foot);
    for (var i = 0; i < 3; i++) {
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.045, 8, 20), gold);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(s * HW, 1.4 + i * 1.7, 0);
      g.add(ring);
    }
  });
  /* 윗보 · 문턱 */
  var beam = new THREE.Mesh(new THREE.BoxGeometry(HW * 2 + 0.9, 0.62, 0.9), dark);
  beam.position.set(0, H, 0);
  g.add(beam);
  var beamTrim = new THREE.Mesh(new THREE.BoxGeometry(HW * 2 + 1.1, 0.1, 1.02), gold);
  beamTrim.position.set(0, H + 0.36, 0);
  g.add(beamTrim);
  var sill = new THREE.Mesh(new THREE.BoxGeometry(HW * 2, 0.09, 1.5), gold);
  sill.position.set(0, 0.05, 0);
  g.add(sill);

  /* 포털면 — 깊은 남색 판 위로 은은한 소용돌이 (통과 가능, 충돌 없음) */
  var backCv = spbCv(256, 256), bg2 = backCv.getContext('2d');
  var bgr = bg2.createRadialGradient(128, 118, 10, 128, 128, 132);
  bgr.addColorStop(0, 'rgba(58,116,168,.95)');
  bgr.addColorStop(0.55, 'rgba(18,38,64,.9)');
  bgr.addColorStop(1, 'rgba(6,12,22,.55)');
  bg2.fillStyle = bgr; bg2.fillRect(0, 0, 256, 256);
  var back = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2 - 0.7, H - 0.7),
    new THREE.MeshBasicMaterial({ map: spbTex(backCv), transparent: true, opacity: 0.62,
      depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  back.position.set(0, H / 2 + 0.05, 0);
  back.userData.hit = { kind: 'spacegate', act: 'ask' };
  g.add(back);
  state.pickable.push(back);

  var swirl = spbSwirlTex('rgba(150,225,255,.62)', 'rgba(226,207,160,.42)');
  swirl.repeat.set(1, 1);
  var face = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2 - 0.9, H - 0.9),
    new THREE.MeshBasicMaterial({ map: swirl, transparent: true, opacity: 0.34,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  face.position.set(0, H / 2 + 0.05, 0.02);
  face.userData.hit = { kind: 'spacegate', act: 'ask' };
  g.add(face);
  state.pickable.push(face);
  SPB.swirl = swirl;
  SPB.face = face;

  var ring = new THREE.Mesh(new THREE.TorusGeometry(HW - 0.25, 0.075, 8, 48),
    new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, toneMapped: false }));
  ring.position.set(0, H / 2 + 0.05, 0);
  g.add(ring);
  SPB.gateRing = ring;

  /* 안내판 — 보 위에 세우는 판(천장에 매단 것이 아니라 포털 자체의 머리판) */
  var signTex = spbTextTex([
    { text: '🚀 우주 포털', size: 96, color: '#fff6da' },
    { text: '달 분점 · 화성 분점 — 가까이 다가가 고르세요', size: 40, color: '#a8e6ff', gap: 56 }
  ], { W: 1280, H: 300, bg: '#08131f' });
  var sign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.31),
    new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false, side: THREE.DoubleSide }));
  sign.position.set(0, H + 0.95, 0);
  sign.userData.hit = { kind: 'spacegate', act: 'ask' };
  g.add(sign);
  state.pickable.push(sign);
  var signFrame = new THREE.Mesh(new THREE.BoxGeometry(5.76, 1.47, 0.10), dark);
  signFrame.position.set(0, H + 0.95, -0.06);
  g.add(signFrame);

  /* 두 행성 — 위에서 천천히 도는 달·화성 */
  var moonB = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0xbfc2c8, roughness: 0.95, metalness: 0.0 }));
  moonB.position.set(-2.6, H + 1.9, 0.35);
  g.add(moonB);
  var marsB = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0xb5542f, roughness: 0.9, metalness: 0.05 }));
  marsB.position.set(2.6, H + 1.9, 0.35);
  g.add(marsB);
  SPB.orbiters = [moonB, marsB];

  /* 바닥 발광 링 — 포털 앞을 은은하게 밝힌다 */
  var disc = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.35, 48),
    new THREE.MeshBasicMaterial({ color: 0x7fd8ff, transparent: true, opacity: 0.45,
      side: THREE.DoubleSide, toneMapped: false }));
  disc.rotation.x = -Math.PI / 2;
  disc.position.set(0, 0.04, 0);
  g.add(disc);
  SPB.gateDisc = disc;

  var light = new THREE.PointLight(0x9ad8ff, 0.55, 16, 2);
  light.position.set(0, 3.2, 0.4);
  g.add(light);

  /* 다리 충돌 — 가운데(문)는 비워 둔다 */
  state.colliders.push({ type: 'box', x: SPB.gate.x - Math.cos(SPB.gate.ry) * HW, z: SPB.gate.z + Math.sin(SPB.gate.ry) * HW, hw: 0.5, hd: 0.5, level: 1 });
  state.colliders.push({ type: 'box', x: SPB.gate.x + Math.cos(SPB.gate.ry) * HW, z: SPB.gate.z - Math.sin(SPB.gate.ry) * HW, hw: 0.5, hd: 0.5, level: 1 });
}

/* 포털 앞으로 걸어가기(구역 칩에서 부른다) */
function spbGoToGate() {
  if (SPB.mode) return;
  teleport({ x: SPB.gate.x + 1.6, z: SPB.gate.z + 7.4, yaw: Math.PI + 0.22, pitch: 0.02 });
  state.activeTicker = null;
  setActiveZone(null);
  spbShowPrompt(true);
  toast('🚀 우주 포털 — 🌙 달 분점 또는 🔴 화성 분점을 고르세요', 3600);
}

/* ══════════════════════════════════════════════════════════════════════════
   ⑤ 화면 UI — 프롬프트 · 분점 HUD · 워프 글로우
   ══════════════════════════════════════════════════════════════════════════ */
function spbEnsureDom() {
  if (SPB.dom.prompt) return;
  var d = SPB.dom;

  var pr = document.createElement('div');
  pr.id = 'space-prompt';
  pr.setAttribute('role', 'dialog');
  pr.innerHTML = '<div class="sp-title">🚀 우주 포털</div>' +
    '<div class="sp-sub">어디로 갈까요? 1~2초 시간 터널을 지나 도착합니다</div>' +
    '<div class="sp-btns">' +
    '<button type="button" data-spb="moon">🌙 달 분점</button>' +
    '<button type="button" data-spb="mars">🔴 화성 분점</button>' +
    '</div>';
  document.body.appendChild(pr);
  d.prompt = pr;
  pr.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button[data-spb]') : null;
    if (!b) return;
    var to = b.getAttribute('data-spb');
    spbShowPrompt(false);
    if (to === 'home') spbLeave();
    else if (to === 'other') spbEnter(SPB.mode === 'moon' ? 'mars' : 'moon');
    else if (to === 'ride') spbRide(true);
    else if (to === 'exchange') {
      if (typeof exchOpen === 'function') { try { exchOpen(); } catch (e) {} }
      else toast('🪙 거래소를 준비하고 있습니다', 2000);
    }
    /* (?v=107) 화성 — 자원 시추 · 기상 관제 콘솔 */
    else if (to === 'drill') { if (typeof mrsDrill === 'function') mrsDrill(SPB.promptNode); }
    else if (to === 'wx') { if (typeof mrsWxOpen === 'function') mrsWxOpen(); }
    else spbEnter(to);
  });

  var hud = document.createElement('div');
  hud.id = 'spaceHud';
  /* (?v=103) 상단 중앙 배지(🌙 달 분점 / 독도국제무역 달 본부)는 회장님 요청으로 걷어 냈다. */
  hud.innerHTML =
    '<div class="sp-note" id="spb-note">화면을 끌어 둘러보세요 · 🚗 궤도차</div>' +
    '<div class="sp-btns">' +
    /* 🪶 (?v=136) 위에서 아래로 갈수록 넓힌다 — 작은 단추 위, 큰 단추 제일 밑(피라미드).
       DOM 순서 = 화면 순서: 소리 → 1인칭/3인칭 → 점프 → 달/화성 분점 → 돔 스크린 → 우주 비행 → 궤도차 타기 → 독도 본점.
       비행 중에는 CSS(body.spb-flying)로 점프·분점·돔 스크린·궤도차·독도 본점을 숨겨
       소리 → 1인칭/3인칭 → 🛬 착륙하기 세 개만 남는다(착륙하면 원상 복구). */
    '<button type="button" id="spb-sound" title="우주 음향 켜기/끄기" aria-pressed="true">🔊 소리</button>' +
    '<button type="button" id="spb-view" title="1인칭 ↔ 3인칭 전환"><span id="spb-view-label">3인칭</span></button>' +
    '<button type="button" id="spb-jump">🚀 점프</button>' +
    '<button type="button" id="spb-other">🔴 화성 분점</button>' +
    /* (?v=115) 🌌 돔 스크린 — 유리 돔 안쪽에 우주 브리핑·유튜브 돔 스크린을 펼친다 */
    '<button type="button" id="spb-dome" title="돔 스크린 — 우주 브리핑 · 유튜브">🌌 돔 스크린</button>' +
    /* 🪶 (?v=135) 자유 우주 비행 — 이륙 ↔ 착륙 */
    '<button type="button" id="spb-fly" title="🪶 자유 우주 비행 — 이륙" aria-pressed="false">🪶 우주 비행</button>' +
    '<button type="button" id="spb-ride">🚗 궤도차 타기</button>' +
    '<button type="button" id="spb-home">🏠 독도 본점</button>' +
    '</div>';
  document.body.appendChild(hud);
  d.hud = hud;
  d.sound = hud.querySelector('#spb-sound');
  d.other = hud.querySelector('#spb-other');
  d.note = hud.querySelector('#spb-note');
  d.ride = hud.querySelector('#spb-ride');
  d.viewLabel = hud.querySelector('#spb-view-label');
  d.dome = hud.querySelector('#spb-dome');
  d.flyBtn = hud.querySelector('#spb-fly');
  if (d.flyBtn) d.flyBtn.addEventListener('click', function () {
    if (SPB.fly) spbFlyRequestLand(); else spbFlyStart();
  });
  hud.querySelector('#spb-jump').addEventListener('click', function () { spbJump(); });
  if (d.dome) d.dome.addEventListener('click', function () { spbDomeToggle(); });
  hud.querySelector('#spb-home').addEventListener('click', function () { spbLeave(); });
  hud.querySelector('#spb-view').addEventListener('click', function () { spbSetView(!SPB.third); });
  if (d.sound) d.sound.addEventListener('click', function () {
    if (typeof SPACE_AUDIO === 'undefined' || !SPACE_AUDIO.setMuted) return;
    var on = SPACE_AUDIO.setMuted(!SPACE_AUDIO.muted);
    spbSyncSound();
    toast(on ? (SPB.mode === 'moon' ? '🔊 달 분점 우주 음향 켜짐' : '🔊 화성 분점 사막 바람 켜짐')
             : '🔇 우주 음향 꺼짐', 2000);
  });
  d.ride.addEventListener('click', function () { spbRide(!SPB.ride); });
  d.other.addEventListener('click', function () { spbEnter(SPB.mode === 'moon' ? 'mars' : 'moon'); });

  /* 🪶 (?v=135) 비행 중 상승·하강 터치 단추 — 왼쪽 아래(조이스틱 위)에 뜬다 */
  var fctl = document.createElement('div');
  fctl.id = 'spb-fly-ctl';
  fctl.innerHTML =
    '<button type="button" id="spb-fly-up" title="상승 (Space · E)">⬆️ 상승</button>' +
    '<button type="button" id="spb-fly-dn" title="하강 (Shift · Q)">⬇️ 하강</button>';
  document.body.appendChild(fctl);
  d.flyCtl = fctl;
  d.flyUp = fctl.querySelector('#spb-fly-up');
  d.flyDn = fctl.querySelector('#spb-fly-dn');
  spbFlyHoldBind(d.flyUp, 'up');
  spbFlyHoldBind(d.flyDn, 'dn');

  var fx = document.createElement('div');
  fx.id = 'warpFx';
  document.body.appendChild(fx);
  d.fx = fx;

  var chip = document.createElement('button');
  chip.type = 'button';
  chip.id = 'spb-chip';
  chip.className = 'zone-btn ghost';
  chip.innerHTML = '<span>🚀</span> 달·화성 분점';
  chip.title = '우주 포털 — 달 분점 · 화성 분점';
  chip.addEventListener('click', function () { spbGoToGate(); });
  d.chip = chip;
  spbChipInstall();
}

/* (?v=103) 분점 HUD 의 🔊/🔇 단추 — 지금 켜졌는지 꺼졌는지가 한눈에 보이게 */
function spbSyncSound() {
  var b = SPB.dom.sound;
  if (!b) return;
  var on = !(typeof SPACE_AUDIO !== 'undefined' && SPACE_AUDIO.muted);
  b.textContent = on ? '🔊 소리' : '🔇 소리';
  b.classList.toggle('off', !on);
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
  b.title = on ? '우주 음향 켜짐 — 누르면 끕니다' : '우주 음향 꺼짐 — 누르면 켭니다';
}

/* 구역 줄은 전시 데이터를 읽은 뒤 buildZoneBar 가 다시 그린다 — 그 뒤에 끼워 넣는다 */
function spbChipInstall() {
  var bar = $('zones');
  if (!bar || !SPB.dom.chip) return;
  if (bar.querySelector('#spb-chip')) return;
  if (!bar.children.length) return;
  bar.appendChild(SPB.dom.chip);
}

function spbShowPrompt(on, act, label, btn) {
  spbEnsureDom();
  var p = SPB.dom.prompt;
  if (!p) return;
  if (on && act) {                     /* 분점 안 — 한 가지만 묻는 작은 알약 */
    p.innerHTML = '<div class="sp-title">' + label + '</div>' +
      '<div class="sp-btns"><button type="button" data-spb="' + act + '">' +
      (btn || '지금 이동') + '</button></div>';
  } else if (on) {
    p.innerHTML = '<div class="sp-title">🚀 우주 포털</div>' +
      '<div class="sp-sub">어디로 갈까요? 1~2초 시간 터널을 지나 도착합니다</div>' +
      '<div class="sp-btns">' +
      '<button type="button" data-spb="moon">🌙 달 분점</button>' +
      '<button type="button" data-spb="mars">🔴 화성 분점</button></div>';
  }
  p.classList.toggle('show', !!on);
  SPB.promptAct = on ? (act || 'ask') : null;
}

/* ══════════════════════════════════════════════════════════════════════════
   ⑥ 🌙 달 분점 씬
   ══════════════════════════════════════════════════════════════════════════ */
var SPB_MOON_CRATERS = [
  { x: -26, z: -18, r: 11, d: 2.2 }, { x: 36, z: -32, r: 14, d: 2.8 },
  { x: -44, z: 27, r: 8.5, d: 1.6 }, { x: 23, z: 42, r: 7, d: 1.3 },
  { x: -9, z: -56, r: 17, d: 3.4 }, { x: 58, z: 14, r: 12, d: 2.0 },
  { x: -70, z: -8, r: 15, d: 2.6 }, { x: 12, z: -84, r: 19, d: 3.8 },
  { x: 74, z: -52, r: 13, d: 2.4 }, { x: -52, z: 62, r: 16, d: 3.0 }
];
/* 중·소형 충돌구 — 같은 좌표계로 색·요철·정점 변위가 모두 맞는다 */
var SPB_MOON_PITS = (function () {
  var rnd = spbRng(23), out = [];
  for (var i = 0; i < 54; i++) {
    var a = rnd() * 6.2832, rad = 16 + Math.pow(rnd(), 0.7) * 108;
    out.push({ x: Math.cos(a) * rad, z: Math.sin(a) * rad,
               r: 1.3 + Math.pow(rnd(), 1.7) * 3.6, d: 0.28 + rnd() * 0.75 });
  }
  return out;
})();
function spbMoonCrater(x, z, list) {
  var h = 0;
  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    var dx = x - c.x, dz = z - c.z, d = Math.sqrt(dx * dx + dz * dz);
    if (d > c.r * 1.24) continue;
    var k = d / c.r;
    if (k < 1) h -= c.d * (1 - k * k) * (0.72 + 0.28 * Math.cos(k * Math.PI));
    if (k > 0.80) h += c.d * 0.34 * Math.sin(Math.PI * (1.24 - k) / 0.44);
  }
  return h;
}
function spbMoonH(x, z) {
  /* 월면은 지구보다 훨씬 매끄럽다 — 큰 기복은 낮고, 분화구가 또렷하게 */
  var h = Math.sin(x * 0.038) * 0.75 + Math.cos(z * 0.044) * 0.62 +
          Math.sin((x * 0.9 + z * 1.3) * 0.026) * 0.40 +
          Math.sin(x * 0.21 + 1.7) * 0.10 + Math.cos(z * 0.19) * 0.09;
  h += spbMoonCrater(x, z, SPB_MOON_CRATERS);
  h += spbMoonCrater(x, z, SPB_MOON_PITS);
  var dd = Math.sqrt(x * x + z * z);
  if (dd < 27) h *= (dd / 27) * (dd / 27);      /* 기지 주변은 평탄하게 */
  return h;
}

var SPB_MARS_CRATERS = [
  { x: -34, z: -24, r: 13, d: 1.2 }, { x: 30, z: 34, r: 9, d: 0.9 },
  { x: -20, z: 52, r: 16, d: 1.6 }
];
/* 화성 — 바람이 부는 방향(x)으로 비대칭 사구 파형(완만한 오르막 · 뚝 떨어지는 사면) */
function spbDune(x, z) {
  var ph = x * 0.075 + Math.sin(z * 0.031) * 2.2 + Math.cos(z * 0.017) * 1.4;
  var s = Math.sin(ph);                     /* -1..1 */
  var skew = (s + 1) * 0.5;                 /* 0..1 */
  var crest = Math.pow(skew, 2.6);          /* 뾰족한 마루 */
  var slip = Math.pow(1 - skew, 5.0);       /* 급한 사면 */
  return (crest * 1.0 - slip * 0.42) * 3.0;
}
function spbMarsH(x, z) {
  var h = spbDune(x, z) + spbDune(x * 0.42 + 7, z * 0.42 - 3) * 0.8 +
          Math.cos(x * 0.021 - z * 0.017) * 1.6 + Math.sin(z * 0.028) * 1.1;
  for (var i = 0; i < SPB_MARS_CRATERS.length; i++) {
    var c = SPB_MARS_CRATERS[i], d = Math.hypot(x - c.x, z - c.z);
    if (d < c.r) h -= c.d * (1 - Math.pow(d / c.r, 2));
  }
  var dd = Math.hypot(x, z);
  if (dd < 30) h *= (dd / 30) * (dd / 30);
  return h;
}

function spbTerrain(fn, size, seg, tex, color) {
  var geo = new THREE.PlaneGeometry(size, size, seg, seg);
  var pos = geo.attributes.position;
  var i, x, y;
  for (i = 0; i < pos.count; i++) {
    x = pos.getX(i); y = pos.getY(i);
    /* (?v=101) 회전 뒤 평면의 y 는 월드 -z 가 된다. fn(x, y) 로 놓으면 지형이 z 축으로
       뒤집혀서, 언덕을 올라가도 발밑 화면은 반대편(평평한 쪽)이 보였다.
       걷는 높이(spbMoonH·spbMarsH)와 화면 지형이 같은 자리를 가리키도록 -y 를 넘긴다. */
    pos.setZ(i, fn(x, -y));          /* 실제 정점 변위 — 분화구 림·사구 마루가 진짜 요철 */
  }
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  var mat = new THREE.MeshStandardMaterial({
    map: tex.map, bumpMap: tex.bump, bumpScale: color === 'mars' ? 0.20 : 0.10,
    roughness: color === 'mars' ? 0.95 : 0.92, metalness: 0.0, color: 0xffffff
  });
  mat.map.repeat.set(size / 16, size / 16);
  mat.bumpMap.repeat.set(size / 16, size / 16);
  var m = new THREE.Mesh(geo, mat);
  m.receiveShadow = false;
  return m;
}

/* 저비용 Fresnel 유리 — 반투명 바탕 + 가장자리 반사(굴절·다중 패스 없음) */
function spbFresnelMat(color, power, strength, base) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color || 0xdcefff) },
      uPow: { value: power || 3.0 },
      uStr: { value: strength || 1.0 },
      uBase: { value: base || 0.10 }
    },
    vertexShader: [
      'varying vec3 vN;', 'varying vec3 vW;',
      'void main() {',
      '  vN = normalize(mat3(modelMatrix) * normal);',
      '  vec4 wp = modelMatrix * vec4(position, 1.0);',
      '  vW = wp.xyz;',
      '  gl_Position = projectionMatrix * viewMatrix * wp;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform vec3 uColor; uniform float uPow; uniform float uStr; uniform float uBase;',
      'varying vec3 vN; varying vec3 vW;',
      'void main() {',
      '  vec3 N = normalize(vN);',
      '  vec3 V = normalize(cameraPosition - vW);',
      '  float f = pow(1.0 - abs(dot(N, V)), uPow);',
      '  float a = clamp(uBase + f * uStr, 0.0, 0.92);',
      '  gl_FragColor = vec4(uColor * (0.55 + 0.85 * f), a);',
      '}'
    ].join('\n'),
    transparent: true, depthWrite: false, side: THREE.DoubleSide
  });
}

/* 🏜️ 화성 스카이 셰이더 — 천정 적갈색 → 지평선 버터스카치 + 태양 산란 */
function spbMarsSkyMat(sunDir) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uZenith: { value: new THREE.Color(0x33150a) },
      uMid: { value: new THREE.Color(0xa8542a) },
      uHorizon: { value: new THREE.Color(0xf0b076) },
      uSun: { value: sunDir.clone() }
    },
    vertexShader: [
      'varying vec3 vDir;',
      'void main() {',
      '  vDir = normalize(position);',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform vec3 uZenith; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uSun;',
      'varying vec3 vDir;',
      'void main() {',
      '  vec3 D = normalize(vDir);',
      '  float up = clamp(D.y, 0.0, 1.0);',
      '  vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.22, up));',
      '  col = mix(col, uZenith, smoothstep(0.16, 0.85, up));',
      '  float sd = max(0.0, dot(D, normalize(uSun)));',
      '  col += vec3(1.0, 0.78, 0.52) * pow(sd, 10.0) * 0.85;',
      '  col += vec3(1.0, 0.86, 0.66) * pow(sd, 2.2) * 0.20;',
      '  float dust = sin(D.x * 9.0 + D.z * 7.0) * 0.5 + 0.5;',
      '  col += vec3(0.12, 0.05, 0.02) * dust * (1.0 - up) * 0.35;',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n'),
    side: THREE.BackSide, depthWrite: false, fog: false
  });
}

function spbFlag(scene, x, z, tex, ry, kind) {
  var g = new THREE.Group();
  var gy = (kind === 'mars') ? spbMarsH(x, z) : spbMoonH(x, z);
  g.position.set(x, gy, z);
  g.rotation.y = ry || 0;
  var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 5.4, 8),
    new THREE.MeshStandardMaterial({ color: 0xcfd6e0, roughness: 0.35, metalness: 0.85 }));
  pole.position.y = 2.7;
  g.add(pole);
  var logo = tex === 'logo';
  var map = logo ? (spbLogoTexture() || spbCompanyFlagTex()) : tex;
  var mat = new THREE.MeshStandardMaterial({ map: map, roughness: 0.72, metalness: 0.05,
    side: THREE.DoubleSide });
  /* 로고 이미지(1079×640) 비율에 맞춰 깃발 천 크기를 정한다 */
  var fw = logo ? 2.5 : 2.4, fh = logo ? 1.48 : 1.6;
  var f = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), mat);
  f.position.set(fw / 2, 4.5, 0);
  g.add(f);
  if (logo) { SPB_LOGO.flags.push(mat); spbLogoTexture(); }
  scene.add(g);
  return g;
}

/* (?v=101) 궤도차 자리 — 평소 그 자리에 정차해 있고 방문객이 타서 움직인다 */
function spbPlaceRovers(scene, kind, spots) {
  var out = [];
  for (var i = 0; i < spots.length; i++) {
    var s = spots[i];
    var g = spbRover(kind);
    g.position.set(s.x, spbGroundAt(kind, s.x, s.z) + 0.05, s.z);
    g.rotation.y = s.h;
    scene.add(g);
    out.push({ g: g, h: s.h, idx: i + 1, home: { x: s.x, z: s.z, h: s.h } });
  }
  return out;
}

function spbRover(kind) {
  var g = new THREE.Group();
  var bodyCol = kind === 'mars' ? 0xe6d7c4 : 0xd9dde4;
  var bodyMat = new THREE.MeshStandardMaterial({ color: bodyCol, roughness: 0.55, metalness: 0.35 });
  var darkMat = new THREE.MeshStandardMaterial({ color: 0x2a3038, roughness: 0.6, metalness: 0.5 });
  var goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.3, metalness: 0.85 });
  var body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.62, 2.5), bodyMat);
  body.position.y = 0.86; g.add(body);
  var cab = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.5, 1.05), bodyMat);
  cab.position.set(0, 1.38, 0.42); g.add(cab);
  var glass = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.32, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x8fd7ff, roughness: 0.08, metalness: 0.6, emissive: 0x123044 }));
  glass.position.set(0, 1.42, 0.96); g.add(glass);
  var panel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.04, 1.15),
    new THREE.MeshStandardMaterial({ color: 0x1b2f52, roughness: 0.24, metalness: 0.6, emissive: 0x0a1730 }));
  panel.position.set(0, 1.68, 0.35); panel.rotation.x = -0.12; g.add(panel);
  var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), darkMat);
  mast.position.set(0.55, 1.9, -0.7); g.add(mast);
  var dish = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10, 0, 6.2832, 0, 1.1),
    new THREE.MeshStandardMaterial({ color: 0xf2f4f7, roughness: 0.4, metalness: 0.5, side: THREE.DoubleSide }));
  dish.position.set(0.55, 2.6, -0.7); dish.rotation.x = -0.7; g.add(dish);
  var wheels = [];
  [-1, 1].forEach(function (sx) {
    [-0.85, 0.05, 0.9].forEach(function (zz) {
      var w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14), darkMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(sx * 0.92, 0.36, zz);
      g.add(w); wheels.push(w);
      var hub = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.26, 10), goldMat);
      hub.rotation.z = Math.PI / 2; hub.position.copy(w.position); g.add(hub);
    });
  });
  var lampMat = new THREE.MeshBasicMaterial({ color: 0xfff3cf, toneMapped: false });
  [-0.5, 0.5].forEach(function (sx) {
    var l = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), lampMat);
    l.position.set(sx, 1.0, 1.28); g.add(l);
  });
  var flagMat = new THREE.MeshStandardMaterial({ map: (spbLogoTexture() || spbCompanyFlagTex()),
    roughness: 0.7, side: THREE.DoubleSide });
  SPB_LOGO.flags.push(flagMat);
  var flag = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.34), flagMat);
  flag.position.set(-0.75, 1.35, -0.9); g.add(flag);
  g.userData.wheels = wheels;
  return g;
}

/* 실시간 현황 전광판 — positions.json(PNL) 과 연동
   (?v=115) 7번째 인자 w — 넓힌 돔에 맞춰 판도 키운다(높이는 5:3.125 비율 그대로) */
function spbMakeBoard(scene, x, y, z, ry, kind, w) {
  var BW = w || 6.4, BH = BW * 0.625;
  var W = 1024, H = 640, cv = spbCv(W, H), g = cv.getContext('2d');
  var tex = spbTex(cv);
  tex.repeat.set(1, 1);
  var board = { cv: cv, g: g, tex: tex, kind: kind, asof: '', last: 0 };
  function paint() {
    var moon = kind === 'moon';
    var accent = moon ? '#8fd8ff' : '#ffb066';
    var g2 = g;
    var ps = (typeof PNL !== 'undefined' && PNL && Array.isArray(PNL.positions)) ? PNL.positions : [];
    var tot = (typeof PNL !== 'undefined' && PNL && PNL.totals) ? PNL.totals : null;
    var psLen = ps.length;
    var grd = g2.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, moon ? '#050d18' : '#1a0a04');
    grd.addColorStop(1, moon ? '#0b1a28' : '#2a1108');
    g2.fillStyle = grd; g2.fillRect(0, 0, W, H);
    g2.strokeStyle = accent; g2.lineWidth = 7; g2.strokeRect(5, 5, W - 10, H - 10);
    g2.fillStyle = accent;
    g2.font = spbFont(46, true); g2.textAlign = 'left';
    g2.fillText(moon ? '독도국제무역 달 본부' : '독도국제무역 화성 기지', 34, 62);
    g2.font = spbFont(21, false); g2.fillStyle = 'rgba(255,255,255,.72)';
    g2.fillText(moon ? 'LUNA BRANCH · VIP 글로벌 브리핑 · DKD 우주 라운지'
                     : 'MARS BASE · 미래 AI 실험관 · 장기 아카이브', 36, 96);
    g2.textAlign = 'right';
    g2.fillStyle = 'rgba(255,255,255,.66)'; g2.font = spbFont(20, false);
    g2.fillText('LIVE · 매매 중인 상품 ' + psLen + '종목', W - 34, 62);
    g2.strokeStyle = 'rgba(255,255,255,.18)'; g2.lineWidth = 2;
    g2.beginPath(); g2.moveTo(30, 120); g2.lineTo(W - 30, 120); g2.stroke();
    g2.textAlign = 'left';
    g2.font = spbFont(22, true); g2.fillStyle = 'rgba(255,255,255,.55)';
    g2.fillText('종목', 40, 154); g2.fillText('구분', 300, 154);
    g2.fillText('진입가', 400, 154); g2.fillText('현재가', 580, 154);
    g2.textAlign = 'right'; g2.fillText('평가수익률 · 1계약 평가손익(미실현)', W - 40, 154);
    var rows = ps.slice(0, 5);
    if (!rows.length) {
      g2.textAlign = 'left'; g2.fillStyle = 'rgba(255,255,255,.6)'; g2.font = spbFont(28, false);
      g2.fillText('positions.json 을 읽는 중입니다 — 잠시 후 자동으로 채워집니다', 40, 240);
    }
    rows.forEach(function (p, i) {
      var y0 = 196 + i * 68;
      var up = (+p.return_pct || 0) >= 0;
      g2.fillStyle = 'rgba(255,255,255,.94)'; g2.font = spbFont(30, true); g2.textAlign = 'left';
      g2.fillText(String(p.name || p.id || ''), 40, y0);
      g2.font = spbFont(20, false); g2.fillStyle = 'rgba(255,255,255,.55)';
      g2.fillText(String(p.contract || ''), 40, y0 + 24);
      g2.font = spbFont(26, true);
      g2.fillStyle = p.side === 'sell' ? '#ff9d9d' : '#9fe6b0';
      g2.fillText(p.side === 'sell' ? '매도' : '매수', 300, y0);
      g2.fillStyle = 'rgba(255,255,255,.9)'; g2.font = spbFont(26, false);
      g2.fillText(spbNum(p.entry_price), 400, y0);
      g2.fillText(spbNum(p.price), 580, y0);
      g2.textAlign = 'right';
      g2.font = spbFont(30, true);
      g2.fillStyle = up ? '#7ef0a8' : '#ff8b8b';
      var rp = (+p.return_pct || 0);
      g2.fillText((rp > 0 ? '+' : '') + rp.toFixed(2) + '%', W - 250, y0);
      var pnl = (+p.pnl_usd || 0);
      g2.fillStyle = up ? 'rgba(126,240,168,.85)' : 'rgba(255,139,139,.85)';
      g2.font = spbFont(26, true);
      g2.fillText((pnl > 0 ? '+' : '') + Math.round(pnl).toLocaleString('en-US') + ' USD', W - 40, y0);
      g2.strokeStyle = 'rgba(255,255,255,.09)'; g2.lineWidth = 1.5;
      g2.beginPath(); g2.moveTo(34, y0 + 38); g2.lineTo(W - 34, y0 + 38); g2.stroke();
    });
    /* 합계 · 기준 시각 */
    if (tot) {
      g2.textAlign = 'left'; g2.font = spbFont(26, true);
      g2.fillStyle = accent;
      g2.fillText('합계 ' + (tot.count || 0) + '종목 · ' +
        ((+tot.pnl_usd || 0) > 0 ? '+' : '') + Math.round(+tot.pnl_usd || 0).toLocaleString('en-US') + ' USD',
        40, H - 74);
      g2.font = spbFont(21, false); g2.fillStyle = 'rgba(255,255,255,.6)';
      g2.fillText('목표 도달 ' + (tot.win || 0) + ' · 손절 ' + (tot.lose || 0), 470, H - 74);
    }
    g2.textAlign = 'left'; g2.fillStyle = 'rgba(255,255,255,.45)'; g2.font = spbFont(19, false);
    g2.fillText('positions.json · 매일 09:30 자동 갱신' +
      ((typeof PNL !== 'undefined' && PNL && PNL.asof) ? ' · ' + PNL.asof : ''), 40, H - 30);
    /* (?v=108) 필수 고지 — 달·화성 전광판 맨 아래 한 줄 */
    g2.textAlign = 'right'; g2.fillStyle = 'rgba(255,255,255,.58)'; g2.font = spbFont(17, false);
    g2.fillText('정보 제공용 · 투자 권유 아님 · 원금 손실 가능 · 정식 금융투자업자 아님', W - 34, H - 10);
    board.asof = (typeof PNL !== 'undefined' && PNL) ? String(PNL.asof || '') : '';
    tex.needsUpdate = true;
  }
  paint();
  board.paint = paint;
  /* 판 — 살짝 떠 있는 홀로그램 + 금속 테두리 */
  var mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true, opacity: 0.97 });
  var mesh = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.y = ry || 0;
  mesh.userData.hit = { kind: 'spb', act: 'board' };
  scene.add(mesh);
  var frameMat = new THREE.MeshStandardMaterial({ color: 0x111a24, roughness: 0.3, metalness: 0.85 });
  var frame = new THREE.Mesh(new THREE.BoxGeometry(BW + 0.22, BH + 0.22, 0.12), frameMat);
  frame.position.set(x, y, z);
  frame.rotation.y = ry || 0;
  frame.translateZ(-0.09);
  scene.add(frame);
  var glow = new THREE.Mesh(new THREE.PlaneGeometry(BW * 1.09, BH * 1.17),
    new THREE.MeshBasicMaterial({ color: board.kind === 'moon' ? 0x6fd0ff : 0xff9a52,
      transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.position.set(x, y, z);
  glow.rotation.y = ry || 0;
  glow.translateZ(-0.2);
  scene.add(glow);
  board.mesh = mesh;
  board.frame = frame;
  board.glow = glow;
  SPB.boards.push(board);
  return board;
}
function spbNum(v) {
  var n = +v;
  if (!isFinite(n)) return '-';
  if (Math.abs(n) >= 100) return n.toFixed(2);
  if (Math.abs(n) >= 1) return n.toFixed(3);
  return n.toFixed(5);
}

/* ══════════════════════════════════════════════════════════════════════════
   🪙 (?v=106) 달 본부 돔 안 「상품 정보 거래소」 3D 키오스크
   ──────────────────────────────────────────────────────────────────────────
   회장님 지시(2026-12-13)
     · "달 본부 돔 안에 1단계 상품 정보 거래소 3D 키오스크와 모바일 거래소 모달"
     · HUD 단추는 늘리지 않는다 — **돔 안 판넬**에 다가가거나 눌러서 연다.
   자리
     · 중앙 전광판(0, y3.5, z-5.2 · 폭 6.4m)과 겹치지 않는 **전광판 오른쪽 대각선 앞**
       (4.45, -2.05). 반지름 4.9m 라 중앙 콘솔(반지름 2.6)·유리벽(9.16)·벽면 스크린
       (±6.0, -3.0)과 2m 이상 떨어져 걸어 다니는 길과 전광판 시야를 가리지 않는다.
   화면
     · 1024×640 캔버스 — **확정 매매 블라인드 티저**(확정 건수·★고순도·1차 목표 도달·판매 현황).
       종목명·진입가·목표가·손절선은 캔버스에도 넣지 않는다.
       그림은 index.template.html 의 exchPaintKiosk() 가 그린다(자료는 positions.json — 1F 확정 매매).
     · 60초마다 · 거래소 활동(구매·정산) 때 다시 그린다.
   ══════════════════════════════════════════════════════════════════════════ */
function spbMakeExchange(scene, ox, oz, ory, osc) {
  if (!scene || SPB.exch) return;
  /* (?v=115) 넓힌 돔 안 자리 — 전광판(0, -7.9) 오른쪽 대각선 앞, 키오스크도 살짝 키우다 */
  var X = (ox === undefined) ? 6.35 : ox,
      Z = (oz === undefined) ? -3.05 : oz,
      RY = (ory === undefined) ? -1.02 : ory;
  var g = new THREE.Group();
  g.position.set(X, 0.06, Z);
  g.rotation.y = RY;
  g.scale.setScalar(osc || 1.18);
  scene.add(g);

  var navy = new THREE.MeshStandardMaterial({ color: 0x0e1c30, roughness: 0.34, metalness: 0.72 });
  var gold = new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.26, metalness: 0.95,
    emissive: 0x2a1f04, emissiveIntensity: 0.35 });
  if (SPB.env) { navy.envMap = SPB.env; navy.envMapIntensity = 0.9;
                 gold.envMap = SPB.env; gold.envMapIntensity = 1.2; }

  /* 받침 — 금테 다크 네이비 */
  var foot = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.86, 0.08, 28), gold);
  foot.position.y = 0.04; foot.castShadow = true; g.add(foot);
  var base = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.02, 0.5), navy);
  base.position.y = 0.59; base.castShadow = true; g.add(base);
  var trim = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.05, 0.54), gold);
  trim.position.y = 1.11; g.add(trim);
  var stripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 0.02), gold);
  stripe.position.set(0, 0.6, 0.26); g.add(stripe);

  /* 판넬 — 폰 화면처럼 살짝 위를 향하게 기울인다 */
  var panelG = new THREE.Group();
  panelG.position.set(0, 1.74, 0.02);
  panelG.rotation.x = -0.13;
  g.add(panelG);

  var cv = spbCv(1024, 640), ctx = cv.getContext('2d');
  var tex = spbTex(cv);
  tex.repeat.set(1, 1);
  var scr = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 1.088),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  scr.position.z = 0.082;
  scr.userData.hit = { kind: 'spb', act: 'exchange' };
  panelG.add(scr);

  var frame = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.30, 0.12), navy);
  frame.castShadow = true;
  frame.userData.hit = { kind: 'spb', act: 'exchange' };
  panelG.add(frame);
  /* 금테 — 화면 뒤에 두어야 화면을 가리지 않는다(상자 두께 0.03 → 앞면 0.067 < 화면 0.082) */
  var bevel = new THREE.Mesh(new THREE.BoxGeometry(1.99, 1.33, 0.03), gold);
  bevel.position.z = 0.052;
  bevel.userData.hit = { kind: 'spb', act: 'exchange' };
  panelG.add(bevel);

  /* 머리 위 명판 — 금테 다크 네이비 */
  var signTex = spbTextTex([
    { text: '🪙 상품 정보 거래소', size: 96, color: '#f6e3a3' },
    { text: 'PRODUCT INFORMATION EXCHANGE · MOON HQ', size: 34, color: '#8fd8ff', gap: 44 }
  ], { W: 1100, H: 300, bg: '#081525' });
  var sign = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 0.52),
    new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false, side: THREE.DoubleSide }));
  sign.position.set(0, 2.53, 0.01);
  sign.userData.hit = { kind: 'spb', act: 'exchange' };
  g.add(sign);
  var signBack = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.58, 0.06), navy);
  signBack.position.set(0, 2.53, -0.03);
  signBack.userData.hit = { kind: 'spb', act: 'exchange' };
  g.add(signBack);

  /* 떠 있는 DKD 코인 — 앞뒤로 아주 느리게 돈다 */
  var coin = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.045, 26), gold);
  coin.rotation.x = Math.PI / 2;
  coin.position.set(0, 3.0, 0.02);
  coin.userData.hit = { kind: 'spb', act: 'exchange' };
  g.add(coin);
  var coinHalo = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.28, 28),
    new THREE.MeshBasicMaterial({ color: 0xf6e3a3, transparent: true, opacity: 0.42,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  coinHalo.position.set(0, 3.0, 0.01);
  g.add(coinHalo);

  /* 화면 뒤 은은한 금빛 번짐 */
  var glow = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.8),
    new THREE.MeshBasicMaterial({ color: 0xf0cf7a, transparent: true, opacity: 0.16,
      blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.position.set(0, 1.72, -0.12);
  panelG.add(glow);

  SPB.exch = { x: X, z: Z, ry: RY, g: g, cv: cv, ctx: ctx, tex: tex, scr: scr,
               coin: coin, halo: coinHalo, glow: glow, paintedAt: 0, auto: false };
  spbExchPaint(true);
  return SPB.exch;
}

/* 거래소 판넬 다시 그리기 — 자료는 index.template.html 의 거래소 모듈이 준다 */
function spbExchPaint(force) {
  var E = SPB.exch;
  if (!E) return;
  try {
    if (typeof exchPaintKiosk === 'function') exchPaintKiosk(E.cv, E.ctx);
    else spbExchFallback(E.cv, E.ctx);
  } catch (e) { try { spbExchFallback(E.cv, E.ctx); } catch (e2) {} }
  E.tex.needsUpdate = true;
  E.paintedAt = state.elapsed || 0;
}

/* 거래소 모듈을 아직 못 쓸 때의 최소 화면(첫 진입 지연 중) */
function spbExchFallback(cv, g) {
  var W = cv.width, H = cv.height;
  var grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, '#061020'); grd.addColorStop(1, '#0f2038');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#c9a227'; g.lineWidth = 8; g.strokeRect(6, 6, W - 12, H - 12);
  g.textAlign = 'center';
  g.fillStyle = '#f6e3a3'; g.font = spbFont(74, true);
  g.fillText('🪙 상품 정보 거래소', W / 2, 210);
  g.fillStyle = 'rgba(255,255,255,.72)'; g.font = spbFont(30, false);
  g.fillText('PRODUCT INFORMATION EXCHANGE · MOON HQ', W / 2, 268);
  g.fillStyle = '#9fe6b0'; g.font = spbFont(44, true);
  g.fillText('⏳ 거래소 자료를 준비하고 있습니다', W / 2, 420);
  g.fillStyle = 'rgba(255,255,255,.55)'; g.font = spbFont(28, false);
  g.fillText('판넬을 누르면 거래소가 열립니다', W / 2, 500);
}

/* 검증용 — 거래소 판넬 상태(세계 좌표·화면 좌표) */
function spbExchInfo() {
  var E = SPB.exch;
  if (!E) return null;
  var out = { built: true, x: E.x, z: E.z, ry: E.ry, auto: !!E.auto, coinSpun: !!E.coin };
  var cam = SPB.cams.moon;
  if (cam) {
    var p = new THREE.Vector3();
    E.scr.getWorldPosition(p);
    out.wx = +p.x.toFixed(2); out.wy = +p.y.toFixed(2); out.wz = +p.z.toFixed(2);
    var v = p.clone().project(cam);
    out.sx = +((v.x * 0.5 + 0.5) * 100).toFixed(1);
    out.sy = +((-v.y * 0.5 + 0.5) * 100).toFixed(1);
    out.front = v.z < 1;
  }
  if (SPB.mode === 'moon') out.dist = +Math.hypot(E.x - SPB.pos.x, E.z - SPB.pos.z).toFixed(2);
  return out;
}

/* 검증용 — 판넬의 지금 화면 픽셀 좌표(이 자리를 tap 하면 모달이 열린다) */
function spbExchScreen() {
  var E = SPB.exch, cam = SPB.cams.moon;
  if (!E || !cam) return null;
  var p = new THREE.Vector3();
  E.scr.getWorldPosition(p);
  p.project(cam);
  var w = window.innerWidth, h = window.innerHeight;
  return { x: +((p.x * 0.5 + 0.5) * w).toFixed(1), y: +((-p.y * 0.5 + 0.5) * h).toFixed(1),
           z: +p.z.toFixed(3), on: p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1 };
}

/* 포털 링 — 분점 안의 귀환·직통 포털 */
function spbMakeRing(scene, x, z, act, color, label, sub) {
  var g = new THREE.Group();
  g.position.set(x, 0, z);
  var baseY = 1.95;
  var ringMat = new THREE.MeshStandardMaterial({ color: 0xd9c07a, roughness: 0.25, metalness: 0.9,
    emissive: 0x4a3a12, emissiveIntensity: 0.6 });
  var torus = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.13, 10, 40), ringMat);
  torus.position.y = baseY;
  g.add(torus);
  var swirl = spbSwirlTex(act === 'home' ? 'rgba(255,214,130,.9)' : 'rgba(255,140,90,.9)',
    act === 'home' ? 'rgba(255,246,210,.7)' : 'rgba(255,196,150,.7)');
  var face = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.9),
    new THREE.MeshBasicMaterial({ map: swirl, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  face.position.y = baseY;
  face.userData.hit = { kind: 'spb', act: act };
  g.add(face);
  var halo = new THREE.Mesh(new THREE.RingGeometry(1.72, 1.95, 40),
    new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.5,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }));
  halo.position.y = baseY;
  g.add(halo);
  [-1, 1].forEach(function (s) {
    var post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, baseY, 8),
      new THREE.MeshStandardMaterial({ color: 0x2a3542, roughness: 0.35, metalness: 0.8 }));
    post.position.set(s * 1.55, baseY / 2, 0);
    g.add(post);
  });
  var plate = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.72),
    new THREE.MeshBasicMaterial({ map: spbTextTex([
      { text: label, size: 74, color: '#fff6da' },
      { text: sub || '', size: 34, color: '#a8e6ff', gap: 44 }
    ], { W: 900, H: 220, bg: '#0a1622' }), toneMapped: false, side: THREE.DoubleSide }));
  plate.position.set(0, baseY + 2.15, 0);
  plate.userData.hit = { kind: 'spb', act: act };
  g.add(plate);
  g.userData.act = act;
  scene.add(g);
  return g;
}

/* 🌃 지구 밤면 — 어두운 대지 + 도시 불빛 */
function spbEarthNightTex() {
  var W = 1024, H = 512, cv = spbCv(W, H), g = cv.getContext('2d');
  g.fillStyle = '#03060f'; g.fillRect(0, 0, W, H);
  var rnd = spbRng(71);
  function land(cx, cy, r) {                 /* 낮 지도와 같은 자리에 어두운 대지 */
    for (var i = 0; i < 70; i++) {
      var a = rnd() * 6.2832, rr = rnd() * r;
      g.fillStyle = 'rgba(14,20,26,' + (0.5 + rnd() * 0.4) + ')';
      g.beginPath(); g.ellipse(cx + Math.cos(a) * rr * 1.2, cy + Math.sin(a) * rr * 0.8,
        10 + rnd() * 22, 7 + rnd() * 14, rnd() * 3, 0, 6.2832); g.fill();
    }
    /* 도시 불빛 — 해안선을 따라 밀집 */
    for (i = 0; i < 240; i++) {
      var aa = rnd() * 6.2832, rr2 = r * (0.72 + rnd() * 0.34);
      var x = cx + Math.cos(aa) * rr2 * 1.2, y = cy + Math.sin(aa) * rr2 * 0.8;
      var s = 0.6 + Math.pow(rnd(), 2.2) * 2.6;
      g.fillStyle = 'rgba(255,' + (208 + Math.floor(rnd() * 40)) + ',' + (140 + Math.floor(rnd() * 60)) + ',' +
        (0.35 + rnd() * 0.6).toFixed(2) + ')';
      g.beginPath(); g.arc(x, y, s, 0, 6.2832); g.fill();
    }
  }
  land(180, 170, 62); land(230, 250, 44); land(300, 330, 40);
  land(520, 200, 52); land(560, 300, 38); land(760, 150, 46); land(830, 330, 40);
  return spbTex(cv);
}

/* ☁️ 구름층 — 투명 바탕에 흐르는 구름 띠 */
function spbCloudTex() {
  var W = 1024, H = 512, cv = spbCv(W, H), g = cv.getContext('2d');
  var rnd = spbRng(83);
  g.clearRect(0, 0, W, H);
  for (var i = 0; i < 230; i++) {
    var cx = rnd() * W, cy = 30 + rnd() * (H - 60);
    var r = 10 + rnd() * 40;
    var rg = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    var a = 0.35 + rnd() * 0.55;
    rg.addColorStop(0, 'rgba(255,255,255,' + a.toFixed(2) + ')');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg;
    g.beginPath(); g.ellipse(cx, cy, r * 1.9, r * 0.62, rnd() * 0.6 - 0.3, 0, 6.2832); g.fill();
  }
  for (i = 0; i < 9; i++) {                   /* 적도 구름 띠 */
    var y = H * 0.42 + (rnd() - 0.5) * H * 0.2;
    var lg = g.createLinearGradient(0, y - 18, 0, y + 18);
    lg.addColorStop(0, 'rgba(255,255,255,0)');
    lg.addColorStop(0.5, 'rgba(255,255,255,.18)');
    lg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = lg; g.fillRect(0, y - 18, W, 36);
  }
  return spbTex(cv);
}

/* 🌍 지구 — ① 지표면(낮·밤 혼합) ② 회전 구름 ③ 대기 Fresnel 림 */
function spbEarth(scene) {
  var g = new THREE.Group();
  g.position.set(-92, 152, -430);
  scene.add(g);
  var r = 44;
  var sunDir = new THREE.Vector3(0.94, 0.30, 0.19).normalize();

  var surface = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.ShaderMaterial({
    uniforms: {
      dayMap: { value: spbEarthTex() },
      nightMap: { value: spbEarthNightTex() },
      uSun: { value: sunDir },
      uAtmo: { value: new THREE.Color(0x5fa8ff) }
    },
    vertexShader: [
      'varying vec2 vUv; varying vec3 vN; varying vec3 vW;',
      'void main() {',
      '  vUv = uv;',
      '  vN = normalize(mat3(modelMatrix) * normal);',
      '  vec4 wp = modelMatrix * vec4(position, 1.0);',
      '  vW = wp.xyz;',
      '  gl_Position = projectionMatrix * viewMatrix * wp;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform sampler2D dayMap; uniform sampler2D nightMap;',
      'uniform vec3 uSun; uniform vec3 uAtmo;',
      'varying vec2 vUv; varying vec3 vN; varying vec3 vW;',
      'void main() {',
      '  vec3 N = normalize(vN);',
      '  float d = dot(N, normalize(uSun));',
      '  float day = smoothstep(-0.10, 0.28, d);',
      '  vec3 dc = texture2D(dayMap, vUv).rgb * 1.02;',
      '  vec3 nc = texture2D(nightMap, vUv).rgb * 1.25;',
      '  vec3 col = mix(nc, dc, day);',
      '  float term = 1.0 - smoothstep(0.0, 0.30, abs(d));',   /* 낮·밤 경계 */
      '  col += vec3(1.0, 0.52, 0.24) * term * 0.30;',          /* 노을 틴트 */
      '  vec3 V = normalize(cameraPosition - vW);',
      '  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.2);',
      '  col += uAtmo * fres * (0.20 + 0.85 * day);',           /* 대기 산란 림 */
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n'),
    fog: false
  }));
  g.add(surface);

  var cloudMesh = new THREE.Mesh(new THREE.SphereGeometry(r * 1.012, 40, 26),
    new THREE.MeshBasicMaterial({ map: spbCloudTex(), transparent: true, opacity: 0.82,
      depthWrite: false, fog: false, toneMapped: false }));
  g.add(cloudMesh);

  var atmo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.055, 36, 26), new THREE.ShaderMaterial({
    uniforms: { uSun: { value: sunDir } },
    vertexShader: [
      'varying vec3 vN; varying vec3 vW;',
      'void main() {',
      '  vN = normalize(mat3(modelMatrix) * normal);',
      '  vec4 wp = modelMatrix * vec4(position, 1.0);',
      '  vW = wp.xyz;',
      '  gl_Position = projectionMatrix * viewMatrix * wp;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform vec3 uSun; varying vec3 vN; varying vec3 vW;',
      'void main() {',
      '  vec3 N = normalize(vN);',
      '  vec3 V = normalize(cameraPosition - vW);',
      '  float fres = pow(1.0 - abs(dot(N, V)), 2.4);',
      '  float lit = max(0.0, dot(N, normalize(uSun)));',
      '  vec3 c = mix(vec3(0.20,0.42,0.85), vec3(0.55,0.80,1.0), lit);',
      '  gl_FragColor = vec4(c, fres * (0.18 + 0.82 * lit));',
      '}'
    ].join('\n'),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    side: THREE.BackSide, fog: false
  }));
  g.add(atmo);

  SPB.earth = surface;
  SPB.earthCloud = cloudMesh;
  SPB.earthGroup = g;
  /* (?v=101) 지구가 하늘에 박혀 있지 않게 — 아주 느린 부유 궤도(0.006 rad/s) */
  SPB.earthBase = g.position.clone();
  SPB.earthPhase = 0.35;
}

function spbBuildMoon() {
  if (SPB.scenes.moon) return;
  if (state.renderer) {
    state.renderer.shadowMap.enabled = true;
    state.renderer.shadowMap.autoUpdate = false;   /* 정지 광원 — 갱신은 입장 직후 몇 프레임만 */
  }
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x03050d);
  /* 달은 대기가 거의 없다 — 별이 지워지지 않을 만큼만 안개를 둔다 */
  scene.fog = new THREE.FogExp2(0x050912, 0.0018);
  var cam = new THREE.PerspectiveCamera(68, state.aspect || 1.6, 0.25, 1600);
  /* 태양 하나만 강하게 — 크레이터 벽의 그림자 경계(터미네이터)가 칼처럼 선다 */
  scene.add(new THREE.AmbientLight(0xdfe8ff, 0.055));
  scene.add(new THREE.HemisphereLight(0x1b2436, 0x05060a, 0.09));
  var sun = new THREE.DirectionalLight(0xfff8ec, 1.85);
  sun.position.set(-130, 96, 70);
  /* 주광 1개만 그림자 — 정지한 해·정지한 기지라 4프레임만 갱신하면 된다(모바일 부담 0) */
  sun.castShadow = true;
  sun.shadow.mapSize.width = 1024;
  sun.shadow.mapSize.height = 1024;
  sun.shadow.camera.left = -48; sun.shadow.camera.right = 48;
  sun.shadow.camera.top = 48; sun.shadow.camera.bottom = -48;
  sun.shadow.camera.near = 40; sun.shadow.camera.far = 320;
  sun.shadow.bias = -0.0012;
  sun.shadow.radius = 2;
  scene.add(sun);
  var earthLight = new THREE.DirectionalLight(0x9cc4ff, 0.10);   /* 지구 반사광(지구조) */
  earthLight.position.set(120, 60, -150);
  scene.add(earthLight);

  /* 하늘 · 별 (안개 영향 없음) */
  var sky = new THREE.Mesh(new THREE.SphereGeometry(900, 40, 24),
    new THREE.MeshBasicMaterial({ map: spbMoonSkyTex(), side: THREE.BackSide, fog: false, toneMapped: false }));
  scene.add(sky);
  SPB.sky.moon = sky;          /* (?v=120) 유튜브 돔 모드에서 잠시 걷는다 */
  spbStars(scene, 'moon');

  /* 🏔️ 월면 지형 */
  var moonTex = spbMoonGroundTex();
  /* (?v=115) 이동 한계 152m 에 맞춰 지형도 320m 로 넓힌다(가장자리 빈 판이 보이지 않게) */
  var ground = spbTerrain(spbMoonH, 320, 152, moonTex, 'moon');
  ground.receiveShadow = true;
  scene.add(ground);
  var far = new THREE.Mesh(new THREE.CircleGeometry(760, 64),
    new THREE.MeshStandardMaterial({ color: 0x6c6c71, roughness: 0.95, metalness: 0.0 }));
  far.rotation.x = -Math.PI / 2;
  far.position.y = -7.0;          /* (?v=101) 지형 최저점(-5)보다 아래 — 바닥 판이 지형을 가리지 않게 */
  scene.add(far);

  /* 🌍 실사 지구 — 3겹(지표면 주·야 / 구름층 / 대기 Fresnel) */
  spbEarth(scene);

  /* 🏛️ 투명 유리 돔 본부 */
  var dome = new THREE.Group();
  dome.position.set(0, 0, 0);
  scene.add(dome);
  var glassMat = spbFresnelMat(0xdfefff, 3.2, 0.55, 0.06);
  /* (?v=115) 확장 — 돔 반경은 SPB.geo.moon.domeR 하나에서 나온다(그래픽·충돌 동일) */
  var R = spbR('moon');
  var GMOON = spbGeo('moon');
  /* (?v=101) 반구에 문 구멍을 진짜로 뚫는다 — 벽 띠(문 폭 2.34m · 높이 3.35m) + 위쪽 반구 */
  var shell = spbDomeShell(R, GMOON.door, GMOON.doorH, 44, glassMat);
  shell.traverse(function (o) { o.castShadow = false; });
  dome.add(shell);
  /* 유리 반사(환경맵) — Fresnel 판 바로 아래에 한 겹만 (저비용) */
  var glassEnvMat = new THREE.MeshStandardMaterial({ color: 0xeaf6ff, roughness: 0.04, metalness: 0.22,
    transparent: true, opacity: 0.10, side: THREE.DoubleSide, depthWrite: false });
  if (SPB.env) { glassEnvMat.envMap = SPB.env; glassEnvMat.envMapIntensity = 1.6; }
  var shellEnv = spbDomeShell(R - 0.03, GMOON.door, GMOON.doorH, 40, glassEnvMat);
  shellEnv.traverse(function (o) { o.castShadow = false; });
  dome.add(shellEnv);
  /* 금장 리브 — 경선 12 · 위선 3 */
  var ribMat = new THREE.MeshStandardMaterial({ color: 0xb2914c, roughness: 0.34, metalness: 0.92,
    emissive: 0x1a1204, emissiveIntensity: 0.25 });
  if (SPB.env) { ribMat.envMap = SPB.env; ribMat.envMapIntensity = 1.0; }
  for (var i = 0; i < 8; i++) {
    /* (?v=101) 경선을 반 칸(22.5°) 돌려 정면(+z) 문 한가운데에 기둥이 서지 않게 한다 */
    var a = ((i + 0.5) / 8) * Math.PI * 2;
    var rib = new THREE.Mesh(new THREE.TorusGeometry(R, 0.042, 6, 26, Math.PI * 0.52), ribMat);
    rib.rotation.set(0, a, 0);      /* XY 평면 호 = 적도→정점 자오선, Y축 회전으로 8경선 */
    dome.add(rib);
  }
  [0.50, 0.86].forEach(function (k) {
    var rr = Math.cos(k * Math.PI * 0.52) * R, yy = Math.sin(k * Math.PI * 0.52) * R;
    var ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.05, 6, 48), ribMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = yy;
    dome.add(ring);
  });
  /* (?v=115) 금장 리브 — 8경선 + 위선 2줄로는 큰 돔이 비어 보인다 → 위선 한 줄 더 */
  [0.68].forEach(function (k) {
    var rr = Math.cos(k * Math.PI * 0.52) * R, yy = Math.sin(k * Math.PI * 0.52) * R;
    var ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.045, 6, 48), ribMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = yy;
    dome.add(ring);
  });
  /* 중앙 기둥(정상) · 바닥 */
  var cap = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), ribMat);
  cap.position.y = R; dome.add(cap);
  var floor = new THREE.Mesh(new THREE.CircleGeometry(R - 0.15, 48),
    new THREE.MeshStandardMaterial({ color: 0xb7ae9c, roughness: 0.48, metalness: 0.10,
      map: spbMarbleTex().map }));
  if (SPB.env) { floor.material.envMap = SPB.env; floor.material.envMapIntensity = 0.5; }
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.06;
  dome.add(floor);
  /* 출입구 아치 (남쪽 +z) */
  /* 출입구 — 큰 고리 대신 문틀(기둥 2 + 상인방)만 두어 실내 전광판 시야를 가리지 않는다 */
  var archMat = new THREE.MeshStandardMaterial({ color: 0xc8a763, roughness: 0.3, metalness: 0.88,
    emissive: 0x241a06, emissiveIntensity: 0.3 });
  if (SPB.env) { archMat.envMap = SPB.env; archMat.envMapIntensity = 1.0; }
  [-1, 1].forEach(function (s) {
    var post = new THREE.Mesh(new THREE.BoxGeometry(0.24, GMOON.doorH + 0.05, 0.32), archMat);
    post.position.set(s * (GMOON.door + 0.12), (GMOON.doorH + 0.05) / 2, R - 0.75);
    dome.add(post);
  });
  var lintel = new THREE.Mesh(new THREE.BoxGeometry(GMOON.door * 2 + 0.7, 0.28, 0.36), archMat);
  lintel.position.set(0, GMOON.doorH + 0.05, R - 0.75);
  dome.add(lintel);

  /* (?v=101) 문 위 명판 — 화성 기지와 같은 검은 바탕 + 금테 스타일 */
  var moonSignTex = spbTextTex([
    { text: '독도국제무역 달 본부', size: 78, color: '#eaf8ff' },
    { text: 'MOON HQ · VIP 글로벌 브리핑 · DKD 우주 라운지', size: 34, color: '#9fd8f5', gap: 46 }
  ], { W: 1280, H: 300, bg: '#061420' });
  var moonSign = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.55),
    new THREE.MeshBasicMaterial({ map: moonSignTex, toneMapped: false, side: THREE.DoubleSide }));
  moonSign.position.set(0, GMOON.doorH + 1.35, R - 0.95);
  dome.add(moonSign);
  var moonSignBack = new THREE.Mesh(new THREE.BoxGeometry(6.72, 1.67, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x0a1a26, roughness: 0.45, metalness: 0.6 }));
  moonSignBack.position.set(0, GMOON.doorH + 1.35, R - 1.04);
  dome.add(moonSignBack);
  [-1, 1].forEach(function (s3) {
    var arm2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.5, 0.08), archMat);
    arm2.position.set(s3 * (GMOON.door + 0.19), GMOON.doorH + 0.6, R - 0.9);
    arm2.rotation.x = 0.10;
    dome.add(arm2);
    var arm3 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.84, 0.06), archMat);
    arm3.position.set(s3 * (GMOON.door + 0.19), GMOON.doorH + 0.95, R - 0.72);
    arm3.rotation.x = 0.42;
    dome.add(arm3);
  });

  /* 실내 — 중앙 원형 콘솔 + 실시간 전광판 (?v=115 넓힌 돔에 맞춰 콘솔도 함께 키운다) */
  var consoleMat = new THREE.MeshStandardMaterial({ color: 0x111c28, roughness: 0.35, metalness: 0.7 });
  var console0 = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.45, 1.15, 36), consoleMat);
  console0.position.set(0, 0.62, 0.5);
  console0.castShadow = true;
  dome.add(console0);
  var consoleTop = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 0.13, 36),
    new THREE.MeshStandardMaterial({ color: 0x8fd8ff, roughness: 0.15, metalness: 0.5,
      emissive: 0x1c4d70, emissiveIntensity: 0.8 }));
  consoleTop.position.set(0, 1.26, 0.5);
  dome.add(consoleTop);
  var board = spbMakeBoard(scene, 0, 4.7, -7.9, 0, 'moon', 8.6);
  SPB.moonBoard = board.mesh;
  /* 🪙 (?v=105) 전광판 오른쪽 대각선 앞 — 상품 정보 거래소 키오스크 */
  spbMakeExchange(scene);
  /* 벽면 스크린 2장 */
  [-1, 1].forEach(function (s) {
    var sc = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.55),
      new THREE.MeshBasicMaterial({ map: spbTextTex([
        { text: s < 0 ? '월면 관측' : '국제상품', size: 64, color: '#bfe9ff' },
        { text: s < 0 ? 'MOON WATCH' : 'GLOBAL TRADE', size: 34, color: '#7fb8d8', gap: 40 }
      ], { W: 640, H: 400, bg: '#071019' }), toneMapped: false }));
    sc.position.set(s * 8.7, 3.7, -4.3);
    sc.rotation.y = -s * 0.78;
    dome.add(sc);
  });
  /* 실내 조명 */
  var inner = new THREE.PointLight(0xbfe4ff, 1.25, 27, 2);
  inner.position.set(0, 7.4, 0);
  dome.add(inner);

  /* 🚩 태극기 · 회사 깃발 — 돔 왼쪽 */
  spbFlag(scene, -19.5, 8.5, spbTaegeukTex(), 0.25, 'moon');
  spbFlag(scene, -22.5, 12.5, 'logo', 0.25, 'moon');

  /* 🛻 월면 궤도차 3대 — (?v=101) 평소에는 제자리에 정차, 방문객이 타고 직접 운전한다 */
  SPB.rovers.moon = spbPlaceRovers(scene, 'moon', [
    { x: 17.5, z: 13.5, h: -0.95 },      /* 동쪽 — 돔 오른쪽 */
    { x: -17.5, z: 14.5, h: 0.95 },      /* 서쪽 — 깃발 앞 */
    { x: 2.4, z: 26.0, h: -0.12 }        /* 남쪽 — 착륙 지점 뒤 */
  ]);

  /* 귀환 · 직통 포털 (눈높이) */
  spbMakeRing(scene, -8.2, 19.2, 'home', 0xffd88a, '🏠 독도 본점 귀환', 'DOKDO HQ');
  spbMakeRing(scene, 8.2, 19.2, 'other', 0xff8a5c, '🔴 화성 분점 직통', 'MARS DIRECT');

  /* 바닥 착륙 표시 */
  var pad = new THREE.Mesh(new THREE.RingGeometry(3.4, 4.0, 44),
    new THREE.MeshBasicMaterial({ color: 0xffe9c4, transparent: true, opacity: 0.20,
      side: THREE.DoubleSide, toneMapped: false }));
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, 0.09, 20.5);
  scene.add(pad);

  SPB.scenes.moon = scene;
  SPB.cams.moon = cam;
  SPB.built.moon = true;
}

/* ══════════════════════════════════════════════════════════════════════════
   ⑦ 🔴 화성 분점 씬
   ══════════════════════════════════════════════════════════════════════════ */
/* 🛠️ 기지 외벽 패널 — 지오데식 돔의 이음새 */
function spbPanelTex() {
  var S = 256, cv = spbCv(S, S), g = cv.getContext('2d');
  g.fillStyle = '#c3c8d0'; g.fillRect(0, 0, S, S);
  var rnd = spbRng(151), i;
  for (i = 0; i < 260; i++) {                 /* 판금 열록 */
    g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(120,128,140,.10)';
    g.fillRect(rnd() * S, rnd() * S, 8 + rnd() * 30, 6 + rnd() * 26);
  }
  g.strokeStyle = 'rgba(96,104,116,.28)'; g.lineWidth = 2.0;
  for (i = 0; i <= 4; i++) {
    var p = i * S / 4;
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p, S); g.stroke();
    g.beginPath(); g.moveTo(0, p); g.lineTo(S, p); g.stroke();
  }
  g.strokeStyle = 'rgba(80,88,100,.18)'; g.lineWidth = 1.2;
  for (i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(i * S / 4, 0); g.lineTo(S, S - i * S / 4); g.stroke();
  }
  var t = spbTex(cv);
  t.repeat.set(2, 1);
  return t;
}

/* 🪨 화성 암석 — InstancedMesh 5종(무작위 크기·회전). 드로우콜 5 */
function spbMarsRocks(scene, mat) {
  var geos = [
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.DodecahedronGeometry(1, 0),
    new THREE.OctahedronGeometry(1, 0),
    new THREE.IcosahedronGeometry(1, 1),
    new THREE.TetrahedronGeometry(1, 0)
  ];
  var rnd = spbRng(61);
  for (var gi = 0; gi < geos.length; gi++) {
    var n = 14;
    var im = new THREE.InstancedMesh(geos[gi], mat, n);
    var d = new THREE.Object3D();
    for (var i = 0; i < n; i++) {
      var a = rnd() * 6.2832, rad = 34 + Math.pow(rnd(), 0.65) * 96;
      var x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      var s = 0.35 + Math.pow(rnd(), 2.0) * 2.4;
      d.position.set(x, spbMarsH(x, z) + s * 0.34, z);
      d.rotation.set(rnd() * 6.28, rnd() * 6.28, rnd() * 6.28);
      d.scale.set(s * (0.8 + rnd() * 0.6), s * (0.55 + rnd() * 0.6), s * (0.8 + rnd() * 0.5));
      d.updateMatrix();
      im.setMatrixAt(i, d.matrix);
      if (im.setColorAt) im.setColorAt(i, new THREE.Color().setHSL(0.045 + rnd() * 0.02, 0.42, 0.20 + rnd() * 0.16));
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    scene.add(im);
  }
}

function spbBuildMars() {
  if (SPB.scenes.mars) return;
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd98a58);
  /* 지평선 색과 안개 색을 맞춘다 — 원거리 지형이 대기 속으로 자연스럽게 사라진다 */
  scene.fog = new THREE.FogExp2(0xd98a58, 0.0090);
  var cam = new THREE.PerspectiveCamera(68, state.aspect || 1.6, 0.25, 1600);
  scene.add(new THREE.AmbientLight(0xffd0b0, 0.18));
  scene.add(new THREE.HemisphereLight(0xffb98a, 0x5a2a18, 0.35));
  var sunDir = new THREE.Vector3(-0.62, 0.42, 0.66).normalize();
  var sun = new THREE.DirectionalLight(0xffd9b0, 1.28);
  sun.position.set(sunDir.x * 140, sunDir.y * 140, sunDir.z * 140);
  scene.add(sun);
  var fill = new THREE.DirectionalLight(0x7a4a34, 0.35);
  fill.position.set(120, 30, -80);
  scene.add(fill);
  /* (?v=107) 모래폭풍(변동성) 때 하늘·햇빛을 함께 어둡게 — mrsApplyWind 가 이 값을 쓴다 */
  SPB.marsSun = sun; SPB.marsFill = fill;

  /* 🌅 스카이 셰이더 — 천정 적갈색 → 지평선 버터스카치 + 태양 산란 */
  var sky = new THREE.Mesh(new THREE.SphereGeometry(880, 40, 26), spbMarsSkyMat(sunDir));
  sky.renderOrder = -10;
  scene.add(sky);
  SPB.marsSkyMat = sky.material;          /* (?v=107) 폭풍 때 하늘색을 함께 바꾼다 */
  SPB.sky.mars = sky;                     /* (?v=120) 유튜브 돔 모드에서 잠시 걷는다 */

  /* 🪶 (?v=135) 별빛 — 지상에서는 먼지 대기에 가려 안 보이고, 비행 고도(5~55m)에서 또렷이 빛난다 */
  spbStars(scene, 'mars');
  spbStarTwinkle(scene, 'mars');
  (SPB.stars.mars || []).forEach(function (p) { p.material.opacity = 0; });

  /* 두 위성 — 포보스(큰) · 데이모스(작은) */
  var moonMat = new THREE.MeshStandardMaterial({ color: 0xcbb5a4, roughness: 0.98, metalness: 0.0, fog: false });
  var phobos = new THREE.Mesh(new THREE.SphereGeometry(11, 20, 14), moonMat);
  phobos.position.set(-96, 214, -450);
  scene.add(phobos);
  var deimos = new THREE.Mesh(new THREE.SphereGeometry(6.5, 16, 12), moonMat);
  deimos.position.set(64, 268, -470);
  scene.add(deimos);
  SPB.phobos = phobos; SPB.deimos = deimos;
  /* (?v=101) 두 위성도 아주 느리게 흘러간다 */
  SPB.phobosBase = phobos.position.clone();
  SPB.deimosBase = deimos.position.clone();
  SPB.skyPhase = 0;

  /* 🏜️ 붉은 사구 지형 — 비대칭 사구 파형을 정점으로 */
  var sand = spbMarsGroundTex();
  /* (?v=115) 이동 한계 170m 에 맞춰 지형 340m */
  var ground = spbTerrain(spbMarsH, 340, 152, sand, 'mars');
  ground.material.map.repeat.set(38, 38);
  ground.material.bumpMap.repeat.set(38, 38);
  scene.add(ground);
  var far = new THREE.Mesh(new THREE.CircleGeometry(780, 64),
    new THREE.MeshStandardMaterial({ color: 0x9c4a2e, roughness: 0.98, metalness: 0.0 }));
  far.rotation.x = -Math.PI / 2;
  far.position.y = -7.0;          /* (?v=101) 지형 최저점(-3.2)보다 아래 — 바닥 판이 지형을 가리지 않게 */
  scene.add(far);
  SPB.marsFar = far;              /* 🪶 (?v=135) 고도 비행 시 먼 붉은 사구 색으로 — spbFlyApplySky 가 조절 */

  /* 🏔️ 협곡 절벽 — 먼 지평선의 붉은 암벽 */
  var rockMat = new THREE.MeshStandardMaterial({ color: 0x8c4326, roughness: 0.96, metalness: 0.02,
    map: sand.map, bumpMap: sand.bump, bumpScale: 0.3, flatShading: true });
  for (var i = 0; i < 9; i++) {
    var ang = -0.3 + i * 0.42, dist = 130 + (i % 3) * 40;
    var h = 22 + (i % 4) * 9;
    var wall = new THREE.Mesh(new THREE.ConeGeometry(18 + (i % 3) * 6, h, 7), rockMat);
    wall.position.set(Math.cos(ang) * dist, h / 2 - 3, Math.sin(ang) * dist);
    wall.rotation.y = i * 0.7;
    scene.add(wall);
  }
  spbMarsRocks(scene, rockMat);       /* InstancedMesh 암석 5종 */

  /* 🏛️ 화성 기지 — 패널 지오데식 돔 + 사각 현관 */
  var baseMat = new THREE.MeshStandardMaterial({ color: 0xb9c0c8, roughness: 0.62, metalness: 0.34,
    map: spbPanelTex(), flatShading: true, side: THREE.DoubleSide });
  if (SPB.env) { baseMat.envMap = SPB.env; baseMat.envMapIntensity = 0.8; }
  var goldMat = new THREE.MeshStandardMaterial({ color: 0xd8b877, roughness: 0.26, metalness: 0.88,
    emissive: 0x3c2d0d, emissiveIntensity: 0.4 });
  if (SPB.env) { goldMat.envMap = SPB.env; goldMat.envMapIntensity = 1.0; }
  var domeG = new THREE.Group();
  scene.add(domeG);
  /* (?v=115) 확장 — 화성 돔 반경도 SPB.geo.mars.domeR 하나에서 나온다 */
  var BR = spbR('mars');
  var GM = spbGeo('mars');
  /* (?v=101) 돔 반구에 문 구멍을 진짜로 뚫는다 — 아래 벽 띠(문 폭 2.22m · 높이 2.70m) + 위쪽 반구 */
  var shell = spbDomeShell(BR, GM.door, GM.doorH, 20, baseMat);
  domeG.add(shell);
  /* (?v=121) 화성 돔은 **불투명 패널** 돔이다 — 유튜브 돔 모드에서는 이 껍질을 걷어야
     영상이 벽면·천장으로 비친다(달의 유리 돔과 달리 빛이 통하지 않는다) */
  SPB.domeShell = SPB.domeShell || {};
  SPB.domeShell.mars = shell;
  /* 돔 기초 — 회색 플린스(지면에 단단히 붙은 느낌) — 문 앞은 비운다 */
  var plinth = spbDoorBand(BR + 0.12, BR + 0.3, 0.7, 32,
    new THREE.MeshStandardMaterial({ color: 0x6b6560, roughness: 0.85, metalness: 0.2 }),
    GM.door + 0.12, BR + 0.21);
  plinth.position.y = 0.35;
  domeG.add(plinth);
  /* 저비용 Fresnel 유리 — 패널 위 반사 가장자리 */
  var fGlass = spbDomeShell(BR * 1.008, GM.door, GM.doorH, 20,
    spbFresnelMat(0xffe6c8, 3.6, 0.22, 0.02));
  domeG.add(fGlass);
  var belt = spbDoorTorus(BR * 0.99, 0.22, 40, goldMat,
    2 * Math.asin(spbClamp((GM.door + 0.1) / (BR * 0.99), 0, 0.95)));
  belt.position.y = 0.72;
  domeG.add(belt);
  /* 출입 현관 — 사각 복도(열린 앞면)를 돔 앞으로 내민다 (?v=115 문·복도를 돔에 맞춰 키우다) */
  /* (?v=121) 현관 복도·간판은 한 묶음으로 기억해 둔다 — 유튜브 돔 모드에서는 걷는다
     (3인칭 카메라가 현관 안에 서면 복도 지붕이 화면 위쪽을 가린다) */
  var vestStart = domeG.children.length;
  var vesMat = new THREE.MeshStandardMaterial({ color: 0xc9cfd6, roughness: 0.52, metalness: 0.42,
    side: THREE.DoubleSide });
  if (SPB.env) { vesMat.envMap = SPB.env; vesMat.envMapIntensity = 0.7; }
  [-1, 1].forEach(function (s) {
    var w = new THREE.Mesh(new THREE.BoxGeometry(0.30, GM.doorH, 6.2), vesMat);
    w.position.set(s * 2.62, GM.doorH / 2, BR - 2.9);
    domeG.add(w);
  });
  var vRoof = new THREE.Mesh(new THREE.BoxGeometry(5.54, 0.30, 6.2), vesMat);
  vRoof.position.set(0, GM.doorH + 0.02, BR - 2.9);
  domeG.add(vRoof);
  var vFloor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.08, 6.2),
    new THREE.MeshStandardMaterial({ color: 0x8e8a84, roughness: 0.7, metalness: 0.2 }));
  vFloor.position.set(0, 0.05, BR - 2.9);
  domeG.add(vFloor);
  var vGold = new THREE.Mesh(new THREE.BoxGeometry(5.66, 0.1, 0.1), goldMat);
  vGold.position.set(0, GM.doorH + 0.18, BR - 5.95);
  domeG.add(vGold);
  var vLight = new THREE.PointLight(0xffc79a, 0.85, 13, 2);
  vLight.position.set(0, 2.6, BR - 3.4);
  domeG.add(vLight);
  /* 기지 간판 — 돔 앞면의 금장 명판 */
  var signTex = spbTextTex([
    { text: '독도국제무역 화성 기지', size: 78, color: '#ffe9c4' },
    { text: 'MARS BASE · 미래 AI 실험관 · 장기 아카이브', size: 36, color: '#ffb888', gap: 48 }
  ], { W: 1280, H: 300, bg: '#1b0c06' });
  var sign = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.59),
    new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false, side: THREE.DoubleSide }));
  sign.position.set(0, GM.doorH + 1.35, 8.7);
  domeG.add(sign);
  var signBack = new THREE.Mesh(new THREE.BoxGeometry(6.92, 1.71, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.5, metalness: 0.5 }));
  signBack.position.set(0, GM.doorH + 1.35, 8.61);
  domeG.add(signBack);
  [-1, 1].forEach(function (s2) {
    var arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 0.08), goldMat);
    arm.position.set(s2 * 3.0, GM.doorH + 0.3, 7.6);
    arm.rotation.x = 0.42;
    domeG.add(arm);
  });
  SPB.marsVest = domeG.children.slice(vestStart);
  /* 통신 안테나 · 산소 탱크 — 기지 옆 */
  var statM = new THREE.MeshStandardMaterial({ color: 0xb9bfc7, roughness: 0.4, metalness: 0.75 });
  var tank = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 3.4, 18), statM);
  tank.position.set(15.5, 1.7, 7.6);
  tank.rotation.z = Math.PI / 2;
  domeG.add(tank);
  var mast2 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 9, 8), statM);
  mast2.position.set(-15.6, 4.5, 7.2);
  domeG.add(mast2);
  var dish2 = new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 10, 0, 6.2832, 0, 1.15),
    new THREE.MeshStandardMaterial({ color: 0xf0f2f5, roughness: 0.35, metalness: 0.55, side: THREE.DoubleSide }));
  dish2.position.set(-15.6, 9.0, 7.2);
  dish2.rotation.x = -0.8;
  domeG.add(dish2);
  /* 기지 안 — 바닥·안내 전광판 */
  var bfloor = new THREE.Mesh(new THREE.CircleGeometry(BR - 0.4, 44),
    new THREE.MeshStandardMaterial({ color: 0xb9a89a, roughness: 0.7, metalness: 0.12 }));
  bfloor.rotation.x = -Math.PI / 2;
  bfloor.position.y = 0.05;
  domeG.add(bfloor);
  var board = spbMakeBoard(scene, 0, 4.8, -7.6, 0, 'mars', 7.8);
  SPB.marsBoard = board.mesh;
  /* 기지 안내판 — 시설 안내 */
  var info = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.5),
    new THREE.MeshBasicMaterial({ map: spbTextTex([
      { text: '화성 기지 안내', size: 62, color: '#ffe0b8' },
      { text: '거주 돔 · 태양광 발전 · 탐사 로버', size: 32, color: '#ffb98a', gap: 46 },
      { text: '독도국제무역 매매 정보 연구소', size: 30, color: '#ffd7a8', gap: 40 }
    ], { W: 900, H: 400, bg: '#22100a' }), toneMapped: false }));
  info.position.set(7.2, 3.0, -4.9);
  info.rotation.y = -0.8;
  domeG.add(info);
  var binLight = new THREE.PointLight(0xffbc86, 1.05, 28, 2);
  binLight.position.set(0, 6.6, 1.4);
  domeG.add(binLight);

  /* 🔆 태양광 패널 — InstancedMesh 1장(20기)? 20기 × 2=40드로우콜 → 각 1번으로 */
  var panelMat = new THREE.MeshStandardMaterial({ color: 0x16294a, roughness: 0.22, metalness: 0.7,
    emissive: 0x0a1526, emissiveIntensity: 0.8 });
  if (SPB.env) { panelMat.envMap = SPB.env; panelMat.envMapIntensity = 1.0; }
  var statMat = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.4, metalness: 0.8 });
  var NP = 20;
  var pvMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(3.0, 0.09, 1.9), panelMat, NP);
  var legMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.07, 1.5, 6), statMat, NP);
  var dummy = new THREE.Object3D();
  var idx = 0;
  for (var r = 0; r < 4; r++) {
    for (var c = 0; c < 5; c++) {
      var px = -30 + c * 3.6, pz = -9 + r * 3.2;
      var py = spbMarsH(px, pz);
      dummy.position.set(px, py + 1.5, pz);
      dummy.rotation.set(-0.52, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pvMesh.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(px, py + 0.75, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      legMesh.setMatrixAt(idx, dummy.matrix);
      idx++;
    }
  }
  pvMesh.instanceMatrix.needsUpdate = true;
  legMesh.instanceMatrix.needsUpdate = true;
  scene.add(pvMesh);
  scene.add(legMesh);
  /* 안테나 · 조명탑 */
  var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 12, 8), statMat);
  mast.position.set(12, spbMarsH(12, -9) + 6, -9);
  scene.add(mast);
  var beacon = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xff7a4a, toneMapped: false }));
  beacon.position.set(12, spbMarsH(12, -9) + 12.1, -9);
  scene.add(beacon);
  SPB.beacon = beacon;

  /* 🚩 깃발 */
  spbFlag(scene, -19.5, 12.5, spbTaegeukTex(), 0.3, 'mars');
  spbFlag(scene, -22.5, 16.0, 'logo', 0.3, 'mars');

  /* 🛻 화성 궤도차 3대 — (?v=101) 평소 정차, 방문객이 타고 직접 운전한다 */
  SPB.rovers.mars = spbPlaceRovers(scene, 'mars', [
    { x: 18.5, z: 15.0, h: -1.15 },      /* 동쪽 */
    { x: -18.5, z: 15.5, h: 1.15 },      /* 서쪽 */
    { x: -2.6, z: 37.0, h: 0.15 }        /* 남쪽 — 내려온 자리 뒤 */
  ]);

  /* 귀환 · 직통 포털 */
  spbMakeRing(scene, -7.8, 21.0, 'home', 0xffd88a, '🏠 독도 본점 귀환', 'DOKDO HQ');
  spbMakeRing(scene, 7.8, 21.0, 'other', 0xa9d4ff, '🌙 달 분점 직통', 'LUNA DIRECT');

  var pad = new THREE.Mesh(new THREE.RingGeometry(3.4, 4.0, 44),
    new THREE.MeshBasicMaterial({ color: 0xffe9c4, transparent: true, opacity: 0.20,
      side: THREE.DoubleSide, toneMapped: false }));
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, 0.09, 23.0);
  scene.add(pad);

  /* 🌫️ 날리는 먼지 */
  var N = 260, pos = new Float32Array(N * 3);
  for (var k = 0; k < N; k++) {
    pos[k * 3] = (Math.random() - 0.5) * 120;
    pos[k * 3 + 1] = Math.random() * 22;
    pos[k * 3 + 2] = (Math.random() - 0.5) * 120;
  }
  var pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  var dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffc79a, size: 0.5,
    map: spbDotTex(), transparent: true, opacity: 0.5, depthWrite: false, sizeAttenuation: true }));
  scene.add(dust);
  SPB.dust = { pts: dust, geo: pg };

  /* (?v=107) ① 자원 노드 8개 · ② 기상 관제 콘솔 · 모래폭풍 파티클 · 방어막 구체 */
  try { mrsBuild(scene, domeG); } catch (e) {}

  SPB.scenes.mars = scene;
  SPB.cams.mars = cam;
  SPB.built.mars = true;
}

/* ══════════════════════════════════════════════════════════════════════════
   ⑧ 시간 터널 — 1.78초 워프
   ══════════════════════════════════════════════════════════════════════════ */
function spbBuildWarp() {
  if (SPB.warpScene) return;
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x01020a);
  var cam = new THREE.PerspectiveCamera(82, state.aspect || 1.6, 0.1, 400);
  cam.position.set(0, 0, 0);
  scene.add(new THREE.AmbientLight(0xffffff, 0.2));

  var tex = spbTunnelTex();
  SPB.tunnelTex = tex;
  SPB.tunnels = [];
  var tint = [0x9fe8ff, 0xc6a8ff, 0x7fd0ff];
  for (var i = 0; i < 3; i++) {
    var t = tex.clone();
    t.needsUpdate = true;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2 + i, 3 + i * 2);
    var geo = new THREE.CylinderGeometry(4.4 + i * 1.9, 4.4 + i * 1.9, 240, 40, 1, true);
    var mat = new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, transparent: true,
      opacity: 0.62 - i * 0.14, blending: THREE.AdditiveBlending, depthWrite: false,
      color: tint[i], toneMapped: false, fog: false });
    var mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.set(Math.PI / 2, 0, 0);
    mesh.position.z = -118;
    scene.add(mesh);
    SPB.tunnels.push({ mesh: mesh, mat: mat, tex: t, spin: (i % 2 ? -1 : 1) * (0.25 + i * 0.2) });
  }

  /* 빛나는 에너지 링 — 카메라로 돌진 */
  SPB.warpRings = [];
  for (var r = 0; r < 10; r++) {
    var rr = 3.2 + (r % 3) * 1.4;
    var ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.075 + (r % 2) * 0.05, 6, 40),
      new THREE.MeshBasicMaterial({ color: r % 2 ? 0xd6f4ff : 0x9ad4ff, transparent: true,
        opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
    ring.position.z = -8 - r * 11;
    scene.add(ring);
    SPB.warpRings.push(ring);
  }

  /* 광속 별빛 파티클 */
  var N = 900, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  for (var k = 0; k < N; k++) {
    var a = Math.random() * 6.2832, rad = 1.2 + Math.random() * 7.5;
    pos[k * 3] = Math.cos(a) * rad;
    pos[k * 3 + 1] = Math.sin(a) * rad;
    pos[k * 3 + 2] = -Math.random() * 200;
    var c = 0.65 + Math.random() * 0.35;
    col[k * 3] = c * 0.8; col[k * 3 + 1] = c * 0.95; col[k * 3 + 2] = 1.0;
  }
  var pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  var pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.22, vertexColors: true,
    map: spbDotTex(), transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending,
    depthWrite: false, sizeAttenuation: true }));
  scene.add(pts);
  SPB.warpPts = { pts: pts, geo: pg, arr: pos };

  /* 터널 끝 빛 */
  var glowCv = spbCv(256, 256), g = glowCv.getContext('2d');
  var rg = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  rg.addColorStop(0, 'rgba(255,255,255,1)');
  rg.addColorStop(0.35, 'rgba(190,235,255,.55)');
  rg.addColorStop(1, 'rgba(120,180,255,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
  var glow = new THREE.Mesh(new THREE.PlaneGeometry(26, 26),
    new THREE.MeshBasicMaterial({ map: spbTex(glowCv), transparent: true, opacity: 0.9,
      blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
  glow.position.z = -150;
  scene.add(glow);
  SPB.warpGlow = glow;

  SPB.warpScene = scene;
  SPB.warpCam = cam;
}

/* 광속 파티클용 부드러운 원형 점 */
var SPB_DOT = null;
function spbDotTex() {
  if (SPB_DOT) return SPB_DOT;
  var S = 64, cv = spbCv(S, S), g = cv.getContext('2d');
  var rg = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  rg.addColorStop(0, 'rgba(255,255,255,1)');
  rg.addColorStop(0.35, 'rgba(210,240,255,.85)');
  rg.addColorStop(1, 'rgba(150,210,255,0)');
  g.fillStyle = rg; g.fillRect(0, 0, S, S);
  SPB_DOT = new THREE.CanvasTexture(cv);
  return SPB_DOT;
}

/* 워프 시작 — from(현재 분점 또는 null=본점) → to('moon'|'mars'|null=본점) */
function spbEnter(to) {
  if (SPB.phase === 'warp') return;
  if (SPB.mode === to) return;               /* 이미 그 분점에 있다 */
  var from = SPB.mode;
  spbEnsureDom();
  spbBuildWarp();
  spbEnsure(to);                             /* 첫 진입이면 지금 만든다(플래시가 가린다) */
  spbShowPrompt(false);
  /* (?v=103) 폰 자동재생 정책 — 이 손짓 안에서 우주 음향 컨텍스트를 깨워 둔다 */
  if (typeof SPACE_AUDIO !== 'undefined' && SPACE_AUDIO.prime) SPACE_AUDIO.prime();
  spbSyncSound();
  if (!from) {
    SPB.saved = { yaw: state.yaw, pitch: state.pitch, firstPerson: state.firstPerson };
    document.body.classList.add('in-space');
    if (state.scene) state.scene.visible = false;    /* 본점 오브젝트는 그리지 않는다 */
  }
  SPB.phase = 'warp';
  SPB.warp = { to: to, from: from, t: 0, dur: 1.78, switched: false, landed: false };
  SPB.warpCam.fov = 82;
  SPB.warpCam.aspect = state.aspect || (window.innerWidth / window.innerHeight);
  SPB.warpCam.updateProjectionMatrix();
  spbWhoosh();
}

function spbLeave() { spbEnter(null); }

/* 워프 도착 — 분점 씬(또는 본점)으로 실제 전환 */
function spbArrive(to) {
  /* 🪶 (?v=135) 비행 중에 분점을 옮기거나 떠나면 비행 상태·하늘을 먼저 되돌린다 */
  if (SPB.fly || SPB.flyLanding || SPB.flyFxOn) { try { spbFlyReset(true); } catch (efr) {} }
  /* (?v=115) 분점을 떠나거나 옮기면 돔 스크린·유튜브는 정리한다 */
  if (SPB.dome.on) { try { spbDomeOff(); } catch (ed0) {} }
  if (!to) {                                  /* 🏠 본점 복귀 */
    SPB.mode = null; SPB.phase = 'idle';
    SPB.ride = null; SPB.caller = null;
    if (typeof exchClose === 'function') { try { exchClose(); } catch (e) {} }
    if (SPB.exch) SPB.exch.auto = false;
    /* (?v=107) 화성을 떠나면 폭풍·쉴드·파티클·타이머를 모두 끄고 안개를 되돌린다 */
    if (typeof mrsMarsOff === 'function') { try { mrsMarsOff(); } catch (em0) {} }
    for (var fk in SPB.fig) { try { SPB.fig[fk].group.visible = false; } catch (e0) {} }
    if (SPB.dom.ride) SPB.dom.ride.textContent = '🚗 궤도차 타기';
    document.body.classList.remove('in-space', 'space-moon', 'space-mars', 'spb-flying');
    if (state.scene) state.scene.visible = true;
    if (SPB.saved) { state.yaw = SPB.saved.yaw; state.pitch = SPB.saved.pitch; }
    if (SPB.dom.hud) SPB.dom.hud.classList.remove('show');
    SPB.hint = null; SPB.nearGate = null;
    spbShowPrompt(false);
    toast('🏠 독도 본점에 도착했습니다', 2600);
    return;
  }
  SPB.mode = to;
  if (!SPB.warp) SPB.phase = 'in';      /* 워프 중이면 착륙(t>=dur)에서 in 으로 */
  SPB.ride = null; SPB.caller = null;   /* 행성을 옮기면 다시 걸어서 시작한다 */
  if (SPB.exch) SPB.exch.auto = false;
  for (var fk2 in SPB.fig) { try { SPB.fig[fk2].group.visible = false; } catch (e1) {} }
  if (SPB.dom.ride) SPB.dom.ride.textContent = '🚗 궤도차 타기';
  if (SPB.dom.viewLabel) SPB.dom.viewLabel.textContent = SPB.third ? '1인칭' : '3인칭';
  var sp = SPB.spawn[to];
  SPB.pos.set(sp.x, 0, sp.z);
  SPB.vy = 0;
  SPB.ground = (to === 'moon') ? spbMoonH(sp.x, sp.z) : spbMarsH(sp.x, sp.z);
  SPB.shadowFrames = 0;
  state.yaw = sp.yaw;
  state.pitch = 0.02;
  SPB.bob = 0; SPB.walkPh = 0;
  document.body.classList.add('space-' + to);
  document.body.classList.remove(to === 'moon' ? 'space-mars' : 'space-moon');
  if (SPB.dom.other) SPB.dom.other.textContent = to === 'moon' ? '🔴 화성 분점' : '🌙 달 분점';
  if (SPB.dom.note) {
    /* (?v=103) 단추가 하나 늘어 단추 줄 위쪽은 짧게 — 한 줄로 */
    SPB.dom.note.textContent = to === 'moon'
      ? '화면을 끌어 둘러보세요'
      : '화면을 끌어 둘러보세요 · 돔 안 전광판';
  }
  if (SPB.dom.hud) SPB.dom.hud.classList.add('show');
  SPB.boardAt = 0;
  spbRefreshBoards();
  if (to === 'mars' && typeof mrsMarsOn === 'function') { try { mrsMarsOn(); } catch (em1) {} }
  toast(to === 'moon' ? '🌙 달 분점 도착' : '🔴 화성 분점 도착', 2400);
}

function spbJump() {
  if (!SPB.mode || SPB.phase !== 'in' || SPB.ride) return;
  if (SPB.fly) return;                       /* 🪶 (?v=135) 비행 중 Space 는 상승 키 */
  if (SPB.vy > 0.05) return;
  SPB.vy = (SPB.mode === 'moon') ? 3.25 : 4.3;
}

/* 워프 소리 — 짧은 노이즈 스윕(사용자가 버튼을 누른 직후라 재생 허용) */
function spbWhoosh() {
  try {
    if (state.voiceOn === false) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    SPB.ac = SPB.ac || new AC();
    var ac = SPB.ac;
    if (ac.state === 'suspended') ac.resume();
    var dur = 1.8, t0 = ac.currentTime + 0.02;
    var buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < d.length; i++) {
      var k = i / d.length;
      d[i] = (Math.random() * 2 - 1) * Math.pow(k, 1.5) * (1 - k * 0.2);
    }
    var src = ac.createBufferSource(); src.buffer = buf;
    var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(160, t0);
    bp.frequency.exponentialRampToValueAtTime(2800, t0 + dur * 0.82);
    var gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.12, t0 + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(bp); bp.connect(gain); gain.connect(ac.destination);
    src.start(t0); src.stop(t0 + dur);
  } catch (e) {}
}

/* 워프 글로우 — 도착 직전 화이트·블루 페이드 */
function spbFlashOpacity(t, dur) {
  var v = 0;
  if (t < 0.16) v = t / 0.16 * 0.92;                             /* 시작 — 번쩍 */
  else if (t < 0.44) v = 0.92 * (1 - (t - 0.16) / 0.28);
  else if (t < dur * 0.74) v = 0;
  else if (t < dur * 0.84) v = (t - dur * 0.74) / (dur * 0.10);   /* 도착 직전 — 밝아진다 */
  else v = 1 - (t - dur * 0.84) / (dur * 0.16) * 0.55;            /* 착륙하며 걷힌다 */
  return spbClamp(v, 0, 1);
}

/* ══════════════════════════════════════════════════════════════════════════
   ⑨ 매 프레임 — 분점 렌더 · 이동 · 애니메이션
   ══════════════════════════════════════════════════════════════════════════ */
function spbActive() { return !!SPB.mode || SPB.phase === 'warp'; }

function spbEnsure(kind) {
  if (!kind) return;
  if (kind === 'moon' && !SPB.scenes.moon) spbBuildMoon();
  if (kind === 'mars' && !SPB.scenes.mars) spbBuildMars();
}

function spbFrame(dt) {
  /* ⚡ (?v=179) 탭 숨김 — 분점·워프 업데이트 즉시 정지(마지막 화면 유지) */
  if (typeof POWER !== 'undefined' && POWER && POWER.hidden) return !!(SPB.mode || SPB.phase === 'warp');
  spbFps();
  if (SPB.phase === 'warp') return spbWarpFrame(dt);
  if (!SPB.mode) return false;
  return spbWorldFrame(dt);
}

/* 📉 경량 FPS 가드 — 25fps 아래가 2초 이어지면 픽셀 비율을 한 단계 낮춘다(되돌리지 않음).
   devicePixelRatio 자체가 1 인 기기에서는 아무 일도 일어나지 않는다. */
function spbFps() {
  var now = (window.performance && performance.now) ? performance.now() : Date.now();
  var F = SPB.fps || (SPB.fps = { t0: now, n: 0, low: 0, level: 0 });
  F.n++;
  var dtms = now - F.t0;
  if (dtms < 1000) return;
  var fps = F.n * 1000 / dtms;
  F.t0 = now; F.n = 0;
  if (fps < 25) {
    /* ✨ (?v=155) 독도라이트 사진 미디어파사드 몰입 감상(body.ddl-show-active) 동안에는
       적응형 DPR 저하를 멈춘다 — 초고선명(얼굴이 또렷한) 파사드를 우선한다. ✕ 끝내면 다시 동작. */
    if (document.body && document.body.classList.contains('ddl-show-active')) { F.low = 0; return; }
    F.low++;
    if (F.low >= 2 && F.level < 2 && state.renderer) {
      F.level++; F.low = 0;
      var cap = [1.5, 1.25, 1.0][F.level];
      state.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
    }
  } else F.low = 0;
}

function spbWarpFrame(dt) {
  var W = SPB.warp;
  if (!W) { SPB.phase = SPB.mode ? 'in' : 'idle'; return spbActive() ? spbWorldFrame(dt) : false; }
  W.t += dt;
  var t = W.t, dur = W.dur, k = spbClamp(t / dur, 0, 1);

  /* 도착 전환 — 플래시가 가장 밝은 순간에 씬을 바꾼다 */
  if (!W.switched && t >= dur * 0.84) {
    W.switched = true;
    spbArrive(W.to);
    if (!SPB.mode) {
      /* 🏠 본점 복귀 — 남은 플래시는 CSS 로 걷히고, 다음 프레임부터 본점이 그려진다 */
      if (SPB.dom.fx) {
        SPB.dom.fx.style.transition = 'opacity .5s ease';
        SPB.dom.fx.style.opacity = '0.85';
        setTimeout(function () { SPB.dom.fx.style.opacity = '0'; }, 30);
      }
      SPB.warp = null;
      SPB.phase = 'idle';
      return false;
    }
  }

  var sc = SPB.warpScene, cam = SPB.warpCam;
  cam.aspect = state.aspect || (window.innerWidth / window.innerHeight);
  /* FOV 워프 — 넓게 벌어졌다가 빨려 들어가며 좁아지고, 착륙 직전 다시 넓어진다 */
  var fov = 82 + 26 * Math.sin(Math.PI * Math.min(1, k * 1.25)) - 18 * k;
  if (t > dur * 0.72) fov = 66 + (t / dur - 0.72) * 40;
  cam.fov = spbClamp(fov, 58, 118);
  cam.updateProjectionMatrix();
  cam.rotation.z = Math.sin(t * 5.2) * 0.05 * (1 - k);
  cam.rotation.x = Math.sin(t * 3.1) * 0.02;
  cam.position.set(Math.sin(t * 1.7) * 0.35, Math.cos(t * 2.1) * 0.28, 0);

  var speed = 1.6 + 14 * k * k;
  for (var i = 0; i < SPB.tunnels.length; i++) {
    var T = SPB.tunnels[i];
    T.tex.offset.y -= dt * speed * (0.9 + i * 0.35);
    T.tex.offset.x += dt * 0.16 * T.spin;
    T.mat.opacity = (0.55 - i * 0.13) * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, k * 1.6)));
  }
  for (i = 0; i < SPB.warpRings.length; i++) {
    var ring = SPB.warpRings[i];
    ring.position.z += dt * (18 + 90 * k * k);
    if (ring.position.z > 3) ring.position.z = -118 - Math.random() * 8;
    var dz = -ring.position.z;
    ring.scale.setScalar(spbClamp(1 - dz / 260, 0.25, 1.6));
  }
  var arr = SPB.warpPts.arr;
  var sp = (28 + 210 * k * k) * dt;
  for (i = 0; i < arr.length; i += 3) {
    arr[i + 2] += sp * (1 + (i % 7) * 0.06);
    if (arr[i + 2] > 4) arr[i + 2] -= 204;
  }
  SPB.warpPts.geo.attributes.position.needsUpdate = true;
  SPB.warpGlow.material.opacity = 0.5 + 0.5 * Math.min(1, k * 1.4);

  /* 도착 뒤에는 분점 씬이 보인다(플래시가 덮은 뒤부터) */
  if (W.switched && SPB.mode) {
    spbWorldFrame(dt);
  } else {
    state.renderer.render(sc, cam);
  }
  if (SPB.dom.fx) SPB.dom.fx.style.opacity = spbFlashOpacity(t, dur).toFixed(3);
  if (!W.landed && t >= dur) {
    W.landed = true;
    SPB.warp = null;
    if (SPB.dom.fx) SPB.dom.fx.style.opacity = '0';
    if (SPB.mode) SPB.phase = 'in';
    else { SPB.phase = 'idle'; return false; }
  }
  return true;
}

function spbGroundAt(kind, x, z) {
  return (kind === 'moon') ? spbMoonH(x, z) : spbMarsH(x, z);
}

/* ══════════════════════════════════════════════════════════════════════════
   (?v=101) 시점 전환 · 궤도차 탑승 — "시점이 하나 뿐이 없어" · "궤도차를 탈수가 없어"
   ══════════════════════════════════════════════════════════════════════════ */
function spbRoverList(kind) { return SPB.rovers[kind] || []; }
/* 가장 가까운 궤도차 — 타고 있으면 그 차 */
function spbRoverOf(kind) {
  if (SPB.ride && SPB.ride.kind === kind && SPB.ride.rv) return SPB.ride.rv;
  var list = spbRoverList(kind), best = null, bd = 1e9;
  for (var i = 0; i < list.length; i++) {
    var d = Math.hypot(list[i].g.position.x - SPB.pos.x, list[i].g.position.z - SPB.pos.z);
    if (d < bd) { bd = d; best = list[i]; }
  }
  return best;
}

/* 분점 아바타 — 3인칭에서만 보인다(회장님이면 토끼, 방문자는 로봇) */
function spbFigure(kind) {
  var f = SPB.fig[kind];
  if (f) return f;
  var sc = SPB.scenes[kind];
  if (!sc) return null;
  var isChair = false;
  try { isChair = chairmanRemembered(); } catch (e) {}
  var nm = '';
  try { nm = chatName(); } catch (e) {}
  var fig;
  if (isChair) fig = makeRabbitFigure({ name: nm });
  else if (typeof makeVisitorFigure === 'function' && typeof savedAvatarShape === 'function') fig = makeVisitorFigure(savedAvatarShape(), savedAvatarColor(), nm);   // 🎭 (?v=175) 방문자가 고른 4종 캐릭터·6색
  else fig = makeFigure({ accent: 0x56c8f0, name: nm });
  fig.group.visible = false;
  fig.group.rotation.y = isFinite(SPB.face) ? SPB.face : 0;
  sc.add(fig.group);
  SPB.fig[kind] = fig;
  return fig;
}

/* (?v=104) 내 아바타 표시 상태 — 한 곳에서만 정한다.
   3인칭이면 **걷든 궤도차에 타든** 보이고, 1인칭이면 시야를 가리지 않게 숨긴다.
   (예전에는 spbSetView·spbMount·spbRide·spbFrame 이 각자 ride 를 따로 따져
    "3인칭인데 아바타가 안 보인다"가 생겼다 — 회장님 캐프처 2026-12-13) */
function spbFigureShow(kind) {
  var fig = kind ? SPB.fig[kind] : null;
  if (!fig) return null;
  var on = !!SPB.third;
  if (fig.group.visible !== on) fig.group.visible = on;
  return fig;
}

/* (?v=105) 궤도차 운전석 **착석 자세** — "앉아 있는게 아니라 서있는데"(회장님 2026-12-13)
   · 의자에 앉는 애니메이션(animateSeatedAny: 로봇·토끼 다리 -1.4rad)을 그대로 쓰고
     팔만 운전대를 잡은 듯 앞으로 뻗는다. 매 프레임 덮어쓰므로 걷기 자세로 돌아가지 않는다. */
function spbDrivePose(fig, dt) {
  var p = fig && fig.parts;
  if (!p) return;
  var e = state.elapsed || 0;
  if (typeof animateSeatedAny === 'function') animateSeatedAny(p, dt, e);
  else if (typeof animateFigure === 'function') animateFigure(fig, p, dt, SPB.walkPh * 0.35, 0, e);
  var v = Math.min(1, Math.abs((SPB.ride && SPB.ride.v) || 0) / 4);
  /* 팔 — 운전대를 잡은 듯 앞으로, 달리는 동안에만 아주 작게 흔들린다 */
  p.armL.rotation.x = -1.12 + Math.sin(e * 7.0) * 0.02 * v;
  p.armR.rotation.x = -1.12 + Math.sin(e * 7.0 + 1.6) * 0.02 * v;
  p.armL.rotation.z = -0.30; p.armR.rotation.z = 0.30;
  /* 다리 — 허벅지를 앞으로 접은 착석 자세 */
  p.legL.rotation.x = -1.42; p.legR.rotation.x = -1.42;
  if (p.rig) p.rig.rotation.z = Math.sin(e * 2.4) * 0.018 * v;
}

/* 내릴 때 즉시 걷기 자세로 — 다리·팔·몸통 회전을 0 으로 되돌린다 */
function spbFigureStand(fig) {
  var p = fig && fig.parts;
  if (!p) return;
  if (p.legL) p.legL.rotation.x = 0;
  if (p.legR) p.legR.rotation.x = 0;
  if (p.armL) p.armL.rotation.x = 0;
  if (p.armR) p.armR.rotation.x = 0;
  if (p.rig) { p.rig.position.y = 0; p.rig.rotation.x = 0; p.rig.rotation.z = 0; }
}

/* 1인칭 ↔ 3인칭 */
function spbSetView(third) {
  SPB.third = !!third;
  if (SPB.dom.viewLabel) SPB.dom.viewLabel.textContent = SPB.third ? '1인칭' : '3인칭';
  if (SPB.mode) spbFigureShow(SPB.mode);
  /* (?v=119) 3D 돔 스크린 — 1인칭/3인칭에 따라 자리·크기를 다시 잡는다 */
  if (SPB_YT3D && SPB_YT3D.on) { try { spbYt3dLayout(); spbYt3dTick(); } catch (e0) {} }
  toast(SPB.third ? (SPB.ride ? '3인칭 시점 — 궤도차 위 내 아바타가 보입니다' : '3인칭 시점 — 내 아바타가 보입니다')
                  : '1인칭 시점 — 화면을 끌어 주위를 보세요', 2000);
  return SPB.third;
}

/* 멀리 있는 궤도차를 내 앞까지 몰고 온다 — 짧게 달려오고, 도착하면 탄다 */
function spbCallRover(kind, rv) {
  if (SPB.caller || !rv) return;
  var fx = Math.sin(state.yaw), fz = Math.cos(state.yaw);
  var r = spbMoveTo(kind, rv.g.position.x, rv.g.position.z,
                    SPB.pos.x + fx * 4.2, SPB.pos.z + fz * 4.2);
  SPB.caller = { kind: kind, rv: rv, t: 0, dur: 0.9, fx: rv.g.position.x, fz: rv.g.position.z,
                 tx: r[0], tz: r[1] };
  toast('🚗 궤도차가 이쪽으로 오고 있습니다', 1800);
}
function spbCallerFrame(kind, dt) {
  var C = SPB.caller;
  if (!C || C.kind !== kind) return;
  var rv = C.rv;
  if (!rv) { SPB.caller = null; return; }
  C.t += dt;
  var k = spbClamp(C.t / C.dur, 0, 1), e = k * k * (3 - 2 * k);
  var x = C.fx + (C.tx - C.fx) * e, z = C.fz + (C.tz - C.fz) * e;
  rv.g.position.set(x, spbGroundAt(kind, x, z) + 0.05, z);
  var dx = C.tx - C.fx, dz = C.tz - C.fz;
  if (Math.hypot(dx, dz) > 0.02) rv.g.rotation.y = Math.atan2(dx, dz);
  var ws = rv.g.userData.wheels || [];
  for (var i = 0; i < ws.length; i++) ws[i].rotation.x += dt * 9;
  if (k >= 1) { SPB.caller = null; spbMount(kind, rv); }
}

function spbMount(kind, rv) {
  if (!rv) return;
  SPB.ride = { kind: kind, h: rv.g.rotation.y, v: 0, rv: rv };
  SPB.pos.x = rv.g.position.x; SPB.pos.z = rv.g.position.z;
  SPB.pos.y = 0; SPB.vy = 0;
  SPB.ground = spbGroundAt(kind, SPB.pos.x, SPB.pos.z);
  state.yaw = SPB.ride.h;
  state.pitch = 0.02;
  SPB.bob = 0; SPB.hint = null;
  if (SPB.dom.ride) SPB.dom.ride.textContent = '🚙 궤도차 내리기';
  spbFigureShow(kind);          /* (?v=104) 3인칭이면 운전석에 올라탄 채로 보인다 */
  spbShowPrompt(false);
  toast('🚗 ' + rv.idx + '호 궤도차 탑승 — 조이스틱 앞뒤로 주행 · 좌우로 조향', 3200);
}

/* 🚗 타기/내리기 — 가까이 있으면 그 차에, 멀면 가까운 차를 몰고 오게 한다 */
function spbRide(on) {
  var kind = SPB.mode;
  if (!kind || SPB.phase !== 'in') return false;
  if (on === undefined) on = !SPB.ride;
  if (on && SPB.fly) return false;           /* 🪶 (?v=135) 비행 중에는 먼저 착륙해야 궤도차에 탄다 */
  if (!on) {
    if (!SPB.ride) return false;
    var rv0 = SPB.ride.rv;
    var h = SPB.ride.h, side = h + Math.PI / 2;
    /* 하차 — 로버 옆 1.9m (벽·돔 밖으로 나가지 않게 충돌 계산을 거친다) */
    var bx = rv0 ? rv0.g.position.x : SPB.pos.x, bz = rv0 ? rv0.g.position.z : SPB.pos.z;
    var r = spbMoveTo(kind, bx, bz, bx + Math.sin(side) * 1.9, bz + Math.cos(side) * 1.9);
    SPB.pos.x = r[0]; SPB.pos.z = r[1]; SPB.pos.y = 0; SPB.vy = 0;
    SPB.ground = spbGroundAt(kind, r[0], r[1]);
    /* 내린 자리에 그대로 정차 — 로버는 더 움직이지 않는다 */
    if (rv0) { rv0.g.rotation.y = h; rv0.h = h; }
    SPB.ride = null; SPB.rideRv = rv0; SPB.face = h;
    if (SPB.dom.ride) SPB.dom.ride.textContent = '🚗 궤도차 타기';
    spbFigureShow(kind);
    spbFigureStand(SPB.fig[kind]);       /* (?v=105) 내리면 곷바로 걷기 자세 */
    toast('🚙 궤도차에서 내렸습니다', 1800);
    return true;
  }
  if (SPB.ride) return true;
  var near = spbRoverOf(kind);
  if (!near) return false;
  var d = Math.hypot(near.g.position.x - SPB.pos.x, near.g.position.z - SPB.pos.z);
  if (d > 7.0) { spbCallRover(kind, near); return false; }
  spbMount(kind, near);
  return true;
}

/* ══════════════════════════════════════════════════════════════════════════
   🪶 (?v=135) 자유 우주 비행 — "드넓은 우주 반짝이는 별 저멀리 보이는 화성기지
   위로 두둥실 떠다니는 모험"
   ──────────────────────────────────────────────────────────────────────────
   · HUD `🪶 우주 비행`(#spb-fly) → 이륙 (로버 탑승이면 하차 · 돔 스크린이면 닫기)
     · 초기 상승 임펄스 vy 5.4 · 버튼은 `🛬 착륙하기` 로 바뀐다
   · 비행 중 왼쪽 아래 `⬆️ 상승` · `⬇️ 하강`(누르고 있으면 계속)
     · 키보드 Space·E 상승 / Shift·Q 하강
   · 조이스틱·WASD → 시선 방향(수평 + 시선 피치 일부)으로 관성 유영(낮은 감쇠)
     · 정지 시 Math.sin 호흡 부유 · 고도 0 ~ 110m
   · 고도 5~55m → 0~1 : FogExp2 0.0090→0.0007 · 배경·스카이셰이더 → #040711
     · 별빛(SPB.stars.mars 3겹) opacity 상승 + 개별 반짝임 · 하산 시 원상 복원
   · 3인칭 비행: 몸 앞으로 기울인 우주 유영 자세 + 별가루 트레일(Points 48)
   · 고도 4.5m 이상: 돔 벽·지상 장애물 충돌 건너뜀(돔 위 자유 비행)
     · 4.5m 미만: 기존 spbMoveTo(돔·복도·장애물) 그대로 — 돔 안으로 파고들지 않음
   · `🛬 착륙하기` → 자동 하강 후 착륙 · 하강 중 pos.y ≤ 0.1 → 즉시 착륙
   ══════════════════════════════════════════════════════════════════════════ */
var SPB_FLY = { maxAlt: 110, altLo: 5, altHi: 55, lowCollide: 4.5,
                liftV: 5.4, climbV: 6.6, sinkV: 5.0, landV: -6.5, maxH: 7.6, maxHMoon: 6.6,
                /* 🪶 (?v=136) 이륙 직후 붕 뜨는 시간(초) · 지면 자동착륙 유예(초) · 이륙 순간 최소 고도(m) */
                boostT: 0.32, landGrace: 0.5, pop: 0.35 };

function spbNoteDefault(kind) {
  return kind === 'moon' ? '화면을 끌어 둘러보세요' : '화면을 끌어 둘러보세요 · 돔 안 전광판';
}

/* HUD 단추·상승/하강 바 표시 동기화 */
function spbFlyHudSync() {
  var b = SPB.dom.flyBtn;
  if (b) {
    var txt = SPB.fly ? '🛬 착륙하기' : '🪶 우주 비행';
    if (b.textContent !== txt) b.textContent = txt;
    b.classList.toggle('on', !!SPB.fly);
    b.setAttribute('aria-pressed', SPB.fly ? 'true' : 'false');
    b.title = SPB.fly ? '🛬 착륙하기 — 누르면 부드럽게 내려앉습니다' : '🪶 자유 우주 비행 — 이륙';
  }
  if (SPB.dom.flyCtl) SPB.dom.flyCtl.classList.toggle('show', !!SPB.fly);
  /* 🪶 (?v=136) 비행 중에는 오른쪽 HUD 에서 비행에 필요 없는 단추 5개(돔 스크린·점프·분점 이동·궤도차·독도 본점)를
     숨긴다 — 🔊 소리 · 1인칭/3인칭 · 🛬 착륙하기 3개만 남아 시야가 트인다(CSS body.spb-flying). 착륙하면 원상 복구. */
  if (document.body) document.body.classList.toggle('spb-flying', !!SPB.fly);
}

/* 🪶 (?v=136) 상승·하강 누름 상태를 한 번에 푼다 — 착륙·이탈·이륙 때 .on 고착 방지 */
function spbFlyReleaseHolds() {
  SPB.flyUpHeld = false; SPB.flyDnHeld = false;
  if (SPB.dom.flyUp) SPB.dom.flyUp.classList.remove('on');
  if (SPB.dom.flyDn) SPB.dom.flyDn.classList.remove('on');
}

/* 상승/하강 터치 단추 — 누르고 있으면 계속.
   🪶 (?v=136) 모바일 인앱 브라우저·안드로이드 크롬에서 .on 이 고착되거나 pointerdown 후 해제가 안 되던 것 보강:
     · pointer 이벤트(있으면) + touch/mouse 폴백을 함께 걸고, 상태는 set() 한 곳에서만 바꾼다(중복 호출 무해)
     · pointerup/pointercancel/lostpointercapture 는 물론 window 전역 pointerup·mouseup·touchend, window blur,
       document visibilitychange(hidden) 에서도 해제
     · 캡처 중에는 pointerleave 무시(손가락이 살짝 움직였다고 끊기지 않게) */
function spbFlyHoldBind(btn, dir) {
  if (!btn) return;
  var held = false;
  var set = function (on) {
    on = !!on;
    if (held === on) return;
    held = on;
    if (dir === 'up') SPB.flyUpHeld = on; else SPB.flyDnHeld = on;
    btn.classList.toggle('on', on);
  };
  var pid = null;
  var start = function (e) {
    if (e && e.preventDefault) e.preventDefault();
    if (e && e.pointerId != null) {
      if (pid !== null && pid !== e.pointerId) return;      /* 다른 손가락은 무시 */
      pid = e.pointerId;
      if (btn.setPointerCapture) { try { btn.setPointerCapture(e.pointerId); } catch (x) {} }
    }
    set(true);
  };
  var end = function (e) {
    if (e && e.pointerId != null && pid !== null && e.pointerId !== pid) return;
    pid = null;
    set(false);
  };
  var forceEnd = function () { pid = null; set(false); };

  if (typeof window.PointerEvent !== 'undefined') {
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('lostpointercapture', end);
    btn.addEventListener('pointerleave', function (e) {
      if (e && e.pointerId != null && btn.hasPointerCapture && btn.hasPointerCapture(e.pointerId)) return;
      end(e);
    });
    window.addEventListener('pointerup', end, true);
    window.addEventListener('pointercancel', end, true);
  } else {
    btn.addEventListener('touchstart', start, { passive: false });
    btn.addEventListener('touchend', end);
    btn.addEventListener('touchcancel', end);
    btn.addEventListener('mousedown', start);
    btn.addEventListener('mouseup', end);
    btn.addEventListener('mouseleave', end);
  }
  /* 어느 브라우저에서든 — 터치 종료·창 포커스 이탈·화면 숨김 때 확실히 해제 */
  btn.addEventListener('touchend', end, { passive: true });
  btn.addEventListener('touchcancel', end, { passive: true });
  window.addEventListener('mouseup', end, true);
  window.addEventListener('blur', forceEnd);
  document.addEventListener('visibilitychange', function () { if (document.hidden) forceEnd(); });
  btn.addEventListener('contextmenu', function (e) { if (e.preventDefault) e.preventDefault(); });
  btn.addEventListener('dragstart', function (e) { if (e.preventDefault) e.preventDefault(); });
}

function spbFlyNote(kind, force) {
  var el = SPB.dom.note;
  if (!el) return;
  if (!SPB.fly) {
    var d = spbNoteDefault(kind);
    if (el.textContent !== d) el.textContent = d;
    return;
  }
  var alt = Math.max(0, Math.round(SPB.pos.y));
  var txt = '고도 ' + alt + 'm · 🪶 우주 비행 중';
  if (force || el.textContent !== txt) el.textContent = txt;
}

function spbFlyColInit() {
  if (SPB.flyCol) return SPB.flyCol;
  SPB.flyCol = {
    fogA: new THREE.Color(0xd98a58), fogB: new THREE.Color(0x8a3a1e),
    zenA: new THREE.Color(0x33150a), zenB: new THREE.Color(0x1b0904),
    midA: new THREE.Color(0xa8542a), midB: new THREE.Color(0x6a2916),
    horA: new THREE.Color(0xf0b076), horB: new THREE.Color(0xa9653c),
    bgMars: new THREE.Color(0xd98a58),
    deepFog: new THREE.Color(0x050a14), deepBg: new THREE.Color(0x040711),
    deepZen: new THREE.Color(0x02040a), deepMid: new THREE.Color(0x040711),
    deepHor: new THREE.Color(0x0a1424),
    farA: new THREE.Color(0x9c4a2e), farB: new THREE.Color(0x3a1408),
    tmp: new THREE.Color()
  };
  return SPB.flyCol;
}

/* 고도 연동 하늘 — 화성 대기(안개·배경·스카이셰이더) → 깊은 우주 #040711 · 별빛 밝기 */
function spbFlyApplySky(kind, altK, t) {
  var sc = SPB.scenes[kind];
  if (!sc) return;
  var C = spbFlyColInit();
  if (kind === 'mars') {
    var w = (typeof MRS !== 'undefined' && MRS.wind) ? MRS.wind : 0;
    if (sc.fog) {
      sc.fog.density = (0.0090 + 0.0280 * w) * (1 - altK) + 0.0007 * altK;
      C.tmp.copy(C.fogA).lerp(C.fogB, w);
      sc.fog.color.copy(C.tmp).lerp(C.deepFog, altK);
    }
    if (sc.background && sc.background.isColor) sc.background.copy(C.bgMars).lerp(C.deepBg, altK);
    if (SPB.marsFar && SPB.marsFar.material && SPB.marsFar.material.color) {
      SPB.marsFar.material.color.copy(C.farA).lerp(C.farB, altK);   /* 고상공에서 먼 평원을 붉은 사구 빛으로 */
    }
    if (SPB.marsSkyMat && SPB.marsSkyMat.uniforms) {
      var u = SPB.marsSkyMat.uniforms;
      C.tmp.copy(C.zenA).lerp(C.zenB, w); u.uZenith.value.copy(C.tmp).lerp(C.deepZen, altK);
      C.tmp.copy(C.midA).lerp(C.midB, w); u.uMid.value.copy(C.tmp).lerp(C.deepMid, altK);
      C.tmp.copy(C.horA).lerp(C.horB, w); u.uHorizon.value.copy(C.tmp).lerp(C.deepHor, altK);
    }
  } else if (kind === 'moon' && sc.fog) {
    sc.fog.density = 0.0018 * (1 - altK) + 0.0004 * altK;
  }
  var list = (SPB.stars && SPB.stars[kind]) ? SPB.stars[kind] : [];
  for (var i = 0; i < list.length; i++) {
    var pts = list[i], m = pts.material;
    if (!m) continue;
    var ud = pts.userData || {};
    var baseO = ud.baseOpacity != null ? ud.baseOpacity : 0.85;
    var baseS = ud.baseSize != null ? ud.baseSize : 2.2;
    var tw = 0.90 + 0.10 * Math.sin(t * (1.05 + i * 0.55) + i * 1.9);
    var vis = (kind === 'mars') ? (0.02 + 0.98 * altK) : (1.05 + 0.12 * altK);
    m.opacity = Math.min(1, baseO * vis * tw);
    m.size = baseS * (0.95 + 0.40 * altK) * (0.96 + 0.06 * tw);   /* 고도가 오를수록 별이 더 또렷이 */
  }
}

/* 착륙·이탈·이동 — 하늘·별빛·안개를 원래 대기로 되돌린다 */
function spbFlySkyRestore(kind) {
  var sc = SPB.scenes[kind];
  if (!sc) return;
  if (kind === 'mars') {
    try { if (typeof mrsApplyWind === 'function') mrsApplyWind(); } catch (e) {}
    if (sc.background && sc.background.isColor) sc.background.setHex(0xd98a58);
    if (SPB.marsFar && SPB.marsFar.material && SPB.marsFar.material.color) SPB.marsFar.material.color.setHex(0x9c4a2e);
    var list = (SPB.stars && SPB.stars.mars) ? SPB.stars.mars : [];
    for (var i = 0; i < list.length; i++) {
      var ud = list[i].userData || {};
      list[i].material.opacity = 0;
      list[i].material.size = ud.baseSize != null ? ud.baseSize : 2.2;
    }
  } else if (kind === 'moon') {
    if (sc.fog) sc.fog.density = 0.0018;
    var l2 = (SPB.stars && SPB.stars.moon) ? SPB.stars.moon : [];
    for (var j = 0; j < l2.length; j++) {
      var ud2 = l2[j].userData || {};
      l2[j].material.opacity = ud2.baseOpacity != null ? ud2.baseOpacity : 0.85;
      l2[j].material.size = ud2.baseSize != null ? ud2.baseSize : 2.2;
    }
  }
}

/* 이륙 — 로버 하차 · 돔 스크린 닫기 · 초기 상승 임펄스 */
function spbFlyStart() {
  var kind = SPB.mode;
  if (!kind || SPB.phase !== 'in' || SPB.fly) return false;
  if (SPB.ride) { try { spbRide(false); } catch (e0) {} }
  if (SPB.dome.on) { try { spbDomeClose(); } catch (e1) {} }
  if (SPB.caller) SPB.caller = null;
  spbShowPrompt(false);
  SPB.hint = null;
  SPB.fly = true; SPB.flyLanding = false;
  SPB.flyVx = 0; SPB.flyVz = 0;
  /* 🪶 (?v=136) 누르는 순간 지면에서 붕 뜨도록 — 최소 고도 + 상승 임펄스(+ boostT 동안 상승 유지) */
  SPB.pos.y = Math.max(SPB.pos.y, SPB_FLY.pop);
  SPB.vy = SPB_FLY.liftV;
  SPB.flyStartAt = state.elapsed || 0;
  SPB.face = state.yaw;
  SPB.bob = 0;
  spbFlyReleaseHolds();                    /* 지난 비행의 .on · held 고착 초기화 */
  spbFlyHudSync();
  spbFlyNote(kind, true);
  toast('🪶 자유 우주 비행 — ⬆️ 상승 · ⬇️ 하강 · 조이스틱으로 유영', 3200);
  return true;
}

/* 🛬 착륙하기 — 낮으면 즉시, 높으면 부드럽게 자동 하강 */
function spbFlyRequestLand() {
  if (!SPB.fly) return false;
  if (SPB.pos.y <= 1.2) { spbFlyLand(false); return true; }
  SPB.flyLanding = true;
  spbFlyReleaseHolds();
  toast('🛬 착륙 중…', 1600);
  return true;
}

/* 착륙 완료 — 비행 상태를 내리고 하늘·자세·HUD 를 되돌린다 */
function spbFlyLand(quiet) {
  var kind = SPB.mode;
  var was = SPB.fly || SPB.flyLanding;
  SPB.fly = false; SPB.flyLanding = false;
  SPB.flyVx = 0; SPB.flyVz = 0; SPB.vy = 0;
  SPB.pos.y = 0; SPB.bob = 0;
  SPB.flyAltK = 0; SPB.flyFxOn = false;
  spbFlyReleaseHolds();
  if (kind) {
    SPB.ground = spbGroundAt(kind, SPB.pos.x, SPB.pos.z);
    try { spbFigureStand(SPB.fig[kind]); } catch (e) {}
    try { spbFlySkyRestore(kind); } catch (e2) {}
    spbFlyNote(kind, true);
  }
  if (SPB.flyTrail) SPB.flyTrail.pts.visible = false;
  spbFlyHudSync();
  if (was && !quiet) toast(kind === 'moon' ? '🛬 달 월면에 착륙했습니다' : '🛬 화성 기지에 착륙했습니다', 2200);
  return true;
}

/* 분점 이동·이탈 시 비행 상태 정리 */
function spbFlyReset(silent) {
  var kind = SPB.mode;
  var was = SPB.fly || SPB.flyLanding;
  SPB.fly = false; SPB.flyLanding = false;
  SPB.flyVx = 0; SPB.flyVz = 0; SPB.vy = 0;
  if (SPB.flyTrail) SPB.flyTrail.pts.visible = false;
  if (kind && SPB.flyFxOn) { try { spbFlySkyRestore(kind); } catch (e0) {} }
  SPB.flyFxOn = false; SPB.flyAltK = 0;
  if (kind) { try { spbFigureStand(SPB.fig[kind]); } catch (e1) {} spbFlyNote(kind, true); }
  spbFlyReleaseHolds();
  spbFlyHudSync();                        /* 라벨·상승하강 바·body.spb-flying 모두 지상 상태로 되돌린다 */
  return was;
}

/* 3인칭 비행 자세 — 몸을 앞으로 살짝 기울이고 팔다리를 뻗은 우주 유영 */
function spbFlyPose(fig, dt) {
  var p = fig && fig.parts;
  if (!p || !p.rig) return;
  var t = state.elapsed || 0;
  var s1 = Math.sin(t * 1.15), s2 = Math.sin(t * 0.8 + 0.6), s3 = Math.sin(t * 1.7 + 1.2);
  p.rig.rotation.x = 0.26 + s1 * 0.03;             /* 앞으로 살짝 기울임 */
  p.rig.rotation.z = s2 * 0.055;
  p.rig.rotation.y = Math.sin(t * 0.5) * 0.05;
  p.rig.position.y = Math.sin(t * 1.45) * 0.05;
  if (p.armL) { p.armL.rotation.x = -0.42 + s2 * 0.10; p.armL.rotation.z = -(1.02 + s1 * 0.10); }
  if (p.armR) { p.armR.rotation.x = -0.42 + s3 * 0.10; p.armR.rotation.z = (1.02 + s1 * 0.10); }
  if (p.legL) { p.legL.rotation.x = 0.30 + s1 * 0.10; p.legL.rotation.z = -0.16; }
  if (p.legR) { p.legR.rotation.x = 0.36 - s1 * 0.10; p.legR.rotation.z = 0.16; }
  if (p.head) { p.head.rotation.x = -0.24 + s2 * 0.03; p.head.rotation.y = Math.sin(t * 0.42) * 0.14; p.head.rotation.z = s1 * 0.03; }
  if (fig.kind === 'rabbit') {
    if (p.earL) { p.earL.rotation.x = -0.42 + Math.sin(t * 1.9) * 0.12; p.earL.rotation.z = (p.earL.userData && p.earL.userData.baseZ) || 0; }
    if (p.earR) { p.earR.rotation.x = -0.42 + Math.sin(t * 1.9 + 0.8) * 0.12; p.earR.rotation.z = (p.earR.userData && p.earR.userData.baseZ) || 0; }
  } else {
    if (p.antennaL) p.antennaL.rotation.z = p.antennaL.userData.baseZ + Math.sin(t * 2.1) * 0.12;
    if (p.antennaR) p.antennaR.rotation.z = p.antennaR.userData.baseZ - Math.sin(t * 2.1 + 0.4) * 0.12;
    if (p.lampMat) p.lampMat.emissiveIntensity = 0.96 + Math.sin(t * 2.3) * 0.24;
  }
  /* 🪶 (?v=136) 회장님 제보 "우주비행 누르고 상승 눌렀는데 안 올라가" — 원인:
     토끼(회장님) 파츠에는 눈(eyeL/eyeR/glintL/glintR)이 없는데 로봇용 updateBlink 를 그대로 불러
     매 프레임 TypeError('Cannot read properties of undefined (reading 'scale')')가 났다.
     그 예외가 spbWorldFrame 의 카메라·고도표시·렌더 직전에 터져 화면이 이륙 직전 프레임에 멈춰
     지상 자세 · '고도 0m' 그대로 보였다(실제 pos.y 는 오르고 있었다).
     → 눈 파츠가 있는 로봇만 깜빡임을 돌리고, 혹시 모를 예외도 여기서 막는다. */
  if (fig.kind !== 'rabbit' && typeof updateBlink === 'function' && p.eyeL && p.eyeR && p.glintL && p.glintR) {
    try { updateBlink(p, dt); } catch (eBlink) {}
  }
}

/* ✨ 별가루 트레일 — 아바타 주변·뒤로 가볍게 흩날리는 발광 입자(3인칭 비행 전용) */
function spbFlyTrailBuild(kind) {
  var N = 48;
  var pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  var base = new Float32Array(N * 3), vel = new Float32Array(N * 3);
  var life = new Float32Array(N), maxLife = new Float32Array(N);
  for (var i = 0; i < N; i++) {
    life[i] = -1; maxLife[i] = 1;
    var warm = (i % 3 !== 0);
    base[i * 3] = warm ? 1.0 : 0.72;
    base[i * 3 + 1] = warm ? 0.86 : 0.9;
    base[i * 3 + 2] = warm ? 0.55 : 1.0;
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  var pts = new THREE.Points(geo, new THREE.PointsMaterial({
    size: 0.17, map: spbDotTex(), vertexColors: true, transparent: true, opacity: 0.95,
    depthWrite: false, sizeAttenuation: true, blending: THREE.AdditiveBlending, fog: false
  }));
  pts.frustumCulled = false;
  pts.visible = false;
  var scene = SPB.scenes[kind];
  if (scene) scene.add(pts);
  return { kind: kind, pts: pts, geo: geo, pos: pos, col: col, base: base, vel: vel,
           life: life, maxLife: maxLife, N: N };
}

function spbFlyTrailTick(kind, dt, t) {
  var show = SPB.fly && SPB.third;
  if (!show) {
    if (SPB.flyTrail && SPB.flyTrail.pts.visible) SPB.flyTrail.pts.visible = false;
    return;
  }
  var T = SPB.flyTrail;
  if (!T || T.kind !== kind) T = SPB.flyTrail = spbFlyTrailBuild(kind);
  T.pts.visible = true;
  var ax = SPB.pos.x, ay = SPB.ground + SPB.pos.y, az = SPB.pos.z;
  var fx = Math.sin(SPB.face), fz = Math.cos(SPB.face);
  for (var i = 0; i < T.N; i++) {
    T.life[i] -= dt;
    if (T.life[i] <= 0) {
      /* 아바타 몸통 주변·뒤쪽에서 태어난다 */
      var back = 0.25 + Math.random() * 1.15;
      var side = (Math.random() - 0.5) * 1.15;
      var up = 0.35 + Math.random() * 1.15;
      T.pos[i * 3] = ax - fx * back - fz * side;
      T.pos[i * 3 + 1] = ay + up;
      T.pos[i * 3 + 2] = az - fz * back + fx * side;
      T.vel[i * 3] = (Math.random() - 0.5) * 0.35 - SPB.flyVx * 0.08;
      T.vel[i * 3 + 1] = 0.12 + Math.random() * 0.32;
      T.vel[i * 3 + 2] = (Math.random() - 0.5) * 0.35 - SPB.flyVz * 0.08;
      T.life[i] = T.maxLife[i] = 0.8 + Math.random() * 0.9;
    } else {
      T.pos[i * 3] += T.vel[i * 3] * dt;
      T.pos[i * 3 + 1] += T.vel[i * 3 + 1] * dt;
      T.pos[i * 3 + 2] += T.vel[i * 3 + 2] * dt;
    }
    var k = T.life[i] > 0 ? Math.max(0, T.life[i] / T.maxLife[i]) : 0;
    var tw = 0.55 + 0.45 * Math.sin(t * 5.0 + i * 1.7);
    T.col[i * 3] = T.base[i * 3] * k * tw;
    T.col[i * 3 + 1] = T.base[i * 3 + 1] * k * tw;
    T.col[i * 3 + 2] = T.base[i * 3 + 2] * k * tw;
  }
  T.geo.attributes.position.needsUpdate = true;
  T.geo.attributes.color.needsUpdate = true;
}

/* 매 프레임 — 고도 연동 하늘·별빛·개별 반짝임·HUD 고도·별가루 */
function spbFlyTick(dt, t) {
  var kind = SPB.mode;
  if (!kind) return;
  if (!SPB.fly) {
    if (SPB.flyFxOn) { try { spbFlySkyRestore(kind); } catch (e0) {} SPB.flyFxOn = false; SPB.flyAltK = 0; }
    if (SPB.flyTrail && SPB.flyTrail.pts.visible) SPB.flyTrail.pts.visible = false;
    return;
  }
  var raw = spbClamp((SPB.pos.y - SPB_FLY.altLo) / (SPB_FLY.altHi - SPB_FLY.altLo), 0, 1);
  var altK = raw * raw * (3 - 2 * raw);
  SPB.flyAltK = altK;
  spbFlyApplySky(kind, altK, t);
  SPB.flyFxOn = true;
  var TW = SPB.starTwinkle && SPB.starTwinkle[kind];
  if (TW && TW.pts && TW.pts.geometry && TW.pts.geometry.attributes.color && altK > 0.001) {
    var ca = TW.pts.geometry.attributes.color;
    for (var i = 0; i < TW.n; i++) {
      var kk = 0.55 + 0.45 * Math.sin(t * TW.speed[i] + TW.phase[i]);
      ca.array[i * 3] = TW.base[i * 3] * kk;
      ca.array[i * 3 + 1] = TW.base[i * 3 + 1] * kk;
      ca.array[i * 3 + 2] = TW.base[i * 3 + 2] * kk;
    }
    ca.needsUpdate = true;
  }
  spbFlyNote(kind);
  spbFlyTrailTick(kind, dt, t);
}

/* 검증용 — 조이스틱 입력을 고정 dt 로 n 걸음 돌린다(테스트 접속의 프레임 저하와 무관) */
function spbStep(dt, ix, iz, n) {
  dt = dt || (1 / 60);
  n = n || 1;
  var keepStick = state.stick, keepKeys = state.keys;
  state.stick = { x: ix || 0, y: iz || 0 };
  state.keys = {};
  for (var i = 0; i < n; i++) { try { spbWorldFrame(dt, true); } catch (e) {} }
  state.stick = keepStick; state.keys = keepKeys;
  return { x: SPB.pos.x, z: SPB.pos.z, y: SPB.pos.y };
}

/* 분점 이동 — 본점과 같은 조이스틱·시점 입력을 그대로 쓴다 */
function spbWorldFrame(dt, noRender) {
  var kind = SPB.mode;
  if (!kind) return false;
  var scene = SPB.scenes[kind], cam = SPB.cams[kind];
  if (!scene || !cam) return false;
  /* ⚡ (?v=179) 구역별 절전 — 이 분점(달/화성)이 활성이 아니면(탭 숨김) 업데이트·렌더를 건너뛴다 */
  if (typeof POWER !== 'undefined' && POWER && !POWER[kind === 'moon' ? 'moonBranch' : 'marsBranch'].active) return true;
  if (state.renderer && SPB.shadowFrames < 5) {
    state.renderer.shadowMap.needsUpdate = true;
    SPB.shadowFrames++;
  }
  cam.aspect = state.aspect || (window.innerWidth / window.innerHeight);
  cam.updateProjectionMatrix();

  var k = state.keys || {};
  var ix = 0, iz = 0;
  if (k.w || k.arrowup) iz += 1;
  if (k.s || k.arrowdown) iz -= 1;
  if (k.a || k.arrowleft) ix -= 1;
  if (k.d || k.arrowright) ix += 1;
  if (state.stick) { ix += state.stick.x; iz += state.stick.y; }
  /* 점프 키 — Space (🪶 (?v=135) 비행 중에는 상승 키) */
  if (k[' '] && !SPB.fly) spbJump();

  var len = Math.hypot(ix, iz);
  if (len > 1) { ix /= len; iz /= len; }
  var speed = (kind === 'moon') ? 3.1 : 3.7;
  var sinY = Math.sin(state.yaw), cosY = Math.cos(state.yaw);
  /* 본점과 같은 기준: 앞 = (sin yaw, cos yaw), 오른쪽 = (-cos yaw, sin yaw) */
  var vx = 0, vz = 0, speedReal = 0, moving = false;
  var px0 = SPB.pos.x, pz0 = SPB.pos.z, px = px0, pz = pz0;
  var rideSpeed = 0;

  if (SPB.ride) {
    /* 🚗 탑승 — 로버가 내 몸이 된다. 조이스틱 앞뒤 = 주행, 좌우 = 조향 */
    var RD = SPB.ride;
    var maxV = (kind === 'moon') ? 6.2 : 7.4;
    RD.v += (iz * maxV - RD.v) * Math.min(1, dt * 2.4);
    if (Math.abs(RD.v) < 0.05 && Math.abs(iz) < 0.05) RD.v = 0;
    if (Math.abs(ix) > 0.05) {
      RD.h -= ix * 1.7 * dt * (0.4 + 0.6 * Math.min(1, Math.abs(RD.v) / maxV));
      state.yaw = RD.h;                     /* 조향하면 시선도 차 앞으로 */
    } else if (Math.abs(RD.v) > 0.6) {
      RD.h = state.yaw;                     /* 달리는 중에는 보는 쪽으로 차가 돈다 */
    }
    var nx = px0 + Math.sin(RD.h) * RD.v * dt;
    var nz = pz0 + Math.cos(RD.h) * RD.v * dt;
    var rs = spbMoveTo(kind, px0, pz0, nx, nz);
    px = rs[0]; pz = rs[1];
    var movedD = Math.hypot(px - px0, pz - pz0);
    speedReal = dt > 0.0001 ? movedD / dt : 0;
    rideSpeed = RD.v;
    if (movedD < Math.abs(RD.v) * dt * 0.45) RD.v *= 0.55;   /* 벽·바위에 막히면 선다 */
    SPB.pos.x = px; SPB.pos.z = pz;
    SPB.ground += (spbGroundAt(kind, px, pz) - SPB.ground) * Math.min(1, dt * 12);
    SPB.pos.y = 0; SPB.vy = 0;
    var rvg = RD.rv;
    if (rvg) {
      rvg.g.position.set(px, SPB.ground + 0.05, pz);
      rvg.g.rotation.y = RD.h;
      rvg.h = RD.h;
      var rws = rvg.g.userData.wheels || [];
      for (var rwi = 0; rwi < rws.length; rwi++) rws[rwi].rotation.x += dt * (1.2 + Math.abs(RD.v) * 1.4);
    }
    SPB.walkPh += dt * 5;
    SPB.face = RD.h;
    moving = Math.abs(RD.v) > 0.05;
  } else if (SPB.fly) {
    /* 🪶 (?v=135) 무중력 유영 — 관성 · 시선 방향(수평 + 피치 일부) · 호흡 부유 */
    var upIn = (k[' '] || k.e || SPB.flyUpHeld) ? 1 : 0;
    var dnIn = (k.shift || k.q || SPB.flyDnHeld) ? 1 : 0;
    var vIn = upIn - dnIn;
    if (vIn !== 0) SPB.flyLanding = false;          /* 상승/하강 조작 → 자동 착륙 취소 */
    var flyMax = (kind === 'moon') ? SPB_FLY.maxHMoon : SPB_FLY.maxH;
    var tvx = (sinY * iz - cosY * ix) * flyMax;
    var tvz = (cosY * iz + sinY * ix) * flyMax;
    var hasIn = len > 0.05;
    var react = hasIn ? 1.35 : 0.42;                 /* 놓아도 관성이 남아 미끄러진다 */
    SPB.flyVx += (tvx - SPB.flyVx) * Math.min(1, dt * react);
    SPB.flyVz += (tvz - SPB.flyVz) * Math.min(1, dt * react);
    var glideY = hasIn ? (-Math.sin(state.pitch) * 1.8) : 0;
    var vyT = SPB.flyLanding ? SPB_FLY.landV : (vIn > 0 ? SPB_FLY.climbV : (vIn < 0 ? -SPB_FLY.sinkV : glideY));
    /* 🪶 (?v=136) 이륙 직후 boostT 동안은 누르지 않아도 상승세를 유지 — 지면에서 확실하게 붕 뜬다.
       착륙 중이거나 하강을 누른 때는 적용하지 않는다. */
    var sinceStart = (state.elapsed || 0) - (SPB.flyStartAt || 0);
    if (!SPB.flyLanding && vIn >= 0 && sinceStart < SPB_FLY.boostT && vyT < SPB_FLY.liftV) vyT = SPB_FLY.liftV;
    var vreact = SPB.flyLanding ? 1.6 : (vIn !== 0 ? 3.0 : (sinceStart < SPB_FLY.boostT ? 2.6 : 1.1));
    SPB.vy += (vyT - SPB.vy) * Math.min(1, dt * vreact);

    var nxF = px0 + SPB.flyVx * dt, nzF = pz0 + SPB.flyVz * dt;
    var gF = spbGeo(kind);
    if (SPB.pos.y >= SPB_FLY.lowCollide) {
      /* 상공 — 돔 벽·지상 장애물 건너뛰고 세계 반경(lim)만 지킨다 (돔 위 자유 비행) */
      var dF = Math.hypot(nxF, nzF);
      if (dF > gF.lim) { nxF = nxF / dF * gF.lim; nzF = nzF / dF * gF.lim; }
    } else {
      /* 지면 근처 — 기존 충돌(돔·복도·장애물) 유지: 기지 돔 안으로 파고들지 않는다 */
      var solF = spbMoveTo(kind, px0, pz0, nxF, nzF);
      nxF = solF[0]; nzF = solF[1];
    }
    px = nxF; pz = nzF;
    SPB.pos.x = px; SPB.pos.z = pz;
    speedReal = dt > 0.0001 ? Math.hypot(px - px0, pz - pz0) / dt : 0;
    var hsp = Math.hypot(SPB.flyVx, SPB.flyVz);
    var wantFace = hsp > 0.5 ? Math.atan2(SPB.flyVx, SPB.flyVz) : state.yaw;
    var fDif = ((wantFace - SPB.face + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    SPB.face += fDif * Math.min(1, dt * (hsp > 0.5 ? 6 : 2.2));

    var gFh = spbGroundAt(kind, px, pz);
    SPB.ground += (gFh - SPB.ground) * Math.min(1, dt * 6);
    var yF = SPB.pos.y + SPB.vy * dt;
    if (yF >= SPB_FLY.maxAlt) { yF = SPB_FLY.maxAlt; if (SPB.vy > 0) SPB.vy = 0; }
    if (yF <= 0) { yF = 0; if (SPB.vy < 0) SPB.vy = 0; }
    SPB.pos.y = yF;
    /* 지면(0.1m)까지 내려오면 부드럽게 착륙 — 이륙 직후 landGrace 동안은 붕 뜨는 중이라 건너뛴다 */
    if (SPB.pos.y <= 0.1 && SPB.vy <= 0.05 && sinceStart > SPB_FLY.landGrace) {
      spbFlyLand(false);
    } else {
      var bobF = Math.sin((state.elapsed || 0) * 1.35) * 0.055 + Math.sin((state.elapsed || 0) * 0.7 + 1.1) * 0.02;
      SPB.bob += (bobF - SPB.bob) * Math.min(1, dt * 3.5);
      SPB.walkPh += dt * (hasIn ? 2.6 : 0.9);
      moving = hasIn || hsp > 0.4;
    }
  } else {
    vx = (sinY * iz - cosY * ix) * speed;
    vz = (cosY * iz + sinY * ix) * speed;

    var nx2 = px0 + vx * dt, nz2 = pz0 + vz * dt;

    /* (?v=101) 벽·문·경계 — 문 개구부로만 드나들고, 벽은 따라 미끄러진다(순간이동 없음) */
    var sol = spbMoveTo(kind, px0, pz0, nx2, nz2);
    px = sol[0]; pz = sol[1];
    SPB.pos.x = px; SPB.pos.z = pz;
    speedReal = dt > 0.0001 ? Math.hypot(px - px0, pz - pz0) / dt : 0;
    if (Math.hypot(px - px0, pz - pz0) > 0.0004) SPB.face = Math.atan2(px - px0, pz - pz0);

    /* 걷기·중력 */
    moving = len > 0.12;
    var g = spbGroundAt(kind, px, pz);
    SPB.ground += (g - SPB.ground) * Math.min(1, dt * 12);
    var grav = (kind === 'moon') ? 1.55 : 3.6;
    var y = SPB.pos.y;
    if (y < 0.001 && SPB.vy <= 0) y = 0;
    else {
      SPB.vy -= grav * dt;
      y += SPB.vy * dt;
      if (y <= 0) {
        if (SPB.vy < -3.2 && kind === 'moon') SPB.bob = -0.10;   /* 착지 반동 */
        y = 0; SPB.vy = 0;
      }
    }
    SPB.pos.y = y;
    SPB.walkPh += dt * (moving ? 7.2 : 1.4);
    var bobTarget = moving ? Math.sin(SPB.walkPh * 2) * 0.045 : Math.sin(SPB.walkPh * 0.7) * 0.012;
    SPB.bob += (bobTarget - SPB.bob) * Math.min(1, dt * 8);
  }

  /* 내 아바타 — 3인칭이면 걷든 궤도차에 타든 보인다(1인칭에서는 눈높이 시점 · 시야를 가리지 않게 숨김) */
  var fig = spbFigure(kind);
  if (fig) {
    var showFig = !!SPB.third;
    if (fig.group.visible !== showFig) fig.group.visible = showFig;
    if (showFig) {
      var fPosX, fPosY, fPosZ, fRot = SPB.face, fSpeed = speedReal, fWalk = SPB.walkPh;
      if (SPB.ride && SPB.ride.rv) {
        /* (?v=104→105) 탑승 — 로버 지붕 운전석에 **앉아서** 차와 함께 이동·회전한다 */
        var RG = SPB.ride.rv.g, SH = SPB.ride.h;
        var ssh = Math.sin(SH), sch = Math.cos(SH);
        fPosX = RG.position.x + SPB.seat.x * sch + SPB.seat.z * ssh;
        fPosZ = RG.position.z - SPB.seat.x * ssh + SPB.seat.z * sch;
        fPosY = RG.position.y + (SPB.seatY[fig.kind] || SPB.seatY.robot);
        fRot = SH;
        fSpeed = 0; fWalk = SPB.walkPh * 0.35;
      } else {
        var gy0 = SPB.ground + SPB.pos.y;
        fPosX = px; fPosY = gy0; fPosZ = pz;
      }
      fig.group.position.set(fPosX, fPosY, fPosZ);
      /* (?v=101) 한 번이라도 NaN 이 섮이면 아바타 전체가 화면에서 사라진다 — 반드시 유한값으로 */
      var wantRot = isFinite(fRot) ? fRot : 0;
      var cur = fig.group.rotation.y;
      if (!isFinite(cur)) { cur = wantRot; fig.group.rotation.y = cur; }
      var dif = ((wantRot - cur + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      var nxt = cur + dif * Math.min(1, dt * 10);
      fig.group.rotation.y = isFinite(nxt) ? nxt : wantRot;
      /* (?v=105) 타고 있을 때는 **착석 자세**(의자 앉은 애니메이션과 같은 다리·팔), 걸을 때는 걷기 */
      if (SPB.ride) spbDrivePose(fig, dt);
      else if (SPB.fly) { try { spbFlyPose(fig, dt); } catch (ePose) {} }   /* 🪶 (?v=135→136) 3인칭 우주 유영 자세 — 예외가 나도 렌더가 멈추지 않게 */
      else animateFigure(fig, fig.parts, dt, fWalk, fSpeed, state.elapsed);
    }
  }

  /* 카메라 — 1인칭 눈높이 · 3인칭은 뒤에서 따라간다 */
  var cp = Math.cos(state.pitch), sp2 = Math.sin(state.pitch);
  /* (?v=115) 돔 스크린을 펼칠 때 시선을 천장으로 부드럽게 올린다(사용자가 끌면 그쪽이 우선) */
  if (SPB.panTo) {
    var PT = SPB.panTo;
    PT.t += dt;
    state.pitch += (PT.pitch - state.pitch) * Math.min(1, dt * 3.4);
    if (PT.t > 1.5) SPB.panTo = null;
    cp = Math.cos(state.pitch); sp2 = Math.sin(state.pitch);
  }
  var gy = SPB.ground + SPB.pos.y;
  var eye = gy + (SPB.ride ? 2.22 : 1.62) + (SPB.ride ? 0 : SPB.bob);
  if (!SPB.third) {
    var oy = SPB.ride ? 0.45 : 0;            /* 운전석 — 캡 위에서 본다(태양광 판 넓이 위 확보) */
    var ex = px + Math.sin(state.yaw) * oy, ez = pz + Math.cos(state.yaw) * oy;
    cam.position.set(ex, eye, ez);
    cam.lookAt(ex + Math.sin(state.yaw) * cp * 10, eye - sp2 * 10, ez + Math.cos(state.yaw) * cp * 10);
  } else {
    var d3 = SPB.ride ? 7.4 : (SPB.fly ? 5.6 : 5.0);
    var chh = SPB.ride ? 3.0 : (SPB.fly ? 2.3 : 2.0);
    var cx = px - Math.sin(state.yaw) * cp * d3;
    var cz = pz - Math.cos(state.yaw) * cp * d3;
    var cy = gy + chh + sp2 * d3 * 0.7;
    var gd = spbGeo(kind);
    var ar = Math.hypot(px, pz), cr = Math.hypot(cx, cz);
    /* 돔 안에 있으면 카메라도 돔 안에 머문다(벽 밖으로 빠져나가 벽 너머를 보지 않게) */
    if (!(SPB.fly && SPB.pos.y >= SPB_FLY.lowCollide) &&
        ar < gd.wallR - 0.5 && cr > gd.wallR - 0.45 && !(cz > 0 && Math.abs(cx) < gd.door)) {
      var kk = (gd.wallR - 0.45) / cr;
      cx *= kk; cz *= kk;
    }
    var ceilG = spbGroundAt(kind, cx, cz) + 0.9;
    if (cy < ceilG) cy = ceilG;
    cam.position.set(cx, cy, cz);
    /* (?v=120) 돔 스크린이 켜져 있는 동안에는 고개를 든 만큼 3인칭 카메라도 위를 본다 —
       캐릭터는 화면 아래에 남고 돔 벽면(유튜브 영상·파노라마)이 시야를 채운다. */
    var lookY = gy + (SPB.ride ? 1.3 : 1.2);
    if (SPB.dome.on) lookY += spbClamp(-state.pitch, 0, 0.62) * 6.4;
    cam.lookAt(px, lookY, pz);
  }
  var fovBase = SPB.ride ? 72 : 68;
  cam.fov = fovBase + (SPB.vy > 0.2 ? -1.2 : 0);
  cam.updateProjectionMatrix();

  /* (?v=107) 시추 진동 — 1.5초 동안 카메라가 아주 작게 떨린다(로버에 타고 있으면 차와 함께) */
  if (SPB.shake) {
    var SH = SPB.shake;
    SH.t += dt;
    var shk = 1 - spbClamp(SH.t / SH.dur, 0, 1);
    if (shk <= 0) SPB.shake = null;
    else {
      var amp = SH.amp * shk;
      cam.position.x += Math.sin(SH.t * 61.0) * amp;
      cam.position.y += Math.sin(SH.t * 47.0 + 1.3) * amp * 0.8;
      cam.position.z += Math.cos(SH.t * 53.0) * amp;
    }
  }

  /* 애니메이션 */
  var t = state.elapsed;
  if (SPB.caller) spbCallerFrame(kind, dt);
  if (kind === 'moon') {
    if (SPB.earth) SPB.earth.rotation.y += dt * 0.010;
    if (SPB.earthCloud) SPB.earthCloud.rotation.y += dt * 0.014;
    /* (?v=101) 지구 — 자전(위 두 줄) + 하늘에서 아주 느린 호(0.006 rad/s · 약 17분에 한 바퀴) */
    if (SPB.earthGroup && SPB.earthBase) {
      SPB.earthPhase += dt * 0.006;
      var eph = SPB.earthPhase, eb = SPB.earthBase;
      SPB.earthGroup.position.set(eb.x + Math.sin(eph) * 7.5,
                                  eb.y + Math.sin(eph * 0.6) * 2.4,
                                  eb.z - (1 - Math.cos(eph)) * 7.0);
    }
    /* (?v=101) 궤도차 3대는 평소 그 자리에 정차한다 — 저절로 돌지 않는다 */
  } else {
    if (SPB.phobos) spbSlow(SPB.phobos, dt, 0.004);
    if (SPB.deimos) spbSlow(SPB.deimos, dt, 0.006);
    /* (?v=101) 포보스·데이모스 — 자전 + 하늘에서 아주 느린 이동(0.004 rad/s) */
    if (SPB.phobos && SPB.phobosBase) {
      SPB.skyPhase = (SPB.skyPhase || 0) + dt * 0.004;
      var sph = SPB.skyPhase, pb = SPB.phobosBase, db = SPB.deimosBase;
      SPB.phobos.position.set(pb.x + Math.sin(sph) * 7.0,
                              pb.y + Math.cos(sph * 0.8) * 2.2,
                              pb.z - (1 - Math.cos(sph)) * 6.0);
      if (SPB.deimos && db) {
        SPB.deimos.position.set(db.x + Math.cos(sph * 1.3) * 5.0,
                                db.y + Math.sin(sph * 0.9) * 1.8,
                                db.z + Math.sin(sph) * 4.0);
      }
    }
    if (SPB.beacon) SPB.beacon.material.color.setRGB(1, 0.4 + 0.5 * Math.abs(Math.sin(t * 2.2)), 0.25);
    if (SPB.dust) {
      var arr = SPB.dust.geo.attributes.position.array;
      for (var di = 0; di < arr.length; di += 3) {
        arr[di] += dt * 1.6;
        arr[di + 2] += dt * 0.5;
        if (arr[di] > 60) arr[di] = -60;
        if (arr[di + 2] > 60) arr[di + 2] = -60;
      }
      SPB.dust.geo.attributes.position.needsUpdate = true;
    }
  }
  /* 전광판 — positions.json 최신값으로 다시 그린다(읽기 성공 뒤 한 번 더) */
  if (t - (SPB.boardAt || 0) > 90) {
    SPB.boardAt = t;
    spbRefreshBoards();
  }
  /* 🪙 (?v=105) 거래소 키오스크 — 코인 회전 · 60초마다 블라인드 티저 갱신 */
  if (SPB.exch) {
    if (SPB.exch.coin) SPB.exch.coin.rotation.y = t * 0.9;
    if (SPB.exch.halo) SPB.exch.halo.material.opacity = 0.30 + 0.22 * Math.sin(t * 1.8);
    if (t - (SPB.exch.paintedAt || 0) > 60) spbExchPaint(true);
  }
  /* 포털 링 근접 안내 */
  spbRingHint(kind);

  /* (?v=115) 🌌 돔 스크린 — 빛 고리·45초마다 파노라마 갱신 */
  try { spbDomeTick(dt, t); } catch (ed1) {}

  /* (?v=107) 화성 — 자원 시추 연출 · 모래폭풍(변동성) · 변곡점 방어막 */
  try { mrsTick(dt, t); } catch (e) {}

  /* 🪶 (?v=135) 자유 우주 비행 — 고도 연동 대기·별빛·별가루 트레일·HUD 고도 */
  try { spbFlyTick(dt, t); } catch (ef) {}

  /* 🌐 (?v=119→121) 3D 돔 벽면 유튜브 스크린 — WebGL 카메라와 같은 행렬로 CSS3D 두 장 */
  try { spbYt3dTick(); } catch (e3) {}
  /* (?v=121) 캔버스 투명 상태가 남아 있으면 되돌린다(모드가 꺼졌는데 alpha 0 이면 돔이 비어 보인다) */
  try { spbYt3dGuard(); } catch (e4) {}

  if (!noRender) state.renderer.render(scene, cam);
  return true;
}
function spbSlow(m, dt, s) { if (m) m.rotation.y += dt * s; }

/* positions.json 을 다시 읽어 전광판을 새로 그린다 — 첫 진입 직후에도 실데이터가 뜨게 */
function spbRepaintBoards() {
  for (var i = 0; i < SPB.boards.length; i++) {
    try { SPB.boards[i].paint(); } catch (e) {}
  }
}
function spbRefreshBoards() {
  var done = function () { SPB.boardBusy = false; spbRepaintBoards(); };
  try {
    if (typeof pnlLoad === 'function' && location.protocol !== 'file:') {
      SPB.boardBusy = true;
      var pr = pnlLoad();
      if (pr && pr.then) { pr.then(done, done); return; }
    }
  } catch (e) {}
  SPB.boardBusy = false;
  spbRepaintBoards();
}

function spbRingHint(kind) {
  /* 🪶 (?v=135) 비행 중에는 포털·콘솔·시추 알약을 띄우지 않는다 */
  if (SPB.fly) {
    if (SPB.hint) SPB.hint = null;
    spbShowPrompt(false);
    if (SPB.dom.ride) SPB.dom.ride.classList.remove('near');
    return;
  }
  /* 🚗 가까운 궤도차 — 따로 알약을 띄우지 않고 HUD 의 '타기' 단추를 밝힌다
     (알약과 단추 더미가 겹쳐 보이던 것을 없앤다) */
  var rvn = SPB.ride ? null : spbRoverOf(kind);
  var nearRide = false;
  if (rvn && !SPB.caller) {
    nearRide = Math.hypot(rvn.g.position.x - SPB.pos.x, rvn.g.position.z - SPB.pos.z) < 6.5;
  }
  if (SPB.dom.ride) {
    if (SPB.dom.ride.classList.contains('near') !== nearRide) SPB.dom.ride.classList.toggle('near', nearRide);
  }

  /* 🪙 (?v=105) 달 본부 돔 안 상품 정보 거래소 — 가까이 서면 한 줄 알약, 누르면 열린다.
     처음 1.6m 안으로 바짝 들어서서 판넬을 보고 있으면 한 번만 저절로 열어 준다. */
  var E = SPB.exch;
  if (E && kind === 'moon' && !SPB.ride && !SPB.caller && !document.body.classList.contains('modal-open')) {
    var ed = Math.hypot(E.x - SPB.pos.x, E.z - SPB.pos.z);
    if (ed < 2.9) {
      if (SPB.hint !== 'exchange') {
        SPB.hint = 'exchange';
        spbShowPrompt(true, 'exchange', '🪙 상품 정보 거래소 · 판넬을 눌러 열기', '거래소 열기');
      }
      if (!E.auto && ed < 1.7) {
        var dx = E.x - SPB.pos.x, dz = E.z - SPB.pos.z;
        var dot = (dx * Math.sin(state.yaw) + dz * Math.cos(state.yaw)) / (ed || 1);
        if (dot > 0.55) {
          E.auto = true;
          if (typeof exchOpen === 'function') { try { exchOpen(); } catch (e) {} }
        }
      }
      return;
    }
  }
  if (SPB.hint === 'exchange') SPB.hint = null;

  /* (?v=107) 🔴 화성 — 🛡️ 기상 관제 콘솔 · ⛏️ 자원 노드 알약(궤도차로 몰고 와도 뜼다) */
  if (kind === 'mars' && !SPB.caller && !document.body.classList.contains('modal-open')) {
    var cn = MRS.console;
    if (cn) {
      var cd = Math.hypot(cn.x - SPB.pos.x, cn.z - SPB.pos.z);
      if (cd < 2.9) {
        if (SPB.hint !== 'wx') {
          SPB.hint = 'wx';
          spbShowPrompt(true, 'wx', '🛡️ 기상 관제 · 변곡점 방어막 콘솔', '관제 콘솔 열기');
        }
        return;
      }
    }
    var nn = mrsNearest();
    if (nn && nn.dist <= 4.5) {
      var nid = nn.node.def.id, hk = 'drill:' + nid;
      if (SPB.hint !== hk) {
        SPB.hint = hk;
        SPB.promptNode = nid;
        spbShowPrompt(true, 'drill',
          (nn.node.mined ? '⛏️ ' + nn.node.def.name + ' · 오늘 시추 완료' : '⛏️ ' + nn.node.def.name + ' 포착'),
          nn.node.mined ? '다른 노드 찾기' : '자원 시추하기');
      }
      return;
    }
    if (SPB.hint === 'wx' || (typeof SPB.hint === 'string' && SPB.hint.indexOf('drill:') === 0)) {
      SPB.hint = null;
      spbShowPrompt(false);
    }
  }

  var near = null;
  /* (?v=115) 포털 링 자리 — 넓힌 공간에 맞춰 바꿘다(달 z 19.2 · 화성 z 21.0) */
  var z0 = (kind === 'moon') ? 16.2 : 18.0;
  var z1 = (kind === 'moon') ? 22.4 : 24.2;
  if (!SPB.ride && SPB.pos.z > z0 && SPB.pos.z < z1) {
    if (SPB.pos.x < -3.9 && SPB.pos.x > -12.6) near = 'home';
    else if (SPB.pos.x > 3.9 && SPB.pos.x < 12.6) near = 'other';
  }
  if (near !== SPB.hint) {
    SPB.hint = near;
    if (near === 'home') spbShowPrompt(true, 'home', '🏠 독도 본점으로 귀환');
    else if (near === 'other') spbShowPrompt(true, 'other',
      kind === 'moon' ? '🔴 화성 분점으로 직통' : '🌙 달 분점으로 직통');
    else spbShowPrompt(false);
  }
}

/* ══════════════════════════════════════════════════════════════════════════
   (?v=107) 🔴 화성 기지 신규 콘텐츠 — 1안 + 2안
   ──────────────────────────────────────────────────────────────────────────
   ① 🚗 로버 자원 탐사 & 시추
      · 돔 밖 크레이터·언덕 지형 위에 자원 노드 8개(독도국제무역 취급 품목 세계관)
      · 지형 높이는 **실제 화성 지형 함수 spbMarsH(x,z)** 그대로 — 공중부양·매몰 없음
      · 4.5m 안에 서면 ⛏️ 알약 → 1.5초 시추 연출(카메라·로버 진동 + 붉은 모래 먼지
        + 효과음) → 채굴 완료 팝업(품목별 변곡점 한 줄) + 10 DKD(1일 5회)
      · 시추한 노드는 그날 쿨다운(색감 변경)으로 중복 채굴을 막는다
   ② 🌪️ 모래폭풍(시장 변동성) 생존 & 🛡️ 변곡점 방어막
      · 돔 안 「🛡️ 기상 관제 · 변곡점 방어막 콘솔」 — 출입문·전광판 동선을 가리지 않는 서쪽
      · 🌪️ 모래폭풍 테스트 → FogExp2 짙어짐 + 붉은 모래 파티클 + 상단 경보
      · 🛡️ 방어막 가동 → 돔을 감싸는 푸른 에너지 쉴드가 솟아오르고 폭풍이 잦아든다
        (1일 1회 +15 DKD)
   성능(안드로이드 폰)
     · 파티클은 Points 2장(먼지 폭주·시추 먼지)만 · 재할당 없음 · 드로우콜 증가 최소
     · 분점을 떠나면 폭풍·쉴드·파티클·타이머를 모두 끄고 안개·하늘을 원래 값으로 되돌린다
   ══════════════════════════════════════════════════════════════════════════ */
var MRS = {
  KEY: 'mg_mars_v107_v1',
  built: false, list: [], console: null,
  storm: null, wind: 0, nextAuto: 0,
  shield: null, shieldOn: false, shieldT: 0, shieldFade: 1, shieldMsg: false,
  drill: null, burst: null, swirl: null,
  popTimer: null, wxBound: false, paintedAt: 0,
  col: null
};

/* 자원 노드 — x·z 는 크레이터 림·사구 언덕. 이름은 독도국제무역 취급 품목 세계관 */
var MRS_NODES = [
  { id: 'gold', name: '골드 광맥', x: -30, z: -8, col: 0xffcf4a, glow: 'rgba(255,214,110,.95)',
    insight: '골드 광맥 포착 — 거시 불안 속 바닥 다지기 구간엔 인내가 무기입니다.' },
  { id: 'palladium', name: '팔라듐 광맥', x: 30, z: 44, col: 0xbfe0ff, glow: 'rgba(190,225,255,.95)',
    insight: '팔라듐 정맥 확인 — 수요 사이클의 바닥 신호는 늘 조용히 먼저 옵니다.' },
  { id: 'crude', name: '크루드오일 에너지정', x: -14, z: 52, col: 0xff9a3c, glow: 'rgba(255,168,90,.95)',
    insight: '크루드오일 에너지정 — 공급 뉴스보다 재고 추세가 먼저 방향을 바꿉니다.' },
  { id: 'gas', name: '천연가스 정맥', x: 18, z: 40, col: 0x8fe8d8, glow: 'rgba(150,240,225,.95)',
    insight: '천연가스 정맥 — 계절 수요 정점 뒤 첫 하락은 늘 변동성이 큽니다.' },
  { id: 'aud', name: '호주달러 비콘', x: -46, z: -20, col: 0xffd98a, glow: 'rgba(255,225,150,.95)',
    insight: '호주달러 비콘 — 원자재와 금리차, 두 바늘이 같은 쪽을 가리킬 때 진입합니다.' },
  { id: 'bond', name: '국채 비콘', x: 14, z: -32, col: 0xa8c8ff, glow: 'rgba(170,205,255,.95)',
    insight: '국채 비콘 — 금리 고점 신호는 주가보다 채권이 먼저 알아챕니다.' },
  { id: 'btc', name: '비트코인 코어', x: 44, z: 6, col: 0xffb14a, glow: 'rgba(255,190,90,.95)',
    insight: '비트코인 코어 — 서사보다 유동성 지표가 먼저 움직입니다.' },
  { id: 'cad', name: '캐나다달러 비콘', x: -14, z: -38, col: 0x9fe0b8, glow: 'rgba(165,235,190,.95)',
    insight: '캐나다달러 비콘 — 원유와 함께 움직이되, 엇박자가 나올 때가 기회입니다.' }
];

var MRS_DRILL_MAX = 5, MRS_DRILL_PAY = 10, MRS_SHIELD_PAY = 15;

/* ── 날짜·저장 (한국 시간 하루 기준 · 이 브라우저에만) ───────────────── */
function mrsDay() {
  try { if (typeof trKstDate === 'function') return trKstDate(); } catch (e) {}
  return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
}
function mrsLoad() {
  var today = mrsDay(), o = { day: today, drills: 0, nodes: {}, shieldDay: '' };
  try {
    var d = JSON.parse(localStorage.getItem(MRS.KEY) || '{}');
    if (d && typeof d === 'object') {
      if (d.day === today) {
        o.drills = Math.max(0, Math.floor(+d.drills || 0));
        if (d.nodes && typeof d.nodes === 'object') {
          for (var k in d.nodes) { if (d.nodes[k] === today) o.nodes[k] = today; }
        }
      }
      if (typeof d.shieldDay === 'string') o.shieldDay = d.shieldDay;
    }
  } catch (e) {}
  return o;
}
function mrsSave(o) { try { localStorage.setItem(MRS.KEY, JSON.stringify(o)); } catch (e) {} }
function mrsMinedOn(id) { return mrsLoad().nodes[id] === mrsDay(); }
function mrsShieldGot() { return mrsLoad().shieldDay === mrsDay(); }

/* ══ ① 자원 노드 ═══════════════════════════════════════════════════════ */
function mrsLabelSprite(def) {
  var cv = spbCv(512, 128), g = cv.getContext('2d');
  g.clearRect(0, 0, 512, 128);
  g.fillStyle = 'rgba(24,10,6,.72)';
  g.beginPath();
  if (g.roundRect) g.roundRect(8, 26, 496, 76, 26); else g.rect(8, 26, 496, 76);
  g.fill();
  g.strokeStyle = 'rgba(255,214,150,.55)'; g.lineWidth = 3; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffe6c0'; g.font = spbFont(44, true);
  g.fillText(def.name, 256, 66);
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
  sp.scale.set(1.62, 0.40, 1);
  return sp;
}

function mrsBuildNode(scene, def) {
  var g = new THREE.Group();
  var y = spbMarsH(def.x, def.z);
  g.position.set(def.x, y, def.z);
  g.rotation.y = Math.atan2(def.x, def.z) + 0.6;      /* 기지 쪽을 살짝 향한다 */

  var rockMat = new THREE.MeshStandardMaterial({ color: 0x6b3a24, roughness: 0.96, metalness: 0.04, flatShading: true });
  var base = new THREE.Mesh(new THREE.IcosahedronGeometry(1.02, 0), rockMat);
  base.scale.set(1.18, 0.52, 1.02);
  base.position.y = 0.10;
  g.add(base);
  var lip = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 0), rockMat);
  lip.scale.set(1.1, 0.55, 1.0);
  lip.position.set(0.62, 0.06, 0.34);
  g.add(lip);

  var crMat = new THREE.MeshStandardMaterial({
    color: def.col, emissive: def.col, emissiveIntensity: 0.9,
    roughness: 0.22, metalness: 0.55, flatShading: true
  });
  var crs = [];
  [[0, 0.30, 0, 0.26, 1.05, 0], [0.34, 0.24, 0.16, 0.17, 0.72, 0.28], [-0.30, 0.22, -0.14, 0.15, 0.66, -0.30]]
    .forEach(function (c) {
      var m = new THREE.Mesh(new THREE.ConeGeometry(c[3], c[4], 5), crMat);
      m.position.set(c[0], c[1] + c[4] * 0.5, c[2]);
      m.rotation.set(c[5] * 0.5, c[5], c[5] * 0.4);
      m.userData.hit = { kind: 'spb', act: 'drill', id: def.id };
      m.castShadow = false;
      g.add(m); crs.push(m);
    });
  base.userData.hit = { kind: 'spb', act: 'drill', id: def.id };

  /* 바닥 발광 링 — 지형 위에 눕힌다(높이 0.06) */
  var ringMat = new THREE.MeshBasicMaterial({
    color: def.col, transparent: true, opacity: 0.34, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
  });
  var ring = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.42, 30), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  ring.userData.hit = { kind: 'spb', act: 'drill', id: def.id };
  g.add(ring);

  /* 멀리서도 보이는 기둥 빛 + 머리 위 결정 */
  var beamMat = new THREE.MeshBasicMaterial({
    color: def.col, transparent: true, opacity: 0.13, depthWrite: false,
    blending: THREE.AdditiveBlending, toneMapped: false
  });
  var beam = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.1, 7, 1, true), beamMat);
  beam.position.y = 1.35;
  g.add(beam);
  var beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0),
    new THREE.MeshBasicMaterial({ color: def.col, toneMapped: false }));
  beacon.position.y = 2.45;
  g.add(beacon);

  var label = mrsLabelSprite(def);
  label.position.y = 2.72;
  g.add(label);

  scene.add(g);
  return { def: def, g: g, crMat: crMat, ring: ring, ringMat: ringMat,
           beam: beam, beacon: beacon, label: label, mined: false };
}

/* 쿨다운 표시 — 색감 변경(회색으로 가라앉는다) */
function mrsMinedLook(n, on) {
  if (!n) return;
  n.mined = !!on;
  if (on) {
    n.crMat.color.setHex(n.def.col).lerp(new THREE.Color(0x5a5d64), 0.72);
    n.crMat.emissive.setHex(0x1a1614);
    n.crMat.emissiveIntensity = 0.08;
    n.ringMat.opacity = 0.08;
    n.beam.material.opacity = 0.03;
    n.beacon.visible = false;
    n.label.material.opacity = 0.42;
  } else {
    n.crMat.color.setHex(n.def.col);
    n.crMat.emissive.setHex(n.def.col);
    n.crMat.emissiveIntensity = 0.9;
    n.ringMat.opacity = 0.34;
    n.beam.material.opacity = 0.13;
    n.beacon.visible = true;
    n.label.material.opacity = 1;
  }
  n.label.material.transparent = true;
}
function mrsRefreshMined() {
  for (var i = 0; i < MRS.list.length; i++) mrsMinedLook(MRS.list[i], mrsMinedOn(MRS.list[i].def.id));
}

/* ══ ② 기상 관제 · 변곡점 방어막 콘솔 ═════════════════════════════════ */
function mrsConsoleBuild(domeG) {
  /* (?v=115) 넓힌 기지 안 서쪽 — 전광판·복도 동선을 가리지 않는 자리 */
  var X = -7.3, Z = -4.5;
  var RY = Math.atan2(-X, -Z);                 /* 돔 가운데(출입문 쪽)를 바라본다 */
  var g = new THREE.Group();
  g.position.set(X, 0.05, Z);
  g.rotation.y = RY;
  g.scale.setScalar(1.12);          /* (?v=115) 넓힌 기지에 맞춰 콘솔도 조금 키운다 */

  var dark = new THREE.MeshStandardMaterial({ color: 0x26303c, roughness: 0.44, metalness: 0.72 });
  var steel = new THREE.MeshStandardMaterial({ color: 0xa9b3bf, roughness: 0.34, metalness: 0.86 });
  var cyan = new THREE.MeshStandardMaterial({ color: 0x63d8ff, emissive: 0x1e6f96, emissiveIntensity: 0.75,
    roughness: 0.3, metalness: 0.5 });
  var goldM = new THREE.MeshStandardMaterial({ color: 0xd8b877, roughness: 0.28, metalness: 0.86,
    emissive: 0x3c2d0d, emissiveIntensity: 0.4 });

  var foot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.60, 0.14, 16), dark);
  foot.position.y = 0.07; g.add(foot);
  var post = new THREE.Mesh(new THREE.BoxGeometry(0.30, 1.06, 0.30), steel);
  post.position.y = 0.66; g.add(post);
  var collar = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.1, 0.38), goldM);
  collar.position.y = 1.22; g.add(collar);

  /* 화면 — 살짝 위를 향해 기울인 판넬 */
  var sg = new THREE.Group();
  sg.position.set(0, 1.60, 0.02);
  sg.rotation.x = -0.30;
  g.add(sg);
  var cv = spbCv(512, 320), ctx = cv.getContext('2d');
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  var frame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.70, 0.09), dark);
  frame.userData.hit = { kind: 'spb', act: 'wx' };
  sg.add(frame);
  var scr = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.60),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  scr.position.z = 0.052;
  scr.userData.hit = { kind: 'spb', act: 'wx' };
  sg.add(scr);
  var edge = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.74, 0.03),
    new THREE.MeshBasicMaterial({ color: 0x63d8ff, transparent: true, opacity: 0.28,
      blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  edge.position.z = -0.05;
  sg.add(edge);

  /* 머리 위 명판 */
  var signTex = spbTextTex([
    { text: '🛡️ 기상 관제 · 변곡점 방어막', size: 68, color: '#cdefff' },
    { text: 'WEATHER DESK · INFLECTION SHIELD', size: 30, color: '#8fd8ff', gap: 42 }
  ], { W: 1024, H: 280, bg: '#0b1a26' });
  var sign = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 0.37),
    new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false, side: THREE.DoubleSide }));
  sign.position.set(0, 2.24, 0.01);
  sign.userData.hit = { kind: 'spb', act: 'wx' };
  g.add(sign);
  var signBack = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.42, 0.06), dark);
  signBack.position.set(0, 2.24, -0.04);
  g.add(signBack);

  /* 옆 안내 판 — 무엇을 하는 콘솔인지 한눈에(기둥 앞면에 붙여 화면을 가리지 않는다) */
  var guideTex = spbTextTex([
    { text: '모래폭풍 = 시장 변동성', size: 52, color: '#ffd7a8' },
    { text: '원칙 · 손절선으로 방어', size: 46, color: '#cdefff', gap: 46 },
    { text: '방어막 가동 +15 DKD · 하루 1회', size: 34, color: '#8fd8ff', gap: 42 }
  ], { W: 800, H: 300, bg: '#1a0d08' });
  var guideBack = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.30, 0.03), dark);
  guideBack.position.set(0, 0.94, 0.17);
  g.add(guideBack);
  var guide = new THREE.Mesh(new THREE.PlaneGeometry(0.70, 0.26),
    new THREE.MeshBasicMaterial({ map: guideTex, toneMapped: false, side: THREE.DoubleSide }));
  guide.position.set(0, 0.94, 0.19);
  guide.userData.hit = { kind: 'spb', act: 'wx' };
  g.add(guide);

  /* 상태 표시등 3개 */
  [[-0.16, 0x7dff9a], [0, 0xffc46a], [0.16, 0x63d8ff]].forEach(function (l, i) {
    var d = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8),
      new THREE.MeshBasicMaterial({ color: l[1], toneMapped: false }));
    d.position.set(l[0], 1.34, 0.22);
    if (i === 1) MRS.amber = d;
    g.add(d);
  });
  var glow = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.1),
    new THREE.MeshBasicMaterial({ color: 0x63d8ff, transparent: true, opacity: 0.12,
      blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  glow.position.set(0, 1.62, -0.14);
  sg.add(glow);

  g.userData.hit = { kind: 'spb', act: 'wx' };
  domeG.add(g);

  /* 충돌 — 콘솔을 뚫고 지나가지 않게(돔 안 동선은 그대로) */
  var gd = spbGeo('mars');
  if (!gd.consoleSolid) { gd.solids.push({ x: X, z: Z, r: 0.96 }); gd.consoleSolid = true; }

  MRS.console = { g: g, x: X, z: Z, ry: RY, cv: cv, ctx: ctx, tex: tex, scr: scr, sign: sign };
  mrsPaintConsole(true);
}

/* 콘솔 화면 — 지금 상태(폭풍·방어막·오늘 시추)를 그린다 */
function mrsFit(g, text, maxW, px, bold) {
  var size = px;
  g.font = spbFont(size, bold);
  while (size > 11 && g.measureText(text).width > maxW) { size -= 2; g.font = spbFont(size, bold); }
  return size;
}
function mrsPaintConsole(force) {
  var C = MRS.console;
  if (!C) return;
  var g = C.ctx, W = C.cv.width, H = C.cv.height;
  var d = mrsLoad();
  var stormy = !!MRS.storm && MRS.wind > 0.18;
  var bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, stormy ? '#3a1408' : '#061422');
  bg.addColorStop(1, stormy ? '#5d2209' : '#10283c');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = MRS.shieldOn ? '#9fe8ff' : 'rgba(140,205,255,.55)';
  g.lineWidth = 6; g.strokeRect(9, 9, W - 18, H - 18);
  g.textAlign = 'center';
  var t1 = '기상 관제 · 변곡점 방어막';
  mrsFit(g, t1, W - 84, 34, true);
  g.fillStyle = '#cdefff';
  g.fillText(t1, W / 2, 60);
  g.fillStyle = 'rgba(255,255,255,.60)'; g.font = spbFont(20, false);
  g.fillText('MARS WEATHER DESK', W / 2, 96);

  var st = stormy ? '모래폭풍(변동성) 접근' : '변동성 평온';
  mrsFit(g, st, W - 60, 34, true);
  g.fillStyle = stormy ? '#ffb08a' : '#8ff0c0';
  g.fillText(st, W / 2, 156);
  var sh = MRS.shieldOn ? '에너지 방어막 가동 중' : '방어막 대기';
  mrsFit(g, sh, W - 60, 30, true);
  g.fillStyle = MRS.shieldOn ? '#9fe8ff' : 'rgba(255,255,255,.72)';
  g.fillText(sh, W / 2, 202);
  g.font = spbFont(23, false);
  g.fillStyle = 'rgba(255,255,255,.70)';
  g.fillText('오늘 시추 ' + d.drills + ' / ' + MRS_DRILL_MAX + '회 · 방어막 보상 '
    + (d.shieldDay === mrsDay() ? '완료' : '가능'), W / 2, 246);
  g.fillStyle = 'rgba(160,225,255,.9)'; g.font = spbFont(23, true);
  g.fillText('판넬을 눌러 관제 콘솔 열기', W / 2, 288);

  C.tex.needsUpdate = true;
  MRS.paintedAt = state.elapsed || 0;
}

/* ══ ① 시추 ════════════════════════════════════════════════════════════ */
function mrsNodeById(id) {
  for (var i = 0; i < MRS.list.length; i++) if (MRS.list[i].def.id === id) return MRS.list[i];
  return null;
}
function mrsNearest() {
  var best = null, bd = 1e9;
  for (var i = 0; i < MRS.list.length; i++) {
    var n = MRS.list[i];
    var d = Math.hypot(n.def.x - SPB.pos.x, n.def.z - SPB.pos.z);
    if (d < bd) { bd = d; best = n; }
  }
  return best ? { node: best, dist: bd } : null;
}
function mrsCanDrill(id) {
  var n = mrsNodeById(id);
  if (!n) return 'none';
  if (mrsMinedOn(n.def.id)) return 'mined';
  if (mrsLoad().drills >= MRS_DRILL_MAX) return 'limit';
  return 'ok';
}

function mrsDrill(id) {
  if (SPB.mode !== 'mars' || SPB.phase !== 'in') return false;
  if (MRS.drill) return false;
  var n = mrsNodeById(id);
  if (!n) return false;
  if (Math.hypot(n.def.x - SPB.pos.x, n.def.z - SPB.pos.z) > 5.0) {
    toast('⛏️ 너무 멉니다 — 자원 노드 4.5m 안으로 다가가세요', 2400);
    return false;
  }
  var can = mrsCanDrill(n.def.id);
  if (can === 'mined') { toast('⛏️ 오늘 이미 시추한 노드입니다 — 다른 자원 노드를 찾아보세요', 2800); return false; }
  if (can === 'limit') { toast('⛏️ 오늘 시추 5회를 모두 마쳤습니다 · 내일 다시 채굴할 수 있어요', 3000); return false; }

  MRS.drill = { node: n, t: 0, dur: 1.5, paid: false };
  SPB.shake = { t: 0, dur: 1.55, amp: 0.05 };
  mrsBurstAt(n);
  mrsSfx('drill');
  spbShowPrompt(false);
  SPB.hint = null;
  toast('⛏️ ' + n.def.name + ' 시추 중…', 1300);
  return true;
}

function mrsDrillDone(D) {
  var n = D.node;
  var d = mrsLoad();
  if (d.nodes[n.def.id] !== mrsDay()) {
    d.nodes[n.def.id] = mrsDay();
    d.drills = Math.min(MRS_DRILL_MAX, d.drills + 1);
    mrsSave(d);
  }
  mrsMinedLook(n, true);
  if (typeof dkdReward === 'function') {
    try { dkdReward(MRS_DRILL_PAY, '화성 기지 자원 시추 · ' + n.def.name, true); } catch (e) {}
  }
  var d2 = mrsLoad();
  mrsPop('⛏️ 시추 완료 · ' + n.def.name,
    '<span class="mrs-ins">' + n.def.insight + '</span>' +
    '<span class="mrs-pay">🪙 +' + MRS_DRILL_PAY + ' DKD · 오늘 시추 ' + d2.drills + ' / ' + MRS_DRILL_MAX + '회</span>');
  mrsPaintConsole(true);
  if (MRS.wxOpen) mrsWxRender();
}

/* 시추 먼지 — 노드 자리에서 붉은 모래가 튄다(파티클 1장 재사용) */
function mrsBurstAt(n) {
  var B = MRS.burst;
  if (!B) return;
  var y = spbMarsH(n.def.x, n.def.z);
  B.t = 0; B.on = true;
  B.pts.visible = true;
  var arr = B.arr, vel = B.vel, rnd = Math.random;
  for (var i = 0; i < B.N; i++) {
    var a = rnd() * 6.2832, r = 0.12 + rnd() * 0.42;
    arr[i * 3] = n.def.x + Math.cos(a) * r;
    arr[i * 3 + 1] = y + 0.35 + rnd() * 0.4;
    arr[i * 3 + 2] = n.def.z + Math.sin(a) * r;
    vel[i * 3] = Math.cos(a) * (0.7 + rnd() * 1.5);
    vel[i * 3 + 1] = 1.2 + rnd() * 2.0;
    vel[i * 3 + 2] = Math.sin(a) * (0.7 + rnd() * 1.5);
  }
  B.geo.attributes.position.needsUpdate = true;
  B.pts.material.opacity = 0.9;
}
function mrsBurstTick(dt) {
  var B = MRS.burst;
  if (!B || !B.on) return;
  B.t += dt;
  var k = B.t / 1.6;
  var arr = B.arr, vel = B.vel;
  for (var i = 0; i < B.N; i++) {
    arr[i * 3] += vel[i * 3] * dt;
    arr[i * 3 + 1] += vel[i * 3 + 1] * dt;
    arr[i * 3 + 2] += vel[i * 3 + 2] * dt;
    vel[i * 3 + 1] -= 5.4 * dt;                 /* 화성 중력보다 조금 무겁게 — 금방 가라앉는다 */
    if (arr[i * 3 + 1] < 0.02) { arr[i * 3 + 1] = 0.02; vel[i * 3 + 1] *= -0.18; }
  }
  B.geo.attributes.position.needsUpdate = true;
  B.pts.material.opacity = 0.9 * Math.max(0, 1 - k);
  if (k >= 1) { B.on = false; B.pts.visible = false; }
}

/* ══ ② 모래폭풍 · 방어막 ═══════════════════════════════════════════════ */
function mrsStormStart(auto) {
  if (SPB.mode !== 'mars' || SPB.phase !== 'in') return false;
  if (MRS.storm) return false;
  MRS.storm = { t: 0, dur: 32, shield: false, auto: !!auto };
  mrsSfx('storm');
  toast(auto ? '🌪️ 화성 상공에 시장 변동성 폭풍이 몰려옵니다' : '🌪️ 모래폭풍(변동성) 테스트 — 돔 콘솔에서 방어막을 가동하세요', 3200);
  return true;
}
function mrsStormEnd(byShield) {
  var was = !!MRS.storm;
  MRS.storm = null;
  MRS.nextAuto = (state.elapsed || 0) + 150;
  if (was && !byShield) toast('🌪️ 폭풍이 스스로 지나갔습니다 — 원칙 없는 추격은 손실로 돌아옵니다', 3400);
  mrsPaintConsole(true);
  if (MRS.wxOpen) mrsWxRender();
  return was;
}
function mrsShieldUp() {
  if (SPB.mode !== 'mars' || SPB.phase !== 'in') return false;
  if (MRS.shieldOn && MRS.shieldT < 1.7) return false;
  MRS.shieldOn = true; MRS.shieldT = 0; MRS.shieldFade = 1; MRS.shieldMsg = false;
  MRS.shieldOk = mrsShieldGot() ? 'again' : 'first';
  if (!MRS.storm) {                      /* 폭풍이 없어도 방어막 연출은 보여 준다 */
    MRS.storm = { t: 0, dur: 8, shield: true, auto: true };
    MRS.storm.shield = true;
  }
  MRS.storm.shield = true;
  mrsSfx('shield');
  mrsAlert(false);
  toast('🛡️ 변곡점 방어막 전개 중…', 1600);
  return true;
}
function mrsShieldDone() {
  MRS.shieldMsg = true;
  var first = !mrsShieldGot();
  if (first) {
    var d = mrsLoad(); d.shieldDay = mrsDay(); mrsSave(d);
    if (typeof dkdReward === 'function') {
      try { dkdReward(MRS_SHIELD_PAY, '화성 변곡점 방어막 가동', true); } catch (e) {}
    }
  }
  mrsPop('🛡️ 변곡점 방어막 가동 완료',
    '<span class="mrs-ins">✅ 변곡점 방어막 가동 완료 — 원칙과 손절선으로 변동성을 막아냈습니다!</span>' +
    (first ? '<span class="mrs-pay">🪙 +' + MRS_SHIELD_PAY + ' DKD · 오늘의 방어막 보상</span>'
           : '<span class="mrs-pay">오늘 방어막 보상은 이미 받았습니다 · 내일 다시 받을 수 있어요</span>'));
  mrsPaintConsole(true);
  if (MRS.wxOpen) mrsWxRender();
}

/* 안개·하늘·먼지 — 폭풍 세기 MRS.wind(0~1) 하나로 전부 움직인다 */
function mrsApplyWind() {
  var sc = SPB.scenes.mars;
  var w = MRS.wind;
  if (!MRS.col) {
    MRS.col = {
      fogA: new THREE.Color(0xd98a58), fogB: new THREE.Color(0x8a3a1e),
      zenA: new THREE.Color(0x33150a), zenB: new THREE.Color(0x1b0904),
      midA: new THREE.Color(0xa8542a), midB: new THREE.Color(0x6a2916),
      horA: new THREE.Color(0xf0b076), horB: new THREE.Color(0xa9653c),
      tmp: new THREE.Color()
    };
  }
  var C = MRS.col;
  if (sc && sc.fog) {
    sc.fog.density = 0.0090 + 0.0280 * w;
    sc.fog.color.copy(C.fogA).lerp(C.fogB, w);
  }
  if (SPB.marsSkyMat) {
    var u = SPB.marsSkyMat.uniforms;
    u.uZenith.value.copy(C.zenA).lerp(C.zenB, w);
    u.uMid.value.copy(C.midA).lerp(C.midB, w);
    u.uHorizon.value.copy(C.horA).lerp(C.horB, w);
  }
  if (SPB.marsSun) SPB.marsSun.intensity = 1.28 - 0.66 * w;
  if (SPB.marsFill) SPB.marsFill.intensity = 0.35 - 0.15 * w;
  if (SPB.dust) {
    var dm = SPB.dust.pts.material;
    dm.opacity = 0.5 + 0.42 * w;
    dm.size = 0.5 + 0.22 * w;
  }
}

function mrsSwirlTick(dt) {
  var S = MRS.swirl;
  if (!S) return;
  var on = MRS.wind > 0.02;
  if (S.pts.visible !== on) S.pts.visible = on;
  if (!on) return;
  S.pts.material.opacity = 0.55 * MRS.wind;
  S.pts.material.size = 0.13 + 0.10 * MRS.wind;
  var cam = SPB.cams.mars;
  if (!cam) return;
  var arr = S.arr, cx = cam.position.x, cy = cam.position.y, cz = cam.position.z;
  var sp = (13 + 27 * MRS.wind) * dt;
  for (var i = 0; i < arr.length; i += 3) {
    arr[i] += sp * 1.3;
    arr[i + 1] += Math.sin((arr[i] + arr[i + 2]) * 0.55) * dt * 2.4;
    arr[i + 2] += sp * 0.42;
    if (arr[i] > cx + 19) arr[i] -= 38;
    if (arr[i] < cx - 19) arr[i] += 38;
    if (arr[i + 2] > cz + 19) arr[i + 2] -= 38;
    if (arr[i + 2] < cz - 19) arr[i + 2] += 38;
    if (arr[i + 1] > cy + 11) arr[i + 1] = cy - 2;
    if (arr[i + 1] < cy - 3) arr[i + 1] = cy + 9;
  }
  S.geo.attributes.position.needsUpdate = true;
}

function mrsAlert(on) {
  var el = $('mwxAlert');
  if (!el) return;
  var hide = !(!!on && SPB.mode === 'mars');
  if (el.classList.contains('hidden') !== hide) el.classList.toggle('hidden', hide);
}

/* 화면 UI — 채굴 완료 팝업 */
function mrsPop(title, html) {
  var el = $('mrsPop');
  if (!el) return;
  $('mrs-pop-title').textContent = title;
  $('mrs-pop-body').innerHTML = html;
  el.classList.remove('hidden');
  el.classList.add('show');
  clearTimeout(MRS.popTimer);
  MRS.popTimer = setTimeout(mrsPopHide, 6200);
}
function mrsPopHide() {
  var el = $('mrsPop');
  if (!el) return;
  clearTimeout(MRS.popTimer);
  el.classList.remove('show');
  el.classList.add('hidden');
}

/* ══ 관제 콘솔 모달 ════════════════════════════════════════════════════ */
function mrsWxInit() {
  if (MRS.wxBound) return;
  var close = $('mwx-close');
  if (close) close.addEventListener('click', mrsWxClose);
  var ov = $('marsWx');
  if (ov) ov.addEventListener('click', function (e) {
    if (e.target === ov && performance.now() - state.modalOpenedAt > 400) mrsWxClose();
  });
  var body = $('mwx-body');
  if (body) body.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-mwx]') : null;
    if (!b) return;
    var a = b.getAttribute('data-mwx');
    if (a === 'storm') mrsStormStart(false);
    else if (a === 'shield') mrsShieldUp();
    mrsWxRender();
  });
  MRS.wxBound = true;
}
function mrsWxOpen() {
  mrsWxInit();
  if (!$('marsWx')) return false;
  if (MRS.wxOpen) { mrsWxRender(); return true; }
  MRS.wxOpen = true;
  mrsWxRender();
  showOverlay('marsWx');
  return true;
}
function mrsWxClose() {
  if (!$('marsWx')) return false;
  MRS.wxOpen = false;
  hideOverlay('marsWx');
  return true;
}
function mrsWxRender() {
  var box = $('mwx-body');
  if (!box) return;
  var d = mrsLoad();
  var stormy = !!MRS.storm;
  var stTxt = stormy ? '🌪️ 폭풍 접근' : (MRS.wind > 0.22 ? '🌪️ 폭풍' : '🌤️ 평온');
  var shTxt = MRS.shieldOn ? '🛡️ 가동 중' : '대기';
  var got = d.shieldDay === mrsDay();
  var rows = MRS_NODES.map(function (n) {
    var mined = d.nodes[n.id] === mrsDay();
    return '<li class="' + (mined ? 'done' : '') + '"><span>' + n.name + '</span>' +
      '<b>' + (mined ? '오늘 시추 완료' : '채굴 가능') + '</b></li>';
  }).join('');
  box.innerHTML =
    '<div class="mwx-cards">' +
      '<div class="mwx-card"><span>변동성</span><b>' + stTxt + '</b></div>' +
      '<div class="mwx-card"><span>방어막</span><b>' + shTxt + '</b></div>' +
      '<div class="mwx-card"><span>오늘 시추</span><b>' + d.drills + ' / ' + MRS_DRILL_MAX + '</b></div>' +
    '</div>' +
    '<p class="mwx-note">' + (stormy
      ? '지금 돔 밖은 <b>붉은 모래 폭풍</b>입니다. 방어막을 가동하면 폭풍이 잦아들고 <b>+' + MRS_SHIELD_PAY + ' DKD</b>를 받습니다(하루 1회).'
      : '모래폭풍(변동성)을 불러 방어막을 시험할 수 있습니다. 돔 밖 지형은 그대로입니다.') + '</p>' +
    '<div class="mwx-btns">' +
      '<button type="button" class="mwx-b storm" data-mwx="storm">🌪️ 모래폭풍(변동성) 테스트</button>' +
      '<button type="button" class="mwx-b shield" data-mwx="shield">🛡️ 변곡점 방어막 가동</button>' +
    '</div>' +
    '<div class="mwx-sec">🚗 돔 밖 자원 노드 · 오늘의 채굴</div>' +
    '<ul class="mwx-list">' + rows + '</ul>' +
    (got ? '<p class="mwx-done">✅ 오늘 방어막 보상은 이미 받았습니다 — 내일 다시 받을 수 있어요</p>' : '');
}

/* ══ 짧은 효과음 — 시추·폭풍·방어막(외부 파일 없이 합성) ══════════════ */
function mrsSfx(kind) {
  try {
    if (state.voiceOn === false) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    SPB.ac = SPB.ac || new AC();
    var ac = SPB.ac;
    if (ac.state === 'suspended') ac.resume();
    var t0 = ac.currentTime + 0.02;
    if (kind === 'drill') {
      var dur = 1.5;
      var buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) {
        var k = i / d.length;
        var env = Math.sin(Math.PI * Math.min(1, k * 1.06));
        d[i] = (Math.random() * 2 - 1) * env * (0.45 + 0.55 * Math.abs(Math.sin(i * 0.013)));
      }
      var src = ac.createBufferSource(); src.buffer = buf;
      var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9;
      bp.frequency.setValueAtTime(260, t0);
      bp.frequency.linearRampToValueAtTime(820, t0 + dur * 0.75);
      var gn = ac.createGain(); gn.gain.value = 0.085;
      src.connect(bp); bp.connect(gn); gn.connect(ac.destination);
      src.start(t0); src.stop(t0 + dur);
      var o = ac.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(62, t0);
      o.frequency.linearRampToValueAtTime(41, t0 + dur);
      var og = ac.createGain();
      og.gain.setValueAtTime(0.0001, t0);
      og.gain.linearRampToValueAtTime(0.13, t0 + 0.18);
      og.gain.linearRampToValueAtTime(0.0001, t0 + dur);
      o.connect(og); og.connect(ac.destination); o.start(t0); o.stop(t0 + dur);
      return;
    }
    var dur2 = (kind === 'storm') ? 2.4 : 2.0;
    var b2 = ac.createBuffer(1, Math.floor(ac.sampleRate * dur2), ac.sampleRate);
    var d2 = b2.getChannelData(0);
    for (var j = 0; j < d2.length; j++) {
      var kk = j / d2.length;
      d2[j] = (Math.random() * 2 - 1) * Math.sin(Math.PI * Math.min(1, kk * 1.02)) * 0.9;
    }
    var s2 = ac.createBufferSource(); s2.buffer = b2;
    var f2 = ac.createBiquadFilter(); f2.type = 'bandpass'; f2.Q.value = 1.0;
    if (kind === 'storm') { f2.frequency.setValueAtTime(180, t0); f2.frequency.linearRampToValueAtTime(900, t0 + dur2); }
    else { f2.frequency.setValueAtTime(1100, t0); f2.frequency.linearRampToValueAtTime(2400, t0 + dur2 * 0.6); }
    var g2 = ac.createGain(); g2.gain.value = kind === 'storm' ? 0.10 : 0.07;
    s2.connect(f2); f2.connect(g2); g2.connect(ac.destination);
    s2.start(t0); s2.stop(t0 + dur2);
    if (kind === 'shield') {                 /* 솟아오르는 두 음 — 방어막이 펼쳐진다 */
      [392, 587.33].forEach(function (f, idx) {
        var os = ac.createOscillator(); os.type = 'triangle';
        os.frequency.setValueAtTime(f * 0.75, t0 + idx * 0.18);
        os.frequency.linearRampToValueAtTime(f, t0 + 0.5 + idx * 0.18);
        var gs = ac.createGain();
        gs.gain.setValueAtTime(0.0001, t0 + idx * 0.18);
        gs.gain.linearRampToValueAtTime(0.09, t0 + 0.5 + idx * 0.18);
        gs.gain.linearRampToValueAtTime(0.0001, t0 + 2.0 + idx * 0.18);
        os.connect(gs); gs.connect(ac.destination);
        os.start(t0 + idx * 0.18); os.stop(t0 + 2.1 + idx * 0.18);
      });
    }
  } catch (e) {}
}

/* ══ 매 프레임 (화성에 있는 동안) ═════════════════════════════════════ */
function mrsTick(dt, t) {
  if (SPB.mode !== 'mars') return;

  /* ① 시추 — 1.5초 뒤 채굴 완료 */
  var D = MRS.drill;
  if (D) {
    D.t += dt;
    if (!D.paid && D.t >= D.dur) { D.paid = true; mrsDrillDone(D); }
    if (D.t >= D.dur + 0.35) MRS.drill = null;
  }
  mrsBurstTick(dt);

  /* ② 폭풍 세기·안개 */
  var want = MRS.storm ? 1 : 0;
  if (Math.abs(want - MRS.wind) > 0.002) {
    MRS.wind += (want - MRS.wind) * Math.min(1, dt * (want > MRS.wind ? 0.55 : 0.65));
    mrsApplyWind();
  }
  mrsAlert(MRS.wind > 0.28 && !!MRS.storm);
  mrsSwirlTick(dt);

  /* ③ 방어막 — 서서히 솟아오른다 */
  if (MRS.shieldOn) {
    MRS.shieldT += dt;
    var k = spbClamp(MRS.shieldT / 1.7, 0, 1);
    var e = k * k * (3 - 2 * k);
    if (MRS.storm && MRS.shieldT >= 1.7) mrsStormEnd(true);
    if (MRS.wind < 0.05 && MRS.shieldT > 5) MRS.shieldFade = Math.max(0, MRS.shieldFade - dt * 0.6);
    var F = e * MRS.shieldFade;
    var sh = MRS.shield;
    if (sh) {
      sh.g.visible = F > 0.004;
      var s = 0.22 + 0.78 * e;
      sh.g.scale.set(s, 0.30 + 0.70 * e, s);
      sh.core.material.uniforms.uStr.value = 0.95 * F * (0.94 + 0.06 * Math.sin(t * 2.4));
      sh.core.material.uniforms.uBase.value = 0.16 * F;
      sh.wire.material.opacity = 0.18 * F;
      sh.base.material.opacity = 0.35 * F;
      sh.base.scale.setScalar(0.4 + 0.6 * e);
      sh.g.rotation.y += dt * 0.06;
    }
    if (k >= 1 && !MRS.shieldMsg) mrsShieldDone();
    if (MRS.shieldFade <= 0) { MRS.shieldOn = false; if (sh) sh.g.visible = false; }
  }

  /* ④ 자동 폭풍 — 화성 체류 중 150초마다 (방어막이 없을 때만) */
  if (!MRS.storm && !MRS.shieldOn && MRS.nextAuto && t > MRS.nextAuto) mrsStormStart(true);

  /* ⑤ 콘솔 화면 갱신 */
  if (MRS.console && (t - MRS.paintedAt) > 3) mrsPaintConsole();
  if (MRS.console && MRS.console.sign) {
    var pulse = 0.55 + 0.45 * Math.sin(t * 3.0);
    if (MRS.amber) MRS.amber.material.color.setRGB(1, 0.55 + 0.35 * pulse, 0.25 + 0.2 * pulse);
  }

  /* ⑥ 자원 노드 이름표 — 가까이 서면 사라져 시야를 가리지 않는다 */
  for (var ni = 0; ni < MRS.list.length; ni++) {
    var nd = MRS.list[ni];
    var dd = Math.hypot(nd.def.x - SPB.pos.x, nd.def.z - SPB.pos.z);
    var op = spbClamp((dd - 2.2) / 2.8, 0, 1) * (nd.mined ? 0.45 : 1);
    if (Math.abs(nd.label.material.opacity - op) > 0.02) nd.label.material.opacity = op;
    nd.label.visible = op > 0.03;
    if (nd.beacon.visible) {
      nd.beacon.rotation.y = t * 1.2;
      nd.beacon.position.y = 2.45 + Math.sin(t * 1.6 + ni) * 0.06;
    }
  }
}

/* 화성 도착 — 상태를 새로 세운다 */
function mrsMarsOn() {
  MRS.storm = null;
  MRS.drill = null;
  MRS.wind = 0;
  mrsApplyWind();
  MRS.shieldOn = false; MRS.shieldT = 0; MRS.shieldFade = 1; MRS.shieldMsg = false;
  if (MRS.shield) MRS.shield.g.visible = false;
  if (MRS.swirl) { MRS.swirl.pts.visible = false; MRS.swirl.pts.material.opacity = 0; }
  if (MRS.burst) { MRS.burst.on = false; MRS.burst.pts.visible = false; }
  SPB.shake = null;
  MRS.nextAuto = (state.elapsed || 0) + 150;
  mrsRefreshMined();
  mrsAlert(false);
  mrsPopHide();
  mrsPaintConsole(true);
  if (MRS.wxOpen) mrsWxRender();
}

/* 화성을 떠날 때 — 파티클·타이머·안개를 모두 원래대로 되돌린다 */
function mrsMarsOff() {
  MRS.storm = null;
  MRS.drill = null;
  MRS.wind = 0;
  MRS.nextAuto = 0;
  MRS.shieldOn = false; MRS.shieldT = 0; MRS.shieldFade = 1; MRS.shieldMsg = false;
  if (MRS.shield) MRS.shield.g.visible = false;
  if (MRS.swirl) { MRS.swirl.pts.visible = false; MRS.swirl.pts.material.opacity = 0; }
  if (MRS.burst) { MRS.burst.on = false; MRS.burst.pts.visible = false; }
  SPB.shake = null;
  mrsApplyWind();
  mrsAlert(false);
  mrsPopHide();
  mrsWxClose();
}

/* 씬을 지을 때 한 번 — 노드·콘솔·파티클·쉴드 */
function mrsBuild(scene, domeG) {
  if (MRS.built) return;
  MRS.built = true;
  var i;
  for (i = 0; i < MRS_NODES.length; i++) MRS.list.push(mrsBuildNode(scene, MRS_NODES[i]));
  mrsConsoleBuild(domeG);

  /* 시추 먼지 — 150점 1장 재사용(매번 새로 만들지 않는다). 모래알 크기로 작게 */
  var BN = 150;
  var arr = new Float32Array(BN * 3), vel = new Float32Array(BN * 3);
  var bgeo = new THREE.BufferGeometry();
  bgeo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  var bpts = new THREE.Points(bgeo, new THREE.PointsMaterial({
    color: 0xff8a52, size: 0.085, map: spbDotTex(), transparent: true,
    opacity: 0, depthWrite: false, sizeAttenuation: true
  }));
  bpts.visible = false;
  scene.add(bpts);
  MRS.burst = { pts: bpts, geo: bgeo, arr: arr, vel: vel, N: BN, t: 0, on: false };

  /* 모래폭풍 회오리 — 카메라를 따라다니는 저부하 점 1장 */
  var SN = 200;
  var sarr = new Float32Array(SN * 3);
  for (i = 0; i < SN; i++) {
    sarr[i * 3] = (Math.random() - 0.5) * 40;
    sarr[i * 3 + 1] = Math.random() * 12;
    sarr[i * 3 + 2] = (Math.random() - 0.5) * 40;
  }
  var sgeo = new THREE.BufferGeometry();
  sgeo.setAttribute('position', new THREE.BufferAttribute(sarr, 3));
  var spts = new THREE.Points(sgeo, new THREE.PointsMaterial({
    color: 0xffa063, size: 0.55, map: spbDotTex(), transparent: true,
    opacity: 0, depthWrite: false, sizeAttenuation: true
  }));
  spts.visible = false;
  scene.add(spts);
  MRS.swirl = { pts: spts, geo: sgeo, arr: sarr, N: SN };

  /* 🛡️ 에너지 방어막 구체 — 돔을 감싼다(보일 때만 그린다) (?v=115 돔 반경에 맞춰 같이 커진다) */
  var SHR = spbR('mars') + 0.75;
  var shG = new THREE.Group();
  var coreMat = spbFresnelMat(0x6fd0ff, 1.9, 0.95, 0.16);
  coreMat.depthWrite = false;
  var core = new THREE.Mesh(new THREE.SphereGeometry(SHR, 28, 18), coreMat);
  shG.add(core);
  var wire = new THREE.Mesh(new THREE.IcosahedronGeometry(SHR + 0.07, 2),
    new THREE.MeshBasicMaterial({ color: 0x9fe8ff, wireframe: true, transparent: true, opacity: 0,
      depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }));
  shG.add(wire);
  var baseRing = new THREE.Mesh(new THREE.RingGeometry(SHR - 0.75, SHR + 0.45, 48),
    new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = 0.08;
  shG.add(baseRing);
  shG.visible = false;
  scene.add(shG);
  MRS.shield = { g: shG, core: core, wire: wire, base: baseRing };

  mrsRefreshMined();
  mrsApplyWind();
}

/* 검증용 상태 */
function mrsInfo() {
  var d = mrsLoad();
  var out = {
    day: d.day, drills: d.drills, max: MRS_DRILL_MAX, pay: MRS_DRILL_PAY,
    shieldPay: MRS_SHIELD_PAY, shieldGot: d.shieldDay === d.day,
    nodes: MRS.list.map(function (n) {
      var o = { id: n.def.id, name: n.def.name, x: n.def.x, z: n.def.z,
                y: +n.g.position.y.toFixed(3), terrain: +spbMarsH(n.def.x, n.def.z).toFixed(3),
                mined: mrsMinedOn(n.def.id), col: '#' + n.crMat.color.getHexString(),
                labelOp: +n.label.material.opacity.toFixed(2),
                dist: +Math.hypot(n.def.x - SPB.pos.x, n.def.z - SPB.pos.z).toFixed(2) };
      var cam = SPB.cams.mars;
      if (cam) {
        var p = new THREE.Vector3(n.def.x, n.g.position.y + 0.55, n.def.z);
        var v = p.clone().project(cam);
        o.sx = +((v.x * 0.5 + 0.5) * 100).toFixed(1);
        o.sy = +((-v.y * 0.5 + 0.5) * 100).toFixed(1);
        o.front = v.z < 1;
      }
      return o;
    }),
    storm: MRS.storm ? { on: true, t: +MRS.storm.t.toFixed(2), shield: !!MRS.storm.shield, auto: !!MRS.storm.auto } : { on: false },
    wind: +MRS.wind.toFixed(3),
    fog: SPB.scenes.mars && SPB.scenes.mars.fog ? +SPB.scenes.mars.fog.density.toFixed(4) : null,
    fogHex: SPB.scenes.mars && SPB.scenes.mars.fog ? '#' + SPB.scenes.mars.fog.color.getHexString() : null,
    sun: SPB.marsSun ? +SPB.marsSun.intensity.toFixed(3) : null,
    shieldOn: MRS.shieldOn, shieldT: +MRS.shieldT.toFixed(2),
    shieldVisible: !!(MRS.shield && MRS.shield.g.visible),
    shieldStr: MRS.shield ? +MRS.shield.core.material.uniforms.uStr.value.toFixed(3) : null,
    drill: MRS.drill ? { id: MRS.drill.node.def.id, t: +MRS.drill.t.toFixed(2) } : null,
    burst: !!(MRS.burst && MRS.burst.on),
    swirl: !!(MRS.swirl && MRS.swirl.pts.visible),
    alert: !!($('mwxAlert') && !$('mwxAlert').classList.contains('hidden')),
    pop: !!($('mrsPop') && !$('mrsPop').classList.contains('hidden')),
    popText: $('mrsPop') ? ($('mrs-pop-title').textContent + ' | ' + $('mrs-pop-body').textContent) : '',
    wxOpen: MRS.wxOpen,
    console: MRS.console ? (function () {
      var p = new THREE.Vector3();
      MRS.console.scr.getWorldPosition(p);
      var cam = SPB.cams.mars, sx = null, sy = null, front = null;
      if (cam) {
        var v = p.clone().project(cam);
        sx = +((v.x * 0.5 + 0.5) * 100).toFixed(1);
        sy = +((-v.y * 0.5 + 0.5) * 100).toFixed(1);
        front = v.z < 1;
      }
      return { built: true, x: MRS.console.x, z: MRS.console.z, ry: +MRS.console.ry.toFixed(3),
               wx: +p.x.toFixed(2), wy: +p.y.toFixed(2), wz: +p.z.toFixed(2),
               sx: sx, sy: sy, front: front,
               dist: +Math.hypot(MRS.console.x - SPB.pos.x, MRS.console.z - SPB.pos.z).toFixed(2) };
    })() : null,
    dkd: (typeof dkdLoad === 'function') ? (dkdLoad(), DKD.balance) : null,
    ledger: (typeof dkdLoad === 'function') ? (dkdLoad(), DKD.log.slice(0, 6).map(function (r) {
      return { why: r.why, amt: r.amt };
    })) : []
  };
  return out;
}

/* ══════════════════════════════════════════════════════════════════════════
   ⑩ 바깥과 연결되는 입구들 (index.template.html 이 부른다)
   ══════════════════════════════════════════════════════════════════════════ */
function spbInit() {
  try {
    spbEnsureDom();
    spbBuildGate();
    spbMainRealism();
    setTimeout(function () { spbChipInstall(); }, 2600);
    setTimeout(function () { spbPreload(); }, 25000);   /* 첫 대화·관람을 방해하지 않는 시각에 미리 만든다 */
  } catch (e) {}
}

function spbPreload() {
  if (SPB.built.moon && SPB.built.mars) return;
  if (SPB.preloading) return;
  SPB.preloading = true;
  setTimeout(function () {
    try { spbEnsure('moon'); } catch (e) {}
    setTimeout(function () {
      try { spbEnsure('mars'); } catch (e) {}
      SPB.preloading = false;
    }, 380);
  }, 60);
}

/* 본점 프레임에서 포털 근접·회전만 담당 */
function spbMainTick() {
  if (SPB.mode || SPB.phase === 'warp') return;
  var t = state.elapsed;
  if (!SPB.chipAt || t - SPB.chipAt > 4) { SPB.chipAt = t; spbChipInstall(); }
  /* ⚡ (?v=179) 해변 데크 구역 밖 — 포털 회전·궤도·근접 안내 연출 정지 */
  if (typeof POWER !== 'undefined' && POWER && !POWER.beachDeck.active) return;
  if (SPB.swirl) SPB.swirl.offset.x = (SPB.swirl.offset.x + 0.0016) % 1;
  if (SPB.gateRing) SPB.gateRing.material.opacity = 0.6 + 0.3 * Math.sin(t * 2.2);
  if (SPB.gateDisc) SPB.gateDisc.rotation.z = t * 0.35;
  if (SPB.orbiters) {
    for (var i = 0; i < SPB.orbiters.length; i++) {
      var o = SPB.orbiters[i], a = t * 0.5 + i * Math.PI;
      o.position.y = 7.5 + Math.sin(a * 1.6) * 0.12;
      o.position.x = (i ? 2.6 : -2.6) + Math.sin(a) * 0.18;
    }
  }
  /* 포털 근접 안내 */
  var a2 = state.avatar && state.avatar.position;
  if (!a2) return;
  var d = Math.hypot(a2.x - SPB.gate.x, a2.z - SPB.gate.z);
  var near = d < 8.2 && state.floor === 1 && !document.body.classList.contains('modal-open');
  if (near !== SPB.nearGate) {
    SPB.nearGate = near;
    spbShowPrompt(near);
    if (near) { spbPreload(); toast('🚀 우주 포털 — 🌙 달 분점 · 🔴 화성 분점', 2600); }
  }
  if (near && d < 14) spbPreload();
}

/* ══════════════════════════════════════════════════════════════════════════
   🌌 (?v=115) 돔 스크린 — 🛰 우주 브리핑 파노라마 ↔ 🎬 유튜브 돔 시어터
   ──────────────────────────────────────────────────────────────────────────
   회장님 지시(2026-12-15)
     · "돔 화면에 유튜브 도 불러 올수 있게 해 음성도 들을수 있도록 하고
        공간을 좀더 확장 시켜"
   구성
     ① 3D 반구 돔 스크린 — 유리 돔 안쪽에 곡면 스크린 + 금장 테두리(달·화성 각각 하나)
        · 기본 화면 = 🛰 우주 브리핑 파노라마(CanvasTexture · 매매 중인 상품 · 뉴스 · 고지)
        · 분점 HUD 「🌌 돔 스크린」 단추로 켜고 끈다 — 켜면 시선이 천장으로 살짝 올라간다
     ② 🎬 유튜브 돔 시어터 — 실제 YouTube 플레이어가 사는 큰 돔 창
        · Three.js 캔버스는 다른 사이트 iframe 의 픽셀을 담을 수 없다 → 영상·음성은
          진짜 플레이어로 재생한다(안드로이드 크롬에서 가장 안정적인 방식)
        · @재롱둥이-r4y 최신 쇼츠를 목록에서 한 번에 고르거나, 주소·영상 ID 를 붙여넣는다
        · 음성 — 누른 손짓 안에서 unMute · setVolume(100) · playVideo 를 보낸다(자동재생 정책)
        · 재생 중에는 분점 우주 음향을 15%로 낮춘다(소리가 겹치지 않게)
   성능(안드로이드 폰)
     · 돔 스크린은 분점마다 캔버스 1장 + 반구 1장 · 필요할 때만 만든다
     · 파노라마는 45초에 한 번만 다시 그린다
   ══════════════════════════════════════════════════════════════════════════ */
var SPB_YT = {
  /* (?v=121) 화면 두 장 — frames[0] = 소리 나는 화면(왼쪽) · frames[1] = 항상 무음(오른쪽)
     frame 은 예전 코드와의 호환용(frames[0]) */
  frames: [], frame: null,
  id: '', title: '', ready: false, error: 0, state: -1, muted: null,
  soundOn: true, playing: false, volume: 100, queue: [], listens: 0, say: '',
  /* (?v=117) 화면 비율 — 'vert' = 세로 쇼츠(9:16) · 'wide' = 가로 영상(16:9).
     fitW·fitH 는 지금 플레이어 상자의 픽셀 크기(돔 안에서 남는 곳은 성운이 채운다) */
  kind: 'wide', fitW: 0, fitH: 0, full: false, starsOn: false, starsSeq: 0,
  /* (?v=118) 화면 맞춤 — 'fill' = 돔 꽉 채우기(기본) · 'fit' = 원본 비율.
     covW·covH 는 꽉 채울 때 실제로 키운 영상(iframe) 크기 — 상자 밖은 아치 틀로 잘린다 */
  zoom: 'fill', covW: 0, covH: 0
};

/* (?v=117) 🔍 돔 시어터 검색 상태 — 검증용으로도 그대로 읽는다 */
var SPB_YT_SR = { q: '', seq: 0, state: '', src: '', items: [], total: 0, local: 0,
                  ms: 0, err: '', tried: [] };

/* 유튜브 iframe 에 명령(postMessage) — iframe_api 를 따로 불러오지 않는다 */
function spbYtOrigin() {
  return (location.origin && location.origin !== 'null')
    ? location.origin : 'https://googgoogsgm-alt.github.io';
}
/* 한 화면(idx)에 보낸다 — 아직 준비 전이면 그 화면의 대기열에 쌓아 둔다 */
function spbYtPost(msg, idx) {
  var Y = SPB_YT;
  var i = (idx === undefined || idx === null) ? 0 : idx;
  var f = Y.frames[i];
  if (!f || !f.contentWindow) return false;
  f.__ytLast = (msg && (msg.func || msg.event)) || '';     /* 검증용 — 마지막으로 보낸 명령 */
  f.__ytCmds = (f.__ytCmds || 0) + 1;
  if (!f.__ytReady && msg && msg.event === 'command') {
    f.__ytQ = f.__ytQ || [];
    f.__ytQ.push(msg);
    if (f.__ytQ.length > 12) f.__ytQ.shift();
    return false;
  }
  try {
    f.contentWindow.postMessage(JSON.stringify(msg), '*');
    return true;
  } catch (e) { return false; }
}
function spbYtFlushOne(f) {
  if (!f) return;
  var q = f.__ytQ || [];
  f.__ytQ = [];
  for (var i = 0; i < q.length; i++) {
    try { f.contentWindow.postMessage(JSON.stringify(q[i]), '*'); } catch (e) {}
  }
}
function spbYtFlush() {
  for (var i = 0; i < SPB_YT.frames.length; i++) spbYtFlushOne(SPB_YT.frames[i]);
}
/* 모든 화면에 같은 명령(재생·일시정지·영상 바꾸기) — 소리는 spbYtCmdTo 로 따로 */
function spbYtCmd(func, args) {
  var ok = false;
  for (var i = 0; i < SPB_YT.frames.length; i++) {
    ok = spbYtPost({ event: 'command', func: func, args: args || [] }, i) || ok;
  }
  return ok;
}
function spbYtCmdTo(i, func, args) {
  return spbYtPost({ event: 'command', func: func, args: args || [] }, i);
}
/* 유튜브는 'listening' 을 보내야 상태를 알려 준다 — 몇 번 나눠 보낸다 */
function spbYtListen() {
  var Y = SPB_YT;
  Y.listens = 0;
  function ping() {
    if (!Y.frames.length) return;
    var allReady = true;
    for (var i = 0; i < Y.frames.length; i++) {
      var f = Y.frames[i];
      if (!f) continue;
      if (!f.__ytReady) {
        allReady = false;
        spbYtPost({ event: 'listening', id: 'spb-dome-' + i + '-' + (Y.id || ''), channel: 'spb-dome' }, i);
      }
    }
    if (allReady) return;
    if (++Y.listens >= 8) return;
    setTimeout(ping, 700);
  }
  ping();
}
/* 오른쪽(2번) 화면은 항상 무음 — 준비되는 대로 몇 번 더 조여 준다 */
function spbYtMuteSecond() {
  var Y = SPB_YT;
  if (Y.frames.length < 2) return false;
  spbYtCmdTo(1, 'mute');
  spbYtCmdTo(1, 'setVolume', [0]);
  Y.muteSent = (Y.muteSent || 0) + 1;
  return true;
}
/* 유튜브가 보내는 상태 — 재생 중인지·음소거인지 알아 둔다 */
function spbYtOnMessage(ev) {
  var Y = SPB_YT, idx = -1;
  for (var fi = 0; fi < Y.frames.length; fi++) {
    if (Y.frames[fi] && ev.source === Y.frames[fi].contentWindow) { idx = fi; break; }
  }
  if (idx < 0) return;
  var fr = Y.frames[idx];
  var d = ev && ev.data;
  if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) { return; } }
  if (!d || typeof d !== 'object') return;
  if (d.event === 'onReady') {
    fr.__ytReady = true;
    spbYtFlushOne(fr);
    if (idx === 0) Y.ready = true;
    if (idx > 0) spbYtMuteSecond();          /* 2번 화면은 준비되자마자 무음 */
    return;
  }
  if (d.event === 'onError') {
    if (idx > 0) return;                     /* 오른쪽 화면 오류는 소리 화면만 본다 */
    Y.error = (typeof d.info === 'number') ? d.info : 0;
    if (Y.error) {
      /* (?v=117) 101·150 = 영상 주인이 다른 사이트 재생을 막은 영상 — 다음 카드로 넘긴다 */
      if ((Y.error === 101 || Y.error === 150) && (Y.skipLeft || 0) > 0) {
        Y.skipLeft--;
        spbYtSay('⚠️ 이 영상은 다른 사이트에서 재생할 수 없습니다 — 다음 영상으로 넘어갑니다');
        spbYtNext(true);
        return;
      }
      spbYtSay('⚠️ 이 영상은 다른 사이트에서 재생할 수 없습니다(영상 주인 설정) — 다른 영상을 골라 주세요');
    }
    return;
  }
  var info = d.info;
  if (idx > 0) {                             /* 오른쪽 화면은 무음만 유지하고 상태는 왼쪽 것을 따른다 */
    if (info && typeof info.muted === 'boolean' && info.muted === false) spbYtMuteSecond();
    return;
  }
  if (info && typeof info === 'object') {
    if (typeof info.playerState === 'number') {
      Y.state = info.playerState;
      /* (?v=120) 1=재생 · 2=일시정지 · 0=끝 — 조작 바의 ⏯ 단추를 상태와 맞춘다.
         방금 손으로 눌렀으면(0.9초) 플레이어가 늦게 보내는 옛 상태로 되돌리지 않는다. */
      var nowMs = (window.performance && performance.now) ? performance.now() : Date.now();
      var justPressed = !!Y.toggleAt && (nowMs - Y.toggleAt) < 900;
      if (!justPressed) {
        if (info.playerState === 1) { Y.playing = true; spbYtPaintPlay(); }
        else if (info.playerState === 2) { Y.playing = false; spbYtPaintPlay(); }
      }
      if (!Y.ready) { Y.ready = true; spbYtFlush(); }
    }
    if (typeof info.muted === 'boolean') {
      Y.muted = info.muted;
      /* (?v=120) 소리 상태가 재생 상태를 덮어쓰지 않는다 — ⏸ 로 멈춘 영상이
         unMute 응답 때문에 저절로 '재생'으로 되돌아가던 문제 */
      if (info.muted === false) Y.soundOn = true;
      spbYtPaintSound();
    }
  }
}
window.addEventListener('message', spbYtOnMessage);

/* 유튜브 주소·ID → 11자 영상 ID */
function spbYtParse(text) {
  var s = String(text || '').trim();
  if (!s) return '';
  var m = s.match(/(?:v=|youtu\.be\/|\/shorts\/|\/embed\/|\/live\/)([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  m = s.match(/\b([A-Za-z0-9_-]{11})\b/);
  return m ? m[1] : '';
}

/* 우리 채널 최신 쇼츠 — catalog.json(전체 아카이브) + exhibits.json(부스 판넬).
   (?v=117) kind 를 함께 넘긴다 — 세로 쇼츠는 세로로 크게, 가로 영상은 넓게 보여 주려고 */
function spbYtListItems() {
  var out = [], seen = {};
  function push(id, title, sub, tag, kind) {
    id = String(id || '');
    if (!/^[A-Za-z0-9_-]{11}$/.test(id) || seen[id]) return;
    seen[id] = 1;
    out.push({ id: id, title: String(title || ''), sub: String(sub || ''), tag: String(tag || ''),
               kind: (kind === 'wide' ? 'wide' : 'vert') });
  }
  try {
    var cat = (typeof PANELS !== 'undefined' && PANELS && PANELS.catalog) || window.__CATALOG_FALLBACK__ || null;
    ((cat && cat.videos) || []).forEach(function (v) {
      push(v && v.id, (v && v.title) || '', (v && v.date) || '', '내 채널',
           (v && v.kind === 'video') ? 'wide' : 'vert');
    });
  } catch (e0) {}
  try {
    var ex = window.__EXHIBITS_FALLBACK__ || null;
    ((ex && ex.tickers) || []).forEach(function (t) {
      (t.videos || []).forEach(function (v) {
        push(v && v.id, (v && v.title) || ((t.name || '') + ' 쇼츠'), '', t.name || '전시관',
             (v && v.kind === 'video') ? 'wide' : 'vert');
      });
    });
  } catch (e1) {}
  return out;
}

/* ── 🌌 (?v=116) 360° 풀 돔 스크린 ────────────────────────────────────────
   회장님 피드백(2026-12-16) "돔스크린이 천장과 360도 전체돔이 화면이 되는거
   아냐 이무 변화가 없어"
   ──────────────────────────────────────────────────────────────────────────
   · (?v=115)의 좁은 곡면 판(좌우 58° 조각)을 없앴다.
   · 이제 유리 돔 **안쪽 반구 전체**가 한 장의 발광 스크린이다 —
     phiLength = 2π(360° 전 둘레) · thetaLength = π/2(천장 꼭대기 → 바닥 둘레).
     고개를 앞·뒤·좌·우·천장 어디로 돌려도 화면이 끊김 없이 이어진다
     (라스베이거스 스피어 · 플라네타륨 방식).
   · 텍스처 = **2048×1024 적도 투영(equirectangular)** 파노라마.
     폰 세로 화면의 시야는 가로 68°·세로 68°(화면 비 0.45)라, 2:1 캔버스가
     화면에서 글자 비율이 가장 자연스럽다(4:1 로 그리면 글자가 세로로 늘어난다).
     512px/90° = 11.4px/° · 2048px/360° = 5.7px/° — 폰에서 1.05배·1.18배로
     거의 그대로 비쳐 글자가 또렷하다.
   · 겹쳐 놓은 세 겹
       ① 본체 반구 — 360° 파노라마(성운·오로라·지구/태양·360° 그리드·브리핑 5판)
       ② 오로라 반구 — AdditiveBlending 저해상도 텍스처. offset.x 만 흘려서
          돔 전체에 빛이 흐르는 애니메이션(다시 그리지 않고 GPU 만 움직인다)
       ③ 시세 띠 — 바닥 둘레 위(고도 1°~8°)를 도는 실린더. 국제상품 시세·뉴스가
          텍스처 offset 으로 360° 를 계속 흐른다(이음매 없이 되풀이)
   · 브리핑 판은 72° 간격 5판 — 폰 가로 시야(68°)에 판 하나가 꼭 들어온다.
   · 돔 스크린이 켜져 있는 동안 기존 3D 전광판은 숨긴다(글자가 겹치지 않게).
   성능(안드로이드 폰)
     · 파노라마는 45초에 한 번만 다시 그린다 · 움직임은 텍스처 offset 뿐
     · 분점마다 반구 3장(본체·오로라·시세 띠) + 바닥 테두리 1장 = 드로우콜 4
   ══════════════════════════════════════════════════════════════════════════ */
var SPB_DOME_W = 2048, SPB_DOME_H = 1024;   /* 2:1 — 폰 화면 시야 비에 맞춘 적도 투영 */

/* 고도(도) → 캔버스 y. 0° = 바닥 둘레(y=H), 90° = 천장 꼭대기(y=0) */
function spbDomeY(H, el) { return H * (1 - el / 90); }

/* 반구 UV 정규화 — 360° 텍스처(위=꼭대기, 아래=바닥 둘레)가 반구 전체에 꽉 차게.
   three.js 판에 따라 부분 반구의 v 범위가 1→0(전체) 이기도, 1→0.5(구 기준) 이기도
   하다 → 실제 범위를 재서 0~1 로 펴 준다(어느 판에서도 같게 보이도록). */
function spbDomeUv(geo) {
  var uv = geo.attributes.uv, i, y, mn = 1, mx = 0;
  for (i = 0; i < uv.count; i++) { y = uv.getY(i); if (y < mn) mn = y; if (y > mx) mx = y; }
  if (mx - mn < 0.75) {
    var span = (mx - mn) || 1;
    for (i = 0; i < uv.count; i++) {
      y = (uv.getY(i) - mn) / span;
      uv.setY(i, y < 0 ? 0 : (y > 1 ? 1 : y));
    }
    uv.needsUpdate = true;
  }
  return geo;
}

/* 360° 반구 + 오로라 + 시세 띠 + 바닥 테두리 — 분점마다 한 벌 */
function spbDomeScreenBuild(kind) {
  var D = SPB.dome;
  if (D.cv[kind]) return D.mesh[kind];
  var scene = SPB.scenes[kind];
  if (!scene) return null;
  var Rs = spbR(kind) - 0.55;                 /* 유리 돔 안쪽 0.55m */

  /* ① 본체 — 360° 전 둘레 · 꼭대기 → 바닥 */
  var cv = spbCv(SPB_DOME_W, SPB_DOME_H), tex = spbTex(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  /* 돔 화면은 항상 확대해서 보므로 밉맵을 만들지 않는다 — 글자가 흐려지지 않게 */
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  var geo = spbDomeUv(new THREE.SphereGeometry(Rs, 96, 48, 0, Math.PI * 2, 0, Math.PI / 2));
  var mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    map: tex, side: THREE.BackSide, toneMapped: false, fog: false }));
  mesh.visible = false;
  mesh.renderOrder = -3;
  scene.add(mesh);

  /* ② 오로라 반구 — 아주 옅은 빛이 돔 전체를 천천히 흐른다 */
  var acv = spbCv(1024, 512), atex = spbTex(acv);
  atex.wrapS = THREE.RepeatWrapping;
  atex.wrapT = THREE.ClampToEdgeWrapping;
  spbDomeAuroraPaint(kind, acv);
  var aur = new THREE.Mesh(spbDomeUv(new THREE.SphereGeometry(Rs - 0.14, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2)),
    new THREE.MeshBasicMaterial({ map: atex, side: THREE.BackSide, transparent: true, opacity: 0.52,
      blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
  aur.visible = false;
  scene.add(aur);

  /* ③ 시세 띠 — 바닥 둘레 위(고도 1°~8°)를 도는 실린더(텍스처가 흘러간다) */
  var tcv = spbCv(2048, 84), ttex = spbTex(tcv);
  ttex.wrapS = THREE.RepeatWrapping;
  ttex.wrapT = THREE.ClampToEdgeWrapping;
  ttex.repeat.set(2, 1);                      /* 180° 마다 한 벌 — 이음매 없이 이어지고 글자 크기도 적당 */
  ttex.generateMipmaps = false;
  ttex.minFilter = THREE.LinearFilter;
  spbDomeTickerPaint(kind, tcv);
  var yc = 1.91, hb = 1.56;
  var rT = Math.sqrt(Math.max(1, Rs * Rs - Math.pow(yc + hb / 2, 2))) - 0.15;
  var tick = new THREE.Mesh(new THREE.CylinderGeometry(rT, rT, hb, 96, 1, true),
    new THREE.MeshBasicMaterial({ map: ttex, side: THREE.BackSide, transparent: true, opacity: 0.95,
      depthWrite: false, toneMapped: false, fog: false }));
  tick.position.y = yc;
  tick.visible = false;
  scene.add(tick);

  /* ④ 바닥 둘레 금장 테두리 — 스크린이 바닥에 닿는 선을 정리한다 */
  var rim = new THREE.Mesh(new THREE.TorusGeometry(Rs - 0.02, 0.055, 8, 128),
    new THREE.MeshBasicMaterial({ color: 0xd6b77a, toneMapped: false, fog: false }));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.06;
  rim.visible = false;
  scene.add(rim);

  var lit = new THREE.PointLight(kind === 'moon' ? 0xbfe4ff : 0xffd0a8, 0, 34, 2);
  lit.position.set(0, Rs * 0.55, 0);
  scene.add(lit);

  /* (?v=116) 돔 한가운데 홀로그램(빛기둥·고리·지구)은 360° 스크린 글자와 겹친다
     → 스크린이 켜져 있는 동안만 걷어 두고, 끄면 그대로 되돌린다 */
  var clutter = [], wp = new THREE.Vector3();
  try {
    scene.updateMatrixWorld(true);
    scene.traverse(function (o) {
      if (!o.isMesh || o === mesh || o === aur || o === tick || o === rim) return;
      o.getWorldPosition(wp);
      if (Math.abs(wp.x) < 1.8 && Math.abs(wp.z) < 1.8 && wp.y > 1.0 && wp.y < 7.5) clutter.push(o);
    });
  } catch (ec) {}
  D.clutter[kind] = clutter;

  D.cv[kind] = cv; D.ctx[kind] = cv.getContext('2d'); D.tex[kind] = tex;
  D.mesh[kind] = mesh; D.frame[kind] = rim; D.halo[kind] = aur;
  D.aur[kind] = aur; D.aurTex[kind] = atex;
  D.tick[kind] = tick; D.tkTex[kind] = ttex;
  D.lit[kind] = lit;
  spbDomePaint(kind, true);
  return mesh;
}

/* 돔 스크린에 쓸 자료 — positions.json(매매 중인 상품) · news.json */
function spbDomeData() {
  var ps = (typeof PNL !== 'undefined' && PNL && Array.isArray(PNL.positions)) ? PNL.positions : [];
  var tot = (typeof PNL !== 'undefined' && PNL && PNL.totals) ? PNL.totals : null;
  var news = (window.__NEWS_FALLBACK__ && window.__NEWS_FALLBACK__.items) || [];
  var asof = (typeof PNL !== 'undefined' && PNL && PNL.asof) ? String(PNL.asof) : '';
  return { ps: ps, tot: tot, news: news, asof: asof };
}

/* 글자 단위 줄바꿈(한국어) — 마지막 줄이 넘치면 … */
function spbDomeWrap(g, text, maxW, maxLines) {
  var s = String(text || '').replace(/\s+/g, ' ').trim(), out = [], line = '';
  for (var i = 0; i < s.length; i++) {
    var ch = s.charAt(i), t = line + ch;
    if (line && g.measureText(t).width > maxW) {
      if (out.length >= maxLines - 1) {
        while (line.length > 2 && g.measureText(line + '…').width > maxW) line = line.slice(0, -1);
        out.push(line + '…');
        return out;
      }
      out.push(line);
      line = ch;
    } else line = t;
  }
  if (line) out.push(line);
  return out;
}

/* ── ① 바탕 — 우주·성운·별·오로라·지구/태양 (360° 파노라마) ────────────── */
function spbDomeSkyPaint(g, W, H, moon, accent, rgba) {
  var i, xx, vx0, rnd = spbRng(moon ? 401 : 907);
  var grd = g.createLinearGradient(0, 0, 0, H);
  if (moon) {
    grd.addColorStop(0, '#050c18'); grd.addColorStop(0.38, '#07182b');
    grd.addColorStop(0.74, '#0a2739'); grd.addColorStop(1, '#0d3a4d');
  } else {
    grd.addColorStop(0, '#150806'); grd.addColorStop(0.38, '#2a1209');
    grd.addColorStop(0.74, '#46200f'); grd.addColorStop(1, '#6a3116');
  }
  g.fillStyle = grd; g.fillRect(0, 0, W, H);

  /* 성운 — 판 뒤로 번지는 빛 */
  var neb = moon ? ['120,190,255', '150,130,255', '90,230,220'] : ['255,150,90', '255,105,80', '255,200,130'];
  for (i = 0; i < 10; i++) {
    var nx = rnd() * W, ny = rnd() * H * 0.74, nr = H * (0.30 + rnd() * 0.55);
    var rg = g.createRadialGradient(nx, ny, 4, nx, ny, nr);
    var c = neb[i % neb.length];
    rg.addColorStop(0, 'rgba(' + c + ',0.20)');
    rg.addColorStop(0.5, 'rgba(' + c + ',0.07)');
    rg.addColorStop(1, 'rgba(' + c + ',0)');
    g.fillStyle = rg; g.beginPath(); g.arc(nx, ny, nr, 0, 6.2832); g.fill();
  }

  /* 별 — 적도 투영이라 v 를 고르게 뿌리면 돔 위에서도 고르다 */
  for (i = 0; i < 900; i++) {
    var sx = rnd() * W, sy = rnd() * H;
    var sr = 0.7 + rnd() * (sy < H * 0.55 ? 2.1 : 1.5);
    g.fillStyle = 'rgba(255,255,255,' + (0.10 + rnd() * 0.55).toFixed(2) + ')';
    g.beginPath(); g.arc(sx, sy, sr, 0, 6.2832); g.fill();
  }

  /* 오로라 커튼 — 천장 위쪽에 가로로 흐르는 물결(4π 주기라 이음매 없음) */
  g.save();
  g.lineCap = 'round';
  for (i = 0; i < 5; i++) {
    var ay = H * (0.16 + i * 0.078), amp = H * (0.020 + i * 0.006);
    var ph = i * 1.7 + rnd() * 2.0, fq = 3 + i % 2;
    g.strokeStyle = 'rgba(' + (moon ? '120,240,210' : '255,175,120') + ',' + (0.045 + i * 0.012).toFixed(3) + ')';
    g.lineWidth = 26 + i * 9;
    g.beginPath();
    for (xx = 0; xx <= W; xx += 22) {
      var yy = ay + Math.sin(xx / W * Math.PI * 2 * fq + ph) * amp
                   + Math.sin(xx / W * Math.PI * 8 + ph * 0.6) * amp * 0.35;
      if (xx === 0) g.moveTo(xx, yy); else g.lineTo(xx, yy);
    }
    g.stroke();
  }
  g.restore();

  /* 상단 돔 — 천장 꼭대기로 갈수록 적도 투영이 크게 늘어나므로 행성 원반은 그리지 않는다.
     (한가운데 행성을 그리면 물방울처럼 늘어난다 — 아래 3D 지구·태양은 돔을 끄면 그대로 보인다)
     대신 가로로 흐르는 띠(성운·오로라·은하수)만 얹어 천장 끝까지 자연스럽게 잇는다. */
  /* 꼭대기(제니스) 빛무리 — 동심원 대신 한 점에서 은은하게 번지는 빛 */
  g.save();
  var zg = g.createLinearGradient(0, 0, 0, H * 0.20);
  zg.addColorStop(0, 'rgba(' + (moon ? '150,200,255' : '255,190,150') + ',0.16)');
  zg.addColorStop(1, 'rgba(' + (moon ? '150,200,255' : '255,190,150') + ',0)');
  g.fillStyle = zg; g.fillRect(0, 0, W, H * 0.20);
  g.restore();

  /* 아주 밝은 별 몇 개 — 천장에서도 반짝임이 보이게(꼭대기 8% 는 비워 둔다) */
  for (i = 0; i < 26; i++) {
    var bx2 = rnd() * W, by2 = H * (0.08 + rnd() * 0.62), br2 = 1.6 + rnd() * 2.2;
    var sg2 = g.createRadialGradient(bx2, by2, 0, bx2, by2, br2 * 3.4);
    sg2.addColorStop(0, 'rgba(255,255,255,.95)');
    sg2.addColorStop(0.35, 'rgba(' + (moon ? '190,225,255' : '255,225,190') + ',.45)');
    sg2.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sg2; g.beginPath(); g.arc(bx2, by2, br2 * 3.4, 0, 6.2832); g.fill();
  }

  /* 제니스 캡 — 적도 투영의 꼭대기는 한 점으로 모여 별이 부채꼴로 번진다.
     같은 색으로 살짝 덮고 그 위에 은은한 빛무리를 얹어 '북극성 자리'처럼 마무리한다. */
  var zen = moon ? '10,24,44' : '42,18,12';
  var cap = g.createLinearGradient(0, 0, 0, H * 0.075);
  cap.addColorStop(0, 'rgba(' + zen + ',0.90)');
  cap.addColorStop(0.55, 'rgba(' + zen + ',0.50)');
  cap.addColorStop(1, 'rgba(' + zen + ',0)');
  g.fillStyle = cap; g.fillRect(0, 0, W, H * 0.075);
  var zglow = g.createLinearGradient(0, 0, 0, H * 0.17);
  zglow.addColorStop(0, moon ? 'rgba(200,230,255,.26)' : 'rgba(255,220,180,.26)');
  zglow.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = zglow; g.fillRect(0, 0, W, H * 0.17);
}

/* ── ② 브리핑 판 한 장 — 72° 마다 5판 ──────────────────────────────────── */
function spbDomePanel(g, cx, yTop, w, h, idx, D0, moon, accent, rgba) {
  var x = cx - w / 2, pad = 18;
  var colW = Math.min(270, w - pad * 2);
  var lx = cx - colW / 2;
  var i;

  /* 판 — 유리 위에 뜬 홀로그램 */
  var grd = g.createLinearGradient(0, yTop, 0, yTop + h);
  grd.addColorStop(0, 'rgba(9,20,36,.86)');
  grd.addColorStop(0.62, 'rgba(6,14,26,.64)');
  grd.addColorStop(1, 'rgba(4,10,18,.24)');
  g.fillStyle = grd;
  if (g.roundRect) { g.beginPath(); g.roundRect(x, yTop, w, h, 26); g.fill(); }
  else g.fillRect(x, yTop, w, h);
  g.strokeStyle = 'rgba(201,162,39,.60)'; g.lineWidth = 3;
  if (g.roundRect) { g.beginPath(); g.roundRect(x, yTop, w, h, 26); g.stroke(); }
  else g.strokeRect(x, yTop, w, h);
  g.strokeStyle = 'rgba(' + rgba + ',.24)'; g.lineWidth = 2;
  if (g.roundRect) { g.beginPath(); g.roundRect(x + 11, yTop + 11, w - 22, h - 22, 20); g.stroke(); }
  else g.strokeRect(x + 11, yTop + 11, w - 22, h - 22);

  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = accent; g.font = spbFont(29, true);
  g.fillText('◈ 우주 브리핑 · ' + (moon ? '달 본부' : '화성 기지'), lx, yTop + 52);
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(lx, yTop + 72); g.lineTo(lx + colW, yTop + 72); g.stroke();

  var ty = yTop + 120;

  if (idx === 0 || idx === 1) {
    /* 뉴스 — 판마다 2건 */
    var news = D0.news, shown = 0;
    for (i = idx * 2; i < news.length && shown < 2; i++) {
      var it = news[i] || {};
      var head = String(it.headline || it.title || '').trim();
      if (!head) continue;
      var tag = String(it.tag || '').trim();
      if (tag) {
        g.fillStyle = 'rgba(' + rgba + ',.95)'; g.font = spbFont(19, true);
        g.fillText('· ' + tag, lx, ty); ty += 34;
      }
      g.fillStyle = 'rgba(255,255,255,.95)'; g.font = spbFont(30, false);
      var lines = spbDomeWrap(g, head, colW, 3);
      for (var li = 0; li < lines.length; li++) { g.fillText(lines[li], lx, ty); ty += 40; }
      ty += 18; shown++;
    }
    if (!shown) {
      g.fillStyle = 'rgba(255,255,255,.62)'; g.font = spbFont(30, false);
      g.fillText('국제상품 뉴스를 읽는 중입니다', lx, ty);
    }
  } else if (idx === 2) {
    var ps2 = D0.ps, tot = D0.tot;
    g.fillStyle = 'rgba(255,255,255,.62)'; g.font = spbFont(23, true);
    g.fillText('매매 중인 상품', lx, ty); ty += 62;
    g.fillStyle = '#eaf6ff'; g.font = spbFont(58, true);
    g.fillText((ps2.length || 0) + '종목', lx, ty); ty += 44;
    if (tot) {
      var pnl = Math.round(+tot.pnl_usd || 0);
      g.fillStyle = pnl >= 0 ? '#8ff0b0' : '#ff9b9b'; g.font = spbFont(40, true);
      g.fillText((pnl > 0 ? '+' : '') + pnl.toLocaleString('en-US'), lx, ty); ty += 28;
      g.fillStyle = 'rgba(255,255,255,.55)'; g.font = spbFont(21, true);
      g.fillText('USD 평가손익(미실현)', lx, ty); ty += 50;
      g.fillStyle = 'rgba(255,255,255,.72)'; g.font = spbFont(24, false);
      g.fillText('목표 도달 ' + (tot.win || 0) + ' · 손절 ' + (tot.lose || 0), lx, ty); ty += 44;
    } else {
      g.fillStyle = 'rgba(255,255,255,.62)'; g.font = spbFont(26, false);
      g.fillText('positions.json 을 읽는 중', lx, ty); ty += 40;
    }
    if (D0.asof) {
      g.fillStyle = 'rgba(' + rgba + ',.7)'; g.font = spbFont(19, false);
      g.fillText(D0.asof, lx, ty);
    }
  } else if (idx === 3 || idx === 4) {
    /* 상품 — 판당 3종목 (0~2번 / 3~5번) */
    var ps3 = D0.ps, from3 = (idx === 3) ? 0 : 3;
    var drew = 0;
    for (i = from3; i < ps3.length && drew < 3; i++) {
      var p = ps3[i] || {};
      var rp = +p.return_pct || 0, up = rp >= 0;
      g.fillStyle = 'rgba(255,255,255,.96)'; g.font = spbFont(29, true);
      g.fillText(String(p.name || p.id || ''), lx, ty);
      g.textAlign = 'right';
      g.fillStyle = up ? '#7ef0a8' : '#ff8b8b'; g.font = spbFont(34, true);
      g.fillText((rp > 0 ? '+' : '') + rp.toFixed(2) + '%', lx + colW, ty);
      g.textAlign = 'left';
      ty += 30;
      g.fillStyle = 'rgba(255,255,255,.52)'; g.font = spbFont(19, false);
      g.fillText((p.side === 'sell' ? '매도 ' : '매수 ') + spbNum(p.entry_price) + ' → ' + spbNum(p.price),
        lx, ty);
      g.textAlign = 'right';
      var pnl2 = Math.round(+p.pnl_usd || 0);
      g.fillStyle = up ? 'rgba(126,240,168,.85)' : 'rgba(255,139,139,.85)';
      g.fillText((pnl2 > 0 ? '+' : '') + pnl2.toLocaleString('en-US') + ' USD', lx + colW, ty);
      g.textAlign = 'left';
      ty += 22;
      g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(lx, ty); g.lineTo(lx + colW, ty); g.stroke();
      ty += 44; drew++;
    }
    if (!drew) {
      g.fillStyle = '#eaf6ff'; g.font = spbFont(30, true);
      g.fillText('독도국제무역.com', lx, ty); ty += 50;
      g.fillStyle = 'rgba(' + rgba + ',.9)'; g.font = spbFont(22, true);
      g.fillText((moon ? '달 본부' : '화성 기지') + ' · 360° 돔 스크린', lx, ty); ty += 44;
      g.fillStyle = 'rgba(255,255,255,.75)'; g.font = spbFont(22, false);
      g.fillText('매일 09:30 우주 브리핑 · 유튜브 쇼츠', lx, ty);
    }
  }

  /* 고지 — 모든 판 아래 작게(정보 상품의 기본) */
  g.fillStyle = 'rgba(255,255,255,.40)'; g.font = spbFont(17, false);
  g.fillText('정보 제공용 · 투자 권유 아님 · 원금 손실 가능', lx, yTop + h - 26);
  g.textAlign = 'right';
  g.fillStyle = 'rgba(' + rgba + ',.55)'; g.font = spbFont(17, false);
  g.fillText('360° · ' + (idx + 1) + '/5', lx + colW, yTop + h - 26);
  g.textAlign = 'left';
}

/* ── ③ 360° 파노라마 그리기 ────────────────────────────────────────────── */
function spbDomePaint(kind, force) {
  var D = SPB.dome;
  var cv = D.cv[kind], g = D.ctx[kind];
  if (!cv || !g) return false;
  var W = cv.width, H = cv.height, moon = kind === 'moon';
  var accent = moon ? '#9fe0ff' : '#ffc08a';
  var rgba = moon ? '143,216,255' : '255,176,102';
  var ambient = (D.mode === 'yt');          /* 🎬 시어터 — 글자 없는 극장 천장 */
  var i, wx, wyy;

  g.save();
  /* 돔 안쪽(BackSide)에서 보면 구면 UV 가 좌우로 뒤집혀 글자가 거울처럼 보인다
     → 캔버스를 미리 좌우로 뒤집어 그려 두면 화면에서는 바르게 읽힌다. */
  g.translate(W, 0); g.scale(-1, 1);

  spbDomeSkyPaint(g, W, H, moon, accent, rgba);

  /* 360° 그리드 — 위선(고도)과 경선(방위). 아주 옅어서 화면을 가리지 않는다 */
  g.save();
  g.strokeStyle = 'rgba(' + rgba + ',.075)'; g.lineWidth = 2;
  var els = [12, 24, 36, 48, 60, 70, 80];
  for (i = 0; i < els.length; i++) {
    var gy = spbDomeY(H, els[i]);
    g.beginPath(); g.moveTo(0, gy); g.lineTo(W, gy); g.stroke();
  }
  g.strokeStyle = 'rgba(' + rgba + ',.05)';
  for (i = 0; i < 18; i++) {
    var gx = (i + 0.5) * W / 18;
    g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx, spbDomeY(H, 10)); g.stroke();
  }
  g.restore();

  if (!ambient) {
    /* 72° 간격 5판 — 어느 방위를 봐도 판 하나가 화면에 들어온다 */
    var data = spbDomeData();
    var top = spbDomeY(H, 55), bot = spbDomeY(H, 13);
    var pw = (W / 5) * 0.78;
    /* 캔버스를 좌우 반전해 그리므로 x=0.25W 가 텍스처 u=0.75 = -z(북, 전광판 쪽).
       돔 스크린을 켜면 그쪽을 바라보므로, 판 하나가 정확히 정면에 오게 72° 간격으로 놓는다. */
    for (i = 0; i < 5; i++) {
      spbDomePanel(g, ((i + 0.25) / 5) * W, top, pw, bot - top, i, data, moon, accent, rgba);
    }
  } else {
    /* 🎬 유튜브 시어터 — 은은한 별빛·네온 파노라마만 남긴다 */
    g.save();
    g.fillStyle = 'rgba(2,6,14,.55)'; g.fillRect(0, 0, W, H);
    for (i = 0; i < 6; i++) {
      var wy = spbDomeY(H, 14 + i * 11);
      g.strokeStyle = 'rgba(' + rgba + ',' + (0.05 + i * 0.012).toFixed(3) + ')';
      g.lineWidth = 6 + i * 3;
      g.beginPath();
      for (wx = 0; wx <= W; wx += 24) {
        wyy = wy + Math.sin(wx / W * Math.PI * 4 + i * 0.6) * H * 0.02;
        if (wx === 0) g.moveTo(wx, wyy); else g.lineTo(wx, wyy);
      }
      g.stroke();
    }
    g.restore();
  }

  /* 지평선 띠 — 3D 시세 띠가 지나가는 자리를 살짝 밝게 */
  var hy = spbDomeY(H, 4.5);
  var hg = g.createLinearGradient(0, hy - 70, 0, hy + 80);
  hg.addColorStop(0, 'rgba(' + rgba + ',0)');
  hg.addColorStop(0.5, 'rgba(' + rgba + ',.15)');
  hg.addColorStop(1, 'rgba(' + rgba + ',0)');
  g.fillStyle = hg; g.fillRect(0, hy - 70, W, 160);

  g.restore();
  D.tex[kind].needsUpdate = true;
  D.paintedAt = state.elapsed || 0;
  D.ambient = ambient;
  return true;
}

/* ── ④ 오로라 텍스처 — 옅은 빛덩이 몇 개(offset 으로 흐른다) ───────────── */
function spbDomeAuroraPaint(kind, cv) {
  var g = cv.getContext('2d'), W = cv.width, H = cv.height, moon = kind === 'moon';
  g.clearRect(0, 0, W, H);
  var rnd = spbRng(moon ? 77 : 133);
  var cols = moon ? ['110,230,255', '150,190,255', '120,255,215']
                  : ['255,170,110', '255,120,90', '255,215,150'];
  for (var i = 0; i < 8; i++) {
    var cxp = rnd() * W, cyp = H * (0.10 + rnd() * 0.72), rr = H * (0.24 + rnd() * 0.36);
    var c = cols[i % cols.length];
    var rg = g.createRadialGradient(cxp, cyp, 1, cxp, cyp, rr);
    rg.addColorStop(0, 'rgba(' + c + ',0.32)');
    rg.addColorStop(0.55, 'rgba(' + c + ',0.10)');
    rg.addColorStop(1, 'rgba(' + c + ',0)');
    g.fillStyle = rg; g.beginPath(); g.arc(cxp, cyp, rr, 0, 6.2832); g.fill();
  }
}

/* ── ⑤ 시세 띠 텍스처 — 국제상품 시세·뉴스가 360° 를 흐른다 ──────────── */
function spbDomeTickerItems() {
  var out = [], i;
  var ps = (typeof PNL !== 'undefined' && PNL && Array.isArray(PNL.positions)) ? PNL.positions : [];
  for (i = 0; i < ps.length && i < 8; i++) {
    var p = ps[i] || {}, rp = +p.return_pct || 0, up = rp >= 0;
    out.push({ s: String(p.name || p.id || '') + ' ' + spbNum(p.price) + ' ' +
                  (up ? '▲ +' : '▼ ') + rp.toFixed(2) + '%',
               c: up ? '#8ff0b0' : '#ff9b9b' });
  }
  var news = (window.__NEWS_FALLBACK__ && window.__NEWS_FALLBACK__.items) || [];
  for (i = 0; i < news.length && i < 4; i++) {
    var it = news[i] || {};
    var h = String(it.headline || it.title || '').replace(/\s+/g, ' ').trim();
    if (h) out.push({ s: h.slice(0, 26), c: '#dceeff' });
  }
  out.push({ s: '독도국제무역.com · 360° 돔 스크린 · 정보 제공용 · 투자 권유 아님', c: '#d9b85c' });
  if (!out.length) out.push({ s: '독도국제무역.com · 국제상품 우주 브리핑', c: '#dceeff' });
  return out;
}
function spbDomeTickerPaint(kind, cv) {
  var g = cv.getContext('2d'), W = cv.width, H = cv.height, moon = kind === 'moon';
  var rgba = moon ? '143,216,255' : '255,176,102';
  g.clearRect(0, 0, W, H);
  g.fillStyle = 'rgba(4,10,20,.92)'; g.fillRect(0, 0, W, H);
  var items = spbDomeTickerItems();
  var sep = '    ◆    ';
  g.font = spbFont(58, true);
  var total = 0, k, sw = g.measureText(sep).width;
  for (k = 0; k < items.length; k++) total += g.measureText(items[k].s).width + sw;
  if (total < 1) total = 1;
  g.save();
  g.translate(W, 0); g.scale(-1, 1);
  g.scale(W / total, 1);                     /* 한 벌이 정확히 1주기가 되게 — 이음매 없음 */
  g.textBaseline = 'middle'; g.textAlign = 'left';
  var x = 0;
  for (k = 0; k < items.length; k++) {
    g.fillStyle = items[k].c || '#dceeff';
    g.font = spbFont(58, true);
    g.fillText(items[k].s, x, H * 0.54);
    x += g.measureText(items[k].s).width;
    g.fillStyle = 'rgba(' + rgba + ',.6)';
    g.fillText(sep, x, H * 0.54);
    x += sw;
  }
  g.restore();
  g.fillStyle = 'rgba(201,162,39,.85)';
  g.fillRect(0, 2, W, 4); g.fillRect(0, H - 6, W, 4);
}

/* 돔 한가운데 홀로그램 — 스크린이 켜져 있는 동안만 걷는다 */
function spbDomeClutter(kind, on) {
  var list = (SPB.dome.clutter && SPB.dome.clutter[kind]) || [];
  for (var i = 0; i < list.length; i++) {
    if (list[i]) list[i].visible = !!on;
  }
}

/* 돔 스크린이 켜져 있는 동안 기존 3D 전광판은 숨긴다(글자가 겹치지 않게) */
function spbDomeBoards(on) {
  for (var i = 0; i < SPB.boards.length; i++) {
    var b = SPB.boards[i];
    if (!b) continue;
    if (b.mesh) b.mesh.visible = !!on;
    if (b.frame) b.frame.visible = !!on;
    if (b.glow) b.glow.visible = !!on;
  }
}

/* 돔 스크린 켜기/끄기 */
function spbDomeOn(quiet) {
  var k = SPB.mode;
  if (!k) return false;
  /* 🪶 (?v=135) 비행 중 돔 스크린을 열면 먼저 착륙 */
  if (SPB.fly) { try { spbFlyLand(true); } catch (efl) {} }
  var D = SPB.dome;
  if (!spbDomeScreenBuild(k)) return false;
  D.on = true;
  D.mode = 'brief';
  /* 돔 밖에 서 있었다면 돔 안으로 — 스크린은 안쪽에서만 보인다(밖에서 "아무 일도 안 일어남" 방지) */
  var movedIn = false;
  if (Math.hypot(SPB.pos.x, SPB.pos.z) > spbGeo(k).wallR - 1.6) {
    if (SPB.ride) { try { spbRide(false); } catch (er0) {} }
    SPB.pos.x = 0; SPB.pos.z = (k === 'moon') ? 5.6 : 5.2;
    SPB.pos.y = 0; SPB.vy = 0; SPB.bob = 0;
    SPB.ground = spbGroundAt(k, SPB.pos.x, SPB.pos.z);
    movedIn = true;
  }
  state.yaw = Math.PI;
  SPB.face = Math.PI;
  if (D.mesh[k]) D.mesh[k].visible = true;
  if (D.aur[k]) D.aur[k].visible = true;
  if (D.tick[k]) D.tick[k].visible = true;
  if (D.frame[k]) D.frame[k].visible = true;
  if (D.lit[k]) D.lit[k].intensity = 0.9;
  spbDomeBoards(false);                       /* (?v=116) 전광판은 잠시 걷는다 */
  spbDomeClutter(k, false);                   /* (?v=116) 돔 한가운데 홀로그램도 걷는다 */
  spbDomePaint(k, true);
  spbDomeDom();
  spbDomeBarSync();
  spbDomeHudSync();
  if (!quiet) {
    SPB.panTo = { pitch: -0.25, t: 0 };       /* 판·시세 띠가 화면에 꽉 차게 */
    toast(movedIn ? '🌌 360° 돔 스크린 — 돔 안으로 들어왔습니다 · 천장부터 바닥까지 화면'
                  : '🌌 360° 돔 스크린 — 고개를 어디로 돌려도 돔 전체가 화면입니다', 3400);
  }
  return true;
}
function spbDomeOff() {
  var D = SPB.dome;
  try { spbYt3dHide(); } catch (eH) {}          /* (?v=119) 3D 스크린 층부터 걷는다 */
  spbYtStopFrame();
  if (SPB_YT.full) { try { spbYtFull(false); } catch (eF) {} }
  SPB_YT.full = false;
  try { spbYtDrawer(false); } catch (eD) {}
  try { spbYtStars(false); } catch (eS) {}
  document.body.classList.remove('dome-yt3d');
  D.on = false;
  D.mode = 'brief';
  ['moon', 'mars'].forEach(function (kk) {
    if (D.mesh[kk]) D.mesh[kk].visible = false;
    if (D.aur[kk]) D.aur[kk].visible = false;
    if (D.tick[kk]) D.tick[kk].visible = false;
    if (D.frame[kk]) D.frame[kk].visible = false;
    if (D.lit[kk]) D.lit[kk].intensity = 0;
  });
  spbDomeBoards(true);                        /* (?v=116) 전광판을 되돌린다 */
  spbDomeClutter(SPB.mode || 'moon', true);
  spbDomeClutter('mars', true);
  if (D.dom) {
    D.dom.ov.classList.remove('show');
    D.dom.bar.classList.remove('show');
  }
  document.body.classList.remove('dome-open');
  spbDomeBarSync();
  spbDomeHudSync();
  return true;
}
function spbDomeToggle() { return SPB.dome.on ? spbDomeOff() : spbDomeOn(false); }
function spbDomeClose() { return spbDomeOff(); }   /* 🪶 (?v=135) 이륙 시 돔 스크린 닫기 */

/* 360° 전 방향이 정말 화면으로 덮였는지 — 카메라에서 방위 30°·고도 5° 간격으로
   광선을 쏴 360° 반구에 모두 닿는지 센다(검증용) */
function spbDomeCover() {
  var k = SPB.mode, D = SPB.dome;
  if (!k || !D.mesh[k]) return null;
  var cam = SPB.cams[k];
  var o = cam ? cam.position.clone() : new THREE.Vector3(0, 1.62, 0);
  var rc = new THREE.Raycaster();
  var rays = 0, hits = 0, miss = [];
  for (var az = 12; az < 360; az += 30) {
    for (var el = 2; el <= 87; el += 5) {
      var ra = az * Math.PI / 180, re = el * Math.PI / 180;
      var dir = new THREE.Vector3(Math.cos(re) * Math.sin(ra), Math.sin(re),
                                  Math.cos(re) * Math.cos(ra)).normalize();
      rc.set(o, dir);
      rays++;
      if (rc.intersectObject(D.mesh[k], false).length) hits++;
      else miss.push([az, el]);
    }
  }
  return { rays: rays, hits: hits, miss: miss.slice(0, 12), missCount: miss.length };
}

/* HUD 단추 상태 */
function spbDomeHudSync() {
  var b = SPB.dom.dome;
  if (!b) return;
  var on = !!SPB.dome.on;
  b.textContent = on ? '🌌 돔 스크린 켜짐' : '🌌 돔 스크린';
  b.classList.toggle('on', on);
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
}
/* 돔 조작 바 상태 — (?v=119) 유튜브 화면에서는 「🔍 목록 · 🔊 소리」가 함께 보인다 */
function spbDomeBarSync() {
  var dom = SPB.dome.dom;
  if (!dom) return;
  dom.bar.classList.toggle('show', !!SPB.dome.on);
  var yt = SPB.dome.mode === 'yt';
  if (dom.barBrief) dom.barBrief.classList.toggle('on', !yt);
  if (dom.barYt) dom.barYt.classList.toggle('on', yt);
  if (dom.barFind) dom.barFind.style.display = yt ? '' : 'none';
  if (dom.barPlay) dom.barPlay.style.display = yt ? '' : 'none';
  if (dom.barSound) dom.barSound.style.display = yt ? '' : 'none';
  if (dom.ov) dom.ov.classList.toggle('show', yt);
  if (dom.drawer && !yt) dom.drawer.classList.remove('open');
  if (!yt && dom.barFind) { dom.barFind.classList.remove('on'); dom.barFind.setAttribute('aria-pressed', 'false'); }
  spbYtPaintSound();
}

/* ══════════════════════════════════════════════════════════════════════════
   🌐 (?v=119) 3D 돔 벽면 유튜브 스크린 — Three.js CSS3DRenderer
   ──────────────────────────────────────────────────────────────────────────
   회장님 피드백(2026-12-16 · 스크린샷 2장 · [#31762])
     · "첫 번째 사진처럼 캐릭터·바닥·조이스틱·오른쪽 HUD 가 모두 살아있는
        3D 돔 공간 안에서"
     · "두 번째(유튜브) 화면도 2D 전체 덮개 창이 아니라 돔 벽면 안쪽에 입체로"
     · "판넬을 여러 개 게시하는 게 아니라 화면 하나로 전체에 나오게 해야 해"
   ──────────────────────────────────────────────────────────────────────────
   구성
     ① CSS3DObject **한 장** — WebGL camera 와 매 프레임 동기화한다.
        · 고개를 돌리거나(화면 끌기) 조이스틱으로 걸어 다니면 실제 3D 원근으로
          함께 움직이고 회전한다(transform: matrix3d(...)).
        · 크기·자리는 지금 카메라 시야(세로 68°)에 맞춰 잡는다 — 폰을 세로로
          들면 세로 쇼츠가 화면을 가득 채우고, 가로로 누이면 넓게 퍼진다.
     ② 층(z-index 7 · pointer-events:none)은 캔버스 위·HUD(12~14) 아래.
        · 실제 영상(iframe)만 pointer-events:auto → 돔 조작과 유튜브 터치가
          서로를 막지 않는다.
     ③ 검색·24편 목록은 위쪽 접이식 서랍(🔍 목록) — 영상을 고르면 스스로 접혀
        첫 번째 사진과 같은 3D 돔 화면만 남는다.
     ④ 돔 밖으로 나가거나 🛰 브리핑으로 돌아가면 층을 숨긴다(잔상 0).
   성능(안드로이드 폰)
     · CSS3D 씬에는 화면 1장만 둔다(돔 씬 수백 개를 훑지 않는다).
     · transform 이 바뀔 때만 요소 스타일을 다시 쓴다(CSS3DRenderer 자체 캐시).
   ══════════════════════════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════════════════════════
   🌐 (?v=121) 돔 전체(벽면 + 천장)를 꽉 채우는 2면 3D 유튜브 스크린
   ──────────────────────────────────────────────────────────────────────────
   회장님 지시(2026-12-16 · [#31894] · [#31922])
     · "360도로 벽면과 천장이 꽉 채워져야 해"
     · "되(뒤)에는 출입구가 있으니 양옆으로 해서 가득 채우는 걸로 해"
   ──────────────────────────────────────────────────────────────────────────
   구성
     ① (?v=120)의 '층 뒤집기' 그대로 — #spb-css3d 는 캔버스 **뒤**(z 1),
        유튜브 모드에서 WebGL 캔버스는 투명(alpha · clearAlpha 0),
        하늘·별·지구·위성·360° 파노라마 반구는 잠시 걷는다.
     ② 화면은 **두 장**(CSS3DObject 2개) — 정면을 사이에 두고 좌우로 벌려
        돔 벽면에서 천장 꼭대기까지 이어지게 기울여 세운다.
          · 왼쪽 화면 : 보는 방향 -32° 를 가운데로 좌측 벽 ~ 정면
          · 오른쪽 화면: 보는 방향 +32° 를 가운데로 정면 ~ 우측 벽
          · 두 화면은 위로 갈수록 안쪽(머리 위)으로 기울어 **천장까지** 덮는다.
          · 뒤(출입구·궤도차 쪽)는 비워 둔다 — 들어오고 나가는 길이 보이게.
     ③ 영상은 두 화면 모두 **꽉 차게(cover)** — 벽면·천장 어디에도 검은 여백이
        남지 않는다. 가로 영상은 위아래로, 세로 쇼츠는 좌우로 조금 잘린다.
     ④ 소리 — 1번(왼쪽) 화면만 소리가 나고 2번(오른쪽) 화면은 **항상 무음**.
        재생·일시정지·영상 바꾸기·검색은 두 화면이 함께 움직인다.
     ⑤ 캐릭터·달/화성 바닥·시세 띠·돔 골조·HUD·조이스틱·조작 바는 그대로
        앞(WebGL·HUD)에 서서 영상 위에 겹친다.
   성능(안드로이드 폰)
     · CSS3D 씬에는 화면 2장 · transform 이 바뀔 때만 다시 쓴다.
     · 다시 배치(re-layout)는 시야가 크게 바뀔 때만 — 1인칭↔3인칭, 창 회전,
       고개를 40° 넘게 돌릴 때, 3m 넘게 걸을 때.
   ══════════════════════════════════════════════════════════════════════════ */
var SPB_YT3D = {
  r: null, scene: null, screens: [], on: false, kind: '',
  /* spread = 화면 중심이 보는 방향에서 벌어진 각 · half = 한 장이 덮는 반각(라디안) */
  cfg: { spread: 0.56, half: 0.70, dBot: 7.6, dTop: 1.5, up: 10.2, depth: 0.32, bury: 2.4 },
  anchorYaw: 0, camX: 0, camZ: 0, last: 0, frames: 0, shown: 0, bound: false, laid: 0, bd: null,
  pxw: 1080, w: 0, h: 0, vw: 0, vh: 0
};

/* 렌더러·층 만들기 — 화면 전체를 덮되 pointer-events:none · 캔버스 **뒤** */
function spbYt3dInit() {
  var S = SPB_YT3D;
  if (S.r) return S.r;
  if (typeof THREE === 'undefined' || typeof THREE.CSS3DRenderer !== 'function') return null;
  var r = new THREE.CSS3DRenderer();
  var d = r.domElement;
  d.id = 'spb-css3d';
  d.style.position = 'fixed';
  d.style.left = '0'; d.style.top = '0';
  d.style.width = '100vw'; d.style.height = '100vh';
  d.style.zIndex = '1';                 /* 캔버스 뒤 — 영상이 돔 벽면으로 비친다 */
  d.style.pointerEvents = 'none';
  d.style.overflow = 'hidden';
  d.style.display = 'none';
  document.body.appendChild(d);
  r.setSize(window.innerWidth || 360, window.innerHeight || 720);
  S.r = r;
  S.scene = new THREE.Scene();
  if (!S.bound) {
    S.bound = true;
    window.addEventListener('resize', function () { try { spbYt3dResize(); } catch (e) {} });
    window.addEventListener('orientationchange', function () {
      setTimeout(function () { try { spbYt3dResize(); } catch (e) {} }, 280);
    });
  }
  return r;
}

function spbYt3dResize() {
  var S = SPB_YT3D;
  if (!S.r) return false;
  S.r.setSize(window.innerWidth || 360, window.innerHeight || 720);
  if (S.on) { try { spbYt3dLayout(state.yaw); } catch (e) {} }
  return true;
}

/* 화면 한 장의 요소 — 액자가 아니라 '돔 벽면'. 영상이 판을 꽉 채운다 */
function spbYt3dEl(i) {
  var S = SPB_YT3D;
  if (S.screens[i]) return S.screens[i].el;
  var el = document.createElement('div');
  el.className = 'spb-yt3d-el';
  el.id = 'spb-yt3d-el-' + i;
  el.innerHTML =
    '<div class="yt3d-amb" id="yt3d-amb-' + i + '"></div>' +
    '<div class="yt3d-stage" id="yt3d-stage-' + i + '"></div>' +
    '<div class="yt3d-vig"></div>' +
    (i === 0
      ? '<div class="yt3d-empty" id="yt3d-empty"><b>🎬 돔 스크린에 걸 영상을 골라 주세요</b>' +
        '<span>위 「🔍 목록」에서 24편을 고르거나 「캐롤」처럼 검색하면 돔 벽면·천장 전체가 화면이 됩니다</span></div>'
      : '');
  S.screens[i] = {
    el: el,
    stage: el.querySelector('#yt3d-stage-' + i),
    amb: el.querySelector('#yt3d-amb-' + i),
    empty: el.querySelector('#yt3d-empty')
  };
  return el;
}

/* 영상 썸네일을 앰비언트 판에 깐다 — 영상이 뜨기 전 판이 비지 않게 */
function spbYt3dArt(id) {
  var S = SPB_YT3D;
  id = String(id || '');
  var ok = /^[A-Za-z0-9_-]{11}$/.test(id);
  for (var i = 0; i < S.screens.length; i++) {
    var a = S.screens[i] && S.screens[i].amb;
    if (!a) continue;
    a.style.backgroundImage = ok
      ? ("url('https://i.ytimg.com/vi/" + id + "/hqdefault.jpg'),url('https://i.ytimg.com/vi/" + id + "/mqdefault.jpg')")
      : '';
  }
  return ok;
}

/* ── 화면 배치 ─────────────────────────────────────────────────────────────
   화면 한 장은 '바닥에서 머리 위(천장)까지 기운 평면'이다.
     · 아래 끝 B = 보는 방향 β 로 dBot 미터, 바닥 높이
     · 위 끝  T = 보는 방향 β 로 dTop 미터, 바닥 + up 높이  (위로 갈수록 안쪽)
     · 폭 W = 2·dBot·tan(half) — 그 방향 ±half 각을 덮는다
   두 장을 β = 보는방향 ± spread 로 벌리면 정면·양옆·천장이 이어지고 뒤는 빈다. */
function spbYt3dLayout(bearing) {
  var S = SPB_YT3D, k = SPB.mode;
  if (!k || !S.screens.length) return null;
  var cam = SPB.cams[k];
  if (!cam) return null;
  var kind = (S.kind === 'vert') ? 'vert' : 'wide';
  var ratio = (kind === 'vert') ? (9 / 16) : (16 / 9);
  var by = (bearing === undefined || bearing === null || !isFinite(bearing)) ? state.yaw : bearing;
  var cfg = S.cfg;
  var floorY = SPB.ground + 0.05;
  var out = [];

  for (var i = 0; i < S.screens.length; i++) {
    var sc = S.screens[i];
    if (!sc || !sc.obj) continue;
    var sgn = i ? 1 : -1;
    var b = by + sgn * cfg.spread;
    var dx = Math.sin(b), dz = Math.cos(b);
    var dB = cfg.dBot + (i ? cfg.depth : -cfg.depth);
    /* 아래 끝은 바닥 **아래**로 묻는다 — 영상 아래쪽 경계선이 보이지 않게(바닥이 앞에서 가린다) */
    var B = new THREE.Vector3(cam.position.x + dx * dB, floorY - cfg.bury, cam.position.z + dz * dB);
    var T = new THREE.Vector3(cam.position.x + dx * cfg.dTop, floorY + cfg.up,
                              cam.position.z + dz * cfg.dTop);
    var u = new THREE.Vector3().subVectors(T, B);
    var H = u.length();
    if (!(H > 0.5)) continue;
    u.normalize();
    var C = new THREE.Vector3().addVectors(B, T).multiplyScalar(0.5);
    var n = new THREE.Vector3().subVectors(cam.position, C).normalize();
    var r = new THREE.Vector3().crossVectors(u, n).normalize();
    n.crossVectors(r, u).normalize();
    var W = 2 * dB * Math.tan(cfg.half);

    var pxw = S.pxw;
    var pxh = Math.max(360, Math.min(3200, Math.round(pxw * H / W)));
    sc.el.style.width = pxw + 'px';
    sc.el.style.height = pxh + 'px';
    sc.el.style.setProperty('--yt3d-m', +(pxw / W).toFixed(2) + 'px');   /* 판 1m = 몇 px */

    /* 영상 — 판을 꽉 채우게(cover). 남는 쪽은 잘라 낸다 */
    var stW, stH;
    if (ratio <= W / H) {            /* 영상이 판보다 세로로 길다 → 폭을 채운다 */
      stW = pxw; stH = Math.round(pxw / ratio);
    } else {                         /* 영상이 판보다 가로로 길다 → 높이를 채운다 */
      stH = pxh; stW = Math.round(pxh * ratio);
    }
    var stL = Math.round((pxw - stW) / 2);
    var stT = Math.round((pxh - stH) / 2);
    if (sc.stage) {
      sc.stage.style.left = stL + 'px';
      sc.stage.style.top = stT + 'px';
      sc.stage.style.width = stW + 'px';
      sc.stage.style.height = stH + 'px';
    }

    /* 요소는 px 단위 — 1px 이 월드 몇 m 인지로 축을 만든다 (W/pxw) */
    var m = new THREE.Matrix4();
    var kx = W / pxw, ky = H / pxh;
    m.makeBasis(r.clone().multiplyScalar(kx), u.clone().multiplyScalar(ky), n.clone());
    m.setPosition(C);
    sc.obj.matrixAutoUpdate = false;
    sc.obj.matrix.copy(m);
    sc.obj.matrixWorld.copy(m);
    sc.obj.matrixWorldNeedsUpdate = true;

    sc.w = W; sc.h = H; sc.c = C;
    sc.cx = C.x; sc.cy = C.y; sc.cz = C.z;
    sc.u = u; sc.r = r; sc.n = n;
    out.push({ i: i, w: +W.toFixed(2), h: +H.toFixed(2),
               c: { x: +C.x.toFixed(2), y: +C.y.toFixed(2), z: +C.z.toFixed(2) },
               bearing: +(b * 180 / Math.PI).toFixed(1),
               stage: { l: stL, t: stT, w: stW, h: stH } });
  }

  S.anchorYaw = by;
  S.camX = cam.position.x; S.camZ = cam.position.z;
  S.laid++;
  S.w = out.length ? out[0].w : 0; S.h = out.length ? out[0].h : 0;
  SPB_YT.fitW = S.w; SPB_YT.fitH = S.h;
  return { kind: kind, by: +(by * 180 / Math.PI).toFixed(1), screens: out };
}

/* 화면 걸기 — 두 장을 만들고 / 보이게 */
function spbYt3dShow() {
  var k = SPB.mode;
  if (!k) return false;
  var r = spbYt3dInit();
  if (!r) return false;
  var S = SPB_YT3D;
  if (!S.screens.length) {
    for (var i = 0; i < 2; i++) {
      var el = spbYt3dEl(i);
      var obj = new THREE.CSS3DObject(el);
      obj.matrixAutoUpdate = false;
      S.scene.add(obj);
      S.screens[i].obj = obj;
    }
  }
  S.kind = (SPB_YT.kind === 'vert') ? 'vert' : 'wide';
  for (var j = 0; j < S.screens.length; j++) {
    S.screens[j].el.style.display = '';
    S.screens[j].obj.visible = true;
  }
  S.on = true;
  S.shown++;
  r.domElement.style.display = '';
  r.domElement.classList.add('on');
  spbYt3dBackdrop(true);            /* 하늘·별·360° 반구를 걷어 영상이 비치게 */
  spbYt3dLayout(state.yaw);
  spbYt3dTick();
  return true;
}

/* 화면 걷기 — 레이어·배경까지 되돌려 잔상을 남기지 않는다 */
function spbYt3dHide() {
  var S = SPB_YT3D;
  S.on = false;
  for (var i = 0; i < S.screens.length; i++) {
    if (S.screens[i].obj) S.screens[i].obj.visible = false;
    if (S.screens[i].el) { S.screens[i].el.style.display = 'none'; S.screens[i].el.style.transform = ''; }
  }
  if (S.r) { S.r.domElement.style.display = 'none'; S.r.domElement.classList.remove('on'); }
  try { spbYt3dBackdrop(false); } catch (e) {}
  return true;
}

/* 매 프레임 — WebGL 카메라와 같은 행렬로 CSS3D 두 장을 그린다.
   화면은 **열어 둔 때의 방향에 고정**된다 — 고개를 돌리면 뒤 출입구가 열려 보이고,
   3m 넘게 걸으면 그 방향 그대로 지금 자리에서 다시 건다(원근이 살아 있다). */
function spbYt3dTick() {
  var S = SPB_YT3D, k = SPB.mode;
  if (!S.on || !S.r || !S.screens.length) return false;
  var cam = k ? SPB.cams[k] : null;
  if (!cam) return false;
  S.last = (window.performance && performance.now) ? performance.now() : Date.now();

  var moved = Math.hypot(cam.position.x - S.camX, cam.position.z - S.camZ);
  if (moved > 3.0) spbYt3dLayout(S.anchorYaw);

  try { S.r.render(S.scene, cam); } catch (e) { return false; }
  for (var i = 0; i < S.screens.length; i++) {
    var el = S.screens[i].el;
    var tf = el ? String(el.style.transform || '') : '';
    if (tf && tf !== S.screens[i].tf) { S.screens[i].tf = tf; S.frames++; }
  }
  return true;
}

/* ── (?v=120) 돔 하늘·별·지구·360° 반구 걷기 ──────────────────────────────
   WebGL 캔버스를 투명하게 비우고, 영상 뒤를 가리는 것들만 잠시 숨긴다.
   바닥 지형·중앙 무대·시세 띠·궤도차·캐릭터·유리 돔 골조는 그대로 둔다. */
function spbYt3dBackdrop(on) {
  var k = SPB.mode, D = SPB.dome, S = SPB_YT3D;
  if (!k) return false;
  var scene = SPB.scenes[k];
  if (!scene) return false;
  on = !!on;
  if (!S.bd) S.bd = { on: false, list: [], bg: null };
  var B = S.bd;

  if (on) {
    if (B.on) return true;
    B.on = true;
    B.bg = scene.background;
    B.list = [];
    var hide = function (o) {
      if (!o || o.__yt3dHid) return;
      B.list.push({ o: o, v: !!o.visible });
      o.visible = false;
      o.__yt3dHid = true;
    };
    hide(SPB.sky[k]);
    (SPB.stars[k] || []).forEach(hide);
    if (k === 'moon') hide(SPB.earthGroup);
    if (k === 'mars') {
      hide(SPB.phobos); hide(SPB.deimos);
      hide(SPB.domeShell && SPB.domeShell.mars);   /* 불투명 패널 돔 껍질 */
      (SPB.marsVest || []).forEach(hide);          /* 현관 복도·간판(카메라가 그 안에 선다) */
    }
    hide(D.mesh[k]);          /* 360° 브리핑 파노라마 반구 */
    hide(D.aur[k]);           /* 오로라 반구 — 영상 위에 빛이 겹치지 않게 */
    scene.background = null;
    if (state.renderer) { try { state.renderer.setClearAlpha(0); } catch (e0) {} }
  } else {
    if (!B.on) return false;
    B.on = false;
    (B.list || []).forEach(function (it) {
      if (it && it.o) { it.o.visible = it.v; try { delete it.o.__yt3dHid; } catch (e1) {} }
    });
    B.list = [];
    scene.background = B.bg || scene.background;
    if (state.renderer) { try { state.renderer.setClearAlpha(1); } catch (e2) {} }
  }
  return true;
}

/* 돔 유튜브 모드가 꺼졌는데 캔버스가 아직 투명이면 되돌린다 — 잔상·빈 돔 방지 */
function spbYt3dGuard() {
  var S = SPB_YT3D;
  if (!state.renderer || S.on) return false;
  try {
    if (state.renderer.getClearAlpha() !== 1) { state.renderer.setClearAlpha(1); return true; }
  } catch (e) {}
  return false;
}

/* 캔버스 상태를 안전하게 읽는다 — GPU 컨텍스트를 잃은 순간에도 던지지 않게 */
function spbYt3dCtxAlpha() {
  try {
    var r = state.renderer;
    if (!r || !r.getContextAttributes) return null;
    var a = r.getContextAttributes();
    return a ? !!a.alpha : null;
  } catch (e) { return null; }
}
function spbYt3dClearAlpha() {
  try {
    var r = state.renderer;
    if (!r || !r.getClearAlpha) return null;
    return +(r.getClearAlpha()).toFixed(2);
  } catch (e) { return null; }
}

/* 화면(판) 네 꼭짓점이 뷰포트 어디에 비치는지 — 검증·계산 공용 */
function spbYt3dQuad(sc, cam, verts) {
  var o = { l: 999, r: -999, t: 999, b: -999, n: 0 };
  var q = [];
  for (var i = 0; i < verts.length; i++) {
    var v = new THREE.Vector3().copy(sc.c)
      .addScaledVector(sc.r, verts[i][0])
      .addScaledVector(sc.u, verts[i][1]);
    var p = v.clone().project(cam);
    var x = (p.x * 0.5 + 0.5) * 100, y = (-p.y * 0.5 + 0.5) * 100;
    q.push({ x: +x.toFixed(1), y: +y.toFixed(1) });
    if (x < o.l) o.l = x; if (x > o.r) o.r = x;
    if (y < o.t) o.t = y; if (y > o.b) o.b = y;
    o.n++;
  }
  o.q = q;
  return o;
}

/* 화면 안쪽을 채운 비율(%) — 뷰포트를 격자로 찍어 두 화면이 덮는지 센다 */
function spbYt3dFill(scs, cam) {
  var quads = [];
  for (var i = 0; i < scs.length; i++) {
    if (!scs[i] || !scs[i].obj) continue;
    quads.push(spbYt3dQuad(scs[i], cam,
      [[-scs[i].w / 2, scs[i].h / 2], [scs[i].w / 2, scs[i].h / 2],
       [scs[i].w / 2, -scs[i].h / 2], [-scs[i].w / 2, -scs[i].h / 2]]).q);
  }
  function inside(q, px, py) {
    var res = false;
    for (var j = 0; j < q.length; j++) {
      var a = q[j], b = q[(j + 1) % q.length];
      if ((a.y > py) !== (b.y > py) && px < (b.x - a.x) * (py - a.y) / ((b.y - a.y) || 1e-9) + a.x) res = !res;
    }
    return res;
  }
  var NX = 25, NY = 45, hit = 0, tot = 0;
  for (var ix = 0; ix < NX; ix++) {
    for (var iy = 0; iy < NY; iy++) {
      var px = (ix + 0.5) / NX * 100, py = (iy + 0.5) / NY * 100;
      tot++;
      for (var k2 = 0; k2 < quads.length; k2++) if (inside(quads[k2], px, py)) { hit++; break; }
    }
  }
  return tot ? Math.round(hit / tot * 1000) / 10 : 0;
}

/* 검증용 상태 — 3D 스크린의 실제 자리·크기·transform·화면 좌표 */
function spbYt3dInfo() {
  var S = SPB_YT3D;
  var k = SPB.mode, cam = k ? SPB.cams[k] : null;
  var out = {
    ready: !!S.r, on: !!S.on, built: S.screens.length > 0,
    visible: !!(S.screens[0] && S.screens[0].obj && S.screens[0].obj.visible),
    count: S.screens.length, kind: S.kind, laid: S.laid, frames: S.frames,
    cfg: S.cfg,
    w: +(+S.w).toFixed(2), h: +(+S.h).toFixed(2),
    layer: (S.r ? getComputedStyle(S.r.domElement).display : 'none'),
    layerZ: (S.r ? getComputedStyle(S.r.domElement).zIndex : ''),
    pe: (S.r ? getComputedStyle(S.r.domElement).pointerEvents : ''),
    hasIframe: false,
    /* (?v=120) 돔 배경 처리 — 캔버스 투명도·걷어 둔 오브젝트 수 */
    canvas: { alpha: spbYt3dCtxAlpha(), clearAlpha: spbYt3dClearAlpha(),
              bg: (SPB.mode && SPB.scenes[SPB.mode] && SPB.scenes[SPB.mode].background)
                ? 'color' : null },
    backdrop: { on: !!S.bd && !!S.bd.on, hidden: (S.bd && S.bd.list ? S.bd.list.length : 0) },
    screens: []
  };
  var iframes = 0;
  for (var i = 0; i < S.screens.length; i++) {
    var sc = S.screens[i];
    var one = { i: i, w: +(+sc.w).toFixed(2), h: +(+sc.h).toFixed(2),
                c: sc.cx !== undefined ? { x: +sc.cx.toFixed(2), y: +sc.cy.toFixed(2), z: +sc.cz.toFixed(2) } : null,
                elPe: sc.el ? getComputedStyle(sc.el).pointerEvents : '',
                hasIframe: !!(sc.stage && sc.stage.querySelector('iframe')) };
    if (one.hasIframe) iframes++;
    try {
      if (sc.stage) {
        var r1 = sc.stage.getBoundingClientRect();
        one.stageBox = { t: Math.round(r1.top), l: Math.round(r1.left), w: Math.round(r1.width),
                         h: Math.round(r1.height), b: Math.round(r1.bottom), r: Math.round(r1.right) };
      }
    } catch (e0) {}
    if (cam && sc.obj && S.on) {
      try {
        var qp = spbYt3dQuad(sc, cam,
          [[-sc.w / 2, sc.h / 2], [sc.w / 2, sc.h / 2], [sc.w / 2, -sc.h / 2], [-sc.w / 2, -sc.h / 2]]);
        one.quad = { l: +qp.l.toFixed(1), r: +qp.r.toFixed(1), t: +qp.t.toFixed(1), b: +qp.b.toFixed(1) };
        one.corners = qp.q;
      } catch (e1) {}
    }
    out.screens.push(one);
  }
  out.hasIframe = iframes > 0;
  out.iframes = iframes;
  if (cam && S.on) {
    try { out.fill = spbYt3dFill(S.screens, cam); } catch (e2) {}
    out.cam = { x: +cam.position.x.toFixed(2), y: +cam.position.y.toFixed(2),
                z: +cam.position.z.toFixed(2), pitch: +state.pitch.toFixed(3),
                yaw: +state.yaw.toFixed(3) };
  }
  /* 이전 판(한 장)과의 호환 — 0번 화면의 영상 사각형 */
  if (out.screens.length) {
    out.vcorners = (out.screens[0].corners || []).slice();
    out.box = out.screens[0].stageBox || null;
    out.stageBox = out.screens[0].stageBox || null;
  }
  return out;
}

/* ── 유튜브 3D 화면의 조작 UI — 조작 바 + 접이식 서랍 ──────────────────
   · 조작 바(왼쪽 아래, 기존 자리) : 🛰 브리핑 · 🎬 유튜브 · 🔍 목록 · 🔊 소리 · ✕
   · 서랍(위) : 검색 입력 + 24편 카드 — 영상을 고르면 스스로 접힌다 */
function spbDomeDom() {
  if (SPB.dome.dom) return SPB.dome.dom;

  var bar = document.createElement('div');
  bar.id = 'spb-dome-bar';
  bar.innerHTML = '<button type="button" id="spb-dm-brief">🛰 브리핑</button>' +
    '<button type="button" id="spb-dm-yt">🎬 유튜브</button>' +
    '<button type="button" id="spb-dm-find" aria-pressed="false">🔍 목록</button>' +
    '<button type="button" id="spb-dm-play" aria-pressed="true" title="재생/일시정지">⏸ 멈춤</button>' +
    '<button type="button" id="spb-dm-sound" aria-pressed="true">🔊 소리</button>' +
    '<button type="button" id="spb-dm-off" title="돔 스크린 끄기">✕</button>';
  document.body.appendChild(bar);

  var ov = document.createElement('div');
  ov.id = 'spbDome';
  ov.innerHTML =
    '<div class="dt3-drawer" id="dt3-drawer">' +
      '<div class="dt3-head"><b id="dt-title">🎬 유튜브 · 돔 스크린</b>' +
        '<button type="button" id="dt-fold">▴ 접기</button></div>' +
      '<div class="dt-url"><input id="dt-input" type="text" inputmode="search" autocomplete="off" ' +
        'enterkeyhint="search" spellcheck="false" ' +
        'placeholder="유튜브 주소 · 영상 ID · 검색어 (예: 캐롤, 금 시세)">' +
        '<button type="button" id="dt-load">🔍 검색 / 열기</button></div>' +
      '<div class="dt-list" id="dt-list"></div>' +
      '<div class="dt-msg" id="dt-msg">🎬 돔 안에 걸 영상을 고르세요 — 고르면 서랍이 접히고 영상만 돔 벽에 크게 걸립니다</div>' +
    '</div>';
  document.body.appendChild(ov);

  var dom = {
    bar: bar, ov: ov,
    drawer: ov.querySelector('#dt3-drawer'),
    fold: ov.querySelector('#dt-fold'),
    list: ov.querySelector('#dt-list'),
    title: ov.querySelector('#dt-title'),
    input: ov.querySelector('#dt-input'),
    msg: ov.querySelector('#dt-msg'),
    load: ov.querySelector('#dt-load'),
    barBrief: bar.querySelector('#spb-dm-brief'),
    barYt: bar.querySelector('#spb-dm-yt'),
    barFind: bar.querySelector('#spb-dm-find'),
    barPlay: bar.querySelector('#spb-dm-play'),
    barSound: bar.querySelector('#spb-dm-sound'),
    barOff: bar.querySelector('#spb-dm-off')
  };
  SPB.dome.dom = dom;

  dom.barBrief.addEventListener('click', function () { spbDomeMode('brief'); });
  dom.barYt.addEventListener('click', function () {
    if (SPB.dome.mode === 'yt') spbYtDrawer();
    else spbYtTheater(true);
  });
  dom.barFind.addEventListener('click', function () { spbYtDrawer(); });
  dom.barPlay.addEventListener('click', function () { spbYtTogglePlay(); });
  dom.barSound.addEventListener('click', function () { spbYtToggleSound(); });
  dom.barOff.addEventListener('click', function () { spbDomeOff(); });
  dom.fold.addEventListener('click', function () { spbYtDrawer(false); });
  dom.load.addEventListener('click', function () { spbYtSubmit(); });
  dom.input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); spbYtSubmit(); }
  });
  spbYtSetKind(SPB_YT.kind);
  spbYtPaintList();
  return dom;
}

/* 서랍 열기/접기 — 영상을 고르면 접힌다 */
function spbYtDrawer(on) {
  var dom = SPB.dome.dom;
  if (!dom || !dom.drawer) return false;
  var o = (on === undefined) ? !dom.drawer.classList.contains('open') : !!on;
  if (SPB.dome.mode !== 'yt') o = false;
  dom.drawer.classList.toggle('open', o);
  if (dom.ov) dom.ov.classList.toggle('show', SPB.dome.mode === 'yt');
  if (dom.barFind) {
    dom.barFind.classList.toggle('on', o);
    dom.barFind.setAttribute('aria-pressed', o ? 'true' : 'false');
  }
  SPB_YT.full = !o;
  if (o) setTimeout(function () { try { if (dom.input) dom.input.focus(); } catch (e) {} }, 240);
  return o;
}

/* ── (?v=117) 🔍 검색어로 유튜브 영상 불러오기 ─────────────────────────── */

/* 검색어 → 단어 배열(한글은 띄어쓰기 기준) */
function spbYtWords(q) {
  return String(q || '').toLowerCase().split(/[\s,.!?·\/()'"\-]+/)
    .filter(function (w) { return w.length > 0; });
}

/* ① 내 채널(catalog.json 619편) 제목 매칭 — 네트워크 없이 즉시 */
function spbYtCatalogMatches(q, n) {
  var cat = null;
  try {
    cat = (typeof PANELS !== 'undefined' && PANELS && PANELS.catalog) || window.__CATALOG_FALLBACK__ || null;
  } catch (e0) { cat = window.__CATALOG_FALLBACK__ || null; }
  var list = (cat && cat.videos) || [];
  var words = spbYtWords(q);
  if (!list.length || !words.length) return [];
  var scored = [];
  for (var i = 0; i < list.length; i++) {
    var v = list[i] || {};
    var title = String(v.title || '').toLowerCase();
    var s = 0;
    for (var w = 0; w < words.length; w++) if (title.indexOf(words[w]) >= 0) s += 2;
    if (s) scored.push({ s: s, v: v });
  }
  scored.sort(function (a, b) { return b.s - a.s; });
  return scored.slice(0, n || 8).map(function (x) {
    return { id: x.v.id, title: x.v.title || '', src: '내 채널',
             sub: [x.v.date, '내 채널'].filter(Boolean).join(' · '),
             kind: (x.v.kind === 'video') ? 'wide' : 'vert' };
  });
}

/* 키 없는 공개 Piped API — 우리 기존 영화관 검색과 같은 목록을 쓴다 */
function spbYtPipedList() {
  try {
    if (typeof CN_PIPED !== 'undefined' && CN_PIPED && CN_PIPED.length) return CN_PIPED;
  } catch (e0) {}
  return ['https://api.piped.private.coffee', 'https://pipedapi.ducks.party'];
}
/* 8초 안에 답이 없으면 버린다(기존 cnFetchJson 이 있으면 그대로 재사용) */
function spbYtJson(url, ms) {
  try { if (typeof cnFetchJson === 'function') return cnFetchJson(url, ms || 6000); } catch (e0) {}
  var ctrl = (typeof AbortController === 'function') ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctrl) { try { ctrl.abort(); } catch (e) {} } }, ms || 6000);
  return fetch(url, ctrl ? { signal: ctrl.signal, mode: 'cors', cache: 'no-store' } : { mode: 'cors' })
    .then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (d) { clearTimeout(timer); return d; },
            function (e) { clearTimeout(timer); throw e; });
}

/* ② Piped — 인스턴스를 차례대로(첫 곳이 보통 1초 안에 답한다) */
function spbYtPipedSearch(q, seq) {
  var bases = spbYtPipedList();
  var qs = '/search?q=' + encodeURIComponent(q) + '&filter=videos&region=KR';
  var i = 0;
  function next() {
    if (seq !== SPB_YT_SR.seq) return Promise.reject(new Error('stale'));
    if (i >= bases.length) return Promise.reject(new Error('no-instance'));
    var base = bases[i++];
    SPB_YT_SR.tried.push(String(base).replace(/^https?:\/\//, '').split('/')[0]);
    return spbYtJson(base + qs, 6000).then(function (d) {
      var raw = ((d && d.items) || []).filter(function (it) {
        return it && it.type === 'stream' && /[?&]v=[A-Za-z0-9_-]{11}/.test(String(it.url || ''));
      });
      var items = raw.slice(0, 24).map(function (it) {
        var m = String(it.url || '').match(/[?&]v=([A-Za-z0-9_-]{11})/);
        var dur = Number(it.duration) || 0;
        var vert = (it.isShort === true) || (dur > 0 && dur <= 185) ||
                   /#shorts|쇼츠/i.test(String(it.title || ''));
        return { id: m ? m[1] : '', title: it.title || '',
                 sub: [it.uploaderName || '', (typeof cnFmtDur === 'function' ? cnFmtDur(dur) : '')].filter(Boolean).join(' · '),
                 kind: vert ? 'vert' : 'wide', src: '유튜브' };
      }).filter(function (o) { return o.id; });
      if (!items.length) throw new Error('empty');
      return items;
    }).catch(function () { return next(); });
  }
  return next();
}

/* ③ 마지막 길 — 유튜브 검색 페이지를 읽어 오는 공개 리더(키 없음 · CORS 허용) */
function spbYtJinaSearch(q, seq) {
  var url = 'https://r.jina.ai/https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
  var ctrl = (typeof AbortController === 'function') ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctrl) { try { ctrl.abort(); } catch (e) {} } }, 9000);
  return fetch(url, ctrl ? { signal: ctrl.signal, mode: 'cors', cache: 'no-store' } : { mode: 'cors' })
    .then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.text();
    }).then(function (txt) {
      clearTimeout(timer);
      if (seq !== SPB_YT_SR.seq) return [];
      var out = [], seen = {}, lines = String(txt || '').split('\n');
      for (var i = 0; i < lines.length; i++) {
        var m = lines[i].match(/\[([^\]\[]{3,180})\]\(https?:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})/);
        if (!m || seen[m[2]]) continue;
        seen[m[2]] = 1;
        out.push({ id: m[2], title: m[1].replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\s+/g, ' ').trim(),
                   sub: '유튜브', kind: 'vert', src: '유튜브' });
        if (out.length >= 18) break;
      }
      return out;
    }, function (e) { clearTimeout(timer); throw e; });
}

/* 결과 카드 그리기 — 앞에 ↩ 최신 쇼츠, 뒤에 안내·↗ 유튜브 열기 카드 */
function spbYtPaintResults(items, state, note) {
  var dom = SPB.dome.dom;
  if (!dom || !dom.list) return 0;
  var S = SPB_YT_SR;
  dom.list.innerHTML = '';

  var back = document.createElement('button');
  back.type = 'button';
  back.className = 'dt-card dt-back';
  back.innerHTML = '<i>↩</i><b>최신 쇼츠 목록</b><span>눌러서 원래 목록으로</span>';
  back.addEventListener('click', function () { spbYtClearResults(); });
  dom.list.appendChild(back);

  (items || []).forEach(function (o) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'dt-card' + (SPB_YT.id === o.id ? ' on' : '');
    b.setAttribute('data-id', o.id);
    b.setAttribute('data-src', o.src || '');
    b.setAttribute('data-kind', o.kind || '');
    b.innerHTML = '<img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + o.id + '/mqdefault.jpg">' +
      '<b>' + spbEsc(o.title || o.id) + '</b>' +
      '<span>' + spbEsc([o.src, o.sub].filter(Boolean).join(' · ')) + '</span>';
    b.addEventListener('click', function () { spbYtPlay(o.id, o.title, o.kind); });
    dom.list.appendChild(b);
  });

  var msg = note || '';
  if (!msg && state === 'loading') msg = '🕐 유튜브에서 찾는 중…';
  else if (!msg && state === 'fail') msg = '유튜브 검색이 잠시 응답하지 않습니다 — ↗ 카드로 유튜브에서 직접 찾아보세요';
  else if (!msg && state === 'ok' && !(items || []).length) msg = '검색 결과가 없습니다 — 다른 검색어로 찾아보세요';
  if (msg) {
    var n = document.createElement('div');
    n.className = 'dt-card dt-note';
    n.innerHTML = '<b>' + spbEsc(msg) + '</b>';
    dom.list.appendChild(n);
  }
  if (state === 'fail') {
    var go = document.createElement('button');
    go.type = 'button';
    go.className = 'dt-card dt-open';
    go.innerHTML = '<i>↗</i><b>유튜브에서 「' + spbEsc(S.q) + '」 직접 찾기</b><span>새 탭에서 열립니다</span>';
    go.addEventListener('click', function () {
      try {
        window.open('https://www.youtube.com/results?search_query=' + encodeURIComponent(S.q), '_blank', 'noopener');
      } catch (e) {}
    });
    dom.list.appendChild(go);
  }
  try { dom.list.scrollLeft = 0; } catch (e) {}
  return (items || []).length;
}

/* 원래 「최신 쇼츠 24편」 목록으로 */
function spbYtClearResults() {
  SPB_YT_SR.seq++;
  SPB_YT_SR.q = '';
  SPB_YT_SR.state = '';
  SPB_YT_SR.items = [];
  SPB_YT_SR.total = 0;
  spbYtPaintList();
  spbYtSay('📺 최신 쇼츠 목록으로 돌아왔습니다');
  return true;
}

/* 검색 시작 — ① 내 채널 즉시 → ② Piped → ③ 공개 리더 */
function spbYtSearch(q) {
  q = String(q || '').trim();
  var dom = spbDomeDom();
  if (!dom) return false;
  if (!q) { spbYtSay('🔍 검색어를 넣어 주세요 — 예: 캐롤, 금 시세, 재즈'); return false; }
  if (!SPB.dome.on) spbDomeOn(true);
  if (SPB.dome.mode !== 'yt') spbDomeMode('yt');

  var now = function () { return (window.performance && performance.now) ? performance.now() : Date.now(); };
  var S = SPB_YT_SR;
  var t0 = now();
  S.q = q; S.seq++; S.state = 'loading'; S.src = ''; S.items = []; S.total = 0;
  S.local = 0; S.ms = 0; S.err = ''; S.tried = [];
  var seq = S.seq;

  var mine = spbYtCatalogMatches(q, 8);
  S.local = mine.length;
  spbYtPaintResults(mine, 'loading',
    mine.length ? '🕐 유튜브에서 「' + q + '」 찾는 중… 내 채널 ' + mine.length + '편은 위에 먼저'
                : '🕐 유튜브에서 「' + q + '」 찾는 중…');
  var played = false;
  if (mine.length) { spbYtPlay(mine[0].id, mine[0].title, mine[0].kind, true, true); played = true; }

  function done(items, src) {
    if (seq !== S.seq) return;
    S.state = 'ok'; S.src = src; S.items = items; S.total = items.length;
    S.ms = Math.round(now() - t0);
    var all = mine.concat(items);
    spbYtPaintResults(all, 'ok', '');
    if (!played && items.length) spbYtPlay(items[0].id, items[0].title, items[0].kind, false, true);
    spbYtSay('🔍 「' + q + '」 ' + all.length + '개 — ' +
      (src === 'piped' ? '유튜브 검색' : '유튜브') + ' 결과입니다 · 카드를 누르면 그 영상으로 바뀝니다');
  }
  function fail(reason) {
    if (seq !== S.seq) return;
    S.ms = Math.round(now() - t0);
    if (mine.length) {                       /* 내 채널 결과는 있으니 그것으로 만족한다 */
      S.state = 'local';
      spbYtPaintResults(mine, 'local', '');
      spbYtSay('🔍 「' + q + '」 내 채널 ' + mine.length + '편 — 유튜브 전체 검색은 잠시 응답하지 않습니다');
      return;
    }
    S.state = 'fail';
    S.err = String(reason || 'no-instance');
    spbYtPaintResults([], 'fail', '');
    spbYtSay('⚠️ 유튜브 검색이 잠시 응답하지 않습니다 — 「↗ 유튜브에서 직접 찾기」 카드로 주소를 가져와 주세요');
  }
  spbYtPipedSearch(q, seq).then(function (items) {
    if (seq !== S.seq) return;
    if (items && items.length) { done(items, 'piped'); return; }
    spbYtJinaSearch(q, seq).then(function (items2) {
      if (items2 && items2.length) done(items2, 'jina'); else fail('empty');
    }, function () { fail('jina'); });
  }, function () {
    if (seq !== S.seq) return;
    spbYtJinaSearch(q, seq).then(function (items2) {
      if (items2 && items2.length) done(items2, 'jina'); else fail('empty');
    }, function () { fail('no-instance'); });
  });
  return true;
}

/* 입력창 내용 → 영상 ID 면 바로 재생, 아니면 검색 */
function spbYtParseInfo(text) {
  var s = String(text || '').trim();
  var id = spbYtParse(s);
  if (!id) return { id: '', kind: '' };
  var kind = /\/shorts\//i.test(s) ? 'vert' : (/^[A-Za-z0-9_-]{11}$/.test(s) ? '' : 'wide');
  return { id: id, kind: kind };
}
function spbYtSubmit() {
  var dom = spbDomeDom();
  if (!dom) return false;
  var raw = String(dom.input ? dom.input.value : '').trim();
  if (!raw) { spbYtSay('🔍 유튜브 주소·영상 ID 또는 검색어(예: 캐롤)를 넣어 주세요'); return false; }
  var info = spbYtParseInfo(raw);
  try { if (dom.input) dom.input.blur(); } catch (e0) {}
  if (info.id) return spbYtPlay(info.id, '', info.kind);
  if (/^(https?:\/\/|www\.)/i.test(raw)) {
    spbYtSay('⚠️ 유튜브(youtube.com · youtu.be) 주소만 열 수 있습니다 — 검색어라면 주소가 아닌 말로 넣어 주세요');
    return false;
  }
  return spbYtSearch(raw);
}

/* 영상 비율 정하기 — 'vert'(9:16) · 'wide'(16:9). 3D 화면 크기도 함께 바꾼다 */
function spbYtSetKind(kind) {
  kind = (kind === 'vert' || kind === 'wide') ? kind : '';
  if (!kind) return SPB_YT.kind;
  SPB_YT.kind = kind;
  SPB_YT3D.kind = kind;
  if (SPB_YT3D.on) { try { spbYt3dLayout(); spbYt3dTick(); } catch (e) {} }
  spbYtHint();
  return kind;
}

/* 화면 맞추기 — (?v=119) 3D 스크린의 크기·자리를 지금 시야에 맞춘다 */
function spbYtFit() {
  var r = null;
  try { r = spbYt3dLayout(); } catch (e0) { r = null; }
  if (r) { try { spbYt3dTick(); } catch (e1) {} }
  spbYtPaintZoom();
  return r;
}

/* ⛶ 풀 돔 화면 — (?v=119) 서랍을 접어 영상만 돔 안에 크게 남긴다 */
function spbYtFull(on) {
  var dom = spbDomeDom();
  if (!dom) return false;
  on = (on === undefined) ? !SPB_YT.full : !!on;
  if (on) {
    if (!SPB.dome.on) spbDomeOn(true);
    if (SPB.dome.mode !== 'yt') spbDomeMode('yt');
  }
  SPB_YT.full = on;
  spbYtDrawer(!on);
  try { spbYt3dLayout(); spbYt3dTick(); } catch (e2) {}
  spbYtHint();
  if (on) spbYtSay('🎬 돔 스크린 — 영상만 돔 안에 걸렸습니다 · 「🔍 목록」으로 다시 고르세요');
  else spbYtSay('🔍 목록을 열었습니다 — 다른 영상을 고르면 다시 접힙니다');
  return true;
}

/* (?v=119) 화면 크기 — 「⛶ 돔 꽉채움」 ↔ 「🖼 여유 있게」 (3D 스크린 배율) */
function spbYtPaintZoom() {
  var dom = SPB.dome.dom;
  if (!dom || !dom.barFind) return false;
  return (SPB_YT.zoom !== 'fit');
}
function spbYtZoom(z) {
  var Y = SPB_YT;
  if (z === undefined || z === null) z = (Y.zoom === 'fit') ? 'fill' : 'fit';
  Y.zoom = (z === 'fit') ? 'fit' : 'fill';
  spbYtPaintZoom();
  spbYtHint();
  try { spbYt3dLayout(); spbYt3dTick(); } catch (e0) {}
  spbYtSay(Y.zoom === 'fit'
    ? '🖼 여유 있게 — 돔 스크린이 한 걸음 작아져 전체가 잘 보입니다'
    : '⛶ 돔 꽉채움 — 화면 시야에 맞춰 크게 걸었습니다');
  return Y.zoom;
}

/* 안내 줄 — 지금 조작을 짧게 알린다 */
function spbYtHint() {
  var dom = SPB.dome.dom, Y = SPB_YT;
  var t = (Y.kind === 'wide')
    ? '🖐 화면을 끌면 시점이 돌아가고, 돔 벽의 유튜브 화면도 3D 로 함께 움직입니다'
    : '🖐 세로 쇼츠는 시야를 가득 채웁니다 · 화면을 끌면 돔 안에서 3D 로 따라 움직입니다';
  if (dom && dom.msg && !Y.say) dom.msg.textContent = t;
  return t;
}

/* (?v=119) 2D 시어터 시절의 별빛·돔 골조·360° 회전은 3D 화면이 대신한다 */
function spbYtStars() { return true; }
function spbYtRibsSvg() { return ''; }
function spbYtRibs() { return true; }
function spbYtParApply() { return null; }
function spbYtParTick() { SPB_YT_PAR.timer = 0; return false; }
function spbYtPar(on) { SPB_YT_PAR.auto = !!on; return false; }
function spbYtParInit() { return true; }
var SPB_YT_PAR = { ry: 0, rx: 0, auto: false, drag: false, seq: 0, timer: 0,
                   t0: 0, moves: 0, lastMoves: 0, userRy: 0, userRx: 0 };

/* 목록 — 최신 쇼츠 카드(썸네일 한 장) */
function spbYtPaintList() {
  var dom = SPB.dome.dom;
  if (!dom || !dom.list) return 0;
  var items = spbYtListItems().slice(0, 24);
  dom.list.innerHTML = '';
  items.forEach(function (o) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'dt-card' + (SPB_YT.id === o.id ? ' on' : '');
    b.setAttribute('data-id', o.id);
    b.setAttribute('data-kind', o.kind || '');
    b.innerHTML = '<img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + o.id + '/mqdefault.jpg">' +
      '<b>' + spbEsc(o.title || o.id) + '</b>' +
      '<span>' + spbEsc([o.tag, o.sub].filter(Boolean).join(' · ')) + '</span>';
    b.addEventListener('click', function () { spbYtPlay(o.id, o.title, o.kind); });
    dom.list.appendChild(b);
  });
  return items.length;
}
function spbEsc(s) {
  return String(s === undefined || s === null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* 모드 전환 — 🛰 브리핑(3D 파노라마) ↔ 🎬 유튜브(돔 벽면 3D 스크린) */
function spbDomeMode(mode) {
  var k = SPB.mode;
  if (!k) return false;
  if (!SPB.dome.on) spbDomeOn(true);
  var dom = spbDomeDom();
  var yt = (mode === 'yt');
  SPB.dome.mode = yt ? 'yt' : 'brief';
  if (dom && dom.ov) dom.ov.classList.toggle('show', yt);
  if (yt) {
    document.body.classList.add('dome-yt3d');
    spbYt3dShow();
    if (dom && dom.title) {
      dom.title.textContent = '🎬 유튜브 · ' +
        (k === 'moon' ? '달 본부' : '화성 기지') + ' 돔 스크린';
    }
  } else {
    spbYt3dHide();
    spbYtStopFrame();
    spbYtDrawer(false);
    SPB_YT.full = false;
    document.body.classList.remove('dome-yt3d');
  }
  /* (?v=116) 유튜브 화면 동안에도 360° 돔은 꺼지지 않는다 — 글자만 걷고
     별빛·네온만 남긴 은은한 극장 천장으로 다시 그린다(진짜 돔 극장 느낌) */
  spbDomePaint(k, true);
  spbDomeBarSync();
  return true;
}

/* 유튜브 열기 — 영상이 없으면 최신 쇼츠를 바로 돔 벽에 건다(누른 손짓 안에서 → 소리 허용) */
function spbYtTheater(autoPlay) {
  var k = SPB.mode;
  if (!k) return false;
  if (!SPB.dome.on) spbDomeOn(true);
  spbDomeMode('yt');
  spbYtDrawer(true);
  if (autoPlay !== false && !SPB_YT.frames.length) {
    var items = spbYtListItems();
    if (items.length) spbYtPlay(items[0].id, items[0].title, items[0].kind, false, true);
    else spbYtSay('📺 목록이 비어 있습니다 — 위 검색창에 유튜브 주소나 검색어를 넣어 주세요');
  }
  var dom = SPB.dome.dom;
  if (dom && dom.input) { try { dom.input.blur(); } catch (e) {} }
  setTimeout(function () { try { spbYtFit(); } catch (e2) {} }, 80);
  return true;
}

/* 영상 걸기 — kind: 'vert'(세로 쇼츠) · 'wide'(가로) · 생략하면 지금 비율 유지
   (?v=119) iframe 은 2D 덮개가 아니라 돔 안 CSS3DObject 안에 들어간다 */
function spbYtPlay(id, title, kind, quiet, auto) {
  id = String(id || '');
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) { spbYtSay('⚠️ 영상 ID 가 올바르지 않습니다'); return false; }
  var dom = spbDomeDom();
  if (!dom) return false;
  if (!SPB.dome.on) spbDomeOn(true);
  SPB.dome.mode = 'yt';
  if (dom.ov) dom.ov.classList.add('show');
  spbDomeBarSync();
  if (kind) spbYtSetKind(kind);
  spbYt3dShow();
  /* 목록에서 직접 고르면 서랍을 접어 영상만 남긴다 — 이미 걸린 영상을 다시 골라도 접힌다 */
  if (!auto) { try { spbYtDrawer(false); } catch (eDr) {} }

  var Y = SPB_YT, S = SPB_YT3D;
  if (Y.frame && Y.id === id) {
    spbYtCmd('playVideo');
    spbYtAskSound();
    try { spbYt3dLayout(); spbYt3dTick(); } catch (e0) {}
    return true;
  }

  spbYtStopFrame(true);
  /* (?v=121) 화면 두 장 — 왼쪽(0)은 소리, 오른쪽(1)은 무음. 같은 영상을 함께 튼다 */
  var made = [];
  for (var si = 0; si < S.screens.length; si++) {
    var f = document.createElement('iframe');
    f.id = 'dt-frame-' + si;
    f.setAttribute('title', si ? '돔 스크린 유튜브(오른쪽·무음)' : '돔 스크린 유튜브');
    f.setAttribute('allow', 'autoplay; encrypted-media; fullscreen; picture-in-picture');
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('frameborder', '0');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    f.src = 'https://www.youtube.com/embed/' + id +
      '?autoplay=1&mute=' + (si ? '1' : '0') +
      '&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=' +
      encodeURIComponent(spbYtOrigin());
    var st = S.screens[si].stage;
    if (st) {
      st.innerHTML = '';
      st.appendChild(f);
      /* 영상이 뜨기 전(·임베드가 막힌 때)에도 돔이 비지 않게 — 유튜브 썸네일을 깔아 둔다 */
      try {
        st.style.backgroundImage =
          "url('https://i.ytimg.com/vi/" + id + "/maxresdefault.jpg')," +
          "url('https://i.ytimg.com/vi/" + id + "/hqdefault.jpg')";
        st.style.backgroundSize = 'cover, cover';
        st.style.backgroundPosition = 'center, center';
      } catch (eBg) {}
    }
    made.push(f);
  }
  try { spbYt3dArt(id); } catch (eArt) {}
  for (var ei = 0; ei < S.screens.length; ei++) {
    if (S.screens[ei].empty) S.screens[ei].empty.style.display = 'none';
  }
  Y.frames = made;
  Y.frame = made[0] || null;
  Y.id = id; Y.title = title || ''; Y.ready = false; Y.error = 0;
  Y.state = -1; Y.muted = null; Y.queue = []; Y.playing = true; Y.soundOn = true;
  /* (?v=117) 임베드 금지(101·150) 영상이면 다음 카드로 3번까지 넘긴다 —
     단, 방문자가 직접 고른 카드는 넘기지 않고 안내만 한다(고른 영상이 바뀌면 헷갈린다) */
  Y.skipLeft = auto ? 3 : 0;
  if (dom.title) {
    dom.title.textContent = '🎬 ' + (title ? title : ((SPB.mode === 'moon' ? '달 본부' : '화성 기지') + ' 돔 스크린'));
  }
  spbYtPaintSound();
  spbYtListen();
  spbYtAskSound();                 /* ← 누른 손짓 안에서 음성까지 */
  if (!quiet) spbYtSay('🎬 돔 벽에 유튜브가 걸렸습니다 — 끌어서 둘러보세요 · 🔊 소리 단추로 음성을 켜고 끕니다');
  try { spbYt3dLayout(); spbYt3dTick(); } catch (e1) {}
  /* 목록에서 직접 고르면 서랍을 접어 영상만 남긴다(자동재생·검색 미리보기는 열어 둔다) */
  if (!auto) spbYtDrawer(false);
  var cards = dom.list ? dom.list.querySelectorAll('.dt-card') : [];
  for (var i = 0; i < cards.length; i++) cards[i].classList.toggle('on', cards[i].getAttribute('data-id') === id);
  return true;
}

/* 음성 켜기 — unMute + setVolume(100) + playVideo 를 손짓 흐름 안에서 반복 */
function spbYtAskSound() {
  var Y = SPB_YT;
  if (!Y.frames.length) return false;
  Y.soundOn = true;
  Y.playing = true;
  spbYtPaintSound();
  var n = 0;
  function shoot() {
    if (!Y.frames.length) return;
    spbYtCmdTo(0, 'unMute');
    spbYtCmdTo(0, 'setVolume', [Y.volume]);
    spbYtCmdTo(0, 'playVideo');
    spbYtMuteSecond();                    /* 오른쪽 화면은 언제나 무음 */
    if (Y.muted === false) return;
    if (++n >= 5) return;
    setTimeout(shoot, 620);
  }
  shoot();
  setTimeout(function () {
    var y = SPB_YT;
    if (!y.frame || !y.soundOn) return;
    if (y.muted === true) spbYtSay('🔇 브라우저가 소리를 막았습니다 — [🔊 소리] 단추를 한 번 누르면 음성이 나옵니다');
  }, 3400);
  return true;
}
function spbYtToggleSound() {
  var Y = SPB_YT;
  if (!Y.frames.length) {
    spbYtSay('먼저 들을 영상을 골라 주세요');
    return false;
  }
  if (Y.soundOn) {
    spbYtCmd('mute');
    Y.soundOn = false; Y.muted = true; Y.playing = false;
    spbYtPaintSound();
    spbYtSay('🔇 유튜브 소리를 껐습니다 — 우주 음향이 다시 들립니다');
  } else {
    return spbYtAskSound();
  }
  return true;
}
/* (?v=120) ⏯ 재생/일시정지 — 유튜브 iframe 이 캔버스 뒤에 있어도 조작 바에서 확실하게 */
function spbYtTogglePlay() {
  var Y = SPB_YT;
  if (!Y.frames.length) { spbYtSay('먼저 들을 영상을 골라 주세요'); return false; }
  Y.toggleAt = (window.performance && performance.now) ? performance.now() : Date.now();
  if (Y.playing) {
    spbYtCmd('pauseVideo');
    Y.playing = false;
    spbYtPaintPlay();
    spbYtSay('⏸ 영상을 멈줬습니다 — [⏵ 재생] 을 누르면 이어서 나옵니다');
    return true;
  }
  spbYtCmd('playVideo');
  Y.playing = true;
  spbYtPaintPlay();
  return spbYtAskSound();
}
function spbYtPaintPlay() {
  var dom = SPB.dome.dom;
  if (!dom || !dom.barPlay) return false;
  var on = !!SPB_YT.playing && SPB_YT.frames.length > 0;
  dom.barPlay.textContent = on ? '⏸ 멈춤' : '⏵ 재생';
  dom.barPlay.setAttribute('aria-pressed', on ? 'true' : 'false');
  return on;
}
function spbYtPaintSound() {
  var dom = SPB.dome.dom;
  if (!dom || !dom.barSound) return;
  var on = !!SPB_YT.soundOn;
  var b = dom.barSound;
  b.textContent = on ? '🔊 소리' : '🔇 소리';
  b.classList.toggle('off', !on);
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
  spbYtPaintPlay();
}
function spbYtSay(msg) {
  SPB_YT.say = String(msg || '');
  var dom = SPB.dome.dom;
  if (dom && dom.msg) dom.msg.textContent = SPB_YT.say;
  /* 서랍이 접혀 있으면 안내가 안 보인다 → 짧게 토스트로도 알린다 */
  try {
    var closed = !(dom && dom.drawer && dom.drawer.classList.contains('open'));
    if (closed && msg && typeof toast === 'function') toast(SPB_YT.say, 2600);
  } catch (e) {}
}
/* 플레이어 걷어내기 — (?v=119) 상자는 CSS3D 화면 안 .yt3d-stage */
function spbYtStopFrame(keepEl) {
  var Y = SPB_YT, S = SPB_YT3D;
  if (Y.frames.length) {
    try { spbYtCmd('stopVideo'); } catch (e0) {}
    for (var i = 0; i < Y.frames.length; i++) {
      var fr = Y.frames[i];
      try { if (fr && fr.parentNode) fr.parentNode.removeChild(fr); } catch (e1) {}
    }
  }
  Y.frames = []; Y.frame = null;
  Y.id = ''; Y.title = ''; Y.ready = false; Y.error = 0;
  Y.state = -1; Y.muted = null; Y.queue = []; Y.playing = false; Y.soundOn = true;
  for (var j = 0; j < S.screens.length; j++) {
    var sc = S.screens[j];
    if (sc.stage) { sc.stage.innerHTML = ''; sc.stage.style.backgroundImage = ''; }
    if (sc.amb) sc.amb.style.backgroundImage = '';
    if (sc.empty && !keepEl) sc.empty.style.display = '';
  }
  var dom = SPB.dome.dom;
  if (dom && dom.title) dom.title.textContent = '🎬 유튜브 · 돔 스크린';
  spbYtPaintSound();
}
/* 다음 카드로 — 임베드 금지(101·150) 영상에 걸렸을 때 자동으로 넘어간다 */
function spbYtNext(auto) {
  var dom = SPB.dome.dom;
  if (!dom || !dom.list) return false;
  var cards = Array.prototype.slice.call(dom.list.querySelectorAll('.dt-card[data-id]'));
  if (cards.length < 2) return false;
  var i = 0;
  for (var j = 0; j < cards.length; j++) {
    if (cards[j].getAttribute('data-id') === SPB_YT.id) { i = j; break; }
  }
  var nxt = cards[(i + 1) % cards.length];
  var id = nxt.getAttribute('data-id');
  if (!id || id === SPB_YT.id) return false;
  var t = nxt.querySelector('b');
  return spbYtPlay(id, (t && t.textContent) || '', nxt.getAttribute('data-kind') || '', true, !!auto);
}
/* 다른 화면(우주 음향 덕킹)이 참고하는 값 */
function spbYtPlaying() {
  var Y = SPB_YT;
  if (!Y.frames.length) return false;
  if (!Y.playing) return false;
  return true;
}


/* 매 프레임 — 오로라·시세 띠를 흘려 보내고 45초마다 파노라마를 갱신한다.
   (다시 그리지 않고 텍스처 offset 만 움직이므로 폰에서도 부드럽다) */
function spbDomeTick(dt, t) {
  var D = SPB.dome, k = SPB.mode;
  if (!k || !D.on) return;
  var tk = D.tkTex && D.tkTex[k], au = D.aurTex && D.aurTex[k], am = D.aur && D.aur[k];
  if (tk) tk.offset.x = (tk.offset.x - dt * 0.028) % 1;
  if (au) au.offset.x = (au.offset.x + dt * 0.0075) % 1;
  if (am) am.material.opacity = 0.44 + 0.10 * Math.sin(t * 0.7);
  if (D.mode !== 'yt' && t - (D.paintedAt || 0) > 45) spbDomePaint(k);
}

/* 검증용 상태 */
function spbDomeInfo() {
  var D = SPB.dome, k = SPB.mode;
  var geo = (k && D.mesh[k]) ? D.mesh[k].geometry : null;
  var pr = geo && geo.parameters ? geo.parameters : {};
  var out = { on: !!D.on, mode: D.mode || 'brief', kind: k,
    screen: !!(k && D.mesh[k]), visible: !!(k && D.mesh[k] && D.mesh[k].visible),
    /* (?v=116) 360° 풀 돔 — phiLength 2π · 반구(꼭대기→바닥) · 겹 3장 */
    phiLength: pr.phiLength ? +pr.phiLength.toFixed(4) : 0,
    thetaLength: pr.thetaLength ? +pr.thetaLength.toFixed(4) : 0,
    texW: D.cv[k] ? D.cv[k].width : 0, texH: D.cv[k] ? D.cv[k].height : 0,
    aurora: !!(k && D.aur[k] && D.aur[k].visible),
    ticker: !!(k && D.tick[k] && D.tick[k].visible),
    tickOffset: (k && D.tkTex[k]) ? +D.tkTex[k].offset.x.toFixed(3) : null,
    ambient: !!D.ambient,
    boardsHidden: SPB.boards.length ? !SPB.boards[0].mesh.visible : null,
    cover: spbDomeCover(),
    radius: k ? +(spbR(k) - 0.55).toFixed(2) : null,
    domeR: k ? spbR(k) : null,
    painted: !!D.tex[k], paintedAt: +(D.paintedAt || 0).toFixed(1),
    barShown: !!(D.dom && D.dom.bar.classList.contains('show')),
    theater: !!(D.dom && D.dom.ov.classList.contains('show')),
    bodyDome: document.body.classList.contains('dome-yt3d'),
    hudLabel: SPB.dom.dome ? SPB.dom.dome.textContent : '',
    list: D.dom && D.dom.list ? D.dom.list.querySelectorAll('.dt-card').length : 0,
    /* (?v=119) 3D 돔 벽면 스크린 — CSS3DRenderer 상태 */
    full: !!SPB_YT.full,
    drawer: !!(D.dom && D.dom.drawer && D.dom.drawer.classList.contains('open')),
    zoom: SPB_YT.zoom,
    css3d: spbYt3dInfo(),
    fit: { kind: SPB_YT.kind, w: SPB_YT.fitW, h: SPB_YT.fitH },
    hint: (D.dom && D.dom.msg) ? D.dom.msg.textContent : '',
    sr: { q: SPB_YT_SR.q, state: SPB_YT_SR.state, src: SPB_YT_SR.src,
          count: SPB_YT_SR.total, local: SPB_YT_SR.local, ms: SPB_YT_SR.ms,
          err: SPB_YT_SR.err, tried: SPB_YT_SR.tried.slice(0, 6) },
    yt: { id: SPB_YT.id, kind: SPB_YT.kind, ready: SPB_YT.ready, error: SPB_YT.error, state: SPB_YT.state,
          muted: SPB_YT.muted, soundOn: !!SPB_YT.soundOn, playing: spbYtPlaying(),
          src: SPB_YT.frame ? String(SPB_YT.frame.src || '') : '',
          allow: SPB_YT.frame ? String(SPB_YT.frame.getAttribute('allow') || '') : '',
          frames: SPB_YT.frames.map(function (f) {
            return { src: String((f && f.src) || '').replace(/^.*embed\//, '').slice(0, 30),
                     ready: !!(f && f.__ytReady), last: (f && f.__ytLast) || '',
                     cmds: (f && f.__ytCmds) || 0 };
          }),
          muteSent: SPB_YT.muteSent || 0,
          soundLabel: D.dom && D.dom.barSound ? D.dom.barSound.textContent : '',
          say: SPB_YT.say }
  };
  if (k && D.mesh[k]) {
    var cam = SPB.cams[k];
    var p = new THREE.Vector3(0, spbR(k) * 0.72, 0);
    if (cam) {
      var v = p.clone().project(cam);
      out.sx = +((v.x * 0.5 + 0.5) * 100).toFixed(1);
      out.sy = +((-v.y * 0.5 + 0.5) * 100).toFixed(1);
      out.front = v.z < 1;
    }
  }
  return out;
}

/* 포털을 직접 눌렀을 때 */
function spbGateTap(act) {
  if (SPB.mode) return;
  if (act === 'moon' || act === 'mars') { spbEnter(act); return; }
  spbShowPrompt(true);
  toast('🌙 달 분점 또는 🔴 화성 분점을 고르세요', 2600);
}

/* 분점 안 탭 — 포털 링·전광판 */
function spbSpaceTap(clientX, clientY) {
  if (!SPB.mode) return false;
  var scene = SPB.scenes[SPB.mode], cam = SPB.cams[SPB.mode];
  if (!scene || !cam) return false;
  var rc = new THREE.Raycaster();
  var pt = new THREE.Vector2((clientX / window.innerWidth) * 2 - 1,
                             -(clientY / window.innerHeight) * 2 + 1);
  rc.setFromCamera(pt, cam);
  var hits = rc.intersectObjects(scene.children, true);
  for (var i = 0; i < hits.length; i++) {
    var o = hits[i].object, h = o && o.userData && o.userData.hit;
    if (!h) continue;
    if (h.act === 'home') { spbLeave(); return true; }
    if (h.act === 'other') { spbEnter(SPB.mode === 'moon' ? 'mars' : 'moon'); return true; }
    if (h.act === 'board') {
      toast(SPB.mode === 'moon' ? '📊 달 본부 전광판 — 매매 중인 상품 실시간 현황 (positions.json)'
                                : '📊 화성 기지 전광판 — 매매 중인 상품 실시간 현황 (positions.json)', 3200);
      return true;
    }
    /* 🪙 (?v=105) 달 본부 돔 안 상품 정보 거래소 판넬 */
    if (h.act === 'exchange') {
      if (typeof exchOpen === 'function') { try { exchOpen(); } catch (e) {} }
      else toast('🪙 거래소를 준비하고 있습니다', 2000);
      return true;
    }
    /* (?v=107) 화성 — 자원 노드 시추 · 기상 관제 콘솔 */
    if (h.act === 'drill') {
      if (typeof mrsDrill === 'function') mrsDrill(h.id);
      return true;
    }
    if (h.act === 'wx') {
      if (typeof mrsWxOpen === 'function') mrsWxOpen();
      return true;
    }
  }
  return false;
}

/* 시점 상하 한계 — 분점에서는 하늘(지구·위성)까지 올려다본다 */
function spbPitchRange() { return [-1.35, 1.35]; }

/* 창 크기 — 분점 카메라 종횡비 */
window.addEventListener('resize', function () {
  try {
    var ar = window.innerWidth / window.innerHeight;
    ['moon', 'mars'].forEach(function (k) {
      var c = SPB.cams[k];
      if (c) { c.aspect = ar; c.updateProjectionMatrix(); }
    });
    if (SPB.warpCam) { SPB.warpCam.aspect = ar; SPB.warpCam.updateProjectionMatrix(); }
  } catch (e) {}
});

/* 캔버스 탭 — 분점 안에서만 (본점 탭 판정은 pickAt 이 그대로 담당) */
(function () {
  var downX = 0, downY = 0, moved = 0, down = false;
  function onDown(e) {
    if (e.target && e.target.closest && e.target.closest('#space-prompt,#spaceHud')) { down = false; return; }
    down = true; downX = e.clientX; downY = e.clientY; moved = 0;
  }
  function onMove(e) { if (down) moved += Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY), downX = e.clientX, downY = e.clientY; }
  function onUp(e) {
    if (!down) return;
    down = false;
    if (!SPB.mode) return;
    var slack = (e.pointerType === 'touch') ? 24 : 12;
    if (moved < slack) spbSpaceTap(e.clientX, e.clientY);
  }
  window.addEventListener('pointerdown', onDown, true);
  window.addEventListener('pointermove', onMove, true);
  window.addEventListener('pointerup', onUp, true);
})();

/* ── 전역 공개 — template(__gallery·tower·로더)이 이 이름으로 읽는다 ── */
window.SPB = SPB; window.spbClamp = spbClamp; window.spbCv = spbCv; window.spbRng = spbRng; window.spbFont = spbFont; window.spbTex = spbTex;
window.spbGeo = spbGeo; window.spbR = spbR; window.spbDomeShell = spbDomeShell; window.spbDoorBand = spbDoorBand; window.spbDoorTorus = spbDoorTorus; window.spbResolveSolids = spbResolveSolids;
window.spbResolveVest = spbResolveVest; window.spbResolveDome = spbResolveDome; window.spbMoveTo = spbMoveTo; window.spbMoonGroundTex = spbMoonGroundTex; window.spbMarsGroundTex = spbMarsGroundTex; window.spbMarbleTex = spbMarbleTex;
window.spbWoodTex = spbWoodTex; window.spbBrushTex = spbBrushTex; window.spbEarthTex = spbEarthTex; window.spbTaegeukTex = spbTaegeukTex; window.spbCompanyFlagTex = spbCompanyFlagTex; window.SPB_LOGO = SPB_LOGO;
window.spbLogoTexture = spbLogoTexture; window.spbMoonSkyTex = spbMoonSkyTex; window.spbStars = spbStars; window.spbStarTwinkle = spbStarTwinkle; window.spbMarsSkyTex = spbMarsSkyTex; window.spbTunnelTex = spbTunnelTex;
window.spbSwirlTex = spbSwirlTex; window.spbTextTex = spbTextTex; window.spbEnvMap = spbEnvMap; window.spbSkyGradTex = spbSkyGradTex; window.spbMainRealism = spbMainRealism; window.spbBuildGate = spbBuildGate;
window.spbGoToGate = spbGoToGate; window.spbEnsureDom = spbEnsureDom; window.spbSyncSound = spbSyncSound; window.spbChipInstall = spbChipInstall; window.spbShowPrompt = spbShowPrompt; window.SPB_MOON_CRATERS = SPB_MOON_CRATERS;
window.SPB_MOON_PITS = SPB_MOON_PITS; window.spbMoonCrater = spbMoonCrater; window.spbMoonH = spbMoonH; window.SPB_MARS_CRATERS = SPB_MARS_CRATERS; window.spbDune = spbDune; window.spbMarsH = spbMarsH;
window.spbTerrain = spbTerrain; window.spbFresnelMat = spbFresnelMat; window.spbMarsSkyMat = spbMarsSkyMat; window.spbFlag = spbFlag; window.spbPlaceRovers = spbPlaceRovers; window.spbRover = spbRover;
window.spbMakeBoard = spbMakeBoard; window.spbNum = spbNum; window.spbMakeExchange = spbMakeExchange; window.spbExchPaint = spbExchPaint; window.spbExchFallback = spbExchFallback; window.spbExchInfo = spbExchInfo;
window.spbExchScreen = spbExchScreen; window.spbMakeRing = spbMakeRing; window.spbEarthNightTex = spbEarthNightTex; window.spbCloudTex = spbCloudTex; window.spbEarth = spbEarth; window.spbBuildMoon = spbBuildMoon;
window.spbPanelTex = spbPanelTex; window.spbMarsRocks = spbMarsRocks; window.spbBuildMars = spbBuildMars; window.spbBuildWarp = spbBuildWarp; window.SPB_DOT = SPB_DOT; window.spbDotTex = spbDotTex;
window.spbEnter = spbEnter; window.spbLeave = spbLeave; window.spbArrive = spbArrive; window.spbJump = spbJump; window.spbWhoosh = spbWhoosh; window.spbFlashOpacity = spbFlashOpacity;
window.spbActive = spbActive; window.spbEnsure = spbEnsure; window.spbFrame = spbFrame; window.spbFps = spbFps; window.spbWarpFrame = spbWarpFrame; window.spbGroundAt = spbGroundAt;
window.spbRoverList = spbRoverList; window.spbRoverOf = spbRoverOf; window.spbFigure = spbFigure; window.spbFigureShow = spbFigureShow; window.spbDrivePose = spbDrivePose; window.spbFigureStand = spbFigureStand;
window.spbSetView = spbSetView; window.spbCallRover = spbCallRover; window.spbCallerFrame = spbCallerFrame; window.spbMount = spbMount; window.spbRide = spbRide; window.SPB_FLY = SPB_FLY;
window.spbNoteDefault = spbNoteDefault; window.spbFlyHudSync = spbFlyHudSync; window.spbFlyReleaseHolds = spbFlyReleaseHolds; window.spbFlyHoldBind = spbFlyHoldBind; window.spbFlyNote = spbFlyNote; window.spbFlyColInit = spbFlyColInit;
window.spbFlyApplySky = spbFlyApplySky; window.spbFlySkyRestore = spbFlySkyRestore; window.spbFlyStart = spbFlyStart; window.spbFlyRequestLand = spbFlyRequestLand; window.spbFlyLand = spbFlyLand; window.spbFlyReset = spbFlyReset;
window.spbFlyPose = spbFlyPose; window.spbFlyTrailBuild = spbFlyTrailBuild; window.spbFlyTrailTick = spbFlyTrailTick; window.spbFlyTick = spbFlyTick; window.spbStep = spbStep; window.spbWorldFrame = spbWorldFrame;
window.spbSlow = spbSlow; window.spbRepaintBoards = spbRepaintBoards; window.spbRefreshBoards = spbRefreshBoards; window.spbRingHint = spbRingHint; window.MRS = MRS; window.MRS_NODES = MRS_NODES;
window.MRS_DRILL_MAX = MRS_DRILL_MAX; window.MRS_DRILL_PAY = MRS_DRILL_PAY; window.MRS_SHIELD_PAY = MRS_SHIELD_PAY; window.mrsDay = mrsDay; window.mrsLoad = mrsLoad; window.mrsSave = mrsSave;
window.mrsMinedOn = mrsMinedOn; window.mrsShieldGot = mrsShieldGot; window.mrsLabelSprite = mrsLabelSprite; window.mrsBuildNode = mrsBuildNode; window.mrsMinedLook = mrsMinedLook; window.mrsRefreshMined = mrsRefreshMined;
window.mrsConsoleBuild = mrsConsoleBuild; window.mrsFit = mrsFit; window.mrsPaintConsole = mrsPaintConsole; window.mrsNodeById = mrsNodeById; window.mrsNearest = mrsNearest; window.mrsCanDrill = mrsCanDrill;
window.mrsDrill = mrsDrill; window.mrsDrillDone = mrsDrillDone; window.mrsBurstAt = mrsBurstAt; window.mrsBurstTick = mrsBurstTick; window.mrsStormStart = mrsStormStart; window.mrsStormEnd = mrsStormEnd;
window.mrsShieldUp = mrsShieldUp; window.mrsShieldDone = mrsShieldDone; window.mrsApplyWind = mrsApplyWind; window.mrsSwirlTick = mrsSwirlTick; window.mrsAlert = mrsAlert; window.mrsPop = mrsPop;
window.mrsPopHide = mrsPopHide; window.mrsWxInit = mrsWxInit; window.mrsWxOpen = mrsWxOpen; window.mrsWxClose = mrsWxClose; window.mrsWxRender = mrsWxRender; window.mrsSfx = mrsSfx;
window.mrsTick = mrsTick; window.mrsMarsOn = mrsMarsOn; window.mrsMarsOff = mrsMarsOff; window.mrsBuild = mrsBuild; window.mrsInfo = mrsInfo; window.spbInit = spbInit;
window.spbPreload = spbPreload; window.spbMainTick = spbMainTick; window.SPB_YT = SPB_YT; window.SPB_YT_SR = SPB_YT_SR; window.spbYtOrigin = spbYtOrigin; window.spbYtPost = spbYtPost;
window.spbYtFlushOne = spbYtFlushOne; window.spbYtFlush = spbYtFlush; window.spbYtCmd = spbYtCmd; window.spbYtCmdTo = spbYtCmdTo; window.spbYtListen = spbYtListen; window.spbYtMuteSecond = spbYtMuteSecond;
window.spbYtOnMessage = spbYtOnMessage; window.spbYtParse = spbYtParse; window.spbYtListItems = spbYtListItems; window.SPB_DOME_W = SPB_DOME_W; window.SPB_DOME_H = SPB_DOME_H; window.spbDomeY = spbDomeY;
window.spbDomeUv = spbDomeUv; window.spbDomeScreenBuild = spbDomeScreenBuild; window.spbDomeData = spbDomeData; window.spbDomeWrap = spbDomeWrap; window.spbDomeSkyPaint = spbDomeSkyPaint; window.spbDomePanel = spbDomePanel;
window.spbDomePaint = spbDomePaint; window.spbDomeAuroraPaint = spbDomeAuroraPaint; window.spbDomeTickerItems = spbDomeTickerItems; window.spbDomeTickerPaint = spbDomeTickerPaint; window.spbDomeClutter = spbDomeClutter; window.spbDomeBoards = spbDomeBoards;
window.spbDomeOn = spbDomeOn; window.spbDomeOff = spbDomeOff; window.spbDomeToggle = spbDomeToggle; window.spbDomeClose = spbDomeClose; window.spbDomeCover = spbDomeCover; window.spbDomeHudSync = spbDomeHudSync;
window.spbDomeBarSync = spbDomeBarSync; window.SPB_YT3D = SPB_YT3D; window.spbYt3dInit = spbYt3dInit; window.spbYt3dResize = spbYt3dResize; window.spbYt3dEl = spbYt3dEl; window.spbYt3dArt = spbYt3dArt;
window.spbYt3dLayout = spbYt3dLayout; window.spbYt3dShow = spbYt3dShow; window.spbYt3dHide = spbYt3dHide; window.spbYt3dTick = spbYt3dTick; window.spbYt3dBackdrop = spbYt3dBackdrop; window.spbYt3dGuard = spbYt3dGuard;
window.spbYt3dCtxAlpha = spbYt3dCtxAlpha; window.spbYt3dClearAlpha = spbYt3dClearAlpha; window.spbYt3dQuad = spbYt3dQuad; window.spbYt3dFill = spbYt3dFill; window.spbYt3dInfo = spbYt3dInfo; window.spbDomeDom = spbDomeDom;
window.spbYtDrawer = spbYtDrawer; window.spbYtWords = spbYtWords; window.spbYtCatalogMatches = spbYtCatalogMatches; window.spbYtPipedList = spbYtPipedList; window.spbYtJson = spbYtJson; window.spbYtPipedSearch = spbYtPipedSearch;
window.spbYtJinaSearch = spbYtJinaSearch; window.spbYtPaintResults = spbYtPaintResults; window.spbYtClearResults = spbYtClearResults; window.spbYtSearch = spbYtSearch; window.spbYtParseInfo = spbYtParseInfo; window.spbYtSubmit = spbYtSubmit;
window.spbYtSetKind = spbYtSetKind; window.spbYtFit = spbYtFit; window.spbYtFull = spbYtFull; window.spbYtPaintZoom = spbYtPaintZoom; window.spbYtZoom = spbYtZoom; window.spbYtHint = spbYtHint;
window.spbYtStars = spbYtStars; window.spbYtRibsSvg = spbYtRibsSvg; window.spbYtRibs = spbYtRibs; window.spbYtParApply = spbYtParApply; window.spbYtParTick = spbYtParTick; window.spbYtPar = spbYtPar;
window.spbYtParInit = spbYtParInit; window.SPB_YT_PAR = SPB_YT_PAR; window.spbYtPaintList = spbYtPaintList; window.spbEsc = spbEsc; window.spbDomeMode = spbDomeMode; window.spbYtTheater = spbYtTheater;
window.spbYtPlay = spbYtPlay; window.spbYtAskSound = spbYtAskSound; window.spbYtToggleSound = spbYtToggleSound; window.spbYtTogglePlay = spbYtTogglePlay; window.spbYtPaintPlay = spbYtPaintPlay; window.spbYtPaintSound = spbYtPaintSound;
window.spbYtSay = spbYtSay; window.spbYtStopFrame = spbYtStopFrame; window.spbYtNext = spbYtNext; window.spbYtPlaying = spbYtPlaying; window.spbDomeTick = spbDomeTick; window.spbDomeInfo = spbDomeInfo;
window.spbGateTap = spbGateTap; window.spbSpaceTap = spbSpaceTap; window.spbPitchRange = spbPitchRange;
})();
