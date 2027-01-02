/* lab.js — ?v=201 1단계-B 지연 로딩 청크 · 원본 src/lab.js · build.py 가 생성(직접 수정하지 말 것) */
(function () {
'use strict';
var G = window.__G;
var $ = G.$; var OUT_LAYER = G.OUT_LAYER; var PANELS = G.PANELS; var PNL = G.PNL; var PRICES = G.PRICES; var hideOverlay = G.hideOverlay; var labCanvasTex = G.labCanvasTex; var labEsc = G.labEsc; var labLockBind = G.labLockBind; var labLocked = G.labLocked; var labRequireAdmin = G.labRequireAdmin; var makeNameTag = G.makeNameTag; var maxAniso = G.maxAniso; var pnlOnLabOrder = G.pnlOnLabOrder; var setFloor = G.setFloor; var setLayerDeep = G.setLayerDeep; var showOverlay = G.showOverlay; var state = G.state; var toast = G.toast; var updateCamera = G.updateCamera; var TW = G.TW; var twBox = G.twBox; var twCyl = G.twCyl; var twMarbleTexture = G.twMarbleTexture; var twSrgbMats = G.twSrgbMats; var twTextTexture = G.twTextTexture;
/* ══════════════════════════════════════════════════════════════════════════
   🔬 (?v=76) 3F 「독도국제무역 매매 정보 연구소」 변곡 연구실
   ──────────────────────────────────────────────────────────────────────────
   (2026-12-08 지시: "3층에 샌드박스에서 상품별 가격을 추격해 변곡점을 잡아내는
    연구실을 만들려 하는데 … 매일 매일 가격을 추적 하여 변곡점 여부와 원인을
    분석 하고 왜 그렇게 의견을 내는지 이유를 분명히 하고 1주후 1개월후 3개월후는
    추세가 어떻게 될것 같다는 분석도 하게해 … 다른 상품이 계속 추가 되니 여유 있게
    다른 상품 자리도 마련해 놓을것 … 부족한 점이 있으면 추후 변경할 수 있는 여지를")

   · 자리  2층 회의실(바닥 12.0 · 천장 16.6) 바로 위 — 3층 바닥 19층(=SEA 9m + 3×3.5m).
           기존 1·2층·120F·200F 와 겹치는 면이 하나도 없다.
   · 구조  바깥(OUT_LAYER) = 기단 밴드·기둥·커튼월·지붕 · 안쪽(층 0) = 바닥·벽·연구대
           안쪽은 3F 에 있을 때만 켠다(towerApplyFloor) — 1층 드로우콜을 늘리지 않는다.
   · 바닥  판을 만든 직후 Box3 로 **윗면을 실측**해 TW.Y3_WALK 에 넣는다.
           아바타가 바닥에 묻히거나 떠 보이지 않게(120F·200F 와 같은 규칙).
   · 내용  북쪽 벽 전체 요약 레이더 전광판 + 좌우 18개 연구대
           (앞 11석 = 추적 11종목, 뒤 7석 = 신규 상품 대기 슬롯).
   · 데이터 lab_research.json 을 fetch 해서 그린다(없으면 빌드 내장값).
           trading/export_lab_research.py 가 매일 갱신한다.
           (?v=83) 📈 매매중 수익률은 1층 수익율 판넬과 **같은 positions.json** 을 직접 읽는다
           (cache:'no-store', 연구실에 있는 동안 15분마다 다시 읽음) — lab_research.json 에
           구워진 옛 position 값(+0.0%)에 멈춰 있지 않고, 1층과 같은 소수점 2자리(+0.10%)로 보인다.
   · 조작  연구대를 누르거나 다가가 E → 종목 상세 연구 리포트 창(판단 근거 +
           1주·1개월·3개월 추세 + 기준선).
   · 판넬  (?v=87) 큰 종목별 판넬(1.74×1.74)·네이비 배경판·금색 테두리·스탠드 조명은 **삭제**.
           책상 위 모니터를 벽(panelX) 눈높이로 옮겨 세운 **벽 판넬 하나**만 남긴다.
           (?v=88) 회장님 "화면을 좀더 키워 너무작아 안보여" — 화면 한 변 0.60m → **1.15m**
           (가로·세로 약 1.9배, 면적 약 3.7배) · 눈높이 1.52m → 1.58m.
           (?v=89) 회장님 "좀더 키워줘" — 화면 한 변 1.15m → **1.50m**(면적 약 1.7배) ·
           눈높이 1.58m → 1.66m. 이웃 슬롯 z 간격 1.9m 에 테두리 포함 1.58m → 빈 공간 0.32m.
           판넬 아래 끝 0.87m 는 책상 상판(0.825m)보다 위이고, 판넬은 책상보다 0.9m 안쪽
           벽(x ±9.02)에 있어 책상을 가리지 않는다. 책상·의자는 연구대 구조로 유지.
   · 순서  (?v=87) 활성 종목은 **가나다 순**(localeCompare 'ko')으로 SLOT 01 부터 배치 —
           전광판·작은 판넬·리포트 탭·클릭이 모두 같은 인덱스 하나를 쓴다(빈 대기 슬롯은 뒤).
   · 지시  (?v=77) 전광판 오른쪽 끝 「👑 회장님 지시」 열 — 매수/매도/해제를
           리포트 창에서 터치하면 전광판·연구대 패널에 바로 반영된다.
           (?v=82) 이 기기(localStorage) + Supabase gallery_panels 에 함께 저장되어
           다른 기기·방문자도 최신 지시를 본다(관리자 PIN 확인 기기에서만 서버 저장).
           파일 쪽 기본값은 trading/chairman_orders.json → lab_research.json
           의 chairman_order 이며, 서버 저장값 > 이 기기값 > 파일값 순으로 이긴다.
   · ⏰ 지표 경계  (?v=97) 주요 거시지표(FOMC·CPI·WASDE·EIA) 발표 전후에는 종목 카드·판정 카드·
           벽 판넬에 작은 「⏰ 지표 경계」 배지가 붙고, 평상시에는 아무것도 보이지 않는다.
           값은 lab_research.json 의 slot.macro_event_guard (trading/macro_events.json 일정 · ±1시간).
   · 💰⚖️ 1계약 손익·권장 비중  (?v=98) 리포트 창에 「💰 1계약 예상 손익」(손절 −$ / 1차·2차 목표 +$ /
           손익비)과 「⚖️ 권장 진입 비중」(★ 고순도·일반 변곡 × 거시 경계) 카드를 더한다.
           값은 lab_research.json 의 slot.contract_pnl · slot.position_guide — 승수는
           metaverse-gallery/update_positions.py 의 MULTIPLIER(11종목 표준 계약 단위)로 서버가 계산한다.
   · ⏳🔗 경과일·쏠림  (?v=99) 종목 리포트 판정 카드에 **「⏳ D+며칠」 배지**를 달고(D+0~2 신선 ·
           D+3~5 경과 · D+6+ 노후 · 추격 주의), 같은 자산군(통화·에너지·귀금속·곡물·축산·금리·암호화폐)에서
           같은 방향이 겹치면 판정 카드 바로 아래에 **「🔗 동시 쏠림 경고」** 박스를 띄운다(겹칠 때만).
           값은 lab_research.json 의 slot.signal_aging · slot.correlation_warning(서버가 원장·positions 로 계산).
   · 🔮 반대 변곡  (?v=109→110) 리포트 맨 아래 「예상 반대 변곡 창」 카드 + 3F HUD 「🔮 반대 변곡」 단추.
           (?v=110) 회장님 "3층에 안 보여 → 전용 버튼 만들어" — 3층(PIN 인증)에서만 뜨는 HUD 단추를
           누르면 보유 종목(6AH27·NGF27·PAH27)을 칩 맨 앞에 둔 전용 창(#labFiModal)이 바로 열린다.
           카드 그림은 v=109 와 같은 labFiCardHtml 한 곳 — 리포트·전용 창이 같은 값을 같은 모양으로 그린다.
   ══════════════════════════════════════════════════════════════════════════ */

var LAB = {
  group: null, ext: null, roof: null,
  data: null, source: 'none', loading: false, promise: null,
  /* (?v=83) 1층 📈 매매중 수익율 판넬과 **같은 positions.json** 을 연구실도 직접 읽는다 */
  positions: null, positionsAsof: '', positionsAt: null,
  positionsLoading: false, positionsPromise: null,
  stations: [], board: { cv: null, ctx: null, tex: null, mesh: null, scan: null, last: 0 },
  cur: -1, fi: -1, WALK: 2.9, WALK_VIEW: 4.2, REACH: 6.0,
  /* (?v=89) 벽에 세운 판넬 — 화면 한 변 1.50m · 눈높이 1.66m · 클릭 판정 반폭 0.80m
     (v=88 의 1.15m·1.58m·0.62m 를 한 번 더 확대 — 3층에서도 폰 화면이 시원하게 차 보이도록)
     · 1.50 = 옆 슬롯 z 간격 1.90m 안에서 겹치지 않는 **최대 크기**. 테두리 포함 1.58m →
       이웃과 0.32m 빈 공간이 남고, v=88(1.15m) 대비 면적 약 1.7배(가로·세로 약 1.3배).
     · 1.66 → 판넬 아래 끝 1.66 - 0.75 - 0.04 = **0.87m** 로 책상 상판(0.825m)보다 위,
       위 끝 1.66 + 0.79 = 2.45m 로 서서 보면 시야에 꽉 찬다(천장 4.9m·벽 높이 여유).
     · 0.80 = PANEL_SIZE/2 + 0.05 → 보이는 화면(1.50m)+얇은 금색 테두리(1.575m) 가장자리와 일치.
       이웃 판정 상자는 z 로 0.15m 떨어져 서로 겹치지 않는다. */
  PANEL_SIZE: 1.50, PANEL_Y: 1.66, PANEL_HIT: 0.80,
  /* 📊 (?v=194) 좌우 황금 패널 U자 다이어그램 — diagrams/u_panels_meta.json + u_panel_N.png */
  u: { meta: null, loading: false, loaded: false, promise: null, bySlot: {}, imgs: {}, map: [], list: [], idx: 0, open: false, metaAt: 0, bound: false },
  glowMats: []
};

/* ══════════════════════════════════════════════════════════════
   👑 회장님 지시 (?v=77 → 서버 공유 ?v=82) — 매수 / 매도 / 해제
   · 파일 기본값  trading/chairman_orders.json → lab_research.json 의 chairman_order
   · 이 기기 지정값 localStorage(mg_chairman_orders_v1)
   · 서버 공유    Supabase gallery_panels — ticker_id `labord<종목>`, title `L1|<종목>|buy|sell|none`
                  (27F 매매일지와 같은 표·RPC 를 그대로 쓴다. 새 SQL 없음. 해제도 none 한 줄로 남긴다)
                  PIN 이 확인된 기기에서만 저장되고, 다른 기기·방문자도 **서버값을 먼저** 본다.
     'none' 은 「지시 없음」을 정한 값이라는 뜻(파일·로컬값을 덮는다).
   ══════════════════════════════════════════════════════════════ */
var LAB_ORDER = {
  KEY: 'mg_chairman_orders_v1',
  PREFIX: 'labord',
  TINY: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  map: null,      // 이 기기 + 서버를 합친 지금의 지시
  srv: {},        // 서버(gallery_panels)에서 읽은 지시
  pin: '',        // 이번 접속에서만 쓰는 관리자 PIN — 저장하지 않는다
  pending: {},    // PIN 이 없어 서버에 아직 못 올린 지시
  loading: false, loaded: false, busy: false
};

/* (?v=92) 지시 값은 문자열('buy'·'sell'·'none')과 객체({v,p,d,c}) 둘 다 받는다.
   · 문자열  : v=82 이전에 이 기기에 저장된 값·파일 기본값(lab_research.json chairman_order)과 그대로 호환
   · 객체    : 3F에서 누른 순간의 진입가(p)·진입일(d)·월물(c)을 함께 남겨
               1F 「매매중인 상품 수익율」 게시판이 그대로 받아 쓸 수 있게 한다 */
function labOrderNorm(v) {
  if (v == null) return null;
  if (typeof v === 'string') {
    return (v === 'buy' || v === 'sell' || v === 'none') ? { v: v, p: null, d: '', c: '' } : null;
  }
  if (typeof v === 'object') {
    var s = String(v.v || v.val || '');
    if (s !== 'buy' && s !== 'sell' && s !== 'none') return null;
    return {
      v: s,
      p: (v.p == null || !isFinite(+v.p)) ? null : +v.p,
      d: String(v.d || ''),
      c: String(v.c || '')
    };
  }
  return null;
}
function labOrderVal(v) {
  var n = labOrderNorm(v);
  return n ? n.v : null;
}
/* 오늘 날짜(KST, YYYY-MM-DD) — 3F 버튼을 누른 날을 진입일로 적는다 */
function labTodayKst() {
  try { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); } catch (e) { return ''; }
}

/* 이 기기에 저장된 지시만 */
function labOrderLocal() {
  var m = {};
  try {
    var raw = localStorage.getItem(LAB_ORDER.KEY);
    if (raw) {
      var o = JSON.parse(raw);
      if (o && typeof o === 'object') {
        for (var k in o) {
          var n = labOrderNorm(o[k]);
          if (n) m[String(k).toUpperCase()] = n;
        }
      }
    }
  } catch (e) { return {}; }
  return m;
}
function labOrderLocalWrite(m) {
  try { localStorage.setItem(LAB_ORDER.KEY, JSON.stringify(m || {})); return true; } catch (e) { return false; }
}

/* 이 기기 + 서버 — **서버값이 이긴다**(단, 이번에 아직 못 올린 pending 은 이 기기값 유지) */
function labOrderMap() {
  if (LAB_ORDER.map) return LAB_ORDER.map;
  var m = labOrderLocal();
  for (var k in LAB_ORDER.srv) {
    if (LAB_ORDER.pending[k]) continue;
    m[k] = LAB_ORDER.srv[k];
  }
  LAB_ORDER.map = m;
  return m;
}

/* ── 서버(gallery_panels) 읽기·쓰기 ─────────────────────────── */
function labOrderRowId(key) {
  return LAB_ORDER.PREFIX + String(key || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 24);
}
/* 서버 줄 제목 — L1|종목|side|진입가|진입일|월물(옛 3부분도 그대로 읽는다) */
function labOrderParseRow(r) {
  if (!r || !r.ticker_id || r.kind === 'empty') return null;   // 지운 줄은 무시
  var id = String(r.ticker_id);
  if (id.indexOf(LAB_ORDER.PREFIX) !== 0) return null;
  var t = String(r.title || '');
  if (t.slice(0, 3) !== 'L1|') return null;
  var p = t.split('|');
  var sym = String(p[1] || '').toUpperCase().trim();
  var v = String(p[2] || '').trim();
  if (!sym || (v !== 'buy' && v !== 'sell' && v !== 'none')) return null;
  var price = (p[3] != null && p[3] !== '' && isFinite(+p[3])) ? +p[3] : null;
  return { key: sym, val: v, price: price, date: String(p[4] || '').trim(),
           contract: String(p[5] || '').trim(), id: id };
}
function labOrderServerFetch() {
  if (typeof PANELS === 'undefined' || !PANELS || !PANELS.online || !PANELS.online()) return Promise.resolve(null);
  var q = 'gallery_panels?select=ticker_id,slot_no,title,kind&ticker_id=like.' + LAB_ORDER.PREFIX + '*';
  return PANELS.rest(q).then(function (rows) { return rows || []; }).catch(function () { return null; });
}
function labOrderPush(key, val, pin) {
  var n = labOrderNorm(val) || { v: 'none', p: null, d: '', c: '' };
  var id = labOrderRowId(key);
  /* (?v=92) 매수·매도는 누른 순간의 진입가·진입일(+월물)을 같이 남긴다 → 1F 게시판이 그대로 계산에 쓴다 */
  var title = 'L1|' + String(key).toUpperCase() + '|' + n.v;
  if (n.v !== 'none' && n.p != null && isFinite(+n.p)) {
    title += '|' + n.p + '|' + (n.d || labTodayKst());
    if (n.c) title += '|' + n.c;
  }
  var body = {
    pin_input: pin, p_ticker_id: id, p_slot_no: 2, p_video_id: null,
    p_title: title, p_kind: 'image', p_image_url: LAB_ORDER.TINY
  };
  return PANELS.rest('rpc/save_gallery_panel', { method: 'POST', body: body }).then(function (res) {
    var r = (Object.prototype.toString.call(res) === '[object Array]') ? res[0] : res;
    if (!r || !r.ok) throw new Error((r && r.error) || 'save');
    return r;
  });
}

/* 서버에서 지시를 읽어 합친다 — 3층에 들어올 때·새로고침 때 */
function labOrderLoad(force) {
  if (LAB_ORDER.loading) return Promise.resolve(LAB_ORDER.map);
  if (LAB_ORDER.loaded && !force) return Promise.resolve(LAB_ORDER.map);
  LAB_ORDER.loading = true;
  return labOrderServerFetch().then(function (rows) {
    LAB_ORDER.loading = false;
    if (rows === null) {
      /* 서버 설정(Supabase)이 아직 준비되기 전에 들어왔을 수 있다 — 2초 뒤 한 번 더 */
      if (!LAB_ORDER.retried) {
        LAB_ORDER.retried = true;
        setTimeout(function () { try { labOrderLoad(true); } catch (e) {} }, 2000);
      }
      return LAB_ORDER.map;           // 지금 화면 유지
    }
    var srv = {};
    (rows || []).forEach(function (r) {
      var o = labOrderParseRow(r);
      if (!o) return;
      srv[o.key] = { v: o.val, p: o.price, d: o.date, c: o.contract };   // (?v=92) 진입가·진입일까지 같이
    });
    LAB_ORDER.srv = srv;
    LAB_ORDER.loaded = true;
    LAB_ORDER.map = null;                              // 다시 합치게
    labOrderMap();
    try { labRefreshTextures(); } catch (e) { try { labDrawBoard(); } catch (e2) {} }
    var modal = $('labModal');
    if (modal && !modal.classList.contains('hidden')) labRender();
    return LAB_ORDER.map;
  });
}

/* PIN 확인 — 이번 접속 동안만 기억한다(저장하지 않는다) */
function labOrderNeedPin() {
  return !!(typeof PANELS !== 'undefined' && PANELS && PANELS.online && PANELS.online());
}
function labOrderPinSubmit() {
  var el = $('lab-ord-pin');
  var pin = (el && el.value ? String(el.value) : '').trim();
  if (pin.length < 4) { toast('관리자 PIN은 4자리 이상입니다', 2200); return; }
  LAB_ORDER.busy = true;
  function fail(msg) {
    LAB_ORDER.busy = false;
    toast(msg || 'PIN이 맞지 않습니다', 2600);
    labOrderRerender();
  }
  try {
    PANELS.verify(pin).then(function (res) {
      if (!res || !res.ok) return fail(res && res.error === 'net'
        ? 'PIN 확인 서버에 연결하지 못했습니다 — 잠시 후 다시 시도해 주세요.'
        : '🔒 PIN이 맞지 않습니다 — 이 기기에만 저장됩니다.');
      LAB_ORDER.pin = pin;
      /* 아직 못 올린 지시를 차례로 서버에 올린다 */
      var keys = Object.keys(LAB_ORDER.pending);
      var chain = Promise.resolve();
      keys.forEach(function (k) {
        var v = LAB_ORDER.pending[k];
        chain = chain.then(function () { return labOrderPush(k, v, pin); })
          .then(function () { LAB_ORDER.srv[k] = v; delete LAB_ORDER.pending[k]; })
          .catch(function () {});
      });
      chain.then(function () {
        LAB_ORDER.busy = false;
        var left = Object.keys(LAB_ORDER.pending).length;
        toast(left ? 'PIN 확인됨 — 일부 지시는 서버 저장에 실패했습니다' : '🟢 회장님 지시를 서버에 공유했습니다 — 다른 기기에서도 보입니다', 2800);
        labOrderRerender();
      });
    }).catch(function () { fail('PIN 확인 서버에 연결하지 못했습니다 — 잠시 후 다시 시도해 주세요.'); });
  } catch (e) { fail('PIN 확인 서버에 연결하지 못했습니다 — 잠시 후 다시 시도해 주세요.'); }
}

function labOrderKey(slot) {
  if (!slot) return '';
  return String(slot.symbol || slot.contract || '').toUpperCase().trim();
}

/* 이 종목의 **날것** 지시 — 'buy' · 'sell' · 'none'(이 기기에서 해제) · null(파일에도 없음) */
function labOrderRaw(slot) {
  if (!slot || slot.status !== 'active') return null;
  var key = labOrderKey(slot);
  var m = labOrderMap();
  if (key && m[key]) {
    var v = labOrderVal(m[key]);
    if (v) return v;
  }
  var f = slot.chairman_order;
  return (f === 'buy' || f === 'sell') ? f : null;
}

/* 이 종목에 적힌 진입 기록 — {v, p, d, c} (없으면 null). 1F 게시판·토스트가 같이 쓴다 */
function labOrderRecordOf(slot) {
  if (!slot || slot.status !== 'active') return null;
  var key = labOrderKey(slot);
  var m = labOrderMap();
  var n = key ? labOrderNorm(m[key]) : null;
  if (n) return n;
  var v = labOrderRaw(slot);
  return v ? { v: v, p: null, d: '', c: '' } : null;
}

/* 이 종목의 회장님 지시 — 'buy' · 'sell' · null */
function labOrderOf(slot) {
  var raw = labOrderRaw(slot);
  return (raw === 'buy' || raw === 'sell') ? raw : null;
}

function labOrderText(v) {
  return v === 'buy' ? '🟢 매수' : (v === 'sell' ? '🔴 매도' : '—');
}

/* ══════════════════════════════════════════════════════════════
   🎯 (?v=92) 「진입」 표기 — 조건을 다 갖춘 종목만 빨간 글씨로
   ──────────────────────────────────────────────────────────────
   회장님 지시: "3층 연구소에서 위 조건이 맞는 종목이 나오면 진입 이라고 빨간색 글씨로 표기해"
   ※ 아래 👑 매수/매도 버튼(사람이 누르는 지시)과는 별개 — **시스템이 계산한 조건**이다.

   ① ★ 고순도 변곡 — 엔진(export_lab_research.py)이 이미 판정한 verdict.high_purity
      (5.0점 이상 + 바닥 긴 꼬리 지지 / 천장 과열 신호 겹침)가 이 방향에 붙어 있으면 진입.
   ② 일반 변곡 — 점수가 기준(보통 3.0) 이상이면서 아래 세 가지를 **모두** 갖출 때만 진입:
      · 거시 : 달러인덱스·미10년·VIX 중 이 방향을 거스르는 신호가 없다
      · 수급 : COT·일별 OI 중 이 방향을 거스르는 신호가 없다(차근월물 OI ‘주의’는 제외)
      · 손익비: 목표(매수=저항 · 매도=지지)까지 거리 / 손절(levels.stop)까지 거리 ≥ 1.2
   ══════════════════════════════════════════════════════════════ */
var LAB_ENTRY = { RR_MIN: 1.2, SCORE_MIN: 3.0 };

function labEntrySignal(slot) {
  var out = { on: false, side: '', purity: false, score: null, thr: LAB_ENTRY.SCORE_MIN,
              macroOpp: 0, flowOpp: 0, rr: null, rrOk: false, scoreOk: false, note: '' };
  if (!slot || slot.status !== 'active') return out;
  var v = slot.verdict || {};
  var sc = v.score || {};
  var side = (v.side === 'buy' || v.side === 'sell') ? v.side : '';
  if (sc.threshold != null && isFinite(+sc.threshold)) out.thr = +sc.threshold;
  if (!side || v.hold) return out;
  out.side = side;
  out.score = isFinite(+sc[side]) ? +sc[side] : 0;
  var opp = side === 'buy' ? 'sell' : 'buy';
  var its = (slot.reasons && slot.reasons.items) || [];
  its.forEach(function (e) {
    if (!e || !e.tone) return;
    if (e.kind === 'macro' && e.tone === opp) out.macroOpp++;
    /* ‘warn’(차근월물 OI 비중·롤오버)은 방향을 거스르는 신호가 아니다 */
    if (e.kind === 'flow' && e.tone === opp) out.flowOpp++;
  });
  /* 손익비 — 목표(매수=저항 / 매도=지지)와 손절(levels.stop) */
  var L = slot.levels || {};
  var px = +slot.price;
  var tgt = side === 'buy' ? +L.resistance : +L.support;
  var stp = +L.stop;
  if (isFinite(px) && isFinite(tgt) && isFinite(stp)) {
    var reward = side === 'buy' ? (tgt - px) : (px - tgt);
    var risk = side === 'buy' ? (px - stp) : (stp - px);
    if (risk > 0) out.rr = Math.round((reward / risk) * 100) / 100;
  }
  out.rrOk = (out.rr != null && out.rr >= LAB_ENTRY.RR_MIN);
  out.scoreOk = out.score >= out.thr;
  out.purity = !!(v.high_purity && (v.purity_sides || []).indexOf(side) >= 0);
  if (out.purity) {
    out.on = true;
    out.note = '★ 고순도 변곡 — 5.0점 이상 + 꼬리·과열 겹침';
    return out;
  }
  out.on = out.scoreOk && out.macroOpp === 0 && out.flowOpp === 0 && out.rrOk;
  if (out.on) out.note = '점수 ' + out.score + '점 · 거시·수급 지지 · 손익비 ' + out.rr;
  return out;
}

/* ══════════════════════════════════════════════════════════════
   ★ (?v=127) ★ 고순도 영구 표기 — 데이터가 변해도 한 번 뜬 고순도는 화면에 남는다
   ──────────────────────────────────────────────────────────────
   · 실시간(live)  : slot.verdict.high_purity && 현재 방향이 purity_sides 에 있음
   · 박제(pinned)  : slot.high_purity_pinned — 원장(signal_ledger.json)에 영구 박제된
                     최근 ★ 고순도 기록(1주 채점 창 진행 중). export_lab_research.py 가 싣는다.
   · 표기          : 실시간이면 '★ 고순도' · 꺼졌으면 '★ 고순도(박제 · MM-DD 매수/매도)'
   ══════════════════════════════════════════════════════════════ */
function labHpShortDate(d) {
  var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || ''));
  return m ? (m[2] + '-' + m[3]) : String(d || '');
}
function labHpInfo(slot) {
  var v = (slot && slot.verdict) || {};
  var sides = v.purity_sides || [];
  var side = v.side || '';
  var live = !!(v.high_purity && side && sides.indexOf(side) >= 0);
  var pin = !!(slot && slot.high_purity_pinned);
  var pside = pin ? String(slot.high_purity_pinned_side || '') : '';
  var pdate = pin ? String(slot.high_purity_pinned_date || '') : '';
  var psideKr = pside === 'buy' ? '매수' : (pside === 'sell' ? '매도' : '');
  var pinTxt = pin ? ('★ 고순도(박제 · ' + labHpShortDate(pdate) + (psideKr ? ' ' + psideKr : '') + ')') : '';
  return {
    live: live, pinned: pin, side: side, pinnedSide: pside, pinnedDate: pdate,
    pinnedSideKr: psideKr,
    marked: live || pin,
    livePin: !!(live && pin && pside === side),
    badge: live ? '★ 고순도' : pinTxt,
    pinnedBadge: (!live && pin) ? pinTxt : '',
    shortBadge: live ? '★고순도' : (pin ? '★고순도(박제)' : '')
  };
}
/* ★ 고순도 승패율 — lab_research.json summary.high_purity_accuracy (서버가 원장에서 집계) */
function labHpAccOf(d) {
  var a = d && d.summary && d.summary.high_purity_accuracy;
  return (a && typeof a === 'object' && !a.error) ? a : (a && a.total ? a : null);
}
function labHpAccOne(win, label) {
  var b = (win && win[label]) || {};
  var rate = b.hit_rate_pct != null ? b.hit_rate_pct + '%' : '—';
  var prate = b.practical_hit_rate_pct != null ? b.practical_hit_rate_pct + '%' : '—';
  return { raw: b, hitRate: rate, practicalRate: prate };
}
function labHpAccBrief(d) {
  var a = labHpAccOf(d);
  if (!a) return '—';
  if (!a.total) return '기록 0건';
  var w = (a['1주'] || {});
  var pr = w.practical || {};
  var dec = labAccDecided(pr);
  if (!dec) return '채점 대기(실전 손절 기준)';
  return labSignedR(pr.expectancy_r) + ' · PF ' + labPfTxt(pr) + ' · ' + (pr.wins || 0) + '승 ' + (pr.losses || 0) + '패';
}
function labHpAccText(d) {
  var a = labHpAccOf(d);
  if (!a) return '★ 고순도 승패 — (자료 없음)';
  if (!a.total) return '★ 고순도 승패 · 기록 0건';
  var w = (a['1주'] || {});
  var pr = w.practical || {};
  var dec = labAccDecided(pr);
  if (!dec) return '★ 고순도 ' + (a.total || 0) + '건 · 채점 대기(실전 손절 기준)';
  return '★ 고순도 ' + (a.total || 0) + '건 · 기대값 ' + labSignedR(pr.expectancy_r) + ' · PF ' + labPfTxt(pr) +
    ' · ' + (pr.wins || 0) + '승 ' + (pr.losses || 0) + '패';
}

/* ══════════════════════════════════════════════════════════════
   🛡 (?v=130) 성적표 1차 대표 기준 — 실전 손절 기준 기대값(R)·수익계수(PF)·승패
   ──────────────────────────────────────────────────────────────
   · 데이터: lab_research.json summary.accuracy (서버 signal_grader 가 원장에서 집계)
   · 1차: expectancy_r(기대값 R) · profit_factor(PF) · practical_win_rate · wins/losses/breakeven/pending
   · 보조 참고: secondary_close_reference.close_7d/close_30d (기존 7일·30일 종가 방향 승률)
   ══════════════════════════════════════════════════════════════ */
function labAccOf(d) {
  var a = d && d.summary && d.summary.accuracy;
  return (a && typeof a === 'object' && !a.error) ? a : (a && (a['1주'] || a['1개월']) ? a : null);
}
function labAccWin(acc, label) { return (acc && acc[label]) || {}; }
function labAccClose(acc, key) {
  var s = (acc && acc.secondary_close_reference) || {};
  return s[key] || {};
}
function labAccDecided(b) {
  if (!b) return 0;
  if (b.practical_decided != null) return +b.practical_decided || 0;
  return (+b.wins || 0) + (+b.losses || 0) + (+b.breakeven || 0);
}
function labSignedR(v) {
  if (v == null) return '—';
  var n = +v;
  if (!isFinite(n)) return '—';
  return (n > 0 ? '+' : (n < 0 ? '−' : '')) + Math.abs(n).toFixed(2) + 'R';
}
function labPfTxt(b) {
  if (!b) return '—';
  if (b.profit_factor != null && isFinite(+b.profit_factor)) return (+b.profit_factor).toFixed(2);
  if (b.profit_factor_display && b.profit_factor_display !== '—') return b.profit_factor_display;
  return '—';
}
function labAccText(d) {
  var a = labAccOf(d);
  if (!a) return '🛡 실전 성적 — 자료 없음';
  var b = labAccWin(a, '1주');
  if (!labAccDecided(b)) return '🛡 실전 성적 — 채점 대기(실전 손절 기준)';
  return '🛡 실전 기대값 ' + labSignedR(b.expectancy_r) + ' · PF ' + labPfTxt(b) +
    ' · ' + (b.wins || 0) + '승 ' + (b.losses || 0) + '패';
}
function labAccBrief(d) {
  var a = labAccOf(d);
  if (!a) return '—';
  var b = labAccWin(a, '1주');
  if (!labAccDecided(b)) return '채점 대기(실전 손절 기준)';
  return labSignedR(b.expectancy_r) + ' · PF ' + labPfTxt(b) + ' · ' + (b.wins || 0) + '승 ' + (b.losses || 0) + '패';
}
function labAccCloseTxt(b) {
  if (!b || b.hit_rate_pct == null) return '—';
  return b.hit_rate_pct + '% (' + (b.win || 0) + '승 ' + (b.loss || 0) + '패)';
}

/* 🛡 (?v=130) 성적표 카드 — 전체 요약 맨 위. 실전 손절 기준 기대값(R)·PF가 맨 앞 1차 지표. */
function labAccuracyCard(d) {
  var a = labAccOf(d);
  if (!a) {
    return '<div class="lab-card lab-hpa lab-acc">' +
      '<div class="lab-h"><span>🛡️ 성적표 — 실전 손절 기준 <i class="lab-acc-tag">1차 대표</i></span><span class="lab-hpa-total">기대값(R) · PF · 승패</span></div>' +
      '<p class="lab-empty">성적표 자료를 준비 중입니다.</p>' +
    '</div>';
  }
  var cols = ['1주', '1개월'].map(function (label) {
    var b = labAccWin(a, label);
    var dec = labAccDecided(b);
    return '<div class="lab-hpa-col">' +
      '<div class="lab-hpa-h">' + label + ' <small class="lab-acc-mini">' + (dec ? '실전 손절 기준' : '채점 대기(실전 손절 기준)') + '</small></div>' +
      '<div class="lab-hpa-r big"><span>기대값(R)</span><b>' + labEsc(dec ? labSignedR(b.expectancy_r) : '—') + '</b></div>' +
      '<div class="lab-hpa-r big"><span>수익계수(PF)</span><b>' + labEsc(dec ? labPfTxt(b) : '—') + '</b></div>' +
      '<div class="lab-hpa-r"><span>실전 승률</span><b>' + labEsc(b.practical_win_rate != null ? b.practical_win_rate + '%' : '—') + '</b></div>' +
      '<div class="lab-hpa-r"><span>승 / 패' + (b.breakeven ? ' / 보합' : '') + '</span><b>' + (b.wins || 0) + '승 ' + (b.losses || 0) + '패' + (b.breakeven ? ' · 보합 ' + b.breakeven : '') + '</b></div>' +
      '<div class="lab-hpa-r"><span>실전 손익비</span><b>' + labEsc(b.realized_rr != null ? b.realized_rr : '—') + '</b></div>' +
      '<div class="lab-hpa-r"><span>대기</span><b>' + (b.pending || 0) + '건' + (b.untracked_stop ? ' · 미봉인 ' + b.untracked_stop : '') + '</b></div>' +
    '</div>';
  }).join('');
  var noDec = !labAccDecided(labAccWin(a, '1주')) && !labAccDecided(labAccWin(a, '1개월'));
  var waitN = (labAccWin(a, '1주').pending != null ? labAccWin(a, '1주').pending : 0);
  var c7 = labAccClose(a, 'close_7d'), c30 = labAccClose(a, 'close_30d');
  return '<div class="lab-card lab-hpa lab-acc">' +
    '<div class="lab-h"><span>🛡️ 성적표 — 실전 손절 기준 <i class="lab-acc-tag">1차 대표</i></span><span class="lab-hpa-total">기대값(R) · PF · 승패</span></div>' +
    (noDec ? '<p class="lab-acc-wait">⏳ 채점 대기(실전 손절 기준) — 손절선을 봉인한 ' + waitN + '건의 7일·30일 창이 끝나면 기대값(R)·PF가 쌓입니다.</p>' : '') +
    '<div class="lab-hpa-cols">' + cols + '</div>' +
    '<div class="lab-acc-sub"><span>보조 참고 · 종가 방향 승률</span><b>7일 ' + labEsc(labAccCloseTxt(c7)) + ' · 30일 ' + labEsc(labAccCloseTxt(c30)) + '</b></div>' +
    '<p class="lab-sub2">' + labEsc(a.note || '') + '</p>' +
  '</div>';
}


/* 리포트 창 ‘🎯 진입 조건’ 카드 — 왜 진입인지 / 왜 아닌지 그대로 보여 준다 */
function labEntryCardHtml(s) {
  var e = labEntrySignal(s);
  if (!e.side) return '';
  function mark(ok) {
    return '<b class="' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓' : '✕') + '</b>';
  }
  var rrTxt = (e.rr == null) ? '—' : e.rr.toFixed(2);
  return '<div class="lab-card lab-entrycard' + (e.on ? ' on' : '') + '">' +
    '<div class="lab-h"><span>🎯 진입 조건</span>' +
      '<span class="lab-entry' + (e.on ? ' on' : '') + '">' + (e.on ? '진입' : '미충족') + '</span></div>' +
    '<div class="lab-entryrows">' +
      '<div class="r">' + mark(e.scoreOk) + ' 점수 <b>' + labMoney(e.score) + '</b> / 기준 ' + labMoney(e.thr) + '점</div>' +
      (e.purity ? '<div class="r">' + mark(true) + ' ★ 고순도 변곡(5.0점 이상 + 꼬리·과열 겹침)</div>' : '') +
      ((!e.purity && labHpInfo(s).pinned) ? '<div class="r">★ ' + labEsc(labHpInfo(s).pinnedBadge) + ' — 오늘 판정은 고순도 조건이 꺼져 있어 표시만 유지합니다</div>' : '') +
      '<div class="r">' + mark(e.macroOpp === 0) + ' 거시(달러인덱스·금리·VIX) 거스르는 신호 ' + e.macroOpp + '개</div>' +
      '<div class="r">' + mark(e.flowOpp === 0) + ' 수급(COT·OI) 거스르는 신호 ' + e.flowOpp + '개</div>' +
      '<div class="r">' + mark(e.rrOk) + ' 손익비 <b>' + rrTxt + '</b> / 기준 ' + LAB_ENTRY.RR_MIN + '</div>' +
    '</div>' +
    '<p class="lab-sub2">' + (e.on
      ? (e.purity
        ? '★ 고순도 변곡(5.0점 이상 + 꼬리·과열 겹침)이라 진입으로 표기합니다 — 전광판·판넬·이 창에 빨간 「진입」.'
        : '점수·거시·수급·손익비를 모두 갖췄습니다 — 전광판·판넬·이 창에 빨간 「진입」으로 표기됩니다.')
      : '진입 조건 전체를 갖춘 종목만 빨간 「진입」으로 표기합니다(매수·매도 방향 지시와는 별개).') + '</p>' +
  '</div>';
}

/* ══════════════════════════════════════════════════════════════
   (?v=98) 💰 1계약 예상 손익 · ⚖️ 권장 진입 비중
   · 값은 lab_research.json 의 slot.contract_pnl / slot.position_guide (서버가 계산)
   · 승수는 metaverse-gallery/update_positions.py 의 MULTIPLIER — 화면은 숫자만 그린다
   ══════════════════════════════════════════════════════════════ */
function labUsd(v) {
  if (v == null || v === '') return '—';
  var n = +v;
  if (!isFinite(n)) return '—';
  var a;
  try { a = Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 0 }); } catch (e) { a = String(Math.abs(n)); }
  return (n > 0 ? '+$' : (n < 0 ? '−$' : '$')) + a;
}
function labPriceTxt(v, dec) {
  var n = +v;
  if (!isFinite(n)) return '—';
  var d = isFinite(+dec) ? Math.max(0, Math.min(6, Math.round(+dec))) : 2;
  try { return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  catch (e) { return String(n); }
}
function labContractPnlHtml(s) {
  var c = s && s.contract_pnl;
  if (!c) return '';
  var spec = c.contract_spec || {};
  var mult = +spec.multiplier;
  var head = '<div class="lab-h"><span>💰 1계약 예상 손익</span>' +
    (c.side_label && c.side ? '<span class="lab-cpnl-side">' + labEsc(c.side_label) + ' 기준</span>' : '') + '</div>';
  if (!c.available) {
    return '<div class="lab-card lab-cpnl" id="lab-cpnl">' + head +
      '<p class="lab-empty">' + labEsc(c.note || '계산할 수 있는 진입·손절·목표가가 없습니다.') + '</p>' +
      (isFinite(mult) && mult > 0
        ? '<p class="lab-sub2">1계약 × ' + labEsc(mult.toLocaleString('en-US')) +
          (spec.unit ? ' · ' + labEsc(spec.unit) : '') + '</p>'
        : '') +
    '</div>';
  }
  var dec = s.decimals;
  var rr = (c.rr_ratio == null) ? '—' : (+c.rr_ratio).toFixed(2);
  var chips = '<span class="rr">손익비 <b>1:' + rr + '</b></span>' +
    (c.entry != null ? '<span>' + labEsc(c.entry_basis || '진입') + ' ' + labPriceTxt(c.entry, dec) + '</span>' : '') +
    (c.stop != null ? '<span>손절 ' + labPriceTxt(c.stop, dec) + '</span>' : '') +
    (isFinite(mult) && mult > 0 ? '<span>1계약 × ' + labEsc(mult.toLocaleString('en-US')) +
      (spec.unit ? ' · ' + labEsc(spec.unit) : '') + '</span>' : '');
  return '<div class="lab-card lab-cpnl" id="lab-cpnl">' + head +
    '<div class="lab-pnl3">' +
      '<div class="risk">손절<b>' + labUsd(c.risk_usd != null ? -Math.abs(c.risk_usd) : null) + '</b></div>' +
      '<div class="t1">1차 목표<b>' + (c.tp1_usd == null ? '—' : labUsd(Math.abs(c.tp1_usd))) + '</b></div>' +
      '<div class="t2">2차 목표<b>' + (c.tp2_usd == null ? '—' : labUsd(Math.abs(c.tp2_usd))) + '</b></div>' +
    '</div>' +
    '<div class="lab-pnl-meta">' + chips + '</div>' +
    '<p class="lab-sub2">' + labEsc(c.note || '') +
      (c.targets_source ? ' 목표: ' + labEsc(c.targets_source) + '.' : '') + '</p>' +
  '</div>';
}
function labGuideHtml(s) {
  var g = s && s.position_guide;
  if (!g) return '';
  var tone = g.grade === 'high' ? 'gold' : (g.grade === 'normal' ? 'normal' : 'zero');
  return '<div class="lab-card lab-guide ' + tone + '" id="lab-guide">' +
    '<div class="lab-h"><span>⚖️ 권장 진입 비중</span>' +
      '<span class="lab-guide-grade">' + labEsc(g.grade_label || '') + '</span></div>' +
    '<div class="lab-guide-big">' + labEsc(g.pct_label || '—') + '</div>' +
    '<p class="lab-sub2">' + labEsc(g.reason || '') + '</p>' +
  '</div>';
}

/* ══════════════════════════════════════════════════════════════
   (?v=99) ⏳ 신호 경과일 · 🔗 같은 방향 쏠림 경고
   · 값은 lab_research.json 의 slot.signal_aging / slot.correlation_warning (서버가 계산)
   · 경과일은 원장(signal_ledger.json) 기록만으로 센다 — 화면은 받은 값을 그리기만 한다
   · 쏠림 경고는 겹치는 것이 있을 때만 만들어진다(없으면 null → 아무것도 안 그린다)
   ══════════════════════════════════════════════════════════════ */
function labAgingTip(a) {
  if (!a) return '';
  var bits = [];
  if (a.note) bits.push(a.note);
  if (a.start_date) bits.push('시작일 ' + a.start_date + ' · 기준 ' + (a.today || '') + ' (한국시간)');
  return bits.join(' ');
}
function labAgingChip(s) {
  var a = (s && s.signal_aging) || null;
  if (!a) return '';
  var g = a.grade === 'stale' ? 'stale' : (a.grade === 'aging' ? 'aging' : 'fresh');
  return '<span class="lab-aging ' + g + '" title="' + labEsc(labAgingTip(a)) + '">⏳ ' +
    labEsc(a.badge || ('D+' + (a.days_elapsed || 0))) + '</span>';
}
function labCorrHtml(s) {
  var c = (s && s.correlation_warning) || null;
  if (!c || !c.active) return '';
  var tone = c.tone === 'caution' ? 'caution' : 'info';
  var rows = '';
  var others = c.others || [];
  for (var i = 0; i < others.length; i++) {
    var o = others[i];
    var tag = o.held ? '보유 중' : (o.order ? '회장님 지시' : '오늘 신호');
    var val = (o.held && o.entry_price != null)
      ? ('진입 ' + o.entry_price + (o.return_pct != null ? ' · ' + (o.return_pct > 0 ? '+' : '') + o.return_pct + '%' : ''))
      : tag;
    rows += '<div class="lab-corr-row"><b>' + labEsc(o.name || '') + '</b><span>' + labEsc(c.side_label || '') +
      '</span><i>' + labEsc(val) + '</i></div>';
  }
  return '<div class="lab-card lab-corr ' + tone + '" id="lab-corr">' +
    '<div class="lab-h"><span>' + labEsc(c.headline || '🔗 동시 쏠림 주의') + '</span>' +
      '<span class="lab-corr-badge">' + (tone === 'caution' ? '비중 주의' : '참고') + '</span></div>' +
    (c.detail ? '<p class="lab-corr-detail">' + labEsc(c.detail) + '</p>' : '') +
    (rows ? '<div class="lab-corr-rows">' + rows + '</div>' : '') +
    '<p class="lab-sub2">' + labEsc(c.note || '') + '</p>' +
  '</div>';
}

function labOrderRerender() {
  try { labRefreshTextures(); } catch (e) { try { labDrawBoard(); } catch (e2) {} }
  var modal = $('labModal');
  if (modal && !modal.classList.contains('hidden')) {
    var scroll = 0;
    var body0 = $('lab-body');
    if (body0) scroll = body0.scrollTop;
    labRender();
    var body1 = $('lab-body');
    if (body1) body1.scrollTop = scroll;
  }
}

/* 3F에서 누른 순간의 진입 기록을 만든다 (?v=92)
   · 이미 1F 게시판(positions.json)에 **같은 방향**으로 보유 중인 종목 → 그 실제 진입가를 그대로 쓴다
   · 신규(또는 반대 방향으로 뒤집기) → 지금 시세(화면 live → 판정 종가 → prices.json)
   · 날짜는 회장님 지시대로 **누른 날(오늘, KST)**. 이미 보유 중인 종목의 1F 표시는 positions.json 의
     실제 진입일을 그대로 쓰므로 화면이 흔들리지 않는다. */
function labSlotQuote(slot) {
  if (!slot) return null;
  var lv = slot.live || {};
  if (isFinite(+lv.price) && +lv.price > 0) return +lv.price;
  if (isFinite(+slot.price) && +slot.price > 0) return +slot.price;
  try {
    if (typeof PRICES !== 'undefined' && PRICES && PRICES.items) {
      var it = PRICES.items[slot.symbol];
      if (it && isFinite(+it.price) && +it.price > 0) return +it.price;
    }
  } catch (e) {}
  return null;
}
function labOrderRecord(slot, v) {
  var today = labTodayKst();
  var rec = { v: v, p: null, d: today, c: String(slot.contract || slot.next_contract || '') };
  var pos = null;
  try { pos = labPositionOf(slot); } catch (e) {}
  var cur = labSlotQuote(slot);
  if (pos && String(pos.side || 'buy') === v && isFinite(+pos.entry_price) && +pos.entry_price > 0) {
    rec.p = +pos.entry_price;                       // 실제 진입가 유지
    if (pos.contract) rec.c = pos.contract;
    return rec;
  }
  if (cur != null) {
    var dec = +slot.decimals;
    rec.p = isFinite(dec) ? +(+cur).toFixed(dec) : +cur;
  } else if (pos && isFinite(+pos.price) && +pos.price > 0) {
    rec.p = +pos.price;
  }
  return rec;
}

/* 회장님이 터치한 순간 — 이 기기에 바로 저장하고, 1F 게시판을 즉시 갱신하고, PIN 이 있으면 서버에도 올린다 */
function labSetOrder(i, val) {
  var slot = labSlotData(i);
  if (!slot || slot.status !== 'active') return false;
  var key = labOrderKey(slot);
  if (!key) return false;
  var m = labOrderMap();
  var v = (val === 'buy' || val === 'sell') ? val : 'none';
  var rec = (v === 'none') ? { v: 'none', p: null, d: labTodayKst(), c: '' } : labOrderRecord(slot, v);
  m[key] = rec;
  labOrderLocalWrite(m);
  labOrderRerender();
  /* (?v=92) 1F 「매매중인 상품 수익율」 게시판 — 누른 즉시 다시 계산·다시 그리기 */
  try { if (typeof pnlOnLabOrder === 'function') pnlOnLabOrder(key, rec.v, rec.p, rec.d, rec.c); } catch (e) {}
  var nm = slot.name || slot.symbol || '종목';
  var label = (v === 'buy' ? '🟢 매수' : (v === 'sell' ? '🔴 매도' : '지시 해제'));
  var where = (v === 'none') ? '1F 게시판에서 내렸습니다' : '1F 「매매중인 상품 평가손익」 게시판에 올렸습니다';

  if (!labOrderNeedPin()) {
    toast('👑 ' + nm + ' — ' + label + ' · ' + where, 2400);
    return true;
  }
  if (LAB_ORDER.pin) {
    LAB_ORDER.busy = true;
    labOrderPush(key, rec, LAB_ORDER.pin).then(function () {
      LAB_ORDER.busy = false;
      LAB_ORDER.srv[key] = rec;
      delete LAB_ORDER.pending[key];
      toast('👑 ' + nm + ' — ' + label + ' · ' + where + ' (서버 공유 완료)', 2600);
      labOrderRerender();
    }).catch(function (e) {
      LAB_ORDER.busy = false;
      LAB_ORDER.pending[key] = rec;
      toast('👑 ' + nm + ' — ' + label + ' · 이 기기와 1F 게시판에는 반영, 서버 공유는 실패(' +
        ((e && e.message) === 'pin' ? 'PIN 불일치' : '연결') + ')했습니다', 3000);
      labOrderRerender();
    });
    return true;
  }
  /* PIN 을 아직 모르면 — 이 기기에 저장해 두고, 창에 PIN 줄을 띄운다 */
  LAB_ORDER.pending[key] = rec;
  toast('👑 ' + nm + ' — ' + label + ' · ' + where + '. PIN을 넣으면 방문객 모두에게도 보입니다', 3000);
  labOrderRerender();
  return true;
}

function labRoundRect(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r);
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}

/* 지시 배지 — 전광판(중심 x) 한 칸. 지시가 없으면 연한 회색 '—' */
function labOrderPill(c, cx, cy, ord, w, h) {
  var F = '900 %spx "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  var fs = Math.round(h * 0.8);
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (ord !== 'buy' && ord !== 'sell') {
    c.fillStyle = 'rgba(150,185,200,.5)';
    c.font = F.replace('%s', String(fs));
    c.fillText('—', cx, cy);
    c.restore();
    return;
  }
  var buy = (ord === 'buy');
  labRoundRect(c, cx - w / 2, cy - h / 2, w, h, h / 2);
  c.fillStyle = buy ? 'rgba(63,224,138,.20)' : 'rgba(255,107,107,.20)';
  c.fill();
  c.strokeStyle = buy ? 'rgba(63,224,138,.62)' : 'rgba(255,107,107,.62)';
  c.lineWidth = 2;
  c.stroke();
  c.fillStyle = buy ? '#7df0b0' : '#ff8f8f';
  c.font = F.replace('%s', String(fs));
  c.fillText(buy ? '🟢 매수' : '🔴 매도', cx, cy + 1);
  c.restore();
}

/* ── 색·재질 ─────────────────────────────────────────────── */
function labMats() {
  if (LAB.M) return LAB.M;
  function m(c, rough, metal, em, ei) {
    var x = new THREE.MeshStandardMaterial({
      color: c, roughness: rough == null ? 0.8 : rough, metalness: metal || 0,
      emissive: em || 0x000000, emissiveIntensity: ei || 0
    });
    x.color.convertSRGBToLinear();
    if (em) x.emissive.convertSRGBToLinear();
    return x;
  }
  var floorTex = twMarbleTexture('#15243b', 'rgba(150,196,226,.28)', 1.7);
  floorTex.repeat.set(7, 6);
  var floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.7, metalness: 0.1 });
  floorMat.color.convertSRGBToLinear();
  LAB.M = twSrgbMats({
    navy: m(0x101a2c, 0.62, 0.18),
    ceil: m(0x1b2740, 0.7, 0.2),
    wall: m(0x1d2b44, 0.68, 0.2),
    navyDeep: m(0x0a111d, 0.7, 0.12),
    steel: m(0x2b3648, 0.42, 0.55),
    steel2: m(0x1a2331, 0.5, 0.4),
    floor: floorMat,
    floorLine: new THREE.MeshBasicMaterial({ color: 0x5fd6d0, transparent: true, opacity: 0.42, toneMapped: false }),
    gold: m(0xd8b344, 0.3, 0.42, 0x3a2a08, 0.5),
    goldDark: m(0x9a7a22, 0.42, 0.34, 0x241a05, 0.4),
    teal: m(0x18a5a0, 0.35, 0.3, 0x06413f, 0.9),
    tealGlow: new THREE.MeshBasicMaterial({ color: 0x6ff2ea, toneMapped: false }),
    lamp: new THREE.MeshBasicMaterial({ color: 0xffe9c6, toneMapped: false }),
    desk: m(0x1d2739, 0.5, 0.35),
    deskTop: m(0x2b3a52, 0.35, 0.45),
    glass: new THREE.MeshStandardMaterial({
      color: 0xcfeaff, roughness: 0.05, metalness: 0.03, transparent: true, opacity: 0.10,
      side: THREE.DoubleSide, depthWrite: false
    }),
    screen: new THREE.MeshBasicMaterial({ color: 0x0b2b32, toneMapped: false }),
    clear: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  });
  return LAB.M;
}

/* ══════════════════════════════════════════════════════════════
   🏗️ 바깥 — 2층 회의실 위에 얹히는 3층 매스(기단·기둥·유리·지붕)
   OUT_LAYER 전용이라 1층 실내·2층 창에서는 보이지 않고,
   해변 데크·타워 전경에서만 보인다(120F·200F 외관과 같은 규칙).
   ══════════════════════════════════════════════════════════════ */
function labBuildExterior() {
  var R = TW.LAB, Y = R.y;
  var g = new THREE.Group();
  g.name = 'lab-3f-exterior';
  state.scene.add(g);
  LAB.ext = g;
  var M = labMats();
  var w = R.x1 - R.x0, d = R.z1 - R.z0, cx = (R.x0 + R.x1) / 2, cz = (R.z0 + R.z1) / 2;

  /* 기단 — 2층 천장(16.6) 위에서 3층 바닥 **아래**까지. 2층 유리 상자보다 조금 넓다.
     ⚠️ 기단·금장 띠의 윗면을 3층 바닥면(19.5)과 같은 높이에 두면 바닥과 정확히 겹쳐
     폰 GPU 에서 바닥이 금빛으로 지글거린다 — 0.3m 아래에서 끝낸다. */
  var bandBot = 16.94;
  var bandH = Y - 0.3 - bandBot;
  g.add(twBox(w + 0.9, bandH, d + 0.9, cx, bandBot + bandH / 2, cz, M.steel2));
  g.add(twBox(w + 1.1, 0.16, d + 1.1, cx, Y - 0.62, cz, M.gold));
  g.add(twBox(w + 1.1, 0.12, d + 1.1, cx, bandBot + 0.06, cz, M.goldDark));
  /* 기단 띠 조명 — 밖에서 보면 3층이 또렷한 한 층으로 읽힌다 */
  [bandBot + 0.42, Y - 0.92].forEach(function (ly) {
    g.add(twBox(w + 1.02, 0.08, d + 1.02, cx, ly, cz, M.tealGlow));
  });
  for (var lx2 = R.x0 + 1.6; lx2 < R.x1; lx2 += 3.2) {
    g.add(twBox(0.08, bandH - 0.7, 0.06, lx2, bandBot + bandH / 2, R.z1 + 0.48, M.goldDark));
    g.add(twBox(0.06, bandH - 0.7, 0.08, R.x1 + 0.48, bandBot + bandH / 2, lx2 - 1.4, M.goldDark));
  }

  /* 기둥 — 1층 지붕(6.6)에서 기단까지. 2층 유리 상자(x ±8) 바깥이라 창을 가리지 않는다. */
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) {
    var px = cx + q[0] * (w / 2 - 1.1), pz = cz + q[1] * (d / 2 - 1.1);
    var h = (Y - 0.34) - 6.6;
    g.add(twBox(0.72, h, 0.72, px, 6.6 + h / 2, pz, M.steel));
    g.add(twBox(0.9, 0.16, 0.9, px, Y - 0.42, pz, M.gold));
    g.add(twBox(0.9, 0.16, 0.9, px, 6.68, pz, M.goldDark));
  });

  /* 커튼월 — 4면 유리 + 금장 창틀 */
  var H = R.h;
  g.add(twBox(w, H, 0.1, cx, Y + H / 2, R.z0, M.glass));
  g.add(twBox(w, H, 0.1, cx, Y + H / 2, R.z1, M.glass));
  g.add(twBox(0.1, H, d, R.x0, Y + H / 2, cz, M.glass));
  g.add(twBox(0.1, H, d, R.x1, Y + H / 2, cz, M.glass));
  for (var bx = R.x0; bx <= R.x1 + 0.01; bx += 2.4) {
    g.add(twBox(0.16, H, 0.16, bx, Y + H / 2, R.z0, M.goldDark));
    g.add(twBox(0.16, H, 0.16, bx, Y + H / 2, R.z1, M.goldDark));
  }
  for (var bz = R.z0; bz <= R.z1 + 0.01; bz += 2.4) {
    g.add(twBox(0.16, H, 0.16, R.x0, Y + H / 2, bz, M.goldDark));
    g.add(twBox(0.16, H, 0.16, R.x1, Y + H / 2, bz, M.goldDark));
  }

  /* 지붕 + 금장 테두리 + 옥상 레이더 */
  g.add(twBox(w + 1.2, 0.5, d + 1.2, cx, Y + H + 0.55, cz, M.navyDeep));
  g.add(twBox(w + 1.5, 0.18, d + 1.5, cx, Y + H + 0.88, cz, M.gold));
  var domeY = Y + H + 0.98;
  g.add(twCyl(cx, cz, 1.5, domeY, 0.35, 20, M.steel, 1.5));
  var dish = new THREE.Mesh(new THREE.SphereGeometry(1.15, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
    new THREE.MeshStandardMaterial({ color: 0xd7dfe8, roughness: 0.42, metalness: 0.5, side: THREE.DoubleSide }));
  dish.position.set(cx, domeY + 1.35, cz);
  dish.rotation.x = Math.PI * 0.62;
  g.add(dish);
  g.add(twBox(0.14, 1.6, 0.14, cx, domeY + 0.8, cz, M.steel2));

  /* 간판 — 남쪽·동쪽에서 보이게 */
  var sign = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 0.92),
    new THREE.MeshBasicMaterial({
      map: twTextTexture([{ text: '3F  변곡 연구실 · 독도국제무역 매매 정보 연구소', size: 74, color: '#ffe9b0' }], { W: 1200, H: 120 }),
      transparent: true, toneMapped: false
    }));
  sign.position.set(cx, Y + H + 1.35, R.z1 + 0.62);
  g.add(sign);
  var signE = sign.clone();
  signE.position.set(R.x1 + 0.62, Y + H + 1.35, cz);
  signE.rotation.y = Math.PI / 2;
  g.add(signE);

  /* 창가 실루엣 띠 — 밖에서 보면 3층이 '일하는 층'으로 보인다(안에서는 등지고 있어 안 보임) */
  [[R.z1 + 0.06, 0], [R.x1 + 0.06, Math.PI / 2]].forEach(function (f, i) {
    var strip = new THREE.Mesh(new THREE.PlaneGeometry(i === 0 ? w - 1.2 : d - 1.2, 1.15),
      new THREE.MeshBasicMaterial({
        map: labWindowStripTexture(), transparent: true, opacity: 0.9,
        toneMapped: false, depthWrite: false, side: THREE.FrontSide
      }));
    strip.position.set(i === 0 ? cx : f[0], Y + 1.62, i === 0 ? f[0] : cz);
    strip.rotation.y = f[1];
    g.add(strip);
  });

  /* 🔮 (?v=137→138) 3F 유리 돔 미래관 — 허공의 유리 돔 외관(금장 기단 + 통로 기단). R 18.5m 로 확대 */
  (function () {
    /* (외부 Glass 반투명 껍데기도 넣지 않는다 — 위 주석 참고) */
    g.add(twCyl(FH.CX, FH.CZ, FH.R + 0.16, Y - 0.52, 0.52, 72, M.steel2));
    g.add(twCyl(FH.CX, FH.CZ, FH.R + 0.22, Y - 0.15, 0.15, 72, M.gold));
    var neckX0 = FH.NECK_FLOOR_X0;
    g.add(twBox(-9.5 - neckX0 + 0.2, 0.36, FH_DOOR.w + 0.34, (-9.5 + neckX0) / 2, Y - 0.18, FH_DOOR.zc, M.steel2));
  })();

  setLayerDeep(g, OUT_LAYER);
  g.traverse(function (o) { if (o.isLight) o.layers.enable(OUT_LAYER); });
  return g;
}

/* 밖에서 보는 3층 창가 — 책상·모니터·사람 실루엣 + 청록 조명 (캔버스 한 장) */
function labWindowStripTexture() {
  var W = 1024, H = 96, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  var c = cv.getContext('2d');
  var gr = c.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, 'rgba(9,26,34,.92)');
  gr.addColorStop(1, 'rgba(6,18,26,.98)');
  c.fillStyle = gr; c.fillRect(0, 0, W, H);
  for (var i = 0; i < 22; i++) {
    var x = 14 + i * 46;
    c.fillStyle = i % 3 === 0 ? 'rgba(111,242,234,.75)' : 'rgba(255,226,164,.55)';
    c.fillRect(x, 26 + (i % 4) * 4, 26, 12);
    c.fillStyle = 'rgba(120,180,205,.20)';
    c.fillRect(x - 4, 44, 34, 30);
    if (i % 2 === 0) {
      c.fillStyle = 'rgba(150,205,225,.13)';
      c.beginPath(); c.arc(x + 13, 40, 7, 0, Math.PI * 2); c.fill();
    }
  }
  return labCanvasTex(cv);
}

/* ══════════════════════════════════════════════════════════════
   🧪 안쪽 — 바닥 · 벽 · 레이더 전광판 · 연구대 18석
   층 0 레이어 · 3F 에 있을 때만 보인다.
   ══════════════════════════════════════════════════════════════ */
function labBuildInterior() {
  var R = TW.LAB, Y = R.y;
  var g = new THREE.Group();
  g.name = 'lab-3f-interior';
  g.visible = false;
  state.scene.add(g);
  LAB.group = g;
  TW.labGroup = g;
  var M = labMats();
  var w = R.x1 - R.x0, d = R.z1 - R.z0, cx = (R.x0 + R.x1) / 2, cz = (R.z0 + R.z1) / 2;

  /* ── 바닥 — 한 겹만. 윗면 = 3층 걷는 높이 ── */
  var slab = twBox(w, 0.5, d, cx, Y - 0.25, cz, M.floor);
  g.add(slab);
  g.updateMatrixWorld(true);
  TW.Y3_WALK = Math.round(new THREE.Box3().setFromObject(slab).max.y * 1000) / 1000;

  /* 바닥 인레이 — 통로 양옆 청록 라인 + 금장 테두리(겹친 면 없이 0.02m 띄움) */
  g.add(twBox(w - 0.9, 0.02, 0.09, cx, Y + 0.012, cz, M.floorLine));
  [-7.0, 7.0].forEach(function (x) {
    g.add(twBox(0.07, 0.02, d - 1.4, x, Y + 0.012, cz, M.goldDark));
  });
  g.add(twBox(w - 1.2, 0.02, 0.06, cx, Y + 0.012, R.z0 + 0.7, M.goldDark));
  g.add(twBox(w - 1.2, 0.02, 0.06, cx, Y + 0.012, R.z1 - 0.7, M.goldDark));
  /* 가운데 데이터 링 — 통행을 막지 않는 바닥 그림 */
  /* (?v=137) 30석 확장 — 안쪽 연구대(통로 x ±1.85)와 겹치지 않게 바닥 링을 줄인다 */
  var ring = new THREE.Mesh(new THREE.RingGeometry(1.42, 1.57, 64),
    new THREE.MeshBasicMaterial({ color: 0x4fd8d2, transparent: true, opacity: 0.42, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, Y + 0.014, 2.4);
  g.add(ring);
  var ring2 = new THREE.Mesh(new THREE.RingGeometry(0.82, 0.9, 64),
    new THREE.MeshBasicMaterial({ color: 0x9be9e4, transparent: true, opacity: 0.3, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }));
  ring2.rotation.x = -Math.PI / 2;
  ring2.position.set(0, Y + 0.014, 2.4);
  g.add(ring2);
  LAB.rings = [ring, ring2];

  /* ── 천장 — 너무 어둡지 않게 네이비 + 금장 들보 + LED 띠 ── */
  var ceilMat = M.ceil;
  g.add(twBox(w, 0.3, d, cx, Y + R.h - 0.15, cz, ceilMat));
  for (var bx = R.x0 + 2.2; bx < R.x1; bx += 4.4) {
    g.add(twBox(0.16, 0.26, d - 0.4, bx, Y + R.h - 0.44, cz, M.goldDark));
  }
  [-5.4, -2.4, 0.6, 3.6, 6.6].forEach(function (z) {
    g.add(twBox(w - 2.2, 0.06, 0.2, cx, Y + R.h - 0.37, z, M.lamp));
    var cove = new THREE.Mesh(new THREE.BoxGeometry(w - 3.0, 0.04, 0.9),
      new THREE.MeshBasicMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.22,
        toneMapped: false, depthWrite: false }));
    cove.position.set(cx, Y + R.h - 0.4, z + 0.62);
    g.add(cove);
  });

  /* ── 벽 ── */
  /* 북쪽(레이더 벽) · 남쪽(입구 벽) — 네이비 판 + 바닥 금장 + 천장 틸 LED */
  var wallMat = M.wall;
  g.add(twBox(w, R.h, 0.35, cx, Y + R.h / 2, R.z0, wallMat));
  g.add(twBox(w, R.h, 0.35, cx, Y + R.h / 2, R.z1, wallMat));
  [R.z0, R.z1].forEach(function (z) {
    var fz = z === R.z0 ? z + 0.19 : z - 0.19;
    g.add(twBox(w - 0.2, 0.06, 0.06, cx, Y + 0.06, fz, M.goldDark));
    g.add(twBox(w - 0.2, 0.10, 0.05, cx, Y + R.h - 0.32, fz, M.tealGlow));
    for (var wx = R.x0 + 2.4; wx < R.x1; wx += 3.2) {
      g.add(twBox(0.06, 2.1, 0.04, wx, Y + 1.55, fz, M.steel2));
    }
  });
  /* 동·서 — 아래 1m 네이비 띠 + 위는 통유리(바다·독도가 보인다)
     (?v=137) 서쪽 벽 가운데 z 0.9~3.4 는 유리 돔 미래관으로 통하는 「시간 터널」 문 —
     벽을 두 토막으로 나눠 그 사이를 비운다. */
  var gh = R.h - 1.12;
  [R.x0, R.x1].forEach(function (x) {
    var fx = x === R.x0 ? x + 0.2 : x - 0.2;
    var segs = (x === R.x0) ? [[R.z0, FH_DOOR.z0], [FH_DOOR.z1, R.z1]] : [[R.z0, R.z1]];
    segs.forEach(function (sg) {
      var len = sg[1] - sg[0], zc = (sg[0] + sg[1]) / 2;
      if (len <= 0.01) return;
      g.add(twBox(0.36, 1.0, len, x, Y + 0.5, zc, M.navy));
      g.add(twBox(0.36, 0.06, len, x, Y + 1.03, zc, M.gold));
      g.add(twBox(0.06, gh, len, x, Y + 1.06 + gh / 2, zc, M.glass));
      var step = (x === R.x0) ? 2.4 : 3.0;
      for (var mz = sg[0] + 1.4; mz < sg[1] - 0.3; mz += step) {
        g.add(twBox(0.12, gh, 0.1, fx, Y + 1.06 + gh / 2, mz, M.goldDark));
      }
    });
  });

  /* 벽 충돌 — 3층(level 3) — 서쪽 벽은 시간 터널 문(z 0.9~3.4) 양옆으로 나눈다 */
  state.colliders.push({ type: 'box', x: R.x0, z: (R.z0 + FH_DOOR.z0) / 2, hw: 0.3, hd: (FH_DOOR.z0 - R.z0) / 2, level: 3 });
  state.colliders.push({ type: 'box', x: R.x0, z: (FH_DOOR.z1 + R.z1) / 2, hw: 0.3, hd: (R.z1 - FH_DOOR.z1) / 2, level: 3 });
  state.colliders.push({ type: 'box', x: R.x1, z: cz, hw: 0.3, hd: d / 2, level: 3 });
  state.colliders.push({ type: 'box', x: cx, z: R.z0, hw: w / 2, hd: 0.3, level: 3 });
  state.colliders.push({ type: 'box', x: cx, z: R.z1, hw: w / 2, hd: 0.3, level: 3 });
  /* 바깥줄 연구대 책상 띠 — (?v=137) 서쪽은 문 양옆 구간만 막는다(문 통과 가능) */
  state.colliders.push({ type: 'box', x: -7.55, z: (R.z0 + FH_DOOR.z0) / 2, hw: 0.62, hd: (FH_DOOR.z0 - R.z0) / 2, level: 3 });
  state.colliders.push({ type: 'box', x: -7.55, z: (FH_DOOR.z1 + R.z1) / 2, hw: 0.62, hd: (R.z1 - FH_DOOR.z1) / 2, level: 3 });
  state.colliders.push({ type: 'box', x: 7.55, z: cz, hw: 0.62, hd: 8.6, level: 3 });

  /* ── 조명 — 3층에만. 바닥이 한 점만 타지 않게 위에서 넓게 ── */
  var p1 = new THREE.PointLight(0xfff2e0, 0.55, 26, 1.6); p1.position.set(0, Y + R.h - 0.9, cz); g.add(p1);
  var p2 = new THREE.PointLight(0x9ff0ea, 0.34, 18, 1.8); p2.position.set(0, Y + 2.4, R.z0 + 2.2); g.add(p2);
  var hemi = new THREE.HemisphereLight(0xe8f6ff, 0x2c3f52, 0.85); hemi.position.set(0, Y + 4, cz); g.add(hemi);
  var amb = new THREE.AmbientLight(0xa8c8dc, 0.28); g.add(amb);

  labBuildBoard(g, R, Y, M);
  labBuildStations(g, R, Y, M);

  /* 입구 푯말 — 남쪽 벽 가운데(엘리베이터 문 위) */
  var gateTag = makeNameTag('🔬 3F 변곡 연구실');
  gateTag.position.set(0, Y + 3.62, R.z1 - 0.55);
  g.add(gateTag);

  return g;
}

/* ══════════════════════════════════════════════════════════════
   📡 전체 요약 레이더 전광판 — 북쪽 벽
   ══════════════════════════════════════════════════════════════ */
function labBuildBoard(g, R, Y, M) {
  var BW = 8.0, BH = 4.0;
  var bx = 0, by = Y + 2.42;
  /* ⚠️ 받침 판·금장 테두리·화면 판을 z 로 넉넉히 띄운다(각 0.2m 이상).
     몇 cm 만 띄우면 폰 GPU 깊이 버퍼(16비트)가 먼 거리에서 구분하지 못해
     화면이 받침 판에 먹혀 **검게** 보인다(2026-12-08 실서버에서 확인). */
  var bz0 = R.z0 + 0.20;            // 받침 판 중심
  var fz = R.z0 + 0.50;             // 금장 테두리 중심
  var pz = R.z0 + 0.86;             // 화면 판 — 받침 판보다 0.5m 앞
  g.add(twBox(BW + 0.5, BH + 0.5, 0.16, bx, by, bz0, M.navyDeep));
  g.add(twBox(BW + 0.6, 0.07, 0.22, bx, by + BH / 2 + 0.24, fz, M.gold));
  g.add(twBox(BW + 0.6, 0.07, 0.22, bx, by - BH / 2 - 0.24, fz, M.gold));
  g.add(twBox(BW + 0.6, 0.07, 0.22, bx, by + BH / 2 + 0.9, fz, M.goldDark));
  g.add(twBox(0.07, BH + 0.6, 0.22, bx - BW / 2 - 0.24, by, fz, M.gold));
  g.add(twBox(0.07, BH + 0.6, 0.22, bx + BW / 2 + 0.24, by, fz, M.gold));

  var cv = document.createElement('canvas');
  /* (?v=150) ✨ 중앙 큰 판넬 선명도 업그레이드 — 「3층 연구소 중앙 큰판넬 화면을 좀더 선명하게 보이게 해」.
     · 해상도 2048×1024 → 4096×2048 (2배 · POT 2:1 유지 · RGBA 32MB, 밉맵 포함 약 43MB).
     · 안전 클램프: renderer.capabilities.maxTextureSize 가 4096 미만이거나 RAM 4GB 미만으로
       보고되면(navigator.deviceMemory) 기존 2048×1024 로 자동 폴백한다.
     · 텍스처 필터: 삼선형 밉맵 + 비등방성 16(이 판넬만 · GPU 최대치 클램프), sRGB.
     · 판넬 위치·크기(8.0×4.0m)·레이아웃·다른 판넬은 그대로 — 해상도·대비만 올린다. */
  var _cap = (state.renderer && state.renderer.capabilities) ? state.renderer.capabilities : null;
  var _maxTex = (_cap && _cap.maxTextureSize) || 4096;
  var _devMem = (typeof navigator !== 'undefined' && navigator.deviceMemory) ? navigator.deviceMemory : 8;
  var _hiRes = (_maxTex >= 4096 && _devMem >= 4);
  var _bwPx = _hiRes ? 4096 : 2048;
  cv.width = _bwPx; cv.height = _bwPx / 2;
  var tex = labCanvasTex(cv);
  /* (?v=150) 이 판넬만 비등방성 상한 16 (전역 부스트는 8 상한 그대로 — 다른 판넬 무변경) */
  try {
    var _maxA = (_cap && _cap.getMaxAnisotropy) ? _cap.getMaxAnisotropy() : 8;
    tex.anisotropy = Math.max(tex.anisotropy || 1, Math.min(16, _maxA));
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
  } catch (eAn) {}
  LAB.board.hiRes = _hiRes; LAB.board.px = [_bwPx, _bwPx / 2];
  var mesh = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  mesh.position.set(bx, by, pz);
  g.add(mesh);
  mesh.userData.hit = { kind: 'lab-board' };
  state.pickable.push(mesh);
  LAB.board.cv = cv; LAB.board.ctx = cv.getContext('2d'); LAB.board.tex = tex; LAB.board.mesh = mesh;
  labDrawBoard();      // 데이터가 오기 전 '동기화 중' 화면이라도 먼저 그려 둔다(검은 판 방지)

  /* 스캔 라인 — 천천히 위아래로 훑는 레이더 (?v=150) 글자 위를 지날 때 대비를 덜 깎도록 살짝 옅게 */
  var scan = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.1, 0.16),
    new THREE.MeshBasicMaterial({ color: 0x7ff3ea, transparent: true, opacity: 0.16, toneMapped: false,
      depthWrite: false, blending: THREE.AdditiveBlending }));
  scan.position.set(bx, by - BH / 2 + 0.2, pz + 0.06);
  g.add(scan);
  LAB.board.scan = scan;

  /* 제목 등 — 3D 글자 대신 작은 금빛 팻말 */
  var tag = makeNameTag('📡 전체 요약 레이더 · 눌러서 열기');
  tag.position.set(0, Y + R.h - 0.62, R.z0 + 0.75);
  g.add(tag);

  /* 좌우 액자 조명 */
  [-1, 1].forEach(function (s) {
    g.add(twBox(0.1, 0.1, 0.5, s * (BW / 2 + 0.6), Y + R.h - 0.3, R.z0 + 0.7, M.goldDark));
    var sp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), M.lamp);
    sp.position.set(s * (BW / 2 + 0.6), Y + R.h - 0.42, R.z0 + 0.95);
    g.add(sp);
  });
}

/* 전광판 그리기 — 데이터가 바뀔 때만 다시 그린다 */
function labDrawBoard() {
  var ctx = LAB.board.ctx;
  if (!ctx) return;
  var cv = LAB.board.cv, W = cv.width, H = cv.height;
  var d = LAB.data;
  var c = ctx;
  var F = '900 %spx "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  function font(px) { return F.replace('%s', String(px)); }
  var CW = W, CH = H;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, W, H);
  var bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#06121b');
  bg.addColorStop(0.55, '#0a2231');
  bg.addColorStop(1, '#061019');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  /* (?v=150) 배경 격자·금장 테두리도 캔버스 해상도에 비례해 스케일 — 4096 에서도 2048 때와 같은 간격·굵기 */
  var px2 = W / 2048;
  c.imageSmoothingEnabled = true;
  if ('imageSmoothingQuality' in c) c.imageSmoothingQuality = 'high';
  c.strokeStyle = 'rgba(95,214,208,.11)';
  c.lineWidth = Math.max(1, 1 * px2);
  var gstep = 34 * px2;
  for (var gx = 0; gx < W; gx += gstep) { c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, H); c.stroke(); }
  for (var gy = 0; gy < H; gy += gstep) { c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke(); }
  c.strokeStyle = 'rgba(216,179,68,.55)';
  c.lineWidth = 3 * px2;
  c.strokeRect(7 * px2, 7 * px2, W - 14 * px2, H - 14 * px2);

  /* 내용은 1400×602 로 짜여 있다 — POT(2:1) 캔버스에 비율 그대로 가운데 앉힌다
     (?v=150) 캔버스가 4096 이면 k≈2.93 — 폰트·패딩·선 두께가 자동으로 같은 비율로 커져 또렷하다 */
  var k = Math.min(W / 1400, H / 602);
  c.save();
  c.translate((W - 1400 * k) / 2, (H - 602 * k) / 2);
  c.scale(k, k);
  W = 1400; H = 602;

  /* ── 머리 ── */
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = '#ffe9b0';
  c.font = font(38);
  c.fillText('🔬 독도국제무역 매매 정보 연구소', 30, 42);
  c.fillStyle = '#7ff3ea';
  c.font = font(24);
  c.fillText('변곡 레이더 · 3F 변곡 연구실', 32, 80);
  c.textAlign = 'right';
  c.fillStyle = '#a9c6d8';
  c.font = font(22);
  c.fillText((d && d.meta && d.meta.generated_label) ? d.meta.generated_label + ' 기준' : '동기화 중…', W - 30, 40);
  c.fillStyle = '#9dc3d7';
  c.font = font(18);
  c.fillText('매일 가격 추적 · 변곡 3.0점 · 빨간 「진입」 = 시스템 진입 조건 충족', W - 30, 76);

  /* ── 요약 칩 ── */
  var s = (d && d.summary) || {};
  c.textAlign = 'left';
  var hpMarked = (s.high_purity_marked != null) ? s.high_purity_marked : (s.high_purity || 0);
  var chips = [
    ['🔴 천장 매도 ' + (s.sell || 0), '#ff8f8f'],
    ['🟢 바닥 매수 ' + (s.buy || 0), '#7df0b0'],
    ['⚪ 중립 ' + (s.watch || 0), '#c8d8e4'],
    ['⏸ 보류 ' + (s.hold || 0), '#ffd479'],
    ['★ 고순도 ' + hpMarked, '#ffe9b0'],
    /* (?v=130) 1차 대표 성적표 — 실전 손절 기준 기대값(R)·PF·승패 */
    [labAccText(d), '#9fe8ff'],
    /* (?v=127) ★ 고순도 전용 승패 — 실전 손절 기준 기대값(R) 우선 */
    [labHpAccText(d), '#ffe9b0'],
    ['🎯 진입 ' + (function () {
      var n = 0;
      ((d && d.slots) || []).forEach(function (x) { if (x && x.status === 'active' && labEntrySignal(x).on) n++; });
      return n;
    })(), '#ff5a4a'],
    /* (?v=95) 데이터 품질 — 🟢/🟡/🔴 종목 수를 전광판 오른쪽 끝에 같이 보여 준다 */
    [(function () {
      var q = (d && d.data_quality) || {};
      return '데이터 🟢 ' + (q.ok || 0) + ' · 🟡 ' + (q.delay || 0) + ' · 🔴 ' + (q.hold || 0);
    })(), '#cfe6f0']
  ];
  /* 칩이 길어지면(고순도 승패 추가) 한 줄에 다 들어가도록 글씨를 줄인다 */
  var chipFs = 23;
  function chipTotal(fs) {
    c.font = font(fs);
    var tot = 22 * (chips.length - 1);
    chips.forEach(function (ch) { tot += c.measureText(ch[0]).width; });
    return tot;
  }
  while (chipFs > 14 && chipTotal(chipFs) > W - 60) chipFs -= 1;
  c.font = font(chipFs);
  var px = 32;
  chips.forEach(function (ch) {
    c.fillStyle = ch[1];
    c.fillText(ch[0], px, 124);
    px += c.measureText(ch[0]).width + 22;
  });
  c.strokeStyle = 'rgba(216,179,68,.30)';
  c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(30, 148); c.lineTo(W - 30, 148); c.stroke();

  /* ── 표 (한 줄에 종목 하나) ──
     (?v=77) 컬럼: 종목 | 현재가 | 변곡 판정 | 1주 | 1개월 | 3개월 | 👑 회장님 지시
     머리글과 데이터는 **같은 x** 를 쓴다 — 3개월 머리글과 화살표가 따로 놀았던 문제 수정. */
  var slots = (d && d.slots) || [];
  var active = slots.filter(function (x) { return x.status === 'active'; });
  var COL = {
    name: 32, price: 286, verdict: 528,
    h1: 800, h2: 890, h3: 980,
    order: 1152, orderW: 104, sep: 1074
  };
  var rowTop = 176, rowH = 37;
  /* (?v=116) 13석 시대 — 예전엔 11줄까지만 그려서, 늘어난 종목(항생·호주달러)이 전광판에서 잘렸다.
     활성 종목을 **전부** 그리되 11석을 넘으면 줄 높이를 자동으로 압축한다(11석 이하면 예전 그대로). */
  var nRows = Math.max(1, active.length);
  if (nRows > 11) rowH = Math.max(18, Math.min(37, Math.floor((566 - (rowTop + 30)) / (nRows - 1))));
  var rowBottom = rowTop + 30 + (nRows - 1) * rowH + 22;
  var rowScale = Math.min(1, Math.max(0.75, rowH / 37));   // 글자·지시 알약도 줄 높이에 맞춰 함께
  var fName = Math.round(24 * rowScale), fPrice = Math.round(22 * rowScale);
  var fArrow = Math.round(26 * rowScale), pillH = Math.max(20, Math.round(24 * rowScale));
  c.font = font(19);
  c.fillStyle = 'rgba(175,212,230,.78)';
  c.fillText('종목', COL.name, rowTop);
  c.fillText('현재가', COL.price, rowTop);
  c.fillText('변곡 판정', COL.verdict, rowTop);
  c.fillText('1주', COL.h1, rowTop);
  c.fillText('1개월', COL.h2, rowTop);
  c.fillText('3개월', COL.h3, rowTop);
  c.textAlign = 'center';
  c.fillStyle = 'rgba(255,233,176,.94)';
  c.fillText('👑 회장님 지시', COL.order, rowTop);
  c.textAlign = 'left';
  c.strokeStyle = 'rgba(216,179,68,.40)';
  c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(COL.sep, rowTop - 12); c.lineTo(COL.sep, rowBottom); c.stroke();
  active.slice(0, nRows).forEach(function (st, i) {
    var y0 = rowTop + 30 + i * rowH;
    if (i % 2 === 0) {
      c.fillStyle = 'rgba(120,190,220,.075)';
      c.fillRect(24, y0 - rowH / 2 + 2, W - 48, rowH - 4);
    }
    var tone = (st.verdict && st.verdict.tone) || 'flat';
    var vcol = tone === 'buy' ? '#7df0b0' : (tone === 'sell' ? '#ff8f8f' : (tone === 'hold' ? '#ffd479' : '#a9c6d8'));
    var pos = labPositionOf(st);
    c.fillStyle = '#eaf4fa';
    c.font = font(fName);
    /* (?v=95) 종목명 앞에 데이터 품질 배지 — 🔴/🟡 종목이 한눈에 보이게 */
    var qe = labQLevel(st) === 'ok' ? '🟢' : (labQLevel(st) === 'delay' ? '🟡' : '🔴');
    c.fillText(qe + ' ' + (pos ? '📈 ' : '') + (st.name || st.symbol || ''), COL.name, y0);
    /* (?v=92) 진입 조건 충족 — 종목명과 현재가 사이에 **빨간 「진입」** */
    if (labEntrySignal(st).on) {
      c.save();
      c.textAlign = 'right';
      c.shadowColor = 'rgba(255,40,26,.95)'; c.shadowBlur = 14;
      c.fillStyle = '#ff2b1c';
      c.font = font(Math.round(23 * rowScale));
      c.fillText('진입', COL.price - 12, y0 + 1);
      c.restore();
    }
    c.fillStyle = '#cfe3ef';
    c.font = font(fPrice);
    c.fillText(String(st.price_fmt || '—'), COL.price, y0);
    c.fillStyle = vcol;
    c.font = font(fPrice);
    var _hpRow = labHpInfo(st);
    var _vTxt = (st.verdict && st.verdict.emoji ? st.verdict.emoji + ' ' : '') +
      ((st.verdict && st.verdict.label) || '—');
    /* (?v=127) 데이터가 변해 고순도가 꺼져도 박제 표기를 그대로 남긴다 */
    if (!_hpRow.live && _hpRow.pinned) _vTxt += ' · ' + _hpRow.pinnedBadge;
    labFitFont(c, _vTxt, COL.h1 - COL.verdict - 14, '900', fPrice, 11);
    c.fillText(_vTxt, COL.verdict, y0);
    /* (?v=150) 🛡 구조적 약세 섹터 숏 주의 — ES=F·^HSI·ZN=F 매도 판정에만 데이터(entry.sector_warning)가
       붙는다. 판정 글자 오른쪽 빈 칸에 작은 「⚠ 숏주의」 표시 1개만 — 자리가 모자라면 생략. */
    var _sw = (st.entry && st.entry.sector_warning && st.entry.sector_warning.active) ? st.entry.sector_warning : null;
    if (_sw) {
      var _vw = c.measureText(_vTxt).width;
      c.save();
      c.font = font(Math.max(11, Math.round(13 * rowScale)));
      var _swTxt = '⚠ 숏주의';
      var _swW = c.measureText(_swTxt).width + 14;
      var _swH = Math.max(16, Math.round(20 * rowScale));
      var _swX = COL.verdict + _vw + 10;
      if (_swX + _swW <= COL.h1 - 6) {
        labRoundRect(c, _swX, y0 - _swH / 2, _swW, _swH, 5);
        c.fillStyle = 'rgba(255,176,92,.16)'; c.fill();
        c.strokeStyle = 'rgba(255,176,92,.78)'; c.lineWidth = 1.2; c.stroke();
        c.fillStyle = '#ffc078'; c.textAlign = 'center';
        c.fillText(_swTxt, _swX + _swW / 2, y0 + 1);
      }
      c.restore();
    }
    [[COL.h1, '1주'], [COL.h2, '1개월'], [COL.h3, '3개월']].forEach(function (hh) {
      var t = (st.trends || {})[hh[1]];
      c.fillStyle = t ? (t.arrow === '↗' ? '#7df0b0' : (t.arrow === '↘' ? '#ff9d9d' : '#d5e3ec')) : '#7c95a6';
      c.font = font(fArrow);
      c.fillText(t ? t.arrow : '·', hh[0], y0);
    });
    labOrderPill(c, COL.order, y0, labOrderOf(st), COL.orderW, pillH);
  });
  if (!active.length) {
    c.fillStyle = '#b3d2e2';
    c.font = font(26);
    c.fillText('연구 데이터를 동기화하는 중입니다…', 32, rowTop + 60);
  }
  /* 캔버스 2D 그리기는 배치되어 있어, 그대로 올리면 GPU 가 **이전(빈) 그림**을 집어 갈 수 있다.
     1픽셀을 읽어 캔버스를 확정(flush)한 뒤 올린다 — 실서버에서 전광판이 검게 남던 원인. */
  c.restore();
  W = CW; H = CH;
  try { c.getImageData(0, 0, 1, 1); } catch (e) {}
  LAB.board.tex.needsUpdate = true;
}

/* ══════════════════════════════════════════════════════════════
   🪑 (?v=137) 연구대 30석 — 「최대 종목도 30석으로 늘려」
   ──────────────────────────────────────────────────────────────
   · 서쪽 바깥줄(벽 판넬) 7석 — 북 4(z -6.3~-0.6) + 남 3(z 4.3~8.1),
     가운데 z 0.9~3.4 는 유리 돔 미래관으로 통하는 「시간 터널」 문.
   · 동쪽 바깥줄 9석 (기존 그대로, z -6.3~8.9)
   · 안쪽줄(자유 판넬·책상) 좌우 6석씩 12석 (z -5.6~8.4, 간격 2.8m → 판넬 사이 1.22m 통로)
   · 북쪽 벽 코너 2석 (전광판 양옆 x ±5.5, z -7.85 벽 판넬 · 책상 z -6.45)
   → 7 + 9 + 12 + 2 = 30석. 판넬 크기 1.50m·간격 1.9m(바깥줄)는 그대로 지킨다.
   · 안쪽줄은 책상·판넬마다 콜라이더를 따로 둔다 — 판넬 사이 1.22m 통로로
     바깥줄 통행로(안쪽 판넬 x ±4.5 ↔ 바깥 책상 x ±6.93)에 들어갈 수 있다.
   ══════════════════════════════════════════════════════════════ */
function labBuildStations(g, R, Y, M) {
  var layout = [];
  [-6.3, -4.4, -2.5, -0.6, 4.3, 6.2, 8.1].forEach(function (z) { layout.push({ row: 'out', side: -1, z: z }); });
  for (var e = 0; e < 9; e++) layout.push({ row: 'out', side: 1, z: -6.3 + e * 1.9 });
  for (var k = 0; k < 6; k++) {
    layout.push({ row: 'in', side: -1, z: -5.6 + k * 2.8 });
    layout.push({ row: 'in', side: 1, z: -5.6 + k * 2.8 });
  }
  layout.push({ row: 'north', side: 1, z: -7.85, x: -5.5 });
  layout.push({ row: 'north', side: 1, z: -7.85, x: 5.5 });
  LAB.stations = [];
  for (var i = 0; i < layout.length; i++) {
    var L = layout[i], side = L.side, row = L.row;
    var z = L.z;
    var inner = row === 'in', north = row === 'north';
    var xIn = side < 0 ? 1 : -1;               // 안쪽(통로) 방향
    var deskX = inner ? side * 3.45 : side * 7.6;
    var panelX = inner ? side * 4.5 : side * 9.02;
    var ry = side < 0 ? Math.PI / 2 : -Math.PI / 2;   // 평면이 통로(+/-x)를 향하게
    var grp = new THREE.Group();
    if (north) grp.position.set(L.x, Y, 0); else grp.position.set(0, Y, z);
    g.add(grp);

    /* 연구대 상판 + 다리 + 발판 (안쪽줄은 z 길이 1.50m 로 줄여 간격을 확보) */
    var dLen = inner ? 1.50 : 1.78;
    if (north) {
      grp.add(twBox(1.78, 0.07, 1.05, L.x, 0.79, -6.45, M.deskTop));
      grp.add(twBox(1.70, 0.05, 0.95, L.x, 0.74, -6.45, M.desk));
      [[-0.78, -0.46], [0.78, -0.46], [-0.78, 0.46], [0.78, 0.46]].forEach(function (q) {
        grp.add(twBox(0.07, 0.74, 0.07, L.x + q[0], 0.37, -6.45 + q[1], M.steel2));
      });
      grp.add(twBox(0.5, 0.05, 0.9, L.x, 0.16, -6.35, M.steel2));
      var seatZ = -5.55;
      grp.add(twBox(0.46, 0.08, 0.46, L.x, 0.48, seatZ, M.desk));
      grp.add(twBox(0.46, 0.42, 0.07, L.x, 0.69, seatZ + 0.2, M.deskTop));
      grp.add(twCyl(L.x, seatZ, 0.06, 0.02, 0.46, 8, M.steel2, 0.06));
    } else {
      grp.add(twBox(1.05, 0.07, dLen, deskX, 0.79, 0, M.deskTop));
      grp.add(twBox(0.95, 0.05, dLen - 0.08, deskX, 0.74, 0, M.desk));
      [[-0.46, -0.78], [-0.46, 0.78], [0.46, -0.78], [0.46, 0.78]].forEach(function (q) {
        grp.add(twBox(0.07, 0.74, 0.07, deskX + q[0], 0.37, Math.max(-dLen / 2 + 0.08, Math.min(dLen / 2 - 0.08, q[1])), M.steel2));
      });
      grp.add(twBox(0.9, 0.05, 0.5, deskX + xIn * 0.1, 0.16, 0, M.steel2));
      /* 의자 — 통로 쪽에 낮게 */
      var seatX = deskX + xIn * 0.95;
      grp.add(twBox(0.46, 0.08, 0.46, seatX, 0.48, 0, M.desk));
      grp.add(twBox(0.46, 0.42, 0.07, seatX - xIn * 0.2, 0.69, 0, M.deskTop));
      grp.add(twCyl(seatX, 0, 0.06, 0.02, 0.46, 8, M.steel2, 0.06));
    }

    /* 벽에 세운 판넬(1.50m) — 바깥줄은 벽, 안쪽줄은 책상 뒤 얇은 판(바닥 받침대 없음) */
    var PS = LAB.PANEL_SIZE, PY = LAB.PANEL_Y;
    var cv = document.createElement('canvas');
    cv.width = 512; cv.height = 512;
    var tex = labCanvasTex(cv);
    var mon, pYworld;
    if (north) {
      grp.add(twBox(PS + 0.08, PS + 0.08, 0.05, L.x, PY, -7.81, M.navyDeep));
      grp.add(twBox(0.04, 0.04, 0.26, L.x, PY, -7.96, M.steel2));
      var fzp = -7.75, hsz = PS / 2 + 0.035, fxp = -7.79;
      grp.add(twBox(PS + 0.07, 0.025, 0.03, L.x, PY + hsz, fzp, M.gold));
      grp.add(twBox(PS + 0.07, 0.025, 0.03, L.x, PY - hsz, fzp, M.gold));
      grp.add(twBox(0.025, PS + 0.07, 0.03, L.x - hsz, PY, fzp, M.gold));
      grp.add(twBox(0.025, PS + 0.07, 0.03, L.x + hsz, PY, fzp, M.gold));
      mon = new THREE.Mesh(new THREE.PlaneGeometry(PS, PS),
        new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide }));
      mon.position.set(L.x, PY, -7.72);
      mon.rotation.y = 0;
    } else {
      grp.add(twBox(0.05, PS + 0.08, PS + 0.08, panelX, PY, 0, M.navyDeep));
      if (!inner) grp.add(twBox(0.28, 0.04, 0.04, panelX - xIn * 0.15, PY, 0, M.steel2));
      else grp.add(twBox(0.09, 0.12, 0.46, panelX + xIn * 0.02, 0.84, 0, M.steel2));
      var fxp2 = panelX + xIn * 0.035, hsz2 = PS / 2 + 0.035;
      grp.add(twBox(0.03, 0.025, PS + 0.07, fxp2, PY + hsz2, 0, M.gold));
      grp.add(twBox(0.03, 0.025, PS + 0.07, fxp2, PY - hsz2, 0, M.gold));
      grp.add(twBox(0.03, PS + 0.07, 0.025, fxp2, PY, -hsz2, M.gold));
      grp.add(twBox(0.03, PS + 0.07, 0.025, fxp2, PY, hsz2, M.gold));
      mon = new THREE.Mesh(new THREE.PlaneGeometry(PS, PS),
        new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide }));
      mon.position.set(panelX + xIn * 0.06, PY, 0);
      mon.rotation.y = ry;
    }
    mon.userData.hit = { kind: 'lab', slot: i };
    grp.add(mon);
    state.pickable.push(mon);

    /* 안쪽줄·북쪽 코너는 콜라이더를 따로 — 통로를 막지 않는다 */
    if (inner) {
      state.colliders.push({ type: 'box', x: deskX, z: z, hw: 0.58, hd: 0.76, level: 3 });
      state.colliders.push({ type: 'box', x: panelX, z: z, hw: 0.07, hd: 0.80, level: 3 });
    } else if (north) {
      state.colliders.push({ type: 'box', x: L.x, z: -6.45, hw: 0.90, hd: 0.56, level: 3 });
    }

    LAB.stations.push({
      idx: i, side: side, z: north ? -6.45 : z, deskX: deskX, panelX: north ? 0 : panelX,
      axis: north ? 'z' : 'x', panelZ: north ? -7.72 : 0,
      group: grp, panel: null, monitor: mon, cv: cv, ctx: cv.getContext('2d'), tex: tex,
      row: row,   /* 📊 (?v=194) 'in' = 안쪽줄 좌우 황금 패널(12개 · U자 다이어그램 자리) */
      anchor: north ? { x: L.x, z: -4.75 } : { x: inner ? side * 1.85 : side * 5.95, z: z }
    });
  }
  LAB.BOOTHS = LAB.stations.length;
  LAB.stations.forEach(function (st) { labDrawStation(st); });
}

/* 글자가 주어진 폭을 넘으면 폰트를 줄여 한 줄에 앉힌다(?v=83) — 배지 겹침·글자 잘림 방지 */
function labFitFont(c, text, maxW, weight, size, min) {
  var fam = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  var s = size, floor = min || 14;
  for (;;) {
    c.font = weight + ' ' + s + 'px ' + fam;
    if (c.measureText(text).width <= maxW || s <= floor) break;
    s -= 1;
  }
  return s;
}

/* 연구대 패널 한 장 그리기 */
function labDrawStation(st) {
  /* 📊 (?v=194) 안쪽줄 황금 패널에 U자 다이어그램(보유·신규 진입 대기)이 있으면 그 텍스처를 입힌다 */
  if (st && typeof labUPanelForStation === 'function') {
    var _up = labUPanelForStation(st.idx);
    if (_up) {
      var _uimg = labUImgFor(_up);
      if (_uimg) { labUDrawStation(st, _up, _uimg); return; }
    }
  }
  var slot = labSlotData(st.idx);
  var c = st.ctx, W = st.cv.width, H = st.cv.height;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, W, H);
  /* 내용은 420×500 으로 짜여 있다 — POT(256×256) 캔버스에 비율 그대로 가운데 앉힌다 */
  var kk = Math.min(W / 420, H / 500);
  c.save();
  c.translate((W - 420 * kk) / 2, (H - 500 * kk) / 2);
  c.scale(kk, kk);
  W = 420; H = 500;
  var bg = c.createLinearGradient(0, 0, 0, H);
  if (!slot || slot.status !== 'active') {
    bg.addColorStop(0, '#0b1520'); bg.addColorStop(1, '#101d28');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(216,179,68,.45)';
    c.lineWidth = 3; c.strokeRect(6, 6, W - 12, H - 12);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#8aa6b8';
    c.font = '900 26px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    c.fillText('신규 상품', W / 2, H / 2 - 54);
    c.fillText('대기 슬롯', W / 2, H / 2 - 20);
    c.fillStyle = '#4c6a7c';
    c.font = '700 19px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    c.fillText('SLOT ' + String(st.idx + 1).padStart(2, '0'), W / 2, H / 2 + 26);
    c.fillStyle = '#3f5a6b';
    c.font = '700 16px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    c.fillText('상품이 추가되면 자동으로', W / 2, H - 92);
    c.fillText('이 연구대가 켜집니다', W / 2, H - 66);
    /* 점선 테두리 느낌 */
    c.setLineDash([10, 8]);
    c.strokeStyle = 'rgba(111,242,234,.35)';
    c.lineWidth = 2;
    c.strokeRect(24, 24, W - 48, H - 48);
    c.setLineDash([]);
    c.restore();
    st.tex.needsUpdate = true;
    return;
  }
  var v = slot.verdict || {};
  var tone = v.tone || 'flat';
  var accent = tone === 'buy' ? '#3fe08a' : (tone === 'sell' ? '#ff6b6b' : (tone === 'hold' ? '#ffc857' : '#7fd8e8'));
  bg.addColorStop(0, '#08151f');
  bg.addColorStop(1, '#0d2230');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,.04)';
  for (var ln = 0; ln < H; ln += 6) c.fillRect(0, ln, W, 1);
  c.strokeStyle = accent; c.lineWidth = 3; c.strokeRect(5, 5, W - 10, H - 10);
  /* 상단 */
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = '#7fd8e8';
  c.font = '800 19px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  c.fillText('SLOT ' + String(st.idx + 1).padStart(2, '0') + ' · ' + (slot.zone_name || ''), 22, 30);
  c.textAlign = 'right';
  c.fillStyle = '#8aa6b8';
  c.font = '700 17px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  c.fillText(slot.contract || slot.symbol || '', W - 22, 30);
  /* 👑 회장님 지시 배지 — (?v=83) 이름 줄 오른쪽 빈 자리에 앉힌다.
     판정 배지(아래) 오른쪽에 겹쳐 그리면 「바닥 매수 · ★고순도」 글자가 잘렸다(실기기 사진). */
  var ord = labOrderOf(slot);
  var ORD_W = 122, ORD_H = 34, ORD_CX = W - 20 - ORD_W / 2, ORD_CY = 86;
  /* 이름 — 지시 배지가 있으면 그 왼쪽까지만 쓴다 */
  c.textAlign = 'left';
  c.fillStyle = '#ffffff';
  var nameTxt = (slot.name || '').slice(0, 9);
  labFitFont(c, nameTxt, (ord ? ORD_CX - ORD_W / 2 - 14 : W - 22) - 22, '900', 46, 26);
  c.fillText(nameTxt, 22, 86);
  c.fillStyle = '#7f9cb0';
  c.font = '700 18px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  c.fillText(slot.symbol || '', 24, 124);
  /* (?v=97) ⏰ 지표 경계 — 발표 전후에만 심볼 줄 오른쪽에 작게 */
  if (labMacroGuard(slot)) {
    c.textAlign = 'right';
    c.fillStyle = '#ffd979';
    c.font = '900 17px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    c.fillText('⏰ 지표 경계', W - 22, 124);
    c.textAlign = 'left';
  }
  /* 가격 */
  c.fillStyle = '#eaf6ff';
  c.font = '900 52px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  c.fillText(slot.price_fmt || '—', 22, 186);
  var chg = slot.change_pct;
  c.fillStyle = (chg == null ? '#8aa6b8' : (chg > 0 ? '#3fe08a' : (chg < 0 ? '#ff8080' : '#c8d8e4')));
  c.font = '800 24px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  c.fillText(slot.change_spliced ? '월물 교체' :
    (chg == null ? '—' : (chg > 0 ? '+' : '') + chg + '%'), 22, 228);
  /* (?v=92) 진입 조건 충족 — 판넬 오른쪽 위(가격 줄)에 **빨간 「진입」**
     (아래 '+' + '변동% 줄·판정 배지와 겹치지 않게 가격 줄 오른쪽 빈 자리에 악힌다) */
  if (labEntrySignal(slot).on) {
    c.save();
    c.textAlign = 'right';
    c.shadowColor = 'rgba(255,40,26,.95)'; c.shadowBlur = 18;
    c.fillStyle = '#ff2b1c';
    c.font = '900 42px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    c.fillText('진입', W - 22, 188);
    c.restore();
    c.textAlign = 'left';
  }
  /* 판정 배지 — (?v=83) 글자가 배지 폭을 넘으면 폰트를 줄여 한 줄에 앉힌다 */
  c.fillStyle = accent;
  c.globalAlpha = 0.16; c.fillRect(20, 254, W - 40, 62); c.globalAlpha = 1;
  c.strokeStyle = accent; c.lineWidth = 2; c.strokeRect(20, 254, W - 40, 62);
  c.fillStyle = accent;
  var _hpSt = labHpInfo(slot);
  var vTxt = (v.emoji || '') + ' ' + (v.label || '—');
  /* (?v=127) 데이터가 변해 고순도가 꺼져도 박제 표기(★ 고순도(박제 · 날짜))를 판넬에 남긴다 */
  if (!_hpSt.live && _hpSt.pinned) vTxt += ' · ' + _hpSt.pinnedBadge;
  labFitFont(c, vTxt, W - 20 - 14 - 34, '900', 28, 12);
  c.fillText(vTxt, 34, 288);
  /* 👑 회장님 지시 배지 — 전광판과 같은 색·모양(이름 줄 오른쪽) */
  if (ord) labOrderPill(c, ORD_CX, ORD_CY, ord, ORD_W, ORD_H);
  /* 📈 매매중 표시 — 1층 수익률 판넬과 같은 positions.json·같은 소수점 2자리(?v=83) */
  var pos = labPositionOf(slot);
  if (pos) {
    var prt = +pos.return_pct;
    if (!isFinite(prt)) prt = 0;
    c.fillStyle = '#ffd98a';
    c.font = '900 20px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    c.textAlign = 'right';
    c.fillText('📈 매매중 ' + (prt > 0 ? '+' : (prt < 0 ? '−' : '')) + Math.abs(prt).toFixed(2) + '%', W - 22, 124);
    c.textAlign = 'left';
  }
  /* 점수 */
  c.fillStyle = '#9fc0d4';
  c.font = '700 19px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  c.fillText('매수 ' + (v.score && v.score.buy != null ? v.score.buy : '—') +
    ' · 매도 ' + (v.score && v.score.sell != null ? v.score.sell : '—') +
    ' (기준 ' + (v.score && v.score.threshold != null ? v.score.threshold : 3) + ')', 22, 342);
  /* (?v=95) 데이터 품질 배지 — 판넬 맨 아래는 책상에 가려지므로 점수 줄 오른쪽에 둔다 */
  var qlv = labQLevel(slot);
  c.textAlign = 'right';
  c.fillStyle = qlv === 'ok' ? '#7df0b0' : (qlv === 'delay' ? '#ffd98a' : '#ff9d9d');
  c.font = '800 14px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  c.fillText((slot.data_quality && slot.data_quality.badge) || '', W - 22, 342);
  c.textAlign = 'left';
  /* 추세 3칸 */
  var hs = ['1주', '1개월', '3개월'];
  var cw = (W - 44) / 3;
  hs.forEach(function (h, k) {
    var t = (slot.trends || {})[h];
    var x0 = 22 + k * cw;
    c.fillStyle = 'rgba(120,190,220,.10)';
    c.fillRect(x0, 366, cw - 8, 100);
    c.fillStyle = '#9fc0d4';
    c.font = '800 17px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    c.fillText(h, x0 + 10, 384);
    var col = !t ? '#63798a' : (t.arrow === '↗' ? '#3fe08a' : (t.arrow === '↘' ? '#ff8080' : '#c8d8e4'));
    c.fillStyle = col;
    c.font = '900 34px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    c.fillText(t ? t.arrow : '·', x0 + 10, 418);
    c.fillStyle = '#dceaf4';
    c.font = '800 19px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    c.fillText(t ? t.p50_fmt : '—', x0 + 52, 416);
    c.fillStyle = col;
    c.font = '700 14px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    c.fillText(t ? t.direction : '', x0 + 10, 448);
  });
  c.restore();
  try { c.getImageData(0, 0, 1, 1); } catch (e) {}
  st.tex.needsUpdate = true;
}

/* ══════════════════════════════════════════════════════════════
   🔄 데이터 — lab_research.json 을 읽어 연구대·전광판을 다시 그린다
   ══════════════════════════════════════════════════════════════ */
/* 캔버스 텍스처를 GPU 에 한 번 더 올린다 — 실서버(네트워크가 느린 환경)에서 첫 업로드가
   빠져 전광판이 검게 남는 경우가 있어, 데이터를 그린 직후 몇 번 더 밀어 준다(2026-12-08). */
function labRefreshTextures() {
  /* 단순히 needsUpdate 만 켜면 이미 올라간 빈 텍스처가 그대로 남는 기기가 있다.
     그림을 **다시 그리고**(캔버스 flush 포함) 머티리얼까지 다시 컴파일해 확실히 갱신한다. */
  if (LAB.data) { try { labDrawBoard(); } catch (e) {} }
  for (var i = 0; i < LAB.stations.length; i++) {
    var st = LAB.stations[i];
    if (!st || !st.tex) continue;
    try { labDrawStation(st); } catch (e) {}
    if (st.monitor && st.monitor.material) st.monitor.material.needsUpdate = true;
  }
  if (LAB.board && LAB.board.mesh && LAB.board.mesh.material) LAB.board.mesh.material.needsUpdate = true;
  try { if (typeof fhRefreshTextures === 'function') fhRefreshTextures(); } catch (e) {}
}

/* 캔버스부터 다시 그리고 **텍스처만** 다시 올린다(머티리얼 재컴파일 없이).
   폰이 화면 밖 2D 캔버스를 메모리에서 들추면 검은 판이 남는다 — 3층에 있는 동안
   주기적으로 이 함수를 불러 스스로 회복하게 한다(2026-12-08). */
function labRepaintTextures() {
  if (!LAB.data) return;
  try { labDrawBoard(); } catch (e) {}
  if (LAB.board && LAB.board.tex) LAB.board.tex.needsUpdate = true;
  for (var i = 0; i < LAB.stations.length; i++) {
    var st = LAB.stations[i];
    if (!st || !st.tex) continue;
    try { labDrawStation(st); } catch (e) {}
    st.tex.needsUpdate = true;
  }
  try { if (typeof fhRefreshTextures === 'function') fhRefreshTextures(); } catch (e) {}
}

/* ══════════════════════════════════════════════════════════════
   🔤 (?v=87) 종목 이름 **가나다 순** — 회장님 지시("가나다 순으로 배열해")
   ──────────────────────────────────────────────────────────────
   · 전광판(SLOT 01~11)·벽에 세운 작은 판넬·리포트 창 상단 탭·클릭/하단 알약이
     모두 **같은 슬롯 인덱스** 하나를 쓰므로, 데이터를 읽는 순간 한 번만 정렬하면
     네 곳이 자동으로 같은 순서가 된다(따로 정렬하지 않는다).
   · 활성 종목만 가나다 순으로 SLOT 01 부터, 빈 대기 슬롯(SLOT 12~18)은 뒤에 그대로.
   · 이름은 name_ko → name → symbol 순으로 쓰고, 한글이 없는 종목은 아래 별칭으로 읽는다
     (WTI 는 국내에서 크루드오일로 읽히므로 '캐나다달러' 뒤·'팔라듐' 앞에 온다).
   ══════════════════════════════════════════════════════════════ */
var LAB_KO_ALIAS = { 'WTI': '크루드오일', 'CL=F': '크루드오일', 'CLF27': '크루드오일' };

function labSortName(s) {
  if (!s) return '';
  var n = String(s.name_ko || s.name || s.symbol || '').trim();
  if (!/[가-힣]/.test(n)) {
    var al = LAB_KO_ALIAS[String(s.symbol || '').toUpperCase()] || LAB_KO_ALIAS[n.toUpperCase()];
    if (al) n = al;
  }
  return n;
}

/* 활성 슬롯은 가나다 순으로 앞에, 빈 대기 슬롯은 원래 순서대로 뒤에 */
function labSortSlots(list) {
  if (!list || !list.length) return list;
  var on = [], off = [];
  for (var i = 0; i < list.length; i++) {
    if (list[i] && list[i].status === 'active') on.push({ s: list[i], i: i }); else off.push(list[i]);
  }
  on.sort(function (a, b) {
    var c = 0;
    try { c = labSortName(a.s).localeCompare(labSortName(b.s), 'ko'); } catch (e) { c = 0; }
    return c !== 0 ? c : a.i - b.i;      // 같은 이름이면 원래 순서 그대로(안정 정렬)
  });
  var out = [];
  for (var k = 0; k < on.length; k++) out.push(on[k].s);
  for (var m = 0; m < off.length; m++) out.push(off[m]);
  return out;
}

function labApplyData(d, src) {
  if (!d || !d.slots) return;
  /* 🔒 잠긴 기기에는 연구 데이터를 화면에 올리지 않는다 */
  if (typeof labLocked === 'function' && labLocked()) return;
  /* (?v=87) 읽은 그대로 두지 않고 **가나다 순**으로 한 번 정렬해 둔다 */
  if (Array.isArray(d.slots)) d = Object.assign({}, d, { slots: labSortSlots(d.slots.slice()) });
  LAB.data = d;
  LAB.source = src || 'file';
  /* ⚠️ (?v=149) 1단계-B — labLoadData 가 받은 자료를 미래관도 같은 시각에 받은 것으로 표시한다.
     (3F 첫 진입 때 labOnEnter→labLoadData 와 fhReload 가 같은 lab_research.json 을 두 번 받던 것을 1회로) */
  try { FH.dataAt = Date.now(); } catch (eRa) {}
  labDrawBoard();
  for (var i = 0; i < LAB.stations.length; i++) labDrawStation(LAB.stations[i]);
  labRefreshTextures();
  setTimeout(labRefreshTextures, 600);
  setTimeout(labRefreshTextures, 2400);
  setTimeout(labRefreshTextures, 5000);
  /* (?v=137) 연구실 종목이 늘거나 바뀌면 유리 돔 미래관 기둥·전광판도 바로 따라온다 */
  try { if (typeof fhSyncData === 'function') fhSyncData(false); } catch (e) {}
  if (!$('labModal') || !$('labModal').classList.contains('hidden')) labRender();
}

function labLoadData() {
  /* 🔒 회장님 인증 전에는 lab_research.json 을 요청조차 하지 않는다.
     (잠긴 동안의 빈 결과를 promise 에 켜시해 두지 않는다 - 인증 뒤 바로 다시 읽기 위해) */
  if (typeof labLocked === 'function' && labLocked()) return Promise.resolve(null);
  labLoadPositions();        // (?v=83) 1층 수익율 판넬과 같은 positions.json 도 함께
  if (LAB.data) return Promise.resolve(LAB.data);
  if (LAB.promise) return LAB.promise;
  var fb = window.__LAB_FALLBACK__ || null;
  if (fb) labApplyData(fb, 'builtin');
  if (!window.fetch || location.protocol === 'file:') { LAB.promise = Promise.resolve(fb); return LAB.promise; }
  LAB.loading = true;
  LAB.promise = fetch('lab_research.json', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (d) { labApplyData(d, 'file'); return d; })
    .catch(function () { return fb; })
    .then(function (d) { LAB.loading = false; return d; });
  return LAB.promise;
}

function labSlotData(i) {
  var sl = (LAB.data && LAB.data.slots) || [];
  return sl[i] || null;
}

/* ⚠️ (?v=149) 1단계-B 경량화 — 🔒 잠금 게이트(LAB_LOCK · labLocked · labRequireAdmin · labLockSubmit ·
   labLockClose · labLockBind · labLockCopy)는 index.template.html 본문(상주)으로 이관했다.
   lab.js 는 지연 로딩(js/lab.js)이므로, 잠금 판정은 항상 상주 게이트(labLocked)를 쓴다(fail-closed).
   labCanvasTex · labEsc 도 상주 헬퍼로 옮겼다(27F·108F 지연 모듈이 함께 쓴다). */

/* ══════════════════════════════════════════════════════════════
   📈 1층 종목방·수익율 판넬 연동 — positions.json 한 곳만 쓴다
   · 1층 📈 매매중인 상품 수익율 판(PNL)이 positions.json 을 읽어 들인다.
   · 연구실은 같은 PNL.positions 를 그대로 참조해 진입일·진입가·수 익률·수익금을 보여 준다.
   · 아직 PNL 이 없을 때(오프라인)는 lab_research.json 에 같이 내려온 position 값을 쓴다.
   ══════════════════════════════════════════════════════════════ */
function labPositions() {
  /* (?v=83) 연구실이 직접 읽은 positions.json 이 가장 먼저 — 1층 판과 같은 원천·같은 시각 */
  if (Array.isArray(LAB.positions) && LAB.positions.length) return LAB.positions;
  try {
    if (typeof PNL !== 'undefined' && PNL && Array.isArray(PNL.positions) && PNL.positions.length) return PNL.positions;
  } catch (e) {}
  return [];
}

/* ══════════════════════════════════════════════════════════════
   📈 positions.json 직접 읽기 (?v=83)
   · lab_research.json 에 구워진 진입 기록(position)은 만든 시점에 멈춰 있다.
     1층 수익율 판넬은 1시간마다 갱신되는 positions.json 을 읽으므로, 3층도 같은 파일을
     cache:'no-store' 로 읽어 return_pct·price 를 똑같이 맞춘다.
   · 잠긴 기기(방문자)에는 요청조차 하지 않는다 — labLoadData 와 같은 규칙.
   ══════════════════════════════════════════════════════════════ */
function labLoadPositions(force) {
  if (typeof labLocked === 'function' && labLocked()) return Promise.resolve(null);
  if (LAB.positionsLoading) return LAB.positionsPromise || Promise.resolve(null);
  if (LAB.positions && !force) return Promise.resolve(LAB.positions);
  if (!window.fetch || location.protocol === 'file:') return Promise.resolve(null);
  LAB.positionsLoading = true;
  LAB.positionsPromise = fetch('positions.json?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (d) {
      var list = (d && Array.isArray(d.positions)) ? d.positions : null;
      if (!list || !list.length) return null;
      LAB.positions = list;
      LAB.positionsAsof = String(d.asof || d.generated_at || '');
      LAB.positionsAt = Date.now();
      return list;
    })
    .catch(function () { return null; })
    .then(function (list) {
      LAB.positionsLoading = false;
      if (list) { try { labOnPositions(); } catch (e) {} }
      return list;
    });
  return LAB.positionsPromise;
}

function labPositionOf(slot) {
  if (!slot || slot.status !== 'active') return null;
  var keys = [slot.symbol, slot.contract, slot.next_contract].filter(Boolean).map(function (k) {
    return String(k).toUpperCase().trim();
  });
  /* (?v=92) positions.json 원본 다음에 **1F 게시판이 합친 목록**(3F 지시 포함)도 본다 —
     3F에서 방금 매수한 종목이 연구대 카드에서도 바로 '매매중'으로 보이도록 */
  var lists = [labPositions()];
  try {
    if (typeof PNL !== 'undefined' && PNL && Array.isArray(PNL.positions) && PNL.positions.length) lists.push(PNL.positions);
  } catch (e) {}
  for (var l = 0; l < lists.length; l++) {
    var list = lists[l] || [];
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (!p) continue;
      var pk = [p.ticker, p.forecast_key, p.price_key, p.contract, p.id].filter(Boolean).map(function (k) {
        return String(k).toUpperCase().trim();
      });
      for (var j = 0; j < pk.length; j++) {
        if (keys.indexOf(pk[j]) >= 0) return p;
      }
    }
  }
  return slot.position || null;
}

/* positions.json 이 갱신되면(1층 판도 같은 순간에 갱신된다) 연구대 패널·창을 다시 그린다 */
function labOnPositions() {
  if (!LAB.stations.length) return;
  for (var i = 0; i < LAB.stations.length; i++) labDrawStation(LAB.stations[i]);
  /* (?v=137) 보유 종목·손익이 바뀌면 미래관 예상 손익 전광판도 다시 그린다 */
  try { if (FH.built) { fhApplyHorizon(false); fhDrawBoard(); fhDrawLedgerBoard(); } } catch (e) {}
  if ($('labModal') && !$('labModal').classList.contains('hidden')) labRender();
}

/* 🔮 확장 여지 — 지금은 값만 만드는 초안(파일을 쓰지 않는다).
   회장님이 연구실에서 진입을 결정하면 이 초안을 positions.json 에 추가하고
   1층 수익율 판넬은 다음 새로고침(또는 labOnPositions)에서 그대로 따라온다.
   (실제 반영은 이 함수를 저장 경로에 연결하면 된다 — 이번 버전에서는 연결하지 않았다.) */
function labEntryDraft(slotIdx, side, entryPrice, entryDate) {
  var s = labSlotData(slotIdx);
  if (!s || s.status !== 'active') return null;
  return {
    id: (s.contract || s.symbol || '').replace(/[^A-Z0-9]/g, '') || ('POS' + (slotIdx + 1)),
    name: s.name, ticker: s.symbol, contract: s.contract,
    forecast_key: s.symbol, price_key: s.symbol,
    side: side === 'sell' ? 'sell' : 'buy',
    entry_date: entryDate || '', entry_price: entryPrice == null ? null : entryPrice,
    alert: '연구실 ' + ((s.verdict && s.verdict.label) || '') + ' ' + ((s.verdict && s.verdict.score) ? (side === 'sell' ? s.verdict.score.sell : s.verdict.score.buy) : '') + '점',
    unit: s.unit || '', price: s.price, source: 'lab_research.json'
  };
}

function labPosCard(s) {
  var p = labPositionOf(s);
  if (!p) {
    return '<div class="lab-pos none">' +
      '<div class="ph">📈 매매중 아님 <span>연구실 관찰 대상</span></div>' +
      '<p class="pn">진입이 결정되면 positions.json → 1층 종목방·수익률 판넬에 같은 원천으로 바로 반영됩니다.</p>' +
    '</div>';
  }
  var rt = +p.return_pct;
  var up = rt >= 0;
  var pn = +p.pnl_usd;
  function num(v, d) {
    v = +v;
    if (!isFinite(v)) return '—';
    try { return v.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: d == null ? 2 : d }); }
    catch (e) { return String(v); }
  }
  function usd(v) {
    v = +v; if (!isFinite(v)) return '—';
    var a; try { a = Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: 0 }); } catch (e) { a = String(Math.abs(v)); }
    return (v > 0 ? '+$' : (v < 0 ? '−$' : '$')) + a;
  }
  var pnl_head_badge = '';
  { var hz0 = p && p.hazard_10d; var held0 = true;
    try { if (typeof fhPosIsHeld === 'function') held0 = fhPosIsHeld(p); } catch (e) {}
    if (held0 && hz0 && (hz0.level === 'caution' || hz0.level === 'alert')) pnl_head_badge = labHzBadgeHtml(hz0); }
  return '<div class="lab-pos">' +
    '<div class="ph">📈 매매중 · ' + (String(p.side) === 'sell' ? '매도' : '매수') + ' ' + pnl_head_badge +
      ' <span>1층 수익률 판넬과 같은 원천</span></div>' +
    '<div class="pg">' +
      '<div class="pc">진입일<b>' + labEsc(p.entry_date || '—') + '</b></div>' +
      '<div class="pc">진입가 → 현재<b>' + num(p.entry_price, 3) + ' → ' + num(p.price, 3) + '</b></div>' +
      '<div class="pc">수익률<b class="' + (up ? 'up' : 'down') + '">' + (up ? '+' : '−') + Math.abs(rt).toFixed(2) + '%</b></div>' +
    '</div>' +
    '<p class="pn">1계약 손익 <b>' + usd(pn) + '</b>' + (p.alert ? ' · ' + labEsc(p.alert) : '') +
      ' · 진입 기록은 실제 진입일·가격 그대로이고 가격·수익률만 매일 자동 계산됩니다.</p>' +
  '</div>';
}

/* ══════════════════════════════════════════════════════════════
   🧭 근접 · 조작 — (?v=85) 시선(카메라) 연동
   ──────────────────────────────────────────────────────────────
   3층 연구실은 좌우 벽에 판넬이 **마주 보고** 서 있고 z 간격이 1.9m 밖에 안 된다.
   예전에는 아바타에서 각 연구대 anchor 까지의 직선 거리만 봤기 때문에, 호주달러(서쪽
   z 7.0) 책상 곁에 서서 **비트코인(서쪽 z 8.9) 판넬을 정면으로 보고 있어도** 화면에는
   비트코인이 가득한데 하단 알약은 '호주달러'로 떴다(2026-12-10 지시).
   → 지금 카메라 화면 중앙에 가장 가까이 보이는 판넬을 고른다.
     · 후보 = 아바타에서 anchor 까지 LAB.WALK_VIEW(4.2m) 안 — 판넬 앞 통로에서도 잡히게
     · 판넬 중심 3D 좌표를 카메라 시선 기저로 투영해 NDC(-1~1) 로 바꾸고
       화면 안(살짝 걸침 포함)에 들어온 것 중 중앙에 가장 가까운 것
     · 반대편 벽 판넬(법선이 반대)은 시선에 걸려도 제외
     · 화면에 보이는 판넬이 없을 때(바닥을 내려다볼 때 등)만 예전 거리 기준(2.9m)으로 폴백
     · 전광판을 정면으로 보고 있으면 전광판이 우선
   ══════════════════════════════════════════════════════════════ */
var LAB_V = { p: null, f: null, r: null, u: null, tv: 0.5, th: 0.5 };
var LAB_PT1 = null, LAB_PT2 = null;

/* 지금 카메라의 위치·앞·오른쪽·위 기저 — 렌더 전이어도 되는 quaternion 만 쓴다
   (state.camera.matrixWorld 는 render 뒤에야 갱신되어 한 프레임 늦다). */
function labCamBasis() {
  var cam = state.camera;
  if (!cam || !cam.quaternion || typeof THREE === 'undefined') return null;
  if (!LAB_V.p) {
    LAB_V.p = new THREE.Vector3(); LAB_V.f = new THREE.Vector3();
    LAB_V.r = new THREE.Vector3(); LAB_V.u = new THREE.Vector3();
  }
  LAB_V.p.copy(cam.position);
  LAB_V.f.set(0, 0, -1).applyQuaternion(cam.quaternion);
  LAB_V.r.set(1, 0, 0).applyQuaternion(cam.quaternion);
  LAB_V.u.set(0, 1, 0).applyQuaternion(cam.quaternion);
  var fov = (cam.fov || 58) * Math.PI / 180;
  var asp = cam.aspect || ((window.innerWidth || 1) / (window.innerHeight || 1)) || 1;
  LAB_V.tv = Math.tan(fov / 2) || 0.5;
  LAB_V.th = LAB_V.tv * asp;
  return LAB_V;
}

/* 점 (x,y,z) 가 지금 화면 어디에 보이는지 — NDC x·y · 깊이 · 화면 안 여부 */
function labScreenPos(x, y, z) {
  var b = labCamBasis();
  if (!b) return null;
  var rx = x - b.p.x, ry = y - b.p.y, rz = z - b.p.z;
  var depth = rx * b.f.x + ry * b.f.y + rz * b.f.z;
  var out = { x: 9, y: 9, depth: depth, front: false, vis: false, r: 9 };
  if (depth <= 0.2) return out;                       // 카메라 뒤 — 보이지 않는다
  var nx = ((rx * b.r.x + ry * b.r.y + rz * b.r.z) / depth) / b.th;
  var ny = ((rx * b.u.x + ry * b.u.y + rz * b.u.z) / depth) / b.tv;
  out.x = nx; out.y = ny; out.front = true;
  out.vis = Math.abs(nx) <= 1 && Math.abs(ny) <= 1;
  out.r = Math.hypot(nx, ny);                         // 화면 중앙(0,0)에서의 거리
  return out;
}

/* 판넬이 카메라 쪽을 향하고 있는가 — 서쪽 판넬은 +x, 동쪽 판넬은 -x 가 정면 */
function labPanelFaces(st, cam) {
  if (!cam) return false;
  /* (?v=137) 북쪽 벽 코너 판넬 — +z 쪽(방 안쪽)에 서 있어야 정면으로 본다 */
  if (st.axis === 'z') return cam.position.z > st.panelZ;
  return st.side < 0 ? cam.position.x > st.panelX : cam.position.x < st.panelX;
}

/* ══════════════════════════════════════════════════════════════
   🎯 (?v=87) 3F — 벽에 세운 **작은 판넬 네모 그대로** 판정 (큰 판넬·투명 상자 없음)
   ──────────────────────────────────────────────────────────────
   회장님 지시: "큰 판넬은 전부 지우고 앞에 작은 판넬을 벽에 세워라".
   · 후보는 **벽에 세운 판넬(monitor 1.50m · 얇은 금색 테두리 1.58m)** 과 북쪽 전광판 둘뿐.
   · 판넬 네 모서리를 카메라로 화면 2D 에 투영한 사각형 안(테두리 바로 안쪽 반폭 0.80m)을
     누르면 그 종목이다 — 눈에 보이는 네모와 정확히 같다.
   · 여러 판넬 네모에 걸리면(사선에서 앞뒤로 겹칠 때) 카메라에 가장 가까운 하나.
     어느 판넬 네모에도 없는 **허공·바닥·책상**은 아무것도 열지 않는다.
   ══════════════════════════════════════════════════════════════ */
var LAB_QV = null;

/* obj 로컬 (x,y,0) 사각형 네 꼭짓점 → 화면 좌표(px). 카메라 뒤로 가는 꼭짓점이 있으면 null */
function labQuadProject(obj, hw, hh, rect, out) {
  if (typeof THREE === 'undefined' || !obj || !state.camera || !rect) return null;
  var b = labCamBasis();
  if (!b) return null;
  if (!LAB_QV) LAB_QV = new THREE.Vector3();
  var v = LAB_QV;
  var local = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];
  obj.updateWorldMatrix(true, false);
  for (var k = 0; k < 4; k++) {
    v.set(local[k][0], local[k][1], 0).applyMatrix4(obj.matrixWorld);
    var depth = (v.x - b.p.x) * b.f.x + (v.y - b.p.y) * b.f.y + (v.z - b.p.z) * b.f.z;
    if (depth <= 0.3) return null;                 // 카메라 바로 앞/뒤 — 사각형으로 판정하지 않는다
    v.project(state.camera);
    out[k].x = (v.x * 0.5 + 0.5) * rect.width + rect.left;
    out[k].y = (-v.y * 0.5 + 0.5) * rect.height + rect.top;
  }
  return out;
}

/* 점이 볼록 사각형 안인가 — 네 변의 외적 부호가 모두 같은 쪽이면 안 */
function labPointInQuad(px, py, q) {
  var pos = false, neg = false;
  for (var i = 0; i < 4; i++) {
    var a = q[i], b2 = q[(i + 1) % 4];
    var cr = (b2.x - a.x) * (py - a.y) - (b2.y - a.y) * (px - a.x);
    if (cr > 0.0001) pos = true;
    else if (cr < -0.0001) neg = true;
    if (pos && neg) return false;
  }
  return true;
}

/* 3층에서 누른 화면 좌표 → { kind:'lab', slot } · { kind:'lab-board' } · null */
function labPick2D(clientX, clientY, rect) {
  if (state.floor !== 3 || !LAB.stations || !LAB.stations.length) return null;
  var cam = state.camera;
  if (!cam || typeof THREE === 'undefined') return null;
  if (!rect) {
    var cv = state.renderer && state.renderer.domElement;
    if (!cv) return null;
    rect = cv.getBoundingClientRect();
  }
  if (!rect.width || !rect.height) return null;
  var best = null, bestD = Infinity;
  var q = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }];
  var P = new THREE.Vector3();
  for (var i = 0; i < LAB.stations.length; i++) {
    var st = LAB.stations[i];
    if (!labPanelFaces(st, cam)) continue;           // 벽 반대쪽 판넬은 보이지 않는다
    /* (?v=89) 벽에 세운 판넬 하나뿐 — 보이는 화면(1.50m)+얇은 금색 테두리 가장자리 반폭 0.80m */
    if (st.monitor && labQuadProject(st.monitor, LAB.PANEL_HIT, LAB.PANEL_HIT, rect, q) &&
        labPointInQuad(clientX, clientY, q)) {
      st.monitor.getWorldPosition(P);
      var d2 = cam.position.distanceTo(P);
      if (d2 < bestD) { bestD = d2; best = { kind: 'lab', slot: i, dist: d2 }; }
    }
  }
  /* 북쪽 벽 전광판 8.0×4.0 — 남쪽에서 볼 때만 */
  if (LAB.board && LAB.board.mesh && TW && TW.LAB && cam.position.z > (TW.LAB.z0 + 0.86)) {
    if (labQuadProject(LAB.board.mesh, 4.0, 2.0, rect, q) && labPointInQuad(clientX, clientY, q)) {
      LAB.board.mesh.getWorldPosition(P);
      var d3 = cam.position.distanceTo(P);
      if (d3 < bestD) { bestD = d3; best = { kind: 'lab-board', dist: d3 }; }
    }
  }
  /* (?v=137) 유리 돔 미래관 — 기둥 라벨·손익 전광판·적중 기록판 */
  var fhb = (typeof fhPick2D === 'function') ? fhPick2D(clientX, clientY, rect) : null;
  if (fhb && fhb.dist < bestD) best = fhb;
  return best;
}

/* 전광판이 지금 화면에 보이면 그 화면 좌표 */
function labBoardScreen() {
  if (state.floor !== 3 || !LAB.board || !LAB.board.mesh) return null;
  if (!LAB_PT2) LAB_PT2 = new THREE.Vector3();
  LAB.board.mesh.getWorldPosition(LAB_PT2);
  var s = labScreenPos(LAB_PT2.x, LAB_PT2.y, LAB_PT2.z);
  if (!s) return null;
  s.dist = LAB_PT2.distanceTo(state.camera.position);
  return s;
}

/* 화면 밖으로 조금 걸친 판넬도 '보고 있는' 것으로 친다(폰 세로 화각이 좁아서) */
var LAB_VIEW_GATE = 1.3;

function labNearest(x, z) {
  if (state.floor !== 3 || !LAB.stations || !LAB.stations.length) return null;
  var cam = state.camera;
  var near = null, nd = LAB.WALK;          // 폴백용 — 예전 그대로 거리 기준
  var view = null, viewR = 9, viewScore = 9;
  for (var i = 0; i < LAB.stations.length; i++) {
    var st = LAB.stations[i], a = st.anchor;
    var d = Math.hypot(x - a.x, z - a.z);
    if (d < nd) { nd = d; near = i; }
    if (!cam || !st.monitor || d > LAB.WALK_VIEW) continue;
    if (!labPanelFaces(st, cam)) continue;             // 벽 반대쪽 판넬 제외
    if (!LAB_PT1) LAB_PT1 = new THREE.Vector3();
    st.monitor.getWorldPosition(LAB_PT1);              // (?v=87) 벽에 세운 작은 판넬의 위치
    var s = labScreenPos(LAB_PT1.x, LAB_PT1.y, LAB_PT1.z);
    if (!s || !s.front) continue;
    if (Math.abs(s.x) > LAB_VIEW_GATE || Math.abs(s.y) > LAB_VIEW_GATE) continue;
    var score = s.r + 0.02 * d;                        // 화면 중앙 우선 · 거의 같으면 가까운 쪽
    if (score < viewScore) { viewScore = score; viewR = s.r; view = i; }
  }
  if (view != null) {
    /* 전광판을 정면으로 보고 있으면 전광판이 이긴다 */
    var bs = labBoardScreen();
    if (bs && bs.front && bs.vis && bs.dist < 13 && bs.r < 0.55 && bs.r + 0.15 < viewR) return null;
    return view;
  }
  return near;
}
function labNearBoard(x, z) {
  if (state.floor !== 3) return false;
  if (Math.hypot(x - 0, z - (TW.LAB.z0 + 3.0)) < 4.2) return true;   // 예전 그대로 — 가까이 서면
  var b = labBoardScreen();                                          // 정면으로 볼 때도
  return !!(b && b.front && b.vis && b.dist < 13 && b.r < 0.55);
}
function labTrySlot(i) {
  if (i == null) return;
  var st = LAB.stations[i];
  if (!st) return;
  /* 📊 (?v=194) 황금 패널에 U자 다이어그램이 걸려 있으면 터치 시 전체 화면 라이트박스로 크게 본다 */
  if (typeof labUPanelForStation === 'function') {
    var _up = labUPanelForStation(i);
    if (_up && typeof labUOpen === 'function' && labUOpen(_up.slot)) return;
  }
  if (!state.avatar) { labOpen(i); return; }
  var d = Math.hypot(state.avatar.position.x - st.anchor.x, state.avatar.position.z - st.anchor.z);
  if (d > LAB.REACH) {
    var sl = labSlotData(i);
    toast('🔬 ' + ((sl && sl.name) || '연구대') + ' 앞으로 가까이 가서 눌러 주세요', 2400);
    return;
  }
  labOpen(i);
}

/* 매 프레임 — 스캔 라인·바닥 링 */
function updateLab(dt) {
  /* (?v=137) 유리 돔 미래관 — 기둥 보간·포털 발광·문 통과 감지(층과 무관하게 먼저 돈다) */
  try { if (typeof fhTick === 'function') fhTick(dt); } catch (e0) {}
  if (!LAB.group) return;
  if (state.floor !== 3) return;
  var t = state.elapsed;
  /* (?v=77) 20초마다 전광판·연구대를 다시 그려 올린다 — 폰이 캔버스를 덜어 내도 낫는다 */
  if (LAB.repaintAt == null) LAB.repaintAt = t + 20;
  if (t > LAB.repaintAt) { LAB.repaintAt = t + 20; try { labRepaintTextures(); } catch (e) {} }
  /* (?v=83) 1시간마다 새로 계산되는 positions.json — 연구실에 있는 동안 15분마다 다시 읽어
     📈 매매중 수익률을 1층 판과 똑같이 따라가게 한다 */
  if (LAB.positionsAt == null) LAB.positionsAt = Date.now();
  if (Date.now() - LAB.positionsAt > 15 * 60 * 1000) {
    LAB.positionsAt = Date.now();
    if (typeof document === 'undefined' || !document.hidden) {
      try { labLoadPositions(true); } catch (e) {}
      /* (?v=137) 연구실 종목·원장이 갱신되면 미래관도 15분마다 따라온다 */
      try { if (typeof fhReload === 'function') fhReload(true); } catch (e2) {}
    }
  }
  var sc = LAB.board.scan;
  if (sc) {
    var k = (Math.sin(t * 0.55) + 1) / 2;
    sc.position.y = (TW.LAB.y + 2.48) - 1.72 + k * 3.44;
    sc.material.opacity = 0.07 + 0.09 * Math.abs(Math.sin(t * 1.4));   /* (?v=150) 0.12~0.26 → 0.07~0.16 */
  }
  if (LAB.rings) {
    LAB.rings[0].material.opacity = 0.30 + 0.18 * Math.abs(Math.sin(t * 0.9));
    LAB.rings[1].material.opacity = 0.20 + 0.14 * Math.abs(Math.sin(t * 0.9 + 1.2));
    LAB.rings[0].rotation.z = t * 0.12;
  }
}

/* ══════════════════════════════════════════════════════════════
   🪟 종목 상세 연구 리포트 창
   ══════════════════════════════════════════════════════════════ */
var LAB_TONE_COLOR = { buy: '#1f8a52', sell: '#b33a3a', flat: '#3a5a72', hold: '#9a6a12', empty: '#5a6b7a' };

function labMoney(v) { return v == null ? '—' : String(v); }

function labOpen(idx) {
  /* (?v=137) PIN 미인증 기기에는 3층 연구 리포트도 열지 않는다(다른 진입 경로 방어) */
  if (typeof labLocked === 'function' && labLocked()) {
    if (typeof labRequireAdmin === 'function') labRequireAdmin('3F 변곡 연구실');
    return false;
  }
  LAB.cur = (idx == null ? -1 : idx);
  if (!LAB.data) labLoadData();
  /* (?v=82) 창을 열 때마다 서버에 공유된 👑 지시를 다시 읽는다 — 다른 기기에서 바뀌었을 수 있다 */
  if (typeof labOrderLoad === 'function') { try { labOrderLoad(true); } catch (e) {} }
  labRender();
  showOverlay('labModal');
  var body = $('lab-body');
  if (body) body.scrollTop = 0;
}
function labClose() { hideOverlay('labModal'); }

function labTabHtml() {
  var d = LAB.data || { slots: [] };
  var out = ['<button type="button" class="lab-tab' + (LAB.cur === -1 ? ' on' : '') + '" data-slot="-1">📡 전체 요약</button>'];
  /* 🔮 (?v=110) 반대 변곡 전용 창 — 스크롤 없이 바로 닿는 두 번째 칩 */
  out.push('<button type="button" class="lab-tab lab-fi-open" data-fiopen="1">🔮 반대 변곡</button>');
  (d.slots || []).forEach(function (s, i) {
    if (s.status !== 'active') return;
    var tone = (s.verdict && s.verdict.tone) || 'flat';
    out.push('<button type="button" class="lab-tab t-' + tone + (LAB.cur === i ? ' on' : '') + '" data-slot="' + i + '">' +
      labEsc(s.name || s.symbol) + '</button>');
  });
  var empty = (d.slots || []).filter(function (s) { return s.status === 'empty'; }).length;
  if (empty) out.push('<span class="lab-tab lab-tab-empty">+ 대기 ' + empty + '석</span>');
  return out.join('');
}

function labRender() {
  var d = LAB.data;
  var tabs = $('lab-tabs'), body = $('lab-body'), title = $('lab-title'), sub = $('lab-sub');
  if (!body) return;
  if (tabs) tabs.innerHTML = labTabHtml();
  if (!d) {
    if (title) title.textContent = '연구 데이터 동기화 중';
    if (sub) sub.textContent = 'lab_research.json 을 읽고 있습니다…';
    body.innerHTML = '<div class="lab-loading">🔬 매일 가격 추적 데이터를 불러오는 중입니다…</div>';
    return;
  }
  var meta = d.meta || {};
  if (sub) {
    sub.textContent = (meta.forecast_at ? '변곡 ' + (meta.inflection_at || '') + ' · 추세 ' + meta.forecast_at : '매일 자동 추적') +
      (LAB.source === 'builtin' ? ' · 내장 데이터' : '');
  }
  if (LAB.cur === -1 || !(d.slots || [])[LAB.cur]) {
    if (title) title.textContent = '전체 요약 레이더';
    body.innerHTML = labOverviewHtml(d);
  } else {
    var s = d.slots[LAB.cur];
    if (title) title.textContent = (s.name || s.symbol || '') + ' 상세 연구 리포트';
    body.innerHTML = labReportHtml(s, d);
  }
}

function labVerdictCard(s) {
  var v = s.verdict || {};
  var tone = v.tone || 'flat';
  var sc = v.score || {};
  var hp = '';
  var _hpi = labHpInfo(s);
  if (_hpi.live) hp = '<span class="lab-hp">★ 고순도</span>';
  else if (_hpi.pinned) hp = '<span class="lab-hp pinned">' + labEsc(_hpi.pinnedBadge) + '</span>';
  /* (?v=92) 진입 조건 충족 — 판정 배지 옆에 **빨간 「진입」** */
  var ent = labEntrySignal(s);
  var entChip = ent.on ? '<span class="lab-entry on">진입</span>' : '';
  /* (?v=97) ⏰ 지표 경계 — 발표 전후에만 */
  var mgChip = labMacroGuardChip(s);
  /* (?v=99) ⏳ 신호 경과일 — D+0~2 신선 / D+3~5 경과 / D+6+ 노후 */
  var agChip = labAgingChip(s);
  var chg = s.change_pct;
  var chgTxt = s.change_spliced ? '월물 교체(비교 불가)'
    : (chg == null ? '—' : (chg > 0 ? '▲ ' + chg + '%' : (chg < 0 ? '▼ ' + Math.abs(chg) + '%' : '0.00%')));
  var chgCls = (chg == null || s.change_spliced) ? '' : (chg > 0 ? 'up' : (chg < 0 ? 'down' : ''));
  return '<div class="lab-card lab-verdict tone-' + tone + '">' +
    '<div class="lv-top">' +
      '<div class="lv-badge">' + (v.emoji || '') + ' ' + labEsc(v.label || '—') + hp + entChip + mgChip + agChip + '</div>' +
      '<div class="lv-conf">신뢰도 <b>' + labEsc(v.confidence || '—') + '</b></div>' +
    '</div>' +
    '<div class="lv-price"><b>' + labEsc(s.price_fmt || '—') + '</b>' +
      '<span class="lv-unit">' + labEsc(s.unit || '') + '</span>' +
      '<span class="lv-chg ' + chgCls + '">' + chgTxt + '</span></div>' +
    '<div class="lv-meta">' +
      '<span>' + labEsc(s.contract || '—') + (s.remaining_days != null ? ' · 잔존 ' + s.remaining_days + '거래일' : '') + '</span>' +
      '<span>' + labEsc(s.price_date || '') + ' 종가 기준</span>' +
    '</div>' +
    '<div class="lv-score">' +
      '<span class="sc buy">매수 <b>' + labMoney(sc.buy) + '</b></span>' +
      '<span class="sc sell">매도 <b>' + labMoney(sc.sell) + '</b></span>' +
      '<span class="sc thr">기준 <b>' + labMoney(sc.threshold) + '</b>점</span>' +
    '</div>' +
    (s.live ? '<p class="lv-live">참고 시세 <b>' + labEsc(s.live.fmt) + '</b> · ' + labEsc(s.live.time) + '</p>' : '') +
  '</div>';
}

/* ★ (?v=127) ★ 고순도 영구 표기 카드 — 실시간이거나 원장에 박제된 기록이 있으면 언제나 보여 준다 */
function labHighPurityCard(s) {
  var hi = labHpInfo(s);
  if (!hi.marked) return '';
  var dec = isFinite(+s.decimals) ? +s.decimals : 2;
  function px(v) { return (v == null || v === '') ? '—' : labPriceTxt(v, dec); }
  var rows = '';
  if (hi.live) {
    rows += '<div class="lab-hpr-row live"><b>● 지금 ★ 고순도 변곡이 켜져 있습니다</b> — ' + labEsc((s.verdict && s.verdict.label) || '') + '</div>';
  } else {
    rows += '<div class="lab-hpr-row"><b>★ ' + labEsc(hi.pinnedBadge.substring(2)) + '</b> — 현재 데이터에서는 고순도 조건이 꺼졌지만 최초 포착 기록을 박제해 표시를 유지합니다.</div>';
  }
  if (hi.pinned) {
    rows += '<div class="lab-hpr-grid">' +
      '<div><span>박제일</span><b>' + labEsc((s.high_purity_pinned_date || '—') + (s.high_purity_pinned_side_label ? ' · ' + s.high_purity_pinned_side_label : '')) + '</b></div>' +
      '<div><span>고순도 기준가</span><b>' + px(s.high_purity_pinned_base_price) + '</b></div>' +
      '<div><span>손절선</span><b>' + px(s.high_purity_pinned_stop_loss) + '</b></div>' +
      '<div><span>1차 목표</span><b>' + px(s.high_purity_pinned_target1) + '</b></div>' +
    '</div>';
    var wk = s.high_purity_pinned_week || {};
    var mo = s.high_purity_pinned_month || {};
    function outTxt(o) {
      var po = o && o.practical_r_outcome;
      if (po === 'win' || po === 'loss' || po === 'breakeven') {
        var mm = { win: '승', loss: '패', breakeven: '보합' };
        return mm[po] + ' ' + labSignedR(o.practical_r);
      }
      if (po === 'pending') return '채점 대기(실전 손절 기준)';
      var m = { win: '승', loss: '패', flat: '보합', pending: '채점 대기' };
      var ov = (o && o.outcome) || 'pending';
      return (m[ov] || ov) + (o && o.return_pct != null ? ' (' + (o.return_pct > 0 ? '+' : '') + o.return_pct + '%)' : '');
    }
    rows += '<div class="lab-hpr-res">실전 손절 기준 채점 · 1주 <b>' + labEsc(outTxt(wk)) + '</b> · 1개월 <b>' + labEsc(outTxt(mo)) + '</b></div>' +
      '<div class="lab-hpr-res sec">보조 참고 · 종가 방향 1주 <b>' +
        labEsc(({ win: '승', loss: '패', flat: '보합', pending: '대기' }[wk.outcome] || wk.outcome || '대기')) +
        (wk.return_pct != null ? ' ' + (wk.return_pct > 0 ? '+' : '') + wk.return_pct + '%' : '') + '</b> · 1개월 <b>' +
        labEsc(({ win: '승', loss: '패', flat: '보합', pending: '대기' }[mo.outcome] || mo.outcome || '대기')) +
        (mo.return_pct != null ? ' ' + (mo.return_pct > 0 ? '+' : '') + mo.return_pct + '%' : '') + '</b></div>';
    var rs = s.high_purity_pinned_reasons || [];
    if (rs.length) rows += '<ul class="lab-hpr-rs">' + rs.map(function (r) { return '<li>' + labEsc(r) + '</li>'; }).join('') + '</ul>';
  } else {
    var pr = ((s.reasons && s.reasons.items) || []).filter(function (it) { return it && it.kind === 'purity'; });
    if (pr.length) rows += '<ul class="lab-hpr-rs">' + pr.map(function (it) { return '<li>' + labEsc(it.text || '') + '</li>'; }).join('') + '</ul>';
  }
  return '<div class="lab-card lab-hpr' + (hi.live ? ' live' : ' pinned') + '">' +
    '<div class="lab-h"><span>★ 고순도 영구 표기</span><span class="lab-hpr-badge">' + labEsc(hi.badge) + '</span></div>' +
    rows + '</div>';
}

/* ★ (?v=127→130) ★ 고순도 전용 성적 카드 — 1차는 실전 손절 기준 기대값(R)·PF, 종가 방향 승률은 보조 참고 */
function labHighPurityAccuracyCard(d) {
  var a = labHpAccOf(d);
  if (!a) return '';
  var recs = a.records || [];
  var cols = ['1주', '1개월'].map(function (label) {
    var o = labHpAccOne(a, label);
    var b = o.raw;
    var pr = b.practical || {};
    var dec = labAccDecided(pr);
    return '<div class="lab-hpa-col">' +
      '<div class="lab-hpa-h">' + label + ' <small class="lab-acc-mini">' + (dec ? '실전 손절 기준' : '채점 대기(실전 손절 기준)') + '</small></div>' +
      '<div class="lab-hpa-r big"><span>기대값(R)</span><b>' + labEsc(dec ? labSignedR(pr.expectancy_r) : '—') + '</b></div>' +
      '<div class="lab-hpa-r big"><span>수익계수(PF)</span><b>' + labEsc(dec ? labPfTxt(pr) : '—') + '</b></div>' +
      '<div class="lab-hpa-r"><span>실전 승률</span><b>' + labEsc(pr.practical_win_rate != null ? pr.practical_win_rate + '%' : '—') + '</b></div>' +
      '<div class="lab-hpa-r"><span>승 / 패' + (pr.breakeven ? ' / 보합' : '') + '</span><b>' + (pr.wins || 0) + '승 ' + (pr.losses || 0) + '패' + (pr.breakeven ? ' · 보합 ' + pr.breakeven : '') + '</b></div>' +
      '<div class="lab-hpa-r"><span>실전 손익비</span><b>' + labEsc(pr.realized_rr != null ? pr.realized_rr : '—') + '</b></div>' +
      '<div class="lab-hpa-r"><span>대기</span><b>' + (pr.pending || 0) + '건' + (pr.untracked_stop ? ' · 미봉인 ' + pr.untracked_stop : '') + '</b></div>' +
      '<div class="lab-acc-sub mini"><span>보조 참고 · 종가 방향</span><b>' + labEsc(o.hitRate) + ' (' + (b.win || 0) + '승 ' + (b.loss || 0) + '패)</b></div>' +
    '</div>';
  }).join('');
  var list = '';
  if (recs.length) {
    list = '<div class="lab-hpa-list">' + recs.map(function (r) {
      var wk = r.week || {};
      var m = { win: '승', loss: '패', flat: '보합', pending: '대기', breakeven: '보합', untracked_stop: '미봉인' };
      var prOut = wk.practical_r_outcome;
      var out;
      if (prOut === 'win' || prOut === 'loss' || prOut === 'breakeven') {
        out = m[prOut] + ' ' + labSignedR(wk.practical_r);
      } else if (prOut === 'pending') {
        out = '채점 대기(실전 손절 기준)';
      } else {
        var ov = wk.outcome || 'pending';
        out = (m[ov] || ov) + (wk.return_pct != null ? ' ' + (wk.return_pct > 0 ? '+' : '') + wk.return_pct + '%' : '');
      }
      return '<div class="lab-hpa-li">' +
        '<b>' + labEsc(r.name || r.symbol || '') + '</b>' +
        '<span>' + labEsc((r.signal_date || '') + ' · ' + (r.side_label || '') + (r.promoted ? ' · 승격' : '')) + '</span>' +
        '<i>' + labEsc(out) + '</i>' +
      '</div>';
    }).join('') + '</div>';
  }
  return '<div class="lab-card lab-hpa">' +
    '<div class="lab-h"><span>★ 고순도 성적 — 실전 손절 기준</span><span class="lab-hpa-total">박제 ' + (a.total || 0) + '건</span></div>' +
    '<div class="lab-hpa-cols">' + cols + '</div>' +
    (list || '<p class="lab-empty">아직 원장에 박제된 ★ 고순도 기록이 없습니다 — ★ 고순도가 뜨면 즉시 박제되어 여기에 쌓입니다.</p>') +
    '<p class="lab-sub2">' + labEsc(a.note || '') + '</p>' +
  '</div>';
}

function labEvidenceHtml(s) {
  var items = (s.reasons && s.reasons.items) || [];
  if (!items.length) return '<p class="lab-empty">표시할 세부 근거가 없습니다.</p>';
  return '<div class="lab-ev">' + items.map(function (e) {
    return '<div class="lab-ev-row tone-' + (e.tone || 'flat') + '">' +
      '<b>' + labEsc(e.label || '') + '</b>' +
      '<span>' + labEsc(e.text || '') + '</span>' +
      (e.score != null ? '<i>' + (e.score > 0 ? '+' : '') + e.score + '</i>' : '') +
    '</div>';
  }).join('') + '</div>';
}

function labTrendHtml(s) {
  var hs = ['1주', '1개월', '3개월'];
  var cards = hs.map(function (h) {
    var t = (s.trends || {})[h];
    if (!t) return '<div class="lab-tr none"><b>' + h + ' 후</b><span>자료 없음</span></div>';
    var tone = t.arrow === '↗' ? 'buy' : (t.arrow === '↘' ? 'sell' : 'flat');
    var hit = t.hit_pct == null ? '—' : t.hit_pct + '%';
    var low = t.hit_pct != null && t.hit_pct < 55;
    return '<div class="lab-tr tone-' + tone + '">' +
      '<div class="tr-h"><b>' + h + ' 후</b><span>' + labEsc(t.period || '') + '</span></div>' +
      '<div class="tr-dir">' + t.arrow + ' ' + labEsc(t.direction) + '</div>' +
      /* (?v=137) 회장님 지시("다듬어줘") — "도달"은 장중에 그 가격을 터치한다는 뜻으로 오해되므로
         「종가 기준」으로 정확히 바꾼다. p10·p50·p90은 **기간 말 종가**의 10/50/90 백분위다:
         종가 기준 90% = 그 가격 이상에서 마감할 확률 90%(하위 10% 분위), 50% = 중앙값, 10% = 상위 10% 분위. */
      '<div class="tr-q"><span>종가 기준 90%</span><b>' + labEsc(t.p10_fmt) + '</b></div>' +
      '<div class="tr-q mid"><span>종가 기준 50%</span><b>' + labEsc(t.p50_fmt) + '</b></div>' +
      '<div class="tr-q"><span>종가 기준 10%</span><b>' + labEsc(t.p90_fmt) + '</b></div>' +
      '<div class="tr-foot"><span>상승확률 ' + (t.up_pct == null ? '—' : t.up_pct + '%') + '</span>' +
        '<span class="' + (low ? 'warn' : '') + '">적중 ' + hit + '</span></div>' +
    '</div>';
  }).join('');
  var notes = hs.map(function (h) {
    var t = (s.trends || {})[h];
    if (!t || !t.note) return '';
    /* (?v=137) 서버가 만든 안내 문구의 P10~P90 약어도 「종가 기준」 표기로 바꿔 읽는다(데이터는 그대로). */
    var ntx = String(t.note).replace(/P10\s*[~∼〜-]\s*P90\s*커버리지/g, '종가 기준 90~10% 구간 포함률')
                              .replace(/P10\s*[~∼〜-]\s*P90/g, '종가 기준 90~10% 구간');
    return '<li><b>' + h + '</b> ' + labEsc(ntx) + '</li>';
  }).filter(Boolean).join('');
  return '<div class="lab-trend">' + cards + '</div>' +
    (notes ? '<ul class="lab-trend-note">' + notes + '</ul>' : '');
}

function labLevelsHtml(s) {
  var L = s.levels || {};
  function row(k, label, cls) {
    if (L[k] == null) return '';
    return '<div class="lab-lv ' + (cls || '') + '"><span>' + label + '</span><b>' + L[k] + '</b></div>';
  }
  var html = row('resistance', '저항 · 천장', 'sell') + row('support', '지지 · 바닥', 'buy') + row('stop', '무효화 · 손절', 'stop');
  if (L.atr14 != null) html += '<div class="lab-lv"><span>ATR14</span><b>' + L.atr14 + (L.atr_pct != null ? ' · ' + L.atr_pct + '%' : '') + '</b></div>';
  if (L.low_20 != null) html += '<div class="lab-lv"><span>20일 저점</span><b>' + L.low_20 + '</b></div>';
  if (L.high_20 != null) html += '<div class="lab-lv"><span>20일 고점</span><b>' + L.high_20 + '</b></div>';
  return html ? '<div class="lab-levels">' + html + '</div>' : '<p class="lab-empty">등록된 기준선이 없습니다.</p>';
}

/* 서버 공유 상태 — PIN 입력줄 또는 공유 중 표시 (?v=82) */
function labOrderSyncHtml() {
  var online = (typeof PANELS !== 'undefined' && PANELS && PANELS.online && PANELS.online());
  if (!online) return '<p class="lab-sub2">서버 연결이 없어 이 기기에만 저장됩니다. 파일 기본값은 trading/chairman_orders.json 입니다.</p>';
  if (LAB_ORDER.busy) return '<p class="lab-sub2 lab-ord-sync">🔄 서버에 저장하는 중…</p>';
  if (LAB_ORDER.pin) return '<p class="lab-sub2 lab-ord-sync on">🟢 서버 공유 중 — 다른 기기·방문자에게도 이 지시가 보입니다.</p>';
  var left = Object.keys(LAB_ORDER.pending).length;
  return '<div class="lab-ord-pinrow">' +
      '<input id="lab-ord-pin" class="lab-ord-pin" type="password" inputmode="numeric" maxlength="16" autocomplete="off" placeholder="관리자 PIN">' +
      '<button type="button" class="lab-ord-btn srv" data-ordpin="1">서버에 공유</button>' +
    '</div>' +
    '<p class="lab-sub2">PIN을 넣으면 방문객 모두가 보는 서버에 저장됩니다(이번 접속 동안만 기억). ' +
      '비워 두면 이 기기에만 남습니다. 파일 기본값은 trading/chairman_orders.json 입니다.' +
      (left ? ' · 서버에 못 올린 지시 ' + left + '건' : '') + '</p>';
}

/* (?v=92) 3F에서만 새로 진입한 종목의 기록 — 1F 게시판에 그대로 올라간 진입가·진입일 */
function labOrderEntryHtml(s, raw) {
  if (raw !== 'buy' && raw !== 'sell') return '';
  var rec = labOrderRecordOf(s);
  if (!rec || rec.p == null) return '';
  var posNow = null;
  try { posNow = labPositionOf(s); } catch (e) {}
  if (posNow) return '';                 // 이미 1F 게시판에 실제 보유 기록이 있으면 그쪽이 정본
  var dec = +s.decimals;
  var pv = +rec.p;
  try { pv = pv.toLocaleString('en-US', {
    minimumFractionDigits: isFinite(dec) ? dec : 2, maximumFractionDigits: isFinite(dec) ? dec : 2 }); } catch (e) { pv = String(rec.p); }
  return '<p class="lab-sub2 lab-ord-ent">3F 기록 · ' + (rec.v === 'buy' ? '🟢 매수' : '🔴 매도') +
    ' 진입가 ' + labEsc(pv) + (rec.d ? ' · ' + labEsc(rec.d) : '') + '</p>';
}

/* ══════════════════════════════════════════════════════════════
   (?v=95) 4대 신뢰도 기능 — 품질 배지 · 3단계 분리 · 반대논리 · 예측 봉인
   ══════════════════════════════════════════════════════════════ */
function labQLevel(s) {
  var lv = (s && s.data_quality && s.data_quality.level) || 'ok';
  return (lv === 'delay' || lv === 'hold') ? lv : 'ok';
}

/* ══════════════════════════════════════════════════════════════
   (?v=97) ⏰ 지표 경계 — 주요 거시지표 발표 전후에만 보이는 작은 배지
   · 데이터는 lab_research.json 의 slot.macro_event_guard (발표 전후가 아니면 null)
   · 평상시에는 아무것도 그리지 않는다(카드·상세·벽 판넬 모두 빈 상태)
   ══════════════════════════════════════════════════════════════ */
function labMacroGuard(s) {
  var g = (s && s.macro_event_guard) || null;
  return (g && g.active) ? g : null;
}

function labMacroGuardTip(s) {
  var g = labMacroGuard(s);
  if (!g) return '';
  return (g.events || []).map(function (e) {
    return (e.name || e.short || '') + ' ' + (e.phase_label || '') + (e.at_kst ? ' (' + e.at_kst + ')' : '');
  }).join(' · ');
}

function labMacroGuardChip(s) {
  var g = labMacroGuard(s);
  if (!g) return '';
  return '<span class="lab-mguard" title="' + labEsc(labMacroGuardTip(s)) + '">' +
    labEsc(g.badge || '⏰ 지표 경계') + '</span>';
}

/* 🔵/🟡/🔴 데이터 품질 — 리포트 창 맨 위 */
function labQualityBadgeHtml(s) {
  var q = (s && s.data_quality) || {};
  if (!q.badge) return '';
  var lv = labQLevel(s);
  var reasons = q.reasons || [];
  var ck = q.checked || {};
  var stamp = [];
  if (ck.price_date) stamp.push('시세 ' + ck.price_date);
  if (ck.macro_data_as_of) stamp.push('거시 ' + ck.macro_data_as_of);
  if (q.checked_at) stamp.push('검증 ' + q.checked_at);
  return '<div class="lab-q ' + lv + '">' +
    '<span class="qb">' + labEsc(q.badge) + '</span>' +
    '<span class="qn">' + (reasons.length ? labEsc(reasons.join(' '))
      : '시세·월물·거시·수급·일관성 검증 모두 정상입니다.') + '</span>' +
    '<span class="qc">' + labEsc(stamp.join(' · ')) + '</span>' +
  '</div>';
}

/* 전체 요약 상단 — 연구실 전체 품질 */
function labQualitySummaryHtml(d) {
  var q = (d && d.data_quality) || {};
  if (!q.badge) return '';
  var lv = (q.level === 'delay' || q.level === 'hold') ? q.level : 'ok';
  return '<div class="lab-q lab-q-top ' + lv + '">' +
    '<span class="qb">' + labEsc(q.badge) + '</span>' +
    '<span class="qn">🟢 ' + (q.ok || 0) + ' · 🟡 ' + (q.delay || 0) + ' · 🔴 ' + (q.hold || 0) +
      ' — ' + labEsc(q.note || '') + '</span>' +
  '</div>';
}

/* 📐 변곡 3단계 — 예측 / 확인 가격 / 실제 진입 신호 */
function labStagesHtml(s) {
  var st = s.stages || {};
  var a = st.s1_prediction, b = st.s2_confirm, c = st.s3_entry;
  if (!a && !b && !c) return '';
  var rows = [];
  if (a) {
    rows.push('<div class="lab-stg-i s1">' +
      '<div class="sn">1</div>' +
      '<div class="sh">① 미래 변곡·방향 예측 — ' + labEsc(a.headline || '—') + '</div>' +
      '<div class="sb">' + labEsc(a.summary || '') +
        (a.note ? '<br>' + labEsc(a.note) : '') + '</div></div>');
  }
  if (b) {
    rows.push('<div class="lab-stg-i s2">' +
      '<div class="sn">2</div>' +
      '<div class="sh">② 변곡 확인 가격 — 돌파 ' + labEsc(b.break_up_fmt || '—') +
        ' · 이탈 ' + labEsc(b.break_down_fmt || '—') + ' · 무효 ' + labEsc(b.invalidation_fmt || '—') + '</div>' +
      '<div class="sb">' + labEsc(b.text || '') + '</div></div>');
  }
  if (c) {
    var chips = (c.checks || []).map(function (k) {
      var cls = k.ok ? 'ok' : (k.required === false ? 'na' : 'no');
      return '<span class="' + cls + '"><b>' + (k.ok ? '✓' : (k.required === false ? '·' : '✕')) + '</b> ' +
        labEsc(k.label || '') + ' ' + labEsc(k.detail || '') + '</span>';
    }).join('');
    rows.push('<div class="lab-stg-i s3' + (c.on ? ' on' : '') + '">' +
      '<div class="sn">3</div>' +
      '<div class="sh">③ 실제 진입 신호 — ' + labEsc(c.status || (c.on ? '진입' : '미충족')) + '</div>' +
      '<div class="sb">' + labEsc(c.summary || '') +
        '<div class="lab-stg-chk">' + chips + '</div></div></div>');
  }
  return '<div class="lab-card lab-stgcard">' +
    '<div class="lab-h">📐 변곡 3단계 분리</div>' +
    '<div class="lab-stg">' + rows.join('') + '</div>' +
    '<p class="lab-sub2">예측(①)과 확인 가격(②)이 맞아도 ③ 진입 조건을 모두 갖추지 못하면 「진입」으로 표기하지 않습니다.</p>' +
  '</div>';
}

/* ⚔️ 반대논리 · 무효 조건 */
function labCounterHtml(s) {
  var c = s.counter;
  if (!c) return '';
  var inv = c.invalidation || {};
  var conds = (inv.conditions || []).map(function (k) {
    return '<li><b>' + labEsc(k.label || '') + '</b> — ' + labEsc(k.text || '') + '</li>';
  }).join('');
  return '<div class="lab-card lab-cnt">' +
    '<div class="lab-h"><span>⚔️ 반대논리 · 무효 조건</span>' +
      '<span class="lab-cnt-side">' + labEsc(c.side_label || '관망') + ' 판단 기준</span></div>' +
    '<div class="lab-h2">가장 위험한 반대 근거</div>' +
    '<p class="lab-cnt-arg">' + labEsc(c.counter_argument || '—') + '</p>' +
    (conds ? '<div class="lab-h2">판단 무효 조건 — 하나라도 나오면 철회</div><ul class="lab-inv">' + conds + '</ul>' : '') +
    '<p class="lab-sub2">' + labEsc(inv.text || '') + '</p>' +
  '</div>';
}

/* 🔒 예측 봉인 · 사후 오답노트 */
function labLockHtml(s) {
  var L = s.lock;
  if (!L || !L.latest) return '';
  var l = L.latest;
  var side = l.side === 'sell' ? '🔴 매도' : '🟢 매수';
  var rows = (l.macro_rows || []).map(function (m) {
    return '<li><span>' + labEsc(m.name || '') + (m.date ? ' · ' + labEsc(m.date) : '') + '</span>' +
      '<b>' + labEsc(m.close) + labEsc(m.unit || '') + '</b></li>';
  }).join('');
  var ev = (l.evidence || []).map(function (e) {
    return '<li>' + labEsc(e) + '</li>';
  }).join('');
  var wins = (L.windows || []).map(function (w) {
    var out = w.outcome || 'pending';
    var prOut = w.practical_r_outcome;
    var prMap = { win: '승', loss: '패', breakeven: '보합' };
    var headLabel;
    if (prOut === 'win' || prOut === 'loss' || prOut === 'breakeven') {
      headLabel = prMap[prOut] + ' ' + labSignedR(w.practical_r);
    } else if (prOut === 'pending') {
      headLabel = '채점 대기(실전 손절 기준)';
    } else {
      headLabel = w.outcome_label || '채점 대기';
    }
    var head = '<div class="wh"><span>' + labEsc(w.window || '') + ' 채점</span><span>' +
      labEsc(headLabel) +
      (w.return_pct == null ? '' : ' ' + (w.return_pct > 0 ? '+' : '') + w.return_pct + '%') + '</span></div>';
    var secLine = '<p class="lab-lk-sec">보조 참고 · 종가 방향 ' +
      labEsc(w.outcome_label || '채점 대기') +
      (w.return_pct == null ? '' : ' ' + (w.return_pct > 0 ? '+' : '') + w.return_pct + '%') +
      (prOut === 'untracked_stop' ? ' · 손절선 미봉인(실전 R 집계 제외)' : '') + '</p>';
    var body;
    if (w.postmortem) {
      body = secLine + '<p>' + labEsc(w.postmortem.summary || '') + '</p>' +
        (w.postmortem.lesson ? '<em>' + labEsc(w.postmortem.lesson) + '</em>' : '');
    } else {
      body = secLine + '<p class="dim">' + (w.target_date ? labEsc(w.target_date) + ' 확인 예정 — 채점 전입니다.'
        : '채점 전입니다.') + '</p>';
    }
    return '<div class="lab-lk-win ' + out + '">' + head + body + '</div>';
  }).join('');
  return '<div class="lab-card lab-lk">' +
    '<div class="lab-h"><span>🔒 예측 봉인 · 사후 오답노트</span>' +
      '<span class="lab-lk-id">' + labEsc((l.signal_date || '') + ' · ' + side + ' ' + (l.score == null ? '' : l.score + '점')) +
      (l.backfilled ? ' · 소급 봉인' : '') + '</span></div>' +
    '<div class="lab-lk-top">' +
      '<div>봉인 가격<b>' + labEsc(l.price == null ? '—' : l.price) + '</b></div>' +
      '<div>점수 / 기준<b>' + labEsc((l.score == null ? '—' : l.score) + ' / ' + (l.threshold == null ? '—' : l.threshold)) + '</b></div>' +
      '<div>봉인 시각<b>' + labEsc((l.sealed_at || '—')) + '</b></div>' +
    '</div>' +
    (rows ? '<div class="lab-h2">봉인 당시 거시 스냅샷' + (l.data_as_of ? ' · ' + labEsc(l.data_as_of) : '') + '</div>' +
      '<ul class="lab-lk-mac">' + rows + '</ul>' : '') +
    (ev ? '<div class="lab-h2">봉인된 판단 근거</div><ul class="lab-lk-ev">' + ev + '</ul>' : '') +
    wins +
    '<p class="lab-sub2">' + (l.note || '봉인된 값은 다시 계산해도 바뀌지 않습니다.') +
      (L.count > 1 ? ' · 이 종목 봉인 ' + L.count + '건' : '') + '</p>' +
  '</div>';
}

/* ══════════════════════════════════════════════════════════════
   🔮 (?v=109→110) 예상 반대 변곡 창 — 3F 회장님 전용 연구실 '참고용' 확률
   ──────────────────────────────────────────────────────────────
   · 서버(trading/future_inflection.py fip-v1.0)가 계산한 값만 그린다. 화면은 확률을 만들지 않는다.
     lab_research.json slot.future_inflection — D+10/20/30 반대 변곡 확률 · 남은 가격 여력
     (종가 기준 75%/50%/25%) · 보유 종목의 1차 목표 선행 vs 손절 선행 · 승패 누적(적중/채점)
     (?v=111) 백분위(P25/P50/P75) → 「도달 75%/50%/25%」 표기로 바꿨다가,
     (?v=137) 회장님 지시("다듬어줘") — "도달"은 장중 터치로 오해되므로 「종가 기준 75%/50%/25%」로 다듬었다
     (기간 말 종가가 그 가격 이상/이하에서 마감할 분위 확률 · 터치 확률 아님).
   · 값이 없으면(엔진 실패·일봉 없음) 아무것도 그리지 않는다 — 빈 카드로 오해를 만들지 않는다.
   · 회장님 인증 뒤에만 열리는 3F 화면 전용. 1F 수익률 판넬·달 본부 거래소에는 쓰지 않는다.
   · 이 창은 '확률'이지 신호가 아니다. 카드 맨 아래 경고 문구를 생략하지 않는다.
   (?v=110) 카드 그림은 labFiCardHtml 하나 — ① 상세 리포트 맨 아래(구분선 + 카드)
            ② 3F HUD 「🔮 반대 변곡」 단추로 여는 전용 창(#labFiModal)이 같은 카드를 쓴다.
   ══════════════════════════════════════════════════════════════ */
function labFiPct(p) {
  if (p == null) return '—';
  var n = +p;
  if (!isFinite(n)) return '—';
  return Math.round(n * 100) + '%';
}
function labFiBar(p) {
  var n = +p;
  if (!isFinite(n)) return '';
  var w = Math.max(0, Math.min(100, Math.round(n * 100)));
  return '<i class="lab-fi-fill" style="width:' + w + '%"></i>';
}
/* ⚠️ (?v=140) 후보 2 위험도 지표(10일 내 반대 변곡 위험률, hazard_10d · M1_S) — 참고용 표시.
   · 값은 서버(trading/hazard_indicator.py · future_inflection.py)가 계산한 것만 그린다. 화면은 확률을 만들지 않는다.
   · lab_research.json slot.future_inflection.hazard_10d / positions.json position.hazard_10d
     { prob_pct, pct_rank, level(safe|caution|alert), label(🟢 안정|🟡 주의|🟠 경계), s_norm, hold_days, note }
   · 등급: 🟢 안정 = 하위 75%(상위 25% 미만) · 🟡 주의 = 상위 25%~10% · 🟠 경계 = 상위 10% 이상
   · 참고용 지표이며 실제 진입·청산 신호가 아니다. 매매 규칙(v2.1)·성적표·원장과 무관하다. */
function labHzBadgeHtml(h) {
  if (!h || (h.level !== 'caution' && h.level !== 'alert')) return '';
  var lbl = h.label || (h.level === 'alert' ? '🟠 경계' : '🟡 주의');
  var tip = '10일 내 반대변곡 위험률' + (h.prob_pct != null ? ' ' + h.prob_pct + '%' : '') +
    (h.pct_rank != null ? ' · 분위 ' + h.pct_rank + '%' : '') + ' · 참고용 지표(신호 아님)';
  return '<span class="lab-hz-badge ' + labEsc(h.level) + '" title="' + labEsc(tip) + '">' + labEsc(lbl) + '</span>';
}
/* 실보유 포지션(positions.json 항목)에만 — 🟡 주의 / 🟠 경계 이상일 때 작은 경고 배지. 추세 추적(종료·손절)은 제외. */
function labHzPosBadgeHtml(p) {
  if (!p || !p.hazard_10d) return '';
  var h = p.hazard_10d;
  if (h.level !== 'caution' && h.level !== 'alert') return '';
  var held = true;
  try { if (typeof fhPosIsHeld === 'function') held = fhPosIsHeld(p); } catch (e) {}
  if (!held) return '';
  return labHzBadgeHtml(h);
}
function labHzCardBlockHtml(f) {
  var h = f && f.hazard_10d;
  if (!h || h.prob_pct == null) return '';
  var hp = +h.prob_pct, hr = +h.pct_rank;
  var cls = (h.level === 'alert') ? 'alert' : (h.level === 'caution' ? 'caution' : 'safe');
  var topPct = (isFinite(hr) ? Math.max(0, 100 - hr) : null);
  return '<div class="lab-hz ' + cls + '" data-level="' + labEsc(h.level || 'safe') + '">' +
      '<div class="lab-hz-top"><span>⚠️ 10일 내 반대변곡 위험률</span>' +
        '<b class="lab-hz-lvl">' + labEsc(h.label || (cls === 'alert' ? '🟠 경계' : (cls === 'caution' ? '🟡 주의' : '🟢 안정'))) + '</b></div>' +
      '<div class="lab-hz-num"><b>' + (isFinite(hp) ? hp.toFixed(1) + '%' : '—') + '</b>' +
        '<span>학습 분포(2017~2026) 기준 ' + (topPct != null ? '상위 ' + topPct.toFixed(1) + '%' : '—') +
        (isFinite(+h.s_norm) ? ' · S ' + ((+h.s_norm) >= 0 ? '+' : '') + (+h.s_norm).toFixed(2) : '') +
        (h.hold_days != null ? ' · D+' + h.hold_days : '') + '</span></div>' +
      '<span class="lab-hz-track"><i style="width:' + Math.max(0, Math.min(100, isFinite(hp) ? hp : 0)) + '%"></i></span>' +
      '<p class="lab-hz-note">' + labEsc(h.note || '참고용 지표이며 실제 진입·청산 신호가 아닙니다.') + '</p>' +
    '</div>';
}
function labFiCardHtml(s, opts) {
  var f = s && s.future_inflection;
  if (!f || !f.prob) return '';
  var o = opts || {};
  var dec = s.decimals;
  var pr = f.prob || {}, wi = f.window || {}, up = f.upside || {}, rc = f.race || {};
  var lg = f.ledger || {};
  var isUp = String(f.side) === 'buy';
  var upLabel = isUp ? '남은 상승 여력' : '남은 하락 여력';
  var probCells = ['10', '20', '30'].map(function (h) {
    return '<div class="lab-fi-p"><span>D+' + h + '</span><b>' + labFiPct(pr[h]) + '</b>' +
      '<span class="lab-fi-track">' + labFiBar(pr[h]) + '</span></div>';
  }).join('');
  /* (?v=137) 회장님 지시("다듬어줘") — "도달"은 장중 터치로 오해된다. 기간 말 **종가 기준** 분위로 표기:
     P25(가까운 여력)=종가 기준 75%, P50=50%, P75=25% (터치 확률 아님). */
  var upsCells = [['0.25', '종가 기준 75%'], ['0.5', '종가 기준 50%'], ['0.75', '종가 기준 25%']].map(function (k) {
    var v = up[k[0]];
    return '<div><span>' + k[1] + '</span><b>' + (v == null ? '—' : labPriceTxt(v, dec)) + '</b></div>';
  }).join('');
  var winTxt = '';
  if (wi.p10 != null && wi.p90 != null) {
    winTxt = '예상 시간창 D+' + Math.round(wi.p10) + '~D+' + Math.round(wi.p90) +
      (wi.p50 != null ? ' (중앙 D+' + Math.round(wi.p50) + ')' : '');
  }
  var raceTxt = '';
  if (rc && rc.t1_first != null && rc.stop_first != null) {
    var t1 = Math.round(rc.t1_first * 100), st = Math.round(rc.stop_first * 100);
    var sum = (t1 + st) > 0 ? (t1 + st) : 1;
    var w1 = Math.round(t1 / sum * 100);
    raceTxt = '<div class="lab-fi-row"><span>⚔️ 목표 / 손절 경쟁</span><b>1차 목표 선행 <i class="' +
      (t1 >= st ? 'ok' : 'no') + '">' + t1 + '%</i> vs 손절 선행 <i class="' + (st > t1 ? 'no' : 'ok') +
      '">' + st + '%</i></b></div>' +
      '<span class="lab-fi-track wide"><i class="lab-fi-fill t1" style="width:' + w1 + '%"></i>' +
      '<i class="lab-fi-fill st" style="width:' + (100 - w1) + '%"></i></span>' +
      (rc.dist ? '<p class="lab-fi-dist">지금 거리 — 1차 목표 ' + rc.dist.t1_atr + ' ATR · 손절 ' +
        rc.dist.stop_atr + ' ATR</p>' : '');
  }
  var lgHi, lgSub;
  if (lg.graded) {
    lgHi = '적중 <b>' + (lg.hit || 0) + '</b> / 채점 <b>' + lg.graded + '</b>' +
      (lg.hit_rate == null ? '' : ' (' + lg.hit_rate + '%)');
    lgSub = 'D+10 ' + (lg.win['10'] || 0) + '/' + (lg.n['10'] || 0) +
      ' · D+20 ' + (lg.win['20'] || 0) + '/' + (lg.n['20'] || 0) +
      ' · D+30 ' + (lg.win['30'] || 0) + '/' + (lg.n['30'] || 0) +
      (lg.mae_days == null ? '' : ' · 시점 평균 오차 ' + lg.mae_days + '일');
  } else {
    lgHi = '채점 전' + (lg.sealed ? ' · 봉인 ' + lg.sealed + '건' : '');
    lgSub = '반대 변곡이 확정되면 자동으로 채점됩니다.';
  }
  var baseTxt = f.base ? ('기준 ' + f.base)
    : ('보유 진입 D+' + (f.elapsed == null ? '—' : f.elapsed));
  var srcBits = [];
  if (f.n != null) srcBits.push('유사표본 ' + f.n + '건');
  if (f.sym_n != null) srcBits.push('이 종목 ' + f.sym_n + '건');
  srcBits.push('모델 ' + (f.model || 'fip-v1.0'));
  if (f.asof) srcBits.push(f.asof + ' 봉' + (f.partial ? '(진행 중)' : '') + ' 기준');
  return '<div class="lab-card lab-fi"' + (o.mid ? ' id="' + o.mid + '"' : '') + '>' +
      '<div class="lab-h"><span>🔮 예상 반대 변곡 창</span>' +
        '<span class="lab-fi-badge">참고용</span></div>' +
      '<p class="lab-fi-cap">반대 변곡 = <b>' + labEsc(f.direction_label || '—') + '</b> · ' +
        labEsc(baseTxt) + '</p>' +
      '<div class="lab-fi-prob">' + probCells + '</div>' +
      labHzCardBlockHtml(f) +      /* ⚠️ (?v=140) 10일 내 반대변곡 위험률 — 바로 아래(참고용) */
      '<div class="lab-h2">' + upLabel + ' (종가 기준 75% / 50% / 25%)</div>' +
      '<div class="lab-fi-ups">' + upsCells + '</div>' +
      '<p class="lab-fi-dist">가격 칸은 기간 말 <b>종가 기준</b> 예상 범위입니다 — 장중에 그 가격을 터치할 확률이 아닙니다.</p>' +
      (winTxt ? '<p class="lab-fi-win">' + labEsc(winTxt) + '</p>' : '') +
      (raceTxt ? '<div class="lab-fi-race">' + raceTxt + '</div>' : '') +
      '<div class="lab-fi-led"><div><span>📒 승패 누적</span><b>' + lgHi + '</b></div>' +
        '<p>' + labEsc(lgSub) + '</p></div>' +
      '<p class="lab-fi-warn">⚠️ 예상 천장 창은 참고용 확률이며, 실제 진입/청산 신호가 아닙니다.</p>' +
      '<p class="lab-sub2">' + labEsc(srcBits.join(' · ')) + '</p>' +
    '</div>';
}

/* (?v=109) 상세 리포트 맨 아래 — 구분선 + 카드. 값이 없으면 구분선도 그리지 않는다. */
function labFutureInflectionHtml(s) {
  var f = s && s.future_inflection;
  if (!f || !f.prob) return '';
  return '<div class="lab-fi-sep"><span>🔮 회장님 전용 · 참고용 확률</span></div>' +
    labFiCardHtml(s, { mid: 'lab-fi' });
}

/* ══════════════════════════════════════════════════════════════
   🔮 (?v=110) 「🔮 반대 변곡」 전용 창
   ──────────────────────────────────────────────────────────────
   · 회장님 지시(2026-12-14): "3층에 안 보여 — 전용 버튼 만들어".
     리포트 맨 아래까지 스크롤해야 보이던 v=109 카드를, 3F HUD 단추 하나로 바로 연다.
   · 칩 줄: 보유 종목(positions.json 의 계약·티커가 같은 슬롯)을 맨 앞에 두고,
     나머지 추적 종목을 가나다 순서 그대로 이어 붙인다. 칩을 누르면 그 종목으로 전환.
   · 값은 전부 lab_research.json slot.future_inflection — 화면은 확률을 만들지 않는다.
   · 3층 + 회장님 PIN 인증(labLocked() === false)에서만 열린다. 방문자·1층·달·화성은 못 본다.
   ══════════════════════════════════════════════════════════════ */

/* 보유 종목 → 슬롯 인덱스. positions.json 의 id/contract/ticker/forecast_key/price_symbol 중
   하나라도 슬롯 symbol·basis.contract(점 앞)와 같으면 같은 상품으로 본다. */
function labFiHeldMap() {
  var out = {};
  var list = (typeof labPositions === 'function') ? (labPositions() || []) : [];
  var slots = (LAB.data && LAB.data.slots) || [];
  list.forEach(function (p) {
    if (!p) return;
    var keys = [p.id, p.contract, p.ticker, p.forecast_key, p.price_symbol]
      .filter(function (x) { return !!x; }).map(String);
    if (!keys.length) return;
    slots.forEach(function (s, i) {
      if (!s || s.status !== 'active' || out[i]) return;
      var fi = s.future_inflection || {};
      var ck = (fi.basis && fi.basis.contract) ? String(fi.basis.contract).split('.')[0] : '';
      var sym = String(s.symbol || '');
      if (keys.indexOf(sym) >= 0 || (ck && keys.indexOf(ck) >= 0)) out[i] = p;
    });
  });
  return out;
}

/* 칩 순서 — 보유 먼저, 나머지는 슬롯 순서(가나다) 그대로 */
function labFiSlots() {
  var slots = (LAB.data && LAB.data.slots) || [];
  var held = labFiHeldMap();
  var a = [], b = [];
  slots.forEach(function (s, i) {
    if (!s || s.status !== 'active') return;
    (held[i] ? a : b).push({ i: i, s: s, pos: held[i] || null });
  });
  return a.concat(b);
}

function labFiCur() {
  var slots = (LAB.data && LAB.data.slots) || [];
  var i = LAB.fi;
  if (i == null || isNaN(i) || !slots[i] || slots[i].status !== 'active') {
    var list = labFiSlots();
    i = list.length ? list[0].i : -1;
    LAB.fi = i;
  }
  return i;
}

function labFiTabsHtml() {
  var cur = labFiCur();
  return labFiSlots().map(function (it) {
    var f = it.s.future_inflection || {};
    var dir = f.side ? (String(f.side) === 'buy' ? '↗ 천장' : '↘ 바닥') : '';
    return '<button type="button" class="lab-tab lab-fi-tab' + (it.pos ? ' held' : '') +
      (it.i === cur ? ' on' : '') + '" data-fislot="' + it.i + '">' +
      (it.pos ? '💼 ' : '') + labEsc(it.s.name || it.s.symbol || '') +
      (dir ? '<i>' + dir + '</i>' : '') + '</button>';
  }).join('');
}

function labFiBodyHtml() {
  var d = LAB.data;
  if (!d) return '<div class="lab-loading">🔮 예상 반대 변곡 값을 불러오는 중입니다…</div>';
  var cur = labFiCur();
  var list = labFiSlots();
  if (!list.length) return '<div class="lab-loading">🔮 추적 중인 종목이 없습니다.</div>';
  var s = (d.slots || [])[cur];
  var held = labFiHeldMap()[cur];
  var fi = s.future_inflection || {};
  var basis = fi.basis || {};
  var contract = basis.contract || s.contract || s.symbol || '';
  contract = String(contract).split('.')[0];          // 6AH27.CME → 6AH27 (회장님이 부르는 계약 코드)
  var pxBits = ['지금 ' + (s.price_fmt || '—')];
  if (s.unit) pxBits.push(s.unit);
  if (held && held.return_pct != null) pxBits.push('진입 ' + held.entry_price + ' · ' + (held.return_pct > 0 ? '+' : '') + held.return_pct + '%');
  var head = '<div class="lab-card lab-fi-top">' +
    '<div class="fi-top-row"><b>' + labEsc(s.name || s.symbol) + '</b>' +
      '<span class="fi-top-sym">' + labEsc(contract) + '</span>' +
      (held ? '<span class="fi-top-held">💼 보유 중</span>' : '') + '</div>' +
    '<p class="fi-top-px">' + labEsc(pxBits.join(' · ')) + '</p>' +
    (held && (held.target1 != null || held.stop_loss != null)
      ? '<p class="fi-top-lv">1차 목표 <b>' + labEsc(held.target1 == null ? '—' : held.target1) +
        '</b> · 손절 <b>' + labEsc(held.stop_loss == null ? '—' : held.stop_loss) + '</b></p>' : '') +
    '</div>';
  var card = labFiCardHtml(s, { mid: 'lab-fi-modal-card' });
  if (!card) {
    return head + '<div class="lab-card"><p class="lab-sub2">' +
      '이 종목은 예상 반대 변곡 값이 아직 없습니다 — 서버(fip-v1.0) 계산 전이거나 일봉이 모자랍니다. ' +
      '다른 종목을 눌러 보세요.</p></div>';
  }
  var top = d.future_inflection || {};
  var footBits = [];
  if (top.computed_at) footBits.push(top.computed_at + ' 계산');
  if (top.slots_filled != null) footBits.push('계산 ' + top.slots_filled + '종목');
  footBits.push('확률은 참고용 · 진입/청산 신호 아님');
  return head + card +
    '<p class="lab-sub2 lab-fi-foot">' + labEsc(footBits.join(' · ')) + '</p>';
}

function labFiRender() {
  var body = $('lab-fi-body'), tabs = $('lab-fi-tabs'), sub = $('lab-fi-sub');
  if (!body) return;
  body.innerHTML = labFiBodyHtml();          // LAB.fi 를 먼저 확정한다
  if (tabs) tabs.innerHTML = labFiTabsHtml();
  if (sub) {
    var meta = (LAB.data && LAB.data.meta) || {};
    sub.textContent = '보유 종목 우선 · 반대 변곡 확률 D+10/20/30 — ' +
      (meta.generated_label || meta.generated_at || '매일 자동 추적');
  }
}

function labFiOpen(idx) {
  /* 3층 + 회장님 인증에서만. 잠겨 있으면 PIN 창을 띄우고 열지 않는다. */
  if (typeof labLocked === 'function' && labLocked()) {
    if (typeof labRequireAdmin === 'function') labRequireAdmin('3F 반대 변곡');
    return false;
  }
  if (!LAB.data) labLoadData();
  if (idx != null && idx !== '' && !isNaN(+idx)) LAB.fi = +idx;
  labFiCur();
  labFiRender();
  showOverlay('labFiModal');
  var b = $('lab-fi-body');
  if (b) b.scrollTop = 0;
  return true;
}

function labFiClose() {
  hideOverlay('labFiModal');
  /* 뒤에 연구 리포트가 남아 있으면 그 창의 스크롤 잠금을 되돌린다(hideOverlay 가 풀어 놓는다) */
  var m = $('labModal');
  if (m && !m.classList.contains('hidden')) document.body.classList.add('modal-open');
}

function labFiPick(i) {
  if (isNaN(i)) return;
  LAB.fi = i;
  labFiRender();
  var b = $('lab-fi-body');
  if (b) b.scrollTop = 0;
}

function labFiBind() {
  var m = $('labFiModal');
  if (m && !m.__fiBound) {
    m.__fiBound = true;
    var cl = $('lab-fi-close');
    if (cl) cl.addEventListener('click', labFiClose);
    m.addEventListener('click', function (e) {
      if (e.target === m && performance.now() - state.modalOpenedAt > 400) { labFiClose(); return; }
      var t = e.target.closest ? e.target.closest('[data-fislot]') : null;
      if (!t) return;
      e.preventDefault();
      e.stopPropagation();
      labFiPick(parseInt(t.getAttribute('data-fislot'), 10));
    });
  }
  var b = $('btn-fi');
  if (b && !b.__fiBound) {
    b.__fiBound = true;
    b.addEventListener('click', function () { labFiOpen(LAB.fi); });
  }
  labFiHudSync();
}

/* 3F HUD 「🔮 반대 변곡」 단추 — 3층에서 회장님 인증이 살아 있을 때만 보인다.
   1층·2층·달·화성·방문자 화면에서는 display:none (숨김은 여기 한 곳에서만 정한다). */
function labFiHudSync() {
  var b = $('btn-fi');
  if (!b) return false;
  var show = false;
  try {
    show = (state.floor === 3) && !(typeof labLocked === 'function' && labLocked());
  } catch (e) { show = false; }
  b.style.display = show ? 'flex' : 'none';
  b.setAttribute('aria-hidden', show ? 'false' : 'true');
  /* (?v=137) 3층 유리 돔 미래관 단추도 같은 순간에 맞춘다 — 3층+PIN 인증에서만 보인다 */
  try { if (typeof fhHudSync === 'function') fhHudSync(); } catch (e) {}
  return show;
}

/* ══════════════════════════════════════════════════════════════════════════
   🔮 (?v=137 → ?v=138 3배 확대) 3F 유리 돔 미래관 — 시간 터널을 지나 「한 달 앞 시장」 체험
   ──────────────────────────────────────────────────────────────────────────
   회장님 지시(2026-12-20): "한달을 앞선 미래로 갈수 있을까?" → 3층 연구실 옆에
   시간 터널을 지나 입장하는 **유리 돔 미래관**을 증축(?v=137).
   회장님 추가 지시(?v=138): "미래관 크기를 3배정도 키우고 판넬들도 크기를 키워".
   · 위치  ?v=138 — 유리 돔 R 6.3m → **R 18.5m(선형 2.94배 · 바닥 면적 8.6배 · 부피 25배)**.
           서쪽 날개 타워(x -45.5~-18.5 · z -39~-5)와 겹치지 않도록 중심을 남쪽으로 옮겨
           CX -30.0 · CZ 14.5 (돔 북쪽 끝 z -4.0 > 날개 남면 z -5.06, 1.0m 여유).
           x -48.5~-11.5 · z -4.0~33.0 허공. 3층 연구실 서쪽 벽 가운데(z 0.9~3.4 · 폭 2.5m)
           「시간 터널」 문 → 유리 통로(약 6.7m) → 유리 돔. 통로가 돔 북동쪽 원호(z 0.9~3.4 :
           x -17.46~-15.20)로 들어오므로, 돔 안 기둥 아치·전광판·적중 기록판은 중심→입구 방향
           (FH.ALPHA ≈ -41.9°)을 축으로 돌려 배치한다(들어가면 정면에 전광판·양옆에 기둥).
   · 동선  문을 걸어 통과하거나 HUD 「🔮 미래관」 버튼 → 1.35초 시간 터널(광속 워프)
           → 유리 돔 입장. 돌아오기 「🔬 연구실」 버튼(같은 버튼이 토글) 또는 통로로.
   · 내용  · 13종목(→ 최대 30종목 동적) 3D 상승/하락 기둥 — lab_research.json 활성 슬롯을
             그대로 읽어 생성(하드코딩 없음). 선택 기간(1주/1개월/3개월) 예상 등락률에 따라
             높이(부드럽게 보간)·색(상승 청록/하락 주황빨강)이 바뀐다. 라벨은 종목명·
             예상 등락률·상승/하락 확률·P50 목표가. 기둥을 누르면 미래 브리핑 모달.
           · 보유 종목 예상 손익 전광판 — positions.json 보유 목록을 동적으로 계산.
           · 🎯 미래 예측 적중 기록판 — lab_research.json prediction_ledger
             (inflection_prediction_ledger.json 원장 그대로) + Walk-Forward 평균 적중률.
           · 하단 타임슬라이더 1주 / 1개월(기본) / 3개월.
   · ?v=138 크기  전광판 3.3×2.06m → **8.8×5.5m(2.67배 · 캔버스 2048×1024 · 1.6배 선명)** · 적중 기록판
           1.75×1.31m → **4.8×3.6m(2.74배 · 캔버스 1024²)** · 기둥 폭 0.34→1.0m · 높이 최대
           3.25→8.0m · 눈높이 라벨 최대 0.95×0.475→2.7×1.35m(캔버스 512×256) · 기둥 배치
           반지름 4.15/5.0→12.6/14.6m(30종목도 간격 1.6m≥라벨 1.4m 로 겹침 없음) · 금장 아치
           4→8개(22.5° 간격, 입구 정면 기둥 없음 유지) · 경위선 링 4개 · 별 520→1800점.
   · 🔒 잠금 3층 회장님 PIN(labLocked) — HUD 버튼은 3층+PIN 인증에서만 보이고,
           fhEnter·fhExit·fhWarp·fhOpenSlot·fhOpenBoard·fhSetHorizon·포털 통과 모두
           PIN 인증 없이는 실행되지 않는다(먼저 PIN 창을 띄운다).
   ══════════════════════════════════════════════════════════════════════════ */
var FH_DOOR = { z0: 0.9, z1: 3.4, zc: 2.15, w: 2.5 };
var FH = {
  built: false, domReady: false, inside: false, horizon: '1개월',
  /* (?v=138) 미래관 3배 확대 — 중심은 서쪽 날개 타워(z ≤ -5.06) 남쪽으로 비켜 남았다 */
  CX: -30.0, CZ: 14.5, R: 18.5, Y: 0,
  ENTER_X: -18.9, ENTER_Z: 4.56, ENTER_YAW: -0.84, LAB_RETURN_X: -5.6,
  ENTER_TRIGGER_X: -10.45, EXIT_TRIGGER_X: -15.77, TRIG_Z0: 1.05, TRIG_Z1: 3.25,
  group: null, pillarsGroup: null, pillars: [], pillarCols: [],
  sig: '', dataAt: 0, loading: false, reloadPromise: null,
  /* (?v=138) 판넬 2.7배 — 전광판 8.8×5.5m · 적중 기록판 4.8×3.6m */
  board: { cv: null, ctx: null, tex: null, mesh: null, w: 8.8, h: 5.5, x: 0, y: 0, z: 0, ry: 0, du: -12.0 },
  ledgerBoard: { cv: null, ctx: null, tex: null, mesh: null, w: 4.8, h: 3.6, x: 0, y: 0, z: 0, ry: 0, ang: 149, lr: 14.8 },
  warp: null, modalMode: '', modalSlot: -1,
  portalLab: null, portalDome: null, layout: { r: 12.6, lw: 2.7, lh: 1.35 },
  pillarGeo: null, labelGeo: null, domBar: null, domWarp: null, domModal: null,
  ledgerCols: [], boardCols: [],
  /* 📰 (?v=143) 미래 시나리오 리포터 — 3D 전광판(7.2×3.6m)·리포터 데스크·앵커 홀로그램·음성 브리핑 */
  reporter: { cv: null, ctx: null, tex: null, mesh: null, w: 6.8, h: 3.4, du: 2.2, dv: 5.9, x: 0, y: 0, z: 0, ry: 0, cols: [], ang: 0 },
  repSlot: -1, voice: { speaking: false, utter: null, seq: 0, end: '', text: '', lang: 'ko-KR' }
};

/* (?v=138) 미래관 기하 파생값 — 돔 중심→입구 방향(FH.ALPHA)을 축으로 돔 안 배치를 돌린다.
   로컬 좌표(du: 중심→입구 방향 +, dv: 그 왼쪽 +) → 세계좌표
     x = CX + du·CA − dv·SA ,  z = CZ + du·SA + dv·CA */
(function fhInitGeo() {
  var R = FH.R, CX = FH.CX, CZ = FH.CZ, zc = FH_DOOR.zc;
  var dx = Math.sqrt(R * R - (zc - CZ) * (zc - CZ));
  FH.ENTRY_X = CX + dx;                                  // 복도 중심선이 돔 원과 만나는 x (≈ -16.22)
  FH.ALPHA = Math.atan2(zc - CZ, dx);                    // 중심 → 입구 방향 (≈ -0.7305 rad)
  FH.CA = Math.cos(FH.ALPHA); FH.SA = Math.sin(FH.ALPHA);
  FH.NECK_NX = CX + Math.sqrt(R * R - (FH_DOOR.z0 - 0.03 - CZ) * (FH_DOOR.z0 - 0.03 - CZ));   // 북쪽 유리벽이 원과 만나는 x
  FH.NECK_SX = CX + Math.sqrt(R * R - (FH_DOOR.z1 + 0.03 - CZ) * (FH_DOOR.z1 + 0.03 - CZ));   // 남쪽 유리벽이 원과 만나는 x
  FH.NECK_FLOOR_X0 = Math.min(FH.NECK_NX, FH.NECK_SX) - 0.65;   // 통로 바닥·기단 끝(돔 바닥 밑으로 겹쳐 빈틈 없음)
  FH.ENTER_X = CX + (R - 3.6) * FH.CA;                   // 워프 도착점 — 입구 원호에서 3.6m 안쪽
  FH.ENTER_Z = CZ + (R - 3.6) * FH.SA;
  FH.ENTER_YAW = Math.atan2(-FH.CA, -FH.SA);             // 중심 반대(돔 안쪽)를 본다
  FH.EXIT_TRIGGER_X = FH.ENTRY_X + 0.45;                 // 돔 안 → 통로로 걸어 나가면 퇴장
  FH.ENTER_MIN_X = FH.ENTRY_X - 0.9;
})();
function fhLP(du, dv) { return { x: FH.CX + du * FH.CA - dv * FH.SA, z: FH.CZ + du * FH.SA + dv * FH.CA }; }

/* ── 잠금: 3층 미래관도 회장님 PIN 전용 ──────────────────────────────── */
function fhLocked() { return (typeof labLocked === 'function') ? labLocked() : true; }
function fhLockPrompt() {
  if (typeof labRequireAdmin === 'function') labRequireAdmin('3F 유리 돔 미래관', function () { fhEnter(); });
  return false;
}

/* ── 데이터 읽기 도우미(모두 실데이터 — 지어내지 않는다) ──────────────── */
function fhActiveList() {
  var out = [], slots = (LAB.data && LAB.data.slots) || [];
  for (var i = 0; i < slots.length; i++) {
    var s = slots[i];
    if (!s || s.status !== 'active') continue;
    if (!String(s.symbol == null ? '' : s.symbol).trim()) continue;
    out.push({ labIdx: i, slot: s });
  }
  return out;
}
function fhTrend(slot, h) { return (slot && slot.trends && slot.trends[h]) ? slot.trends[h] : null; }
function fhChgOf(slot, h) {
  var t = fhTrend(slot, h);
  if (!t) return null;
  if (t.chg_pct != null && isFinite(+t.chg_pct)) return +t.chg_pct;
  if (isFinite(+t.p50) && isFinite(+slot.price) && +slot.price) return (+t.p50 / +slot.price - 1) * 100;
  return null;
}
function fhSlotForPos(p, slots) {
  if (!p) return null;
  var keys = [p.ticker, p.forecast_key, p.price_key, p.contract, p.id]
    .filter(Boolean).map(function (k) { return String(k).toUpperCase().trim(); });
  var list = slots || ((LAB.data && LAB.data.slots) || []);
  for (var i = 0; i < list.length; i++) {
    var s = list[i];
    if (!s || s.status !== 'active') continue;
    var sk = [s.symbol, s.contract, s.next_contract, s.kiwoom_code]
      .filter(Boolean).map(function (k) { return String(k).toUpperCase().trim(); });
    for (var j = 0; j < sk.length; j++) if (keys.indexOf(sk[j]) >= 0) return s;
  }
  return null;
}
function fhFmtPct(v) {
  if (v == null || !isFinite(+v)) return '—';
  var n = +v;
  return (n > 0 ? '+' : (n < 0 ? '−' : '')) + Math.abs(n).toFixed(1) + '%';
}
function fhFmtPrice(v, dec) {
  var d = isFinite(+dec) ? Math.max(0, Math.min(5, Math.round(+dec))) : 2;
  return labPriceTxt(v, d);
}
function fhShortDate(s) {
  var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ''));
  return m ? (m[2] + '/' + m[3]) : String(s || '—');
}

/* ══════════════════════════════════════════════════════════════
   📰 (?v=143) 미래 시나리오 리포터 — 현재 통계 예측(lab_research.json)을
   가상의 미래 날짜 뉴스로 읽어 주는 「가상 시나리오(통계 예측 · 확정 아님)」.
   · 확정된 미래를 맞히는 기능이 아니다. slots[].trends[기간].p50·p10·p90(종가 기준)
     과 future_inflection.hazard_10d 를 그대로 읽어 문장·전광판·음성 대본을 만든다.
   · 데이터는 30석 확장 대응 — 활성 슬롯을 동적으로 읽는다(하드코딩 0).
   · (?v=143 · 7개 AI 개선안 반영)
       ① 조건부 화법 — "[가상 시나리오] ~흐름이 이어진다면 ... / ~라면 ..." (확정 뉴스 어투 금지)
       ② 상승(P75) · 기본(P50) · 하락(P25) 3중 시나리오를 같은 크기 3열 카드로 나란히
          (P25·P75 는 lab_research.json 에 없어 P10·P50·P90 종가 분위에서 선형 보간 — 화면에 명시)
          밴드 커버리지 54% · 이탈 가능성 46% 병기(FH_REP_BAND_COV)
       ③ 상단 고정 배너 — [가상 시나리오 · 실측 P50 적중 50.4% · 확정 미래 아님]
       ④ 가격 숫자보다 먼저 10일 내 반대변곡 위험도(hazard_10d) 와 시나리오 무효화 조건(손절선/기준 이탈)
       ※ 진입 신호 승률(58~63%)과 시나리오 확률은 섞지 않는다 — 여기의 확률은 모두 종가 분포 기준.
   ══════════════════════════════════════════════════════════════ */
var FH_REP_HIT50 = 50.4;                  /* 실측 P50(종가 방향) 적중률 % — 고정 배너값 */
var FH_REP_BAND_COV = 54;                 /* P25~P75 종가 밴드 커버리지 % */
var FH_REP_BAND_OUT = 100 - FH_REP_BAND_COV;
function fhRepBanner() { return '[가상 시나리오 · 실측 P50 적중 ' + FH_REP_HIT50 + '% · 확정 미래 아님]'; }
var FH_REP_META = {
  '1주': { ago: '일주일 전', span: '일주일', add: '1주', months: 0, days: 7 },
  '1개월': { ago: '한 달 전', span: '한 달', add: '1개월', months: 1, days: 0 },
  '3개월': { ago: '석 달 전', span: '세 달', add: '3개월', months: 3, days: 0 }
};
function fhRepMeta(h) {
  return FH_REP_META[h === '1주' || h === '3개월' ? h : '1개월'];
}
function fhRepUnitPre(s) {
  var u = String((s && s.unit) || '').toUpperCase();
  if (u.indexOf('USD') >= 0) return '$';
  return '';
}
function fhRepUnitSuf(s) {
  var u = String((s && s.unit) || '');
  if (!u) return '';
  if (u.toUpperCase().indexOf('USD') >= 0) return '';
  if (/^pt/i.test(u)) return ' pt';
  return ' ' + u;
}
/* 가격 표기 — 골드·에너지·지수·통화 단위에 맞춰 $ 접두/단위 접미를 붙인다 */
function fhRepPx(v, s) {
  if (v == null || !isFinite(+v)) return '—';
  var d = (s && s.decimals != null) ? +s.decimals : 2;
  return fhRepUnitPre(s) + labPriceTxt(+v, d) + fhRepUnitSuf(s);
}
/* 음성 대본용 가격 — $는 「달러」로 읽는다 */
function fhRepSpeakPx(v, s) {
  if (v == null || !isFinite(+v)) return '값 없음';
  var d = (s && s.decimals != null) ? +s.decimals : 2;
  var n = labPriceTxt(+v, d);
  if (fhRepUnitPre(s) === '$') return n + '달러';
  if (fhRepUnitSuf(s) === ' pt') return n + '포인트';
  return n;
}
function fhRepSpeakPct(chg) {
  if (chg == null || !isFinite(+chg)) return '변동 없음';
  var n = +chg;
  if (Math.abs(n) < 0.05) return '보합';
  return Math.abs(n).toFixed(1) + '퍼센트 ' + (n > 0 ? '상승' : '하락');
}
function fhRepSpeakHz(lvl) {
  return lvl === 'alert' ? '경계' : (lvl === 'caution' ? '주의' : (lvl === 'safe' ? '안정' : ''));
}
/* P25·P75 — lab_research.json 에는 P10·P50·P90 만 있어 선형 보간(종가 분위).
   데이터에 p25/p75 가 직접 오면 그 값을 우선 사용한다. */
function fhRepP25(t) {
  if (!t) return null;
  if (t.p25 != null && isFinite(+t.p25)) return +t.p25;
  if (!isFinite(+t.p10) || !isFinite(+t.p50)) return null;
  return +t.p10 + 0.375 * (+t.p50 - +t.p10);
}
function fhRepP75(t) {
  if (!t) return null;
  if (t.p75 != null && isFinite(+t.p75)) return +t.p75;
  if (!isFinite(+t.p50) || !isFinite(+t.p90)) return null;
  return +t.p50 + 0.625 * (+t.p90 - +t.p50);
}
/* 가상 브리핑 기준일 — lab_research.json 생성일(없으면 슬롯 종가일) */
function fhRepBaseDate(slot) {
  var meta = (LAB.data && LAB.data.meta) || {};
  var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(meta.generated_at || ''));
  if (!m) m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String((slot && slot.price_date) || ''));
  if (m) return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  var now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}
/* 가상 미래 날짜 — 1주=+7일 · 1개월=+1개월 · 3개월=+3개월 */
function fhRepDate(h, slot) {
  var b = fhRepBaseDate(slot), mm = fhRepMeta(h);
  var d = new Date(b.getTime());
  if (mm.months) d.setUTCMonth(d.getUTCMonth() + mm.months);
  if (mm.days) d.setUTCDate(d.getUTCDate() + mm.days);
  return d;
}
function fhRepDateTxt(d) {
  return d.getUTCFullYear() + '년 ' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '월 ' + ('0' + d.getUTCDate()).slice(-2) + '일';
}
function fhRepDateDot(d) {
  return d.getUTCFullYear() + '.' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '.' + ('0' + d.getUTCDate()).slice(-2);
}

/* 한 종목의 리포터 브리핑 — 문장·시나리오 3중·위험도·무효화·음성 대본을 한 곳에서 만든다 */
function fhRepBrief(labIdx, h) {
  h = (h === '1주' || h === '1개월' || h === '3개월') ? h : (FH.horizon || '1개월');
  var slots = (LAB.data && LAB.data.slots) || [];
  var s = null, idx = labIdx;
  if (idx != null && slots[idx] && slots[idx].status === 'active' && String(slots[idx].symbol == null ? '' : slots[idx].symbol).trim()) s = slots[idx];
  if (!s) {
    var list = fhActiveList();
    if (!list.length) return null;
    idx = list[0].labIdx; s = list[0].slot;
  }
  var t = fhTrend(s, h);
  if (!t) return null;
  var mm = fhRepMeta(h);
  var d = fhRepDate(h, s), d0 = fhRepBaseDate(s);
  var name = String(s.name || s.name_ko || s.symbol || '');
  var code = String(s.contract || s.kiwoom_code || '');
  var cur = +s.price;
  var chg = fhChgOf(s, h);
  var pct = fhFmtPct(chg);
  var p25 = fhRepP25(t), p75 = fhRepP75(t);
  var chg25 = (p25 != null && isFinite(cur) && cur) ? (p25 / cur - 1) * 100 : null;
  var chg75 = (p75 != null && isFinite(cur) && cur) ? (p75 / cur - 1) * 100 : null;
  var pct25 = fhFmtPct(chg25), pct75 = fhFmtPct(chg75);
  var curTxt = fhRepPx(s.price, s), p50Txt = fhRepPx(t.p50, s), p10Txt = fhRepPx(t.p10, s), p90Txt = fhRepPx(t.p90, s);
  var p25Txt = fhRepPx(p25, s), p75Txt = fhRepPx(p75, s);
  var fi = s.future_inflection || {};
  var hz = fi.hazard_10d || null;
  var hazPct = (hz && hz.prob_pct != null && isFinite(+hz.prob_pct)) ? (+hz.prob_pct) : null;
  var hazLbl = hz ? String(hz.label || '') : '';
  var hazLvl = hz ? String(hz.level || '') : '';
  var hazRank = (hz && hz.pct_rank != null && isFinite(+hz.pct_rank)) ? (+hz.pct_rank) : null;
  /* 시나리오 무효화 조건 — counter.invalidation / levels.stop (종가 기준 손절선·무효화 가격선) */
  var lv = s.levels || {};
  var invObj = (s.counter && s.counter.invalidation) || {};
  var invV = (invObj.price != null && isFinite(+invObj.price)) ? +invObj.price : ((lv.stop != null && isFinite(+lv.stop)) ? +lv.stop : null);
  var invBelow = (invV != null && isFinite(cur) && cur) ? (invV < cur) : null;
  var invTxt = invV != null ? (fhRepPx(invV, s) + (invBelow ? ' 아래로 이탈' : ' 위로 돌파')) : '—';
  var invLine = invV != null ? ('종가가 ' + invTxt + '하면 이 시나리오는 폐기 (손절선·무효화 가격선)') : '무효화 가격선이 없습니다';
  var bandLine = '종가가 P25~P75 밴드(' + p25Txt + ' ~ ' + p75Txt + ')를 벗어나도 폐기';
  var bandNote = 'P25~P75 밴드 커버리지 ' + FH_REP_BAND_COV + '% · 이탈 가능성 ' + FH_REP_BAND_OUT + '%';
  var up = Math.round(+t.up_pct || 0), down = Math.round(+t.down_pct || 0);
  var nmCode = code ? (name + '(' + code + ')') : name;
  var dateTxt = fhRepDateTxt(d);
  /* ① 조건부 화법 — 확정 뉴스 어투 대신 「흐름이 이어진다면 / ~라면」 */
  var body = '[가상 시나리오] ' + mm.ago + ' ' + curTxt + '였던 ' + nmCode + '의 흐름이 이어진다면, ' + mm.span + ' 뒤(' + dateTxt + ') ' +
    '종가 기본 시나리오(P50)는 ' + p50Txt + '(' + pct + '), 상승 시나리오(P75)는 ' + p75Txt + ', 하락 시나리오(P25)는 ' + p25Txt + '입니다. ' +
    '※ 확정 미래 아님';
  var headline = '📰 [가상 미래 브리핑 · ' + dateTxt + '] ' + body;
  var speak = dateTxt + ', ' + mm.add + ' 뒤 가상 미래 브리핑입니다. 가상 시나리오입니다. ' +
    mm.ago + ' ' + fhRepSpeakPx(s.price, s) + '이던 ' + name + '의 흐름이 이어진다면, ' +
    '종가 기본 시나리오 P50은 ' + fhRepSpeakPx(t.p50, s) + ', ' + fhRepSpeakPct(chg) + '. ' +
    '상승 시나리오 P75는 ' + fhRepSpeakPx(p75, s) + ', 하락 시나리오 P25는 ' + fhRepSpeakPx(p25, s) + '입니다. ' +
    '상승 확률 ' + up + '퍼센트, 하락 확률 ' + down + '퍼센트. ' +
    (hazPct != null ? '10일 내 반대 변곡 위험도는 ' + hazPct.toFixed(1) + '퍼센트, ' + fhRepSpeakHz(hazLvl) + '입니다. ' : '') +
    (invV != null ? ('무효화 조건은 종가가 ' + fhRepSpeakPx(invV, s) + (invBelow ? ' 아래로 이탈' : ' 위로 돌파') + '하는 것입니다. ') : '') +
    'P25에서 P75 밴드 커버리지는 ' + FH_REP_BAND_COV + '퍼센트이며, 이 브리핑은 확정된 미래가 아닌 가상 시나리오입니다.';
  return {
    labIdx: idx, slot: s, horizon: h, trend: t, meta: mm,
    name: name, code: code, nmCode: nmCode, unitPre: fhRepUnitPre(s), unitSuf: fhRepUnitSuf(s),
    date: d, baseDate: d0, dateTxt: dateTxt, dateDot: fhRepDateDot(d), baseDot: fhRepDateDot(d0),
    curTxt: curTxt, p50Txt: p50Txt, p10Txt: p10Txt, p90Txt: p90Txt,
    p25: p25, p75: p75, p25Txt: p25Txt, p75Txt: p75Txt, pct25: pct25, pct75: pct75, chg25: chg25, chg75: chg75,
    chg: chg, pct: pct, up: up, down: down,
    hazPct: hazPct, hazLbl: hazLbl, hazLvl: hazLvl, hazRank: hazRank,
    invV: invV, invTxt: invTxt, invBelow: invBelow, invLine: invLine, bandLine: bandLine, bandNote: bandNote,
    banner: fhRepBanner(), hit: t.hit_pct != null ? +t.hit_pct : null,
    body: body, headline: headline, speak: speak,
    bodyBoard: '[가상 시나리오] ' + mm.ago + ' ' + curTxt + '였던 ' + nmCode + '의 흐름이 이어진다면, ' + mm.span + ' 뒤(' + dateTxt + ') 종가는 위 3개 시나리오(P75·P50·P25) 부근으로 움직인다고 조건부로 가정합니다. ※ 확정 미래 아님',
    ticker: name + ' ' + fhRepPx(t.p50, s) + ' (' + pct + ')'
  };
}
/* 현재 리포터가 읽는 종목 — FH.repSlot 이 비었거나 비활성이면 첫 활성 슬롯 */
function fhRepCurrentLabIdx() {
  var list = fhActiveList();
  if (!list.length) return -1;
  for (var i = 0; i < list.length; i++) if (list[i].labIdx === FH.repSlot) return FH.repSlot;
  FH.repSlot = list[0].labIdx;
  return FH.repSlot;
}

/* ── (?v=139) 실보유 vs 추세 추적 — 회장님 지시 "[#36943] 현재가로 해 / 내가 진입 허락한것은 진입가로 해"
   · 실보유(진입 허락받아 지금 들고 있는 종목 — PAH27·ZWH27·BTCG27·HSH27 등):
       진입가 기준 **총 예상 손익** = (P50 − 진입가) × 승수. 현재가 대비 앞으로의 증감(fwd50)도 따로 보여 준다.
   · 추세 추적(종료·손절 등 더 이상 실보유가 아닌 종목 — status closed·stop_hit·closed 등, 예: NGF27·6AH27):
       옛 진입가를 쓰지 않고 **현재가 기준** 앞으로의 예상 증감 = (P50 − 현재가) × 승수.
   · 어느 쪽이든 '현재가 대비 앞으로의 증감'(fwd50·chg)을 함께 계산해 보조 표기한다. */
function fhPosIsHeld(p) {
  if (!p) return false;
  var st = String(p.status == null ? '' : p.status).trim().toLowerCase();
  if (st === 'closed' || st === 'close' || st === 'exit' || st === 'exited' || st === 'ended' || st === '종료' || st === '청산') return false;
  var tr = function (v) { return v === true || v === 1 || /^(true|1|yes|y)$/i.test(String(v == null ? '' : v).trim()); };
  if (tr(p.closed)) return false;
  if (tr(p.stop_hit)) return false;
  var gs = String(p.guard_status == null ? '' : p.guard_status).trim().toLowerCase();
  if (gs === 'stop_hit' || gs === 'target1_hit' || gs === 'target2_hit' || gs === 'closed' || gs === 'ended') return false;
  if (p.closed_at || p.exit_price != null || p.close_price != null || p.close_type || p.close_reason) return false;
  var rs = String(p.result == null ? '' : p.result).trim().toLowerCase();
  if (rs && rs !== 'open' && rs !== 'holding' && rs !== 'active' && rs !== 'normal') return false;
  return true;
}

/* ── 보유·추세 추적 포지션 예상 손익 행(선택 기간) ───────────────────── */
function fhPnlRows(horizon) {
  var h = horizon || FH.horizon;
  var pos = (typeof labPositions === 'function' ? labPositions() : []) || [];
  var slots = (LAB.data && LAB.data.slots) || [];
  var out = [];
  for (var i = 0; i < pos.length; i++) {
    var p = pos[i];
    if (!p) continue;
    var s = fhSlotForPos(p, slots);
    var t = s ? fhTrend(s, h) : null;
    var mult = +p.multiplier; if (!isFinite(mult) || !mult) mult = 1;
    var entry = +p.entry_price, cur = +p.price, side = String(p.side) === 'sell' ? 'sell' : 'buy';
    var held = fhPosIsHeld(p);
    var r = {
      pos: p, slot: s, trend: t, side: side, held: held,
      curPrice: isFinite(cur) ? cur : null,
      entryPrice: isFinite(entry) ? entry : null,
      /* 실보유만 '현재 평가손익'(진입가 대비)을 보여 준다. 추세 추적은 옛 진입 손익을 쓰지 않는다. */
      curPnl: (held && isFinite(+p.pnl_usd)) ? +p.pnl_usd : null,
      curPct: (held && isFinite(+p.return_pct)) ? +p.return_pct : null,
      dec: (s && s.decimals != null) ? +s.decimals : (p.decimals != null ? +p.decimals : 2),
      ok: false
    };
    if (t && isFinite(+t.p50) && isFinite(+t.p10) && isFinite(+t.p90) &&
        isFinite(entry) && isFinite(cur) && cur && s.price) {
      var k50 = +t.p50 / +s.price, k10 = +t.p10 / +s.price, k90 = +t.p90 / +s.price;
      var p50 = cur * k50, p10 = cur * k10, p90 = cur * k90;
      /* 진입가 기준 총 예상 손익(실보유) */
      var basisPnl = function (px) { return side === 'sell' ? (entry - px) * mult : (px - entry) * mult; };
      /* 현재가 기준 앞으로의 예상 증감(실보유·추세 추적 공통) */
      var fwdPnl = function (px) { return side === 'sell' ? (cur - px) * mult : (px - cur) * mult; };
      r.p50 = p50; r.p10 = p10; r.p90 = p90;
      r.fwd50 = fwdPnl(p50); r.fwd10 = fwdPnl(p10); r.fwd90 = fwdPnl(p90);
      r.fwdPct = (k50 - 1) * 100;
      r.fwdPct10 = (k10 - 1) * 100; r.fwdPct90 = (k90 - 1) * 100;
      /* pnl50/10/90 = 전광판 '예상 손익' 열의 기준값 — 실보유는 진입가 기준, 추세 추적은 현재가 기준 */
      r.pnl50 = held ? basisPnl(p50) : r.fwd50;
      r.pnl10 = held ? basisPnl(p10) : r.fwd10;
      r.pnl90 = held ? basisPnl(p90) : r.fwd90;
      r.chg = (k50 - 1) * 100;
      r.up = +t.up_pct; r.down = +t.down_pct;
      r.ok = true;
    }
    out.push(r);
  }
  return out;
}

/* ── DOM: 타임슬라이더 · 워프 오버레이 · 상세 모달 ───────────────────── */
function fhEnsureDom() {
  if (FH.domReady || typeof document === 'undefined') return;
  FH.domReady = true;
  var b = document.getElementById('btn-fh');
  if (b && !b.__fhBound) {
    b.__fhBound = true;
    b.addEventListener('click', function (e) { if (e && e.preventDefault) e.preventDefault(); fhToggle(); });
  }
  if (!document.getElementById('fhBar')) {
    var bar = document.createElement('div');
    bar.id = 'fhBar';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<span class="fh-bar-t">⏳</span>' +
      '<button type="button" data-fhh="1주">1주</button>' +
      '<button type="button" data-fhh="1개월" class="on">1개월</button>' +
      '<button type="button" data-fhh="3개월">3개월</button>';
    document.body.appendChild(bar);
    bar.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-fhh]') : null;
      if (!t) return;
      if (e && e.preventDefault) e.preventDefault();
      fhSetHorizon(t.getAttribute('data-fhh'));
    });
    FH.domBar = bar;
  }
  if (!document.getElementById('fhWarp')) {
    var warp = document.createElement('div');
    warp.id = 'fhWarp';
    warp.setAttribute('aria-hidden', 'true');
    warp.innerHTML = '<div class="fh-rays"></div>' +
      '<div class="fh-ring r1"></div><div class="fh-ring r2"></div><div class="fh-ring r3"></div><div class="fh-ring r4"></div>' +
      '<div class="fh-core"></div><div class="fh-cap">🌀 시간 터널</div><div id="fhWarpFlash"></div>';
    document.body.appendChild(warp);
    FH.domWarp = warp;
  }
  if (!document.getElementById('fhModal')) {
    var md = document.createElement('div');
    md.id = 'fhModal';
    md.className = 'overlay hidden';
    md.setAttribute('role', 'dialog'); md.setAttribute('aria-modal', 'true'); md.setAttribute('aria-labelledby', 'fh-title');
    md.innerHTML = '<div class="sheet fh-sheet">' +
      '<button class="x" id="fh-close" aria-label="닫기">✕</button>' +
      '<div class="fh-head"><span class="chip fh-chip">🔮 3F 유리 돔 미래관</span>' +
      '<h2 id="fh-title">미래 브리핑</h2><p class="lab-sub" id="fh-sub"></p></div>' +
      '<div class="lab-body" id="fh-body"></div></div>';
    document.body.appendChild(md);
    var cl = document.getElementById('fh-close');
    if (cl) cl.addEventListener('click', fhCloseModal);
    md.addEventListener('click', function (e) {
      if (e.target === md && performance.now() - state.modalOpenedAt > 400) { fhCloseModal(); return; }
      var hb = e.target && e.target.closest ? e.target.closest('[data-fhh]') : null;
      if (hb) { e.preventDefault(); e.stopPropagation(); fhSetHorizon(hb.getAttribute('data-fhh')); return; }
      var pb = e.target && e.target.closest ? e.target.closest('[data-fh-board]') : null;
      if (pb) { e.preventDefault(); e.stopPropagation(); fhOpenBoard(); return; }
      /* 📰 (?v=143) 미래 시나리오 리포터 — 음성 버튼 · 종목 전환 · 다른 창에서 리포터 열기 */
      var rv = e.target && e.target.closest ? e.target.closest('[data-fh-rep-voice]') : null;
      if (rv) { e.preventDefault(); e.stopPropagation(); fhRepVoiceToggle(); return; }
      var rsl = e.target && e.target.closest ? e.target.closest('[data-fh-rep-slot]') : null;
      if (rsl) {
        e.preventDefault(); e.stopPropagation();
        var rsi = parseInt(rsl.getAttribute('data-fh-rep-slot'), 10);
        if (!isNaN(rsi)) fhRepSelect(rsi);
        return;
      }
      var rop = e.target && e.target.closest ? e.target.closest('[data-fh-rep-open]') : null;
      if (rop) {
        e.preventDefault(); e.stopPropagation();
        fhOpenReporter(FH.modalMode === 'slot' && FH.modalSlot >= 0 ? FH.modalSlot : null);
        return;
      }
      var ps = e.target && e.target.closest ? e.target.closest('[data-fh-slot]') : null;
      if (ps) {
        e.preventDefault(); e.stopPropagation();
        var si = parseInt(ps.getAttribute('data-fh-slot'), 10);
        if (!isNaN(si)) fhOpenSlot(si);
      }
    });
    FH.domModal = md;
  }
}

/* ══════════════════════════════════════════════════════════════
   🏗️ 유리 돔 미래관 건축(?v=137) — 3F 안쪽 그룹(LAB.group)에 붙는다
   ══════════════════════════════════════════════════════════════ */
function fhFloorTexture() {
  /* (?v=138) 돔 R 18.5m — 바닥 원반 해상도 512→1024, 링·방사선도 넓이에 맞춤 */
  var S = 1024, cv = document.createElement('canvas');
  cv.width = S; cv.height = S;
  var c = cv.getContext('2d');
  var g = c.createRadialGradient(S / 2, S / 2, 20, S / 2, S / 2, S / 2);
  g.addColorStop(0, '#12244a'); g.addColorStop(0.55, '#0a1630'); g.addColorStop(1, '#060c1c');
  c.fillStyle = g; c.fillRect(0, 0, S, S);
  /* 동심원 + 방사선 — 유리 돔 바닥의 천체 원반 */
  for (var r = 80; r < 500; r += 72) {
    c.beginPath(); c.arc(S / 2, S / 2, r, 0, Math.PI * 2);
    c.strokeStyle = r === 332 || r === 404 ? 'rgba(111,242,234,.42)' : 'rgba(150,190,255,.16)';
    c.lineWidth = r === 404 ? 4 : 2; c.stroke();
  }
  for (var k = 0; k < 36; k++) {
    var a = k * Math.PI * 2 / 36;
    c.beginPath(); c.moveTo(S / 2 + Math.cos(a) * 130, S / 2 + Math.sin(a) * 130);
    c.lineTo(S / 2 + Math.cos(a) * 500, S / 2 + Math.sin(a) * 500);
    c.strokeStyle = 'rgba(140,180,255,.10)'; c.lineWidth = 1.6; c.stroke();
  }
  var t = new THREE.CanvasTexture(cv);
  t.encoding = THREE.sRGBEncoding; t.anisotropy = maxAniso;
  FH.floorTex = t;
  return t;
}
function fhStarDot() {
  if (FH._dot) return FH._dot;
  var S = 64, cv = document.createElement('canvas'); cv.width = S; cv.height = S;
  var g = cv.getContext('2d');
  var rg = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.35, 'rgba(200,235,255,.8)');
  rg.addColorStop(1, 'rgba(140,200,255,0)');
  g.fillStyle = rg; g.fillRect(0, 0, S, S);
  FH._dot = new THREE.CanvasTexture(cv);
  return FH._dot;
}
function fhNebulaTex() {
  var S = 128, cv = document.createElement('canvas'); cv.width = S; cv.height = S;
  var g = cv.getContext('2d');
  var rg = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  rg.addColorStop(0, 'rgba(150,170,255,.55)'); rg.addColorStop(0.4, 'rgba(120,110,240,.28)');
  rg.addColorStop(0.75, 'rgba(70,200,220,.10)'); rg.addColorStop(1, 'rgba(40,60,160,0)');
  g.fillStyle = rg; g.fillRect(0, 0, S, S);
  var t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding;
  return t;
}

function labBuildFutureHall() {
  if (FH.built) return FH.group;
  var Y = (TW.Y3_WALK != null ? TW.Y3_WALK : TW.Y3);
  FH.Y = Y;
  var CX = FH.CX, CZ = FH.CZ, R = FH.R;
  var M = labMats();
  var g = new THREE.Group();
  g.name = 'future-hall-3f';
  LAB.group.add(g);
  FH.group = g;

  /* ── 바닥: 돔 원판 + 기단 + 연결 통로 ── */
  var floorTex = fhFloorTexture();
  var floorMat = new THREE.MeshBasicMaterial({ map: floorTex, toneMapped: false });
  var fgeo = new THREE.CircleGeometry(R - 0.05, 96);
  fgeo.rotateX(-Math.PI / 2);
  var fmesh = new THREE.Mesh(fgeo, floorMat);
  fmesh.position.set(CX, Y + 0.016, CZ);
  g.add(fmesh);
  g.add(twCyl(CX, CZ, R + 0.14, Y - 0.5, 0.5, 72, M.steel2));
  g.add(twCyl(CX, CZ, R + 0.19, Y - 0.16, 0.14, 72, M.gold));
  /* (?v=138) 통로 — 연구실 서쪽 문(x -9.5) → 돔 북동 원호(x -17.46~-15.20).
     바닥·기단은 돔 원판 밑으로 0.65m 겹쳐 빈틈 없게, 유리벽은 각자 돔 원과 만나는 곳에서 끝낸다. */
  var neckX1 = -9.5;
  var neckNx = FH.NECK_NX, neckSx = FH.NECK_SX;
  var neckFx = FH.NECK_FLOOR_X0;
  var neckLenF = neckX1 - neckFx, neckCxF = (neckFx + neckX1) / 2;
  g.add(twBox(neckLenF, 0.34, FH_DOOR.w + 0.3, neckCxF, Y - 0.17, FH_DOOR.zc, M.steel2));
  /* 바닥 청록 라인은 돔 원판(Y+0.016)과 겹치지 않게 경계 바로 앞까지 */
  var lineX0 = FH.ENTRY_X - 0.12, lineLen = neckX1 - lineX0;
  g.add(twBox(lineLen, 0.02, 0.9, (lineX0 + neckX1) / 2, Y + 0.014, FH_DOOR.zc, M.floorLine));
  /* 통로 유리 벽 + 금장 테두리 — MeshBasic(반사 없는 옅은 유리)로 두어 가까이서 하얗게 타지 않게 */
  var fhGlass = new THREE.MeshBasicMaterial({ color: 0x9fd0f5, transparent: true, opacity: 0.07, depthWrite: false, toneMapped: false, fog: false });
  FH.glassMat = fhGlass;
  [[FH_DOOR.z0 - 0.03, neckNx], [FH_DOOR.z1 + 0.03, neckSx]].forEach(function (q2) {
    var zz = q2[0], xEnd = q2[1];
    var wlen = neckX1 - xEnd, wcx = (xEnd + neckX1) / 2;
    g.add(twBox(wlen, 3.2, 0.05, wcx, Y + 1.6, zz, fhGlass));
    g.add(twBox(wlen, 0.06, 0.07, wcx, Y + 3.22, zz, M.goldDark));
    g.add(twBox(0.12, 3.2, 0.12, neckX1 - 0.06, Y + 1.6, zz, M.gold));
    g.add(twBox(0.12, 3.2, 0.12, xEnd + 0.06, Y + 1.6, zz, M.gold));
  });

  /* ── 유리 돔 껍데기 + 프레임 아치 ── */
  /* 유리 돔 껍데기 — MeshBasic(조명 반사 없는 옅은 유리빛). Standard로 두면 강한 하늘빛 하이라이트가
     돔 전체를 하얗게 태워 시야를 가린다. */
  var domeMat = new THREE.MeshBasicMaterial({
    color: 0xaad4ff, transparent: true, opacity: 0.05,
    side: THREE.BackSide, depthWrite: false, toneMapped: false, fog: false   /* 안쪽에서만 보이게 — 밖에서 겹겹이 덮여 하얗게 타는 것 방지 */
  });
  /* 유리 껍데기(반투명 구면)는 넣지 않는다 — 이 렌더러에서 큰 반투명 구면이 화면 전체를 하얗게 덮어 시야를 가렸다.
     유리 돔 느낌은 금장 프레임 아치·링과 밤하늘·별빛이 그대로 낸다. */
  /* (?v=138) 경위선 금장 프레임 — 세로 아치 8개(22.5° 간격 · 입구 정면 기둥 없음) + 가로 링 4개 + 바닥 링 */
  var k4;
  for (k4 = 0; k4 < 8; k4++) {
    var arch = new THREE.Mesh(new THREE.TorusGeometry(R + 0.015, 0.12, 6, 72, Math.PI), M.gold);
    arch.position.set(CX, Y, CZ);
    arch.rotation.y = (k4 + 0.5) * Math.PI / 8;   /* 11.25°, 33.75° … — 입구(북동 원호 -41.9°) 한가운데에 기둥이 서지 않게 */
    g.add(arch);
  }
  [[24, 0.13], [46, 0.12], [66, 0.11], [82, 0.10]].forEach(function (q) {
    var ph = q[0] * Math.PI / 180;
    var rr = (R + 0.015) * Math.cos(ph), yy = Y + (R + 0.015) * Math.sin(ph);
    var ring = new THREE.Mesh(new THREE.TorusGeometry(rr, q[1], 6, 96), M.gold);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(CX, yy, CZ);
    g.add(ring);
  });
  var baseRing = new THREE.Mesh(new THREE.TorusGeometry(R + 0.02, 0.22, 8, 96), M.goldDark);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.set(CX, Y + 0.08, CZ);
  g.add(baseRing);

  /* ── 별빛 하늘 뷰: 돔을 감싸는 깊은 밤하늘(반구) + 반짝이는 별 + 성운 ──
     (3층 바깥 풍경의 밝은 낮 하늘을 그대로 두면 별이 보이지 않아, 돔 전용 밤하늘 돔을 한 겹 둔다) */
  (function () {
    var W = 1024, H = 512, cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    var gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#03060f'); gr.addColorStop(0.38, '#07102a');
    gr.addColorStop(0.62, '#0e1d44'); gr.addColorStop(0.76, '#1b2f63'); gr.addColorStop(1, '#243a70');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    /* 은하수 느낌의 옅은 띠 */
    var mg = c.createLinearGradient(0, H * 0.18, W, H * 0.52);
    mg.addColorStop(0, 'rgba(120,140,255,0)'); mg.addColorStop(0.5, 'rgba(150,170,255,.20)');
    mg.addColorStop(1, 'rgba(120,200,255,0)');
    c.fillStyle = mg; c.fillRect(0, H * 0.10, W, H * 0.5);
    var i;
    for (i = 0; i < 760; i++) {
      var sx = Math.random() * W, sy = Math.random() * H * 0.78;
      var sr = Math.random() * 1.7 + 0.4, sa = 0.35 + Math.random() * 0.6;
      c.fillStyle = (Math.random() < 0.25) ? 'rgba(190,220,255,' + sa + ')' : 'rgba(255,255,255,' + sa + ')';
      c.beginPath(); c.arc(sx, sy, sr, 0, Math.PI * 2); c.fill();
    }
    var skyTex = new THREE.CanvasTexture(cv); skyTex.encoding = THREE.sRGBEncoding;
    FH.skyTex = skyTex;
    var sky = new THREE.Mesh(new THREE.SphereGeometry(64, 48, 30),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: true }));
    sky.position.set(CX, Y + 1.0, CZ);
    sky.renderOrder = -10;
    g.add(sky);
    FH.skyDome = sky;
    var N = 1800, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    for (var i2 = 0; i2 < N; i2++) {
      var th = Math.random() * Math.PI * 2;
      var ph = 0.05 + Math.random() * 1.38;
      var rad = 23 + Math.random() * 36;
      pos[i2 * 3] = CX + Math.cos(ph) * Math.cos(th) * rad;
      pos[i2 * 3 + 1] = Y + 1.2 + Math.sin(ph) * rad;
      pos[i2 * 3 + 2] = CZ + Math.cos(ph) * Math.sin(th) * rad;
      var cc = 0.62 + Math.random() * 0.38, tint = Math.random();
      col[i2 * 3] = cc * (tint < 0.25 ? 1.0 : 0.82);
      col[i2 * 3 + 1] = cc * (tint < 0.25 ? 0.85 : 0.93);
      col[i2 * 3 + 2] = cc;
    }
    var pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    var stars = new THREE.Points(pg, new THREE.PointsMaterial({
      size: 0.55, vertexColors: true, map: fhStarDot(), transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, fog: false, toneMapped: false
    }));
    g.add(stars);
    FH.stars = stars;
    /* (성운 스프라이트는 화면 전체를 뿌옇게 덮어서 뺐다 — 밤하늘 텍스처의 은하수 띠가 같은 역할) */
  })();

  /* ── 시간 터널 포털 — 연구실 문(x -9.5)과 돔 입구(x -13.2)에 발광 링 ── */
  function portalRing(x, z) {
    /* 불투명한 얇은 발광 링 — 반투명 큰 토러스가 이 렌더러에서 화면 절반을 뿌옇게 덮어 불투명으로 바꿨다 */
    var m = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.05, 8, 40),
      new THREE.MeshBasicMaterial({ color: 0x74dcff, toneMapped: false, fog: false }));
    m.position.set(x, Y + 1.62, z);
    m.rotation.y = Math.PI / 2;
    g.add(m);
    var m2 = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.02, 6, 40),
      new THREE.MeshBasicMaterial({ color: 0xd9f4ff, toneMapped: false, fog: false }));
    m2.position.set(x, Y + 1.62, z);
    m2.rotation.y = Math.PI / 2;
    g.add(m2);
    return m;
  }
  FH.portalLab = portalRing(-9.48, FH_DOOR.zc);
  /* (?v=138) 돔 입구 포털 링 — 복도 중심선이 돔 원호를 지나는 자리 */
  FH.portalDome = portalRing(FH.ENTRY_X - 0.12, FH_DOOR.zc);
  /* 문 양옆 얇은 금장 문설주(통행을 막지 않는 얇은 틀) + 위 틀 */
  [FH_DOOR.z0 + 0.05, FH_DOOR.z1 - 0.05].forEach(function (zz) {
    g.add(twBox(0.14, 3.35, 0.12, -9.5, Y + 1.675, zz, M.gold));
  });
  g.add(twBox(0.14, 0.12, FH_DOOR.w, -9.5, Y + 3.38, FH_DOOR.zc, M.gold));
  /* (?v=138) 돔 입구 아치 — 유리벽이 돔 원호와 만나는 두 점에 금장 기둥, 윗틀은 두 점을 사선으로 */
  (function () {
    var ax = neckNx + 0.06, az = FH_DOOR.z0 + 0.05, bx2 = neckSx + 0.06, bz2 = FH_DOOR.z1 - 0.05;
    g.add(twBox(0.18, 3.2, 0.18, ax, Y + 1.6, az, M.gold));
    g.add(twBox(0.18, 3.2, 0.18, bx2, Y + 1.6, bz2, M.gold));
    var mx = (ax + bx2) / 2, mz = (az + bz2) / 2, blen = Math.hypot(bx2 - ax, bz2 - az);
    var top = new THREE.Group();
    top.position.set(mx, Y + 3.24, mz);
    top.rotation.y = Math.atan2(-(bz2 - az), (bx2 - ax));
    top.add(twBox(blen + 0.2, 0.14, 0.18, 0, 0, 0, M.gold));
    g.add(top);
  })();

  /* ── 💎 보유 종목 예상 손익 전광판 (?v=138 8.8×5.5m·2.67배) — 입구 반대편(돔 뒤쪽)에서 입구를 본다 ── */
  var BW = FH.board.w, BH = FH.board.h;
  var bpos = fhLP(FH.board.du, 0);
  var bx = FH.board.x = bpos.x, bz = FH.board.z = bpos.z, by = FH.board.y = Y + 4.4;
  FH.board.ry = Math.atan2(FH.CA, FH.SA);          // 판넬 앞면(+z)이 입구 방향(+u)을 본다
  FH.board.cv = document.createElement('canvas'); FH.board.cv.width = 2048; FH.board.cv.height = 1024;
  FH.board.ctx = FH.board.cv.getContext('2d');
  FH.board.tex = labCanvasTex(FH.board.cv);
  var bmesh = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH),
    new THREE.MeshBasicMaterial({ map: FH.board.tex, toneMapped: false }));
  bmesh.position.set(bx, by, bz);
  bmesh.rotation.y = FH.board.ry;
  g.add(bmesh);
  FH.board.mesh = bmesh;
  /* 받침판·금장 테두리 — 판넬과 함께 회전하는 그룹(로컬 z 가 판넬 법선) */
  var bgrp = new THREE.Group();
  bgrp.position.set(bx, by, bz); bgrp.rotation.y = FH.board.ry;
  bgrp.add(twBox(BW + 0.7, BH + 0.7, 0.12, 0, 0, -0.14, M.navyDeep));
  bgrp.add(twBox(BW + 0.8, 0.14, 0.16, 0, BH / 2 + 0.32, -0.05, M.gold));
  bgrp.add(twBox(BW + 0.8, 0.14, 0.16, 0, -BH / 2 - 0.32, -0.05, M.gold));
  bgrp.add(twBox(0.14, BH + 0.74, 0.16, -BW / 2 - 0.32, 0, -0.05, M.gold));
  bgrp.add(twBox(0.14, BH + 0.74, 0.16, BW / 2 + 0.32, 0, -0.05, M.gold));
  /* 판넬 아래 받침 기둥 2개 */
  var bLegH = by - BH / 2 - Y;
  bgrp.add(twBox(0.30, bLegH, 0.30, -BW / 2 + 1.2, -BH / 2 - bLegH / 2, -0.22, M.steel2));
  bgrp.add(twBox(0.30, bLegH, 0.30, BW / 2 - 1.2, -BH / 2 - bLegH / 2, -0.22, M.steel2));
  g.add(bgrp);

  /* ── 🎯 미래 예측 적중 기록판 (?v=138 4.8×3.6m·2.74배) — 입구 축 왼쪽 뒤(로컬 149°), 돔 중심을 향한다 ── */
  var LA = FH.ledgerBoard.ang * Math.PI / 180, LR = FH.ledgerBoard.lr;
  var lrad = FH.ALPHA + LA;
  var lx = CX + LR * Math.cos(lrad), lz = CZ + LR * Math.sin(lrad);
  var lw = FH.ledgerBoard.w, lh = FH.ledgerBoard.h, ly = Y + 4.2;
  FH.ledgerBoard.cv = document.createElement('canvas'); FH.ledgerBoard.cv.width = 1024; FH.ledgerBoard.cv.height = 1024;
  FH.ledgerBoard.ctx = FH.ledgerBoard.cv.getContext('2d');
  FH.ledgerBoard.tex = labCanvasTex(FH.ledgerBoard.cv);
  var lmesh = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh),
    new THREE.MeshBasicMaterial({ map: FH.ledgerBoard.tex, toneMapped: false, side: THREE.DoubleSide }));
  lmesh.position.set(lx, ly, lz);
  lmesh.rotation.y = Math.atan2(-Math.cos(lrad), -Math.sin(lrad));
  g.add(lmesh);
  FH.ledgerBoard.mesh = lmesh;
  FH.ledgerBoard.x = lx; FH.ledgerBoard.y = ly; FH.ledgerBoard.z = lz;
  FH.ledgerBoard.ry = lmesh.rotation.y;
  /* 받침판·금장 테두리(같은 회전) */
  var lgrp = new THREE.Group();
  lgrp.position.set(lx, ly, lz); lgrp.rotation.y = lmesh.rotation.y;
  lgrp.add(twBox(lw + 0.5, lh + 0.5, 0.09, 0, 0, -0.1, M.navyDeep));
  lgrp.add(twBox(lw + 0.58, 0.11, 0.13, 0, lh / 2 + 0.24, -0.04, M.gold));
  lgrp.add(twBox(lw + 0.58, 0.11, 0.13, 0, -lh / 2 - 0.24, -0.04, M.gold));
  lgrp.add(twBox(0.11, lh + 0.5, 0.13, -lw / 2 - 0.24, 0, -0.04, M.gold));
  lgrp.add(twBox(0.11, lh + 0.5, 0.13, lw / 2 + 0.24, 0, -0.04, M.gold));
  var lLegH = ly - lh / 2 - Y;
  lgrp.add(twBox(0.22, lLegH, 0.22, -lw / 2 + 0.9, -lh / 2 - lLegH / 2, -0.16, M.steel2));
  lgrp.add(twBox(0.22, lLegH, 0.22, lw / 2 - 0.9, -lh / 2 - lLegH / 2, -0.16, M.steel2));
  g.add(lgrp);

  /* ── 📰 (?v=143) 미래 시나리오 리포터 — 리포터 전광판(6.8×3.4m · 2048×1024) + 뉴스 데스크 + 앵커 홀로그램 ──
     자리: 돔 중심에서 입구 쪽 du 2.2 · 왼쪽 dv 5.9(반지름 6.3m) — 기둥 반지름 12.6m 안쪽이고
     💎 손익 전광판(뒤쪽)·🎯 적중 기록판(왼 뒤 149°)·입구→전광판 동선(dv 0)과 겹치지 않는다.
     판넬은 입구 쪽을 바라보게 돌려(로컬 방향 R−du, −dv) 들어올 때 왼쪽에 보인다. */
  var RP = FH.reporter;
  var rpDirU = FH.R - RP.du, rpDirV = -RP.dv;
  var rpDx = rpDirU * FH.CA - rpDirV * FH.SA, rpDz = rpDirU * FH.SA + rpDirV * FH.CA;
  RP.ang = Math.atan2(rpDirV, rpDirU);
  var rpp = fhLP(RP.du, RP.dv);
  var rx = RP.x = rpp.x, rz = RP.z = rpp.z, ry0 = RP.y = Y + 3.25;
  RP.ry = Math.atan2(rpDx, rpDz);
  RP.cv = document.createElement('canvas'); RP.cv.width = 2048; RP.cv.height = 1024;
  RP.ctx = RP.cv.getContext('2d');
  RP.tex = labCanvasTex(RP.cv);
  var rmesh = new THREE.Mesh(new THREE.PlaneGeometry(RP.w, RP.h),
    new THREE.MeshBasicMaterial({ map: RP.tex, toneMapped: false }));
  rmesh.position.set(rx, ry0, rz);
  rmesh.rotation.y = RP.ry;
  g.add(rmesh);
  RP.mesh = rmesh;
  var rgrp = new THREE.Group();
  rgrp.position.set(rx, ry0, rz); rgrp.rotation.y = RP.ry;
  rgrp.add(twBox(RP.w + 0.6, RP.h + 0.6, 0.12, 0, 0, -0.14, M.navyDeep));
  rgrp.add(twBox(RP.w + 0.72, 0.14, 0.16, 0, RP.h / 2 + 0.28, -0.05, M.gold));
  rgrp.add(twBox(RP.w + 0.72, 0.14, 0.16, 0, -RP.h / 2 - 0.28, -0.05, M.gold));
  rgrp.add(twBox(0.14, RP.h + 0.66, 0.16, -RP.w / 2 - 0.28, 0, -0.05, M.gold));
  rgrp.add(twBox(0.14, RP.h + 0.66, 0.16, RP.w / 2 + 0.28, 0, -0.05, M.gold));
  var rLegH = ry0 - RP.h / 2 - Y;
  [-RP.w / 2 + 1.0, RP.w / 2 - 1.0].forEach(function (lx2) {
    rgrp.add(twBox(0.28, rLegH, 0.28, lx2, -RP.h / 2 - rLegH / 2, -0.2, M.steel2));
  });
  /* 뉴스 데스크 — 화면 윗변 아래로 내려 않은 낮은 책상(상판 1.05m). 화면 아랫변 1.55m 를 가리지 않는다 */
  var flY = -3.25;                                     /* rgrp 로컬 바닥(0m) = RP.y 기준 −3.25m */
  rgrp.add(twBox(3.2, 1.0, 0.85, 0, flY + 0.5, 1.5, M.navyDeep));
  rgrp.add(twBox(3.34, 0.07, 0.98, 0, flY + 1.03, 1.5, M.gold));
  rgrp.add(twBox(2.75, 0.10, 0.05, 0, flY + 0.72, 1.945, M.tealGlow));
  rgrp.add(twBox(0.06, 0.62, 0.06, -1.45, flY + 0.36, 1.9, M.goldDark));
  rgrp.add(twBox(0.06, 0.62, 0.06, 1.45, flY + 0.36, 1.9, M.goldDark));
  /* 마이크 — 데스크 위 */
  var micStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.036, 0.32, 8), M.steel2);
  micStem.position.set(0.85, flY + 1.06 + 0.16, 1.42); rgrp.add(micStem);
  var micHead = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), M.gold);
  micHead.position.set(0.85, flY + 1.06 + 0.35, 1.42); rgrp.add(micHead);
  /* 앵커 홀로그램 — 전광판 왼쪽 옆 발광 단상 위. 반투명을 크게 쓰지 않고 작게(키 1.5m) 둔다 */
  var holoMat = new THREE.MeshBasicMaterial({ color: 0x7fe4ff, transparent: true, opacity: 0.62, toneMapped: false, depthWrite: false });
  var holoTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.4, 0.92, 16), holoMat);
  holoTorso.position.set(-4.55, flY + 0.12 + 0.46, 0.9); rgrp.add(holoTorso);
  var holoHead = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 12), holoMat);
  holoHead.position.set(-4.55, flY + 0.12 + 1.16, 0.9); rgrp.add(holoHead);
  var pod = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.58, 0.12, 24), M.steel2);
  pod.position.set(-4.55, flY + 0.06, 0.9); rgrp.add(pod);
  var podRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.03, 6, 32), M.tealGlow);
  podRing.rotation.x = Math.PI / 2; podRing.position.set(-4.55, flY + 0.13, 0.9); rgrp.add(podRing);
  g.add(rgrp);
  FH.repPodRing = podRing; FH.repAnchor = holoHead;
  /* 충돌 — 판넬 앞 3점 · 데스크 · 홀로그램 단상 */
  RP.cols = [];
  var rpW = function (lx2, lz2) {
    return { x: rx + Math.cos(RP.ry) * lx2 + Math.sin(RP.ry) * lz2, z: rz - Math.sin(RP.ry) * lx2 + Math.cos(RP.ry) * lz2 };
  };
  [[-2.4, -0.15, 0.95], [0, -0.15, 0.95], [2.4, -0.15, 0.95], [0, 1.5, 1.35], [-4.55, 0.9, 0.8]].forEach(function (q3) {
    var cw = rpW(q3[0], q3[1]);
    var cc2 = { type: 'circle', x: cw.x, z: cw.z, r: q3[2], level: 3, fh: 1 };
    state.colliders.push(cc2); RP.cols.push(cc2);
  });

  /* ── 조명 — 아주 약한 점광 하나만 (HemisphereLight를 크게 넣으면 장면 전체·아바타가 하얗게 타 버림) ── */
  var fhLight = new THREE.PointLight(0xbfe2ff, 0.30, 34, 2); fhLight.position.set(CX, Y + 9.0, CZ); g.add(fhLight);

  /* ── 충돌(?v=138): 돔 둘레(원호 따라 5° 간격 박스) + 통로 벽 + 판넬 받침 + 기둥 ──
     입구 방향(각 FH.ALPHA ≈ -41.9°) ±6.6° 는 비워 통로와 이어진다. */
  var aDeg, alphaDeg = FH.ALPHA * 180 / Math.PI;
  for (aDeg = 0; aDeg < 360; aDeg += 5) {
    var adiff = Math.abs(((aDeg - alphaDeg + 540) % 360) - 180);
    if (adiff < 6.6) continue;
    var aa = aDeg * Math.PI / 180;
    var wx = CX + (R + 0.3) * Math.cos(aa), wz = CZ + (R + 0.3) * Math.sin(aa);
    state.colliders.push({ type: 'box', x: wx, z: wz, hw: 1.0, hd: 1.0, level: 3, fh: 1 });
  }
  /* 통로 좌우 벽 — 유리벽 끝(각자 돔 원호와 만나는 x)까지 */
  state.colliders.push({ type: 'box', x: (neckX1 + neckNx) / 2, z: FH_DOOR.z0 - 0.12, hw: (neckX1 - neckNx) / 2 + 0.1, hd: 0.14, level: 3, fh: 1 });
  state.colliders.push({ type: 'box', x: (neckX1 + neckSx) / 2, z: FH_DOOR.z1 + 0.12, hw: (neckX1 - neckSx) / 2 + 0.1, hd: 0.14, level: 3, fh: 1 });
  /* 적중 기록판 앞(판 폭 방향으로 원 3개) */
  FH.ledgerCols = [];
  var ltan = { x: -Math.sin(lrad), z: Math.cos(lrad) };
  [-1.5, 0, 1.5].forEach(function (off) {
    var lc = { type: 'circle', x: lx + ltan.x * off, z: lz + ltan.z * off, r: 1.0, level: 3, fh: 1 };
    state.colliders.push(lc); FH.ledgerCols.push(lc);
  });
  FH.ledgerCol = FH.ledgerCols[1];
  /* 손익 전광판 앞(판 폭 방향으로 원 5개 — 판을 뚫고 걸어가지 않게) */
  FH.boardCols = [];
  var btan = { x: -FH.SA, z: FH.CA };
  [-3.6, -1.8, 0, 1.8, 3.6].forEach(function (off) {
    var bc = { type: 'circle', x: bx + btan.x * off, z: bz + btan.z * off, r: 1.15, level: 3, fh: 1 };
    state.colliders.push(bc); FH.boardCols.push(bc);
  });
  /* 기둥 그룹 */
  var pg2 = new THREE.Group(); pg2.name = 'future-pillars'; g.add(pg2);
  FH.pillarsGroup = pg2;
  FH.pillarGeo = new THREE.BoxGeometry(1.0, 1, 1.0);
  FH.labelGeo = new THREE.PlaneGeometry(1, 1);

  FH.built = true;
  fhEnsureDom();
  fhSyncData(true);
  fhHudSync();
  return g;
}

/* ══════════════════════════════════════════════════════════════
   🧱 3D 기둥(동적) — lab_research.json 활성 슬롯을 그대로 읽는다
   ══════════════════════════════════════════════════════════════ */
function fhClearPillars() {
  for (var c = 0; c < FH.pillarCols.length; c++) {
    var ix = state.colliders.indexOf(FH.pillarCols[c]);
    if (ix >= 0) state.colliders.splice(ix, 1);
  }
  FH.pillarCols = [];
  for (var i = 0; i < FH.pillars.length; i++) {
    var p = FH.pillars[i];
    try { if (p.mat) p.mat.dispose(); } catch (e1) {}
    try { if (p.tex) p.tex.dispose(); } catch (e2) {}
  }
  if (FH.pillarsGroup) {
    while (FH.pillarsGroup.children.length) FH.pillarsGroup.remove(FH.pillarsGroup.children[0]);
  }
  FH.pillars = [];
}
function fhLayoutFor(n) {
  /* (?v=138) 돔 R 18.5m — 기둥 아치 반지름 12.6m(≤14종목) / 14.6m(15~30종목, 간격 1.6m 이상) */
  var big = n > 14;
  return {
    big: big,
    r: big ? 14.6 : 12.6,
    a0: big ? 46 : 45, a1: big ? 134 : 135
  };
}
function fhRebuildPillars(list) {
  fhClearPillars();
  var n = list.length;
  if (!n || !FH.pillarsGroup) return;
  var L = fhLayoutFor(n);
  var CX = FH.CX, CZ = FH.CZ, Y = FH.Y, alpha = FH.ALPHA;
  var mid = L.a0;
  var southN = Math.ceil(n / 2), northN = n - southN;
  var southSpan = (southN > 1) ? L.a1 - L.a0 : 0;
  var northSpan = (northN > 1) ? L.a1 - L.a0 : 0;
  var arcLen = L.r * (L.a1 - L.a0) * Math.PI / 180;
  var spacing = arcLen / Math.max(1, Math.min(Math.max(1, southN - 1), Math.max(1, northN - 1)));
  /* (?v=138) 라벨 최대 2.7×1.35m(기존 0.95×0.475의 2.8배) — 30종목이면 간격에 맞춰 자동 축소(1.2m 이상 보장) */
  var lw = Math.max(1.2, Math.min(2.7, spacing * 0.86));
  var lh = lw * 0.5;
  FH.layout = { r: L.r, lw: lw, lh: lh, spacing: spacing, big: L.big };
  var d90 = Math.PI / 180;
  for (var i = 0; i < n; i++) {
    var it = list[i];
    var isSouth = i < southN;
    var k = isSouth ? i : (i - southN);
    var cnt = isSouth ? southN : northN;
    var span = isSouth ? southSpan : northSpan;
    var aDeg = isSouth
      ? (cnt <= 1 ? 90 : L.a0 + k * (span / (cnt - 1)))
      : (cnt <= 1 ? 270 : (360 - L.a1) + k * (span / (cnt - 1)));
    /* (?v=138) 로컬 각도(입구 축 0°) → 세계 각도 = FH.ALPHA + 로컬 */
    var rad = alpha + aDeg * d90;
    var px = CX + L.r * Math.cos(rad), pz = CZ + L.r * Math.sin(rad);
    var pgrp = new THREE.Group();
    pgrp.position.set(px, Y, pz);
    var mat = new THREE.MeshBasicMaterial({ color: 0x3fe08a, toneMapped: false, transparent: true, opacity: 0.92 });
    var col = new THREE.Mesh(FH.pillarGeo, mat);
    col.scale.y = 1.2; col.position.y = 0.6;
    pgrp.add(col);
    FH.pillarsGroup.add(pgrp);
    /* (?v=138) 라벨 — 기둥보다 0.55m 안쪽(돔 중심 쪽), 눈높이(아랫면 1.35m)에 걸리게 */
    var lr = L.r - 0.55;
    var lpx = CX + lr * Math.cos(rad), lpz = CZ + lr * Math.sin(rad);
    var cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
    var tex = labCanvasTex(cv);
    var lmat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false });
    var lmesh = new THREE.Mesh(FH.labelGeo, lmat);
    lmesh.scale.set(lw, lh, 1);
    lmesh.position.set(lpx, Y + 1.35 + lh / 2, lpz);
    lmesh.rotation.y = Math.atan2(-Math.cos(rad), -Math.sin(rad));
    FH.pillarsGroup.add(lmesh);
    /* 기둥 충돌 */
    var cc = { type: 'circle', x: px, z: pz, r: 0.80, level: 3, fh: 1 };
    state.colliders.push(cc); FH.pillarCols.push(cc);
    FH.pillars.push({
      labIdx: it.labIdx, slot: it.slot, angle: rad, px: px, pz: pz,
      col: col, mat: mat, label: lmesh, cv: cv, ctx: cv.getContext('2d'), tex: tex,
      curH: 1.2, tgtH: 1.2, curCol: new THREE.Color(0x3fe08a), tgtCol: new THREE.Color(0x3fe08a),
      chg: null, lw: lw, lh: lh
    });
  }
}

/* 기둥 라벨(512×256 — 논리좌표 256×128을 2배 선명하게) — 이름 · 예상 등락률 · 상승/하락 확률 · P50 목표가 */
function fhDrawPillarLabel(p) {
  var c = p.ctx, W = 256, H = 128;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, 512, 256);
  c.setTransform(2, 0, 0, 2, 0, 0);
  var s = p.slot, t = fhTrend(s, FH.horizon);
  var chg = fhChgOf(s, FH.horizon);
  var up = chg != null && chg > 0.05, down = chg != null && chg < -0.05;
  var accent = up ? '#5df0a6' : (down ? '#ff9c7a' : (chg == null ? '#7b93a3' : '#c8d8e4'));
  var bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, 'rgba(8,18,40,.95)'); bg.addColorStop(1, 'rgba(14,12,44,.95)');
  labRoundRect(c, 1.5, 1.5, W - 3, H - 3, 16); c.fillStyle = bg; c.fill();
  c.strokeStyle = accent; c.globalAlpha = 0.85; c.lineWidth = 2.4;
  labRoundRect(c, 1.5, 1.5, W - 3, H - 3, 16); c.stroke(); c.globalAlpha = 1;
  /* (?v=139) 실보유(진입가 기준) ↔ 종료·추세 추적(현재가 기준) 구분 */
  var pos0 = null;
  try { pos0 = labPositionOf(s); } catch (e) {}
  var held = !!(pos0 && fhPosIsHeld(pos0));
  var tracked = !!(pos0 && !held);
  var FAM = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = '#eaf6ff';
  var nm = String(s.name || s.symbol || '').slice(0, 8);
  labFitFont(c, nm, (held || tracked) ? 186 : 220, '900', 27, 15);
  c.fillText(nm, 12, 26);
  if (held) {
    c.fillStyle = '#ffd98a';
    c.font = '900 13px ' + FAM;
    c.textAlign = 'right'; c.fillText('💼 보유', W - 10, 26); c.textAlign = 'left';
  } else if (tracked) {
    c.fillStyle = '#9fe8ff';
    c.font = '900 13px ' + FAM;
    c.textAlign = 'right'; c.fillText('📈 추세', W - 10, 26); c.textAlign = 'left';
  }
  /* 예상 등락률 — 크게 */
  c.fillStyle = accent;
  c.font = '900 40px ' + FAM;
  c.fillText(chg == null ? '—' : fhFmtPct(chg), 12, 66);
  /* 상승/하락 확률 — 직관 표기 */
  if (t) {
    var pr = up ? Math.round(+t.up_pct || 0) : (down ? Math.round(+t.down_pct || 0) : Math.round(+t.up_pct || 0));
    var pl = up ? '상승' : (down ? '하락' : '상승');
    c.textAlign = 'right';
    c.fillStyle = up ? '#8ff7c4' : (down ? '#ffb79f' : '#c8d8e4');
    c.font = '900 20px ' + FAM;
    c.fillText(pl + ' ' + pr + '%', W - 10, 68);
    c.textAlign = 'left';
  }
  /* P50 목표가 + 기간 */
  c.fillStyle = '#9fc0d8';
  c.font = '700 16px ' + FAM;
  c.fillText(FH.horizon + ' 종가중앙값 ' + (t && t.p50_fmt ? t.p50_fmt : '—'), 12, 104);
  c.textAlign = 'right';
  c.fillStyle = '#7f9cb0';
  c.font = '700 13px ' + FAM;
  c.fillText(t && t.hit_pct != null ? ('적중 ' + t.hit_pct + '%') : '', W - 10, 104);
  c.textAlign = 'left';
  try { c.getImageData(0, 0, 1, 1); } catch (e2) {}
  p.tex.needsUpdate = true;
  p.labelText = FH.horizon + ' ' + nm + ' ' + fhFmtPct(chg) + ' ' + (t ? ((up ? '상승 ' : (down ? '하락 ' : '상승 ')) + Math.round(+((up || !down) ? t.up_pct : t.down_pct) || 0) + '%') : '');
}

/* 선택 기간(1주/1개월/3개월)에 맞춰 기둥 목표 높이·색·라벨을 바꾼다 */
function fhApplyHorizon(animate) {
  if (!FH.built) return;
  var list = FH.pillars;
  if (!list.length) return;
  var maxAbs = 0.3;
  for (var i = 0; i < list.length; i++) {
    var c = fhChgOf(list[i].slot, FH.horizon);
    list[i].chg = c;
    if (c != null && Math.abs(c) > maxAbs) maxAbs = Math.abs(c);
  }
  for (var j = 0; j < list.length; j++) {
    var p = list[j], chg = p.chg;
    var h = (chg == null) ? 1.2 : (1.2 + 6.8 * Math.abs(chg) / maxAbs);   /* (?v=138) 최대 8.0m(기존 3.25m의 2.46배) */
    p.tgtH = h;
    var col = (chg != null && chg > 0.05) ? 0x2fe09a : ((chg != null && chg < -0.05) ? 0xff6a48 : 0x7fa6ba);
    p.tgtCol.setHex(col);
    if (!animate) {
      p.curH = p.tgtH;
      p.curCol.setHex(col);
      p.col.scale.y = p.curH; p.col.position.y = p.curH / 2;
      p.mat.color.setHex(col);
    }
    fhDrawPillarLabel(p);
  }
}
function fhAnimatePillars(dt) {
  var list = FH.pillars;
  if (!list || !list.length) return;
  var k = 1 - Math.exp(-7 * dt);
  for (var i = 0; i < list.length; i++) {
    var p = list[i];
    if (Math.abs(p.curH - p.tgtH) > 0.001) {
      p.curH += (p.tgtH - p.curH) * k;
      p.col.scale.y = p.curH; p.col.position.y = p.curH / 2;
    }
    p.curCol.lerp(p.tgtCol, k);
    p.mat.color.copy(p.curCol);
  }
}

/* ══════════════════════════════════════════════════════════════
   💎 보유 종목 예상 손익 전광판 (?v=138 8.8×5.5m · 2048×1024 POT · 논리좌표 1024×640을 1.6배로)
   ══════════════════════════════════════════════════════════════ */
function fhDrawBoard() {
  if (!FH.built || !FH.board.ctx) return;
  var cv = FH.board.cv, c = FH.board.ctx, CW = cv.width, CH = cv.height;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, CW, CH);
  c.fillStyle = '#050b1c'; c.fillRect(0, 0, CW, CH);
  var W = 1024, H = 640, SC = 1.6;      /* (?v=138) 논리좌표 1024×640 → 1.6배(1638×1024) POT 캔버스 */
  c.save();
  c.setTransform(SC, 0, 0, SC, 0, 0);
  c.translate((CW / SC - W) / 2, (CH / SC - H) / 2);
  var bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#07122a'); bg.addColorStop(0.5, '#0c1c3e'); bg.addColorStop(1, '#080f24');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(120,200,255,.08)'; c.lineWidth = 1;
  for (var gx = 0; gx < W; gx += 32) { c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, H); c.stroke(); }
  for (var gy = 0; gy < H; gy += 32) { c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke(); }
  c.strokeStyle = 'rgba(216,179,68,.55)'; c.lineWidth = 3; c.strokeRect(5, 5, W - 10, H - 10);
  var FAM = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  var rows = fhPnlRows(FH.horizon);
  var meta = (LAB.data && LAB.data.meta) || {};
  var heldRows = [], trkRows = [];
  for (var ri = 0; ri < rows.length; ri++) { if (rows[ri].held) heldRows.push(rows[ri]); else trkRows.push(rows[ri]); }
  /* 제목 · 기준 안내 (?v=139): 실보유 = 진입가 기준 / 추세 추적 = 현재가 기준을 전광판 위에 한눈에 */
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = '#ffe9b0'; c.font = '900 29px ' + FAM;
  c.fillText('💎 실보유 ' + heldRows.length + ' · 추세 추적 ' + trkRows.length + ' · ' + FH.horizon + ' 예상 손익', 26, 34);
  c.textAlign = 'right';
  c.fillStyle = '#a9c6d8'; c.font = '700 14.5px ' + FAM;
  c.fillText('positions.json ' + (LAB.positionsAsof || meta.positions_asof || '') + ' · 추세 ' + (meta.generated_label || ''), W - 26, 34);
  c.textAlign = 'left';
  c.fillStyle = '#ffd98a'; c.font = '800 16.5px ' + FAM;
  c.fillText('💼 실보유 = 진입가 기준 총 예상 손익', 26, 66);
  var wRule = c.measureText('💼 실보유 = 진입가 기준 총 예상 손익').width;
  c.fillStyle = '#9fe8ff';
  c.fillText('  ·  📈 추세 추적 = 현재가 기준 앞으로의 예상 증감', 26 + wRule, 66);
  /* 열 머리 */
  var C = { name: 26, cur: 206, price: 352, exp: 512, rng: 672, prob: 1000 };
  c.textAlign = 'left'; c.fillStyle = 'rgba(160,200,230,.75)'; c.font = '800 16.5px ' + FAM;
  c.fillText('종목', C.name, 94);
  c.fillText('현재 손익/가', C.cur, 94);
  c.fillText(FH.horizon + ' 예상가(P50)', C.price, 94);
  c.fillText('예상 손익', C.exp, 94);
  c.fillText('예상 범위(P10~P90)', C.rng, 94);
  c.textAlign = 'right'; c.fillText('상승/하락 확률', C.prob, 94);
  c.strokeStyle = 'rgba(216,179,68,.32)'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(22, 110); c.lineTo(W - 22, 110); c.stroke();

  /* 그룹 — 💼 실보유(진입가 기준) → 📈 추세 추적(현재가 기준) */
  var groups = [];
  if (heldRows.length) groups.push({ key: 'held', label: '💼 실보유 — 진입가 기준 총 예상 손익', col: '#ffd98a', rows: heldRows });
  if (trkRows.length) groups.push({ key: 'trend', label: '📈 추세 추적 — 현재가 기준 앞으로의 예상 증감', col: '#9fe8ff', rows: trkRows });
  var top = 122, bottom = 520;
  var n = Math.max(1, rows.length);
  var grpH = groups.length * 22;
  var rowH = Math.min(54, Math.floor((bottom - top - grpH) / n));
  if (rowH < 18) rowH = 18;
  var sc = Math.max(0.68, Math.min(1, rowH / 50));
  var sum = { cur: 0, heldTot: 0, heldFwd: 0, held10: 0, held90: 0, trkTot: 0, trk10: 0, trk90: 0, okHeld: 0, okTrk: 0 };
  var yRow = top;
  var rowNo = 0;
  for (var gi = 0; gi < groups.length; gi++) {
    var grp = groups[gi];
    /* 그룹 머리 */
    c.textAlign = 'left';
    c.fillStyle = grp.col; c.font = '900 16.5px ' + FAM;
    c.fillText(grp.label, C.name, yRow + 11);
    c.strokeStyle = 'rgba(140,180,255,.18)'; c.lineWidth = 1;
    var lwTxt = c.measureText(grp.label).width;
    c.beginPath(); c.moveTo(C.name + lwTxt + 12, yRow + 11); c.lineTo(W - 26, yRow + 11); c.stroke();
    yRow += 22;
    for (var i = 0; i < grp.rows.length; i++) {
      var r = grp.rows[i], p = r.pos;
      var y = yRow + rowH / 2;
      if (rowNo % 2 === 0) { c.fillStyle = 'rgba(120,190,255,.055)'; c.fillRect(18, y - rowH / 2 + 1, W - 36, rowH - 2); }
      rowNo++;
      var up = r.ok ? r.pnl50 >= 0 : (r.curPnl != null && r.curPnl >= 0);
      var nameCol = r.side === 'sell' ? '#ffb09a' : '#9ff7c8';
      /* 종목명 · 매수/매도 · 월물 · 기준 태그 */
      c.textAlign = 'left';
      c.fillStyle = '#eaf4ff'; c.font = '900 ' + Math.round(24 * sc) + 'px ' + FAM;
      var nmTxt0 = String(p.name || p.id || '—');
      c.fillText(nmTxt0, C.name, y - 9 * sc);
      /* ⚠️ (?v=140) 실보유 + 🟡 주의/🟠 경계 이상일 때만 이름 오른쪽에 작은 경고 배지 */
      var hzb0 = (r.held && p && p.hazard_10d && (p.hazard_10d.level === 'caution' || p.hazard_10d.level === 'alert')) ? p.hazard_10d : null;
      if (hzb0) {
        var nmW0 = c.measureText(nmTxt0).width;
        var bf0 = Math.max(11, Math.round(13.5 * sc));
        var bLbl0 = String(hzb0.label || (hzb0.level === 'alert' ? '🟠 경계' : '🟡 주의'));
        c.font = '900 ' + bf0 + 'px ' + FAM;
        var btw0 = c.measureText(bLbl0).width + bf0 * 1.0;
        var bx0 = C.name + nmW0 + 8, bh0 = Math.round(bf0 * 1.55);
        if (bx0 + btw0 < C.cur - 4) {
          var by0 = y - 9 * sc - bh0 * 0.72;
          labRoundRect(c, bx0, by0, btw0, bh0, bh0 / 2);
          c.fillStyle = hzb0.level === 'alert' ? 'rgba(255,140,60,.26)' : 'rgba(255,214,90,.20)';
          c.fill();
          c.strokeStyle = hzb0.level === 'alert' ? '#ff9c5a' : '#ffd866'; c.lineWidth = 1.6; c.stroke();
          c.fillStyle = hzb0.level === 'alert' ? '#ffd2ab' : '#ffeaa8';
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(bLbl0, bx0 + btw0 / 2, by0 + bh0 / 2 + 1);
          c.textAlign = 'left'; c.textBaseline = 'alphabetic';
          c.fillStyle = '#eaf4ff'; c.font = '900 ' + Math.round(24 * sc) + 'px ' + FAM;
        }
      }
      c.fillStyle = nameCol; c.font = '800 ' + Math.round(14 * sc) + 'px ' + FAM;
      var sub1 = (r.side === 'sell' ? '매도' : '매수') + ' · ' + String(p.contract || p.id || '') + (r.ok ? '' : ' · 추세 없음');
      c.fillText(sub1, C.name, y + 12 * sc);
      var wSub = c.measureText(sub1).width;
      if (wSub + 78 * sc < 176) {
        c.fillStyle = grp.col;
        c.fillText(r.held ? ' · 💼 실보유' : ' · 📈 추세 추적', C.name + wSub, y + 12 * sc);
      }
      /* 현재 손익/가 */
      if (r.held) {
        if (r.curPct != null) {
          c.fillStyle = r.curPct >= 0 ? '#8ff7c4' : '#ffb19a';
          c.font = '900 ' + Math.round(21 * sc) + 'px ' + FAM;
          c.fillText((r.curPct > 0 ? '+' : (r.curPct < 0 ? '−' : '')) + Math.abs(r.curPct).toFixed(2) + '%', C.cur, y - 8 * sc);
          c.fillStyle = '#a9c6d8'; c.font = '800 ' + Math.round(15 * sc) + 'px ' + FAM;
          c.fillText(labUsd(r.curPnl), C.cur, y + 13 * sc);
        } else { c.fillStyle = '#7f9cb0'; c.font = '900 ' + Math.round(20 * sc) + 'px ' + FAM; c.fillText('—', C.cur, y - 6 * sc); }
      } else {
        /* 추세 추적 — 옛 진입 손익 대신 현재가를 기준으로 보여 준다 */
        c.fillStyle = '#eaf4ff'; c.font = '900 ' + Math.round(21 * sc) + 'px ' + FAM;
        c.fillText(r.curPrice != null ? fhFmtPrice(r.curPrice, r.dec) : '—', C.cur, y - 8 * sc);
        c.fillStyle = '#9fc0d8'; c.font = '700 ' + Math.round(13.5 * sc) + 'px ' + FAM;
        c.fillText('현재가(기준)', C.cur, y + 13 * sc);
      }
      if (r.ok) {
        /* 예상가 P50 */
        c.fillStyle = '#eaf4ff'; c.font = '900 ' + Math.round(21 * sc) + 'px ' + FAM;
        c.fillText(fhFmtPrice(r.p50, r.dec), C.price, y - 6 * sc);
        /* 예상 손익 — 실보유: 진입가 기준 총 예상 손익 + 보조 '현재가 대비' / 추세 추적: 현재가 기준 */
        c.fillStyle = up ? '#8ff7c4' : '#ffb19a';
        c.font = '900 ' + Math.round(26 * sc) + 'px ' + FAM;
        c.fillText(labUsd(r.pnl50), C.exp, y - 9 * sc);
        c.fillStyle = '#9fc0d8'; c.font = '800 ' + Math.round(13 * sc) + 'px ' + FAM;
        if (r.held) {
          var pre = '현재가 대비 ';
          c.fillText(pre, C.exp, y + 12 * sc);
          var wPre = c.measureText(pre).width;
          c.fillStyle = r.fwd50 >= 0 ? '#8ff7c4' : '#ffb19a';
          c.fillText(labUsd(r.fwd50), C.exp + wPre, y + 12 * sc);
        } else {
          c.fillText('현재가 기준', C.exp, y + 12 * sc);
        }
        /* 예상 범위 (같은 기준: 실보유는 진입가 / 추세 추적은 현재가) */
        c.fillStyle = '#9fc0d8'; c.font = '700 ' + Math.round(14 * sc) + 'px ' + FAM;
        c.fillText(labUsd(r.pnl10) + ' ~ ' + labUsd(r.pnl90), C.rng, y + 13 * sc);
        /* 확률 */
        c.textAlign = 'right';
        c.fillStyle = (r.up >= 50) ? '#8ff7c4' : '#ffb79f';
        c.font = '900 ' + Math.round(20 * sc) + 'px ' + FAM;
        c.fillText('▲' + Math.round(r.up) + '% ▼' + Math.round(r.down) + '%', C.prob, y);
        c.textAlign = 'left';
        if (r.held) {
          sum.heldTot += r.pnl50; sum.held10 += r.pnl10; sum.held90 += r.pnl90; sum.heldFwd += r.fwd50; sum.okHeld++;
          if (r.curPnl != null) sum.cur += r.curPnl;
        } else {
          sum.trkTot += r.pnl50; sum.trk10 += r.pnl10; sum.trk90 += r.pnl90; sum.okTrk++;
        }
      } else {
        c.fillStyle = '#7f9cb0'; c.font = '800 ' + Math.round(18 * sc) + 'px ' + FAM;
        c.fillText('—', C.price, y);
        c.textAlign = 'right'; c.fillText('—', C.prob, y); c.textAlign = 'left';
      }
      yRow += rowH;
    }
  }
  if (!rows.length) {
    c.fillStyle = '#8fb6c8'; c.font = '800 22px ' + FAM;
    c.fillText('positions.json 종목이 없습니다 — 보유·추세 추적 종목이 생기면 자동으로 표시됩니다.', 32, top + 60);
  }
  /* 합계 줄 — 실보유(진입가 기준)와 추세 추적(현재가 기준)을 섞지 않고 따로 적는다 */
  c.strokeStyle = 'rgba(216,179,68,.32)'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(22, 527); c.lineTo(W - 22, 527); c.stroke();
  c.textAlign = 'left';
  c.fillStyle = '#ffd98a'; c.font = '900 20px ' + FAM;
  c.fillText('💼 실보유 합계', C.name, 550);
  if (sum.okHeld) {
    c.fillStyle = sum.cur >= 0 ? '#8ff7c4' : '#ffb19a';
    c.fillText('현재 ' + labUsd(sum.cur), 172, 550);
    c.fillStyle = sum.heldTot >= 0 ? '#8ff7c4' : '#ffb19a';
    c.fillText('→ ' + FH.horizon + ' 예상 ' + labUsd(sum.heldTot), 374, 550);
    c.fillStyle = '#9fc0d8'; c.font = '800 16px ' + FAM;
    c.fillText('현재가 대비 ' + labUsd(sum.heldFwd), 648, 550);
  } else {
    c.fillStyle = '#7f9cb0'; c.font = '800 17px ' + FAM; c.fillText('해당 없음', 172, 550);
  }
  c.fillStyle = '#9fe8ff'; c.font = '900 20px ' + FAM;
  c.fillText('📈 추세 추적 합계', C.name, 580);
  if (sum.okTrk) {
    c.fillStyle = sum.trkTot >= 0 ? '#8ff7c4' : '#ffb19a';
    c.fillText('현재가 기준 ' + FH.horizon + ' 예상 ' + labUsd(sum.trkTot), 204, 580);
    c.fillStyle = '#9fc0d8'; c.font = '800 16px ' + FAM;
    c.fillText('범위 ' + labUsd(sum.trk10) + ' ~ ' + labUsd(sum.trk90), 530, 580);
  } else {
    c.fillStyle = '#7f9cb0'; c.font = '800 17px ' + FAM; c.fillText('해당 없음', 204, 580);
  }
  c.fillStyle = '#7f9fa8'; c.font = '700 13.5px ' + FAM;
  c.fillText('💼 실보유 = 진입가 기준 · 📈 추세 추적 = 현재가 기준 · 확률·예상가는 정보 제공용 참고값 (투자 권유 아님 · 원금 손실 가능) · 1계약 기준', 26, 616);
  c.restore();
  try { c.getImageData(0, 0, 1, 1); } catch (e) {}
  FH.board.tex.needsUpdate = true;
}

/* ══════════════════════════════════════════════════════════════
   🎯 미래 예측 적중 기록판 (?v=138 4.8×3.6m · 1024×1024 POT · 내용 512×384 논리좌표 ×2) — 원장 그대로
   ══════════════════════════════════════════════════════════════ */
/* (?v=137) 서버 안내문의 P10~P90 약어도 「종가 기준」으로 바꿔 읽는다(데이터는 그대로) */
function fhNoteTxt(n) {
  return String(n == null ? '' : n)
    .replace(/P10\s*[~∼〜-]\s*P90\s*커버리지/g, '종가 기준 90~10% 구간 포함률')
    .replace(/P10\s*[~∼〜-]\s*P90/g, '종가 기준 90~10% 구간')
    .replace(/도달\s*75%/g, '종가 기준 75%').replace(/도달\s*50%/g, '종가 기준 50%').replace(/도달\s*25%/g, '종가 기준 25%')
    .replace(/도달\s*90%/g, '종가 기준 90%').replace(/도달\s*10%/g, '종가 기준 10%');
}
function fhOutcomeBadge(outcome) {
  return outcome === 'hit' ? '✅ 적중' : (outcome === 'miss' ? '❌ 빗나감' : '⏳ 대기');
}
function fhDrawLedgerBoard() {
  if (!FH.built || !FH.ledgerBoard.ctx) return;
  var cv = FH.ledgerBoard.cv, c = FH.ledgerBoard.ctx, CW = cv.width, CH = cv.height;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, CW, CH);
  c.fillStyle = '#07101f'; c.fillRect(0, 0, CW, CH);
  var W = 512, H = 384, CHL = CH / 2;
  c.save();
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.translate(0, (CHL - H) / 2);
  var bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0e1230'); bg.addColorStop(0.5, '#141a42'); bg.addColorStop(1, '#0a1028');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(180,160,255,.65)'; c.lineWidth = 2.6; c.strokeRect(3, 3, W - 6, H - 6);
  var FAM = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = '#e9e2ff'; c.font = '900 24px ' + FAM;
  c.fillText('🎯 미래 예측 적중 기록판', 14, 26);
  var pl = (LAB.data && LAB.data.prediction_ledger) || null;
  var meta = (LAB.data && LAB.data.meta) || {};
  var sum = (LAB.data && LAB.data.summary) || {};
  if (!pl) {
    c.fillStyle = '#9fb0d8'; c.font = '800 15px ' + FAM;
    c.lineWidth = 1;
    c.fillText('예측 원장을 불러오는 중입니다…', 14, 80);
    c.fillText('(lab_research.json prediction_ledger)', 14, 102);
  } else {
    var ct = pl.counts || {}, st = pl.stats || {};
    c.fillStyle = '#a9b8e8'; c.font = '700 12px ' + FAM;
    c.fillText('fip-v1.0 봉인 원장 · ' + (pl.updated_at || '') + ' · ' + (pl.model || ''), 14, 46);
    /* 요약 칩 */
    var chips = [
      ['봉인 ' + (ct.total != null ? ct.total : (st.sealed || 0)), '#cfe0ff'],
      ['채점 ' + (ct.graded != null ? ct.graded : (st.graded || 0)), '#9fe8ff'],
      ['✅ 적중 ' + (ct.hit || 0), '#7df0b0'],
      ['❌ 빗나감 ' + (ct.miss || 0), '#ff9d9d'],
      ['⏳ 대기 ' + (ct.pending || 0), '#ffd479']
    ];
    var x = 14;
    chips.forEach(function (ch) {
      c.font = '900 14px ' + FAM;
      var w = c.measureText(ch[0]).width + 14;
      labRoundRect(c, x, 58, w, 22, 11); c.fillStyle = 'rgba(255,255,255,.07)'; c.fill();
      c.strokeStyle = ch[1]; c.globalAlpha = 0.6; c.lineWidth = 1.2; c.stroke(); c.globalAlpha = 1;
      c.fillStyle = ch[1]; c.fillText(ch[0], x + 7, 70);
      x += w + 5;
    });
    /* 결과 요약 줄 */
    c.fillStyle = '#9fc0e8'; c.font = '700 11.5px ' + FAM;
    var wh = ct.window_hit != null ? ct.window_hit : (st.hit || 0);
    var whN = (ct.graded != null ? ct.graded : (st.graded || 0));
    c.fillText('반전 확인(D+10/20/30 안) ' + (ct.hit || 0) + '/' + whN + ' · 예측 구간(p10~p90) 안에 반전 ' + wh + '/' + whN, 14, 96);
    var avg = sum.avg_hit || {};
    var ctx = c;
    ctx.fillStyle = '#a9b8e8'; ctx.font = '700 11.5px ' + FAM;
    ctx.fillText('추세 예측 Walk-Forward 평균 적중률 — 1주 ' + (avg['1주'] != null ? avg['1주'] + '%' : '—') +
      ' · 1개월 ' + (avg['1개월'] != null ? avg['1개월'] + '%' : '—') +
      ' · 3개월 ' + (avg['3개월'] != null ? avg['3개월'] + '%' : '—'), 14, 113);
    /* 최근 기록 5줄 */
    var rec = pl.recent || [];
    var y0 = 130, rowH = 38;
    c.strokeStyle = 'rgba(180,160,255,.28)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(12, y0 - 4); c.lineTo(W - 12, y0 - 4); c.stroke();
    for (var i = 0; i < 5 && i < rec.length; i++) {
      var r = rec[i], y = y0 + 16 + i * rowH;
      var col = r.outcome === 'hit' ? '#7df0b0' : (r.outcome === 'miss' ? '#ff9d9d' : '#ffd479');
      if (i > 0) { c.strokeStyle = 'rgba(140,160,220,.14)'; c.beginPath(); c.moveTo(12, y - 19); c.lineTo(W - 12, y - 19); c.stroke(); }
      c.fillStyle = col; c.font = '900 14px ' + FAM;
      c.fillText(fhOutcomeBadge(r.outcome), 14, y - 6);
      c.fillStyle = '#eaf2ff'; c.font = '900 15px ' + FAM;
      c.fillText(String(r.name || r.instrument || '').replace(/\s*\(.*$/, '').slice(0, 10), 92, y - 6);
      c.fillStyle = '#9fb4de'; c.font = '700 11.5px ' + FAM;
      c.textAlign = 'right';
      c.fillText(fhShortDate(r.sealed_at) + ' · ' + (r.side === 'sell' ? '매도' : '매수') + ' · D+10 ' +
        (r.prob && r.prob['10'] != null ? Math.round(r.prob['10'] * 100) + '%' : '—'), W - 14, y - 6);
      c.textAlign = 'left';
      var line2;
      if (r.outcome === 'hit') {
        var tt = (r.inflection && r.inflection.T != null) ? ('D+' + r.inflection.T + ' 반전 확인') : 'D+10/20/30 안 반전 확인';
        line2 = tt + (r.window_hit === false && r.error_codes && r.error_codes.length ? ' · 구간 벗어남(' + r.error_codes.join(',') + ')' : (r.window_hit === true ? ' · 예측 구간 안' : ''));
      } else if (r.outcome === 'miss') {
        line2 = '창 안에 반전 없음' + (r.error_codes && r.error_codes.length ? ' · ' + r.error_codes.join(',') : '');
      } else {
        line2 = (r.direction_label || '') + ' · ' + (r.kind === 'position' ? '보유 기준' : '관찰') + ' · ' + (r.instrument || r.symbol || '');
      }
      c.fillStyle = '#8ea4cc'; c.font = '700 11px ' + FAM;
      c.fillText(line2, 92, y + 10);
    }
    c.fillStyle = '#7f93bd'; c.font = '700 10.5px ' + FAM;
    c.fillText('전체 ' + rec.length + '건 중 최근 기록 · 눌러서 상세 보기 (실측 원장 그대로 · 투자 권유 아님)', 14, H - 14);
  }
  c.restore();
  try { c.getImageData(0, 0, 1, 1); } catch (e) {}
  FH.ledgerBoard.tex.needsUpdate = true;
}

/* ══════════════════════════════════════════════════════════════
   📰 (?v=143) 미래 시나리오 리포터 전광판 (6.8×3.4m · 2048×1024 POT · 논리 1024×512 ×2)
   ══════════════════════════════════════════════════════════════ */
function fhRepWrap(c, text, maxW) {
  var out = [], cur = '';
  var parts = String(text || '').split(/\s+/);
  for (var i = 0; i < parts.length; i++) {
    if (!parts[i]) continue;
    var t = cur ? (cur + ' ' + parts[i]) : parts[i];
    if (cur && c.measureText(t).width > maxW) { out.push(cur); cur = parts[i]; }
    else cur = t;
  }
  if (cur) out.push(cur);
  return out;
}
function fhRepTickerItem(slot, h) {
  var t = fhTrend(slot, h);
  if (!t) return String(slot.name || slot.symbol || '');
  return String(slot.name || slot.symbol || '') + ' ' + fhRepPx(t.p50, slot) + ' (' + fhFmtPct(fhChgOf(slot, h)) + ')';
}
function fhDrawReporterBoard() {
  if (!FH.built || !FH.reporter.ctx) return;
  var cv = FH.reporter.cv, c = FH.reporter.ctx, CW = cv.width, CH = cv.height;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, CW, CH);
  c.fillStyle = '#030814'; c.fillRect(0, 0, CW, CH);
  var W = 1024, H = 512, SC = 2;
  c.save();
  c.setTransform(SC, 0, 0, SC, 0, 0);
  var FAM = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  var bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#07122a'); bg.addColorStop(0.52, '#0c1c3e'); bg.addColorStop(1, '#070f22');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(120,200,255,.07)'; c.lineWidth = 1;
  for (var gx = 0; gx < W; gx += 32) { c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, H); c.stroke(); }
  for (var gy = 0; gy < H; gy += 32) { c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke(); }
  c.strokeStyle = 'rgba(216,179,68,.62)'; c.lineWidth = 3; c.strokeRect(5, 5, W - 10, H - 10);
  c.textAlign = 'left'; c.textBaseline = 'middle';

  var labIdx = fhRepCurrentLabIdx();
  var b = (labIdx >= 0) ? fhRepBrief(labIdx, FH.horizon) : null;
  var meta = (LAB.data && LAB.data.meta) || {};

  /* 머리 — 제목 + ③ 상단 고정 배너 [가상 시나리오 · 실측 P50 적중 50.4% · 확정 미래 아님] */
  c.fillStyle = '#ffe9b0'; c.font = '900 26px ' + FAM;
  c.fillText('📰 미래 시나리오 리포터', 22, 27);
  var banner = fhRepBanner();
  c.font = '900 14px ' + FAM;
  var lbW = c.measureText(banner).width + 26;
  labRoundRect(c, W - 22 - lbW, 11, lbW, 32, 16);
  c.fillStyle = 'rgba(255,190,70,.18)'; c.fill();
  c.strokeStyle = '#ffd479'; c.lineWidth = 1.8; c.stroke();
  c.fillStyle = '#ffe08a'; c.textAlign = 'center';
  c.fillText(banner, W - 22 - lbW / 2, 28);
  c.textAlign = 'left';
  c.strokeStyle = 'rgba(216,179,68,.42)'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(16, 50); c.lineTo(W - 16, 50); c.stroke();

  if (!b) {
    c.fillStyle = '#9fc0d8'; c.font = '800 20px ' + FAM;
    c.fillText('lab_research.json 데이터를 불러오는 중입니다…', 24, 150);
    c.restore();
    try { c.getImageData(0, 0, 1, 1); } catch (e0) {}
    FH.reporter.tex.needsUpdate = true;
    return;
  }

  /* 날짜 줄 — 📰 [가상 미래 브리핑 · YYYY년 MM월 DD일] */
  c.fillStyle = '#f2f9ff'; c.font = '900 22px ' + FAM;
  c.fillText('📰 [가상 미래 브리핑 · ' + b.dateTxt + ']', 22, 68);
  c.textAlign = 'right';
  c.fillStyle = '#9fc0d8'; c.font = '700 12.5px ' + FAM;
  c.fillText(b.meta.span + ' 뒤 가상 미래 · 기준일 ' + b.baseDot + ' → +' + b.meta.add + ' · ' + (meta.generated_label || ''), W - 22, 68);
  c.textAlign = 'left';

  /* ── ④ 위험도 & 무효화 조건 — 가격 숫자보다 먼저, 전광판 전체 폭 스트립 ── */
  var hzCol = b.hazLvl === 'alert' ? '#ff9c5a' : (b.hazLvl === 'caution' ? '#ffd866' : '#5df0a6');
  var hzBg = b.hazLvl === 'alert' ? 'rgba(255,140,60,.13)' : (b.hazLvl === 'caution' ? 'rgba(255,214,90,.10)' : 'rgba(60,220,160,.09)');
  labRoundRect(c, 22, 86, W - 44, 40, 9);
  c.fillStyle = hzBg; c.fill();
  c.strokeStyle = hzCol; c.lineWidth = 1.6; c.stroke();
  c.fillStyle = hzCol; c.font = '900 15px ' + FAM;
  var hzTxt = '⚠️ 10일 내 반대변곡 위험도 ' + (b.hazPct != null ? b.hazPct.toFixed(1) + '%' : '—') + (b.hazLbl ? ' ' + b.hazLbl : '');
  c.fillText(hzTxt, 32, 100);
  var hzW = c.measureText(hzTxt).width;
  c.fillStyle = '#9fc0d8'; c.font = '700 11px ' + FAM;
  c.fillText('최근 10년 분위 ' + (b.hazRank != null ? b.hazRank.toFixed(0) + '%' : '—') + ' · 모델 M1_S(10일) · 참고 지표(실제 진입·청산 신호 아님)', 32 + hzW + 12, 101);
  c.fillStyle = '#ffd2ab'; c.font = '800 12px ' + FAM;
  c.fillText('🛑 시나리오 무효화: ' + (b.invV != null ? ('종가가 ' + b.invTxt + '하면 폐기(손절선·무효화 가격선)') : '무효화 가격선 없음') + ' · P25~P75 밴드 이탈 시에도 폐기 (커버리지 ' + FH_REP_BAND_COV + '% · 이탈 ' + FH_REP_BAND_OUT + '%)', 32, 117);

  /* ── 왼쪽 주기사면: 종목명 · 3중 시나리오 카드 · 조건부 문장 · 확률/분위 ── */
  var LX = 22, LW2 = 604;
  c.fillStyle = '#ffffff'; c.font = '900 30px ' + FAM;
  c.fillText(b.name, LX, 148);
  var nmW = c.measureText(b.name).width;
  c.fillStyle = '#9fc0d8'; c.font = '800 14px ' + FAM;
  c.fillText((b.code ? '(' + b.code + ')' : '') + ' · ' + b.horizon + ' · ' + (b.slot.unit || ''), LX + nmW + 9, 150);
  c.textAlign = 'right'; c.fillStyle = '#8fb0cc'; c.font = '800 11.5px ' + FAM;
  c.fillText('종가 기준 · ' + b.bandNote, LX + LW2, 150);
  c.textAlign = 'left';

  /* ② 상승(P75) · 기본(P50) · 하락(P25) — 같은 크기의 3열 카드 나란히 */
  var cards = [
    { t: '📈 상승 시나리오 · P75', px: b.p75Txt, pc: b.pct75, col: '#5df0a6', bg: 'rgba(40,200,140,.13)' },
    { t: '🎯 기본 시나리오 · P50', px: b.p50Txt, pc: b.pct, col: '#7fe4ff', bg: 'rgba(70,170,255,.15)' },
    { t: '📉 하락 시나리오 · P25', px: b.p25Txt, pc: b.pct25, col: '#ff9c7a', bg: 'rgba(255,120,90,.13)' }
  ];
  var scW = (LW2 - 12) / 3, scY = 164, scH = 70;
  for (var ci = 0; ci < 3; ci++) {
    var cd = cards[ci], cx0 = LX + ci * (scW + 6);
    labRoundRect(c, cx0, scY, scW, scH, 9);
    c.fillStyle = cd.bg; c.fill();
    c.strokeStyle = cd.col; c.lineWidth = (ci === 1 ? 2.4 : 1.6); c.stroke();
    c.fillStyle = ci === 1 ? '#eaf6ff' : cd.col; c.font = '900 11px ' + FAM;
    c.fillText(cd.t, cx0 + 10, scY + 13);
    c.fillStyle = '#8fb0cc'; c.font = '700 10px ' + FAM;
    c.fillText('종가 기준' + (ci === 1 ? ' · 기본 시나리오' : ''), cx0 + 10, scY + 26);
    c.fillStyle = cd.col; c.font = '900 20px ' + FAM;
    c.fillText(cd.px, cx0 + 10, scY + 44);
    c.fillStyle = cd.col; c.font = '900 13px ' + FAM;
    c.fillText(cd.pc, cx0 + 10, scY + 61);
  }

  /* ① 조건부 화법 — 「흐름이 이어진다면 … 조건부로 가정합니다」 */
  c.fillStyle = '#dceaf8'; c.font = '800 15px ' + FAM;
  var sLines = fhRepWrap(c, b.bodyBoard, LW2);
  var maxSL = 3, ySL = 250, lhSL = 22;
  for (var li = 0; li < sLines.length && li < maxSL; li++) {
    var stxt = sLines[li];
    if (li === maxSL - 1 && sLines.length > maxSL) stxt = stxt.replace(/\s*\S*$/, '') + ' …';
    c.fillText(stxt, LX, ySL + li * lhSL);
  }

  /* 확률·분위 4칸 (2행 대신 1행 4칸) */
  var cells = [
    ['상승 확률 (종가 기준)', b.up + '%', b.up >= 50 ? '#5df0a6' : '#eaf6ff'],
    ['하락 확률 (종가 기준)', b.down + '%', b.down > 50 ? '#ff9c7a' : '#eaf6ff'],
    ['종가 상단 P90', b.p90Txt, '#9ff7c8'],
    ['종가 하단 P10', b.p10Txt, '#ffb79f']
  ];
  var cw2 = (LW2 - 18) / 4, ch2 = 34, cy0 = 320;
  for (var cj = 0; cj < cells.length; cj++) {
    var ccx = LX + cj * (cw2 + 6);
    labRoundRect(c, ccx, cy0, cw2, ch2, 7);
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fill();
    c.strokeStyle = 'rgba(120,180,255,.18)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = '#8fadd0'; c.font = '800 9.5px ' + FAM;
    c.fillText(cells[cj][0], ccx + 6, cy0 + 10);
    c.fillStyle = cells[cj][2]; c.font = '900 13px ' + FAM;
    c.fillText(cells[cj][1], ccx + 6, cy0 + 24);
  }

  /* ── 오른쪽: 종목별 기본 시나리오 목록(활성 슬롯 전부 · 30석이면 2열) ── */
  var RX = 656, RW = 348;
  var list = fhActiveList();
  c.fillStyle = '#ffe9b0'; c.font = '900 14px ' + FAM;
  c.fillText('📊 종목별 기본 시나리오 · ' + b.horizon + ' (종가 기준)', RX, 136);
  c.strokeStyle = 'rgba(216,179,68,.28)'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(RX, 146); c.lineTo(RX + RW, 146); c.stroke();
  var twoCol = list.length > 14;
  var colsN = twoCol ? 2 : 1, rowsN = Math.ceil(list.length / colsN);
  var colW2 = (RW - (twoCol ? 8 : 0)) / colsN;
  var topY = 153, botY = 356;
  var rowH2 = Math.min(21, (botY - topY) / Math.max(1, rowsN));
  var fsz2 = rowH2 >= 19 ? 13.5 : (rowH2 >= 15 ? 12 : 11);
  for (var ii2 = 0; ii2 < list.length; ii2++) {
    var ci2 = twoCol ? Math.floor(ii2 / rowsN) : 0, ri2 = twoCol ? (ii2 % rowsN) : ii2;
    var ccx2 = RX + ci2 * (colW2 + 8), ccy2 = topY + ri2 * rowH2 + rowH2 / 2;
    var s3 = list[ii2].slot, cg3 = fhChgOf(s3, FH.horizon);
    var sel3 = (list[ii2].labIdx === b.labIdx);
    if (sel3) { labRoundRect(c, ccx2 - 2, ccy2 - rowH2 / 2 + 1, colW2 + 2, rowH2 - 2, 5); c.fillStyle = 'rgba(90,200,255,.18)'; c.fill(); }
    c.fillStyle = sel3 ? '#ffffff' : '#cfe3f5';
    c.font = (sel3 ? '900 ' : '800 ') + fsz2 + 'px ' + FAM;
    c.fillText(String(s3.name || s3.symbol || '').slice(0, 8), ccx2 + 4, ccy2);
    c.textAlign = 'right';
    c.fillStyle = cg3 == null ? '#7f9cb0' : (cg3 > 0.05 ? '#5df0a6' : (cg3 < -0.05 ? '#ff9c7a' : '#c8d8e4'));
    c.fillText(cg3 == null ? '—' : fhFmtPct(cg3), ccx2 + colW2 - 4, ccy2);
    c.textAlign = 'left';
  }

  /* ── 뉴스 티커: 전 종목 P50 기준가·등락률 (최대 3줄) ── */
  var TY = 362, TH2 = 74;
  c.fillStyle = 'rgba(4,10,26,.88)'; c.fillRect(14, TY, W - 28, TH2);
  c.strokeStyle = 'rgba(216,179,68,.55)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(14, TY); c.lineTo(W - 14, TY); c.stroke();
  c.beginPath(); c.moveTo(14, TY + TH2); c.lineTo(W - 14, TY + TH2); c.stroke();
  var items = [];
  for (var k = 0; k < list.length; k++) items.push(fhRepTickerItem(list[k].slot, FH.horizon));
  c.font = '800 13px ' + FAM;
  var tLines = [], curT = '';
  for (var it2 = 0; it2 < items.length; it2++) {
    var sep2 = curT ? '   ·   ' : '';
    if (curT && c.measureText(curT + sep2 + items[it2]).width > W - 52) { tLines.push(curT); curT = items[it2]; }
    else curT += sep2 + items[it2];
  }
  if (curT) tLines.push(curT);
  var tShow = Math.min(tLines.length, 3);
  for (var tl = 0; tl < tShow; tl++) {
    var lineT = tLines[tl];
    if (tl === tShow - 1 && tLines.length > tShow) {
      lineT = lineT.replace(/\s*·[^·]*$/, '') + '  … (+' + (tLines.length - tShow) + '줄 · 전체 ' + list.length + '종목)';
    }
    c.fillStyle = tl === 0 ? '#cfe6f6' : '#a9c6d8';
    c.fillText(lineT, 24, TY + 14 + tl * 23);
  }
  c.textAlign = 'right'; c.fillStyle = '#7fa8c8'; c.font = '800 11px ' + FAM;
  c.textAlign = 'left';

  /* ── 안내·고지 ── */
  c.fillStyle = '#8fb0cc'; c.font = '700 12px ' + FAM;
  var fLines = fhRepWrap(c, '※ 가상 시나리오(통계 예측 · 확정 아님) — lab_research.json 의 현재 종가 분포(기본 시나리오=P50 · 상승=P75 · 하락=P25 · 상단=P90 · 하단=P10)를 가상의 미래 날짜에 맞춰 조건부로 읽은 것이며 확정된 미래가 아닙니다. 투자 권유 아님(원금 손실 가능).', W - 48);
  for (var fl = 0; fl < fLines.length && fl < 2; fl++) c.fillText(fLines[fl], 22, 446 + fl * 13);
  c.fillStyle = '#7fa8c8'; c.font = '800 12px ' + FAM;
  c.fillText('👉 이 판넬을 터치하면 종목별 리포터 브리핑 · 🔊 음성 브리핑은 누를 때만 재생 · 데이터 ' + (meta.generated_label || '') + ' · P25·P75는 P10·P50·P90 분위 보간', 22, 476);
  c.fillStyle = '#667f98'; c.font = '700 11px ' + FAM;
  c.fillText('P50 = 종가 기준 기본 시나리오 · 확률은 모두 종가 분포 기준(진입 신호 승률과 무관) · 10일 반대변곡 위험도 = 참고 지표(실제 진입·청산 신호 아님)', 22, 493);
  c.restore();
  try { c.getImageData(0, 0, 1, 1); } catch (e1) {}
  FH.reporter.tex.needsUpdate = true;
}

/* 유리 돔 데이터 동기화 — 활성 슬롯 목록이 바뀌면 기둥을 다시 만든다 */
function fhSyncData(force) {
  if (!FH.built) return;
  fhEnsureDom();
  var list = fhActiveList();
  var sig = list.map(function (x) { return x.labIdx + ':' + x.slot.symbol + ':' + (x.slot.contract || ''); }).join('|');
  if (force || sig !== FH.sig) { FH.sig = sig; fhRebuildPillars(list); }
  fhApplyHorizon(false);
  fhDrawBoard();
  fhDrawLedgerBoard();
  fhDrawReporterBoard();
  fhBarSync();
}

/* 데이터 새로 읽기 — lab_research.json + positions.json (최신 종목·보유 변화를 즉시 반영) */
function fhReload(force) {
  if (fhLocked()) return Promise.resolve(null);
  if (!FH.built) return Promise.resolve(null);
  if (FH.reloadPromise) return FH.reloadPromise;
  var tasks = [];
  var stale = !LAB.data || !FH.dataAt || (Date.now() - FH.dataAt > 4 * 60 * 1000);
  /* ⚠️ (?v=149) labLoadData 가 지금 받아 오는 중이면 그 결과(labApplyData→fhSyncData)를 기다린다 — 중복 fetch 금지 */
  if (LAB.loading) stale = false;
  if ((force || stale) && window.fetch && location.protocol !== 'file:') {
    tasks.push(fetch('lab_research.json?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) { FH.dataAt = Date.now(); labApplyData(d, 'file'); return d; })
      .catch(function () { return null; }));
  }
  try { tasks.push(labLoadPositions(true)); } catch (e) {}
  FH.reloadPromise = Promise.all(tasks).then(function (res) {
    FH.reloadPromise = null;
    if (!fhLocked() && FH.built) { try { fhSyncData(false); } catch (e2) {} }
    return res;
  });
  return FH.reloadPromise;
}

/* 전광판·라벨 다시 그리기(폰 GPU 캔버스 복구용) — (?v=138) 돔 바닥·밤하늘·별 텍스처도 다시 올린다 */
function fhRefreshTextures() {
  if (!FH.built) return;
  try { fhApplyHorizon(false); } catch (e1) {}
  try { fhDrawBoard(); } catch (e2) {}
  try { fhDrawLedgerBoard(); } catch (e3) {}
  try { fhDrawReporterBoard(); } catch (e3b) {}
  if (FH.board && FH.board.tex) FH.board.tex.needsUpdate = true;
  if (FH.ledgerBoard && FH.ledgerBoard.tex) FH.ledgerBoard.tex.needsUpdate = true;
  if (FH.reporter && FH.reporter.tex) FH.reporter.tex.needsUpdate = true;
  try { if (FH.floorTex) FH.floorTex.needsUpdate = true; } catch (e4) {}
  try { if (FH.skyTex) FH.skyTex.needsUpdate = true; } catch (e5) {}
  try { if (FH._dot) FH._dot.needsUpdate = true; } catch (e6) {}
  try { if (FH.skyDome && FH.skyDome.material) FH.skyDome.material.needsUpdate = true; } catch (e7) {}
  try { if (FH.stars && FH.stars.material) FH.stars.material.needsUpdate = true; } catch (e8) {}
}

/* ══════════════════════════════════════════════════════════════
   ⏳ 타임슬라이더 · 시간 터널 워프 · 입장/퇴장
   ══════════════════════════════════════════════════════════════ */
function fhBarSync() {
  var show = false;
  try { show = FH.inside && state.floor === 3 && !fhLocked(); } catch (e) { show = false; }
  if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('fh-inside', show);
  if (FH.domBar) {
    FH.domBar.setAttribute('aria-hidden', show ? 'false' : 'true');
    var bs = FH.domBar.querySelectorAll('[data-fhh]');
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].getAttribute('data-fhh') === FH.horizon);
  }
}
function fhHudSync() {
  var b = (typeof document !== 'undefined') ? document.getElementById('btn-fh') : null;
  if (!b) return false;
  var show = false;
  try { show = (state.floor === 3) && !fhLocked(); } catch (e) { show = false; }
  b.style.display = show ? 'flex' : 'none';
  b.setAttribute('aria-hidden', show ? 'false' : 'true');
  if (show) {
    var lbl = FH.inside ? '연구실' : '미래관';
    if (b.getAttribute('data-lbl') !== lbl) {
      b.setAttribute('data-lbl', lbl);
      b.innerHTML = '<span class="ico">' + (FH.inside ? '🔬' : '🔮') + '</span>' + lbl;
    }
  }
  return show;
}
function fhToggle() {
  if (fhLocked()) { fhLockPrompt(); return false; }
  if (FH.inside) return fhExit();
  return fhEnter();
}
function fhEnter() {
  if (fhLocked()) { fhLockPrompt(); return false; }
  if (state.floor !== 3) {
    if (setFloor(3) === false) return false;
  }
  fhEnsureDom();
  if (FH.inside) return true;
  return fhWarp('in');
}
function fhExit() {
  if (fhLocked()) { fhLockPrompt(); return false; }
  if (!FH.inside) return false;
  return fhWarp('out');
}
function fhSetHorizon(h) {
  if (fhLocked()) { fhLockPrompt(); return false; }
  if (state.floor !== 3) { toast('🔮 3F 유리 돔 미래관에서 바꿀 수 있습니다', 2200); return false; }
  if (h !== '1주' && h !== '1개월' && h !== '3개월') h = '1개월';
  FH.horizon = h;
  try { fhRepVoiceStop(); } catch (e0) {}
  fhApplyHorizon(true);
  fhDrawBoard();
  fhDrawReporterBoard();
  fhBarSync();
  var m = $('fhModal');
  if (m && !m.classList.contains('hidden')) {
    if (FH.modalMode === 'slot') fhRenderSlotModal(FH.modalSlot);
    else if (FH.modalMode === 'board') fhRenderBoardModal();
    else if (FH.modalMode === 'reporter') fhRenderReporterModal(FH.repSlot);
  }
  toast('⏳ ' + h + ' 앞 시장으로 전환 — 기둥·전광판 갱신', 2000);
  return true;
}
/* 1.35초 시간 터널 — 워프 중에는 본 애니메이션 루프가 fhWarpFrame 을 먼저 부른다 */
function fhWarp(dir) {
  if (fhLocked()) { fhLockPrompt(); return false; }
  if (FH.warp) return false;
  if (dir === 'in') {
    if (state.floor !== 3) { if (setFloor(3) === false) return false; }
  } else if (dir !== 'out') return false;
  fhEnsureDom();
  FH.warp = { dir: dir, t: 0, dur: 1.35, switched: false };
  if (FH.domWarp) { FH.domWarp.classList.add('on'); FH.domWarp.classList.remove('out'); }
  try { if (typeof spbWhoosh === 'function') spbWhoosh(); } catch (e) {}
  return true;
}
function fhFlash(u) {
  var v = 0;
  if (u < 0.14) v = u / 0.14 * 0.92;
  else if (u < 0.40) v = 0.92 * (1 - (u - 0.14) / 0.26);
  else if (u < 0.72) v = 0;
  else if (u < 0.84) v = (u - 0.72) / 0.12;
  else v = 1 - (u - 0.84) / 0.16 * 0.55;
  return Math.max(0, Math.min(1, v));
}
function fhLand(dir) {
  if (fhLocked()) return false;
  var p = state.avatar && state.avatar.position;
  if (!p) return false;
  if (dir === 'in') {
    FH.inside = true;
    /* (?v=138) 입구 원호에서 3.6m 안쪽 · 중심 반대(돔 안쪽·전광판)를 본다 */
    p.set(FH.ENTER_X, state.floorY, FH.ENTER_Z);
    state.yaw = FH.ENTER_YAW; state.pitch = 0.05;
    toast('🔮 유리 돔 미래관 — ' + FH.horizon + ' 앞 시장', 2600);
  } else {
    FH.inside = false;
    p.set(FH.LAB_RETURN_X, state.floorY, FH_DOOR.zc);
    state.yaw = 0; state.pitch = 0.06;
    toast('🔬 3F 변곡 연구실로 돌아왔습니다', 2200);
  }
  state.vel.set(0, 0, 0);
  if (state.camPos) state.camPos.set(p.x, state.floorY + 2.2, p.z);
  try { updateCamera(1); } catch (e) {}
  fhHudSync(); fhBarSync();
  try { fhApplyHorizon(false); fhDrawBoard(); fhDrawLedgerBoard(); fhDrawReporterBoard(); } catch (e2) {}
  return true;
}
function fhWarpFrame(dt) {
  var W = FH.warp;
  if (!W) return false;
  FH.warpFrames = (FH.warpFrames || 0) + 1;
  W.t += dt;
  var t = W.t, dur = W.dur, k = Math.min(1, t / dur);
  if (!W.switched && t >= dur * 0.72) { W.switched = true; fhLand(W.dir); }
  var cam = state.camera;
  if (cam) {
    var base = (state.baseFov || 58) / (state.zoom || 1);
    var fov = base + 22 * Math.sin(Math.PI * Math.min(1, k * 1.25)) - 10 * k;
    if (t > dur * 0.72) fov = base + (t / dur - 0.72) * 38;
    cam.fov = Math.max(base - 10, Math.min(base + 36, fov));
    cam.updateProjectionMatrix();
  }
  var fl = ($('fhWarpFlash'));
  if (fl) fl.style.opacity = fhFlash(k).toFixed(3);
  /* 렌더는 전환 순간 두 번만 — 터널 링·광선·플래시는 CSS 합성 레이어가 그린다.
     (매 프레임 전체 씬을 다시 그리면 폰 GPU·소프트웨어 렌더러에서 1.35초가 훨씬 길어짐) */
  if (state.renderer && state.scene && state.camera) {
    if (!W.r0) { W.r0 = true; state.renderer.render(state.scene, state.camera); }
    else if (W.switched && !W.r1) { W.r1 = true; state.renderer.render(state.scene, state.camera); }
  }
  if (t >= dur) {
    FH.warp = null;
    if (cam) {
      cam.fov = (state.baseFov || 58) / (state.zoom || 1);
      cam.updateProjectionMatrix();
      try { updateCamera(1); } catch (e) {}
    }
    if (FH.domWarp) FH.domWarp.classList.remove('on');
    if (fl) fl.style.opacity = '0';
    fhHudSync(); fhBarSync();
    return false;
  }
  return true;
}
function fhResetOnLeave() {
  if (FH.warp) {
    FH.warp = null;
    if (FH.domWarp) FH.domWarp.classList.remove('on');
    var fl = $('fhWarpFlash'); if (fl) fl.style.opacity = '0';
    try { if (state.camera) { state.camera.fov = (state.baseFov || 58) / (state.zoom || 1); state.camera.updateProjectionMatrix(); } } catch (e) {}
  }
  FH.inside = false;
  try { if (document.body) document.body.classList.remove('fh-inside'); } catch (e2) {}
  var m = $('fhModal'); if (m && !m.classList.contains('hidden')) fhCloseModal();
  fhHudSync(); fhBarSync();
}
/* 문 앞 안내 — 연구실 쪽 시간 터널 문 가까이 */
function fhPortalNear(x, z) {
  if (state.floor !== 3 || FH.inside) return false;
  return (x < -6.6 && x > -10.8 && z > FH_DOOR.z0 - 0.6 && z < FH_DOOR.z1 + 0.6);
}

/* ══════════════════════════════════════════════════════════════
   🎯 근접 · 터치 판정 — 기둥 라벨·전광판·적중 기록판(2D 사각형)
   ══════════════════════════════════════════════════════════════ */
function fhNearest(x, z) {
  if (state.floor !== 3 || !FH.built || fhLocked()) return null;
  var cam = state.camera;
  if (!cam) return null;
  var view = null, viewScore = 9.5, near = null, nd = 5.0;   /* (?v=138) 넓어진 돔 — 근접 2.6→5.0m */
  for (var i = 0; i < FH.pillars.length; i++) {
    var p = FH.pillars[i];
    var d = Math.hypot(x - p.px, z - p.pz);
    if (d < nd) { nd = d; near = p.labIdx; }
    if (d > 14) continue;                                      /* (?v=138) 기둥 6.5→14m */
    var s = labScreenPos(p.label.position.x, p.label.position.y, p.label.position.z);
    if (!s || !s.front) continue;
    if (Math.abs(s.x) > 1.25 || Math.abs(s.y) > 1.25) continue;
    var sc = s.r + 0.02 * d;
    if (sc < viewScore) { viewScore = sc; view = p.labIdx; }
  }
  if (view != null) {
    /* (?v=143) 📰 미래 시나리오 리포터 전광판을 정면으로 보고 있으면 그쪽이 우선 */
    var rs0 = labScreenPos(FH.reporter.x, FH.reporter.y, FH.reporter.z);
    if (rs0 && rs0.front && rs0.vis && rs0.r < 0.62 && rs0.r + 0.10 < viewScore) return { kind: 'fh-reporter' };
    /* 적중 기록판을 정면으로 보고 있으면 그쪽이 우선 */
    var ls = labScreenPos(FH.ledgerBoard.x, FH.ledgerBoard.y, FH.ledgerBoard.z);
    if (ls && ls.front && ls.vis && ls.r < 0.55 && ls.r + 0.12 < viewScore) return { kind: 'fh-ledger' };
    return { kind: 'fh', slot: view };
  }
  var camP = state.camera.position;
  /* (?v=143) 📰 리포터 전광판 */
  var rs1 = labScreenPos(FH.reporter.x, FH.reporter.y, FH.reporter.z);
  var rdist1 = Math.hypot(camP.x - FH.reporter.x, camP.z - FH.reporter.z);
  if (rs1 && rs1.front && rs1.vis && rdist1 < 38 && rs1.r < 0.62) return { kind: 'fh-reporter' };
  var bs = labScreenPos(FH.board.x, FH.board.y, FH.board.z);
  var bdist = Math.hypot(camP.x - FH.board.x, camP.z - FH.board.z);
  if (bs && bs.front && bs.vis && bdist < 42 && bs.r < 0.58) return { kind: 'fh-board' };
  var l2 = labScreenPos(FH.ledgerBoard.x, FH.ledgerBoard.y, FH.ledgerBoard.z);
  var ldist = Math.hypot(camP.x - FH.ledgerBoard.x, camP.z - FH.ledgerBoard.z);
  if (l2 && l2.front && l2.vis && ldist < 42 && l2.r < 0.55) return { kind: 'fh-ledger' };
  if (Math.hypot(x - FH.reporter.x, z - FH.reporter.z) < 4.8) return { kind: 'fh-reporter' };
  if (near != null) return { kind: 'fh', slot: near };
  return null;
}
function fhPick2D(clientX, clientY, rect) {
  if (state.floor !== 3 || !FH.built || fhLocked()) return null;
  var cam = state.camera;
  if (!cam || typeof THREE === 'undefined') return null;
  if (!rect) {
    var cv = state.renderer && state.renderer.domElement;
    if (!cv) return null;
    rect = cv.getBoundingClientRect();
  }
  if (!rect.width || !rect.height) return null;
  var best = null, bestD = Infinity;
  var q = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }];
  var P = new THREE.Vector3();
  for (var i = 0; i < FH.pillars.length; i++) {
    var p = FH.pillars[i];
    if (labQuadProject(p.label, 0.5, 0.5, rect, q) && labPointInQuad(clientX, clientY, q)) {
      p.label.getWorldPosition(P);
      var d = cam.position.distanceTo(P);
      if (d < bestD) { bestD = d; best = { kind: 'fh', slot: p.labIdx, dist: d }; }
    }
  }
  if (FH.board.mesh && labQuadProject(FH.board.mesh, FH.board.w / 2, FH.board.h / 2, rect, q) &&
      labPointInQuad(clientX, clientY, q)) {
    FH.board.mesh.getWorldPosition(P);
    var db = cam.position.distanceTo(P);
    if (db < bestD) { bestD = db; best = { kind: 'fh-board', dist: db }; }
  }
  if (FH.ledgerBoard.mesh && labQuadProject(FH.ledgerBoard.mesh, FH.ledgerBoard.w / 2, FH.ledgerBoard.h / 2, rect, q) &&
      labPointInQuad(clientX, clientY, q)) {
    FH.ledgerBoard.mesh.getWorldPosition(P);
    var dl = cam.position.distanceTo(P);
    if (dl < bestD) { bestD = dl; best = { kind: 'fh-ledger', dist: dl }; }
  }
  /* (?v=143) 📰 미래 시나리오 리포터 전광판 */
  if (FH.reporter.mesh && labQuadProject(FH.reporter.mesh, FH.reporter.w / 2, FH.reporter.h / 2, rect, q) &&
      labPointInQuad(clientX, clientY, q)) {
    FH.reporter.mesh.getWorldPosition(P);
    var dr = cam.position.distanceTo(P);
    if (dr < bestD) { bestD = dr; best = { kind: 'fh-reporter', dist: dr }; }
  }
  return best;
}
function fhTrySlot(idx, silent) {
  if (fhLocked()) { fhLockPrompt(); return false; }
  if (state.floor !== 3) return false;
  var p = null;
  for (var i = 0; i < FH.pillars.length; i++) if (FH.pillars[i].labIdx === idx) p = FH.pillars[i];
  if (!p) return false;
  if (state.avatar && !FH.inside) {
    if (!silent) toast('🔮 유리 돔 미래관 안으로 들어가 가까이서 눌러 주세요', 2400);
    return false;
  }
  /* 유리 돔 안에서는 어느 기둥이든 보이는 대로 눌러 미래 브리핑을 연다(거리 제한 없음) */
  return fhOpenSlot(idx);
}

/* ══════════════════════════════════════════════════════════════
   🪟 미래 브리핑 모달 (기둥 상세) · 종합 기록 모달 (전광판/적중판)
   ══════════════════════════════════════════════════════════════ */
function fhCloseModal() {
  try { fhRepVoiceStop(); } catch (e0) {}
  var m = $('fhModal'); if (m) hideOverlay('fhModal');
  FH.modalMode = ''; FH.modalSlot = -1;
}
function fhRenderSlotModal(idx) {
  var slots = (LAB.data && LAB.data.slots) || [];
  var s = slots[idx];
  var title = $('fh-title'), sub = $('fh-sub'), body = $('fh-body');
  if (!s || !body) return;
  var meta = (LAB.data && LAB.data.meta) || {};
  if (title) title.textContent = (s.name || s.symbol || '') + ' 미래 브리핑';
  if (sub) sub.textContent = 'lab_research.json ' + (meta.generated_label || '') + ' · ' + FH.horizon + ' 기준 (누른 기간은 타임슬라이더와 함께 바뀝니다)';
  var pos = null; try { pos = labPositionOf(s); } catch (e) {}
  var posHeld = pos ? fhPosIsHeld(pos) : false;   /* (?v=139) 실보유 vs 추세 추적 */
  var t = fhTrend(s, FH.horizon), chg = fhChgOf(s, FH.horizon);
  var up = chg != null && chg >= 0;
  var FAM = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  var h = '';
  h += '<div class="lab-card fh-card fh-top">' +
    '<div class="fh-row"><b>' + labEsc(s.name || '') + '</b><span class="fh-sym">' + labEsc((s.contract || '') + ' · ' + (s.symbol || '')) + '</span>' +
    (pos ? (posHeld ? '<span class="fh-held">💼 보유 중</span>' : '<span class="fh-watch">📈 추세 추적</span>') : '<span class="fh-watch">관찰 종목</span>') +
    /* ⚠️ (?v=140) 실보유 + 🟡 주의/🟠 경계 이상일 때만 작은 경고 배지 */
    (posHeld && pos ? labHzPosBadgeHtml(pos) : '') + '</div>' +
    '<p class="fh-px">지금 <b>' + labEsc(s.price_fmt || '—') + '</b> ' + labEsc(s.unit || '') +
      (s.verdict ? ' · 판정 ' + labEsc((s.verdict.emoji || '') + ' ' + (s.verdict.label || '')) : '') + '</p>';
  if (pos) {
    if (posHeld) {
      var prt = +pos.return_pct, pp = +pos.pnl_usd;
      h += '<p class="fh-heldline">진입 ' + labEsc(labPriceTxt(pos.entry_price, s.decimals)) + ' → 현재 ' + labEsc(labPriceTxt(pos.price, s.decimals)) +
        ' · 수익률 <b class="' + (prt >= 0 ? 'up' : 'down') + '">' + (prt >= 0 ? '+' : '−') + Math.abs(prt).toFixed(2) + '%</b>' +
        ' · 1계약 <b>' + labUsd(pp) + '</b></p>';
    } else {
      /* 종료된 종목 — 옛 진입 손익을 보여 주지 않고 현재가 기준 추세 추적임을 알린다 */
      h += '<p class="fh-heldline">진입 기록 ' + labEsc(labPriceTxt(pos.entry_price, s.decimals)) + ' → 현재 ' + labEsc(labPriceTxt(pos.price, s.decimals)) +
        ' <span class="fh-dim">· 종료(실보유 아님) — 앞으로의 예상 증감은 현재가 기준으로 계산합니다</span></p>';
    }
  }
  h += '</div>';
  /* 선택 기간 큰 카드 */
  if (t) {
    h += '<div class="lab-card fh-card fh-now">' +
      '<div class="fh-now-h"><span>⏳ ' + FH.horizon + ' 앞 예상</span><b class="' + (up ? 'up' : 'down') + '">' + fhFmtPct(chg) + '</b></div>' +
      '<div class="fh-now-grid">' +
        '<div><em>종가 하위 10%</em><b>' + labEsc(t.p10_fmt || '—') + '</b></div>' +
        '<div><em>종가 중앙값 50%</em><b>' + labEsc(t.p50_fmt || '—') + '</b></div>' +
        '<div><em>종가 상위 10%</em><b>' + labEsc(t.p90_fmt || '—') + '</b></div>' +
      '</div>' +
      '<div class="fh-prob2"><span>▲ 상승 확률 <b>' + Math.round(+t.up_pct || 0) + '%</b></span><span>▼ 하락 확률 <b>' + Math.round(+t.down_pct || 0) + '%</b></span></div>' +
      '<p class="fh-note">종가 기준 = 기간 말 <b>종가</b> 예상 범위입니다 — 장중에 그 가격을 터치할 확률이 아닙니다.</p>' +
      '<p class="fh-note">' + labEsc(fhNoteTxt(t.note || '')) + '</p>' +
    '</div>';
  } else {
    h += '<div class="lab-card fh-card"><p class="fh-note">' + FH.horizon + ' 추세 예측 값이 아직 없습니다.</p></div>';
  }
  /* 3기간 비교 — 누르면 그 기간으로 전환 */
  h += '<div class="fh-h3">';
  ['1주', '1개월', '3개월'].forEach(function (hh) {
    var x = fhTrend(s, hh), cg = fhChgOf(s, hh);
    var on = (hh === FH.horizon);
    var cu = cg != null && cg >= 0;
    var ac = cg == null ? '#7b93a3' : (cu ? '#5df0a6' : '#ff9c7a');
    h += '<button type="button" class="fh-hcard' + (on ? ' on' : '') + '" data-fhh="' + hh + '" style="border-color:' + ac + (on ? ';background:rgba(80,120,220,.18)' : '') + '">' +
      '<span class="fh-hc-t">' + hh + '</span>' +
      '<b style="color:' + ac + '">' + (cg == null ? '—' : fhFmtPct(cg)) + '</b>' +
      '<span class="fh-hc-p">' + (x ? (x.p50_fmt || '—') : '—') + '</span>' +
      '<span class="fh-hc-d">' + (x ? ('▲' + Math.round(+x.up_pct || 0) + '% ▼' + Math.round(+x.down_pct || 0) + '%') : '') + '</span>' +
    '</button>';
  });
  h += '</div>';
  /* 반대 변곡 확률 */
  var fi = s.future_inflection || {};
  if (fi && fi.prob) {
    var pb = fi.prob;
    h += '<div class="lab-card fh-card fh-fi">' +
      '<div class="fh-row"><b>🔮 예상 반대 변곡 창</b><span class="fh-sym">' + labEsc(fi.direction_label || '') + ' · D+' + labEsc(fi.elapsed != null ? fi.elapsed : '—') + '</span></div>' +
      '<div class="fh-fi3">' +
        '<div><em>D+10</em><b>' + Math.round((+pb['10'] || 0) * 100) + '%</b></div>' +
        '<div><em>D+20</em><b>' + Math.round((+pb['20'] || 0) * 100) + '%</b></div>' +
        '<div><em>D+30</em><b>' + Math.round((+pb['30'] || 0) * 100) + '%</b></div>' +
      '</div>' +
      '<p class="fh-note">' + labEsc(fi.note || '확률은 참고용 · 진입/청산 신호 아님') + '</p>' +
      /* ⚠️ (?v=140) 후보 2 위험도 지표(10일 내 반대변곡 위험률) */
      (fi.hazard_10d && fi.hazard_10d.prob_pct != null ? labHzCardBlockHtml(fi) : '') +
    '</div>';
  }
  /* (?v=139) 보유·추세 추적 시 선택 기간 예상 손익 — 실보유는 진입가 기준, 추세 추적은 현재가 기준 */
  if (pos) {
    var rows = fhPnlRows(FH.horizon);
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].pos === pos || (rows[i].pos && pos && rows[i].pos.id === pos.id)) {
        var r = rows[i];
        if (r.ok) {
          if (r.held) {
            h += '<div class="lab-card fh-card fh-mypnl"><div class="fh-row"><b>💼 내 보유 · ' + FH.horizon + ' 예상 손익</b><span class="fh-sym">진입가 기준 · 1계약</span></div>' +
              '<p class="fh-heldline">현재 ' + labUsd(r.curPnl) + ' → <b class="' + (r.pnl50 >= 0 ? 'up' : 'down') + '">' + labUsd(r.pnl50) + '</b>' +
              ' <span class="fh-dim">(' + fhFmtPrice(r.p50, r.dec) + ' 기준 · 범위 ' + labUsd(r.pnl10) + ' ~ ' + labUsd(r.pnl90) + ')</span></p>' +
              '<p class="fh-heldline"><span class="fh-dim">현재가 대비 앞으로의 증감 </span><b class="' + (r.fwd50 >= 0 ? 'up' : 'down') + '">' + labUsd(r.fwd50) + '</b> <span class="fh-dim">(' + fhFmtPct(r.fwdPct) + ' · 현재가 ' + fhFmtPrice(r.curPrice, r.dec) + ' 기준)</span></p></div>';
          } else {
            h += '<div class="lab-card fh-card fh-mypnl"><div class="fh-row"><b>📈 추세 추적 · ' + FH.horizon + ' 예상 증감</b><span class="fh-sym">현재가 기준 · 1계약</span></div>' +
              '<p class="fh-heldline">현재가 ' + fhFmtPrice(r.curPrice, r.dec) + ' → <b class="' + (r.pnl50 >= 0 ? 'up' : 'down') + '">' + labUsd(r.pnl50) + '</b>' +
              ' <span class="fh-dim">(' + fhFmtPct(r.fwdPct) + ' · ' + fhFmtPrice(r.p50, r.dec) + ' 기준 · 범위 ' + labUsd(r.pnl10) + ' ~ ' + labUsd(r.pnl90) + ')</span></p></div>';
          }
        }
        break;
      }
    }
  }
  h += '<div class="fh-actions"><button type="button" class="fh-act" data-fh-rep-open="1">📰 이 종목 미래 시나리오 리포터로 듣기</button></div>';
  h += '<div class="fh-actions"><button type="button" class="fh-act" data-fh-board="1">💎 보유 종목 예상 손익 · 🎯 적중 기록판 크게 보기</button></div>';
  h += '<p class="lab-src">' + labEsc(meta.disclaimer || '') + '</p>';
  body.innerHTML = h;
  var b = $('fh-body'); if (b) b.scrollTop = 0;
  FH.modalMode = 'slot'; FH.modalSlot = idx;
}
function fhOpenSlot(idx) {
  if (fhLocked()) { fhLockPrompt(); return false; }
  if (state.floor !== 3) { toast('🔮 3F 유리 돔 미래관에서 열람할 수 있습니다', 2200); return false; }
  var slots = (LAB.data && LAB.data.slots) || [];
  if (!slots[idx]) { toast('미래 데이터를 불러오는 중입니다…', 2000); fhReload(false); return false; }
  fhEnsureDom();
  fhRenderSlotModal(idx);
  showOverlay('fhModal');
  return true;
}
function fhRenderBoardModal() {
  var title = $('fh-title'), sub = $('fh-sub'), body = $('fh-body');
  if (!body) return;
  if (title) title.textContent = '💎 실보유·추세 추적 예상 손익 · 🎯 미래 예측 적중 기록';
  if (sub) sub.textContent = '3F 유리 돔 미래관 전광판 상세 · 💼 실보유 = 진입가 기준 · 📈 추세 추적 = 현재가 기준';
  var rows = fhPnlRows(FH.horizon);
  var meta = (LAB.data && LAB.data.meta) || {};
  var sum = (LAB.data && LAB.data.summary) || {};
  var pl = (LAB.data && LAB.data.prediction_ledger) || null;
  var h = '';
  /* ── (?v=139) 실보유·추세 추적 표 (3기간 한눈에) — 기준을 섞지 않고 따로 합산한다 ── */
  var heldRows = rows.filter(function (r) { return r.held; });
  var trkRows = rows.filter(function (r) { return !r.held; });
  h += '<div class="lab-card fh-card"><div class="fh-row"><b>💎 실보유 ' + heldRows.length + ' · 추세 추적 ' + trkRows.length + ' 예상 손익</b><span class="fh-sym">1주 / 1개월 / 3개월 · 1계약</span></div>';
  h += '<p class="fh-note" style="margin:2px 0 4px">💼 <b>실보유</b> = 진입가 기준 총 예상 손익(아래 줄: 현재가 대비 증감) · 📈 <b>추세 추적</b> = 현재가 기준 앞으로의 예상 증감(아래 줄: 예상 등락률)</p>';
  h += '<div class="fh-tbl"><div class="fh-tr fh-th"><span>종목</span><span>현재</span><span>1주</span><span>1개월</span><span>3개월</span></div>';
  var totH = { cur: 0, '1주': 0, '1개월': 0, '3개월': 0 }, okH = { '1주': 0, '1개월': 0, '3개월': 0 };
  var totT = { '1주': 0, '1개월': 0, '3개월': 0 }, okT = { '1주': 0, '1개월': 0, '3개월': 0 };
  var fhBoardRow = function (r) {
    var cellsMain = '', cellsSub = '';
    ['1주', '1개월', '3개월'].forEach(function (hh) {
      var rr = (hh === FH.horizon) ? r : (fhPnlRows(hh).filter(function (x) { return x.pos && r.pos && x.pos.id === r.pos.id; })[0] || {});
      if (rr && rr.ok) {
        if (r.held) { totH[hh] += rr.pnl50; okH[hh]++; } else { totT[hh] += rr.pnl50; okT[hh]++; }
        cellsMain += '<span class="' + (rr.pnl50 >= 0 ? 'up' : 'down') + (hh === FH.horizon ? ' on' : '') + '">' + labUsd(rr.pnl50) + '</span>';
        if (r.held) cellsSub += '<span class="' + (rr.fwd50 >= 0 ? 'up' : 'down') + '">' + labUsd(rr.fwd50) + '</span>';
        else cellsSub += '<span class="' + (rr.fwdPct >= 0 ? 'up' : 'down') + '">' + fhFmtPct(rr.fwdPct) + '</span>';
      } else { cellsMain += '<span>—</span>'; cellsSub += '<span>—</span>'; }
    });
    var curMain, curSub;
    if (r.held) {
      if (r.curPnl != null) { totH.cur += r.curPnl; curMain = '<span class="' + (r.curPnl >= 0 ? 'up' : 'down') + '">' + labUsd(r.curPnl) + '</span>'; }
      else curMain = '<span>—</span>';
      curSub = '<span>' + (r.curPrice != null ? fhFmtPrice(r.curPrice, r.dec) : '—') + '</span>';
    } else {
      curMain = '<span>' + (r.curPrice != null ? fhFmtPrice(r.curPrice, r.dec) : '—') + '</span>';
      curSub = '<span>현재가</span>';
    }
    var tag = r.held ? '💼 실보유 · 진입가 기준' : '📈 추세 추적 · 현재가 기준';
    var subLabel = r.held ? '↳ 현재가 대비' : '↳ 예상 등락률';
    return '<div class="fh-tr fh-main fh-has-sub"><span><b>' + labEsc(r.pos.name || r.pos.id) + '</b><em>' + (r.side === 'sell' ? '매도' : '매수') + ' · ' + labEsc(String(r.pos.contract || '')) + '</em>' + (r.held ? labHzPosBadgeHtml(r.pos) : '') + '<i class="fh-tag ' + (r.held ? 'held' : 'trk') + '">' + tag + '</i></span>' + curMain + cellsMain + '</div>' +
      '<div class="fh-tr fh-sub"><span>' + subLabel + '</span>' + curSub + cellsSub + '</div>';
  };
  if (heldRows.length) {
    h += '<div class="fh-tr fh-grp held">💼 실보유 — 진입가 기준 총 예상 손익</div>';
    heldRows.forEach(function (r) { h += fhBoardRow(r); });
  }
  if (trkRows.length) {
    h += '<div class="fh-tr fh-grp trk">📈 추세 추적 — 현재가 기준 앞으로의 예상 증감</div>';
    trkRows.forEach(function (r) { h += fhBoardRow(r); });
  }
  if (heldRows.length) h += '<div class="fh-tr fh-tf"><span><b>💼 실보유 합계</b></span><span class="' + (totH.cur >= 0 ? 'up' : 'down') + '">' + labUsd(totH.cur) + '</span>' +
    ['1주', '1개월', '3개월'].map(function (hh) { return '<span class="' + (totH[hh] >= 0 ? 'up' : 'down') + (hh === FH.horizon ? ' on' : '') + '">' + (okH[hh] ? labUsd(totH[hh]) : '—') + '</span>'; }).join('') + '</div>';
  if (trkRows.length) h += '<div class="fh-tr fh-tf"><span><b>📈 추세 합계</b></span><span>—</span>' +
    ['1주', '1개월', '3개월'].map(function (hh) { return '<span class="' + (totT[hh] >= 0 ? 'up' : 'down') + (hh === FH.horizon ? ' on' : '') + '">' + (okT[hh] ? labUsd(totT[hh]) : '—') + '</span>'; }).join('') + '</div>';
  h += '</div><p class="fh-note">💼 실보유 합계 = 진입가 기준 총 예상 손익 · 📈 추세 추적 합계 = 현재가 기준 앞으로의 예상 증감 · 현재가에 lab_research.json 추세 분포(P50/P10/P90)를 적용한 참고값입니다 · 투자 권유 아님(원금 손실 가능).</p></div>';

  /* ── 미래 예측 적중 기록판 ── */
  h += '<div class="lab-card fh-card fh-ledger"><div class="fh-row"><b>🎯 미래 예측 적중 기록판</b><span class="fh-sym">' +
    (pl ? labEsc((pl.model || 'fip-v1.0') + ' · ' + (pl.updated_at || '')) : '원장 불러오는 중') + '</span></div>';
  if (!pl) {
    h += '<p class="fh-note">예측 원장(prediction_ledger)이 아직 없습니다 — lab_research.json 을 다시 읽습니다.</p>';
  } else {
    var ct = pl.counts || {}, st = pl.stats || {};
    h += '<div class="fh-chips">' +
      '<span class="c1">봉인 <b>' + (ct.total != null ? ct.total : (st.sealed || 0)) + '</b></span>' +
      '<span class="c2">채점 <b>' + (ct.graded != null ? ct.graded : (st.graded || 0)) + '</b></span>' +
      '<span class="c3">✅ 적중 <b>' + (ct.hit || 0) + '</b></span>' +
      '<span class="c4">❌ 빗나감 <b>' + (ct.miss || 0) + '</b></span>' +
      '<span class="c5">⏳ 대기 <b>' + (ct.pending || 0) + '</b></span></div>';
    h += '<p class="fh-note">✅ 적중 = 반전이 예측 창(D+10/20/30) 안에 확인 · ❌ 빗나감 = 창 안에 반전 없음 · ⏳ 대기 = 채점 전. ' +
      '예측 구간(p10~p90) 안에 실제 반전이 들었는지는 ' + (ct.window_hit != null ? ct.window_hit : (st.hit || 0)) + '/' + (ct.graded != null ? ct.graded : (st.graded || 0)) + '건입니다.</p>';
    /* future_forecast 사후 검증 요약 */
    var avg = sum.avg_hit || {};
    var ac1 = (sum.accuracy || {})['1주'] || {};
    h += '<div class="fh-verif"><b>📈 사후 검증 적중률</b>' +
      '<div>추세 예측 Walk-Forward 평균 — 1주 <b>' + (avg['1주'] != null ? avg['1주'] + '%' : '—') + '</b> · 1개월 <b>' + (avg['1개월'] != null ? avg['1개월'] + '%' : '—') + '</b> · 3개월 <b>' + (avg['3개월'] != null ? avg['3개월'] + '%' : '—') + '</b></div>' +
      '<div>실전 성적표(실전 손절 기준 · 1주) — 기대값 <b>' + (ac1.expectancy_r != null ? ac1.expectancy_r + 'R' : '—') + '</b> · 승률 <b>' + (ac1.practical_win_rate != null ? ac1.practical_win_rate + '%' : '—') +
        '</b> (' + (ac1.wins || 0) + '승 ' + (ac1.losses || 0) + '패 · 대기 ' + (ac1.pending || 0) + ')</div></div>';
    /* 최근 기록 목록 */
    var rec = pl.recent || [];
    h += '<div class="fh-led-list">';
    rec.forEach(function (r) {
      var col = r.outcome === 'hit' ? 'hit' : (r.outcome === 'miss' ? 'miss' : 'pend');
      var w10 = r.windows && r.windows['10'] ? (r.windows['10'].result === 'hit' ? '✅' : (r.windows['10'].result === 'miss' ? '❌' : '⏳')) : '⏳';
      var w20 = r.windows && r.windows['20'] ? (r.windows['20'].result === 'hit' ? '✅' : (r.windows['20'].result === 'miss' ? '❌' : '⏳')) : '⏳';
      var w30 = r.windows && r.windows['30'] ? (r.windows['30'].result === 'hit' ? '✅' : (r.windows['30'].result === 'miss' ? '❌' : '⏳')) : '⏳';
      var detail = '';
      if (r.outcome === 'hit') {
        detail = (r.inflection && r.inflection.T != null ? 'D+' + r.inflection.T + ' 반전 확인(' + fhShortDate(r.inflection.peak_date) + (r.inflection.confirm_date ? ' → 확인 ' + fhShortDate(r.inflection.confirm_date) : '') + ')' : 'D+10/20/30 안 반전 확인') +
          (r.window_hit === false && r.error_codes && r.error_codes.length ? ' · 구간 벗어남 ' + r.error_codes.join(',') : (r.window_hit === true ? ' · 예측 구간 안' : ''));
      } else if (r.outcome === 'miss') {
        detail = '예측 창 안에 반전이 확인되지 않음' + (r.error_codes && r.error_codes.length ? ' · ' + r.error_codes.join(',') : '');
      } else {
        detail = (r.direction_label || '') + ' · ' + (r.kind === 'position' ? '보유 기준' : '관찰') + ' · D+' + (r.elapsed != null ? r.elapsed : '—');
      }
      h += '<div class="fh-li ' + col + '">' +
        '<div class="fh-li-top"><span class="bd">' + fhOutcomeBadge(r.outcome) + '</span>' +
          '<b>' + labEsc(String(r.name || r.instrument || '').replace(/\s*\(.*$/, '')) + '</b>' +
          '<em>' + fhShortDate(r.sealed_at) + ' · ' + (r.side === 'sell' ? '매도' : '매수') + '</em>' +
          '<span class="win">D+10 ' + w10 + ' · D+20 ' + w20 + ' · D+30 ' + w30 + '</span></div>' +
        '<div class="fh-li-sub">' + labEsc(detail) + '</div>' +
        '<div class="fh-li-sub2">봉인 ' + labEsc(r.sealed_at || '—') + ' · ' + labEsc(r.instrument || r.symbol || '') +
          ' · D+10 ' + (r.prob && r.prob['10'] != null ? Math.round(r.prob['10'] * 100) + '%' : '—') +
          ' · D+20 ' + (r.prob && r.prob['20'] != null ? Math.round(r.prob['20'] * 100) + '%' : '—') +
          ' · D+30 ' + (r.prob && r.prob['30'] != null ? Math.round(r.prob['30'] * 100) + '%' : '—') +
          (r.window_pred && r.window_pred.p50 != null ? ' · 예상 반전 시점 중앙 D+' + r.window_pred.p50 : '') + '</div>' +
      '</div>';
    });
    if (!rec.length) h += '<p class="fh-note">원장에 아직 기록이 없습니다.</p>';
    h += '</div>';
    h += '<p class="fh-note">' + labEsc(pl.note || '') + '</p>';
  }
  h += '</div>';
  h += '<div class="fh-actions"><button type="button" class="fh-act" data-fh-rep-open="1">📰 미래 시나리오 리포터 브리핑 보기</button></div>';
  h += '<p class="lab-src">' + labEsc(meta.disclaimer || '') + '</p>';
  body.innerHTML = h;
  var b = $('fh-body'); if (b) b.scrollTop = 0;
  FH.modalMode = 'board'; FH.modalSlot = -1;
}
function fhOpenBoard() {
  if (fhLocked()) { fhLockPrompt(); return false; }
  if (state.floor !== 3) { toast('🔮 3F 유리 돔 미래관에서 열람할 수 있습니다', 2200); return false; }
  fhEnsureDom();
  fhRenderBoardModal();
  showOverlay('fhModal');
  return true;
}

/* ══════════════════════════════════════════════════════════════
   📰 (?v=143) 미래 시나리오 리포터 창 · 🔊 음성 브리핑(Web Speech API ko-KR)
   · 자동 재생 금지 — 사용자가 🔊 버튼을 누를 때만 읽고, 다시 누르면 정지한다.
   ══════════════════════════════════════════════════════════════ */
function fhRepVoiceSupported() {
  return !!(window.speechSynthesis && typeof window.SpeechSynthesisUtterance !== 'undefined');
}
function fhRepKoreanVoice() {
  try {
    if (!window.speechSynthesis) return null;
    var vs = window.speechSynthesis.getVoices() || [];
    for (var i = 0; i < vs.length; i++) {
      var l = String(vs[i].lang || '').toLowerCase();
      if (l.indexOf('ko') === 0) return vs[i];
    }
  } catch (e) {}
  return null;
}
function fhRepVoiceLabel() {
  var b = document.getElementById('fh-rep-voice');
  if (!b) return;
  var on = !!(FH.voice && FH.voice.speaking);
  b.textContent = on ? '⏹ 리포터 음성 브리핑 정지' : '🔊 리포터 음성 브리핑 듣기';
  if (on) b.classList.add('on'); else b.classList.remove('on');
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
}
function fhRepVoiceStop() {
  var V = FH.voice || (FH.voice = { speaking: false, utter: null, seq: 0, end: '', text: '', lang: 'ko-KR' });
  V.seq = (V.seq || 0) + 1;
  var was = !!V.speaking;
  V.speaking = false; V.utter = null;
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
  if (was) { try { fhRepVoiceLabel(); } catch (e2) {} }
}
function fhRepVoiceToggle() {
  var V = FH.voice || (FH.voice = { speaking: false, utter: null, seq: 0, end: '', text: '', lang: 'ko-KR' });
  if (V.speaking) { fhRepVoiceStop(); return false; }
  var b = fhRepBrief(FH.repSlot, FH.horizon);
  if (!b) { toast('리포터 대본을 만들 수 없습니다', 2200); return false; }
  if (!fhRepVoiceSupported()) { toast('이 브라우저는 음성 읽기를 지원하지 않아요', 2600); return false; }
  try {
    window.speechSynthesis.cancel();
    var seq = (V.seq || 0) + 1; V.seq = seq;
    var u = new SpeechSynthesisUtterance(b.speak);
    u.lang = 'ko-KR';
    var v = fhRepKoreanVoice(); if (v) u.voice = v;
    u.pitch = 1.02; u.rate = 1.0; u.volume = 1.0;
    var done = function (why) {
      if (V.seq !== seq) return;
      V.speaking = false; V.utter = null; V.end = String(why || 'done');
      var ws = String(V.end);
      if (ws.indexOf('error') === 0 && ws.indexOf('cancel') < 0 && ws.indexOf('interrupt') < 0) {
        try { toast('이 기기의 한국어 음성으로 읽지 못했어요 — 화면 글씨는 그대로 있습니다', 3000); } catch (e4) {}
      }
      try { fhRepVoiceLabel(); } catch (e) {}
    };
    u.onend = function () { done('end'); };
    u.onerror = function (ev) { done('error' + (ev && ev.error ? ':' + ev.error : '')); };
    V.speaking = true; V.utter = u; V.text = b.speak; V.lang = 'ko-KR'; V.end = ''; V.startedAt = Date.now();
    window.speechSynthesis.speak(u);
    fhRepVoiceLabel();
    return true;
  } catch (e) {
    V.speaking = false; V.utter = null;
    try { fhRepVoiceLabel(); } catch (e2) {}
    toast('음성 브리핑을 시작하지 못했어요', 2400);
    return false;
  }
}
function fhRepSelect(idx) {
  if (fhLocked()) { fhLockPrompt(); return false; }
  var slots = (LAB.data && LAB.data.slots) || [];
  if (!slots[idx] || slots[idx].status !== 'active') return false;
  if (FH.repSlot !== idx) { try { fhRepVoiceStop(); } catch (e0) {} }
  FH.repSlot = idx;
  try { fhDrawReporterBoard(); } catch (e1) {}
  var m = $('fhModal');
  if (m && !m.classList.contains('hidden') && FH.modalMode === 'reporter') fhRenderReporterModal(idx);
  return true;
}
function fhOpenReporter(idx) {
  if (fhLocked()) { fhLockPrompt(); return false; }
  if (state.floor !== 3) { toast('🔮 3F 유리 돔 미래관에서 열람할 수 있습니다', 2200); return false; }
  var slots = (LAB.data && LAB.data.slots) || [];
  if (!slots.length) { toast('미래 데이터를 불러오는 중입니다…', 2000); fhReload(false); return false; }
  fhEnsureDom();
  if (idx != null && slots[idx] && slots[idx].status === 'active') FH.repSlot = idx;
  fhRenderReporterModal(FH.repSlot);
  showOverlay('fhModal');
  return true;
}
function fhRenderReporterModal(idx) {
  var title = $('fh-title'), sub = $('fh-sub'), body = $('fh-body');
  if (!body) return;
  var list = fhActiveList();
  if (!list.length) {
    if (title) title.textContent = '📰 미래 시나리오 리포터';
    if (sub) sub.textContent = '가상 시나리오(통계 예측 · 확정 아님)';
    body.innerHTML = '<div class="fh-rep-banner">' + labEsc(fhRepBanner()) + '</div><div class="lab-card fh-card"><p class="fh-note">lab_research.json 데이터를 불러오는 중입니다…</p></div>';
    FH.modalMode = 'reporter'; FH.modalSlot = -1;
    return;
  }
  var labIdx = idx, b = null;
  for (var i = 0; i < list.length; i++) if (list[i].labIdx === labIdx) { b = fhRepBrief(labIdx, FH.horizon); break; }
  if (!b) { FH.repSlot = list[0].labIdx; b = fhRepBrief(list[0].labIdx, FH.horizon); }
  labIdx = b.labIdx;
  FH.repSlot = labIdx;
  var meta = (LAB.data && LAB.data.meta) || {};
  if (title) title.textContent = '📰 미래 시나리오 리포터';
  if (sub) sub.textContent = '가상 시나리오(통계 예측 · 확정 아님) · lab_research.json ' + (meta.generated_label || '') + ' · ' + FH.horizon + ' 기준 (타임슬라이더와 함께 바뀝니다)';
  var chgUp = b.chg != null && b.chg >= 0;
  var accCls = (b.chg == null || Math.abs(b.chg) < 0.05) ? '' : (chgUp ? 'up' : 'down');
  var speaking = !!(FH.voice && FH.voice.speaking);
  var hzCls = b.hazLvl === 'alert' ? 'alert' : (b.hazLvl === 'caution' ? 'caution' : 'safe');
  var h = '';
  /* ⓐ 상단 고정 배너 — [가상 시나리오 · 실측 P50 적중 50.4% · 확정 미래 아님] */
  h += '<div class="fh-rep-banner" id="fh-rep-banner">' + labEsc(b.banner) + '</div>';
  /* ① 가상 미래 브리핑 날짜 */
  h += '<div class="lab-card fh-card fh-rep-datecard">' +
    '<div class="fh-row"><b>📰 가상 미래 브리핑</b><span class="fh-rep-label">가상 시나리오(통계 예측 · 확정 아님)</span></div>' +
    '<p class="fh-rep-date">' + labEsc(b.dateTxt) + ' <em>(' + labEsc(b.meta.span) + ' 뒤 가상 미래)</em></p>' +
    '<p class="fh-note">기준일 ' + labEsc(b.baseDot) + ' → +' + labEsc(b.meta.add) + ' · ' + labEsc(meta.generated_label || '') + ' 통계 예측(lab_research.json)을 가상의 미래 날짜에 맞춰 조건부로 읽은 것입니다 · 확정된 미래가 아닙니다.</p></div>';
  /* ②④ 종목 · (가격보다 먼저) 위험도·무효화 조건 · 3중 시나리오 · 조건부 문장 · 음성 */
  h += '<div class="lab-card fh-card fh-rep-main">' +
    '<div class="fh-row"><b>' + labEsc(b.name) + '</b><span class="fh-sym">' + labEsc((b.code || '') + ' · ' + b.horizon + ' · ' + (b.slot.unit || '')) + '</span></div>' +
    /* ④ 10일 내 반대변곡 위험도 + 시나리오 무효화 조건 — 가격 숫자보다 먼저 */
    '<div class="fh-rep-risk ' + hzCls + '">' +
      '<div class="rk-h"><b>⚠️ 10일 내 반대변곡 위험도</b><span class="rk-v">' + (b.hazPct != null ? (b.hazPct.toFixed(1) + '% ' + labEsc(b.hazLbl)) : '—') + '</span></div>' +
      '<div class="rk-n">최근 10년 분위 ' + (b.hazRank != null ? b.hazRank.toFixed(0) + '%' : '—') + ' · 모델 M1_S(10일) · 참고 지표(실제 진입·청산 신호 아님)</div>' +
      '<div class="rk-inv"><b>🛑 시나리오 무효화 조건</b><span>' + labEsc(b.invLine) + '</span><span>' + labEsc(b.bandLine) + '</span></div>' +
    '</div>' +
    /* ② 상승(P75) · 기본(P50) · 하락(P25) — 같은 크기 3열 카드 */
    '<div class="fh-rep-scen">' +
      '<div class="sc up"><em>📈 상승 시나리오</em><i>P75 · 종가 기준</i><b>' + labEsc(b.p75Txt) + '</b><span>' + labEsc(b.pct75) + '</span></div>' +
      '<div class="sc base"><em>🎯 기본 시나리오</em><i>P50 · 종가 기준</i><b>' + labEsc(b.p50Txt) + '</b><span>' + labEsc(b.pct) + '</span></div>' +
      '<div class="sc down"><em>📉 하락 시나리오</em><i>P25 · 종가 기준</i><b>' + labEsc(b.p25Txt) + '</b><span>' + labEsc(b.pct25) + '</span></div>' +
    '</div>' +
    '<p class="fh-note fh-rep-bandnote">' + labEsc(b.bandNote) + ' — 종가 기준 종가 분포 · P25·P75는 lab_research.json 의 P10·P50·P90 에서 선형 보간한 값입니다.</p>' +
    /* ① 조건부 화법 */
    '<p class="fh-rep-story">' + labEsc(b.body) + '</p>' +
    '<p class="fh-note">상승 확률 ' + b.up + '% · 하락 확률 ' + b.down + '% (종가 기준) · 종가 상단 P90 ' + labEsc(b.p90Txt) + ' / 하단 P10 ' + labEsc(b.p10Txt) +
      (b.hit != null ? (' · Walk-Forward 종가 방향 적중률 ' + b.hit + '%') : '') + ' · 진입 신호 승률과는 무관합니다.</p>' +
    '<button type="button" class="fh-act fh-rep-voice' + (speaking ? ' on' : '') + '" id="fh-rep-voice" data-fh-rep-voice="1" aria-pressed="' + (speaking ? 'true' : 'false') + '">' +
      (speaking ? '⏹ 리포터 음성 브리핑 정지' : '🔊 리포터 음성 브리핑 듣기') + '</button>' +
    '<p class="fh-note">🔊 누를 때만 재생됩니다(자동 재생 없음) · 다시 누르면 정지 · 브라우저 한국어 음성(Web Speech API ko-KR)' + (fhRepVoiceSupported() ? '' : ' — 이 브라우저는 음성 읽기를 지원하지 않습니다') + '</p>' +
  '</div>';
  /* ③ 기간 전환 — 타임슬라이더와 같은 값(누르면 0ms로 날짜·문장이 바뀐다) */
  h += '<div class="fh-h3">';
  ['1주', '1개월', '3개월'].forEach(function (hh) {
    var x = fhTrend(b.slot, hh), cg = fhChgOf(b.slot, hh);
    var on = (hh === FH.horizon);
    var cu = cg != null && cg >= 0;
    var ac = cg == null ? '#7b93a3' : (cu ? '#5df0a6' : '#ff9c7a');
    var dd = fhRepDate(hh, b.slot);
    h += '<button type="button" class="fh-hcard' + (on ? ' on' : '') + '" data-fhh="' + hh + '" style="border-color:' + ac + (on ? ';background:rgba(80,120,220,.18)' : '') + '">' +
      '<span class="fh-hc-t">' + hh + '</span>' +
      '<b style="color:' + ac + '">' + (cg == null ? '—' : fhFmtPct(cg)) + '</b>' +
      '<span class="fh-hc-p">' + (x ? (x.p50_fmt || '—') : '—') + '</span>' +
      '<span class="fh-hc-d">' + fhRepDateTxt(dd) + '</span>' +
    '</button>';
  });
  h += '</div>';
  /* ④ 종목 전환 — 활성 슬롯 전부(30석까지) */
  h += '<div class="lab-card fh-card fh-rep-tabcard"><div class="fh-row"><b>🔁 종목 전환</b><span class="fh-sym">' + list.length + '종목 · 누르면 그 종목 리포터 브리핑</span></div>' +
    '<div class="fh-rep-tabs">';
  list.forEach(function (it) {
    var s = it.slot, cg = fhChgOf(s, FH.horizon);
    var on = (it.labIdx === labIdx);
    var cu = cg != null && cg >= 0;
    var col = cg == null ? '#7b93a3' : (cu ? '#5df0a6' : '#ff9c7a');
    h += '<button type="button" class="fh-rep-tab' + (on ? ' on' : '') + '" data-fh-rep-slot="' + it.labIdx + '">' +
      '<b>' + labEsc(String(s.name || s.symbol || '')) + '</b>' +
      '<span style="color:' + col + '">' + (cg == null ? '—' : fhFmtPct(cg)) + '</span></button>';
  });
  h += '</div></div>';
  /* ⑤ 전 종목 가상 브리핑 한 줄씩 — 상승(P75) / 기본(P50) / 하락(P25) */
  h += '<div class="lab-card fh-card fh-rep-listcard"><div class="fh-row"><b>🗂 전 종목 3중 시나리오 · ' + FH.horizon + '</b><span class="fh-sym">' + labEsc(b.dateTxt) + ' 기준 · P75 / P50 / P25</span></div><div class="fh-rep-list">';
  list.forEach(function (it) {
    var bb = fhRepBrief(it.labIdx, FH.horizon);
    if (!bb) return;
    var on = (it.labIdx === labIdx);
    h += '<button type="button" class="fh-rep-li' + (on ? ' on' : '') + '" data-fh-rep-slot="' + it.labIdx + '">' +
      '<span class="nm">' + labEsc(bb.name) + '</span>' +
      '<span class="px">' + labEsc(bb.p75Txt) + ' / ' + labEsc(bb.p50Txt) + ' / ' + labEsc(bb.p25Txt) + '</span>' +
      '<span class="pc ' + (bb.chg == null ? '' : (bb.chg >= 0 ? 'up' : 'down')) + '">' + labEsc(bb.pct) + '</span></button>';
  });
  h += '</div></div>';
  h += '<p class="lab-src">' + labEsc(meta.disclaimer || '') + ' · 📰 미래 시나리오 리포터는 확정된 미래가 아닌 가상 시나리오(통계 예측)입니다.</p>';
  body.innerHTML = h;
  var bd = $('fh-body'); if (bd) bd.scrollTop = 0;
  FH.modalMode = 'reporter'; FH.modalSlot = -1;
  try { fhRepVoiceLabel(); } catch (e3) {}
}

/* ══════════════════════════════════════════════════════════════
   🔁 매 프레임 — 기둥 보간 · 포털 발광 · 시간 터널 문 통과 감지
   ══════════════════════════════════════════════════════════════ */
function fhTick(dt) {
  if (!FH.built) return;
  if (state.floor !== 3) {
    if (FH.inside || FH.warp) fhResetOnLeave();
    return;
  }
  if (fhLocked()) {
    if (FH.inside || FH.warp) fhResetOnLeave();
    return;
  }
  fhAnimatePillars(dt);
  /* 포털 링 발광 */
  var t = state.elapsed || 0;
  if (FH.portalLab) FH.portalLab.rotation.z = t * 0.6;
  if (FH.portalDome) FH.portalDome.rotation.z = -t * 0.6;
  if (FH.stars) FH.stars.material.opacity = 0.82 + 0.14 * Math.abs(Math.sin(t * 0.7));
  /* 문 통과 감지 — 연구실 → 시간 터널 → 미래관 / 반대 */
  if (FH.warp || !state.avatar) return;
  if (document.body.classList.contains('modal-open')) return;
  var p = state.avatar.position;
  var inDoorZ = (p.z > FH.TRIG_Z0 && p.z < FH.TRIG_Z1);
  if (!FH.inside) {
    if (inDoorZ && p.x < FH.ENTER_TRIGGER_X && p.x > FH.ENTER_MIN_X) fhWarp('in');
  } else {
    if (inDoorZ && p.x > FH.EXIT_TRIGGER_X) fhWarp('out');
  }
}
function fhBind() {
  fhEnsureDom();
  fhHudSync();
}

/* (?v=137) 3F HUD 미래관 버튼·타임슬라이더·모달 바인딩은 buildLabFloor → fhBind() */


/* 👑 회장님 지시 카드 — 상세 리포트 맨 위에 둔다(판정 카드 바로 아래) */
function labOrderCardHtml(s) {
  var idx = (LAB.data && LAB.data.slots || []).indexOf(s);
  var raw = labOrderRaw(s);
  var ord = labOrderOf(s);
  function btn(k, label, cls) {
    var on = (raw === k);
    return '<button type="button" class="lab-ord-btn ' + cls + (on ? ' on' : '') +
      '" data-order="' + k + '" data-oslot="' + idx + '" aria-pressed="' +
      (on ? 'true' : 'false') + '">' + label + '</button>';
  }
  return '<div class="lab-card lab-ord">' +
    '<div class="lab-h"><span>👑 회장님 지시</span>' +
      '<span class="lab-ord-now ' + (ord || 'none') + '">' + labOrderText(ord) + '</span></div>' +
    '<div class="lab-ord-btns">' + btn('buy', '🟢 매수', 'buy') + btn('sell', '🔴 매도', 'sell') +
      btn('none', '해제', 'none') + '</div>' +
    labOrderEntryHtml(s, raw) +
    '<p class="lab-sub2">누르는 즉시 1F 「매매중인 상품 평가손익」 게시판에 올라가고, 해제하면 내려갑니다.</p>' +
    labOrderSyncHtml() +
  '</div>';
}

/* 전체 요약 — 종목마다 한 줄로 바로 지정(11종목도 한눈에) */
function labOrderListHtml(d) {
  var slots = (d.slots || []).filter(function (x) { return x.status === 'active'; });
  if (!slots.length) return '';
  var rows = slots.map(function (st) {
    var idx = (d.slots || []).indexOf(st);
    var raw = labOrderRaw(st);
    var ord = labOrderOf(st);
    function btn(k, label, cls) {
      var on = (raw === k);
      return '<button type="button" class="lab-ord-btn ' + cls + (on ? ' on' : '') +
        '" data-order="' + k + '" data-oslot="' + idx + '">' + label + '</button>';
    }
    return '<div class="lab-ord-item">' +
      '<b>' + labEsc(st.name || st.symbol) + '</b>' +
      '<span class="lab-ord-btns">' + btn('buy', '매수', 'buy') + btn('sell', '매도', 'sell') +
        btn('none', '해제', 'none') + '</span>' +
    '</div>';
  }).join('');
  return '<div class="lab-card lab-ord">' +
    '<div class="lab-h"><span>👑 회장님 지시 — 종목별 바로 지정</span></div>' +
    '<div class="lab-ord-list">' + rows + '</div>' +
    labOrderSyncHtml() +
  '</div>';
}

/* 🧭 (?v=193) 참고용 계기판 — 표시 전용. 값은 lab_research.json slot.ref_gauges 를 그대로 읽는다.
   · 60·120·240일선 파동 위치(z252·이격도·동조/비동조) · 2년/5년 평균 대비 위치 · 기간구조 · 거시 참고.
   · v2.1 매매 규칙·점수·entry.on·봉인 원장과는 완전히 분리된 참고 표시입니다. */
function labRefGaugesHtml(s) {
  var g = s && s.ref_gauges;
  if (!g || typeof g !== 'object') return '';
  function num(v, nd) {
    if (v == null || v === '' || !isFinite(+v)) return '—';
    return (+v).toFixed(nd == null ? 2 : nd);
  }
  function signed(v, nd) {
    if (v == null || v === '' || !isFinite(+v)) return '—';
    var x = +v;
    return (x > 0 ? '+' : (x < 0 ? '−' : '')) + Math.abs(x).toFixed(nd == null ? 2 : nd);
  }
  function pctTxt(v) { return (v == null || !isFinite(+v)) ? '—' : signed(v, 2) + '%'; }
  function alignPill(a) {
    var t = a || '관망/중립';
    var cls = t === '동조' ? 'agree' : (t === '비동조' ? 'dis' : 'neu');
    var lbl = t === '동조' ? '동조★' : t;
    return '<span class="lab-refg-pill ' + cls + '">' + labEsc(lbl) + '</span>';
  }
  function zoneCls(z) {
    if (!z) return '';
    if (z === '상단 과열' || z === '상단 극단') return ' z-hot';
    if (z === '하단 과매도' || z === '하단 극단') return ' z-cold';
    return '';
  }
  var html = '<div class="lab-card lab-refg">' +
    '<div class="lab-h"><span>🧭 참고용 계기판</span><span class="lab-refg-badge">표시 전용</span></div>';

  /* ── 60·120·240일선 파동 위치 — 3칸 미니 칩 ── */
  var w = g.wave_z || null;
  if (w && w.items) {
    var ks = [60, 120, 240];
    var chips = ks.map(function (k) {
      var it = (w.items || {})[String(k)] || null;
      if (!it) return '<div class="lab-refg-w"><span class="wk">' + k + '일선</span><span class="wz">—</span><span class="wd">자료 없음</span></div>';
      var hot = (k === 120) ? ' hot' : '';
      return '<div class="lab-refg-w' + hot + '">' +
        '<span class="wk">' + k + '일선' + (k === 120 ? ' <i class="star">★</i>' : '') + '</span>' +
        '<span class="wz">z ' + signed(it.z252, 2) + (k === 120 ? alignPill(it.align) : '') + '</span>' +
        '<span class="wd">이격 ' + pctTxt(it.disp_pct) + ' · ' + labEsc(it.zone || '—') + '</span>' +
      '</div>';
    }).join('');
    html += '<div class="lab-refg-wave">' + chips + '</div>' +
      (w.summary ? '<p class="lab-refg-sum">' + labEsc(w.summary) + '</p>' : '');
  }

  html += '<div class="lab-refg-rows">';
  /* ── 120일선 (z120 · 동조/비동조 배지) ── */
  var z = g.z120 || null;
  if (z) {
    html += '<div class="lab-refg-row"><span class="lab-refg-k">120일선</span><div class="lab-refg-v">' +
      'SMA120 <b>' + num(z.sma, 2) + '</b> · 이격 <b>' + pctTxt(z.disp_pct) + '</b> · z <b>' + signed(z.z252, 2) + '</b>' +
      (z.pct252 != null ? ' (P' + num(z.pct252, 0) + ')' : '') + ' · ' + labEsc(z.zone || '—') + ' ' + alignPill(z.align) +
      '</div></div>';
  }
  /* ── 평균 위치 (2년 / 5년 평균 대비 SMA60·120·240 이탈률·백분위·존) ── */
  var mb = g.mean_band || null;
  if (mb && mb.rows) {
    function mbLine(lbl, mk) {
      var parts = ks.map(function (k) {
        var c = ((mb.rows || {})[String(k)] || {})[mk] || null;
        if (!c) return '<span class="lab-refg-mbi">' + k + ' —</span>';
        return '<span class="lab-refg-mbi">' + k + ' <b class="' + zoneCls(c.zone).replace(' ', '') + '">' + pctTxt(c.disp_pct) + '</b>' +
          (c.pct != null ? ' P' + num(c.pct, 0) : '') + ' <i>' + labEsc(c.zone || '—') + '</i></span>';
      }).join('');
      return '<div class="lab-refg-mb-line"><b class="yr">' + lbl + ' 평균</b>' + parts + '</div>';
    }
    html += '<div class="lab-refg-row"><span class="lab-refg-k">평균 위치</span><div class="lab-refg-v">' +
      mbLine('2년', 'm504') + mbLine('5년', 'm1260') + '</div></div>';
  }
  /* ── 기간구조 ── */
  var ts = g.term_structure || null;
  if (ts) {
    var bias = ts.bias || 'none';
    var lblCls = bias === 'tailwind' ? ' good' : (bias === 'headwind' ? ' bad' : ' neutral');
    var tsTxt;
    if (ts.applicable === false) {
      tsTxt = '<b>' + labEsc(ts.label || '해당 없음') + '</b>' + (ts.note ? ' · ' + labEsc(ts.note) : '');
    } else {
      tsTxt = '<b class="lab-refg-tl' + lblCls + '">' + labEsc(ts.label || '—') + '</b>' +
        (ts.carry_pct_yr != null ? ' · 캐리 <b>' + signed(ts.carry_pct_yr, 2) + '%/yr</b>' : '') +
        (ts.near && ts.next ? ' · ' + labEsc(ts.near) + '/' + labEsc(ts.next) : '') +
        (ts.thin ? ' <span class="lab-refg-thin">거래량 얇음</span>' : '');
    }
    html += '<div class="lab-refg-row"><span class="lab-refg-k">기간구조</span><div class="lab-refg-v">' + tsTxt + '</div></div>';
  }
  /* ── 거시 참고 (warn 배지 또는 특이 역풍 없음) ── */
  var mw = g.macro_warn || null;
  if (mw) {
    var items = mw.items || [];
    var warns = items.filter(function (it) { return it && it.level === 'warn'; });
    var vals = items.map(function (it) {
      if (!it) return '';
      if (it.code === 'US10Y20' && it.value_bp != null) return '미10년물 ' + signed(it.value_bp, 1) + 'bp';
      if (it.code === 'DXY20' && it.ret_20d_pct != null) return '달러 ' + signed(it.ret_20d_pct, 2) + '%';
      if (it.code === 'VIX20' && it.vix != null) return 'VIX ' + num(it.vix, 2) + (it.ret_20d_pct != null ? '(' + signed(it.ret_20d_pct, 2) + '%)' : '');
      return '';
    }).filter(Boolean).join(' · ');
    var warnHtml = warns.length
      ? warns.map(function (it) {
          return '<span class="lab-refg-mwarn">⚠ ' + labEsc(it.text || '') + ' <i>' + labEsc(it.tier || '') + '</i></span>';
        }).join('')
      : '<span class="lab-refg-mok">특이 역풍 없음</span>';
    html += '<div class="lab-refg-row"><span class="lab-refg-k">거시 참고</span><div class="lab-refg-v">' + warnHtml +
      (vals ? '<span class="lab-refg-mvals">' + labEsc(vals) + '</span>' : '') + '</div></div>';
  }
  html += '</div>';
  html += '<p class="lab-refg-note">' + labEsc(g.disclaimer || '※ 참고용 표시 전용 — v2.1 매매 규칙·점수·봉인 무변경') + '</p>';
  html += '</div>';
  return html;
}

function labReportHtml(s, d) {
  if (s.status !== 'active') {
    return '<div class="lab-card lab-empty-card">➕ <b>신규 상품 대기 슬롯</b><p>' +
      labEsc(s.hint || '') + '</p><p class="lab-sub2">trading/watchlist.json 에 종목을 추가하고 export_lab_research.py 를 실행하면 이 자리가 자동으로 채워집니다.</p></div>';
  }
  var risks = (s.risks || []);
  return labQualityBadgeHtml(s) +
    labVerdictCard(s) +
    labHighPurityCard(s) +
    labCorrHtml(s) +
    labStagesHtml(s) +
    labCounterHtml(s) +
    labEntryCardHtml(s) +
    /* 🧭 (?v=193) 참고용 계기판 — 표시 전용(z120·60/120/240 파동·평균 위치·기간구조·거시 참고) */
    labRefGaugesHtml(s) +
    labContractPnlHtml(s) +
    labGuideHtml(s) +
    labOrderCardHtml(s) +
    labPosCard(s) +
    '<div class="lab-card">' +
      '<div class="lab-h">🧭 왜 이런 판단인가</div>' +
      '<p class="lab-sum">' + labEsc((s.reasons && s.reasons.summary) || '') + '</p>' +
      '<div class="lab-h2">세부 근거</div>' +
      labEvidenceHtml(s) +
    '</div>' +
    '<div class="lab-card">' +
      '<div class="lab-h">📈 1주 · 1개월 · 3개월 추세</div>' +
      labTrendHtml(s) +
    '</div>' +
    '<div class="lab-card">' +
      '<div class="lab-h">📏 핵심 기준선</div>' +
      labLevelsHtml(s) +
    '</div>' +
    labLockHtml(s) +
    /* 🔮 (?v=109) 예상 반대 변곡 창 — 봉인 카드 아래 구분선 뒤, 회장님 전용 참고용 확률 */
    labFutureInflectionHtml(s) +
    (risks.length ? '<div class="lab-card">' +
      '<div class="lab-h">⚠️ 리스크 · 주의</div><ul class="lab-risk">' +
      risks.map(function (r) { return '<li>' + labEsc(r) + '</li>'; }).join('') + '</ul></div>' : '') +
    '<p class="lab-src">근거: ' + labEsc((d.meta && d.meta.indicators ? Object.keys(d.meta.indicators).map(function (k) { return d.meta.indicators[k]; }).join(' · ') : '')) + '</p>';
}

function labOverviewHtml(d) {
  var meta = d.meta || {}, s = d.summary || {};
  var slots = (d.slots || []).filter(function (x) { return x.status === 'active'; });
  var macro = d.macro || {};
  function mrow(name, m, unit) {
    if (!m || !m.available) return '';
    var ch = m.chg_1d_pct;
    return '<div class="lab-macro-row"><span>' + name + '</span><b>' + m.close + (unit || '') + '</b>' +
      '<i class="' + (ch > 0 ? 'up' : (ch < 0 ? 'down' : '')) + '">' + (ch == null ? '' : (ch > 0 ? '+' : '') + ch + '%') + '</i></div>';
  }
  var rows = slots.map(function (st, i) {
    var v = st.verdict || {};
    var tone = v.tone || 'flat';
    var idx = (d.slots || []).indexOf(st);
    var ord = labOrderOf(st);
    var tr = ['1주', '1개월', '3개월'].map(function (h) {
      var t = (st.trends || {})[h];
      return t ? t.arrow : '·';
    }).join(' ');
    return '<div class="lab-ov-row tone-' + tone + '" data-slot="' + idx + '" role="button" tabindex="0">' +
      '<b>' + (labQLevel(st) === 'ok' ? '🟢 ' : (labQLevel(st) === 'delay' ? '🟡 ' : '🔴 ')) + labEsc(st.name) +
        (labMacroGuard(st) ? '<i class="ov-mg" title="' + labEsc(labMacroGuardTip(st)) + '">⏰</i>' : '') + '</b>' +
      '<span class="ov-p">' + labEsc(st.price_fmt) + '</span>' +
      '<span class="ov-o ' + (ord || 'none') + '">' + labOrderText(ord) + '</span>' +
      '<span class="ov-v">' + (v.emoji || '') + ' ' + labEsc(v.label || '') + (function () {
        var h = labHpInfo(st);
        return (!h.live && h.pinned) ? ' <i class="ov-hp">' + labEsc(h.pinnedBadge) + '</i>' : '';
      })() + '</span>' +
      '<span class="ov-t">' + tr + '</span></div>';
  }).join('');
  return labQualitySummaryHtml(d) +
    labAccuracyCard(d) +
    labHighPurityAccuracyCard(d) +
    '<div class="lab-card lab-ov">' +
      '<div class="lab-ov-head"><b>📡 ' + labEsc(s.headline || '') + '</b>' +
      '<span>' + labEsc((meta.generated_label || '') + ' 기준 · 연구대 ' + (slots.length) + '/' + (d.slots_capacity || 18) + '석') + '</span></div>' +
      '<div class="lab-ov-stats">' +
        '<span class="st sell">천장 매도 <b>' + (s.sell || 0) + '</b></span>' +
        '<span class="st buy">바닥 매수 <b>' + (s.buy || 0) + '</b></span>' +
        '<span class="st flat">중립 <b>' + (s.watch || 0) + '</b></span>' +
        '<span class="st hold">보류 <b>' + (s.hold || 0) + '</b></span>' +
        '<span class="st hp">★고순도 <b>' + (s.high_purity_marked != null ? s.high_purity_marked : (s.high_purity || 0)) + '</b></span>' +
        '<span class="st hp">🛡 실전 기대값 <b>' + labEsc(labAccBrief(d)) + '</b></span>' +
        '<span class="st hp">★고순도 승패 <b>' + labEsc(labHpAccBrief(d)) + '</b></span>' +
      '</div>' +
      '<div class="lab-ov-tip">종목을 누르면 판단 이유와 추세 분석이 열립니다 · 오른쪽 끝 👑 가 회장님 지시</div>' +
      rows +
    '</div>' +
    labOrderListHtml(d) +
    '<div class="lab-card">' +
      '<div class="lab-h">🌐 거시 환경</div>' +
      mrow('달러인덱스', macro.dxy) + mrow('미 10년물 금리', macro.us10y, '%') + mrow('VIX', macro.vix) + mrow('WTI', macro.oil) +
      (s.avg_hit ? '<div class="lab-avg">종목 평균 Walk-Forward 방향 적중률 · 1주 <b>' + (s.avg_hit['1주'] || '—') + '%</b> · 1개월 <b>' +
        (s.avg_hit['1개월'] || '—') + '%</b> · 3개월 <b>' + (s.avg_hit['3개월'] || '—') + '%</b></div>' : '') +
    '</div>' +
    '<div class="lab-card lab-method">' +
      '<div class="lab-h">🔬 연구 방식</div>' +
      '<ul class="lab-method-list">' +
        '<li><b>매일 추적</b> — 종가 확정 후 모든 등록 상품의 가격·지표·수급을 다시 계산합니다.</li>' +
        '<li><b>변곡 판정</b> — MACD 12·130·9, CCI 90 ±100, RSI 14, 20/60일·주봉 스윕, COT 52주 백분위를 점수로 합산해 3.0점 이상이면 방향 변곡으로 봅니다.</li>' +
        '<li><b>이유 공개</b> — 점수에 실제로 들어간 신호와 값을 그대로 보여 줍니다.</li>' +
        '<li><b>추세 예측</b> — 1주·1개월·3개월 <b>종가</b> 예상 분포를 <b>종가 기준 90% · 50% · 10%</b>로 표기합니다(종가 기준 90% = 기간 말 종가가 그 가격 이상에서 마감할 확률 90%, 10% = 10% · 장중 터치 확률이 아님). 가운데 숫자가 종가 기준 50%(중앙값) 예상가이며, Walk-Forward 적중률 55% 미만은 신호로 쓰지 않고 관망합니다.</li>' +
        '<li><b>확장</b> — 여유 연구대 ' + (s.empty_slots || 0) + '석. 상품을 추가하면 자동으로 켜집니다.</li>' +
      '</ul>' +
    '</div>' +
    '<p class="lab-src">' + labEsc(meta.disclaimer || '') + '</p>';
}

function labBind() {
  var m = $('labModal');
  if (!m || m.__labBound) return;
  m.__labBound = true;
  var cl = $('lab-close');
  if (cl) cl.addEventListener('click', labClose);
  m.addEventListener('click', function (e) {
    if (e.target === m && performance.now() - state.modalOpenedAt > 400) labClose();
    /* 서버 공유 PIN — 지시 버튼보다 먼저 */
    var pb = e.target.closest ? e.target.closest('[data-ordpin]') : null;
    if (pb) {
      e.preventDefault();
      e.stopPropagation();
      labOrderPinSubmit();
      return;
    }
    /* 👑 회장님 지시 버튼 — 종목 열기보다 먼저 가로챈다 */
    var ob = e.target.closest ? e.target.closest('[data-order]') : null;
    if (ob) {
      e.preventDefault();
      e.stopPropagation();
      var k = ob.getAttribute('data-order');
      var oi = parseInt(ob.getAttribute('data-oslot'), 10);
      if (!isNaN(oi)) labSetOrder(oi, k);
      return;
    }
    /* 🔮 (?v=110) 반대 변곡 전용 창 — 종목 탭보다 먼저 가로쉰다 */
    var fo = e.target.closest ? e.target.closest('[data-fiopen]') : null;
    if (fo) {
      e.preventDefault();
      e.stopPropagation();
      labFiOpen(LAB.fi);
      return;
    }
    var tab = e.target.closest ? e.target.closest('[data-slot]') : null;
    if (tab) {
      var i = parseInt(tab.getAttribute('data-slot'), 10);
      if (!isNaN(i)) { LAB.cur = i; labRender(); var b = $('lab-body'); if (b) b.scrollTop = 0; }
    }
  });
  /* 서버 공유 PIN — Enter 로 저장 */
  m.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'lab-ord-pin') {
      e.preventDefault();
      labOrderPinSubmit();
    }
  });
}

/* ══════════════════════════════════════════════════════════════
   시작 — buildTwinSkyTower 에서 호출
   ══════════════════════════════════════════════════════════════ */
function labOnEnter() {
  if (typeof labLoadData === 'function') labLoadData();
  if (typeof labOrderLoad === 'function') labOrderLoad(true);    // 👑 서버에 공유된 지시도 같이 읽는다
  /* (?v=137) 3층에 들어올 때마다 최신 연구 자료를 다시 읽어 — 새 종목·보유 변화를 미래관에 즉시 반영 */
  try { if (typeof fhReload === 'function' && !labLocked()) fhReload(false); } catch (e) {}
  /* 📊 (?v=194) 4시간마다 갱신되는 U자 다이어그램도 들어올 때마다 최신으로(바뀐 패널만 이미지 다시 읽기) */
  try { if (typeof labULoad === 'function') labULoad(); } catch (eU) {}
  labWatchContext();
  setTimeout(labRefreshTextures, 400);
  setTimeout(labRefreshTextures, 1600);
}

/* GPU 컨텍스트가 한 번 끊겼다 돌아오면 three.js 가 **지금 캔버스**를 다시 올린다.
   그사이 브라우저가 메모리를 아끼려고 화면 밖 2D 캔버스(전광판·연구대)의 내용을
   덜어 냈다면 검은 판이 그대로 남는다 — 복구되면 한 번 더 그려 준다(2026-12-08). */
function labWatchContext() {
  var r = (typeof state !== 'undefined') ? state.renderer : null;
  var cv = r && r.domElement;
  if (!cv || cv.__labCtxBound) return;
  cv.__labCtxBound = true;
  cv.addEventListener('webglcontextrestored', function () {
    setTimeout(labRefreshTextures, 300);
    setTimeout(labRefreshTextures, 1400);
  });
}

/* ══════════════════════════════════════════════════════════════════════
   📊 (?v=194) 3F 좌우 황금 패널 — U자 다이어그램 자동 게시 + 전체 화면 라이트박스
   ──────────────────────────────────────────────────────────────────────
   · 자리   실제로 존재하는 '안쪽줄(row=in)' 옆면 황금 패널 전부 — 전광판 쪽(z 오름차순)
            부터, 같은 거리면 좌(side -1) → 우(side +1) 순. 오늘 12개(좌 6 + 우 6)가
            전부 빈 「신규 상품 대기 슬롯」이라 12개 모두 U자 다이어그램 자리로 쓴다.
   · 데이터 diagrams/u_panels_meta.json (trading/export_u_diagrams.py 가 생성)
            panels[slot 1..N] — 1순위 보유 포지션, 2순위 미진입 ENTRY_ON+buy.
            채워지지 않은 남는 슬롯(예: 10~12)은 기존 「신규 상품 대기 슬롯」 그대로.
   · 그림   각 패널 캔버스(768×768)에 u_panel_N.png(1080×1920)를 세로 비율 그대로 가운데
            앉히고 위 캡션에 번호·종목명·월물코드·한글 월물·보유/신규 진입 대기/손절 주의 배지.
   · 터치   패널을 누르면 labTrySlot → labUOpen(slot) → #uModal 전체 화면 라이트박스
            (object-contain · ✕ 닫기 · ‹ 이전 / 다음 › · 배경 탭 닫기 · 채워진 패널만 순환).
            showOverlay 가 body.modal-open 을 켜므로 카메라 회전·HUD 터치가 막힌다.
   ══════════════════════════════════════════════════════════════════════ */
var LAB_U_MAX = 12;
var LAB_U_FAM = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';

/* 실제 '안쪽줄' 황금 패널 스테이션 인덱스 — 슬롯 1..N 순서 */
function labUStations() {
  var arr = [];
  for (var i = 0; i < LAB.stations.length; i++) {
    var st = LAB.stations[i];
    if (!st || st.row !== 'in') continue;
    arr.push({ idx: i, side: st.side, z: st.z });
  }
  arr.sort(function (a, b) { return (a.z - b.z) || (a.side - b.side) || (a.idx - b.idx); });
  return arr.slice(0, LAB_U_MAX).map(function (a) { return a.idx; });
}

/* 스테이션 인덱스 → 그 자리의 U자 패널 메타(없으면 null) */
function labUPanelForStation(stIdx) {
  var U = LAB.u;
  if (!U || !U.meta || !U.map || !U.map.length) return null;
  var k = U.map.indexOf(stIdx);
  if (k < 0) return null;
  var slot = k + 1;
  return U.bySlot[slot] || null;
}

function labUImgFor(panel) {
  var rec = LAB.u.imgs['s' + panel.slot];
  return (rec && rec.ready) ? (rec.small || rec.img) : null;
}

function labUFmt(v, dec) {
  if (v == null || !isFinite(+v)) return '—';
  var d = (dec == null) ? 2 : (+dec);
  try {
    var s = (+v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
    if (d === 2 && Math.abs(+v) >= 100) s = s.replace(/\.?0+$/, '');
    return s;
  } catch (e) { return String(v); }
}

function labULoad() {
  var U = LAB.u;
  if (!U) return Promise.resolve(null);
  if (U.loading && U.promise) return U.promise;
  U.loading = true;
  U.promise = fetch('diagrams/u_panels_meta.json?v=194&t=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('meta ' + r.status); return r.json(); })
    .then(function (m) {
      U.meta = m;
      U.loaded = true;
      U.loading = false;
      U.metaAt = Date.now();
      U.map = labUStations();
      U.bySlot = {};
      (m.panels || []).forEach(function (p) { if (p && +p.slot >= 1) U.bySlot[+p.slot] = p; });
      labULoadImages();
      labUDrawAll();
      return m;
    })
    .catch(function () { U.loading = false; U.promise = null; return null; });
  return U.promise;
}

function labULoadImages() {
  var U = LAB.u;
  if (!U.meta) return;
  /* ⚠️ 한 번에 9장을 디코딩하면 소프트웨어 GL 폰에서 메모리·GPU 부담이 커진다 → 한 장씩 차례로
     내려받아 270×480 캔버스(패널에 그려지는 크기와 거의 같음)로 줄여만 들고, 로드 직후 그 패널만 다시 그린다. */
  var queue = [];
  (U.meta.panels || []).forEach(function (p) {
    var key = 's' + p.slot;
    var rec = U.imgs[key];
    if (rec && rec.vers === p.generated_at) return;      // 같은 판이면 그대로
    if (rec && rec.pendingVers === p.generated_at) return;
    rec = { ready: false, img: null, small: null, vers: null, pendingVers: p.generated_at };
    U.imgs[key] = rec;
    queue.push({ p: p, rec: rec, key: key });
  });
  if (!queue.length) return;
  var next = function () {
    if (!queue.length) { try { labUDrawAll(); } catch (e) {} return; }
    var job = queue.shift();
    var p = job.p, rec = job.rec;
    var img = new Image();
    img.onload = function () {
      try {
        var sc = document.createElement('canvas'); sc.width = 270; sc.height = 480;
        sc.getContext('2d').drawImage(img, 0, 0, 270, 480);
        rec.small = sc;
      } catch (e) {}
      rec.img = null; rec.ready = true; rec.vers = rec.pendingVers;
      try {
        var stIdx = U.map[+p.slot - 1];
        var st = LAB.stations[stIdx];
        if (st) { labUDrawStation(st, p, rec.small); }
      } catch (e) {}
      setTimeout(next, 60);
    };
    img.onerror = function () { rec.failed = true; setTimeout(next, 60); };
    img.src = (p.image_url || ('diagrams/u_panel_' + p.slot + '.png')) + '?v=194&t=' + encodeURIComponent(p.generated_at || '');
  };
  next();
}

function labURRect(c, x, y, w, h, r) {
  var rr = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rr, y);
  c.lineTo(x + w - rr, y); c.quadraticCurveTo(x + w, y, x + w, y + rr);
  c.lineTo(x + w, y + h - rr); c.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  c.lineTo(x + rr, y + h); c.quadraticCurveTo(x, y + h, x, y + h - rr);
  c.lineTo(x, y + rr); c.quadraticCurveTo(x, y, x + rr, y);
  c.closePath();
}

/* 패널 한 장(768×768) — 위 캡션 + 아래 세로형 U자 다이어그램(비율 유지·가운데) */
function labUDrawStation(st, p, img) {
  var cv = st.cv, c = st.ctx, S = 768, PX = 512;   /* 768 좌표계를 512 텍스처에 축소해 그린다(폰 GPU 절약) */
  if (cv.width !== PX || cv.height !== PX) { cv.width = PX; cv.height = PX; }
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, PX, PX);
  var kk = PX / S;
  c.setTransform(kk, 0, 0, kk, 0, 0);
  var held = p.is_holding === true;
  var stopHit = p.badge_kind === 'stop_hit';
  c.fillStyle = '#0a111e'; c.fillRect(0, 0, S, S);
  var CAP = 112;
  /* 다이어그램 — 멀리서도 파동(곡선)이 보이도록 PNG 의 메인 차트 카드(1080×1920 안 968×978)를
     세로 비율 그대로 캡션 아래 영역에 꽉 차게 잘라 그린다. (전체 PNG 는 터치 시 모달에서 크게 본다) */
  var pad = 10, ay = CAP + 8, ah = S - ay - pad, aw = S - 20, ax = pad;
  if (img) {
    try {
      var iw = img.width || 270, ih = img.height || 480;      /* 축소본 270×480 */
      var cx0 = 40 * iw / 1080, cy0 = 350 * ih / 1920, cw0 = 1000 * iw / 1080, ch0 = 1000 * ih / 1920;
      var sc = Math.min(aw / cw0, ah / ch0);
      var dw = cw0 * sc, dh = ch0 * sc, dx = ax + (aw - dw) / 2, dy = ay + (ah - dh) / 2;
      c.drawImage(img, cx0, cy0, cw0, ch0, dx, dy, dw, dh);
      c.strokeStyle = 'rgba(216,179,68,.45)'; c.lineWidth = 3;
      c.strokeRect(dx - 3, dy - 3, dw + 6, dh + 6);
    } catch (e) {}
  }
  /* 바깥 금테 */
  c.strokeStyle = 'rgba(216,179,68,.55)'; c.lineWidth = 4;
  c.strokeRect(8, 8, S - 16, S - 16);
  /* 캡션 띠 */
  var accent = stopHit ? '#ff6b6b' : (held ? '#34d399' : '#fbbf24');
  c.fillStyle = '#0d1a2c'; c.fillRect(10, 10, S - 20, CAP - 6);
  c.fillStyle = accent; c.fillRect(10, CAP + 2, S - 20, 4);
  /* 번호 원 */
  c.beginPath(); c.arc(52, 58, 30, 0, Math.PI * 2); c.fillStyle = accent; c.fill();
  c.fillStyle = '#06121f'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '900 34px ' + LAB_U_FAM;
  c.fillText(String(p.slot), 52, 60);
  /* 상태 배지(오른쪽 위) */
  var badge = stopHit ? '손절 주의' : (held ? '보유' : '신규 진입 대기');
  c.font = '900 24px ' + LAB_U_FAM;
  var bw = c.measureText(badge).width + 28;
  var bx = S - 18 - bw, by = 20, bh = 38;
  labURRect(c, bx, by, bw, bh, 19);
  c.fillStyle = accent; c.fill();
  c.fillStyle = '#06121f'; c.textAlign = 'center';
  c.font = '900 22px ' + LAB_U_FAM;
  c.fillText(badge, bx + bw / 2, by + bh / 2 + 1);
  /* 1줄: 번호 · 종목명 월물코드 */
  c.textAlign = 'left';
  var l1 = p.slot + ' · ' + (p.name || '') + ' ' + (p.contract || '');
  var max1 = bx - 104;
  var fs = 40;
  c.font = '900 ' + fs + 'px ' + LAB_U_FAM;
  while (fs > 22 && c.measureText(l1).width > max1) { fs -= 2; c.font = '900 ' + fs + 'px ' + LAB_U_FAM; }
  c.fillStyle = '#ffffff'; c.fillText(l1, 96, 36);
  /* 2줄: 한글 월물 + 상태 + 현재가(실시간) — 멀리서도 현재가가 먼저 읽히게 */
  var curPx = (p.current_price != null) ? p.current_price : p.close;
  var curDs = (Math.abs(+curPx) < 1) ? 5 : ((Math.abs(+curPx) >= 10000) ? 0 : ((Math.abs(+curPx) >= 1000) ? 1 : ((Math.abs(+curPx) >= 100) ? 1 : ((Math.abs(+curPx) >= 10 && Math.abs(+curPx - Math.round(+curPx * 100) / 100) > 1e-9) ? 3 : 2))));
  var curTxt = labUFmt(curPx, curDs);
  var pnlTxt = (p.pnl_pct != null && isFinite(+p.pnl_pct)) ? ' (' + ((+p.pnl_pct >= 0 ? '+' : '') + (+p.pnl_pct).toFixed(2) + '%)') : '';
  var l2 = (p.contract_label || p.contract || '') + ' · ' + curTxt + pnlTxt + ' · ' + (stopHit ? '손절가 터치 주의' : (held ? '보유' : '신규 진입 대기'));
  var fs2 = 27;
  c.font = '800 ' + fs2 + 'px ' + LAB_U_FAM;
  while (fs2 > 16 && c.measureText(l2).width > (S - 116)) { fs2 -= 1; c.font = '800 ' + fs2 + 'px ' + LAB_U_FAM; }
  c.fillStyle = accent; c.fillText(l2, 96, 84);
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (st.tex) st.tex.needsUpdate = true;
}

/* 매핑된 12개 패널 다시 그리기(이미지 로드 완료 때마다) */
function labUDrawAll() {
  var map = LAB.u.map || [];
  if (!map.length) return;
  for (var k = 0; k < map.length; k++) {
    var st = LAB.stations[map[k]];
    if (!st) continue;
    try { labDrawStation(st); } catch (e) {}
  }
}

/* ── 전체 화면 라이트박스 모달 ─────────────────────────────── */
function labUList() {
  var U = LAB.u, out = [];
  if (!U.meta || !U.map) return out;
  (U.meta.panels || []).forEach(function (p) {
    var slot = +p.slot;
    if (slot >= 1 && slot <= U.map.length) out.push(p);
  });
  out.sort(function (a, b) { return (+a.slot) - (+b.slot); });
  return out;
}

function labULiveDec(v) {
  if (v == null || !isFinite(+v)) return 2;
  var s = (+v).toFixed(5).replace(/0+$/, '').replace(/\.$/, '');
  if (s.indexOf('.') < 0) return 0;
  return Math.min(5, s.split('.')[1].length);
}

function labUSubText(p) {
  var d = (p.decimals == null) ? 2 : +p.decimals;
  var cur = (p.current_price != null) ? p.current_price : p.close;
  var cd = labULiveDec(cur);
  var pnl = (p.pnl_pct != null && isFinite(+p.pnl_pct)) ? ((+p.pnl_pct >= 0 ? '+' : '') + (+p.pnl_pct).toFixed(2) + '%') : '';
  var parts = [];
  if (p.badge_kind === 'stop_hit') parts.push('⚠ 손절가 터치 주의');
  parts.push((p.is_holding ? '진입 ' : '진입 기준 ') + labUFmt(p.entry_price, d));
  parts.push('현재 ' + labUFmt(cur, cd) + (pnl ? ' (' + pnl + ')' : ''));
  parts.push('1차 ' + labUFmt(p.target1, d) + ' / 2차 ' + labUFmt(p.target2, d));
  parts.push('손절 ' + labUFmt(p.stop_loss, d));
  if (p.price_asof) parts.push(String(p.price_asof).replace(' KST', ' KST'));
  if (p.research_contract_label && p.research_contract && p.research_contract !== p.contract) {
    parts.push('연구 기준 ' + p.research_contract_label);
  }
  return parts.join(' · ');
}

function labURender() {
  var U = LAB.u, L = U.list || [];
  if (!L.length) return false;
  U.idx = ((U.idx % L.length) + L.length) % L.length;
  var p = L[U.idx];
  var img = $('u-lb-img');
  if (img) {
    var src = (p.image_url || ('diagrams/u_panel_' + p.slot + '.png')) + '?v=194&t=' + encodeURIComponent(p.generated_at || '');
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    img.alt = (p.name || '') + ' ' + (p.contract_label || p.contract || '') + ' U자 다이어그램';
  }
  var t = $('u-modal-title');
  if (t) t.textContent = (p.name || '') + ' · ' + (p.contract_label || p.contract || '');
  var sub = $('u-lb-sub'); if (sub) sub.textContent = labUSubText(p);
  var b = $('u-lb-badge');
  if (b) {
    b.textContent = (p.badge_kind === 'stop_hit') ? '손절가 터치 주의' : (p.is_holding ? '보유' : '신규 진입 대기');
    b.className = 'u-lb-badge ' + (p.badge_kind === 'stop_hit' ? 'stop' : (p.is_holding ? 'hold' : 'pending'));
  }
  var cnt = $('u-lb-count');
  if (cnt) cnt.textContent = (U.idx + 1) + ' / ' + L.length + ' · ' + (p.name || '') + ' ' + (p.contract || '') + ' (' + (p.contract_label || '') + ')';
  var prev = $('u-lb-prev'), next = $('u-lb-next');
  if (prev) { prev.style.display = (L.length > 1 ? '' : 'none'); prev.disabled = (L.length < 2); }
  if (next) { next.style.display = (L.length > 1 ? '' : 'none'); next.disabled = (L.length < 2); }
  return true;
}

function labUOpen(slot) {
  if (typeof labLocked === 'function' && labLocked()) {
    if (typeof labRequireAdmin === 'function') labRequireAdmin('3F U자 다이어그램');
    return false;
  }
  var U = LAB.u;
  if (!U.meta) { labULoad(); return false; }
  var L = labUList();
  if (!L.length) return false;
  U.list = L;
  var k = 0;
  for (var i = 0; i < L.length; i++) if (+L[i].slot === +slot) { k = i; break; }
  U.idx = k; U.open = true;
  labURender();
  showOverlay('uModal');
  return true;
}

function labUNav(dir) {
  var U = LAB.u, L = labUList();
  if (!L.length) return;
  U.idx = ((U.idx + dir) % L.length + L.length) % L.length;
  labURender();
}

function labUClose() {
  LAB.u.open = false;
  hideOverlay('uModal');
  /* 뒤에 연구 리포트가 남아 있으면 그 창의 스크롤 잠금을 되돌린다 */
  var m = $('labModal');
  if (m && !m.classList.contains('hidden')) document.body.classList.add('modal-open');
}

function labUBind() {
  var m = $('uModal');
  if (!m || m.__uBound) return;
  m.__uBound = true;
  LAB.u.bound = true;
  var cl = $('u-lb-close'); if (cl) cl.addEventListener('click', function (e) { e.preventDefault(); labUClose(); });
  var pv = $('u-lb-prev'); if (pv) pv.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); labUNav(-1); });
  var nx = $('u-lb-next'); if (nx) nx.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); labUNav(1); });
  var stg = $('u-lb-stage');
  if (stg) stg.addEventListener('click', function (e) {
    /* 배경(빈 곳) 탭 → 닫기 · 이미지·버튼 탭은 유지 */
    if (e.target === stg) { if (performance.now() - state.modalOpenedAt > 250) labUClose(); }
  });
  /* 모달 안 터치는 카메라·HUD 로 새지 않게 */
  ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'wheel'].forEach(function (ev) {
    m.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: ev.indexOf('touch') === 0 || ev === 'wheel' });
  });
  /* 좌우 스와이프로도 넘기기 */
  var tx0 = null, ty0 = null;
  m.addEventListener('touchstart', function (e) { if (e.touches && e.touches.length === 1) { tx0 = e.touches[0].clientX; ty0 = e.touches[0].clientY; } }, { passive: true });
  m.addEventListener('touchend', function (e) {
    if (tx0 == null || !e.changedTouches || !e.changedTouches.length) return;
    var dx = e.changedTouches[0].clientX - tx0, dy = e.changedTouches[0].clientY - ty0;
    tx0 = ty0 = null;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) labUNav(dx < 0 ? 1 : -1);
  }, { passive: true });
}

function buildLabFloor() {
  /* ⚠️ (?v=198) 3F 방 사라짐 근본 수정 — 예전에는 LAB.ext(바깥 껍데기)만 있으면 통째로 return 했다.
     안쪽(labBuildInterior)이 도중에 실패해 TW.labGroup 이 없는 상태로 남으면 영영 다시 못 만들었다.
     → 완성된 방(LAB.group)이 있을 때만 return, 껍데기는 있을 때만 다시 만들지 않고 본체는 반드시 만든다.
     도중 예외가 나면 그룹을 장면에서 거두고 다시 시도할 수 있게 되돌린다. */
  if (LAB.group) return LAB.group;
  try {
    if (!LAB.ext) labBuildExterior();
    LAB.BOOTHS = 30;                 // (?v=137) 연구대 18석 → 30석
    labBuildInterior();
    labBuildFutureHall();            // (?v=137) 유리 돔 미래관 — 3F 안쪽 그룹에 붙는다
  } catch (eLabBuild) {
    try {
      if (LAB.group && LAB.group.parent) LAB.group.parent.remove(LAB.group);
      LAB.group = null; TW.labGroup = null;
    } catch (eLabCl) {}
    try { console.error('[lab] buildLabFloor', eLabBuild); } catch (e2) {}
    throw eLabBuild;
  }
  labBind();
  labLockBind();
  labFiBind();
  labUBind();                      // 📊 (?v=194) U자 다이어그램 전체 화면 라이트박스
  labULoad();                      // 📊 (?v=194) diagrams/u_panels_meta.json → 황금 패널 12개
  if (typeof fhBind === 'function') fhBind();
  labWatchContext();
  labLoadData();
  return LAB.group;
}

/* ── 전역 공개 — template(__gallery·tower·로더)이 이 이름으로 읽는다 ── */
window.LAB = LAB; window.LAB_ORDER = LAB_ORDER; window.labOrderNorm = labOrderNorm; window.labOrderVal = labOrderVal; window.labTodayKst = labTodayKst; window.labOrderLocal = labOrderLocal;
window.labOrderLocalWrite = labOrderLocalWrite; window.labOrderMap = labOrderMap; window.labOrderRowId = labOrderRowId; window.labOrderParseRow = labOrderParseRow; window.labOrderServerFetch = labOrderServerFetch; window.labOrderPush = labOrderPush;
window.labOrderLoad = labOrderLoad; window.labOrderNeedPin = labOrderNeedPin; window.labOrderPinSubmit = labOrderPinSubmit; window.labOrderKey = labOrderKey; window.labOrderRaw = labOrderRaw; window.labOrderRecordOf = labOrderRecordOf;
window.labOrderOf = labOrderOf; window.labOrderText = labOrderText; window.LAB_ENTRY = LAB_ENTRY; window.labEntrySignal = labEntrySignal; window.labHpShortDate = labHpShortDate; window.labHpInfo = labHpInfo;
window.labHpAccOf = labHpAccOf; window.labHpAccOne = labHpAccOne; window.labHpAccBrief = labHpAccBrief; window.labHpAccText = labHpAccText; window.labAccOf = labAccOf; window.labAccWin = labAccWin;
window.labAccClose = labAccClose; window.labAccDecided = labAccDecided; window.labSignedR = labSignedR; window.labPfTxt = labPfTxt; window.labAccText = labAccText; window.labAccBrief = labAccBrief;
window.labAccCloseTxt = labAccCloseTxt; window.labAccuracyCard = labAccuracyCard; window.labEntryCardHtml = labEntryCardHtml; window.labUsd = labUsd; window.labPriceTxt = labPriceTxt; window.labContractPnlHtml = labContractPnlHtml;
window.labGuideHtml = labGuideHtml; window.labAgingTip = labAgingTip; window.labAgingChip = labAgingChip; window.labCorrHtml = labCorrHtml; window.labOrderRerender = labOrderRerender; window.labSlotQuote = labSlotQuote;
window.labOrderRecord = labOrderRecord; window.labSetOrder = labSetOrder; window.labRoundRect = labRoundRect; window.labOrderPill = labOrderPill; window.labMats = labMats; window.labBuildExterior = labBuildExterior;
window.labWindowStripTexture = labWindowStripTexture; window.labBuildInterior = labBuildInterior; window.labBuildBoard = labBuildBoard; window.labDrawBoard = labDrawBoard; window.labBuildStations = labBuildStations; window.labFitFont = labFitFont;
window.labDrawStation = labDrawStation; window.labRefreshTextures = labRefreshTextures; window.labRepaintTextures = labRepaintTextures; window.LAB_KO_ALIAS = LAB_KO_ALIAS; window.labSortName = labSortName; window.labSortSlots = labSortSlots;
window.labApplyData = labApplyData; window.labLoadData = labLoadData; window.labSlotData = labSlotData; window.labPositions = labPositions; window.labLoadPositions = labLoadPositions; window.labPositionOf = labPositionOf;
window.labOnPositions = labOnPositions; window.labEntryDraft = labEntryDraft; window.labPosCard = labPosCard; window.LAB_V = LAB_V; window.LAB_PT1 = LAB_PT1; window.LAB_PT2 = LAB_PT2;
window.labCamBasis = labCamBasis; window.labScreenPos = labScreenPos; window.labPanelFaces = labPanelFaces; window.LAB_QV = LAB_QV; window.labQuadProject = labQuadProject; window.labPointInQuad = labPointInQuad;
window.labPick2D = labPick2D; window.labBoardScreen = labBoardScreen; window.LAB_VIEW_GATE = LAB_VIEW_GATE; window.labNearest = labNearest; window.labNearBoard = labNearBoard; window.labTrySlot = labTrySlot;
window.updateLab = updateLab; window.LAB_TONE_COLOR = LAB_TONE_COLOR; window.labMoney = labMoney; window.labOpen = labOpen; window.labClose = labClose; window.labTabHtml = labTabHtml;
window.labRender = labRender; window.labVerdictCard = labVerdictCard; window.labHighPurityCard = labHighPurityCard; window.labHighPurityAccuracyCard = labHighPurityAccuracyCard; window.labEvidenceHtml = labEvidenceHtml; window.labTrendHtml = labTrendHtml;
window.labLevelsHtml = labLevelsHtml; window.labOrderSyncHtml = labOrderSyncHtml; window.labOrderEntryHtml = labOrderEntryHtml; window.labQLevel = labQLevel; window.labMacroGuard = labMacroGuard; window.labMacroGuardTip = labMacroGuardTip;
window.labMacroGuardChip = labMacroGuardChip; window.labQualityBadgeHtml = labQualityBadgeHtml; window.labQualitySummaryHtml = labQualitySummaryHtml; window.labStagesHtml = labStagesHtml; window.labCounterHtml = labCounterHtml; window.labLockHtml = labLockHtml;
window.labFiPct = labFiPct; window.labFiBar = labFiBar; window.labHzBadgeHtml = labHzBadgeHtml; window.labHzPosBadgeHtml = labHzPosBadgeHtml; window.labHzCardBlockHtml = labHzCardBlockHtml; window.labFiCardHtml = labFiCardHtml;
window.labFutureInflectionHtml = labFutureInflectionHtml; window.labFiHeldMap = labFiHeldMap; window.labFiSlots = labFiSlots; window.labFiCur = labFiCur; window.labFiTabsHtml = labFiTabsHtml; window.labFiBodyHtml = labFiBodyHtml;
window.labFiRender = labFiRender; window.labFiOpen = labFiOpen; window.labFiClose = labFiClose; window.labFiPick = labFiPick; window.labFiBind = labFiBind; window.labFiHudSync = labFiHudSync;
window.FH_DOOR = FH_DOOR; window.FH = FH; window.fhLP = fhLP; window.fhLocked = fhLocked; window.fhLockPrompt = fhLockPrompt; window.fhActiveList = fhActiveList;
window.fhTrend = fhTrend; window.fhChgOf = fhChgOf; window.fhSlotForPos = fhSlotForPos; window.fhFmtPct = fhFmtPct; window.fhFmtPrice = fhFmtPrice; window.fhShortDate = fhShortDate;
window.FH_REP_HIT50 = FH_REP_HIT50; window.FH_REP_BAND_COV = FH_REP_BAND_COV; window.FH_REP_BAND_OUT = FH_REP_BAND_OUT; window.fhRepBanner = fhRepBanner; window.FH_REP_META = FH_REP_META; window.fhRepMeta = fhRepMeta;
window.fhRepUnitPre = fhRepUnitPre; window.fhRepUnitSuf = fhRepUnitSuf; window.fhRepPx = fhRepPx; window.fhRepSpeakPx = fhRepSpeakPx; window.fhRepSpeakPct = fhRepSpeakPct; window.fhRepSpeakHz = fhRepSpeakHz;
window.fhRepP25 = fhRepP25; window.fhRepP75 = fhRepP75; window.fhRepBaseDate = fhRepBaseDate; window.fhRepDate = fhRepDate; window.fhRepDateTxt = fhRepDateTxt; window.fhRepDateDot = fhRepDateDot;
window.fhRepBrief = fhRepBrief; window.fhRepCurrentLabIdx = fhRepCurrentLabIdx; window.fhPosIsHeld = fhPosIsHeld; window.fhPnlRows = fhPnlRows; window.fhEnsureDom = fhEnsureDom; window.fhFloorTexture = fhFloorTexture;
window.fhStarDot = fhStarDot; window.fhNebulaTex = fhNebulaTex; window.labBuildFutureHall = labBuildFutureHall; window.fhClearPillars = fhClearPillars; window.fhLayoutFor = fhLayoutFor; window.fhRebuildPillars = fhRebuildPillars;
window.fhDrawPillarLabel = fhDrawPillarLabel; window.fhApplyHorizon = fhApplyHorizon; window.fhAnimatePillars = fhAnimatePillars; window.fhDrawBoard = fhDrawBoard; window.fhNoteTxt = fhNoteTxt; window.fhOutcomeBadge = fhOutcomeBadge;
window.fhDrawLedgerBoard = fhDrawLedgerBoard; window.fhRepWrap = fhRepWrap; window.fhRepTickerItem = fhRepTickerItem; window.fhDrawReporterBoard = fhDrawReporterBoard; window.fhSyncData = fhSyncData; window.fhReload = fhReload;
window.fhRefreshTextures = fhRefreshTextures; window.fhBarSync = fhBarSync; window.fhHudSync = fhHudSync; window.fhToggle = fhToggle; window.fhEnter = fhEnter; window.fhExit = fhExit;
window.fhSetHorizon = fhSetHorizon; window.fhWarp = fhWarp; window.fhFlash = fhFlash; window.fhLand = fhLand; window.fhWarpFrame = fhWarpFrame; window.fhResetOnLeave = fhResetOnLeave;
window.fhPortalNear = fhPortalNear; window.fhNearest = fhNearest; window.fhPick2D = fhPick2D; window.fhTrySlot = fhTrySlot; window.fhCloseModal = fhCloseModal; window.fhRenderSlotModal = fhRenderSlotModal;
window.fhOpenSlot = fhOpenSlot; window.fhRenderBoardModal = fhRenderBoardModal; window.fhOpenBoard = fhOpenBoard; window.fhRepVoiceSupported = fhRepVoiceSupported; window.fhRepKoreanVoice = fhRepKoreanVoice; window.fhRepVoiceLabel = fhRepVoiceLabel;
window.fhRepVoiceStop = fhRepVoiceStop; window.fhRepVoiceToggle = fhRepVoiceToggle; window.fhRepSelect = fhRepSelect; window.fhOpenReporter = fhOpenReporter; window.fhRenderReporterModal = fhRenderReporterModal; window.fhTick = fhTick;
window.fhBind = fhBind; window.labOrderCardHtml = labOrderCardHtml; window.labOrderListHtml = labOrderListHtml; window.labRefGaugesHtml = labRefGaugesHtml; window.labReportHtml = labReportHtml; window.labOverviewHtml = labOverviewHtml;
window.labBind = labBind; window.labOnEnter = labOnEnter; window.labWatchContext = labWatchContext; window.LAB_U_MAX = LAB_U_MAX; window.LAB_U_FAM = LAB_U_FAM; window.labUStations = labUStations;
window.labUPanelForStation = labUPanelForStation; window.labUImgFor = labUImgFor; window.labUFmt = labUFmt; window.labULoad = labULoad; window.labULoadImages = labULoadImages; window.labURRect = labURRect;
window.labUDrawStation = labUDrawStation; window.labUDrawAll = labUDrawAll; window.labUList = labUList; window.labULiveDec = labULiveDec; window.labUSubText = labUSubText; window.labURender = labURender;
window.labUOpen = labUOpen; window.labUNav = labUNav; window.labUClose = labUClose; window.labUBind = labUBind; window.buildLabFloor = buildLabFloor;
})();
