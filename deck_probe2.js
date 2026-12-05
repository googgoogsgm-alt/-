() => {
  var G = window.__gallery;
  var b = G.shelter.blocked, zmax = G.shelter.maxZ;
  var step = 1.0, x0 = 10, x1 = 68, z0 = -1, z1 = 46;
  var nx = Math.round((x1 - x0) / step) + 1, nz = Math.round((z1 - z0) / step) + 1;
  var free = [], seen = [], rows = [], ix, iz, x, z;
  for (iz = 0; iz < nz; iz++) {
    free.push([]); seen.push([]);
    for (ix = 0; ix < nx; ix++) {
      x = x0 + ix * step; z = z0 + iz * step;
      var isB = b(x, z, 0.42);
      free[iz].push((!isB && z <= zmax(x, z) + 0.01) ? 1 : 0);
      seen[iz].push(0);
    }
  }
  var sx = Math.round((25.6 - x0) / step), sz = Math.round((53 - z0) / step);
  var q = [], startFound = false;
  // start in the corridor is outside this z-range; use the door threshold instead
  sx = Math.round((24.6 - x0) / step); sz = Math.round((45 - z0) / step);
  seen[sz][sx] = 1; q.push([sx, sz]);
  var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
  while (q.length) {
    var cur = q.shift();
    for (var d = 0; d < 4; d++) {
      var a = cur[0] + dirs[d][0], c = cur[1] + dirs[d][1];
      if (a < 0 || c < 0 || a >= nx || c >= nz) continue;
      if (!free[c][a] || seen[c][a]) continue;
      seen[c][a] = 1; q.push([a, c]);
    }
  }
  for (iz = nz - 1; iz >= 0; iz--) {
    var line = '';
    for (ix = 0; ix < nx; ix++) {
      line += seen[iz][ix] ? '#' : (free[iz][ix] ? ' ' : '.');
    }
    rows.push(('' + Math.round(z0 + iz * step)).padStart(4) + ' ' + line);
  }
  return { rows: rows, x0: x0 };
}
