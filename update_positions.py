#!/usr/bin/env python3
"""
전시관 1층 '매매중인 상품 수익율' 판넬(positions.json) 1시간 자동 시세 갱신 스크립트.
- 진입 기록(id, name, contract, side, entry_date, entry_price, multiplier 등)은 그대로 보존하고,
  Yahoo Finance v8 chart API에서 각 포지션의 최신 가격만 읽어 price, return_pct, pnl_usd, totals를 갱신한다.

1·3번 자동 감시 확장 (2026-12-10)
- 각 포지션에 선택적 `target1`·`target2`·`stop_loss` 목표·손절선을 지원한다(없으면 생략, 있으면 유지).
  값이 비어 있는 포지션만 `trading/position_guardrails.json`의 초기값으로 채운다(한 번 채우면 이후 유지).
- 현재가와 비교해 `guard_status`(normal / target1_hit / target2_hit / stop_hit)와 `distance_pct`
  (아직 지나지 않은 가장 가까운 목표·손절선까지의 부호 있는 거리 %)를 계산한다.
- 상태가 바뀌면(목표 도달·손절선 이탈·복귀) `trading/position_alerts.json`에 기록해
  스케줄러·하트비트가 사용자에게 즉시 알릴 수 있게 한다(사용자가 확인하기 전까지 pending 으로 남는다).

3·4번 자동 감시 확장 (2026-12-12 · ?v=97)
- 📊 MFE / MAE 자동 추적 — 매 실행마다 현재가 기준으로 진입 후 **최대 유리 변동폭(MFE)** 과
  **최대 불리 변동폭(MAE)** 을 $·%로 누적한다(`mfe_usd`·`mfe_pct`·`mfe_at`, `mae_usd`·`mae_pct`·`mae_at`).
  한 번 기록한 최대치는 줄이지 않고, 같은 값을 `trading/position_guardrails.json` 의 `mfe_mae` 섹션에도 남긴다.
  포지션이 청산되면 27F 매매일지(`trading/journal_sync.py`)가 이 값을 함께 가져간다.
- 🛡️ 본절 보호 — `target1_hit`(천연가스 NGF27 등) 인 종목은 `breakeven_protect` 상태로 표시하고
  “손절선을 진입가(본절)로 올리세요” 경보를 **1회만**(`breakeven_notice_sent`) 또는 상태가 바뀌 때(target1→target2)
  `pending` 으로 남긴다. 이미 지난 종목이 1시간마다 같은 알림을 다시 띄우지 않는다.

🛡️ 본절 손절선 자동 상향 (2026-12-15 · 회장님 지시 "손절선 조절은 자동으로 올라가게해")
- 포지션이 **1차 목표(`target1`)를 한 번이라도 지나면** 손절선을 진입가(본절)로 자동 이동해 `positions.json` 에 저장한다.
  · 매수: `stop_loss` 가 진입가보다 **낮으면** 진입가로 올린다.  · 매도: `stop_loss` 가 진입가보다 **높으면** 진입가로 내린다.
  · 이미 본절보다 유리하게 잡혀 있으면 **건드리지 않고**, 한 번 올라간 손절선은 현재가가 1차 목표 아래로
    내려와도 **되돌리지 않는다**(`breakeven_applied` 스티키). 판정 근거는 현재가뿐 아니라 진입 후 최고 유리
    가격(`mfe_price`)까지 본다 — 목표를 지난 뒤 눌린 종목도 보호된다.
  · 손절선을 실제로 옮겼을 때만 `breakeven_stop_moved` 경보를 1건 남겨("3.380 → 3.689(본절)") 사용자가 확인할 수 있게 한다.

사용:
  python3 metaverse-gallery/update_positions.py            # 시세·목표 감시 갱신 + 경보 기록
  python3 metaverse-gallery/update_positions.py --ack      # 쌓인 경보를 모두 '확인함'으로 표시
  python3 metaverse-gallery/update_positions.py --reseed-guards   # 목표·손절선을 guardrails 파일 값으로 다시 채움
"""
import argparse
import json
import os
import re
import urllib.parse
import urllib.request
from datetime import datetime, timezone, timedelta

KST = timezone(timedelta(hours=9))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POS_PATHS = [
    os.path.join(ROOT, "tmp", "gallery-cleanup", "positions.json"),
    os.path.join(ROOT, "metaverse-gallery", "positions.json"),
]
GUARDRAILS_PATH = os.path.join(ROOT, "trading", "position_guardrails.json")
ALERTS_PATH = os.path.join(ROOT, "trading", "position_alerts.json")
ALERT_LIMIT = 300

# 포지션 id/contract → Yahoo Finance 실제 월물 티커 매핑 (없으면 price_key/ticker 사용)
CONTRACT_YAHOO = {
    "PAH27": "PAH27.NYM",
    "NGF27": "NGF27.NYM",
    "6AH27": "6AH27.CME",
    "GCG27": "GCG27.CMX",
    "6SH27": "6SH27.CME",
    "6CH27": "6CH27.CME",
    "ZNH27": "ZNH27.CBT",
    "ZWH27": "ZWH27.CBT",
    "CLF27": "CLF27.NYM",
    "CLG27": "CLG27.NYM",
    "HEG27": "HEG27.CME",
}

GUARD_FIELDS = ("target1", "target2", "stop_loss")
LEVEL_LABEL = {"target1": "1차 목표", "target2": "2차 목표", "stop_loss": "손절선"}
STATUS_LEVEL = {"target1_hit": "target1", "target2_hit": "target2", "stop_hit": "stop_loss"}

# ── (?v=97) 📊 MFE / MAE 자동 추적 ────────────────────────────────────
#   MFE = 진입 후 가장 유리했던 순간의 변동폭, MAE = 가장 불리했던 순간의 변동폭.
#   진입가 기준 **부호 있는 값**(유리 +, 불리 -)으로 $와 %를 함께 남기고, 한 번 기록한
#   최대치는 줄이지 않는다(1시간마다 현재가로 누적). 청산되면 27F 매매일지로 넘어간다.
#   · mfe_usd / mfe_pct / mfe_at · mae_usd / mae_pct / mae_at  (+ 확인용 mfe_price / mae_price)
#   · mfe_mae_since = 추적을 시작한 시각(그 이전 기록은 세지 않는다는 표시), mfe_mae_runs = 갱신 횟수
MFE_FIELDS = ("mfe_usd", "mfe_pct", "mfe_at")
MAE_FIELDS = ("mae_usd", "mae_pct", "mae_at")

# ── (?v=97) 🛡️ 1차 목표 도달 시 본절(Break-even) 보호 경보 ──────────────
#   target1_hit(또는 target2_hit) 상태면 손절선을 진입가(본절)로 올리라고 한 번만 알린다.
#   `breakeven_notice_sent` + `breakeven_notice_state` 로 1회성·상태 전환 시에만 pending 을 띄운다
#   (이미 지난 종목이 1시간마다 같은 폭탄 알림을 다시 띄우지 않는다).
BREAKEVEN_KIND = "breakeven_protect"
PROTECT_STATUSES = ("target1_hit", "target2_hit")

# ── (2026-12-15) 🛡️ 본절 손절선 자동 상향 ─────────────────────────────
#   회장님 지시 "손절선 조절은 자동으로 올라가게해" — 1차 목표를 한 번이라도 지나면
#   손절선을 진입가(본절)로 자동 이동한다. 매도 포지션은 반대 방향(진입가보다 높으면 내린다).
#   · breakeven_applied=True 는 "한 번 적용됨" 표시 — 가격이 목표 아래로 내려와도 손절선을 되돌리지 않는다.
#   · stop_loss_auto="breakeven" 은 사람이 직접 정한 손절선이 아니라 자동 상향된 값이라는 표시다.
BREAKEVEN_STOP_KIND = "breakeven_stop_moved"
BREAKEVEN_APPLIED_NOTE = "1차 목표 도달 — 손절선을 진입가(본절)로 자동 상향"

# ── (?v=92) 3F 변곡 연구실 「👑 회장님 지시」 매수/매도 → 1F 수익율 판넬 자동 연동 ──────
#   3F 버튼은 Supabase gallery_panels 에 `labord<종목>` 줄을 남긴다:
#     제목 = L1|<심볼>|<buy|sell|none>|<진입가>|<진입일 YYYY-MM-DD>|<월물>
#   이 스크립트가 1시간마다 그 줄을 읽어 positions.json 에 반영한다.
#   · 새로 매수/매도한 종목 → positions.json 에 추가(from_lab=True)
#   · [해제]된 종목 → 3F가 넣은 줄만 뺀다(실제 보유 기록 PAH27·NGF27·6AH27 은 건드리지 않는다)
#   · 네트워크 실패면 아무것도 바꾸지 않는다(기존 positions.json 유지)
LAB_PREFIX = "labord"
EXHIBITS_PATHS = [
    os.path.join(ROOT, "tmp", "gallery-cleanup", "exhibits.json"),
    os.path.join(ROOT, "metaverse-gallery", "exhibits.json"),
]
LAB_RESEARCH_PATHS = [
    os.path.join(ROOT, "tmp", "gallery-cleanup", "lab_research.json"),
    os.path.join(ROOT, "metaverse-gallery", "lab_research.json"),
]
# 11종목 표준 계약 단위 — index.template.html 의 PNL_SYM 과 같은 값
MULTIPLIER = {
    "PA": 100, "NG": 10000, "6A": 100000, "6C": 100000, "6S": 125000,
    "GC": 100, "CL": 1000, "ZW": 50, "HE": 400, "BTC": 5, "ZN": 1000,
    # (?v=116) 2026-12-16 3층 S&P500 등록 — CME E-mini ES 1포인트 $50.
    #  항생(^HSI)은 HKD 50/포인트라 달러 환산 없이 넣지 않는다(1계약 손익 미표시).
    "ES": 50,
}
SIDE_LABEL = {"buy": "🟢 매수", "sell": "🔴 매도"}


def is_closed(pos: dict) -> bool:
    """(?v=128) 수익·손절로 종료된 종목 — status == 'closed' 또는 closed == True.

    종료 종목은 price·asof 만 최신 시세로 갱신하고, 종료 시점에 저장된 확정
    return_pct·pnl_usd·close_type 은 덮어쓰지 않고 그대로 보존한다.
    손절/본절 알람을 새로 울리지 않고 미실현 totals 합산에서도 제외한다.
    """
    if not isinstance(pos, dict):
        return False
    if str(pos.get("status") or "").strip().lower() in ("closed", "close", "종료"):
        return True
    v = pos.get("closed")
    if v is True or v == 1:
        return True
    return str(v).strip().lower() in ("true", "1", "yes")


def lab_root(sym) -> str:
    """'PA=F'·'PAH27'·'PAH27.NYM' → 'PA' (3F 심볼과 1F 월물·티커를 같은 종목으로 묶는다)"""
    t = str(sym or "").upper().strip()
    if not t:
        return ""
    for suffix in (".NYM", ".CME", ".CMX", ".CBT", ".NYB", ".COM"):
        if t.endswith(suffix):
            t = t[: -len(suffix)]
            break
    if "=" in t:
        return t.split("=", 1)[0]
    m = re.match(r"^(.+?)([FGHJKMNQUVXZ])(\d{2})$", t)
    return m.group(1) if m else t


def parse_lab_title(title):
    """L1|<심볼>|<side>|<진입가>|<진입일>|<월물> — 옛 3부분(L1|심볼|side)도 읽는다."""
    parts = str(title or "").split("|")
    if len(parts) < 3 or parts[0] != "L1":
        return None
    sym = (parts[1] or "").upper().strip()
    val = (parts[2] or "").strip()
    if not sym or val not in ("buy", "sell", "none"):
        return None
    price = None
    if len(parts) > 3 and parts[3].strip():
        try:
            price = float(parts[3])
        except ValueError:
            price = None
    return {
        "symbol": sym,
        "val": val,
        "price": price,
        "date": parts[4].strip() if len(parts) > 4 else "",
        "contract": parts[5].strip() if len(parts) > 5 else "",
    }


def load_realtime():
    for p in EXHIBITS_PATHS:
        if not os.path.exists(p):
            continue
        try:
            with open(p, "r", encoding="utf-8") as f:
                data = json.load(f)
        except Exception:
            continue
        rt = (data.get("meta") or {}).get("realtime") or {}
        if rt.get("supabaseUrl") and rt.get("supabaseAnonKey"):
            return rt
    return None


def fetch_lab_orders():
    """3F 지시 줄을 서버에서 읽는다. 실패하면 None — 호출한 쪽이 positions.json 을 그대로 둔다."""
    rt = load_realtime()
    if not rt:
        return None
    url = (rt["supabaseUrl"].rstrip("/") + "/rest/v1/gallery_panels"
           "?select=ticker_id,title,kind&ticker_id=like." + LAB_PREFIX + "*")
    req = urllib.request.Request(url, headers={
        "apikey": rt["supabaseAnonKey"],
        "Authorization": "Bearer " + rt["supabaseAnonKey"],
        "User-Agent": "Mozilla/5.0",
    })
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            rows = json.loads(resp.read().decode("utf-8"))
    except Exception:
        return None
    out = []
    for r in (rows or []):
        if not r or r.get("kind") == "empty":
            continue
        o = parse_lab_title(r.get("title"))
        if o:
            out.append(o)
    return out


def load_lab_slots() -> dict:
    """lab_research.json 의 활성 슬롯 — 종목 뿌리 → 슬롯(이름·월물·단위·소수 자릿수)"""
    for p in LAB_RESEARCH_PATHS:
        if not os.path.exists(p):
            continue
        try:
            with open(p, "r", encoding="utf-8") as f:
                data = json.load(f)
        except Exception:
            continue
        out = {}
        for s in (data.get("slots") or []):
            if not s or s.get("status") != "active":
                continue
            root = lab_root(s.get("symbol") or s.get("contract"))
            if root:
                out[root] = s
        return out
    return {}


def lab_new_position(order: dict, slot: dict, now_date: str, price=None) -> dict | None:
    """3F 지시 한 건 → positions.json 항목. 진입가는 3F가 적은 값(없으면 현재가)."""
    sym = order["symbol"]
    root = lab_root(sym)
    slot = slot or {}
    contract = order.get("contract") or slot.get("contract") or ""
    eprice = order.get("price")
    if eprice is None:
        eprice = price
    if eprice is None:
        return None
    dec = slot.get("decimals")
    decimals = int(dec) if dec is not None else price_decimals(eprice)
    eprice = round(float(eprice), decimals)
    ticker = slot.get("symbol") or sym
    return {
        "id": contract or sym.replace("=", ""),
        "name": slot.get("name") or sym,
        "ticker": ticker,
        "contract": contract,
        "forecast_key": sym,
        "price_key": ticker,
        "side": order["val"],
        "entry_date": order.get("date") or now_date,
        "entry_price": eprice,
        "alert": "3F " + SIDE_LABEL.get(order["val"], "지시"),
        "multiplier": MULTIPLIER.get(root, 1),
        "decimals": decimals,
        "unit": slot.get("unit") or "",
        "price": None,
        "source": "3F 회장님 지시 (gallery_panels " + LAB_PREFIX + "*)",
        "from_lab": True,
    }


def sync_lab_orders(data: dict, orders: list, slots: dict, now_date: str) -> dict:
    """3F 지시를 positions.json 에 반영한다.

    · 실제 보유(PAH27·NGF27·6AH27)의 진입가·진입일·목표·손절선은 절대 바꾸지 않는다.
    · 3F가 새로 넣은 항목(from_lab)만 [해제] 때 뺀다 — 실제 기록은 지우지 않는다.
    """
    notes = {"added": [], "removed": [], "kept": []}
    positions = data.setdefault("positions", [])

    def find(root):
        for p in positions:
            if lab_root(p.get("contract") or p.get("id") or p.get("ticker")) == root:
                return p
        return None

    for o in orders:
        root = lab_root(o["symbol"])
        if not root:
            continue
        p = find(root)
        if p is not None and is_closed(p):
            # (?v=128) 종료 종목은 3F 지시로도 바꾸거나 빼지 않는다
            notes["kept"].append(f"{p.get('id') or root} 종료 종목 — 유지")
            continue
        if o["val"] == "none":
            if p is None:
                continue
            if p.get("from_lab"):
                positions.remove(p)
                notes["removed"].append(str(p.get("id") or root))
            else:
                notes["kept"].append(f"{p.get('id') or root} 해제(실제 보유 기록은 보존)")
            continue
        if p is None:
            item = lab_new_position(o, slots.get(root), now_date)
            if item:
                positions.append(item)
                notes["added"].append(str(item["id"]))
            continue
        if p.get("from_lab"):
            changed = False
            if p.get("side") != o["val"]:
                p["side"] = o["val"]
                changed = True
            if o.get("price") is not None and float(o["price"]) != float(p.get("entry_price") or 0):
                p["entry_price"] = float(o["price"])
                changed = True
            if o.get("date"):
                p["entry_date"] = o["date"]
            if o.get("contract"):
                p["contract"] = o["contract"]
            if changed:
                p["alert"] = "3F " + SIDE_LABEL.get(o["val"], "지시")
                notes["added"].append(str(p.get("id") or root) + "(갱신)")
            continue
        if p.get("side") != o["val"]:
            notes["kept"].append(f"{p.get('id') or root} {o['val']} 지시(실제 보유와 반대 — 기록 보존)")
    return notes


def fetch_yahoo_price(symbol: str):
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(symbol)}?interval=1h&range=5d"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=12) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    meta = data["chart"]["result"][0]["meta"]
    price = meta.get("regularMarketPrice")
    if price is None:
        closes = [c for c in data["chart"]["result"][0]["indicators"]["quote"][0].get("close", []) if c is not None]
        price = closes[-1] if closes else None
    return float(price) if price is not None else None


def price_decimals(entry_price: float) -> int:
    ep = float(entry_price)
    return 5 if ep < 2 else (3 if ep < 20 else 2)


def fmt_level(value, decimals: int) -> str:
    if value is None:
        return "—"
    return f"{float(value):,.{decimals}f}"


def load_guardrails() -> dict:
    """trading/position_guardrails.json — 신규 포지션의 목표·손절선 초기값(없으면 빈 dict)."""
    if not os.path.exists(GUARDRAILS_PATH):
        return {}
    try:
        with open(GUARDRAILS_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
    except Exception:
        return {}
    return data.get("guards") or {}


def seed_guards(pos: dict, guardrails: dict, reseed: bool) -> list[str]:
    """포지션에 목표·손절선이 없으면 guardrails 초기값으로 채운다. 채운 필드 이름을 돌려준다."""
    key_candidates = [pos.get("contract"), pos.get("id")]
    defaults = next((guardrails[k] for k in key_candidates if k and k in guardrails), None)
    if not defaults:
        return []
    filled = []
    for field in GUARD_FIELDS:
        if field not in defaults:
            continue
        if reseed or pos.get(field) is None:
            pos[field] = defaults[field]
            filled.append(field)
    return filled


def compute_guard(pos: dict, price: float | None) -> dict:
    """현재가 대비 목표·손절선 상태와 남은 거리를 계산한다.

    매수: 목표가는 위, 손절선은 아래. 매도: 그 반대.
    distance_pct 는 아직 지나지 않은 가장 가까운 선까지의 부호 있는 거리(%)다
    (매수 목표는 +, 매수 손절선은 -, 매도는 부호가 뒤집힌다).
    """
    side = "sell" if str(pos.get("side", "buy")).lower() == "sell" else "buy"
    decimals = price_decimals(pos.get("entry_price", 0) or 0)
    t1, t2, sl = pos.get("target1"), pos.get("target2"), pos.get("stop_loss")

    if price is None:
        return {
            "status": pos.get("guard_status") or "no_price",
            "distance_pct": pos.get("distance_pct"),
            "detail": pos.get("guard_detail")
            or {"note": "현재가 없음 — 목표·손절선 판정 보류"},
        }

    hits = {"target1": False, "target2": False, "stop_loss": False}
    if side == "buy":
        if t1 is not None and price >= float(t1):
            hits["target1"] = True
        if t2 is not None and price >= float(t2):
            hits["target2"] = True
            hits["target1"] = True  # 2차 목표 도달은 1차 목표도 지난 것
        if sl is not None and price <= float(sl):
            hits["stop_loss"] = True
    else:
        if t1 is not None and price <= float(t1):
            hits["target1"] = True
        if t2 is not None and price <= float(t2):
            hits["target2"] = True
            hits["target1"] = True
        if sl is not None and price >= float(sl):
            hits["stop_loss"] = True

    if hits["stop_loss"]:
        status = "stop_hit"
    elif hits["target2"]:
        status = "target2_hit"
    elif hits["target1"]:
        status = "target1_hit"
    else:
        status = "normal"

    levels = {}
    for name, val in (("target1", t1), ("target2", t2), ("stop_loss", sl)):
        if val is None:
            continue
        levels[name] = {
            "value": float(val),
            "distance_pct": round((float(val) - price) / price * 100.0, 2) if price else None,
            "hit": hits[name],
        }

    if status == "normal":
        # 아직 지나지 않은 가장 가까운 관문까지의 부호 있는 거리(매수 목표 +, 매수 손절선 -)
        pending = [
            (name, info["distance_pct"])
            for name, info in levels.items()
            if not info["hit"] and info["distance_pct"] is not None
        ]
        nearest = min(pending, key=lambda x: abs(x[1])) if pending else None
        distance_pct = round(nearest[1], 2) if nearest else None
        ref_level = nearest[0] if nearest else None
    else:
        # 관문을 지난 뒤에는 그 관문을 얼마나 넘어섰는지를 같은 부호로 보여준다.
        ref_level = STATUS_LEVEL[status]
        info = levels.get(ref_level)
        distance_pct = info["distance_pct"] if info else None

    return {
        "status": status,
        "distance_pct": distance_pct,
        "detail": {
            "side": side,
            "checked_price": price,
            "levels_fmt": {name: fmt_level(info["value"], decimals) for name, info in levels.items()},
            "levels": levels,
            "nearest_level": ref_level,
            "hit": hits,
            "rule": (
                "매수: 현재가가 목표가 이상이면 도달, 손절선 이하이면 이탈"
                if side == "buy"
                else "매도: 현재가가 목표가 이하이면 도달, 손절선 이상이면 이탈"
            ),
        },
    }


def level_value(pos: dict, level_name: str):
    return pos.get(level_name)


def update_mfe_mae(pos: dict, price, now_label: str) -> dict | None:
    """현재가로 MFE·MAE 를 갱신한다(진입가 기준 부호 있는 $·%). 최대치는 줄이지 않는다.

    매수: (현재가-진입가), 매도: (진입가-현재가) → 유리하면 +, 불리하면 -.
    처음 계산할 때는 0 을 바닥으로 잡아, 아직 유리한 적이 없으면 mfe=0 이 된다.
    """
    try:
        ep = float(pos.get("entry_price"))
        px = float(price)
    except (TypeError, ValueError):
        return None
    if not ep or price is None:
        return None
    side = "sell" if str(pos.get("side", "buy")).lower() == "sell" else "buy"
    sign = 1.0 if side == "buy" else -1.0
    try:
        mult = float(pos.get("multiplier") or 1)
    except (TypeError, ValueError):
        mult = 1.0

    diff = sign * (px - ep)
    usd = round(diff * mult, 2)
    pct = round(diff / ep * 100.0, 2)
    if not pos.get("mfe_mae_since"):
        pos["mfe_mae_since"] = now_label
    pos["mfe_mae_runs"] = int(pos.get("mfe_mae_runs") or 0) + 1

    if pos.get("mfe_usd") is None:
        pos["mfe_usd"], pos["mfe_pct"] = max(0.0, usd), max(0.0, pct)
        pos["mfe_price"], pos["mfe_at"] = (px, now_label) if usd > 0 else (None, None)
    elif usd > float(pos["mfe_usd"]):
        pos["mfe_usd"], pos["mfe_pct"] = usd, pct
        pos["mfe_price"], pos["mfe_at"] = px, now_label

    if pos.get("mae_usd") is None:
        pos["mae_usd"], pos["mae_pct"] = min(0.0, usd), min(0.0, pct)
        pos["mae_price"], pos["mae_at"] = (px, now_label) if usd < 0 else (None, None)
    elif usd < float(pos["mae_usd"]):
        pos["mae_usd"], pos["mae_pct"] = usd, pct
        pos["mae_price"], pos["mae_at"] = px, now_label

    return {k: pos.get(k) for k in ("mfe_usd", "mfe_pct", "mae_usd", "mae_pct")}


def target1_reached(pos: dict, guard: dict) -> bool:
    """1차 목표를 '한 번이라도' 지났는지 — 현재가가 아니라 진입 후 최고 유리 가격(MFE)까지 본다.

    · 지금 이 순간 target1(또는 target2)을 지나 있으면 True
    · 이미 본절 보호가 적용됐거나(breakeven_applied) 예전 본절 경보가 나갔으면(target1_hit 기록) True
    · 현재가가 목표 아래로 내려왔어도 mfe_price(진입 후 가장 유리했던 가격)가 목표를 넘었으면 True
    """
    detail = guard.get("detail") or {}
    hits = detail.get("hit") or {}
    if hits.get("target1") or hits.get("target2"):
        return True
    if pos.get("breakeven_applied"):
        return True
    if str(pos.get("breakeven_notice_state") or "") in PROTECT_STATUSES:
        return True
    t1, best = pos.get("target1"), pos.get("mfe_price")
    if t1 is None or best is None:
        return False
    side = "sell" if str(pos.get("side", "buy")).lower() == "sell" else "buy"
    try:
        return float(best) >= float(t1) if side == "buy" else float(best) <= float(t1)
    except (TypeError, ValueError):
        return False


def apply_breakeven_stop(pos: dict, guard: dict, now_label: str) -> dict | None:
    """1차 목표 도달 포지션의 손절선을 진입가(본절)로 자동 이동해 저장한다.

    · 매수: `stop_loss` 가 진입가보다 낮을 때만 진입가로 올린다(이미 위면 그대로).
    · 매도: `stop_loss` 가 진입가보다 높을 때만 진입가로 내린다(이미 아래면 그대로).
    · 한 번 적용하면 `breakeven_applied=True` 로 남겨, 가격이 다시 목표 아래로 내려와도 손절선을 되돌리지 않는다.
    반환값: 이번에 처리한 내용(바뀐 값 포함). 대상이 아니면 None.
    """
    if not target1_reached(pos, guard):
        return None
    try:
        entry = float(pos.get("entry_price"))
    except (TypeError, ValueError):
        return None
    if entry <= 0:
        return None
    side = "sell" if str(pos.get("side", "buy")).lower() == "sell" else "buy"
    decimals = int(pos["decimals"]) if pos.get("decimals") is not None else price_decimals(entry)
    entry = round(entry, decimals)
    prev_raw = pos.get("stop_loss")
    try:
        prev_stop = round(float(prev_raw), decimals) if prev_raw is not None else None
    except (TypeError, ValueError):
        prev_stop = None

    if prev_stop is None:
        new_stop = entry                       # 손절선이 없던 포지션 — 본절 손절선을 새로 세운다
    elif side == "buy" and prev_stop < entry:
        new_stop = entry
    elif side == "sell" and prev_stop > entry:
        new_stop = entry
    else:
        new_stop = prev_stop                  # 이미 본절보다 유리 — 건드리지 않는다

    changed = new_stop != prev_stop
    first_apply = not pos.get("breakeven_applied")
    if changed:
        pos["stop_loss"] = new_stop
        pos["stop_loss_auto"] = "breakeven"
        pos["stop_loss_auto_at"] = now_label
        pos["breakeven_stop_from"] = prev_stop
        if prev_stop is not None:
            pos["stop_loss_prev"] = prev_stop
    if first_apply:
        pos["breakeven_applied"] = True
        pos["breakeven_applied_at"] = now_label
        if not pos.get("target1_reached_at"):
            pos["target1_reached_at"] = pos.get("mfe_at") or now_label
        if pos.get("mfe_price") is not None:
            pos["target1_reached_price"] = pos.get("mfe_price")
    # 손절선이 이미 본절이거나 유리하게 잡혔어도 보호 상태는 유지한다.
    pos["breakeven_protect"] = True
    pos["breakeven_stop"] = entry
    pos["breakeven_note"] = BREAKEVEN_APPLIED_NOTE
    return {
        "side": side,
        "entry_price": entry,
        "stop_from": prev_stop,
        "stop_to": pos.get("stop_loss"),
        "changed": changed,
        "first_apply": first_apply,
    }


def apply_breakeven(pos: dict, guard: dict) -> bool:
    """본절 보호 상태 표시 — 목표 도달 시 켜지고, 한 번 켜지면(`breakeven_applied`) 유지된다.

    손절선을 실제로 옮기는 일은 `apply_breakeven_stop` 이 한다(여기서는 상태 표시만).
    """
    protected = (guard.get("status") in PROTECT_STATUSES) or bool(pos.get("breakeven_applied"))
    pos["breakeven_protect"] = bool(protected)
    if protected:
        pos["breakeven_stop"] = pos.get("entry_price")
        pos["breakeven_note"] = (BREAKEVEN_APPLIED_NOTE if pos.get("breakeven_applied")
                                else "목표 도달 — 손절선이 진입가(본절)로 올라간 보호 상태")
    else:
        pos.pop("breakeven_stop", None)
        pos.pop("breakeven_note", None)
    return protected


def build_breakeven_stop_alert(pos: dict, change: dict, price, now_label: str, now_date: str) -> dict | None:
    """손절선을 본절로 실제로 옮겼을 때의 안내 경보 1건 — 옮기지 않았으면 None."""
    if not change or not change.get("changed"):
        return None
    decimals = int(pos["decimals"]) if pos.get("decimals") is not None else price_decimals(pos.get("entry_price", 0) or 0)
    pid = pos.get("id") or pos.get("contract")
    name = pos.get("name") or pid
    side = change.get("side", "buy")
    verb = "올렸습니다" if side == "buy" else "내렸습니다"
    ep = change.get("entry_price")
    ret, pnl = pos.get("return_pct"), pos.get("pnl_usd")
    message = (
        f"🛡️ {name}({pid}) 1차 목표 도달 — 손절선을 {fmt_level(change.get('stop_from'), decimals)} → "
        f"{fmt_level(change.get('stop_to'), decimals)}(진입가 본절)로 자동 {verb}."
        f" 이제 본절 아래로 되돌려도 손실 없이 나옵니다. 현재 {fmt_level(price, decimals)}"
        + (f" (수익률 {ret:+.2f}% · {pnl:+,.0f}$)" if ret is not None and pnl is not None else "")
    )
    return {
        "id": f"{pid}-{BREAKEVEN_STOP_KIND}-{now_date}",
        "at": now_label,
        "date": now_date,
        "position_id": pid,
        "contract": pos.get("contract"),
        "name": name,
        "side": side,
        "kind": BREAKEVEN_STOP_KIND,
        "action": "move_stop_to_breakeven",
        "from_status": pos.get("guard_status"),
        "to_status": "breakeven",
        "level_name": "target1",
        "level": float(pos["target1"]) if pos.get("target1") is not None else None,
        "stop_from": change.get("stop_from"),
        "stop_to": change.get("stop_to"),
        "suggested_stop": float(ep) if ep is not None else None,
        "price": price,
        "entry_price": ep,
        "return_pct": ret,
        "pnl_usd": pnl,
        "mfe_usd": pos.get("mfe_usd"),
        "mae_usd": pos.get("mae_usd"),
        "distance_pct": pos.get("distance_pct"),
        "message": message,
        "ack": False,
    }


def build_breakeven_alert(pos: dict, guard: dict, price: float, now_label: str, now_date: str) -> dict | None:
    """본절 보호 안내 경보 1건 — 같은 상태에서는 한 번만 만들어진다(호출한 쪽이 플래그로 보장)."""
    status = guard.get("status")
    if status not in PROTECT_STATUSES:
        return None
    decimals = price_decimals(pos.get("entry_price", 0) or 0)
    pid = pos.get("id") or pos.get("contract")
    name = pos.get("name") or pid
    ep = pos.get("entry_price")
    level_name = STATUS_LEVEL[status]
    level_val = level_value(pos, level_name)
    ret, pnl = pos.get("return_pct"), pos.get("pnl_usd")
    stop_now, stop_from = pos.get("stop_loss"), pos.get("breakeven_stop_from")
    stop_txt = ""
    if stop_from is not None and stop_now is not None:
        stop_txt = (f" (손절선 {fmt_level(stop_from, decimals)} → "
                    f"{fmt_level(stop_now, decimals)} 자동 상향)")
    message = (
        f"🛡️ {name}({pid}) {LEVEL_LABEL[level_name]} {fmt_level(level_val, decimals)} 도달"
        f" — 손절선이 진입가 {fmt_level(ep, decimals)}(본절)로 올라간 보호 구간입니다.{stop_txt}"
        f" 현재 {fmt_level(price, decimals)}"
        + (f" (수익률 {ret:+.2f}% · {pnl:+,.0f}$)" if ret is not None and pnl is not None else "")
    )
    return {
        "id": f"{pid}-{BREAKEVEN_KIND}-{now_date}",
        "at": now_label,
        "date": now_date,
        "position_id": pid,
        "contract": pos.get("contract"),
        "name": name,
        "side": pos.get("side", "buy"),
        "kind": BREAKEVEN_KIND,
        "action": "move_stop_to_breakeven",
        "from_status": status,
        "to_status": status,
        "level_name": level_name,
        "level": float(level_val) if level_val is not None else None,
        "suggested_stop": float(ep) if ep is not None else None,
        "price": price,
        "entry_price": ep,
        "return_pct": ret,
        "pnl_usd": pnl,
        "mfe_usd": pos.get("mfe_usd"),
        "mae_usd": pos.get("mae_usd"),
        "distance_pct": guard.get("distance_pct"),
        "message": message,
        "ack": False,
    }


def build_alert(pos: dict, prev_status: str, guard: dict, price: float, now_label: str, now_date: str) -> dict | None:
    """상태 변화 → 사용자에게 알릴 경보 1건. 변화가 없으면 None."""
    status = guard["status"]
    if status == prev_status:
        return None
    if prev_status in (None, "", "no_price") and status == "normal":
        return None  # 첫 계산은 경보가 아니다

    decimals = price_decimals(pos.get("entry_price", 0) or 0)
    pid = pos.get("id") or pos.get("contract")
    name = pos.get("name") or pid
    pnl = pos.get("pnl_usd")
    ret = pos.get("return_pct")

    if status == "normal":
        kind = "recovered"
        level_name = STATUS_LEVEL.get(prev_status)
        level_val = level_value(pos, level_name) if level_name else None
        message = (
            f"{name}({pid}) 목표·손절선 안으로 복귀 — 현재 {fmt_level(price, decimals)}"
            f" (수익률 {ret:+.2f}% · {pnl:+,.0f}$)" if ret is not None and pnl is not None
            else f"{name}({pid}) 목표·손절선 안으로 복귀 — 현재 {fmt_level(price, decimals)}"
        )
    else:
        kind = status
        level_name = STATUS_LEVEL[status]
        level_val = level_value(pos, level_name)
        verb = "이탈" if status == "stop_hit" else "도달"
        message = (
            f"{name}({pid}) {LEVEL_LABEL[level_name]} {fmt_level(level_val, decimals)} {verb}"
            f" — 현재 {fmt_level(price, decimals)}"
            f" (수익률 {ret:+.2f}% · {pnl:+,.0f}$)" if ret is not None and pnl is not None
            else f"{name}({pid}) {LEVEL_LABEL[level_name]} {fmt_level(level_val, decimals)} {verb}"
            f" — 현재 {fmt_level(price, decimals)}"
        )

    return {
        "id": f"{pid}-{kind}-{now_date}",
        "at": now_label,
        "date": now_date,
        "position_id": pid,
        "contract": pos.get("contract"),
        "name": name,
        "side": pos.get("side", "buy"),
        "kind": kind,
        "from_status": prev_status,
        "to_status": status,
        "level_name": level_name,
        "level": float(level_val) if level_val is not None else None,
        "price": price,
        "entry_price": pos.get("entry_price"),
        "return_pct": ret,
        "pnl_usd": pnl,
        "distance_pct": guard.get("distance_pct"),
        "message": message,
        "ack": False,
    }


def load_alerts() -> dict:
    if os.path.exists(ALERTS_PATH):
        try:
            with open(ALERTS_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data, dict) and isinstance(data.get("alerts"), list):
                return data
        except Exception:
            pass
    return {"schema_version": 1, "alerts": [], "last_ack_at": None}


def save_alerts(data: dict) -> None:
    data["alerts"] = data.get("alerts", [])[:ALERT_LIMIT]
    pending = [a for a in data["alerts"] if not a.get("ack")]
    data["pending"] = pending
    data["pending_count"] = len(pending)
    data["schema_version"] = data.get("schema_version", 1)
    os.makedirs(os.path.dirname(ALERTS_PATH), exist_ok=True)
    tmp = ALERTS_PATH + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
    os.replace(tmp, ALERTS_PATH)


def save_guardrails_mfe(positions: list, now_label: str) -> None:
    """(?v=97) trading/position_guardrails.json 에 MFE·MAE·본절 상태를 `mfe_mae` 섹션으로 남긴다.

    `guards`(목표·손절선 초기값)는 한 글자도 건드리지 않는다 — 새 섹션만 갱신한다.
    전시관에 올라가지 않는 기록이라 층 판넬·27F 매매일지 표시에는 영향이 없다.
    """
    if not os.path.exists(GUARDRAILS_PATH):
        return
    try:
        with open(GUARDRAILS_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
    except Exception:
        return
    if not isinstance(data, dict):
        return
    rows = {}
    for pos in positions or []:
        pid = pos.get("id") or pos.get("contract")
        if not pid:
            continue
        rows[str(pid)] = {
            "name": pos.get("name"),
            "side": pos.get("side", "buy"),
            "entry_price": pos.get("entry_price"),
            "price": pos.get("price"),
            "guard_status": pos.get("guard_status"),
            "mfe_usd": pos.get("mfe_usd"),
            "mfe_pct": pos.get("mfe_pct"),
            "mfe_price": pos.get("mfe_price"),
            "mfe_at": pos.get("mfe_at"),
            "mae_usd": pos.get("mae_usd"),
            "mae_pct": pos.get("mae_pct"),
            "mae_price": pos.get("mae_price"),
            "mae_at": pos.get("mae_at"),
            "mfe_mae_since": pos.get("mfe_mae_since"),
            "breakeven_protect": bool(pos.get("breakeven_protect")),
            "breakeven_stop": pos.get("breakeven_stop"),
            "breakeven_notice_sent": bool(pos.get("breakeven_notice_sent")),
            # (2026-12-15) 본절 손절선 자동 상향 기록 — 실제 적용된 손절선과 옮기기 전 값
            "stop_loss": pos.get("stop_loss"),
            "stop_loss_auto": pos.get("stop_loss_auto"),
            "stop_loss_auto_at": pos.get("stop_loss_auto_at"),
            "stop_loss_prev": pos.get("stop_loss_prev"),
            "breakeven_applied": bool(pos.get("breakeven_applied")),
            "breakeven_applied_at": pos.get("breakeven_applied_at"),
            "target1_reached_at": pos.get("target1_reached_at"),
            "updated_at": now_label,
        }
    data["mfe_mae"] = {
        "updated_at": now_label,
        "note": ("(?v=97) update_positions.py 가 1시간마다 현재가로 갱신한 MFE(최대 유리 변동폭)·"
                 "MAE(최대 불리 변동폭) 기록입니다. 진입가 기준 부호 있는 값(유리 +, 불리 -)이며, "
                 "위 `guards`(목표·손절선 초기값)와는 별개입니다. 2026-12-15 부터는 1차 목표 도달 시 "
                 "자동 상향된 본절 손절선(stop_loss·breakeven_applied)도 함께 남깁니다."),
        "positions": rows,
    }
    tmp = GUARDRAILS_PATH + ".tmp"
    try:
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write("\n")
        os.replace(tmp, GUARDRAILS_PATH)
    except Exception:
        pass


def ack_all() -> int:
    data = load_alerts()
    now_label = datetime.now(KST).strftime("%Y-%m-%d %H:%M KST")
    n = 0
    for a in data.get("alerts", []):
        if not a.get("ack"):
            a["ack"] = True
            a["ack_at"] = now_label
            n += 1
    data["last_ack_at"] = now_label
    save_alerts(data)
    return n


def main():
    ap = argparse.ArgumentParser(description="1층 수익율 판넬 시세·목표/손절선 자동 감시")
    ap.add_argument("--ack", action="store_true", help="쌓인 목표·손절선 경보를 모두 '확인함'으로 표시")
    ap.add_argument("--reseed-guards", action="store_true", help="목표·손절선을 guardrails 파일 값으로 다시 채움")
    args = ap.parse_args()

    if args.ack:
        n = ack_all()
        print(f"OK acked={n}")
        return

    src = next((p for p in POS_PATHS if os.path.exists(p)), None)
    if not src:
        raise FileNotFoundError("positions.json not found")

    with open(src, "r", encoding="utf-8") as f:
        data = json.load(f)

    guardrails = load_guardrails()
    alerts_data = load_alerts()
    existing_alert_keys = {(a.get("id"), a.get("to_status")) for a in alerts_data.get("alerts", [])}

    now_label = datetime.now(KST).strftime("%Y-%m-%d %H:%M KST")
    now_date = datetime.now(KST).strftime("%Y-%m-%d")

    # (?v=92) 3F 「👑 회장님 지시」 먼저 반영 — 이번 실행에서 새로 들어온 종목도 바로 시세를 받는다
    lab_orders = fetch_lab_orders()
    lab_notes = None
    if lab_orders is not None:
        try:
            lab_notes = sync_lab_orders(data, lab_orders, load_lab_slots(), now_date)
        except Exception as e:  # 동기화 실패가 시세 갱신을 막지 않게 한다
            lab_notes = {"error": str(e)[:200]}

    total_pnl = 0.0
    wins = 0
    losses = 0
    guard_counts = {"normal": 0, "target1_hit": 0, "target2_hit": 0, "stop_hit": 0, "no_price": 0}
    new_alerts = []
    seeded = {}
    breakeven_count = 0

    for pos in data.get("positions", []):
        closed_pos = is_closed(pos)          # (?v=128) 수익·손절 종료 종목
        contract = pos.get("contract") or pos.get("id")
        candidates = []
        if contract in CONTRACT_YAHOO:
            candidates.append(CONTRACT_YAHOO[contract])
        if pos.get("price_key"):
            candidates.append(pos["price_key"])
        if pos.get("ticker"):
            candidates.append(pos["ticker"])

        live_price = None
        used_sym = None
        for sym in candidates:
            try:
                p = fetch_yahoo_price(sym)
                if p is not None and p > 0:
                    live_price = p
                    used_sym = sym
                    break
            except Exception:
                continue

        if live_price is not None:
            # 소수점 자릿수 맞추기 — 3F가 넣은 종목은 lab_research.json 의 자릿수(decimals)를 따른다
            ep = float(pos["entry_price"])
            decimals = int(pos["decimals"]) if pos.get("decimals") is not None else price_decimals(ep)
            live_price = round(live_price, decimals)
            pos["price"] = live_price
            pos["asof"] = now_label
            pos["price_symbol"] = used_sym
            if not closed_pos:
                diff = (live_price - ep) if pos.get("side", "buy") == "buy" else (ep - live_price)
                pos["return_pct"] = round((diff / ep) * 100, 2)
                pos["pnl_usd"] = round(diff * float(pos.get("multiplier", 1)), 2)

        # (?v=128) 종료 종목 — 현재가·asof 만 최신 시세로 갱신하고, 종료 시점에 저장된
        #   확정 return_pct·pnl_usd·close_type 은 고정 보존한다. 손절·본절 경보와 MFE/MAE,
        #   본절 손절선 자동 이동도 하지 않고, 미실현 합계(totals)에서도 뺀다.
        if closed_pos:
            continue

        # --- 목표가·손절선 (선택 필드 — 없으면 생략, 있으면 유지) ---
        filled = seed_guards(pos, guardrails, args.reseed_guards)
        if filled:
            seeded[pos.get("id") or contract] = filled

        prev_status = pos.get("guard_status")
        guard = compute_guard(pos, pos.get("price"))

        # (?v=97) 📊 MFE / MAE — 현재가 기준으로 유리했던·불리했던 최대 변동폭을 누적한다
        update_mfe_mae(pos, pos.get("price"), now_label)

        # (2026-12-15) 🛡️ 1차 목표 도달 → 손절선을 진입가(본절)로 자동 상향(매수)/하향(매도)
        #   · 이미 본절보다 유리하게 잡힌 손절선은 건드리지 않고, 한 번 올린 손절선은 되돌리지 않는다.
        bev_change = apply_breakeven_stop(pos, guard, now_label)
        if bev_change and bev_change.get("changed"):
            # 손절선이 바뀌었으니 상태·남은 거리·상세를 새 손절선으로 다시 판정한다
            guard = compute_guard(pos, pos.get("price"))

        pos["guard_status"] = guard["status"]
        pos["distance_pct"] = guard["distance_pct"]
        pos["guard_detail"] = guard["detail"]
        pos["guard_asof"] = now_label

        # (?v=97) 🛡️ 본절 보호 — 목표 도달 종목은 손절선을 진입가로 올리는 상태로 표시
        protected = apply_breakeven(pos, guard)
        if protected:
            breakeven_count += 1

        if guard["status"] in guard_counts:
            guard_counts[guard["status"]] += 1

        if pos.get("price") is not None and (pos.get("target1") is not None or pos.get("target2") is not None
                                            or pos.get("stop_loss") is not None):
            alert = build_alert(pos, prev_status, guard, float(pos["price"]), now_label, now_date)
            if alert and (alert["id"], alert["to_status"]) not in existing_alert_keys:
                new_alerts.append(alert)
                existing_alert_keys.add((alert["id"], alert["to_status"]))

        # (?v=97) 🛡️ 본절 보호 안내 — 1회성, 또는 상태가 바뀔 때(target1→target2)만 pending
        bev_notice_added = False
        if protected and pos.get("price") is not None:
            sent_state = pos.get("breakeven_notice_state")
            if (not pos.get("breakeven_notice_sent")) or sent_state != guard["status"]:
                bev = build_breakeven_alert(pos, guard, float(pos["price"]), now_label, now_date)
                if bev:
                    key = (bev["id"], bev["to_status"])
                    if key not in existing_alert_keys:
                        new_alerts.append(bev)
                        existing_alert_keys.add(key)
                        bev_notice_added = True
                    pos["breakeven_notice_sent"] = True
                    pos["breakeven_notice_state"] = guard["status"]
                    pos["breakeven_notified_at"] = now_label

        # (2026-12-15) 🛡️ 손절선을 실제로 본절로 옮겼을 때만 1건 — 위 본절 안내가 이미 나갔으면
        #   같은 내용을 겹쳐 띄우지 않는다(한 실행에 한 종목 한 통).
        if bev_change and bev_change.get("changed") and not bev_notice_added:
            bev_stop = build_breakeven_stop_alert(pos, bev_change, pos.get("price"), now_label, now_date)
            if bev_stop:
                key = (bev_stop["id"], bev_stop["to_status"])
                if key not in existing_alert_keys:
                    new_alerts.append(bev_stop)
                    existing_alert_keys.add(key)

        pnl = float(pos.get("pnl_usd", 0.0))
        total_pnl += pnl
        if pnl >= 0:
            wins += 1
        else:
            losses += 1

    data["asof"] = now_label
    data["generated_at"] = now_label
    data["source"] = f"Yahoo Finance 1h auto ({now_label})"
    all_positions = data.get("positions", [])
    closed_items = [p for p in all_positions if is_closed(p)]
    active_count = len(all_positions) - len(closed_items)
    data["totals"] = {
        "count": active_count,                     # (?v=128) 매매중(활성) 종목 수 — 종료는 별도
        "pnl_usd": round(total_pnl, 2),            # 활성 종목 미실현 평가손익 합계(종료 제외)
        "win": wins,
        "lose": losses,
        "closed_count": len(closed_items),
        "total_count": len(all_positions),
        "guard": guard_counts,
        "breakeven_protect": breakeven_count,
    }

    for p in POS_PATHS:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        tmp = p + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write("\n")
        os.replace(tmp, p)

    # (?v=97) MFE·MAE·본절 상태를 trading/position_guardrails.json 에도 같은 값으로 남긴다
    #   (목표·손절선 초기값(`guards`)은 그대로 두고 `mfe_mae` 섹션만 새로 쓴다 — 사후 검증용)
    save_guardrails_mfe(data.get("positions") or [], now_label)

    if new_alerts:
        alerts_data.setdefault("alerts", [])
        alerts_data["alerts"] = new_alerts + alerts_data["alerts"]
        save_alerts(alerts_data)
    else:
        # 경보가 없어도 pending 집계는 최신 상태로 유지한다.
        save_alerts(alerts_data)

    statuses = ", ".join(
        f"{pos.get('id')}={pos.get('guard_status')}"
        for pos in data.get("positions", [])
    )
    print(
        f"OK positions={data['totals']['count']} pnl={data['totals']['pnl_usd']} "
        f"guard=[{statuses}] alerts_new={len(new_alerts)} pending={alerts_data.get('pending_count')} asof={now_label}"
    )
    if seeded:
        print(f"   seeded guards: {json.dumps(seeded, ensure_ascii=False)}")
    if lab_notes is not None:
        print(f"   3F 지시 동기화: {json.dumps(lab_notes, ensure_ascii=False)}")
    for a in new_alerts:
        print(f"   ALERT {a['message']}")
    if breakeven_count:
        held = [f"{p.get('id')}→{fmt_level(p.get('breakeven_stop'), price_decimals(p.get('entry_price', 0) or 0))}"
                for p in data.get("positions", []) if p.get("breakeven_protect")]
        print(f"   BREAKEVEN protect={breakeven_count} " + ", ".join(held)
              + " (손절선이 진입가(본절)로 올라간 보호 구간)")
    # (2026-12-15) 이번 실행에서 손절선을 본절로 자동 이동한 종목
    moved = [p for p in data.get("positions", []) if p.get("stop_loss_auto") == "breakeven"]
    if moved:
        bits = [f"{p.get('id')} {fmt_level(p.get('breakeven_stop_from'), price_decimals(p.get('entry_price', 0) or 0))}"
                f"→{fmt_level(p.get('stop_loss'), price_decimals(p.get('entry_price', 0) or 0))}" for p in moved]
        print("   BREAKEVEN STOP auto=" + ", ".join(bits))
    mfe_bits = [f"{p.get('id')} MFE {p.get('mfe_pct'):+.2f}% / MAE {p.get('mae_pct'):+.2f}%"
                for p in data.get("positions", [])
                if p.get("mfe_pct") is not None and p.get("mae_pct") is not None]
    if mfe_bits:
        print("   MFE/MAE " + " · ".join(mfe_bits))

    # 💼 (?v=122) 경리과 장부도 같은 시세로 맞춘다 — accounting.json(공개) · accounting_books.json(내부)
    #   · 곁다리 집계라서 실패해도 positions.json 갱신은 그대로 성공으로 남긴다(경고 한 줄만).
    #   · 수기 장부(books·budget·tax·audit)는 update_accounting.py 가 기존 파일에서 보존한다.
    try:
        import subprocess
        import sys as _sys
        acct_py = os.path.join(ROOT, "trading", "update_accounting.py")
        if os.path.exists(acct_py):
            r = subprocess.run([_sys.executable, acct_py], capture_output=True, text=True, timeout=180)
            out = [ln for ln in (r.stdout or "").strip().splitlines() if ln.strip()]
            print("   accounting: " + (out[-1] if out else ("rc=%d" % r.returncode)))
        else:
            print("   accounting: skip (trading/update_accounting.py 없음)")
    except Exception as e:            # noqa: BLE001 — 장부 집계 실패가 시세 갱신을 막지 않게
        print("   accounting: skip (%s)" % str(e)[:100])


if __name__ == "__main__":
    main()
