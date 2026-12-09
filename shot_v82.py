import os, base64, json
os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw")
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs")
from playwright.sync_api import sync_playwright
BASE = os.environ.get("BASE", "http://127.0.0.1:8811")
OUT = "/workspace/downloads"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": 412, "height": 915},
                        user_agent="Mozilla/5.0 (Linux; Android 14; SM-S731N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
                        locale="ko-KR", timezone_id="Asia/Seoul")
    pg = ctx.new_page()
    pg.set_default_timeout(180000)
    pg.goto(BASE + "/index.html?v=82&notrack=1", wait_until="load", timeout=180000)
    pg.wait_for_function("() => !!(window.__gallery && window.__gallery.state && window.__gallery.state.avatar)", timeout=180000)
    pg.wait_for_timeout(3500)
    pg.evaluate("""() => { document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'));
      document.body.classList.remove('modal-open');
      const f=document.querySelector('#first-visit'); if(f) f.classList.remove('show');
      const c=document.getElementById('chat'); if(c) c.classList.remove('open');
      const cp=document.getElementById('chat-panel'); if(cp) cp.classList.add('hidden'); }""")
    pnl = pg.evaluate("() => window.__gallery.events.pnlData()")
    if pnl.startswith("data:image/png;base64,"):
        open(OUT + "/v82_local_pnl_texture.png", "wb").write(base64.b64decode(pnl.split(",", 1)[1]))
        print("pnl texture saved")
    # 1층 판넬 가까이
    pg.evaluate("() => window.__gallery.teleport({x: 1.6, z: 0.2, yaw: 0.30, pitch: 0.12})")
    pg.wait_for_timeout(1500)
    pg.screenshot(path=OUT + "/v82_local_1f_pnl_close.png")
    # 3층 전광판·연구대
    pg.evaluate("() => { window.__gallery.lab.unlock(); window.__gallery.lab.go(3); }")
    pg.wait_for_function("() => window.__gallery.lab.state().hasData", timeout=60000)
    pg.wait_for_timeout(2500)
    board = pg.evaluate("() => window.__gallery.lab.boardData()")
    if board.startswith("data:image/png;base64,"):
        open(OUT + "/v82_local_3f_board.png", "wb").write(base64.b64decode(board.split(",", 1)[1]))
        print("board saved")
    pan = pg.evaluate("() => window.__gallery.lab.panelData(7)")
    if pan.startswith("data:image/png;base64,"):
        open(OUT + "/v82_local_3f_panel_6a.png", "wb").write(base64.b64decode(pan.split(",", 1)[1]))
        print("panel saved")
    # 전광판 앞 시점
    pins = pg.evaluate("() => window.__gallery.lab.state().pins")
    pg.evaluate("() => window.__gallery.teleport({x: 0, z: 6.0, yaw: 0, pitch: 0.04, floor: 3})")
    pg.wait_for_timeout(1800)
    pg.screenshot(path=OUT + "/v82_local_3f_board_view.png")
    print(json.dumps(pg.evaluate("() => window.__gallery.lab.state()"), ensure_ascii=False))
    b.close()
