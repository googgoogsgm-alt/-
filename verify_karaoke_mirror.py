import os, sys
os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw")
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs")
from playwright.sync_api import sync_playwright

URL = os.environ.get("GURL","https://googgoogsgm-alt.github.io/-/index.html?notrack=1")
SHOT = os.environ.get("GSHOT","/workspace/downloads/karaoke_live_mirror.png")

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--use-gl=swiftshader", "--enable-unsafe-swiftshader",
                                "--autoplay-policy=no-user-gesture-required"])
    ctx = b.new_context(viewport={"width": 1280, "height": 900})
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: print("pageerr", str(e)[:160]))
    pg.goto(URL, wait_until="load", timeout=120000)
    pg.wait_for_function("window.__gallery && window.__gallery.state.data", timeout=120000)
    pg.wait_for_timeout(3000)
    for sel in ["#nick-skip", "#first-visit-x"]:
        try:
            if pg.is_visible(sel):
                pg.click(sel); pg.wait_for_timeout(200)
        except Exception: pass
    print("처음 상태:", pg.evaluate("window.__gallery.arcade.mirror()"))
    # 1) 유튜브 주소 재생 경로
    pg.evaluate("""()=>{window.__gallery.karaoke.open();
      document.getElementById('kr-url').value='https://youtu.be/dQw4w9WgXcQ';
      document.getElementById('kr-play').click();}""")
    pg.wait_for_timeout(2500)
    print("주소 재생 후:", pg.evaluate("window.__gallery.arcade.mirror()"))
    pg.evaluate("window.__gallery.karaoke.close()")
    pg.wait_for_timeout(2200)
    print("창 닫은 뒤:", pg.evaluate("window.__gallery.arcade.mirror()"))
    # 2) 반주 찾기(MR) 경로 — 새 창이 뜨면 닫는다
    before = len(ctx.pages)
    pg.evaluate("window.__gallery.karaoke.mr('어매')")
    pg.wait_for_timeout(1500)
    for extra in ctx.pages[1:]:
        try: extra.close()
        except Exception: pass
    pg.evaluate("window.__gallery.karaoke.close()")
    pg.wait_for_timeout(2000)
    st = pg.evaluate("window.__gallery.arcade.mirror()")
    print("MR 검색+창 닫은 뒤:", st)
    print("정지 단추 보임:", pg.evaluate("!document.getElementById('kr-stop').classList.contains('hidden')"))
    # 천장 미러볼 시점
    pg.evaluate("(a)=>window.__gallery.teleport(a)", {"x": 4, "z": 43.0, "yaw": 0, "pitch": 0.9})
    pg.wait_for_timeout(1500)
    pg.screenshot(path=SHOT, timeout=30000)
    print("screenshot:", SHOT)
    ok = bool(st["on"] and st["level"] > 0.5 and st["mr"])
    print("판정:", "PASS" if ok else "FAIL")
    b.close()
