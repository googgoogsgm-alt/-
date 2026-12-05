() => {
  var G = window.__gallery;
  var b = G.shelter.blocked, zmax = G.shelter.maxZ;
  var step = 1.0, x0 = 23, x1 = 68, z0 = -44, z1 = 81;
  var nx = Math.round((x1 - x0) / step) + 1, nz = Math.round((z1 - z0) / step) + 1;
  var free = [], seen = [], rows = [], reach = 0, cells = 0, deckCells = 0;
  var ix, iz, x, z, zlim, isB;
  for (iz = 0; iz < nz; iz++) {
    free.push([]); seen.push([]);
    for (ix = 0; ix < nx; ix++) {
      x = x0 + ix * step; z = z0 + iz * step;
      zlim = zmax(x, z);
      isB = b(x, z, 0.42);
      free[iz].push((!isB && z <= zlim + 0.01) ? 1 : 0);
      seen[iz].push(0);
    }
  }
  var sx = Math.round((25.6 - x0) / step), sz = Math.round((53 - z0) / step);
  var q = [[sx, sz]]; seen[sz][sx] = 1;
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
  for (iz = 0; iz < nz; iz++) {
    for (ix = 0; ix < nx; ix++) {
      x = x0 + ix * step; z = z0 + iz * step;
      var isDeck = (x >= 24 && x <= 67 && (z >= 41 || (x >= 45 && z >= -44)));
      if (isDeck) deckCells++;
      if (seen[iz][ix]) reach++;
    }
  }
  for (iz = nz - 1; iz >= 0; iz--) {
    var line = '';
    for (ix = 0; ix < nx; ix++) {
      x = x0 + ix * step; z = z0 + iz * step;
      var isDeck2 = (x >= 24 && x <= 67 && (z >= 41 || (x >= 45 && z >= -44)));
      if (seen[iz][ix]) line += '#';
      else if (free[iz][ix]) line += ' ';
      else line += (isDeck2 ? '.' : ' ');
    }
    rows.push(('' + Math.round(z0 + iz * step)).padStart(4) + ' ' + line);
  }
  return { reach: reach, deckCells: deckCells, free: free.length, rows: rows };
}
