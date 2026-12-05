() => {
  var G = window.__gallery;
  var b = G.shelter.blocked, zmax = G.shelter.maxZ;
  var step = 0.75, x0 = 10, x1 = 68, z0 = -44, z1 = 81;
  var nx = Math.round((x1 - x0) / step) + 1, nz = Math.round((z1 - z0) / step) + 1;
  var free = [], seen = [], ix, iz, x, z;
  for (iz = 0; iz < nz; iz++) {
    free.push([]); seen.push([]);
    for (ix = 0; ix < nx; ix++) {
      x = x0 + ix * step; z = z0 + iz * step;
      free[iz].push((!b(x, z, 0.42) && z <= zmax(x, z) + 0.01) ? 1 : 0);
      seen[iz].push(0);
    }
  }
  function cell(px, pz) { return [Math.round((px - x0) / step), Math.round((pz - z0) / step)]; }
  var s = cell(23.0, 53.0);
  var q = [s]; seen[s[1]][s[0]] = 1;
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
  function reach(px, pz) { var c2 = cell(px, pz); return !!seen[c2[1]][c2[0]]; }
  var targets = {
    'door_out(27,53)': [27, 53],
    'terrace_mid(45,60)': [45, 60],
    'terrace_sw(26,76)': [26, 76],
    'terrace_se(64,77)': [64, 77],
    'court_north(35,16)': [35, 16],
    'court_mid(30,30)': [30, 30],
    'prom_south(56,40)': [56, 40],
    'prom_mid(57,0)': [57, 0],
    'lookout(54,-21)': [54, -21],
    'prom_north(60,-40)': [60, -40],
    'prom_west(47,-25)': [47, -25],
    'void_behind_cinema(20,25)': [20, 25],
    'void_karaoke(14,45)': [14, 45],
    'inside_cinema(8,25)': [8, 25],
    'inside_cafe(19,62)': [19, 62],
    'deck_west_edge(24.9,60)': [24.9, 60]
  };
  var out = {};
  for (var k in targets) out[k] = reach(targets[k][0], targets[k][1]);
  // 셀 수 통계
  var deck = 0, deckReach = 0;
  for (iz = 0; iz < nz; iz++) for (ix = 0; ix < nx; ix++) {
    x = x0 + ix * step; z = z0 + iz * step;
    var isDeck = (x >= 24.4 && x <= 66 && (z >= 13.2));
    if (isDeck) { deck++; if (seen[iz][ix]) deckReach++; }
  }
  return { out: out, deck: deck, deckReach: deckReach };
}
