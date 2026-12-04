#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""전시관 챌린지·명예의 전당 기준가(prices.json)를 trading/forecast_latest.json 에서 다시 만든다.

    python3 prices.py                     # ../trading/forecast_latest.json → ./prices.json
    python3 prices.py --forecast /workspace/trading/forecast_latest.json

매일 09:30 점검에서 이 스크립트를 한 번 돌리고 index.html 처럼 저장소에 올리면,
전시관의 '내일 시세 방향 챌린지'가 다음 날 자동으로 정산된다.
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


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    ap = argparse.ArgumentParser()
    cands = [os.path.join(here, "..", "..", "trading", "forecast_latest.json"),
             os.path.join(here, "..", "trading", "forecast_latest.json"),
             "/workspace/trading/forecast_latest.json"]
    default_fc = next((c for c in cands if os.path.exists(c)), cands[0])
    ap.add_argument("--forecast", default=default_fc)
    ap.add_argument("--out", default=os.path.join(here, "prices.json"))
    a = ap.parse_args()

    with open(a.forecast, encoding="utf-8") as f:
        fc = json.load(f)
    syms = fc.get("symbols") or {}

    items, newest = {}, ""
    for out_key, src_key, name, unit in MAP:
        s = syms.get(src_key) or {}
        price = s.get("live_price")
        asof = fmt_time(s.get("live_time"))
        if not isinstance(price, (int, float)):
            price = s.get("anchor_price")
            asof = fmt_time(s.get("anchor_bar_date"))
        if not isinstance(price, (int, float)):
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
        "note": "전시관 챌린지·명예의 전당 기준가 파일입니다. 값은 마지막으로 확인된 실제 시세이며, 날짜가 바뀌어 갱신되면 예측이 자동 정산됩니다.",
        "items": items,
    }
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print("prices.json 갱신 ·", data["asof"], "·", ", ".join(items))


if __name__ == "__main__":
    main()
