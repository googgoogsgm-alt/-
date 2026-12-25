/* journal27.js — ?v=153 1단계-B 지연 로딩 청크 · 원본 src/journal27.js · build.py 가 생성(직접 수정하지 말 것) */
(function () {
'use strict';
var G = window.__G;
var $ = G.$; var OUT_LAYER = G.OUT_LAYER; var PANELS = G.PANELS; var REALTIME = G.REALTIME; var adminDeviceRemembered = G.adminDeviceRemembered; var hideOverlay = G.hideOverlay; var labCanvasTex = G.labCanvasTex; var labEsc = G.labEsc; var labLocked = G.labLocked; var makeNameTag = G.makeNameTag; var setLayerDeep = G.setLayerDeep; var showOverlay = G.showOverlay; var state = G.state; var toast = G.toast; var TW = G.TW; var twBox = G.twBox; var twCyl = G.twCyl; var twLuxMats = G.twLuxMats; var twMarbleTexture = G.twMarbleTexture; var twRoomMats = G.twRoomMats; var twTextTexture = G.twTextTexture;
/* ══════════════════════════════════════════════════════════════════════════
   📜 (?v=81) 27F 「2027 매매일지 기록관」
   ──────────────────────────────────────────────────────────────────────────
   (2026-12-09 지시: "매년 매매 승패를 기록하는 매매일지 층을 1개 먼저 만들자.
    2027년이니 27층, 방 이름은 2027 매매일지 기록관. 방문객은 누구나 올라와
    구경하고 승률을 볼 수 있고, 일지 작성·승/패 기록·쇼츠/이미지 불러오기
    편집은 관리자 PIN 을 넣은 회장님만.")

   · 자리  27층 = SEA 9m + 27 × 3.5m = 103.5m. 두 날개 타워(안쪽 면 x ±18.5)
           사이 허공에 매단 유리 기록관 — 1·2·3·120·200층 어느 것과도 겹치지 않는다.
   · 구조  바깥(OUT_LAYER) = 바닥 아래 마감·사방 통유리·금장 프레임·지붕·연결 복도
           안쪽(층 0) = 바닥·요약 전광판·매매일지 판넬 16개 — 27F 에 있을 때만 켠다.
   · 바닥  판을 만든 직후 Box3 로 윗면을 실측해 TW.Y27_WALK 에 넣는다(아바타 안착).
   · 데이터 매매일지 1건 = 슬롯 1~16. 저장은 두 겹 —
            ① 이 기기 localStorage(mg_journal27_v1) — 사진 원본까지 그대로
            ② 서버 Supabase gallery_panels — 방문객 누구나 같은 일지를 본다
               (새 SQL 없이 기존 표·RPC 를 그대로 쓴다. 전시관의 __art_media__ 처럼
                ticker_id 를 저장 키로 쓰는 방식. ticker_id = j27e<슬롯>,
                j27e<슬롯>n<번호> = 복기 메모 줄. title 120자 제한 때문에
                한 줄에 담고 남는 복기는 n1·n2… 줄로 나눠 담는다.)
   · 권한  작성·수정·삭제는 관리자 PIN 인증 기기 + PIN 입력이 있어야 서버에 저장된다.
           PIN 없이 저장하면 이 기기에만 남고, 그 사실을 창에 그대로 적는다.
   · (?v=126) 자동 연동 — 연구소가 만드는 journal_2027.json(청산 기록·연간 성적표)을
           방에 들어올 때·주기적으로 fetch 해서 판넬·전광판·목록·상세에 그대로 그린다.
           손으로 적은 일지(Supabase j27e*)와 같은 종목·같은 진입일이면 한 칸으로 합치고
           (자동 기록이 내용을, 손 기록이 사진·쇼츠를 맡는다), 겹치지 않으면 빈 칸에 앉힌다.
           자동 기록은 창에서 읽기 전용 — 원본은 저장소의 journal_2027.json 한 곳이다.
   ══════════════════════════════════════════════════════════════════════════ */

var J27 = {
  YEAR: 2027,
  SLOTS: 16,
  KEY: 'mg_journal27_v1',
  FILE: 'journal_2027.json',   // (?v=126) 연구소가 만드는 자동 매매일지
  auto: null, autoAt: 0, autoPromise: null, autoErr: '',
  manual: [],                  // 손으로 적은 일지(서버 j27e* · 이 기기) — 자동 기록과 합치기 전 원본
  TINY: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  entries: [],            // 슬롯 순서대로 — 자동(journal_2027.json) + 손 기록을 합친 화면용 목록
  filter: 'all',          // all | win | loss
  source: 'local',        // local | server
  loading: false, promise: null,
  group: null, ext: null, panels: [], board: null, chips: {}, cur: -1, view: 'list',
  pin: '',                // 이번 접속에서만 쓰는 관리자 PIN(저장하지 않는다)
  busy: false, repaintAt: null,
  WALK: 3.1, REACH: 6.5
};

/* ══════════════════════════════════════════════════════════════
   📐 값 도우미 — 성적표 계산
   ══════════════════════════════════════════════════════════════ */
function j27Num(v) {
  var n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.+-]/g, ''));
  return isFinite(n) ? n : 0;
}
function j27PctText(v) {
  var s = String(v == null ? '' : v).trim();
  if (!s) return '—';
  var n = j27Num(s);
  /* '0' 은 0% 로 적고, '보유중' 같은 글은 그대로 둔다 */
  if (!n && !/^[+-]?0(\.0+)?$/.test(s)) return s;
  return (n > 0 ? '+' : '') + (Math.round(n * 100) / 100) + '%';
}
function j27Entry(slot) {
  for (var i = 0; i < J27.entries.length; i++) if (J27.entries[i].slot === slot) return J27.entries[i];
  return null;
}
function j27Sorted() {
  return J27.entries.slice().filter(function (e) { return e && e.symbol; }).sort(function (a, b) {
    var ad = a.exit || a.entry || '', bd = b.exit || b.entry || '';
    if (ad !== bd) return ad < bd ? 1 : -1;      // 최근 것부터
    return a.slot - b.slot;
  });
}
function j27Summary(list) {
  list = list || J27.entries;
  var w = 0, l = 0, h = 0, pnl = 0, n = 0, usd = 0, usdN = 0;
  for (var i = 0; i < list.length; i++) {
    var e = list[i];
    if (!e || !e.symbol) continue;
    n++;
    if (e.result === 'win') w++;
    else if (e.result === 'loss') l++;
    else h++;
    pnl += j27Num(e.pnl);
    if (typeof e.pnlUsd === 'number' && isFinite(e.pnlUsd)) { usd += e.pnlUsd; usdN++; }
  }
  var decided = w + l;
  return {
    n: n, w: w, l: l, h: h,
    rate: decided ? Math.round((w / decided) * 1000) / 10 : 0,
    pnl: Math.round(pnl * 100) / 100,
    usd: Math.round(usd * 100) / 100, usdN: usdN
  };
}
function j27FirstFree() {
  for (var s = 1; s <= J27.SLOTS; s++) if (!j27Entry(s)) return s;
  return 0;
}
function j27ResultText(r) {
  return r === 'win' ? '🏆 승' : (r === 'loss' ? '📉 패' : (r === 'hold' ? '⏳ 보유중' : '—'));
}
function j27ResultColor(r) {
  return r === 'win' ? '#3fe08a' : (r === 'loss' ? '#ff7d7d' : (r === 'hold' ? '#7fc4ff' : '#8fa6b8'));
}
function j27Field(v) {
  return String(v == null ? '' : v).replace(/[|\r\n]+/g, '·').trim();
}

/* ══════════════════════════════════════════════════════════════
   📊 (?v=126) 자동 연동 — journal_2027.json
   ──────────────────────────────────────────────────────────────
   연구소가 한 시간마다 새로 쓰는 매매일지(청산 기록 · 연간 성적표)를
   방에 들어올 때 · 2분마다 · 실시간 신호에 다시 읽는다.
   파일이 없거나 읽히지 않으면(오프라인·file://) 손 기록만으로 그대로 동작한다.
   ══════════════════════════════════════════════════════════════ */
function j27UsdNum(v) {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  var s = String(v == null ? '' : v).replace(/[$,\s]/g, '');
  if (!s) return null;
  var n = parseFloat(s);
  return isFinite(n) ? n : null;
}
function j27Comma(n) {
  var s = String(Math.abs(Math.round(n))), out = '';
  for (var i = 0; i < s.length; i++) {
    if (i && (s.length - i) % 3 === 0) out += ',';
    out += s.charAt(i);
  }
  return out;
}
/* 실현손익 표기 — -$1,641 / +$3,300 */
function j27UsdText(v) {
  var n = j27UsdNum(v);
  if (n == null) return '—';
  return (n > 0 ? '+' : (n < 0 ? '-' : '')) + '$' + j27Comma(n);
}
function j27UsdColor(v) {
  var n = j27UsdNum(v);
  if (n == null) return '#cfe2ee';
  return n > 0 ? '#7ef2b4' : (n < 0 ? '#ff9d9d' : '#cfe2ee');
}
/* 진입가·청산가 — 값 크기에 맞춰 소수 자리를 줄인다(0.65731 / 889.4 / 3.689) */
function j27PriceText(v) {
  var n = typeof v === 'number' ? v : j27UsdNum(v);
  if (n == null) return '—';
  var a = Math.abs(n);
  var s = a >= 100 ? n.toFixed(2) : (a >= 10 ? n.toFixed(3) : n.toFixed(5));
  s = s.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
  return s;
}
/* 같은 매매인지 가리는 열쇠 — 종목 + 진입일 */
function j27KeyOf(e) {
  if (!e || !e.symbol) return '';
  var d = String(e.entry_date || e.entry || '').slice(0, 10);
  return String(e.symbol).toUpperCase() + '|' + d;
}

/* 파일의 entries → 화면용 일지 항목(손 기록과 같은 모양) */
function j27AutoEntries() {
  var d = J27.auto;
  if (!d || !d.entries || !d.entries.length) return [];
  var out = [];
  for (var i = 0; i < d.entries.length; i++) {
    var e = d.entries[i];
    if (!e || !e.symbol) continue;
    var pct = (typeof e.return_pct === 'number') ? e.return_pct : j27UsdNum(e.return_pct);
    var usd = (typeof e.pnl_usd === 'number') ? e.pnl_usd : j27UsdNum(e.pnl_usd);
    var res = (e.result === 'win' || e.result === 'loss' || e.result === 'hold') ? e.result : 'hold';
    out.push({
      slot: 0, auto: true, autoId: e.id || '', autoNo: e.no || (i + 1),
      symbol: String(e.symbol).toUpperCase(), name: e.name || '',
      side: e.side === 'sell' ? 'sell' : 'buy',
      entry: String(e.entry_date || e.entry || '').slice(0, 10),
      exit: String(e.exit_date || e.exit || '').slice(0, 10),
      entryPrice: e.entry_price, exitPrice: e.exit_price,
      holdDays: e.hold_days, returnPct: pct, pnlUsd: usd,
      pnl: (pct == null ? '' : String(pct)),
      reason: e.reason || '', exitReason: e.exit_reason || '',
      notes: e.notes || '', analysis: e.analysis || null,
      measures: e.measures || [], lesson: e.lesson || '',
      mfePct: e.mfe_pct, maePct: e.mae_pct, maeAt: e.mae_at || '',
      srcKind: e.source || 'manual',
      note: e.reason || '',      // 판넬·카드의 한 줄은 진입 근거
      photo: '', yt: '',
      result: res
    });
  }
  return out;
}

/* 자동 기록의 짧은 한 줄 — 판넬·카드에 쓰는 원인 첫머리 */
function j27AutoLine(e) {
  if (!e) return '';
  var a = e.analysis || {};
  var cs = a.causes || [];
  if (cs.length && cs[0].title) {
    var no = Number(cs[0].no) || 1;
    var mark = ['①', '②', '③', '④', '⑤'][no - 1] || (no + '.');
    return '원인 ' + mark + ' ' + cs[0].title;
  }
  if (a.summary) return a.summary;
  if (e.reason) return e.reason;
  return e.notes || '';
}

function j27AutoApply(d) {
  J27.auto = (d && d.entries) ? d : null;
  J27.autoErr = J27.auto ? '' : 'empty';
  J27.autoAt = (typeof state !== 'undefined' && state && state.elapsed) || 0;
  j27Merge();
  return J27.auto;
}

function j27AutoFetch(force) {
  var now = (typeof state !== 'undefined' && state && state.elapsed) || 0;
  if (!force && J27.autoAt && now - J27.autoAt < 120) return Promise.resolve(J27.auto);
  if (J27.autoPromise) return J27.autoPromise;
  if (!window.fetch || location.protocol === 'file:') return Promise.resolve(J27.auto);
  J27.autoPromise = fetch(J27.FILE + '?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (d) { J27.autoPromise = null; return j27AutoApply(d); })
    .catch(function () {
      J27.autoPromise = null;
      J27.autoErr = J27.auto ? '' : 'fail';      // 한 번 읽은 파일은 지우지 않는다
      return J27.auto;
    });
  return J27.autoPromise;
}

/* 손 기록 + 자동 기록을 한 목록으로 — 같은 매매는 한 칸에(자동이 내용, 손이 사진·쇼츠) */
function j27Merge() {
  var man = (J27.manual || []).slice();
  var used = {}, byKey = {}, out = [];
  man.forEach(function (m) {
    if (!m) return;
    m._merged = false;
    if (!m.symbol) return;
    used[m.slot] = 1;
    byKey[j27KeyOf(m)] = m;
  });
  var autos = j27AutoEntries();
  autos.forEach(function (a, i) {
    var m = byKey[j27KeyOf(a)] || null;
    var slot = m ? m.slot : 0;
    if (!slot) {
      for (var s = 1; s <= J27.SLOTS; s++) { if (!used[s]) { slot = s; break; } }
    }
    if (!slot) slot = 100 + i;                  // 16칸이 다 차도 목록·상세에서는 읽힌다
    used[slot] = 1;
    a.slot = slot;
    if (m) {
      a.photo = m.photo || '';
      a.yt = m.yt || '';
      a._notes = m._notes || 0;
      a.manualSlot = m.slot;
      /* 손으로 적은 복기가 더 길면 그것도 남긴다(자동 복기와 다를 때만) */
      if (m.note && a.notes && m.note !== a.notes && m.note.indexOf(a.notes) !== 0) a.manualNote = m.note;
      m._merged = true;
    }
    out.push(a);
  });
  man.forEach(function (m) { if (m && m.symbol && !m._merged) out.push(m); });
  out.sort(function (a, b) { return a.slot - b.slot; });
  J27.entries = out;
  j27RefreshAll();
  var box = document.getElementById('j27Modal');
  if (box && !box.classList.contains('hidden')) j27Render();
}

/* ══════════════════════════════════════════════════════════════
   💾 저장 — 이 기기 + 서버(gallery_panels)
   ══════════════════════════════════════════════════════════════ */
function j27LocalRead() {
  try {
    var raw = localStorage.getItem(J27.KEY);
    if (!raw) return [];
    var o = JSON.parse(raw);
    var list = (o && o.entries) || [];
    return list.filter(function (e) { return e && e.slot >= 1 && e.slot <= J27.SLOTS; });
  } catch (e) { return []; }
}
function j27LocalWrite(list) {
  function pack(keepPhotos) {
    return JSON.stringify({
      v: 1, at: new Date().toISOString(),
      entries: (list || []).map(function (e) {
        var o = {};
        for (var k in e) if (k.charAt(0) !== '_') o[k] = e[k];
        if (!keepPhotos) o.photo = '';
        return o;
      })
    });
  }
  try { localStorage.setItem(J27.KEY, pack(true)); return true; }
  catch (e) {
    /* 폰 저장소가 꽉 차면 사진은 빼고 글만 남긴다(멈추는 것보다 낫다) */
    try { localStorage.setItem(J27.KEY, pack(false)); } catch (e2) {}
    return false;
  }
}
function j27SetEntries(list) {
  J27.manual = list.slice().sort(function (a, b) { return a.slot - b.slot; });
  j27Merge();
}

/* 서버 한 줄 읽기 — ticker_id 가 j27e 로 시작하는 줄만 */
function j27ServerFetch() {
  if (typeof PANELS === 'undefined' || !PANELS.online()) return Promise.resolve(null);
  var q = 'gallery_panels?select=ticker_id,slot_no,title,kind,image_url' +
    '&ticker_id=like.j27e*&order=ticker_id.asc';
  return PANELS.rest(q).then(function (rows) { return rows || []; }).catch(function () { return null; });
}
function j27ParseMeta(t) {
  if (!t || t.slice(0, 3) !== 'J1|') return null;
  var p = String(t).split('|');
  if (p[0] !== 'J1') return null;
  var sym = (p[1] || '').trim();
  if (!sym) return null;
  return {
    symbol: sym,
    side: p[2] === 's' ? 'sell' : 'buy',
    entry: p[3] || '', exit: p[4] || '',
    result: (p[5] === 'win' || p[5] === 'loss' || p[5] === 'hold') ? p[5] : 'hold',
    pnl: p[6] || '', yt: p[7] || ''
  };
}
function j27FromRows(rows) {
  var map = {}, notes = {};
  (rows || []).forEach(function (r) {
    if (!r || !r.ticker_id) return;
    var m = /^j27e(\d+)(?:n(\d+))?$/.exec(String(r.ticker_id));
    if (!m) return;
    var slot = Number(m[1]);
    if (!(slot >= 1 && slot <= J27.SLOTS)) return;
    if (m[2]) {
      if (r.kind === 'empty' || !r.title) return;
      notes[slot] = notes[slot] || [];
      notes[slot].push({ k: Number(m[2]), t: String(r.title) });
      return;
    }
    if (r.kind === 'empty') { map[slot] = null; return; }
    var meta = j27ParseMeta(r.title);
    if (!meta) return;
    var img = r.image_url || '';
    meta.slot = slot;
    meta.photo = (img && img !== J27.TINY && img.indexOf('data:image') === 0) ? img : '';
    meta.note = '';
    meta._notes = 0;
    meta._srv = true;
    map[slot] = meta;
  });
  Object.keys(notes).forEach(function (s) {
    var e = map[Number(s)];
    if (!e) return;
    var arr = notes[s].sort(function (a, b) { return a.k - b.k; });
    e.note = arr.map(function (x) { return x.t; }).join('');
    e._notes = arr.length;
  });
  var out = [];
  Object.keys(map).forEach(function (k) { if (map[k]) out.push(map[k]); });
  return out.sort(function (a, b) { return a.slot - b.slot; });
}

function j27Load(force) {
  if (J27.loading) return J27.promise;
  var local = j27LocalRead();
  if (local.length && !J27.manual.length) {
    J27.manual = local;
    J27.source = 'local';
    j27Merge();
  }
  J27.loading = true;
  /* 서버 손 기록과 자동 파일을 함께 읽는다 — 어느 하나가 늦거나 실패해도 나머지로 그린다 */
  J27.promise = Promise.all([j27ServerFetch(), j27AutoFetch(force)]).then(function (res) {
    J27.loading = false;
    var rows = res[0];
    if (rows === null) {
      /* 서버 없음/실패 — 이 기기 값 유지(이미 읽어 둔 서버 값도 지우지 않는다) */
      if (!J27.manual.length) { J27.manual = local; if (local.length) J27.source = 'local'; }
      j27Merge();
      return J27.entries;
    }
    var remote = j27FromRows(rows);
    var remoteSlots = {};
    remote.forEach(function (e) { remoteSlots[e.slot] = 1; });
    /* 이 기기에서만 저장된(서버 저장 실패) 일지는 지우지 않고 합친다 */
    local.forEach(function (e) {
      if (remoteSlots[e.slot]) return;
      if (e._dirty) remote.push(e);
    });
    remote.sort(function (a, b) { return a.slot - b.slot; });
    J27.manual = remote;
    J27.source = 'server';
    j27Merge();
    return J27.entries;
  });
  return J27.promise;
}

function j27SaveRow(tickerId, title, image, pin) {
  return PANELS.rest('rpc/save_gallery_panel', {
    method: 'POST',
    body: {
      pin_input: pin, p_ticker_id: tickerId, p_slot_no: 2,
      p_video_id: null, p_title: String(title || '').slice(0, 118),
      p_kind: 'image', p_image_url: image || J27.TINY
    }
  }).then(function (res) {
    var r = (Object.prototype.toString.call(res) === '[object Array]') ? res[0] : res;
    if (!r || !r.ok) throw new Error((r && r.error) || 'save');
    return r;
  });
}
function j27ClearRow(tickerId, pin) {
  return PANELS.rest('rpc/clear_gallery_panel', {
    method: 'POST',
    body: { pin_input: pin, p_ticker_id: tickerId, p_slot_no: 2 }
  }).then(function (res) {
    var r = (Object.prototype.toString.call(res) === '[object Array]') ? res[0] : res;
    if (!r || !r.ok) throw new Error((r && r.error) || 'clear');
    return r;
  });
}
function j27Chain(list, fn) {
  return list.reduce(function (p, item) {
    return p.then(function () { return fn(item); });
  }, Promise.resolve());
}
function j27Chunks(note) {
  var s = String(note || '').replace(/\s+/g, ' ').trim();
  var out = [], MAX = 108;
  for (var i = 0; i < s.length && out.length < 6; i += MAX) out.push(s.slice(i, i + MAX));
  return out;
}

/* 일지 1건 저장 — 이 기기 먼저, PIN 이 있으면 서버에도 */
function j27SaveEntry(entry, pin) {
  var local = (J27.manual || []).filter(function (e) { return e.slot !== entry.slot; });
  local.push(entry);
  local.sort(function (a, b) { return a.slot - b.slot; });
  J27.manual = local;
  j27LocalWrite(local);
  j27Merge();

  if (!pin || typeof PANELS === 'undefined' || !PANELS.online()) {
    entry._pending = true; entry._dirty = true;
    j27LocalWrite(local);
    return Promise.resolve({ ok: true, mode: 'local' });
  }
  var idx = entry.slot;
  var meta = ['J1', j27Field(entry.symbol), entry.side === 'sell' ? 's' : 'b',
    entry.entry || '', entry.exit || '', entry.result || 'hold',
    j27Field(entry.pnl), (entry.yt || '')].join('|');
  var chunks = j27Chunks(entry.note);
  var rows = [{ id: 'j27e' + idx, title: meta, image: entry.photo || J27.TINY }];
  for (var k = 0; k < chunks.length; k++) {
    rows.push({ id: 'j27e' + idx + 'n' + (k + 1), title: chunks[k], image: J27.TINY });
  }
  var prevNotes = entry._notes || 0;
  J27.busy = true;
  return j27Chain(rows, function (r) { return j27SaveRow(r.id, r.title, r.image, pin); })
    .then(function () {
      var extra = [];
      for (var k2 = chunks.length + 1; k2 <= prevNotes; k2++) extra.push('j27e' + idx + 'n' + k2);
      return j27Chain(extra, function (id) { return j27ClearRow(id, pin); });
    })
    .then(function () {
      entry._notes = chunks.length;
      entry._srv = true; entry._pending = false; entry._dirty = false;
      j27LocalWrite(J27.manual);
      J27.busy = false;
      return { ok: true, mode: 'server' };
    })
    .catch(function (e) {
      J27.busy = false;
      entry._pending = true; entry._dirty = true;      // 이 기기에는 남아 있다
      j27LocalWrite(J27.manual);
      return { ok: false, error: (e && e.message) || 'net', mode: 'local' };
    });
}

function j27DeleteEntry(slot, pin) {
  var e = j27Entry(slot);
  J27.manual = (J27.manual || []).filter(function (x) { return x.slot !== slot; });
  j27LocalWrite(J27.manual);
  j27Merge();
  if (!pin || typeof PANELS === 'undefined' || !PANELS.online()) return Promise.resolve({ ok: true, mode: 'local' });
  /* 서버에서 이 슬롯이 실제로 쓴 줄(본줄 + 복기 줄)을 먼저 확인한 뒤 그 줄만 지운다.
     (이 기기가 그 일지를 읽지 못한 상태에서 지워도 복기 줄이 남지 않게) */
  var q = 'gallery_panels?select=ticker_id&ticker_id=like.j27e' + slot + '*';
  return PANELS.rest(q).then(function (rows) {
    var ids = ['j27e' + slot];
    (rows || []).forEach(function (r) {
      var id = r && r.ticker_id;
      if (id && ids.indexOf(id) < 0) ids.push(id);
    });
    var n = (e && e._notes) || 0;
    for (var k = 1; k <= n; k++) if (ids.indexOf('j27e' + slot + 'n' + k) < 0) ids.push('j27e' + slot + 'n' + k);
    return j27Chain(ids, function (id) { return j27ClearRow(id, pin); });
  })
    .then(function () { return { ok: true, mode: 'server' }; })
    .catch(function (err) { return { ok: false, error: (err && err.message) || 'net', mode: 'local' }; });
}

/* ══════════════════════════════════════════════════════════════
   🎨 캔버스 — 요약 전광판 · 매매일지 판넬
   ══════════════════════════════════════════════════════════════ */
var J27_FONT = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
var J27_THUMB = {};        // url → {img, ok, pending}

function j27Round(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function j27Fit(c, text, maxW, size, weight) {
  var s = size;
  c.font = (weight || 900) + ' ' + s + 'px ' + J27_FONT;
  while (s > 10 && c.measureText(text).width > maxW) { s -= 1; c.font = (weight || 900) + ' ' + s + 'px ' + J27_FONT; }
  return s;
}
function j27Wrap(c, text, x, y, maxW, lh, maxLines) {
  var words = String(text || '').split(/\s+/), line = '', lines = [];
  for (var i = 0; i < words.length; i++) {
    var t = line ? line + ' ' + words[i] : words[i];
    if (c.measureText(t).width > maxW && line) {
      lines.push(line); line = words[i];
      if (lines.length >= maxLines) break;
    } else line = t;
  }
  if (line && lines.length < maxLines) lines.push(line);
  for (var j = 0; j < lines.length; j++) {
    var s = lines[j];
    if (j === lines.length - 1 && lines.length >= maxLines) {
      while (c.measureText(s + '…').width > maxW && s.length > 1) s = s.slice(0, -1);
      s += '…';
    }
    c.fillText(s, x, y + j * lh);
  }
}
function j27Thumb(url) {
  if (!url) return null;
  var t = J27_THUMB[url];
  if (t && t.ok) return t.img;
  if (t && (t.pending || t.failed)) return null;
  J27_THUMB[url] = { pending: true };
  var im = new Image();
  im.crossOrigin = 'anonymous';
  im.onload = function () {
    J27_THUMB[url] = { ok: true, img: im };
    j27RefreshAll();
  };
  im.onerror = function () { J27_THUMB[url] = { failed: true }; };
  im.src = url;
  return null;
}
function j27ThumbUrl(e) {
  if (!e) return '';
  if (e.photo) return e.photo;
  if (e.yt) return 'https://i.ytimg.com/vi/' + e.yt + '/hqdefault.jpg';
  return '';
}

/* ── 연간 성적표 전광판 (1200×420) ── */
function j27DrawBoard() {
  var B = J27.board;
  if (!B || !B.ctx) return;
  var cv = B.cv, c = B.ctx, W = cv.width, H = cv.height;
  var S = j27Summary();
  c.clearRect(0, 0, W, H);
  var g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#081422'); g.addColorStop(0.55, '#0d2136'); g.addColorStop(1, '#06101c');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  /* 금장 격자 — 기록관 벽면 느낌 */
  c.strokeStyle = 'rgba(201,162,39,.12)'; c.lineWidth = 1;
  for (var x = 0; x <= W; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (var y = 0; y <= H; y += 70) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }

  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.fillStyle = '#ffe9b0';
  c.font = '900 52px ' + J27_FONT;
  c.fillText('📜 ' + J27.YEAR + ' 매매일지 기록관', 30, 78);
  c.fillStyle = 'rgba(180,214,236,.92)';
  c.font = '700 23px ' + J27_FONT;
  c.fillText('독도국제무역 매매 정보 연구소 · 천장에서 매도, 바닥에서 매수 — 그 기록', 30, 114);

  /* 성적 — 큰 숫자 세 덩이 */
  var base = 268;
  c.textAlign = 'center';
  var cols = [
    { x: 215, label: '총 전적', big: S.n + '전', sub: S.w + '승 ' + S.l + '패' + (S.h ? ' · 보유중 ' + S.h : '') },
    { x: 600, label: '승률(표본 ' + (S.w + S.l) + '건)',
      big: (S.w + S.l) ? S.rate.toFixed(1) + '%' : '—',
      sub: (S.w + S.l) ? (S.w + '승 / ' + (S.w + S.l) + '전') : '표본 없음(0건)' },
    { x: 985, label: '청산 손익 합계', big: (S.pnl > 0 ? '+' : '') + S.pnl.toFixed(1) + '%',
      sub: (S.usdN ? '실현 ' + j27UsdText(S.usd) + ' · ' : '') + '표본 ' + S.n + '건 · 미래 성과 아님' }
  ];
  cols.forEach(function (col, i) {
    c.fillStyle = 'rgba(143,182,200,.95)';
    c.font = '800 24px ' + J27_FONT;
    c.fillText(col.label, col.x, base - 92);
    var color = i === 1 ? '#7ff0c0' : (i === 2 ? (S.pnl >= 0 ? '#7ff0c0' : '#ff9d9d') : '#ffffff');
    c.fillStyle = color;
    c.font = '900 86px ' + J27_FONT;
    c.fillText(col.big, col.x, base);
    c.fillStyle = i === 2 && S.usdN && S.usd < 0 ? 'rgba(255,190,190,.9)' : 'rgba(180,214,236,.86)';
    c.font = '800 23px ' + J27_FONT;
    c.fillText(col.sub, col.x, base + 38);
  });
  c.strokeStyle = 'rgba(201,162,39,.35)'; c.lineWidth = 2;
  [400, 800].forEach(function (lx) {
    c.beginPath(); c.moveTo(lx, 140); c.lineTo(lx, base + 56); c.stroke();
  });

  /* 슬롯 점 — 16칸의 승/패/보유/빈칸을 한눈에 */
  var dotY = H - 24, dotW = 44, gap = 10, x0 = (W - (J27.SLOTS * dotW + (J27.SLOTS - 1) * gap)) / 2;
  for (var i = 1; i <= J27.SLOTS; i++) {
    var e = j27Entry(i);
    var dx = x0 + (i - 1) * (dotW + gap);
    var col = e && e.symbol ? j27ResultColor(e.result) : 'rgba(120,160,185,.3)';
    j27Round(c, dx, dotY - 20, dotW, 20, 7);
    c.fillStyle = col; c.fill();
  }
  c.textAlign = 'left';
  c.fillStyle = 'rgba(158,196,214,.82)';
  c.font = '700 20px ' + J27_FONT;
  c.fillText('🏆 승   📉 패   ⏳ 보유중 — 판넬을 누르면 일지를 읽습니다', 30, H - 58);
  if (J27.auto && (J27.auto.asof || J27.auto.generated_at)) {
    c.textAlign = 'right';
    c.fillStyle = 'rgba(201,162,39,.9)';
    c.font = '800 20px ' + J27_FONT;
    c.fillText('📊 journal_2027.json 자동 · ' + String(J27.auto.asof || J27.auto.generated_at), W - 30, H - 58);
  }
  if (B.tex) B.tex.needsUpdate = true;
}

/* ── 필터 단추 (3D) — 256×96 ── */
function j27DrawChip(f) {
  var ch = J27.chips[f];
  if (!ch || !ch.ctx) return;
  var cv = ch.cv, c = ch.ctx, W = cv.width, H = cv.height;
  var on = (J27.filter === f);
  c.clearRect(0, 0, W, H);
  j27Round(c, 3, 3, W - 6, H - 6, 20);
  c.fillStyle = on ? 'rgba(20,110,100,.92)' : 'rgba(10,26,40,.88)';
  c.fill();
  c.strokeStyle = on ? '#35d8c6' : 'rgba(140,190,210,.45)';
  c.lineWidth = on ? 5 : 3;
  c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = on ? '#eafffb' : '#a9c8d8';
  c.font = '900 34px ' + J27_FONT;
  var label = f === 'win' ? '🏆 승' : (f === 'loss' ? '📉 패' : '📜 전체');
  c.fillText(label, W / 2, H / 2 + 2);
  if (ch.tex) ch.tex.needsUpdate = true;
}

/* ── 매매일지 판넬 (384×480) ── */
function j27DrawPanel(i) {
  var st = J27.panels[i];
  if (!st) return;
  var cv = st.cv, c = st.ctx, W = cv.width, H = cv.height;
  var e = j27Entry(st.slot);
  var has = !!(e && e.symbol);
  var rc = has ? j27ResultColor(e.result) : 'rgba(120,160,185,.35)';
  c.clearRect(0, 0, W, H);

  /* 바탕 */
  var g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0a1626'); g.addColorStop(0.6, '#0d1f33'); g.addColorStop(1, '#070f1a');
  j27Round(c, 2, 2, W - 4, H - 4, 18);
  c.fillStyle = g; c.fill();
  c.strokeStyle = rc;
  c.lineWidth = has ? 7 : 4;
  if (!has) c.setLineDash([14, 10]);
  c.stroke();
  c.setLineDash([]);

  /* 썸네일 */
  var ix = 16, iy = 16, iw = W - 32, ih = 196;
  j27Round(c, ix, iy, iw, ih, 12);
  c.save(); c.clip();
  c.fillStyle = '#06111c'; c.fillRect(ix, iy, iw, ih);
  var url = j27ThumbUrl(e);
  var im = url ? j27Thumb(url) : null;
  if (im) {
    var s = Math.max(iw / im.width, ih / im.height);
    c.drawImage(im, ix + (iw - im.width * s) / 2, iy + (ih - im.height * s) / 2, im.width * s, im.height * s);
  } else {
    var pg = c.createLinearGradient(ix, iy, ix + iw, iy + ih);
    pg.addColorStop(0, '#123048'); pg.addColorStop(1, '#081420');
    c.fillStyle = pg; c.fillRect(ix, iy, iw, ih);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = 'rgba(160,200,220,.5)';
    c.font = '900 46px ' + J27_FONT;
    c.fillText(e && e.yt ? '▶' : ((has && e.auto) ? '📊' : '📜'), ix + iw / 2, iy + ih / 2 - 8);
    c.font = '800 17px ' + J27_FONT;
    c.fillText(e && e.yt ? '쇼츠 미리보기 불러오는 중' : (has ? ((e.auto) ? '연구소 자동 기록' : '쇼츠·사진 없음') : '빈 일지'), ix + iw / 2, iy + ih / 2 + 30);
    if (has && e.auto) {
      c.font = '800 15px ' + J27_FONT;
      c.fillStyle = 'rgba(150,190,210,.62)';
      c.fillText([e.name, (e.holdDays ? e.holdDays + '일 보유' : '')].filter(Boolean).join(' · '), ix + iw / 2, iy + ih / 2 + 54);
    }
  }
  c.restore();

  /* 결과 배지 */
  if (has) {
    c.textAlign = 'left'; c.textBaseline = 'middle';
    var badge = j27ResultText(e.result);
    c.font = '900 21px ' + J27_FONT;
    var bw = c.measureText(badge).width + 26;
    j27Round(c, ix + 8, iy + 8, bw, 34, 17);
    c.fillStyle = 'rgba(4,12,20,.82)'; c.fill();
    c.strokeStyle = rc; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = rc;
    c.fillText(badge, ix + 21, iy + 26);
  } else {
    c.textAlign = 'center';
    c.fillStyle = 'rgba(150,190,210,.55)';
    c.font = '800 18px ' + J27_FONT;
    c.fillText('＋ 대기 슬롯', W / 2, iy + 22);
  }

  /* 종목 · 매수/매도 */
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  if (has) {
    var sym = String(e.symbol || '').toUpperCase();
    var fs = j27Fit(c, sym, W - 150, 40, 900);
    c.fillStyle = '#ffffff';
    c.fillText(sym, 20, 262);
    var symW = c.measureText(sym).width;          // 종목명 폭은 종목명 폰트(fs)로 잰다
    var sideTxt = e.side === 'sell' ? '매도' : '매수';
    var sideCol = e.side === 'sell' ? '#ff9d9d' : '#7ef2b4';
    c.font = '900 18px ' + J27_FONT;
    var sw = c.measureText(sideTxt).width + 22;
    var sx = Math.min(W - sw - 16, 20 + symW + 12);
    j27Round(c, sx, 236, sw, 30, 15);
    c.fillStyle = (e.side === 'sell' ? 'rgba(120,30,30,.55)' : 'rgba(20,90,60,.55)');
    c.fill();
    c.strokeStyle = sideCol; c.lineWidth = 2; c.stroke();
    c.fillStyle = sideCol;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(sideTxt, sx + sw / 2, 252);

    /* 진입~청산 */
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.fillStyle = 'rgba(186,216,234,.92)';
    c.font = '800 18px ' + J27_FONT;
    var d1 = (e.entry || '—');
    var d2 = e.exit ? e.exit : (e.result === 'hold' ? '보유중' : '—');
    c.fillText(d1 + '  →  ' + d2, 20, 300);

    /* 수익률 · 실현손익 — 연구소 자동 기록은 달러까지 같이 적는다 */
    var pv = j27Num(e.pnl);
    var hasUsd = (typeof e.pnlUsd === 'number' && isFinite(e.pnlUsd));
    c.fillStyle = pv > 0 ? '#7ef2b4' : (pv < 0 ? '#ff9d9d' : '#cfe2ee');
    c.font = '900 ' + (hasUsd ? 40 : 44) + 'px ' + J27_FONT;
    c.fillText(j27PctText(e.pnl), 20, hasUsd ? 350 : 356);
    if (hasUsd) {
      c.font = '900 22px ' + J27_FONT;
      c.fillStyle = j27UsdColor(e.pnlUsd);
      c.fillText(j27UsdText(e.pnlUsd), 20, 380);
    }

    /* 원인(자동) 또는 복기(손) */
    c.fillStyle = 'rgba(212,232,244,.9)';
    c.font = '700 17px ' + J27_FONT;
    j27Wrap(c, e.auto ? j27AutoLine(e) : (e.note || '복기 없음'), 20, hasUsd ? 408 : 390, W - 40, 22, 2);
  } else {
    c.textAlign = 'center';
    c.fillStyle = 'rgba(160,200,220,.75)';
    c.font = '900 24px ' + J27_FONT;
    c.fillText('빈 일지 #' + String(st.slot).padStart(2, '0'), W / 2, 276);
    c.fillStyle = 'rgba(140,180,200,.55)';
    c.font = '700 16px ' + J27_FONT;
    c.fillText('회장님이 관리자 PIN 으로', W / 2, 308);
    c.fillText('승·패 기록을 남깁니다', W / 2, 332);
  }

  /* 아래 금장 띠 */
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = 'rgba(201,162,39,.85)';
  c.font = '800 15px ' + J27_FONT;
  c.fillText('📜 ' + J27.YEAR + ' 매매일지 · #' + String(st.slot).padStart(2, '0'), 20, H - 22);
  if (has) {
    c.textAlign = 'right';
    c.fillStyle = e.auto ? 'rgba(226,196,112,.92)' : 'rgba(150,190,210,.75)';
    c.fillText(e.yt ? '▶ 쇼츠' : (e.photo ? '📷 사진' : (e.auto ? '📊 자동' : '')), W - 20, H - 22);
  }
  if (st.tex) st.tex.needsUpdate = true;
}

function j27RefreshPanels() {
  for (var i = 0; i < J27.panels.length; i++) {
    try { j27DrawPanel(i); } catch (e) {}
  }
  try { j27ApplyFilter(); } catch (e) {}
}
function j27RefreshAll() {
  j27RefreshPanels();
  try { j27DrawBoard(); } catch (e) {}
  for (var f in J27.chips) { try { j27DrawChip(f); } catch (e2) {} }
}

/* 필터 — 맞지 않는 판넬은 숨기고 누를 수 없게 */
function j27ApplyFilter() {
  for (var i = 0; i < J27.panels.length; i++) {
    var st = J27.panels[i];
    if (!st || !st.mesh) continue;
    var e = j27Entry(st.slot);
    var has = !!(e && e.symbol);
    var show = true;
    if (J27.filter === 'win') show = has && e.result === 'win';
    else if (J27.filter === 'loss') show = has && e.result === 'loss';
    st.mesh.visible = show;
    st.frame.visible = show;
    st.mesh.userData.hit = show ? { kind: 'j27-panel', slot: st.slot } : null;
  }
}
function j27SetFilter(f) {
  J27.filter = (f === 'win' || f === 'loss') ? f : 'all';
  j27ApplyFilter();
  for (var k in J27.chips) j27DrawChip(k);
  if (!$('j27Modal').classList.contains('hidden')) j27Render();
  return J27.filter;
}

/* ══════════════════════════════════════════════════════════════
   🏗️ 3D — 바깥 껍데기(OUT_LAYER) · 안쪽(층 0)
   ══════════════════════════════════════════════════════════════ */
function j27Mats() {
  if (J27.M) return J27.M;
  var M = twRoomMats();
  var L = twLuxMats();
  var floorTex = twMarbleTexture('#0c1626', 'rgba(120,152,182,.10)', 2.7);
  floorTex.encoding = THREE.sRGBEncoding;      // 캔버스 색을 그대로 보이게(안 하면 바닥이 하얗게 뜬다)
  floorTex.repeat.set(3, 3);
  J27.M = {
    gold: M.gold, goldDark: M.goldDark, glass: M.glass, dark: M.dark,
    champagne: L.champagne, brass: L.brass, walnut: L.walnut, blackMarble: L.blackMarble,
    ivory: L.ivory, glow: L.glow,
    floor: new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78, metalness: 0.08 }),
    runner: new THREE.MeshStandardMaterial({ color: 0x2b1a22, roughness: 0.95, metalness: 0.02 }),
    /* ⚠️ 벽·천장은 조명을 받지 않는 Basic 으로 그린다.
       이 전시관에는 1·2층·데크·연구실의 조명이 수십 개 함께 켜져 있어, 거리 감쇠가 없는
       불빛까지 겹치면 남색 벽·천장이 하늘색으로 떠 버린다(2026-12-09 실서버 화면에서 확인).
       넓은 면은 색을 고정하고, 밝기는 금장·LED·전광판 같은 발광 요소로 낸다. */
    navy: new THREE.MeshBasicMaterial({ color: 0x0d1a2b, fog: false }),
    navyDeep: new THREE.MeshBasicMaterial({ color: 0x08121e, fog: false }),
    teal: new THREE.MeshBasicMaterial({ color: 0x9ff0ea, transparent: true, opacity: 0.55, toneMapped: false, fog: false }),
    lamp: new THREE.MeshBasicMaterial({ color: 0xcdb894, toneMapped: false, fog: false })
  };
  /* 캔버스 색(0x08121e)을 그대로 보이게 — 안 하면 선형공간으로 읽혀 회색빛 파랑으로 뜨다 */
  ['navy', 'navyDeep', 'runner'].forEach(function (k) {
    if (J27.M[k] && J27.M[k].color) J27.M[k].color.convertSRGBToLinear();
  });
  return J27.M;
}
/* 두 점을 잇는 원기둥 — 허공에 매단 기록관의 트러스 */
function j27Strut(x1, y1, z1, x2, y2, z2, r, mat) {
  var a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2);
  var d = new THREE.Vector3().subVectors(b, a);
  var len = d.length();
  var m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
  m.position.copy(a).add(d.multiplyScalar(0.5));
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return m;
}

function j27BuildExterior() {
  var R = TW.J27, Y = R.y;
  var g = new THREE.Group();
  g.name = 'journal27-exterior';
  state.scene.add(g);
  J27.ext = g;
  var M = j27Mats();
  var w = R.x1 - R.x0, d = R.z1 - R.z0, cx = 0, cz = (R.z0 + R.z1) / 2;

  /* 바닥 아래 마감 — 허공에 떠 있는 기록관의 밑면 */
  g.add(twBox(w + 0.2, 0.7, d + 0.2, cx, Y - 0.95, cz, M.navyDeep));
  g.add(twBox(w + 0.5, 0.16, d + 0.5, cx, Y - 0.56, cz, M.gold));
  g.add(twBox(w + 0.5, 0.1, d + 0.5, cx, Y - 1.32, cz, M.goldDark));

  /* 사방 통유리 + 금장 멀리언 */
  var H = R.h;
  [[R.z0, w, 0], [R.z1, w, 0]].forEach(function (q) {
    g.add(twBox(w, H, 0.07, cx, Y + H / 2, q[0], M.glass));
  });
  [R.x0, R.x1].forEach(function (x) {
    g.add(twBox(0.07, H, d, x, Y + H / 2, cz, M.glass));
  });
  for (var bx = R.x0; bx <= R.x1 + 0.01; bx += 2.0) {
    g.add(twBox(0.1, H, 0.1, bx, Y + H / 2, R.z0, M.goldDark));
    g.add(twBox(0.1, H, 0.1, bx, Y + H / 2, R.z1, M.goldDark));
  }
  for (var bz = R.z0; bz <= R.z1 + 0.01; bz += 2.2) {
    g.add(twBox(0.1, H, 0.1, R.x0, Y + H / 2, bz, M.goldDark));
    g.add(twBox(0.1, H, 0.1, R.x1, Y + H / 2, bz, M.goldDark));
  }
  /* 천장 띠 + 금장 코니스 */
  g.add(twBox(w + 0.3, 0.42, d + 0.3, cx, Y + H + 0.2, cz, M.navyDeep));
  g.add(twBox(w + 0.6, 0.14, d + 0.6, cx, Y + H + 0.02, cz, M.gold));
  g.add(twBox(w + 0.6, 0.14, d + 0.6, cx, Y + H + 0.48, cz, M.gold));
  g.add(twBox(w * 0.66, 0.5, d * 0.5, cx, Y + H + 0.62, cz, M.navyDeep));

  /* 두 날개 타워와 잇는 유리 복도 — x 12 → 18.6 (타워 안쪽 면) */
  [-1, 1].forEach(function (sd) {
    var x0 = sd * (w / 2), x1 = sd * 18.6, mx = (x0 + x1) / 2, len = Math.abs(x1 - x0) + 0.2;
    g.add(twBox(len, 0.34, 3.8, mx, Y - 0.17, cz, M.navy));
    g.add(twBox(len, 0.1, 3.9, mx, Y + 0.04, cz, M.goldDark));
    [cz - 1.9, cz + 1.9].forEach(function (z) {
      g.add(twBox(len, 2.9, 0.06, mx, Y + 1.55, z, M.glass));
      g.add(twBox(len, 0.06, 0.08, mx, Y + 3.0, z, M.gold));
    });
    g.add(twBox(len, 0.3, 3.8, mx, Y + 3.2, cz, M.navyDeep));
    /* 아래 트러스 — 매달린 느낌을 없앤다 */
    g.add(j27Strut(x0, Y - 0.3, cz - 1.7, x1, Y - 2.2, cz - 1.7, 0.09, M.goldDark));
    g.add(j27Strut(x0, Y - 0.3, cz + 1.7, x1, Y - 2.2, cz + 1.7, 0.09, M.goldDark));
  });
  /* 기록관 자체를 받치는 대각 트러스 4개 */
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) {
    g.add(j27Strut(q[0] * (w / 2 - 1), Y - 1.3, cz + q[1] * (d / 2 - 1.2),
      q[0] * 18.6, Y + 6.2, cz + q[1] * 2.4, 0.11, M.goldDark));
  });

  /* 간판 — 남쪽·동쪽에서 보인다 */
  var sign = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 0.95),
    new THREE.MeshBasicMaterial({
      map: twTextTexture([{ text: '27F  2027 매매일지 기록관 · 독도국제무역', size: 66, color: '#ffe9b0' }],
        { W: 1400, H: 120, bg: 'rgba(6,14,24,.0)' }),
      transparent: true, toneMapped: false, fog: false
    }));
  sign.position.set(cx, Y + H + 1.35, R.z1 + 0.6);
  g.add(sign);
  var signE = sign.clone();
  signE.position.set(R.x1 + 0.6, Y + H + 1.35, cz);
  signE.rotation.y = Math.PI / 2;
  g.add(signE);

  setLayerDeep(g, OUT_LAYER);
  g.traverse(function (o) { if (o.isLight) o.layers.enable(OUT_LAYER); });
  return g;
}

function j27BuildInterior() {
  var R = TW.J27, Y = R.y;
  var g = new THREE.Group();
  g.name = 'journal27-interior';
  g.visible = false;
  state.scene.add(g);
  J27.group = g;
  TW.journalGroup = g;
  var M = j27Mats();
  var w = R.x1 - R.x0, d = R.z1 - R.z0, cx = 0, cz = (R.z0 + R.z1) / 2;

  /* ── 바닥 (윗면 = 걷는 높이) ── */
  var slab = twBox(w, 0.5, d, cx, Y - 0.25, cz, M.floor);
  g.add(slab);
  g.updateMatrixWorld(true);
  TW.Y27_WALK = Math.round(new THREE.Box3().setFromObject(slab).max.y * 1000) / 1000;

  /* 가운데 와인색 러너 + 금장 인레이 */
  g.add(twBox(3.4, 0.03, d - 5.0, cx, Y + 0.016, cz - 0.6, M.runner));
  g.add(twBox(0.05, 0.03, d - 5.0, cx - 1.72, Y + 0.02, cz - 0.6, M.goldDark));
  g.add(twBox(0.05, 0.03, d - 5.0, cx + 1.72, Y + 0.02, cz - 0.6, M.goldDark));
  [R.z0 + 1.6, R.z1 - 3.2].forEach(function (z) {
    g.add(twBox(w - 3.4, 0.025, 0.06, cx, Y + 0.018, z, M.goldDark));
  });

  /* ── 천장 ── */
  g.add(twBox(w, 0.3, d, cx, Y + R.h - 0.15, cz, M.navyDeep));
  for (var bx = R.x0 + 3.0; bx < R.x1; bx += 6.0) {
    g.add(twBox(0.14, 0.26, d - 0.6, bx, Y + R.h - 0.42, cz, M.goldDark));
  }
  [-6.4, -1.6, 3.2, 8.0].forEach(function (z) {
    g.add(twBox(w - 3.0, 0.035, 0.12, cx, Y + R.h - 0.36, z, M.lamp));
    var cove = new THREE.Mesh(new THREE.BoxGeometry(w - 6.0, 0.03, 0.5),
      new THREE.MeshBasicMaterial({ color: 0xffe9c8, transparent: true, opacity: 0.07, toneMapped: false, depthWrite: false, fog: false }));
    cove.position.set(cx, Y + R.h - 0.39, z + 0.4);
    g.add(cove);
  });

  /* ── 북쪽 벽(요약 전광판 벽) ── */
  g.add(twBox(w, R.h, 0.3, cx, Y + R.h / 2, R.z0 + 0.15, M.navy));
  g.add(twBox(w - 0.4, 0.06, 0.06, cx, Y + 0.06, R.z0 + 0.32, M.goldDark));
  g.add(twBox(w - 0.4, 0.08, 0.05, cx, Y + R.h - 0.3, R.z0 + 0.32, M.teal));

  /* ── 남쪽 벽 — 가운데만 엘리베이터 샤프트 판, 나머지는 통유리 ── */
  g.add(twBox(6.6, R.h, 0.3, cx, Y + R.h / 2, R.z1 - 0.15, M.navy));
  g.add(twBox(6.9, 0.1, 0.34, cx, Y + R.h - 0.32, R.z1 - 0.15, M.gold));
  [R.z0, R.z1].forEach(function (z) {
    var fz = z === R.z0 ? z + 0.31 : z - 0.31;
    for (var wx = R.x0 + 2.6; wx < R.x1 - 2.4; wx += 3.2) {
      if (z === R.z1 && Math.abs(wx) < 3.6) continue;
      g.add(twBox(0.05, 2.3, 0.03, wx, Y + 1.65, fz, M.brass));
    }
  });

  /* 벽 충돌 — 27F */
  state.colliders.push({ type: 'box', x: R.x0, z: cz, hw: 0.3, hd: d / 2, level: 27 });
  state.colliders.push({ type: 'box', x: R.x1, z: cz, hw: 0.3, hd: d / 2, level: 27 });
  state.colliders.push({ type: 'box', x: cx, z: R.z0, hw: w / 2, hd: 0.32, level: 27 });
  state.colliders.push({ type: 'box', x: cx, z: R.z1, hw: w / 2, hd: 0.32, level: 27 });

  /* ── 조명 ── */
  var p1 = new THREE.PointLight(0xfff2e0, 0.42, 26, 1.6); p1.position.set(0, Y + R.h - 1.0, cz + 1.5); g.add(p1);
  var p2 = new THREE.PointLight(0xbfe8ff, 0.26, 20, 1.7); p2.position.set(0, Y + 3.2, R.z0 + 3.0); g.add(p2);
  var hemi = new THREE.HemisphereLight(0xe8f6ff, 0x2c3f52, 0.55); hemi.position.set(0, Y + 4, cz); g.add(hemi);
  var amb = new THREE.AmbientLight(0xa8c8dc, 0.2); g.add(amb);

  j27BuildBoard(g, R, Y, M);
  j27BuildPanels(g, R, Y, M);

  /* 입구 푯말 */
  var tag = makeNameTag('📜 27F 2027 매매일지 기록관');
  tag.position.set(0, Y + 4.15, R.z1 - 0.6);
  g.add(tag);

  /* 벽난로 대신 — 가운데 낮은 전시 받침(걸림 없이 지나갈 수 있게 가장자리로) */
  g.add(twBox(2.6, 0.9, 1.0, -9.6, Y + 0.45, R.z1 - 3.2, M.blackMarble));
  g.add(twBox(2.7, 0.06, 1.1, -9.6, Y + 0.92, R.z1 - 3.2, M.gold));
  var vase = twCyl(-9.6, R.z1 - 3.2, 0.26, Y + 0.95, 0.7, 14, M.ivory, 0.18);
  g.add(vase);
  state.colliders.push({ type: 'box', x: -9.6, z: R.z1 - 3.2, hw: 1.4, hd: 0.6, level: 27 });

  j27BuildFloorPlanter(g, R, Y, M);
  return g;
}

/* 양쪽 벽 아래 관엽 식물 두 그루 — 기록관의 삭막함을 던다 */
function j27BuildFloorPlanter(g, R, Y, M) {
  [[R.x0 + 1.4, R.z0 + 1.6], [R.x1 - 1.4, R.z0 + 1.6]].forEach(function (p) {
    g.add(twCyl(p[0], p[1], 0.42, Y, 0.66, 14, M.blackMarble, 0.5));
    g.add(twCyl(p[0], p[1], 0.5, Y + 0.66, 0.06, 14, M.brass, 0.5));
    for (var i = 0; i < 5; i++) {
      var a = i * 1.26;
      var leaf = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0x24482e, roughness: 0.9, metalness: 0.02 }));
      leaf.material.color.convertSRGBToLinear();
      leaf.scale.set(1, 0.45, 1.5);
      leaf.position.set(p[0] + Math.sin(a) * 0.32, Y + 1.0 + (i % 2) * 0.16, p[1] + Math.cos(a) * 0.32);
      g.add(leaf);
    }
    state.colliders.push({ type: 'circle', x: p[0], z: p[1], r: 0.5, level: 27 });
  });
}

function j27BuildBoard(g, R, Y, M) {
  var BW = 10.0, BH = 3.5, bx = 0, by = Y + 2.86;
  var bz0 = R.z0 + 0.34, fz = R.z0 + 0.56, pz = R.z0 + 0.92;
  g.add(twBox(BW + 0.5, BH + 0.5, 0.16, bx, by, bz0, M.navyDeep));
  g.add(twBox(BW + 0.6, 0.07, 0.2, bx, by + BH / 2 + 0.26, fz, M.gold));
  g.add(twBox(BW + 0.6, 0.07, 0.2, bx, by - BH / 2 - 0.26, fz, M.gold));
  g.add(twBox(0.07, BH + 0.6, 0.2, bx - BW / 2 - 0.26, by, fz, M.gold));
  g.add(twBox(0.07, BH + 0.6, 0.2, bx + BW / 2 + 0.26, by, fz, M.gold));

  var cv = document.createElement('canvas');
  cv.width = 1200; cv.height = 420;
  var tex = labCanvasTex(cv);
  var mesh = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false }));
  mesh.position.set(bx, by, pz);
  g.add(mesh);
  mesh.userData.hit = { kind: 'j27-board' };
  state.pickable.push(mesh);
  J27.board = { cv: cv, ctx: cv.getContext('2d'), tex: tex, mesh: mesh };
  j27DrawBoard();

  /* 필터 단추 3개 — 전광판 아래 모서리에 붙은 탭 */
  var order = [['all', -2.3], ['win', 0], ['loss', 2.3]];
  order.forEach(function (o) {
    var ccv = document.createElement('canvas');
    ccv.width = 256; ccv.height = 96;
    var ctex = labCanvasTex(ccv);
    var m = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.74),
      new THREE.MeshBasicMaterial({ map: ctex, transparent: true, toneMapped: false, fog: false }));
    m.position.set(o[1], by - BH / 2 - 0.42, pz + 0.05);
    m.userData.hit = { kind: 'j27-filter', f: o[0] };
    g.add(m);
    state.pickable.push(m);
    J27.chips[o[0]] = { cv: ccv, ctx: ccv.getContext('2d'), tex: ctex, mesh: m, f: o[0] };
    j27DrawChip(o[0]);
  });
}

function j27BuildPanels(g, R, Y, M) {
  var PW = 1.9, PH = 2.3, pitch = 2.35;
  for (var i = 0; i < J27.SLOTS; i++) {
    var west = i < 8;
    var k = west ? i : (i - 8);
    /* 슬롯 1번을 **입구(남쪽) 가까이**에 둔다 — 들어와 처음 보는 판넬이 가장 최근 일지가 되도록.
       서쪽 벽 슬롯 1~8은 남→북, 동쪽 벽 슬롯 9~16도 남→북 순서. */
    var z = 9.15 - k * pitch;
    var x = west ? R.x0 + 0.34 : R.x1 - 0.34;
    var ry = west ? Math.PI / 2 : -Math.PI / 2;
    var yc = Y + 2.2;

    var grp = new THREE.Group();
    grp.position.set(x, yc, z);
    grp.rotation.y = ry;
    g.add(grp);

    /* 뒤판 + 금장 테두리 (유리벽에 걸린 액자) */
    var back = twBox(PW + 0.16, PH + 0.16, 0.09, 0, 0, -0.06, M.navyDeep);
    grp.add(back);
    grp.add(twBox(PW + 0.22, 0.06, 0.13, 0, PH / 2 + 0.11, -0.03, M.gold));
    grp.add(twBox(PW + 0.22, 0.06, 0.13, 0, -PH / 2 - 0.11, -0.03, M.gold));
    grp.add(twBox(0.06, PH + 0.2, 0.13, -PW / 2 - 0.11, 0, -0.03, M.gold));
    grp.add(twBox(0.06, PH + 0.2, 0.13, PW / 2 + 0.11, 0, -0.03, M.gold));

    var cv = document.createElement('canvas');
    cv.width = 384; cv.height = 480;
    var tex = labCanvasTex(cv);
    var mesh = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH),
      new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false }));
    mesh.position.set(0, 0, 0.02);
    mesh.userData.hit = { kind: 'j27-panel', slot: i + 1 };
    grp.add(mesh);
    state.pickable.push(mesh);

    /* 판넬 위 작은 스포트 — 글씨가 어둡지 않게 */
    /* (판넬 화면은 MeshBasicMaterial 로 스스로 빛난다 — 조명을 더 걸면 폰 GPU 가 무거워진다) */
    /* 관람선 — 바닥 금장 띠(판넬 앞을 막지 않는다) */
    g.add(twBox(0.05, 0.02, PW - 0.2, west ? R.x0 + 1.5 : R.x1 - 1.5, Y + 0.022, z, M.goldDark));

    J27.panels.push({ slot: i + 1, cv: cv, ctx: cv.getContext('2d'), tex: tex, mesh: mesh, frame: back, group: grp });
    j27DrawPanel(J27.panels.length - 1);
  }
}

function buildJournal27Floor() {
  if (J27.ext) return J27.group;
  j27BuildExterior();
  j27BuildInterior();
  j27Bind();
  j27Load();
  /* GPU 컨텍스트가 돌아오면 캔버스를 다시 올린다(검은 판 방지) */
  var r = state.renderer && state.renderer.domElement;
  if (r && !r.__j27CtxBound) {
    r.__j27CtxBound = true;
    r.addEventListener('webglcontextrestored', function () {
      setTimeout(j27RefreshAll, 300);
      setTimeout(j27RefreshAll, 1500);
    });
  }
  return J27.group;
}

/* ══════════════════════════════════════════════════════════════
   🧭 근접 · 매 프레임
   ══════════════════════════════════════════════════════════════ */
function j27Nearest(x, z) {
  if (state.floor !== 27) return null;
  var best = null, bd = J27.WALK;
  for (var i = 0; i < J27.panels.length; i++) {
    var st = J27.panels[i];
    if (!st.mesh.visible) continue;
    var gx = st.group.position.x, gz = st.group.position.z;
    var d = Math.hypot(x - gx, z - gz);
    if (d < bd) { bd = d; best = st.slot; }
  }
  return best;
}
function j27NearBoard(x, z) {
  return state.floor === 27 && Math.hypot(x - 0, z - (TW.J27.z0 + 3.2)) < 5.0;
}
function j27TrySlot(slot) {
  if (!slot) { j27OpenSummary(); return; }
  var st = null;
  for (var i = 0; i < J27.panels.length; i++) if (J27.panels[i].slot === slot) st = J27.panels[i];
  if (st && state.avatar) {
    var d = Math.hypot(state.avatar.position.x - st.group.position.x, state.avatar.position.z - st.group.position.z);
    if (d > J27.REACH) { toast('📜 판넬 앞으로 조금 더 가까이 가서 눌러 주세요', 2400); return; }
  }
  j27Open(slot);
}

function j27OnEnter() {
  j27Load(true);               // (?v=126) 들어올 때마다 journal_2027.json 을 새로 읽는다
  j27RefreshAll();
  setTimeout(j27RefreshAll, 700);
  setTimeout(j27RefreshAll, 2200);
}
function updateJ27(dt) {
  if (!J27.group || state.floor !== 27) return;
  var t = state.elapsed;
  if (J27.repaintAt == null) J27.repaintAt = t + 20;
  if (t > J27.repaintAt) {
    J27.repaintAt = t + 20;
    try { j27RefreshAll(); } catch (e) {}
    /* (?v=126) 2분마다 자동 매매일지를 다시 읽는다(연구소가 한 시간마다 새로 쓴다) */
    if (t - (J27.autoAt || 0) > 120 && !J27.autoPromise) {
      j27AutoFetch(true).then(function () { try { j27RefreshAll(); } catch (e2) {} });
    }
  }
}

/* ══════════════════════════════════════════════════════════════
   🪟 창 — 목록 · 상세 · 작성/수정
   ══════════════════════════════════════════════════════════════ */
function j27Admin() {
  try { if (typeof adminDeviceRemembered === 'function' && adminDeviceRemembered()) return true; } catch (e) {}
  try { return !(typeof labLocked === 'function' && labLocked()); } catch (e) { return false; }
}
function j27Open(slot) {
  J27.cur = slot || 0;
  J27.view = J27.cur ? 'detail' : 'list';
  j27Render();
  showOverlay('j27Modal');
  var body = $('j27-body');
  if (body) body.scrollTop = 0;
}
function j27OpenSummary() { J27.cur = 0; J27.view = 'list'; j27Render(); showOverlay('j27Modal'); }
function j27Close() { hideOverlay('j27Modal'); }

function j27CardsHtml() {
  var list = j27Sorted();
  var out = [];
  if (!list.length) {
    out.push('<div class="j27-empty">아직 기록이 없습니다 · <b>0전 0승 0패</b><br>' +
      (j27Admin() ? '＋ 새 매매일지를 눌러 2027년 첫 기록을 남겨 주세요.' :
        '회장님이 관리자 PIN 으로 2027년 매매 기록을 남기면 이 자리에 걸립니다.') + '</div>');
    return out.join('');
  }
  list.forEach(function (e) {
    var rc = j27ResultColor(e.result);
    var thumb = j27ThumbUrl(e);
    var pv = j27Num(e.pnl);
    var hasUsd = (typeof e.pnlUsd === 'number' && isFinite(e.pnlUsd));
    out.push('<button type="button" class="j27-card ' + (e.result || 'hold') + (e.auto ? ' auto' : '') + '" data-slot="' + e.slot + '">' +
      '<span class="j27-thumb">' +
        (thumb ? '<img src="' + labEsc(thumb) + '" alt="" loading="lazy">' : '<i>' + (e.auto ? '📊' : '📜') + '</i>') +
        '<span class="j27-badge">' + j27ResultText(e.result) + '</span>' +
      '</span>' +
      '<span class="j27-cinfo">' +
        '<b class="j27-sym">' + labEsc(e.symbol) + '</b>' +
        '<span class="j27-side ' + (e.side === 'sell' ? 'sell' : 'buy') + '">' + (e.side === 'sell' ? '매도' : '매수') + '</span>' +
        (e.auto ? '<span class="j27-auto">📊 자동</span>' : '') +
        '<span class="j27-line">' + labEsc(e.entry || '—') + ' → ' + labEsc(e.exit || (e.result === 'hold' ? '보유중' : '—')) +
          (e.name ? ' · ' + labEsc(e.name) : '') + '</span>' +
        '<span class="j27-pnl" style="color:' + (pv > 0 ? '#57e79b' : (pv < 0 ? '#ff9d9d' : '#cfe2ee')) + '">' + labEsc(j27PctText(e.pnl)) +
          (hasUsd ? ' <em class="j27-usd">' + labEsc(j27UsdText(e.pnlUsd)) + '</em>' : '') + '</span>' +
        (e.auto ? (j27AutoLine(e) ? '<span class="j27-note1">' + labEsc(j27AutoLine(e)) + '</span>' : '') :
          (e.note ? '<span class="j27-note1">' + labEsc(e.note) + '</span>' : '')) +
      '</span>' +
    '</button>');
  });
  return out.join('');
}

/* (?v=126) 자동 기록의 상세 — 원인 분석·대책·복기 메모를 잘리지 않게 그린다 */
function j27AutoBody(e) {
  var a = e.analysis || {};
  var out = '';
  /* 진입·청산 가격 · 보유일 */
  var kv = [];
  if (e.entryPrice != null) kv.push('<span>진입가</span><b>' + labEsc(j27PriceText(e.entryPrice)) + '</b>');
  if (e.exitPrice != null) kv.push('<span>청산가</span><b>' + labEsc(j27PriceText(e.exitPrice)) + '</b>');
  if (e.holdDays) kv.push('<span>보유</span><b>' + labEsc(e.holdDays + '일') + '</b>');
  if (e.maePct != null) kv.push('<span>최대 역행(MAE)</span><b style="color:#ff9d9d">' + labEsc(j27PctText(e.maePct)) + '</b>');
  if (e.mfePct != null) kv.push('<span>최대 이익(MFE)</span><b style="color:#7ef2b4">' + labEsc(j27PctText(e.mfePct)) + '</b>');
  if (kv.length) out += '<div class="j27-kv">' + kv.join('') + '</div>';

  if (e.reason) out += '<div class="j27-dnote"><b>진입 근거</b><p>' + labEsc(e.reason) + '</p></div>';
  if (e.exitReason) out += '<div class="j27-dnote"><b>청산 사유</b><p>' + labEsc(e.exitReason) + '</p></div>';

  if (a.summary) out += '<div class="j27-sec"><b>원인 분석</b><p class="j27-lead">' + labEsc(a.summary) + '</p>';
  else if ((a.causes || []).length) out += '<div class="j27-sec"><b>원인 분석</b>';
  (a.causes || []).forEach(function (c, i) {
    out += '<div class="j27-cause"><span class="n">' + labEsc(c.no || (i + 1)) + '</span><div>' +
      '<b>' + labEsc(c.title || '') + '</b>' +
      (c.evidence ? '<p><i>근거</i>' + labEsc(c.evidence) + '</p>' : '') +
      (c.effect ? '<p class="eff"><i>영향</i>' + labEsc(c.effect) + '</p>' : '') +
      '</div></div>';
  });
  if (a.summary || (a.causes || []).length) out += '</div>';

  if ((e.measures || []).length) {
    out += '<div class="j27-sec"><b>대책 · 다음 매매에 적용</b><ul class="j27-meas">';
    e.measures.forEach(function (m, i) {
      out += '<li><b>' + labEsc((m.no || (i + 1)) + '. ' + (m.title || '')) + '</b>' +
        (m.detail ? '<br>' + labEsc(m.detail) : '') + '</li>';
    });
    out += '</ul></div>';
  }

  if (e.notes) out += '<div class="j27-dnote"><b>복기 메모</b><p>' + labEsc(e.notes) + '</p></div>';
  if (e.manualNote) out += '<div class="j27-dnote"><b>손으로 적은 복기</b><p>' + labEsc(e.manualNote) + '</p></div>';
  if (e.lesson) out += '<div class="j27-lesson">💡 ' + labEsc(e.lesson) + '</div>';

  out += '<p class="j27-src">📊 저장소의 <b>journal_2027.json</b> 에서 자동으로 옵니다' +
    (J27.auto && J27.auto.asof ? ' (기준 ' + labEsc(J27.auto.asof) + ')' : '') +
    ' · 손으로 고치려면 연구소 기록(trading/journal_manual.json)에서 고칩니다.' + '</p>';
  return out;
}
function j27DetailHtml(e) {
  if (!e) return '<div class="j27-empty">일지를 찾지 못했습니다.</div>';
  var rc = j27ResultColor(e.result);
  var media = '';
  if (e.yt) {
    media = '<div class="j27-player" style="background-image:url(https://i.ytimg.com/vi/' + encodeURIComponent(e.yt) + '/hqdefault.jpg)"><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(e.yt) +
      '?rel=0&playsinline=1" title="2027 매매일지 쇼츠" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>' +
      '<a class="j27-ytlink" href="https://www.youtube.com/shorts/' + encodeURIComponent(e.yt) + '" target="_blank" rel="noopener">↗ 유튜브에서 보기</a>';
  } else if (e.photo) {
    media = '<div class="j27-photo"><img src="' + labEsc(e.photo) + '" alt="매매 차트 사진"></div>';
  }
  var pv = j27Num(e.pnl);
  var hasUsd = (typeof e.pnlUsd === 'number' && isFinite(e.pnlUsd));
  return '<div class="j27-detail" style="border-color:' + rc + '">' +
    media +
    '<div class="j27-dhead"><b>' + labEsc(e.symbol) + '</b>' +
      (e.name ? '<span class="j27-name">' + labEsc(e.name) + '</span>' : '') +
      '<span class="j27-side ' + (e.side === 'sell' ? 'sell' : 'buy') + '">' + (e.side === 'sell' ? '매도' : '매수') + '</span>' +
      '<span class="j27-res" style="color:' + rc + ';border-color:' + rc + '">' + j27ResultText(e.result) + '</span>' +
      (e.auto ? '<span class="j27-auto">📊 자동</span>' : '') + '</div>' +
    '<div class="j27-drow"><span>진입</span><b>' + labEsc(e.entry || '—') + '</b>' +
      '<span>청산</span><b>' + labEsc(e.exit || (e.result === 'hold' ? '보유중' : '—')) + '</b></div>' +
    '<div class="j27-dpnl" style="color:' + (pv > 0 ? '#57e79b' : (pv < 0 ? '#ff9d9d' : '#cfe2ee')) + '">' +
      labEsc(j27PctText(e.pnl)) + '<i>수익률</i>' +
      (hasUsd ? '<span class="j27-money" style="color:' + j27UsdColor(e.pnlUsd) + '">' + labEsc(j27UsdText(e.pnlUsd)) + '</span><i>실현손익</i>' : '') +
    '</div>' +
    (e.auto ? j27AutoBody(e) :
      '<div class="j27-dnote"><b>복기</b><p>' + (e.note ? labEsc(e.note) : '<i class="dim">아직 복기를 쓰지 않았습니다.</i>') + '</p></div>') +
    '<div class="j27-dacts">' +
      '<button type="button" class="j27-b" id="j27-back">← 목록</button>' +
      ((!e.auto && j27Admin()) ? '<button type="button" class="j27-b key" id="j27-edit">✏️ 수정</button>' +
        '<button type="button" class="j27-b danger" id="j27-del">🗑️ 삭제</button>' : '') +
    '</div>' +
  '</div>';
}
function j27FormHtml(e) {
  e = e || { slot: j27FirstFree(), side: 'buy', result: 'hold', entry: '', exit: '', pnl: '', note: '', yt: '', photo: '' };
  if (!e.slot) return '<div class="j27-empty">16칸이 모두 찼습니다. 기존 일지를 고치거나 지운 뒤 새로 남겨 주세요.</div>';
  var isNew = !j27Entry(e.slot);
  return '<div class="j27-form">' +
    '<h3>' + (isNew ? '＋ 새 매매일지 · 슬롯 #' + String(e.slot).padStart(2, '0') : '✏️ 일지 수정 · #' + String(e.slot).padStart(2, '0')) + '</h3>' +
    '<label>종목명<input id="j27-f-symbol" maxlength="14" value="' + labEsc(e.symbol || '') + '" placeholder="예: GOLD · CLF27 · 팔라듐" autocomplete="off"></label>' +
    '<div class="j27-two">' +
      '<label>매수 / 매도<select id="j27-f-side">' +
        '<option value="buy"' + (e.side !== 'sell' ? ' selected' : '') + '>매수</option>' +
        '<option value="sell"' + (e.side === 'sell' ? ' selected' : '') + '>매도</option>' +
      '</select></label>' +
      '<label>결과<select id="j27-f-result">' +
        '<option value="win"' + (e.result === 'win' ? ' selected' : '') + '>🏆 승</option>' +
        '<option value="loss"' + (e.result === 'loss' ? ' selected' : '') + '>📉 패</option>' +
        '<option value="hold"' + (e.result === 'hold' ? ' selected' : '') + '>⏳ 보유중</option>' +
      '</select></label>' +
    '</div>' +
    '<div class="j27-two">' +
      '<label>진입일<input id="j27-f-entry" type="date" value="' + labEsc(e.entry || '') + '"></label>' +
      '<label>청산일<input id="j27-f-exit" type="date" value="' + labEsc(e.exit || '') + '"></label>' +
    '</div>' +
    '<label>수익률<input id="j27-f-pnl" maxlength="12" inputmode="text" value="' + labEsc(e.pnl || '') + '" placeholder="예: +4.2%  ·  -1.5%"></label>' +
    '<label>한 줄 복기<textarea id="j27-f-note" maxlength="600" rows="3" placeholder="왜 그 자리에서 진입했고 무엇을 배웠는지 한 줄로">' + labEsc(e.note || '') + '</textarea></label>' +
    '<label>유튜브 쇼츠 주소·ID<input id="j27-f-yt" maxlength="300" value="' + labEsc(e.yt || '') + '" placeholder="https://youtube.com/shorts/… 또는 11자리 ID" autocomplete="off"></label>' +
    '<label class="j27-file">사진(차트 캡처)<input id="j27-f-photo" type="file" accept="image/*"></label>' +
    '<p class="j27-filehint" id="j27-photo-hint">' + (e.photo ? '📷 사진이 걸려 있습니다 — 새 사진을 고르면 바뀝니다.' : '사진을 고르면 쇼츠 대신 판넬에 걸립니다.') + '</p>' +
    '<label class="j27-pin">관리자 PIN<input id="j27-f-pin" type="password" inputmode="numeric" maxlength="16" value="' + labEsc(J27.pin || '') + '" placeholder="비워 두면 이 기기에만 저장"></label>' +
    '<p class="j27-pin-note">PIN 을 넣으면 방문객 모두가 보는 서버에 저장됩니다 · 비워 두면 이 기기에만 남습니다.</p>' +
    '<div class="j27-dacts">' +
      '<button type="button" class="j27-b" id="j27-cancel">← 취소</button>' +
      '<button type="button" class="j27-b key" id="j27-save">💾 저장</button>' +
    '</div>' +
    '<p class="j27-msg" id="j27-msg"></p>' +
  '</div>';
}

function j27Render() {
  var body = $('j27-body'), sum = $('j27-sum'), tabs = $('j27-tabs'), sub = $('j27-sub');
  if (!body) return;
  var S = j27Summary();
  if (sum) {
    sum.innerHTML =
      '<div class="j27-s1"><b>' + S.n + '전</b><span>' + S.w + '승 ' + S.l + '패' + (S.h ? ' · 보유중 ' + S.h : '') + '</span></div>' +
      '<div class="j27-s2"><b>' + ((S.w + S.l) ? S.rate.toFixed(1) + '%' : '—') + '</b><span>승률 · 표본 ' + (S.w + S.l) + '건</span></div>' +
      '<div class="j27-s3"><b style="color:' + (S.pnl >= 0 ? '#7ef2b4' : '#ff9d9d') + '">' +
        (S.pnl > 0 ? '+' : '') + (Math.round(S.pnl * 10) / 10) + '%</b><span>' +
        (S.usdN ? '실현 ' + j27UsdText(S.usd) : '청산 손익 합계') + '</span></div>';
  }
  if (sub) {
    var autoTxt = '';
    if (J27.auto) {
      var an = (J27.auto.entries || []).length;
      autoTxt = ' · 📊 자동 ' + an + '건(' + (J27.auto.asof || J27.auto.generated_at || '') + ')';
    } else if (J27.autoErr) {
      autoTxt = ' · 📊 자동 파일 읽기 실패';
    }
    sub.textContent = '독도국제무역 매매 정보 연구소 · ' + J27.YEAR + '년 매매 승패 기록(표본·기간 함께 표기) · ' +
      (J27.source === 'server' ? '서버 저장' : '이 기기 저장') + autoTxt;
  }
  if (tabs) {
    var f = J27.filter;
    tabs.innerHTML =
      '<button type="button" class="j27-t' + (f === 'all' ? ' on' : '') + '" data-f="all">📜 전체 ' + S.n + '</button>' +
      '<button type="button" class="j27-t' + (f === 'win' ? ' on win' : '') + '" data-f="win">🏆 승 ' + S.w + '</button>' +
      '<button type="button" class="j27-t' + (f === 'loss' ? ' on loss' : '') + '" data-f="loss">📉 패 ' + S.l + '</button>' +
      (j27Admin() ? '<button type="button" class="j27-t add" id="j27-new">＋ 새 매매일지</button>' : '');
  }
  if (J27.view === 'edit') {
    body.innerHTML = j27FormHtml(J27.editBase || null);
  } else if (J27.view === 'detail') {
    body.innerHTML = j27DetailHtml(j27Entry(J27.cur));
  } else {
    body.innerHTML = '<div class="j27-grid">' + j27CardsHtml() + '</div>';
  }
}

/* 파일 → 150,000자 이하 JPEG 데이터 (서버 350,000자·이 기기 저장소 보호) */
function j27ShrinkPhoto(file) {
  return new Promise(function (resolve, reject) {
    var url = URL.createObjectURL(file);
    var im = new Image();
    im.onload = function () {
      var side = 1080, q = 0.8, best = null;
      for (var i = 0; i < 9; i++) {
        var cv = document.createElement('canvas');
        var s = Math.min(1, side / Math.max(im.width, im.height));
        cv.width = Math.max(1, Math.round(im.width * s));
        cv.height = Math.max(1, Math.round(im.height * s));
        var c = cv.getContext('2d');
        c.fillStyle = '#0a1220'; c.fillRect(0, 0, cv.width, cv.height);
        c.drawImage(im, 0, 0, cv.width, cv.height);
        var out = cv.toDataURL('image/jpeg', q);
        best = out;
        if (out.length <= 150000) break;
        if (q > 0.5) q -= 0.12; else side = Math.round(side * 0.8);
        if (side < 420) break;
      }
      URL.revokeObjectURL(url);
      if (!best) { reject(new Error('encode')); return; }
      resolve(best);
    };
    im.onerror = function () { URL.revokeObjectURL(url); reject(new Error('decode')); };
    im.src = url;
  });
}
function j27YtId(v) {
  var s = String(v || '').trim();
  if (!s) return '';
  var m = s.match(/[?&]v=([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  m = s.match(/(?:youtu\.be\/|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  return '';
}

function j27ReadForm() {
  var g = function (id) { var el = $(id); return el ? el.value : ''; };
  var e = {
    slot: (J27.editBase && J27.editBase.slot) || J27.cur || j27FirstFree(),
    symbol: j27Field(g('j27-f-symbol')).toUpperCase() || j27Field(g('j27-f-symbol')),
    side: g('j27-f-side') === 'sell' ? 'sell' : 'buy',
    result: g('j27-f-result') || 'hold',
    entry: g('j27-f-entry'), exit: g('j27-f-exit'),
    pnl: j27Field(g('j27-f-pnl')),
    note: String(g('j27-f-note') || '').replace(/\s+/g, ' ').trim(),
    yt: j27YtId(g('j27-f-yt')),
    photo: (J27.editBase && J27.editBase.photo) || ''
  };
  if (!e.symbol) return { error: '종목명을 넣어 주세요.' };
  if (g('j27-f-yt') && !e.yt) return { error: '유튜브 주소에서 영상 ID를 찾지 못했습니다. shorts/… 또는 11자리 ID를 넣어 주세요.' };
  if (e.result !== 'hold' && !e.exit) e.exit = e.entry;
  return { entry: e, pin: String(g('j27-f-pin') || '').trim() };
}

function j27Submit() {
  var r = j27ReadForm();
  var msg = $('j27-msg');
  if (r.error) { if (msg) msg.textContent = '⚠️ ' + r.error; return; }
  var e = r.entry, pin = r.pin;
  if (pin) J27.pin = pin;
  /* 결과가 승/패인데 청산일·수익률이 비면 한 번 더 확인 */
  if (msg) msg.textContent = '저장 중…';
  j27SaveEntry(e, pin).then(function (res) {
    if (!res.ok) {
      if (msg) msg.textContent = '⚠️ 서버에 저장하지 못했습니다(' +
        (res.error === 'pin' ? 'PIN 불일치' : '연결 실패') + ') — 이 기기에는 저장했습니다.';
      setTimeout(function () { j27AfterSave(e, false); }, 1400);
      return;
    }
    j27AfterSave(e, res.mode === 'server');
  });
}
function j27AfterSave(e, server) {
  J27.cur = e.slot;
  J27.view = 'detail';
  J27.editBase = null;
  j27Render();
  j27RefreshAll();
  try { if (typeof REALTIME !== 'undefined') REALTIME.send({ type: 'j27', slot: e.slot, at: Date.now() }); } catch (er) {}
  toast('📜 ' + (e.symbol || '일지') + ' — ' + (server ? '방문객 모두에게 공개 저장' : '이 기기에 저장'), 2600);
}

function j27AskDelete() {
  var e = j27Entry(J27.cur);
  if (!e) return;
  var pin = J27.pin;
  if (!pin) {
    var p = window.prompt('일지를 지웁니다. 관리자 PIN 을 넣으면 서버에서도 지웁니다(비우면 이 기기에서만).', '');
    if (p === null) return;
    pin = String(p).trim();
    if (pin) J27.pin = pin;
  }
  if (!window.confirm('#' + String(e.slot).padStart(2, '0') + ' ' + e.symbol + ' 일지를 지울까요?')) return;
  j27DeleteEntry(e.slot, pin).then(function (res) {
    J27.cur = 0; J27.view = 'list';
    j27Render(); j27RefreshAll();
    try { if (typeof REALTIME !== 'undefined') REALTIME.send({ type: 'j27', slot: e.slot, del: 1, at: Date.now() }); } catch (er) {}
    toast(res.ok ? '🗑️ 일지를 지웠습니다' : '🗑️ 이 기기에서 지웠습니다 — 서버는 PIN 확인 후 다시 시도해 주세요', 2800);
  });
}

function j27Bind() {
  var m = $('j27Modal');
  if (!m || m.__j27Bound) return;
  m.__j27Bound = true;
  var cl = $('j27-close');
  if (cl) cl.addEventListener('click', j27Close);
  m.addEventListener('click', function (ev) {
    if (ev.target === m && performance.now() - state.modalOpenedAt > 400) j27Close();
  });
  var body = $('j27-body'), tabs = $('j27-tabs');
  function onClick(ev) {
    var t = ev.target;
    while (t && t !== m) {
      if (t.id === 'j27-new') { J27.view = 'edit'; J27.editBase = null; J27.cur = 0; j27Render(); return; }
      if (t.id === 'j27-back' || t.id === 'j27-cancel') { J27.view = J27.cur && j27Entry(J27.cur) ? 'detail' : 'list'; j27Render(); return; }
      if (t.id === 'j27-save') { j27Submit(); return; }
      if (t.id === 'j27-edit') {
        var e0 = j27Entry(J27.cur);
        J27.editBase = e0 ? JSON.parse(JSON.stringify(e0)) : null;
        J27.view = 'edit'; j27Render(); return;
      }
      if (t.id === 'j27-del') { j27AskDelete(); return; }
      if (t.getAttribute && t.getAttribute('data-slot')) {
        J27.cur = Number(t.getAttribute('data-slot'));
        J27.view = 'detail'; j27Render();
        var b = $('j27-body'); if (b) b.scrollTop = 0;
        return;
      }
      if (t.getAttribute && t.getAttribute('data-f')) { j27SetFilter(t.getAttribute('data-f')); return; }
      t = t.parentNode;
    }
  }
  if (body) body.addEventListener('click', onClick);
  if (tabs) tabs.addEventListener('click', onClick);
  /* 사진 고르기 */
  if (body) body.addEventListener('change', function (ev) {
    if (!ev.target || ev.target.id !== 'j27-f-photo') return;
    var f = ev.target.files && ev.target.files[0];
    if (!f) return;
    var hint = $('j27-photo-hint');
    if (hint) hint.textContent = '사진을 줄이는 중…';
    j27ShrinkPhoto(f).then(function (data) {
      J27.editBase = J27.editBase || {};
      J27.editBase.photo = data;
      if (hint) hint.textContent = '📷 사진 준비 완료 — 저장을 누르면 판넬에 걸립니다.';
    }).catch(function () {
      if (hint) hint.textContent = '⚠️ 사진을 읽지 못했습니다. 다른 사진으로 시도해 주세요.';
    });
  });
}

/* 실시간 — 다른 기기에서 회장님이 일지를 남기면 27F 판넬이 바로 바뀐다 */
function j27RealtimeHit(msg) {
  j27Load(true).then(function () { j27RefreshAll(); });
  if (state.floor === 27) toast('📜 27F 매매일지가 갱신되었습니다', 2400);
}

/* ── 전역 공개 — template(__gallery·tower·로더)이 이 이름으로 읽는다 ── */
window.J27 = J27; window.j27Num = j27Num; window.j27PctText = j27PctText; window.j27Entry = j27Entry; window.j27Sorted = j27Sorted; window.j27Summary = j27Summary;
window.j27FirstFree = j27FirstFree; window.j27ResultText = j27ResultText; window.j27ResultColor = j27ResultColor; window.j27Field = j27Field; window.j27UsdNum = j27UsdNum; window.j27Comma = j27Comma;
window.j27UsdText = j27UsdText; window.j27UsdColor = j27UsdColor; window.j27PriceText = j27PriceText; window.j27KeyOf = j27KeyOf; window.j27AutoEntries = j27AutoEntries; window.j27AutoLine = j27AutoLine;
window.j27AutoApply = j27AutoApply; window.j27AutoFetch = j27AutoFetch; window.j27Merge = j27Merge; window.j27LocalRead = j27LocalRead; window.j27LocalWrite = j27LocalWrite; window.j27SetEntries = j27SetEntries;
window.j27ServerFetch = j27ServerFetch; window.j27ParseMeta = j27ParseMeta; window.j27FromRows = j27FromRows; window.j27Load = j27Load; window.j27SaveRow = j27SaveRow; window.j27ClearRow = j27ClearRow;
window.j27Chain = j27Chain; window.j27Chunks = j27Chunks; window.j27SaveEntry = j27SaveEntry; window.j27DeleteEntry = j27DeleteEntry; window.J27_FONT = J27_FONT; window.J27_THUMB = J27_THUMB;
window.j27Round = j27Round; window.j27Fit = j27Fit; window.j27Wrap = j27Wrap; window.j27Thumb = j27Thumb; window.j27ThumbUrl = j27ThumbUrl; window.j27DrawBoard = j27DrawBoard;
window.j27DrawChip = j27DrawChip; window.j27DrawPanel = j27DrawPanel; window.j27RefreshPanels = j27RefreshPanels; window.j27RefreshAll = j27RefreshAll; window.j27ApplyFilter = j27ApplyFilter; window.j27SetFilter = j27SetFilter;
window.j27Mats = j27Mats; window.j27Strut = j27Strut; window.j27BuildExterior = j27BuildExterior; window.j27BuildInterior = j27BuildInterior; window.j27BuildFloorPlanter = j27BuildFloorPlanter; window.j27BuildBoard = j27BuildBoard;
window.j27BuildPanels = j27BuildPanels; window.buildJournal27Floor = buildJournal27Floor; window.j27Nearest = j27Nearest; window.j27NearBoard = j27NearBoard; window.j27TrySlot = j27TrySlot; window.j27OnEnter = j27OnEnter;
window.updateJ27 = updateJ27; window.j27Admin = j27Admin; window.j27Open = j27Open; window.j27OpenSummary = j27OpenSummary; window.j27Close = j27Close; window.j27CardsHtml = j27CardsHtml;
window.j27AutoBody = j27AutoBody; window.j27DetailHtml = j27DetailHtml; window.j27FormHtml = j27FormHtml; window.j27Render = j27Render; window.j27ShrinkPhoto = j27ShrinkPhoto; window.j27YtId = j27YtId;
window.j27ReadForm = j27ReadForm; window.j27Submit = j27Submit; window.j27AfterSave = j27AfterSave; window.j27AskDelete = j27AskDelete; window.j27Bind = j27Bind; window.j27RealtimeHit = j27RealtimeHit;
})();
