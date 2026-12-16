#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""실서버 ?v=121 최종 확인 — 두 화면·소리 분리·채움·뒤 열림·오류 0."""
import os, sys, base64, io, functools, http.server, socketserver, threading, json, hashlib, urllib.request
os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw")
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs")
from playwright.sync_api import sync_playwright
from PIL import Image
import colorsys

HERE = os.path.dirname(os.path.abspath(__file__))
URL = sys.argv[1] if len(sys.argv) > 1 else "https://googgoogsgm-alt.github.io/-/index.html?v=121&notrack=1"
ARGS = ["--no-sandbox", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"]
UA = ("Mozilla/5.0 (Linux; Android 14; SM-S731N) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36")
fails = []


def check(name, ok, detail=""):
    print(("  OK   " if ok else "  FAIL ") + name + (("  " + str(detail)) if detail else ""), flush=True)
    if not ok:
        fails.append(name)


def shot(pg):
    for _ in range(3):
        try:
            cdp = pg.context.new_cdp_session(pg)
            r = cdp.send("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": False})
            return base64.b64decode(r["data"])
        except Exception:
            pg.wait_for_timeout(700)
    return b""


def magenta(png):
    im = Image.open(io.BytesIO(png)).convert("RGB")
    w, h = im.size; px = im.load(); n = tot = 0
    for y in range(0, h, 2):
        for x in range(0, w, 2):
            r, g, b = px[x, y]; tot += 1
            hh, ss, vv = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if 0.72 <= hh <= 0.92 and ss >= 0.18 and vv >= 0.20:
                n += 1
    return round(n / max(1, tot) * 100, 1)


MAG = """() => { const svg='<svg xmlns="http://www.w3.org/2000/svg" width="8" height="16"><rect width="8" height="16" fill="#ff00ff"/></svg>';
  const u="url(\\"data:image/svg+xml;utf8," + encodeURIComponent(svg) + "\\")"; let n=0;
  for (let i=0;i<2;i++){ const st=document.getElementById('yt3d-stage-'+i); if(st){ st.innerHTML=''; st.style.backgroundImage=u; st.style.backgroundSize='100% 100%'; n++; } }
  return n; }"""

with sync_playwright() as p:
    b = p.chromium.launch(args=ARGS)
    ctx = b.new_context(viewport={"width": 390, "height": 844}, locale="ko-KR",
                        timezone_id="Asia/Seoul", user_agent=UA, has_touch=True,
                        is_mobile=True, device_scale_factor=1)
    pg = ctx.new_page(); pg.set_default_timeout(60000)
    errs = []
    pg.on("pageerror", lambda e: errs.append("pageerror:" + str(e)[:200]))
    pg.on("console", lambda m: errs.append("console:" + m.text[:160]) if m.type == "error" else None)
    pg.goto(URL, wait_until="load", timeout=240000)
    pg.wait_for_function("() => !!(window.__gallery && window.__gallery.state.avatar)", timeout=240000)
    pg.wait_for_timeout(1500)
    pg.evaluate("() => { document.querySelectorAll('.overlay').forEach(o=>{o.classList.add('hidden');o.style.pointerEvents='none';}); document.body.classList.remove('modal-open'); }")
    print("① 실서버 화면", flush=True)
    check("?v=121 코드 탑재", pg.evaluate("() => document.documentElement.outerHTML.indexOf('spbYt3dFill') > 0"))
    pg.evaluate("() => window.__gallery.space.enter('moon')")
    pg.wait_for_function("() => window.__gallery.space.state().phase === 'in'", timeout=60000)
    pg.wait_for_timeout(900)
    pg.evaluate("() => window.__gallery.space.view(true)")
    pg.evaluate("() => window.__gallery.space.dome.on()")
    pg.wait_for_timeout(1600)
    pg.evaluate("() => window.__gallery.space.yt.open(true)")
    pg.wait_for_timeout(4000)
    pg.evaluate("() => window.__gallery.space.yt.drawer(false)")
    pg.wait_for_timeout(2500)
    pg.evaluate("() => window.__gallery.space.look(Math.PI, -0.25)")
    pg.wait_for_timeout(600)
    pg.evaluate("() => window.__gallery.space.yt.layout()")
    pg.wait_for_timeout(600)
    print("② 두 화면 · 소리 분리", flush=True)
    c = pg.evaluate("() => window.__gallery.space.yt.css3d()")
    yt = pg.evaluate("() => window.__gallery.space.yt.state()")
    check("화면 두 장", c["count"] == 2, c["count"])
    check("iframe 두 개", len(yt["frames"]) == 2, [f["src"][:20] for f in yt["frames"]])
    check("1번 소리(mute=0) · 2번 무음(mute=1)",
          "mute=0" in yt["frames"][0]["src"] and "mute=1" in yt["frames"][1]["src"],
          [f["src"][-32:] for f in yt["frames"]])
    check("2번 화면 mute 명령 계속", yt.get("muteSent", 0) > 0, yt.get("muteSent"))
    check("캔버스 투명 · 하늘 걷음",
          c["canvas"]["clearAlpha"] == 0 and c["backdrop"]["hidden"] >= 5, (c["canvas"], c["backdrop"]))
    check("HUD·조이스틱·시세 띠 그대로",
          pg.evaluate("() => getComputedStyle(document.getElementById('spaceHud')).display") == "flex" and
          pg.evaluate("() => getComputedStyle(document.getElementById('stick')).display") == "block")
    print("③ 채움 측정", flush=True)
    pg.evaluate(MAG)
    pg.wait_for_timeout(700)
    res = {}
    for name, yaw, pitch in [("front", "Math.PI", "-0.25"), ("left", "Math.PI - 0.95", "-0.25"),
                             ("right", "Math.PI + 0.95", "-0.25"), ("up", "Math.PI", "-1.00"),
                             ("back", "0", "-0.25")]:
        pg.evaluate("() => window.__gallery.space.look(%s, %s)" % (yaw, pitch))
        pg.wait_for_timeout(800)
        res[name] = magenta(shot(pg))
    print("   fill%", json.dumps(res), flush=True)
    check("정면 채움 60%↑", res["front"] >= 60, res["front"])
    check("좌 50%↑ · 우 50%↑", res["left"] >= 50 and res["right"] >= 50, (res["left"], res["right"]))
    check("천장 70%↑", res["up"] >= 70, res["up"])
    check("뒤(출입구) 8%↓ — 열려 있음", res["back"] <= 8, res["back"])
    print("④ 오류", flush=True)
    noise = ("youtube", "ytimg", "googlevideo", "gstatic", "ERR_BLOCKED", "Failed to load resource",
             "piped", "net::ERR", "CORS", "r.jina.ai", "refused", "content security", "doubleclick")
    hard = [e for e in errs if e.startswith("pageerror")]
    softs = [e for e in errs if not e.startswith("pageerror") and not any(k.lower() in e.lower() for k in noise)]
    check("페이지 오류 0", not hard, hard[:2])
    check("앱 콘솔 오류 0", not softs, softs[:3])
    b.close()

print("\n=== 실서버: 실패 %d ===" % len(fails), flush=True)
sys.exit(1 if fails else 0)
