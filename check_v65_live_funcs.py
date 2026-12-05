# -*- coding: utf-8 -*-
"""실서버 기능 점검(스크린샷 없이) — 판 클릭 상세창 · 타임캡슐 근접/모달 · 보물상자 스폰 · 메모판 · 데스크."""
import json, os
os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw")
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs")
from playwright.sync_api import sync_playwright

URL = "https://googgoogsgm-alt.github.io/-/index.html?v=65&notrack=1"
out = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": 1280, "height": 900})
    ctx.route("**/*", lambda r: r.continue_() if "googgoogsgm-alt.github.io" in r.request.url else r.abort())
    pg = ctx.new_page()
    errs, cons = [], []
    pg.on("pageerror", lambda e: errs.append(str(e)[:250]))
    pg.on("console", lambda m: cons.append(m.text[:160]) if m.type == "error" and "googgoogsgm" in str((m.location or {}).get("url", "")) else None)
    pg.goto(URL, wait_until="load", timeout=180000)
    pg.wait_for_function("window.__gallery && window.__gallery.events", timeout=180000)
    pg.wait_for_timeout(2500)
    for sel in ["#nick-skip", "#first-visit .fv-x", "#chat-close"]:
        try:
            if pg.is_visible(sel):
                pg.click(sel); pg.wait_for_timeout(150)
        except Exception:
            pass
    pg.evaluate("() => { const f = document.querySelector('#first-visit'); if (f) f.classList.remove('show'); }")

    # 1) 판 클릭 → 상세창
    pg.evaluate("() => window.__gallery.teleport({x: 5.6, z: 8.2, yaw: 0.0, pitch: 0.12})")
    pg.wait_for_timeout(2500)
    pg.mouse.click(640, 270)
    pg.wait_for_timeout(1000)
    out["panelModal"] = pg.evaluate("() => { const m = document.querySelector('#hallOfFameModal'); return m ? !m.classList.contains('hidden') : null; }")
    out["panelModalText"] = pg.evaluate("() => { const m = document.querySelector('#hallOfFameModal'); return m ? m.innerText.replace(/\\s+/g,' ').slice(0,200) : ''; }")
    try:
        pg.click("#fame-close"); pg.wait_for_timeout(600)
    except Exception:
        pass

    # 2) 타임캡슐 새 자리 근접 안내
    pg.evaluate("() => window.__gallery.teleport({x: 2.6, z: -8.4, yaw: 3.1416, pitch: 0.05})")
    pg.wait_for_timeout(2000)
    out["capsuleNear"] = pg.evaluate("() => ({ hud: (document.querySelector('#near-text')||{}).textContent||'', near: !!window.__gallery.state.nearCapsule })")
    # 캡슐 모달 열기(허브 경로)
    pg.evaluate("() => window.__gallery.events.open('capsuleModal')")
    pg.wait_for_timeout(800)
    out["capsuleModal"] = pg.evaluate("() => { const m = document.querySelector('#capsuleModal'); return m ? !m.classList.contains('hidden') : null; }")
    pg.evaluate("() => window.__gallery.events.close('capsuleModal')")
    pg.wait_for_timeout(500)
    out["capsuleList"] = pg.evaluate("() => window.__gallery.events.capsule().length")

    # 3) 보물상자 — 오늘 배치에 남쪽 데스크 앞 없음
    out["chests"] = pg.evaluate("() => window.__gallery.treasure.chests().map(c => [c.x, c.z])")
    out["treasureLimit"] = pg.evaluate("() => window.__gallery.treasure.remaining()")

    # 4) 메모판·데스크 근접 힌트
    pg.evaluate("() => window.__gallery.teleport({x: 9.6, z: 9.6, yaw: 0.6, pitch: 0.0})")
    pg.wait_for_timeout(1500)
    out["memoNear"] = pg.evaluate("() => (document.querySelector('#near-text')||{}).textContent||''")
    pg.evaluate("() => window.__gallery.teleport({x: 0.4, z: 7.6, yaw: 0, pitch: 0.0})")
    pg.wait_for_timeout(1500)
    out["deskNear"] = pg.evaluate("() => ({ hud: (document.querySelector('#near-text')||{}).textContent||'', hosts: !!(window.__gallery.state.deskGroup) })")

    # 5) 허브 모달 문구
    pg.evaluate("() => window.__gallery.events.hub()")
    pg.wait_for_timeout(700)
    out["hubText"] = pg.evaluate("() => { const m = document.querySelector('#eventsModal'); return m ? m.innerText.replace(/\\s+/g,' ').slice(0,260) : ''; }")

    out["errs"] = errs; out["cons"] = cons
    b.close()
print(json.dumps(out, ensure_ascii=False, indent=1), flush=True)
