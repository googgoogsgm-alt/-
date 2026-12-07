# -*- coding: utf-8 -*-
"""실서버 스크린샷 — 농장 · 120F (모바일 412×915)"""
import os
os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw")
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs")
from playwright.sync_api import sync_playwright
URL = "https://googgoogsgm-alt.github.io/-/index.html?v=71"
OUT = "/workspace/downloads"

FARM_VIEWS = [
    ("live_v71_farm_entrance_deck", 46, 74, 0.0, 0.05),
    ("live_v71_farm_gate", 46, 91.5, 0.0, 0.02),
    ("live_v71_farm_shops", 46, 96.5, 0.0, 0.0),
    ("live_v71_farm_paddy", 33.9, 108, 3.0, 0.02),
    ("live_v71_farm_field", 55, 107, -2.9, 0.02),
    ("live_v71_farm_orchard", 33, 127, 2.9, 0.04),
    ("live_v71_farm_well", 41, 100, 2.5, 0.02),
]
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": 412, "height": 915}, is_mobile=True, has_touch=True, locale="ko-KR")
    pg = ctx.new_page()
    pg.goto(URL, wait_until="load", timeout=240000)
    pg.wait_for_function("window.__gallery && window.__gallery.farm", timeout=180000)
    pg.wait_for_timeout(3000)
    for sel in ["#nick-skip", "#nick-modal .x", "#first-visit-x"]:
        try:
            if pg.is_visible(sel):
                pg.click(sel); pg.wait_for_timeout(250)
        except Exception:
            pass
    # 농장을 자라난 모습으로(스크린샷용)
    pg.evaluate("""()=>{const f=window.__gallery.farm; f.grantAll();
      const now=Date.now();
      f.state().plots[0]={crop:'rice',at:now-50000,ready:now-1000,watered:true};
      f.state().plots[1]={crop:'rice',at:now-20000,ready:now+30000,watered:false};
      f.state().plots[2]={crop:'rice',at:now-46000,ready:now-1000,watered:false};
      f.state().plots[6]={crop:'cabbage',at:now-30000,ready:now,watered:false};
      f.state().plots[7]={crop:'chili',at:now-40000,ready:now-1000,watered:true};
      f.state().plots[12]={crop:'apple',at:now-60000,ready:now-1000,watered:false};
      f.state().plots[13]={crop:'pear',at:now-70000,ready:now-1000,watered:false};
      f.state().plots[14]={crop:'apple',at:now-58000,ready:now-1000,watered:false};
      f.tick(); }""")
    pg.wait_for_timeout(1500)
    for name, x, z, yaw, pitch in FARM_VIEWS:
        pg.evaluate("(v)=>window.__gallery.teleport({floor:1,x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch})",
                    {"x": x, "z": z, "yaw": yaw, "pitch": pitch})
        pg.wait_for_timeout(1400)
        pg.screenshot(path=f"{OUT}/{name}.png")
        print("shot", name)
    # 상점 창
    pg.evaluate("()=>window.__gallery.farm.open('buy')")
    pg.wait_for_timeout(900)
    pg.screenshot(path=f"{OUT}/live_v71_farm_modal_buy.png")
    pg.evaluate("()=>window.__gallery.farm.open('plot', 1)")
    pg.wait_for_timeout(900)
    pg.screenshot(path=f"{OUT}/live_v71_farm_modal_plot.png")
    # 120F — 토끼 3인칭 전신
    pg.evaluate("()=>window.__gallery.farm.close()")
    pg.evaluate("() => window.__gallery.avatar.set('rabbit')")
    pg.evaluate("()=>window.__gallery.teleport({floor:120,x:-18,z:-22,yaw:1.5708,pitch:0.10})")
    pg.wait_for_timeout(1600)
    print("120 rabbit", pg.evaluate("()=>window.__gallery.floorInfo()"))
    pg.screenshot(path=f"{OUT}/live_v71_120f_rabbit.png")
    pg.evaluate("()=>window.__gallery.teleport({floor:120,x:20,z:-24,yaw:2.4,pitch:0.10})")
    pg.wait_for_timeout(1500)
    pg.screenshot(path=f"{OUT}/live_v71_120f_rabbit2.png")
    pg.evaluate("() => window.__gallery.avatar.set('robot')")
    pg.evaluate("()=>window.__gallery.teleport({floor:120,x:-10,z:-22,yaw:1.5708,pitch:0.10})")
    pg.wait_for_timeout(1500)
    print("120 robot", pg.evaluate("()=>window.__gallery.floorInfo()"))
    pg.screenshot(path=f"{OUT}/live_v71_120f_robot.png")
    b.close()
