#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""실서버 ?v=82 — 3층 전광판 1인칭 시점 스크린샷(412×915)."""
import os
os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw")
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs")
from playwright.sync_api import sync_playwright
OUT = "/workspace/downloads"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": 412, "height": 915},
                        user_agent="Mozilla/5.0 (Linux; Android 14; SM-S731N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
                        locale="ko-KR", timezone_id="Asia/Seoul")
    pg = ctx.new_page()
    pg.set_default_timeout(180000)
    pg.goto("https://googgoogsgm-alt.github.io/-/index.html?v=82&notrack=1", wait_until="load", timeout=240000)
    pg.wait_for_function("() => !!(window.__gallery && window.__gallery.state && window.__gallery.state.avatar)", timeout=240000)
    pg.wait_for_timeout(4500)
    pg.evaluate("""() => { document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'));
      document.body.classList.remove('modal-open');
      const f = document.querySelector('#first-visit'); if (f) f.classList.remove('show');
      const c = document.getElementById('chat'); if (c) c.classList.remove('open');
      const cp = document.getElementById('chat-panel'); if (cp) cp.classList.add('hidden'); }""")
    pg.evaluate("() => { window.__gallery.lab.unlock(); window.__gallery.lab.go(3); }")
    pg.wait_for_function("() => window.__gallery.lab.state().hasData", timeout=90000)
    pg.wait_for_function("() => window.__gallery.state.floor === 3", timeout=60000)
    pg.wait_for_timeout(5000)
    for z, pitch, name in [(-2.2, 0.10, "v82_3f_board.png"), (-5.0, 0.02, "v82_3f_board_close.png")]:
        for _ in range(2):
            pg.evaluate("""(v) => { const s = window.__gallery.state;
              s.towerCam = null; s.firstPerson = true;
              s.avatar.position.set(0, s.floorY, v.z); s.yaw = Math.PI; s.pitch = v.p;
              s.camPos.set(0, s.floorY + 1.16, v.z); }""", {"z": z, "p": pitch})
            pg.wait_for_timeout(900)
        pg.wait_for_timeout(600)
        try:
            pg.screenshot(path=OUT + "/" + name, timeout=60000)
            print("shot", name, pg.evaluate("() => window.__gallery.state.camera.position.toArray()"), flush=True)
        except Exception as e:
            print("shot fail", name, str(e)[:80], flush=True)
    b.close()
