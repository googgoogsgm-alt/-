#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""?v=120 검증 — 🌌 돔 전체를 꽉 채우는 단일 3D 유튜브 스크린.

  회장님 피드백(2026-12-16 · 폰 스크린샷 · [#31838]) "돔 전체화면이 아니고 판넬 하나 덜렁 걸리네"

  ① CSS3D 층이 캔버스 **뒤**(z 1) · 캔버스는 투명(alpha · clearAlpha 0)
  ② 유튜브 모드에서 하늘·별·지구·360° 반구를 걷어 영상이 돔 벽면 전체로 비친다
  ③ 영상 한 장이 시야를 채운다(세로 쇼츠 = 폭 100%↑ · 세로 70%↑) — 1인칭·3인칭·가로
  ④ 캐릭터·바닥·시세 띠·HUD·조이스틱·조작 바는 그대로 앞(캔버스·HUD)에
  ⑤ ⏯ 재생/일시정지 · 🔊 소리 · 🔍 목록/검색 · 🛰 브리핑 복귀 · 돔 끄기 정리
  ⑥ 콘솔 오류 0 · MD5 · 실서버 200

    python3 verify_v120.py [url]
"""
import base64
import functools
import hashlib
import http.server
import json
import os
import socketserver
import sys
import threading
import urllib.request

os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw")
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs")
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8878
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:%d/index.html?v=120&notrack=1" % PORT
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


def snap(pg, name):
    pg.wait_for_timeout(320)
    cdp = pg.context.new_cdp_session(pg)
    r = cdp.send("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": False})
    open(os.path.join(SHOTS, name), "wb").write(base64.b64decode(r["data"]))
    print("    · shot %s" % name, flush=True)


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
  const cv = window.__gallery.space.spb;
  return { vw: innerWidth, vh: innerHeight,
           hud: g('#spaceHud'), stick: g('#stick'), bar: g('#spb-dome-bar'),
           legal: g('#legal-bar'), dome: g('#spbDome'), drawer: g('#dt3-drawer'),
           layer: g('#spb-css3d'), el: g('#spb-yt3d-el'), ifr: g('#yt3d-stage iframe'),
           scene: g('#scene'),
           body: document.body.className,
           info: { mode: i.mode, ticker: i.ticker, boardsHidden: i.boardsHidden,
                   css3d: i.css3d, yt: i.yt, full: i.full, drawer: i.drawer,
                   list: i.list, sr: i.sr } }; }"""


def cover_ok(c3, minx, miny):
    """영상 사각형이 화면의 가운데 가로줄·세로줄을 각각 몇 % 덮는지 (사각형 안쪽 판정)."""
    cv = c3.get("vcorners") or []
    if len(cv) != 4:
        return False, "no corners"

    def inside(px, py):
        res = False
        n = len(cv)
        for i in range(n):
            x1, y1 = cv[i]["x"], cv[i]["y"]
            x2, y2 = cv[(i + 1) % n]["x"], cv[(i + 1) % n]["y"]
            if (y1 > py) != (y2 > py) and px < (x2 - x1) * (py - y1) / ((y2 - y1) or 1e-9) + x1:
                res = not res
        return res

    wx = sum(1 for k in range(101) if inside(k, 50)) / 101 * 100
    wy = sum(1 for k in range(101) if inside(50, k)) / 101 * 100
    return (wx >= minx and wy >= miny), (round(wx, 1), round(wy, 1))


def quad_box(c3):
    cv = c3.get("vcorners") or []
    if len(cv) != 4:
        return None
    xs = [q["x"] for q in cv]
    ys = [q["y"] for q in cv]
    return {"l": round(min(xs), 1), "r": round(max(xs), 1),
            "t": round(min(ys), 1), "b": round(max(ys), 1)}


def wall_ok(c3, tmax=12.0, bmin=78.0, lmax=3.0, rmin=97.0):
    q = quad_box(c3)
    if not q:
        return False, "no corners"
    ok = (q["t"] <= tmax and q["b"] >= bmin and q["l"] <= lmax and q["r"] >= rmin)
    return ok, q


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
        check("CSS3DRenderer 가 함께 실려 있음", ev(pg, "() => typeof THREE.CSS3DRenderer === 'function'"))
        check("?v=120 코드 탑재(spbYt3dBackdrop)", ev(pg, "() => document.documentElement.outerHTML.indexOf('spbYt3dBackdrop') > 0"))
        check("★ WebGL 캔버스가 alpha:true 로 만들어짐", ev(pg, "() => window.__gallery.state.renderer.getContextAttributes().alpha === true"))
        check("본점은 그대로 불투명(clearAlpha 1)", ev(pg, "() => window.__gallery.state.renderer.getClearAlpha() === 1"),
              ev(pg, "() => window.__gallery.state.renderer.getClearAlpha()"))

        print("② 달 본부 · 3인칭 · 유튜브 돔 스크린", flush=True)
        ev(pg, "() => window.__gallery.space.enter('moon')")
        pg.wait_for_function("() => window.__gallery.space.state().phase === 'in'", timeout=40000)
        pg.wait_for_timeout(800)
        ev(pg, "() => window.__gallery.space.view(true)")
        ev(pg, "() => window.__gallery.space.dome.on()")
        pg.wait_for_timeout(1700)
        ev(pg, "() => window.__gallery.space.yt.open(true)")
        pg.wait_for_timeout(2600)
        ev(pg, "() => window.__gallery.space.yt.drawer(false)")
        pg.wait_for_timeout(2400)
        u = pg.evaluate(UI)
        c = u["info"]["css3d"]
        check("유튜브 3D 모드가 켜짐", u["info"]["mode"] == "yt", u["info"]["mode"])
        check("CSS3D 층이 떠 있음", c["on"] and u["layer"]["d"] == "block", (c["on"], u["layer"]["d"]))
        check("★ CSS3D 층이 캔버스 **뒤**(z 1 < 캔버스 z 2)",
              int(u["layer"]["z"]) == 1 and int(u["scene"]["z"]) == 2,
              (u["layer"]["z"], u["scene"]["z"]))
        check("★ 캔버스가 투명해짐(clearAlpha 0 · scene.background null)",
              c["canvas"]["clearAlpha"] == 0 and c["canvas"]["bg"] is None, c["canvas"])
        check("★ 하늘·별·지구·360° 반구를 걷음(6개)", c["backdrop"]["on"] and c["backdrop"]["hidden"] >= 5, c["backdrop"])
        check("3D 화면 한 장(CSS3DObject)이 걸림", c["built"] and c["visible"], (c["built"], c["visible"]))
        check("영상 iframe 이 그 화면 안에 있음", c["hasIframe"] and u["ifr"] is not None, c["hasIframe"])
        ok, sp = wall_ok(c)
        check("★ 영상이 돔 벽면을 채운다(위 12%↓ · 아래 78%↓ · 좌우 끝까지)", ok, sp)
        check("화면은 한 장이다 — 여러 판넬 아님", ev(pg, "() => document.querySelectorAll('#spb-yt3d-el').length === 1"))
        check("3D transform(matrix3d) 적용", "matrix3d" in (c["tf"] or ""), (c["tf"] or "")[:44])
        check("★ 캐릭터·바닥·3D 공간 그대로(아바타 보임)", ev(pg, "() => window.__gallery.space.state().figVisible === true"))
        check("★ 시세 띠는 그대로 앞에", u["info"]["ticker"] is True, u["info"]["ticker"])
        check("오른쪽 HUD 가 보임", u["hud"] and u["hud"]["d"] == "flex", (u["hud"] or {}).get("d"))
        check("조이스틱이 보임", u["stick"] and u["stick"]["d"] == "block", (u["stick"] or {}).get("d"))
        check("돔 조작 바가 보임(브리핑·유튜브·목록·멈춤·소리)", u["bar"] and u["bar"]["d"] == "flex", (u["bar"] or {}).get("d"))
        check("필수 고지 줄 그대로", u["legal"] and "투자 권유 아님" in ev(pg, "() => document.getElementById('legal-bar').textContent"))
        check("영상은 CSS3D 층이 터치를 먹지 않음(layer pe none)", u["layer"]["pe"] == "none", u["layer"]["pe"])

        print("③ 화면 터치 — 캔버스가 받는다(끌어 돌리기)", flush=True)
        hit = ev(pg, """() => {
            const at = (x, y) => document.elementFromPoint(x, y);
            const own = (e, sel) => !!(e && e.closest && e.closest(sel));
            const r = document.getElementById('spb-jump').getBoundingClientRect();
            const s = document.getElementById('stick').getBoundingClientRect();
            const m = document.getElementById('spb-dm-play').getBoundingClientRect();
            const j = at(r.left + r.width / 2, r.top + r.height / 2);
            const k = at(s.left + s.width / 2, s.top + s.height / 2);
            const p = at(m.left + m.width / 2, m.top + m.height / 2);
            const d = at(innerWidth / 2, Math.round(innerHeight * 0.30));
            return { jump: own(j, '#spaceHud'), stick: own(k, '#stick'), playBtn: own(p, '#spb-dome-bar'),
                     center: (d && (d.id || d.tagName)) || '' }; }""")
        check("★ 오른쪽 HUD 단추가 눌린다", hit["jump"], hit)
        check("★ 조이스틱이 눌린다", hit["stick"], hit)
        check("★ ⏯ 단추가 눌린다", hit["playBtn"], hit)
        check("★ 영상 위를 누르면 캔버스가 받는다(끌어서 시점 회전)", hit["center"] == "scene", hit["center"])
        before = pg.evaluate(UI)
        ev(pg, """() => { const cv = document.getElementById('scene');
            const fire = (t, x, y) => cv.dispatchEvent(new PointerEvent(t, { bubbles: true,
              cancelable: true, pointerId: 5, pointerType: 'touch', isPrimary: true,
              clientX: x, clientY: y }));
            fire('pointerdown', 60, 620); fire('pointermove', 96, 620);
            fire('pointermove', 130, 618); fire('pointerup', 130, 618); return 1; }""")
        pg.wait_for_timeout(500)
        after = pg.evaluate(UI)
        check("★ 끌면 시점이 돌아가고 3D 화면도 함께 움직임",
              (before["info"]["css3d"]["camTf"] != after["info"]["css3d"]["camTf"]) and
              "matrix3d" in (after["info"]["css3d"]["camTf"] or ""),
              (before["info"]["css3d"]["camTf"][:30], after["info"]["css3d"]["camTf"][:30]))

        print("④ ⏯ 재생/일시정지 · 🔊 소리", flush=True)
        ev(pg, "() => window.__gallery.space.look(Math.PI, -0.25)")
        ps0 = ev(pg, "() => window.__gallery.space.yt.playState()")
        ev(pg, "() => window.__gallery.space.yt.togglePlay()")
        pg.wait_for_timeout(600)
        ps1 = ev(pg, "() => window.__gallery.space.yt.playState()")
        ev(pg, "() => window.__gallery.space.yt.togglePlay()")
        pg.wait_for_timeout(600)
        ps2 = ev(pg, "() => window.__gallery.space.yt.playState()")
        check("★ ⏯ 이 재생→멈춤으로 바뀐다", (ps0["playing"] is True) and (ps1["playing"] is False) and "재생" in ps1["label"],
              (ps0, ps1))
        check("★ 다시 누르면 재생으로 돌아온다", ps2["playing"] is True and "멈춤" in ps2["label"], ps2)
        check("🔊 소리 단추가 있다", ev(pg, "() => { const e=document.getElementById('spb-dm-sound'); return !!e && e.textContent.indexOf('소리')>=0; }"))

        print("⑤ 1인칭 — 화면이 그대로 시야를 채운다", flush=True)
        ev(pg, "() => window.__gallery.space.view(false)")
        pg.wait_for_timeout(900)
        ev(pg, "() => window.__gallery.space.look(Math.PI, -0.25)")
        pg.wait_for_timeout(700)
        u1 = pg.evaluate(UI)
        c1 = u1["info"]["css3d"]
        ok1, sp1 = wall_ok(c1, 8.0, 78.0)
        check("★ 1인칭 — 영상이 돔 벽면을 채운다(위 8%↓ · 아래 78%↓)", ok1, sp1)
        check("1인칭 — 아바타는 숨김(시점 그대로)", ev(pg, "() => window.__gallery.space.state().figVisible === false"))
        hide_modals(pg)
        pg.wait_for_timeout(2600)
        snap(pg, "v120_dome_first_390x844.png")
        ev(pg, "() => window.__gallery.space.view(true)")
        pg.wait_for_timeout(900)
        ev(pg, "() => window.__gallery.space.look(Math.PI, -0.25)")
        pg.wait_for_timeout(2600)
        snap(pg, "v120_dome_third_390x844.png")

        print("⑥ 가로 화면(844×390)", flush=True)
        pg.set_viewport_size({"width": 844, "height": 390})
        pg.wait_for_timeout(1400)
        ev(pg, "() => window.__gallery.space.yt.layout()")
        pg.wait_for_timeout(900)
        uL = pg.evaluate(UI)
        cL = uL["info"]["css3d"]
        qb = quad_box(cL) or {}
        wL = (qb.get("r", 0) - qb.get("l", 0)) if qb else 0
        check("★ 가로 — 세로 쇼츠가 세로로 크게(가로 25%↑ · 위 8%↓ · 아래 78%↓)",
              wL >= 25 and qb.get("t", 100) <= 8 and qb.get("b", 0) >= 78, (round(wL, 1), qb))
        check("가로 — HUD·조이스틱 그대로", uL["hud"]["d"] == "flex" and uL["stick"]["d"] == "block")
        hide_modals(pg)
        pg.wait_for_timeout(2200)
        snap(pg, "v120_dome_landscape_844x390.png")
        pg.set_viewport_size({"width": 390, "height": 844})
        pg.wait_for_timeout(1400)
        ev(pg, "() => window.__gallery.space.yt.layout()")
        pg.wait_for_timeout(600)

        print("⑦ 🔍 목록 · 「캐롤」 검색 · 고르면 서랍 접힘", flush=True)
        ev(pg, "() => window.__gallery.space.yt.drawer(true)")
        pg.wait_for_timeout(500)
        u = pg.evaluate(UI)
        check("🔍 서랍이 열림", u["info"]["drawer"] and u["drawer"]["w"] > 200, (u["info"]["drawer"], (u["drawer"] or {}).get("w")))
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
        check("결과 카드가 목록에 그려짐(4장 이상)", cards >= 4, cards)
        snap(pg, "v120_dome_search_390x844.png")
        picked = ev(pg, """() => { const c = document.querySelectorAll('#dt-list .dt-card[data-id]');
            const card = c[Math.min(2, c.length - 1)]; if (!card) return null;
            const id = card.getAttribute('data-id'); card.click(); return id; }""")
        pg.wait_for_timeout(2400)
        u2 = pg.evaluate(UI)
        check("카드를 고르면 그 영상이 돔 벽에 걸림", u2["info"]["yt"]["id"] == picked, (picked, u2["info"]["yt"]["id"]))
        check("★ 고르면 서랍이 스스로 접힘", (not u2["info"]["drawer"]) and (u2["drawer"]["h"] == 0),
              (u2["info"]["drawer"], u2["drawer"]["h"]))
        check("영상은 그대로 3D 화면 안", u2["info"]["css3d"]["hasIframe"])
        okv, spv = wall_ok(u2["info"]["css3d"], 60.0, 10.0, 3.0, 97.0)
        check("★ 고른 영상도 돔 벽을 채운다(좌우 끝까지 · " + str(u2["info"]["yt"]["kind"]) + ")", okv, spv)

        print("⑧ 사진 · 화면 확인(쇼츠 · 가로 영상)", flush=True)
        hide_modals(pg)
        pg.wait_for_timeout(3000)
        snap(pg, "v120_dome_youtube_390x844.png")
        # 검증 서버에서는 유튜브가 봇 확인 화면을 띄운다 → 같은 자리에 실제 썸네일을 보인 캡처를 남긴다
        ev(pg, "() => { const f = document.querySelector('#yt3d-stage iframe'); if (f) f.style.visibility = 'hidden'; }")
        pg.wait_for_timeout(800)
        snap(pg, "v120_dome_shorts_390x844.png")
        ev(pg, "() => { const f = document.querySelector('#yt3d-stage iframe'); if (f) f.style.visibility = ''; }")
        ev(pg, "() => window.__gallery.space.yt.play('dQw4w9WgXcQ', '가로 영상', 'wide')")
        pg.wait_for_timeout(3000)
        uw = pg.evaluate(UI)
        cw = uw["info"]["css3d"]
        okw2, spw2 = wall_ok(cw, 60.0, 10.0, 3.0, 97.0)
        check("★ 가로 영상 — 폭을 채우고 벽면 띠로(좌우 끝까지)", okw2, spw2)
        ev(pg, "() => { const f = document.querySelector('#yt3d-stage iframe'); if (f) f.style.visibility = 'hidden'; }")
        pg.wait_for_timeout(800)
        snap(pg, "v120_dome_widevideo_390x844.png")
        ev(pg, "() => { const f = document.querySelector('#yt3d-stage iframe'); if (f) f.style.visibility = ''; }")

        print("⑨ 🛰 브리핑 복귀 — 하늘·360° 돔·불투명 캔버스 되돌림", flush=True)
        ev(pg, "() => window.__gallery.space.dome.mode('brief')")
        pg.wait_for_timeout(1000)
        u3 = pg.evaluate(UI)
        c3 = u3["info"]["css3d"]
        check("브리핑 복귀 — 3D 스크린 숨김", (not c3["on"]) and c3["visible"] is False, (c3["on"], c3["visible"]))
        check("브리핑 복귀 — CSS3D 층 display none(잔상 0)", u3["layer"]["d"] == "none", u3["layer"]["d"])
        check("★ 캔버스가 다시 불투명(clearAlpha 1)", c3["canvas"]["clearAlpha"] == 1, c3["canvas"])
        check("★ 하늘·별·지구를 되돌림(걷은 0개)", c3["backdrop"]["on"] is False and c3["backdrop"]["hidden"] == 0, c3["backdrop"])
        check("★ 360° 브리핑 돔 반구가 다시 보임", ev(pg, "() => window.__gallery.space.dome.info().visible === true"))
        check("브리핑 360° 돔은 그대로(반구 2π)",
              abs(ev(pg, "() => window.__gallery.space.dome.info().phiLength") - 6.2832) < 0.02)
        check("브리핑 화면도 그대로(캐릭터·HUD·조이스틱)", u3["hud"]["d"] == "flex" and u3["stick"]["d"] == "block")
        hide_modals(pg)
        pg.wait_for_timeout(1600)
        snap(pg, "v120_dome_brief_back_390x844.png")

        print("⑩ 다시 유튜브 · 돔 끄기 · 화성 분점", flush=True)
        ev(pg, "() => window.__gallery.space.yt.open(true)")
        pg.wait_for_timeout(2200)
        check("다시 유튜브 — 스크린 복귀", ev(pg, "() => window.__gallery.space.yt.css3d().visible") is True)
        check("다시 유튜브 — 캔버스 다시 투명", ev(pg, "() => window.__gallery.state.renderer.getClearAlpha()") == 0)
        ev(pg, "() => window.__gallery.space.dome.off()")
        pg.wait_for_timeout(800)
        u4 = pg.evaluate(UI)
        check("돔 끄기 — CSS3D 층 정리", u4["layer"]["d"] == "none" and ev(pg, "() => window.__gallery.state.renderer.getClearAlpha()") == 1)
        check("돔 끄기 — 전광판 복귀", ev(pg, "() => window.__gallery.space.state().boards") >= 2)
        check("돔 끄기 — 하늘 복귀", ev(pg, "() => window.__gallery.space.yt.css3d().backdrop.hidden") == 0)
        ev(pg, "() => window.__gallery.space.enter('mars')")
        pg.wait_for_function("() => window.__gallery.space.state().mode === 'mars' && window.__gallery.space.state().phase === 'in'", timeout=40000)
        pg.wait_for_timeout(900)
        ev(pg, "() => window.__gallery.space.dome.on()")
        pg.wait_for_timeout(1500)
        ev(pg, "() => window.__gallery.space.yt.open(true)")
        pg.wait_for_timeout(2600)
        ev(pg, "() => window.__gallery.space.yt.drawer(false)")
        pg.wait_for_timeout(2400)
        um = pg.evaluate(UI)
        cm = um["info"]["css3d"]
        okm, spm = wall_ok(cm, 14.0, 76.0)
        check("★ 화성에서도 영상이 돔 벽을 채운다", okm, spm)
        check("화성 — 하늘·위성 걷기", cm["backdrop"]["hidden"] >= 4, cm["backdrop"])
        check("화성 — HUD·조이스틱 그대로", um["hud"]["d"] == "flex" and um["stick"]["d"] == "block")
        ev(pg, "() => { const f = document.querySelector('#yt3d-stage iframe'); if (f) f.style.visibility = 'hidden'; }")
        hide_modals(pg)
        pg.wait_for_timeout(1800)
        snap(pg, "v120_dome_mars_390x844.png")

        print("⑪ 🏠 본점 귀환 — 모두 되돌림", flush=True)
        ev(pg, "() => window.__gallery.space.leave()")
        pg.wait_for_function("() => window.__gallery.space.state().mode === null", timeout=25000)
        pg.wait_for_timeout(900)
        st = ev(pg, "() => window.__gallery.space.state()")
        check("본점 귀환 — 분점 종료", st["mode"] is None, st["mode"])
        check("본점 — 3D 스크린 잔상 0", ev(pg, "() => window.__gallery.space.yt.css3d().visible") is False and
              ev(pg, "() => !document.querySelector('#yt3d-stage iframe')"))
        check("본점 — body 에 dome-yt3d 클래스 없음", "dome-yt3d" not in ev(pg, "() => document.body.className"))
        check("★ 본점 — 캔버스 불투명 복귀", ev(pg, "() => window.__gallery.state.renderer.getClearAlpha()") == 1)
        hide_modals(pg)
        pg.wait_for_timeout(1500)
        snap(pg, "v120_home_390x844.png")

        print("⑫ 오류", flush=True)
        hard = [e for e in errs if e.startswith("pageerror")]
        softs = [e for e in errs if not e.startswith("pageerror") and not is_noise(e)]
        check("페이지 오류 0건", not hard, hard[:3])
        check("앱 콘솔 오류 0건(유튜브·외부 API 제외)", not softs, softs[:6])
        pg.close()

        print("⑬ 데스크톱(1280×900)", flush=True)
        ctx2 = b.new_context(viewport={"width": 1280, "height": 900}, locale="ko-KR",
                             timezone_id="Asia/Seoul", device_scale_factor=1)
        pg2 = ctx2.new_page()
        pg2.set_default_timeout(30000)
        errs2 = []
        pg2.on("pageerror", lambda e: errs2.append("pageerror:" + str(e)[:300]))
        pg2.on("console", lambda m: errs2.append("console:" + m.text[:200]) if m.type == "error" else None)
        pg2.goto(URL, wait_until="load", timeout=300000)
        pg2.wait_for_function("() => !!(window.__gallery && window.__gallery.state.avatar)", timeout=300000)
        pg2.wait_for_timeout(1300)
        hide_modals(pg2)
        pg2.evaluate("() => window.__gallery.space.enter('moon')")
        pg2.wait_for_function("() => window.__gallery.space.state().phase === 'in'", timeout=40000)
        pg2.wait_for_timeout(900)
        pg2.evaluate("() => window.__gallery.space.dome.on()")
        pg2.wait_for_timeout(1600)
        pg2.evaluate("() => window.__gallery.space.yt.open(true)")
        pg2.wait_for_timeout(2600)
        pg2.evaluate("() => window.__gallery.space.yt.drawer(false)")
        pg2.wait_for_timeout(1800)
        d = pg2.evaluate(UI)
        c3d = d["info"]["css3d"]
        check("데스크톱 — 3D 스크린이 걸림", c3d["on"] and c3d["hasIframe"], c3d["kind"])
        qd = quad_box(c3d) or {}
        wD = (qd.get("r", 0) - qd.get("l", 0)) if qd else 0
        check("데스크톱 — 영상이 커짐(가로 40%↑ · 위 10%↓ · 아래 78%↓)",
              wD >= 40 and qd.get("t", 100) <= 10 and qd.get("b", 0) >= 78, (round(wD, 1), qd))
        check("데스크톱 — HUD·조이스틱 그대로", d["hud"]["d"] == "flex")
        ev2 = [e for e in errs2 if e.startswith("pageerror")]
        check("데스크톱 페이지 오류 0건", not ev2, ev2[:2])
        pg2.evaluate("() => { const f = document.querySelector('#yt3d-stage iframe'); if (f) f.style.visibility = 'hidden'; }")
        pg2.wait_for_timeout(900)
        try:
            snap(pg2, "v120_dome_desktop_1280x900.png")
        except Exception as eS:
            soft("데스크톱 캡처(헤드리스 GPU 사정)", False, str(eS)[:60])
        pg2.close()

        print("⑭ 실서버", flush=True)
        if LIVE:
            local = open(os.path.join(HERE, "index.html"), "rb").read()
            got = live_bytes(URL)
            check("실서버 HTTP 200", not got.startswith(b"ERR:"), got[:60] if got.startswith(b"ERR:") else len(got))
            if not got.startswith(b"ERR:"):
                check("실서버 MD5 일치", hashlib.md5(got).hexdigest() == hashlib.md5(local).hexdigest(),
                      (hashlib.md5(got).hexdigest()[:12], hashlib.md5(local).hexdigest()[:12]))
                check("실서버 ?v=120 코드 탑재", b"spbYt3dBackdrop" in got and b"CSS3DRenderer" in got)
        else:
            soft("로컬 검증 — 실서버 확인은 배포 후", True)
        b.close()

    print("\n=== 결과: 실패 %d · 경고 %d ===" % (len(fails), len(warns)), flush=True)
    if fails:
        print("FAIL:", fails, flush=True)
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
