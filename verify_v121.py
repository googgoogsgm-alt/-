#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""?v=121 검증 — 🌌 돔 벽면·천장을 꽉 채우는 2면 3D 유튜브 스크린 (뒤 출입구는 열림).

  회장님 지시(2026-12-16 · [#31894]·[#31922])
    · "360도로 벽면과 천장이 꽉 채워져야 해"
    · "되(뒤)에는 출입구가 있으니 양옆으로 해서 가득 채우는 걸로 해"

  ① CSS3D 두 장이 캔버스 뒤(z 1) · 캔버스는 투명 · 하늘·360° 반구는 걷음
  ② 정면·좌·우·천장이 영상으로 꽉 참(마젠타 채움 pixel 측정) · 뒤는 열려 있음
  ③ 두 화면 같은 영상 · 1번만 소리(mute=0) · 2번은 항상 무음(mute=1)
  ④ 재생/일시정지·영상 바꾸기·검색이 두 화면 함께 움직임
  ⑤ 캐릭터·바닥·시세 띠·HUD·조이스틱 그대로 · 브리핑 복귀·본점 귀환 정리
  ⑥ 콘솔 오류 0 · MD5 · 실서버 200

    python3 verify_v121.py [url]
"""
import base64
import functools
import hashlib
import http.server
import io
import json
import os
import socketserver
import sys
import threading
import urllib.request

os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw")
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs")
from playwright.sync_api import sync_playwright
from PIL import Image
import colorsys

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8879
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:%d/index.html?v=121&notrack=1" % PORT
LIVE = not URL.startswith("http://127.0.0.1")
SHOTS = "/workspace/downloads"
UA = ("Mozilla/5.0 (Linux; Android 14; SM-S731N) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36")
ARGS = ["--no-sandbox", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"]

if not LIVE:
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=HERE)

    class _Q(socketserver.ThreadingTCPServer):
        allow_reuse_address = True
        daemon_threads = True

    socketserver.TCPServer.allow_reuse_address = True
    httpd = _Q(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()

fails = []
warns = []


def check(name, ok, detail=""):
    print(("  OK   " if ok else "  FAIL ") + name + (("  " + str(detail)) if detail else ""), flush=True)
    if not ok:
        fails.append(name)


def soft(name, ok, detail=""):
    print(("  ok~  " if ok else "  warn ") + name + (("  " + str(detail)) if detail else ""), flush=True)
    if not ok:
        warns.append(name)


def ev(pg, js, arg="__none__", tries=2):
    last = None
    for _i in range(tries):
        try:
            return pg.evaluate(js) if arg == "__none__" else pg.evaluate(js, arg)
        except Exception as e:
            last = e
            print("      ! evaluate retry %s" % str(e)[:70], flush=True)
            try:
                pg.wait_for_timeout(400)
            except Exception:
                pass
    raise last


def shot(pg, name=None):
    last = None
    data = None
    for attempt in range(3):
        try:
            pg.wait_for_timeout(320 + attempt * 500)
            cdp = pg.context.new_cdp_session(pg)
            r = cdp.send("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": False})
            data = base64.b64decode(r["data"])
            break
        except Exception as e:
            last = e
            print("      ! shot retry %s" % str(e)[:60], flush=True)
    if data is None:
        print("      ! shot FAILED %s" % str(last)[:80], flush=True)
        return b""
    if name:
        open(os.path.join(SHOTS, name), "wb").write(data)
        print("    · shot %s" % name, flush=True)
    return data


def magenta(png):
    """화면에서 '영상(마젠타)이 보이는 비율' % — 유튜브 영상 자리를 마젠타로 칠해 잰다.
    (돔 유리·비네트로 조금 어두워져도 잡히게 색상(hue)으로 센다)"""
    im = Image.open(io.BytesIO(png)).convert("RGB")
    w, h = im.size
    px = im.load()
    n = tot = 0
    for y in range(0, h, 2):
        for x in range(0, w, 2):
            r, g, b = px[x, y]
            tot += 1
            hh, ss, vv = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if 0.72 <= hh <= 0.92 and ss >= 0.18 and vv >= 0.20:
                n += 1
    return round(n / max(1, tot) * 100, 1)


MAGENTA = """() => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="16">' +
    '<rect width="8" height="16" fill="#ff00ff"/></svg>';
  const url = "url(\\"data:image/svg+xml;utf8," + encodeURIComponent(svg) + "\\")";
  let n = 0;
  for (let i = 0; i < 2; i++) {
    const st = document.getElementById('yt3d-stage-' + i);
    if (!st) continue;
    st.innerHTML = '';
    st.style.backgroundImage = url;
    st.style.backgroundSize = '100% 100%';
    st.style.backgroundRepeat = 'no-repeat';
    n++;
  }
  return n;
}"""

RESTORE = """() => { window.__gallery.space.yt.layout(); return true; }"""

YT_NOISE = ("youtube", "ytimg", "googlevideo", "doubleclick", "googleads", "gstatic",
            "accounts.google", "ERR_BLOCKED_BY_CLIENT", "Failed to load resource",
            "piped", "net::ERR", "CORS policy", "r.jina.ai", "refused to connect",
            "refused to frame", "content security")


def is_noise(t):
    s = str(t).lower()
    return any(k.lower() in s for k in YT_NOISE)


def hide_modals(pg):
    try:
        pg.evaluate("() => { document.querySelectorAll('.overlay').forEach(o => {"
                    "o.classList.add('hidden'); o.style.pointerEvents = 'none'; });"
                    "document.body.classList.remove('modal-open'); }")
        pg.wait_for_timeout(150)
    except Exception:
        pass


def live_bytes(url):
    try:
        req = urllib.request.Request(url, headers={"Cache-Control": "no-cache",
                                                  "User-Agent": "pickle-verify"})
        return urllib.request.urlopen(req, timeout=90).read()
    except Exception as e:
        return b"ERR:" + str(e).encode()[:120]


UI = """() => {
  const g = (s) => { const e = document.querySelector(s); if (!e) return null;
    const c = getComputedStyle(e), r = e.getBoundingClientRect();
    return { d: c.display, v: c.visibility, o: +c.opacity, pe: c.pointerEvents,
             t: Math.round(r.top), l: Math.round(r.left), w: Math.round(r.width),
             h: Math.round(r.height), b: Math.round(r.bottom), r: Math.round(r.right),
             z: c.zIndex }; };
  const i = window.__gallery.space.dome.info();
  return { vw: innerWidth, vh: innerHeight,
           hud: g('#spaceHud'), stick: g('#stick'), bar: g('#spb-dome-bar'),
           legal: g('#legal-bar'), dome: g('#spbDome'), drawer: g('#dt3-drawer'),
           layer: g('#spb-css3d'), el0: g('#spb-yt3d-el-0'), el1: g('#spb-yt3d-el-1'),
           ifr0: g('#yt3d-stage-0 iframe'), ifr1: g('#yt3d-stage-1 iframe'),
           scene: g('#scene'), body: document.body.className,
           info: { mode: i.mode, ticker: i.ticker, boardsHidden: i.boardsHidden,
                   css3d: i.css3d, yt: i.yt, full: i.full, drawer: i.drawer,
                   list: i.list, sr: i.sr } }; }"""

VIEWS = [("front", "Math.PI", "-0.25"), ("left", "Math.PI - 0.95", "-0.25"),
         ("right", "Math.PI + 0.95", "-0.25"), ("up", "Math.PI", "-1.00"),
         ("back", "0", "-0.25")]


def measure_views(pg, tag, want=None):
    """정면·좌·우·천장·뒤에서 '영상이 보이는 비율'을 재고 사진을 남긴다."""
    out = {}
    for name, yaw, pitch in VIEWS:
        ev(pg, "() => window.__gallery.space.look(%s, %s)" % (yaw, pitch))
        pg.wait_for_timeout(650)
        data = shot(pg, None)
        out[name] = magenta(data)
        if tag:
            open(os.path.join(SHOTS, "%s_%s.png" % (tag, name)), "wb").write(data)
    print("    fill%% %s" % json.dumps(out, ensure_ascii=False), flush=True)
    return out


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(args=ARGS)
        ctx = b.new_context(viewport={"width": 390, "height": 844}, locale="ko-KR",
                            timezone_id="Asia/Seoul", user_agent=UA, has_touch=True,
                            is_mobile=True, device_scale_factor=1)
        pg = ctx.new_page()
        pg.set_default_timeout(30000)
        errs = []
        pg.on("pageerror", lambda e: errs.append("pageerror:" + str(e)[:300]))
        pg.on("console", lambda m: errs.append("console:" + m.text[:240]) if m.type == "error" else None)
        pg.goto(URL, wait_until="load", timeout=300000)
        pg.wait_for_function("() => !!(window.__gallery && window.__gallery.state.avatar)", timeout=300000)
        pg.wait_for_timeout(1500)
        hide_modals(pg)

        print("① 로드 · 캔버스 투명 준비", flush=True)
        check("전시관이 열림", ev(pg, "() => !!window.__gallery.state.avatar"))
        check("?v=121 코드 탑재(두 장 배치)", ev(pg, "() => document.documentElement.outerHTML.indexOf('spbYt3dFill') > 0"))
        check("★ WebGL 캔버스 alpha:true", ev(pg, "() => window.__gallery.state.renderer.getContextAttributes().alpha === true"))
        check("본점은 불투명(clearAlpha 1)", ev(pg, "() => window.__gallery.state.renderer.getClearAlpha() === 1"))

        print("② 달 본부 · 3인칭 · 2면 유튜브 돔", flush=True)
        ev(pg, "() => window.__gallery.space.enter('moon')")
        pg.wait_for_function("() => window.__gallery.space.state().phase === 'in'", timeout=40000)
        pg.wait_for_timeout(800)
        ev(pg, "() => window.__gallery.space.view(true)")
        ev(pg, "() => window.__gallery.space.dome.on()")
        pg.wait_for_timeout(1700)
        ev(pg, "() => window.__gallery.space.yt.open(true)")
        pg.wait_for_timeout(2800)
        ev(pg, "() => window.__gallery.space.yt.drawer(false)")
        pg.wait_for_timeout(2400)
        ev(pg, "() => window.__gallery.space.look(Math.PI, -0.25)")
        pg.wait_for_timeout(700)
        u = pg.evaluate(UI)
        c = u["info"]["css3d"]
        yt = u["info"]["yt"]
        check("유튜브 3D 모드가 켜짐", u["info"]["mode"] == "yt", u["info"]["mode"])
        check("★ 화면이 **두 장**", c["count"] == 2 and u["el0"] is not None and u["el1"] is not None, c["count"])
        check("★ 두 화면 모두 유튜브 iframe", yt["frames"] and len(yt["frames"]) == 2,
              [f.get("src", "")[:18] for f in (yt.get("frames") or [])])
        check("★ CSS3D 층이 캔버스 뒤(z 1 < 2)", int(u["layer"]["z"]) == 1 and int(u["scene"]["z"]) == 2,
              (u["layer"]["z"], u["scene"]["z"]))
        check("★ 캔버스 투명(clearAlpha 0 · 배경 null)", c["canvas"]["clearAlpha"] == 0 and c["canvas"]["bg"] is None, c["canvas"])
        check("★ 하늘·별·지구·360° 반구 걷음", c["backdrop"]["on"] and c["backdrop"]["hidden"] >= 5, c["backdrop"])
        check("★ 1번 화면은 소리(mute=0)", "mute=0" in (yt["frames"][0]["src"] if yt.get("frames") else ""),
              (yt.get("frames") or [{}])[0].get("src", "")[:30])
        check("★ 2번 화면은 항상 무음(mute=1)", "mute=1" in (yt["frames"][1]["src"] if yt.get("frames") else ""),
              (yt.get("frames") or [{}, {}])[1].get("src", "")[:30])
        check("★ 2번 화면에 mute 명령을 계속 보냄", yt.get("muteSent", 0) > 0, yt.get("muteSent"))
        check("캐릭터·바닥·3D 공간 그대로", ev(pg, "() => window.__gallery.space.state().figVisible === true"))
        check("★ 시세 띠 그대로 앞에", u["info"]["ticker"] is True, u["info"]["ticker"])
        check("HUD·조이스틱·조작 바 그대로", u["hud"]["d"] == "flex" and u["stick"]["d"] == "block" and u["bar"]["d"] == "flex",
              (u["hud"]["d"], u["stick"]["d"], u["bar"]["d"]))
        check("필수 고지 줄 그대로", u["legal"] and "투자 권유 아님" in ev(pg, "() => document.getElementById('legal-bar').textContent"))
        check("CSS3D 층은 터치를 먹지 않음", u["layer"]["pe"] == "none", u["layer"]["pe"])

        print("③ 돔이 영상으로 꽉 찼는지 — 마젠타 채움 측정", flush=True)
        ev(pg, "() => window.__gallery.space.look(Math.PI, -0.25)")
        pg.wait_for_timeout(500)
        nfill = ev(pg, MAGENTA)
        check("마젠타 시험판을 두 화면에 칠함", nfill == 2, nfill)
        pg.wait_for_timeout(500)
        fills = measure_views(pg, "v121_3d_390x844")
        check("★ 정면 — 화면이 영상으로 꽉 참(60%↑ · 나머지는 바닥·캐릭터·HUD)", fills["front"] >= 60, fills["front"])
        check("★ 왼쪽 — 꽉 참(50%↑)", fills["left"] >= 50, fills["left"])
        check("★ 오른쪽 — 꽉 참(50%↑)", fills["right"] >= 50, fills["right"])
        check("★ 천장 — 꽉 참(75%↑)", fills["up"] >= 75, fills["up"])
        check("★ 뒤(출입구) — 열려 있음(8% 이하)", fills["back"] <= 8, fills["back"])
        # 가로 영상에서도 꽉 차는지
        ev(pg, "() => window.__gallery.space.look(Math.PI, -0.25)")
        ev(pg, "() => window.__gallery.space.yt.play('dQw4w9WgXcQ', '가로', 'wide')")
        pg.wait_for_timeout(2600)
        ev(pg, "() => window.__gallery.space.yt.drawer(false)")
        pg.wait_for_timeout(1200)
        ev(pg, MAGENTA)
        pg.wait_for_timeout(500)
        frW = measure_views(pg, None)
        check("★ 가로 영상도 정면·천장이 꽉 참", frW["front"] >= 60 and frW["up"] >= 75, (frW["front"], frW["up"]))
        # 실제 영상으로 되돌리고 사진 (마젠타 시험판이 iframe 을 걷었으므로 새로 건다)
        #   — 화면은 '지금 보는 방향'에 걸리므로 먼저 정면을 본 다음 다시 건다
        ev(pg, "() => window.__gallery.space.look(Math.PI, -0.25)")
        pg.wait_for_timeout(400)
        ev(pg, "() => window.__gallery.space.yt.stop()")
        pg.wait_for_timeout(500)
        ev(pg, "() => window.__gallery.space.yt.play('gR2f1Bc4Lys', '쇼츠', 'vert')")
        pg.wait_for_timeout(3000)
        ev(pg, "() => window.__gallery.space.yt.drawer(false)")
        pg.wait_for_timeout(1400)
        ev(pg, "() => window.__gallery.space.yt.layout()")
        hide_modals(pg)
        ev(pg, "() => window.__gallery.space.look(Math.PI, -0.25)")
        pg.wait_for_timeout(2200)
        shot(pg, "v121_3d_front_youtube.png")
        # 검증 서버에서는 유튜브가 봇 확인 화면을 띄운다 → 같은 자리에 실제 썸네일을 보인 캡처를 남긴다
        ev(pg, "() => { document.querySelectorAll('.spb-yt3d-el iframe').forEach(f => f.remove()); }")
        pg.wait_for_timeout(1200)
        shot(pg, "v121_3d_front_live.png")
        ev(pg, "() => window.__gallery.space.look(Math.PI, -1.00)")
        pg.wait_for_timeout(1200)
        shot(pg, "v121_3d_ceiling_live.png")
        ev(pg, "() => window.__gallery.space.look(Math.PI - 0.95, -0.10)")
        pg.wait_for_timeout(1200)
        shot(pg, "v121_3d_left_live.png")
        ev(pg, "() => window.__gallery.space.look(Math.PI + 0.95, -0.10)")
        pg.wait_for_timeout(1200)
        shot(pg, "v121_3d_right_live.png")
        ev(pg, "() => window.__gallery.space.look(0, -0.10)")
        pg.wait_for_timeout(1200)
        shot(pg, "v121_3d_back_live.png")
        ev(pg, "() => window.__gallery.space.look(Math.PI, -0.25)")
        pg.wait_for_timeout(900)

        print("④ ⏯ 재생/일시정지 — 두 화면 함께", flush=True)
        # 사진을 찍느라 걷어 낸 iframe 을 다시 건다
        ev(pg, "() => window.__gallery.space.yt.stop()")
        pg.wait_for_timeout(500)
        ev(pg, "() => window.__gallery.space.yt.play('gR2f1Bc4Lys', '쇼츠', 'vert')")
        pg.wait_for_timeout(2600)
        c0 = ev(pg, "() => window.__gallery.space.yt.state().frames")
        ev(pg, "() => window.__gallery.space.yt.togglePlay()")
        pg.wait_for_timeout(900)
        ps = ev(pg, "() => window.__gallery.space.yt.playState()")
        c1 = ev(pg, "() => window.__gallery.space.yt.state().frames")
        check("★ ⏯ 이 멈춤으로 바뀐다", ps["playing"] is False and "재생" in ps["label"], ps)
        check("★ 두 화면 모두 같은 명령을 함께 받았다(명령 수 증가)",
              len(c1) == 2 and all(c1[i]["cmds"] > c0[i]["cmds"] for i in range(2)),
              [(f["last"], f["cmds"]) for f in (c1 or [])])
        ev(pg, "() => window.__gallery.space.yt.togglePlay()")
        pg.wait_for_timeout(900)
        ps2 = ev(pg, "() => window.__gallery.space.yt.playState()")
        check("다시 누르면 재생", ps2["playing"] is True and "멈춤" in ps2["label"], ps2)

        print("⑤ 🔍 목록 · 「캐롤」 검색 — 영상 바꾸면 두 화면 함께", flush=True)
        ev(pg, "() => window.__gallery.space.yt.drawer(true)")
        pg.wait_for_timeout(500)
        u = pg.evaluate(UI)
        check("🔍 서랍이 열림", u["info"]["drawer"] and u["drawer"]["w"] > 200, (u["info"]["drawer"], u["drawer"]["w"]))
        check("목록 24편", u["info"]["list"] == 24, u["info"]["list"])
        pg.fill("#dt-input", "캐롤")
        pg.click("#dt-load")
        sr = None
        for _i in range(40):
            pg.wait_for_timeout(500)
            sr = ev(pg, "() => window.__gallery.space.yt.sr()")
            if sr["state"] not in ("loading", ""):
                break
        soft("검색이 성공 상태로 끝남(외부 API 상태에 따라)", sr["state"] == "ok", sr)
        cards = ev(pg, "() => window.__gallery.space.yt.cards()")
        check("결과 카드가 그려짐(4장 이상)", cards >= 4, cards)
        shot(pg, "v121_3d_search.png")
        picked = ev(pg, """() => { const c = document.querySelectorAll('#dt-list .dt-card[data-id]');
            const card = c[Math.min(2, c.length - 1)]; if (!card) return null;
            const id = card.getAttribute('data-id'); card.click(); return id; }""")
        pg.wait_for_timeout(2800)
        u2 = pg.evaluate(UI)
        yt2 = u2["info"]["yt"]
        check("카드를 고르면 그 영상이 걸림", yt2["id"] == picked, (picked, yt2["id"]))
        check("★ 두 화면 모두 같은 영상으로 바뀜",
              len(yt2["frames"]) == 2 and all(picked in (f["src"] or "") for f in yt2["frames"]),
              [f["src"][:16] for f in yt2["frames"]])
        check("★ 1번만 소리 · 2번은 무음 유지",
              "mute=0" in yt2["frames"][0]["src"] and "mute=1" in yt2["frames"][1]["src"],
              [f["src"][-34:] for f in yt2["frames"]])
        check("★ 고르면 서랍이 스스로 접힘", (not u2["info"]["drawer"]) and u2["drawer"]["h"] == 0,
              (u2["info"]["drawer"], u2["drawer"]["h"]))

        print("⑥ 🛰 브리핑 복귀 — 하늘·360° 돔·불투명 캔버스", flush=True)
        ev(pg, "() => window.__gallery.space.dome.mode('brief')")
        pg.wait_for_timeout(1000)
        u3 = pg.evaluate(UI)
        c3 = u3["info"]["css3d"]
        check("브리핑 복귀 — 두 화면 숨김", (not c3["on"]) and c3["visible"] is False, (c3["on"], c3["visible"]))
        check("브리핑 복귀 — CSS3D 층 display none", u3["layer"]["d"] == "none", u3["layer"]["d"])
        check("★ 캔버스 다시 불투명", c3["canvas"]["clearAlpha"] == 1, c3["canvas"])
        check("★ 하늘·별·지구 되돌림", c3["backdrop"]["on"] is False and c3["backdrop"]["hidden"] == 0, c3["backdrop"])
        check("★ 360° 브리핑 돔 반구 복귀", ev(pg, "() => window.__gallery.space.dome.info().visible === true"))
        check("브리핑 화면 그대로(HUD·조이스틱)", u3["hud"]["d"] == "flex" and u3["stick"]["d"] == "block")
        hide_modals(pg)
        pg.wait_for_timeout(1500)
        shot(pg, "v121_3d_brief_back.png")

        print("⑦ 돔 끄기 · 화성 분점", flush=True)
        ev(pg, "() => window.__gallery.space.yt.open(true)")
        pg.wait_for_timeout(2400)
        check("다시 유튜브 — 두 화면 복귀", ev(pg, "() => window.__gallery.space.yt.css3d().count") == 2)
        ev(pg, "() => window.__gallery.space.dome.off()")
        pg.wait_for_timeout(800)
        check("돔 끄기 — CSS3D 정리", ev(pg, "() => getComputedStyle(document.getElementById('spb-css3d')).display") == "none")
        check("돔 끄기 — 하늘 복귀", ev(pg, "() => window.__gallery.space.yt.css3d().backdrop.hidden") == 0)
        check("돔 끄기 — 전광판 복귀", ev(pg, "() => window.__gallery.space.state().boards") >= 2)
        ev(pg, "() => window.__gallery.space.enter('mars')")
        pg.wait_for_function("() => window.__gallery.space.state().mode === 'mars' && window.__gallery.space.state().phase === 'in'", timeout=40000)
        pg.wait_for_timeout(900)
        ev(pg, "() => window.__gallery.space.dome.on()")
        pg.wait_for_timeout(1500)
        ev(pg, "() => window.__gallery.space.yt.open(true)")
        pg.wait_for_timeout(2800)
        ev(pg, "() => window.__gallery.space.yt.drawer(false)")
        pg.wait_for_timeout(1800)
        ev(pg, "() => window.__gallery.space.look(Math.PI, -0.25)")
        pg.wait_for_timeout(600)
        ev(pg, MAGENTA)
        pg.wait_for_timeout(500)
        fm = measure_views(pg, None)
        check("★ 화성에서도 정면·천장이 꽉 참", fm["front"] >= 55 and fm["up"] >= 70, (fm["front"], fm["up"]))
        check("화성 — 하늘·위성 걷기", ev(pg, "() => window.__gallery.space.yt.css3d().backdrop.hidden") >= 4)
        ev(pg, "() => window.__gallery.space.look(Math.PI, -0.25)")
        ev(pg, "() => window.__gallery.space.yt.layout()")
        pg.wait_for_timeout(400)
        ev(pg, "() => { document.querySelectorAll('.spb-yt3d-el iframe').forEach(f => f.remove()); }")
        pg.wait_for_timeout(700)
        hide_modals(pg)
        pg.wait_for_timeout(900)
        shot(pg, "v121_3d_mars.png")

        print("⑧ 가로 화면(844×390) — 달 본부에서", flush=True)
        ev(pg, "() => window.__gallery.space.enter('moon')")
        pg.wait_for_function("() => window.__gallery.space.state().mode === 'moon' && window.__gallery.space.state().phase === 'in'", timeout=40000)
        pg.wait_for_timeout(900)
        ev(pg, "() => window.__gallery.space.view(true)")
        ev(pg, "() => window.__gallery.space.dome.on()")
        pg.wait_for_timeout(1400)
        ev(pg, "() => window.__gallery.space.yt.open(true)")
        pg.wait_for_timeout(2800)
        ev(pg, "() => window.__gallery.space.yt.drawer(false)")
        pg.wait_for_timeout(1600)
        ev(pg, "() => window.__gallery.space.look(Math.PI, -0.25)")
        pg.wait_for_timeout(600)
        ev(pg, MAGENTA)
        pg.wait_for_timeout(500)
        pg.set_viewport_size({"width": 844, "height": 390})
        pg.wait_for_timeout(1500)
        ev(pg, "() => window.__gallery.space.yt.layout()")
        pg.wait_for_timeout(800)
        ev(pg, MAGENTA)
        pg.wait_for_timeout(400)
        fL = measure_views(pg, None)
        check("가로 — 정면이 꽉 참(55%↑)", fL["front"] >= 55, fL["front"])
        hide_modals(pg)
        pg.wait_for_timeout(600)
        shot(pg, "v121_3d_landscape.png")
        pg.set_viewport_size({"width": 390, "height": 844})
        pg.wait_for_timeout(1400)
        ev(pg, "() => window.__gallery.space.yt.layout()")
        pg.wait_for_timeout(600)

        print("⑨ 🏠 본점 귀환", flush=True)
        ev(pg, "() => window.__gallery.space.leave()")
        pg.wait_for_function("() => window.__gallery.space.state().mode === null", timeout=25000)
        pg.wait_for_timeout(900)
        check("본점 — 분점 종료", ev(pg, "() => window.__gallery.space.state().mode") is None)
        check("본점 — 3D 스크린 잔상 0", ev(pg, "() => window.__gallery.space.yt.css3d().visible") is False and
              ev(pg, "() => !document.querySelector('.spb-yt3d-el iframe')"))
        check("본점 — 캔버스 불투명 복귀", ev(pg, "() => window.__gallery.state.renderer.getClearAlpha()") == 1)
        check("본점 — 하늘 되돌림", ev(pg, "() => window.__gallery.space.yt.css3d().backdrop.hidden") == 0)
        check("본점 — body 클래스 정리", "dome-yt3d" not in ev(pg, "() => document.body.className"))
        hide_modals(pg)
        pg.wait_for_timeout(1400)
        shot(pg, "v121_home.png")

        print("⑩ 오류", flush=True)
        hard = [e for e in errs if e.startswith("pageerror")]
        softs = [e for e in errs if not e.startswith("pageerror") and not is_noise(e)]
        check("페이지 오류 0건", not hard, hard[:3])
        check("앱 콘솔 오류 0건(유튜브·외부 API 제외)", not softs, softs[:6])
        pg.close()

        print("⑪ 실서버", flush=True)
        if LIVE:
            local = open(os.path.join(HERE, "index.html"), "rb").read()
            got = live_bytes(URL)
            check("실서버 HTTP 200", not got.startswith(b"ERR:"), got[:60] if got.startswith(b"ERR:") else len(got))
            if not got.startswith(b"ERR:"):
                check("실서버 MD5 일치", hashlib.md5(got).hexdigest() == hashlib.md5(local).hexdigest(),
                      (hashlib.md5(got).hexdigest()[:12], hashlib.md5(local).hexdigest()[:12]))
                check("실서버 ?v=121 코드 탑재", b"spbYt3dFill" in got and b"CSS3DRenderer" in got)
        else:
            soft("로컬 검증 — 실서버 확인은 배포 후", True)
        b.close()

    print("\n=== 결과: 실패 %d · 경고 %d ===" % (len(fails), len(warns)), flush=True)
    if fails:
        print("FAIL:", fails, flush=True)
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
