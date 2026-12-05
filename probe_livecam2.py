# -*- coding: utf-8 -*-
import os
os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw")
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs")
from playwright.sync_api import sync_playwright
URL = "https://googgoogsgm-alt.github.io/-/index.html?v=68&notrack=1"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader","--autoplay-policy=no-user-gesture-required"])
    pg = b.new_context(viewport={"width":640,"height":400}).new_page()
    pg.goto(URL, wait_until="load", timeout=240000)
    pg.wait_for_function("window.__gallery && window.__gallery.state.avatar", timeout=240000)
    pg.wait_for_timeout(3000)
    pg.evaluate("""() => { document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));
      document.body.classList.remove('modal-open');
      const c=document.getElementById('chat'); if(c) c.classList.remove('open');
      const cp=document.getElementById('chat-panel'); if(cp) cp.classList.add('hidden'); }""")
    pg.evaluate("() => window.__gallery.livecam.go()")
    pg.wait_for_timeout(1500)
    pg.evaluate("""() => { const R = window.__gallery.livecam.room; window.__ev=[];
      const v = R.video; if(!v){window.__ev.push('novideo'); return;}
      ['loadedmetadata','loadeddata','canplay','canplaythrough','playing','waiting','stalled','suspend','error','timeupdate','progress','durationchange'].forEach(function(n){
        v.addEventListener(n, function(){ window.__ev.push(n+':'+v.currentTime.toFixed(2)+':rs'+v.readyState+':buf'+(v.buffered.length?v.buffered.end(0).toFixed(1):'-')); });
      });
      window.__vinfo = function(){ return { rs:v.readyState, t:v.currentTime, dur:v.duration, err:v.error?String(v.error.code)+':'+v.error.message:'', paused:v.paused, muted:v.muted,
        net:v.networkState, buf: v.buffered.length? [v.buffered.start(0), v.buffered.end(0)] : null,
        vw:v.videoWidth, vh:v.videoHeight, seeking:v.seeking, hls: R.hls ? {levels:(R.hls.levels||[]).length, cur:(R.hls.currentLevel||0), ms:R.hls.mediaSource? 'ok':'-'} : null }; };
    }""")
    for i in range(8):
        pg.wait_for_timeout(4000)
        print(i, pg.evaluate("() => (window.__vinfo ? window.__vinfo() : null)"))
        print("   ev", pg.evaluate("() => (window.__ev||[]).slice(-8)"))
    print("play() retry:", pg.evaluate("""() => { const v=window.__gallery.livecam.room.video; if(!v) return 'no'; v.muted=true;
      return v.play().then(()=> 'ok resolved').catch(e=> 'rejected '+e.name); }"""))
    pg.wait_for_timeout(6000)
    print("after", pg.evaluate("() => (window.__vinfo ? window.__vinfo() : null)"))
    print("   ev", pg.evaluate("() => (window.__ev||[]).slice(-10)"))
    print("   log", pg.evaluate("() => window.__gallery.livecam.log()"))
    b.close()
