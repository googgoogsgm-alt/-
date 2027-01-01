/* paraglide.js — ?v=187 1단계-B 지연 로딩 청크 · 원본 src/paraglide.js · build.py 가 생성(직접 수정하지 말 것) */
(function () {
'use strict';
var G = window.__G;
var AMBIENCE = G.AMBIENCE; var DECK_SURF = G.DECK_SURF; var DOKDO_LIVE = G.DOKDO_LIVE; var OUT_LAYER = G.OUT_LAYER; var dkdReward = G.dkdReward; var maxAniso = G.maxAniso; var setLayerDeep = G.setLayerDeep; var standUp = G.standUp; var state = G.state; var teleport = G.teleport; var toast = G.toast; var trKstDate = G.trKstDate; var updateCamera = G.updateCamera; var POWER = G.POWER; var TW = G.TW; var towerFloorY = G.towerFloorY; var towerRide = G.towerRide; var towerSpawn = G.towerSpawn; var towerView = G.towerView; var twBox = G.twBox; var twCyl = G.twCyl; var twLuxMats = G.twLuxMats; var twRoomMats = G.twRoomMats; var twTextTexture = G.twTextTexture;
/* ══════════════════════════════════════════════════════════════════════════
   🪂 (?v=145) 200층 꼭대기 활공장 + 패러글라이딩 활강 — 내 캐릭터가 직접 탑승
   ──────────────────────────────────────────────────────────────────────────
   · (?v=145) 회장님 피드백 "뛰어 내리면 내 캐릭터가 아니라 왠 나무인형이 패러글라이딩 하네":
     가짜 파일럿 인형(헬멧·재킷·팔다리) 메시를 없앴다. 비행 시작 때 실제 내 캐릭터
     (state.avatar — 방문자 로봇 · 회장님 힙한 토끼 등 지금 장착한 그 캐릭터)를
     리그의 승객 캐리어(pg-rider-carrier)로 옮겨 하네스에 앉아 윙 아래에 매달려 날고,
     글라이더의 위치·방위(yaw)·선회 기울기(roll)·피치(pitch)를 그대로 따라간다.
     하네스(좌석·등받이·어깨끈)와 서스펜션 라인은 캐릭터 파츠에서 잰 키·어깨폭
     (legL/armL 피벗 높이)에 맞춰 매 비행 시작 때 다시 맞춘다.
     · 1인칭일 때만 아바타·하네스를 숨기고(시야 확보), 3인칭 복귀·📸 인증샷(1인칭 중 촬영 포함)
       때는 실제 캐릭터가 화면에 그대로 보인다. 착지·종료 뒤에는 아바타를 장면으로 되돌려
       1층 해변 데크에 원래 스케일·포즈로 세운다.
     · 🎧 3D 이어폰은 가짜 파일럿 머리가 아니라 실제 캐릭터 머리(첫 번째 머리 메시의 Box3 폭·높이)에
       맞춰 씌우고, 음악 재생 중에만 보이며 착지·종료 시 머리에서 깔끔히 제거한다.
   · 🔊 (?v=145 추가 지시 — 회장님 실기기 "바람소리를 꺼도 계속 들려"):
     끄는 즉시 바람 게인을 cancelScheduledValues + setValueAtTime(0) 으로 0 고정하고 소스 정지·분리·
     컨텍스트 close 를 각각 따로 실행(예전엔 한 try 라 앞 단계 예외 시 close() 를 건너뛸 수 있었다).
     프레임 루프(pgAudioTick·pgFrame)도 !soundOn 이면 게인을 다시 올리지 않고 0 유지.
     전시관의 2F·120F 창밖 파도(AMBIENCE)·1F 데크 잔파도(DECK_SURF)도 활공 중엔 끈다 —
     setVistaFloor 가 200F에서 AMBIENCE.stop() 을 누락해 120F의 바다 소리가 활공 내내 바람처럼 들리던 버그 수정.
   ──────────────────────────────────────────────────────────────────────────
   · (?v=144) 200층 꼭대기 활공장 + 패러글라이딩 활강
   ──────────────────────────────────────────────────────────────────────────
   · 200F 크라운 남쪽 통유리 문(3m) 밖으로 이어지는 외곽 활공장(Launch Deck)
     이륙 발사대 · 금장 난간(남쪽 이륙 방향 개방) · 독도국제무역 깃발 · 바람자루
     · 거치된 패러글라이더 윙 · 「🪂 200F 패러글라이드 활공장」 안내판
   · 조작: 자동 전진 + 왼쪽 조이스틱(또는 화면 좌우 드래그) 선회
           + 오른쪽 [⬇️ 급강하] · [🪂 브레이크/플레어] (누르는 동안)
   · 물리: 경량 수식(수평속도 + 침하율). 활공비 ~0.87 (압축) → 약 69초에 718m 하강
   · 경로: 이륙 2초 파노라마 → 구름층 돌파(안개 페이드) → 공중 링 4개
           + 120F 브리지 옆 통과 링 1개 → 고도 50m 착지 가이드 → 마지막 30m 자동 플레어
   · 착지: 1층 해변 데크 착지 패드. 등급(🎯 PERFECT / ✨ GREAT / ✅ GOOD) + 하루 1회
           20~30 DKD. 바다 착수는 페널티 없이 물보라 → 1층 데크 복귀.
   · 성능: 활공 중 pixelRatio 1.5 상한 · 그림자 off · 1F/3F/27F/108F 실내 숨김
   · 🌏 (?v=144 추가 지시) 실제 방위 압축 원거리 지형
     ① 🇰🇷 한국 동해안(서 250°~310°) — 강릉·울진·포항 영일만·태백산맥 Heightmap
     ② 🏝️ 울릉도(서북서 288°) — 성인봉 산림/바위/절벽 실사 톤 Heightmap
     ③ 🇯🇵 일본(동남 110°~150°) — 오키 제도·혼슈 서해안(돗토리·시마네)
     ④ 🪨 독도 — 기존 동도·서도 암석 질감·물보라·선착장·등대 보강
   ══════════════════════════════════════════════════════════════════════════ */
var PG = {
  active: false, phase: 'idle', t: 0, tFlight: 0, tPhase: 0, tPan: 0,
  x: 0, y: 0, z: 0, yaw: 0, speed: 12, sink: 10.4, sinkBase: 10.4,
  turnIn: 0, turnSmooth: 0, dragAcc: 0, dive: false, brake: false,
  roll: 0, rollSmooth: 0, firstPerson: false, soundOn: false, audio: null,
  rings: [], ringsPassed: 0, route: [], routeIdx: 0, totalLen: 0,
  cloudOut: false, guideOn: false, landingDone: false,
  saved: null, hidden: [], lapTime: 0, lastNow: 0, lastStepSink: 0,
  result: null, splashT: 0, splashPos: null,
  pad: { x: 58, z: 72, r: 6.0, y: 0.02 },   /* 남쪽 테라스 동쪽 — 우주 포털·파라솔·가로등과 겹치지 않는 자리 */
  deck: { x0: -10, x1: 10, z0: -7.4, z1: 12.0 },
  jumpSpawn: { x: 0, z: 8.2, yaw: 0, pitch: 0.04 },
  returnSpawn: { x: 54, z: 64, yaw: -2.58, pitch: 0.05 },
  DAILY_KEY: 'mg_pg_daily_v1',
  USE_KEY: 'mg_pg_use_v1',
  DIVE_SINK: 6.8, DIVE_SPEED: 5.0, BRAKE_SINK: 0.80, BRAKE_SPEED: 7.6,
  TURN_RATE: 0.46, START_Y: 721.8,
  far: {}, deckMeshes: {}, built: false,
  /* (?v=145) 내 캐릭터 탑승 — 승객 캐리어·하네스·이어폰·마운트 상태 */
  carrier: null, harness: null, earphones: null, rider: null, riderMetrics: null,
  /* (?v=145) 바람 소리 검증용 — 마지막 바람 gain 노드·컨텍스트 참조 */
  lastWindGain: null, lastWindCtx: null
};

/* ── 작은 수학 · 노이즈 도우미 ────────────────────────────────── */
function pgClamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
/* 표준 재질 — hex 색을 sRGB→linear 로 변환해 과다 노출(하얗게 뜨는 현상)을 막는다 */
function pgStdMat(opt) {
  var m = new THREE.MeshStandardMaterial(opt);
  try { if (m.color) m.color.convertSRGBToLinear(); if (opt.emissive) m.emissive.convertSRGBToLinear(); } catch (e) {}
  return m;
}
function pgLerp(a, b, t) { return a + (b - a) * t; }
function pgSmooth(e0, e1, x) { var t = pgClamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }
function pgHash2(x, y) {
  var n = Math.sin(x * 127.1 + y * 311.7 + 13.37) * 43758.5453;
  return n - Math.floor(n);
}
function pgNoise2(x, y) {
  var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  var a = pgHash2(xi, yi), b = pgHash2(xi + 1, yi), c = pgHash2(xi, yi + 1), d = pgHash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function pgFbm(x, y, oct) {
  var s = 0, a = 0.5, f = 1, n = 0;
  oct = oct || 4;
  for (var i = 0; i < oct; i++) { s += a * pgNoise2(x * f, y * f); n += a; a *= 0.5; f *= 2.03; }
  return s / n;
}
function pgAzVec(azDeg, dist) {
  var a = azDeg * Math.PI / 180;
  return { x: Math.sin(a) * dist, z: -Math.cos(a) * dist, az: a };
}

/* ══════════════════════════════════════════════════════════════════════════
   ① 방위 압축 원거리 지형 — 절차적 Heightmap 메쉬 + Canvas 텍스처 (외부 이미지 0)
   ══════════════════════════════════════════════════════════════════════════ */

/* 공용 지형 스트립(해안 → 내륙 산맥). opt.hFn(u,w) : u(-1..1, 해안선 방향) × w(0 해안..1 내륙) → 높이(m) */
function pgTerrainStrip(opt) {
  var nx = opt.nx || 56, nz = opt.nz || 16;
  var W = opt.width, D = opt.depth;
  var pos = [], uv = [], idx = [];
  var i, j;
  var coastOff = opt.coastOff || function () { return 0; };
  for (j = 0; j <= nz; j++) {
    var w = j / nz;
    for (i = 0; i <= nx; i++) {
      var u = -1 + 2 * i / nx;
      var h = opt.hFn(u, w);
      /* 로컬 +Z = 타워에서 멀어지는 방향 — 해안(w=0)이 가장 가까이, 산맥은 그 뒤로 */
      var zz = w * D + coastOff(u) * (1 - w * 0.88);
      pos.push(u * W / 2, h, zz);
      uv.push(i / nx, w);
    }
  }
  for (j = 0; j < nz; j++) {
    for (i = 0; i < nx; i++) {
      var a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();

  /* 텍스처 — 높이·기울기에서 바로 색을 칠한다: 숲 → 암석 능선 → 해안 절벽/모래 → 도로·도시 불빛 → 대기 원근 */
  var TW_ = opt.texW || 1024, TH_ = opt.texH || 320;
  var cv = document.createElement('canvas'); cv.width = TW_; cv.height = TH_;
  var ctx = cv.getContext('2d');
  var img = ctx.createImageData(TW_, TH_);
  var data = img.data;
  var pal = opt.palette;
  function col(t, r, g, b) { return [r + (g - r) * t, g + (0 - 0) * 0, b + (g - b) * t]; }   /* 사용 안 함(호환) */
  function mix3(c1, c2, t) {
    t = pgClamp(t, 0, 1);
    return [c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t];
  }
  var maxH = opt.maxH || 1000;
  var sunL = opt.sunL || -0.55;
  for (var py = 0; py < TH_; py++) {
    var wv = 1 - py / (TH_ - 1);
    for (var px = 0; px < TW_; px++) {
      var uvx = -1 + 2 * px / (TW_ - 1);
      var hh = opt.hFn(uvx, wv);
      var hu = opt.hFn(uvx + 0.012, wv);
      var hw = opt.hFn(uvx, Math.min(1, wv + 0.02));
      var slope = (hu - hh) * 2.4 + (hh - hw) * 1.1;          /* 좌우·앞뒤 기울기 → 간이 음영 */
      var steep = pgClamp(Math.abs(slope) * 0.0020, 0, 0.42);  /* 기울기를 0~0.42 로 정규화(높이 1,700m 스케일) */
      var shade = pgClamp(0.86 + slope * 0.0040 + (pgFbm(uvx * 36 + 5, wv * 12 + 2, 3) - 0.5) * 0.20, 0.52, 1.22);
      var hN = hh / maxH;
      /* 숲 바닥 — 고도·노이즈에 따라 짙은 침엽수 → 밝은 활엽/관목 (다층 녹지) */
      var forest = mix3(pal.forestDark, pal.forestMid, pgClamp(0.32 + (pgFbm(uvx * 22 + 3, wv * 9, 3) - 0.5) * 1.5, 0, 1));
      forest = mix3(forest, pal.forestLight, pgClamp(0.25 + (pgFbm(uvx * 44 + 6, wv * 22 + 1, 3) - 0.48) * 1.7, 0, 0.62));
      var c = forest;
      /* 바위 능선 — 높은 곳 + 급경사에만 드러난 암릉 */
      var rockT = pgSmooth(0.46, 0.72, hN + steep + (pgFbm(uvx * 16, wv * 10 + 9, 3) - 0.5) * 0.26) * pgClamp(0.45 + steep * 1.5, 0, 1);
      c = mix3(c, mix3(pal.rockDark, pal.rockLight, pgClamp(hN * 0.9 + (pgFbm(uvx * 30 + 7, wv * 24, 2) - 0.5) * 0.6, 0, 1)), rockT);
      /* 겨울 눈 — 가장 높은 봉우리·능선에 가늘게 (바탕을 덮지 않도록 옅게) */
      if (opt.snow) {
        var snowT = pgSmooth(0.84, 0.98, hN + (pgFbm(uvx * 26 + 11, wv * 14, 2) - 0.5) * 0.16) * 0.42;
        c = mix3(c, [232, 238, 244], snowT);
      }
      /* 잎·바위 미세 결 — 가까이서도 단조롭지 않게 */
      var micro = 0.90 + 0.22 * pgFbm(uvx * 80 + 2, wv * 46 + 8, 2);
      c = [c[0] * micro, c[1] * micro, c[2] * micro];
      /* 해안 절벽·모래 — w 0~0.05 */
      if (wv < 0.075) {
        var cliffT = 1 - pgSmooth(0.012, 0.075, wv);
        var cCliff = mix3(pal.cliffDark, pal.cliffLight, pgFbm(uvx * 34, wv * 40 + 4, 2));
        c = mix3(c, cCliff, cliffT * 0.92);
      }
      if (wv < 0.010) c = mix3(c, pal.sand, 0.85);
      /* 해안 도로 — 해안선 바로 뒤 얇은 회색 띠 */
      var rd = Math.abs(wv - 0.040);
      if (rd < 0.006) c = mix3(c, [188, 190, 186], 0.55);
      /* 적용: 음영 + 대기 원근(멀수록 옅은 하늘빛) */
      var haze = opt.haze == null ? 0.30 : opt.haze;
      haze += pgSmooth(0.2, 1.0, wv) * (opt.hazeFar == null ? 0.12 : opt.hazeFar);
      var hz = opt.hazeCol || [168, 196, 220];
      var cr = c[0] * shade, cg = c[1] * shade, cb = c[2] * shade;
      cr = cr + (hz[0] - cr) * haze; cg = cg + (hz[1] - cg) * haze; cb = cb + (hz[2] - cb) * haze;
      var o = (py * TW_ + px) * 4;
      data[o] = pgClamp(cr, 0, 255); data[o + 1] = pgClamp(cg, 0, 255); data[o + 2] = pgClamp(cb, 0, 255); data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  /* 도시 스카이라인 포인트 — 해안 가까이 밝은 건물 점들 + 작은 창 불빛 (텍스처에 직접) */
  if (opt.cities && opt.cities.length) {
    opt.cities.forEach(function (ct) {
      var cx = (ct.u + 1) / 2 * TW_;
      var cy = (1 - 0.052) * TH_;
      for (var k = 0; k < (ct.n || 70); k++) {
        var ox = cx + (pgHash2(k + ct.u * 10, 1.3) - 0.5) * (ct.spread || 46);
        var oy = cy - pgHash2(k + 2.1, ct.u * 7) * 12;
        var bw = 1 + Math.floor(pgHash2(k + 4.4, 2.2) * 3), bh = 1 + Math.floor(pgHash2(k + 5.1, 3.7) * 4);
        ctx.fillStyle = pgHash2(k, 8.8) > 0.55 ? 'rgba(236,240,246,.78)' : 'rgba(188,204,222,.72)';
        ctx.fillRect(ox, oy - bh, bw, bh);
      }
      if (ct.label) {
        ctx.fillStyle = 'rgba(246,243,230,.85)';
        ctx.font = '700 11px "Pretendard","Apple SD Gothic Neo",sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ct.label, cx, cy - 18);
      }
    });
  }
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = (typeof maxAniso === 'number') ? Math.min(8, maxAniso) : 4;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;

  var mat = new THREE.MeshBasicMaterial({ map: tex, fog: true, toneMapped: false, transparent: false, side: THREE.DoubleSide });
  var mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = true;
  mesh.name = opt.name || 'far-terrain';
  mesh.userData.far = { coast: true, tex: tex, maxH: maxH, width: W, depth: D };
  return mesh;
}

/* 원거리 이름표 스프라이트 — 멀리서도 읽히는 크기 */
function pgFarLabel(text, sub, W, H, bg, fg) {
  var cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256;
  var c = cv.getContext('2d');
  c.fillStyle = bg || 'rgba(8,16,26,.72)';
  c.beginPath();
  if (c.roundRect) c.roundRect(10, 54, 1004, 148, 68); else c.rect(10, 54, 1004, 148);
  c.fill();
  c.strokeStyle = 'rgba(201,162,39,.85)'; c.lineWidth = 6; c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = fg || '#f6e3a3';
  c.font = '900 84px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  c.fillText(text, 512, sub ? 112 : 128);
  if (sub) {
    c.fillStyle = '#b8cce0';
    c.font = '800 46px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    c.fillText(sub, 512, 174);
  }
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = (typeof maxAniso === 'number') ? Math.min(8, maxAniso) : 4;
  var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false }));
  sp.scale.set(W, H, 1);
  return sp;
}

/* ① 🇰🇷 한국 동해안 — 서쪽 250°~310° (중심 279°), 압축 원거리 2,350m */
function pgBuildKoreaEastCoast() {
  var az = 279, dist = 2350;
  var W = 2700, D = 560;
  function gauss(x, c, s) { var d = (x - c) / s; return Math.exp(-d * d * 0.5); }
  function hFn(u, w) {
    if (w <= 0.004) return 0;
    var coast = 55 + 55 * pgFbm(u * 7 + 3.1, 0.4, 3);               /* 해안 절벽 */
    var rise = pgSmooth(0.0, 0.055, w);
    /* 해안 구릉 (강원~경북 동해안 골짜기) */
    var hill = (150 + 190 * pgFbm(u * 5.3 + 2.2, 1.7, 4)) * Math.exp(-Math.pow((w - 0.18) / 0.13, 2));
    /* 태백산맥 — w≈0.55, 능선을 따라 봉우리(강릉 대관령·매봉산 / 태백산 / 소백산맥) */
    var spine = 500 + 230 * gauss(u, -0.74, 0.14) + 300 * gauss(u, -0.2, 0.16) + 380 * gauss(u, 0.14, 0.13)
              + 240 * gauss(u, 0.55, 0.18) + 190 * gauss(u, -0.95, 0.10);
    var ridge = spine * Math.exp(-Math.pow((w - 0.54) / 0.15, 2));
    /* 뒤쪽 이차 능선 */
    var back = (430 + 230 * pgFbm(u * 3.2 + 7.7, 5.5, 4)) * Math.exp(-Math.pow((w - 0.86) / 0.16, 2));
    /* 골짜기·암릉 굴곡 */
    var fold = (pgFbm(u * 11 + 1.1, w * 9 + 3.2, 4) - 0.5) * 170;
    var vly = -70 * Math.abs(Math.sin(u * 9.0 + w * 5.0 + 0.7)) * pgSmooth(0.15, 0.4, w);
    var h = rise * (coast + hill + ridge + back + fold * pgSmooth(0.05, 0.3, w) + vly);
    /* 압축 원거리(2,350m)에서도 200F(718m)·활공 상공에서 뚜렷이 보이도록 1.5배 스케일 */
    return Math.max(0, h * 1.5);
  }
  var strip = pgTerrainStrip({
    name: 'korea-east-coast', nx: 74, nz: 20, width: W, depth: D, texW: 1024, texH: 320, maxH: 1700, snow: true,
    hFn: hFn,
    coastOff: function (u) { return 48 * Math.sin(u * 4.1 + 0.6) + 26 * Math.sin(u * 9.3 + 2.0) + 14 * Math.sin(u * 17.0); },
    palette: {
      forestDark: [36, 86, 50], forestMid: [58, 120, 70], forestLight: [104, 154, 92],
      rockDark: [120, 116, 108], rockLight: [198, 190, 176],
      cliffDark: [96, 94, 90], cliffLight: [176, 164, 146], sand: [210, 196, 166]
    },
    haze: 0.05, hazeFar: 0.10, hazeCol: [178, 206, 230],
    cities: [
      { u: -0.72, n: 95, spread: 78, label: '강릉' },
      { u: 0.10, n: 62, spread: 54, label: '울진' },
      { u: 0.62, n: 90, spread: 72, label: '포항·영일만' }
    ]
  });
  var v = pgAzVec(az, dist);
  var grp = new THREE.Group();
  grp.name = 'korea-east-coast-far';
  grp.position.set(v.x, TW.SEA, v.z);
  /* 방위 az(북=0) — 로컬 +Z(내륙 방향)가 타워에서 멀어지는 쪽(bearing 벡터)과 같으려면 rotation.y = π − az */
  grp.rotation.y = Math.PI - v.az;
  grp.add(strip);

  /* 해안 도시 스카이라인 — 저폴리곤 InstancedMesh 한 번(드로우콜 1) */
  var N = 110;
  var bGeo = new THREE.BoxGeometry(1, 1, 1);
  var bMat = new THREE.MeshBasicMaterial({ color: 0xd9e4ee, toneMapped: false });
  bMat.color.convertSRGBToLinear && bMat.color.convertSRGBToLinear();
  var inst = new THREE.InstancedMesh(bGeo, bMat, N);
  var dummy = new THREE.Object3D();
  var cityU = [-0.72, -0.66, -0.70, 0.07, 0.14, 0.60, 0.66];
  for (var k = 0; k < N; k++) {
    var cu = cityU[k % cityU.length] + (Math.random() - 0.5) * 0.07;
    var cw = 0.035 + Math.random() * 0.05;
    var cx = cu * W / 2, cz = cw * D + 18;
    var hh = 18 + Math.random() * 58;
    dummy.position.set(cx, hh / 2, cz);
    dummy.scale.set(10 + Math.random() * 16, hh, 10 + Math.random() * 12);
    dummy.updateMatrix();
    inst.setMatrixAt(k, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.frustumCulled = false;
  grp.add(inst);

  /* 3D 안내 라벨 */
  var lbl = pgFarLabel('🇰🇷 한국 동해안', '강릉 · 울진 · 포항 영일만 · 태백산맥 (서 279°)', 450, 112.5);
  lbl.position.set(-180, 1810, -10);
  grp.add(lbl);
  return grp;
}

/* ② 🇯🇵 일본 혼슈 서해안 + 오키 제도 — 동남 112°~150° */
function pgBuildJapanFar() {
  var az = 133, dist = 2250;
  var W = 1750, D = 500;
  function gauss(x, c, s) { var d = (x - c) / s; return Math.exp(-d * d * 0.5); }
  function hFn(u, w) {
    if (w <= 0.004) return 0;
    var rise = pgSmooth(0.0, 0.06, w);
    var coast = 38 + 36 * pgFbm(u * 8 + 5.2, 1.1, 3);
    var foothill = (130 + 120 * pgFbm(u * 5 + 2.6, 2.2, 4)) * Math.exp(-Math.pow((w - 0.2) / 0.14, 2));
    /* 주고쿠 산지 — 돗토리·시마네 (다이센산 자리 포함) */
    var spine = 330 + 180 * gauss(u, -0.44, 0.13) + 360 * gauss(u, 0.04, 0.11)
              + 210 * gauss(u, 0.46, 0.16) + 150 * gauss(u, 0.86, 0.1);
    var ridge = spine * Math.exp(-Math.pow((w - 0.56) / 0.16, 2));
    var back = (300 + 170 * pgFbm(u * 3.6 + 8.1, 4.4, 4)) * Math.exp(-Math.pow((w - 0.85) / 0.15, 2));
    var fold = (pgFbm(u * 12 + 4.4, w * 9 + 1.7, 4) - 0.5) * 130;
    /* 압축 원거리(2,250m)에서 200F 너머로 능선이 보이도록 1.55배 스케일 */
    return Math.max(0, rise * (coast + foothill + ridge + back + fold * pgSmooth(0.05, 0.3, w)) * 1.55);
  }
  var strip = pgTerrainStrip({
    name: 'japan-honshu-far', nx: 56, nz: 18, width: W, depth: D, texW: 768, texH: 256, maxH: 1250, snow: false,
    hFn: hFn,
    coastOff: function (u) { return 30 * Math.sin(u * 5.5 + 1.2) + 16 * Math.sin(u * 11.4); },
    palette: {
      forestDark: [38, 88, 52], forestMid: [60, 120, 72], forestLight: [106, 152, 94],
      rockDark: [122, 118, 110], rockLight: [196, 188, 174],
      cliffDark: [98, 96, 92], cliffLight: [176, 164, 146], sand: [208, 194, 164]
    },
    haze: 0.10, hazeFar: 0.12, hazeCol: [178, 206, 230],
    cities: [
      { u: -0.36, n: 58, spread: 50, label: '돗토리' },
      { u: 0.34, n: 66, spread: 56, label: '시마네' }
    ]
  });
  var v = pgAzVec(az, dist);
  var grp = new THREE.Group();
  grp.name = 'japan-honshu-far';
  grp.position.set(v.x, TW.SEA, v.z);
  grp.rotation.y = Math.PI - v.az;
  grp.add(strip);

  /* 🏝️ 오키 제도 — 일본 앞바다의 섬 4개(도고·도젠·니시노시마·치부리지마), 압축 1,250m */
  var okiPos = pgAzVec(136, 1280);
  var oki = new THREE.Group();
  oki.name = 'oki-islands-far';
  /* 부모(일본 그룹)의 회전·위치를 빼고 오키 제도의 세계 방위(136°·1,280m)를 그대로 맞춘다 */
  var jth = Math.PI - v.az;
  var odx = okiPos.x - v.x, odz = okiPos.z - v.z;
  oki.position.set(odx * Math.cos(jth) - odz * Math.sin(jth), 0, odx * Math.sin(jth) + odz * Math.cos(jth));
  oki.rotation.y = v.az - okiPos.az;
  var okiList = [
    { x: -150, z: 20, rx: 130, rz: 110, h: 360, seed: 1.7 },
    { x: 30, z: -70, rx: 120, rz: 95, h: 320, seed: 3.3 },
    { x: 90, z: 95, rx: 72, rz: 62, h: 270, seed: 5.1 },
    { x: -40, z: 120, rx: 58, rz: 52, h: 250, seed: 7.4 }
  ];
  okiList.forEach(function (o) {
    var m = pgIslandTerrain({
      name: 'oki-isle', nx: 18, nz: 14, rx: o.rx, rz: o.rz, maxH: o.h, seed: o.seed, texW: 256, texH: 256,
      palette: {
        forestDark: [38, 88, 52], forestMid: [60, 120, 72], forestLight: [106, 152, 94],
        rockDark: [114, 112, 104], rockLight: [188, 182, 168], cliffDark: [92, 92, 90], cliffLight: [170, 160, 144], sand: [206, 192, 162]
      },
      haze: 0.10, hazeCol: [178, 206, 230]
    });
    m.position.set(o.x, 0, o.z);
    oki.add(m);
  });
  var olbl = pgFarLabel('🏝️ 오키 제도', '일본해 · 시마네현 (동남 136°)', 290, 72.5);
  olbl.position.set(0, 500, 40);
  oki.add(olbl);
  grp.add(oki);

  var lbl = pgFarLabel('🇯🇵 일본 혼슈 서해안', '돗토리 · 시마네 (동남 133°)', 420, 105);
  lbl.position.set(0, 1430, -10);
  grp.add(lbl);
  return grp;
}

/* 둥근 섬 하나 — 울릉도·오키 제도 공용 Heightmap 섬 (원형/타원 페이드 + 산봉우리 + 텍스처) */
function pgIslandTerrain(opt) {
  var nx = opt.nx || 30, nz = opt.nz || 26;
  var rx = opt.rx, rz = opt.rz, maxH = opt.maxH, seed = opt.seed || 1;
  function hFn(x, z) {   /* x,z ∈ [-1,1] 정규화 */
    var r2 = x * x + z * z;
    if (r2 >= 1.0) return 0;
    var r = Math.sqrt(r2);
    var mask = 1 - pgSmooth(0.70, 1.0, r);
    var n = pgFbm(x * 2.6 + seed, z * 2.6 + seed * 1.7, 4);
    var ridge = 0.55 + 0.45 * (1 - Math.abs(pgFbm(x * 3.4 + seed, z * 3.4, 3) * 2 - 1));
    var peak = 1 - r2 * 0.72;
    var h = maxH * Math.pow(peak, 1.45) * mask * (0.62 + 0.38 * n * ridge);
    return Math.max(0, h);
  }
  function inside0(x, z) { return (x * x + z * z) < 0.985; }
  var pos = [], uv = [], idx = [], i, j;
  for (j = 0; j <= nz; j++) {
    var z = -1 + 2 * j / nz;
    for (i = 0; i <= nx; i++) {
      var x = -1 + 2 * i / nx;
      var h = hFn(x, z);
      pos.push(x * rx, h, z * rz);
      uv.push(i / nx, j / nz);
    }
  }
  for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) {
    var a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();

  var T = opt.texW || 384;
  var cv = document.createElement('canvas'); cv.width = cv.height = T;
  var ctx = cv.getContext('2d');
  var img = ctx.createImageData(T, T), data = img.data;
  var pal = opt.palette;
  function mix(c1, c2, t) { t = pgClamp(t, 0, 1); return [c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t]; }
  for (var py = 0; py < T; py++) {
    var zz = 1 - 2 * py / (T - 1);
    for (var px = 0; px < T; px++) {
      var xx = -1 + 2 * px / (T - 1);
      var hh = hFn(xx, zz);
      var hu = hFn(xx + 0.03, zz), hv = hFn(xx, zz + 0.03);
      var slope = (hu - hh) * 1.3 + (hh - hv) * 1.1;
      var steep = pgClamp(Math.max(0, slope) * 0.008, 0, 0.36);
      var shade = pgClamp(0.86 + slope * 0.004 + (pgFbm(xx * 20 + seed, zz * 20, 3) - 0.5) * 0.16, 0.56, 1.2);
      var hN = hh / maxH;
      var forest = mix(pal.forestDark, pal.forestMid, pgClamp(0.32 + (pgFbm(xx * 14 + seed, zz * 14, 4) - 0.5) * 1.6, 0, 1));
      forest = mix(forest, pal.forestLight, pgClamp(0.22 + (pgFbm(xx * 32 + 2, zz * 32 + seed, 3) - 0.46) * 1.8, 0, 0.62));
      var c = forest;
      /* 바위는 높고 가파른 봉우리에만 — 섬 전체가 대부분 숲(초록) */
      var rockT = pgSmooth(0.60, 0.86, hN + steep + (pgFbm(xx * 18 + 5, zz * 18, 2) - 0.5) * 0.22);
      c = mix(c, mix(pal.rockDark, pal.rockLight, pgClamp(hN + steep + (pgFbm(xx * 30, zz * 30, 2) - 0.5) * 0.5, 0, 1)), rockT);
      if (opt.snow) c = mix(c, [220, 228, 234], pgSmooth(0.82, 0.96, hN) * 0.3);
      var r = Math.sqrt(xx * xx + zz * zz);
      /* 해안 절벽 — 가장자리 좁은 띠 */
      if (r > 0.78) {
        var cliffT = pgSmooth(0.78, 0.90, r) * (1 - pgSmooth(0.94, 0.99, r));
        c = mix(c, mix(pal.cliffDark, pal.cliffLight, pgFbm(xx * 30 + 7, zz * 30, 2)), cliffT * 0.78);
      }
      if (r > 0.95) c = mix(c, pal.sand, pgSmooth(0.95, 1.0, r) * 0.45);
      var micro = 0.90 + 0.22 * pgFbm(xx * 64 + 4, zz * 64 + 2, 2);
      c = [c[0] * micro, c[1] * micro, c[2] * micro];
      var haze = opt.haze == null ? 0.2 : opt.haze;
      var hz = opt.hazeCol || [168, 196, 220];
      var o = (py * T + px) * 4;
      data[o] = pgClamp((c[0] * shade) * (1 - haze) + hz[0] * haze, 0, 255);
      data[o + 1] = pgClamp((c[1] * shade) * (1 - haze) + hz[1] * haze, 0, 255);
      data[o + 2] = pgClamp((c[2] * shade) * (1 - haze) + hz[2] * haze, 0, 255);
      /* 섬 밖(바다로 덮이는 부분)은 투명하게 잘라낸다 — 사각 판이 바다에 뜨지 않게 */
      data[o + 3] = (hh > 0.5) ? 255 : 0;
    }
  }
  ctx.putImageData(img, 0, 0);
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = (typeof maxAniso === 'number') ? Math.min(8, maxAniso) : 4;
  tex.needsUpdate = true;
  var mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, fog: true, toneMapped: false, side: THREE.DoubleSide, alphaTest: 0.5 }));
  mesh.name = opt.name || 'island';
  return mesh;
}

/* ③ 🏝️ 울릉도 — 서북서 288° · 성인봉 중심 Heightmap + 산림/바위/해안 절벽 텍스처 (기존 단순 원뿔 대체) */
function buildUlleungdo() {
  var az = 288 * Math.PI / 180, dist = 2000;
  var grp = new THREE.Group();
  grp.name = 'ulleungdo';
  grp.position.set(Math.sin(az) * dist, TW.SEA, TW.MAIN_CZ - Math.cos(az) * dist);
  grp.rotation.y = Math.PI - az;      // 로컬 +Z(섬 뒤쪽)·-Z 가 타워 쪽을 향하도록

  var RX = 290, RZ = 210, MAXH = 1120;
  var peaks = [   /* x,z (로컬 m), height, sigma */
    { x: 0.00, z: -0.05, h: 770, s: 0.34 },   // 성인봉(984m) 자리 — 압축 스케일(봉우리)
    { x: -0.42, z: 0.18, h: 310, s: 0.26 },   // 미륵산·삼각산 능선
    { x: 0.38, z: 0.10, h: 330, s: 0.24 },
    { x: 0.16, z: 0.46, h: 250, s: 0.26 },
    { x: -0.30, z: -0.40, h: 230, s: 0.24 },
    { x: 0.55, z: -0.34, h: 220, s: 0.22 }
  ];
  function hFn(x, z) {
    var r2 = x * x + z * z * 1.28;
    if (r2 >= 1.0) return 0;
    var r = Math.sqrt(r2);
    var mask = 1 - pgSmooth(0.68, 1.0, r);
    var h = 0;
    for (var i = 0; i < peaks.length; i++) {
      var p = peaks[i], dx = x - p.x, dz = z - p.z;
      h += p.h * Math.exp(-(dx * dx + dz * dz) / (2 * p.s * p.s));
    }
    /* 날카로운 화산 능선 — fbm ridge 변조 */
    var rg = 1 - Math.abs(pgFbm(x * 3.2 + 2.4, z * 3.2 + 1.1, 4) * 2 - 1);
    var fold = (pgFbm(x * 7.5 + 5, z * 7.5 + 2, 4) - 0.5) * 210;
    h = h * (0.72 + 0.36 * rg) + fold * pgSmooth(0.12, 0.4, 1 - r);
    /* 해안 절벽 — 60~120m 급벽 */
    h += (58 + 54 * pgFbm(x * 9 + 3, z * 9 + 8, 3)) * pgSmooth(1.0, 0.86, r) * pgSmooth(0.70, 0.86, r + 0.06);
    return Math.max(0, Math.min(MAXH, h) * mask);   // 정상 부근만 뾰족하게 남는다
  }

  var nx = 40, nz = 32, pos = [], uv = [], idx = [], i, j;
  for (j = 0; j <= nz; j++) {
    var z = -1.12 + 2.24 * j / nz;
    for (i = 0; i <= nx; i++) {
      var x = -1.16 + 2.32 * i / nx;
      var h = hFn(x, z);
      pos.push(x * RX, h, z * RZ);
      uv.push((x + 1.16) / 2.32, 1 - (z + 1.12) / 2.24);
    }
  }
  for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) {
    var a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();

  var T = 512;
  var cv = document.createElement('canvas'); cv.width = T; cv.height = T;
  var ctx = cv.getContext('2d');
  var img = ctx.createImageData(T, T), data = img.data;
  var pal = {
    forestDark: [28, 76, 46], forestMid: [50, 116, 62], forestLight: [88, 148, 82],
    rockDark: [78, 76, 72], rockLight: [152, 146, 136], cliffDark: [70, 68, 66], cliffLight: [138, 132, 120], sand: [196, 180, 150]
  };
  function mix(c1, c2, t) { t = pgClamp(t, 0, 1); return [c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t]; }
  for (var py = 0; py < T; py++) {
    var zz = -1.12 + 2.24 * py / (T - 1);
    for (var px = 0; px < T; px++) {
      var xx = -1.16 + 2.32 * px / (T - 1);
      var hh = hFn(xx, zz);
      var hu = hFn(xx + 0.04, zz), hv = hFn(xx, zz + 0.04);
      var slope = (hu - hh) * 1.25 + (hh - hv) * 1.05;
      var steep = pgClamp(Math.max(0, slope) * 0.007, 0, 0.40);
      var shade = pgClamp(0.86 + slope * 0.004 + (pgFbm(xx * 22 + 3, zz * 22, 3) - 0.5) * 0.20, 0.52, 1.22);
      var hN = hh / MAXH;
      var forest = mix(pal.forestDark, pal.forestMid, pgClamp(0.32 + (pgFbm(xx * 15 + 1, zz * 15 + 4, 4) - 0.5) * 1.6, 0, 1));
      forest = mix(forest, pal.forestLight, pgClamp(0.22 + (pgFbm(xx * 38 + 5, zz * 38, 3) - 0.46) * 1.9, 0, 0.62));
      /* 정상 부근 고산 초지 — 짙은 초록에서 탁한 황갈로 */
      forest = mix(forest, [130, 124, 92], pgSmooth(0.70, 0.9, hN) * 0.45);
      var c = forest;
      /* 뾰족한 암봉·급경사 바위 — 정상 부근의 가파른 곳에만 (나머지는 짙은 숲) */
      var rockT = pgSmooth(0.70, 0.95, hN + steep * 0.85 + (pgFbm(xx * 19 + 9, zz * 19, 2) - 0.5) * 0.20);
      var rockC = mix(pal.rockDark, pal.rockLight, pgClamp(hN * 0.75 + steep * 0.5 + (pgFbm(xx * 34, zz * 34, 2) - 0.5) * 0.5, 0, 1));
      c = mix(c, rockC, rockT);
      /* 해안 절벽 띠 — 섬 가장자리 좁은 현무암 급벽 */
      var r = Math.sqrt(xx * xx + zz * zz * 1.28);
      if (r > 0.86) {
        var cliffT = pgSmooth(0.86, 0.95, r) * (1 - pgSmooth(0.97, 0.999, r));
        c = mix(c, mix(pal.cliffDark, pal.cliffLight, pgFbm(xx * 30 + 2, zz * 30 + 6, 2)), cliffT * 0.85);
      }
      if (r > 0.97) c = mix(c, pal.sand, pgSmooth(0.97, 1.0, r) * 0.4);
      var micro = 0.90 + 0.22 * pgFbm(xx * 70 + 3, zz * 70 + 1, 2);
      c = [c[0] * micro, c[1] * micro, c[2] * micro];
      var haze = 0.06;
      var hz = [176, 204, 230];
      var o = (py * T + px) * 4;
      data[o] = pgClamp((c[0] * shade) * (1 - haze) + hz[0] * haze, 0, 255);
      data[o + 1] = pgClamp((c[1] * shade) * (1 - haze) + hz[1] * haze, 0, 255);
      data[o + 2] = pgClamp((c[2] * shade) * (1 - haze) + hz[2] * haze, 0, 255);
      /* 섬 바깥(울릉도 해역)은 투명 — 사각형 판이 바다에 뜨지 않게 */
      data[o + 3] = (hh > 0.8) ? 255 : 0;
    }
  }
  ctx.putImageData(img, 0, 0);
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = (typeof maxAniso === 'number') ? Math.min(8, maxAniso) : 4;
  tex.needsUpdate = true;
  var island = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, fog: true, toneMapped: false, side: THREE.DoubleSide, alphaTest: 0.5 }));
  island.name = 'ulleungdo-terrain';
  grp.add(island);

  /* 해안선 물보라 띠 — 섬 둘레에 밀려오는 흰 파도 (가산 반투명) */
  var foamTex = pgFoamRingTexture(77);
  var foam = new THREE.Mesh(new THREE.PlaneGeometry(RX * 3.4, RZ * 3.9),
    new THREE.MeshBasicMaterial({ map: foamTex, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }));
  foam.rotation.x = -Math.PI / 2;
  foam.position.set(0, 1.2, 0);
  grp.add(foam);
  grp.userData.foam = foam;

  /* 죽도 — 동쪽 작은 섬 */
  var juk = pgIslandTerrain({
    name: 'jukdo', nx: 12, nz: 10, rx: 34, rz: 24, maxH: 118, seed: 9.1, texW: 128, texH: 128,
    palette: pal, haze: 0.24, hazeCol: [160, 190, 220]
  });
  juk.position.set(236, 0, -22);
  grp.add(juk);

  /* 등대 불빛(울릉도 등대 자리) */
  var lh = new THREE.Mesh(new THREE.SphereGeometry(4.6, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff0c0, toneMapped: false }));
  lh.position.set(190, 96, 40);
  grp.add(lh);
  grp.userData.lighthouse = lh;

  /* 이름표 — 기존 문구 유지(멀리서도 읽히게 크게) */
  var cv2 = document.createElement('canvas'); cv2.width = 512; cv2.height = 128;
  var c2 = cv2.getContext('2d');
  c2.fillStyle = 'rgba(8,16,26,.72)';
  c2.beginPath(); c2.roundRect ? c2.roundRect(8, 26, 496, 76, 38) : c2.rect(8, 26, 496, 76); c2.fill();
  c2.strokeStyle = 'rgba(201,162,39,.85)'; c2.lineWidth = 3; c2.stroke();
  c2.textAlign = 'center'; c2.textBaseline = 'middle';
  c2.fillStyle = '#f6e3a3';
  c2.font = '900 44px "Pretendard","Apple SD Gothic Neo",sans-serif';
  c2.fillText('🏝️ 울릉도 · 약 87km', 256, 56);
  c2.fillStyle = '#9fb4cc';
  c2.font = '700 23px "Pretendard","Apple SD Gothic Neo",sans-serif';
  c2.fillText('성인봉 984m · 서북서 288°', 256, 86);
  var tex2 = new THREE.CanvasTexture(cv2);
  tex2.encoding = THREE.sRGBEncoding;
  var tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex2, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false }));
  tag.scale.set(270, 67.5, 1);
  tag.position.set(0, 1260, 0);
  grp.add(tag);
  grp.userData.tag = tag;
  return grp;
}

/* 파도 링 텍스처 — 동심원 물보라 (가산) */
function pgFoamRingTexture(seed) {
  var S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S;
  var c = cv.getContext('2d');
  c.clearRect(0, 0, S, S);
  for (var ring = 0; ring < 5; ring++) {
    var rr = S * (0.30 + ring * 0.035);
    c.lineWidth = 2 + (4 - ring) * 1.7;
    c.strokeStyle = 'rgba(255,255,255,' + (0.42 - ring * 0.06).toFixed(2) + ')';
    c.beginPath();
    for (var a = 0; a <= 140; a++) {
      var th = a / 140 * Math.PI * 2;
      var wob = Math.sin(th * (5 + ring * 2) + seed + ring) * 0.03;
      var x = S / 2 + Math.cos(th) * rr * (1 + wob), y = S / 2 + Math.sin(th) * rr * (1 + wob);
      if (a === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath(); c.stroke();
  }
  /* 거품 점들 */
  for (var i = 0; i < 260; i++) {
    var ang = Math.random() * Math.PI * 2, rad = S * (0.30 + Math.random() * 0.155);
    var px = S / 2 + Math.cos(ang) * rad, py = S / 2 + Math.sin(ang) * rad;
    c.fillStyle = 'rgba(255,255,255,' + (0.12 + Math.random() * 0.32).toFixed(2) + ')';
    c.beginPath(); c.arc(px, py, 0.8 + Math.random() * 2.6, 0, Math.PI * 2); c.fill();
  }
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

/* ④ 🪨 독도 질감 보강 — 기존 buildDokdo 가 만든 섬 그룹에 암석 텍스처·물보라·선착장·등대·표지를 더한다 */
var PG_DOKDO_TEX = null;
function pgDokdoRockTexture() {
  if (PG_DOKDO_TEX) return PG_DOKDO_TEX;
  var S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S;
  var c = cv.getContext('2d');
  /* 현무암 절벽 — 밝은 회갈색·어두운 층리·이끼 자국 */
  c.fillStyle = '#5a5a5c'; c.fillRect(0, 0, S, S);
  var img = c.getImageData(0, 0, S, S), d = img.data;
  for (var y = 0; y < S; y++) {
    for (var x = 0; x < S; x++) {
      var n1 = pgFbm(x * 0.022, y * 0.022, 4);
      var strata = 0.5 + 0.5 * Math.sin(y * 0.11 + pgFbm(x * 0.03, y * 0.01, 2) * 7.0);
      var crack = pgFbm(x * 0.06 + 4.2, y * 0.025 + 1.3, 3);
      var v = 0.50 + (n1 - 0.5) * 0.72 + (strata - 0.5) * 0.30;
      if (crack < 0.33) v *= 0.74;
      var moss = pgSmooth(0.64, 0.80, pgFbm(x * 0.018 + 8, y * 0.05 + 2, 3)) * (0.4 + 0.6 * strata);
      var r = 92 * v, g = 88 * v, b = 84 * v;
      r = pgLerp(r, 46, moss * 0.45); g = pgLerp(g, 78, moss * 0.45); b = pgLerp(b, 40, moss * 0.45);
      var o = (y * S + x) * 4;
      d[o] = pgClamp(r + 14, 0, 255); d[o + 1] = pgClamp(g + 10, 0, 255); d[o + 2] = pgClamp(b + 8, 0, 255); d[o + 3] = 255;
    }
  }
  c.putImageData(img, 0, 0);
  /* 균열·층리 선 */
  c.strokeStyle = 'rgba(24,22,20,.42)'; c.lineWidth = 1.2;
  for (var k = 0; k < 46; k++) {
    var yy = Math.random() * S, x0 = Math.random() * S;
    c.beginPath(); c.moveTo(x0, yy);
    for (var t = 0; t < 30; t++) c.lineTo(x0 + t * 6, yy + Math.sin(t * 0.6 + k) * 3);
    c.stroke();
  }
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = (typeof maxAniso === 'number') ? Math.min(8, maxAniso) : 4;
  tex.repeat.set(2, 2);
  PG_DOKDO_TEX = tex;
  return tex;
}

function pgEnhanceDokdo(isl) {
  if (!isl) return;
  if (isl.userData.pgEnhanced) return;
  isl.userData.pgEnhanced = true;
  var rockTex = pgDokdoRockTexture();
  /* 기존 암석(정점 색) 메시에 절차적 현무암 텍스처를 입힌다 */
  isl.traverse(function (o) {
    if (!o.isMesh || !o.material) return;
    var m = o.material;
    if (m && m.vertexColors && o.geometry && o.geometry.type !== 'PlaneGeometry') {
      m.map = rockTex;
      m.vertexColors = false;
      m.color.set(0xb9b6ae);
      if (m.color.convertSRGBToLinear) m.color.convertSRGBToLinear();
      m.roughness = 0.96; m.metalness = 0.02; m.flatShading = true;
      m.needsUpdate = true;
    }
  });
  /* 해안 추락 방지 물보라 링 2겹의 물결 */
  var ringTex = pgFoamRingTexture(31);
  var ring = new THREE.Mesh(new THREE.PlaneGeometry(260, 170),
    new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(2, 2.4, 0);
  ring.userData.pgFoam = true;
  isl.add(ring);
  isl.userData.foam2 = ring;

  /* 독도 선착장 — 동도 남쪽 기슭의 회색 부두 + 흰 대합실 + 계선 파일 */
  var pier = new THREE.Group();
  pier.name = 'dokdo-pier';
  var conc = pgStdMat({ color: 0x9a9b98, roughness: 0.9 });
  var white = pgStdMat({ color: 0xe7ebee, roughness: 0.7 });
  var roofM = pgStdMat({ color: 0x2c4f7c, roughness: 0.7 });
  var deck = new THREE.Mesh(new THREE.BoxGeometry(22, 1.5, 5.4), conc);
  deck.position.set(34, 4.6, 40); pier.add(deck);
  var deck2 = new THREE.Mesh(new THREE.BoxGeometry(12, 1.3, 4.4), conc);
  deck2.position.set(40, 3.9, 46); pier.add(deck2);
  var shed = new THREE.Mesh(new THREE.BoxGeometry(8, 4.8, 4.2), white);
  shed.position.set(32, 7.7, 40); pier.add(shed);
  var roof = new THREE.Mesh(new THREE.BoxGeometry(9, 0.7, 5.0), roofM);
  roof.position.set(32, 10.4, 40); pier.add(roof);
  for (var k2 = 0; k2 < 4; k2++) {
    var pile = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 7.0, 8),
      pgStdMat({ color: 0x6a6964, roughness: 0.9 }));
    pile.position.set(27 + k2 * 7.5, 2.6, 43.2); pier.add(pile);
  }
  /* 부두 경광등 */
  var pl = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd86a, toneMapped: false }));
  pl.position.set(43, 9.2, 46); pier.add(pl);
  isl.add(pier);
  isl.userData.pier = pier;

  /* 등대 디테일 — 빨간 줄무늬를 두른 하얀 등대(동도 정상)
     (?v=165) 예전처럼 (33,62) 로 강제로 옮기면 암봉 밑동을 5.5 내리고 실제 표면에 앉힌 등대가
     다시 봉우리 위 공중에 뜰 수 있다 — 실제 바위 표면(isl.userData.rocks)에 레이캐스트로 앉힌다. */
  var lh = isl.userData.lighthouse;
  if (lh) {
    var __lhSeat = 54;
    try {
      if (isl.userData.rocks && isl.userData.rocks.length) {
        isl.updateMatrixWorld(true);
        var __lhRC = new THREE.Raycaster(); __lhRC.layers.enableAll();
        __lhRC.set(new THREE.Vector3(33, 300, -2).applyMatrix4(isl.matrixWorld), new THREE.Vector3(0, -1, 0));
        var __lhHits = __lhRC.intersectObjects(isl.userData.rocks, false);
        if (__lhHits.length) __lhSeat = isl.worldToLocal(__lhHits[0].point.clone()).y - 2.4;
      }
    } catch (eLhSeat) {}
    lh.position.set(33, __lhSeat, -2);
    for (var b = 0; b < lh.children.length; b++) { lh.children[b].position.y += 1.5; }
    var band = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.2, 2.2, 12), pgStdMat({ color: 0xc9372f, roughness: 0.6 }));
    band.position.y = 5.4; lh.add(band);
    var cap = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.7, 12), pgStdMat({ color: 0x263447, roughness: 0.55, metalness: 0.3 }));
    cap.position.y = 12.6; lh.add(cap);
    var rail = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.3, 12), pgStdMat({ color: 0xd7d9dc, roughness: 0.5 }));
    rail.position.y = 8.7; lh.add(rail);
  }
  /* 독도 표지 — 멀리서도 '독도'임을 알 수 있게 */
  var tag = pgFarLabel('🪨 독도', '동도 · 서도 (북북동 6°)', 86, 21.5);
  tag.position.set(1, 104, 0);
  isl.add(tag);
  isl.userData.tag = tag;
}

/* ③+①+② 전체를 한 그룹으로 — TW.group(외관 레이어)에 붙인다 */
function buildFarGeography() {
  if (PG.far.built) return PG.far.group;
  var grp = new THREE.Group();
  grp.name = 'east-sea-geography-far';
  try { grp.add(pgBuildKoreaEastCoast()); } catch (e1) {}
  try { grp.add(pgBuildJapanFar()); } catch (e2) {}
  setLayerDeep(grp, OUT_LAYER);
  TW.group.add(grp);
  PG.far = { built: true, group: grp, korea: grp.getObjectByName('korea-east-coast-far'), japan: grp.getObjectByName('japan-honshu-far') };
  return grp;
}

/* ══════════════════════════════════════════════════════════════════════════
   ② 200층 꼭대기 활공장 (Launch Deck) — 200F 크라운 남쪽 외곽, 높이 717.6m
   ══════════════════════════════════════════════════════════════════════════ */
function pgBuildLaunchDeck200() {
  if (PG.deckBuilt) return PG.deckGroup;
  PG.deckBuilt = true;
  var scene = state.scene;
  var L = twLuxMats(), M = twRoomMats();
  var g = new THREE.Group();
  g.name = 'launch-deck-200';
  scene.add(g);
  PG.deckGroup = g;
  var Y = TW.Y200_WALK != null ? TW.Y200_WALK : TW.Y200;
  PG.deckY = Y;
  var D = PG.deck;   // x -10..10, z -7.4..12
  var dw = D.x1 - D.x0, dd = D.z1 - D.z0, dcx = (D.x0 + D.x1) / 2, dcz = (D.z0 + D.z1) / 2;

  /* 바닥 슬래브 — 티크 데크(바다 전망대 느낌) + 금장 테두리. 윗면 = 200F 걷는 높이 */
  var teak = pgStdMat({ color: 0x6f5233, roughness: 0.82, metalness: 0.06 });
  var teakDark = pgStdMat({ color: 0x2c1f12, roughness: 0.86, metalness: 0.06 });
  var slab = twBox(dw, 0.7, dd, dcx, Y - 0.35, dcz, teak);
  g.add(slab);
  /* 데크 판자 줄 — 얇은 가로선(드로우콜 절약: 8줄) */
  for (var pz = D.z0 + 1.6; pz < D.z1; pz += 2.4) {
    g.add(twBox(dw - 0.5, 0.025, 0.10, dcx, Y + 0.012, pz, teakDark));
  }
  /* 금장 테두리 4변 */
  g.add(twBox(dw + 0.3, 0.14, 0.24, dcx, Y + 0.02, D.z0 + 0.1, L.champagne));
  g.add(twBox(0.24, 0.14, dd, D.x0 + 0.1, Y + 0.02, dcz, L.champagne));
  g.add(twBox(0.24, 0.14, dd, D.x1 - 0.1, Y + 0.02, dcz, L.champagne));
  g.add(twBox(dw + 0.3, 0.14, 0.24, dcx, Y + 0.02, D.z1 - 0.1, L.champagne));

  /* 금장 난간 — 서·동·남쪽. 남쪽(이륙 방향 +Z) 가운데 6m 는 시각적으로 개방 */
  function pgRail(x0, z0, x1, z1, gap) {
    var len = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    var ry = Math.atan2(x1 - x0, z1 - z0);
    var gh = 1.08;
    var bar = twBox(0.09, 0.08, len, 0, 0, 0, L.champagne);
    bar.position.set(cx, Y + gh, cz); bar.rotation.y = ry; g.add(bar);
    var mid = twBox(0.045, 0.045, len, 0, 0, 0, L.brass);
    mid.position.set(cx, Y + 0.58, cz); mid.rotation.y = ry; g.add(mid);
    var n = Math.max(2, Math.round(len / 2.6));
    for (var i = 0; i <= n; i++) {
      var t = i / n;
      var px = x0 + (x1 - x0) * t, pz2 = z0 + (z1 - z0) * t;
      if (gap && Math.abs(px - 0) < gap && Math.abs(z1 - z0) < 0.2) continue;
      g.add(twBox(0.11, gh + 0.1, 0.11, px, Y + gh / 2, pz2, L.brass));
      var fin = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), L.glow);
      fin.position.set(px, Y + gh + 0.12, pz2); g.add(fin);
    }
  }
  pgRail(D.x0, D.z0, D.x0, D.z1, 0);           // 서
  pgRail(D.x1, D.z0, D.x1, D.z1, 0);           // 동
  /* 남쪽 앞 난간 — 가운데(x -3.2..3.2) 이륙 개방, 양옆 두 토막 */
  pgRail(D.x1, D.z1, 3.2, D.z1, 0);
  pgRail(-3.2, D.z1, D.x0, D.z1, 0);
  /* 개방 구역 양쪽 도약 게이트 포스트(금장 기둥 + 깃발) */
  [-3.2, 3.2].forEach(function (gx) {
    g.add(twBox(0.28, 2.5, 0.28, gx, Y + 1.25, D.z1 - 0.05, L.champagne));
    var orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), L.glow);
    orb.position.set(gx, Y + 2.62, D.z1 - 0.05); g.add(orb);
  });
  /* 개방 구역 가로 금장 아치(머리 위 2.5m) + 'TAKE OFF' 띠 */
  g.add(twBox(6.8, 0.16, 0.2, 0, Y + 2.52, D.z1 - 0.05, L.champagne));
  var toTex = twTextTexture([{ text: '🪂 TAKE OFF · 200F', size: 84, color: '#ffe9b0' }], { W: 768, H: 128, bg: '#081422' });
  var toSign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.55), new THREE.MeshBasicMaterial({ map: toTex, toneMapped: false }));
  toSign.position.set(0, Y + 2.86, D.z1 - 0.12); toSign.rotation.y = Math.PI; g.add(toSign);
  var toSignB = toSign.clone(); toSignB.position.z = D.z1 + 0.02; toSignB.rotation.y = 0; g.add(toSignB);

  /* 난간 충돌(level 200) — 시각 개방 구역도 보이지 않는 안전 충돌로 추락 방지 */
  state.colliders.push({ type: 'box', x: D.x0, z: dcz, hw: 0.18, hd: dd / 2 + 0.2, level: 200 });
  state.colliders.push({ type: 'box', x: D.x1, z: dcz, hw: 0.18, hd: dd / 2 + 0.2, level: 200 });
  state.colliders.push({ type: 'box', x: dcx, z: D.z1, hw: dw / 2 + 0.2, hd: 0.18, level: 200 });
  /* 북쪽 모서리(크라운 벽 옆) 틈 막이 */
  state.colliders.push({ type: 'box', x: -6.8, z: D.z0 - 0.05, hw: 3.0, hd: 0.2, level: 200 });
  state.colliders.push({ type: 'box', x: 6.8, z: D.z0 - 0.05, hw: 3.0, hd: 0.2, level: 200 });

  /* ── 이륙 발사대(패드) — 원형 금장 링 · 화살표 · 발광 ── */
  var padG = new THREE.Group();
  padG.position.set(0, Y + 0.03, 8.6);
  g.add(padG);
  var padDisc = new THREE.Mesh(new THREE.CircleGeometry(2.5, 48),
    new THREE.MeshBasicMaterial({ color: 0x1a2b3d, transparent: true, opacity: 0.86, toneMapped: false }));
  padDisc.rotation.x = -Math.PI / 2; padDisc.position.y = 0.006; padG.add(padDisc);
  var padRing = new THREE.Mesh(new THREE.RingGeometry(2.35, 2.62, 56),
    new THREE.MeshBasicMaterial({ color: 0xf6d98b, transparent: true, opacity: 0.95, side: THREE.DoubleSide, toneMapped: false }));
  padRing.rotation.x = -Math.PI / 2; padRing.position.y = 0.02; padG.add(padRing);
  var padRing2 = new THREE.Mesh(new THREE.RingGeometry(1.35, 1.48, 44),
    new THREE.MeshBasicMaterial({ color: 0x7fe3ff, transparent: true, opacity: 0.82, side: THREE.DoubleSide, toneMapped: false }));
  padRing2.rotation.x = -Math.PI / 2; padRing2.position.y = 0.022; padG.add(padRing2);
  /* 화살표 셰브런 3개 (이륙 방향 +Z) */
  for (var cv3 = 0; cv3 < 3; cv3++) {
    var chevMat = new THREE.MeshBasicMaterial({ color: 0xffe6a8, transparent: true, opacity: 0.75 - cv3 * 0.16, side: THREE.DoubleSide, toneMapped: false });
    for (var sd = -1; sd <= 1; sd += 2) {
      var seg = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.24), chevMat);
      seg.rotation.x = -Math.PI / 2;
      seg.rotation.z = sd * 0.62;
      seg.position.set(sd * 0.42, 0.026, 0.35 + cv3 * 0.62);
      padG.add(seg);
    }
  }
  var padLabelTex = twTextTexture([{ text: '🪂 도약 패드 · 눌러서 활강 시작', size: 66, color: '#fff1c7' }], { W: 768, H: 100, bg: 'rgba(8,20,34,0)' });
  var padLabel = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.44), new THREE.MeshBasicMaterial({ map: padLabelTex, transparent: true, toneMapped: false }));
  padLabel.rotation.x = -Math.PI / 2; padLabel.position.set(0, Y + 0.045, 10.6); g.add(padLabel);

  /* 누를 수 있는 도약 패드(보이지 않는 판) + 3D 버튼 받침 */
  var hitDisc = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  hitDisc.rotation.x = -Math.PI / 2; hitDisc.position.set(0, Y + 0.08, 8.6);
  hitDisc.userData.hit = { kind: 'pg-launch' };
  g.add(hitDisc); state.pickable.push(hitDisc);
  PG.padRings = { r1: padRing, r2: padRing2, disc: padDisc };
  PG.padPos = { x: 0, z: 8.6 };

  /* ── 거치된 패러글라이더 윙 1대 (왼쪽, x -6.8 · z 5.5) + 파일런 ── */
  var rack = new THREE.Group();
  rack.position.set(-7.2, Y, -2.2);   // 서북 모서리 — 가운데 도약·서쪽 전망 시야를 가리지 않는다
  rack.rotation.y = 0.85;
  rack.scale.set(0.86, 0.86, 0.86);
  g.add(rack);
  var wing = pgBuildWingMesh('display');
  wing.position.set(0, 2.35, 0);
  wing.rotation.x = 0.16;
  rack.add(wing);
  /* 거치 파일런 */
  [-2.6, 2.6].forEach(function (sx) {
    rack.add(twBox(0.16, 1.5, 0.16, sx, 0.75, 0.5, L.brass));
    var foot = twBox(0.8, 0.1, 1.1, sx, 0.05, 0.5, L.brass); rack.add(foot);
  });
  rack.add(twBox(5.6, 0.12, 0.16, 0, 1.46, 0.5, L.champagne));
  /* 거치대 옆 해네스 (?v=145 — 사람 인형 없이 금장 스탠드에 걸어 둔 빈 하네스) */
  var rig = new THREE.Group();
  rig.position.set(-6.0, Y, -0.4);
  g.add(rig);
  rig.add(twBox(0.9, 0.08, 0.9, 0, 0.04, -0.30, L.brass));
  rig.add(twCyl(0, -0.30, 0.055, 0, 1.62, 10, L.champagne, 0.06));
  rig.add(twBox(0.56, 0.07, 0.32, 0, 1.60, -0.16, L.champagne));
  pgBuildHarness(rig, { hipY: 1.14, shY: 1.52, shX: 0.25, w: 0.5 });
  state.colliders.push({ type: 'circle', x: -7.2, z: -2.2, r: 1.5, level: 200 });
  state.colliders.push({ type: 'circle', x: -6.0, z: -0.4, r: 0.7, level: 200 });

  /* ── 독도국제무역 깃발 (오른쪽 게양대) ── */
  var pole = new THREE.Group();
  pole.position.set(8.2, Y, 3.4);
  g.add(pole);
  pole.add(twCyl(0, 0, 0.09, 0, 5.2, 10, L.champagne, 0.07));
  pole.add(twCyl(0, 0, 0.34, 0, 0.18, 14, L.brass, 0.3));
  var globeTop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), L.glow);
  globeTop.position.set(0, 5.28, 0); pole.add(globeTop);
  /* 회사 깃발 — 남동풍에 펄럭이는 천(정점 애니메이션) */
  var flagTex = (function () {
    var cv = document.createElement('canvas'); cv.width = 512; cv.height = 320;
    var c = cv.getContext('2d');
    var gr = c.createLinearGradient(0, 0, 512, 320);
    gr.addColorStop(0, '#0b2540'); gr.addColorStop(1, '#14507d');
    c.fillStyle = gr; c.fillRect(0, 0, 512, 320);
    c.strokeStyle = '#e8c665'; c.lineWidth = 10; c.strokeRect(10, 10, 492, 300);
    c.fillStyle = '#f6e3a3'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '900 64px "Pretendard","Apple SD Gothic Neo",sans-serif';
    c.fillText('독도국제무역', 256, 104);
    c.font = '900 48px "Pretendard","Apple SD Gothic Neo",sans-serif';
    c.fillText('.com', 256, 166);
    c.fillStyle = '#7fe3ff'; c.font = '800 34px "Pretendard","Apple SD Gothic Neo",sans-serif';
    c.fillText('🪂 200F 활공장 · DKD', 256, 238);
    var t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = Math.min(8, maxAniso || 4);
    return t;
  })();
  var flagGeo = new THREE.PlaneGeometry(2.5, 1.56, 12, 4);
  flagGeo.translate(1.25, 0, 0);   // 왼쪽 끝이 게양대
  var flagMat = new THREE.MeshBasicMaterial({ map: flagTex, side: THREE.DoubleSide, toneMapped: false });
  var flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.position.set(0.08, 4.2, 0);
  pole.add(flagMesh);
  pole.add(twBox(0.05, 0.05, 0.3, 0.02, 4.95, 0, L.brass));
  PG.flag = { mesh: flagMesh, base: flagGeo.attributes.position.array.slice() };
  state.colliders.push({ type: 'circle', x: 8.2, z: 3.4, r: 0.45, level: 200 });

  /* ── 바람자루(windsock) — 오른쪽 남동 모서리 기둥 + 주황/흰 줄무늬 콘 ── */
  var ws = new THREE.Group();
  ws.position.set(8.3, Y, 10.2);
  g.add(ws);
  ws.add(twCyl(0, 0, 0.07, 0, 3.9, 8, L.brass, 0.06));
  ws.add(twCyl(0, 0, 0.22, 0, 0.12, 10, L.brass, 0.18));
  var sockPivot = new THREE.Group();
  sockPivot.position.set(0, 3.82, 0);
  sockPivot.rotation.y = -0.9;         // 바람: 남서풍 → 동북동으로 날린다
  ws.add(sockPivot);
  var sockSegs = [];
  var stripeCols = [0xff7a1a, 0xf7f3e8];
  for (var s3 = 0; s3 < 5; s3++) {
    var r0 = 0.42 - s3 * 0.055, r1 = 0.42 - (s3 + 1) * 0.055;
    var sg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 0.52, 12, 1, true),
      pgStdMat({ color: stripeCols[s3 % 2], roughness: 0.8, side: THREE.DoubleSide, emissive: s3 % 2 ? 0x222222 : 0x3a1800, emissiveIntensity: 0.3 }));
    sg.rotation.x = Math.PI / 2;
    sg.position.set(0, 0, 0.28 + s3 * 0.5);
    sockPivot.add(sg); sockSegs.push(sg);
  }
  PG.windsock = { pivot: sockPivot, segs: sockSegs };
  state.colliders.push({ type: 'circle', x: 8.3, z: 10.2, r: 0.35, level: 200 });

  /* ── 안내판 「🪂 200F 패러글라이드 활공장」 + 방위 나침반 ── */
  var signTex = (function () {
    var cv = document.createElement('canvas'); cv.width = 1536; cv.height = 640;
    var c = cv.getContext('2d');
    var gr = c.createLinearGradient(0, 0, 0, 640);
    gr.addColorStop(0, '#0b1a2c'); gr.addColorStop(1, '#07111d');
    c.fillStyle = gr; c.fillRect(0, 0, 1536, 640);
    c.strokeStyle = '#c9a227'; c.lineWidth = 10; c.strokeRect(12, 12, 1512, 616);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#f6e3a3'; c.font = '900 92px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    c.fillText('🪂 200F 패러글라이드 활공장', 768, 112);
    c.fillStyle = '#9fd0ea'; c.font = '800 46px "Pretendard","Apple SD Gothic Neo",sans-serif';
    c.fillText('해발 718m 도약대 → 1층 해변 데크 착지 · 약 70초 · 오늘도 바람은 완만합니다', 768, 192);
    /* 나침반 띠 */
    c.strokeStyle = 'rgba(201,162,39,.55)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(70, 300); c.lineTo(1466, 300); c.stroke();
    var items = [
      { x: 190, em: '🇰🇷', nm: '한국 동해안', dir: '서 279°' },
      { x: 520, em: '🏝️', nm: '울릉도', dir: '서북서 288°' },
      { x: 810, em: '🪨', nm: '독도', dir: '북북동 6°' },
      { x: 1090, em: '🌊', nm: '1층 해변 데크', dir: '남 180°' },
      { x: 1350, em: '🇯🇵', nm: '일본', dir: '동남 133°' }
    ];
    items.forEach(function (it) {
      c.fillStyle = '#ffe9b0'; c.font = '900 58px "Pretendard","Apple SD Gothic Neo",sans-serif';
      c.fillText(it.em, it.x, 268);
      c.fillStyle = '#eef5fb'; c.font = '900 42px "Pretendard","Apple SD Gothic Neo",sans-serif';
      c.fillText(it.nm, it.x, 344);
      c.fillStyle = '#9fb4cc'; c.font = '800 32px "Pretendard","Apple SD Gothic Neo",sans-serif';
      c.fillText(it.dir, it.x, 390);
    });
    /* 조작 안내 */
    c.fillStyle = 'rgba(127,227,255,.16)'; c.fillRect(70, 432, 1396, 172);
    c.strokeStyle = 'rgba(127,227,255,.5)'; c.lineWidth = 3; c.strokeRect(70, 432, 1396, 172);
    c.fillStyle = '#dff3ff'; c.font = '800 40px "Pretendard","Apple SD Gothic Neo",sans-serif';
    c.fillText('조작  ·  왼쪽 조이스틱 / 화면 좌우 드래그 = 선회   ·   ⬇️ 급강하   ·   🪂 브레이크/플레어', 768, 490);
    c.fillStyle = '#9fd0ea'; c.font = '700 34px "Pretendard","Apple SD Gothic Neo",sans-serif';
    c.fillText('구름층 돌파 → 공중 링 4개 + 120층 브리지 통과 링 → 해변 데크 착지 패드 · 하루 1회 20~30 DKD', 768, 552);
    var t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = Math.min(8, maxAniso || 4);
    return t;
  })();
  var signG = new THREE.Group();
  /* 출입문(x -1.5~1.5)을 막지 않도록 안내판은 서쪽 벽면으로 비켜 세운다 */
  signG.position.set(-6.3, Y, -6.75);
  signG.rotation.y = Math.PI;       // 데크 쪽(남쪽)을 본다? → 판 정면이 +Z, 회전 π 로 -Z?  아래서 재조정
  g.add(signG);
  var signMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 3.08),
    new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false, side: THREE.DoubleSide }));
  signMesh.position.set(0, 2.05, 0.06);
  signG.add(signMesh);
  signG.add(twBox(7.7, 0.16, 0.16, 0, 3.66, 0, L.champagne));
  signG.add(twBox(7.7, 0.16, 0.16, 0, 0.46, 0, L.champagne));
  [-3.65, 3.65].forEach(function (sx) { signG.add(twBox(0.18, 3.3, 0.18, sx, 2.05, 0, L.champagne)); });
  signMesh.userData.hit = { kind: 'pg-launch' };
  state.pickable.push(signMesh);
  /* 안내판 정면 = 데크 남쪽(+Z)을 향해야 — 판의 +Z 앞면이 -Z 로 가면 뒤집힘. rotation.y = 0 이 정면 +Z */
  signG.rotation.y = 0;
  state.colliders.push({ type: 'box', x: -6.3, z: -6.75, hw: 3.9, hd: 0.25, level: 200 });

  /* 입구 위 현판 — 크라운 문(남쪽) 위 '🪂 활공장' */
  var doorTex = twTextTexture([{ text: '🪂 200F 활공장 →', size: 80, color: '#ffe9b0' }], { W: 768, H: 128, bg: '#081422' });
  var doorSign = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.5), new THREE.MeshBasicMaterial({ map: doorTex, toneMapped: false, side: THREE.DoubleSide }));
  doorSign.position.set(0, Y + 3.05, -7.62);
  g.add(doorSign);

  /* 안전 펜스 표지 — 데크 바닥 가장자리 발광 스트립(밤에도 이륙대가 보이게) */
  g.add(twBox(dw - 0.3, 0.035, 0.10, dcx, Y + 0.03, D.z1 - 0.25, L.glowWarm));

  /* 타워 외관과 같은 OUT_LAYER(3) — 200F 카메라(0+3)·활공 카메라가 함께 보고,
     1F 실내 조명(과다 노출)은 받지 않고 200F 타워 조명만 받는다.
     픽클릭 대상인 도약 패드·안내판만 레이캐스터 기본 레이어(0)로 되돌린다. */
  setLayerDeep(g, OUT_LAYER);
  try { signMesh.layers.set(0); hitDisc.layers.set(0); } catch (eLy) {}
  return g;
}

/* 패러글라이더 윙 — 금장·네이비·청록 하늘의 반달 윙 (저폴리곤, 드로우콜 2) */
function pgBuildWingMesh(kind) {
  var grp = new THREE.Group();
  grp.name = 'pg-wing-' + kind;
  var span = 8.6, cells = 22;
  /* 날개 윗면 — 아치형 캠버 + 앞전(leading edge)이 앞(+)으로 부풀다 */
  var pos = [], col = [], idx = [];
  var cGold = [0.95, 0.78, 0.32], cNavy = [0.08, 0.20, 0.34], cTeal = [0.20, 0.72, 0.86], cWhite = [0.93, 0.95, 0.97];
  var rows = 4;
  for (var i = 0; i <= cells; i++) {
    var u = i / cells * 2 - 1;                  // -1..1
    var x = u * span / 2;
    var arch = 0.12 + (1 - u * u) * 0.95;        // 가운데가 높고 날개 끝이 내려앉은 큰 아치(패러글라이더 캐노피)
    var chord = (1 - u * u * 0.55) * 2.15;       // 날개 끝으로 갈수록 짧게
    var sweep = Math.abs(u) * 0.55;
    var leadZ = -sweep + 0.95;                   // 앞전
    var trailZ = leadZ - chord;                  // 뒷전
    /* 4줄: 앞전(청록) → 몸통(네이비) → 금장 띠 → 뒷전 */
    for (var k = 0; k < rows; k++) {
      var t = k / (rows - 1);
      var z = pgLerp(leadZ, trailZ, t);
      var y = arch + Math.sin(t * Math.PI) * 0.42 - t * 0.16;
      pos.push(x, y, z);
      var cc;
      if (Math.abs(u) > 0.90) cc = cWhite;                       // 윙팁
      else if (t < 0.24) cc = cTeal;                             // 앞전 — 하늘빛 청록
      else if (t > 0.74 && t < 0.90) cc = cGold;                 // 뒤쪽 금장 띠
      else if (Math.abs(u) < 0.10) cc = cGold;                   // 중앙 금장 리브
      else cc = cNavy;                                           // 몸통 네이비
      if (Math.abs(u) > 0.70 && Math.abs(u) < 0.82 && t > 0.24) cc = cGold;   // 중간 금장 패널
      col.push(cc[0], cc[1], cc[2]);
    }
  }
  for (i = 0; i < cells; i++) {
    for (var rr = 0; rr < rows - 1; rr++) {
      var a = i * rows + rr, b = a + rows;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  var mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false, fog: true });
  mat.vertexColors = true;
  var wing = new THREE.Mesh(geo, mat);
  grp.add(wing);
  /* 윙 팁 와이어·금장 앞전 테두리 */
  var edgeGeo = new THREE.BufferGeometry();
  var epos = [];
  for (i = 0; i < cells; i++) {
    var p0 = i * rows, p1 = (i + 1) * rows;
    epos.push(pos[p0 * 3], pos[p0 * 3 + 1], pos[p0 * 3 + 2], pos[p1 * 3], pos[p1 * 3 + 1], pos[p1 * 3 + 2]);
  }
  edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(epos, 3));
  var edge = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: 0xffe6a0, transparent: true, opacity: 0.9, toneMapped: false }));
  grp.add(edge);
  grp.userData.span = span;
  return grp;
}

/* ══════════════════════════════════════════════════════════════════════════
   (?v=145) 패러글라이딩 하네스 — 사람 인형은 없다.
   실제 내 캐릭터가 이 좌석(등받이 + 좌판 + 어깨끈)에 앉아 윙 아래에 매달린다.
   opt.hipY · shY · shX 는 캐릭터의 엉덩이·어깨 피벗 높이·어깨 반폭(파츠에서 measaured).
   ══════════════════════════════════════════════════════════════════════════ */
function pgBuildHarness(parent, opt) {
  opt = opt || {};
  var g = new THREE.Group();
  g.name = 'pg-harness';
  parent.add(g);
  var hipY = (opt.hipY != null) ? opt.hipY : 0.42;
  var shY = (opt.shY != null) ? opt.shY : 0.85;
  var shX = (opt.shX != null) ? opt.shX : 0.25;
  var w = (opt.w != null) ? opt.w : Math.max(0.42, shX * 1.9);
  var span = Math.max(0.22, shY - hipY);
  var seatMat = pgStdMat({ color: 0x1c2f4a, roughness: 0.8 });
  var strapMat = pgStdMat({ color: 0x14243a, roughness: 0.7, metalness: 0.15 });
  var goldMat = pgStdMat({ color: 0xd9b248, roughness: 0.4, metalness: 0.5 });
  /* 등받이(에어백) — 캐릭터 등 뒤 */
  var back = new THREE.Mesh(new THREE.BoxGeometry(w, Math.max(0.34, span * 0.95), 0.14), seatMat);
  back.position.set(0, hipY + span * 0.44, -0.27); g.add(back);
  /* 좌판 — 엉덩이 아래 (다리 앞쪽으로는 안 나온다) */
  var seat = new THREE.Mesh(new THREE.BoxGeometry(w * 1.06, 0.09, 0.40), seatMat);
  seat.position.set(0, hipY - 0.055, -0.04); g.add(seat);
  /* 금장 트림 — 등받이 윗선 */
  var trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.035, 0.15), goldMat);
  trim.position.set(0, hipY + span * 0.92, -0.27); g.add(trim);
  /* 어깨끈 2줄 + 금장 고리 — 등받이 → 어깨 위 */
  [-1, 1].forEach(function (s) {
    var st = new THREE.Mesh(new THREE.BoxGeometry(0.07, span + 0.22, 0.05), strapMat);
    st.position.set(s * (shX + 0.035), (hipY + shY) * 0.5 + 0.10, -0.15); g.add(st);
    var loop = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.02, 6, 12), goldMat);
    loop.position.set(s * (shX + 0.035), shY + 0.10, -0.06); loop.rotation.x = Math.PI / 2; g.add(loop);
  });
  g.userData.fit = { hipY: hipY, shY: shY, shX: shX, w: w };
  return g;
}

/* 조종석(비행 중 플레이어) — 윙 + 승객 캐리어 + 하네스 + 서스펜션 라인
   (?v=145) 승객 캐리어(pg-rider-carrier) 안에 실제 state.avatar 가 들어온다. */
function pgBuildFlightRig() {
  if (PG.rig) return PG.rig;
  var rig = new THREE.Group();
  rig.name = 'pg-flight-rig';
  rig.visible = false;
  state.scene.add(rig);
  var wing = pgBuildWingMesh('flight');
  wing.position.set(0, 0.55, 0);
  rig.add(wing);
  /* 승객 캐리어 — 아바타의 발밑(y=0)이 리그 로컬 -1.72 → 월드 PG.y (발밑 고도) */
  var carrier = new THREE.Group();
  carrier.name = 'pg-rider-carrier';
  carrier.position.set(0, -1.72, 0);
  rig.add(carrier);
  PG.carrier = carrier;
  PG.harness = pgBuildHarness(carrier, {});
  /* 서스펜션 라인 — 윙 앞뒤 모서리 → 아바타 어깨·등 (매 비행 시작 때 아바타 키에 맞춰 갱신) */
  var lgeo = new THREE.BufferGeometry();
  lgeo.setAttribute('position', new THREE.Float32BufferAttribute([], 3));
  var lines = new THREE.LineSegments(lgeo, new THREE.LineBasicMaterial({ color: 0xf4eede, transparent: true, opacity: 0.72, toneMapped: false }));
  lines.name = 'pg-risers';
  lines.frustumCulled = false;
  rig.add(lines);
  rig.userData.lines = lines;
  /* 블롭 그림자(가짜 원형 그림자) — 실시간 그림자 대신, 아바타 발밑 높이 */
  var blob = new THREE.Mesh(new THREE.CircleGeometry(1.1, 20),
    new THREE.MeshBasicMaterial({ color: 0x061018, transparent: true, opacity: 0.25, depthWrite: false, toneMapped: false }));
  blob.rotation.x = -Math.PI / 2;
  blob.position.set(0, -1.70, 0);
  rig.add(blob);
  rig.userData.blob = blob;
  PG.rig = rig;
  return rig;
}

/* ══════════════════════════════════════════════════════════════════════════
   (?v=145) 내 캐릭터 탑승 — 측정 · 탑승/하차 · 자세 · 이어폰 · 라인 맞춤
   ══════════════════════════════════════════════════════════════════════════ */
function pgDisposeGroup(g) {
  if (!g) return;
  try {
    g.traverse(function (o) {
      if (o.geometry && o.geometry.dispose) o.geometry.dispose();
      if (o.material) {
        var ms = Object.prototype.toString.call(o.material) === '[object Array]' ? o.material : [o.material];
        ms.forEach(function (m) { if (m && m.dispose) m.dispose(); });
      }
    });
  } catch (e) {}
}

/* 지금 장착한 캐릭터(로봇·회장님 힙한 토끼 등)의 치수 — 파츠 피벗에서 직접 잰다 */
function pgRiderMetrics() {
  var parts = state.avatarParts || {};
  var legL = parts.legL, armL = parts.armL;
  var hipY = (legL && legL.position) ? legL.position.y : 0.42;
  var shY = (armL && armL.position) ? armL.position.y : 0.85;
  var shX = (armL && armL.position) ? Math.abs(armL.position.x) : 0.25;
  /* 머리(첫 번째 머리 메시 = 스컬/얼굴) 박스 — 머리 그룹 로컬 좌표로 변환 */
  var head = parts.head, skull = head && head.children && head.children[0];
  var hb = null;
  if (skull && skull.geometry) {
    try {
      if (!skull.geometry.boundingBox) skull.geometry.computeBoundingBox();
      var bb = skull.geometry.boundingBox.clone();
      skull.updateMatrix();
      bb.applyMatrix4(skull.matrix);
      hb = bb;
    } catch (eHb) { hb = null; }
  }
  if (!hb) hb = new THREE.Box3(new THREE.Vector3(-0.25, 0.02, -0.22), new THREE.Vector3(0.25, 0.40, 0.22));
  return {
    hipY: hipY, shY: shY, shX: shX, head: head, headBox: hb, parts: parts,
    kind: (parts.kind === 'rabbit' || (state.fig && state.fig.kind === 'rabbit')) ? 'rabbit' : 'robot',
    capY: (legL && legL.position) ? Math.max(hipY * 2, shY + 0.4) : (shY + 0.55)
  };
}

/* 비행 자세 — 하네스에 앉아 팔을 올려 라이저를 잡고 다리를 앞으로 살짝 굽힌다 */
function pgPoseRider(M) {
  M = M || PG.riderMetrics || pgRiderMetrics();
  var p = M.parts;
  if (!p) return;
  if (p.rig) { p.rig.position.y = 0; p.rig.rotation.set(0, 0, 0); }
  if (p.head) p.head.rotation.set(0.04, 0, 0);
  if (p.legL) p.legL.rotation.x = -0.50;
  if (p.legR) p.legR.rotation.x = -0.62;
  if (p.armL) { p.armL.rotation.set(-2.55, 0, -0.20); }
  if (p.armR) { p.armR.rotation.set(-2.55, 0, 0.20); }
  if (M.kind === 'rabbit') {
    if (p.armR) p.armR.rotation.x = -2.35;        /* 토끼는 마이크 든 손을 살짝 앞에 */
    if (p.earL) { p.earL.rotation.x = -0.26; p.earL.rotation.z = p.earL.userData.baseZ || 0; }
    if (p.earR) { p.earR.rotation.x = -0.26; p.earR.rotation.z = p.earR.userData.baseZ || 0; }
  }
}

/* 하차 뒤 자세 원복 — 다음 animateFigure 가 다시 걷기·대기 자세를 그린다 */
function pgResetRiderPose() {
  var p = state.avatarParts;
  if (!p) return;
  var rabbit = !!(p.kind === 'rabbit' || (state.fig && state.fig.kind === 'rabbit'));
  if (p.rig) { p.rig.position.y = 0; p.rig.rotation.set(0, 0, 0); }
  if (p.head) p.head.rotation.set(0, 0, 0);
  if (p.legL) p.legL.rotation.x = 0;
  if (p.legR) p.legR.rotation.x = 0;
  if (p.armL) { p.armL.rotation.x = 0; p.armL.rotation.z = rabbit ? -0.21 : -0.13; }
  if (p.armR) { p.armR.rotation.x = rabbit ? -0.18 : 0; p.armR.rotation.z = rabbit ? 0.16 : 0.13; }
  if (rabbit) {
    if (p.earL) { p.earL.rotation.x = 0; p.earL.rotation.z = p.earL.userData.baseZ || 0; }
    if (p.earR) { p.earR.rotation.x = 0; p.earR.rotation.z = p.earR.userData.baseZ || 0; }
  }
}

/* 서스펜션 라인 — 윙 앞뒤 10개 지점 → 아바타 어깨(좌·우)·등, 그리고 어깨 → 하네스 옆 */
function pgUpdateRigLines(M) {
  var rig = PG.rig; if (!rig) return;
  var lines = rig.userData.lines; if (!lines) return;
  var cy = PG.carrier ? PG.carrier.position.y : -1.72;
  var shY = cy + M.shY + 0.05, shX = M.shX + 0.035;
  var hipY = cy + M.hipY + 0.12;
  var anchors = [[-3.9, 0.75, 0.55], [-2.0, 0.86, 1.0], [0, 0.95, 1.18], [2.0, 0.86, 1.0], [3.9, 0.75, 0.55],
                 [-3.6, 0.6, -0.55], [-1.8, 0.72, -0.7], [0, 0.8, -0.45], [1.8, 0.72, -0.7], [3.6, 0.6, -0.55]];
  var pos = [];
  anchors.forEach(function (a) {
    var side = a[0] < -0.01 ? -1 : (a[0] > 0.01 ? 1 : 0);
    var ex = side * shX, ey = shY + (side === 0 ? 0.06 : 0), ez = side === 0 ? -0.12 : 0.03;
    pos.push(a[0], a[1], a[2], ex, ey, ez);
  });
  [-1, 1].forEach(function (s) {
    pos.push(s * shX, shY, 0.03, s * (M.shX * 0.82), hipY, -0.20);
  });
  var g2 = lines.geometry;
  g2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g2.computeBoundingSphere();
  lines.frustumCulled = false;
}

/* 🎧 이어폰(헤드셋) — 실제 캐릭터 머리 폭·높이에 맞춰 씌운다 (가짜 파일럿 머리 없음) */
function pgMountEarphones(M) {
  pgUnmountEarphones();
  var head = M && M.head;
  if (!head) return null;
  var b = M.headBox;
  var hw = Math.max(0.12, (b.max.x - b.min.x) / 2);
  var hh = Math.max(0.11, (b.max.y - b.min.y) / 2);
  var cy = (b.max.y + b.min.y) / 2, cz = (b.max.z + b.min.z) / 2;
  var cupR = Math.min(hw * 0.34, hh * 0.62);
  var cupH = cupR * 0.72;
  var cupX = hw + cupR * 0.22;
  var ear = new THREE.Group();
  ear.name = 'pg-earphones';
  var earMat = pgStdMat({ color: 0x18202c, roughness: 0.45, metalness: 0.5, emissive: 0x0a1a2a, emissiveIntensity: 0.45 });
  var earGold = pgStdMat({ color: 0xe0b840, roughness: 0.35, metalness: 0.6, emissive: 0x4a3400, emissiveIntensity: 0.5 });
  var cupGeo = new THREE.CylinderGeometry(1, 1, 1, 14);
  var ringGeo = new THREE.TorusGeometry(1, 0.19, 8, 18);
  var bandGeo = new THREE.TorusGeometry(1, 0.09, 6, 18, Math.PI);
  [-1, 1].forEach(function (s) {
    var cup = new THREE.Mesh(cupGeo, earMat);
    cup.rotation.z = Math.PI / 2;
    cup.scale.set(cupR, cupH, cupR);
    cup.position.set(s * cupX, cy, cz);
    ear.add(cup);
    var ring = new THREE.Mesh(ringGeo, earGold);
    ring.rotation.y = Math.PI / 2;
    ring.scale.setScalar(cupR);
    ring.position.set(s * (cupX + cupH * 0.42), cy, cz);
    ear.add(ring);
  });
  var band = new THREE.Mesh(bandGeo, earMat);
  band.scale.set(hw + cupR * 0.16, hh + cupR * 0.16, Math.min(hw, hh) + cupR * 0.1);
  band.position.set(0, cy, cz);
  ear.add(band);
  ear.userData.fit = { hw: hw, hh: hh, cy: cy, cz: cz, cupR: cupR, cupX: cupX, headName: head.name || 'head' };
  ear.visible = false;
  head.add(ear);
  PG.earphones = ear;
  pgSyncEarphones();
  return ear;
}
function pgUnmountEarphones() {
  var e = PG.earphones;
  if (e && e.parent) { try { e.parent.remove(e); } catch (err) {} }
  if (e) pgDisposeGroup(e);
  PG.earphones = null;
}
function pgSyncEarphones() {
  var e = PG.earphones; if (!e) return;
  var playing = !!(PG.active && PG.music && PG.music.playing);
  var show = playing && !PG.firstPerson;   // 1인칭이면 머리째 숨으므로 이어폰도 숨김
  if (show !== e.visible) e.visible = show;
}

/* 1인칭일 때만 아바타·하네스를 숨긴다 — 3인칭·📸 촬영 때는 실제 내 캐릭터가 보인다 */
function pgSyncRiderVisibility() {
  if (!PG.active) return;
  var show = !PG.firstPerson;
  if (PG.carrier) PG.carrier.visible = show;
  if (state.avatar && state.avatar.parent === PG.carrier) state.avatar.visible = show;
  pgSyncEarphones();
}

/* 비행 시작 — 실제 내 캐릭터를 승객 캐리어로 옮긴다 */
function pgMountAvatar() {
  var av = state.avatar, fig = state.fig;
  var carrier = PG.carrier;
  if (!av || !carrier) return false;
  if (PG.rider && av.parent === carrier) return true;
  var M = pgRiderMetrics();
  PG.rider = {
    parent: av.parent || state.scene,
    pos: av.position.clone(),
    rot: av.rotation.clone(),
    scale: av.scale.clone(),
    tagVis: (fig && fig.tag) ? fig.tag.visible : null,
    bubVis: (fig && fig.bubble && fig.bubble.sprite) ? fig.bubble.sprite.visible : null,
    shadowVis: (M.parts && M.parts.shadow) ? M.parts.shadow.visible : null
  };
  carrier.add(av);
  av.position.set(0, 0, 0);
  av.rotation.set(0, 0, 0);
  av.scale.set(1, 1, 1);
  av.visible = !PG.firstPerson;
  if (fig && fig.tag) fig.tag.visible = false;
  if (fig && fig.bubble && fig.bubble.sprite) fig.bubble.sprite.visible = false;
  if (M.parts && M.parts.shadow) M.parts.shadow.visible = false;
  PG.riderMetrics = M;
  pgPoseRider(M);
  /* 하네스 크기 맞춤 — 캐릭터 엉덩이·어깨 높이에 맞춰 새로 만든다 */
  if (PG.harness) { try { carrier.remove(PG.harness); pgDisposeGroup(PG.harness); } catch (eH) {} }
  PG.harness = pgBuildHarness(carrier, { hipY: M.hipY, shY: M.shY, shX: M.shX, w: Math.max(0.42, M.shX * 1.9) });
  pgUpdateRigLines(M);
  pgMountEarphones(M);
  pgSyncRiderVisibility();
  return true;
}

/* 비행 종료·착지 — 아바타를 장면으로 되돌리고 원래 스케일·자세로 복원 */
function pgUnmountAvatar() {
  var r = PG.rider, av = state.avatar;
  pgUnmountEarphones();
  if (!r || !av) { if (av) av.visible = true; PG.rider = null; return false; }
  try { if (av.parent !== r.parent) r.parent.add(av); } catch (e) {}
  av.position.copy(r.pos);
  av.rotation.copy(r.rot);
  av.scale.copy(r.scale);
  av.visible = true;
  var fig = state.fig;
  if (fig && fig.tag && r.tagVis != null) fig.tag.visible = r.tagVis;
  if (fig && fig.bubble && fig.bubble.sprite && r.bubVis != null) fig.bubble.sprite.visible = r.bubVis;
  if (state.avatarParts && state.avatarParts.shadow && r.shadowVis != null) state.avatarParts.shadow.visible = r.shadowVis;
  pgResetRiderPose();
  PG.rider = null;
  PG.riderMetrics = null;
  return true;
}

/* ══════════════════════════════════════════════════════════════════════════
   ③ 비행 경로 · 링 · 착지 패드
   ══════════════════════════════════════════════════════════════════════════ */
function pgBuildRoute() {
  var W = [[0, 11], [4, 45], [25, 75], [60, 90], [100, 82], [130, 58], [140, 20], [126, -15], [96, -32], [62, -22],
           [52, 4], [47, 35], [66, 64], [112, 86], [158, 70], [184, 30], [172, -16], [136, -42], [94, -38], [72, -8], [70, 35],
           [PG.pad.x, PG.pad.z]];
  var cum = 0, pts = [], i;
  var startY = PG.START_Y, endY = 0.02;
  for (i = 0; i < W.length; i++) {
    if (i > 0) cum += Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]);
    pts.push({ x: W[i][0], z: W[i][1], s: cum });
  }
  PG.route = pts;
  PG.totalLen = cum;
  var slope = (startY - endY) / cum;
  PG.pgSlope = slope;
  PG.speed = 12.0;
  /* 자동 보조가 모서리를 부드럽게 돌며 경로보다 약간 짧게 날아도 패드 중심에 닿도록 침하율을 1% 여유 있게 */
  PG.sinkBase = slope * PG.speed * 0.985;
  /* 링 5개 (공중 4 + 120F 브리지 1) — 경로상의 누적거리 s 로 높이를 정한다 */
  var ringDefs = [
    { s: 70.9, x: 25, y: 0, z: 75, r: 6.5, kind: 'cloud', name: '구름 관문', label: '☁️' },
    { s: 188.1, x: 130, y: 0, z: 58, r: 6.5, kind: 'air', name: '동해 관문', label: '🌊' },
    { s: 265.1, x: 126, y: 0, z: -15, r: 6.5, kind: 'air', name: '바람 관문', label: '💨' },
    { s: 335.1, x: 62, y: 0, z: -22, r: 6.5, kind: 'bridge', name: '120F 브리지 통과', label: '🌉' },
    { s: 480.0, x: 112, y: 0, z: 86, r: 6.5, kind: 'air', name: '하늘 관문', label: '🪂' }
  ];
  PG.rings = ringDefs.map(function (d) {
    d.y = startY - slope * d.s + 0.9;   // PG.y(발밑 고도) 기준 몸통 높이
    return { x: d.x, y: d.y, z: d.z, r: d.r, kind: d.kind, name: d.name, label: d.label, passed: false, mesh: null, flash: 0 };
  });
  /* 링 정면 방향(경로 접선) */
  PG.rings.forEach(function (r) {
    var nx = null, nz = null, best = 1e9;
    for (i = 1; i < pts.length; i++) {
      var ds = Math.abs(pts[i].s - Math.round(r.s));
      if (ds < best) { best = ds; nx = pts[i].x - pts[i - 1].x; nz = pts[i].z - pts[i - 1].z; }
    }
    var l = Math.hypot(nx, nz) || 1;
    r.dx = nx / l; r.dz = nz / l;
  });
}

function pgBuildRings() {
  if (PG.ringsGroup) return;
  var grp = new THREE.Group();
  grp.name = 'pg-rings';
  state.scene.add(grp);
  PG.ringsGroup = grp;
  PG.rings.forEach(function (r, idx) {
    var g = new THREE.Group();
    g.position.set(r.x, r.y, r.z);
    /* 링의 축(로컬 +Z)을 경로 접선으로 — Torus 는 XY 평면(축 Z) */
    g.rotation.y = Math.atan2(r.dx, r.dz);
    var color = r.kind === 'bridge' ? 0xffc94d : (r.kind === 'cloud' ? 0x9fe6ff : 0x7fe3ff);
    var torus = new THREE.Mesh(new THREE.TorusGeometry(r.r, 0.42, 8, 32),
      new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.94, toneMapped: false, fog: false }));
    g.add(torus);
    var glow = new THREE.Mesh(new THREE.TorusGeometry(r.r, 0.95, 8, 32),
      new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.20, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }));
    g.add(glow);
    /* 4개 방향 표시 구슬 */
    for (var k = 0; k < 4; k++) {
      var a = k * Math.PI / 2 + Math.PI / 4;
      var bead = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff2c2, toneMapped: false, fog: false }));
      bead.position.set(Math.cos(a) * r.r, Math.sin(a) * r.r, 0);
      g.add(bead);
    }
    /* 순번 라벨 — 색만으로 구분하지 않게 번호·이름 */
    var tex = twTextTexture([{ text: (r.kind === 'bridge' ? '🌉' : r.label) + ' ' + (idx + 1) + ' · ' + r.name, size: 74, color: '#fff1c7' }], { W: 640, H: 112, bg: 'rgba(6,18,32,.72)' });
    var lbl = new THREE.Mesh(new THREE.PlaneGeometry(r.r * 2.2, r.r * 0.42), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, fog: false }));
    lbl.position.set(0, r.r + 1.3, 0);
    g.add(lbl);
    grp.add(g);
    r.mesh = g; r.torus = torus; r.glow = glow; r.labelMesh = lbl;
  });
}

/* 지도/나침반용 착지 패드 (1F 해변 데크) */
function pgBuildLandingPad(deckGroup, DECK_Y) {
  if (PG.landingPad) return PG.landingPad;
  var g = new THREE.Group();
  g.name = 'pg-landing-pad';
  g.position.set(PG.pad.x, DECK_Y, PG.pad.z);
  deckGroup.add(g);
  var R = PG.pad.r;
  var disc = new THREE.Mesh(new THREE.CircleGeometry(R, 48),
    new THREE.MeshBasicMaterial({ color: 0x0c2a3a, transparent: true, opacity: 0.42, toneMapped: false, depthWrite: false }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.055; g.add(disc);
  var r1 = new THREE.Mesh(new THREE.RingGeometry(R - 0.28, R, 56),
    new THREE.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: 0.92, side: THREE.DoubleSide, toneMapped: false }));
  r1.rotation.x = -Math.PI / 2; r1.position.y = 0.065; g.add(r1);
  var r2 = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.85, 40),
    new THREE.MeshBasicMaterial({ color: 0x7fe3ff, transparent: true, opacity: 0.85, side: THREE.DoubleSide, toneMapped: false }));
  r2.rotation.x = -Math.PI / 2; r2.position.y = 0.068; g.add(r2);
  var r3 = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.1, 32),
    new THREE.MeshBasicMaterial({ color: 0xfff1c7, transparent: true, opacity: 0.9, side: THREE.DoubleSide, toneMapped: false }));
  r3.rotation.x = -Math.PI / 2; r3.position.y = 0.07; g.add(r3);
  /* 중심 H · 착지 픽토그램(패러글라이더) 텍스트 */
  var tex = twTextTexture([{ text: '🪂 착지 패드 · LANDING ZONE', size: 72, color: '#ffe9b0' }], { W: 1024, H: 128, bg: 'rgba(8,20,34,0.62)' });
  var lbl = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 1.0), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  lbl.rotation.x = -Math.PI / 2; lbl.position.set(0, 0.075, R - 1.15); g.add(lbl);
  /* 고도 50m 이하에서 켜지는 착지 유도 빛기둥 (가산 반투명 원통) */
  var beamCv = document.createElement('canvas'); beamCv.width = 8; beamCv.height = 128;
  var bc = beamCv.getContext('2d');
  var bg = bc.createLinearGradient(0, 0, 0, 128);
  bg.addColorStop(0, 'rgba(127,227,255,0)'); bg.addColorStop(0.65, 'rgba(255,220,120,.28)'); bg.addColorStop(1, 'rgba(255,220,120,.58)');
  bc.fillStyle = bg; bc.fillRect(0, 0, 8, 128);
  var btex = new THREE.CanvasTexture(beamCv);
  var beam = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.92, R * 0.92, 46, 24, 1, true),
    new THREE.MeshBasicMaterial({ map: btex, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }));
  beam.position.y = 23; beam.visible = false;
  g.add(beam);
  PG.landingPad = { group: g, rings: [r1, r2, r3], beam: beam, disc: disc };
  return PG.landingPad;
}

/* ══════════════════════════════════════════════════════════════════════════
   ④ 활공장 연결 — 엘리베이터 목록 · 도착 좌표 · 근접 안내
   ══════════════════════════════════════════════════════════════════════════ */
function pgOnLaunchDeck(p) {
  if (!p) return false;
  return state.floor === 200 && p.x > PG.deck.x0 - 0.4 && p.x < PG.deck.x1 + 0.4 && p.z > PG.deck.z0 - 0.6 && p.z < PG.deck.z1 + 0.4;
}
function pgNearLaunchPad(p) {
  if (!p || state.floor !== 200) return false;
  return Math.hypot(p.x - PG.padPos.x, p.z - PG.padPos.z) < 4.2;
}

function pgTickDeck(dt) {
  var t = state.elapsed;
  /* 🎧 음악 플레이어 — 활공장(도약 패드 근처)·활공 중에만 패널 유지, 1초 두 번 UI 갱신 */
  try {
    var mp = document.getElementById('pgMusic');
    if (mp && !mp.classList.contains('hidden') && !document.body.classList.contains('pg-fly') && !document.body.classList.contains('pg-ready')) mp.classList.add('hidden');
    pgmTick();
  } catch (ePgMusic) {}
  /* ⚡ (?v=179) 200F 활공장 구역 절전 — 활공 중이거나 활공장(도약 패드 주변)일 때만 깃발·바람자루·패드·착륙 패드·링을 움직인다 */
  var pwOn = (typeof POWER !== 'undefined' && POWER) ? !!POWER.paraglide.active : true;
  if (pwOn) {
  /* 깃발 펄럭임 — 정점 사인파 */
  if (PG.flag) {
    var pos = PG.flag.mesh.geometry.attributes.position;
    var base = PG.flag.base;
    for (var i = 0; i < pos.count; i++) {
      var bx = base[i * 3], by = base[i * 3 + 1];
      var k = bx / 2.5;
      pos.setZ(i, Math.sin(t * 4.6 + bx * 2.2 + by * 0.8) * 0.16 * k + Math.sin(t * 7.1 + bx * 3.7) * 0.05 * k);
      pos.setY(i, by + Math.sin(t * 3.9 + bx * 2.6) * 0.05 * k);
    }
    pos.needsUpdate = true;
    PG.flag.mesh.geometry.computeVertexNormals();
  }
  /* 바람자루 — 바람 방향으로 늘어지며 미세한 물결 */
  if (PG.windsock) {
    var piv = PG.windsock.pivot;
    piv.rotation.y = -0.9 + Math.sin(t * 0.7) * 0.12;
    for (var s = 0; s < PG.windsock.segs.length; s++) {
      var sg = PG.windsock.segs[s];
      sg.rotation.x = Math.PI / 2 + Math.sin(t * 5.2 + s * 0.9) * 0.10 * (0.4 + s * 0.2) + Math.sin(t * 1.3) * 0.05;
      sg.position.y = Math.sin(t * 5.2 + s * 0.9) * 0.05 * s;
    }
  }
  /* 패드 링 회전·발광 */
  if (PG.padRings) {
    PG.padRings.r2.rotation.z = t * 0.45;
    PG.padRings.r1.material.opacity = 0.72 + 0.24 * Math.sin(t * 2.2);
    PG.padRings.r2.material.opacity = 0.58 + 0.28 * Math.sin(t * 2.8 + 1);
  }
  /* 울릉도 해안 물보라·등대 */
  try {
    if (TW.group) {
      var u = TW.group.getObjectByName('ulleungdo');
      if (u && u.visible) {
        if (u.userData.foam) {
          u.userData.foam.material.opacity = 0.36 + 0.22 * Math.sin(t * 0.8);
          var fs = 1 + 0.025 * Math.sin(t * 0.65);
          u.userData.foam.scale.set(fs, fs, 1);
        }
        if (u.userData.lighthouse) {
          var lp = 0.55 + 0.45 * Math.pow(Math.max(0, Math.sin(t * 1.2)), 3);
          u.userData.lighthouse.material.color.setRGB(1, 0.92 * lp + 0.08, 0.65 * lp + 0.2);
        }
      }
    }
  } catch (e) {}
  /* 착지 패드 회전·유도 빔 (비행 중 여부) */
  if (PG.landingPad) {
    PG.landingPad.rings[1].rotation.z = t * 0.35;
    var beamOn = PG.active && PG.phase === 'flight' && PG.y < 55;
    if (PG.landingPad.beam.visible !== beamOn) PG.landingPad.beam.visible = beamOn;
    if (beamOn) PG.landingPad.beam.material.opacity = 0.38 + 0.25 * Math.sin(t * 4);
  }
  /* 링 점멸 — 아직 안 통과한 링은 천천히 회전 */
  if (PG.ringsGroup) {
    for (var r = 0; r < PG.rings.length; r++) {
      var R = PG.rings[r];
      if (!R.mesh) continue;
      if (!R.passed) R.torus.rotation.z = t * 0.3 + r;
      else R.torus.rotation.z += dt * 4.0;
    }
  }
  }   /* end if (pwOn) — ⚡ (?v=179) 활공장 절전 */
  /* 200F 활공장 도약 버튼 표시 */
  if (state.avatar && typeof document !== 'undefined') {
    var on = pgOnLaunchDeck(state.avatar.position) && !PG.active && !document.body.classList.contains('modal-open');
    if (PG._ctaOn !== on) {
      PG._ctaOn = on;
      document.body.classList.toggle('pg-ready', on);
    }
  }
}

/* ══════════════════════════════════════════════════════════════════════════
   ⑤ 비행 시작 · 프레임 · 조작 · 착지 · 결과
   ══════════════════════════════════════════════════════════════════════════ */
function pgAudioStart() {
  if (PG.audio) return;
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var ctx = new AC();
    try { if (ctx.state === 'suspended' && ctx.resume) { var pr0 = ctx.resume(); if (pr0 && pr0.catch) pr0.catch(function () {}); } } catch (eRs) {}
    var len = ctx.sampleRate * 2;
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    /* 갈색 소음(낮은 바람) */
    var last = 0;
    for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; d[i] = last * 6.0; }
    var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    var filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420; filt.Q.value = 0.7;
    var gain = ctx.createGain(); gain.gain.value = 0.0001;
    src.connect(filt); filt.connect(gain); gain.connect(ctx.destination);
    src.start();
    PG.audio = { ctx: ctx, src: src, filt: filt, gain: gain };
    PG.lastWindGain = gain; PG.lastWindCtx = ctx;   /* 검증용 참조(꺼진 뒤 gain.value 확인) */
  } catch (e) { PG.audio = null; }
}
/* (?v=145) 바람 게인 즉시 0 — 예약된 램프(setTargetAtTime 등)까지 모두 취소하고 0 으로 고정 */
function pgAudioSilence(a) {
  a = a || PG.audio;
  if (!a || !a.gain) return;
  try {
    var p = a.gain.gain;
    var now = (a.ctx && isFinite(a.ctx.currentTime)) ? a.ctx.currentTime : 0;
    try { if (p.cancelScheduledValues) p.cancelScheduledValues(now); } catch (eC) {}
    try { if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(now); } catch (eCh) {}
    try { if (p.setValueAtTime) p.setValueAtTime(0, now); else p.value = 0; } catch (eS) {}
    try { p.value = 0; } catch (eV) {}
  } catch (e) {}
}
function pgAudioStop() {
  var a = PG.audio;
  if (!a) return;
  /* (?v=145) 끄기 즉시 게인 0 → 소스 정지·분리 → 컨텍스트 닫기.
     각 단계를 따로 try — 앞 단계가 예외를 내도 다음 단계가 반드시 진행(예전엔 한 try 라 close() 를 건너뛸 수 있었다) */
  pgAudioSilence(a);
  PG.audio = null;
  try { a.src.stop(); } catch (e1) {}
  try { a.src.disconnect(); } catch (e2) {}
  try { a.filt.disconnect(); } catch (e3) {}
  try { a.gain.disconnect(); } catch (e4) {}
  try { var pr = a.ctx.close(); if (pr && pr.catch) pr.catch(function () {}); } catch (e5) {}
}
function pgAudioTick() {
  /* (?v=145) 꺼짐 상태(!soundOn)면 프레임 루프가 돌아도 게인을 다시 올리지 않는다 — 0 유지 */
  if (!PG.soundOn) { if (PG.audio) pgAudioSilence(); return; }
  if (!PG.audio) return;
  var ctx = PG.audio.ctx;
  if (!ctx || ctx.state === 'closed') { PG.audio = null; return; }
  if (ctx.state === 'suspended') { try { var pr2 = ctx.resume(); if (pr2 && pr2.catch) pr2.catch(function () {}); } catch (eR) {} return; }
  var sp = PG.speed || 12, dive = PG.dive ? 1 : 0;
  var g = pgClamp(0.06 + (sp - 7) * 0.022 + dive * 0.05, 0.03, 0.22) * (PG.phase === 'flight' ? 1 : 0.3);
  try {
    PG.audio.gain.gain.setTargetAtTime(g, ctx.currentTime, 0.15);
    PG.audio.filt.frequency.setTargetAtTime(320 + sp * 24 + dive * 300, ctx.currentTime, 0.15);
  } catch (e) {}
}
/* (?v=145) 전시관 바다 파도(2F·120F 창밖 소리) · 1F 야외 해변 데크 잔파도 소리도
   갈색 노이즈 저역이라 활공 중에는 바람 소리처럼 들린다 — 200F 활공장·활공 중에는 확실히 끈다 */
function pgSilenceGalleryAmbience() {
  try { if (typeof AMBIENCE !== 'undefined' && AMBIENCE && AMBIENCE.stop) AMBIENCE.stop(); } catch (e1) {}
  try { if (typeof DECK_SURF !== 'undefined' && DECK_SURF && DECK_SURF.stop) DECK_SURF.stop(); } catch (e2) {}
}
function pgToggleSound() {
  PG.soundOn = !PG.soundOn;
  if (PG.soundOn) { pgAudioStart(); pgAudioTick(); } else { pgAudioStop(); }
  var b = document.getElementById('pg-sound');
  if (b) { b.classList.toggle('on', PG.soundOn); b.textContent = PG.soundOn ? '🔊 바람 소리 켜짐' : '🔇 바람 소리'; }
  return PG.soundOn;
}

/* 조이스틱·화면 드래그·키보드 입력을 하나로 */
function pgDragSteer(dx) {
  if (!PG.active || PG.phase !== 'flight') return false;
  PG.dragAcc = pgClamp(PG.dragAcc + dx * 0.012, -1.3, 1.3);
  return true;
}
function pgInputTurn() {
  var k = state.keys || {};
  var t = state.stick ? state.stick.x : 0;
  if (k.a || k.arrowleft) t -= 0.85;
  if (k.d || k.arrowright) t += 0.85;
  t += PG.dragAcc;
  return pgClamp(t, -1.2, 1.2);
}

function pgStart(opts) {
  if (PG.active) return false;
  if (state.floor !== 200) { toast('🪂 200층 활공장에서만 도약할 수 있습니다', 2400); return false; }
  /* (?v=145) 활공 중에는 전시관 바다 파도·데크 잔파도(둘 다 갈색 노이즈 저역)를 끈다 —
     "바람소리를 꺼도 계속 들려" 제보: 2F·120F 창밖 소리가 200F·활공까지 따라왔다 */
  pgSilenceGalleryAmbience();
  if (state.towerCam) towerView(null);
  if (state.seated) try { standUp(); } catch (e) {}
  /* 1층 데크의 바깥 시야(OUT_LAYER·far 3200)가 착지/종료 뒤 다시 켜지도록 데크 상태를 초기화.
     (이전에 데크에 서 있었다가 타워로 올라온 경우 deckMode 가 true 로 남아 재적용이 건너뛰어지던 문제) */
  try { if (typeof TW !== 'undefined' && TW) TW.deckMode = false; } catch (eDm) {}
  document.body.classList.remove('pg-ready');
  PG.active = true; PG.phase = 'panorama'; PG.tPan = 0; PG.t = 0; PG.tFlight = 0; PG.tPhase = 0;
  PG.ringsPassed = 0; PG.landingDone = false; PG.cloudOut = false; PG.guideOn = false;
  PG.result = null; PG.dragAcc = 0; PG.turnSmooth = 0; PG.rollSmooth = 0; PG.lapTime = 0;
  PG.x = 0; PG.y = PG.START_Y; PG.z = 11.2; PG.yaw = 0; PG.speed = 0; PG.sink = 0;
  PG.dive = false; PG.brake = false; PG.firstPerson = false; PG.photoOpen = false;
  document.body.classList.remove('pg-photo');
  PG.lastNow = performance.now();
  PG.rings.forEach(function (r) { r.passed = false; r.flash = 0; if (r.mesh) { r.mesh.visible = true; r.torus.material.opacity = 0.94; r.glow.material.opacity = 0.2; } });
  pgBuildRoute();
  pgBuildRings();
  PG.saved = {
    pr: state.renderer.getPixelRatio(), shadow: state.renderer.shadowMap.enabled,
    far: state.camera.far, fov: state.camera.fov, near: state.camera.near, mask: state.camera.layers.mask,
    fog: state.scene.fog, bg: state.scene.background ? state.scene.background.getHex() : null,
    x: state.avatar.position.x, z: state.avatar.position.z, yaw: state.yaw, pitch: state.pitch,
    firstPerson: state.firstPerson, avatarVisible: state.avatar.visible, floor: state.floor
  };
  /* 성능: 픽셀비 1.5 상한 · 그림자 off · 실내(1F·3F·27F·108F·게스트) 숨김 */
  try { state.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); } catch (e) {}
  try { state.renderer.shadowMap.enabled = false; } catch (e) {}
  PG.hidden = [];
  var keep = [TW.group, TW.deck, state.vistaGroup, PG.ringsGroup, PG.rig, PG.splashGroup, PG.deckGroup, PG.deckGroup];
  state.scene.children.forEach(function (c) {
    if (!c || c.isLight) return;
    if (keep.indexOf(c) >= 0) return;
    if (c === PG.deckGroup) return;
    if (!c.visible) return;
    PG.hidden.push(c); c.visible = false;
  });
  /* 덱·타워·바다·원경은 켜 둔다 (혹시 숨겨졌으면 복원) */
  if (TW.deck) TW.deck.visible = true;
  if (TW.group) TW.group.visible = true;
  if (state.vistaGroup) state.vistaGroup.visible = true;
  /* 2층 창밖 바다(SEA_Y=9m)는 1층 데크(0m)보다 높으므로 활공 중에는 숨긴다 —
     착지 패드·데크가 물에 잠기지 않게 데크 전용 바다(TW.deck lowerSea -0.35m)만 보인다 */
  if (state.vistaGroup) {
    state.vistaGroup.children.forEach(function (ch) {
      if (!ch || ch.isLight) return;
      if (ch === state.vistaSea) { ch.visible = false; return; }
      if (DOKDO_LIVE && ch === DOKDO_LIVE.structure) { ch.visible = false; return; }
      if (ch.name === 'live-screen') { ch.visible = false; return; }
      ch.visible = true;
    });
  }
  if (state.vistaSea) state.vistaSea.visible = false;
  if (TW.clouds) TW.clouds.visible = true;
  if (DOKDO_LIVE && DOKDO_LIVE.structure) DOKDO_LIVE.structure.visible = false;
  if (state.vistaIsland) state.vistaIsland.visible = true;
  /* 1층 데크 안개: 200F용 안개(1400~5200)를 활공에도 그대로 — 원경이 대기 원근으로 아물거린다 */
  /* 카메라: 0 + OUT_LAYER, far 6000, near 1.3 */
  var cam = state.camera;
  cam.layers.enable(0); cam.layers.enable(OUT_LAYER);
  cam.near = 1.3; cam.far = 6000; cam.fov = 68; cam.updateProjectionMatrix();
  state.scene.fog = new THREE.Fog(0xcfe1f0, 1900, 6200);
  state.firstPerson = false;
  if (typeof state.seated !== 'undefined') state.seated = null;
  /* 목표 비행기 + 사운드 UI — (?v=145) 가짜 파일럿 대신 실제 내 캐릭터를 태운다 */
  var rig = pgBuildFlightRig();
  rig.visible = true;
  rig.position.set(0, (PG.deckY || TW.Y200) + 1.72, PG.z);
  pgMountAvatar();
  document.body.classList.add('pg-fly', 'pg-panorama');
  var hud = document.getElementById('pgHud'); if (hud) hud.classList.remove('hidden');
  var pan = document.getElementById('pgPan'); if (pan) pan.classList.add('show');
  var res = document.getElementById('pgResult'); if (res) res.classList.add('hidden');
  pgHudUpdate();
  return true;
}

/* 비행 종료 공통 — 1층 해변 데크(또는 지정 자리)로 복귀 + 환경 원복 */
function pgRestore() {
  var s = PG.saved;
  var cam = state.camera;
  /* 혹시 열려 있던 인증샷 미리보기 모달·클래스 정리 */
  try { PG.photoOpen = false; document.body.classList.remove('pg-photo'); var pm = document.getElementById('pgPhoto'); if (pm) pm.classList.add('hidden'); } catch (ePm) {}
  if (s) {
    try { state.renderer.setPixelRatio(s.pr); } catch (e) {}
    try { state.renderer.shadowMap.enabled = s.shadow; } catch (e) {}
    cam.far = s.far; cam.fov = s.fov; cam.near = s.near; cam.updateProjectionMatrix();
    cam.layers.mask = s.mask;
    cam.rotation.z = 0;
    if (state.scene) { state.scene.fog = s.fog; }
  }
  /* 숨긴 실내 복원 */
  PG.hidden.forEach(function (c) { c.visible = true; });
  PG.hidden = [];
  /* (?v=145) 실제 내 캐릭터를 리그에서 꺼내 장면으로 되돌린다 (원래 스케일·포즈 복원) */
  try { pgUnmountAvatar(); } catch (eUnm) {}
  if (PG.rig) { PG.rig.visible = false; }
  if (state.vistaGroup) state.vistaGroup.children.forEach(function (ch) { if (ch && !ch.isLight && ch.userData && ch.userData.pgWasHidden) { /* noop */ } });
  if (state.vistaSea) state.vistaSea.visible = false;
  if (TW.clouds) TW.clouds.visible = false;
  if (PG.ringsGroup) PG.ringsGroup.visible = true;
  if (PG.splashGroup) PG.splashGroup.visible = false;
  if (PG.landingPad) PG.landingPad.beam.visible = false;
  PG.saved = null;
  document.body.classList.remove('pg-fly', 'pg-panorama', 'pg-landing');
  var pan = document.getElementById('pgPan'); if (pan) pan.classList.remove('show');
  var fade = document.getElementById('pgFade'); if (fade) fade.style.opacity = '0';
  var hud = document.getElementById('pgHud'); if (hud) hud.classList.add('hidden');
  if (PG.soundOn) { pgAudioStop(); PG.soundOn = false; var b = document.getElementById('pg-sound'); if (b) { b.classList.remove('on'); b.textContent = '🔇 바람 소리'; } }
  cam.rotation.z = 0;
}

function pgExitToDeck(reason) {
  /* 비행 중 ✕ 활공 종료 · 바다 착수 후 구조 복귀 — 1층 해변 데크로 */
  if (!PG.active) return false;
  var sp = PG.returnSpawn;
  var x = sp.x, z = sp.z, yaw = sp.yaw;
  if (PG.landing && PG.landing.onDeck) { x = PG.landing.x; z = PG.landing.z; yaw = PG.yaw; }
  pgRestore();
  PG.active = false; PG.phase = 'idle';
  state.firstPerson = false;
  if (state.avatar) state.avatar.visible = true;
  teleport({ x: x, z: z, yaw: yaw, pitch: 0.06, floor: 1 });
  state.floorY = towerFloorY(1);
  if (state.avatar) state.avatar.rotation.y = yaw;   /* (?v=145) 착지 후 날던 방향을 본다 */
  updateCamera(1);
  if (reason === 'abort') toast('🪂 활공을 종료하고 1층 해변 데크로 돌아왔습니다', 2600);
  return true;
}

/* 조이스틱 우측 버튼(누르는 동안) */
function pgSetHold(which, on) {
  if (which === 'dive') PG.dive = !!on;
  if (which === 'brake') PG.brake = !!on;
  var b = document.getElementById(which === 'dive' ? 'pg-dive' : 'pg-brake');
  if (b) b.classList.toggle('on', !!on);
}
function pgToggleFirst() {
  PG.firstPerson = !PG.firstPerson;
  var b = document.getElementById('pg-view');
  if (b) b.textContent = PG.firstPerson ? '👁 1인칭 → 3인칭' : '👁 3인칭 → 1인칭';
  pgSyncRiderVisibility();   /* (?v=145) 1인칭일 때만 내 캐릭터를 숨긴다 */
  return PG.firstPerson;
}

/* ── 착지 판정 ───────────────────────────────────────────── */
function pgOnDeckRect(x, z) {
  /* 1층 야외 해변 데크 3구역: 남쪽 테라스 · 남동 코트 · 동쪽 산책로 */
  if (x >= 24.4 && x <= 66 && z >= 42 && z <= 80) return true;                 // terrace
  if (x >= 33.9 && x <= 46 && z >= 13.2 && z <= 42) return true;               // court E
  if (x >= 24.4 && x <= 33.9 && z >= 30.25 && z <= 42) return true;            // court S
  if (x >= 46 && x <= 66 && z >= -43 && z <= 42) return true;                  // promenade
  return false;
}
function pgGradeOf(x, z) {
  var d = Math.hypot(x - PG.pad.x, z - PG.pad.z);
  if (!pgOnDeckRect(x, z)) return { grade: 'splash', d: d };
  if (d <= PG.pad.r) return { grade: 'perfect', d: d };       // 반경 6m 안 = PERFECT
  if (d <= 16) return { grade: 'great', d: d };
  return { grade: 'good', d: d };
}
function pgLoadDaily() {
  try { return JSON.parse(localStorage.getItem(PG.DAILY_KEY) || '{}') || {}; } catch (e) { return {}; }
}
function pgSaveDaily(o) { try { localStorage.setItem(PG.DAILY_KEY, JSON.stringify(o)); } catch (e) {} }
function pgClaimReward(grade) {
  var today = (typeof trKstDate === 'function') ? trKstDate() : new Date().toISOString().slice(0, 10);
  var d = pgLoadDaily();
  if (d.last === today) return { amt: 0, already: true };
  var amt = grade === 'perfect' ? 30 : (grade === 'great' ? 25 : 20);
  try { dkdReward(amt, '🪂 200F 패러글라이딩 착지 보상 (' + (grade === 'perfect' ? 'PERFECT' : (grade === 'great' ? 'GREAT' : 'GOOD')) + ')', true); } catch (e) {}
  d.last = today; d.amt = amt; d.grade = grade; d.at = Date.now();
  pgSaveDaily(d);
  return { amt: amt, already: false };
}

function pgLandNow() {
  if (PG.landingDone) return;
  PG.landingDone = true;
  var x = PG.x, z = PG.z;
  var gr = pgGradeOf(x, z);
  PG.landing = { x: x, z: z, onDeck: gr.grade !== 'splash', d: gr.d };
  var time = PG.tFlight;
  if (gr.grade === 'splash') {
    /* 바다/데크 밖 착수 — 물보라 연출 후 구조 복귀 (페널티 없음) */
    PG.phase = 'splash'; PG.tPhase = 0; PG.splashPos = { x: x, z: z };
    pgSplashShow(x, z);
    var rig = PG.rig; if (rig) rig.visible = false;
    toast('🌊 바다에 착수! 페널티 없이 구조대가 1층 해변 데크로 데려다드립니다', 3200);
    PG.result = { grade: 'splash', gradeLabel: '🌊 바다 착수 · 구조 복귀', time: time, rings: PG.ringsPassed, ringTotal: PG.rings.length,
                  score: PG.ringsPassed * 100, dkd: 0, already: false, dist: Math.round(gr.d), x: x, z: z };
    return;
  }
  /* 데크 착지 성공 — 등급·보상 계산, 결과 카드 */
  var rw = pgClaimReward(gr.grade);
  var label = gr.grade === 'perfect' ? '🎯 PERFECT 착지!' : (gr.grade === 'great' ? '✨ GREAT 착지!' : '✅ 데크 착지 성공');
  var bonus = gr.grade === 'perfect' ? 300 : (gr.grade === 'great' ? 150 : 50);
  PG.result = { grade: gr.grade, gradeLabel: label, time: time, rings: PG.ringsPassed, ringTotal: PG.rings.length,
                score: PG.ringsPassed * 100 + bonus, dkd: rw.amt, already: rw.already, dist: Math.round(gr.d * 10) / 10, x: x, z: z };
  /* 착지 순간 환경 원복 후 데크 위에 서게 한다 */
  var yawL = PG.yaw;
  pgRestore();
  PG.active = false; PG.phase = 'result';
  state.firstPerson = false;
  if (state.avatar) state.avatar.visible = true;
  teleport({ x: x, z: z, yaw: yawL, pitch: 0.08, floor: 1 });
  state.floorY = towerFloorY(1);
  if (state.avatar) state.avatar.rotation.y = yawL;   /* (?v=145) 착지 뒤 날던 방향을 본다 */
  updateCamera(1);
  pgShowResult(PG.result);
}

function pgSplashShow(x, z) {
  if (!PG.splashGroup) {
    var g = new THREE.Group();
    g.name = 'pg-splash';
    g.visible = false;
    state.scene.add(g);
    PG.splashGroup = g;
  }
  var g2 = PG.splashGroup;
  while (g2.children.length) g2.remove(g2.children[0]);
  g2.position.set(x, -0.3, z);
  g2.visible = true;
  var ringMat = function (c, op) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, fog: false }); };
  var rings = [];
  for (var i = 0; i < 3; i++) {
    var rg = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.95, 32), ringMat(0xeaf6ff, 0.85));
    rg.rotation.x = -Math.PI / 2; rg.position.y = 0.06 + i * 0.02; rg.scale.setScalar(0.3); g2.add(rg); rings.push(rg);
  }
  var spray = new THREE.Group(); g2.add(spray);
  for (var k = 0; k < 26; k++) {
    var sp = new THREE.Mesh(new THREE.SphereGeometry(0.14 + Math.random() * 0.18, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, toneMapped: false, fog: false }));
    var a = Math.random() * Math.PI * 2, r = 0.4 + Math.random() * 1.6;
    sp.position.set(Math.cos(a) * r, 0.2 + Math.random() * 0.8, Math.sin(a) * r);
    sp.userData.v = { x: Math.cos(a) * (1.5 + Math.random() * 2.5), y: 2.5 + Math.random() * 4, z: Math.sin(a) * (1.5 + Math.random() * 2.5) };
    spray.add(sp);
  }
  PG.splash = { rings: rings, spray: spray };
}

/* 결과 카드 (DOM) */
function pgShowResult(r) {
  var m = document.getElementById('pgResult');
  if (!m) return;
  var set = function (id, v) { var e = document.getElementById(id); if (e) e.textContent = v; };
  set('pgR-title', r.gradeLabel);
  set('pgR-time', (Math.round(r.time * 10) / 10).toFixed(1) + '초');
  set('pgR-rings', r.rings + ' / ' + r.ringTotal + ' · +' + (r.rings * 100) + '점');
  set('pgR-score', String(r.score) + '점');
  set('pgR-dist', (r.grade === 'splash' ? '착수 지점(' + Math.round(r.x) + ', ' + Math.round(r.z) + ')' : '패드 중심에서 ' + r.dist + 'm'));
  var dk = document.getElementById('pgR-dkd');
  if (dk) {
    if (r.grade === 'splash') dk.textContent = '0 DKD · 페널티 없음';
    else if (r.already) dk.textContent = '0 DKD · 오늘 보상은 이미 받았어요 (내일 다시)';
    else dk.textContent = '+' + r.dkd + ' DKD · 오늘 1회 지급 완료';
  }
  m.classList.remove('hidden');
  m.classList.toggle('splash', r.grade === 'splash');
  document.body.classList.add('modal-open');
  state.modalOpenedAt = performance.now();
}
function pgCloseResult() {
  var m = document.getElementById('pgResult');
  if (m) m.classList.add('hidden');
  document.body.classList.remove('modal-open');
}
function pgResultJumpAgain() {
  pgCloseResult();
  if (state.floor !== 200) {
    var sp = towerSpawn(200);
    /* 엘리베이터와 같은 층(200F)으로 이동 후 활공장 도약 자리 */
    if (typeof towerRide === 'function') { towerRide(200, { x: PG.jumpSpawn.x, z: PG.jumpSpawn.z, yaw: 0, pitch: 0.04 }, '200F 패러글라이딩 활공장'); return; }
  }
  teleport({ x: PG.jumpSpawn.x, z: PG.jumpSpawn.z, yaw: 0, pitch: 0.04, floor: 200 });
}

/* ── HUD ─────────────────────────────────────────────────── */
function pgHudUpdate() {
  var alt = Math.max(0, PG.y - 0.02);
  var a = document.getElementById('pg-alt'); if (a) a.textContent = Math.round(alt) + 'm';
  var tm = document.getElementById('pg-time'); if (tm) tm.textContent = PG.tFlight.toFixed(1) + '초';
  var rg = document.getElementById('pg-rings'); if (rg) rg.textContent = '링 ' + PG.ringsPassed + '/' + PG.rings.length;
  var sp = document.getElementById('pg-spd'); if (sp) sp.textContent = Math.round(PG.speed) + 'm/s';
  var gd = document.getElementById('pg-guide');
  if (gd) {
    if (PG.phase === 'flight' && alt < 55) {
      var dx = PG.pad.x - PG.x, dz = PG.pad.z - PG.z;
      var dist = Math.hypot(dx, dz);
      var bearing = Math.atan2(dx, dz);             // 목표 방향 yaw
      var diff = ((bearing - PG.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      var arrow = Math.abs(diff) < 0.2 ? '⬆️' : (diff > 0 ? '⬅️' : '➡️');
      var txt = '🪂 착지 가이드 · 패드까지 ' + Math.round(dist) + 'm ' + arrow;
      if (textContent(gd) !== txt) gd.textContent = txt;
      gd.classList.add('show');
    } else gd.classList.remove('show');
  }
  /* 나침반 띠 — 방위 az(북=0) 기준. HUD 기준 시선 방향은 비행 yaw = π - az */
  var comp = document.getElementById('pg-compass');
  if (comp) {
    var headAz = ((Math.PI - PG.yaw) * 180 / Math.PI) % 360; if (headAz < 0) headAz += 360;
    /* 3인칭 카메라도 비행 방향(yaw) 을 따른다 */
    headAz = Math.round(headAz);
    var html = '';
    var markIdx = 0;
    var marks = [
      { az: 0, t: 'N', cls: 'card' }, { az: 90, t: 'E', cls: 'card' }, { az: 180, t: 'S', cls: 'card' }, { az: 270, t: 'W', cls: 'card' },
      { az: 279, t: '🇰🇷 한국 동해안', cls: 'geo' }, { az: 288, t: '🏝️ 울릉도', cls: 'geo' },
      { az: 6, t: '🪨 독도', cls: 'geo' }, { az: 133, t: '🇯🇵 일본', cls: 'geo' },
      { az: 180, t: '🌊 해변 데크', cls: 'geo' }
    ];
    marks.forEach(function (mk) {
      var rel = ((mk.az - headAz + 540) % 360) - 180;
      if (Math.abs(rel) > 68) return;
      var pct = 50 + rel / 68 * 46;
      /* 9° 간격으로 붙은 한국(279°)·울릉도(288°) 라벨이 겹치지 않도록 위·아래 두 줄로 번갈아 */
      var row = mk.cls === 'geo' ? (markIdx % 2 ? '68%' : '30%') : '50%';
      if (mk.cls === 'geo') markIdx++;
      html += '<span class="pgc-mk ' + mk.cls + '" style="left:' + pct.toFixed(1) + '%;top:' + row + '">' + mk.t + '</span>';
    });
    comp.innerHTML = '<span class="pgc-head" style="left:50%">▼</span>' + html;
    var hd = document.getElementById('pg-hdg'); if (hd) hd.textContent = headAz + '°';
  }
  /* 120F 브리지 거리 안내(가까울 때) */
  var near = document.getElementById('pg-near-ring');
  if (near) {
    var msg = '';
    if (PG.phase === 'flight') {
      for (var i = 0; i < PG.rings.length; i++) {
        var r = PG.rings[i]; if (r.passed) continue;
        var d = Math.hypot(r.x - PG.x, r.y - PG.y, r.z - PG.z);
        if (d < 75) { msg = (r.kind === 'bridge' ? '🌉 120층 브리지 통과 링' : '🪂 ' + r.name) + ' · ' + Math.round(d) + 'm'; break; }
      }
    }
    if (msg) { if (near.textContent !== msg) near.textContent = msg; near.classList.add('show'); }
    else near.classList.remove('show');
  }
}
function textContent(el) { return el.textContent; }

/* ── 비행 스텝 (가속도·선회·침하) ───────────────────────── */
function pgStep(dt) {
  if (PG.phase === 'panorama') {
    PG.tPan += dt; PG.tPhase += dt;
    PG.rollSmooth = 0;
    return;
  }
  if (PG.phase === 'splash') {
    PG.tPhase += dt;
    var S = PG.splash;
    if (S) {
      S.rings.forEach(function (rg, i) {
        var k = pgClamp((PG.tPhase - i * 0.18) / 1.5, 0, 1);
        rg.scale.setScalar(0.4 + k * 9.0);
        rg.material.opacity = 0.85 * (1 - k);
      });
      S.spray.children.forEach(function (sp) {
        var v = sp.userData.v;
        sp.position.x += v.x * dt; sp.position.z += v.z * dt; sp.position.y += v.y * dt;
        v.y -= 9.8 * dt;
        if (sp.position.y < -0.3) sp.position.y = -0.3;
        sp.material.opacity = Math.max(0, sp.material.opacity - dt * 0.45);
      });
    }
    if (PG.tPhase > 2.3) {
      /* 구조 복귀 — 결과 카드 */
      var res = PG.result;
      pgExitToDeck('splash');
      if (res) pgShowResult(res);
    }
    return;
  }
  if (PG.phase !== 'flight') return false;

  PG.tFlight += dt;
  /* 드래그 누적은 서서히 감쇠 */
  PG.dragAcc *= Math.exp(-5.0 * dt);
  var inTurn = pgInputTurn();
  var manual = Math.abs(inTurn) > 0.18;
  PG.dive = PG.dive || !!(state.keys && (state.keys.s || state.keys.arrowdown));
  PG.brake = PG.brake || !!(state.keys && (state.keys[' ']));
  /* 목표 추종(자동 보조) — 조이스틱을 놓으면 경로를 따라간다 */
  var target = PG.route[Math.min(PG.routeIdx, PG.route.length - 1)];
  var tx = target.x, tz = target.z;
  var alt = PG.y - 0.02;
  /* 착지 접근: 고도 65m 아래이면서 패드가 95m 안이면 패드 중심으로 — 마지막 24m 는 자동 플레어 */
  var distPad0 = Math.hypot(PG.x - PG.pad.x, PG.z - PG.pad.z);
  if (alt < 65 && distPad0 < 95) {
    tx = PG.pad.x; tz = PG.pad.z;
    /* 마지막 26m: 플레어로 줄어드는 전방 이동량(약 5m)만큼 지나쳐 잡는다 → 패드 중심에 내려앉는다 */
    if (alt < 26) { tx += Math.sin(PG.yaw) * 5.2; tz += Math.cos(PG.yaw) * 5.2; }
  }
  else if (PG.routeIdx >= PG.route.length - 2) {
    /* 고도가 아직 높으면(브레이크로 천천히 내려온 경우) 패드 주위를 선회하며 기다린다 */
    var ang = Math.atan2(PG.x - PG.pad.x, PG.z - PG.pad.z) + 0.55;
    var rr = 46;
    tx = PG.pad.x + Math.sin(ang) * rr; tz = PG.pad.z + Math.cos(ang) * rr;
  }

  var ddx = tx - PG.x, ddz = tz - PG.z;
  var dTarget = Math.hypot(ddx, ddz);
  /* 경유지 통과 판정 (수평 6.5m — 모서리를 안쪽으로 깎지 않아 링을 정확히 지난다) */
  if (PG.routeIdx < PG.route.length - 1 && dTarget < 6.5) PG.routeIdx++;
  var wantYaw = Math.atan2(ddx, ddz);
  var err = ((wantYaw - PG.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  /* 선회 각속도: 수동 입력은 최대 TURN_RATE, 자동은 오차 비례(부드럽게) */
  var omega;
  if (manual) omega = -inTurn * PG.TURN_RATE;       // 조이스틱 오른쪽(+) = 오른쪽 선회(yaw 감소)
  else omega = pgClamp(err * 1.9, -PG.TURN_RATE * 0.95, PG.TURN_RATE * 0.95);
  /* yaw 규약: dir=(sin yaw, cos yaw). yaw 0=남(+z), yaw +π/2=동(+x).
     진행 방향에서 '오른쪽' = (-cos yaw, 0, sin yaw) → yaw 를 줄이는 방향. ✓ */
  PG.turnSmooth += (omega - PG.turnSmooth) * (1 - Math.exp(-6 * dt));
  PG.yaw += omega * dt;
  if (PG.yaw > Math.PI) PG.yaw -= Math.PI * 2; else if (PG.yaw < -Math.PI) PG.yaw += Math.PI * 2;
  /* 속도·침하율 (경량 수식) */
  var baseSp = 12.0, baseSink = PG.sinkBase;
  var spT = baseSp, sinkT = baseSink;
  if (PG.dive) { spT += PG.DIVE_SPEED; sinkT += PG.DIVE_SINK; }
  if (PG.brake) { spT = PG.BRAKE_SPEED; sinkT = baseSink * PG.BRAKE_SINK; }
  if (PG.dive && PG.brake) { spT = 8.5; sinkT = baseSink * 1.15; }
  /* 마지막 24m 부드러운 착지(자동 플레어) — 수평 속도도 함께 줄여 패드 위에 수직에 가깝게 내려앉는다 */
  if (alt < 24) {
    var kf = pgSmooth(0, 24, alt);
    sinkT = Math.min(sinkT, pgLerp(1.3, baseSink * 1.02, kf));
    spT = Math.min(spT, pgLerp(0.9, spT, kf));
  }
  PG.speed += (spT - PG.speed) * (1 - Math.exp(-3.5 * dt));
  PG.sink += (sinkT - PG.sink) * (1 - Math.exp(-4.5 * dt));
  PG.lastStepSink = PG.sink;
  /* 적분 */
  var step = PG.speed * dt;
  PG.x += Math.sin(PG.yaw) * step;
  PG.z += Math.cos(PG.yaw) * step;
  PG.y -= PG.sink * dt;
  /* 블록 롤 — 선회 방향으로 기울기 (최대 15° = 0.26rad) */
  var rollT = pgClamp(-PG.turnSmooth / PG.TURN_RATE, -1, 1) * 0.26;
  PG.rollSmooth += (rollT - PG.rollSmooth) * (1 - Math.exp(-5 * dt));
  /* 링 통과 판정 — 링 평면 앞뒤를 지나며 중심에서 r 이내 */
  for (var i = 0; i < PG.rings.length; i++) {
    var R = PG.rings[i];
    if (R.passed) { R.flash += dt; continue; }
    var rx = PG.x - R.x, ry = PG.y - R.y, rz = PG.z - R.z;
    var d3 = Math.sqrt(rx * rx + ry * ry + rz * rz);
    var along = rx * R.dx + rz * R.dz;            // 링 평면 법선 방향 거리
    var perp = Math.sqrt(Math.max(0, rx * rx + rz * rz - along * along) + ry * ry);
    if (d3 < R.r + 2.2 || (Math.abs(along) < 2.6 && perp < R.r + 0.8)) {
      R.passed = true; R.flash = 0; PG.ringsPassed++;
      PG.ringFlash = { name: R.name, t: 0 };
      toast((R.kind === 'bridge' ? '🌉 120층 브리지 통과 링!' : '🪂 ' + R.name + ' 통과!') + ' +100점 · ' + PG.ringsPassed + '/' + PG.rings.length, 2200);
    }
  }
  /* 구름층 돌파 — y 645 → 545 안개 페이드 */
  var fade = document.getElementById('pgFade');
  var fo = 0;
  if (PG.y < 660 && PG.y > 535) {
    fo = pgSmooth(660, 610, PG.y) * pgSmooth(535, 580, PG.y);
    fo = pgClamp(fo * 0.86, 0, 0.86);
    if (!PG.cloudOut && PG.y < 600) { PG.cloudOut = true; toast('☁️ 구름층 돌파 — 동해 바다와 해변 데크가 내려다보입니다', 2800); }
  }
  if (fade) fade.style.opacity = fo.toFixed(3);
  /* 착지 판정 */
  var groundY = 0.02;
  if (PG.y <= groundY) {
    PG.y = Math.max(groundY, PG.y);
    /* 바다 위인가? */
    var g = pgGradeOf(PG.x, PG.z);
    if (g.grade === 'splash') {
      /* 착수 지점: 데크 밖 → 수면(-0.35)까지 살짝 내려 물보라 */
      PG.y = -0.3; PG.landingDone = false;
      if (PG.rig) PG.rig.position.set(PG.x, PG.y + 2.4, PG.z);
      pgLandNow();
      return true;
    }
    pgLandNow();
    return false;
  }
  return false;
}

/* ── 카메라: 3인칭 추격 / 1인칭 · 이륙 파노라마 ───────────── */
function pgUpdateCamera(dt) {
  pgSyncRiderVisibility();   /* (?v=145) 1인칭일 때만 아바타·하네스 숨김(3인칭·📸는 실제 캐릭터 표시) */
  var cam = state.camera;
  cam.rotation.z = 0;
  if (PG.phase === 'panorama') {
    var k = pgClamp(PG.tPan / 2.0, 0, 1);
    var e = k * k * (3 - 2 * k);
    var Y = PG.deckY || TW.Y200;
    /* 시작: 동쪽 위에서 파일럿·활공장·울릉도 방향(서북서)을 담고 → 뒤(북쪽 위)로 돌아 남쪽 이륙선을 본다 */
    var a0 = 1.15, a1 = 3.14;         // 캐릭터(0,Y,9.4) 주위 각도: 1.15=남동쪽, π=북쪽
    var ang = pgLerp(a0, a1, e);
    var rad = pgLerp(20, 15, e);
    var cx = PG.padPos.x + Math.sin(ang) * rad;
    var cz = PG.padPos.z + Math.cos(ang) * rad * 0.9;
    var cy = Y + pgLerp(5.6, 4.4, e);
    cam.position.set(cx, cy, cz);
    cam.lookAt(0, Y + 1.85 - (1 - e) * 0.35, pgLerp(8.6, 34, e));
    cam.fov = pgLerp(64, 70, e);
    cam.updateProjectionMatrix();
    return;
  }
  var px = PG.x, py = PG.y, pz = PG.z;
  var fx = Math.sin(PG.yaw), fz = Math.cos(PG.yaw);
  if (PG.phase === 'splash') {
    var sp = PG.splashPos || PG;
    var t2 = PG.tPhase;
    cam.position.set(sp.x + Math.sin(t2 * 0.5) * 16, 7 + t2 * 1.2, sp.z + Math.cos(t2 * 0.5) * 16 + 8);
    cam.lookAt(sp.x, 0.4, sp.z);
    cam.fov = 64; cam.updateProjectionMatrix();
    return;
  }
  if (PG.firstPerson) {
    cam.position.set(px, py + 1.45, pz);
    cam.lookAt(px + fx * 10, py + 1.45 - pgClamp(PG.sink * 0.28, -1, 3.2), pz + fz * 10);
    cam.rotation.z = PG.rollSmooth * 0.45;
    cam.fov = 74; cam.updateProjectionMatrix();
  } else {
    /* 3인칭 추격 — 수평선과 동해안·울릉도·일본이 보이도록 약간만 내려다보는 각도 · (?v=145) 캐릭터가 화면 가운데에 잘 보이게 */
    var dist = 15.0, height = 4.6;
    var bx = px - fx * dist, bz = pz - fz * dist;
    /* 선회 반대쪽으로 살짝 밀려 따라가는 카메라(부드러움) */
    var rx = -Math.cos(PG.yaw), rz2 = Math.sin(PG.yaw);
    var side = pgClamp(PG.turnSmooth * 3.2, -2.2, 2.2);
    cam.position.set(bx + rx * side, py + height + 1.2 + Math.max(0, PG.sink - 10) * 0.10, bz + rz2 * side);
    cam.lookAt(px + fx * 24, py + 2.3 - Math.min(3.0, Math.max(0, PG.sink - PG.sinkBase) * 0.18), pz + fz * 24);
    cam.rotation.z += PG.rollSmooth * 0.42;      // 카메라 롤 ≤ 6.3° (멀미 방지 · 상한 15° 이내)
    cam.fov = 68; cam.updateProjectionMatrix();
  }
}

/* ── 매 프레임 (animate 에서 호출) — 비행 중이면 true 반환(기존 카메라·이동 대체) ── */
function pgFrame(dt) {
  if (!PG.active) return false;
  /* ⚡ (?v=179) 탭 숨김 — 활공 구역 즉시 정지(업데이트·렌더·바람 소리) */
  if (typeof POWER !== 'undefined' && POWER && !POWER.paraglide.active) {
    if (PG.audio) pgAudioSilence(PG.audio);
    return true;
  }
  var now = performance.now();
  var wdt = pgClamp((now - (PG.lastNow || now)) / 1000, 0, 0.34);
  PG.lastNow = now;
  var useDt = wdt > 0.001 ? wdt : dt;
  /* (?v=145) 바람 소리 꺼짐(!soundOn)인데 살아 있는 소스가 남아 있으면 매 프레임 즉시 정리 */
  if (!PG.soundOn && PG.audio) pgAudioStop();
  /* 📸 인증샷 미리보기 중 — 비행을 잠시 멈춘다(음악은 계속, 닫으면 이어서 활공) */
  if (PG.photoOpen) { state.renderer.render(state.scene, state.camera); return true; }
  /* 이륙 파노라마 2초 → 비행 전환 */
  if (PG.phase === 'panorama') {
    PG.tPan += useDt; PG.tPhase += useDt;
    var rig = PG.rig;
    if (rig) {
      rig.visible = true;
      rig.position.set(0, (PG.deckY || TW.Y200) + 1.72 + Math.sin(PG.tPan * 2.2) * 0.08, 9.4);
      rig.rotation.set(0.06, 0, Math.sin(PG.tPan * 1.3) * 0.04);
    }
    pgSyncRiderVisibility();
    if (PG.tPan >= 2.0) {
      PG.phase = 'flight'; PG.tPhase = 0; PG.tFlight = 0; PG.t = 0;
      PG.x = 0; PG.y = PG.START_Y; PG.z = 9.6; PG.yaw = 0; PG.speed = 12; PG.sink = PG.sinkBase;
      PG.routeIdx = 0;
      document.body.classList.remove('pg-panorama');
      var pan = document.getElementById('pgPan'); if (pan) pan.classList.remove('show');
      toast('🪂 활강 시작! 왼쪽 조이스틱으로 선회 · ⬇️ 급강하 · 🪂 브레이크', 3200);
    }
    pgUpdateCamera(useDt);
    pgHudUpdate();
    state.renderer.render(state.scene, state.camera);
    return true;
  }
  if (PG.phase === 'flight') {
    var ended = pgStep(useDt);
    if (PG.phase === 'flight') {
      var rig2 = PG.rig;
      if (rig2) {
        rig2.position.set(PG.x, PG.y + 1.72, PG.z);   // 발밑 고도 PG.y 기준 — 파일럿 발이 지면에 닿는 높이
        rig2.rotation.set(0.04 + (PG.dive ? 0.12 : (PG.brake ? -0.06 : 0)), PG.yaw, PG.rollSmooth);
        rig2.visible = true;
        /* 블롭 그림자: 고도와 무관하게 파일럿 아래 (지면 가까우면 데크 위) */
        var blob = rig2.userData.blob;
        if (blob) { blob.visible = PG.y < 80; }
      }
      if (PG.ringsGroup) {
        for (var i = 0; i < PG.rings.length; i++) {
          var R = PG.rings[i];
          if (R.passed && R.mesh) {
            R.flash += useDt;
            var fk = pgClamp(R.flash / 0.6, 0, 1);
            R.torus.material.opacity = 0.94 * (1 - fk);
            R.glow.material.opacity = 0.4 * (1 - fk);
            if (fk >= 1) R.mesh.visible = false;
          }
        }
      }
    }
  } else if (PG.phase === 'splash') {
    pgStep(useDt);
  }
  pgAudioTick();
  if (PG.active) {
    pgUpdateCamera(useDt);
    pgHudUpdate();
    state.renderer.render(state.scene, state.camera);
    return true;
  }
  return false;
}

/* ── HUD 바인딩 (한 번) · 활공장 버튼 이벤트 ───────────────── */
function pgBindUi() {
  if (PG._bound) return;
  PG._bound = true;
  var bindHold = function (id, which) {
    var b = document.getElementById(id);
    if (!b) return;
    var down = function (e) { if (e && e.preventDefault) e.preventDefault(); if (e && e.stopPropagation) e.stopPropagation(); pgSetHold(which, true); };
    var up = function (e) { if (e && e.preventDefault) e.preventDefault(); pgSetHold(which, false); };
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('pointerleave', up);
    b.addEventListener('touchstart', down, { passive: false });
    b.addEventListener('touchend', up);
  };
  bindHold('pg-dive', 'dive');
  bindHold('pg-brake', 'brake');
  var ex = document.getElementById('pg-exit');
  if (ex) ex.addEventListener('click', function (e) { e.preventDefault(); pgExitToDeck('abort'); });
  var vw = document.getElementById('pg-view');
  if (vw) vw.addEventListener('click', function (e) { e.preventDefault(); pgToggleFirst(); });
  var sd = document.getElementById('pg-sound');
  if (sd) sd.addEventListener('click', function (e) { e.preventDefault(); pgToggleSound(); });
  var ctx = document.getElementById('pg-cta');
  if (ctx) ctx.addEventListener('click', function (e) { e.preventDefault(); pgStart(); });
  var check = document.getElementById('pg-skip');
  if (check) check.addEventListener('click', function (e) { e.preventDefault(); PG.tPan = 2.0; });
  /* 결과 카드 버튼 */
  var rb = document.getElementById('pgR-close');
  if (rb) rb.addEventListener('click', function (e) { e.preventDefault(); pgCloseResult(); });
  var rj = document.getElementById('pgR-again');
  if (rj) rj.addEventListener('click', function (e) { e.preventDefault(); pgResultJumpAgain(); });
  var ov = document.getElementById('pgResult');
  if (ov) ov.addEventListener('click', function (e) { if (e.target === ov && performance.now() - state.modalOpenedAt > 500) pgCloseResult(); });
}

/* 엘리베이터 층 목록에서 활공장 항목이 눌렸을 때 */
function pgElevatorEntry() {
  return { n: 200, emoji: '🪂', name: '200F 패러글라이드 활공장', launch: true, desc: '해발 718m 도약대 · 1층 해변 데크까지 약 70초 활강' };
}
function pgGoLaunchDeck() {
  var sp = PG.jumpSpawn;
  towerRide(200, { x: sp.x, z: sp.z, yaw: sp.yaw, pitch: sp.pitch }, '200F 패러글라이드 활공장');
}
/* ══════════════════════════════════════════════════════════════
   🎧 (?v=144) 이어폰 음악 업로드 & 연속 재생 플레이어 (활공장·활공 HUD)
   — URL.createObjectURL 로만 재생: 파일을 HTML/저장소에 저장하지 않는다.
   — 사용자가 [▶ 재생]을 눌렀을 때만 소리가 나고, 이륙·활강·착지 중에도
     Audio 엘리먼트가 독립적으로 계속 이어서 재생한다(ended → 자동 다음 곡).
   ══════════════════════════════════════════════════════════════ */
function pgmInit() {
  if (PG.music) return;
  var audio = null;
  try { audio = new Audio(); audio.preload = 'auto'; } catch (e) { audio = null; }
  PG.music = { tracks: [], idx: -1, audio: audio, playing: false, loopAll: true, volume: 0.8, urls: [] };
  if (audio) {
    audio.volume = 0.8;
    audio.addEventListener('ended', function () { pgmNext(true); });
    audio.addEventListener('play', function () { PG.music.playing = true; pgmSyncUi(); });
    audio.addEventListener('pause', function () { PG.music.playing = !audio.paused && !audio.ended; pgmSyncUi(); });
    audio.addEventListener('loadedmetadata', function () { pgmSyncUi(); });
    audio.addEventListener('error', function () { if (PG.music.idx >= 0) { toast('🎧 재생할 수 없는 파일이라 다음 곡으로 넘어갑니다', 2200); pgmNext(true); } });
  }
  function $(id) { return document.getElementById(id); }
  function pgmFmt(sec) { if (!isFinite(sec)) return ''; var m = Math.floor(sec / 60), s = Math.floor(sec % 60); return m + ':' + (s < 10 ? '0' : '') + s; }
  window.__pgm = window.__pgm || {};   /* 내부 핸들러 공유(같은 스코프) */
  PG.music._ui = { $: $, fmt: pgmFmt };
  var file = $('pgm-file');
  if (file) file.addEventListener('change', function () {
    var fs = file.files ? Array.prototype.slice.call(file.files) : [];
    var added = 0;
    fs.forEach(function (f) {
      if (!f) return;
      if (!(f.type && f.type.indexOf('audio/') === 0) && !/\.(mp3|wav|ogg|m4a|aac|flac|opus|webm)$/i.test(f.name || '')) return;
      var url = null;
      try { url = URL.createObjectURL(f); } catch (e) { return; }
      PG.music.tracks.push({ name: (f.name || ('음악 ' + (PG.music.tracks.length + 1))).replace(/\.[^.]+$/, ''), file: f.name || '', url: url, size: f.size || 0 });
      PG.music.urls.push(url); added++;
    });
    try { file.value = ''; } catch (e2) {}
    if (added > 0) {
      if (PG.music.idx < 0) { PG.music.idx = 0; pgmLoad(false); }
      pgmRenderList(); pgmSyncUi();
      toast('🎧 음악 ' + added + '곡을 등록했습니다 — ▶ 재생을 누르면 활공 중에도 이어집니다', 2600);
    } else if (fs.length) {
      toast('🎧 오디오 파일(mp3·wav·m4a 등)만 올릴 수 있습니다', 2400);
    }
  });
  var add = $('pgm-add'); if (add && file) add.addEventListener('click', function (e) { e.preventDefault(); file.click(); });
  var play = $('pgm-play'); if (play) play.addEventListener('click', function (e) { e.preventDefault(); pgmPlayPause(); });
  var next = $('pgm-next'); if (next) next.addEventListener('click', function (e) { e.preventDefault(); pgmNext(false); });
  var prev = $('pgm-prev'); if (prev) prev.addEventListener('click', function (e) { e.preventDefault(); pgmPrev(); });
  var loop = $('pgm-loop'); if (loop) loop.addEventListener('click', function (e) { e.preventDefault(); pgmToggleLoop(); });
  var vol = $('pgm-vol'); if (vol) vol.addEventListener('input', function () { pgmSetVolume(Number(vol.value) / 100); });
  var close = $('pgm-close'); if (close) close.addEventListener('click', function (e) { e.preventDefault(); pgmClosePanel(); });
  ['pg-music-deck', 'pg-music-flight'].forEach(function (id) {
    var b = $(id);
    if (b) b.addEventListener('click', function (e) { e.preventDefault(); pgmTogglePanel(); });
  });
  pgmRenderList(); pgmSyncUi();
}
function pgmLoad(autoplay) {
  var M = PG.music; if (!M || !M.audio) return false;
  var tr = M.tracks[M.idx];
  if (!tr) { M.audio.removeAttribute('src'); return false; }
  try { M.audio.src = tr.url; M.audio.volume = M.volume; M.audio.currentTime = 0; } catch (e) {}
  M.playing = false;
  if (autoplay) pgmPlay();
  pgmRenderList(); pgmSyncUi();
  return true;
}
function pgmPlay() {
  var M = PG.music; if (!M) return;
  if (!M.tracks.length) { toast('🎧 먼저 [📂 음악 추가]로 음악을 등록해 주세요', 2200); return; }
  if (M.idx < 0) M.idx = 0;
  if (!M.audio) { toast('🎧 이 브라우저에서는 음악 재생을 지원하지 않습니다', 2200); return; }
  if (!M.audio.src) pgmLoad(false);
  var pr = M.audio.play();
  if (pr && pr.catch) pr.catch(function () { toast('🎧 재생이 막혔습니다 — ▶ 재생을 한 번 더 눌러 주세요', 2200); pgmSyncUi(); });
}
function pgmPlayPause() {
  var M = PG.music; if (!M || !M.audio) return;
  if (!M.tracks.length) { pgmPlay(); return; }
  if (M.audio.paused) pgmPlay(); else M.audio.pause();
}
function pgmNext(auto) {
  var M = PG.music; if (!M || !M.tracks.length) return;
  var last = M.tracks.length - 1;
  if (auto && !M.loopAll && M.idx >= last) { M.playing = false; pgmSyncUi(); return; }
  M.idx = (M.idx + 1) % M.tracks.length;
  pgmLoad(true);
}
function pgmPrev() {
  var M = PG.music; if (!M || !M.tracks.length) return;
  if (M.audio && M.audio.currentTime > 3) { try { M.audio.currentTime = 0; } catch (e) {} pgmSyncUi(); return; }
  M.idx = (M.idx - 1 + M.tracks.length) % M.tracks.length;
  pgmLoad(true);
}
function pgmToggleLoop() {
  var M = PG.music; if (!M) return;
  M.loopAll = !M.loopAll; pgmSyncUi();
  toast(M.loopAll ? '🔁 전체반복 켜짐 — 마지막 곡 뒤 처음 곡으로 돌아갑니다' : '➡️ 전체반복 꺼짐 — 마지막 곡이 끝나면 멈춥니다', 2000);
}
function pgmSetVolume(v) {
  var M = PG.music; if (!M) return;
  M.volume = pgClamp(v, 0, 1); if (M.audio) M.audio.volume = M.volume;
  pgmSyncUi();
}
function pgmRemoveTrack(i) {
  var M = PG.music; if (!M || i < 0 || i >= M.tracks.length) return;
  var wasCur = (i === M.idx), wasPlaying = M.audio && !M.audio.paused;
  var tr = M.tracks.splice(i, 1)[0];
  try { URL.revokeObjectURL(tr.url); } catch (e) {}
  if (!M.tracks.length) { if (M.audio) { M.audio.pause(); M.audio.removeAttribute('src'); } M.idx = -1; }
  else if (wasCur) { M.idx = Math.min(i, M.tracks.length - 1); pgmLoad(!!wasPlaying); }
  else if (i < M.idx) M.idx--;
  pgmRenderList(); pgmSyncUi();
}
function pgmRenderList() {
  var M = PG.music; var list = document.getElementById('pgm-list'); if (!list || !M) return;
  if (!M.tracks.length) { list.innerHTML = '<div class="pgm-empty">등록된 곡이 없습니다 · 여러 곡을 한 번에 골라도 됩니다</div>'; return; }
  var html = '';
  for (var i = 0; i < M.tracks.length; i++) {
    html += '<div class="pgm-item' + (i === M.idx ? ' cur' : '') + '" data-i="' + i + '"><span>' + (i === M.idx && M.playing ? '▶' : (i + 1)) + '</span><span class="pgm-nm">' + pgEsc(M.tracks[i].name) + '</span><button type="button" class="pgm-del" data-del="' + i + '" aria-label="곡 삭제">✕</button></div>';
  }
  list.innerHTML = html;
  Array.prototype.forEach.call(list.querySelectorAll('.pgm-del'), function (b) {
    b.addEventListener('click', function (e) { e.stopPropagation(); pgmRemoveTrack(parseInt(b.getAttribute('data-del'), 10)); });
  });
  Array.prototype.forEach.call(list.querySelectorAll('.pgm-item'), function (it) {
    it.addEventListener('click', function () { var i = parseInt(it.getAttribute('data-i'), 10); if (i === PG.music.idx) pgmPlayPause(); else { PG.music.idx = i; pgmLoad(true); } });
  });
}
function pgEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
function pgmSyncUi() {
  var M = PG.music; if (!M) return;
  var playing = !!(M.audio && !M.audio.paused && !M.audio.ended);
  M.playing = playing;
  var btn = document.getElementById('pgm-play'); if (btn) btn.textContent = playing ? '⏸ 일시정지' : '▶ 재생';
  var lb = document.getElementById('pgm-loop'); if (lb) { lb.classList.toggle('on', !!M.loopAll); lb.textContent = M.loopAll ? '🔁 전체반복 켜짐' : '➡️ 전체반복 꺼짐'; }
  var now = document.getElementById('pgm-now');
  if (now) {
    var tr = M.tracks[M.idx];
    if (!tr) now.textContent = '🎵 등록된 곡이 없습니다 — [📂 음악 추가]로 내 폰의 음악을 고르세요';
    else {
      var cur = (M.audio && isFinite(M.audio.currentTime)) ? M.audio.currentTime : 0;
      var dur = (M.audio && isFinite(M.audio.duration)) ? M.audio.duration : 0;
      now.textContent = (playing ? '♪ 재생 중 · ' : '⏸ 선택된 곡 · ') + (M.idx + 1) + '/' + M.tracks.length + ' · ' + tr.name + (dur ? ' (' + M._ui.fmt(cur) + ' / ' + M._ui.fmt(dur) + ')' : '');
    }
  }
  var v = document.getElementById('pgm-vol'); if (v && Math.abs(Number(v.value) / 100 - M.volume) > 0.01) v.value = String(Math.round(M.volume * 100));
  var vv = document.getElementById('pgm-volval'); if (vv) vv.textContent = Math.round(M.volume * 100) + '%';
  ['pg-music-deck', 'pg-music-flight'].forEach(function (id) { var b = document.getElementById(id); if (b) b.textContent = playing ? '🎧♪ 음악' : '🎧 음악'; });
}
function pgmTogglePanel() { var p = document.getElementById('pgMusic'); if (!p) return; p.classList.toggle('hidden'); if (!p.classList.contains('hidden')) { pgmRenderList(); pgmSyncUi(); } }
function pgmOpenPanel() { var p = document.getElementById('pgMusic'); if (p) { p.classList.remove('hidden'); pgmRenderList(); pgmSyncUi(); } }
function pgmClosePanel() { var p = document.getElementById('pgMusic'); if (p) p.classList.add('hidden'); }
function pgmSetVolumeAny() {}
/* 프레임마다 재생 시간 표시 갱신은 가볍게 1초에 한 번만 */
function pgmTick() {
  var M = PG.music; if (!M || !M.audio) return;
  var p = document.getElementById('pgMusic'); if (!p || p.classList.contains('hidden')) return;
  var nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  if (nowMs - (M._lastTick || 0) < 500) return;
  M._lastTick = nowMs; pgmSyncUi();
}
function pgmState() {
  var M = PG.music; if (!M) return { ready: false, count: 0 };
  var a = M.audio;
  return { ready: true, count: M.tracks.length, idx: M.idx, name: (M.tracks[M.idx] || {}).name || null, names: M.tracks.map(function (t) { return t.name; }),
    playing: !!(a && !a.paused && !a.ended), paused: a ? a.paused : true, currentTime: a ? +(a.currentTime || 0).toFixed(2) : 0,
    duration: a && isFinite(a.duration) ? +a.duration.toFixed(2) : null, loopAll: M.loopAll, volume: M.volume,
    srcBlob: !!(a && a.src && a.src.indexOf('blob:') === 0), heap: M.tracks.map(function (t) { return { name: t.name, size: t.size, blob: t.url.indexOf('blob:') === 0 }; }),
    panelOpen: !!(document.getElementById('pgMusic') && !document.getElementById('pgMusic').classList.contains('hidden')) };
}

/* ══════════════════════════════════════════════════════════════
   📸 (?v=144) 활공 인증샷 카메라
   — 클릭 즉시 renderer.render(scene, camera) 한 번 → 같은 태스크에서
     gl.domElement 를 2D 캔버스에 drawImage 하고 워터마크를 합성한다.
     (preserveDrawingBuffer 를 켜지 않아도 되어 평소 성능 저하가 없다.)
   — 1인칭 중이면 잠시 3인칭 추격 시점으로 찍어 아바타+풍경이 함께 담기게 한다.
   ══════════════════════════════════════════════════════════════ */
function pgPhotoInit() {
  function $(id) { return document.getElementById(id); }
  var sh = $('pg-shot'); if (sh) sh.addEventListener('click', function (e) { e.preventDefault(); pgTakePhoto(); });
  var cl = $('pgPhotoClose'); if (cl) cl.addEventListener('click', function (e) { e.preventDefault(); pgPhotoClose(); });
  var ov = $('pgPhoto'); if (ov) ov.addEventListener('click', function (e) { if (e.target === ov) pgPhotoClose(); });
}
function pgShutterSound() {
  try {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    var ac = PG.shutterCtx || (PG.shutterCtx = new AC());
    if (ac.state === 'suspended') { try { ac.resume(); } catch (e0) {} }
    var t = ac.currentTime;
    /* 짧은 셔터 "찰칵" — 고음→저음 스위프 2단 */
    [0, 0.045].forEach(function (off, k) {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(k ? 260 : 1500, t + off);
      o.frequency.exponentialRampToValueAtTime(k ? 140 : 320, t + off + 0.045);
      g.gain.setValueAtTime(0.0001, t + off);
      g.gain.exponentialRampToValueAtTime(k ? 0.05 : 0.09, t + off + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.055);
      o.connect(g); g.connect(ac.destination); o.start(t + off); o.stop(t + off + 0.065);
    });
  } catch (e) {}
}
function pgPhotoFlash() {
  var f = document.getElementById('pgFlash'); if (!f) return;
  f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
  setTimeout(function () { f.classList.remove('on'); }, 220);
}
function pgTakePhoto() {
  if (!PG.active || PG.phase !== 'flight' || PG.photoOpen) {
    if (PG.active && PG.phase === 'panorama') toast('📸 이륙 파노라마가 끝나면 찍을 수 있어요', 1800);
    else toast('📸 활공 중에만 인증샷을 찍을 수 있습니다', 1800);
    return { ok: false };
  }
  var wasFP = PG.firstPerson;
  if (wasFP) { PG.firstPerson = false; pgUpdateCamera(0.016); }   // 1인칭 → 잠시 3인칭으로 아바타+풍경 담기
  var gl = state.renderer.domElement;
  var W = gl.width, H = gl.height;
  try { state.renderer.render(state.scene, state.camera); } catch (e0) {}
  var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  var cx = cv.getContext('2d');
  cx.drawImage(gl, 0, 0, W, H);
  PG.photoCount = (PG.photoCount || 0) + 1;
  PG.photoLast = null;
  /* 하단 반투명 워터마크 바 */
  var barH = Math.max(46, Math.round(H * 0.070));
  cx.fillStyle = 'rgba(6,16,28,0.55)'; cx.fillRect(0, H - barH, W, barH);
  cx.fillStyle = 'rgba(224,184,64,0.92)'; cx.fillRect(0, H - barH, W, Math.max(2, Math.round(H * 0.0022)));
  var dk = new Date(Date.now() + 9 * 3600 * 1000);
  var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var ymd = dk.getUTCFullYear() + '.' + p2(dk.getUTCMonth() + 1) + '.' + p2(dk.getUTCDate());
  var stamp = ymd + ' ' + p2(dk.getUTCHours()) + p2(dk.getUTCMinutes()) + p2(dk.getUTCSeconds());
  var alt = Math.round(Math.max(0, PG.y - 0.02));
  var txt = '🪂 독도국제무역 200F 패러글라이딩 · 고도 ' + alt + 'm · ' + ymd;
  var fs = Math.round(barH * 0.40);
  var fontOf = function (s) { return '800 ' + s + 'px "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", Arial, sans-serif'; };
  cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.font = fontOf(fs);
  var tw = cx.measureText(txt).width;
  if (tw > W * 0.93) { fs = Math.max(12, Math.floor(fs * (W * 0.93) / tw)); cx.font = fontOf(fs); }
  cx.fillStyle = '#ffffff';
  cx.fillText(txt, W / 2, H - barH * 0.52);
  var Th = PG.tFlight || 0;
  var url = '';
  try { url = cv.toDataURL('image/png'); } catch (e1) {}
  if (wasFP) PG.firstPerson = true;   // 1인칭 모드 유지(닫으면 1인칭으로 이어서)
  if (!url || url.length < 5000) { toast('📸 사진을 만들지 못했습니다 — 잠시 후 다시 시도해 주세요', 2200); return { ok: false }; }
  var img = document.getElementById('pgPhotoImg');
  var save = document.getElementById('pgPhotoSave');
  var meta = document.getElementById('pgPhotoMeta');
  var fname = 'dokdo-200f-paragliding-' + stamp.replace(/[ .:]/g, '') + '.png';
  if (img) img.src = url;
  if (save) { save.setAttribute('href', url); save.setAttribute('download', fname); }
  if (meta) meta.textContent = '🪂 고도 ' + alt + 'm · 비행 ' + Th.toFixed(1) + '초 · 링 ' + PG.ringsPassed + '/' + PG.rings.length + ' · ' + (wasFP ? '3인칭 셀피 구도' : '3인칭 추격 구도') + ' · ' + W + '×' + H + 'px';
  PG.photoOpen = true;
  var modal = document.getElementById('pgPhoto');
  if (modal) modal.classList.remove('hidden');
  document.body.classList.add('modal-open');
  document.body.classList.add('pg-photo');   /* 미리보기 동안 HUD·토스트를 숨겨 사진과 모달만 깔끔하게 */
  state.modalOpenedAt = performance.now();
  pgPhotoFlash(); pgShutterSound();
  PG.photoLast = { alt: alt, time: +Th.toFixed(1), text: txt, w: W, h: H, len: url.length, filename: fname, firstPerson: wasFP };
  return { ok: true, len: url.length, w: W, h: H, text: txt, filename: fname, firstPerson: wasFP };
}
function pgPhotoClose() {
  var modal = document.getElementById('pgPhoto');
  if (modal) modal.classList.add('hidden');
  document.body.classList.remove('modal-open');
  document.body.classList.remove('pg-photo');
  var img = document.getElementById('pgPhotoImg'); if (img) img.removeAttribute('src');
  var save = document.getElementById('pgPhotoSave'); if (save) { save.setAttribute('href', '#'); }
  PG.photoOpen = false;
  PG.lastNow = performance.now();   // 멈춘 동안의 시간이 비행에 더해지지 않게
  return true;
}
function pgPhotoState() {
  var m = document.getElementById('pgPhoto');
  return { open: !!(m && !m.classList.contains('hidden')), paused: !!PG.photoOpen, last: PG.photoLast || null,
           hasImg: !!(document.getElementById('pgPhotoImg') && /^data:image\/png/.test(document.getElementById('pgPhotoImg').getAttribute('src') || '')),
           download: (document.getElementById('pgPhotoSave') || {}).getAttribute ? document.getElementById('pgPhotoSave').getAttribute('download') : null,
           hrefLen: ((document.getElementById('pgPhotoSave') || {}).getAttribute ? document.getElementById('pgPhotoSave').getAttribute('href') || '' : '').length };
}

/* 부팅 시 지형·활공장·착지 패드가 준비됐는지 확인용 */
function pgInit() {
  pgBindUi();
  pgmInit();
  pgPhotoInit();
  pgBuildRoute();
}

/* ══════════════════════════════════════════════════════════════════════════
   ⑥ 검증·디버그 API (window.__gallery.paraglide 에서 노출)
   ══════════════════════════════════════════════════════════════════════════ */
/* (?v=145) 검증용 — 내 캐릭터가 리그 승객 캐리어에 실제로 매달려 있는지 */
function PG_API_riderInfo() {
  var av = state.avatar, e = PG.earphones, M = PG.riderMetrics, fig = state.fig;
  var harn = PG.harness;
  return {
    mounted: !!(av && PG.carrier && av.parent === PG.carrier),
    avatarParent: av && av.parent ? (av.parent.name || av.parent.type) : null,
    avatarVisible: av ? av.visible : null,
    carrierVisible: PG.carrier ? PG.carrier.visible : null,
    avatarWorld: (av && av.getWorldPosition) ? (function () { var v = new THREE.Vector3(); av.getWorldPosition(v); return [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)]; })() : null,
    avatarLocal: av ? [+av.position.x.toFixed(3), +av.position.y.toFixed(3), +av.position.z.toFixed(3)] : null,
    avatarScale: av ? [+av.scale.x.toFixed(2), +av.scale.y.toFixed(2), +av.scale.z.toFixed(2)] : null,
    avatarRotY: av ? +av.rotation.y.toFixed(3) : null,
    avatarKind: state.avatarKind || (fig && fig.kind) || null,
    figureHasTag: !!(fig && fig.tag), tagVisible: (fig && fig.tag) ? fig.tag.visible : null,
    harness: !!harn, harnessParent: harn && harn.parent ? (harn.parent.name || harn.parent.type) : null,
    harnessFit: harn ? (harn.userData.fit || null) : null,
    metrics: M ? { hipY: +M.hipY.toFixed(3), shY: +M.shY.toFixed(3), shX: +M.shX.toFixed(3), kind: M.kind, headBox: [M.headBox.min.toArray().map(function (v) { return +v.toFixed(3); }), M.headBox.max.toArray().map(function (v) { return +v.toFixed(3); })] } : null,
    earphones: e ? { visible: e.visible, parent: e.parent ? (e.parent.name || 'head') : null, inHead: !!(state.avatarParts && e.parent === state.avatarParts.head), fit: e.userData.fit || null, meshes: e.children.length } : null,
    rigVisible: PG.rig ? PG.rig.visible : null,
    lines: (PG.rig && PG.rig.userData.lines && PG.rig.userData.lines.geometry.attributes.position) ? PG.rig.userData.lines.geometry.attributes.position.count : 0,
    musicPlaying: !!(PG.music && PG.music.playing)
  };
}

/* (?v=145) 검증용 — 바람 소리(게인 노드)와 전시관 환경음 상태 */
function PG_API_audioInfo() {
  var a = PG.audio, lg = PG.lastWindGain, lc = PG.lastWindCtx;
  var amb = null, surf = null;
  try { if (typeof AMBIENCE !== 'undefined' && AMBIENCE && AMBIENCE.state) amb = AMBIENCE.state(); } catch (e1) {}
  try { if (typeof DECK_SURF !== 'undefined' && DECK_SURF && DECK_SURF.state) surf = DECK_SURF.state(); } catch (e2) {}
  return {
    soundOn: !!PG.soundOn,
    wind: {
      alive: !!a,
      gain: a ? +a.gain.gain.value.toFixed(4) : null,
      ctxState: a && a.ctx ? a.ctx.state : null,
      lastGain: lg ? +lg.gain.value.toFixed(4) : null,
      lastCtxState: lc ? lc.state : null
    },
    ambience: amb ? { running: !!amb.running, gain: amb.gain, ctx: amb.ctx, floor: amb.floor, enabled: amb.enabled } : null,
    surf: surf ? { running: !!surf.running, want: !!surf.want, gain: surf.gain, ctx: surf.ctx } : null
  };
}

var PG_API = {
  state: function () {
    return {
      active: PG.active, phase: PG.phase, x: +PG.x.toFixed(2), y: +PG.y.toFixed(2), z: +PG.z.toFixed(2),
      yaw: +PG.yaw.toFixed(3), alt: +Math.max(0, PG.y - 0.02).toFixed(1), speed: +PG.speed.toFixed(1),
      sink: +PG.sink.toFixed(2), sinkBase: +PG.sinkBase.toFixed(2), time: +PG.tFlight.toFixed(2),
      rings: PG.ringsPassed, ringTotal: PG.rings.length, ringDefs: PG.rings.map(function (r) { return { x: r.x, y: +r.y.toFixed(1), z: r.z, r: r.r, kind: r.kind, passed: r.passed }; }),
      routeIdx: PG.routeIdx, totalLen: +PG.totalLen.toFixed(1), dive: PG.dive, brake: PG.brake,
      firstPerson: PG.firstPerson, roll: +PG.rollSmooth.toFixed(3), soundOn: PG.soundOn,
      pixelRatio: state.renderer ? state.renderer.getPixelRatio() : null,
      shadow: state.renderer ? state.renderer.shadowMap.enabled : null,
      camFar: state.camera.far, camNear: state.camera.near, camFov: state.camera.fov,
      fogFar: state.scene.fog ? state.scene.fog.far : null,
      hiddenCount: PG.hidden.length, result: PG.result, landing: PG.landing || null,
      /* (?v=145) 내 캐릭터 탑승 상태 — 검증용 */
      rider: PG_API_riderInfo()
    };
  },
  goDeck: function () { towerRide(200, { x: PG.jumpSpawn.x, z: PG.jumpSpawn.z, yaw: PG.jumpSpawn.yaw, pitch: PG.jumpSpawn.pitch }, '200F 패러글라이딩 활공장'); },
  start: pgStart,
  exit: function () { return pgExitToDeck('abort'); },
  setHold: pgSetHold,
  toggleFirst: pgToggleFirst,
  toggleSound: pgToggleSound,
  closeResult: pgCloseResult,
  jumpAgain: pgResultJumpAgain,
  deckInfo: function () {
    var d = PG.deck;
    return { built: !!PG.deckGroup, y: PG.deckY, x0: d.x0, x1: d.x1, z0: d.z0, z1: d.z1, pad: PG.pad, padPos: PG.padPos,
      props: { flag: !!PG.flag, windsock: !!PG.windsock, rackWing: !!PG.deckGroup, padRings: !!PG.padRings } };
  },
  nearPad: function () { return state.avatar ? pgNearLaunchPad(state.avatar.position) : false; },
  onDeck: function () { return state.avatar ? pgOnLaunchDeck(state.avatar.position) : false; },
  /* 결정론적 시뮬레이션 — 렌더 없이 고정 dt 로 비행을 끝까지 돌려 검증 */
  sim: function (mode) {
    if (!PG.active) return { ok: false, why: 'not active' };
    if (PG.phase === 'panorama') { PG.tPan = 2.0; }
    PG.phase = 'flight'; PG.tFlight = 0; PG.x = 0; PG.y = PG.START_Y; PG.z = 9.6; PG.yaw = 0; PG.speed = 12; PG.sink = PG.sinkBase;
    PG.routeIdx = 0; PG.ringsPassed = 0; PG.landingDone = false; PG.dive = false; PG.brake = false;
    PG.rings.forEach(function (r) { r.passed = false; });
    var steps = 0, dt = 1 / 30, landAt = null;
    var trace = [], minRingD = PG.rings.map(function () { return 999; });
    while (PG.active && PG.phase === 'flight' && steps < 30 * 200) {
      if (mode === 'dive') PG.dive = true;
      if (mode === 'brake') PG.brake = true;
      if (mode === 'steerL' && steps > 150 && steps < 330) PG.dragAcc = -1.2;
      if (mode === 'steerR' && steps > 150 && steps < 330) PG.dragAcc = 1.2;
      var pl = PG.landingDone;
      pgStep(dt); steps++;
      for (var i = 0; i < PG.rings.length; i++) {
        var R = PG.rings[i]; var d = Math.sqrt(Math.pow(PG.x - R.x, 2) + Math.pow(PG.y - R.y, 2) + Math.pow(PG.z - R.z, 2));
        if (d < minRingD[i]) minRingD[i] = d;
      }
      if (steps % 60 === 0) trace.push([+PG.tFlight.toFixed(1), +PG.y.toFixed(0), +PG.x.toFixed(0), +PG.z.toFixed(0), PG.ringsPassed]);
      if (!PG.active || PG.phase !== 'flight') break;
    }
    return { steps: steps, phase: PG.phase, time: +PG.tFlight.toFixed(2), rings: PG.ringsPassed, landing: PG.landing || null, result: PG.result, trace: trace, minRingD: minRingD.map(function (v) { return +v.toFixed(1); }) };
  },
  geo: function () {
    function mInfo(m) {
      if (!m) return null;
      var g = m.geometry;
      if (!g) return { noGeometry: true, type: m.type, name: m.name };
      return { verts: g.attributes && g.attributes.position ? g.attributes.position.count : 0,
               tris: g.index ? g.index.count / 3 : 0,
               tex: (m.material && m.material.map && m.material.map.image) ? [m.material.map.image.width, m.material.map.image.height] : null,
               aniso: (m.material && m.material.map) ? m.material.map.anisotropy : 0 };
    }
    function grpInfo(g) {
      if (!g) return null;
      return { name: g.name, pos: g.position.toArray().map(function (v) { return +v.toFixed(0); }), visible: g.visible,
        kids: g.children.map(function (c) { return c.name || c.type; }), terrain: mInfo(g.children[0]) };
    }
    var out = { built: !!(PG.far && PG.far.korea && PG.far.japan) };
    try { out.korea = grpInfo(PG.far.korea); } catch (e1) { out.koreaErr = String(e1); }
    try { out.japan = grpInfo(PG.far.japan); } catch (e2) { out.japanErr = String(e2); }
    try {
      var u = TW.group ? TW.group.getObjectByName('ulleungdo') : null;
      out.ulleungdo = u ? { pos: u.position.toArray().map(function (v) { return +v.toFixed(0); }), foam: !!u.userData.foam, tag: !!u.userData.tag,
        kids: u.children.map(function (c) { return c.name || c.type; }), terrain: mInfo(u.children[0]) } : null;
    } catch (e3) { out.ulleErr = String(e3); }
    try {
      var d = state.vistaIsland;
      if (d) {
        var texed = 0; d.traverse(function (o) { if (o.isMesh && o.material && o.material.map) texed++; });
        out.dokdo = { enhanced: !!d.userData.pgEnhanced, textured: texed, pier: !!d.userData.pier, foam2: !!d.userData.foam2, tag: !!(d.userData.tag), pos: d.position.toArray().map(function (v) { return +v.toFixed(0); }) };
      }
    } catch (e4) { out.dokdoErr = String(e4); }
    return out;
  },
  reward: function () { return pgLoadDaily(); },
  /* 🎧 (?v=144) 이어폰 음악 플레이어 */
  musicState: pgmState,
  musicOpen: pgmOpenPanel,
  musicClose: pgmClosePanel,
  musicNext: function () { pgmNext(false); },
  musicPrev: pgmPrev,
  /* 🔊 (?v=145) 바람 소리 — 검증용 게인 상태 */
  audio: PG_API_audioInfo,
  /* 📸 (?v=144) 활공 인증샷 카메라 */
  photo: function () { return pgTakePhoto(); },
  photoClose: pgPhotoClose,
  photoState: pgPhotoState
};

/* ── 전역 공개 — template(__gallery·tower·로더)이 이 이름으로 읽는다 ── */
window.PG = PG; window.pgClamp = pgClamp; window.pgStdMat = pgStdMat; window.pgLerp = pgLerp; window.pgSmooth = pgSmooth; window.pgHash2 = pgHash2;
window.pgNoise2 = pgNoise2; window.pgFbm = pgFbm; window.pgAzVec = pgAzVec; window.pgTerrainStrip = pgTerrainStrip; window.pgFarLabel = pgFarLabel; window.pgBuildKoreaEastCoast = pgBuildKoreaEastCoast;
window.pgBuildJapanFar = pgBuildJapanFar; window.pgIslandTerrain = pgIslandTerrain; window.buildUlleungdo = buildUlleungdo; window.pgFoamRingTexture = pgFoamRingTexture; window.PG_DOKDO_TEX = PG_DOKDO_TEX; window.pgDokdoRockTexture = pgDokdoRockTexture;
window.pgEnhanceDokdo = pgEnhanceDokdo; window.buildFarGeography = buildFarGeography; window.pgBuildLaunchDeck200 = pgBuildLaunchDeck200; window.pgBuildWingMesh = pgBuildWingMesh; window.pgBuildHarness = pgBuildHarness; window.pgBuildFlightRig = pgBuildFlightRig;
window.pgDisposeGroup = pgDisposeGroup; window.pgRiderMetrics = pgRiderMetrics; window.pgPoseRider = pgPoseRider; window.pgResetRiderPose = pgResetRiderPose; window.pgUpdateRigLines = pgUpdateRigLines; window.pgMountEarphones = pgMountEarphones;
window.pgUnmountEarphones = pgUnmountEarphones; window.pgSyncEarphones = pgSyncEarphones; window.pgSyncRiderVisibility = pgSyncRiderVisibility; window.pgMountAvatar = pgMountAvatar; window.pgUnmountAvatar = pgUnmountAvatar; window.pgBuildRoute = pgBuildRoute;
window.pgBuildRings = pgBuildRings; window.pgBuildLandingPad = pgBuildLandingPad; window.pgOnLaunchDeck = pgOnLaunchDeck; window.pgNearLaunchPad = pgNearLaunchPad; window.pgTickDeck = pgTickDeck; window.pgAudioStart = pgAudioStart;
window.pgAudioSilence = pgAudioSilence; window.pgAudioStop = pgAudioStop; window.pgAudioTick = pgAudioTick; window.pgSilenceGalleryAmbience = pgSilenceGalleryAmbience; window.pgToggleSound = pgToggleSound; window.pgDragSteer = pgDragSteer;
window.pgInputTurn = pgInputTurn; window.pgStart = pgStart; window.pgRestore = pgRestore; window.pgExitToDeck = pgExitToDeck; window.pgSetHold = pgSetHold; window.pgToggleFirst = pgToggleFirst;
window.pgOnDeckRect = pgOnDeckRect; window.pgGradeOf = pgGradeOf; window.pgLoadDaily = pgLoadDaily; window.pgSaveDaily = pgSaveDaily; window.pgClaimReward = pgClaimReward; window.pgLandNow = pgLandNow;
window.pgSplashShow = pgSplashShow; window.pgShowResult = pgShowResult; window.pgCloseResult = pgCloseResult; window.pgResultJumpAgain = pgResultJumpAgain; window.pgHudUpdate = pgHudUpdate; window.textContent = textContent;
window.pgStep = pgStep; window.pgUpdateCamera = pgUpdateCamera; window.pgFrame = pgFrame; window.pgBindUi = pgBindUi; window.pgElevatorEntry = pgElevatorEntry; window.pgGoLaunchDeck = pgGoLaunchDeck;
window.pgmInit = pgmInit; window.pgmLoad = pgmLoad; window.pgmPlay = pgmPlay; window.pgmPlayPause = pgmPlayPause; window.pgmNext = pgmNext; window.pgmPrev = pgmPrev;
window.pgmToggleLoop = pgmToggleLoop; window.pgmSetVolume = pgmSetVolume; window.pgmRemoveTrack = pgmRemoveTrack; window.pgmRenderList = pgmRenderList; window.pgEsc = pgEsc; window.pgmSyncUi = pgmSyncUi;
window.pgmTogglePanel = pgmTogglePanel; window.pgmOpenPanel = pgmOpenPanel; window.pgmClosePanel = pgmClosePanel; window.pgmSetVolumeAny = pgmSetVolumeAny; window.pgmTick = pgmTick; window.pgmState = pgmState;
window.pgPhotoInit = pgPhotoInit; window.pgShutterSound = pgShutterSound; window.pgPhotoFlash = pgPhotoFlash; window.pgTakePhoto = pgTakePhoto; window.pgPhotoClose = pgPhotoClose; window.pgPhotoState = pgPhotoState;
window.pgInit = pgInit; window.PG_API_riderInfo = PG_API_riderInfo; window.PG_API_audioInfo = PG_API_audioInfo; window.PG_API = PG_API;
})();
