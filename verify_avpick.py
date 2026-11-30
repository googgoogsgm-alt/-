#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""미술관 미디어 판넬 '🎬 동영상 올리기(갤러리)' 단추가 실제로 filechooser 를 여는지 검증.

  python3 verify_avpick.py                 # 로컬 http 서버(index.html) 로 검증
  python3 verify_avpick.py --url <URL>     # 실서버(예: GitHub Pages ?notrack=1) 로 검증
  python3 verify_avpick.py --shot <path>   # 스크린샷 저장 경로(모바일 화면)
"""
import functools
import http.server
import os
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8731


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT),
                                   functools.partial(Handler, directory=HERE))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def run(pw, url, shot, mobile):
    browser = pw.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage"])
    if mobile:
        ctx = browser.new_context(**pw.devices["Galaxy S9+"])
    else:
        ctx = browser.new_context(viewport={"width": 1280, "height": 900})
    page = ctx.new_page()
    page.goto(url, wait_until="load", timeout=90000)
    page.wait_for_function("window.__gallery && window.__gallery.art && window.__gallery.art.media",
                           timeout=90000)
    page.wait_for_timeout(1200)
    # 첫 방문 닉네임 창은 검증에 필요 없으므로 숨긴다(페이지 로직은 건드리지 않음)
    page.evaluate("(()=>{const n=document.getElementById('nick-modal');if(n)n.classList.add('hidden')})()")
    page.evaluate("window.__gallery.art.media.open()")
    page.wait_for_timeout(700)
    # 올리기 단추는 🔐 관리자에게만 보인다 — 검증용으로 관리자 모드를 연다
    page.evaluate("window.__gallery.artVideo.grantAdmin && window.__gallery.artVideo.grantAdmin('verify')")
    page.wait_for_timeout(300)

    out = {}
    out["label"] = page.inner_text("#av-pick-vid")
    out["labelFor"] = page.evaluate("document.querySelector('#av-pick-vid').getAttribute('data-for')")
    out["labelControlIsInput"] = page.evaluate(
        "document.getElementById('av-pick-vid').getAttribute('role') === 'button'")
    out["buttonRect"] = page.evaluate(
        "(()=>{const p=document.querySelector('#av-pick-vid').getBoundingClientRect();"
        "return [Math.round(p.x),Math.round(p.y),Math.round(p.width),Math.round(p.height)]})()")
    out["inputCoversButton"] = page.evaluate(
        "(()=>{const i=document.querySelector('#av-file-vid').getBoundingClientRect();"
        "const p=document.querySelector('#av-pick-vid').getBoundingClientRect();"
        "return Math.abs(i.x-p.x)<1&&Math.abs(i.y-p.y)<1&&Math.abs(i.width-p.width)<1&&Math.abs(i.height-p.height)<1})()")
    out["hitAtButtonCenter"] = page.evaluate(
        "(()=>{const p=document.querySelector('#av-pick-vid').getBoundingClientRect();"
        "const el=document.elementFromPoint(p.x+p.width/2,p.y+p.height/2);"
        "return el?(el.id||el.tagName):'none'})()")

    for name, sel in (("tap_input(#av-file-vid)", "#av-file-vid"), ("tap_button(#av-pick-vid)", "#av-pick-vid")):
        try:
            with page.expect_file_chooser(timeout=6000) as fc:
                page.click(sel, force=True, timeout=8000)
            out[name] = "filechooser OK → " + (fc.value.element.get_attribute("id") or "?")
        except Exception as e:
            out[name] = "FAIL: " + str(e).split("\n")[0][:120]

    try:
        with page.expect_file_chooser(timeout=6000) as fc:
            page.click("#av-tab-file", force=True, timeout=8000)
        out["tab_repress"] = "filechooser OK → " + (fc.value.element.get_attribute("id") or "?")
    except Exception as e:
        out["tab_repress"] = "FAIL: " + str(e).split("\n")[0][:120]

    out["tabFontSize"] = page.evaluate("getComputedStyle(document.querySelector('#av-tab-file')).fontSize")
    out["pickFontSize"] = page.evaluate("getComputedStyle(document.querySelector('#av-pick-vid')).fontSize")
    out["pickHeight"] = page.evaluate(
        "Math.round(document.querySelector('#av-pick-vid').getBoundingClientRect().height)")

    if shot and mobile:
        page.screenshot(path=shot, full_page=False)
        out["screenshot"] = shot
    browser.close()
    return out


if __name__ == "__main__":
    url = "http://127.0.0.1:%d/index.html?notrack=1" % PORT
    shot = None
    if "--url" in sys.argv:
        url = sys.argv[sys.argv.index("--url") + 1]
    if "--shot" in sys.argv:
        shot = sys.argv[sys.argv.index("--shot") + 1]
    httpd = None if "--url" in sys.argv else serve()
    with sync_playwright() as pw:
        for mobile in (True, False):
            print("MOBILE" if mobile else "DESKTOP", url)
            try:
                for k, v in run(pw, url, shot, mobile).items():
                    print("  %-22s %s" % (k, v))
            except Exception as e:
                print("  error: " + str(e).split("\n")[0][:300])
    if httpd:
        httpd.shutdown()
