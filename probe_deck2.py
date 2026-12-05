# -*- coding: utf-8 -*-
import os, json
os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw")
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs")
from playwright.sync_api import sync_playwright
URL = "file:///workspace/tmp/gallery-cleanup/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    pg = b.new_context(viewport={"width":640,"height":400}).new_page()
    pg.goto(URL, wait_until="load", timeout=180000)
    pg.wait_for_function("window.__gallery && window.__gallery.state.avatar", timeout=180000)
    pg.wait_for_timeout(1500)
    res = pg.evaluate("""() => {
      const G = window.__gallery;
      const S = G.state, b = G.shelter.blocked, zmax = G.shelter.maxZ;
      const step = 1.0, x0 = 23, x1 = 68, z0 = -44, z1 = 81;
      const nx = Math.round((x1-x0)/step)+1, nz = Math.round((z1-z0)/step)+1;
      const free = [], bl = [], zm = [];
      for (let iz=0; iz<nz; iz++){ free.push([]); bl.push([]); zm.push([]);
        for (let ix=0; ix<nx; ix++){
          const x = x0+ix*step, z = z0+iz*step;
          const zlim = zmax(x,z);
          const isB = b(x,z,0.42);
          zm[iz].push(+zlim.toFixed(1)); bl[iz].push(isB?1:0);
          free[iz].push((!isB && z<=zlim+0.01)?1:0);
        }}
      // BFS from door
      const sx = Math.round((25.6-x0)/step), sz = Math.round((53-z0)/step);
      const seen = free.map(r=>r.map(()=>0));
      const q=[[sx,sz]]; seen[sz][sx]=1;
      while(q.length){ const [ix,iz]=q.shift();
        [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dz])=>{ const a=ix+dx, c=iz+dz;
          if(a<0||c<0||a>=nx||c>=nz) return; if(!free[c][a]||seen[c][a]) return; seen[c][a]=1; q.push([a,c]); }); }
      let reach=0, cells=0; const rows=[];
      for(let iz=nz-1; iz>=0; iz--){ let line='';
        for(let ix=0; ix<nx; ix++){
          const x=x0+ix*step, z=z0+iz*step;
          if (x>=24 && x<=67 && (z>=41 || (x>=45 && z>=-44))) cells++;
          if (seen[iz][ix]) reach++;
          line += seen[iz][ix] ? '#' : (free[iz][ix] ? ' ' : (x>=24&&x<=67&&(z>=41||(x>=45&&z>=-44)) ? '.' : ' '));
        }
        rows.push(String(Math.round(z)).padStart(4)+' '+line);
      }
      return {reach, cells, rows, x0, step};
    }""")
    print("reach", res['reach'], "/ cells", res['cells'])
    print("      " + ''.join(str(int(c)).rjust(1) for c in range(0,0)))
    print("      x: 23 -> 68 (1m)")
    for r in res['rows']: print(r)
    b.close()
