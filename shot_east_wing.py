#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""복합문화공간 동쪽 구역 화면 캡처 — 기둥·문 간판 확인용.
  python3 shot_east_wing.py --url https://... --tag v54
"""
import functools
import http.server
import os
import socketserver
import sys
import threading

os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw")
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs")
from playwright.sync_api import sync_playwright

ROOT = "/workspace/tmp/gallery-cleanup"
TAG = sys.argv[sys.argv.index("--tag") + 1] if "--tag" in sys.argv else "v53"
URL = sys.argv[sys.argv.index("--url") + 1] if "--url" in sys.argv else ""

VIEWS = [
    ("A_entrance_east", dict(x=-2.0, z=53.0, yaw=1.5708, pitch=0.02, floor=1)),
    ("B_mid_east", dict(x=6.0, z=53.0, yaw=1.5708, pitch=0.02, floor=1)),
    ("C_cafe_door", dict(x=19.0, z=52.4, yaw=0.0, pitch=0.02, floor=1)),
    ("D_shelter_door", dict(x=18.0, z=53.6, yaw=3.1416, pitch=0.02, floor=1)),
    ("E_look_west", dict(x=8.0, z=53.0, yaw=-1.5708, pitch=0.02, floor=1)),
    ("F_corridor_door", dict(x=-5.2, z=53.0, yaw=1.5708, pitch=0.02, floor=1)),
]

if not URL:
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory=ROOT))
    URL = f"http://127.0.0.1:{httpd.server_address[1]}/index.html?notrack=1"
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
print("URL:", URL)

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": 430, "height": 900})
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: print("pageerr", str(e)[:200]))
    pg.goto(URL, wait_until="load", timeout=180000)
    pg.wait_for_function("window.__gallery && window.__gallery.state && window.__gallery.state.data", timeout=180000)
    pg.wait_for_timeout(2500)
    for sel in ["#nick-skip", "#first-visit-x"]:
        try:
            if pg.is_visible(sel):
                pg.click(sel)
                pg.wait_for_timeout(220)
        except Exception:
            pass
    for name, v in VIEWS:
        pg.evaluate("(v) => window.__gallery.teleport(v)", v)
        pg.wait_for_timeout(1100)
        path = f"/workspace/downloads/ew_{TAG}_{name}.png"
        pg.screenshot(path=path)
        print("shot", path)
    b.close()
