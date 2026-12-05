import os
os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH","/workspace/.pw")
os.environ.setdefault("LD_LIBRARY_PATH","/workspace/.libs")
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    pg=b.new_page()
    pg.goto("about:blank")
    print(pg.evaluate("""() => ({
      mse: !!(window.MediaSource),
      avc: MediaSource.isTypeSupported('video/mp4; codecs="avc1.4d401f"'),
      avc42: MediaSource.isTypeSupported('video/mp4; codecs="avc1.42E01E"'),
      vp9: MediaSource.isTypeSupported('video/webm; codecs="vp9"'),
      hls: typeof document.createElement('video').canPlayType('application/vnd.apple.mpegurl'),
      mp4: typeof document.createElement('video').canPlayType('video/mp4; codecs="avc1.4d401f"'),
      ua: navigator.userAgent
    })"""))
    b.close()
