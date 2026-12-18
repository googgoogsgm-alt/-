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

/* 캔버스 텍스처 — 연구실 화면은 1400×602·420×500 처럼 NPOT(2의 거듭제곱 아님)이라
   폰 GPU 에서 밉맵을 만들지 못하면 **멀리서 검게** 보인다(2026-12-08 실서버에서 확인).
   밉맵 없이 선형 필터로만 올린다 — 가까이서도 멀리서도 반드시 보이게. */
function labCanvasTex(cv) {
  var t = new THREE.CanvasTexture(cv);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = maxAniso;
  return t;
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
  var ring = new THREE.Mesh(new THREE.RingGeometry(2.05, 2.22, 64),
    new THREE.MeshBasicMaterial({ color: 0x4fd8d2, transparent: true, opacity: 0.42, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, Y + 0.014, 2.4);
  g.add(ring);
  var ring2 = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.28, 64),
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
  /* 동·서 — 아래 1m 네이비 띠 + 위는 통유리(바다·독도가 보인다) */
  [R.x0, R.x1].forEach(function (x) {
    var fx = x === R.x0 ? x + 0.2 : x - 0.2;
    g.add(twBox(0.36, 1.0, d, x, Y + 0.5, cz, M.navy));
    g.add(twBox(0.36, 0.06, d, x, Y + 1.03, cz, M.gold));
    var gh = R.h - 1.12;
    g.add(twBox(0.06, gh, d, x, Y + 1.06 + gh / 2, cz, M.glass));
    for (var mz = R.z0 + 1.6; mz < R.z1; mz += 3.0) {
      g.add(twBox(0.12, gh, 0.1, fx, Y + 1.06 + gh / 2, mz, M.goldDark));
    }
  });

  /* 벽 충돌 — 3층(level 3) */
  state.colliders.push({ type: 'box', x: R.x0, z: cz, hw: 0.3, hd: d / 2, level: 3 });
  state.colliders.push({ type: 'box', x: R.x1, z: cz, hw: 0.3, hd: d / 2, level: 3 });
  state.colliders.push({ type: 'box', x: cx, z: R.z0, hw: w / 2, hd: 0.3, level: 3 });
  state.colliders.push({ type: 'box', x: cx, z: R.z1, hw: w / 2, hd: 0.3, level: 3 });
  /* 연구대 줄 — 책상 띠를 통째로 막아 책상을 뚫고 지나가지 않게 */
  state.colliders.push({ type: 'box', x: -7.55, z: cz, hw: 0.62, hd: 8.6, level: 3 });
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
  cv.width = 1024; cv.height = 512;
  var tex = labCanvasTex(cv);
  var mesh = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  mesh.position.set(bx, by, pz);
  g.add(mesh);
  mesh.userData.hit = { kind: 'lab-board' };
  state.pickable.push(mesh);
  LAB.board.cv = cv; LAB.board.ctx = cv.getContext('2d'); LAB.board.tex = tex; LAB.board.mesh = mesh;
  labDrawBoard();      // 데이터가 오기 전 '동기화 중' 화면이라도 먼저 그려 둔다(검은 판 방지)

  /* 스캔 라인 — 천천히 위아래로 훑는 레이더 */
  var scan = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.1, 0.16),
    new THREE.MeshBasicMaterial({ color: 0x7ff3ea, transparent: true, opacity: 0.22, toneMapped: false,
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
  c.strokeStyle = 'rgba(95,214,208,.09)';
  c.lineWidth = 1;
  for (var gx = 0; gx < W; gx += 34) { c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, H); c.stroke(); }
  for (var gy = 0; gy < H; gy += 34) { c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke(); }
  c.strokeStyle = 'rgba(216,179,68,.42)';
  c.lineWidth = 3;
  c.strokeRect(7, 7, W - 14, H - 14);

  /* 내용은 1400×602 로 짜여 있다 — POT(2:1) 캔버스에 비율 그대로 가운데 앉힌다 */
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
  c.fillStyle = '#7fa6ba';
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
  c.fillStyle = 'rgba(160,200,220,.55)';
  c.fillText('종목', COL.name, rowTop);
  c.fillText('현재가', COL.price, rowTop);
  c.fillText('변곡 판정', COL.verdict, rowTop);
  c.fillText('1주', COL.h1, rowTop);
  c.fillText('1개월', COL.h2, rowTop);
  c.fillText('3개월', COL.h3, rowTop);
  c.textAlign = 'center';
  c.fillStyle = 'rgba(255,233,176,.82)';
  c.fillText('👑 회장님 지시', COL.order, rowTop);
  c.textAlign = 'left';
  c.strokeStyle = 'rgba(216,179,68,.26)';
  c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(COL.sep, rowTop - 12); c.lineTo(COL.sep, rowBottom); c.stroke();
  active.slice(0, nRows).forEach(function (st, i) {
    var y0 = rowTop + 30 + i * rowH;
    if (i % 2 === 0) {
      c.fillStyle = 'rgba(120,190,220,.055)';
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
    [[COL.h1, '1주'], [COL.h2, '1개월'], [COL.h3, '3개월']].forEach(function (hh) {
      var t = (st.trends || {})[hh[1]];
      c.fillStyle = t ? (t.arrow === '↗' ? '#7df0b0' : (t.arrow === '↘' ? '#ff9d9d' : '#c8d8e4')) : '#61798a';
      c.font = font(fArrow);
      c.fillText(t ? t.arrow : '·', hh[0], y0);
    });
    labOrderPill(c, COL.order, y0, labOrderOf(st), COL.orderW, pillH);
  });
  if (!active.length) {
    c.fillStyle = '#8fb6c8';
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
   🪑 연구대 18석 — 좌우 각 9석
   앞 11석 = 추적 종목, 뒤 7석 = 신규 상품 대기 슬롯
   ══════════════════════════════════════════════════════════════ */
function labBuildStations(g, R, Y, M) {
  var cx = (R.x0 + R.x1) / 2, cz = (R.z0 + R.z1) / 2;
  var zStart = -6.3, zStep = 1.9, per = 9;
  LAB.stations = [];
  for (var i = 0; i < LAB.BOOTHS; i++) {
    var side = i < per ? -1 : 1;               // -1 서쪽 · +1 동쪽
    var row = i % per;
    var z = zStart + row * zStep;
    var xIn = side < 0 ? 1 : -1;               // 안쪽(통로) 방향
    var grp = new THREE.Group();
    grp.position.set(0, Y, z);
    g.add(grp);

    var deskX = side * 7.6;
    var panelX = side * 9.02;
    var ry = side < 0 ? Math.PI / 2 : -Math.PI / 2;   // 평면이 통로(+/-x)를 향하게

    /* 연구대 상판 + 다리 + 발판 */
    grp.add(twBox(1.05, 0.07, 1.78, deskX, 0.79, 0, M.deskTop));
    grp.add(twBox(0.95, 0.05, 1.7, deskX, 0.74, 0, M.desk));
    [[-0.46, -0.78], [-0.46, 0.78], [0.46, -0.78], [0.46, 0.78]].forEach(function (q) {
      grp.add(twBox(0.07, 0.74, 0.07, deskX + q[0], 0.37, q[1], M.steel2));
    });
    grp.add(twBox(0.9, 0.05, 0.5, deskX + xIn * 0.1, 0.16, 0, M.steel2));
    /* 의자 — 통로 쪽에 낮게 */
    var seatX = deskX + xIn * 0.95;
    grp.add(twBox(0.46, 0.08, 0.46, seatX, 0.48, 0, M.desk));
    grp.add(twBox(0.46, 0.42, 0.07, seatX - xIn * 0.2, 0.69, 0, M.deskTop));
    grp.add(twCyl(seatX, 0, 0.06, 0.02, 0.46, 8, M.steel2, 0.06));

    /* (?v=87) 벽에 세운 판넬 — 회장님 지시대로 큰 판넬(1.74×1.74)·네이비 배경판·
       금색 테두리 4변·스탠드 조명은 전부 지우고, 책상 위에 있던 모니터를 벽(panelX) 눈높이로
       옮겨 똑바로 세웠다. (?v=88) "화면을 좀더 키워 너무작아 안보여" — 화면 0.60m → 1.15m.
       (?v=89) "좀더 키워줘" — 화면 1.15m → 1.50m · 눈높이 1.58m → 1.66m · 테두리 포함 1.65m
       — 이웃 슬롯(z 1.9m)과 0.32m 떨어지고, 아래 끝 0.87m 는 책상 상판(0.825m) 위다. */
    var PS = LAB.PANEL_SIZE, PY = LAB.PANEL_Y;
    grp.add(twBox(0.05, PS + 0.08, PS + 0.08, panelX, PY, 0, M.navyDeep));            // 얇은 받침판
    grp.add(twBox(0.28, 0.04, 0.04, panelX - xIn * 0.15, PY, 0, M.steel2));          // 벽 고정 받침대
    var fxp = panelX + xIn * 0.035, hsz = PS / 2 + 0.035;                            // 얇은 금색 테두리
    grp.add(twBox(0.03, 0.025, PS + 0.07, fxp, PY + hsz, 0, M.gold));
    grp.add(twBox(0.03, 0.025, PS + 0.07, fxp, PY - hsz, 0, M.gold));
    grp.add(twBox(0.03, PS + 0.07, 0.025, fxp, PY, -hsz, M.gold));
    grp.add(twBox(0.03, PS + 0.07, 0.025, fxp, PY, hsz, M.gold));

    var cv = document.createElement('canvas');
    /* (?v=89) 판넬이 1.50m 로 커졌지만 512px 텍스처를 그대로 둔다 — 768px 로 올려 비교해 보니
       폰 화면에서는 차이가 미미하고 텍스처 메모리만 2.25배(18장) 늘어 실기기 부담이 컸다.
       4~9m(3인칭 기본 시야)에서 종목명·현재가·판정은 512px 로도 또렷하다. */
    cv.width = 512; cv.height = 512;
    var tex = labCanvasTex(cv);
    /* 벽에 세운 작은 판넬 = 이 종목의 화면. 통로(+/-x)를 향해 똑바로 선다(기울이지 않는다). */
    var mon = new THREE.Mesh(new THREE.PlaneGeometry(PS, PS),
      new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide }));
    mon.position.set(panelX + xIn * 0.06, PY, 0);
    mon.rotation.y = ry;
    mon.userData.hit = { kind: 'lab', slot: i };
    grp.add(mon);
    state.pickable.push(mon);

    /* (?v=86→87) 보이지 않는 클릭 상자(pick)는 두지 않는다 — 화면에서 누른 자리와 레이저가
       어긋나 엉뚱한 종목이 열렸다. 3층은 **눈에 보이는 작은 판넬 네모와 전광판** 그대로
       pickAt() 의 2D 사각형 판정(labPick2D)으로 종목을 고른다. */

    LAB.stations.push({
      idx: i, side: side, z: z, deskX: deskX, panelX: panelX,
      group: grp, panel: null, monitor: mon, cv: cv, ctx: cv.getContext('2d'), tex: tex,
      anchor: { x: side * 5.95, z: z }
    });
  }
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
  labDrawBoard();
  for (var i = 0; i < LAB.stations.length; i++) labDrawStation(LAB.stations[i]);
  labRefreshTextures();
  setTimeout(labRefreshTextures, 600);
  setTimeout(labRefreshTextures, 2400);
  setTimeout(labRefreshTextures, 5000);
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

/* ══════════════════════════════════════════════════════════════
   🔒 (?v=123) 2층 본사(회의실·경리과) + 3층 변곡 연구실 — 회장님 전용 잠금
   · 관리자 PIN을 통과한 기기(mg_admin_device_v1 / mg_chairman_verified_v1)만 2·3층에 들어간다.
   · 엘리베이터·포털·텔레포트·좌석·setFloor API 모두 labLocked() 한 곳을 거친다.
   · 잠긴 동안에는 lab_research.json · accounting_books.json 도 요청조차 하지 않는다.
   ══════════════════════════════════════════════════════════════ */
var LAB_LOCK = { KEY: 'mg_admin_device_v1', KEY2: 'mg_chairman_verified_v1', unlocked: false, busy: false, where: '', pending: null };

/* 잠금 창의 제목·안내 — 가려는 곳(where)에 맞춰 2층·3층 모두 자연스럽게 보여 준다 */
function labLockCopy(where) {
  var w = String(where || '3F 변곡 연구실');
  var is2 = /^2F|^2층/.test(w);
  return {
    title: is2 ? '2층 본사 · 회장님 전용' : '회장님 전용 핵심 연구실',
    sub: is2
      ? '2층 회의실·경리과는 회장님 전용입니다.<br>관리자 PIN을 넣은 회장님만 들어갈 수 있습니다.'
      : '3층 변곡 연구실은 우리 회사 핵심 연구실입니다.<br>관리자 PIN을 넣은 회장님만 들어갈 수 있습니다.',
    msg: '🔒 ' + w + ' · 회장님 전용입니다 (관리자 PIN 필요)'
  };
}

function labLocked() {
  if (LAB_LOCK.unlocked) return false;
  try { if (localStorage.getItem(LAB_LOCK.KEY) === '1') return false; } catch (e) {}
  try { if (localStorage.getItem(LAB_LOCK.KEY2) === '1') return false; } catch (e) {}
  return true;
}

function labLockClose() {
  var m = $('labLockModal');
  if (m) hideOverlay('labLockModal');
}

/* where: 가려는 곳 이름 · run: PIN을 통과한 뒤에 할 일(그 층/그 자리로 이동).
   이미 인증된 기기면 창을 띄우지 않고 run 을 바로 실행한다 — PIN 한 번으로 2·3층이 모두 열린다. */
function labRequireAdmin(where, run) {
  if (!labLocked()) {
    if (typeof run === 'function') { try { run(); } catch (e) {} }
    return true;
  }
  LAB_LOCK.where = where || '3F 변곡 연구실';
  if (typeof run === 'function') LAB_LOCK.pending = run;
  var c = labLockCopy(LAB_LOCK.where);
  var ttl = $('lab-lock-title');
  if (ttl) ttl.textContent = c.title;
  var sub = $('lab-lock-sub');
  if (sub) sub.innerHTML = c.sub;
  var msg = $('lab-lock-msg');
  if (msg) { msg.textContent = c.msg; msg.style.color = ''; }
  var pin = $('lab-lock-pin');
  if (pin) pin.value = '';
  if (!$('labLockModal')) { toast(c.msg, 3200); return false; }
  showOverlay('labLockModal');
  setTimeout(function () { try { $('lab-lock-pin').focus(); } catch (e) {} }, 140);
  return false;
}

function labLockSubmit() {
  var el = $('lab-lock-pin');
  if (!el || LAB_LOCK.busy) return;
  var msg = $('lab-lock-msg');
  var pin = (el.value || '').trim();
  if (pin.length < 4) {
    if (msg) msg.textContent = '관리자 PIN은 4자리 이상입니다.';
    return;
  }
  LAB_LOCK.busy = true;
  var btn = $('lab-lock-go');
  if (btn) { btn.disabled = true; btn.textContent = '확인 중…'; }
  function done(res) {
    LAB_LOCK.busy = false;
    if (btn) { btn.disabled = false; btn.textContent = '🔓 인증'; }
    if (!res || !res.ok) {
      if (msg) msg.textContent = (res && res.error === 'net')
        ? 'PIN 확인 서버에 연결하지 못했습니다 — 잠시 후 다시 시도해 주세요.'
        : '🔒 PIN이 맞지 않습니다. 회장님만 들어갈 수 있습니다.';
      el.value = '';
      return;
    }
    try { if (typeof adminDeviceMark === 'function') adminDeviceMark(); } catch (e) {}
    try { localStorage.setItem(LAB_LOCK.KEY, '1'); } catch (e) {}
    LAB_LOCK.unlocked = true;
    /* (?v=123) 회장님 인증 — 희망이도 이 기기를 회장님으로 알아본다 */
    try { if (typeof heemangChairmanOn === 'function') heemangChairmanOn({ via: 'lab' }); } catch (e) {}
    LAB_ORDER.pin = pin;                       // 방금 넣은 PIN — 이번 접속 동안 서버 공유에 쓴다
    if (msg) msg.textContent = '🔓 인증되었습니다 — 가려던 곳으로 안내합니다.';
    if (msg) msg.style.color = '#7df0b0';
    setTimeout(function () {
      labLockClose();
      if (msg) msg.style.color = '';
      LAB.promise = null;
      labLoadData();
      try { labOrderLoad(true); } catch (e) {}
      /* (?v=123) 인증 직후에는 **방금 가려던 층/자리**로 바로 간다(2F 회의실 · 2F 경리과 · 3F) */
      var go = LAB_LOCK.pending;
      LAB_LOCK.pending = null;
      if (typeof go === 'function') { try { go(); return; } catch (e) {} }
      towerRide(3);
    }, 520);
  }
  try {
    if (typeof PANELS !== 'undefined' && PANELS && PANELS.verify) {
      PANELS.verify(pin).then(done).catch(function () { done({ ok: false, error: 'net' }); });
    } else {
      done({ ok: false, error: 'net' });
    }
  } catch (e) { done({ ok: false, error: 'net' }); }
}

function labLockBind() {
  var m = $('labLockModal');
  if (!m || m.__labLockBound) return;
  m.__labLockBound = true;
  var cl = $('lab-lock-close');
  if (cl) cl.addEventListener('click', labLockClose);
  m.addEventListener('click', function (e) {
    if (e.target === m && performance.now() - state.modalOpenedAt > 400) labLockClose();
  });
  var go = $('lab-lock-go');
  if (go) go.addEventListener('click', labLockSubmit);
  var pin = $('lab-lock-pin');
  if (pin) pin.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); labLockSubmit(); }
  });
}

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
  return '<div class="lab-pos">' +
    '<div class="ph">📈 매매중 · ' + (String(p.side) === 'sell' ? '매도' : '매수') +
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
    if (typeof document === 'undefined' || !document.hidden) { try { labLoadPositions(true); } catch (e) {} }
  }
  var sc = LAB.board.scan;
  if (sc) {
    var k = (Math.sin(t * 0.55) + 1) / 2;
    sc.position.y = (TW.LAB.y + 2.48) - 1.72 + k * 3.44;
    sc.material.opacity = 0.12 + 0.14 * Math.abs(Math.sin(t * 1.4));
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

function labEsc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m];
  });
}
function labMoney(v) { return v == null ? '—' : String(v); }

function labOpen(idx) {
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
      /* (?v=112) 회장님 지시 — P10/P50/P90 백분위 약어를 「도달 확률」 표기로 통일(3F 반대 변곡 창과 같은 방식).
         10%·50%·90% 분위 가격이므로 P10=그 가격 이상에 있을 확률 90%, P90=10%. 작은 값부터 도달 90%→50%→10%. */
      '<div class="tr-q"><span>도달 90%</span><b>' + labEsc(t.p10_fmt) + '</b></div>' +
      '<div class="tr-q mid"><span>도달 50%</span><b>' + labEsc(t.p50_fmt) + '</b></div>' +
      '<div class="tr-q"><span>도달 10%</span><b>' + labEsc(t.p90_fmt) + '</b></div>' +
      '<div class="tr-foot"><span>상승확률 ' + (t.up_pct == null ? '—' : t.up_pct + '%') + '</span>' +
        '<span class="' + (low ? 'warn' : '') + '">적중 ' + hit + '</span></div>' +
    '</div>';
  }).join('');
  var notes = hs.map(function (h) {
    var t = (s.trends || {})[h];
    if (!t || !t.note) return '';
    /* (?v=112) 서버가 만든 안내 문구의 P10~P90 약어도 화면에서 「도달」 표기로 바꿔 읽는다(데이터는 그대로). */
    var ntx = String(t.note).replace(/P10\s*[~∼〜-]\s*P90\s*커버리지/g, '도달 90~10% 구간 포함률')
                              .replace(/P10\s*[~∼〜-]\s*P90/g, '도달 90~10% 구간');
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
     (도달 75%/50%/25%) · 보유 종목의 1차 목표 선행 vs 손절 선행 · 승패 누적(적중/채점)
     (?v=111) 회장님 지시 — 백분위(P25/P50/P75) 표기를 '도달 75%/50%/25%'로 바꾼다.
     가까운 여력일수록 도달 확률이 높다는 뜻이라 작은 값(P25)이 '도달 75%'가 된다.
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
  /* (?v=111) 백분위 → '도달 확률' 표기. P25=가장 가까운 여력=도달 75%, P75=가장 먼 여력=도달 25%. */
  var upsCells = [['0.25', '도달 75%'], ['0.5', '도달 50%'], ['0.75', '도달 25%']].map(function (k) {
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
      '<div class="lab-h2">' + upLabel + ' (도달 75% / 50% / 25%)</div>' +
      '<div class="lab-fi-ups">' + upsCells + '</div>' +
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
  return show;
}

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
        '<li><b>추세 예측</b> — 1주·1개월·3개월 가격 분포를 <b>도달 90% · 50% · 10%</b>로 표기합니다(도달 90% = 그 가격 이상에 있을 확률 90%, 도달 10% = 10%). 오른쪽 숫자가 도달 50% 예상가이며, Walk-Forward 적중률 55% 미만은 신호로 쓰지 않고 관망합니다.</li>' +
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

function buildLabFloor() {
  if (LAB.ext) return LAB.group;
  LAB.BOOTHS = 18;
  labBuildExterior();
  labBuildInterior();
  labBind();
  labLockBind();
  labFiBind();
  labWatchContext();
  labLoadData();
  return LAB.group;
}
