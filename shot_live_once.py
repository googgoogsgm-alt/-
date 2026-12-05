# -*- coding: utf-8 -*-
"""실서버 한 장 촬영 — 페이지마다 스크린샷 1회(ReadPixels 로 인한 컨텍스트 손실 회피).

    python3 shot_live_once.py <stage> [viewportW viewportH]
    stage: entrance | close | mobile | capsule | logo | panel
"""
import json, os, statistics, sys
os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw")
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs")
from playwright.sync_api import sync_playwright
from PIL import Image

URL = "https://googgoogsgm-alt.github.io/-/index.html?v=65&notrack=1"
OUT = "/workspace/downloads"
STAGE = sys.argv[1]

S = {
    "entrance": dict(vp=(1280, 900), mob=False, tele=(0.0, 0.4, 0, 0.12), name="v65_desktop_pnl_highlight.png",
                     box=(200, 220, 700, 620)),
    "panel":    dict(vp=(1280, 900), mob=False, tele=(5.6, 8.2, 0.0, 0.12), name="v65_desktop_panel_close.png",
                     box=(430, 150, 980, 430)),
    "mobile":   dict(vp=(412, 880), mob=True, tele=(0.0, 1.2, 0, 0.14), name="v65_mobile_pnl_highlight.png",
                     box=(20, 200, 400, 640)),
    "capsule":  dict(vp=(1280, 900), mob=False, tele=(5.9, -10.1, -1.5708, 0.02), name="v65_capsule_north_wall.png",
                     box=(300, 150, 1000, 700)),
    "logo":     dict(vp=(1280, 900), mob=False, tele=(0.0, 4.6, 0, 0.22), name="v65_desktop_logo_desk.png",
                     box=(430, 170, 900, 470)),
}
cfg = S[STAGE]

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": cfg["vp"][0], "height": cfg["vp"][1]},
                        is_mobile=cfg["mob"], has_touch=cfg["mob"], device_scale_factor=2 if cfg["mob"] else 1)
    ctx.route("**/*", lambda r: r.continue_() if "googgoogsgm-alt.github.io" in r.request.url else r.abort())
    pg = ctx.new_page()
    pg.add_init_script("window.__ctxLost=0; document.addEventListener('webglcontextlost',()=>{window.__ctxLost++;},true);")
    errs, cons = [], []
    pg.on("pageerror", lambda e: errs.append(str(e)[:250]))
    pg.on("console", lambda m: cons.append(m.text[:160]) if m.type == "error" and "googgoogsgm" in str((m.location or {}).get("url", "")) else None)
    pg.goto(URL, wait_until="load", timeout=180000)
    pg.wait_for_function("window.__gallery && window.__gallery.events", timeout=180000)
    pg.wait_for_timeout(2000)
    for sel in ["#nick-skip", "#first-visit .fv-x", "#chat-close"]:
        try:
            if pg.is_visible(sel):
                pg.click(sel); pg.wait_for_timeout(150)
        except Exception:
            pass
    pg.evaluate("() => { const f = document.querySelector('#first-visit'); if (f) f.classList.remove('show'); }")
    pg.wait_for_timeout(1200)
    if cfg.get("fpv"):
        try:
            pg.click("#btn-view"); pg.wait_for_timeout(600)
        except Exception as e:
            print("fpv click fail", str(e)[:80], flush=True)
    x, z, yaw, pitch = cfg["tele"]
    pg.evaluate("(v) => window.__gallery.teleport({x: v.x, z: v.z, yaw: v.yaw, pitch: v.pitch})", {"x": x, "z": z, "yaw": yaw, "pitch": pitch})
    pg.wait_for_timeout(4000)

    print("cam", pg.evaluate("() => { const st=window.__gallery.state; return {av:[+st.avatar.position.x.toFixed(2),+st.avatar.position.z.toFixed(2)], cam:[+st.camera.position.x.toFixed(2),+st.camera.position.y.toFixed(2),+st.camera.position.z.toFixed(2)], yaw:+st.yaw.toFixed(2), pitch:+st.pitch.toFixed(2), fp:!!st.firstPerson}; }"), flush=True)
    info = pg.evaluate("""() => ({lost: window.__ctxLost, isLost: window.__gallery.state.renderer.getContext().isContextLost(),
        logo: window.__gallery.state.companyLogo ? !!window.__gallery.state.companyLogo.loaded : null,
        pnl: window.__gallery.events.pnl().pos, asof: window.__gallery.events.pnl().asof,
        totals: window.__gallery.events.pnl().totals,
        capsule: (function(){ let g=null; window.__gallery.state.scene.traverse(o=>{ if(o.isGroup && o.children.some(c=>c.userData&&c.userData.hit&&c.userData.hit.kind==='capsule')) g=o; });
          return g ? {x:+g.position.x.toFixed(2), z:+g.position.z.toFixed(2), ry:+g.rotation.y.toFixed(2)} : null; })(),
        chests: (window.__gallery.treasure ? window.__gallery.treasure.chests().map(c=>[c.x,c.z]) : []),
        hud: (document.querySelector('#near-text') || {}).textContent || ''})""")

    path = os.path.join(OUT, cfg["name"])
    # Playwright 기본 캡처는 이 무거운 WebGL 페이지에서 오래 걸린다 → CDP 로 표면 캡처(fromSurface=False)
    import base64, time as _t
    t0 = _t.time()
    try:
        cdp = ctx.new_cdp_session(pg)
        res = cdp.send("Page.captureScreenshot", {"format": "png", "fromSurface": True, "captureBeyondViewport": False})
        open(path, "wb").write(base64.b64decode(res["data"]))
        print("cdp shot", round(_t.time() - t0, 1), "s", flush=True)
    except Exception as e:
        print("cdp shot failed", str(e)[:120], flush=True)
        pg.screenshot(path=path, timeout=60000)
    im = Image.open(path).convert("RGB")
    x0, y0, x1, y1 = cfg["box"]
    px = [im.getpixel((x, y)) for x in range(x0, min(x1, im.width), max(8, (x1 - x0) // 20))
          for y in range(y0, min(y1, im.height), max(8, (y1 - y0) // 14))]
    lums = [sum(c) / 3 for c in px]
    print("SHOT", cfg["name"], "size", im.size, "lum", round(statistics.mean(lums), 1),
          "sd", round(statistics.pstdev(lums), 1), "max", round(max(lums), 1), flush=True)
    info["errs"] = errs; info["cons"] = cons
    print(json.dumps(info, ensure_ascii=False)[:1600], flush=True)
    b.close()
