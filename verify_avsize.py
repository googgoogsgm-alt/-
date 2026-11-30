#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""미술관 미디어 판넬('#av-file') 대용량 업로드 검증 — 220MB 제한이 사라졌는지 확인.

페이지 안에서 실제 재생되는 WebM 영상을 만들고(Canvas + MediaRecorder), 그 파일의 size 만
236MB·250MB·512MB·1.5GB 로 바꾼 File 을 #av-file 의 change 경로로 올린다.
파일 내용은 진짜 영상이라 재생은 실제로 일어나고, 용량 조건만 실제 대용량처럼 시험된다.

  python3 verify_avsize.py --size 512MB                 # 로컬 http server(index.html)
  python3 verify_avsize.py --size 236MB --url <URL>     # 실서버(GitHub Pages ?notrack=1)
  옵션: --shot <path>  (재생 화면 캡처)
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

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8737

MAKE_VIDEO = r"""
async () => {
  const c = document.createElement('canvas');
  c.width = 320; c.height = 180;
  const g = c.getContext('2d');
  let n = 0;
  const draw = () => {
    if (!window.__drawRun) return;
    n++;
    g.fillStyle = 'hsl(' + (n * 7 % 360) + ',75%,45%)';
    g.fillRect(0, 0, 320, 180);
    g.fillStyle = '#fff';
    g.font = 'bold 40px sans-serif';
    g.fillText('TEST ' + n, 24, 105);
    requestAnimationFrame(draw);
  };
  window.__drawRun = true;
  requestAnimationFrame(draw);
  const stream = c.captureStream(30);
  const rec = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8' });
  const chunks = [];
  rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  const stopped = new Promise(r => { rec.onstop = r; });
  rec.start(500);
  await new Promise(r => setTimeout(r, 3000));
  rec.stop();
  await stopped;
  window.__drawRun = false;
  stream.getTracks().forEach(t => t.stop());
  const blob = new Blob(chunks, { type: 'video/webm' });
  window.__testVid = new Uint8Array(await blob.arrayBuffer());
  return { bytes: window.__testVid.byteLength, chunks: chunks.length };
}
"""

WATCH = r"""
() => {
  window.__ev = [];
  window.__max = { ready: -1, time: 0, vw: 0 };
  const v = document.querySelector('#av-play');
  if (v) ['loadedmetadata', 'loadeddata', 'canplay', 'playing', 'stalled', 'error', 'pause'].forEach(
    n => v.addEventListener(n, () => window.__ev.push(n + ':' + v.readyState)));
  /* 페이지 안에서 직접 100ms 마다 최대치를 기록 — 검증 스크립트의 왕복 지연과 무관하게 */
  window.__maxTimer = setInterval(() => {
    const w = document.querySelector('#av-play');
    if (!w) return;
    const m = window.__max;
    if (w.readyState > m.ready) m.ready = w.readyState;
    if (w.currentTime > m.time) m.time = +w.currentTime.toFixed(2);
    if (w.videoWidth > m.vw) m.vw = w.videoWidth;
  }, 100);
}
"""

PICK = r"""
async (args) => {
  const bytes = args[0], name = args[1];
  const f = new File([window.__testVid], name, { type: 'video/webm', lastModified: Date.now() });
  Object.defineProperty(f, 'size', { value: bytes, configurable: true });
  const dt = new DataTransfer();
  dt.items.add(f);
  const input = document.querySelector('#av-file');
  const out = { dtSize: dt.files[0] ? dt.files[0].size : null };
  try { input.files = dt.files; } catch (e) { out.assignErr = String(e); }
  if (!input.files || !input.files.length) {
    try { Object.defineProperty(input, 'files', { value: dt.files, configurable: true }); } catch (e) {}
  }
  out.inSize = (input.files && input.files[0]) ? input.files[0].size : null;
  input.dispatchEvent(new Event('change', { bubbles: true }));
  return out;
}
"""

PROBE = r"""
() => {
  const v = document.querySelector('#av-play');
  const msg = document.querySelector('#av-msg');
  const st = document.querySelector('#av-stage');
  return {
    msg: msg ? msg.textContent : '',
    notice: st ? st.textContent.replace(/\s+/g, ' ').slice(0, 180) : '',
    ready: v ? v.readyState : -1,
    err: v && v.error ? (v.error.code + ':' + (v.error.message || '')) : '',
    paused: v ? v.paused : null,
    time: v ? +v.currentTime.toFixed(2) : 0,
    vw: v ? v.videoWidth : 0,
    blob: v ? /^blob:/.test(v.currentSrc || v.src || '') : false,
    events: (window.__ev || []).join(','),
    max: window.__max || null
  };
}
"""

SIZES = {
    "236MB": (236 * 1024 * 1024, "15917.mp4"),
    "250MB": (250 * 1024 * 1024, "15918.mp4"),
    "512MB": (512 * 1024 * 1024, "15919.mp4"),
    "1.5GB": (1536 * 1024 * 1024, "15920.mp4"),
}


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT),
                                   functools.partial(Handler, directory=HERE))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def run(pw, url, label, shot):
    bytes_, fname = SIZES[label]
    browser = pw.chromium.launch(args=[
        "--no-sandbox", "--use-gl=swiftshader", "--enable-unsafe-swiftshader",
        "--autoplay-policy=no-user-gesture-required",
    ])
    ctx = browser.new_context(viewport={"width": 390, "height": 844},
                              device_scale_factor=2, is_mobile=True, has_touch=True)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)[:200]))
    page.goto(url, wait_until="load", timeout=120000)
    page.wait_for_function("window.__gallery && window.__gallery.art && window.__gallery.art.media",
                           timeout=120000)
    page.wait_for_timeout(1500)
    try:
        if page.is_visible("#nick-skip"):
            page.click("#nick-skip")
            page.wait_for_timeout(300)
    except Exception:
        pass
    page.evaluate("window.__gallery.artVideo.grantAdmin('verify')")
    page.evaluate("window.__gallery.art.media.open()")
    page.wait_for_timeout(800)
    admin = page.evaluate("window.__gallery.artVideo.isAdmin()")
    vid = page.evaluate(MAKE_VIDEO)
    page.evaluate(WATCH)
    pick = page.evaluate(PICK, [bytes_, fname])

    best = {"ready": -1, "time": 0, "vw": 0, "paused": None, "err": "", "blob": False}
    saw_uploaded = False
    for i in range(12):
        page.wait_for_timeout(1500)
        s = page.evaluate(PROBE)
        if "✅ 미디어 판넬에 올렸어요!" in s["msg"]:
            saw_uploaded = True
        s.update(s.get("max") or {})
        if s["ready"] > best["ready"] or s["time"] > best["time"]:
            best = s
        if best["ready"] >= 2 and best["time"] > 0:
            break
    state = page.evaluate(PROBE)
    msg = state["msg"]
    rejected = ("이하만" in msg or "큽니다" in msg or "큽니다" in state["notice"])
    played = best["ready"] >= 2 and best["vw"] > 0 and best["blob"] and (
        best["time"] > 0 or best["paused"] is False)
    ok = bool((not rejected) and played and saw_uploaded and not best["err"] and admin)
    print("\n[%s / %s] %s" % (label, fname, "PASS" if ok else "FAIL"))
    print("  관리자:", admin, "· 테스트 영상:", vid, "· pick:", pick)
    print("  msg    :", msg)
    print("  notice :", state["notice"])
    print("  video  : 최대 ready=%s t=%s vw=%s paused=%s err=%s blobUrl=%s" % (
        best["ready"], best["time"], best["vw"], best["paused"], best["err"], best["blob"]))
    print("  events :", state["events"])
    if errs:
        print("  pageerrors:", errs[:3])
    if shot:
        try:
            page.screenshot(path=shot, timeout=20000)
            print("  shot   :", shot)
        except Exception as e:
            print("  shot fail:", str(e)[:80])
    browser.close()
    return ok


if __name__ == "__main__":
    url = "http://127.0.0.1:%d/index.html?notrack=1" % PORT
    label = "236MB"
    shot = None
    if "--url" in sys.argv:
        url = sys.argv[sys.argv.index("--url") + 1]
    if "--size" in sys.argv:
        label = sys.argv[sys.argv.index("--size") + 1]
    if "--shot" in sys.argv:
        shot = sys.argv[sys.argv.index("--shot") + 1]
    httpd = None if "--url" in sys.argv else serve()
    ok = False
    with sync_playwright() as pw:
        ok = run(pw, url, label, shot)
    if httpd:
        httpd.shutdown()
    print("\n결과:", "PASS" if ok else "FAIL")
