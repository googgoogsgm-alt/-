/* stock_hall.js — ?v=202 1단계-B 지연 로딩 청크 · 원본 src/stock_hall.js · build.py 가 생성(직접 수정하지 말 것) */
(function () {
'use strict';
var G = window.__G;
var $ = G.$; var state = G.state; var toast = G.toast; var showOverlay = G.showOverlay; var hideOverlay = G.hideOverlay; var maxAniso = G.maxAniso; var labLocked = G.labLocked; var labRequireAdmin = G.labRequireAdmin; var teleport = G.teleport; var setActiveZone = G.setActiveZone; var animateFigure = G.animateFigure;
/* ════════════════════════════════════════════════════════════════════════
   🏛️ (?v=196) 독도국제무역 · 국내상품관 (Domestic & Equity Hall)
   ────────────────────────────────────────────────────────────────────────
   회장님 지시(2027-01-02): "독도국제무역 1층은 쌍둥이 인데 통로를 만들어 옆건물
   중앙홀로 연결 되게 만들어 거기엔 미국주식 및 외국주식 및 국내주식을 만들어
   중앙홀 중앙에 미국 월가처럼 증권가 처럼 꾸며 외국증권 거래는 왼쪽 우리나라는
   오른쪽 들어가면 해선 종목방 처럼 큰 분류방을 만들고 종목별로 판넬 5개를…"
   + 추가 지시: "증권관 보다는 국내상품관으로 해" · "큰 테마로 방산주, 원전주, IT주,
   증권주, 등등" · "조선,해운 테마도 넣어" · "연구실도 똑 같은 3층에 만들어 여기도
   나만 들어가게 해"

   · 위치 — 본관 1층 서쪽(통화 전시실 북벽 서쪽 끝 문 x=-53.5, z=-11)에서 북쪽으로
     유리·대리석·금장 연결 통로(L자, 폭 4.8m) → 국내상품관 중앙홀(37×24m · 층고 9m).
     본관 서쪽 x<-56 · z<-11(맨 끝 북서쪽)이라 기존 문·벽·전광판·NPC·해변데크·
     독도 섬 다리·외벽 파사드 z=-44.2 와 겹침 0.
   · 중앙홀 — 월가(NYSE) 트레이딩 플로어 스타일: 원형 트레이딩 포스트 5개(가운데 1 +
     주위 4 · 파란 LED 시세 띠 + 큐브 전광판 + 미국·태극기 배너), 천장 원형 LED 티커 띠,
     따뜻한 우드·대리석 바닥. 동선은 탁 트이게(포스트 간 통로 7m 이상).
   · 왼쪽(남쪽 벽 아치, 동쪽 입구에서 서쪽을 바라볼 때 왼손) = 해외주식 Global Stocks —
     복도 좌 3 · 우 3 테마방(6): IT·AI·반도체 / 방산 / 원전·전력 / 금융·증권 /
     모빌리티·이커머스 / 조선·해운. 끝쪽 「일본·유럽·중국 확장 대기 슬롯」.
   · 오른쪽(북쪽 벽 아치) = 국내주식 Korea Stocks — 테마방(6): IT·AI·반도체 / 방산 /
     원전·전력 / 금융·증권 / 2차전지·모빌리티 / 조선·해운. 끝쪽 확장 대기 슬롯.
   · 종목마다 판넬 5개(해외선물 종목방과 같은 1.62×1.215m 5연 판넬):
     ① 개요·시세 ② 핵심 실적·주요 뉴스 ③ 차트·장기 추세 참고 ④ 투자 포인트·리스크
     ⑤ 관련 쇼츠·외부 정보 링크 대기 슬롯 — 전부 stocks_hall.json 데이터 주도형.
     공개 데이터는 Yahoo Finance 공개 시세(종가 기준일 명시 · 지어낸 숫자 0).
   · 성능 — 구조물·판넬 전부 MeshBasicMaterial(무조명) + 절차적 캔버스 텍스처 ·
     판넬 상세 텍스처는 가까이(≤4종목) 있을 때만 생성하고 멀어지면 해제(placeholder 유지).
   · 3F 회장님 전용 「주식 변곡 연구실」 — 기존 본관 3F PIN 잠금(labLocked /
     labRequireAdmin)을 그대로 공유(평문 PIN 하드코딩 0). 별도 3D 씬(본관 렌더러 재사용,
     shLabFrame 이 화면을 맡음) · 차분한 다크 연구실 · 6테마 × 해외/국내 대표 종목
     현황판(전부 정직하게 「검증 대기 · 데이터 수집 전」) · 좌우 U자 다이어그램 대기 슬롯 6칸.
   · 법적 고지 — 매수·매도 추천·수익 보장 문구 없음 · 「참고용 정보 · 투자 권유 아님」.
   · 🎬 (?v=199) 한 장면 몰빵 1단계 — 구역별 장면 분리(Scene Isolation): 국내상품관에 들어오면
     카메라 레이어 마스크로 전용 레이어(1)만 그려 본관·바다·독도 섬·타워(세계)를 GPU 에서 잠시 빼고,
     전용 따뜻한 NYSE 조명 6개만 켠다. 본관 오브젝트의 visible 는 절대 건드리지 않아 퇴장·층 이동 때
     100% 원상 복귀한다. 절감한 예산으로 중앙홀 그래픽 대업그레이드(반사·금장·라이트 콘·LED 스캔·파티클).
   ════════════════════════════════════════════════════════════════════════ */

/* ── 1F 좌표 설계 ─────────────────────────────────────────────────────── */
var SH_HALL = { x0: -94, x1: -57, z0: -52, z1: -28, h: 9.0, cx: -75.5, cz: -40 };
var SH_CORR = {
  xa0: -55.4, xa1: -50.6, za0: -42.0, za1: -11.25,   /* 북-남 복도(본관 문 → 북쪽) */
  xb0: -57.0, xb1: -55.4, zb0: -42.0, zb1: -38.0,    /* 동-서 복도(중앙홀 동문 앞) */
  doorX: -53.5, doorW: 3.5, doorH: 3.4, h: 4.6
};
var SH_WINGS = {
  south: {
    region: 'global', letter: 'L',
    x0: -94, x1: -57, zi0: -27.75, zi1: 3.75, wallH: 5.2, roomH: 4.2, aisleH: 4.8,
    bands: [[-27.75, -17.75], [-17.0, -7.0], [-6.25, 3.75]],
    parts: [[-17.75, -17.0], [-7.0, -6.25]],
    aisleX0: -79, aisleX1: -72, aisleIn0: -78.75, aisleIn1: -72.25,
    hallWall: -28, endWall: 4.0, endFace: 3.75, dir: 1
  },
  north: {
    region: 'korea', letter: 'R',
    x0: -94, x1: -57, zi0: -83.75, zi1: -52.25, wallH: 5.2, roomH: 4.2, aisleH: 4.8,
    bands: [[-62.25, -52.25], [-73.0, -63.0], [-83.75, -73.75]],
    parts: [[-63.0, -62.25], [-73.75, -73.0]],
    aisleX0: -79, aisleX1: -72, aisleIn0: -78.75, aisleIn1: -72.25,
    hallWall: -52, endWall: -84.0, endFace: -83.75, dir: -1
  }
};

var SH = {
  inited: false, ready: false, built: false, data: null,
  stocks: {}, stockList: [], roomInfo: {}, themeRooms: [],
  panels: {}, active: {}, checkAt: 0,
  ledTex: [], nearPts: [], modalSid: null, modalSlot: 0,
  M: {}, pickables: [], demo: null
};

var SH3 = {
  built: false, open: false, scene: null, camera: null, pick: [], items: [],
  player: { x: 0, z: 4.6, yaw: Math.PI, pitch: 0.02 },
  stick: { x: 0, y: 0, active: false }, keys: {}, drag: null, bob: 0,
  elapsed: 0, raycaster: null, ptr: null, domBound: false,
  view: 0, near: null, av: null, avSpeed: 0, avPrevX: 0, avPrevZ: 0, avWalk: 0   /* 👁 (?v=201) 0=1인칭(기본) · 1=3인칭(내 아바타 추격) */
};

/* ══════════════════════════════════════════════════════════════════════
   🎬 (?v=199) 한 장면 몰빵 1단계 — 구역별 장면 분리(Scene Isolation)
   ──────────────────────────────────────────────────────────────────────
   · 국내상품관(중앙홀 · L자 유리 통로 · 해외/국내 12테마방)에 들어오면 카메라가
     전용 레이어(SH_LAYER = 1)만 그린다.
       – 국내상품관 오브젝트 : layers 0 | 1  (본관 모드에서는 기존처럼 layer 0 으로 보인다)
       – 내 아바타(오라·이펙트·이름표 포함) : layers 0 | 1
       – 국내상품관 전용 조명 6개 : layers 1 전용 (본관 카메라에서는 아예 안 켜진다)
   · 본관 오브젝트의 visible 는 절대 건드리지 않는다(?v=198 사라짐 사고 재발 원천 차단).
     퇴장 · 층 이동 · 텔레포트 때 camera.layers.enable(0) / disable(1) 로 즉시 100% 복원.
   · 입장은 통로 안쪽 경계(shInZone), 퇴장은 1.4m 히스테리시스 버퍼 — 문 앞 깜빡임 0.
   · 배경·안개·노출은 국내상품관 프리셋(짙은 네이비 + 따뜻한 노출)으로 자연스럽게 전환하고
     퇴장 시 즉시 원래 값으로 되돌린다.
   ══════════════════════════════════════════════════════════════════════ */
var SH_LAYER = 1;
var SH_ISO = {
  on: false, since: 0, lastReason: '', prev: null, mix: 0,
  preset: { exposure: 1.12, bg: 0x08101f, fogNear: 72, fogFar: 180, fogHex: 0x0a1628 },
  avUuid: '', avAt: 0
};
var SH_HERO = {
  built: false, t: 0, sheen: null, scanners: [], glows: [], cones: [], chand: null,
  dust: null, dustBase: null, dustSeed: null, pulseEdges: null, stripTex: null, lights: null
};

function shLayerDeep(o) {
  if (!o) return o;
  if (o.layers) o.layers.enable(SH_LAYER);
  if (o.traverse) o.traverse(function (c) { if (c.layers) c.layers.enable(SH_LAYER); });
  return o;
}
function shAddScene(o) {
  shLayerDeep(o);
  state.scene.add(o);
  return o;
}
function shNowMs() { try { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); } catch (e) { return Date.now(); } }

/* 1.4m 확장 판정 — 퇴장 히스테리시스 버퍼 */
function shIsoNear(x, z, m) {
  if (x >= -94.25 - m && x <= -56.75 + m && z >= -84.25 - m && z <= 4.25 + m) return true;
  if (x >= -55.4 - m && x <= -50.1 + m && z >= -42.25 - m && z <= -10.75 + m) return true;
  if (x >= -57.25 - m && x <= -55.4 + m && z >= -42.25 - m && z <= -37.75 + m) return true;
  return false;
}

function shIsoWant() {
  if (!SH.built || !state.avatar) return false;
  if (SH_ISO.forceOff) return false;   /* 검증용 강제 해제(A/B 비교 측정) */
  if (state.floor !== 1) return false;
  if (SH3 && SH3.open) return SH_ISO.on;          /* 3F 연구실 오버레이 씬이 화면을 맡는 동안은 유지 */
  var p = state.avatar.position;
  return SH_ISO.on ? shIsoNear(p.x, p.z, 1.4) : shInZone(p.x, p.z);
}

function shIsoAvatarLayer() {
  var av = state.avatar;
  if (!av) return;
  var now = shNowMs();
  var id = av.uuid || '';
  if (SH_ISO.avUuid === id && now - SH_ISO.avAt < 500) return;
  SH_ISO.avUuid = id; SH_ISO.avAt = now;
  shLayerDeep(av);
}

function shIsoApply(on, reason) {
  var cam = state.camera, sc = state.scene, rd = state.renderer;
  if (!cam || !cam.layers) return;
  if (!!on === SH_ISO.on) return;
  SH_ISO.on = !!on;
  SH_ISO.since = shNowMs();
  SH_ISO.lastReason = reason || '';
  if (on) {
    var prevBg = null, prevFog = null;
    if (sc && sc.background && sc.background.isColor) prevBg = sc.background.getHex();
    if (sc && sc.fog) prevFog = { near: sc.fog.near, far: sc.fog.far, hex: sc.fog.color.getHex() };
    SH_ISO.prev = { exp: rd ? rd.toneMappingExposure : null, bg: prevBg, fog: prevFog };
    cam.layers.enable(SH_LAYER);
    cam.layers.disable(0);
    SH_ISO.mix = 0;
    if (sc && sc.background && sc.background.isColor) sc.background.setHex(SH_ISO.preset.bg);
    if (sc && sc.fog && prevFog) {
      sc.fog.near = SH_ISO.preset.fogNear; sc.fog.far = SH_ISO.preset.fogFar; sc.fog.color.setHex(SH_ISO.preset.fogHex);
    }
    if (state.activeZone !== 'stock_hall') setActiveZone('stock_hall');
    shIsoAvatarLayer();
  } else {
    cam.layers.disable(SH_LAYER);
    cam.layers.enable(0);
    var pr = SH_ISO.prev;
    if (rd && pr && pr.exp != null) rd.toneMappingExposure = pr.exp;
    if (sc && sc.background && sc.background.isColor && pr && pr.bg != null) sc.background.setHex(pr.bg);
    if (sc && sc.fog && pr && pr.fog) { sc.fog.near = pr.fog.near; sc.fog.far = pr.fog.far; sc.fog.color.setHex(pr.fog.hex); }
    SH_ISO.prev = null; SH_ISO.mix = 0;
    if (state.activeZone === 'stock_hall') setActiveZone(null);
  }
}

/* 즉시 동기화 — 텔레포트·층 이동·매 프레임(shTick)에서 부른다 */
function shIsoSync(reason) {
  if (!SH.built) return false;
  var want = shIsoWant();
  if (want !== SH_ISO.on) shIsoApply(want, reason || (want ? 'enter' : 'exit'));
  if (SH_ISO.on) {
    if (state.activeZone !== 'stock_hall') setActiveZone('stock_hall');
    shIsoAvatarLayer();
  }
  return SH_ISO.on;
}

function shIsoStats() {
  var sc = state.scene, cam = state.camera;
  var tot = 0, canSee = 0, shObjs = 0;
  if (sc && sc.children) {
    var mask = cam && cam.layers ? cam.layers.mask : 1;
    for (var i = 0; i < sc.children.length; i++) {
      var o = sc.children[i]; tot++;
      if ((o.layers ? o.layers.mask : 1) & mask) canSee++;
      if (o.layers && (o.layers.mask & (1 << SH_LAYER))) shObjs++;
    }
  }
  var inf = state.renderer && state.renderer.info ? state.renderer.info.render : null;
  return {
    active: !!SH_ISO.on, zone: state.activeZone || null, floor: state.floor,
    layer: SH_LAYER, cameraMask: cam && cam.layers ? cam.layers.mask : null,
    sceneChildren: tot, cameraVisibleTop: canSee, stockHallTop: shObjs,
    drawCalls: inf ? inf.calls : null, triangles: inf ? inf.triangles : null,
    hiddenTop: tot - canSee, reason: SH_ISO.lastReason
  };
}

/* 🧭 (?v=197) 길찾기 — 본관 중앙홀 → 통화 전시실 → x=-53.5 유리 통로.
   회장님 실기기 제보(2027-01-02 · ?v=196 캡처 「02 지수」 앞): "옆 건물 통로가 안보여"
   · sign  : 본관 중앙홀 북벽 가운데(02 지수·03 금리 문 사이 빈 벽) 큰 방향 간판 — 벽면 z=-10.75, y 3.75~5.0
   · inner : 통화 전시실 안쪽 북벽(방 뉴스 TV 서쪽 빈 벽면) 이어지는 안내판
   · guide : 바닥 점선 화살표 구간 [시작 x,z] → [끝 x,z] · y · 폭(w) · 간격(period) */
var SH_WF = {
  built: false,
  sign:  { x: 0.0, y: 4.38, z: -10.64, w: 4.0, h: 1.25 },
  inner: { x: -19.2, y: 4.25, z: -10.64, w: 3.4, h: 0.92 },
  guide: [
    { a: [-5.6, 6.2],   b: [-5.6, -5.5],  y: 0.05, w: 0.86, period: 1.05 },   /* 중앙홀 — 입구 쪽에서 홀로그램 서쪽을 따라 곧게 북쪽 */
    { a: [-5.6, -5.5],  b: [-13.0, -5.5], y: 0.05, w: 0.86, period: 1.05 },  /* 왼쪽으로 꺾어 통화 전시실 문으로 */
    { a: [-13.0, -5.5], b: [-53.5, -5.5], y: 0.05, w: 0.86, period: 1.05 },  /* 통화 전시실 중앙 통로 → 서쪽 끝 */
    { a: [-53.5, -5.5], b: [-53.5, -10.8], y: 0.05, w: 0.86, period: 1.05 },  /* 끝에서 북쪽 유리 통로 문으로 */
    { a: [-53.5, -10.8], b: [-53.5, -15.2], y: 0.065, w: 0.86, period: 1.05 }  /* 유리 통로 안쪽 */
  ],
  meshes: [], tex: null
};

/* ── 유틸 ─────────────────────────────────────────────────────────────── */
function shClamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

function shRr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
}

function shFont(px, weight) { return (weight || 700) + ' ' + px + 'px system-ui,"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif'; }

/* 글자가 maxW 안에 들어오도록 글자 크기를 줄여 돌려준다(가로로 찌그러뜨리지 않는다) */
function shFitPx(c, text, px, maxW, weight) {
  c.font = shFont(px, weight || 800);
  var w = c.measureText(String(text == null ? '' : text)).width;
  if (!(w > maxW) || w <= 0) return px;
  return Math.max(14, Math.floor(px * maxW / w));
}

/* ⚠️ (?v=198) 간판 글자 잘림 0 — 캔버스 폭의 86%(좌우 여백 각 7%) 안에 들어오도록 글자 크기를 자동으로 줄이고
   fillText 에도 maxWidth 를 넘겨 한 글자도 경계 밖으로 나가지 않게 한다. (천장 원형 LED 티커는 스크롤이라 예외) */
function shFitText(c, text, x, y, px, maxW, weight, align) {
  var t = String(text == null ? '' : text);
  maxW = Math.max(10, maxW);
  var f = shFitPx(c, t, px, maxW, weight || 800);
  c.font = shFont(f, weight || 800);
  if (align) c.textAlign = align;
  c.fillText(t, x, y, maxW);
  return f;
}

function shWrap(c, text, maxW, maxLines) {
  var words = String(text == null ? '' : text).replace(/\s+/g, ' ').trim().split(' ');
  var lines = [], cur = '';
  for (var i = 0; i < words.length; i++) {
    var t = cur ? cur + ' ' + words[i] : words[i];
    if (c.measureText(t).width > maxW && cur) {
      lines.push(cur); cur = words[i];
      if (lines.length >= maxLines) { cur = ''; break; }
    } else cur = t;
    /* 한글은 공백이 적어 글자 단위로도 잘라 준다 */
    if (c.measureText(cur).width > maxW) {
      var s = cur, cut = '', rest = '';
      for (var k = 0; k < s.length; k++) {
        if (c.measureText(cut + s[k]).width > maxW) { rest = s.slice(k); break; }
        cut += s[k];
      }
      if (cut) {
        lines.push(cut); cur = rest;
        if (lines.length >= maxLines) { cur = ''; break; }
      }
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  if (lines.length === maxLines && words.length) {
    var last = lines[maxLines - 1];
    while (last.length > 2 && c.measureText(last + '…').width > maxW) last = last.slice(0, -1);
    lines[maxLines - 1] = last + (last.length < String(text).length ? '…' : '');
  }
  return lines;
}

/* 🧊 (?v=201) 캔버스 → DataTexture — 안드로이드(삼성 인터넷)가 메모리 압박 때 2D 캔버스 저장소를 비워
   CanvasTexture 가 새까맣게 변하던 사고(2026-12-09 토끼 얼굴 · 2027-01-02 국내상품관 1F 정전)를 원천 차단한다.
   픽셀을 한 번 getImageData 로 떠서 DataTexture 로 넘기고 캔버스는 곧바로 버린다 → 캔버스 회수와 무관하게
   100% 유지 · needsUpdate 재업로드도 같은 픽셀 데이터라 항상 정상.
   scale(0<k<1) 을 주면 논리 좌표(w×h) 그대로 그리되 실제 픽셀만 줄여 GPU·메모리를 아낀다. */
function shCanvasTex(w, h, draw, noAniso, scale) {
  var k = (scale && scale > 0 && scale < 1) ? scale : 1;
  var aw = Math.max(2, Math.round(w * k)), ah = Math.max(2, Math.round(h * k));
  var cv = document.createElement('canvas');
  cv.width = aw; cv.height = ah;
  var c = cv.getContext('2d');
  if (k !== 1) { try { c.scale(aw / w, ah / h); } catch (eSc) {} }
  draw(c, w, h);
  var tex = null;
  try {
    var img = c.getImageData(0, 0, aw, ah);
    tex = new THREE.DataTexture(new Uint8Array(img.data.buffer), aw, ah, THREE.RGBAFormat);
    tex.flipY = true;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
  } catch (eDt) {
    tex = new THREE.CanvasTexture(cv);
  }
  tex.encoding = THREE.sRGBEncoding;
  if (!noAniso) { try { tex.anisotropy = maxAniso; } catch (e) {} }
  tex.needsUpdate = true;
  return tex;
}

function shBasic(opt) {
  var m = new THREE.MeshBasicMaterial(opt || {});
  m.toneMapped = false;
  return m;
}

/* ── 숫자·문장 포맷 ───────────────────────────────────────────────────── */
function shNum(v, dec) {
  if (v == null || !isFinite(v)) return '—';
  return Number(v).toLocaleString('en-US', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
}
function shPct(v, dec) {
  if (v == null || !isFinite(v)) return '—';
  var d = dec == null ? 2 : dec;
  return (v > 0 ? '+' : '') + Number(v).toFixed(d) + '%';
}
function shPrice(s) {
  var dec = s.decimals || 0;
  var sym = s.currencySymbol || '';
  if (s.currency === 'DKK') sym = 'kr.';
  return sym + shNum(s.price, dec);
}
function shMoney(v, cur) {
  if (v == null || !isFinite(v)) return '—';
  var a = Math.abs(v), k = v < 0 ? '-' : '';
  if (cur === 'KRW') {
    if (a >= 1e12) return k + '₩' + (a / 1e12).toFixed(1) + '조';
    if (a >= 1e8) return k + '₩' + (a / 1e8).toFixed(1) + '억';
    return k + '₩' + shNum(v, 0);
  }
  if (cur === 'DKK') {
    if (a >= 1e9) return k + 'kr.' + (a / 1e9).toFixed(1) + 'B';
    if (a >= 1e6) return k + 'kr.' + (a / 1e6).toFixed(1) + 'M';
    return k + 'kr.' + shNum(v, 0);
  }
  if (a >= 1e12) return k + '$' + (a / 1e12).toFixed(2) + 'T';
  if (a >= 1e9) return k + '$' + (a / 1e9).toFixed(1) + 'B';
  if (a >= 1e6) return k + '$' + (a / 1e6).toFixed(1) + 'M';
  if (a >= 1e3) return k + '$' + (a / 1e3).toFixed(1) + 'K';
  return k + '$' + shNum(v, 0);
}
function shVol(v) {
  if (v == null || !isFinite(v)) return '—';
  if (v >= 1e9) return (v / 1e9).toFixed(2) + 'B';
  if (v >= 1e6) return (v / 1e6).toFixed(1) + 'M';
  if (v >= 1e3) return (v / 1e3).toFixed(1) + 'K';
  return String(Math.round(v));
}
function shChgColor(v) { return v > 0.0001 ? '#ff6b5e' : (v < -0.0001 ? '#5ea8ff' : '#c8d2e0'); }

/* 종목 한 종목의 표시용 요약(판넬·모달 공용) */
function shInsight(s) {
  var ind = s.ind || {}, e = s.earnings || {}, qs = e.quarters || [], q = qs[0] || null;
  var fund = s.fund || {};
  var dec = s.decimals || 0;
  var epsTxt = q && q.eps != null ? shNum(q.eps, q.eps < 100 ? 2 : 0) : '—';
  var estTxt = q && q.epsEst != null ? shNum(q.epsEst, q.epsEst < 100 ? 2 : 0) : '—';
  var surpTxt = q && q.surprisePct != null ? shPct(q.surprisePct, 1) : '—';
  var vsSma = function (n) {
    var v = ind['sma' + n];
    return v ? (s.price / v - 1) * 100 : null;
  };
  return {
    q: q, quarterLabel: q ? ((q.cal || q.label || '') + (q.period ? ' · ' + q.period : '')) : '',
    epsTxt: epsTxt, estTxt: estTxt, surpTxt: surpTxt,
    revQ: q && q.revenue != null ? shMoney(q.revenue, e.currency || s.currency) : '—',
    niQ: q && q.netIncome != null ? shMoney(q.netIncome, e.currency || s.currency) : '—',
    marginQ: q && q.margin != null ? (q.margin * 100).toFixed(1) + '%' : '—',
    ttmRev: shMoney(fund.revenue, s.currency),
    ttmGrowth: fund.revenueGrowth != null ? shPct(fund.revenueGrowth * 100, 1) : '—',
    ttmMargin: fund.profitMargin != null ? (fund.profitMargin * 100).toFixed(1) + '%' : '—',
    roe: fund.roe != null ? (fund.roe * 100).toFixed(1) + '%' : '—',
    pe: s.trailingPE != null ? Number(s.trailingPE).toFixed(1) : '—',
    dy: s.dividendYield != null ? (s.dividendYield * 100).toFixed(2) + '%' : '—',
    mcap: shMoney(s.marketCap, s.currency),
    vs20: vsSma(20), vs60: vsSma(60), vs120: vsSma(120), vs200: vsSma(200),
    dd52: s.high52 ? (s.price / s.high52 - 1) * 100 : null,
    pos52: s.pos52,
    ret1m: ind.ret1m, ret3m: ind.ret3m, ret1y: ind.ret1y, vol1y: ind.vol1y
  };
}

/* ── 텍스처: 바닥·벽·천장·간판 ──────────────────────────────────────────── */
function shMakeWallMats() {
  var M = SH.M;
  /* 우드 플로어(중앙홀) — 🎬 (?v=199) NYSE 하이브리드 대리석·오크: 1024 고해상도 플랭크 + 결 + 광택 하이라이트 */
  M.woodFloor = shCanvasTex(1024, 1024, function (c, W, H) {
    var g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#c08b4f'); g.addColorStop(0.32, '#ad763d'); g.addColorStop(0.64, '#b88148'); g.addColorStop(1, '#9a6632');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    var rows = 16, rh = H / rows;
    for (var r = 0; r < rows; r++) {
      var y = r * rh;
      var sh = ((r * 7) % 5 - 2) * 0.014 + (r % 2 ? 0.055 : -0.035);
      c.fillStyle = sh > 0 ? 'rgba(255,226,172,' + sh.toFixed(3) + ')' : 'rgba(58,30,10,' + (-sh).toFixed(3) + ')';
      c.fillRect(0, y, W, rh);
      /* 나뭇결 */
      for (var k = 0; k < 30; k++) {
        var yy = y + 4 + ((k * 37 + r * 11) % (rh - 8));
        c.strokeStyle = 'rgba(72,40,14,' + (0.045 + (k % 3) * 0.018) + ')'; c.lineWidth = 1;
        var x0 = (k * 131 + r * 57) % W;
        c.beginPath(); c.moveTo(x0, yy); c.bezierCurveTo(x0 + 60, yy + 3, x0 + 120, yy - 3, x0 + 190, yy + 1); c.stroke();
      }
      c.fillStyle = 'rgba(46,22,6,.48)'; c.fillRect(0, y, W, 2);
      var off = (r % 4) * 128 + (r * 53) % 96;
      for (var x = off; x < W; x += 512) { c.fillStyle = 'rgba(46,22,6,.34)'; c.fillRect(x, y, 2, rh); }
    }
    /* 부드러운 광택 스트리크(타일 안 미세 하이라이트) */
    var shn = c.createLinearGradient(0, 0, W, H);
    shn.addColorStop(0, 'rgba(255,240,205,0)'); shn.addColorStop(0.46, 'rgba(255,240,205,.07)');
    shn.addColorStop(0.52, 'rgba(255,248,226,.13)'); shn.addColorStop(0.58, 'rgba(255,240,205,.06)'); shn.addColorStop(1, 'rgba(255,240,205,0)');
    c.fillStyle = shn; c.fillRect(0, 0, W, H);
    var vg = c.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.72);
    vg.addColorStop(0, 'rgba(255,240,210,.08)'); vg.addColorStop(1, 'rgba(40,20,5,.20)');
    c.fillStyle = vg; c.fillRect(0, 0, W, H);
  });
  M.woodFloor.wrapS = M.woodFloor.wrapT = THREE.RepeatWrapping;
  M.woodFloor.repeat.set(5, 3.4);

  /* 대리석(복도·테마 거리) */
  M.marble = shCanvasTex(512, 512, function (c, W, H) {
    c.fillStyle = '#e9e1cf'; c.fillRect(0, 0, W, H);
    for (var i = 0; i < 26; i++) {
      c.strokeStyle = 'rgba(170,150,115,' + (0.10 + (i % 5) * 0.05) + ')';
      c.lineWidth = 1 + (i % 3);
      c.beginPath();
      var y0 = (i * 53) % H;
      c.moveTo(0, y0);
      c.bezierCurveTo(W * 0.3, y0 + 30, W * 0.6, y0 - 40, W, y0 + 12);
      c.stroke();
    }
    c.strokeStyle = 'rgba(170,130,60,.42)'; c.lineWidth = 3;
    for (var k = 0; k <= 2; k++) { c.strokeRect(k * 256 + 3, 3, 250, H - 6); }
    for (var j = 0; j <= 2; j++) { c.strokeRect(3, j * 256 + 3, W - 6, 250); }
  });
  M.marble.wrapS = M.marble.wrapT = THREE.RepeatWrapping;
  M.marble.repeat.set(3, 6);

  /* 테마방 바닥(차분한 다크 카펫) */
  M.roomFloor = shCanvasTex(256, 256, function (c, W, H) {
    c.fillStyle = '#2c3346'; c.fillRect(0, 0, W, H);
    for (var i = 0; i < 400; i++) {
      c.fillStyle = 'rgba(255,255,255,' + ((i % 7) * 0.006) + ')';
      c.fillRect((i * 47) % W, (i * 83) % H, 2, 2);
    }
    c.strokeStyle = 'rgba(201,162,39,.10)'; c.lineWidth = 2; c.strokeRect(4, 4, W - 8, H - 8);
  });
  M.roomFloor.wrapS = M.roomFloor.wrapT = THREE.RepeatWrapping;
  M.roomFloor.repeat.set(3, 2);

  /* 중앙홀 벽(밝은 석재 + 아치 창 느낌) */
  M.hallWall = shCanvasTex(512, 512, function (c, W, H) {
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#efe7d5'); g.addColorStop(0.72, '#e2d6bc'); g.addColorStop(1, '#c9b78f');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(140,110,60,.16)';
    for (var y = 60; y < H; y += 150) c.fillRect(0, y, W, 3);
    for (var x = 0; x < W; x += 128) { c.fillStyle = 'rgba(90,70,45,.28)'; c.fillRect(x, 0, 6, H); }
    for (var k = 64; k < W; k += 128) {
      c.fillStyle = 'rgba(80,60,35,.32)'; c.fillRect(k - 34, 90, 68, H - 240);
      c.fillStyle = 'rgba(255,224,150,.34)'; c.fillRect(k - 28, 96, 56, H - 252);
      c.beginPath(); c.arc(k, 100, 28, Math.PI, 0); c.fillStyle = 'rgba(255,224,150,.34)'; c.fill();
    }
    c.fillStyle = 'rgba(201,162,39,.55)'; c.fillRect(0, 0, W, 10); c.fillRect(0, H - 26, W, 26);
  });
  M.hallWall.wrapS = M.hallWall.wrapT = THREE.RepeatWrapping;
  M.hallWall.repeat.set(3, 1);

  /* 국내상품관 벽(연한 대리석 패널) */
  M.wingWall = shCanvasTex(256, 256, function (c, W, H) {
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#f1ece0'); g.addColorStop(1, '#d6cdb8');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(150,125,80,.35)'; c.lineWidth = 2;
    c.strokeRect(6, 6, W - 12, H - 12);
    c.fillStyle = 'rgba(201,162,39,.45)'; c.fillRect(0, H - 16, W, 16);
  });
  M.wingWall.wrapS = M.wingWall.wrapT = THREE.RepeatWrapping;
  M.wingWall.repeat.set(2, 1);

  /* 테마방 벽(짙은 네이비 + 금장 몰딩) */
  M.roomWall = shCanvasTex(256, 256, function (c, W, H) {
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1d2740'); g.addColorStop(1, '#121a2e');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(201,162,39,.35)'; c.lineWidth = 2;
    c.strokeRect(8, 8, W - 16, H - 16);
  });
  M.roomWall.wrapS = M.roomWall.wrapT = THREE.RepeatWrapping;

  /* 천장(중앙홀 코퍼) */
  M.hallCeil = shCanvasTex(512, 512, function (c, W, H) {
    c.fillStyle = '#26304a'; c.fillRect(0, 0, W, H);
    for (var y = 0; y < H; y += 128) for (var x = 0; x < W; x += 128) {
      c.fillStyle = 'rgba(255,224,160,.16)'; c.fillRect(x + 18, y + 18, 92, 92);
      c.strokeStyle = 'rgba(201,162,39,.25)'; c.lineWidth = 3; c.strokeRect(x + 14, y + 14, 100, 100);
    }
  });
  M.hallCeil.wrapS = M.hallCeil.wrapT = THREE.RepeatWrapping;
  M.hallCeil.repeat.set(4, 2.6);

  M.corrCeil = shCanvasTex(256, 256, function (c, W, H) {
    c.fillStyle = '#d9d2c2'; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,245,220,.85)';
    for (var x = 16; x < W; x += 64) c.fillRect(x, 30, 32, H - 60);
    c.strokeStyle = 'rgba(201,162,39,.45)'; c.lineWidth = 3; c.strokeRect(3, 3, W - 6, H - 6);
  });
  M.corrCeil.wrapS = M.corrCeil.wrapT = THREE.RepeatWrapping;
  M.corrCeil.repeat.set(8, 1);

  M.aisleCeil = shCanvasTex(256, 256, function (c, W, H) {
    c.fillStyle = '#1b2438'; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,226,170,.30)'; c.fillRect(0, 108, W, 40);
    c.strokeStyle = 'rgba(201,162,39,.35)'; c.lineWidth = 3; c.strokeRect(2, 2, W - 4, H - 4);
  });
  M.aisleCeil.wrapS = M.aisleCeil.wrapT = THREE.RepeatWrapping;
  M.aisleCeil.repeat.set(10, 1);

  M.gold = shBasic({ color: 0xd8b244 });
  /* 테마방 천장 — 차분한 다크 패널 + 은은한 선형 조명 */
  M.roomCeil = shCanvasTex(512, 384, function (c, W, H) {
    c.fillStyle = '#0c1526'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(201,162,39,.30)'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12);
    for (var i = 0; i < 3; i++) {
      var y = 70 + i * 122;
      c.fillStyle = 'rgba(130,180,240,.10)'; c.fillRect(30, y, W - 60, 58);
      c.strokeStyle = 'rgba(201,162,39,.22)'; c.lineWidth = 2; c.strokeRect(30, y, W - 60, 58);
    }
    [110, 190, 274].forEach(function (x) {
      c.fillStyle = 'rgba(255,240,205,.72)'; c.fillRect(x - 34, 34, 68, 10);
      c.fillRect(x - 34, H - 44, 68, 10);
    });
  });
  M.goldDark = shBasic({ color: 0x8f7020 });
  M.dark = shBasic({ color: 0x111827 });
  M.navy = shBasic({ color: 0x1b2540 });
  M.glass = shBasic({ color: 0xbfe6ff, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false });
  M.postBase = shCanvasTex(1024, 256, function (c, W, H) {
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#4a3628'); g.addColorStop(0.5, '#2c2018'); g.addColorStop(1, '#140e0a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    /* (?v=199) 금장 몰딩 띠 + 발광 라인 */
    c.fillStyle = '#e6bf5a'; c.fillRect(0, 10, W, 8); c.fillRect(0, H - 18, W, 8);
    c.fillStyle = 'rgba(255,236,170,.45)'; c.fillRect(0, 22, W, 2);
    c.shadowColor = 'rgba(255,214,110,.85)'; c.shadowBlur = 14;
    c.fillStyle = '#ffe6a2'; c.font = shFont(58, 900); c.textBaseline = 'middle'; c.textAlign = 'center';
    shFitText(c, 'D O K D O   E X C H A N G E   ·   뉴욕 스타일 트레이딩 포스트', W / 2, H / 2 + 4, 58, W * 0.9, 900, 'center');
    c.shadowBlur = 0;
  });
  M.postBase.wrapS = THREE.RepeatWrapping;
  M.postTop = shBasic({ color: 0x2a2119 });
  M.postDesk = shBasic({ color: 0x17233a });
  /* 🎬 (?v=199) 금장 광택 메탈(Standard — 국내상품관 전용 조명 6개에 반응) */
  M.goldBright = new THREE.MeshStandardMaterial({ color: 0xffd97a, metalness: 0.82, roughness: 0.22, emissive: 0x3a2506, emissiveIntensity: 0.55 });
}

/* LED 티커 텍스처 — stocks_hall.json 실제 종가 기준 (참고용 시세 · 기준일 명시) */
function shTickerTexture() {
  var items = [];
  var regs = (SH.data && SH.data.regions) || [];
  for (var r = 0; r < regs.length; r++) for (var t = 0; t < regs[r].themes.length; t++) {
    var st = regs[r].themes[t].stocks || [];
    for (var i = 0; i < st.length; i++) items.push(st[i]);
  }
  var parts = [];
  for (var k = 0; k < items.length; k++) {
    var s = items[k];
    var arrow = s.changePct > 0 ? '▲' : (s.changePct < 0 ? '▼' : '·');
    parts.push(s.ticker + ' ' + shPrice(s) + ' ' + arrow + shPct(s.changePct) + ' (' + s.asof + ' 종가)');
  }
  var line = parts.join('   ·   ') + '   ·   참고용 시세 · 투자 권유 아님   ·   ';
  var tex = shCanvasTex(2048, 128, function (c, W, H) {
    /* 🎬 (?v=199) 천장 LED 티커 띠 — 네이비 그라데이션 + 금장 발광 테두리 + 글로우 텍스트 */
    var bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#061a33'); bg.addColorStop(0.5, '#030d1a'); bg.addColorStop(1, '#061a33');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    var lineG = c.createLinearGradient(0, 0, W, 0);
    lineG.addColorStop(0, '#b9882a'); lineG.addColorStop(0.25, '#ffe392'); lineG.addColorStop(0.5, '#d8a93a'); lineG.addColorStop(0.75, '#ffe392'); lineG.addColorStop(1, '#b9882a');
    c.fillStyle = lineG; c.fillRect(0, 0, W, 5); c.fillRect(0, H - 5, W, 5);
    c.fillStyle = 'rgba(127,227,255,.14)'; c.fillRect(0, 5, W, 2); c.fillRect(0, H - 7, W, 2);
    c.font = shFont(40, 800); c.textBaseline = 'middle'; c.textAlign = 'left';
    var tw = c.measureText(line).width;
    c.shadowColor = 'rgba(255,210,110,.85)'; c.shadowBlur = 10;
    c.fillStyle = '#ffe68a';
    if (tw > W) { c.fillText(line, 0, H / 2 - 8); }
    else { c.fillText(line, 8, H / 2 - 8); c.fillText(line, 8 + tw, H / 2 - 8); }
    c.shadowBlur = 0;
    c.fillStyle = '#7fe3ff';
    shFitText(c, 'DOKDO INTERNATIONAL TRADE · DOMESTIC & EQUITY HALL · 뉴욕증권거래소(NYSE) 트레이딩 플로어 스타일', 20, H - 22, 26, W - 40, 700, 'left');
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.x = -1;            /* 원통 안쪽(BackSide)에서 글자가 좌우 반전되지 않게 */
  return tex;
}

/* ── 기본 메시 헬퍼 ──────────────────────────────────────────────────── */
function shBox(w, h, d, x, y, z, mat, rotY) {
  var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (rotY) m.rotation.y = rotY;
  m.layers.enable(SH_LAYER);   /* 🎬 (?v=199) 국내상품관 레이어 */
  state.scene.add(m);
  return m;
}
function shPlane(w, h, x, y, z, rotY, mat) {
  var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  m.rotation.y = rotY || 0;
  m.layers.enable(SH_LAYER);   /* 🎬 (?v=199) 국내상품관 레이어 */
  state.scene.add(m);
  return m;
}
function shSolid(x, z, hw, hd) { state.colliders.push({ type: 'box', x: x, z: z, hw: hw, hd: hd }); }
function shRound(x, z, r) { state.colliders.push({ type: 'circle', x: x, z: z, r: r }); }

/* 텍스트 간판 텍스처: lines = [{t, px, w, c}] */
function shTextTex(lines, opt) {
  opt = opt || {};
  var W = opt.W || 1024, H = opt.H || (160 * lines.length + 80);
  return shCanvasTex(W, H, function (c) {
    c.fillStyle = opt.bg || '#0b1322'; c.fillRect(0, 0, W, H);
    if (opt.border !== false) {
      c.strokeStyle = opt.borderC || '#c9a227'; c.lineWidth = opt.bw || 6;
      c.strokeRect(4, 4, W - 8, H - 8);
    }
    c.textAlign = opt.align || 'center'; c.textBaseline = 'middle';
    var total = 0, i;
    for (i = 0; i < lines.length; i++) total += lines[i].px || 48;
    var y = (H - total) / 2;
    var defMax = Math.floor(W * 0.86);
    for (i = 0; i < lines.length; i++) {
      var L = lines[i], px = L.px || 48;
      var lim = L.maxW ? Math.min(L.maxW, defMax) : (defMax - (opt.align === 'left' ? 24 : 0));
      c.fillStyle = L.c || '#ffe9b0';
      shFitText(c, L.t, (opt.align === 'left') ? 24 : W / 2, y + px / 2 + 2, px, lim, L.w || 800);
      y += px;
    }
  }, false, opt.scale);
}

/* ── 연결 통로 (본관 1층 ↔ 국내상품관 중앙홀) ──────────────────────────── */
function shBuildCorridor() {
  var M = SH.M, C = SH_CORR;
  var aW = C.xa1 - C.xa0, aL = C.za1 - C.za0;          /* 4.8 × 30.75 */
  var cx = (C.xa0 + C.xa1) / 2;                         /* -53 */

  /* 바닥(대리석) + 중앙 금장 런웨이 */
  var fTex = M.marble.clone(); fTex.needsUpdate = true; fTex.repeat.set(2, 12);
  var floorMat = shBasic({ map: fTex });
  var f1 = shPlane(aW, aL, cx, 0.02, (C.za0 + C.za1) / 2, 0, floorMat); f1.rotation.x = -Math.PI / 2;
  /* L자 동쪽-서쪽 꺾임 구간(B) 바닥 + 천장 */
  var bW = C.xb1 - C.xb0, bD = C.zb1 - C.zb0;          /* 1.6 × 4 */
  var f2 = shPlane(bW, bD, (C.xb0 + C.xb1) / 2, 0.02, (C.zb0 + C.zb1) / 2, 0, floorMat); f2.rotation.x = -Math.PI / 2;
  /* 런웨이(카펫·금장) */
  var runner = shBasic({ color: 0x7a1f2b });
  var r1 = shPlane(1.3, aL - 0.6, cx, 0.035, (C.za0 + C.za1) / 2, 0, runner); r1.rotation.x = -Math.PI / 2;
  var r2 = shPlane(bW + 1.2, 1.3, (C.xb0 + C.xb1) / 2 + 0.4, 0.035, (C.zb0 + C.zb1) / 2, 0, runner); r2.rotation.x = -Math.PI / 2;
  [aW / 2 - 0.75, -aW / 2 + 0.75].forEach(function (ox) {
    var s = shPlane(0.08, aL - 0.6, cx + ox, 0.04, (C.za0 + C.za1) / 2, 0, M.gold); s.rotation.x = -Math.PI / 2;
  });

  /* 천장 */
  var cTex = M.corrCeil.clone(); cTex.needsUpdate = true; cTex.repeat.set(2, 12);
  var c1 = shPlane(aW, aL, cx, C.h, (C.za0 + C.za1) / 2, 0, shBasic({ map: cTex })); c1.rotation.x = Math.PI / 2;
  var c2 = shPlane(bW, bD, (C.xb0 + C.xb1) / 2, C.h, (C.zb0 + C.zb1) / 2, 0, shBasic({ map: cTex })); c2.rotation.x = Math.PI / 2;

  /* 벽: 아래 대리석 화이트 + 위 유리 + 금장 몰딩 (양쪽) */
  var wallLow = shBasic({ color: 0xece4d2 });
  var wallMat = function (mat, w, h, d, x, y, z) { return shBox(w, h, d, x, y, z, mat); };
  /* 서쪽 벽 x=-55.65 (z -38 ~ -11) — 꺾임 구간에서는 비운다 */
  var zw0 = C.zb1, zw1 = -11.0;                         /* -38 ~ -11 */
  wallMat(wallLow, 0.5, 1.25, zw1 - zw0, -55.65, 0.625, (zw0 + zw1) / 2);
  shPlane(zw1 - zw0, 2.4, -55.38, 2.45, (zw0 + zw1) / 2, Math.PI / 2, M.glass);
  shBox(0.5, C.h - 3.65, zw1 - zw0, -55.65, 3.65 + (C.h - 3.65) / 2, (zw0 + zw1) / 2, wallLow);
  shBox(0.14, 0.2, zw1 - zw0, -55.36, 1.25, (zw0 + zw1) / 2, M.gold);
  shBox(0.14, 0.2, zw1 - zw0, -55.36, 3.65, (zw0 + zw1) / 2, M.gold);
  /* 동쪽 벽 x=-50.35 (z -42.25 ~ -11) */
  var ze0 = C.za0 - 0.25, ze1 = -10.75;
  wallMat(wallLow, 0.5, 1.25, ze1 - ze0, -50.35, 0.625, (ze0 + ze1) / 2);
  shPlane(ze1 - ze0, 2.4, -50.62, 2.45, (ze0 + ze1) / 2, -Math.PI / 2, M.glass);
  shBox(0.5, C.h - 3.65, ze1 - ze0, -50.35, 3.65 + (C.h - 3.65) / 2, (ze0 + ze1) / 2, wallLow);
  shBox(0.14, 0.2, ze1 - ze0, -50.64, 1.25, (ze0 + ze1) / 2, M.gold);
  shBox(0.14, 0.2, ze1 - ze0, -50.64, 3.65, (ze0 + ze1) / 2, M.gold);
  /* 북쪽 끝벽 z=-42.25 (x -57.25 ~ -50.1) */
  wallMat(wallLow, 7.15, C.h, 0.5, -53.675, C.h / 2, -42.25);
  shBox(7.15, 0.2, 0.14, -53.675, 1.25, -41.98, M.gold);
  shBox(7.15, 0.2, 0.14, -53.675, 3.65, -41.98, M.gold);
  /* 남쪽 꺾임 벽 z=-37.75 (x -57.25 ~ -55.4) */
  wallMat(wallLow, 1.85, C.h, 0.5, -56.325, C.h / 2, -37.75);
  shBox(1.85, 0.2, 0.14, -56.325, 1.25, -37.48, M.gold);

  /* 유리벽 세로 금장 기둥(창살) */
  for (var z = -39.5; z > -41.5 && false; z -= 1) { /* reserved */ }
  for (var k = 0; k < 7; k++) {
    var mz = -13.5 - k * 4.0;
    if (mz < -38.5) break;
    shBox(0.08, 2.4, 0.10, -55.34, 2.45, mz, M.goldDark);
    shBox(0.08, 2.4, 0.10, -50.66, 2.45, mz, M.goldDark);
  }
  /* 천장 금장 프레임·조명 */
  [-14.5, -21.5, -28.5, -35.5].forEach(function (lz) {
    shBox(aW - 0.5, 0.1, 0.32, cx, C.h - 0.08, lz, M.goldDark);
    shBox(1.7, 0.05, 0.22, cx, C.h - 0.15, lz, shBasic({ color: 0xfff3d6 }));
  });

  /* ── 출입문 프레임 & 표지판 ──
     🧭 (?v=197) 회장님 실기기 제보(2027-01-02): 19:02 "화살표가 반대쪽을 가리키고 있어"
       + 19:12 "위 패널은 화살표 필요 없고 문 밖에 걸어".
     L자 통로의 모든 표지판을 3D 좌표계(-x 서쪽 = 국내상품관 · +x 동쪽 = 국제상품관)와
     실제 카메라 시선 기준으로 맞췄다.
       · 문 위 현판(①·③) — 화살표 없이 깔끔한 이름판. 문틀 바로 위 벽면에 벽과 나란히(평행) 부착.
           국내상품관 · Domestic & Equity Hall   (소제목: 국내외 주식 6+6 테마)
           국제상품관 · International Commodities Hall   (소제목: 본관 통로)
       · 복도 방향 표지판(②) — 간판을 정면으로 바라보는 사람 기준:
           ↑ 이 복도로 곧장 · ← 왼쪽으로 꺾기 · → 오른쪽으로 꺾기
         (동쪽 +x = 국제상품관 본관, 서쪽 -x = 국내상품관 중앙홀)
       · 모든 간판은 단면(FrontSide) 메쉬 + 면마다 따로 그린 텍스처다. 양쪽에서 읽어야 하는
         현수 간판 ② 는 앞면(남쪽)·뒷면(북쪽) 텍스트 메쉬를 따로 세워 — DoubleSide 반전 없이 —
         남행·북행 모두 정확한 화살표를 본다. */
  /* ① 본관 통화 전시실 쪽 문 (z=-11, x=-53.5, w 3.5) — 기존 벽에 뚫린 문 */
  var fx = C.doorX, fw = C.doorW, fh = C.doorH;
  [-1, 1].forEach(function (sg) {
    shBox(0.34, fh + 0.2, 0.6, fx + sg * (fw / 2 + 0.16), (fh + 0.2) / 2, -11.0, M.goldDark);
  });
  shBox(fw + 0.8, 0.34, 0.62, fx, fh + 0.16, -11.0, M.gold);
  /* ①-a 본관(통화 전시실) 쪽 문 위 — 벽면 z=-10.75 에 나란히 붙는 현판(화살표 없음).
     🧭 (?v=197 · 19:12 제보) "위 패널은 화살표 필요 없고 문 밖에 걸어" → 문 위 현판은
     화살표 없이 깔끔하게, 문틀 바로 위 벽면에 벽과 나란히(평행) 붙인다.
     axis 'z' → 남/북을 보는 벽 · axis 'x' → 동/서를 보는 벽. sign = 보는 면의 법선 방향. */
  function doorHeader(lines, texOpt, w, h, axis, face, sign, at, y) {
    var tex = shTextTex(lines, texOpt);
    var rotY = axis === 'x' ? (sign > 0 ? Math.PI / 2 : -Math.PI / 2) : (sign > 0 ? 0 : Math.PI);
    if (axis === 'x') {
      shBox(0.05, h + 0.10, w + 0.14, face + sign * 0.025, y, at, M.dark);
      shPlane(w, h, face + sign * 0.054, y, at, rotY, shBasic({ map: tex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    } else {
      shBox(w + 0.14, h + 0.10, 0.05, at, y, face + sign * 0.025, M.dark);
      shPlane(w, h, at, y, face + sign * 0.054, rotY, shBasic({ map: tex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    }
  }
  /* ①-a 본관(통화 전시실) 쪽 문 위 — 국내상품관 현판 (화살표 없음) */
  doorHeader([
    { t: '국내상품관 · Domestic & Equity Hall', px: 58, c: '#ffe9b0', w: 800, maxW: 960 },
    { t: '국내외 주식 6+6 테마', px: 44, c: '#9fd8ff', w: 700 }
  ], { W: 1024, H: 300, bg: '#0a1526' }, 5.0, 1.46, 'z', -10.75, 1, fx, 4.55);
  /* ①-b 통화 전시실 문의 복도 쪽(북쪽 면 z=-11.25) — 돌아올 때 보는 국제상품관 현판 (화살표 없음) */
  doorHeader([
    { t: '국제상품관 · International Commodities Hall', px: 54, c: '#ffe9b0', w: 800, maxW: 1200 },
    { t: '본관 통로', px: 38, c: '#9fd8ff', w: 700 }
  ], { W: 1280, H: 228, bg: '#0a1526' }, 3.5, 0.62, 'z', -11.25, -1, fx, 4.18);

  /* ② L자 복도 현수 간판 (z=-28.6) — 앞면(남쪽 · 북행하는 사람이 봄) / 뒷면(북쪽 · 남행하는 사람이 봄) */
  var signN = shTextTex([
    { t: '←  국내상품관', px: 86, c: '#ffe9b0' },
    { t: 'Domestic & Equity Hall · 복도 끝에서 왼쪽 · 월가 트레이딩 플로어', px: 36, c: '#9fd8ff', w: 700, maxW: 960 }
  ], { W: 1024, H: 300, bg: '#0a1526' });
  shPlane(4.4, 1.29, cx, 4.02, -28.60, 0, shBasic({ map: signN, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  var signNBack = shTextTex([
    { t: '↑  국제상품관 · 본관', px: 86, c: '#ffe9b0' },
    { t: 'International Commodities Hall · 이 문으로 통화 전시실', px: 36, c: '#9fd8ff', w: 700, maxW: 960 }
  ], { W: 1024, H: 300, bg: '#0a1526' });
  shPlane(4.4, 1.29, cx, 4.02, -28.74, Math.PI, shBasic({ map: signNBack, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  shBox(4.6, 1.46, 0.08, cx, 4.02, -28.67, M.dark);
  /* ②-b 남행 확인 간판 (z=-16.4 · 북쪽을 바라봄) — 문이 곧장 앞이므로 ↑ */
  var signS = shTextTex([
    { t: '↑  국제상품관 · 본관', px: 86, c: '#ffe9b0' },
    { t: 'International Commodities Hall · 1F 통화 전시실', px: 36, c: '#9fd8ff', w: 700, maxW: 960 }
  ], { W: 1024, H: 300, bg: '#0a1526' });
  shPlane(4.4, 1.29, cx, 4.02, -16.4, Math.PI, shBasic({ map: signS, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  shBox(4.6, 1.46, 0.08, cx, 4.02, -16.33, M.dark);

  /* ②-c 꺾이는 코너 — 복도 A 북쪽 끝벽(z=-42) · 남쪽을 바라봄.
         북행하는 사람이 코너 앞에서 보면 왼쪽(-x)으로 꺾어 국내상품관 중앙홀 → ← */
  var signCorner = shTextTex([
    { t: '←  국내상품관 중앙홀', px: 84, c: '#ffe9b0' },
    { t: '이 코너에서 왼쪽으로 · 유리 통로 · Domestic & Equity Hall', px: 34, c: '#9fd8ff', w: 700, maxW: 950 }
  ], { W: 1024, H: 300, bg: '#0a1526' });
  shPlane(4.2, 1.0, -53.0, 3.18, -41.92, 0, shBasic({ map: signCorner, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  shBox(4.36, 1.14, 0.08, -53.0, 3.18, -41.97, M.dark);

  /* ②-d 꺾이는 코너 되돌아 나오는 쪽 — 복도 A 동벽(x=-50.6) 서쪽을 바라봄.
         중앙홀 문을 나와 동쪽(+x)으로 걷는 사람이 보면 오른쪽(+z 남쪽)으로 꺾어 본관 → → */
  var signBackCorner = shTextTex([
    { t: '→  국제상품관 · 본관', px: 84, c: '#ffe9b0' },
    { t: '이 코너에서 오른쪽으로 · 통화 전시실 · International Commodities Hall', px: 32, c: '#9fd8ff', w: 700, maxW: 950 }
  ], { W: 1024, H: 190, bg: '#0a1526' });
  shPlane(3.4, 0.62, -50.647, 4.12, -40.0, -Math.PI / 2, shBasic({ map: signBackCorner, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  shBox(0.06, 0.70, 3.5, -50.61, 4.12, -40.0, M.dark);   /* 받침 판 동쪽(x -50.64~-50.58) — 글자 면은 그 서쪽 면(-50.647)에 붙는다(헷갈리지 않게 반대면 금지) */

  /* ③ 중앙홀 동문(x=-57, z=-40) 프레임 — 홀 쪽(서쪽 -x)과 복도 쪽(+x) */
  [-1, 1].forEach(function (sg) {
    shBox(0.62, 3.8, 0.34, -57.0, 1.9, -40 + sg * 2.18, M.goldDark);
  });
  shBox(0.62, 0.34, 4.7, -57.0, 3.78, -40, M.gold);
  /* ③-a 홀 쪽 (동벽 x=-57 의 홀 면 -57.25) — 문 위 현판, 화살표 없음 · 벽과 나란히 */
  doorHeader([
    { t: '국제상품관 · International Commodities Hall', px: 62, c: '#ffe9b0', w: 800, maxW: 1180 },
    { t: '본관 통로', px: 42, c: '#9fd8ff', w: 700 }
  ], { W: 1280, H: 220, bg: '#0a1526' }, 5.0, 0.86, 'x', -57.25, -1, -40, 4.44);
  /* ③-b 복도 쪽 (동벽의 복도 면 -56.75) — 문 위 현판, 화살표 없음 · 벽과 나란히 */
  doorHeader([
    { t: '국내상품관 · Domestic & Equity Hall', px: 76, c: '#ffe9b0', w: 800, maxW: 1460 },
    { t: '국내외 주식 6+6 테마', px: 42, c: '#9fd8ff', w: 700, maxW: 1460 }
  ], { W: 1536, H: 234, bg: '#0a1526' }, 3.8, 0.58, 'x', -56.75, 1, -40, 4.27);

  /* ④ 본관 중앙홀 서벽 안내 — 통화 전시실 문 사이 빈 벽면.
        홀에서 서쪽(-x)을 바라보면 오른손이 북쪽(-z) → 통화 전시실 문(z=-5.5)은 오른쪽 → → (정확함) */
  var signWay = shTextTex([
    { t: '🏛️ 국내상품관  →', px: 62, c: '#ffe9b0' },
    { t: '통화 전시실로 들어가 북쪽 문으로 · 국내외 주식 6+6 테마', px: 30, c: '#9fd8ff', w: 700, maxW: 960 }
  ], { W: 1024, H: 210, bg: '#0a1526' });
  shPlane(2.2, 0.52, -12.70, 2.9, 0.4, Math.PI / 2, shBasic({ map: signWay, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));

  /* 충돌체 — 복도 벽 */
  shSolid(-55.65, (zw0 + zw1) / 2, 0.25, (zw1 - zw0) / 2);
  shSolid(-50.35, (ze0 + ze1) / 2, 0.25, (ze1 - ze0) / 2);
  shSolid(-53.675, -42.25, 3.575, 0.25);
  shSolid(-56.325, -37.75, 0.925, 0.25);
  /* 통로 바닥 잔디? 없음 */
  void aL; void aW;
}

/* 🎬 (?v=199) 히어로 업그레이드 공용 텍스처 헬퍼 */
function shRadialTex(r, g, b) {
  return shCanvasTex(128, 128, function (c, W, H) {
    var gr = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
    gr.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',1)');
    gr.addColorStop(0.32, 'rgba(' + r + ',' + g + ',' + b + ',0.52)');
    gr.addColorStop(0.68, 'rgba(' + r + ',' + g + ',' + b + ',0.14)');
    gr.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
  });
}
function shScanTex() {
  return shCanvasTex(16, 32, function (c, W, H) {
    var g2 = c.createLinearGradient(0, 0, 0, H);
    g2.addColorStop(0, 'rgba(120,210,255,0)');
    g2.addColorStop(0.42, 'rgba(140,225,255,.55)');
    g2.addColorStop(0.5, 'rgba(255,250,220,1)');
    g2.addColorStop(0.58, 'rgba(255,214,110,.65)');
    g2.addColorStop(1, 'rgba(255,214,110,0)');
    c.fillStyle = g2; c.fillRect(0, 0, W, H);
  });
}
function shStripTex() {
  var parts = [];
  var regs = (SH.data && SH.data.regions) || [];
  for (var r = 0; r < regs.length; r++) for (var t = 0; t < regs[r].themes.length; t++) {
    var st = regs[r].themes[t].stocks || [];
    for (var i = 0; i < st.length; i++) {
      var s = st[i];
      parts.push(s.ticker + ' ' + shPct(s.changePct, 1));
    }
  }
  var line = '   ' + parts.join('   ·   ') + '   ·   ';
  var tex = shCanvasTex(2048, 64, function (c, W, H) {
    var g2 = c.createLinearGradient(0, 0, 0, H);
    g2.addColorStop(0, '#04101f'); g2.addColorStop(0.5, '#0a1c33'); g2.addColorStop(1, '#04101f');
    c.fillStyle = g2; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffd24a'; c.fillRect(0, 0, W, 4); c.fillRect(0, H - 4, W, 4);
    c.font = shFont(34, 800); c.textBaseline = 'middle'; c.textAlign = 'left';
    c.fillStyle = '#ffe68a';
    var tw = c.measureText(line).width;
    c.fillText(line, 0, H / 2 + 2);
    if (tw <= W) c.fillText(line, tw, H / 2 + 2);
    else c.fillText(line, W * 0.5, H / 2 + 2);
  });
  tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(2, 1);
  SH.ledTex.push({ tex: tex, spd: 0.045 });
  return tex;
}

/* ── 중앙홀 (월가 NYSE 트레이딩 플로어 스타일) ─────────────────────────── */
function shBuildHall() {
  var M = SH.M, H = SH_HALL;
  var W = H.x1 - H.x0, D = H.z1 - H.z0;               /* 37 × 24 */

  /* 바닥 */
  var f = shPlane(W, D, H.cx, 0.02, H.cz, 0, shBasic({ map: M.woodFloor }));
  f.rotation.x = -Math.PI / 2;
  /* 대리석 테두리 (hall 둘레) */
  var bMat = shBasic({ color: 0xd8cdb6 });
  [[H.cx, H.z0 + 0.9, W - 0.5, 1.5], [H.cx, H.z1 - 0.9, W - 0.5, 1.5]].forEach(function (b) {
    var m = shPlane(b[2], b[3], b[0], 0.03, b[1], 0, bMat); m.rotation.x = -Math.PI / 2;
  });

  /* 천장 */
  var c = shPlane(W, D, H.cx, H.h, H.cz, 0, shBasic({ map: M.hallCeil }));
  c.rotation.x = Math.PI / 2;

  /* 벽 (상인방 포함) */
  var wallMat = shBasic({ map: M.hallWall });
  var t = 0.5, wh = H.h;
  /* 동벽 x=-57: 문 z -42..-38 (h 3.6) */
  shBox(t, wh, 10.25, -57, wh / 2, -47.125, wallMat);
  shBox(t, wh, 10.25, -57, wh / 2, -32.875, wallMat);
  shBox(t, wh - 3.6, 4.0, -57, 3.6 + (wh - 3.6) / 2, -40, wallMat);
  /* 서벽 x=-94 */
  shBox(t, wh, D + 0.5, -94, wh / 2, H.cz, wallMat);
  /* 남벽 z=-28: 아치 x -78.2..-72.8 (w 5.4, h 4.4) */
  shBox(15.95, wh, t, -86.175, wh / 2, -28, wallMat);
  shBox(16.05, wh, t, -64.775, wh / 2, -28, wallMat);
  shBox(5.4, wh - 4.4, t, H.cx, 4.4 + (wh - 4.4) / 2, -28, wallMat);
  /* 북벽 z=-52: 아치 x -78.2..-72.8 (w 5.4, h 4.4) */
  shBox(15.95, wh, t, -86.175, wh / 2, -52, wallMat);
  shBox(16.05, wh, t, -64.775, wh / 2, -52, wallMat);
  shBox(5.4, wh - 4.4, t, H.cx, 4.4 + (wh - 4.4) / 2, -52, wallMat);

  /* 벽 충돌체 */
  shSolid(-57, -47.125, 0.25, 5.125); shSolid(-57, -32.875, 0.25, 5.125);
  shSolid(-94, H.cz, 0.25, D / 2 + 0.25);
  shSolid(-86.175, -28, 7.975, 0.25); shSolid(-64.775, -28, 8.025, 0.25);
  shSolid(-86.175, -52, 7.975, 0.25); shSolid(-64.775, -52, 8.025, 0.25);

  /* 천장 LED 티커 링 (원형) */
  var tickerTex = shTickerTexture();
  SH.ledTex.push({ tex: tickerTex, spd: 0.012 });
  var ring = new THREE.Mesh(new THREE.CylinderGeometry(10.6, 10.6, 1.5, 40, 1, true),
    shBasic({ map: tickerTex, side: THREE.BackSide }));
  ring.position.set(H.cx, 7.55, H.cz);
  shAddScene(ring);
  /* 천장 링 프레임 (위·아래 금장) */
  [6.75, 8.35].forEach(function (yy) {
    var tr = new THREE.Mesh(new THREE.TorusGeometry(10.6, 0.11, 8, 40), M.gold);
    tr.rotation.x = Math.PI / 2; tr.position.set(H.cx, yy, H.cz); shAddScene(tr);
  });
  /* 천장 중앙 LED 돔 링(조명) */
  var cl = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.16, 8, 32), shBasic({ color: 0xfff1c9 }));
  cl.rotation.x = Math.PI / 2; cl.position.set(H.cx, 8.6, H.cz); shAddScene(cl);

  /* ── 서쪽 특징 벽 — 독도국제무역 · 국내상품관 엠블럼 ── */
  var emTex = shCanvasTex(1536, 512, function (c, cw, ch) {
    var g = c.createLinearGradient(0, 0, cw, ch);
    g.addColorStop(0, '#0a1526'); g.addColorStop(1, '#12233d');
    c.fillStyle = g; c.fillRect(0, 0, cw, ch);
    c.strokeStyle = '#c9a227'; c.lineWidth = 10; c.strokeRect(14, 14, cw - 28, ch - 28);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    var emMax = Math.floor(cw * 0.86);   /* ⚠️ (?v=198) 좌우 여백 7% — 앞·뒤 글자 잘림 0 (회장님 제보 "앞에 글씨가 짤렸어") */
    c.fillStyle = '#ffe9b0';
    shFitText(c, '독도국제무역 · 국내상품관', cw / 2, 175, 112, emMax, 900, 'center');
    c.fillStyle = '#9fd8ff';
    shFitText(c, 'DOKDO INTERNATIONAL TRADE · DOMESTIC & EQUITY HALL', cw / 2, 292, 56, emMax, 800, 'center');
    c.fillStyle = '#c9a227';
    shFitText(c, '해외주식 GLOBAL STOCKS  ◀   뉴욕증권거래소 스타일 트레이딩 플로어   ▶  국내주식 KOREA STOCKS', cw / 2, 398, 46, emMax, 700, 'center');
    c.fillStyle = '#7f9cc0';
    shFitText(c, '참고용 정보 · 투자 권유 아님 · 시세 기준일 명시', cw / 2, 462, 34, emMax, 700, 'center');
  });
  shPlane(14.0, 4.67, -93.68, 6.2, -40, Math.PI / 2, shBasic({ map: emTex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));

  /* ── 트레이딩 포스트 5개 (가운데 1 + 주위 4) ── */
  var posts = [
    { x: -79.5, z: -40.0, main: true },
    { x: -88.0, z: -46.6 }, { x: -88.0, z: -33.4 },
    { x: -69.0, z: -46.6 }, { x: -69.0, z: -33.4 }
  ];
  var monTex = shCanvasTex(1024, 128, function (c, cw, ch) {
    /* 🎬 (?v=199) 포스트 LED 시세 띠 — 그라데이션 + 금장 라인 + 등락 화살표 선명도 업 */
    var mg = c.createLinearGradient(0, 0, 0, ch);
    mg.addColorStop(0, '#071d36'); mg.addColorStop(0.5, '#04121f'); mg.addColorStop(1, '#071d36');
    c.fillStyle = mg; c.fillRect(0, 0, cw, ch);
    c.fillStyle = '#ffd24a'; c.fillRect(0, 0, cw, 4); c.fillRect(0, ch - 4, cw, 4);
    var regs = (SH.data && SH.data.regions) || [];
    var x = 12;
    c.font = shFont(36, 800); c.textBaseline = 'middle';
    for (var r = 0; r < regs.length; r++) for (var ti = 0; ti < regs[r].themes.length; ti++) {
      var st = regs[r].themes[ti].stocks || [];
      for (var i = 0; i < st.length; i++) {
        var s = st[i];
        c.fillStyle = '#8fe8ff'; c.fillText(s.ticker, x, 40);
        c.fillStyle = shChgColor(s.changePct); c.fillText((s.changePct > 0 ? '▲' : (s.changePct < 0 ? '▼' : '·')) + shPct(s.changePct, 1), x, 88);
        x += c.measureText(s.ticker).width + 58;
        if (x > cw - 130) x = 12;
      }
    }
  });
  monTex.wrapS = THREE.RepeatWrapping; monTex.repeat.set(3, 1);
  SH.ledTex.push({ tex: monTex, spd: 0.006 });
  var monMat = shBasic({ map: monTex });

  var cubeTex = shCanvasTex(1024, 1024, function (c, cw, ch) {
    /* 🎬 (?v=199) DSE 큐브 전광판 — 1024 고해상도 · 금장 이중 베벨 프레임 · 글로우 타이포 */
    var cg = c.createLinearGradient(0, 0, cw, ch);
    cg.addColorStop(0, '#0a1a31'); cg.addColorStop(0.5, '#040b18'); cg.addColorStop(1, '#0a1a31');
    c.fillStyle = cg; c.fillRect(0, 0, cw, ch);
    c.strokeStyle = '#e8c35a'; c.lineWidth = 18; c.strokeRect(18, 18, cw - 36, ch - 36);
    c.strokeStyle = 'rgba(255,236,170,.55)'; c.lineWidth = 4; c.strokeRect(42, 42, cw - 84, ch - 84);
    c.strokeStyle = 'rgba(201,162,39,.5)'; c.lineWidth = 4; c.strokeRect(56, 56, cw - 112, ch - 112);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    var cbMax = Math.floor(cw * 0.80);
    c.shadowColor = 'rgba(255,214,110,.95)'; c.shadowBlur = 28;
    c.fillStyle = '#ffe9b0'; shFitText(c, 'DSE', cw / 2, 290, 190, cbMax, 900, 'center');
    c.shadowColor = 'rgba(110,205,255,.9)'; c.shadowBlur = 20;
    c.fillStyle = '#bfe6ff'; shFitText(c, '국내상품관', cw / 2, 492, 88, cbMax, 800, 'center');
    c.shadowBlur = 0;
    c.fillStyle = '#e2bd54'; shFitText(c, 'DOKDO STOCK FLOOR', cw / 2, 636, 74, cbMax, 700, 'center');
    c.fillStyle = '#8fb0d8'; shFitText(c, 'GLOBAL · KOREA', cw / 2, 758, 56, cbMax, 700, 'center');
    for (var i = 0; i < 11; i++) { c.fillStyle = i % 2 ? '#33d1ff' : '#ffd24a'; c.fillRect(108 + i * 74, 884, 50, 30); }
  });
  var cubeMat = shBasic({ map: cubeTex });

  /* 🎬 (?v=199) 히어로 업그레이드 공용 자원 — 금장 메탈 크라운 · LED 스캐너 · 큐브 엣지·글로우·시세 띠 */
  var heroCubeGlowMat = new THREE.SpriteMaterial({ map: shRadialTex(255, 216, 140), color: 0xffdf9a, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  SH_HERO.pulseGlow = heroCubeGlowMat;
  var heroCubeEdgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.52, 2.52, 2.52));
  var heroCubeEdgeMat = new THREE.LineBasicMaterial({ color: 0xffe7a6, transparent: true, opacity: 0.85, toneMapped: false });
  SH_HERO.pulseEdges = heroCubeEdgeMat;
  var heroScanGeo = new THREE.CylinderGeometry(2.67, 2.67, 0.11, 36, 1, true);
  var heroScanMat = shBasic({ map: shScanTex(), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  var stripTex = shStripTex();

  posts.forEach(function (p, pi) {
    var g = new THREE.Group(); g.position.set(p.x, 0, p.z); shAddScene(g);
    /* 바닥 원형 베이스(불투명) + 매립 LED 링 */
    var base = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.7, 1.0, 28), shBasic({ map: M.postBase }));
    base.position.y = 0.5; g.add(base);
    var led = new THREE.Mesh(new THREE.CylinderGeometry(2.62, 2.62, 0.52, 28, 1, true),
      shBasic({ map: monTex, side: THREE.DoubleSide }));
    led.position.y = 1.42; g.add(led);
    var cap = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, 0.16, 28), M.postTop);
    cap.position.y = 1.76; g.add(cap);
    var capTrim = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.05, 6, 28), M.gold);
    capTrim.rotation.x = Math.PI / 2; capTrim.position.y = 1.85; g.add(capTrim);
    /* 🎬 (?v=199) 금장 브라이트 크라운(메탈 광택) + LED 스캐너 링(상승·하강 스캔라인) */
    var crown = new THREE.Mesh(new THREE.TorusGeometry(2.72, 0.075, 8, 40), M.goldBright);
    crown.rotation.x = Math.PI / 2; crown.position.y = 1.95; g.add(crown);
    var scan = new THREE.Mesh(heroScanGeo, heroScanMat);
    scan.position.y = 1.34; g.add(scan);
    SH_HERO.scanners.push({ mesh: scan, ph: pi * 1.3 });
    /* 안쪽 데스크 */
    var desk = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.6, 1.15, 20), M.postDesk);
    desk.position.y = 1.92; g.add(desk);
    /* 모니터 띠 (4면) */
    for (var k = 0; k < 4; k++) {
      var ang = k * Math.PI / 2 + Math.PI / 4;
      var scr = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.72),
        shBasic({ map: monTex }));
      scr.position.set(Math.sin(ang) * 1.62, 2.35, Math.cos(ang) * 1.62);
      scr.rotation.y = ang;
      g.add(scr);
    }
    /* 상단 큐브 전광판 (매다는 기둥 2개) */
    var cube = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.5, 2.5), cubeMat);
    cube.position.y = 6.55; cube.rotation.y = Math.PI / 4; g.add(cube);
    /* 🎬 (?v=199) 큐브 금장 엣지 + 펄스 글로우 + (중앙 포스트) 스크롤 시세 띠 */
    var cedge = new THREE.LineSegments(heroCubeEdgeGeo, heroCubeEdgeMat);
    cedge.position.y = 6.55; cedge.rotation.y = Math.PI / 4; g.add(cedge);
    var cglow = new THREE.Sprite(heroCubeGlowMat);
    cglow.position.y = 6.55; cglow.scale.set(6.6, 6.6, 1); g.add(cglow);
    if (p.main) {
      var band = new THREE.Mesh(new THREE.CylinderGeometry(1.88, 1.88, 0.34, 24, 1, true), shBasic({ map: stripTex, side: THREE.DoubleSide }));
      band.position.y = 6.55; g.add(band);
    }
    [-0.9, 0.9].forEach(function (dx) {
      var rod = new THREE.Mesh(new THREE.BoxGeometry(0.08, H.h - 7.85, 0.08), M.goldDark);
      rod.position.set(dx, 7.85 + (H.h - 7.85) / 2, 0); g.add(rod);
    });
    /* 포스트 받침 LED 접지 링 */
    var ringM = new THREE.Mesh(new THREE.RingGeometry(2.75, 3.05, 32), shBasic({ color: p.main ? 0xffd24a : 0x3fd0ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
    ringM.rotation.x = -Math.PI / 2; ringM.position.y = 0.05; g.add(ringM);
    SH.pickables.push(cube); cube.userData.hit = { kind: 'stock', act: 'hallinfo' };
    SH.demo = SH.demo || { ring: ring, monTex: monTex };
    shLayerDeep(g);   /* 🎬 (?v=199) 포스트 그룹 전체를 국내상품관 레이어로 */
    shRound(p.x, p.z, 2.72);
  });

  /* ── 국기 배너 (미국 국기 2 · 태극기 2 · GLOBAL/KOREA 배너 2) ── */
  var usTex = shCanvasTex(512, 300, function (c, cw, ch) {
    for (var i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#b22234'; c.fillRect(0, i * ch / 13, cw, ch / 13 + 1); }
    c.fillStyle = '#3c3b6e'; c.fillRect(0, 0, cw * 0.42, ch * 7 / 13);
    c.fillStyle = '#fff';
    for (var r = 0; r < 5; r++) for (var k = 0; k < 6; k++) c.fillRect(14 + k * 34, 12 + r * 30, 8, 8);
  });
  var krTex = shCanvasTex(512, 340, function (c, cw, ch) {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, cw, ch);
    c.fillStyle = '#cd2e3a'; c.beginPath(); c.arc(cw / 2, ch / 2, 78, Math.PI, 0); c.fill();
    c.fillStyle = '#0047a0'; c.beginPath(); c.arc(cw / 2, ch / 2, 78, 0, Math.PI); c.fill();
    c.fillStyle = '#cd2e3a'; c.beginPath(); c.arc(cw / 2 - 39, ch / 2, 39, 0, Math.PI); c.fill();
    c.fillStyle = '#0047a0'; c.beginPath(); c.arc(cw / 2 + 39, ch / 2, 39, Math.PI, 0); c.fill();
    /* 4괘 */
    c.fillStyle = '#1b1b1b';
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) {
      for (var i = 0; i < 3; i++) c.fillRect(cw / 2 + q[0] * 168 - 34, ch / 2 + q[1] * 96 + i * 12 - 12, 68, 6);
    });
  });
  function banner(tex, w, h, x, y, z, rotY) {
    var g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY || 0; shAddScene(g);
    var fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.06), M.goldDark); g.add(fr);
    var pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), shBasic({ map: tex, side: THREE.DoubleSide })); pl.position.z = 0.04; g.add(pl);
    shLayerDeep(g);   /* 🎬 (?v=199) */
    return g;
  }
  /* 🇰🇷🇺🇸 (?v=197) 국기 게양 — 회장님 실기기 제보(2027-01-02 19:17): "국내주식에는 대한민국 국기 게양
     해외주식 쪽에 미국기를 게양 해".  3D 좌표계에서 북쪽(-z 쪽 · z=-46.6)이 국내주식 Korea Stocks 아치,
     남쪽(+z 쪽 · z=-33.4)이 해외주식 Global Stocks 아치다 — 북쪽 두 자리 = 태극기, 남쪽 두 자리 = 성조기. */
  banner(krTex, 2.3, 1.53, -82.0, 5.6, -46.6, Math.PI / 4);      /* 북쪽 · 국내주식 아치 왼편 = 태극기 */
  banner(krTex, 2.3, 1.53, -69.0, 5.6, -46.6, -Math.PI / 4);     /* 북쪽 · 국내주식 아치 오른편 = 태극기 */
  banner(usTex, 2.6, 1.52, -82.0, 5.6, -33.4, -Math.PI / 4);     /* 남쪽 · 해외주식 아치 왼편 = 성조기 */
  banner(usTex, 2.6, 1.52, -69.0, 5.6, -33.4, Math.PI / 4);      /* 남쪽 · 해외주식 아치 오른편 = 성조기 */

  /* 남·북 아치 안내 간판(중앙홀 쪽) */
  var gTex = shCanvasTex(1024, 220, function (c, cw, ch) {
    c.fillStyle = '#0a1526'; c.fillRect(0, 0, cw, ch);
    c.strokeStyle = '#c9a227'; c.lineWidth = 7; c.strokeRect(4, 4, cw - 8, ch - 8);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    /* 🧭 (?v=197) 남쪽 아치 바로 위 간판 — 문 위 패널은 화살표 없이 깔끔하게 (해외주식 아치) */
    var aMax = Math.floor(cw * 0.86);
    c.fillStyle = '#ffe9b0'; shFitText(c, '해외주식 · GLOBAL STOCKS', cw / 2, 78, 70, aMax, 900, 'center');
    c.fillStyle = '#9fd8ff'; shFitText(c, '6개 테마방 · 미국·덴마크 등 글로벌 대표주 · 종목별 5판넬', cw / 2, 162, 38, aMax, 700, 'center');
  });
  var kTex = shCanvasTex(1024, 220, function (c, cw, ch) {
    c.fillStyle = '#0a1526'; c.fillRect(0, 0, cw, ch);
    c.strokeStyle = '#c9a227'; c.lineWidth = 7; c.strokeRect(4, 4, cw - 8, ch - 8);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    /* 🧭 (?v=197) 북쪽 아치 바로 위 간판 — 문 위 패널은 화살표 없이 깔끔하게 (국내주식 아치) */
    var kMax = Math.floor(cw * 0.86);
    c.fillStyle = '#ffe9b0'; shFitText(c, '국내주식 · KOREA STOCKS', cw / 2, 78, 70, kMax, 900, 'center');
    c.fillStyle = '#9fd8ff'; shFitText(c, '6개 테마방 · 한국 대표주 · 종목별 5판넬', cw / 2, 162, 38, kMax, 700, 'center');
  });
  /* 남쪽 아치(z=-28) 간판 — 홀 안쪽 면(z=-28.25) 앞에서 홀(북쪽 -z)을 바라봄 */
  shPlane(7.2, 1.55, H.cx, 6.1, -28.32, Math.PI, shBasic({ map: gTex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  /* 북쪽 아치(z=-52) 간판 — 홀 안쪽 면(z=-51.75) 앞에서 홀(남쪽 +z)을 바라봄 */
  shPlane(7.2, 1.55, H.cx, 6.1, -51.68, 0, shBasic({ map: kTex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));

  /* 3F 엘리베이터 (서벽, z=-47.4) */
  shBuildLift3F();

  /* 천장 빔·조명 4개 */
  [-86, -79.5, -69, -63].forEach(function (bx) {
    shBox(0.35, 0.4, D - 0.6, bx, H.h - 0.24, H.cz, M.dark);
  });
  [-30.5, -40, -49.5].forEach(function (lz) {
    shPlane(2.6, 9.0, -79.5, 8.92, lz, 0, shBasic({ color: 0xfff3d6 })).rotation.x = Math.PI / 2;
  });
}

/* ══════════════════════════════════════════════════════════════════════
   🎬 (?v=199) 월가 중앙홀 히어로 그래픽 대업그레이드
   ──────────────────────────────────────────────────────────────────────
   절감한 GPU 예산(장면 분리 + 본관 조명 84→6)을 한 장면에 몰빵한 시각 업그레이드.
   · 바닥  : 금장 인레이(테두리·그리드·메달리온) + 가짜 반사 라이트 풀 + 흐르는 스페큘러 스윕
   · 돔·기둥: 천장 돔 메달리온 · 중앙 샹들리에(링 2 + 촛불 16 Points) · 서치라이트 볼륨 콘 4개
              · 모서리 대리석 기둥 4개(업라이팅 베이크) · 벽면 필라스터 4개 · 천장 코브 조명 띠
   · 파티클: 공기 중 골드 더스트 110개 (THREE.Points 1 draw call)
   · 조명  : 국내상품관 전용 프리셋 6개(layer 1 전용 — 본관 카메라에서는 켜지지 않는다)
   ══════════════════════════════════════════════════════════════════════ */
function shBuildHero() {
  if (SH_HERO.built) return;
  SH_HERO.built = true;
  var M = SH.M, H = SH_HALL, cx = H.cx, cz = H.cz;
  var W = H.x1 - H.x0, D = H.z1 - H.z0;

  /* ── 1) 국내상품관 전용 조명 프리셋 (레이어 1 전용) ── */
  var lg = new THREE.Group(); lg.name = 'sh-lights';
  var addL = function (l) { l.layers.set(SH_LAYER); lg.add(l); return l; };
  addL(new THREE.HemisphereLight(0xfff1d8, 0x6a4a2a, 0.66));
  addL(new THREE.AmbientLight(0xffe6c4, 0.16));
  var dl = new THREE.DirectionalLight(0xffe2b2, 0.55); dl.position.set(cx + 6, 20, cz + 8); addL(dl);
  var dl2 = new THREE.DirectionalLight(0x9fd0ff, 0.16); dl2.position.set(cx - 10, 14, cz - 8); addL(dl2);
  var pl1 = new THREE.PointLight(0xffcf86, 0.95, 30, 2); pl1.position.set(-79.5, 7.4, -40); addL(pl1);
  var pl2 = new THREE.PointLight(0xffdca8, 0.6, 26, 2); pl2.position.set(-60.5, 4.4, -40); addL(pl2);
  state.scene.add(lg);
  SH_HERO.lights = lg;

  /* ── 2) 바닥 — 금장 인레이 ── */
  var inlayTex = shCanvasTex(1536, 1024, function (c, CW, CH) {
    var sx = CW / W, sz = CH / D;
    var PX = function (x) { return (x - H.x0) * sx; };
    var PY = function (z) { return (z - H.z0) * sz; };
    c.clearRect(0, 0, CW, CH);
    /* 바깥 금장 이중 테두리 */
    c.strokeStyle = 'rgba(255,214,110,.82)'; c.lineWidth = 4;
    c.strokeRect(PX(H.x0 + 1.1), PY(H.z0 + 1.1), (W - 2.2) * sx, (D - 2.2) * sz);
    c.strokeStyle = 'rgba(255,214,110,.34)'; c.lineWidth = 2;
    c.strokeRect(PX(H.x0 + 1.45), PY(H.z0 + 1.45), (W - 2.9) * sx, (D - 2.9) * sz);
    /* 금장 그리드 */
    c.strokeStyle = 'rgba(255,214,110,.15)'; c.lineWidth = 2;
    for (var gx = H.x0 + 4.6; gx < H.x1 - 2; gx += 4.6) { c.beginPath(); c.moveTo(PX(gx), PY(H.z0 + 1.5)); c.lineTo(PX(gx), PY(H.z1 - 1.5)); c.stroke(); }
    for (var gz = H.z0 + 4.0; gz < H.z1 - 2; gz += 4.0) { c.beginPath(); c.moveTo(PX(H.x0 + 1.5), PY(gz)); c.lineTo(PX(H.x1 - 1.5), PY(gz)); c.stroke(); }
    var ring = function (wx, wz, r, lw, al, dash) {
      c.save(); c.strokeStyle = 'rgba(255,220,130,' + al + ')'; c.lineWidth = lw;
      if (dash) c.setLineDash(dash);
      c.beginPath(); c.ellipse(PX(wx), PY(wz), r * sx, r * sz, 0, 0, Math.PI * 2); c.stroke(); c.restore();
    };
    var posts = [[-79.5, -40, 1], [-88, -46.6, 0], [-88, -33.4, 0], [-69, -46.6, 0], [-69, -33.4, 0]];
    posts.forEach(function (p) {
      var r0 = p[2] ? 3.45 : 3.25, r1 = p[2] ? 5.4 : 4.0;
      ring(p[0], p[1], r0, p[2] ? 4 : 3, p[2] ? 0.85 : 0.62);
      ring(p[0], p[1], r0 + 0.28, 2, 0.4);
      ring(p[0], p[1], r1, p[2] ? 3 : 2, p[2] ? 0.55 : 0.30);
      if (p[2]) {
        c.save(); c.strokeStyle = 'rgba(255,224,140,.45)'; c.lineWidth = 2;
        for (var k = 0; k < 16; k++) {
          var a = k * Math.PI / 8, rr = k % 2 ? r1 - 0.35 : r1 - 1.0;
          c.beginPath();
          c.moveTo(PX(p[0]) + Math.cos(a) * r0 * sx * 0.97, PY(p[1]) + Math.sin(a) * r0 * sz * 0.97);
          c.lineTo(PX(p[0]) + Math.cos(a) * rr * sx, PY(p[1]) + Math.sin(a) * rr * sz); c.stroke();
        }
        c.restore();
      } else {
        ring(p[0], p[1], r1 + 0.25, 2, 0.32, [6, 8]);
      }
    });
    /* 동문 입구 웰컴 스트립 */
    c.fillStyle = 'rgba(255,214,110,.30)';
    c.fillRect(PX(-60.6), PY(-42.5), 4, 5.0 * sz);
  });
  var inlay = shPlane(W, D, cx, 0.045, cz, 0, shBasic({ map: inlayTex, transparent: true, opacity: 0.92, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  inlay.rotation.x = -Math.PI / 2; inlay.renderOrder = 1;

  /* ── 3) 바닥 가짜 반사(라이트 풀) + 서쪽 엠블럼 빛줄기 ── */
  var glossTex = shCanvasTex(768, 512, function (c, CW, CH) {
    var sx = CW / W, sz = CH / D;
    var PX = function (x) { return (x - H.x0) * sx; };
    var PY = function (z) { return (z - H.z0) * sz; };
    c.clearRect(0, 0, CW, CH);
    var pool = function (wx, wz, rx, rz, rgb, a) {
      c.save(); c.translate(PX(wx), PY(wz));
      var gr = c.createRadialGradient(0, 0, 0, 0, 0, rx * sx);
      gr.addColorStop(0, 'rgba(' + rgb + ',' + a + ')');
      gr.addColorStop(0.5, 'rgba(' + rgb + ',' + (a * 0.45).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(' + rgb + ',0)');
      c.scale(1, (rz / rx));
      c.fillStyle = gr; c.beginPath(); c.arc(0, 0, rx * sx, 0, Math.PI * 2); c.fill(); c.restore();
    };
    pool(-79.5, -40, 9.8, 8.8, '255,214,130', 0.32);
    pool(-75.5, -40, 13.5, 11.5, '120,200,255', 0.09);
    pool(-88, -46.6, 4.4, 4.4, '120,205,255', 0.22);
    pool(-88, -33.4, 4.4, 4.4, '120,205,255', 0.22);
    pool(-69, -46.6, 4.4, 4.4, '120,205,255', 0.22);
    pool(-69, -33.4, 4.4, 4.4, '120,205,255', 0.22);
    var lgd = c.createLinearGradient(PX(-93), 0, PX(-68), 0);
    lgd.addColorStop(0, 'rgba(255,225,150,.26)'); lgd.addColorStop(0.55, 'rgba(255,225,150,.08)'); lgd.addColorStop(1, 'rgba(255,225,150,0)');
    c.fillStyle = lgd; c.fillRect(PX(-93), PY(-43.2), 25 * sx, 6.4 * sz);
  });
  var gloss = shPlane(W, D, cx, 0.056, cz, 0, shBasic({ map: glossTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  gloss.rotation.x = -Math.PI / 2; gloss.renderOrder = 2;

  /* ── 4) 흐르는 스페큘러 스윕 (실시간 반사 느낌) ── */
  var sheenTex = shCanvasTex(256, 512, function (c, CW, CH) {
    c.clearRect(0, 0, CW, CH);
    var g = c.createLinearGradient(0, 0, CW, 0);
    g.addColorStop(0, 'rgba(255,244,220,0)'); g.addColorStop(0.4, 'rgba(255,244,220,.05)');
    g.addColorStop(0.5, 'rgba(255,248,230,.30)'); g.addColorStop(0.6, 'rgba(255,244,220,.05)'); g.addColorStop(1, 'rgba(255,244,220,0)');
    c.fillStyle = g; c.fillRect(0, 0, CW, CH);
    c.fillStyle = 'rgba(255,250,235,.20)'; c.fillRect(CW * 0.47, 0, 2, CH);
    c.fillStyle = 'rgba(255,250,235,.09)'; c.fillRect(CW * 0.55, 0, 6, CH);
  });
  var sheen = shPlane(14, D - 0.8, -90, 0.06, cz, 0, shBasic({ map: sheenTex, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }));
  sheen.rotation.x = -Math.PI / 2; sheen.renderOrder = 3;
  SH_HERO.sheen = sheen;

  /* ── 5) 천장 돔 메달리온 ── */
  var domeTex = shCanvasTex(1024, 1024, function (c, CW, CH) {
    var R = CW / 2;
    var g = c.createRadialGradient(R, R, R * 0.05, R, R, R);
    g.addColorStop(0, '#33466f'); g.addColorStop(0.42, '#182640'); g.addColorStop(1, '#0a1120');
    c.fillStyle = g; c.beginPath(); c.arc(R, R, R, 0, Math.PI * 2); c.fill();
    [0.985, 0.93, 0.70, 0.66, 0.40, 0.36].forEach(function (k, i) {
      c.strokeStyle = 'rgba(255,214,120,' + (i % 2 ? 0.38 : 0.85) + ')'; c.lineWidth = i < 2 ? 6 : 3;
      c.beginPath(); c.arc(R, R, R * k, 0, Math.PI * 2); c.stroke();
    });
    for (var k = 0; k < 16; k++) {
      var a = k * Math.PI / 8;
      c.strokeStyle = 'rgba(255,214,120,' + ((k % 4 === 0) ? 0.82 : 0.32) + ')'; c.lineWidth = (k % 4 === 0) ? 5 : 2;
      c.beginPath(); c.moveTo(R + Math.cos(a) * R * 0.10, R + Math.sin(a) * R * 0.10);
      c.lineTo(R + Math.cos(a) * R * 0.965, R + Math.sin(a) * R * 0.965); c.stroke();
    }
    var cg = c.createRadialGradient(R, R, 0, R, R, R * 0.38);
    cg.addColorStop(0, 'rgba(255,244,214,.95)'); cg.addColorStop(0.35, 'rgba(255,214,130,.55)'); cg.addColorStop(1, 'rgba(255,214,130,0)');
    c.fillStyle = cg; c.beginPath(); c.arc(R, R, R * 0.38, 0, Math.PI * 2); c.fill();
    for (var s2 = 0; s2 < 48; s2++) {
      var aa = s2 * 2.399963, rr = R * (0.42 + ((s2 * 37) % 52) / 100);
      c.fillStyle = 'rgba(255,232,170,' + (0.22 + (s2 % 4) * 0.13).toFixed(2) + ')';
      c.beginPath(); c.arc(R + Math.cos(aa) * rr, R + Math.sin(aa) * rr, 2 + (s2 % 3), 0, Math.PI * 2); c.fill();
    }
  });
  var dome = new THREE.Mesh(new THREE.CircleGeometry(10.45, 56), shBasic({ map: domeTex }));
  dome.rotation.x = Math.PI / 2; dome.position.set(cx, 8.955, cz); shAddScene(dome);

  /* ── 6) 중앙 샹들리에 ── */
  var ch = new THREE.Group(); ch.position.set(cx, 8.02, cz);
  var t1 = new THREE.Mesh(new THREE.TorusGeometry(3.5, 0.085, 8, 44), M.goldBright); t1.rotation.x = Math.PI / 2; ch.add(t1);
  var t2 = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.06, 8, 32), M.goldBright); t2.rotation.x = Math.PI / 2; t2.position.y = 0.18; ch.add(t2);
  var orb = new THREE.Mesh(new THREE.SphereGeometry(0.30, 16, 12), shBasic({ color: 0xfff4d2 })); orb.position.y = 0.05; ch.add(orb);
  var orbGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: shRadialTex(255, 232, 170), color: 0xffe9b8, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  orbGlow.position.y = 0.05; orbGlow.scale.set(3.4, 3.4, 1); ch.add(orbGlow);
  var on = 16, opos = new Float32Array(on * 3);
  for (var oi = 0; oi < on; oi++) {
    var ringR = oi < 10 ? 3.5 : 2.0, ang = (oi < 10 ? oi : oi - 10) * (Math.PI * 2 / (oi < 10 ? 10 : 6));
    opos[oi * 3] = Math.cos(ang) * ringR; opos[oi * 3 + 1] = oi < 10 ? 0.12 : 0.28; opos[oi * 3 + 2] = Math.sin(ang) * ringR;
  }
  var ogeo = new THREE.BufferGeometry(); ogeo.setAttribute('position', new THREE.BufferAttribute(opos, 3));
  var omat = new THREE.PointsMaterial({ map: shRadialTex(255, 226, 160), color: 0xffe9b0, size: 0.62, sizeAttenuation: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  var orbs = new THREE.Points(ogeo, omat); orbs.frustumCulled = false; ch.add(orbs);
  shAddScene(ch);
  SH_HERO.chand = ch; SH_HERO.orbMat = omat;

  /* ── 7) 서치라이트 볼륨 콘 4개 (포스트 위 천장에서 내려오는 따뜻한 빛줄기) ── */
  var coneTex = shCanvasTex(64, 256, function (c, CW, CH) {
    var g = c.createLinearGradient(0, 0, 0, CH);
    g.addColorStop(0, 'rgba(255,228,166,.34)');
    g.addColorStop(0.25, 'rgba(255,226,160,.20)');
    g.addColorStop(0.7, 'rgba(200,225,255,.08)');
    g.addColorStop(1, 'rgba(200,225,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, CW, CH);
    for (var i = 0; i < 6; i++) { c.fillStyle = 'rgba(255,240,200,.05)'; c.fillRect(6 + i * 10, 0, 2, CH); }
  });
  var coneGeo = new THREE.ConeGeometry(3.55, 8.5, 20, 1, true);
  [[-88, -46.6], [-88, -33.4], [-69, -46.6], [-69, -33.4]].forEach(function (q, i) {
    var cm = shBasic({ map: coneTex, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    var cone = new THREE.Mesh(coneGeo, cm);
    cone.position.set(q[0], 4.6, q[1]);
    cone.renderOrder = 4;
    shAddScene(cone);
    SH_HERO.cones.push({ mesh: cone, mat: cm, ph: i * 1.7 });
  });

  /* ── 8) 모서리 대리석 기둥 4개 (플루팅 + 업라이팅 베이크) + 벽 필라스터 4개 ── */
  var colTex = shCanvasTex(128, 512, function (c, CW, CH) {
    for (var x = 0; x < CW; x++) {
      var fl = 0.5 + 0.5 * Math.cos((x / CW) * Math.PI * 2 * 8);
      var v = Math.round(208 - fl * 52);
      c.fillStyle = 'rgb(' + v + ',' + Math.round(v * 0.94) + ',' + Math.round(v * 0.80) + ')';
      c.fillRect(x, 0, 1, CH);
    }
    var dk = c.createLinearGradient(0, 0, 0, CH);
    dk.addColorStop(0, 'rgba(24,18,30,.72)'); dk.addColorStop(0.45, 'rgba(30,24,36,.34)'); dk.addColorStop(1, 'rgba(30,20,10,0)');
    c.fillStyle = dk; c.fillRect(0, 0, CW, CH);
    var up = c.createLinearGradient(0, CH, 0, CH * 0.35);
    up.addColorStop(0, 'rgba(255,214,140,.62)'); up.addColorStop(0.5, 'rgba(255,206,120,.20)'); up.addColorStop(1, 'rgba(255,200,110,0)');
    c.fillStyle = up; c.fillRect(0, 0, CW, CH);
    var band = function (y0, y1) {
      var g3 = c.createLinearGradient(0, y0, 0, y1);
      g3.addColorStop(0, '#ffe9ad'); g3.addColorStop(0.5, '#b98d2e'); g3.addColorStop(1, '#ffe9ad');
      c.fillStyle = g3; c.fillRect(0, y0, CW, y1 - y0);
    };
    band(0, 20); band(CH - 22, CH); band(CH - 64, CH - 50);
  });
  var colGeo = new THREE.CylinderGeometry(0.44, 0.50, 8.5, 16, 1, true);
  var colMat = shBasic({ map: colTex });
  var capGeo = new THREE.BoxGeometry(1.10, 0.40, 1.10);
  var baseGeo = new THREE.BoxGeometry(1.16, 0.36, 1.16);
  [[-92.45, -50.45], [-92.45, -29.55], [-58.55, -50.45], [-58.55, -29.55]].forEach(function (q) {
    var shaft = new THREE.Mesh(colGeo, colMat); shaft.position.set(q[0], 4.25, q[1]); shAddScene(shaft);
    var cap2 = new THREE.Mesh(capGeo, M.goldBright); cap2.position.set(q[0], 8.69, q[1]); shAddScene(cap2);
    var base2 = new THREE.Mesh(baseGeo, M.goldBright); base2.position.set(q[0], 0.18, q[1]); shAddScene(base2);
    shRound(q[0], q[1], 0.62);
  });
  /* 벽면 필라스터(아치 양옆) — 남벽(z=-28.32 · π) · 북벽(z=-51.68 · 0) */
  [[-81.3, -28.32, Math.PI], [-69.7, -28.32, Math.PI], [-81.3, -51.68, 0], [-69.7, -51.68, 0]].forEach(function (q) {
    shPlane(1.5, 8.2, q[0], 4.18, q[1], q[2], colMat);
  });

  /* ── 9) 천장 코브 조명 띠 ── */
  var cove = shBasic({ color: 0xffe9bd });
  shBox(W - 1.4, 0.09, 0.16, cx, 8.48, -51.60, cove);
  shBox(W - 1.4, 0.09, 0.16, cx, 8.48, -28.40, cove);
  shBox(0.16, 0.09, D - 1.4, -93.60, 8.48, cz, cove);

  /* ── 10) 골드 더스트 파티클 110개 (Points 1 draw) ── */
  var N = 110;
  var dpos = new Float32Array(N * 3), db = new Float32Array(N * 3), ds = new Float32Array(N);
  var seed = 1234567;
  var rnd = function () { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (var i = 0; i < N; i++) {
    var px = -93.2 + rnd() * 35.6, py = 0.5 + rnd() * 8.0, pz = -51.2 + rnd() * 22.4;
    dpos[i * 3] = db[i * 3] = px; dpos[i * 3 + 1] = db[i * 3 + 1] = py; dpos[i * 3 + 2] = db[i * 3 + 2] = pz;
    ds[i] = 0.5 + rnd();
  }
  var dgeo = new THREE.BufferGeometry(); dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  var dmat = new THREE.PointsMaterial({ map: shRadialTex(255, 222, 150), color: 0xffdd98, size: 0.34, sizeAttenuation: true, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  var dust = new THREE.Points(dgeo, dmat); dust.frustumCulled = false; dust.renderOrder = 5;
  shAddScene(dust);
  SH_HERO.dust = dust; SH_HERO.dustBase = db; SH_HERO.dustSeed = ds; SH_HERO.dustMat = dmat; SH_HERO.dustN = N;
}

/* 🎬 (?v=199) 히어로 업그레이드 프레임 애니메이션 — 스캔라인·펄스·샹들리에·파티클 */
function shHeroTick(dt) {
  if (!SH_HERO.built) return;
  SH_HERO.t += dt;
  var t = SH_HERO.t, i;
  if (SH_HERO.sheen) {
    var sw = (t * 0.11) % 1;
    SH_HERO.sheen.position.x = -93 + 37 * sw;
    SH_HERO.sheen.material.opacity = 0.42 * Math.sin(Math.PI * sw);
  }
  for (i = 0; i < SH_HERO.scanners.length; i++) {
    var sc = SH_HERO.scanners[i];
    sc.mesh.position.y = 1.34 + 0.20 * Math.sin(t * 1.9 + sc.ph);
  }
  if (SH_HERO.scanners.length) SH_HERO.scanners[0].mesh.material.opacity = 0.55 + 0.28 * Math.sin(t * 3.1);
  if (SH_HERO.pulseEdges) SH_HERO.pulseEdges.opacity = 0.62 + 0.30 * Math.sin(t * 2.4);
  if (SH_HERO.pulseGlow) SH_HERO.pulseGlow.opacity = 0.40 + 0.16 * Math.sin(t * 1.6);
  for (i = 0; i < SH_HERO.cones.length; i++) {
    var cn = SH_HERO.cones[i];
    cn.mat.opacity = 0.50 + 0.16 * Math.sin(t * 0.9 + cn.ph);
    cn.mesh.rotation.y = t * 0.08 + cn.ph;
  }
  if (SH_HERO.chand) SH_HERO.chand.rotation.y = t * 0.14;
  if (SH_HERO.orbMat) SH_HERO.orbMat.opacity = 0.76 + 0.20 * Math.sin(t * 2.2);
  /* 골드 더스트 — 국내상품관 단독 렌더 중일 때만 위치 갱신 */
  if (SH_ISO.on && SH_HERO.dust) {
    var arr = SH_HERO.dust.geometry.attributes.position.array, db2 = SH_HERO.dustBase, sd = SH_HERO.dustSeed, N = SH_HERO.dustN;
    for (i = 0; i < N; i++) {
      var k = i * 3, sp = 0.18 + sd[i] * 0.22;
      arr[k] = db2[k] + Math.sin(t * 0.32 * sd[i] + i * 0.7) * 0.45;
      arr[k + 1] = 0.45 + ((db2[k + 1] - 0.45 + t * sp) % 8.1);
      arr[k + 2] = db2[k + 2] + Math.cos(t * 0.27 * sd[i] + i * 1.3) * 0.45;
    }
    SH_HERO.dust.geometry.attributes.position.needsUpdate = true;
    SH_HERO.dustMat.opacity = 0.52 + 0.20 * Math.sin(t * 1.5);
  }
}

/* 1층 중앙홀 서벽의 3F 전용 엘리베이터 문 (회장님 PIN 게이트) */
function shBuildLift3F() {
  var M = SH.M, H = SH_HALL;
  var ez = -47.4, ex = -93.68;
  var g = new THREE.Group(); g.position.set(ex, 0, ez); g.rotation.y = Math.PI / 2; shAddScene(g);
  var frameM = M.goldDark;
  [[-0.95, 0, 0.24, 3.5, 0.3], [0.95, 0, 0.24, 3.5, 0.3]].forEach(function (p) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(p[2], p[3], p[4]), frameM); m.position.set(p[0], p[3] / 2, 0.06); g.add(m);
  });
  var top = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.28, 0.34), frameM); top.position.set(0, 3.62, 0.06); g.add(top);
  var doorTex = shCanvasTex(512, 512, function (c, cw, ch) {
    var gr = c.createLinearGradient(0, 0, cw, ch);
    gr.addColorStop(0, '#0f2238'); gr.addColorStop(0.5, '#1d3c5c'); gr.addColorStop(1, '#0c1a2c');
    c.fillStyle = gr; c.fillRect(0, 0, cw, ch);
    c.strokeStyle = '#c9a227'; c.lineWidth = 8; c.strokeRect(10, 10, cw - 20, ch - 20);
    c.fillStyle = '#ffe9b0'; c.textAlign = 'center'; c.textBaseline = 'middle';
    var dMax = Math.floor(cw * 0.86);
    shFitText(c, '3F', cw / 2, 170, 84, dMax, 900, 'center');
    c.fillStyle = '#9fd8ff'; shFitText(c, '주식 변곡 연구실', cw / 2, 278, 54, dMax, 800, 'center');
    c.fillStyle = '#c9a227'; shFitText(c, 'STOCK INFLECTION LAB', cw / 2, 356, 36, dMax, 700, 'center');
    c.fillStyle = '#ff9d8a'; shFitText(c, '🔒 회장님 전용 · PIN', cw / 2, 440, 32, dMax, 800, 'center');
  });
  var door = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 3.3), shBasic({ map: doorTex }));
  door.position.set(0, 1.72, 0.12); g.add(door);
  door.userData.hit = { kind: 'stock', act: 'lab3f' };
  state.pickable.push(door); SH.pickables.push(door);
  var signTex = shTextTex([{ t: '🛗 3F 주식 변곡 연구실 · 회장님 전용 (PIN)', px: 46, c: '#ffe9b0' }],
    { W: 1024, H: 110, bg: '#0a1526' });
  var sg = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.3), shBasic({ map: signTex })); sg.position.set(0, 4.02, 0.1); g.add(sg);
  SH.nearPts.push({ x: ex + 0.6, z: ez, r: 3.4, text: '🛗 국내상품관 3F 변곡 연구실 · 회장님 전용', hit: { kind: 'stock', act: 'lab3f' } });
  shLayerDeep(g);   /* 🎬 (?v=199) */
}

/* ── 국내상품관 테마 날개 (해외주식=남쪽 / 국내주식=북쪽) ──────────────── */
function shBuildWing(key) {
  var M = SH.M, W = SH_WINGS[key];
  var reg = null, regs = (SH.data && SH.data.regions) || [];
  for (var i = 0; i < regs.length; i++) if (regs[i].id === W.region) reg = regs[i];
  if (!reg) return;

  var ix0 = W.x0 + 0.25, ix1 = W.x1 - 0.25;            /* 실내 x -93.75 ~ -57.25 */
  var iz0 = W.zi0, iz1 = W.zi1;
  var cx = (ix0 + ix1) / 2;                            /* -75.5 */
  var L = iz1 - iz0;

  /* 바닥: 테마 거리(대리석) + 방(다크 카펫) — wing 전체 대리석 깔고 방 위에 카펫 덧댄다 */
  var fTex = M.marble.clone(); fTex.needsUpdate = true; fTex.repeat.set(4, 8);
  var fl = shPlane(ix1 - ix0, L, cx, 0.02, (iz0 + iz1) / 2, 0, shBasic({ map: fTex })); fl.rotation.x = -Math.PI / 2;
  /* 거리 런웨이 */
  var runner = shBasic({ color: 0x1c2d4c });
  var rr = shPlane(W.aisleIn1 - W.aisleIn0 - 1.2, L - 1.2, cx, 0.035, (iz0 + iz1) / 2, 0, runner); rr.rotation.x = -Math.PI / 2;
  [W.aisleIn0 + 0.45, W.aisleIn1 - 0.45].forEach(function (rx) {
    var b = shPlane(0.1, L - 1.2, rx, 0.045, (iz0 + iz1) / 2, 0, M.gold); b.rotation.x = -Math.PI / 2;
  });

  /* 천장: 거리(4.8) + 방(4.2) */
  var aC = shPlane(W.aisleIn1 - W.aisleIn0 + 0.5, L, cx, W.aisleH, (iz0 + iz1) / 2, 0, shBasic({ map: M.aisleCeil }));
  aC.rotation.x = Math.PI / 2;

  /* 외곽 벽 (서 x=-94 · 동 x=-57 · 끝벽) */
  var wallMat = shBasic({ map: M.wingWall });
  var wallH = W.wallH;
  shBox(0.5, wallH, L + 0.5, W.x0, wallH / 2, (iz0 + iz1) / 2, wallMat);
  shBox(0.5, wallH, L + 0.5, W.x1, wallH / 2, (iz0 + iz1) / 2, wallMat);
  shBox(ix1 - ix0 + 1.0, wallH, 0.5, cx, wallH / 2, W.endWall, wallMat);
  shSolid(W.x0, (iz0 + iz1) / 2, 0.25, (L + 0.5) / 2);
  shSolid(W.x1, (iz0 + iz1) / 2, 0.25, (L + 0.5) / 2);
  shSolid(cx, W.endWall, (ix1 - ix0 + 1.0) / 2, 0.25);

  /* 방 칸막이 (parts) — 좌/우 방 사이 벽 */
  var pMat = shBasic({ color: 0x9ea9bd });
  W.parts.forEach(function (pt) {
    var pc = (pt[0] + pt[1]) / 2, pd = pt[1] - pt[0];
    [-86.5, -64.5].forEach(function (sx) {
      shBox(15.0, W.roomH, pd, sx, W.roomH / 2, pc, pMat);
      shSolid(sx, pc, 7.5, pd / 2);
    });
  });

  /* 테마 거리 양쪽 벽 (출입문 3개씩) — x=-79, x=-72 */
  /* ⚠️ (?v=198) 국내주식(북쪽) 날개는 bands 가 내림차순이라 예전 스팬 계산이 뒤집혀
     출입문 3개가 통짜 벽으로 막혔다(회장님 제보 "각방이 표시만 되어 있고 문이 막혀 있어").
     → 문 위치를 오름차순으로 정렬해 좌·우 벽과 문 구간(3.4m × 3.2m)을 정확히 나눈다. */
  var bandCenters = W.bands.map(function (b) { return (b[0] + b[1]) / 2; }).sort(function (a, b) { return a - b; });
  var doorW = 3.4, doorH = 3.2;
  [W.aisleX0, W.aisleX1].forEach(function (ax) {
    var spans = [], cur = iz0;
    bandCenters.forEach(function (zc) {
      spans.push([cur, zc - doorW / 2]); cur = zc + doorW / 2;
    });
    spans.push([cur, iz1]);
    spans.forEach(function (sp) {
      var len = sp[1] - sp[0]; if (len < 0.05) return;
      var mc = (sp[0] + sp[1]) / 2;
      shBox(0.5, W.aisleH, len, ax, W.aisleH / 2, mc, pMat);
      shSolid(ax, mc, 0.25, len / 2);
    });
    bandCenters.forEach(function (zc) {
      shBox(0.5, W.aisleH - doorH, doorW, ax, doorH + (W.aisleH - doorH) / 2, zc, pMat);
    });
  });

  /* 테마방 6개: 0~2 = 서쪽(문 x=-79 동쪽 면), 3~5 = 동쪽(문 x=-72 서쪽 면) */
  var themes = reg.themes || [];
  for (var ti = 0; ti < 6; ti++) {
    var band = ti % 3;
    var west = ti < 3;
    var z0 = W.bands[band][0], z1 = W.bands[band][1];
    var zc = (z0 + z1) / 2;
    var rx0 = west ? ix0 : -71.75, rx1 = west ? -79.25 : ix1;
    var rcx = (rx0 + rx1) / 2;
    var th = themes[ti] || null;
    var accent = (th && th.color) || '#c9a227';

    /* 방 천장 */
    var rc = shPlane(rx1 - rx0, z1 - z0, rcx, W.roomH, zc, 0, shBasic({ map: M.roomCeil }));
    rc.rotation.x = Math.PI / 2;
    /* 방 바닥 카펫 */
    var rtxt = M.roomFloor.clone(); rtxt.needsUpdate = true; rtxt.repeat.set(4, 3);
    var rf = shPlane(rx1 - rx0, z1 - z0, rcx, 0.03, zc, 0, shBasic({ map: rtxt }));
    rf.rotation.x = -Math.PI / 2;
    /* 방 벽 마감(바깥·칸막이 벽 안쪽 면 위에 얇은 판) */
    var roomWallMat = shBasic({ map: M.roomWall });
    /* 방 문 쪽 벽(거리와 마주보는 벽) 안쪽 면 — 서쪽 방은 x=-79.25(법선 -x), 동쪽 방은 x=-71.75(법선 +x).
       ⚠️ (?v=198) 문 개구부(폭 doorW · 높이 doorH)를 뚫어 좌·우·상단 3조각으로 나눈다 —
       예전에는 통짜 평면이라 거리에서 아치 안쪽이 불투명 벽으로 막혀 보였다(회장님 제보). */
    var rxFace = west ? -Math.PI / 2 : Math.PI / 2;
    var rxWallX = west ? -79.27 : -71.73;
    var rDoorHalf = doorW / 2;
    var rLeftLen = (zc - rDoorHalf) - z0, rRightLen = z1 - (zc + rDoorHalf);
    if (rLeftLen > 0.02) shPlane(rLeftLen, W.roomH, rxWallX, W.roomH / 2, (z0 + (zc - rDoorHalf)) / 2, rxFace, roomWallMat);
    if (rRightLen > 0.02) shPlane(rRightLen, W.roomH, rxWallX, W.roomH / 2, ((zc + rDoorHalf) + z1) / 2, rxFace, roomWallMat);
    if (W.roomH - doorH > 0.02) shPlane(doorW, W.roomH - doorH, rxWallX, doorH + (W.roomH - doorH) / 2, zc, rxFace, roomWallMat);
    /* 안쪽(외벽) 벽면 */
    var outerX = west ? ix0 : ix1;
    shPlane(z1 - z0, W.roomH, outerX + (west ? 0.02 : -0.02), W.roomH / 2, zc, west ? Math.PI / 2 : -Math.PI / 2, roomWallMat);
    /* 북·남 벽면 */
    shPlane(rx1 - rx0, W.roomH, rcx, W.roomH / 2, z0 + 0.02, 0, roomWallMat);
    shPlane(rx1 - rx0, W.roomH, rcx, W.roomH / 2, z1 - 0.02, Math.PI, roomWallMat);
    /* 방 이름 표지(문 위, 거리 쪽) */
    if (th) {
      var signT = shCanvasTex(768, 190, function (c, cw, ch) {
        c.fillStyle = '#0b1526'; c.fillRect(0, 0, cw, ch);
        c.fillStyle = accent; c.fillRect(0, 0, cw, 12); c.fillRect(0, ch - 12, cw, 12);
        c.strokeStyle = '#c9a227'; c.lineWidth = 5; c.strokeRect(3, 3, cw - 6, ch - 6);
        c.textAlign = 'center'; c.textBaseline = 'middle';
        var rMax = Math.floor(cw * 0.86);
        c.fillStyle = '#ffe9b0'; shFitText(c, th.emoji + ' ' + th.name, cw / 2, 78, 74, rMax, 900, 'center');
        c.fillStyle = '#9fd8ff'; shFitText(c, th.en + ' · ' + (th.stocks || []).length + '종목 × 5판넬', cw / 2, 146, 34, rMax, 700, 'center');
      });
      var sgn = shPlane(4.6, 1.14, (west ? W.aisleX0 : W.aisleX1) + (west ? 0.27 : -0.27), doorH + 0.95, zc, west ? Math.PI / 2 : -Math.PI / 2,
        shBasic({ map: signT, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      void sgn;
      /* 문 아치(금장) */
      var archT = shCanvasTex(512, 460, function (c, cw, ch) {
        c.clearRect(0, 0, cw, ch);
        c.strokeStyle = '#d8b244'; c.lineWidth = 22;
        c.beginPath(); c.moveTo(34, ch); c.lineTo(34, 220); c.quadraticCurveTo(cw / 2, -20, cw - 34, 220); c.lineTo(cw - 34, ch); c.stroke();
        c.strokeStyle = 'rgba(255,232,170,.55)'; c.lineWidth = 5;
        c.beginPath(); c.moveTo(56, ch); c.lineTo(56, 224); c.quadraticCurveTo(cw / 2, 6, cw - 56, 224); c.lineTo(cw - 56, ch); c.stroke();
      });
      shPlane(doorW + 1.4, (doorW + 1.4) * 460 / 512 * 0.86, (west ? W.aisleX0 : W.aisleX1) + (west ? 0.28 : -0.28), 1.72, zc, west ? Math.PI / 2 : -Math.PI / 2,
        shBasic({ map: archT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    }

    /* 종목 부스 3슬롯: 0=외벽 / 1=북벽(z0) / 2=남벽(z1) */
    var slots = [
      { px: outerX, pz: zc, nx: west ? 1 : -1, nz: 0 },
      { px: rcx, pz: z0, nx: 0, nz: 1 },
      { px: rcx, pz: z1, nx: 0, nz: -1 }
    ];
    if (th) {
      var stocks = th.stocks || [];
      for (var si = 0; si < stocks.length && si < 3; si++) {
        shBuildBooth(th, stocks[si], slots[si], reg, ti, si, { x0: rx0, x1: rx1, z0: z0, z1: z1 });
      }
    }
    SH.themeRooms.push({ wing: key, region: W.region, ti: ti, theme: th, band: band, west: west, zc: zc, cx: rcx, x0: rx0, x1: rx1, z0: z0, z1: z1 });
    void accent;
  }

  /* 거리 끝 확장 대기 슬롯 안내판 */
  var expTxt = W.region === 'global'
    ? (reg.expansion && reg.expansion.length ? reg.expansion.join(' · ') : '일본 · 유럽 · 중국')
    : '추가 테마 · 종목';
  var exTex = shCanvasTex(1024, 512, function (c, cw, ch) {
    c.fillStyle = '#0d1829'; c.fillRect(0, 0, cw, ch);
    c.strokeStyle = '#c9a227'; c.lineWidth = 8; c.setLineDash([26, 16]); c.strokeRect(14, 14, cw - 28, ch - 28); c.setLineDash([]);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    var eMax = Math.floor(cw * 0.86);
    c.fillStyle = '#ffe9b0'; shFitText(c, '🌏 확장 대기 슬롯', cw / 2, 110, 72, eMax, 900, 'center');
    c.fillStyle = '#9fd8ff'; shFitText(c, expTxt, cw / 2, 232, 58, eMax, 800, 'center');
    c.fillStyle = '#7f9cc0';
    shFitText(c, '앞으로 테마방·국가를 stocks_hall.json 에 추가하면', cw / 2, 334, 36, eMax, 700, 'center');
    shFitText(c, '별도 코드 수정 없이 자동으로 열리는 자리입니다', cw / 2, 392, 36, eMax, 700, 'center');
    c.fillStyle = '#c9a227'; shFitText(c, '참고용 정보 · 투자 권유 아님', cw / 2, 460, 32, eMax, 700, 'center');
  });
  shPlane(6.6, 3.3, cx, 2.15, W.endFace + (W.dir > 0 ? -0.03 : 0.03), W.dir > 0 ? Math.PI : 0,
    shBasic({ map: exTex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  shBox(6.9, 3.6, 0.12, cx, 2.15, W.endFace + (W.dir > 0 ? 0.04 : -0.04), M.dark);

  /* 입구 아치(중앙홀 벽) 골드 몰딩 — 홀 쪽면·거리 쪽면 두 장 */
  (function () {
    var archM = shCanvasTex(768, 640, function (c, cw, ch) {
      c.clearRect(0, 0, cw, ch);
      c.strokeStyle = '#d8b244'; c.lineWidth = 26;
      c.beginPath(); c.moveTo(40, ch); c.lineTo(40, 300); c.quadraticCurveTo(cw / 2, -40, cw - 40, 300); c.lineTo(cw - 40, ch); c.stroke();
      c.strokeStyle = 'rgba(255,232,170,.55)'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(70, ch); c.lineTo(70, 305); c.quadraticCurveTo(cw / 2, 6, cw - 70, 305); c.lineTo(cw - 70, ch); c.stroke();
    });
    var mat = function () { return shBasic({ map: archM, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); };
    var isSouth = W.region === 'global';
    /* 홀 쪽 면: 남벽은 z=-28.32(법선 -z · rotY π) / 북벽은 z=-51.68(법선 +z · rotY 0) */
    shPlane(7.4, 6.15, cx, 3.08, isSouth ? -28.31 : -51.69, isSouth ? Math.PI : 0, mat());
    /* 거리 쪽 면: 남벽은 z=-27.69(법선 +z · rotY 0) / 북벽은 z=-52.31(법선 -z · rotY π) */
    shPlane(7.4, 6.15, cx, 3.08, isSouth ? -27.69 : -52.31, isSouth ? 0 : Math.PI, mat());
  })();

  void SH.themeRooms.length;
}

/* ── 종목 판넬 5개 + 간판 ─────────────────────────────────────────────── */
var SH_PW = 1.62, SH_PH = 1.215, SH_PGAP = 0.16, SH_PY = 2.02, SH_SIGN_Y = 3.16;

function shStockPlaceholderTex(s, th) {
  return shCanvasTex(320, 240, function (c, W, H) {
    c.fillStyle = '#0a1424'; c.fillRect(0, 0, W, H);
    c.fillStyle = (th && th.color) || '#c9a227'; c.fillRect(0, 0, W, 14); c.fillRect(0, H - 10, W, 10);
    c.strokeStyle = 'rgba(201,162,39,.6)'; c.lineWidth = 3; c.strokeRect(4, 4, W - 8, H - 8);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    var pMax = Math.floor(W * 0.86);
    c.fillStyle = '#ffe9b0'; shFitText(c, s.name, W / 2, 78, 30, pMax, 900, 'center');
    c.fillStyle = '#9fd8ff'; shFitText(c, s.ticker + ' · ' + s.exchange, W / 2, 122, 22, pMax, 800, 'center');
    c.fillStyle = '#c8d2e0'; shFitText(c, shPrice(s) + '  ' + shPct(s.changePct, 1), W / 2, 158, 20, pMax, 700, 'center');
    c.fillStyle = '#7f9cc0';
    shFitText(c, '다가가면 시세·차트 표시', W / 2, 196, 16, pMax, 700, 'center');
    shFitText(c, s.asof + ' 종가 · Yahoo Finance', W / 2, 218, 16, pMax, 700, 'center');
  });
}

function shBuildBooth(th, s, slot, reg, ti, si, room) {
  var n = { x: slot.nx, z: slot.nz };
  var tan = { x: n.z, z: -n.x };
  var rotY = Math.atan2(n.x, n.z);
  var step = SH_PW + SH_PGAP;
  var rec = { id: s.id, stock: s, theme: th, region: reg.id, ti: ti, si: si, room: room || null,
    cx: slot.px + n.x * 0.1, cz: slot.pz + n.z * 0.1, nx: n.x, nz: n.z, rotY: rotY,
    panels: [], active: false, ph: null };
  /* placeholder 텍스처(작게) */
  var phTex = shStockPlaceholderTex(s, th);
  rec.ph = phTex;
  var phMat = shBasic({ map: phTex, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  for (var i = 0; i < 5; i++) {
    var off = (i - 2) * step;
    var px = slot.px + n.x * 0.11 + tan.x * off;
    var pz = slot.pz + n.z * 0.11 + tan.z * off;
    var mat = phMat.clone();
    mat.polygonOffset = true; mat.polygonOffsetFactor = -1; mat.polygonOffsetUnits = -1;
    var mesh = shPlane(SH_PW, SH_PH, px, SH_PY, pz, rotY, mat);
    mesh.userData.hit = { kind: 'stock', act: 'panel', sid: s.id, slot: i };
    state.pickable.push(mesh); SH.pickables.push(mesh);
    rec.panels.push(mesh);
  }
  /* 종목 간판 — 🧭 (?v=197) 종목코드와 거래소 표기가 붙던 문제 수정:
     왼쪽(테마 이모지 + 종목명 + 종목코드)은 최대 48%, 오른쪽(거래소·시세)은 최대 38%로 따로 재고
     사이에 빈 여백을 남긴다. 넘치면 가로로 찌그러뜨리지 않고 글자 크기를 줄이며,
     오른쪽은 구분자 '·' 로 시작해 「009540   · KRX · ₩273,500」처럼 또렷하게 떨어진다. */
  var signTex = shCanvasTex(1024, 96, function (c, W, H) {
    c.fillStyle = '#0b1526'; c.fillRect(0, 0, W, H);
    c.fillStyle = (th && th.color) || '#c9a227'; c.fillRect(0, 0, 10, H); c.fillRect(W - 10, 0, 10, H);
    c.textBaseline = 'middle';
    var sLeft = (th ? th.emoji + ' ' : '') + s.name + '   ' + s.ticker;
    var sRight = '· ' + s.exchange + ' · ' + shPrice(s) + ' ' + shPct(s.changePct, 1) + ' · ' + s.asof + ' 종가';
    var mxL = W * 0.48, mxR = W * 0.38, gapMin = W * 0.04;
    c.textAlign = 'left';
    c.fillStyle = '#ffe9b0';
    c.font = shFont(shFitPx(c, sLeft, 46, mxL, 900), 900);
    var wL = Math.min(c.measureText(sLeft).width, mxL);
    c.fillText(sLeft, 30, H / 2 + 2, mxL);
    c.textAlign = 'right';
    c.fillStyle = '#9fd8ff';
    /* 남는 오른쪽 폭 = W - 26(오른끝) - (30 + wL + gapMin) */
    var roomR = Math.min(mxR, W - 26 - (30 + wL + gapMin));
    c.font = shFont(shFitPx(c, sRight, 32, roomR, 800), 800);
    c.fillText(sRight, W - 26, H / 2 + 2, roomR);
  });
  var sign = shPlane(8.6, 0.62, slot.px + n.x * 0.09 + 0, SH_SIGN_Y, slot.pz + n.z * 0.09, rotY,
    shBasic({ map: signTex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  sign.userData.hit = { kind: 'stock', act: 'stock', sid: s.id };
  state.pickable.push(sign); SH.pickables.push(sign);
  rec.sign = sign;
  SH.panels[s.id] = rec;
  SH.stocks[s.id] = s;
  SH.stockList.push(rec);
}

/* ── 판넬 상세 텍스처 (512×384) ───────────────────────────────────────── */
function shDrawPanel(s, th, idx, W, H) {
  return shCanvasTex(W, H, function (c) {
    var accent = (th && th.color) || '#c9a227';
    var ins = shInsight(s);
    var pad = 22;
    /* 배경 */
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0d1a2e'); g.addColorStop(1, '#070f1c');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = accent; c.fillRect(0, 0, W, 8);
    c.strokeStyle = 'rgba(201,162,39,.55)'; c.lineWidth = 3; c.strokeRect(5, 5, W - 10, H - 10);
    /* 헤더 */
    c.textBaseline = 'middle'; c.textAlign = 'left';
    c.fillStyle = accent; c.font = shFont(26, 900);
    var headTxt = ['① 개요 · 시세', '② 핵심 실적 · 주요 뉴스', '③ 차트 · 장기 추세 참고', '④ 투자 포인트 · 리스크', '⑤ 관련 쇼츠 · 외부 정보'][idx];
    shFitText(c, headTxt, pad, 34, 26, W * 0.54, 900, 'left');
    c.fillStyle = '#7f9cc0';
    shFitText(c, s.ticker + ' · ' + s.asof + ' 종가', W - pad, 34, 20, W * 0.38, 700, 'right');
    c.fillStyle = 'rgba(201,162,39,.4)'; c.fillRect(pad, 54, W - pad * 2, 2);

    if (idx === 0) {
      /* ① 개요·시세 */
      c.textAlign = 'left';
      c.fillStyle = '#ffe9b0'; c.font = shFont(40, 900);
      c.fillText(s.name + '  ' + s.ticker, pad, 94, W - pad * 2);
      c.fillStyle = '#9fd8ff'; c.font = shFont(22, 700);
      c.fillText(s.en + ' · ' + s.exchange + ' · ' + s.currency, pad, 130, W - pad * 2);
      c.fillStyle = '#ffffff';
      shFitText(c, shPrice(s), pad, 186, 60, (W - pad * 2) * 0.62, 900, 'left');
      c.fillStyle = shChgColor(s.changePct);
      var arrow = s.changePct > 0 ? '▲' : (s.changePct < 0 ? '▼' : '·');
      shFitText(c, arrow + ' ' + shNum(s.change, s.decimals || 0) + '  (' + shPct(s.changePct) + ')', pad, 232, 30, W - pad * 2, 800, 'left');
      /* 52주 범위 바 */
      var bx = pad, bw = W - pad * 2, by = 272;
      c.fillStyle = '#22304a'; shRr(c, bx, by, bw, 12, 6); c.fill();
      if (s.pos52 != null) {
        c.fillStyle = accent; shRr(c, bx, by, Math.max(8, bw * shClamp(s.pos52, 0, 100) / 100), 12, 6); c.fill();
        var mx = bx + bw * shClamp(s.pos52, 0, 100) / 100;
        c.fillStyle = '#fff'; c.beginPath(); c.arc(mx, by + 6, 9, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = '#9fb2cc';
      shFitText(c, '52주 최저 ' + shNum(s.low52, s.decimals || 0), bx, by + 30, 20, bw * 0.46, 700, 'left');
      shFitText(c, '52주 최고 ' + shNum(s.high52, s.decimals || 0), bx + bw, by + 30, 20, bw * 0.46, 700, 'right');
      c.textAlign = 'left';
      c.fillStyle = '#c8d2e0'; c.font = shFont(22, 700);
      var r1 = [['시총', ins.mcap], ['PER', ins.pe], ['배당', ins.dy]];
      var colW = (W - pad * 2) / 3;
      for (var k = 0; k < 3; k++) {
        c.fillStyle = '#7f9cc0'; shFitText(c, r1[k][0], pad + k * colW, 326, 18, colW - 10, 700, 'left');
        c.fillStyle = '#ffffff'; shFitText(c, r1[k][1], pad + k * colW, 350, 24, colW - 10, 800, 'left');
      }
      c.fillStyle = '#7f9cc0';
      shFitText(c, '거래량 ' + shVol(s.volume) + ' · 52주 위치 ' + (s.pos52 != null ? s.pos52 + '%' : '—') + ' · 출처 Yahoo Finance · 참고용 정보', pad, H - 22, 16, W * 0.86, 700, 'left');
    } else if (idx === 1) {
      /* ② 핵심 실적·뉴스 */
      c.textAlign = 'left';
      c.fillStyle = '#ffe9b0'; c.font = shFont(28, 900);
      c.fillText(s.name + ' · 최근 분기 ' + (ins.q ? (ins.q.cal || ins.q.label) : '—') + ' (' + ((ins.q && ins.q.period) || '—') + ')', pad, 88, W - pad * 2);
      c.fillStyle = '#c8d2e0';
      shFitText(c, 'EPS ' + ins.epsTxt + '  (예상 ' + ins.estTxt + ' · ' + ins.surpTxt + ')', pad, 126, 24, W - pad * 2, 800, 'left');
      c.fillText('매출 ' + ins.revQ + ' · 순익 ' + ins.niQ + ' (이익률 ' + ins.marginQ + ')', pad, 160, W - pad * 2);
      c.fillStyle = '#9fd8ff'; c.font = shFont(21, 700);
      c.fillText('TTM 매출 ' + ins.ttmRev + ' · 성장 ' + ins.ttmGrowth + ' · ROE ' + ins.roe, pad, 194, W - pad * 2);
      c.fillStyle = 'rgba(201,162,39,.4)'; c.fillRect(pad, 216, W - pad * 2, 2);
      c.fillStyle = accent; c.font = shFont(24, 900); c.fillText('주요 뉴스 헤드라인', pad, 244);
      c.font = shFont(20, 700); c.fillStyle = '#e6edf7';
      var y = 276;
      if (!s.news || !s.news.length) {
        c.fillStyle = '#7f9cc0'; shFitText(c, '최근 공개 헤드라인 없음 — Yahoo Finance RSS 기준', pad, y, 20, W - pad * 2, 700, 'left');
      } else {
        for (var i = 0; i < Math.min(2, s.news.length); i++) {
          var ln = shWrap(c, '• ' + s.news[i].title + ' (' + s.news[i].date + ')', W - pad * 2, 2);
          for (var j = 0; j < ln.length; j++) { c.fillText(ln[j], pad, y); y += 26; }
          y += 4;
        }
      }
      c.fillStyle = '#7f9cc0';
      shFitText(c, '실적·뉴스: Yahoo Finance 공개 데이터 자동 수집 · 참고용 정보', pad, H - 22, 16, W * 0.86, 700, 'left');
    } else if (idx === 2) {
      /* ③ 차트·장기 추세 */
      var cx0 = pad + 44, cx1 = W - pad - 12, cy0 = 76, cy1 = 214;
      c.fillStyle = '#0a1626'; c.fillRect(cx0, cy0, cx1 - cx0, cy1 - cy0);
      c.strokeStyle = 'rgba(120,160,210,.22)'; c.lineWidth = 1;
      for (var gx = 0; gx < 4; gx++) { c.beginPath(); c.moveTo(cx0, cy0 + (cy1 - cy0) * gx / 3); c.lineTo(cx1, cy0 + (cy1 - cy0) * gx / 3); c.stroke(); }
      var cl = s.closes || [];
      if (cl.length > 4) {
        var mn = Infinity, mx = -Infinity, i;
        for (i = 0; i < cl.length; i++) { if (cl[i] < mn) mn = cl[i]; if (cl[i] > mx) mx = cl[i]; }
        if (mx === mn) mx = mn + 1;
        var X = function (i2) { return cx0 + (cx1 - cx0) * i2 / (cl.length - 1); };
        var Y = function (v) { return cy1 - (cy1 - cy0) * (v - mn) / (mx - mn); };
        /* SMA60 / SMA200 */
        function drawSma(nn, col, w) {
          if (cl.length < nn) return;
          var sum = 0; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); var started = false;
          for (var q = 0; q < cl.length; q++) {
            sum += cl[q]; if (q >= nn) sum -= cl[q - nn];
            if (q >= nn - 1) { var v = sum / nn; if (!started) { c.moveTo(X(q), Y(v)); started = true; } else c.lineTo(X(q), Y(v)); }
          }
          c.stroke();
        }
        drawSma(60, '#ffd24a', 2.2);
        drawSma(200, '#ff7ad9', 2.2);
        /* 종가 선 */
        c.strokeStyle = '#7fe3ff'; c.lineWidth = 2.6; c.beginPath();
        for (i = 0; i < cl.length; i++) { if (i === 0) c.moveTo(X(i), Y(cl[i])); else c.lineTo(X(i), Y(cl[i])); }
        c.stroke();
        c.fillStyle = '#9fb2cc'; c.font = shFont(16, 700); c.textAlign = 'right';
        c.fillText(shNum(mx, 0), cx0 - 6, cy0 + 8); c.fillText(shNum(mn, 0), cx0 - 6, cy1 - 4);
        c.textAlign = 'left'; c.fillStyle = '#9fb2cc';
        c.fillText((s.closeStart || '').slice(2) + ' ~ ' + (s.asof || '').slice(2) + ' · 일별 종가', cx0, cy1 + 16);
        c.fillStyle = '#ffd24a'; c.fillText('━ 60일선', cx0 + 190, cy1 + 16);
        c.fillStyle = '#ff7ad9'; c.fillText('━ 200일선', cx0 + 285, cy1 + 16);
      }
      c.fillStyle = '#e6edf7';
      var yy = 258;
      shFitText(c, '현재가 대비 — 20일선 ' + shPct(ins.vs20, 1) + ' · 60일선 ' + shPct(ins.vs60, 1), pad, yy, 21, W - pad * 2, 800, 'left');
      shFitText(c, '120일선 ' + shPct(ins.vs120, 1) + ' · 200일선 ' + shPct(ins.vs200, 1) + ' · 52주 고점 ' + shPct(ins.dd52, 1), pad, yy + 28, 21, W - pad * 2, 800, 'left');
      c.fillStyle = '#9fd8ff';
      shFitText(c, '최근 1개월 ' + shPct(ins.ret1m, 1) + ' · 3개월 ' + shPct(ins.ret3m, 1) + ' · 1년 ' + shPct(ins.ret1y, 1), pad, yy + 58, 20, W - pad * 2, 700, 'left');
      shFitText(c, '연간 변동성(일별 수익률 기준) ' + (ins.vol1y != null ? ins.vol1y + '%' : '—'), pad, yy + 86, 20, W - pad * 2, 700, 'left');
      c.fillStyle = '#7f9cc0';
      shFitText(c, '추세 참고용 — 매매 신호·권유 아님 · Yahoo Finance 일별 종가', pad, H - 22, 16, W * 0.86, 700, 'left');
    } else if (idx === 3) {
      /* ④ 투자 포인트·리스크 */
      c.textAlign = 'left';
      c.fillStyle = '#7df0b0'; c.font = shFont(26, 900);
      c.fillText('＋ 투자 포인트', pad, 88);
      c.fillStyle = '#e6edf7'; c.font = shFont(21, 700);
      var y2 = 118;
      (s.points || []).forEach(function (pt) {
        var ln = shWrap(c, '• ' + pt, W - pad * 2, 2);
        ln.forEach(function (l) { c.fillText(l, pad, y2); y2 += 26; });
        y2 += 6;
      });
      c.fillStyle = '#9fd8ff'; c.font = shFont(18, 700);
      var auto = [];
      if (ins.vs200 != null) auto.push('200일선 ' + (ins.vs200 >= 0 ? '위' : '아래') + ' (' + shPct(ins.vs200, 1) + ')');
      if (ins.dd52 != null) auto.push('52주 고점 대비 ' + shPct(ins.dd52, 1));
      if (ins.dy && ins.dy !== '0.00%') auto.push('배당수익률 ' + ins.dy);
      if (auto.length) { c.fillText('데이터 참고: ' + auto.join(' · '), pad, y2, W - pad * 2); y2 += 28; }
      c.fillStyle = '#ffb15e'; c.font = shFont(26, 900); c.fillText('－ 리스크', pad, y2 + 12); y2 += 44;
      c.fillStyle = '#e6edf7'; c.font = shFont(21, 700);
      (s.risks || []).forEach(function (pt) {
        var ln2 = shWrap(c, '• ' + pt, W - pad * 2, 2);
        ln2.forEach(function (l) { c.fillText(l, pad, y2); y2 += 26; });
        y2 += 6;
      });
      c.fillStyle = '#7f9cc0';
      shFitText(c, '일반적 기업 정보 정리 — 매수·매도 추천 · 투자 권유 아님 (원금 손실 가능)', pad, H - 22, 16, W * 0.86, 700, 'left');
    } else {
      /* ⑤ 관련 쇼츠·외부 정보 링크 */
      c.fillStyle = '#ffe9b0'; shFitText(c, '🎬 관련 쇼츠 준비 중', W / 2, 108, 44, W * 0.86, 900, 'center');
      c.fillStyle = '#9fd8ff';
      shFitText(c, '확정된 공식 정보 링크만 게시합니다', W / 2, 152, 24, W * 0.86, 700, 'center');
      c.textAlign = 'left';
      var yl = 200;
      c.fillStyle = accent; c.font = shFont(24, 900); c.fillText('외부 정보 링크', pad, yl - 18);
      c.font = shFont(24, 800);
      (s.links || []).forEach(function (lk, i) {
        c.fillStyle = '#0f2238'; shRr(c, pad, yl, W - pad * 2, 44, 10); c.fill();
        c.strokeStyle = 'rgba(120,190,255,.5)'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#7fe3ff'; shFitText(c, (i === 0 ? '🌐 ' : '📊 ') + lk.label, pad + 14, yl + 23, 24, W - pad * 2 - 28, 800, 'left');
        yl += 56;
      });
      c.fillStyle = '#7f9cc0';
      shFitText(c, '판넬을 누르면 상세 창이 열립니다 · 외부 링크는 새 창', pad, yl + 26, 18, W * 0.86, 700, 'left');
      shFitText(c, '참고용 정보 · 투자 권유 아님 · 수익 보장 없음', pad, H - 22, 18, W * 0.86, 700, 'left');
    }
    /* 종목명 워터마크(우하단) */
    c.fillStyle = 'rgba(150,180,220,.42)';
    shFitText(c, s.name + ' ' + s.ticker + ' · 독도국제무역 국내상품관', W - pad, 62, 16, W * 0.80, 700, 'right');
  });
}

/* 거리 기반 상세 텍스처 활성화 (가까운 최대 4종목만 — 모바일 GPU 메모리 절약) */
function shUpdateActiveTextures(now) {
  if (!SH.built || !state.avatar || state.floor !== 1) return;
  if (now - SH.checkAt < 350) return;
  SH.checkAt = now;
  var p = state.avatar.position;
  /* 국내상품관 영역 밖이면 활성 텍스처 전부 해제 */
  var near = [];
  for (var i = 0; i < SH.stockList.length; i++) {
    var rec = SH.stockList[i];
    var d = Math.hypot(rec.cx - p.x, rec.cz - p.z);
    if (d < 16) near.push({ rec: rec, d: d });
  }
  near.sort(function (a, b) { return a.d - b.d; });
  var keep = {};
  for (var k = 0; k < near.length && k < 4; k++) keep[near[k].rec.id] = near[k].d;
  /* 해제 */
  for (var id in SH.active) {
    if (!(id in keep)) shDeactivateStock(id);
  }
  /* 활성화 */
  for (var k2 = 0; k2 < near.length && k2 < 4; k2++) {
    var r = near[k2].rec;
    if (!SH.active[r.id] && near[k2].d < 15) shActivateStock(r);
  }
}

function shActivateStock(rec) {
  if (SH.active[rec.id]) return;
  var texs = [];
  for (var i = 0; i < 5; i++) {
    var tex = shDrawPanel(rec.stock, rec.theme, i, 512, 384);
    texs.push(tex);
    rec.panels[i].material.map = tex;
    rec.panels[i].material.needsUpdate = true;
  }
  SH.active[rec.id] = texs;
}

function shDeactivateStock(id) {
  var rec = SH.panels[id], texs = SH.active[id];
  if (!rec || !texs) return;
  for (var i = 0; i < 5; i++) {
    rec.panels[i].material.map = rec.ph;
    rec.panels[i].material.needsUpdate = true;
    try { texs[i].dispose(); } catch (e) {}
  }
  delete SH.active[id];
}

/* ── 상세 모달 (DOM) ──────────────────────────────────────────────────── */
function shEsc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]; }); }

function shInjectDom() {
  if (document.getElementById('sh-modal')) return;
  var st = document.createElement('style');
  st.id = 'sh-style';
  st.textContent = [
    '#sh-modal{z-index:40}',
    '#sh-modal .sh-sheet{max-width:640px;max-height:88vh}',
    '#sh-modal .sh-head{padding-right:40px}',
    '#sh-modal .sh-chip{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:800;letter-spacing:.03em;color:#0a1826;background:linear-gradient(135deg,#e7cd77,#7fe3ff);border-radius:999px;padding:4px 10px}',
    '#sh-modal h2{margin:8px 0 2px;font-size:20px;font-weight:900;letter-spacing:-.2px;color:#16233b}',
    '#sh-modal .sh-sub{margin:0 0 8px;font-size:12px;font-weight:700;color:#5f6f8c}',
    '.sh-big{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}',
    '.sh-price{font-size:30px;font-weight:900;color:#0e1c33}',
    '.sh-chg{font-size:15px;font-weight:900}.sh-up{color:#d63b2f}.sh-dn{color:#1f6fe0}.sh-flat{color:#5f6f8c}',
    '.sh-sec{border:1px solid #e2e7f0;border-radius:14px;padding:11px 13px;margin:9px 0;background:#fff}',
    '.sh-sec h4{margin:0 0 6px;font-size:13px;font-weight:900;color:#22314e}',
    '.sh-kv{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0 2px}',
    '.sh-kv div{background:#f4f7fb;border-radius:10px;padding:6px 8px}',
    '.sh-kv span{display:block;font-size:10.5px;font-weight:700;color:#6b7b99}',
    '.sh-kv b{font-size:13px;font-weight:900;color:#16233b}',
    '.sh-ne{font-size:12px;line-height:1.55;font-weight:600;color:#2c3a55;margin:4px 0 0}',
    '.sh-ne li{margin:2px 0}',
    '.sh-link{display:flex;align-items:center;justify-content:space-between;gap:8px;text-decoration:none;margin:6px 0;padding:9px 12px;border-radius:11px;background:#eef6ff;border:1px solid #cfe4fb;color:#0f4c81;font-size:13px;font-weight:800}',
    '.sh-foot{font-size:11px;line-height:1.5;font-weight:700;color:#7281a0;margin:8px 2px 0}',
    '.sh-more{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 0}',
    '.sh-more button{border:1px solid #cfd8e6;background:#f4f7fb;border-radius:999px;padding:5px 10px;font-size:11.5px;font-weight:800;color:#2c3a55;cursor:pointer}',
    'body.sh-lab-open #top,body.sh-lab-open #fabs,body.sh-lab-open #chat,body.sh-lab-open #near,body.sh-lab-open #hint,body.sh-lab-open #legal-bar,body.sh-lab-open #zones,body.sh-lab-open #stick,body.sh-lab-open #zoom-pill,body.sh-lab-open #tw-floor,body.sh-lab-open #tw-lift-btn,body.sh-lab-open #greet,body.sh-lab-open #dkChips,body.sh-lab-open #dkNear,body.sh-lab-open #btn-dkd,body.sh-lab-open #spb-chip,body.sh-lab-open #caveEnterBtn,body.sh-lab-open #gullSnackBtn,body.sh-lab-open #btn-slash{display:none!important}',
    'body.sh-lab-open #scene{filter:none!important}',
    '#shLabRoot{position:fixed;inset:0;z-index:14;pointer-events:none;font-family:system-ui,"Malgun Gothic","Apple SD Gothic Neo",sans-serif}',
    '#shLabRoot.hidden{display:none}',
    '#shLabTop{position:absolute;left:calc(12px + env(safe-area-inset-left));top:calc(12px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:4px;pointer-events:none}',
    '#shLabTop .shl-chip{align-self:flex-start;font-size:11px;font-weight:900;color:#0a1526;background:linear-gradient(135deg,#ffd24a,#ff9d8a);border-radius:999px;padding:4px 10px}',
    '#shLabTop b{font-size:13px;font-weight:900;color:#eaf1fb;background:rgba(8,16,30,.72);border:1px solid rgba(201,162,39,.4);border-radius:11px;padding:6px 10px}',
    /* 🏛️ (?v=198) 국내상품관 3F 안에서도 본관 3F ↔ 국내상품관 3F ↔ 1F 를 오갈 수 있게 오른쪽 위 3단 단추 */
    '#shLabNav{position:absolute;right:calc(10px + env(safe-area-inset-right));top:calc(10px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:6px;align-items:flex-end;pointer-events:none}',
    '#shLabNav button{pointer-events:auto;border:1px solid rgba(201,162,39,.6);background:rgba(8,16,30,.86);color:#ffe9b0;font-family:inherit;font-size:11.5px;font-weight:900;border-radius:999px;padding:8px 12px;line-height:1.2;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}',
    '#shLabNav button:active{transform:scale(.96)}',
    '#shLabLift{border-color:rgba(120,220,255,.65)!important;color:#d9f4ff!important}',
    '#shLabMain3F{border-color:rgba(255,215,122,.8)!important;color:#fff3c4!important}',
    /* 👁 (?v=201) 1인칭/3인칭 전환 단추 — 우측 열 맨 위(가장 좁은 단추) */
    '#shLabView{min-width:58px;padding:7px 11px!important;font-size:11px!important;border-color:rgba(140,220,180,.7)!important;color:#d8ffe9!important;background:rgba(8,26,22,.86)!important}',
    '#shLabView.on{border-color:rgba(255,215,122,.9)!important;color:#fff3c4!important}',
    '#shLabStick{position:absolute;left:calc(22px + env(safe-area-inset-left));bottom:calc(26px + env(safe-area-inset-bottom));width:116px;height:116px;border-radius:50%;background:rgba(14,24,44,.55);border:2px solid rgba(140,180,230,.4);pointer-events:auto;touch-action:none}',
    '#shLabKnob{position:absolute;left:50%;top:50%;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;background:rgba(201,162,39,.85);box-shadow:0 4px 14px rgba(0,0,0,.45)}',
    '#shLabHint{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(20px + env(safe-area-inset-bottom));font-size:11px;font-weight:800;color:#cfe0f4;background:rgba(8,16,30,.68);border-radius:999px;padding:6px 12px;white-space:nowrap}',
    '#shLabAct{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(64px + env(safe-area-inset-bottom));pointer-events:auto;border:1px solid rgba(201,162,39,.7);background:rgba(14,26,46,.92);color:#ffe9b0;font-size:13px;font-weight:900;border-radius:999px;padding:10px 16px;display:none;cursor:pointer}',
    '#shLabAct.show{display:block}',
    '#shLabToast{position:absolute;left:50%;transform:translateX(-50%);top:calc(104px + env(safe-area-inset-top));font-size:12px;font-weight:800;color:#eaf4ff;background:rgba(8,16,30,.85);border:1px solid rgba(120,220,255,.35);border-radius:999px;padding:7px 14px;opacity:0;transition:opacity .3s ease;white-space:nowrap}',
    '#shLabToast.show{opacity:1}'
  ].join('\n');
  document.head.appendChild(st);

  var m = document.createElement('div');
  m.id = 'sh-modal'; m.className = 'overlay hidden'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
  m.innerHTML = '<div class="sheet small sh-sheet"><button class="x" id="sh-modal-x" aria-label="닫기">✕</button><div id="sh-modal-body"></div></div>';
  document.body.appendChild(m);
  m.addEventListener('click', function (e) { if (e.target === m) shCloseModal(); });
  var xb = document.getElementById('sh-modal-x');
  if (xb) xb.addEventListener('click', shCloseModal);

  var root = document.createElement('div');
  root.id = 'shLabRoot'; root.className = 'hidden';
  root.innerHTML = '<div id="shLabTop"><span class="shl-chip">🔒 회장님 전용 · PIN 인증 기기</span><b>🏛️ 국내상품관 3F · 주식 변곡 연구실</b></div>'
    /* 👁 (?v=201) 우측 단추 열 — 폭 오름차순(맨 위가 제일 작은 단추): 1인칭/3인칭 → ← 본관 3F → 🛗 엘리베이터 → ← 1층 국내상품관으로 */
    + '<div id="shLabNav"><button id="shLabView" type="button" title="1인칭 ↔ 3인칭 시점 전환">3인칭</button><button id="shLabMain3F" type="button">← 본관 3F</button><button id="shLabLift" type="button">🛗 엘리베이터</button><button id="shLabExit" type="button">← 1층 국내상품관으로</button></div>'
    + '<div id="shLabStick"><div id="shLabKnob"></div></div>'
    + '<button id="shLabAct" type="button"></button>'
    + '<div id="shLabHint">화면을 끌어 둘러보기 · 판넬을 누르면 상세 보기 · 앞쪽 문으로 나가기</div>'
    + '<div id="shLabToast"></div>';
  document.body.appendChild(root);
  var ex = document.getElementById('shLabExit');
  if (ex) ex.addEventListener('click', function () { shLabClose(); });
  var vw = document.getElementById('shLabView');
  if (vw) vw.addEventListener('click', function () { shLabViewToggle(); });
  var lf = document.getElementById('shLabLift');
  if (lf) lf.addEventListener('click', function () {
    shLabClose();
    /* 닫은 뒤 공용 초고속 엘리베이터 메뉴를 연다 — 1F · 본관 3F · 국내상품관 3F 어디든 */
    try { if (window.__gallery && window.__gallery.tower && window.__gallery.tower.open) window.__gallery.tower.open(); } catch (eLf) {}
  });
  var m3 = document.getElementById('shLabMain3F');
  if (m3) m3.addEventListener('click', function () {
    shLabClose();
    /* 본관 3F 변곡 연구실로 — 공용 엘리베이터의 3F 와 같은 경로(PIN 게이트·청크 준비 대기 포함) */
    try { if (window.__gallery && window.__gallery.tower && window.__gallery.tower.ride) window.__gallery.tower.ride(3); } catch (eM3) {}
  });
  var act = document.getElementById('shLabAct');
  if (act) act.addEventListener('click', function () { if (SH3.near) shLabTap(SH3.near); });
}

function shOpenModal() { try { showOverlay('sh-modal'); } catch (e) { var m = document.getElementById('sh-modal'); if (m) m.classList.remove('hidden'); } }
function shCloseModal() { try { hideOverlay('sh-modal'); } catch (e) { var m = document.getElementById('sh-modal'); if (m) m.classList.add('hidden'); } }

function shStockModalHtml(s, th) {
  var ins = shInsight(s);
  var cls = s.changePct > 0.0001 ? 'sh-up' : (s.changePct < -0.0001 ? 'sh-dn' : 'sh-flat');
  var arrow = s.changePct > 0 ? '▲' : (s.changePct < 0 ? '▼' : '·');
  var h = '';
  h += '<div class="sh-head"><span class="sh-chip">' + shEsc((th ? th.emoji + ' ' + th.name : '') + ' · ' + (s.market === 'KR' ? '국내주식' : '해외주식')) + '</span>';
  h += '<h2>' + shEsc(s.name) + ' <span style="font-size:14px;color:#5f6f8c">' + shEsc(s.ticker) + ' · ' + shEsc(s.exchange) + '</span></h2>';
  h += '<p class="sh-sub">' + shEsc(s.en) + ' · ' + shEsc(s.currency) + ' · 기준일 ' + shEsc(s.asof) + ' 종가 (Yahoo Finance)</p></div>';
  h += '<div class="sh-big"><span class="sh-price">' + shEsc(shPrice(s)) + '</span><span class="sh-chg ' + cls + '">' + arrow + ' ' + shEsc(shNum(s.change, s.decimals || 0)) + ' (' + shEsc(shPct(s.changePct)) + ')</span></div>';
  h += '<div class="sh-kv"><div><span>시가총액</span><b>' + shEsc(ins.mcap) + '</b></div><div><span>PER</span><b>' + shEsc(ins.pe) + '</b></div><div><span>배당수익률</span><b>' + shEsc(ins.dy) + '</b></div>'
    + '<div><span>52주 최고</span><b>' + shEsc(shNum(s.high52, s.decimals || 0)) + '</b></div><div><span>52주 최저</span><b>' + shEsc(shNum(s.low52, s.decimals || 0)) + '</b></div><div><span>52주 위치</span><b>' + shEsc(s.pos52 != null ? s.pos52 + '%' : '—') + '</b></div></div>';

  h += '<div class="sh-sec"><h4>① 개요 · 사업</h4><p class="sh-ne" style="margin-top:0">' + shEsc(s.biz) + '</p>'
    + '<p class="sh-ne">거래량 ' + shEsc(shVol(s.volume)) + ' · 기준일 ' + shEsc(s.asof) + ' 종가 · 시세는 지연될 수 있음</p></div>';

  h += '<div class="sh-sec"><h4>② 핵심 실적 · 주요 뉴스</h4>'
    + '<p class="sh-ne"><b>최근 분기 ' + shEsc(ins.q ? (ins.q.cal || ins.q.label) : '—') + '</b> (' + shEsc((ins.q && ins.q.period) || '—') + '): EPS ' + shEsc(ins.epsTxt) + ' (예상 ' + shEsc(ins.estTxt) + ' · ' + shEsc(ins.surpTxt) + ') · 매출 ' + shEsc(ins.revQ) + ' · 순익 ' + shEsc(ins.niQ) + ' (이익률 ' + shEsc(ins.marginQ) + ')</p>'
    + '<p class="sh-ne">TTM 매출 ' + shEsc(ins.ttmRev) + ' · 매출 성장 ' + shEsc(ins.ttmGrowth) + ' · 이익률 ' + shEsc(ins.ttmMargin) + ' · ROE ' + shEsc(ins.roe) + '</p>';
  if (s.news && s.news.length) {
    h += '<ul class="sh-ne" style="padding-left:16px;margin-top:6px">';
    s.news.forEach(function (n) {
      h += '<li><a href="' + shEsc(n.link) + '" target="_blank" rel="noopener" style="color:#0f4c81">' + shEsc(n.title) + '</a> <span style="color:#7c8aa5">(' + shEsc(n.date) + ')</span></li>';
    });
    h += '</ul>';
  } else h += '<p class="sh-ne">최근 공개 헤드라인 없음 — Yahoo Finance RSS 기준</p>';
  h += '<p class="sh-ne" style="color:#7c8aa5">실적·헤드라인은 Yahoo Finance 공개 데이터 자동 수집(제3자 보도 포함)입니다.</p></div>';

  h += '<div class="sh-sec"><h4>③ 차트 · 장기 추세 참고</h4>'
    + '<p class="sh-ne">20일선 ' + shEsc(shPct(ins.vs20, 1)) + ' · 60일선 ' + shEsc(shPct(ins.vs60, 1)) + ' · 120일선 ' + shEsc(shPct(ins.vs120, 1)) + ' · 200일선 ' + shEsc(shPct(ins.vs200, 1)) + '</p>'
    + '<p class="sh-ne">52주 고점 대비 ' + shEsc(shPct(ins.dd52, 1)) + ' · 최근 1개월 ' + shEsc(shPct(ins.ret1m, 1)) + ' · 3개월 ' + shEsc(shPct(ins.ret3m, 1)) + ' · 1년 ' + shEsc(shPct(ins.ret1y, 1)) + ' · 변동성 ' + shEsc(ins.vol1y != null ? ins.vol1y + '%' : '—') + '</p>'
    + '<p class="sh-ne" style="color:#7c8aa5">일별 종가 ' + shEsc(s.bars || '') + '거래일(' + shEsc(s.closeStart || '') + '~' + shEsc(s.asof || '') + ') 기준 · 추세 참고용 — 매매 신호·권유 아님</p></div>';

  h += '<div class="sh-sec"><h4>④ 투자 포인트 · 리스크</h4><ul class="sh-ne" style="padding-left:16px;margin-top:0">';
  (s.points || []).forEach(function (p) { h += '<li>＋ ' + shEsc(p) + '</li>'; });
  (s.risks || []).forEach(function (p) { h += '<li style="color:#8a4a16">－ ' + shEsc(p) + '</li>'; });
  h += '</ul><p class="sh-ne" style="color:#7c8aa5">일반적 기업 정보 정리 — 매수·매도 추천 · 투자 권유 아님 (원금 손실 가능)</p></div>';

  h += '<div class="sh-sec"><h4>⑤ 관련 쇼츠 · 외부 정보</h4><p class="sh-ne">🎬 관련 쇼츠 준비 중 — 확정된 공식 정보 링크만 게시합니다.</p>';
  (s.links || []).forEach(function (lk, i) {
    h += '<a class="sh-link" href="' + shEsc(lk.url) + '" target="_blank" rel="noopener"><span>' + (i === 0 ? '🌐 ' : '📊 ') + shEsc(lk.label) + '</span><span>↗</span></a>';
  });
  h += '</div>';
  h += '<p class="sh-foot">※ 참고용 정보 · 투자 권유 아님 · 수익 보장 없음 · 시세 기준일 ' + shEsc(s.asof) + ' 종가 (Yahoo Finance) · 시세는 지연될 수 있습니다.</p>';
  return h;
}

function shOpenStockModal(sid, slot) {
  var s = SH.stocks[sid];
  if (!s) return;
  var rec = SH.panels[sid];
  var body = document.getElementById('sh-modal-body');
  if (!body) return;
  body.innerHTML = shStockModalHtml(s, rec ? rec.theme : null);
  SH.modalSid = sid;
  shOpenModal();
  var sheet = document.querySelector('#sh-modal .sh-sheet');
  if (sheet && slot) {
    var secs = sheet.querySelectorAll('.sh-sec');
    if (secs[slot]) { try { secs[slot].scrollIntoView({ block: 'start' }); } catch (e) {} }
  }
}

function shOpenInfoModal(title, html) {
  var body = document.getElementById('sh-modal-body');
  if (!body) return;
  body.innerHTML = '<h2>' + shEsc(title) + '</h2>' + html;
  shOpenModal();
}

/* ── 1F 근처 안내 (하단 알약) ──────────────────────────────────────────── */
function shNearest(p, camDir) {
  if (!SH.built || state.floor !== 1) return null;
  var i, best = null, bestScore = -1;
  for (i = 0; i < SH.nearPts.length; i++) {
    var np = SH.nearPts[i];
    var d = Math.hypot(np.x - p.x, np.z - p.z);
    if (d > np.r) continue;
    var sc = 2 - d / np.r;
    if (sc > bestScore) { bestScore = sc; best = { text: np.text, hit: np.hit }; }
  }
  /* 종목 판넬 — 같은 테마방 안에 있고 가까이(≤6.5m) 있으며 바라보는 방향 */
  var bestRec = null, bestD = 6.5;
  for (i = 0; i < SH.stockList.length; i++) {
    var rec = SH.stockList[i];
    if (rec.room && !(p.x > rec.room.x0 - 0.5 && p.x < rec.room.x1 + 0.5 && p.z > rec.room.z0 - 0.5 && p.z < rec.room.z1 + 0.5)) continue;
    var dx = rec.cx - p.x, dz = rec.cz - p.z, dd = Math.hypot(dx, dz);
    if (dd > bestD) continue;
    var facing = camDir ? (dx / (dd || 1)) * camDir.x + (dz / (dd || 1)) * camDir.z : 1;
    if (facing < 0.25) continue;
    bestD = dd; bestRec = rec;
  }
  if (bestRec) {
    var sc2 = 2 - bestD / 6.5;
    if (sc2 > bestScore) {
      var nm = bestRec.stock.name + ' ' + bestRec.stock.ticker;
      return { text: '📊 ' + nm + ' · 눌러서 상세 보기', hit: { kind: 'stock', act: 'stock', sid: bestRec.stock.id } };
    }
  }
  return best;
}

/* ── 히트 처리 (tv/hit kind 'stock') ──────────────────────────────────── */
function shHit(hit) {
  if (!hit || hit.kind !== 'stock') return;
  var act = hit.act;
  if (act === 'stock' || act === 'panel') { shOpenStockModal(hit.sid, act === 'panel' ? hit.slot : 0); return; }
  if (act === 'lab3f') { shLabEnter(); return; }
  if (act === 'hallinfo') {
    var cnt = SH.stockList.length;
    var html = '<p class="sh-sub">월가(NYSE) 트레이딩 플로어 스타일 중앙홀 · 원형 트레이딩 포스트 5개</p>'
      + '<div class="sh-sec"><h4>🏛️ 독도국제무역 · 국내상품관</h4>'
      + '<p class="sh-ne">왼쪽(남쪽) 아치 = <b>해외주식 Global Stocks</b> 6개 테마방 · 오른쪽(북쪽) 아치 = <b>국내주식 Korea Stocks</b> 6개 테마방 · 총 ' + cnt + '종목 × 판넬 5개.</p>'
      + '<p class="sh-ne">테마: 💻 IT·AI·반도체 · 🛡️ 방산 · ⚛️ 원전·전력 · 🏦 금융·증권 · ⚡ 모빌리티/2차전지 · 🚢 조선·해운</p>'
      + '<p class="sh-ne">3F = 회장님 전용 주식 변곡 연구실 (서쪽 벽 🛗 엘리베이터 · PIN)</p>'
      + '<p class="sh-ne" style="color:#7c8aa5">참고용 정보 · 투자 권유 아님 · 시세 기준일 ' + shEsc((SH.data && SH.data.meta && SH.data.meta.basis) || '') + '</p></div>';
    shOpenInfoModal('🏛️ 국내상품관 중앙홀', html);
    return;
  }
  if (act === 'go' && hit.to) { shGo(hit.to); return; }
}

/* 검증·바로가기용 이동 */
function shGo(where, region, ti) {
  var t = null;
  if (where === 'main') t = { x: -53.4, z: -8.0, yaw: 0, pitch: 0.04 };
  else if (where === 'corridor') t = { x: -53.0, z: -15.0, yaw: Math.PI, pitch: 0.03 };
  else if (where === 'hall') t = { x: -63.0, z: -40.0, yaw: -Math.PI / 2, pitch: 0.06 };
  else if (where === 'hallfar') t = { x: -70.0, z: -40.0, yaw: -Math.PI / 2, pitch: 0.12 };
  else if (where === 'global') t = { x: -75.5, z: -25.5, yaw: 0, pitch: 0.03 };
  else if (where === 'korea') t = { x: -75.5, z: -54.5, yaw: Math.PI, pitch: 0.03 };
  else if (where === 'room') {
    var info = null;
    for (var i = 0; i < SH.themeRooms.length; i++) {
      var r = SH.themeRooms[i];
      if (r.region === region && r.ti === ti) { info = r; break; }
    }
    if (!info) return null;
    if (info.west) t = { x: info.x1 - 1.2, z: info.zc, yaw: -Math.PI / 2, pitch: 0.05 };
    else t = { x: info.x0 + 1.2, z: info.zc, yaw: Math.PI / 2, pitch: 0.05 };
  }
  if (!t) return null;
  t.floor = 1;
  teleport(t);
  state.activeTicker = null; setActiveZone(null);
  return t;
}

/* ── 프레임 틱 (LED 회전 · 거리별 상세 텍스처) ─────────────────────────── */
function shTick(dt) {
  if (!SH.built) return;
  var i;
  /* 🎬 (?v=199) 구역별 장면 분리 — 입장/퇴장 판정·복원(매 프레임, 상태가 바뀔 때만 적용) */
  try { shIsoSync('tick'); } catch (eIsoTk) {}
  /* 🎬 (?v=199) 국내상품관 입장 중 노출 프리셋을 0.6초에 걸쳐 부드럽게 전환 */
  if (SH_ISO.on && state.renderer && SH_ISO.prev && SH_ISO.prev.exp != null) {
    if (SH_ISO.mix < 1) {
      SH_ISO.mix = Math.min(1, SH_ISO.mix + (dt || 0.016) / 0.6);
      var e2 = 1 - Math.pow(1 - SH_ISO.mix, 2);
      state.renderer.toneMappingExposure = SH_ISO.prev.exp + (SH_ISO.preset.exposure - SH_ISO.prev.exp) * e2;
    }
  }
  for (i = 0; i < SH.ledTex.length; i++) {
    var L = SH.ledTex[i];
    L.tex.offset.x = (L.tex.offset.x + dt * L.spd) % 1;
  }
  shUpdateActiveTextures(performance.now());
  try { shHeroTick(dt || 0); } catch (eHeroTk) {}
}

/* ══════════════════════════════════════════════════════════════════════
   3F 회장님 전용 「주식 변곡 연구실」 — 별도 씬 (본관 렌더러 재사용)
   ══════════════════════════════════════════════════════════════════════ */
function shLabBuild() {
  if (SH3.built) return;
  var sc = new THREE.Scene();
  sc.background = new THREE.Color(0x0a101c);
  SH3.scene = sc;
  SH3.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 80);
  SH3.camera.rotation.order = 'YXZ';
  SH3.raycaster = new THREE.Raycaster();
  SH3.ptr = new THREE.Vector2();
  /* 👁 (?v=201) 3인칭에서 빌려온 내 아바타(로봇·토끼)를 밝히는 3F 전용 조명 — 3F 씬에는 원래 조명이 없어(전부 Basic) 아바타가 검게 보인다 */
  var hl3 = new THREE.HemisphereLight(0xfff1d8, 0x4a5a78, 0.95); sc.add(hl3);
  var dl3 = new THREE.DirectionalLight(0xffe9c4, 0.85); dl3.position.set(4, 8, 6); sc.add(dl3);
  var dl3b = new THREE.DirectionalLight(0x9fd0ff, 0.35); dl3b.position.set(-5, 5, -4); sc.add(dl3b);

  var regs = (SH.data && SH.data.regions) || [];
  var gl = null, kr = null;
  for (var i = 0; i < regs.length; i++) { if (regs[i].id === 'global') gl = regs[i]; if (regs[i].id === 'korea') kr = regs[i]; }
  var themesG = (gl && gl.themes) || [], themesK = (kr && kr.themes) || [];

  function add(mesh, item) {
    sc.add(mesh);
    if (item) { mesh.userData.sh3 = item; SH3.pick.push(mesh); SH3.items.push(item); }
    return mesh;
  }
  var R = { x0: -9, x1: 9, z0: -7, z1: 7, h: 4.6 };

  /* 바닥 · 천장 · 벽 */
  var floorTex = shCanvasTex(512, 512, function (c, W, H) {
    c.fillStyle = '#1a2233'; c.fillRect(0, 0, W, H);
    for (var y = 0; y < H; y += 42) { c.fillStyle = 'rgba(255,255,255,.025)'; c.fillRect(0, y, W, 20); c.fillStyle = 'rgba(0,0,0,.30)'; c.fillRect(0, y, W, 2); }
    c.strokeStyle = 'rgba(201,162,39,.20)'; c.lineWidth = 3; c.strokeRect(10, 10, W - 20, H - 20);
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(3, 2.4);
  var fl = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), shBasic({ map: floorTex }));
  fl.rotation.x = -Math.PI / 2; sc.add(fl);
  var ceil = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), shBasic({ map: (function () {
    var ct = shCanvasTex(512, 512, function (c, W, H) {
      c.fillStyle = '#0a1120'; c.fillRect(0, 0, W, H);
      for (var y = 0; y < H; y += 128) for (var x = 0; x < W; x += 128) {
        c.fillStyle = 'rgba(120,170,230,.05)'; c.fillRect(x + 10, y + 10, 108, 108);
        c.strokeStyle = 'rgba(201,162,39,.22)'; c.lineWidth = 3; c.strokeRect(x + 8, y + 8, 112, 112);
      }
    }, false, 0.5);
    ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(2, 1.6);
    return ct;
  })() }));
  ceil.rotation.x = Math.PI / 2; ceil.position.y = R.h; sc.add(ceil);
  /* 천장 조명 스트립 */
  [-5, 0, 5].forEach(function (z) {
    var s = new THREE.Mesh(new THREE.PlaneGeometry(10, 0.26), shBasic({ color: 0xdce8ff, transparent: true, opacity: 0.5 }));
    s.rotation.x = Math.PI / 2; s.position.set(0, R.h - 0.02, z); sc.add(s);
  });
  var wallMat = shBasic({ map: (function () {
    var wt = shCanvasTex(512, 256, function (c, W, H) {
      var g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1a2742'); g.addColorStop(1, '#111a2c');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (var x = 0; x < W; x += 64) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x, 0, 2, H); }
      c.fillStyle = 'rgba(201,162,39,.35)'; c.fillRect(0, H - 14, W, 10);
      for (var y = 0; y < H; y += 64) { c.fillStyle = 'rgba(120,170,230,.10)'; c.fillRect(0, y, W, 2); }
    });
    wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(5, 2.6);
    return wt;
  })() });
  var wN = new THREE.Mesh(new THREE.PlaneGeometry(18, R.h), wallMat); wN.position.set(0, R.h / 2, -7); sc.add(wN);
  var wW = new THREE.Mesh(new THREE.PlaneGeometry(14, R.h), wallMat); wW.position.set(-9, R.h / 2, 0); wW.rotation.y = Math.PI / 2; sc.add(wW);
  var wE = new THREE.Mesh(new THREE.PlaneGeometry(14, R.h), wallMat); wE.position.set(9, R.h / 2, 0); wE.rotation.y = -Math.PI / 2; sc.add(wE);
  /* 남벽(문 구멍 |x|<1.2, 높이 3.0) */
  [[-5.1, 7.8], [5.1, 7.8]].forEach(function (p) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(p[1], R.h), wallMat);
    m.position.set(p[0], R.h / 2, 7); m.rotation.y = Math.PI; sc.add(m);
  });
  var lint = new THREE.Mesh(new THREE.PlaneGeometry(2.4, R.h - 3.0), wallMat);
  lint.position.set(0, 3.0 + (R.h - 3.0) / 2, 7); lint.rotation.y = Math.PI; sc.add(lint);
  /* 문(출구) */
  var doorG = new THREE.Group(); doorG.position.set(0, 0, 6.90); sc.add(doorG);
  /* 🚪 (?v=201) 출구 문 — 텍스처를 재질 자리에 그대로 넘겨 문이 새까맣게만 보이던 것을 shBasic({map})으로 교체 */
  var doorTex3 = shCanvasTex(384, 512, function (c, W, H) {
    var g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#10233c'); g.addColorStop(1, '#0a1626');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#c9a227'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    var sdMax = Math.floor(W * 0.86);
    c.fillStyle = '#ffe9b0'; shFitText(c, '🛗', W / 2, 130, 54, sdMax, 900, 'center');
    shFitText(c, '1층 국내상품관', W / 2, 220, 40, sdMax, 900, 'center');
    c.fillStyle = '#9fd8ff'; shFitText(c, '↑ 나가기 · Exit', W / 2, 290, 26, sdMax, 700, 'center');
    c.fillStyle = '#7f9cc0'; shFitText(c, '회장님 전용 연구실', W / 2, 400, 22, sdMax, 700, 'center');
  }, false, 0.67);
  var doorM = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.95), shBasic({ map: doorTex3, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, fog: false }));
  doorM.rotation.y = Math.PI; doorM.position.y = 1.48; doorG.add(doorM);
  var doorItem = null; // 문은 자동 퇴장

  /* 바닥 엠블럼 */
  var emb = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), shBasic({
    map: shCanvasTex(512, 512, function (c, W, H) {
      c.clearRect(0, 0, W, H);
      c.strokeStyle = 'rgba(201,162,39,.55)'; c.lineWidth = 6;
      c.beginPath(); c.arc(W / 2, H / 2, 210, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 2; c.beginPath(); c.arc(W / 2, H / 2, 168, 0, Math.PI * 2); c.stroke();
      c.fillStyle = 'rgba(201,162,39,.75)'; c.textAlign = 'center'; c.textBaseline = 'middle';
      var seMax = Math.floor(W * 0.86);
      shFitText(c, 'STOCK INFLECTION LAB', W / 2, 226, 44, seMax, 900, 'center');
      shFitText(c, '국내상품관 3F · 주식 변곡 연구실', W / 2, 286, 34, seMax, 800, 'center');
    }, false, 0.75), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
  }));
  emb.rotation.x = -Math.PI / 2; emb.position.set(0, 0.02, 1.2); sc.add(emb);

  /* ── 전광판 (북벽 중앙) ── */
  var boardTex = shCanvasTex(1536, 448, function (c, W, H) {
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1626'); g.addColorStop(1, '#060c16');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#c9a227'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    var bdMax = Math.floor(W * 0.86);
    c.fillStyle = '#ffe9b0'; shFitText(c, '국내상품관 3F · 주식 변곡 연구실', W / 2, 76, 72, bdMax, 900, 'center');
    c.fillStyle = '#9fd8ff'; shFitText(c, 'STOCK INFLECTION RESEARCH LAB · 회장님 전용 · PIN 인증 기기', W / 2, 144, 34, bdMax, 800, 'center');
    c.fillStyle = 'rgba(201,162,39,.5)'; c.fillRect(60, 184, W - 120, 3);
    c.fillStyle = '#e6edf7';
    shFitText(c, '주식 변곡 연구 현황 — 6개 테마 × 해외·국내 대표 종목', W / 2, 228, 40, bdMax, 800, 'center');
    c.fillStyle = '#ffb15e';
    shFitText(c, '검증 대기 · 데이터 수집 전 (신호·수익률 표시 없음)', W / 2, 294, 44, bdMax, 900, 'center');
    /* 6 테마 칩 */
    var names = [];
    for (var i = 0; i < 6; i++) { var th = themesK[i] || themesG[i]; names.push(th ? th.emoji + ' ' + th.name : ''); }
    c.fillStyle = '#9fd8ff';
    shFitText(c, names.slice(0, 3).join('  ·  '), W / 2, 356, 28, bdMax, 800, 'center');
    shFitText(c, names.slice(3).join('  ·  '), W / 2, 394, 28, bdMax, 800, 'center');
    c.fillStyle = '#6f86a8';
    shFitText(c, '기준일 2027-01-02 · 허위 신호 없음 · 참고용 정보 · 투자 권유 아님', W / 2, H - 22, 24, bdMax, 700, 'center');
  }, false, 2 / 3);
  /* 📺 (?v=201) 전광판 — 뒤판(앞면 z=-6.91)과 붙지 않게 앞으로 0.13m(z=-6.78) 띄우고 polygonOffset(-3)·fog:false */
  var board = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 2.39), shBasic({ map: boardTex, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, fog: false }));
  board.position.set(0, 2.5, -6.78);
  add(board, { kind: 'board', title: '📡 3F 주식 변곡 연구실 전광판', html: shLabBoardHtml(themesG, themesK) });
  var bf = new THREE.Mesh(new THREE.BoxGeometry(8.5, 2.68, 0.1), shBasic({ color: 0x0a1220 }));
  bf.position.set(0, 2.5, -6.96); sc.add(bf);
  var bfT = new THREE.Mesh(new THREE.BoxGeometry(8.62, 0.08, 0.14), shBasic({ color: 0xc9a227 }));
  bfT.position.set(0, 3.85, -6.93); sc.add(bfT);
  var bfB = new THREE.Mesh(new THREE.BoxGeometry(8.62, 0.08, 0.14), shBasic({ color: 0xc9a227 }));
  bfB.position.set(0, 1.15, -6.93); sc.add(bfB);
  /* 벽 상단 금장 코브 라인 */
  [R.x0 + 0.03, R.x1 - 0.03].forEach(function (wx) {
    var cov = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 13.9), shBasic({ color: 0xc9a227 }));
    cov.position.set(wx + (wx < 0 ? 0.04 : -0.04), 4.28, 0); sc.add(cov);
  });

  /* 〰️ 중앙 연구 원칙 데스크 (차분한 월넛·낮게 — 시야 가림 없음) */
  var desk = new THREE.Group(); desk.position.set(6.9, 0, 0.2); desk.rotation.y = -Math.PI / 2; sc.add(desk);
  var dtop = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.09, 0.86), shBasic({ color: 0x3a2c20 })); dtop.position.y = 0.86; desk.add(dtop);
  var dbase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 0.6), shBasic({ color: 0x1a2234 })); dbase.position.y = 0.4; desk.add(dbase);
  var dtrim = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.035, 0.9), shBasic({ color: 0xc9a227 })); dtrim.position.y = 0.825; desk.add(dtrim);
  var dscrT = shCanvasTex(640, 200, function (c, W, H) {
    c.fillStyle = '#081321'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#c9a227'; c.lineWidth = 4; c.strokeRect(4, 4, W - 8, H - 8);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    var prMax = Math.floor(W * 0.86);
    c.fillStyle = '#ffe9b0'; shFitText(c, '연구 원칙', W / 2, 46, 40, prMax, 900, 'center');
    c.fillStyle = '#9fd8ff'; shFitText(c, '천장·바닥 변곡점 정확도 · 정보 신뢰성', W / 2, 102, 28, prMax, 800, 'center');
    c.fillStyle = '#ffb15e'; shFitText(c, '주식 변곡 연구: 검증 대기 · 데이터 수집 전 · 신호 없음', W / 2, 156, 24, prMax, 800, 'center');
  }, false, 0.8);
  var dscr = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.66), shBasic({ map: dscrT, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: false }));
  dscr.position.set(0, 1.22, 0.04); dscr.rotation.x = -0.62; desk.add(dscr);
  var dscrF = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.74, 0.05), shBasic({ color: 0x0a1322 }));
  dscrF.position.set(0, 1.21, -0.015); dscrF.rotation.x = -0.62; desk.add(dscrF);
  add(dscr, { kind: 'principle', title: '📜 연구 원칙 · 3F 주식 변곡 연구실', html: '<p class="sh-sub">차분한 연구 공간 원칙</p><div class="sh-sec"><h4>📜 연구 원칙</h4><p class="sh-ne">천장·바닥 변곡점 정확도와 정보 신뢰성 극대화 — 0번 북극성.</p><p class="sh-ne">주식 변곡 연구은 데이터 수집·검증 전입니다. 현재는 전 항목 「검증 대기 · 데이터 수집 전」이며, 허위 신호·수익률·확률을 표시하지 않습니다.</p><p class="sh-ne" style="color:#7c8aa5">본관 3F 국제상품 변곡 연구실의 매매 규칙·점수·봉인과는 완전히 분리되어 있습니다. · 기준일 2027-01-02 · 참고용 정보 · 투자 권유 아님</p></div>' });

  /* ── 좌우 테마 현황판 6개 (서벽 3 + 동벽 3) ── */
  for (var t = 0; t < 6; t++) {
    var gT = themesG[t] || null, kT = themesK[t] || null;
    var th = kT || gT;
    var gS = gT && gT.stocks && gT.stocks[0] ? gT.stocks[0] : null;
    var kS = kT && kT.stocks && kT.stocks[0] ? kT.stocks[0] : null;
    var tex = shCanvasTex(640, 384, function (c, W, H) {
      c.fillStyle = '#0b1526'; c.fillRect(0, 0, W, H);
      c.strokeStyle = '#c9a227'; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, H - 12);
      c.fillStyle = (th && th.color) || '#c9a227'; c.fillRect(0, 0, W, 10);
      c.textAlign = 'left'; c.textBaseline = 'middle';
      var thMax = Math.floor(W * 0.86);
      c.fillStyle = '#ffe9b0'; shFitText(c, (th ? th.emoji + ' ' + th.name : '테마'), 26, 62, 52, thMax - 26, 900, 'left');
      c.fillStyle = '#7f9cc0'; shFitText(c, (th && th.en) || '', 28, 108, 24, thMax - 28, 700, 'left');
      c.fillStyle = 'rgba(201,162,39,.4)'; c.fillRect(24, 136, W - 48, 2);
      c.fillStyle = '#9fd8ff'; shFitText(c, '🌍 해외 대표', 26, 174, 28, thMax - 26, 800, 'left');
      c.fillStyle = '#e6edf7';
      shFitText(c, gS ? (gS.name + ' ' + gS.ticker) : '—', 26, 214, 32, thMax - 26, 800, 'left');
      c.fillStyle = '#ffb15e'; shFitText(c, '● 검증 대기 · 데이터 수집 전', 26, 252, 24, thMax - 26, 800, 'left');
      c.fillStyle = '#9fd8ff'; shFitText(c, '🇰🇷 국내 대표', 26, 296, 28, thMax - 26, 800, 'left');
      c.fillStyle = '#e6edf7';
      shFitText(c, kS ? (kS.name + ' ' + kS.ticker) : '—', 26, 334, 32, thMax - 26, 800, 'left');
      c.fillStyle = '#ffb15e'; shFitText(c, '● 검증 대기', W - 26, 368, 22, W * 0.40, 800, 'right');
    }, false, 0.8);
    var west = t < 3;
    var z = [-3.9, 0, 3.9][t % 3];
    /* 🖼️ (?v=201) 판넬이 뒤쪽 틀 상자 앞면(x=±8.86)과 정확히 같은 자리에 있어 16비트 깊이 버퍼에서 대각선 빗금·희뿌연 Z-fighting 이 났다
       → 틀 앞면에서 0.06m·벽에서 0.20m 앞(±8.80)으로 띄우고 polygonOffset(-3)·fog:false */
    var m = new THREE.Mesh(new THREE.PlaneGeometry(3.25, 1.95), shBasic({ map: tex, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, fog: false }));
    m.position.set(west ? -8.80 : 8.80, 2.15, z);
    m.rotation.y = west ? Math.PI / 2 : -Math.PI / 2;
    add(m, { kind: 'theme', ti: t, title: (th ? th.emoji + ' ' + th.name : '테마') + ' · 3F 연구 현황', html: shLabThemeHtml(t, gT, kT) });
    var fr = new THREE.Mesh(new THREE.BoxGeometry(west ? 0.08 : 0.08, 2.1, 3.4), shBasic({ color: 0x070d18 }));
    fr.position.set(west ? -8.9 : 8.9, 2.15, z); sc.add(fr);
  }

  /* ── 좌우 U자 다이어그램 대기 슬롯 6칸 (남벽 좌 3 · 우 3) ── */
  var slotXs = [-6.9, -5.2, -3.5, 3.5, 5.2, 6.9];
  for (var s = 0; s < 6; s++) {
    (function (si) {
      var tex = shCanvasTex(384, 288, function (c, W, H) {
        c.fillStyle = '#0a1424'; c.fillRect(0, 0, W, H);
        c.strokeStyle = '#c9a227'; c.lineWidth = 4; c.setLineDash([16, 10]); c.strokeRect(8, 8, W - 16, H - 16); c.setLineDash([]);
        c.textAlign = 'center'; c.textBaseline = 'middle';
        var slMax = Math.floor(W * 0.86);
        c.fillStyle = '#ffe9b0'; shFitText(c, 'U자 다이어그램', W / 2, 92, 34, slMax, 900, 'center');
        c.fillStyle = '#9fd8ff'; shFitText(c, '대기 슬롯 0' + (si + 1), W / 2, 142, 30, slMax, 800, 'center');
        c.fillStyle = '#7f9cc0';
        shFitText(c, '주식용 변곡 분석', W / 2, 198, 22, slMax, 700, 'center');
        shFitText(c, '자동 연동 예정', W / 2, 228, 22, slMax, 700, 'center');
      }, false, 0.75);
      /* 🖼️ (?v=201) 슬롯 판넬 — 남벽(z=7)에서 0.18m 앞(z=6.82) + polygonOffset(-3)·fog:false */
      var m = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.02), shBasic({ map: tex, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, fog: false }));
      m.position.set(slotXs[si], 2.15, 6.82); m.rotation.y = Math.PI;
      add(m, { kind: 'slot', idx: si, title: '🖼️ U자 다이어그램 대기 슬롯 0' + (si + 1), html: shLabSlotHtml(si) });
    })(s);
  }
  /* 출구 위 표지 */
  var exitSign = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.34), shBasic({ map: shTextTex([{ t: '🛗 1층 국내상품관으로', px: 44, c: '#ffe9b0' }], { W: 640, H: 96, bg: '#0a1526', scale: 0.8 }), polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, fog: false }));
  exitSign.position.set(0, 3.35, 6.84); exitSign.rotation.y = Math.PI; sc.add(exitSign);

  SH3.built = true;
  SH3.near = null;
  void doorItem;
}

function shLabBoardHtml(themesG, themesK) {
  var rows = '';
  for (var i = 0; i < 6; i++) {
    var th = themesK[i] || themesG[i] || {};
    var gS = themesG[i] && themesG[i].stocks && themesG[i].stocks[0];
    var kS = themesK[i] && themesK[i].stocks && themesK[i].stocks[0];
    rows += '<div class="sh-sec"><h4>' + shEsc((th.emoji || '') + ' ' + (th.name || ('테마 ' + (i + 1)))) + '</h4>'
      + '<p class="sh-ne">🌍 해외 대표: ' + shEsc(gS ? (gS.name + ' ' + gS.ticker) : '—') + ' — <b style="color:#b45309">검증 대기 · 데이터 수집 전</b></p>'
      + '<p class="sh-ne">🇰🇷 국내 대표: ' + shEsc(kS ? (kS.name + ' ' + kS.ticker) : '—') + ' — <b style="color:#b45309">검증 대기 · 데이터 수집 전</b></p></div>';
  }
  return '<p class="sh-sub">차분한 연구 공간 · 회장님 전용 (PIN 인증 기기만 입장)</p>' + rows
    + '<p class="sh-foot">주식 변곡 연구는 데이터 수집·검증 전입니다. 허위 신호·수익률·확률을 표시하지 않습니다. · 기준일 2027-01-02 · 참고용 정보 · 투자 권유 아님</p>';
}
function shLabThemeHtml(ti, gT, kT) {
  var gS = gT && gT.stocks && gT.stocks[0], kS = kT && kT.stocks && kT.stocks[0];
  var th = kT || gT || {};
  return '<p class="sh-sub">' + shEsc((th.emoji || '') + ' ' + (th.name || '') + ' ' + (th.en || '')) + ' · 3F 주식 변곡 연구 현황</p>'
    + '<div class="sh-sec"><h4>🌍 해외 대표 — ' + shEsc(gS ? (gS.name + ' ' + gS.ticker) : '—') + '</h4><p class="sh-ne">상태: <b style="color:#b45309">검증 대기 · 데이터 수집 전</b></p><p class="sh-ne" style="color:#7c8aa5">종가 기준일 ' + shEsc(gS ? gS.asof : '—') + ' · 변곡 신호 없음</p></div>'
    + '<div class="sh-sec"><h4>🇰🇷 국내 대표 — ' + shEsc(kS ? (kS.name + ' ' + kS.ticker) : '—') + '</h4><p class="sh-ne">상태: <b style="color:#b45309">검증 대기 · 데이터 수집 전</b></p><p class="sh-ne" style="color:#7c8aa5">종가 기준일 ' + shEsc(kS ? kS.asof : '—') + ' · 변곡 신호 없음</p></div>'
    + '<p class="sh-foot">주식용 변곡 점수·확률·수익률은 아직 산출하지 않습니다(검증 전 · 허위 표시 금지). 본관 3F 변곡 연구실(국제상품)과 규칙·봉인은 완전히 분리되어 있습니다.</p>';
}
function shLabSlotHtml(si) {
  return '<p class="sh-sub">남벽 좌우 U자 다이어그램 대기 슬롯 0' + (si + 1) + ' / 6</p>'
    + '<div class="sh-sec"><h4>🖼️ 주식용 U자 다이어그램 대기 슬롯</h4><p class="sh-ne">추후 주식 종목의 천장·바닥 변곡 U자 다이어그램이 준비되면 이 자리에 자동으로 게시됩니다.</p><p class="sh-ne" style="color:#7c8aa5">현재: 비어 있음 · 검증 대기</p></div>';
}

/* 3F 씬 입력 */
function shLabToast(msg, ms) {
  var el = document.getElementById('shLabToast');
  if (!el) return;
  el.textContent = msg; el.classList.add('show');
  clearTimeout(SH3.toastT);
  SH3.toastT = setTimeout(function () { el.classList.remove('show'); }, ms || 2400);
}

function shLabBind() {
  if (SH3.domBound) return;
  SH3.domBound = true;
  var canvas = state.renderer.domElement;
  /* 캔버스 캡처 단계에서 본관 입력(시점 회전·탭)을 막고 3F 연구실 전용으로 쓴다 */
  canvas.addEventListener('pointerdown', function (e) {
    if (!SH3.open) return;
    e.stopPropagation(); e.preventDefault();
    if (document.body.classList.contains('modal-open')) return;
    SH3.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
  }, true);
  window.addEventListener('pointermove', function (e) {
    if (!SH3.open || !SH3.drag || e.pointerId !== SH3.drag.id) return;
    var dx = e.clientX - SH3.drag.x, dy = e.clientY - SH3.drag.y;
    SH3.drag.moved += Math.abs(dx) + Math.abs(dy);
    SH3.drag.x = e.clientX; SH3.drag.y = e.clientY;
    SH3.player.yaw -= dx * 0.0048;
    SH3.player.pitch = shClamp(SH3.player.pitch - dy * 0.0038, -0.72, 0.72);
  }, true);
  window.addEventListener('pointerup', function (e) {
    if (!SH3.open || !SH3.drag || e.pointerId !== SH3.drag.id) return;
    var dr = SH3.drag; SH3.drag = null;
    if (dr.moved < 12) shLabTapAt(e.clientX, e.clientY);
  }, true);
  window.addEventListener('pointercancel', function () { SH3.drag = null; }, true);
  /* 키보드 */
  window.addEventListener('keydown', function (e) {
    if (!SH3.open) return;
    var k = String(e.key || '').toLowerCase();
    if (k === 'escape') { shLabClose(); return; }
    SH3.keys[k] = true;
  }, true);
  window.addEventListener('keyup', function (e) { SH3.keys[String(e.key || '').toLowerCase()] = false; }, true);
  /* 조이스틱 */
  var stick = document.getElementById('shLabStick');
  var knob = document.getElementById('shLabKnob');
  if (stick && knob) {
    var sid = null;
    function stickMove(e) {
      if (sid == null || e.pointerId !== sid) return;
      var r = stick.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2);
      var len = Math.hypot(dx, dy); if (len > 1) { dx /= len; dy /= len; }
      SH3.stick.x = dx; SH3.stick.y = -dy;
      knob.style.transform = 'translate(' + (dx * 30) + 'px,' + (dy * 30) + 'px)';
    }
    stick.addEventListener('pointerdown', function (e) {
      e.stopPropagation(); e.preventDefault();
      sid = e.pointerId; try { stick.setPointerCapture(sid); } catch (er) {}
      stickMove(e);
    });
    stick.addEventListener('pointermove', stickMove);
    function stickEnd(e) {
      if (sid == null || e.pointerId !== sid) return;
      sid = null; SH3.stick.x = 0; SH3.stick.y = 0; knob.style.transform = '';
    }
    stick.addEventListener('pointerup', stickEnd);
    stick.addEventListener('pointercancel', stickEnd);
  }
  window.addEventListener('resize', function () {
    if (!SH3.built || !SH3.camera) return;
    SH3.camera.aspect = window.innerWidth / window.innerHeight;
    SH3.camera.updateProjectionMatrix();
  });
}

function shLabTapAt(cx2, cy2) {
  var cam = SH3.camera; if (!cam) return;
  var rect = state.renderer.domElement.getBoundingClientRect();
  SH3.ptr.x = ((cx2 - rect.left) / rect.width) * 2 - 1;
  SH3.ptr.y = -((cy2 - rect.top) / rect.height) * 2 + 1;
  SH3.raycaster.setFromCamera(SH3.ptr, cam);
  var hits = SH3.raycaster.intersectObjects(SH3.pick, false);
  if (hits.length) { shLabTap(hits[0].object.userData.sh3); return; }
  /* 문 근처를 누르면 나가기 */
  var f = new THREE.Vector3(); cam.getWorldDirection(f);
  void f;
}

function shLabTap(item) {
  if (!item) return;
  if (item.kind === 'door') { shLabClose(); return; }
  var body = document.getElementById('sh-modal-body');
  if (!body) return;
  body.innerHTML = '<span class="sh-chip" style="display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:800;color:#0a1826;background:linear-gradient(135deg,#e7cd77,#7fe3ff);border-radius:999px;padding:4px 10px">🔒 회장님 전용 · 국내상품관 3F</span>'
    + '<h2>' + shEsc(item.title) + '</h2>' + item.html;
  shOpenModal();
}

function shLabEnter() {
  var go = function () { shLabOpen(); };
  if (typeof labLocked === 'function' && labLocked()) {
    if (typeof labRequireAdmin === 'function') { labRequireAdmin('국내상품관 3층 변곡 연구실', go); return; }
    toast('🔒 국내상품관 3층 변곡 연구실 · 회장님 전용입니다 (관리자 PIN 필요)', 3000);
    return;
  }
  go();
}

/* ══════════════════════════════════════════════════════════════════════
   👁 (?v=201) 3F 1인칭 ↔ 3인칭 시점 전환 + 3F 씬 메모리 회수
   · 우상단 단추 열 맨 위 「3인칭 / 1인칭」 단추(누르면 바뀔 시점을 적는다 — 본관 #btn-view 와 같은 UX).
   · 3인칭: 본관의 내 아바타(토끼·로봇)를 3F 씬에 잠시 빌려와 플레이어 자리에 세우고 뒤에서 추격한다.
     닫을 때 아바타의 원래 부모·위치·회전·크기·보이기를 100% 복원한다.
   · 닫을 때 3F 씬의 재질·지오메트리·텍스처를 전부 dispose 해 GPU·메모리를 즉시 되돌려준다
     (다시 열면 shLabBuild 가 새로 만든다 — ?v=201 1F 정전 재발 방지).
   ══════════════════════════════════════════════════════════════════════ */
function shLabViewLabel() {
  var el = document.getElementById('shLabView');
  if (!el) return;
  el.textContent = SH3.view === 1 ? '1인칭' : '3인칭';
  if (SH3.view === 1) el.classList.add('on'); else el.classList.remove('on');
}
function shLabViewSet(v) {
  SH3.view = (v === 1) ? 1 : 0;
  shLabViewLabel();
  if (SH3.av && SH3.av.grp) SH3.av.grp.visible = (SH3.view === 1);
  try { SH3.camera.rotation.z = 0; } catch (e0) {}
  return SH3.view;
}
function shLabViewToggle() {
  var v = shLabViewSet(SH3.view === 1 ? 0 : 1);
  shLabToast(v === 1 ? '👁 3인칭 시점 — 내 캐릭터를 뒤에서 따라갑니다 · 3rd Person'
                     : '👁 1인칭 시점 — 내 눈으로 직접 봅니다 · 1st Person', 1700);
  return v;
}
/* 내 아바타를 3F 씬에 잠시 빌려온다 — 3인칭에서만 보인다(원래 상태는 되돌리기용으로 저장) */
function shLabAvatarBorrow() {
  if (SH3.av) return SH3.av;
  var st = state, fig = st && st.fig, grp = fig && fig.group;
  if (!grp || !SH3.scene) return null;
  var tags = [];
  try {
    grp.traverse(function (o) {
      if (o && o.userData) o.userData.sharedFx = true;
      if (o && o.isSprite && o.userData && o.userData.label != null) { tags.push({ sp: o, vis: o.visible }); o.visible = false; }
    });
  } catch (e0) {}
  SH3.av = { grp: grp, fig: fig, parts: st.avatarParts || (fig && fig.parts) || null,
    parent: grp.parent || st.scene, pos: grp.position.clone(), quat: grp.quaternion.clone(),
    scale: grp.scale.clone(), visible: grp.visible, tags: tags };
  try { if (grp.parent) grp.parent.remove(grp); } catch (e1) {}
  try { SH3.scene.add(grp); } catch (e2) {}
  grp.position.set(SH3.player.x, 0, SH3.player.z);
  grp.rotation.set(0, SH3.player.yaw, 0);
  grp.scale.setScalar(0.85);   /* 👁 (?v=201) 3F 방(층고 4.6m)에 맞춘 아바타 0.85배 — 오라·검까지 화면에 들어오게 */
  grp.visible = (SH3.view === 1);
  SH3.avPrevX = SH3.player.x; SH3.avPrevZ = SH3.player.z; SH3.avSpeed = 0;
  return SH3.av;
}
function shLabAvatarRestore() {
  var av = SH3.av; if (!av) return false;
  SH3.av = null;
  try { for (var i = 0; i < av.tags.length; i++) av.tags[i].sp.visible = av.tags[i].vis; } catch (e0) {}
  try { if (av.grp.parent) av.grp.parent.remove(av.grp); } catch (e1) {}
  try {
    av.grp.position.copy(av.pos);
    av.grp.quaternion.copy(av.quat);
    av.grp.scale.copy(av.scale);
    av.grp.visible = av.visible;
    if (av.parent) av.parent.add(av.grp);
    else if (state.scene) state.scene.add(av.grp);
  } catch (e2) {}
  return true;
}
/* 3F 씬 전용 재질·지오메트리·텍스처 회수(공유 아바타는 제외) */
function shLabDispose() {
  var sc = SH3.scene; if (!sc) return false;
  try {
    sc.traverse(function (o) {
      if (!o || (o.userData && o.userData.sharedFx)) return;
      if (o.geometry && o.geometry.dispose) { try { o.geometry.dispose(); } catch (e0) {} }
      var ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i]; if (!m) continue;
        ['map', 'alphaMap', 'emissiveMap'].forEach(function (k) {
          var t = m[k];
          if (t && t.dispose) { try { t.dispose(); } catch (e1) {} try { t.image = null; } catch (e2) {} }
        });
        if (m.dispose) { try { m.dispose(); } catch (e3) {} }
      }
    });
  } catch (eD) {}
  SH3.scene = null; SH3.built = false;
  SH3.pick = []; SH3.items = []; SH3.near = null;
  return true;
}

function shLabOpen() {
  if (SH3.open) return false;
  if (typeof SH3.lockedCheck !== 'function' && typeof labLocked === 'function' && labLocked()) {
    toast('🔒 국내상품관 3층 변곡 연구실 · 회장님 전용입니다 (관리자 PIN 필요)', 3000);
    return false;
  }
  shInjectDom(); shLabBind(); shLabBuild();
  SH3.open = true;
  SH3.player.x = 0; SH3.player.z = 5.2; SH3.player.yaw = Math.PI; SH3.player.pitch = 0.03;
  SH3.stick.x = 0; SH3.stick.y = 0; SH3.elapsed = 0; SH3.bob = 0;
  SH3.view = 0;
  shLabViewLabel();
  try { shLabAvatarBorrow(); } catch (eAv) {}
  document.body.classList.add('sh-lab-open');
  var root = document.getElementById('shLabRoot'); if (root) root.classList.remove('hidden');
  try { document.body.classList.remove('modal-open'); } catch (e) {}
  try { SH3.camera.aspect = window.innerWidth / window.innerHeight; SH3.camera.updateProjectionMatrix(); } catch (e2) {}
  shLabToast('🔬 국내상품관 3F · 주식 변곡 연구실 — 회장님 전용', 2800);
  return true;
}

function shLabClose() {
  if (!SH3.open) return false;
  SH3.open = false;
  try { shLabAvatarRestore(); } catch (eAvR) {}
  try { shLabDispose(); } catch (eDs) {}
  document.body.classList.remove('sh-lab-open');
  var root = document.getElementById('shLabRoot'); if (root) root.classList.add('hidden');
  try { shCloseModal(); } catch (e) {}
  var shBackTxt = '← 1층 국내상품관으로 돌아왔습니다';
  try { if (state.floor === 3) shBackTxt = '← 본관 3층으로 돌아왔습니다'; } catch (eBt) {}
  toast(shBackTxt, 2200);
  return true;
}

/* 3F 프레임 — 열려 있는 동안 본관 animate 가 이 함수에서 화면을 넘겨받는다 */
function shLabFrame(dt) {
  if (!SH3.open) return false;
  if (document.hidden) return true;
  if (!SH3.built) return true;
  dt = Math.min(dt || 0.016, 0.05);
  SH3.elapsed += dt;
  var modalOpen = document.body.classList.contains('modal-open');
  var p = SH3.player, st = SH3.stick, k = SH3.keys;
  if (!modalOpen) {
    var fwd = st.y + ((k.w || k.arrowup) ? 1 : 0) - ((k.s || k.arrowdown) ? 1 : 0);
    var turn = st.x + ((k.d || k.arrowright) ? 1 : 0) - ((k.a || k.arrowleft) ? 1 : 0);
    fwd = shClamp(fwd, -1, 1); turn = shClamp(turn, -1, 1);
    if (turn) p.yaw -= turn * 1.9 * dt;
    if (Math.abs(fwd) > 0.03) {
      var sp = 3.1 * (fwd < 0 ? 0.7 : 1) * fwd;
      var nx = p.x + Math.sin(p.yaw) * sp * dt;
      var nz = p.z + Math.cos(p.yaw) * sp * dt;
      nx = shClamp(nx, -8.4, 8.4); nz = shClamp(nz, -6.4, 6.4);
      /* 동쪽 벽 쌍의 연구 원칙 데스크 통과 방지 */
      if (nx > 6.1 && nz > -1.5 && nz < 1.9) { nx = p.x; nz = p.z; }
      p.x = nx; p.z = nz;
      SH3.bob += dt * 7;
      /* 출구 문 앞 → 자동 복귀 */
      if (p.z > 6.0 && Math.abs(p.x) < 1.3) { shLabClose(); return true; }
    }
  }
  var cam = SH3.camera;
  var fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
  /* 👁 (?v=201) 3인칭 — 빌려온 내 아바타를 플레이어 자리에 세우고 걷기 애니메이션 */
  var av = SH3.av;
  if (av && av.grp) {
    var grp = av.grp;
    grp.visible = (SH3.view === 1);
    if (SH3.view === 1) {
      grp.position.set(p.x, 0, p.z);
      grp.rotation.set(0, p.yaw, 0);
      if (Math.abs(grp.scale.x - 0.85) > 0.001) grp.scale.setScalar(0.85);
      var pvx = (SH3.avPrevX == null) ? p.x : SH3.avPrevX, pvz = (SH3.avPrevZ == null) ? p.z : SH3.avPrevZ;
      var mvx = p.x - pvx, mvz = p.z - pvz;
      SH3.avPrevX = p.x; SH3.avPrevZ = p.z;
      var spd = dt > 0.0001 ? Math.min(8, Math.hypot(mvx, mvz) / dt) : 0;
      SH3.avSpeed += (spd - SH3.avSpeed) * Math.min(1, dt * 10);
      SH3.avWalk += dt * Math.max(0.4, spd) * 1.9;
      try { if (typeof animateFigure === 'function' && av.fig) animateFigure(av.fig, av.parts || (state && state.avatarParts), dt, SH3.avWalk, SH3.avSpeed, SH3.elapsed); } catch (eAF) {}
    }
  }
  var by = Math.sin(SH3.bob) * 0.025;
  if (SH3.view === 1) {
    /* 3인칭 추격 카메라 — 방 벽(x ±8.55 · z ±6.55) 밖으로 나가지 않게 당긴다 */
    var elev = shClamp(0.34 - p.pitch * 0.85, 0.08, 0.95);
    var D = 3.25, backH = Math.cos(elev) * D, camUp = Math.sin(elev) * D;
    var maxH = backH, BX = 8.55, BZ = 6.55;
    if (fx > 0.0001) maxH = Math.min(maxH, (BX - p.x) / fx); else if (fx < -0.0001) maxH = Math.min(maxH, (-BX - p.x) / fx);
    if (fz > 0.0001) maxH = Math.min(maxH, (BZ - p.z) / fz); else if (fz < -0.0001) maxH = Math.min(maxH, (-BZ - p.z) / fz);
    if (maxH < 0.45) maxH = 0.45;
    var ratio = backH > 0.01 ? maxH / backH : 1;
    var camX = p.x - fx * maxH, camZ = p.z - fz * maxH;
    var camY = 1.22 + camUp * (0.55 + 0.45 * ratio) + by;
    if (camY > 4.25) camY = 4.25;
    cam.position.set(camX, camY, camZ);
    cam.lookAt(p.x + fx * 1.3, Math.max(0.55, Math.min(2.6, 1.08 + p.pitch * 1.6)), p.z + fz * 1.3);
  } else {
    cam.position.set(p.x, 1.62 + by, p.z);
    cam.rotation.y = p.yaw + Math.PI;
    cam.rotation.x = p.pitch;
    cam.rotation.z = 0;
  }
  try { state.renderer.render(SH3.scene, cam); } catch (e) {}
  return true;
}

/* ── 이동 경계 훅 (본관 template 이 호출) ─────────────────────────────── */
function shRectOf(x, z) {
  if (x >= -94.25 && x <= -56.75 && z >= -52.25 && z <= -27.75) return 1;   /* 중앙홀 */
  if (x >= -94.25 && x <= -56.75 && z >= -27.75 && z <= 4.25) return 2;     /* 남쪽 해외주식 */
  if (x >= -94.25 && x <= -56.75 && z >= -84.25 && z <= -52.25) return 3;   /* 북쪽 국내주식 */
  if (x >= -55.4 && x <= -50.1 && z >= -42.25 && z <= -10.75) return 4;     /* 복도 A */
  if (x >= -57.25 && x <= -55.4 && z >= -42.25 && z <= -37.75) return 5;    /* 복도 B */
  return 0;
}
function shInZone(x, z) { return shRectOf(x, z) !== 0; }
function shClampWorld(p) {
  var r = shRectOf(p.x, p.z);
  if (!r) return false;
  p.x = shClamp(p.x, -93.65, -50.7);
  p.z = shClamp(p.z, -83.65, 3.65);
  return true;
}
function shClampCam(des) {
  if (state.floor !== 1 || !state.avatar) return;
  var r = shRectOf(state.avatar.position.x, state.avatar.position.z);
  if (!r) return;
  des.x = shClamp(des.x, -93.4, -50.4);
  des.z = shClamp(des.z, -83.4, 3.4);
}

/* ══════════════════════════════════════════════════════════════════════
   🧭 (?v=197) 길찾기 — 중앙홀 방향 간판 + 통화 전시실 안내판 + 바닥 점선 화살표
   ──────────────────────────────────────────────────────────────────────
   · 전부 무조명(MeshBasicMaterial) 절차적 캔버스 텍스처 — 프레임 비용 0
   · 간판은 벽면(z=-10.75) 앞 y≥3.7 — 홀로그램(z≈1)·1F 엘리베이터(x=-10.4)·
     시세 챌린지 키오스크(꼭대기 ≈2.0m)·타임캡슐 우체통(1.74m)을 가리지 않는다
   · 바닥 유도선: 금색 화살촉 + 은은한 파란 테두리 — polygonOffset · depthWrite false
   ══════════════════════════════════════════════════════════════════════ */
function shGuideArrowTex() {
  return shCanvasTex(128, 128, function (c, W, H) {
    c.clearRect(0, 0, W, H);
    c.lineCap = 'round'; c.lineJoin = 'round';
    /* 은은한 파란 빛 테두리 */
    c.strokeStyle = 'rgba(110,205,255,.50)'; c.lineWidth = 26;
    c.beginPath(); c.moveTo(22, 94); c.lineTo(64, 42); c.lineTo(106, 94); c.stroke();
    /* 금색 화살촉 */
    c.strokeStyle = '#ffd65c'; c.lineWidth = 11;
    c.beginPath(); c.moveTo(22, 94); c.lineTo(64, 42); c.lineTo(106, 94); c.stroke();
    /* 꼬리 점선 한 칸 */
    c.strokeStyle = 'rgba(255,214,92,.85)'; c.lineWidth = 9;
    c.beginPath(); c.moveTo(64, 108); c.lineTo(64, 124); c.stroke();
  });
}

function shDrawLeftArrow(c, xTip, y, size) {
  /* 글꼴과 무관하게 선명한 금빛 왼쪽 화살표(←) — 화살촉 끝이 xTip */
  var half = size * 0.42, shaft = size * 1.05;
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = '#ffd65c'; c.lineWidth = Math.round(size * 0.20);
  c.beginPath(); c.moveTo(xTip + shaft, y); c.lineTo(xTip + size * 0.10, y); c.stroke();
  c.beginPath(); c.moveTo(xTip + size * 0.46, y - half); c.lineTo(xTip + size * 0.06, y); c.lineTo(xTip + size * 0.46, y + half); c.stroke();
}

function shDrawTempleIcon(c, x, y, w, h) {
  /* 🏛️ 기둥 건물(국내상품관) 아이콘 — 캔버스 이모지가 없는 기기에서도 선명한 금빛 신전 */
  c.fillStyle = '#ffd65c';
  c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w, y + h * 0.30); c.lineTo(x, y + h * 0.30); c.closePath(); c.fill();
  c.fillRect(x - w * 0.03, y + h * 0.32, w * 1.06, h * 0.08);
  var cols = 4, cw = w * 0.12, gap = (w * 0.94 - cols * cw) / (cols - 1);
  for (var i = 0; i < cols; i++) c.fillRect(x + w * 0.03 + i * (cw + gap), y + h * 0.43, cw, h * 0.40);
  c.fillRect(x - w * 0.06, y + h * 0.86, w * 1.12, h * 0.07);
  c.fillRect(x - w * 0.10, y + h * 0.96, w * 1.20, h * 0.06);
}

function shBuildWayfinding() {
  if (SH_WF.built) return;
  SH_WF.built = true;
  var M = SH.M, WF = SH_WF;

  /* ① 본관 중앙홀 북벽 가운데 — 큰 방향 간판 (02 지수 · 03 금리 문 사이 4.2m 빈 벽) */
  var s = WF.sign;
  var bigTex = shCanvasTex(1536, 480, function (c, W, H) {
    var g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#071324'); g.addColorStop(1, '#0e2544');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#d8b244'; c.lineWidth = 10; c.strokeRect(10, 10, W - 20, H - 20);
    c.strokeStyle = 'rgba(127,227,255,.35)'; c.lineWidth = 3; c.strokeRect(26, 26, W - 52, H - 52);
    /* ← 왼쪽 화살표(서쪽 = 통화 전시실 문) */
    shDrawLeftArrow(c, 64, 132, 122);
    /* 🏛️ 기둥 건물 아이콘 + 국내상품관 */
    shDrawTempleIcon(c, 262, 72, 86, 110);
    c.textBaseline = 'middle'; c.textAlign = 'left';
    c.fillStyle = '#ffe9b0';
    c.font = shFont(shFitPx(c, '국내상품관', 124, 430, 900), 900);
    c.fillText('국내상품관', 386, 132, 1100);
    c.fillStyle = '#9fd8ff';
    var l2 = '해외주식 · 국내주식 6+6 테마';
    c.font = shFont(shFitPx(c, l2, 64, W - 150, 800), 800);
    c.fillText(l2, 68, 270, W - 136);
    c.fillStyle = '#d7e2f2';
    var l3 = '통화 전시실 끝 유리통로로 이어집니다  (Domestic & Equity Hall)';  
    c.font = shFont(shFitPx(c, l3, 44, W - 136, 700), 700);
    c.fillText(l3, 68, 384, W - 136);
  });
  shBox(s.w + 0.2, s.h + 0.2, 0.10, s.x, s.y, -10.70, M.dark);
  [-1, 1].forEach(function (sg) {
    shBox(s.w + 0.3, 0.055, 0.13, s.x, s.y + sg * (s.h / 2 + 0.11), -10.685, M.gold);
  });
  var signPlane = shPlane(s.w, s.h, s.x, s.y, s.z, 0,
    shBasic({ map: bigTex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  signPlane.renderOrder = 1;

  /* ② 통화 전시실 안쪽 북벽(방 뉴스 TV 서쪽 빈 벽면) — 이어지는 안내판 */
  var q = WF.inner;
  var innerTex = shCanvasTex(1536, 416, function (c, W, H) {
    var g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#071324'); g.addColorStop(1, '#0e2544');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#d8b244'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16);
    c.strokeStyle = 'rgba(127,227,255,.30)'; c.lineWidth = 3; c.strokeRect(22, 22, W - 44, H - 44);
    shDrawLeftArrow(c, 52, 118, 100);
    c.textBaseline = 'middle'; c.textAlign = 'left';
    c.fillStyle = '#ffe9b0';
    var t1 = '국내상품관 유리통로';
    c.font = shFont(shFitPx(c, t1, 104, W - 460, 900), 900);
    c.fillText(t1, 230, 118, W - 300);
    c.fillStyle = '#9fd8ff';
    var t2 = '통화 전시실 끝 북쪽 문 · 해외주식/국내주식 6+6 테마';
    c.font = shFont(shFitPx(c, t2, 48, W - 124, 700), 700);
    c.fillText(t2, 52, 286, W - 104);
  });
  shBox(q.w + 0.16, q.h + 0.16, 0.08, q.x, q.y, -10.705, M.dark);
  var innerPlane = shPlane(q.w, q.h, q.x, q.y, q.z, 0,
    shBasic({ map: innerTex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  innerPlane.renderOrder = 1;

  /* ③ 바닥 유도 점선 화살표 — 중앙홀 → 통화 전시실 → x=-53.5 유리 통로 */
  WF.tex = shGuideArrowTex();
  WF.guide.forEach(function (seg) {
    var dx = seg.b[0] - seg.a[0], dz = seg.b[1] - seg.a[1];
    var L = Math.hypot(dx, dz);
    if (L < 0.2) return;
    var tex = WF.tex.clone(); tex.needsUpdate = true;
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, L / (seg.period || 1.05));
    var mat = shBasic({ map: tex, transparent: true, opacity: 0.86, depthWrite: false,
      side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    var grp = new THREE.Group();
    grp.position.set((seg.a[0] + seg.b[0]) / 2, seg.y, (seg.a[1] + seg.b[1]) / 2);
    grp.rotation.y = Math.atan2(-dx, -dz);        /* 그룹 로컬 -z = 진행 방향 */
    var m = new THREE.Mesh(new THREE.PlaneGeometry(seg.w || 0.86, L), mat);
    m.rotation.x = -Math.PI / 2;                  /* 평면 로컬 +y → 그룹 -z (화살촉이 진행 방향) */
    m.renderOrder = 2;
    grp.add(m);
    shAddScene(grp);
    WF.meshes.push(m);
  });
  void M;
}

/* ── 초기화 ───────────────────────────────────────────────────────────── */
function shInit() {
  if (SH.inited) return;
  SH.inited = true;
  shInjectDom();
  var finish = function (data) {
    if (!data || !data.regions) { SH.inited = false; return; }
    SH.data = data;
    SH.ready = true;
    try {
      shBuildAll();
      SH.built = true;
    } catch (e) {
      try { console.error('[stock_hall] build', e); } catch (e2) {}
      SH.inited = false;
    }
  };
  var fallback = window.__STOCKS_HALL_FALLBACK__ || null;
  if (location.protocol === 'file:') { finish(fallback); return; }
  var done = false;
  var fin = function (d) { if (done) return; done = true; finish(d && d.regions ? d : fallback); };
  fetch('stocks_hall.json', { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { fin(d); })
    .catch(function () { fin(null); });
  setTimeout(function () { if (!done) { done = true; finish(fallback); } }, 2800);
}

function shBuildAll() {
  shMakeWallMats();
  SH.M.hallWallMat = shBasic({ map: SH.M.hallWall });
  shBuildCorridor();
  shBuildHall();
  shBuildWing('south');
  shBuildWing('north');
  shBuildWayfinding();      /* 🧭 (?v=197) 중앙홀 방향 간판·통화실 안내판·바닥 유도 화살표 */
  shBuildHero();            /* 🎬 (?v=199) 월가 중앙홀 히어로 그래픽 업그레이드 + 전용 조명 프리셋 */
  /* 본관 1층 통화 전시실 북벽 문 위 안내 — 국내상품관 쪽 표지판은 복도 안에서 이미 세움 */
  void SH.demo;
}

/* 검증·디버그 API */
window.SH_API = {
  info: function () {
    var acts = Object.keys(SH.active);
    return {
      ready: !!SH.ready, built: !!SH.built,
      regions: ((SH.data && SH.data.regions) || []).map(function (r) {
        return { id: r.id, name: r.name, side: r.side, themes: r.themes.map(function (t) { return { id: t.id, name: t.name, n: t.stocks.length, stocks: t.stocks.map(function (s) { return s.ticker; }) }; }) };
      }),
      stockCount: SH.stockList.length,
      panelCount: SH.stockList.length * 5,
      activeTextures: acts,
      themeRooms: SH.themeRooms.map(function (r) { return { wing: r.wing, ti: r.ti, name: r.theme ? r.theme.name : null, west: r.west, cx: r.cx, zc: r.zc }; }),
      hall: SH_HALL, corridor: SH_CORR,
      lab3f: { open: !!SH3.open, built: !!SH3.built, locked: (typeof labLocked === 'function') ? !!labLocked() : null },
      wayfinding: { built: !!SH_WF.built, sign: SH_WF.sign, inner: SH_WF.inner, guideMeshes: SH_WF.meshes.length },
      basis: (SH.data && SH.data.meta && SH.data.meta.basis) || ''
    };
  },
  wayfinding: function () {
    return { built: !!SH_WF.built, sign: SH_WF.sign, inner: SH_WF.inner, guide: SH_WF.guide, meshes: SH_WF.meshes.length };
  },
  go: shGo,
  openStock: function (sid) { shOpenStockModal(sid, 0); return !!SH.stocks[sid]; },
  hit: shHit,
  nearest: shNearest,
  inZone: shInZone,
  lab: {
    enter: shLabEnter,
    open: shLabOpen,
    close: shLabClose,
    isOpen: function () { return !!SH3.open; },
    state: function () { return { open: !!SH3.open, built: !!SH3.built, player: { x: SH3.player.x, z: SH3.player.z, yaw: SH3.player.yaw }, items: SH3.items.length, modal: !!(document.getElementById('sh-modal') && !document.getElementById('sh-modal').classList.contains('hidden')), view: SH3.view, avBorrowed: !!SH3.av }; },
    view: function (x, z, yaw, pitch) { SH3.player.x = x; SH3.player.z = z; SH3.player.yaw = yaw; if (pitch != null) SH3.player.pitch = pitch; return true; },
    viewToggle: shLabViewToggle,
    viewSet: shLabViewSet,
    tap: function (i) { shLabTap(SH3.items[i]); }
  },
  items: function () { return SH3.items.map(function (it) { return { kind: it.kind, title: it.title, ti: it.ti, idx: it.idx }; }); },
  modalOpen: function () { var m = document.getElementById('sh-modal'); return !!m && !m.classList.contains('hidden'); },
  modalClose: shCloseModal,
  /* 🎬 (?v=199) 구역별 장면 분리(Scene Isolation) — 검증용 */
  isoSync: shIsoSync,
  iso: {
    state: function () { return shIsoStats(); },
    set: function (on) { shIsoApply(!!on, 'api'); return SH_ISO.on; },
    forceOff: function (v) { SH_ISO.forceOff = !!v; return !!SH_ISO.forceOff; },
    near: shIsoNear,
    want: shIsoWant
  }
};

/* ── 전역 공개 — template(__gallery·tower·로더)이 이 이름으로 읽는다 ── */
window.SH_HALL = SH_HALL; window.SH_CORR = SH_CORR; window.SH_WINGS = SH_WINGS; window.SH = SH; window.SH3 = SH3; window.SH_LAYER = SH_LAYER;
window.SH_ISO = SH_ISO; window.SH_HERO = SH_HERO; window.shLayerDeep = shLayerDeep; window.shAddScene = shAddScene; window.shNowMs = shNowMs; window.shIsoNear = shIsoNear;
window.shIsoWant = shIsoWant; window.shIsoAvatarLayer = shIsoAvatarLayer; window.shIsoApply = shIsoApply; window.shIsoSync = shIsoSync; window.shIsoStats = shIsoStats; window.SH_WF = SH_WF;
window.shClamp = shClamp; window.shRr = shRr; window.shFont = shFont; window.shFitPx = shFitPx; window.shFitText = shFitText; window.shWrap = shWrap;
window.shCanvasTex = shCanvasTex; window.shBasic = shBasic; window.shNum = shNum; window.shPct = shPct; window.shPrice = shPrice; window.shMoney = shMoney;
window.shVol = shVol; window.shChgColor = shChgColor; window.shInsight = shInsight; window.shMakeWallMats = shMakeWallMats; window.shTickerTexture = shTickerTexture; window.shBox = shBox;
window.shPlane = shPlane; window.shSolid = shSolid; window.shRound = shRound; window.shTextTex = shTextTex; window.shBuildCorridor = shBuildCorridor; window.shRadialTex = shRadialTex;
window.shScanTex = shScanTex; window.shStripTex = shStripTex; window.shBuildHall = shBuildHall; window.shBuildHero = shBuildHero; window.shHeroTick = shHeroTick; window.shBuildLift3F = shBuildLift3F;
window.shBuildWing = shBuildWing; window.SH_PW = SH_PW; window.SH_PH = SH_PH; window.SH_PGAP = SH_PGAP; window.SH_PY = SH_PY; window.SH_SIGN_Y = SH_SIGN_Y;
window.shStockPlaceholderTex = shStockPlaceholderTex; window.shBuildBooth = shBuildBooth; window.shDrawPanel = shDrawPanel; window.shUpdateActiveTextures = shUpdateActiveTextures; window.shActivateStock = shActivateStock; window.shDeactivateStock = shDeactivateStock;
window.shEsc = shEsc; window.shInjectDom = shInjectDom; window.shOpenModal = shOpenModal; window.shCloseModal = shCloseModal; window.shStockModalHtml = shStockModalHtml; window.shOpenStockModal = shOpenStockModal;
window.shOpenInfoModal = shOpenInfoModal; window.shNearest = shNearest; window.shHit = shHit; window.shGo = shGo; window.shTick = shTick; window.shLabBuild = shLabBuild;
window.shLabBoardHtml = shLabBoardHtml; window.shLabThemeHtml = shLabThemeHtml; window.shLabSlotHtml = shLabSlotHtml; window.shLabToast = shLabToast; window.shLabBind = shLabBind; window.shLabTapAt = shLabTapAt;
window.shLabTap = shLabTap; window.shLabEnter = shLabEnter; window.shLabViewLabel = shLabViewLabel; window.shLabViewSet = shLabViewSet; window.shLabViewToggle = shLabViewToggle; window.shLabAvatarBorrow = shLabAvatarBorrow;
window.shLabAvatarRestore = shLabAvatarRestore; window.shLabDispose = shLabDispose; window.shLabOpen = shLabOpen; window.shLabClose = shLabClose; window.shLabFrame = shLabFrame; window.shRectOf = shRectOf;
window.shInZone = shInZone; window.shClampWorld = shClampWorld; window.shClampCam = shClampCam; window.shGuideArrowTex = shGuideArrowTex; window.shDrawLeftArrow = shDrawLeftArrow; window.shDrawTempleIcon = shDrawTempleIcon;
window.shBuildWayfinding = shBuildWayfinding; window.shInit = shInit; window.shBuildAll = shBuildAll;
})();
