# -*- coding: utf-8 -*-
import os, sys, json
os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw")
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs")
from playwright.sync_api import sync_playwright
URL = "https://googgoogsgm-alt.github.io/-/index.html?v=68&notrack=1"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader","--autoplay-policy=no-user-gesture-required"])
    ctx = b.new_context(viewport={"width":800,"height":500})
    pg = ctx.new_page()
    msgs=[]; errs=[]; reqs=[]
    pg.on("console", lambda m: msgs.append(m.type+":"+m.text[:200]))
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.on("requestfailed", lambda r: reqs.append(r.url[:120]+" :: "+(r.failure or "")))
    pg.goto(URL, wait_until="load", timeout=240000)
    pg.wait_for_function("window.__gallery && window.__gallery.state.avatar", timeout=240000)
    pg.wait_for_timeout(4000)
    pg.evaluate("""() => { document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));
      document.body.classList.remove('modal-open');
      const f=document.querySelector('#first-visit'); if(f) f.classList.remove('show');
      const c=document.getElementById('chat'); if(c) c.classList.remove('open');
      const cp=document.getElementById('chat-panel'); if(cp) cp.classList.add('hidden'); }""")
    print("go lounge", pg.evaluate("() => { try { window.__gallery.livecam.go(); return 'ok'; } catch(e){ return String(e); } }"))
    for i in range(6):
        pg.wait_for_timeout(5000)
        st = pg.evaluate("() => window.__gallery.livecam.state()")
        print(i, st)
        print("   log", pg.evaluate("() => window.__gallery.livecam.log()"))
        print("   bar", pg.evaluate("() => window.__gallery.livecam.bar()"))
    print("hls global:", pg.evaluate("() => !!(window.Hls)"))
    print("errs", errs[:5])
    print("console", msgs[-12:])
    print("reqfail", reqs[:12])
    b.close()
