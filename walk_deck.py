# -*- coding: utf-8 -*-
import os, sys, math, time
os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw")
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs")
from playwright.sync_api import sync_playwright
URL = "file:///workspace/tmp/gallery-cleanup/index.html"
WAY = [(23.0,53.0),(28.0,53.0),(34.0,60.0),(40.0,72.0),(55.0,77.0),(63.0,60.0),(63.0,45.0),(58.0,20.0),(55.0,-5.0),(54.0,-21.0),(57.0,-38.0),(48.0,-38.0)]
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width":900,"height":600})
    pg = ctx.new_page()
    pg.goto(URL, wait_until="load", timeout=180000)
    pg.wait_for_function("window.__gallery && window.__gallery.state.avatar", timeout=180000)
    pg.wait_for_timeout(2500)
    pg.evaluate("""() => { document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));
      document.body.classList.remove('modal-open');
      const f=document.querySelector('#first-visit'); if(f) f.classList.remove('show');
      const c=document.getElementById('chat'); if(c) c.classList.remove('open');
      const cp=document.getElementById('chat-panel'); if(cp) cp.classList.add('hidden'); }""")
    pg.evaluate("() => window.__gallery.teleport({x:%f,z:%f,yaw:1.5708,pitch:0.05,floor:1})" % WAY[0])
    pg.wait_for_timeout(800)
    print("start", pg.evaluate("() => window.__gallery.tower.at()"))
    pg.keyboard.down("Shift")
    pg.keyboard.down("w")
    for i in range(1,len(WAY)):
        tx,tz = WAY[i]
        t0=time.time(); stall=0; last=None
        while time.time()-t0 < 26:
            pos = pg.evaluate("() => window.__gallery.tower.at()")
            d = math.hypot(pos['x']-tx, pos['z']-tz)
            if d < 1.2: break
            yaw = math.atan2(tx-pos['x'], tz-pos['z'])
            pg.evaluate("(y) => { window.__gallery.state.yaw = y; }", yaw)
            pg.wait_for_timeout(200)
            if last and abs(pos['x']-last[0])<0.01 and abs(pos['z']-last[1])<0.01: stall+=1
            else: stall=0
            if stall>=8: break
            last=(pos['x'],pos['z'])
        pos = pg.evaluate("() => window.__gallery.tower.at()")
        d = math.hypot(pos['x']-tx, pos['z']-tz)
        print(("OK  " if d<1.5 else "STOP"), i, "->", (tx,tz), "at", (pos['x'],pos['z']), "d=%.2f"%d, "t=%.1fs"%(time.time()-t0))
    pg.keyboard.up("w"); pg.keyboard.up("Shift")
    b.close()
