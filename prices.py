#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""전시관 기준가(prices.json) + 매매중인 상품 수익율(positions.json)을
trading/forecast_latest.json 의 실제 시세로 다시 만든다.

    python3 prices.py                     # ../trading/forecast_latest.json → ./prices.json · ./positions.json
    python3 prices.py --forecast /workspace/trading/forecast_latest.json

· prices.json    — '내일 시세 방향 챌린지'가 다음 날 자동 정산되는 기준가.
· positions.json — 연구소가 실제로 진입한 날짜·가격(entry_date·entry_price)을 그대로 두고,
                   매 실행마다 최신 시세로 return_pct(%)·pnl_usd(1계약 달러)를 계산해 적는다.
                   진입 기록은 손대지 않는다 — 가격·수익률·기준 시각만 갱신한다.

값은 모두 실제 시세(live_price → 없으면 anchor_price)만 쓴다. 지어내지 않는다.
"""
import argparse
import json
import os
from datetime import datetime, timedelta, timezone

KST = timezone(timedelta(hours=9))
MAP = [
    ("GC=F", "GC=F", "골드", "USD/oz"),
    ("BTC=F", "BTC=F", "비트코인", "USD"),
    ("PA=F", "PA=F", "팔라듐", "USD/oz"),
    ("NG=F", "NGF27.NYM", "천연가스", "USD/MMBtu"),
]

# ── 연구소 실제 진입 포지션(최초 1회만 seed — 이후에는 positions.json 의 진입 기록을 그대로 쓴다)
#    multiplier = 거래소 공식 1계약 승수 (PA 100 oz · NG 10,000 MMBtu)
SEED_POSITIONS = [
    {
        "id": "PAH27",
        "name": "팔라듐",
        "ticker": "PA=F",
        "contract": "PAH27",
        "forecast_key": "PA=F",
        "price_key": "PA=F",
        "side": "buy",
        "entry_date": "2026-12-01",
        "entry_price": 905.0,
        "alert": "12/01 상승 신호 5.5점",
        "multiplier": 100,
        "multiplier_note": "NYMEX Palladium 100 troy oz",
        "unit": "USD/oz",
    },
    {
        "id": "NGF27",
        "name": "천연가스",
        "ticker": "NG=F",
        "contract": "NGF27",
        "forecast_key": "NGF27.NYM",
        "price_key": "NG=F",
        "side": "buy",
        "entry_date": "2026-12-04",
        "entry_price": 3.689,
        "alert": "12/04 상승 신호 5.5점",
        "multiplier": 10000,
        "multiplier_note": "NYMEX Natural Gas 10,000 MMBtu",
        "unit": "USD/MMBtu",
    },
    {
        "id": "6AH27",
        "name": "호주달러",
        "ticker": "6A=F",
        "contract": "6AH27",
        "forecast_key": "6A=F",
        "price_key": "6A=F",
        "price_contract": "next",      # 3월물 = forecast_latest.json contracts.next.close
        "side": "buy",
        "entry_date": "2026-12-09",
        "entry_price": 0.65731,
        "alert": "12/09 ★ 고순도 상승 신호 4.5점",
        "multiplier": 100000,
        "multiplier_note": "CME Australian Dollar 100,000 AUD",
        "unit": "USD/AUD",
    },
]


def fmt_time(s):
    """'2026-12-04 09:30:55 KST' → '2026-12-04 09:30 KST' (없으면 그대로)"""
    s = str(s or "").strip()
    if not s:
        return ""
    parts = s.split()
    date = parts[0]
    zone = "KST" if s.endswith("KST") else ""
    t = ""
    for p in parts[1:]:
        if ":" in p:
            t = ":".join(p.split(":")[:2])
            break
    return (date + (" " + t if t else "") + (" " + zone if zone else "")).strip()


def load_positions(path):
    """positions.json 이 있으면 진입 기록을 그대로 읽고, 없으면 seed 로 시작한다."""
    if path and os.path.exists(path):
        try:
            with open(path, encoding="utf-8") as f:
                d = json.load(f)
            pos = d.get("positions")
            if isinstance(pos, list) and pos:
                return d
        except ValueError:
            pass
    return {
        "version": 1,
        "lab": "독도국제무역 매매 정보 연구소",
        "basis": "1계약 기준 · 진입가 대비 최신 시세로 계산한 평가손익(미실현)",
        "positions": [dict(p) for p in SEED_POSITIONS],
    }


def price_of(syms, key, contract=None, contract_code=None):
    """forecast_latest.json symbols 에서 실제 시세 하나 — (price, asof).

    contract='next' 이면 그 종목의 **차근월물**(contracts.next.close)을 쓴다.
    예) 호주달러 3월물(6AH27)은 6A=F 최근월물(6AZ26)이 아니라 contracts.next.close 가 맞다.
    단 그 달이 이미 최근월물로 넘어왔으면(contract_code == contracts.active.symbol)
    실제 체결되는 live_price 를 쓴다 — 월물 교체 뒤 옛 차근월물(6월물)을 따라가지 않게.
    """
    s = syms.get(key) or {}
    if contract in ("active", "next"):
        c = (s.get("contracts") or {}).get(contract) or {}
        act = (s.get("contracts") or {}).get("active") or {}
        cc = str(contract_code or "").upper().strip()
        act_sym = str(act.get("symbol") or "").upper().split(".")[0]
        is_front = bool(cc) and contract == "next" and act_sym == cc
        cp = c.get("close")
        if not is_front and isinstance(cp, (int, float)):
            d = fmt_time(c.get("date") or s.get("anchor_bar_date"))
            return float(cp), (d + " 종가" if d else "")
    price = s.get("live_price")
    asof = fmt_time(s.get("live_time"))
    if not isinstance(price, (int, float)):
        price = s.get("anchor_price")
        asof = fmt_time(s.get("anchor_bar_date"))
    if not isinstance(price, (int, float)):
        return None, ""
    return float(price), asof


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    ap = argparse.ArgumentParser()
    cands = [os.path.join(here, "..", "..", "trading", "forecast_latest.json"),
             os.path.join(here, "..", "trading", "forecast_latest.json"),
             "/workspace/trading/forecast_latest.json"]
    default_fc = next((c for c in cands if os.path.exists(c)), cands[0])
    ap.add_argument("--forecast", default=default_fc)
    ap.add_argument("--out", default=os.path.join(here, "prices.json"))
    ap.add_argument("--positions", default=os.path.join(here, "positions.json"))
    a = ap.parse_args()

    with open(a.forecast, encoding="utf-8") as f:
        fc = json.load(f)
    syms = fc.get("symbols") or {}

    # ── 1) prices.json — 챌린지 기준가(기존 그대로)
    items, newest = {}, ""
    for out_key, src_key, name, unit in MAP:
        price, asof = price_of(syms, src_key)
        if price is None:
            continue
        items[out_key] = {"name": name, "price": price, "asof": asof, "unit": unit}
        if asof > newest:
            newest = asof

    if not items:
        raise SystemExit("forecast_latest.json 에서 시세를 찾지 못했습니다.")

    data = {
        "asof": newest,
        "source": "trading/forecast_latest.json (%s)" % (fc.get("generated_at") or ""),
        "generated_at": datetime.now(KST).strftime("%Y-%m-%d %H:%M KST"),
        "note": "전시관 챌린지 기준가 파일입니다. 값은 마지막으로 확인된 실제 시세이며, 날짜가 바뀌어 갱신되면 예측이 자동 정산됩니다.",
        "items": items,
    }
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")

    # ── 2) positions.json — 실제 진입 기록 + 최신 시세로 수익률·수익 금액 자동 계산
    pdoc = load_positions(a.positions)
    missing = []
    for p in pdoc.get("positions", []):
        price, asof = price_of(syms, p.get("forecast_key") or p.get("price_key") or "",
                               p.get("price_contract"), p.get("contract"))
        direction = -1.0 if str(p.get("side", "buy")).lower() == "sell" else 1.0
        try:
            entry = float(p.get("entry_price"))
            mult = float(p.get("multiplier") or 0)
        except (TypeError, ValueError):
            missing.append(p.get("id") or "?")
            continue
        if price is None or not mult:
            p["price"] = None
            p["pnl_usd"] = None
            p["return_pct"] = None
            missing.append(p.get("id") or "?")
            continue
        p["price"] = round(price, 5)
        p["asof"] = asof
        p["return_pct"] = round((price - entry) / entry * 100.0 * direction, 2)
        p["pnl_usd"] = round((price - entry) * mult * direction, 2)

    live = [p for p in pdoc.get("positions", []) if p.get("pnl_usd") is not None]
    pdoc["asof"] = newest
    pdoc["source"] = "trading/forecast_latest.json (%s)" % (fc.get("generated_at") or "")
    pdoc["generated_at"] = datetime.now(KST).strftime("%Y-%m-%d %H:%M KST")
    pdoc["totals"] = {
        "count": len(live),
        "pnl_usd": round(sum(p["pnl_usd"] for p in live), 2),
        "win": sum(1 for p in live if p["pnl_usd"] > 0),
        "lose": sum(1 for p in live if p["pnl_usd"] < 0),
    }
    pdoc["note"] = ("연구소가 실제로 진입한 날짜·가격을 그대로 적고, 매 실행마다 최신 시세로 "
                    "수익률과 1계약 기준 수익 금액을 자동 계산합니다. 진입 기록은 바꾸지 않습니다.")
    if missing:
        pdoc["missing"] = sorted(set(missing))
    else:
        pdoc.pop("missing", None)
    with open(a.positions, "w", encoding="utf-8") as f:
        json.dump(pdoc, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print("prices.json 갱신 · 기준 %s" % (newest or "-"))
    for k, v in items.items():
        print("  %-6s %-8s %s" % (k, v["name"], v["price"]))
    print("positions.json 갱신 · %d건" % len(pdoc.get("positions", [])))
    for p in pdoc.get("positions", []):
        if p.get("pnl_usd") is None:
            print("  %-6s %s — 시세 없음" % (p.get("id"), p.get("name")))
            continue
        print("  {:<6} {} {} {} @{} → {} · {:+.2f}% · {:+,.0f} USD".format(
            p.get("id"), p.get("name"), "매수" if p.get("side") == "buy" else "매도",
            p.get("entry_date"), p.get("entry_price"), p.get("price"),
            p.get("return_pct"), p.get("pnl_usd")))
    t = pdoc["totals"]
    print("  합계 {:+,.0f} USD · {}건(이익 {} / 손실 {})".format(t["pnl_usd"], t["count"], t["win"], t["lose"]))
    if missing:
        print("  !! 시세 없음: %s" % ", ".join(sorted(set(missing))))


if __name__ == "__main__":
    main()
