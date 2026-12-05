# -*- coding: utf-8 -*-
import os, sys, json
os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw")
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs")
from playwright.sync_api import sync_playwright
URL = "file:///workspace/tmp/gallery-cleanup/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width":900,"height":600})
    pg = ctx.new_page()
    errs=[]
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto(URL, wait_until="load", timeout=180000)
    pg.wait_for_function("window.__gallery && window.__gallery.state", timeout=180000)
    pg.wait_for_timeout(3000)
    cols = pg.evaluate("""() => window.__gallery.state.colliders.filter(c=>(c.level||1)===1).map(c=>c.type==='circle'?{t:'c',x:c.x,z:c.z,r:c.r}:{t:'b',x:c.x,z:c.z,hw:c.hw,hd:c.hd})""")
    print("level1 colliders:", len(cols))
    def hit_deck(c):
        if c['t']=='b':
            return (c['x']+c['hw']>24 and c['x']-c['hw']<67 and c['z']+c['hd']> -44 and c['z']-c['hd']<81)
        return (24-c['r']<c['x']<67+c['r'] and -44-c['r']<c['z']<81+c['r'])
    for c in cols:
        if hit_deck(c): print(c)
    print("errs", errs[:3])
    b.close()
