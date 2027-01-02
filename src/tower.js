/* ══════════════════════════════════════════════════════════════════════════
   🏗️ 200층 '동도·서도 트윈 스카이 타워' (?v=67)
   ──────────────────────────────────────────────────────────────────────────
   독도국제무역 3D 전시관을 200층 트윈 타워로 증축한 모듈.
   1층(중앙홀·6개 전시실·복합문화공간)과 2층(오션뷰 회의실)은 손대지 않고,
   그 위로 솟는 새 층만 이 파일에서 만든다. 구조를 바꿀 때는 이 파일의
   TW(설정) → build 함수 → setFloor 연결 순서만 보면 된다.

   · 외관  1~120F  서측·동측 두 날개 타워(동해 사파이어 유리 + 금장 프레임)
            120F   두 타워를 잇는 거대한 유리 스카이 브릿지
           121~200F 합체된 중앙 타워 + 첨탑 + '독도국제무역.com' 스카이 사인
   · 성능   층별 창문을 수천 개 메쉬로 만들지 않는다. 외벽은 캔버스로 그린
            유리+층선+야경불빛 텍스처 한 장으로 칠하고, 타워 전체가
            드로우콜 20여 개에 들어간다(안드로이드 폰 대응).
   · 이동   🛗 초고속 엘리베이터 패드(1F·2F·120F·200F) → 층 선택 창 →
            층수 카운트업 연출 → setFloor(n) + 카메라·충돌·바닥 높이 전환
   ══════════════════════════════════════════════════════════════════════════ */

var TW = {
  FLOOR_H: 3.5,                     // 층당 3.5m — 200층이면 700m, 세계 최고층(163층)을 넘는 스케일
  SEA: 9.0,                         // 동해 수면(SEA_Y) — 타워는 이 수면에서 솟는다
  WING_CX: 32, WING_CZ: -22,        // 두 날개 타워 중심(동도·서도 봉우리 자리)
  WING_W: 27, WING_D: 34,
  group: null, clouds: null, lights: [], pads: {}, foam: null,
  beacon: null, signMat: null, night: null
};
/* 🏖️ 야외 해변 데크의 바다 수면 높이 — 2층 창밖 바다(SEA=9m)와 다른 데크 전용 수면.
   (?v=70) 배·갈매기·물보라도 데크에 있을 때는 이 수면을 기준으로 맞춰야 물 위에 떠 보인다. */
TW.SEA_DECK = -0.35;
TW.Y120 = TW.SEA + 120 * TW.FLOOR_H;              // 429.0 — 120층 스카이 브릿지 바닥
TW.Y120TOP = TW.Y120 + 8.6;                       // (?v=69) 브릿지 천장(8.6m 대공간) = 중앙 타워 시작
TW.Y200 = TW.Y120TOP + 80 * TW.FLOOR_H;           // 200층 집무실 바닥
TW.Y200TOP = TW.Y200 + 8.8;                       // (?v=69) 집무실 천장 8.8m
/* 🔬 (?v=76) 3F 변곡 연구실 — 2층 회의실(바닥 12.0 · 천장 16.6) 바로 위.
   SEA 9m + 3×3.5m = 19.5m. 1·2층·120F·200F 어느 것과도 겹치는 면이 없다. */
TW.Y3 = TW.SEA + 3 * TW.FLOOR_H;                  // 19.5 — 3층 연구실 바닥
TW.LAB = { x0: -9.5, x1: 9.5, z0: -8, z1: 10, h: 4.9, y: TW.Y3 };
/* 📜 (?v=81) 27F 매매일지 기록관 — 2027년 → 27층. SEA 9m + 27×3.5m = 103.5m.
   두 날개 타워(안쪽 면 x ±18.5) 사이 허공에 매단 유리 상자. 1·2·3·120·200층과
   겹치는 면이 하나도 없다. 해마다 28층·29층처럼 같은 방식으로 올릴 수 있다. */
TW.Y27 = TW.SEA + 27 * TW.FLOOR_H;                // 103.5 — 27층 기록관 바닥
TW.J27 = { x0: -12, x1: 12, z0: -10, z1: 12, h: 5.4, y: TW.Y27 };
/* 🕊️ (?v=94) 108F 「독도 마음 수련원」 — SEA 9m + 108×3.5m = 387m.
   두 날개 타워(안쪽 면 x ≈ ±20.3) 사이 허공에 매단 유리 상자. 27F(103.5m)·
   120F(429m)와 겹치는 면이 하나도 없다. */
TW.Y108 = TW.SEA + 108 * TW.FLOOR_H;              // 387.0 — 마음 수련원 바닥
TW.H108 = { x0: -14.5, x1: 14.5, z0: -6, z1: 22, h: 6.4, y: TW.Y108 };
TW.SPIRE_TOP = TW.Y200TOP + 50;                   // 첨탑 끝
TW.WING_TOP = TW.Y120;
TW.MAIN_CZ = -22;
/* ☀️ 야외 데크 바다의 해 방향(라디안, 정북=0) — 2층 창밖(VISTA.sunAz)과 같은 오후 햇살 */
var TW_SUN_AZ = -0.52;

TW.BRIDGE = { x0: -45.5, x1: 45.5, z0: -38, z1: -6, h: 8.6, y: TW.Y120 };   // (?v=69) 4.2 → 8.6m 대공간
TW.OFFICE = { x0: -16, x1: 16, z0: -34, z1: -10, h: 8.8, y: TW.Y200 };      // (?v=69) 4.4 → 8.8m 대공간
/* 200F 집무실의 '진짜' 바닥·벽 끝 — 크라운 통유리(x ±19 · z -36/-8) 바로 안쪽.
   가구 배치는 TW.OFFICE 기준을 그대로 쓰고, 바닥·천장·충돌만 이 끝까지 넓혀
   창가까지 걸어가 바다를 내려다볼 수 있게 한다(2026-12-06 지시). */
TW.OFFICE_EDGE = { x0: -18.7, x1: 18.7, z0: -35.7, z1: -8.3 };

/* ── 층 번호 도우미 ─────────────────────────────────────────── */
function twIsTower(f) { return f === 120 || f === 200; }
/* 🌾(?v=71) 걷는 높이 = 바닥 슬래브 **실측 윗면**(Box3 max.y).
   120F·200F 는 바닥 판을 아래로 두껍게 깔아 윗면만 바닥면이 되므로,
   숫자를 두 번 적어 두면 어긋나기 쉽다 — 판을 만든 직후 실측해 이 값을 쓴다.
   (아바타가 바닥에 파묻히거나 떠 보이는 일이 없게) */
TW.Y120_WALK = null;
TW.Y200_WALK = null;
TW.Y3_WALK = null;
TW.Y27_WALK = null;
TW.Y108_WALK = null;
function towerFloorY(f) {
  if (f === 2) return FLOOR2_Y;
  if (f === 3) return (TW.Y3_WALK != null ? TW.Y3_WALK : TW.Y3);
  if (f === 27) return (TW.Y27_WALK != null ? TW.Y27_WALK : TW.Y27);
  if (f === 108) return (TW.Y108_WALK != null ? TW.Y108_WALK : TW.Y108);
  if (f === 120) return (TW.Y120_WALK != null ? TW.Y120_WALK : TW.Y120);
  if (f === 200) return (TW.Y200_WALK != null ? TW.Y200_WALK : TW.Y200);
  return 0;
}
function towerFloorAtY(y) {
  if (Math.abs(y - FLOOR2_Y) < 0.01) return 2;
  if (Math.abs(y - towerFloorY(3)) < 0.01) return 3;
  if (Math.abs(y - towerFloorY(27)) < 0.01) return 27;
  if (Math.abs(y - towerFloorY(108)) < 0.01) return 108;
  if (Math.abs(y - towerFloorY(120)) < 0.01) return 120;
  if (Math.abs(y - towerFloorY(200)) < 0.01) return 200;
  return 1;
}
function towerCeilH(f) {
  if (f === 2) return MEETING_ROOM.h;
  if (f === 3) return TW.LAB.h;
  if (f === 27) return TW.J27.h;
  if (f === 108) return TW.H108.h;
  if (f === 120) return TW.BRIDGE.h;
  if (f === 200) return TW.OFFICE.h;
  return 5.9;
}
function towerFace(f) {
  var s = String(f);
  return s + 'F';
}
function towerName(f) {
  if (f === 120) return '120F 스카이 브릿지 카페';
  if (f === 200) return '200F 회장님 스카이워크 집무실';
  if (f === 27) return '27F 2027 매매일지 기록관';
  if (f === 108) return '108F 독도 마음 수련원';
  if (f === 3) return '변곡 연구실';
  if (f === 2) return '2F 오션뷰 회의실';
  return '1F 전시관·복합문화공간';
}
function towerSpawn(f) {
  if (f === 120) return { x: -38.2, z: TW.MAIN_CZ, yaw: Math.PI / 2, pitch: 0.06 };   // 서쪽 벽에서 7m 안쪽 — 3인칭 카메라가 벽에 끼지 않는다(?v=69)
  if (f === 200) return { x: 12.2, z: -24, yaw: -Math.PI / 2, pitch: 0.06 };
  if (f === 27) return { x: 0, z: 5.6, yaw: Math.PI, pitch: 0.05 };   // 엘리베이터에서 세 걸음 안쪽 — 3인칭 카메라가 남쪽 벽에 닿지 않게
  if (f === 108) return { x: 0, z: 18.8, yaw: Math.PI, pitch: 0.05 };  // (v=94) 마음 수련원 — 문 앞에서 로비를 바라본다
  if (f === 3) return { x: 0, z: 6.2, yaw: Math.PI, pitch: 0.13 };   // 입구에서 두 걸음 안쪽 — 전광판을 정면으로
  if (f === 2) return { x: -5.6, z: 4.6, yaw: Math.PI / 2, pitch: 0.08 };
  return { x: -10.4, z: -7.9, yaw: Math.PI, pitch: 0.08 };   // 1F — 엘리베이터 앞에서 중앙홀을 바라본다
}

/* ══════════════════════════════════════════════════════════════
   외관 재질 — 캔버스 한 장으로 120층 유리 외벽을 그린다
   ══════════════════════════════════════════════════════════════ */
function twFacadeTexture(cols, rows, opt) {
  opt = opt || {};
  var W = 512, H = 512;
  var cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  var c = cv.getContext('2d');
  var cw = W / cols, ch = H / rows;

  // 바탕 — 깊은 동해 사파이어 블루 유리
  var g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, opt.top || '#0b2c47');
  g.addColorStop(0.5, opt.mid || '#10406a');
  g.addColorStop(1, opt.bot || '#082639');
  c.fillStyle = g; c.fillRect(0, 0, W, H);

  for (var r = 0; r < rows; r++) {
    for (var k = 0; k < cols; k++) {
      var x = k * cw, y = r * ch;
      // 창 한 칸 — 유리 반사(위에서 아래로 밝아지는 사파이어)
      var wg = c.createLinearGradient(x, y, x + cw, y + ch);
      var lit = Math.random() < (opt.lit || 0.17);
      if (lit) {
        var warm = Math.random() < 0.72;
        wg.addColorStop(0, warm ? '#ffdca6' : '#cfeaff');
        wg.addColorStop(1, warm ? '#f3b770' : '#8fc9f0');
      } else {
        wg.addColorStop(0, 'rgba(120,190,235,.42)');
        wg.addColorStop(0.45, 'rgba(58,130,180,.30)');
        wg.addColorStop(1, 'rgba(16,60,95,.16)');
      }
      c.fillStyle = wg;
      c.fillRect(x + cw * 0.10, y + ch * 0.13, cw * 0.80, ch * 0.66);
      // 유리 위 사선 반사 한 줄
      if (!lit && Math.random() < 0.35) {
        c.fillStyle = 'rgba(200,235,255,.16)';
        c.fillRect(x + cw * 0.10, y + ch * 0.13, cw * 0.80, ch * 0.14);
      }
    }
  }

  // 금장 층선(각 층 바닥) — 두꺼운 금빛 띠 + 아래 그림자
  for (var r2 = 0; r2 < rows; r2++) {
    var yy = r2 * ch + ch - Math.max(2, ch * 0.055);
    c.fillStyle = 'rgba(10,20,30,.55)';
    c.fillRect(0, yy - ch * 0.03, W, ch * 0.03);
    var gg = c.createLinearGradient(0, yy, 0, yy + ch * 0.075);
    gg.addColorStop(0, '#f0d68a');
    gg.addColorStop(0.45, '#c9a227');
    gg.addColorStop(1, '#7d6115');
    c.fillStyle = gg;
    c.fillRect(0, yy, W, Math.max(2, ch * 0.075));
  }
  // 금장 세로 기둥(칸 사이)
  for (var k2 = 0; k2 <= cols; k2++) {
    var xx = k2 * cw - Math.max(0.8, cw * 0.035);
    var vg = c.createLinearGradient(xx, 0, xx + cw * 0.07, 0);
    vg.addColorStop(0, 'rgba(201,162,39,.15)');
    vg.addColorStop(0.5, 'rgba(240,214,138,.85)');
    vg.addColorStop(1, 'rgba(201,162,39,.15)');
    c.fillStyle = vg;
    c.fillRect(xx, 0, Math.max(1.4, cw * 0.07), H);
  }

  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

/* 사각기둥(위·아래 폭을 다르게) — 층선 텍스처를 감아 120층 외벽을 한 메쉬로 */
function twTaperedBoxGeo(w0, d0, w1, d1, h, floors, tileRows) {
  var hw0 = w0 / 2, hd0 = d0 / 2, hw1 = w1 / 2, hd1 = d1 / 2;
  var b = [[-hw0, -hd0], [hw0, -hd0], [hw0, hd0], [-hw0, hd0]];
  var t = [[-hw1, -hd1], [hw1, -hd1], [hw1, hd1], [-hw1, hd1]];
  var pos = [], uv = [], idx = [];
  var vRep = floors / (tileRows || 8);
  for (var i = 0; i < 4; i++) {
    var j = (i + 1) % 4;
    var base = pos.length / 3;
    pos.push(b[i][0], 0, b[i][1], b[j][0], 0, b[j][1], t[j][0], h, t[j][1], t[i][0], h, t[i][1]);
    var faceW = Math.hypot(b[j][0] - b[i][0], b[j][1] - b[i][1]);
    var uRep = Math.max(1, Math.round(faceW / 6));
    uv.push(0, 0, uRep, 0, uRep, vRep, 0, vRep);
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function twCyl(cx, cz, r, y, h, seg, mat, topR) {
  var m = new THREE.Mesh(new THREE.CylinderGeometry(topR == null ? r : topR, r, h, seg || 24), mat);
  m.position.set(cx, y + h / 2, cz);
  return m;
}
function twBox(w, h, d, x, y, z, mat) {
  var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

/* ══════════════════════════════════════════════════════════════
   금빛 글자 판 — 회사 로고·스카이 사인용
   ══════════════════════════════════════════════════════════════ */
function twTextTexture(lines, opt) {
  opt = opt || {};
  var W = opt.W || 1024, H = opt.H || 256;
  var cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  var c = cv.getContext('2d');
  if (opt.bg) { c.fillStyle = opt.bg; c.fillRect(0, 0, W, H); }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  var n = lines.length;
  lines.forEach(function (ln, i) {
    var size = ln.size || (H / (n + 0.4));
    c.font = '900 ' + size + 'px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    var y = H * ((i + 0.5) / n);
    if (opt.glow !== false) {
      c.shadowColor = ln.glow || 'rgba(255,215,130,.95)';
      c.shadowBlur = size * 0.42;
    }
    c.fillStyle = ln.color || '#f6e3a3';
    c.fillText(ln.text, W / 2, y);
    c.shadowBlur = 0;
  });
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = maxAniso;
  return tex;
}

/* ══════════════════════════════════════════════════════════════
   외관 — 두 날개 타워 · 스카이 브릿지 · 중앙 타워 · 첨탑 · 사인
   ══════════════════════════════════════════════════════════════ */
function buildTwinTower() {
  var scene = state.scene;
  var g = new THREE.Group();
  g.name = 'twin-sky-tower';
  scene.add(g);
  TW.group = g;

  var gold = new THREE.MeshStandardMaterial({ color: 0xd8b344, roughness: 0.34, metalness: 0.42,
    emissive: 0x3a2a08, emissiveIntensity: 0.55 });
  var goldDark = new THREE.MeshStandardMaterial({ color: 0x9a7a22, roughness: 0.44, metalness: 0.35,
    emissive: 0x241a05, emissiveIntensity: 0.45 });
  var stone = new THREE.MeshStandardMaterial({ color: 0x46536a, roughness: 0.86, metalness: 0.08 });
  var roofMat = new THREE.MeshStandardMaterial({ color: 0x4a5563, roughness: 0.72, metalness: 0.2 });

  /* ── ① 두 날개 타워 (1~120F) : 동도·서도 봉우리에서 온 두 개의 날개 ── */
  [-1, 1].forEach(function (side, wi) {
    var cx = side * TW.WING_CX;
    var tex = twFacadeTexture(9, 8, {
      lit: 0.19,
      top: wi === 0 ? '#0a2942' : '#0c2f4c',
      mid: wi === 0 ? '#0f3f68' : '#114a76'
    });
    var mat = new THREE.MeshStandardMaterial({
      map: tex, emissive: 0xffd9a0, emissiveMap: tex, emissiveIntensity: 0.42,
      roughness: 0.16, metalness: 0.72
    });
    /* ✨ (?v=154) 사진 미디어파사드 중에는 오른쪽(동도) 날개 외벽 창문을 깊게 소등해
       '어두운 밤 유리캔버스'로 만든다 — 사진이 벽에 붙은 액자가 아니라 유리벽에서 빛난다. */
    mat.userData.baseEmissive = 0.42;
    if (side > 0) TW.wingMatE = mat; else TW.wingMatW = mat;
    /* (?v=72) 날개 타워 꼭대기는 120F 브릿지 바닥면(429.0)보다 **아래**에서 끝난다.
       두 날개 꼭대기 지붕(반높이 0.25m)·금장 테두리(+0.42m)가 브릿지 바닥과 같은 높이에
       놓여 있어, 브릿지 안에서 걷는 사람의 발밑으로 최대 0.53m 솟아 있었다.
       (2026-12-07 지적: 120F 서·동쪽 끝에서 토끼 아바타가 목 아래까지 바닥에 묻혀 보임 —
        서쪽 x -44~-20 · 동쪽 x 20~44 · z -37~-7 구역이 통째로 잠겨 있었다)
       날개 꼭대기만 바닥면 0.12m 아래로 내려 실내로는 아무것도 솟지 않게 한다.
       타워 외관 높이는 12cm 차이라 밖에서 보면 그대로다. */
    var wTop = TW.WING_TOP - 0.12;                 // 428.88 — 브릿지 마루(429.0) 아래
    var h = wTop - TW.SEA;
    var geo = twTaperedBoxGeo(TW.WING_W, TW.WING_D, TW.WING_W - 4.0, TW.WING_D - 5.0, h, 120, 8);
    var wing = new THREE.Mesh(geo, mat);
    wing.position.set(cx, TW.SEA, TW.WING_CZ);
    g.add(wing);

    // 날개 꼭대기 지붕 + 금장 테두리 (모두 wTop 아래 — 브릿지 바닥을 뚫지 않는다)
    var topW = TW.WING_W - 4.0, topD = TW.WING_D - 5.0;
    g.add(twBox(topW + 0.7, 0.5, topD + 0.7, cx, wTop - 0.25, TW.WING_CZ, roofMat));
    g.add(twBox(topW + 1.0, 0.22, topD + 1.0, cx, wTop - 0.13, TW.WING_CZ, gold));

    /* 모서리 금장 기둥 — 위로 갈수록 안쪽으로 오므라든다(4개 × 2타워 = 8개) */
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) {
      var x0 = cx + q[0] * (TW.WING_W / 2 - 0.5), z0 = TW.WING_CZ + q[1] * (TW.WING_D / 2 - 0.5);
      var x1 = cx + q[0] * (topW / 2 - 0.5), z1 = TW.WING_CZ + q[1] * (topD / 2 - 0.5);
      var dx = x1 - x0, dz = z1 - z0, len = Math.hypot(h, dx, dz);
      var fin = new THREE.Mesh(new THREE.BoxGeometry(0.55, len, 0.55), gold);
      fin.position.set((x0 + x1) / 2, TW.SEA + h / 2, (z0 + z1) / 2);
      fin.rotation.z = -Math.atan2(dx, h);
      fin.rotation.x = Math.atan2(dz, h);
      g.add(fin);
    });

    /* 물밑 암반 스커트 — 동해에서 솟은 바위 뿌리처럼.
       (?v=69) 예전에는 폭 49m 로 부풀어 동쪽 산책로(x 46~66) 위를 2.6~10.1m 높이로
       덮어 '회색 천장막'처럼 보였다 — 발코니 밖으로 삐져나오지 않게 줄이고
       타워 중심 쪽으로 당겨 건물 안쪽에만 머물게 한다. */
    var skirtX = cx - side * 3;
    var skirt = new THREE.Mesh(twTaperedBoxGeo(TW.WING_W + 4, TW.WING_D + 22, TW.WING_W + 1.0, TW.WING_D + 3.0, 7.5, 2, 8),
      new THREE.MeshStandardMaterial({ color: 0x2f3a44, roughness: 1.0, metalness: 0.05, flatShading: true }));
    skirt.position.set(skirtX, TW.SEA - 6.4, TW.WING_CZ);
    g.add(skirt);

    /* 수면 포말 링 — (?v=69) 삭제: 수면(9m)이 1층 데크보다 위라, 데크에서 보면
       9m 높이의 반투명 흰 타원이 하늘·독도·타워를 가로질렀다("반투명 타원형 동그라미 삭제"). */
    TW.foam = TW.foam || [];
  });

  /* ── ② 120층 스카이 브릿지 : 두 타워를 잇는 거대한 통유리 다리 ── */
  var B = TW.BRIDGE;
  var bw = B.x1 - B.x0, bd = B.z1 - B.z0;
  var bridgeGlass = new THREE.MeshStandardMaterial({
    color: 0xcdeeff, roughness: 0.05, metalness: 0.04, transparent: true, opacity: 0.10,
    side: THREE.DoubleSide, depthWrite: false
  });
  // 바닥 슬래브(불투명) — 유리벽 아래를 받친다. 가운데 통유리 바닥 띠는 비워 두어야
  // 발밑으로 429m 아래 동해가 보인다(2026-12-06 — 예전엔 슬래브 윗면이 바닥과 같은
  // 높이에 깔려 유리 바닥이 흰 돌판으로만 보였다).
  var gh = 1.7;
  /* 슬래브는 바닥보다 2m 아래로 — 6cm 만 띄우면 먼 거리에서 깊이 버퍼가 구분하지 못해
     (특히 폰 GPU 16비트 깊이) 돌판이 바닥을 뚫고 얼룩덜룩 비친다. */
  var slabY = B.y - 2.5;                   // 윗면 Y-2.0
  var slabN0 = B.z0 - 0.8, slabN1 = TW.MAIN_CZ - gh;
  var slabS0 = TW.MAIN_CZ + gh, slabS1 = B.z1 + 0.8;
  g.add(twBox(bw + 1.6, 1.0, slabN1 - slabN0, 0, slabY, (slabN0 + slabN1) / 2, stone));
  g.add(twBox(bw + 1.6, 1.0, slabS1 - slabS0, 0, slabY, (slabS0 + slabS1) / 2, stone));
  g.add(twBox(bw + 2.0, 0.24, bd + 2.0, 0, B.y - 1.02, (B.z0 + B.z1) / 2, gold));
  // 유리 외피 — 속이 찬 상자가 아니라 벽 4장(안에서 한 겹만 보이게 · 2026-12-06)
  g.add(twBox(bw, B.h, 0.12, 0, B.y + B.h / 2, B.z0, bridgeGlass));
  g.add(twBox(bw, B.h, 0.12, 0, B.y + B.h / 2, B.z1, bridgeGlass));
  g.add(twBox(0.12, B.h, bd, B.x0, B.y + B.h / 2, (B.z0 + B.z1) / 2, bridgeGlass));
  g.add(twBox(0.12, B.h, bd, B.x1, B.y + B.h / 2, (B.z0 + B.z1) / 2, bridgeGlass));
  // 천장 슬래브 + 금장 띠
  g.add(twBox(bw + 1.2, 0.5, bd + 1.2, 0, B.y + B.h + 0.25, (B.z0 + B.z1) / 2, roofMat));
  g.add(twBox(bw + 1.5, 0.2, bd + 1.5, 0, B.y + B.h + 0.55, (B.z0 + B.z1) / 2, gold));
  // 브릿지 리브 — 6m 간격 금장 세로 기둥
  for (var bx = B.x0; bx <= B.x1; bx += 6) {
    g.add(twBox(0.34, B.h, 0.34, bx, B.y + B.h / 2, B.z0, gold));
    g.add(twBox(0.34, B.h, 0.34, bx, B.y + B.h / 2, B.z1, gold));
  }
  // 브릿지 아래·위 가로 금장 띠
  [B.z0 - 0.02, B.z1 + 0.02].forEach(function (z) {
    g.add(twBox(bw, 0.28, 0.26, 0, B.y + 0.16, z, gold));
    g.add(twBox(bw, 0.28, 0.26, 0, B.y + B.h - 0.14, z, gold));
  });
  // 브릿지 남쪽면 '120F 스카이 브릿지' 간판
  [[B.z0 + 0.12, 0], [B.z1 - 0.12, Math.PI]].forEach(function (f) {
    var gp = new THREE.Mesh(new THREE.PlaneGeometry(bw - 4, B.h - 1.6),
      new THREE.MeshBasicMaterial({ color: 0xffc98a, transparent: true, opacity: 0.22,
        side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    gp.position.set(0, B.y + B.h / 2, f[0]);
    gp.rotation.y = f[1];
    g.add(gp);
  });
  var bSign = new THREE.Mesh(new THREE.PlaneGeometry(22, 2.06),
    new THREE.MeshBasicMaterial({ map: twTextTexture([{ text: '120F  SKY BRIDGE CAFE', size: 96, color: '#f7e6ad' }], { W: 1024, H: 128 }), transparent: true, toneMapped: false }));
  bSign.position.set(0, B.y + B.h + 1.7, B.z1 + 0.32);
  g.add(bSign);

  /* ── ③ 121~200층 중앙 타워 : 브릿지 위에서 하나로 합체 ── */
  var mainH = TW.Y200 - TW.Y120TOP;
  var mtex = twFacadeTexture(10, 8, { lit: 0.22, top: '#0c3050', mid: '#124a72', bot: '#0a2a44' });
  var mainMat = new THREE.MeshStandardMaterial({
    map: mtex, emissive: 0xffe0ac, emissiveMap: mtex, emissiveIntensity: 0.5,
    roughness: 0.14, metalness: 0.74
  });
  var main = new THREE.Mesh(twTaperedBoxGeo(46, 32, 36, 26, mainH, 80, 8), mainMat);
  main.position.set(0, TW.Y120TOP, TW.MAIN_CZ);
  g.add(main);
  // 중앙 타워 모서리 금장 기둥 4개
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) {
    var x0 = q[0] * 22.5, z0 = TW.MAIN_CZ + q[1] * 15.6;
    var x1 = q[0] * 17.6, z1 = TW.MAIN_CZ + q[1] * 12.6;
    /* (?v=73) 기둥 길이를 0.9m 줄인다 — 기둥 단면(0.6m)이 살짝 기울어 있어 꼭대기 모서리가
       200F 바닥면보다 8mm 솟아 있었고(집무실 네 모서리에 금색 조각), 그 면이 바닥과
       스치며 지글거렸다. 양 끝을 0.45m씩 줄여 바닥·천장 안쪽에서 끝나게 한다. */
    var len = Math.hypot(mainH, x1 - x0, z1 - z0) - 0.9;
    var fin2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, len, 0.6), gold);
    fin2.position.set((x0 + x1) / 2, TW.Y120TOP + mainH / 2, (z0 + z1) / 2);
    fin2.rotation.z = -Math.atan2(x1 - x0, mainH);
    fin2.rotation.x = Math.atan2(z1 - z0, mainH);
    g.add(fin2);
  });
  // 120F 합체부 금장 링(두 타워를 묶는 왕관)
  g.add(twBox(50, 0.9, 36, 0, TW.Y120TOP - 0.3, TW.MAIN_CZ, goldDark));
  g.add(twBox(49, 0.35, 35, 0, TW.Y120TOP + 0.35, TW.MAIN_CZ, gold));

  /* ── ④ 200층 관측 크라운 : 통유리 + 금장 골조(내부 집무실이 그대로 비친다) ── */
  var O = TW.OFFICE;
  var crownGlass = new THREE.MeshStandardMaterial({
    color: 0xdcf2ff, roughness: 0.04, metalness: 0.05, transparent: true, opacity: 0.10,
    side: THREE.DoubleSide, depthWrite: false
  });
  [gold, goldDark, stone, roofMat, bridgeGlass, crownGlass].forEach(function (m) {
    m.color.convertSRGBToLinear();
    if (m.emissive) m.emissive.convertSRGBToLinear();
  });
  var cw = 38, cd = 28, chh = TW.Y200TOP - TW.Y200;
  /* 통유리 크라운 — 예전에는 '속이 찬 유리 상자' 한 덩어리였다. 그러면 방 안에서
     유리 앞면·뒷면을 두 번 통과해 온 방이 뿌옇게 덮였다(2026-12-06 지적).
     벽 4장으로 바꿔 안에서는 한 겹만 보이게 한다. */
  [[cw, 0.14, 0, -cd / 2]].forEach(function (q) {
    g.add(twBox(q[0], chh, q[1], q[2], TW.Y200 + chh / 2, TW.MAIN_CZ + q[3], crownGlass));
  });
  /* 🪂 (?v=144) 남쪽(스카이워크 앞) 통유리에 3.2m 출입문을 내 활공장(Launch Deck)으로 이어진다 */
  (function () {
    var doorW = 3.2, sideW = (cw - doorW) / 2;
    [-1, 1].forEach(function (s) {
      g.add(twBox(sideW, chh, 0.14, s * (doorW / 2 + sideW / 2), TW.Y200 + chh / 2, TW.MAIN_CZ + cd / 2, crownGlass));
    });
    var fr = new THREE.MeshStandardMaterial({ color: 0xd8b344, roughness: 0.34, metalness: 0.42, emissive: 0x3a2a08, emissiveIntensity: 0.55 });
    [-1, 1].forEach(function (s) {
      g.add(twBox(0.24, chh, 0.24, s * doorW / 2, TW.Y200 + chh / 2, TW.MAIN_CZ + cd / 2, fr));
    });
    g.add(twBox(doorW + 0.5, 0.28, 0.28, 0, TW.Y200 + chh - 0.14, TW.MAIN_CZ + cd / 2, fr));
  })();
  [[0.14, cd, -cw / 2], [0.14, cd, cw / 2]].forEach(function (q) {
    g.add(twBox(q[0], chh, q[1], q[2], TW.Y200 + chh / 2, TW.MAIN_CZ, crownGlass));
  });
  g.add(twBox(cw + 1.4, 0.55, cd + 1.4, 0, TW.Y200 + chh + 0.28, TW.MAIN_CZ, roofMat));
  g.add(twBox(cw + 1.8, 0.22, cd + 1.8, 0, TW.Y200 + chh + 0.62, TW.MAIN_CZ, gold));
  /* (?v=73) 크라운 바닥 금장 띠 — 예전에는 39.1×29.1m 짜리 **속이 찬 판**을 200F 바닥면과
     정확히 같은 높이(TW.Y200)에 깔았다. 집무실 검은 대리석 바닥(1.2m 슬래브)의 윗면과
     두 면이 같은 평면에 놓여, 폰 GPU(16비트 깊이)에서 왼쪽 대리석 바닥이 물결처럼
     지글거렸다(2026-12-07 지적: "집무실 왼쪽 바닥이 흔들려 오른쪽 바닥과 같게").
     → 집무실 바닥이 깔린 안쪽(x ±18.7 · z -35.7~-8.3)은 판을 비우고, 밖에서 보이는
        테두리 네 변 + 유리바닥(스카이워크) 구역만 남겨 겹치는 면을 0으로 만든다.
        높이는 그대로(윗면 = 200F 바닥면)라 보이는 모습은 달라지지 않는다. */
  var bandY = TW.Y200 - 0.15;                    // 윗면 = 200F 바닥면
  var bandX = (cw + 1.1) / 2, bandZ = (cd + 1.1) / 2;   // 19.55 · 14.55
  var ringW = 0.85;                              // 집무실 바닥(±18.7) 바깥 테두리 폭
  g.add(twBox(ringW, 0.3, cd + 1.1, -(bandX - ringW / 2), bandY, TW.MAIN_CZ, gold));   // 서
  g.add(twBox(ringW, 0.3, cd + 1.1, bandX - ringW / 2, bandY, TW.MAIN_CZ, gold));     // 동
  g.add(twBox(37.4, 0.3, ringW, 0, bandY, TW.MAIN_CZ - bandZ + ringW / 2, gold)); // 북
  g.add(twBox(37.4, 0.3, ringW, 0, bandY, TW.MAIN_CZ + bandZ - ringW / 2, gold)); // 남
  /* 스카이워크(통유리 바닥) 구역만 판을 남긴다 — 유리판 윗면(Y-0.09)보다 0.09m 위라
     겹치지 않고, 지금처럼 단정한 바닥으로 보인다. */
  g.add(twBox(37.4, 0.3, 12.7, 0, bandY, -14.65, gold));
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) {
    g.add(twBox(0.4, chh, 0.4, q[0] * cw / 2, TW.Y200 + chh / 2, TW.MAIN_CZ + q[1] * cd / 2, gold));
  });
  // 크라운 창틀 — (?v=69 지시) 시야를 가로지르던 노란 금장 기둥을 걷어 내고
  // 어두운 구조 기둥만 12m 간격으로 남긴다(완전 통유리 파노라마).
  for (var mx = -cw / 2 + 6; mx <= cw / 2 - 5.9; mx += 12) {
    [-1, 1].forEach(function (sd) {
      g.add(twBox(0.34, chh, 0.34, mx, TW.Y200 + chh / 2, TW.MAIN_CZ + sd * cd / 2, stone));
    });
  }
  for (var mz = -cd / 2 + 6; mz <= cd / 2 - 5.9; mz += 12) {
    [-1, 1].forEach(function (sd) {
      g.add(twBox(0.34, chh, 0.34, sd * cw / 2, TW.Y200 + chh / 2, TW.MAIN_CZ + mz, stone));
    });
  }
  // 크라운 안쪽 따뜻한 불빛(외관 레이어) — 멀리서도 펜트하우스가 켜져 보인다.
  //  · 실내에서 창밖을 볼 때 이 가산(Additive) 판이 시야 전체를 하얗게 덮어
  //    울릉도·바다가 뿌옇게 보였다(2026-12-06). 밝기를 크게 낮추고 유리 밖으로 밀었다.
  [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (d) {
    var gp = new THREE.Mesh(new THREE.PlaneGeometry(d[0] ? cd - 3 : cw - 3, chh - 1.4),
      new THREE.MeshBasicMaterial({ color: 0xffcf8a, transparent: true, opacity: 0.10, side: THREE.DoubleSide,
        depthWrite: false, toneMapped: false }));
    gp.position.set(d[0] * (cw / 2 + 0.16), TW.Y200 + chh / 2, TW.MAIN_CZ + d[1] * (cd / 2 + 0.16));
    gp.rotation.y = d[0] ? Math.PI / 2 : 0;
    g.add(gp);
  });

  /* ── ⑤ 스카이 사인 + 첨탑 ── */
  // '독도국제무역.com' — 크라운 위를 감싸는 발광 띠(사방 어디서나 읽힌다)
  var signTex = twTextTexture([
    { text: '독도국제무역.com', size: 128, color: '#fff3cf' },
    { text: 'DOKDO INTERNATIONAL TRADE', size: 46, color: '#e7cd77' }
  ], { W: 1600, H: 340 });
  signTex.wrapS = THREE.RepeatWrapping;
  signTex.repeat.set(3, 1);
  var signMat = new THREE.MeshBasicMaterial({ map: signTex, transparent: true, opacity: 0.98,
    side: THREE.DoubleSide, toneMapped: false });

  // 옥상 금장 파라펫
  g.add(twBox(cw + 0.5, 0.55, cd + 0.5, 0, TW.Y200TOP + 0.27, TW.MAIN_CZ, gold));

  /* 스카이 사인 드럼 — 옥상 위 금장 원통에 '독도국제무역.com' 이 사방으로 빛난다 */
  var drumY = TW.Y200TOP + 0.55;
  g.add(twCyl(0, TW.MAIN_CZ, 11.4, drumY, 0.5, 40, gold, 11.4));
  var signBand = new THREE.Mesh(new THREE.CylinderGeometry(10.4, 10.4, 5.0, 48, 1, true), signMat);
  signBand.position.set(0, drumY + 3.0, TW.MAIN_CZ);
  g.add(signBand);
  var signGlow = new THREE.Mesh(new THREE.CylinderGeometry(10.2, 10.2, 4.6, 32, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: 0.16,
      side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  signGlow.position.copy(signBand.position);
  g.add(signGlow);
  g.add(twCyl(0, TW.MAIN_CZ, 11.4, drumY + 5.2, 0.6, 40, gold, 11.4));
  g.add(twCyl(0, TW.MAIN_CZ, 9.0, drumY + 5.8, 1.2, 32, roofMat, 8.2));

  /* 첨탑 — 금빛 원뿔 + 마스트 */
  var coneMat = new THREE.MeshStandardMaterial({ color: 0xd8b344, roughness: 0.3, metalness: 0.4,
    emissive: 0x4a3608, emissiveIntensity: 0.7 });
  coneMat.color.convertSRGBToLinear(); coneMat.emissive.convertSRGBToLinear();
  var cone = new THREE.Mesh(new THREE.ConeGeometry(7.6, 30, 12), coneMat);
  cone.position.set(0, drumY + 6.4 + 15.0, TW.MAIN_CZ);
  g.add(cone);
  var mast = twCyl(0, TW.MAIN_CZ, 0.6, drumY + 36.0, 12.0, 8, gold, 0.2);
  g.add(mast);
  // 꼭대기 등대 — 깜빡이는 금빛 구
  var beacon = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe9b0, toneMapped: false, fog: false }));
  beacon.position.set(0, TW.Y200TOP + 49.0, TW.MAIN_CZ);
  g.add(beacon);
  TW.beacon = beacon;
  var halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: (function () {
      var S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S;
      var c = cv.getContext('2d');
      var rg = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
      rg.addColorStop(0, 'rgba(255,246,220,1)');
      rg.addColorStop(0.25, 'rgba(255,226,160,.55)');
      rg.addColorStop(1, 'rgba(255,214,120,0)');
      c.fillStyle = rg; c.fillRect(0, 0, S, S);
      return new THREE.CanvasTexture(cv);
    })(),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false
  }));
  halo.scale.set(40, 40, 1);
  halo.position.copy(beacon.position);
  g.add(halo);
  TW.halo = halo;

  /* ── ⑥ 200층 유리바닥 아래 구름 바다 ── */
  g.add(buildTowerClouds());

  /* ── ⑥-b 서북서(288°) 수평선의 울릉도 — 200F 집무실·전망대 창밖으로 보인다 ──
     (2026-12-06 지시: "집무실에서 울릉도가 보이게 해")
     실제 거리 87km 를 그대로 두면 너무 작으므로, 방위는 그대로 두고
     1.85km 앞에 실제 크기 비율(산 높이 984m : 거리 87km)로 세워 두었다. */
  /* ⚠️ (?v=149) 1단계-B — paraglide.js 지연 로딩. 울릉도는 paraglide 로드 직후(template lazyReg)가
     TW.group 에 붙인다. --single(인라인) 빌드에서는 여기서 바로 만든다. */
  if (typeof buildUlleungdo === 'function') { try { g.add(buildUlleungdo()); } catch (eUl) {} }

  /* ── ⑦ 조명 : 이 층에 올라왔을 때만 켠다(1층은 그대로) ── */
  var sunL = new THREE.DirectionalLight(0xfff2da, 0.24);
  sunL.position.set(Math.sin(VISTA.sunAz) * 120, TW.Y200 + 160, TW.MAIN_CZ - Math.cos(VISTA.sunAz) * 120);
  sunL.layers.enable(OUT_LAYER);
  sunL.visible = false;
  scene.add(sunL);
  var hemiL = new THREE.HemisphereLight(0xdbeeff, 0x486078, 0.18);
  hemiL.position.set(0, TW.Y120, TW.MAIN_CZ);
  hemiL.layers.enable(OUT_LAYER);
  hemiL.visible = false;
  scene.add(hemiL);
  var fillL = new THREE.DirectionalLight(0xcfe4ff, 0.12);
  fillL.position.set(-60, TW.Y120 + 40, 80);
  fillL.layers.enable(OUT_LAYER);
  fillL.visible = false;
  scene.add(fillL);
  TW.lights = [sunL, hemiL, fillL];

  // 바깥 물체는 실내 조명에 하얗게 타지 않게 한 단계 어둡게(2층 풍경과 같은 규칙)
  g.traverse(function (o) {
    if (!o.isMesh || !o.material) return;
    var mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach(function (m) {
      if (m.color && m.isMeshStandardMaterial) m.color.multiplyScalar(0.78);
    });
  });

  try { ddlBuildTowerShow(g); } catch (eDdl) {}   // ✨ (?v=146) 독도라이트 — 외벽 미디어파사드 래퍼(기본 OFF)
  setLayerDeep(g, OUT_LAYER);
  g.traverse(function (o) { if (o.isLight) o.layers.enable(OUT_LAYER); });
  return g;
}

/* ══════════════════════════════════════════════════════════════
   🏝️ 울릉도 — 200F 창밖 서북서(288°) 수평선
   ══════════════════════════════════════════════════════════════ */
/* (?v=144) 기존 원뿔 울릉도 — paraglide.js 의 Heightmap 「buildUlleungdo」가 대체한다 */
function buildUlleungdoLegacy() {
  var az = 288 * Math.PI / 180, dist = 2000;
  var grp = new THREE.Group();
  grp.name = 'ulleungdo';
  grp.position.set(Math.sin(az) * dist, TW.SEA, TW.MAIN_CZ - Math.cos(az) * dist);
  grp.rotation.y = az;          // 섬의 남북축을 방위에 맞춘다

  /* 먼 섬은 실내 조명을 받으면 하얗게 타서 사라진다 — 빛을 받지 않는 재질로
     짙은 숲 색을 그대로 칠한다(하늘과 확실히 구분되는 실루엣). */
  function tint(mesh, color) {
    var m = new THREE.MeshBasicMaterial({ color: color, toneMapped: false });
    m.color.convertSRGBToLinear();      // 이 앱은 출력이 sRGB — hex 그대로 쓰면 훨씬 밝게 나온다
    mesh.material = m;
    return mesh;
  }

  // 섬 밑동 — 물에 잠긴 넓은 암반
  var base = tint(makeRockMesh(240, 2.7, 1.15, 0.32, 0.92, 0x141d17, 0x2a3a26), 0x22392a);
  base.position.set(0, -40, 0);
  grp.add(base);

  function peak(x, z, r, h, seed, tone) {
    var sp = tint(makeSpire(r, h, seed, 0x1b2a1f, 0x3d5535), tone || 0x2c4632);
    sp.position.set(x, 4, z);
    grp.add(sp);
    var moss = new THREE.Mesh(new THREE.SphereGeometry(r * 0.62, 12, 8),
      new THREE.MeshBasicMaterial({ color: tone === 0x3c5a3c ? 0x44704a : 0x3a5f42, toneMapped: false }));
    moss.material.color.convertSRGBToLinear();
    moss.scale.set(1.1, 0.36, 1.0);
    moss.position.set(x, 4 + h * 0.88, z);
    grp.add(moss);
    return sp;
  }
  // 성인봉(984m) 중심 — 200F 눈높이(713m)에서 수평선 바로 아래에 걸리도록 키웠다
  peak(0, -10, 120, 640, 4.1, 0x2c4632);
  peak(-88, 26, 92, 470, 6.3, 0x263d2c);
  peak(92, 10, 82, 400, 8.2, 0x34503a);
  peak(40, 56, 62, 310, 10.4, 0x2a4331);
  peak(-50, -56, 55, 260, 12.6, 0x3c5a3c);

  // 죽도(동쪽 작은 섬) + 해안 암초 몇 개
  var juk = tint(makeSpire(34, 86, 15.2, 0x1b2a1f, 0x3d5535), 0x2a4331);
  juk.position.set(196, 2, -18);
  grp.add(juk);
  for (var i = 0; i < 12; i++) {
    var a = (i / 12) * Math.PI * 2 + 0.4;
    var rr = 200 + Math.random() * 70;
    var rk = tint(makeRockMesh(14 + Math.random() * 14, 20 + i, 1.2, 0.7, 1.0, 0x1a241b, 0x33452c), 0x28402e);
    rk.position.set(Math.cos(a) * rr, -6, Math.sin(a) * rr * 0.7);
    grp.add(rk);
  }
  // 등대 불빛 — 어느 밤에도 섬이 있다는 것을 알린다
  var lh = new THREE.Mesh(new THREE.SphereGeometry(6.0, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xfff0c0, toneMapped: false }));
  lh.position.set(170, 46, 34);
  grp.add(lh);

  // 이름표 — 멀리서도 읽히게 크게
  var cv = document.createElement('canvas');
  cv.width = 512; cv.height = 128;
  var c = cv.getContext('2d');
  c.fillStyle = 'rgba(8,16,26,.72)';
  c.beginPath(); c.roundRect ? c.roundRect(8, 26, 496, 76, 38) : c.rect(8, 26, 496, 76);
  c.fill();
  c.strokeStyle = 'rgba(201,162,39,.85)'; c.lineWidth = 3; c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#f6e3a3';
  c.font = '900 46px "Pretendard","Apple SD Gothic Neo",sans-serif';
  c.fillText('🏝️ 울릉도 · 약 87km', 256, 58);
  c.fillStyle = '#9fb4cc';
  c.font = '700 24px "Pretendard","Apple SD Gothic Neo",sans-serif';
  c.fillText('서북서 288°', 256, 88);
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  var tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
  tag.scale.set(210, 52.5, 1);
  tag.position.set(0, 740, 0);
  grp.add(tag);
  return grp;
}

/* 200F 유리바닥 아래로 흐르는 구름 — 200층에서만 보인다.
   눈높이(713m) 가까이 떠 있으면 창밖이 뿌옇게 덮이므로 60m 이상 아래로 내리고
   크기·불투명도도 줄여 '구름 바다'로만 보이게 한다(2026-12-06). */
function buildTowerClouds() {
  var grp = new THREE.Group();
  grp.name = 'skywalk-clouds';
  for (var i = 0; i < 18; i++) {
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeCloudTexture(120 + i),
      transparent: true, opacity: 0.16 + Math.random() * 0.16,
      depthWrite: false, fog: false, toneMapped: false
    }));
    var az = Math.random() * Math.PI * 2;
    var dist = 90 + Math.random() * 260;
    sp.position.set(Math.sin(az) * dist, TW.Y200 - 70 - Math.random() * 110, TW.MAIN_CZ - Math.cos(az) * dist);
    var w = 60 + Math.random() * 90;
    sp.scale.set(w, w * 0.34, 1);
    sp.userData.az = az;
    sp.userData.dist = dist;
    sp.userData.sp = 0.004 + Math.random() * 0.006;
    grp.add(sp);
  }
  grp.visible = false;
  TW.clouds = grp;
  return grp;
}

/* ══════════════════════════════════════════════════════════════
   공용 실내 자재 (120F·200F)
   ══════════════════════════════════════════════════════════════ */
function twRoomMats() {
  return twSrgbMats({
    // 바닥·상판은 거칠게 — 반들반들하면 옆으로 길게 볼 때 하늘빛이 거울처럼 반사돼
    // 넓은 바닥이 온통 뿌옇게 빛났다(2026-12-06 지적). 거칠기↑·금속성↓로 없앤다.
    marble: new THREE.MeshStandardMaterial({ color: 0x101a29, roughness: 0.92, metalness: 0.02 }),
    marble2: new THREE.MeshStandardMaterial({ color: 0x1a2436, roughness: 0.9, metalness: 0.02 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd8b344, roughness: 0.3, metalness: 0.4,
      emissive: 0x3a2a08, emissiveIntensity: 0.5 }),
    goldDark: new THREE.MeshStandardMaterial({ color: 0x9a7a22, roughness: 0.42, metalness: 0.34,
      emissive: 0x241a05, emissiveIntensity: 0.4 }),
    walnut: new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.52, metalness: 0.12 }),
    fabric: new THREE.MeshStandardMaterial({ color: 0x1f2c40, roughness: 0.92, metalness: 0.04 }),
    fabric2: new THREE.MeshStandardMaterial({ color: 0x2e3f57, roughness: 0.9, metalness: 0.04 }),
    glass: new THREE.MeshStandardMaterial({
      color: 0xcbeaff, roughness: 0.04, metalness: 0.04, transparent: true, opacity: 0.14,
      side: THREE.DoubleSide, depthWrite: false
    }),
    // 유리 바닥 — 빛을 받는 Standard 재질이면 옆으로 길게 볼 때 천장 조명이 거울처럼
    // 반사돼 바닥 가운데가 하얗게 탔다(2026-12-06). 반사가 없는 Basic + 반투명으로 바꾼다.
    glassFloor: new THREE.MeshBasicMaterial({
      color: 0x9ed4ea, transparent: true, opacity: 0.22,
      side: THREE.DoubleSide, depthWrite: false
    }),
    lamp: new THREE.MeshBasicMaterial({ color: 0xffe6b8, toneMapped: false }),
    dark: new THREE.MeshStandardMaterial({ color: 0x0d1420, roughness: 0.5, metalness: 0.35 })
  });
}

/* ══════════════════════════════════════════════════════════════
   120F — 스카이 브릿지 전망 카페
   ══════════════════════════════════════════════════════════════ */
function buildSkyBridge120() {
  var scene = state.scene, R = TW.BRIDGE, Y = R.y;
  var M = twRoomMats();
  var g = new THREE.Group();
  g.name = 'sky-bridge-120';
  scene.add(g);
  TW.bridgeGroup = g;
  var w = R.x1 - R.x0, d = R.z1 - R.z0, cx = 0, cz = (R.z0 + R.z1) / 2;

  /* 바닥 — 검푸른 대리석 + 가운데 통유리 바닥(발밑으로 429m 아래 바다) */
  /* 바닥 — 검푸른 대리석. 가운데 3.4m 띠는 대리석을 아예 비우고 통유리 한 판만 깐다.
     (예전엔 대리석·유리·금장 인레이가 같은 높이에 겹쳤고 유리판 두 장은 x=-14~-12
     구간에서 서로 겹쳐, 걸을 때마다 발밑이 지글지글 떨렸다 — 2026-12-06 지적)
     이제 바닥면은 한 곳에만 존재하고, 유리·경계석은 0.04m 이상 띄어 겹침이 0이다. */
  var glassHalf = 1.7;
  var slabN = twBox(w, 0.34, (cz - glassHalf) - R.z0, cx, Y - 0.17, (R.z0 + cz - glassHalf) / 2, M.marble);
  var slabS = twBox(w, 0.34, R.z1 - (cz + glassHalf), cx, Y - 0.17, ((cz + glassHalf) + R.z1) / 2, M.marble);
  g.add(slabN);
  g.add(slabS);
  /* (?v=71) 바닥 윗면 실측 — 이 값이 곧 120F 를 걷는 높이(towerFloorY(120))가 된다.
     (2026-12-07 지시: "120층 바닥에 몸이 묻히는것 … 바닥 윗면 실제 높이를 정확히 계산해
      플레이어가 걷는 y 를 바닥 윗면과 정확히 일치시켜라") */
  g.updateMatrixWorld(true);
  var _bN = new THREE.Box3().setFromObject(slabN), _bS = new THREE.Box3().setFromObject(slabS);
  TW.Y120_WALK = Math.round(Math.max(_bN.max.y, _bS.max.y) * 1000) / 1000;
  // 통유리 한 판 — 윗면 Y-0.01(발밑보다 살짝 아래) · 대리석과 맞닿기만 하고 겹치지 않는다
  g.add(twBox(w - 0.2, 0.06, glassHalf * 2, cx, Y - 0.04, cz, M.glassFloor));
  // 유리 양옆 금장 경계석 — 바닥에서 0.03m 띄우고, 유리와는 0.10m 떼어 겹침 0
  g.add(twBox(w - 0.1, 0.08, 0.22, cx, Y + 0.07, cz - glassHalf - 0.11, M.gold));
  g.add(twBox(w - 0.1, 0.08, 0.22, cx, Y + 0.07, cz + glassHalf + 0.11, M.gold));
  var glTag = makeNameTag('🪟 유리 바닥 · 발밑 429m 동해');
  glTag.position.set(-24, Y + 1.5, cz + 2.9);
  g.add(glTag);

  /* 천장 — 짙은 월넛 마감 + 금장 들보 + 조명 띠 */
  var ceilMat = new THREE.MeshStandardMaterial({
    map: twMarbleTexture('#241a12', 'rgba(150,120,80,.35)', 3.3), roughness: 0.55, metalness: 0.18
  });
  ceilMat.map.repeat.set(6, 2);
  ceilMat.color.convertSRGBToLinear();
  g.add(twBox(w, 0.28, d, cx, Y + R.h - 0.14, cz, ceilMat));
  for (var cbx = R.x0 + 9; cbx < R.x1; cbx += 13) {
    g.add(twBox(0.3, 0.34, d - 0.4, cbx, Y + R.h - 0.32, cz, M.goldDark));
  }
  g.add(twBox(w - 0.5, 0.26, 0.3, cx, Y + R.h - 0.34, cz - d / 4, M.goldDark));
  g.add(twBox(w - 0.5, 0.26, 0.3, cx, Y + R.h - 0.34, cz + d / 4, M.goldDark));
  for (var lx = R.x0 + 6; lx < R.x1; lx += 12) {
    g.add(twBox(0.34, 0.2, d - 0.6, lx, Y + R.h - 0.32, cz, M.goldDark));
    g.add(twBox(5.4, 0.09, 0.24, lx + 3, Y + R.h - 0.26, cz, M.lamp));
  }

  /* 벽 — 통유리(바깥 유리 외피 안쪽에 구조 기둥만) — (?v=69 지시) 창을 가로지르던
     금장 창틀 기둥·허리 높이 금장 난간 바를 모두 걷어 완전 통유리 파노라마로 만든다. */
  [R.z0, R.z1].forEach(function (z) {
    for (var bx = R.x0 + 6; bx < R.x1; bx += 12) {
      g.add(twBox(0.26, R.h - 0.3, 0.26, bx, Y + (R.h - 0.3) / 2, z, M.goldDark));
    }
  });
  [R.x0, R.x1].forEach(function (x) {
    g.add(twBox(0.22, R.h - 0.4, 0.22, x, Y + (R.h - 0.4) / 2, R.z0, M.gold));
    g.add(twBox(0.22, R.h - 0.4, 0.22, x, Y + (R.h - 0.4) / 2, R.z1, M.gold));
  });

  /* 전망 테이블 10개 — 창가 두 줄 */
  var tables = [];
  [-36, -27, -18, -9, 0, 9, 18, 27, 36].forEach(function (x, i) {
    var z = (i % 2 === 0) ? cz - 4.4 : cz + 4.4;
    tables.push({ x: x, z: z });
  });
  tables.forEach(function (t) {
    g.add(twCyl(t.x, t.z, 0.14, Y + 0.02, 0.98, 12, M.gold, 0.10));
    g.add(twCyl(t.x, t.z, 0.46, Y, 0.06, 20, M.goldDark, 0.46));
    g.add(twCyl(t.x, t.z, 0.82, Y + 0.98, 0.09, 26, M.marble2, 0.82));
    g.add(twCyl(t.x, t.z, 0.83, Y + 1.07, 0.02, 26, M.gold, 0.83));
    // 작은 촛불 램프
    g.add(twCyl(t.x, t.z, 0.07, Y + 1.09, 0.26, 10, M.gold, 0.05));
    var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), M.lamp);
    bulb.position.set(t.x, Y + 1.40, t.z);
    g.add(bulb);
    state.colliders.push({ type: 'circle', x: t.x, z: t.z, r: 0.62, level: 120 });
  });

  /* 카페 소파 — 💎 벨벳 소파(luxBridge)만 한 자리에 하나씩 놓는다.
     (예전엔 여기 기본 소파 4개 + luxBridge 벨벳 소파 4개가 같은 자리에 겹쳐
      '긴 의자가 두 개씩' 보였다 — 2026-12-06 지적) */

  /* 앉을 수 있는 카페 의자 — 테이블마다 2개(창가 쪽) */
  tables.forEach(function (t, i) {
    [-1, 1].forEach(function (s) {
      var cg = new THREE.Group();
      var cxp = t.x + s * 1.25, czp = t.z + (i % 2 === 0 ? -0.5 : 0.5);
      var ry = s < 0 ? Math.PI / 2 : -Math.PI / 2;
      cg.position.set(cxp, Y, czp);
      cg.rotation.y = ry;
      var seat = twBox(0.56, 0.12, 0.54, 0, 0.47, 0, M.goldDark);
      var back = twBox(0.56, 0.6, 0.1, 0, 0.8, -0.24, M.fabric2);
      var cush = twBox(0.5, 0.08, 0.48, 0, 0.55, 0, M.fabric);
      cg.add(seat, back, cush);
      var idx = CHAIRS.length;
      seat.userData.hit = { kind: 'chair', index: idx };
      back.userData.hit = { kind: 'chair', index: idx };
      state.pickable.push(seat, back);
      g.add(cg);
      CHAIRS.push({ x: cxp, z: czp, y: Y, ry: ry, kind: 'cafe', group: cg });
    });
  });

  /* 바(BAR) — 💎 luxBridge 가 만드는 골드 림 카운터 하나만 쓴다(예전 기본 카운터와
     같은 자리에 겹쳐 있어 무거운 나무 덩어리로 보였다 — 2026-12-06 정리) */
  var barX = R.x1 - 9, barZ = R.z0 + 2.4;
  var barTag = makeNameTag('☕ 120F 전망 카페 · 독도가 보이는 창');
  barTag.position.set(barX, Y + 2.05, R.z0 + 3.1);
  g.add(barTag);
  /* 🚪 (?v=71) 바 뒤(서비스 구역)는 방문자가 들어가지 않는다.
     예전에는 카운터와 북쪽 유리벽 사이 1.4m 틈으로 걸어 들어가, 1.14m 높이 카운터가
     아바타의 몸을 턱까지 가려 "바닥에 파묻힌" 것처럼 보였다(2026-12-07 지적).
     카운터 블록을 벽까지 막아 손님은 늘 카운터 앞에 서게 한다. */
  state.colliders.push({ type: 'box', x: barX, z: (R.z0 + (barZ + 0.86)) / 2, hw: 4.7, hd: ((barZ + 0.86) - R.z0) / 2, level: 120 });

  /* 벽면 조명 6개 — 금빛 벽등. (?v=69 지시) 유리창 한가운데 떠 있던 것을
     창틀 기둥(6m 간격 금장 기둥) 위치로 옮겨 기둥에 붙게 했다. */
  var pillarX = [];
  for (var pbx = R.x0 + 6; pbx < R.x1; pbx += 12) pillarX.push(pbx);
  function snapPillar(x) {
    var best = pillarX[0], bd = 1e9;
    for (var pi = 0; pi < pillarX.length; pi++) {
      var dd = Math.abs(pillarX[pi] - x);
      if (dd < bd) { bd = dd; best = pillarX[pi]; }
    }
    return best;
  }
  [[-24, R.z0], [-8, R.z0], [10, R.z0], [-16, R.z1], [4, R.z1], [24, R.z1]].forEach(function (l) {
    var px = snapPillar(l[0]);
    var near = (l[1] < cz) ? R.z0 + 0.13 : R.z1 - 0.13;   // 기둥 안쪽 면에 붙인다
    g.add(twBox(0.34, 0.26, 0.10, px, Y + 2.5, near, M.gold));
    var b = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), M.lamp);
    b.position.set(px, Y + 2.40, near + (l[1] < cz ? 0.09 : -0.09));
    g.add(b);
  });

  /* 바닥은 한 겹으로만 — 이동 충돌은 벽 4면(level 120) */
  state.colliders.push({ type: 'box', x: cx, z: R.z0, hw: w / 2, hd: 0.24, level: 120 });
  state.colliders.push({ type: 'box', x: cx, z: R.z1, hw: w / 2, hd: 0.24, level: 120 });
  state.colliders.push({ type: 'box', x: R.x0, z: cz, hw: 0.24, hd: d / 2, level: 120 });
  state.colliders.push({ type: 'box', x: R.x1, z: cz, hw: 0.24, hd: d / 2, level: 120 });

  luxBridge(g, R, Y);     // 💎 대리석·벨벳·샴페인골드·샹들리에 최고급 소품
  buildBridgeScreen(g, R, Y);   // 📺 유튜브 대형 화면(촛불 탁자 자리 대신 동쪽 라운지)
  buildBridgeHealing(g, R, Y);  // 🌊 (?v=93) 바다 멍 · 차트 힐링존 — 선베드 3 + 티테이블 + 안내 푯말
  return g;
}

/* ══════════════════════════════════════════════════════════════
   🌊 (?v=93) 120F 「바다 멍 · 차트 힐링존」
   (2026-12-11 지시: "120층 스카이 브릿지 한쪽에 선베드(2~3개)와 작은 나무 테이블,
    안내 푯말을 배치한 「🌊 바다 멍 · 차트 힐링존」 … 선베드 가까이 가서 누르거나 앉기 버튼을
    누르면 1인칭/오션뷰 시점으로 편안히 누워/앉아 바다를 바라보며 쉴 수 있고,
    1분(60초) 휴식 완료 시 하루 1회 힐링 보너스 +10 DKD")
   · 자리  브릿지 북서쪽 통유리창가(전망·동선을 가리지 않는 가장자리).
   · 시선  선베드는 북쪽 통유리(429m 동해)를 향해 눕는다 — 앉으면 카메라가 배게 높이(0.9m)로
            내려가 발끝 너머 바다를 바라본다. (엘리베이터는 서쪽 끝, 카페 테이블은 중앙)
   · 기록  누르는 자리는 매트리스·등받이(CHAIRS kind 'heal') — 앉기 단추와 같은 길.
   ══════════════════════════════════════════════════════════════ */
function buildBridgeHealing(g, R, Y) {
  if (!g) return null;
  var M = twLuxMats();
  var S = twSrgbMats({
    cream: new THREE.MeshStandardMaterial({ color: 0xf2ead9, roughness: 0.92, metalness: 0.02 }),
    cream2: new THREE.MeshStandardMaterial({ color: 0xe6dcc6, roughness: 0.94, metalness: 0.02 }),
    sand: new THREE.MeshStandardMaterial({ color: 0xcbb898, roughness: 1.0, metalness: 0.0 }),
    frame: new THREE.MeshStandardMaterial({ color: 0xd9c08a, roughness: 0.34, metalness: 0.45 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x6b4a2c, roughness: 0.72, metalness: 0.08 }),
    teal: new THREE.MeshStandardMaterial({ color: 0x2f7f8e, roughness: 0.55, metalness: 0.08 })
  });
  var zone = new THREE.Group();
  zone.name = 'bridge-healing';
  g.add(zone);

  var BEDZ = -35.9;                       // 통유리(z=-38)에서 1.1m 안쪽
  var BEDS = [-41.8, -38.9, -36.0];

  /* ① 모래빛 러그 — 존의 경계를 조용하게 보여 준다(바닥과 1.2cm 띄워 지글거림 없음) */
  var rug = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 3.5),
    new THREE.MeshStandardMaterial({ color: 0xbda57e, roughness: 1, metalness: 0, transparent: true, opacity: 0.96 }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(-38.9, Y + 0.012, BEDZ + 0.05);
  zone.add(rug);
  [-1, 1].forEach(function (s) {
    var trim = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xc9a227, transparent: true, opacity: 0.55, toneMapped: false }));
    trim.rotation.x = -Math.PI / 2;
    trim.position.set(-38.9, Y + 0.014, BEDZ + 0.05 + s * 1.72);
    zone.add(trim);
  });

  /* ② 선베드 3개 — 금장 다리 · 크림 매트리스 · 등받이 · 배게 · 개은 수건 */
  BEDS.forEach(function (bx, i) {
    var bed = new THREE.Group();
    bed.position.set(bx, Y, BEDZ);
    bed.name = 'sunbed-' + (i + 1);
    zone.add(bed);

    [-1, 1].forEach(function (sx) {
      [-1, 1].forEach(function (sz) {
        bed.add(twBox(0.07, 0.30, 0.07, sx * 0.34, 0.15, sz * 0.86, S.frame));
      });
      bed.add(twBox(0.05, 0.05, 1.78, sx * 0.36, 0.31, 0, S.frame));     // 가로 보
    });
    var deck = twBox(0.84, 0.07, 1.92, 0, 0.36, 0, S.frame);
    bed.add(deck);
    var mat = twBox(0.80, 0.13, 1.80, 0, 0.45, -0.02, S.cream);
    bed.add(mat);
    /* 등받이 — 남쪽(+z) 끝에서 38° 올라 등이 기댄다 */
    var back = twBox(0.80, 0.11, 0.74, 0, 0, 0, S.cream2);
    back.position.set(0, 0.72, 0.60);
    back.rotation.x = -0.66;
    bed.add(back);
    bed.add(twBox(0.80, 0.09, 0.10, 0, 0.70, 0.95, S.frame));             // 등받이 아래 금장 힌지
    var pillow = twBox(0.46, 0.10, 0.26, 0, 0.60, 0.60, S.cream);
    pillow.rotation.x = -0.5;
    bed.add(pillow);
    bed.add(twBox(0.30, 0.07, 0.24, -0.16, 0.55, -0.74, S.cream2));       // 개은 수건
    bed.add(twBox(0.30, 0.06, 0.22, -0.16, 0.62, -0.74, S.cream));
    /* 청록 포인트 띠 — 크림 매트리스가 바닥·유리에 묻혀 보이지 않게 */
    bed.add(twBox(0.82, 0.015, 0.16, 0, 0.518, -0.52, S.teal));
    bed.add(twBox(0.82, 0.015, 0.06, 0, 0.518, 0.30, S.teal));

    /* 누르면 앉기 — 매트리스와 등받이가 곧 누르는 자리 */
    var idx = CHAIRS.length;
    mat.userData.hit = { kind: 'chair', index: idx };
    back.userData.hit = { kind: 'chair', index: idx };
    pillow.userData.hit = { kind: 'chair', index: idx };
    state.pickable.push(mat, back, pillow);
    CHAIRS.push({ x: bx, z: BEDZ, y: Y, ry: Math.PI, kind: 'heal', group: bed });
    state.colliders.push({ type: 'box', x: bx, z: BEDZ, hw: 0.5, hd: 1.02, level: 120 });
  });

  /* ③ 작은 나무 테이블 — 선베드 옆(동쪽 끝), 라탄 의자 하나 */
  var tx = -33.4, tz = BEDZ + 0.25;
  zone.add(twCyl(tx, tz, 0.09, Y + 0.03, 0.62, 10, S.wood, 0.09));
  zone.add(twCyl(tx, tz, 0.34, Y + 0.64, 0.06, 20, S.wood, 0.34));
  zone.add(twCyl(tx, tz, 0.30, Y + 0.70, 0.02, 20, S.frame, 0.30));
  zone.add(twCyl(tx, tz, 0.05, Y + 0.76, 0.10, 8, M.glass, 0.05));        // 작은 유리 화분
  zone.add(twCyl(tx - 0.8, tz + 0.05, 0.26, Y + 0.02, 0.42, 14, S.cream2, 0.27));   // 낮은 의자
  zone.add(twCyl(tx - 0.8, tz + 0.05, 0.28, Y + 0.44, 0.05, 14, S.cream, 0.28));
  state.colliders.push({ type: 'circle', x: tx, z: tz, r: 0.42, level: 120 });
  state.colliders.push({ type: 'circle', x: tx - 0.8, z: tz + 0.05, r: 0.36, level: 120 });

  /* ④ 안내 푯말 — 존 동쪽 끝, 서쪽에서 걸어오는 사람을 본다 */
  var signX = -31.6, signZ = BEDZ + 1.35;
  var plate = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.02),
    new THREE.MeshBasicMaterial({
      map: twTextTexture([
        { text: '🌊 바다 멍 · 차트 힐링존', size: 92, color: '#fff3cf' },
        { text: '선베드에 누워 1분 쉬면 하루 1회 +10 DKD', size: 46, color: '#e7cd77' }
      ], { W: 1024, H: 420, bg: '#0a1a2a' }),
      toneMapped: false, side: THREE.DoubleSide
    }));
  plate.position.set(signX, Y + 1.62, signZ);
  plate.rotation.y = -0.72;      // 남서쪽(걸어오는 사람)을 향해
  zone.add(plate);
  plate.userData.hit = { kind: 'heal-sign' };
  state.pickable.push(plate);
  zone.add(twBox(0.09, 1.7, 0.09, signX - 0.95, Y + 0.85, signZ + 0.05, S.wood));
  zone.add(twBox(0.09, 1.7, 0.09, signX + 0.95, Y + 0.85, signZ + 0.05, S.wood));
  state.colliders.push({ type: 'box', x: signX, z: signZ + 0.05, hw: 1.05, hd: 0.16, level: 120 });

  /* ⑤ 초록 화분 두 개 - 존 양 끝을 다독인다 */
  [[-42.6, BEDZ + 1.5], [-34.4, BEDZ - 1.35]].forEach(function (p) {
    luxPlant(zone, p[0], p[1], Y, 0.95);
    state.colliders.push({ type: 'circle', x: p[0], z: p[1], r: 0.38, level: 120 });
  });

  /* ⑥ 은은한 따뜻한 조명 한 줄 — 힐링존만 금빛으로 살짝 밝힌다 */
  var he = new THREE.PointLight(0xffe0b0, 0.26, 20, 2);
  he.position.set(-38.9, Y + 2.6, BEDZ + 0.4);
  zone.add(he);

  /* ⑦ 먼 곳에서도 알아보게 — 선베드 위 작은 이름표 */
  var hTag = makeNameTag('🌊 바다 멍 · 차트 힐링존');
  hTag.position.set(-38.9, Y + 2.45, BEDZ + 0.9);
  zone.add(hTag);

  TW.healZone = zone;
  return zone;
}

/* ══════════════════════════════════════════════════════════════
   📺 120F 유튜브 대형 화면 — 방문자가 주소/검색으로 영상을 불러 재생
   (2026-12-06 지시: "촛불이 놓여 있는 긴 탁자 삭제 하고 거기에 유튜브 화면
    불러 올수 있게 대형 화면 설치해")
   · 3D 화면에는 iframe 을 넣을 수 없어(미술관 판넬과 같은 규칙) 화면에는
     유튜브 썸네일 + 제목 + 재생 표시를 그리고, 실제 재생은 누르면 열리는
     창(tw120Modal)의 유튜브 플레이어에서 한다.
   ══════════════════════════════════════════════════════════════ */
var TW_YT = { id: null, title: '', cv: null, ctx: null, tex: null, mesh: null, group: null };

function twYtDrawPoster(im) {
  var T = TW_YT;
  if (!T.ctx) return;
  var cv = T.cv, c = T.ctx, W = cv.width, H = cv.height;
  c.clearRect(0, 0, W, H);
  if (im) {
    // 썸네일을 화면에 꽉 채운다(16:9)
    var s = Math.max(W / im.width, H / im.height);
    var dw = im.width * s, dh = im.height * s;
    c.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
    // 아래쪽에 제목 띠
    var bg = c.createLinearGradient(0, H * 0.5, 0, H);
    bg.addColorStop(0, 'rgba(4,10,18,0)'); bg.addColorStop(1, 'rgba(4,10,18,.94)');
    c.fillStyle = bg; c.fillRect(0, H * 0.45, W, H * 0.55);
    c.beginPath(); c.arc(96, H * 0.82, 42, 0, Math.PI * 2);
    c.fillStyle = 'rgba(226,32,44,.95)'; c.fill();
    c.beginPath(); c.moveTo(82, H * 0.82 - 20); c.lineTo(120, H * 0.82); c.lineTo(82, H * 0.82 + 20);
    c.closePath(); c.fillStyle = '#fff'; c.fill();
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillStyle = '#fff3cf';
    c.font = '900 44px "Pretendard","Apple SD Gothic Neo",sans-serif';
    c.fillText('▶ 유튜브 재생 중', 156, H * 0.78);
    c.fillStyle = 'rgba(226,240,255,.92)';
    c.font = '700 30px "Pretendard","Apple SD Gothic Neo",sans-serif';
    c.fillText((T.title || '유튜브 영상').slice(0, 40), 156, H * 0.89);
  } else {
    var g = c.createLinearGradient(0, 0, W * 0.7, H);
    g.addColorStop(0, '#0f3350'); g.addColorStop(0.45, '#1d6a9c'); g.addColorStop(1, '#08141f');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // 은은한 금장 격자
    c.strokeStyle = 'rgba(201,162,39,.20)'; c.lineWidth = 2;
    for (var x = 0; x <= W; x += W / 12) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (var y = 0; y <= H; y += H / 7) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillStyle = 'rgba(246,227,163,.92)';
    c.font = '900 26px "Pretendard","Apple SD Gothic Neo",sans-serif';
    c.fillText('120F SKY BRIDGE · 독도국제무역.com', 40, 46);
    // 가운데 큰 재생 단추
    c.beginPath(); c.arc(W / 2, H * 0.40, 82, 0, Math.PI * 2);
    c.fillStyle = 'rgba(226,32,44,.95)'; c.fill();
    c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.moveTo(W / 2 - 26, H * 0.40 - 38); c.lineTo(W / 2 + 42, H * 0.40);
    c.lineTo(W / 2 - 26, H * 0.40 + 38); c.closePath(); c.fillStyle = '#fff'; c.fill();
    c.textAlign = 'center';
    c.fillStyle = '#ffffff';
    c.font = '900 58px "Pretendard","Apple SD Gothic Neo",sans-serif';
    c.fillText('유튜브 대형 화면', W / 2, H * 0.66);
    c.fillStyle = 'rgba(226,240,255,.92)';
    c.font = '700 28px "Pretendard","Apple SD Gothic Neo",sans-serif';
    c.fillText('화면을 누르면 유튜브 주소·검색어로 영상을 불러옵니다', W / 2, H * 0.78);
  }
  if (T.tex) T.tex.needsUpdate = true;
}
function twYtSetVideo(id, title) {
  TW_YT.id = String(id || '');
  TW_YT.title = String(title || '유튜브 영상');
  twYtDrawPoster(null);
  if (!TW_YT.id) return;
  var im = new Image();
  im.crossOrigin = 'anonymous';
  im.onload = function () { if (TW_YT.id === String(id)) twYtDrawPoster(im); };
  im.src = 'https://i.ytimg.com/vi/' + TW_YT.id + '/hqdefault.jpg';
}

function buildBridgeScreen(g, R, Y) {
  var M = twLuxMats();
  var SW = 13.8, SH = SW * 9 / 16;         // 13.8m × 7.76m — (?v=69) 벽면을 가득 채우는 초대형 16:9
  var sx = R.x1 - 0.55, sz = (R.z0 + R.z1) / 2;   // 동쪽 끝 유리창가 벽면 — 중앙 동선을 비운다
  var base = 0.55;
  var grp = new THREE.Group();
  grp.name = 'bridge-youtube-screen';
  TW_YT.group = grp;

  // 화면 — 서쪽(-x)을 향해 홀을 바라본다
  var cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 576;
  TW_YT.cv = cv; TW_YT.ctx = cv.getContext('2d');
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = maxAniso;
  TW_YT.tex = tex;
  twYtDrawPoster(null);
  var panel = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  panel.position.set(sx - 0.13, Y + base + SH / 2, sz);
  panel.rotation.y = -Math.PI / 2;
  panel.userData.hit = { kind: 'yt120' };
  state.pickable.push(panel);
  grp.add(panel);
  TW_YT.mesh = panel;

  // 금장 액자 + 월넛 본체 + 받침대
  grp.add(twBox(0.26, SH + 0.5, 0.3, sx, Y + base + SH / 2, sz - SW / 2 - 0.1, M.champagne));
  grp.add(twBox(0.26, SH + 0.5, 0.3, sx, Y + base + SH / 2, sz + SW / 2 + 0.1, M.champagne));
  grp.add(twBox(0.34, 0.24, SW + 0.5, sx, Y + base + SH + 0.22, sz, M.champagne));
  grp.add(twBox(0.34, 0.24, SW + 0.5, sx, Y + base - 0.12, sz, M.brass));
  grp.add(twBox(0.42, SH + 0.7, SW + 0.7, sx + 0.24, Y + base + SH / 2, sz, M.walnut));
  grp.add(twBox(0.7, 0.42, SW + 1.0, sx + 0.1, Y + base - 0.34, sz, M.blackMarble));
  grp.add(twBox(0.72, 0.06, SW + 0.9, sx + 0.1, Y + base - 0.14, sz, M.champagne));
  // 화면 아래 LED 라인 + 푯말
  var led = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, SW - 0.2),
    new THREE.MeshBasicMaterial({ color: 0xffe6bd, toneMapped: false }));
  led.position.set(sx - 0.2, Y + base - 0.03, sz);
  grp.add(led);
  var tag = makeNameTag('📺 유튜브 대형 화면 · 눌러서 영상 불러오기');
  tag.position.set(sx - 0.4, Y + base + SH + 0.55, sz);
  grp.add(tag);

  // 화면 쪽 따뜻한 조명 하나(주변 럭셔리 소품이 죽지 않게)
  var pl = new THREE.PointLight(0xffe2bb, 0.4, 22, 2);
  pl.position.set(sx - 3.2, Y + 4.2, sz);
  grp.add(pl);

  state.colliders.push({ type: 'box', x: sx + 0.1, z: sz, hw: 0.45, hd: SW / 2 + 0.6, level: 120 });
  g.add(grp);
  /* 첫 프레임에 캔버스 텍스처가 비어(검게) 보이는 경우가 있어,
     화면이 뜬 뒤 한 번 더 그려 확실히 올린다(2026-12-06). */
  setTimeout(function () { twYtDrawPoster(null); }, 1500);
  setTimeout(function () { if (TW_YT.tex) TW_YT.tex.needsUpdate = true; }, 3000);
  return grp;
}

/* ══════════════════════════════════════════════════════════════
   200F — 회장님 스카이워크 집무실 + 360° 전망대
   ══════════════════════════════════════════════════════════════ */
function buildSkyOffice200() {
  var scene = state.scene, R = TW.OFFICE, Y = R.y;
  var M = twRoomMats();
  var g = new THREE.Group();
  g.name = 'sky-office-200';
  scene.add(g);
  TW.officeGroup = g;
  var w = R.x1 - R.x0, d = R.z1 - R.z0, cx = 0, cz = (R.z0 + R.z1) / 2;
  var E = TW.OFFICE_EDGE;           // 진짜 바닥·천장 끝(크라운 유리 바로 안쪽)
  var ew = E.x1 - E.x0, ed = E.z1 - E.z0, ecz = (E.z0 + E.z1) / 2;
  var LM = twLuxMats();

  /* 바닥 — 북쪽(집무실)은 검은 대리석 한 겹, 남쪽은 통유리 스카이워크.
     (예전에는 대리석 바닥 위에 검은 대리석 판을 0.004m 차이로 또 깔아 지글거렸고,
      유리판은 바닥과·서로 겹쳤다 — 2026-12-06 지적. 이제 바닥은 한 곳에만 있다.) */
  var glassZ0 = -21;                  // 이 선부터 남쪽이 유리바닥
  /* (?v=70) 대리석 슬래브를 아래로 두꺼게 — 윗면만 바닥면(Y)이고 아랫면은 1.2m 아래.
     다른 바닥 판재와 0.35m 이상 떨어져 713m 높이에서도 깊이 버퍼가 섞이지 않는다. */
  var slab200 = twBox(ew, 1.2, glassZ0 - E.z0, cx, Y - 0.6, (E.z0 + glassZ0) / 2, LM.blackMarble);
  g.add(slab200);
  /* (?v=71) 200F 대리석 바닥도 윗면을 실측해 걷는 높이로 쓴다 */
  g.updateMatrixWorld(true);
  TW.Y200_WALK = Math.round(new THREE.Box3().setFromObject(slab200).max.y * 1000) / 1000;
  // 유리바닥 — 폭 3등분 판을 빈틈없이 이어 붙인다(겹침 0 · 윗면 Y-0.09 — 대리석과 0.09m 띄워
  // 713m 고도에서 폰 깊이 버퍼가 두 면을 섞어 지글거리지 않게 한다 · 2026-12-06 ?v=69)
  for (var gi2 = 0; gi2 < 3; gi2++) {
    var px0 = E.x0 + gi2 * (ew / 3), pw = ew / 3;
    g.add(twBox(pw - 0.02, 0.06, E.z1 - glassZ0, px0 + pw / 2, Y - 0.12, (glassZ0 + E.z1) / 2, M.glassFloor));
  }
  // 금장 격자 — 유리 윗면보다 0.15m 위에 얹어 겹치지 않게
  for (var gx = E.x0; gx <= E.x1 + 0.01; gx += ew / 3) {
    g.add(twBox(0.14, 0.08, E.z1 - glassZ0, gx, Y + 0.06, (glassZ0 + E.z1) / 2, M.gold));
  }
  g.add(twBox(ew, 0.08, 0.16, cx, Y + 0.06, glassZ0, M.gold));
  g.add(twBox(ew, 0.08, 0.16, cx, Y + 0.06, E.z1 - 0.08, M.gold));
  var skyTag = makeNameTag('🪟 스카이워크 — 발밑으로 구름과 동해 700m');
  skyTag.position.set(0, Y + 1.55, glassZ0 + 1.6);
  g.add(skyTag);

  /* 천장 — 짙은 월넛 마감 + 금장 들보 + 조명 */
  var ceilMat2 = new THREE.MeshStandardMaterial({
    map: twMarbleTexture('#241a12', 'rgba(150,120,80,.35)', 1.7), roughness: 0.55, metalness: 0.18
  });
  ceilMat2.map.repeat.set(5, 3);
  ceilMat2.color.convertSRGBToLinear();
  g.add(twBox(ew, 0.26, ed, cx, Y + R.h - 0.13, ecz, ceilMat2));
  for (var lx2 = E.x0 + 4; lx2 < E.x1; lx2 += 8) {
    g.add(twBox(0.26, 0.18, ed - 0.6, lx2, Y + R.h - 0.28, ecz, M.goldDark));
  }
  g.add(twBox(ew - 2, 0.09, 0.3, cx, Y + R.h - 0.24, ecz, M.lamp));

  /* 집무 데스크 — 북쪽 벽 앞, 남쪽(스카이워크)을 바라본다 */
  var dz = R.z0 + 4.2;   // (?v=70) 의장 뒤로 카메라가 물러날 자리를 남긴다(회사 판넬에 닿지 않게)
  g.add(twBox(7.0, 0.14, 2.0, 0, Y + 1.12, dz, M.marble2));
  g.add(twBox(7.1, 0.06, 2.1, 0, Y + 1.20, dz, M.gold));
  g.add(twBox(6.6, 0.98, 0.16, 0, Y + 0.57, dz + 0.98, M.walnut));
  [-3.2, 3.2].forEach(function (sx) {
    g.add(twBox(0.28, 1.1, 1.9, sx, Y + 0.55, dz, M.walnut));
  });
  // 데스크 위 — (?v=70) 큰 모니터는 가죽 의자에 앉으면 정면을 막아 걷어낸다.
  // 모니터·노트북은 luxOffice 가 책상 좌우 구석에 아담하게 놓는다. 가운데는 전망이 트이게 비운다.
  g.add(twCyl(1.2, dz - 0.15, 0.42, Y + 1.18, 0.05, 28, M.gold, 0.42));
  g.add(twCyl(1.2, dz - 0.15, 0.30, Y + 1.23, 0.02, 28, M.marble, 0.30));
  var needle = twBox(0.5, 0.03, 0.05, 1.2, Y + 1.26, dz - 0.15, M.goldDark);
  g.add(needle);
  var plateTag = makeNameTag('👑 회장님 집무 데스크');
  plateTag.position.set(-3.9, Y + 2.35, dz + 0.4);
  g.add(plateTag);
  state.colliders.push({ type: 'box', x: 0, z: dz, hw: 3.6, hd: 1.1, level: 200 });

  // 의장 — (2026-12-06 ?v=69 지시: "의자 2개 삭제 → 멋진 회전의자 1개로") 간단한 의자·방문객 의자는 걷어 내고
  // 아래 가죽 임원용 회전의자(5발 바퀴·금장 팔걸이) 한 대만 남긴다. (자리 겹침 방지)

  /* 황금 지구본 — 서쪽, 360° 전망대 쪽 */
  var gx2 = -10.6, gz2 = -22.5;
  g.add(twCyl(gx2, gz2, 0.11, Y, 1.0, 10, M.gold, 0.09));
  g.add(twCyl(gx2, gz2, 0.5, Y, 0.09, 24, M.goldDark, 0.5));
  var globe = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 16), new THREE.MeshStandardMaterial({
    color: 0x1d6fa8, roughness: 0.35, metalness: 0.55, emissive: 0x0a3350, emissiveIntensity: 0.4
  }));
  globe.position.set(gx2, Y + 1.62, gz2);
  g.add(globe);
  var wire = new THREE.Mesh(new THREE.SphereGeometry(0.64, 18, 10), new THREE.MeshBasicMaterial({
    color: 0xd9b551, wireframe: true, transparent: true, opacity: 0.55
  }));
  wire.position.copy(globe.position);
  g.add(wire);
  g.add(twCyl(gx2, gz2, 0.68, Y + 1.62, 0.08, 24, M.gold, 0.68));
  TW.globe = globe;
  var globeTag = makeNameTag('🌏 황금 지구본');
  globeTag.position.set(gx2, Y + 2.55, gz2);
  g.add(globeTag);
  state.colliders.push({ type: 'circle', x: gx2, z: gz2, r: 0.6, level: 200 });

  /* 회사 로고 패널 — 데스크 뒤 통유리 쪽으로 더 물려 의장에 걸리지 않게 */
  var logoW = 6.4, logoH = 1.9;
  var logo = new THREE.Mesh(new THREE.PlaneGeometry(logoW, logoH),
    new THREE.MeshBasicMaterial({
      map: twTextTexture([
        { text: '독도국제무역.com', size: 108, color: '#fff2cc' },
        { text: 'DOKDO INTERNATIONAL TRADE · 200F', size: 40, color: '#e7cd77' }
      ], { W: 1280, H: 380, bg: '#08111d' }),
      toneMapped: false
    }));
  logo.position.set(0, Y + 2.9, E.z0 + 0.16);
  g.add(logo);
  g.add(twBox(logoW + 0.4, 0.1, 0.1, 0, Y + 3.9, E.z0 + 0.2, M.gold));
  g.add(twBox(logoW + 0.4, 0.1, 0.1, 0, Y + 1.9, E.z0 + 0.2, M.gold));

  /* 360° 전망대 — 남쪽 스카이워크 가장자리 금장 난간(유리) */
  g.add(twBox(ew - 0.6, 0.1, 0.14, cx, Y + 1.05, glassZ0 - 0.05, M.gold));
  for (var rxx = E.x0 + 1; rxx < E.x1; rxx += 3) {
    g.add(twBox(0.08, 1.05, 0.08, rxx, Y + 0.52, glassZ0 - 0.05, M.goldDark));
  }
  var obsTag = makeNameTag('🧭 360° 전망대 · 동해 · 독도');
  obsTag.position.set(R.x1 - 3.2, Y + 2.3, glassZ0 + 0.6);
  g.add(obsTag);

  /* 🧭 방위·거리 표지판 — 전망대에서 어느 쪽에 무엇이 얼마나 멀리 있는지 */
  buildSkyCompassSign(g, Y, M);

  /* 망원경 2대 — 남서·남동 모서리 */
  [[-13.2, -20.0], [13.2, -20.0]].forEach(function (t) {
    g.add(twCyl(t[0], t[1], 0.16, Y, 1.3, 10, M.goldDark, 0.13));
    var tube = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.19, 1.5, 14), M.gold);
    tube.position.set(t[0], Y + 1.55, t[1]);
    tube.rotation.x = -0.42;
    g.add(tube);
    state.colliders.push({ type: 'circle', x: t[0], z: t[1], r: 0.4, level: 200 });
  });

  /* 벽·난간 충돌 (level 200) — 크라운 통유리 바로 앞까지 걸어갈 수 있게 넓혔다
     (2026-12-06 지시: "집무실에서 창가에 가까이 갈 수 없어") */
  state.colliders.push({ type: 'box', x: cx, z: E.z0, hw: ew / 2, hd: 0.1, level: 200 });
  /* 🪂 (?v=144) 남쪽 벽은 가운데 3.0m 출입문(x -1.5~1.5)만 비운 두 토막 — 활공장으로 걸어 나간다 */
  state.colliders.push({ type: 'box', x: (E.x0 - 1.5) / 2, z: E.z1, hw: (1.5 + E.x0) / -2, hd: 0.1, level: 200 });
  state.colliders.push({ type: 'box', x: (E.x1 + 1.5) / 2, z: E.z1, hw: (E.x1 - 1.5) / 2, hd: 0.1, level: 200 });
  state.colliders.push({ type: 'box', x: E.x0, z: cz, hw: 0.1, hd: ed / 2, level: 200 });
  state.colliders.push({ type: 'box', x: E.x1, z: cz, hw: 0.1, hd: ed / 2, level: 200 });
  // 유리바닥 난간(넘어가지 않게) — 다만 스카이워크 자체는 걸어 들어간다
  luxOffice(g, R, Y);     // 💎 월넛·검은대리석·가죽 의장·샹들리에 최고급 소품
  return g;
}

/* ══════════════════════════════════════════════════════════════
   🧭 200F 전망대 — 방위·거리 표지판 + 바닥 나침반
   ══════════════════════════════════════════════════════════════ */
var TW_BEARINGS = [
  { deg: 0,   dir: '북',    name: '블라디보스토크', km: '약 654km' },
  { deg: 288, dir: '서북서', name: '울릉도',        km: '약 87km' },
  { deg: 275, dir: '서',    name: '서울',          km: '약 434km' },
  { deg: 227, dir: '남서',  name: '부산',          km: '약 337km' },
  { deg: 104, dir: '동남동', name: '도쿄',          km: '약 713km' },
  { deg: 132, dir: '동남',  name: '오키섬',        km: '약 158km' }
];

function twCompassCanvas() {
  var S = 512, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  var c = cv.getContext('2d'), R = S / 2, rr = R - 8;
  c.clearRect(0, 0, S, S);
  // 바탕 원 — 짙은 남색 유리 + 금장 테
  var bg = c.createRadialGradient(R, R, 10, R, R, rr);
  bg.addColorStop(0, 'rgba(10,26,44,.92)');
  bg.addColorStop(1, 'rgba(6,16,28,.96)');
  c.fillStyle = bg;
  c.beginPath(); c.arc(R, R, rr, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#d9b551'; c.lineWidth = 6;
  c.beginPath(); c.arc(R, R, rr - 3, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(217,181,81,.55)'; c.lineWidth = 2;
  c.beginPath(); c.arc(R, R, rr - 20, 0, Math.PI * 2); c.stroke();
  // 5도 눈금
  for (var d = 0; d < 360; d += 5) {
    var a = (d - 90) * Math.PI / 180;
    var long = (d % 45 === 0);
    var r1 = rr - (long ? 34 : 24), r2 = rr - 14;
    c.strokeStyle = long ? '#f0d68a' : 'rgba(217,181,81,.45)';
    c.lineWidth = long ? 3 : 1.4;
    c.beginPath();
    c.moveTo(R + Math.cos(a) * r1, R + Math.sin(a) * r1);
    c.lineTo(R + Math.cos(a) * r2, R + Math.sin(a) * r2);
    c.stroke();
  }
  // 8방위 별
  for (var k = 0; k < 8; k++) {
    var ang = k * Math.PI / 4 - Math.PI / 2;
    var len = (k % 2 === 0) ? rr * 0.72 : rr * 0.44;
    var wid = (k % 2 === 0) ? 15 : 10;
    c.save(); c.translate(R, R); c.rotate(ang);
    c.fillStyle = (k === 0) ? '#e04a3a' : '#d9b551';
    c.beginPath(); c.moveTo(0, -len); c.lineTo(wid, 0); c.lineTo(0, wid * 1.1); c.lineTo(-wid, 0);
    c.closePath(); c.fill();
    c.restore();
  }
  c.fillStyle = '#f2dfa4'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '900 40px "Pretendard","Apple SD Gothic Neo",sans-serif';
  c.fillText('N', R, 52);
  c.font = '800 26px "Pretendard","Apple SD Gothic Neo",sans-serif';
  c.fillStyle = '#e7cd77';
  c.fillText('동', R + rr * 0.72, R);
  c.fillText('서', R - rr * 0.72, R);
  c.fillText('남', R, R + rr * 0.72);
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = maxAniso;
  return tex;
}

function twBearingBoardCanvas() {
  var W = 900, H = 640, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  var c = cv.getContext('2d');
  // 짙은 남색 판 + 금장 테두리
  var bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0d1f33');
  bg.addColorStop(1, '#07121e');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#d9b551'; c.lineWidth = 8;
  c.strokeRect(4, 4, W - 8, H - 8);
  c.strokeStyle = 'rgba(217,181,81,.35)'; c.lineWidth = 2;
  c.strokeRect(20, 20, W - 40, H - 40);

  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = '#f6e3a3';
  c.font = '900 40px "Pretendard","Apple SD Gothic Neo",sans-serif';
  c.fillText('🧭 방위 · 거리 안내', 46, 58);
  c.fillStyle = '#9fb4cc';
  c.font = '700 22px "Pretendard","Apple SD Gothic Neo",sans-serif';
  c.fillText('동도·서도 트윈 스카이 타워 200F 전망대 · 독도(동도) 기준', 46, 98);
  c.strokeStyle = 'rgba(217,181,81,.5)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(46, 122); c.lineTo(W - 46, 122); c.stroke();

  TW_BEARINGS.forEach(function (b, i) {
    var y = 168 + i * 64;
    // 방위 화살표
    c.save(); c.translate(70, y); c.rotate((b.deg - 90) * Math.PI / 180);
    c.fillStyle = '#e04a3a';
    c.beginPath(); c.moveTo(0, -17); c.lineTo(11, 10); c.lineTo(-11, 10); c.closePath(); c.fill();
    c.restore();
    c.fillStyle = '#e7cd77';
    c.font = '900 28px "Pretendard","Apple SD Gothic Neo",sans-serif';
    c.fillText(b.dir, 104, y);
    c.fillStyle = '#c8d6e6';
    c.font = '800 24px "Pretendard","Apple SD Gothic Neo",sans-serif';
    c.fillText(String(b.deg) + '°', 232, y);
    c.fillStyle = '#f6e3a3';
    c.font = '900 30px "Pretendard","Apple SD Gothic Neo",sans-serif';
    c.fillText(b.name, 340, y);
    c.fillStyle = '#9fe0c0';
    c.font = '800 27px "Pretendard","Apple SD Gothic Neo",sans-serif';
    c.textAlign = 'right';
    c.fillText(b.km, W - 52, y);
    c.textAlign = 'left';
  });

  c.fillStyle = '#8b9db2';
  c.font = '700 20px "Pretendard","Apple SD Gothic Neo",sans-serif';
  c.fillText('거리는 독도(동도)에서 잰 대권거리 근사값 · 방위는 진북 기준', 46, H - 42);
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = maxAniso;
  return tex;
}

function buildSkyCompassSign(g, Y, M) {
  /* ① 바닥 나침반 — 스카이워크 가운데를 밟고 서서 방위를 본다.
     (?v=70) 예전에는 금장 격자 윗면(Y+0.10)과 나침반 판이 정확히 같은 높이라
     713m 높이에서 폰 깊이 버퍼가 두 면을 섞어 바닥에 움직이는 줄무늬가 남았다.
     바닥 장식은 0.22m 이상 띄우고 polygonOffset + depthWrite:false 로 겹침을 없앤다. */
  var rose = new THREE.Mesh(new THREE.CircleGeometry(3.8, 64),
    new THREE.MeshBasicMaterial({ map: twCompassCanvas(), transparent: true, toneMapped: false,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  rose.rotation.x = -Math.PI / 2;
  rose.position.set(0, Y + 0.22, -16.4);
  rose.renderOrder = 2;
  g.add(rose);
  var roseRing = new THREE.Mesh(new THREE.RingGeometry(3.45, 3.62, 64),
    new THREE.MeshBasicMaterial({ color: 0xc9a227, transparent: true, opacity: 0.75, side: THREE.DoubleSide, toneMapped: false,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  roseRing.rotation.x = -Math.PI / 2;
  roseRing.position.set(0, Y + 0.28, -16.4);   // 나침반 판과 0.06m 띄움
  roseRing.renderOrder = 3;
  g.add(roseRing);

  /* ② 방위·거리 안내판 — 남쪽 유리벽 앞에 세워 홀(북쪽)을 향한다.
     천장(4.4m)을 뚫지 않게 크기를 0.8배로 줄였다(2026-12-06 지시) */
  var boardW = 3.66, boardH = 2.61;   // 900:640 비율
  var plane = new THREE.Mesh(new THREE.PlaneGeometry(boardW, boardH),
    new THREE.MeshBasicMaterial({ map: twBearingBoardCanvas(), toneMapped: false }));
  var board = new THREE.Group();
  board.position.set(-8.2, Y, -11.2);
  board.rotation.y = Math.PI;        // 앞면이 홀(-Z)을 향한다
  var boardY0 = 0.72;               // 받침 위에 얹는 높이
  // 기둥 + 금장 액자
  board.add(twBox(boardW + 0.34, boardH + 0.34, 0.16, 0, boardY0 + boardH / 2, 0.06, M.walnut));
  board.add(twBox(boardW + 0.42, 0.09, 0.22, 0, boardY0 + boardH + 0.18, 0.06, M.gold));
  board.add(twBox(boardW + 0.42, 0.09, 0.22, 0, boardY0 - 0.02, 0.06, M.gold));
  [-1, 1].forEach(function (s) {
    board.add(twBox(0.15, boardY0, 0.15, s * (boardW / 2 - 0.2), boardY0 / 2, 0, M.goldDark));
  });
  plane.position.set(0, boardY0 + boardH / 2, 0.15);
  board.add(plane);
  var tag = makeNameTag('🧭 방위 · 거리 안내판');
  tag.position.set(0, boardY0 + boardH + 0.72, 0.1);
  board.add(tag);
  g.add(board);
  state.colliders.push({ type: 'box', x: -8.2, z: -11.2, hw: boardW / 2, hd: 0.3, level: 200 });
  TW.bearingBoard = board;
}

/* ══════════════════════════════════════════════════════════════
   🛗 초고속 엘리베이터 — 1F·2F·120F·200F 이동 패드
   ══════════════════════════════════════════════════════════════ */
function twLiftPad(spec) {
  var g = new THREE.Group();
  var y = towerFloorY(spec.floor);
  g.position.set(spec.x, y, spec.z);
  g.rotation.y = spec.ry || 0;
  state.scene.add(g);

  var M = twRoomMats();
  var gold = M.gold, dark = M.dark;
  var W = 2.5, H = 3.3;

  // 문틀
  g.add(twBox(W + 0.5, 0.24, 0.34, 0, H + 0.12, 0, gold));
  g.add(twBox(0.26, H, 0.34, -(W / 2 + 0.12), H / 2, 0, gold));
  g.add(twBox(0.26, H, 0.34, (W / 2 + 0.12), H / 2, 0, gold));
  g.add(twBox(W + 0.5, 0.12, 0.34, 0, 0.06, 0, gold));

  /* 💎 최고급 마감 — 대리석 기둥 · 샴페인 골드 · 간접 LED 코브 (2026-12-05 지시) */
  var L = twLuxMats();
  [-1, 1].forEach(function (s) {
    var px = s * (W / 2 + 0.46);
    g.add(twBox(0.56, H + 0.5, 0.62, px, (H + 0.5) / 2, 0.04, L.ivory));      // 대리석 기둥
    g.add(twBox(0.66, 0.14, 0.72, px, H + 0.56, 0.04, L.champagne));          // 기둥 머리
    g.add(twBox(0.66, 0.12, 0.72, px, 0.06, 0.04, L.brass));                  // 기둥 밑동
    var fl = twCyl(px, 0.04, 0.26, H + 0.62, 0.16, 10, L.brass, 0.2);          // 위층 조명
    g.add(fl);
    var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), L.glow);
    bulb.position.set(px, H + 0.66, 0.04);
    g.add(bulb);
  });
  // 문틀 안쪽 간접 LED 라인 4줄
  luxLed(g, W + 0.34, 0.035, 0, H + 0.02, 0.19, 0xfff0d0);
  luxLed(g, W + 0.34, 0.035, 0, 0.19, 0.19, 0xffe6bd);
  [-1, 1].forEach(function (s) {
    var v = new THREE.Mesh(new THREE.BoxGeometry(0.035, H - 0.3, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xffe9c4, toneMapped: false }));
    v.position.set(s * (W / 2 + 0.02), H / 2 + 0.08, 0.19);
    g.add(v);
  });
  // 검은 대리석 문턱 + 금장 라인
  g.add(twBox(W + 0.6, 0.05, 0.66, 0, 0.025, 0.36, L.blackMarble));
  g.add(twBox(W + 0.7, 0.02, 0.06, 0, 0.055, 0.68, L.champagne));
  // 문짝(금장 유리 두 짝)
  var doorMat = new THREE.MeshStandardMaterial({ color: 0x1a2b3d, roughness: 0.18, metalness: 0.7,
    emissive: 0x0b1c2c, emissiveIntensity: 0.5 });
  doorMat.color.convertSRGBToLinear(); doorMat.emissive.convertSRGBToLinear();
  var dL = twBox(W / 2 - 0.06, H - 0.2, 0.12, -(W / 4), (H - 0.2) / 2 + 0.1, 0.02, doorMat);
  var dR = twBox(W / 2 - 0.06, H - 0.2, 0.12, (W / 4), (H - 0.2) / 2 + 0.1, 0.02, doorMat);
  dL.userData.hit = { kind: 'elevator' };
  dR.userData.hit = { kind: 'elevator' };
  g.add(dL, dR);
  state.pickable.push(dL, dR);
  // 문 사이 금장 이음선
  g.add(twBox(0.05, H - 0.2, 0.14, 0, (H - 0.2) / 2 + 0.1, 0.05, gold));

  // 층 표시등 — 지금 층이 밝게
  var disp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.56),
    new THREE.MeshBasicMaterial({
      map: twTextTexture([
        { text: towerFace(spec.floor), size: 92, color: '#ffe9b0' },
        { text: '1·2·3·27·108·120·200F', size: 40, color: '#d8c08a' }
      ], { W: 640, H: 250, bg: '#07121e' }),
      toneMapped: false
    }));
  disp.position.set(0, H + 0.68, 0.09);
  g.add(disp);

  // 호출 패드 — 바닥 앞 금빛 원 + 발광 단추
  var pad = new THREE.Mesh(new THREE.CircleGeometry(0.62, 28),
    new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: 0.38, toneMapped: false }));
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, 0.03, 1.4);
  g.add(pad);
  var ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.74, 32),
    new THREE.MeshBasicMaterial({ color: 0xc9a227, transparent: true, opacity: 0.9, toneMapped: false, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.04, 1.4);
  g.add(ring);
  var btn = twCyl(1.72, 0.05, 0.13, 1.1, 0.1, 14, gold, 0.13);
  g.add(btn);
  var btnL = new THREE.Mesh(new THREE.CircleGeometry(0.085, 16),
    new THREE.MeshBasicMaterial({ color: 0xffefc0, toneMapped: false }));
  btnL.position.set(1.72, 1.16, 0.16);
  g.add(btnL);
  btnL.userData.hit = { kind: 'elevator' };
  state.pickable.push(btnL);

  // 푯말
  var tag = makeNameTag('🛗 초고속 엘리베이터');
  tag.position.set(0, H - 0.55, 0.35);
  g.add(tag);

  // 문틀 충돌(문은 벽 안쪽이므로 얇게)
  // 문틀 충돌 — 문이 향한 축에 맞춰 폭·깊이를 바꾼다(동/서향 문은 z 로 길게)
  var faceX = Math.abs(Math.sin(spec.ry || 0)) > 0.5;
  state.colliders.push({ type: 'box', x: spec.x + Math.sin(spec.ry || 0) * 0.1,
    z: spec.z + Math.cos(spec.ry || 0) * 0.1,
    hw: faceX ? 0.3 : 1.5, hd: faceX ? 1.5 : 0.3, level: spec.floor });

  TW.pads[spec.floor] = { x: spec.x, z: spec.z, floor: spec.floor, group: g, ring: ring, pad: pad };
  return g;
}

function buildLiftPads() {
  twLiftPad({ floor: 1, x: -10.4, z: -10.42, ry: 0 });              // 중앙홀 북서쪽 벽(입구에서 정면으로 보이는 자리)
  twLiftPad({ floor: 2, x: -7.68, z: 4.4, ry: Math.PI / 2 });        // 2층 회의실 서쪽 유리벽 앞
  twLiftPad({ floor: 3, x: 0, z: 9.62, ry: Math.PI });               // (?v=76) 3F 연구실 남쪽 벽 — 중앙 통로 입구
  twLiftPad({ floor: 27, x: 0, z: 11.62, ry: Math.PI });             // (?v=81) 27F 매매일지 기록관 남쪽 벽
  twLiftPad({ floor: 108, x: 0, z: 21.62, ry: Math.PI });            // (?v=94) 108F 마음 수련원 남쪽 벽
  twLiftPad({ floor: 120, x: -44.2, z: TW.MAIN_CZ, ry: Math.PI / 2 }); // 브릿지 서쪽 끝
  twLiftPad({ floor: 200, x: 15.4, z: -25.0, ry: -Math.PI / 2 });      // 집무실 동쪽 벽
  twSyncLiftPads(state.floor || 1);
}

/* 🛗 (?v=166) 엘리베이터 패드 표시 — 자기 층이 화면에 그려질 때만 보인다.
   ㉗F·108F 패드는 두 날개 타워 사이 허공에 문틀·층 표시등만 남아, 밖(연락선·해변 데크)에서
   보면 하늘에 뜬 액자 2개로 보였다(회장님 제보 16966 "건물 사이 위 1개 아래 1개 액자 같은개").
   3F·27F·108F 안쪽(labGroup·journalGroup·healGroup)은 그 층에 있을 때만 켜지므로 패드도 같은 조건,
   120F·200F 패드는 브릿지·집무실(tower)과 같은 조건으로 맞춘다. 1F·2F 패드는 그대로 보인다. */
function twSyncLiftPads(f) {
  var tower = (f === 120 || f === 200);
  var vis = { 3: (f === 3), 27: (f === 27), 108: (f === 108), 120: tower, 200: tower };
  for (var k in vis) {
    var pd = TW.pads[k];
    if (pd && pd.group) pd.group.visible = vis[k];
  }
}

/* ══════════════════════════════════════════════════════════════
   🛗 층 선택 창 · 초고속 카운트업 연출
   ══════════════════════════════════════════════════════════════ */
var TW_LIFT_FLOORS = [
  { n: 1, emoji: '🏛️', name: '1F 전시관 · 복합문화공간',
    desc: '중앙홀 · 6개 전시실 · 영화관 · 노래방 · 오락실 · 미술관' },
  { n: 2, emoji: '🌊', name: '2F 오션뷰 회의실',
    desc: '독도가 보이는 통유리 회의실 · 회장님 전용' },
  /* 💼 (?v=122) 경리과 — 회의실 동쪽에 이어 붙인 사무실(층은 그대로 2층).
     단추 한 번으로 경리과 문턱에 바로 서게 해서, 폰에서 찾기 어려운 문제를 없앤다. */
  { n: 2, emoji: '💼', name: '2F 경리과 · 본사 장부', acct: true,
    desc: '실시간 경리 현황판 · 세리 과장 · 경리 장부(회장님 전용)' },
  { n: 3, emoji: '🔬', name: '3F 변곡 연구실 · 회장님 전용',
    desc: '매일 가격 추적 · 변곡 판정 근거 · 1주/1개월/3개월 추세 · 18개 연구대' },
  /* 🏛️ (?v=198) 국내상품관 3F 「주식 변곡 연구실」 — 본관 3F 와 다른 별도 3D 씬(오버레이).
     회장님 질문: "국내상품 3층 연구소는 어떻게 가지?" — 어디서든 공용 엘리베이터에서 한 번에.
     기존 labLocked()/labRequireAdmin() PIN 게이트를 그대로 거친다(평문 PIN 하드코딩 0). */
  { n: 3, emoji: '🏛️', name: '국내상품관 3F (주식 변곡 연구실)', stock3f: true,
    desc: '국내상품관 3층 · 주식 변곡 연구실 · 회장님 전용' },
  { n: 27, emoji: '📜', name: '27F 2027 매매일지 기록관',
    desc: '2027년 매매 승패 기록 · 연간 성적표·승률(표본·기간 함께 표기) · 방문객 공개 관람 · 정보 제공용' },
  { n: 108, emoji: '🕊️', name: '108F 독도 마음 수련원',
    desc: '불교 하늘 암자 · 교회 예배당 · 바닷가 성당 · 별빛 자연 명상실' },
  { n: 120, emoji: '🌉', name: '120F 스카이 브릿지 카페',
    desc: '두 타워를 잇는 통유리 전망 카페 · 유리 바닥' },
  { n: 200, emoji: '👑', name: '200F 회장님 스카이워크 집무실',
    desc: '360° 전망대 · 통유리 스카이워크 · 황금 지구본' },
  /* 🪂 (?v=144) 200F 꼭대기 활공장 — 엘리베이터에서 바로 이륙 패드 앞으로 */
  { n: 200, emoji: '🪂', name: '200F 패러글라이드 활공장', launch: true,
    desc: '해발 718m 도약대 · 1층 해변 데크까지 약 70초 활강' }
];
var TW_LIFT = { riding: false, door: null };

function twLiftRenderList() {
  var box = $('twl-list');
  if (!box) return;
  box.innerHTML = '';
  TW_LIFT_FLOORS.forEach(function (f) {
    var here = (state.floor === f.n);
    /* 🪂 활공장은 200F 안의 야외 데크 — 활공장에 서 있을 때만 '지금 층' */
    if (f.launch && typeof pgOnLaunchDeck === 'function' && state.avatar) here = pgOnLaunchDeck(state.avatar.position);
    if (f.n === 200 && !f.launch && state.avatar && typeof pgOnLaunchDeck === 'function' && pgOnLaunchDeck(state.avatar.position)) here = false;
    /* 💼 경리과는 2층 안의 다른 방 — 경리과 안에 서 있을 때만 '지금 층' */
    if (f.acct && typeof acctInRoom === 'function' && state.avatar) {
      here = (state.floor === 2) && acctInRoom(state.avatar.position.x, state.avatar.position.z);
    }
    /* 🏛️ (?v=198) 국내상품관 3F 는 별도 3D 씬(오버레이) — 열려 있으면 엘리베이터 자체가 숨겨지므로 '지금 층' 아님 */
    if (f.stock3f) here = false;
    /* 🔒 (?v=123) 2F 본사(회의실·경리과)와 3F 변곡 연구실(본관·국내상품관)은 회장님 전용 — 목록에도 자물쇠로 알린다 */
    var locked = ((f.n === 2 || f.n === 3 || f.stock3f) && typeof labLocked === 'function' && labLocked());
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'twl-item' + (here ? ' on' : '') + (locked ? ' locked' : '');
    b.setAttribute('data-floor', String(f.n) + (f.acct ? 'acct' : (f.stock3f ? 'stock' : '')));
    b.innerHTML =
      '<span class="twl-emoji">' + f.emoji + '</span>' +
      '<span class="twl-txt"><b>' + f.name + (locked ? ' 🔒' : '') + '</b><i>' +
        (locked ? '회장님 전용 · 관리자 PIN이 필요합니다' : f.desc) + '</i></span>' +
      '<span class="twl-go">' + (here ? '지금 층' : (locked ? '🔒 PIN' : '이동')) + '</span>';
    b.addEventListener('click', function () {
      /* 🏛️ (?v=198) 국내상품관 3F 주식 변곡 연구실 — PIN 게이트(labLocked/labRequireAdmin)를 거쳐 오버레이 씬을 연다 */
      if (f.stock3f) {
        closeTowerLift();
        var goStock3F = function () { try { twOpenStock3F(); } catch (eS3) { try { toast('⚠️ 국내상품관 3F 를 열지 못했습니다', 2800); } catch (eS4) {} } };
        if (typeof labLocked === 'function' && labLocked()) {
          if (typeof labRequireAdmin === 'function') labRequireAdmin('국내상품관 3F 주식 변곡 연구실', goStock3F);
          return;
        }
        goStock3F();
        return;
      }
      if (here) {
        closeTowerLift();
        /* 💼 경리과 안에 있으면 문턱 자리로 한 번 더 맞춰 준다(시점 초기화) */
        if (f.acct && typeof acctHomeSpawn === 'function') {
          var sp0 = acctHomeSpawn();
          teleport({ x: sp0.x, z: sp0.z, yaw: sp0.yaw, pitch: sp0.pitch, floor: 2 });
        }
        return;
      }
      /* 🔒 (?v=123) 2F·3F 는 회장님 전용 — 인증된 기기만 바로 올라가고,
         잠겨 있으면 PIN 한 번을 받은 뒤 방금 고른 층/방으로 올려 보낸다. */
      if (locked) {
        closeTowerLift();
        var lw = (f.n === 2) ? (f.acct ? '2F 경리과' : '2F 회의실') : '3F 변곡 연구실';
        if (typeof labRequireAdmin === 'function') {
          labRequireAdmin(lw, function () {
            if (f.acct && typeof acctHomeSpawn === 'function') towerRide(2, acctHomeSpawn(), '2F 경리과');
            else towerRide(f.n);
          });
        }
        return;
      }
      /* (?v=70) 사용자 터치 안에서 동기적으로 120F 유튜브 재생을 건다(모바일 자동재생 정책) */
      if (f.n === 120) { try { tw120StartAudio(); } catch (e) {} }
      if (f.launch && typeof PG !== 'undefined') { towerRide(200, { x: PG.jumpSpawn.x, z: PG.jumpSpawn.z, yaw: PG.jumpSpawn.yaw, pitch: PG.jumpSpawn.pitch }, '200F 패러글라이딩 활공장'); return; }
      if (f.acct && typeof acctHomeSpawn === 'function') towerRide(2, acctHomeSpawn(), '2F 경리과');
      else towerRide(f.n);
    });
    box.appendChild(b);
  });
  var now = $('twl-now');
  if (now) now.textContent = towerFace(state.floor) + ' · ' + towerName(state.floor);
}

/* 🏛️ (?v=198) 공용 초고속 엘리베이터 → 국내상품관 3F 「주식 변곡 연구실」
   · 국내상품관 청크(js/stock_hall.js)를 보장 로드하고 지도 빌드가 끝나면 오버레이 씬을 연다.
   · 오버레이 뒤 본관 씬은 국내상품관 1F 중앙홀로 맞춰 둔다 — 문/버튼으로 나가면 국내상품관 1층에 선다.
   · 본관 3F 에서 눌러도 안전: 오버레이를 연 뒤 setFloor(1) → 국내상품관 1F 좌표로 이동. */
function twOpenStock3F() {
  var land = function () {
    var opened = false;
    try {
      if (window.SH_API && window.SH_API.lab && window.SH_API.lab.open) opened = !!window.SH_API.lab.open();
    } catch (eOp) { opened = false; }
    if (!opened) { try { toast('⚠️ 국내상품관 3F 를 열지 못했습니다 — 잠시 후 다시 시도해 주세요', 3200); } catch (eT) {} return; }
    try {
      /* 오버레이가 화면을 맡은 뒤, 뒤쪽 본관 씬을 국내상품관 1F 중앙홀로 옮긴다 */
      if (state.floor !== 1) { if (setFloor(1) === false) return; }
      teleport({ x: -63.0, z: -40.0, yaw: -Math.PI / 2, pitch: 0.06, floor: 1 });
      state.activeTicker = null;
      try { if (typeof setActiveZone === 'function') setActiveZone(null); } catch (eAz) {}
    } catch (eMv) {}
  };
  var waitBuilt = function (tries) {
    var built = false;
    try { built = !!(window.SH_API && window.SH_API.info && window.SH_API.info().built); } catch (eBi) {}
    if (built) { land(); return; }
    if (tries > 120) { try { toast('⚠️ 국내상품관을 불러오지 못했습니다 — 잠시 후 다시 시도해 주세요', 3200); } catch (eT2) {} return; }
    setTimeout(function () { waitBuilt(tries + 1); }, 100);
  };
  var p = null;
  try { if (typeof lazyEnsure === 'function') p = lazyEnsure('stock_hall', function () { waitBuilt(0); }); else waitBuilt(0); } catch (eLs) { waitBuilt(0); }
  if (p && p.then) p.then(function (ok) {
    if (ok === false) { try { toast('⚠️ 국내상품관을 불러오지 못했습니다 — 잠시 후 다시 시도해 주세요', 3200); } catch (eT3) {} }
  });
}

function openTowerLift() {
  if (TW_LIFT.riding) return;
  twLiftRenderList();
  $('twl-body').classList.remove('hidden');
  $('twl-ride').classList.add('hidden');
  $('towerLift').classList.remove('hidden');
  document.body.classList.add('modal-open');
  state.modalOpenedAt = performance.now();
}

function closeTowerLift() {
  if (TW_LIFT.riding) return;
  $('towerLift').classList.add('hidden');
  document.body.classList.remove('modal-open');
}

/* 1F에서 200F까지 — 1.6초 카운트업으로 '초고속'을 보여 준다
   · spawn: 도착해서 설 자리를 따로 준다(2F 경리과처럼 같은 층 안의 다른 방으로 갈 때)
   · label: 토스트에 쓸 도착지 이름 */
function towerRide(to, spawn, label) {
  if (TW_LIFT.riding) return;
  if (!(to === 1 || to === 2 || to === 3 || to === 27 || to === 108 || to === 120 || to === 200)) return;
  /* 🔒 (?v=123) 2F 본사·3F 연구실은 회장님 전용 — 잠긴 기기는 엘리베이터가 움직이지 않는다.
     PIN을 통과하면 방금 고른 층으로 그대로 올라간다. */
  if ((to === 2 || to === 3) && typeof labLocked === 'function' && labLocked()) {
    var lw = (to === 2) ? (/경리과/.test(String(label || '')) ? '2F 경리과' : '2F 회의실') : '3F 변곡 연구실';
    if (typeof labRequireAdmin === 'function') {
      labRequireAdmin(lw, function () { towerRide(to, spawn, label); });
    }
    return;
  }
  /* ⚠️ (?v=149) 1단계-B — 도착(1.2~2.5초) 전에 그 층 모듈을 미리 받아 둔다(accounting·lab·journal27·healing108·paraglide) */
  if (window.__lazyPreloadFloor) { try { window.__lazyPreloadFloor(to); } catch (eLzP) {} }
  TW_LIFT.riding = true;
  var fromN = (state.floor === 2) ? 2 : (state.floor === 3 ? 3 : (state.floor === 27 ? 27 :
    (state.floor === 108 ? 108 : (state.floor === 120 ? 120 : (state.floor === 200 ? 200 : 1)))));
  var fromLabel = fromN;
  $('twl-body').classList.add('hidden');
  $('twl-ride').classList.remove('hidden');
  $('twl-status').textContent = (to > fromN ? '▲ 상승 중' : (to < fromN ? '▼ 하강 중' : '도착')) + ' · 초고속 엘리베이터';
  var bar = $('twl-bar');
  var odo = $('twl-odo');
  var t0 = performance.now();
  var dur = (to === 200) ? 2500 : (to === 120 ? 1800 : (to === 108 ? 2100 : 1200));   // 108F 2.1초
  if (fromN === to) dur = 420;
  var done = false, waiting = false, waitTimer = null;
  function arrive() {
    // 도착 — 층 전환 + 그 층 엘리베이터 앞으로
    $('towerLift').classList.add('hidden');
    $('twl-body').classList.remove('hidden');
    $('twl-ride').classList.add('hidden');
    document.body.classList.remove('modal-open');
    TW_LIFT.riding = false;
    if (setFloor(to) === false) return;      // (?v=123) 잠긴 층(2F·3F)이면 내리지 않는다
    var sp = spawn || towerSpawn(to);
    teleport({ x: sp.x, z: sp.z, yaw: sp.yaw, pitch: sp.pitch, floor: to });
    toast('🛗 ' + (label || (towerFace(to) + ' ' + towerName(to).replace(/^\d+F\s*/, ''))) + ' 도착', 2800);
    /* 📺 (?v=70) 120F 에 도착하면 유튜브가 실제로 재생된다 — 숨기지 않은 작은 플레이어에서
       무음으로 먼저 재생을 보장하고 소리는 바로 unMute 시도(터치 제스처 안에서 시작됨).
       다른 층으로 내려가면 정지한다. */
    if (to === 120) {
      setTimeout(function () { try { tw120StartAudio(); } catch (e) {} }, 300);
    } else {
      try { tw120StopAudio(); } catch (e) {}
      if (typeof tw120Close === 'function' && !$('tw120Modal').classList.contains('hidden')) {
        tw120Close();        // 다른 층으로 내려가면 소리도 정지
      }
    }
  }
  function failFloorLoad() {
    if (done) return;
    done = true; waiting = false;
    if (waitTimer) { clearTimeout(waitTimer); waitTimer = null; }
    $('towerLift').classList.add('hidden');
    $('twl-body').classList.remove('hidden');
    $('twl-ride').classList.add('hidden');
    document.body.classList.remove('modal-open');
    TW_LIFT.riding = false;
    toast('⚠️ ' + towerFace(to) + ' ' + String(towerName(to)).replace(/^\d+F\s*/, '') + '을 불러오지 못했습니다 — 잠시 후 다시 시도해 주세요', 3600);
  }
  function finish() {
    if (done) return;
    /* ⚠️ (?v=198) 3F 변곡 연구실(·27F·108F)은 방 본체가 지연 청크다.
       청크가 준비되기 전에 내리면 바닥·벽·전광판 없이 엘리베이터만 허공에 뜬다(회장님 실기기 제보).
       → 도착을 잠시 미루고 '준비 중' 표시, 청크가 준비되면 내린다. 실패하면 제자리(원래 층)에 남는다. */
    if (!waiting && window.__lazyFloorReady && !window.__lazyFloorReady(to)) {
      waiting = true;
      $('twl-status').textContent = '⏳ ' + towerFace(to) + ' 준비 중…';
      var settle = function (ok) {
        if (done) return;
        if (waitTimer) { clearTimeout(waitTimer); waitTimer = null; }
        if (ok && (!window.__lazyFloorReady || window.__lazyFloorReady(to))) { done = true; arrive(); }
        else failFloorLoad();
      };
      var ep = null;
      try { ep = window.__lazyEnsureFloor ? window.__lazyEnsureFloor(to) : Promise.resolve(false); } catch (eEp) { ep = null; }
      if (ep && ep.then) ep.then(settle).catch(function () { settle(false); }); else settle(false);
      try { waitTimer = setTimeout(function () { if (!done) settle(false); }, 20000); } catch (eWt) {}
      return;
    }
    if (waiting) return;       // 준비 중 — settle 이 도착을 마무리한다
    done = true;
    arrive();
  }
  function step() {
    var k = Math.min(1, (performance.now() - t0) / dur);
    var e = 1 - Math.pow(1 - k, 2.4);
    var n = Math.round(fromLabel + (to - fromLabel) * e);
    odo.textContent = n + 'F';
    bar.style.height = Math.round(e * 100) + '%';
    if (k < 1) { requestAnimationFrame(step); return; }
    finish();
  }
  requestAnimationFrame(step);
  // 화면이 백그라운드라 rAF 가 멈춰도 카운트업 시간이 지나면 반드시 도착한다
  setTimeout(finish, dur + 700);
}

/* ══════════════════════════════════════════════════════════════
   매 프레임 — 등대 깜빡임 · 구름 이동 · 포말 · 엘리베이터 근접
   ══════════════════════════════════════════════════════════════ */
function updateTower(dt) {
  var t = state.elapsed;
  if (TW.beacon) {
    var p = 0.55 + 0.45 * Math.pow(Math.max(0, Math.sin(t * 1.6)), 2);
    TW.beacon.material.color.setRGB(1, 0.92 + 0.08 * p, 0.75 + 0.25 * p);
    if (TW.halo) {
      TW.halo.material.opacity = 0.35 + 0.5 * p;
      var s = 34 + 16 * p;
      TW.halo.scale.set(s, s, 1);
    }
  }
  if (TW.clouds && TW.clouds.visible) {
    for (var i = 0; i < TW.clouds.children.length; i++) {
      var c = TW.clouds.children[i];
      c.userData.az += c.userData.sp * dt * 0.35;
      c.position.set(Math.sin(c.userData.az) * c.userData.dist, c.position.y,
        TW.MAIN_CZ - Math.cos(c.userData.az) * c.userData.dist);
    }
  }
  if (TW.foam && (state.floor === 2 || twIsTower(state.floor))) {
    for (var f = 0; f < TW.foam.length; f++) {
      TW.foam[f].material.opacity = 0.22 + 0.16 * Math.sin(t * 0.9 + f);
    }
  }
  if (TW.globe) TW.globe.rotation.y += dt * 0.12;

  /* 🐦 (?v=70) 야외 데크 갈매기 — 나는 7마리 선회·날갯짓, 앉은 2마리 두리번·숨쉬기 */
  updateDeckGulls(dt);

  /* 🕊️ (?v=94) 108F 마음 수련원 — 염주·촛불·별빛·숨결 */
  if (typeof h108Update === 'function') h108Update(dt);

  /* 🌾 (?v=71) 해변 농장 — 작물이 바람에 살랑이고 수확 표시가 떠오른다
     ⚡ (?v=179) 해변 데크 구역일 때만 */
  if (POWER.beachDeck.active && typeof updateFarm === 'function') updateFarm(dt);

  /* 📺 (?v=70) 120F 유튜브 — 재생 중이면 [🔊 유튜브 소리 켜기] 단추를 늘 보이게 유지한다.
     (다른 코드가 style 을 건드려도 매 프레임 한 번 맞춰 둔다) */
  if (TW_YT_AUDIO.soundBtn) {
    var wantShow = TW_YT_AUDIO.on && state.floor === 120 && !TW_YT_AUDIO.userSound;
    var disp = TW_YT_AUDIO.soundBtn.style.display;
    if (wantShow && disp !== 'inline-flex') TW_YT_AUDIO.soundBtn.style.display = 'inline-flex';
    else if (!wantShow && disp !== 'none') TW_YT_AUDIO.soundBtn.style.display = 'none';
  }

  /* 🌊 야외 데크 아래 바다 — 잔파도·윤슬·포말이 매 프레임 움직인다
     ⚡ (?v=179) 해변 데크 구역일 때만 · 🌊 (?v=202) 야외 장면 분리(다리·독도 섬 포함) 중에도 */
  if ((POWER.beachDeck.active || (typeof OUT_ISO !== 'undefined' && OUT_ISO && OUT_ISO.on)) && TW.lowerSea && TW.lowerSea.material && TW.lowerSea.material.uniforms) {
    TW.lowerSea.material.uniforms.uTime.value = t;
  }

  /* 🏖️ 야외 데크에 서면 바깥 시야(OUT_LAYER)를 켠다 — 타워·동해·독도가 보인다.
     1층 실내로 돌아오면 원래대로(가까운 것만) 되돌린다. */
  if (state.floor === 1 && state.avatar) {
    var a = state.avatar.position;
    var onDeck = twOnDeck(a);
    /* ⚠️ (?v=149) 1단계-B — 해변 데크 첫 진입(문 통과 x>24.6)에 데크 4모듈(farm·fishing·space·paraglide)을 지연 로드.
       TW.deckMode 판정·시야 복구(?v=148) 로직은 이 줄 아래 그대로다 — 건드리지 않는다. */
    if (onDeck && window.__lazyDeck) { try { window.__lazyDeck(); } catch (eLzD) {} }
    /* 🏖️ (?v=148) 데크 판정은 TW.deckMode 캐시만 믿지 않는다 — 타워 전경을 닫거나(towerView(null) → setVistaFloor(1))
       다른 경로가 1층 실내 시야로 되돌리면 OUT_LAYER 가 꺼지는데 deckMode 는 true 로 남아
       데크 시야가 다시 켜지지 않았다(해변 데크에서 3층~200층 타워·하늘·바다가 사라지던 원인).
       데크에 있는데 카메라가 OUT_LAYER 를 잃었으면(타워 전경 시점 제외) 데크 시야를 다시 적용한다. */
    var deckLost = onDeck && state.camera && !state.towerCam &&
      ((state.camera.layers.mask & (1 << OUT_LAYER)) === 0);
    if (onDeck !== TW.deckMode || deckLost) {
      TW.deckMode = onDeck;
      var cam = state.camera;
      if (onDeck) {
        cam.layers.enable(OUT_LAYER);
        if (cam.far !== 3200) { cam.far = 3200; cam.updateProjectionMatrix(); }
        if (state.scene) {
          state.floorFog1 = state.floorFog1 || state.scene.fog;
          state.scene.fog = new THREE.Fog(0xcfe1f0, 240, 3000);
        }
        for (var li = 0; li < TW.lights.length; li++) TW.lights[li].visible = true;
        if (TW.clouds) TW.clouds.visible = false;
        if (state.vistaSea) state.vistaSea.visible = false;   // 수면(9m)이 데크 위를 덮지 않게
        /* (?v=69) 2층 창밖 바깥 풍경(구름·바위·태양 글로우·옥외 라이브 스크린)은 12m 높이 창에서
           보도록 만든 것이라, 1층 데크(0m)에서는 하늘을 가로지르는 회백색 타원·천장막처럼 보인다.
           데크에서는 하늘 돔과 독도만 남기고 나머지는 잠시 감춘다. */
        if (state.vistaGroup) {
          TW.deckHidden = [];
          for (var vi = 0; vi < state.vistaGroup.children.length; vi++) {
            var ch = state.vistaGroup.children[vi];
            if (!ch.visible) continue;
            /* 하늘 돔(반지름 1000m 넘는 구)과 독도만 남기고 나머지는 잠시 감춘다.
               (?v=147) 옛 조건(scale.x>=1000)은 돔(scale 1 · radius 2100)을 감춰 버려
               데크에서 밤하늘 돔(은하수)이 안 보이고 배경색만 남았다 — 지오메트리 반지름으로 고친다. */
            if (ch.isMesh && ch.geometry && ch.geometry.type === 'SphereGeometry' &&
                ((ch.geometry.parameters && ch.geometry.parameters.radius >= 1000) || ch.scale.x >= 1000)) continue;
            if (ch === state.vistaIsland) continue;
            ch.visible = false; TW.deckHidden.push(ch);
          }
        }
      } else {
        setVistaFloor(1);
        if (state.vistaSea) state.vistaSea.visible = true;
        if (state.vistaClouds) {
          for (var vj = 0; vj < state.vistaClouds.length; vj++) state.vistaClouds[vj].visible = true;
        }
        if (DOKDO_LIVE.structure) DOKDO_LIVE.structure.visible = true;
        if (typeof towerApplyFloor === 'function') towerApplyFloor(1);
      }
    }
  }

  try { if (typeof pgTickDeck === 'function') pgTickDeck(dt); } catch (ePg) {}   // 🪂 (?v=144) 깃발·바람자루·도약 버튼

  // 엘리베이터 근접 — 지금 층의 패드만
  state.nearLift = null;
  var pad = TW.pads[state.floor];
  if (pad && state.avatar && !state.firstPerson) {
    var d = Math.hypot(state.avatar.position.x - pad.x, state.avatar.position.z - pad.z);
    if (d < 3.4) state.nearLift = pad;
  }
}

/* 층 전환 때 타워 조명·구름·외관 표시를 맞춘다 (setVistaFloor 에서 호출) */
function towerApplyFloor(f) {
  var tower = (f === 120 || f === 200);
  var on = tower || f === 3 || f === 27 || f === 108;      // 🔬 3F · 📜 27F · 🕊️ 108F — 타워 외관 빛은 켜고 브릿지·집무실은 끈다
  for (var i = 0; i < TW.lights.length; i++) TW.lights[i].visible = on;
  if (TW.clouds) TW.clouds.visible = (f === 200);
  if (TW.bridgeGroup) TW.bridgeGroup.visible = tower;
  if (TW.officeGroup) TW.officeGroup.visible = tower;
  /* 🔬 (?v=76) 3층 연구실 안쪽은 3F 에 있을 때만 — 1층 드로우콜을 늘리지 않는다 */
  if (TW.labGroup) TW.labGroup.visible = (f === 3);
  if (f === 3 && typeof labOnEnter === 'function') { try { labOnEnter(); } catch (e) {} }
  /* 📜 (?v=81) 27층 매매일지 기록관 안쪽은 27F 에 있을 때만 */
  if (TW.journalGroup) TW.journalGroup.visible = (f === 27);
  if (f === 27 && typeof j27OnEnter === 'function') { try { j27OnEnter(); } catch (e) {} }
  /* 🕊️ (?v=94) 108F 마음 수련원 — 안쪽은 108F 에 있을 때만, 나가면 소리를 정리한다 */
  if (TW.healGroup) TW.healGroup.visible = (f === 108);
  /* 🛗 (?v=166) 같은 층 엘리베이터 패드만 표시 — 27F·108F 패드가 건물 밖 하늘에 "공중 액자"로 떠 보이던 것 수정 */
  if (typeof twSyncLiftPads === 'function') twSyncLiftPads(f);
  if (f === 108 && typeof h108OnEnter === 'function') { try { h108OnEnter(); } catch (e) {} }
  else if (typeof h108OnLeave === 'function') { try { h108OnLeave(); } catch (e) {} }
  var badge = $('tw-floor');
  if (badge) {
    /* (?v=139) 3층(변곡 연구실 · 유리 돔 미래관)에서는 위쪽 「🔬 3F 변곡 연구실」 층 배지를 띄우지 않는다
       (회장님 지시: 위에 3층 변곡 연구실 버튼 삭제 → 상단 타임슬라이더·전광판이 가리지 않게).
       다른 층(27F·108F·120F·200F)의 층 배지는 그대로 둔다. 엘리베이터는 왼쪽 🛗 단추로 연다. */
    if (on && f !== 3) {
      badge.textContent = (f === 27 ? '📜 27F 매매일지 기록관'
        : (f === 108 ? '🕊️ 108F 독도 마음 수련원'
        : towerFace(f) + ' · ' + towerName(f).replace(/^\d+F\s*/, '')));
      badge.classList.add('show');
    } else badge.classList.remove('show');
  }
  document.body.classList.toggle('floor-tower', on);
}

/* ══════════════════════════════════════════════════════════════
   🏙️ 타워 외관 전경 시점 (검증·관람용)
   towerView('wide' | 'low' | 'bridge' | 'office' | 'top') / towerView(null)
   ══════════════════════════════════════════════════════════════ */
function towerView(name) {
  if (!name) {
    state.towerCam = null;
    state.camera.layers.enable(0);       // 실내 레이어 복구
    setVistaFloor(state.floor);          // 층 설정을 다시 적용해 시점·레이어 복구
    try { if (typeof outIsoSync === 'function') outIsoSync('tower-view'); } catch (eOiTv) {}   // 🌊 (?v=202) 야외 장면 분리 레이어 복구
    document.body.classList.remove('tower-view');
    var b0 = $('btn-tower'); if (b0) { b0.classList.remove('on'); b0.setAttribute('aria-pressed', 'false'); }
    var n0 = $('tw-view-note'); if (n0) n0.classList.remove('show');
    updateCamera(0);
    return null;
  }
  var V = {
    orbit:  { orbit: true, az: 0.14, dist: 800, y: 330, look: [0, 330, TW.MAIN_CZ], fov: 58 },
    lookup: { p: [54, 1.95, -24], t: [0, 470, TW.MAIN_CZ], fov: 66 },
    wide:   { p: [210, 300, 330], t: [0, 330, TW.MAIN_CZ], fov: 52 },
    low:    { p: [120, 26, 210], t: [0, 300, TW.MAIN_CZ], fov: 62 },
    bridge: { p: [66, TW.Y120 + 30, 58], t: [0, TW.Y120 + 5, TW.MAIN_CZ], fov: 56 },
    office: { p: [52, TW.Y200 + 22, 46], t: [0, TW.Y200 + 3, TW.MAIN_CZ], fov: 56 },
    top:    { p: [46, TW.Y200TOP + 52, 66], t: [0, TW.Y200 + 6, TW.MAIN_CZ], fov: 52 }
  }[name];
  if (!V) return null;
  state.towerCam = V;
  var cam = state.camera;
  cam.layers.set(OUT_LAYER);          // 전경 시점 — 1층 실내(무수한 드로우콜)는 빼고 바깥 만
  if (cam.far !== 3200) { cam.far = 3200; cam.updateProjectionMatrix(); }
  if (state.scene) state.scene.fog = new THREE.Fog(0xd6e6f4, 700, 4600);
  for (var i = 0; i < TW.lights.length; i++) TW.lights[i].visible = true;
  updateCamera(0);
  return name;
}

/* 🏙️ HUD '타워 전경' 단추 — 드론 선회 시점 ↔ 제자리 토글 */
function toggleTowerView() {
  var btn = $('btn-tower'), note = $('tw-view-note');
  if (state.towerCam) {
    towerView(null);
    toast('👣 원래 자리로 돌아왔습니다', 2200);
    return;
  }
  towerView('orbit');
  document.body.classList.add('tower-view');
  if (btn) { btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true'); }
  if (note) note.classList.add('show');
  setTimeout(function () { if (note) note.classList.remove('show'); }, 5200);
  toast('🏙️ 200층 동도·서도 트윈 스카이 타워 전경 — 오른쪽 위 ✕ 로 제자리', 3600);
}

/* ══════════════════════════════════════════════════════════════
   시작 — build 함수 모음 (boot 에서 호출)
   ══════════════════════════════════════════════════════════════ */
function buildTwinSkyTower() {
  buildTwinTower();       // 외관(두 날개 · 브릿지 · 중앙 타워 · 첨탑 · 사인)
  try { if (typeof buildFarGeography === 'function') buildFarGeography(); } catch (eFar) {}   // 🌏 (?v=144) 동해안·일본 원거리 지형
  buildSkyBridge120();    // 120F 전망 카페 내부(+💎 럭셔리 소품)
  buildSkyOffice200();    // 200F 집무실·스카이워크 내부(+💎 럭셔리 소품)
  try { if (typeof pgBuildLaunchDeck200 === 'function') pgBuildLaunchDeck200(); } catch (eLd) {} // 🪂 (?v=144) 200F 활공장
  try { if (typeof pgInit === 'function') pgInit(); } catch (ePgi) {}
  /* ⚠️ (?v=149) 1단계-B 경량화 — 8개 모듈(lab·journal27·healing108·farm·fishing·accounting·space·paraglide)은
     js/*.js 지연 청크다. 로드 전에는 전역이 없으므로 typeof 가드로 건너뛰고, 모듈이 도착하면
     template 의 LAZY.reg 가 해당 빌더를 부른다. --single(인라인) 빌드에서는 그대로 여기서 실행된다. */
  if (typeof buildLabFloor === 'function') buildLabFloor();              // 🔬 (?v=76) 3F 변곡 연구실
  if (typeof buildJournal27Floor === 'function') buildJournal27Floor();  // 📜 (?v=81) 27F 매매일지 기록관
  if (typeof buildHealing108Floor === 'function') buildHealing108Floor();// 🕊️ (?v=94) 108F 독도 마음 수련원
  buildSeasideDeck();     // 🏖️ 1층 동쪽 야외 해변 데크 — 타워를 올려다보는 자리
  if (typeof buildDokdoFarm === 'function') buildDokdoFarm();            // 🌾 (?v=71) 데크 남쪽 해변 농장
  buildPodiumFacade();    // 🧱 1층 건물 바깥벽 석재 마감(데크에서 흰 민벽이 보이지 않게)
  buildLiftPads();        // 🛗 1F·2F·120F·200F 엘리베이터 패드
  var close = $('twl-close');
  if (close) close.addEventListener('click', closeTowerLift);
  var ov = $('towerLift');
  if (ov) ov.addEventListener('click', function (e) {
    if (e.target === ov && performance.now() - state.modalOpenedAt > 400) closeTowerLift();
  });
  var fab = $('tw-lift-btn');
  if (fab) {
    /* 📱 한 번 탭으로 바로 열린다 (?v=69) — pointerdown 에서 잡고 stopPropagation 해
       캔버스 드래그·조이스틱에 터치를 빼앗기지 않게 한다. 뒤따르는 click 은 0.6초 안이면 무시. */
    var lastLiftTap = 0;
    var liftTap = function (e) {
      if (e && e.cancelable) e.preventDefault();
      if (e && e.stopPropagation) e.stopPropagation();
      if (e && e.stopImmediatePropagation) e.stopImmediatePropagation();
      var now = performance.now();
      if (now - lastLiftTap < 600) return;
      lastLiftTap = now;
      if (TW_LIFT.riding) return;
      if (document.body.classList.contains('modal-open') && !$('towerLift').classList.contains('hidden')) return;
      openTowerLift();
    };
    fab.addEventListener('pointerdown', liftTap);
    fab.addEventListener('touchstart', liftTap, { passive: false });
    fab.addEventListener('click', liftTap);
  }
  var badge = $('tw-floor');
  if (badge) badge.addEventListener('click', openTowerLift);
  var tv = $('btn-tower');
  if (tv) tv.addEventListener('click', toggleTowerView);
  var tvc = $('tw-view-close');
  if (tvc) tvc.addEventListener('click', toggleTowerView);
  try { ddlInitUI(); } catch (eDdlUi) {}   // ✨ (?v=146) 독도라이트 조작 패널 · 테마 기억 · 기본 OFF
  bindTowerScreen();      // 📺 120F 유튜브 대형 화면 창
}

/* ══════════════════════════════════════════════════════════════════════════
   💎 최고급 인테리어 소품 — 대리석 · 샴페인 골드 · 벨벳 · 크리스털
   (2026-12-05 지시: "내부도 고급스러운 분위기로, 최고급으로 내부 부품을 채워")
   ──────────────────────────────────────────────────────────────────────────
   · 모든 소품은 상자·원기둥만 써서 드로우콜을 아낀다(폰 WebGL 대응).
   · 120F·200F·엘리베이터에서만 쓰이므로 1·2층에는 아무 영향이 없다.
   ══════════════════════════════════════════════════════════════════════════ */

function twMarbleTexture(base, vein, seed) {
  var S = 256, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  var c = cv.getContext('2d');
  c.fillStyle = base; c.fillRect(0, 0, S, S);
  // 대리석 결 — 가는 곡선 여러 개
  for (var i = 0; i < 14; i++) {
    c.beginPath();
    var y0 = (i / 14) * S + Math.sin(i * 1.7 + (seed || 0)) * 18;
    c.moveTo(-10, y0);
    for (var x = 0; x <= S + 10; x += 16) {
      var y = y0 + Math.sin((x / S) * 6.4 + i * 2.2 + (seed || 0)) * (8 + (i % 3) * 5)
                 + Math.sin((x / S) * 17 + i) * 2.2;
      c.lineTo(x, y);
    }
    c.strokeStyle = vein;
    c.lineWidth = (i % 4 === 0) ? 2.6 : 1.1;
    c.globalAlpha = (i % 4 === 0) ? 0.55 : 0.32;
    c.stroke();
  }
  c.globalAlpha = 1;
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

function twVelvetTexture(base, hi) {
  var S = 128, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  var c = cv.getContext('2d');
  var g = c.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, hi); g.addColorStop(0.5, base); g.addColorStop(1, hi);
  c.fillStyle = g; c.fillRect(0, 0, S, S);
  for (var i = 0; i < 900; i++) {
    c.fillStyle = 'rgba(255,255,255,' + (0.02 + Math.random() * 0.05) + ')';
    c.fillRect(Math.random() * S, Math.random() * S, 1, 2);
  }
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}


/* 색 값을 sRGB → 선형으로 — 이 앱은 렌더러 출력이 sRGB 라, hex 를 그대로 쓰면
   실제보다 훨씬 밝게(파스텔로) 나온다. 럭셔리 인테리어의 깊은 색을 살리려면 변환이 필요하다. */
function twSrgbColor(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }
function twSrgbMats(obj) {
  Object.keys(obj).forEach(function (k) {
    var m = obj[k];
    if (!m || !m.color) return;
    m.color.convertSRGBToLinear();
    if (m.emissive) m.emissive.convertSRGBToLinear();
  });
  return obj;
}

var TW_LUX = null;
function twLuxMats() {
  if (TW_LUX) return TW_LUX;
  var blackMarble = new THREE.MeshStandardMaterial({
    map: twMarbleTexture('#10161f', 'rgba(214,226,240,.75)', 0.6),
    roughness: 0.62, metalness: 0.16
  });
  blackMarble.map.repeat.set(8, 4);
  var ivory = new THREE.MeshStandardMaterial({
    map: twMarbleTexture('#e9e2d3', 'rgba(150,132,104,.55)', 2.3),
    roughness: 0.22, metalness: 0.12
  });
  var walnut = new THREE.MeshStandardMaterial({
    color: 0x4b2c1a, roughness: 0.38, metalness: 0.22
  });
  var champagne = new THREE.MeshStandardMaterial({
    color: 0xe8cf98, roughness: 0.26, metalness: 0.38, emissive: 0x4a3a12, emissiveIntensity: 0.55
  });
  var brass = new THREE.MeshStandardMaterial({ color: 0xc39a4c, roughness: 0.34, metalness: 0.36,
    emissive: 0x2e2208, emissiveIntensity: 0.4 });
  var velvet = new THREE.MeshStandardMaterial({
    map: twVelvetTexture('#25324a', 'rgba(58,78,110,.9)'), roughness: 0.96, metalness: 0.02
  });
  var velvetWine = new THREE.MeshStandardMaterial({
    map: twVelvetTexture('#3a1f27', 'rgba(88,44,54,.95)'), roughness: 0.96, metalness: 0.02
  });
  var leather = new THREE.MeshStandardMaterial({ color: 0x241a14, roughness: 0.52, metalness: 0.16 });
  var glow = new THREE.MeshBasicMaterial({ color: 0xffeccb, toneMapped: false });
  var glowWarm = new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false });
  var crystal = new THREE.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.55, toneMapped: false });
  var clearGlass = new THREE.MeshStandardMaterial({
    color: 0xdfefff, roughness: 0.05, metalness: 0.02, transparent: true, opacity: 0.22,
    side: THREE.DoubleSide, depthWrite: false
  });
  var leaf = new THREE.MeshStandardMaterial({ color: 0x21402a, roughness: 0.9, metalness: 0.02 });
  var leaf2 = new THREE.MeshStandardMaterial({ color: 0x2d5636, roughness: 0.88, metalness: 0.02 });
  var pot = new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.3, metalness: 0.25 });
  TW_LUX = twSrgbMats({
    blackMarble: blackMarble, ivory: ivory, walnut: walnut, champagne: champagne, brass: brass,
    velvet: velvet, velvetWine: velvetWine, leather: leather, glow: glow, glowWarm: glowWarm,
    crystal: crystal, glass: clearGlass, leaf: leaf, leaf2: leaf2, pot: pot
  });
  return TW_LUX;
}

/* 간접 LED 라인 — 가는 발광 띠(천장 코브·바닥 라인) */
function luxLed(g, w, d, x, y, z, warm) {
  var m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d),
    new THREE.MeshBasicMaterial({ color: warm || 0xffe6bd, toneMapped: false }));
  m.position.set(x, y, z);
  g.add(m);
  return m;
}

/* 황금 링 샹들리에 — 금색 링 + 크리스털 방울 + 발광 코어 */
function luxChandelier(g, x, y, z, r, L) {
  var M = twLuxMats();
  g.add(twCyl(x, z, 0.045, y + 0.6, 2.0, 8, M.brass, 0.045));
  for (var i = 0; i < 2; i++) {
    var ring = new THREE.Mesh(new THREE.TorusGeometry(r - i * 0.34, 0.045, 8, 40),
      i === 0 ? M.champagne : M.brass);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, y + 0.55 - i * 0.5, z);
    g.add(ring);
    var halo = new THREE.Mesh(new THREE.TorusGeometry(r - i * 0.34, 0.16, 6, 32),
      new THREE.MeshBasicMaterial({ color: 0xffd79a, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    halo.rotation.x = Math.PI / 2;
    halo.position.copy(ring.position);
    g.add(halo);
  }
  var core = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), M.glow);
  core.position.set(x, y + 0.44, z);
  g.add(core);
  // 크리스털 방울 8개
  for (var k = 0; k < 8; k++) {
    var a = (k / 8) * Math.PI * 2;
    var cr = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 6), M.crystal);
    cr.position.set(x + Math.cos(a) * r, y + 0.18, z + Math.sin(a) * r);
    cr.rotation.x = Math.PI;
    g.add(cr);
  }
  if (L) L.push({ x: x, y: y + 0.5, z: z });
}

/* 고급 화분 — 사각 화강암 화분 + 관엽식물 */
function luxPlant(g, x, z, y, s) {
  var M = twLuxMats();
  s = s || 1;
  g.add(twBox(0.62 * s, 0.7 * s, 0.62 * s, x, y + 0.35 * s, z, M.pot));
  g.add(twBox(0.66 * s, 0.06 * s, 0.66 * s, x, y + 0.71 * s, z, M.brass));
  for (var i = 0; i < 4; i++) {
    var a = i * 1.6 + x;
    var lf = new THREE.Mesh(new THREE.SphereGeometry(0.3 * s, 8, 6), i % 2 ? M.leaf : M.leaf2);
    lf.scale.set(1.15, 0.6, 1.0);
    lf.position.set(x + Math.cos(a) * 0.16 * s, y + (0.95 + i * 0.15) * s, z + Math.sin(a) * 0.16 * s);
    g.add(lf);
  }
  g.add(twCyl(x, z, 0.045 * s, y + 0.7 * s, 0.5 * s, 6, M.walnut, 0.035 * s));
}

/* 벨벳 소파 — 등받이·팔걸이·쿠션·금장 다리 */
function luxSofa(g, x, z, y, w, ry, mat) {
  var M = twLuxMats();
  var sg = new THREE.Group();
  sg.position.set(x, y, z);
  sg.rotation.y = ry || 0;
  var d = 1.0;
  sg.add(twBox(w, 0.34, d, 0, 0.36, 0, M.walnut));
  sg.add(twBox(w - 0.12, 0.26, d - 0.12, 0, 0.6, 0, mat || M.velvet));
  sg.add(twBox(w, 0.72, 0.24, 0, 0.72, -d / 2 + 0.12, mat || M.velvet));
  [-1, 1].forEach(function (s) {
    sg.add(twBox(0.22, 0.5, d, s * (w / 2 - 0.11), 0.62, 0, mat || M.velvet));
  });
  // 등쿠션 3개
  var n = Math.max(2, Math.round(w / 1.1));
  for (var i = 0; i < n; i++) {
    var cx2 = -w / 2 + (w / n) * (i + 0.5);
    sg.add(twBox(w / n - 0.18, 0.34, 0.14, cx2, 0.86, -d / 2 + 0.28, M.velvetWine));
  }
  [-1, 1].forEach(function (s) {
    [-1, 1].forEach(function (t) {
      sg.add(twCyl(s * (w / 2 - 0.16), t * (d / 2 - 0.16), 0.05, 0.0, 0.2, 8, M.brass, 0.05));
    });
  });
  g.add(sg);
}

/* 대리석 티 테이블 — 검은 대리석 상판 + 금장 테 + 가는 다리 */
function luxTable(g, x, z, y, w, d, tall) {
  var M = twLuxMats();
  var h = tall ? 1.02 : 0.42;
  g.add(twBox(w, 0.09, d, x, y + h, z, M.blackMarble));
  g.add(twBox(w + 0.05, 0.03, d + 0.05, x, y + h + 0.055, z, M.champagne));
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) {
    g.add(twCyl(x + q[0] * (w / 2 - 0.1), z + q[1] * (d / 2 - 0.1), 0.035, y, h, 6, M.brass, 0.03));
  });
  // 작은 골드 캔들 램프
  g.add(twCyl(x, z, 0.09, y + h + 0.075, 0.16, 10, M.brass, 0.07));
  var fl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), M.glowWarm);
  fl.position.set(x, y + h + 0.26, z);
  g.add(fl);
}

/* 바 스툴 — 가죽 시트 + 금장 기둥 */
function luxStool(g, x, z, y) {
  var M = twLuxMats();
  /* (?v=70) 예전에는 좌석 판이 바닥 높이에 깔리고 기둥만 72cm 솓아,
     "파라솔 의자가 엎어져 기둥만 삐죽 나와" 보였다. 이제 발받침 → 기둥 → 좌석 → 등받이 순서로
     바닥 위에 바로 세운다(좌석 상면 y+0.74 · 등받이는 +z 쪽). */
  g.add(twCyl(x, z, 0.24, y, 0.05, 18, M.brass, 0.245));            // ① 바닥 발판
  g.add(twCyl(x, z, 0.045, y + 0.05, 0.58, 10, M.brass, 0.045));     // ② 금장 기둥
  g.add(twCyl(x, z, 0.045, y + 0.30, 0.03, 12, M.brass, 0.15));     // ③ 발걸이 판
  g.add(twCyl(x, z, 0.205, y + 0.63, 0.11, 20, M.leather, 0.215));   // ④ 좌석 쿠션(상면 y+0.74)
  /* ⑤ 등받이 — 등 쪽(+z)으로 살짝 기운 쿠션과 금장 테 */
  var back = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.055), M.leather);
  back.position.set(x, y + 0.86, z + 0.185);
  back.rotation.x = -0.10;
  g.add(back);
  var trim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.030, 0.030), M.brass);
  trim.position.set(x, y + 0.985, z + 0.170);
  trim.rotation.x = -0.10;
  g.add(trim);
  [-1, 1].forEach(function (s) {
    var post = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.26, 0.032), M.brass);
    post.position.set(x + s * 0.145, y + 0.745, z + 0.175);
    g.add(post);
  });
}

/* 에스프레소 머신 — 크롬 바디 + 그룹 헤드 + 컵 */
function luxEspresso(g, x, y, z) {
  var M = twLuxMats();
  var chrome = new THREE.MeshStandardMaterial({ color: 0xcfd6dd, roughness: 0.24, metalness: 0.45,
    emissive: 0x1a1d20, emissiveIntensity: 0.4 });
  chrome.color.convertSRGBToLinear();
  g.add(twBox(1.0, 0.62, 0.62, x, y + 0.31, z, chrome));
  g.add(twBox(1.0, 0.16, 0.66, x, y + 0.68, z, M.brass));
  g.add(twBox(0.92, 0.1, 0.1, x, y + 0.78, z, M.champagne));
  [-0.24, 0.24].forEach(function (dx) {
    g.add(twCyl(x + dx, z + 0.24, 0.1, y + 0.12, 0.16, 10, M.brass, 0.1));
  });
  g.add(twBox(0.5, 0.05, 0.4, x, y + 0.02, z + 0.24, M.brass));
  [-0.3, 0.3].forEach(function (dx) {
    for (var i = 0; i < 2; i++) {
      g.add(twCyl(x + dx, z + 0.3, 0.055, y + 0.76 + i * 0.05, 0.09, 8, M.pot, 0.055));
    }
  });
}

/* 유리 진열장 — 금장 선반 + 병·잔 */
function luxBackBar(g, x, y, z, w, h) {
  var M = twLuxMats();
  g.add(twBox(w, h, 0.22, x, y + h / 2, z, M.walnut));
  g.add(twBox(w + 0.1, 0.06, 0.3, x, y + h, z, M.champagne));
  for (var s = 0; s < 3; s++) {
    var sy = y + 0.42 + s * 0.52;
    g.add(twBox(w - 0.3, 0.045, 0.26, x, sy, z + 0.02, M.glass));
    luxLed(g, w - 0.42, 0.05, x, sy + 0.05, z + 0.13);
    var n = Math.max(3, Math.round(w / 0.55));
    for (var i = 0; i < n; i++) {
      var bx = x - w / 2 + 0.34 + i * ((w - 0.68) / Math.max(1, n - 1));
      var tall = 0.24 + ((i * 7 + s * 3) % 3) * 0.08;
      g.add(twCyl(bx, z + 0.04, 0.055, sy + 0.02, tall, 8, M.crystal, 0.045));
      g.add(twCyl(bx, z + 0.04, 0.028, sy + 0.02 + tall, 0.09, 8,
        new THREE.MeshStandardMaterial({ color: s % 2 ? 0x6b3a1d : 0x8a5a22, roughness: 0.35, metalness: 0.1, transparent: true, opacity: 0.85 }), 0.022));
    }
  }
}

/* 아트 오브제 — 대리석 받침 위 황금 구 조형 */
function luxObjet(g, x, z, y) {
  var M = twLuxMats();
  g.add(twCyl(x, z, 0.34, y, 0.9, 8, M.ivory, 0.34));
  g.add(twBox(0.76, 0.08, 0.76, x, y + 0.94, z, M.champagne));
  var ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 32), M.champagne);
  ring.position.set(x, y + 1.35, z);
  ring.rotation.y = 0.5;
  g.add(ring);
  var orb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), M.brass);
  orb.position.set(x, y + 1.35, z);
  g.add(orb);
  g.add(twCyl(x, z, 0.045, y + 0.96, 0.38, 6, M.brass, 0.045));
}

/* ══════════════════════════════════════════════════════════════
   120F 카페 럭셔리 업그레이드
   ══════════════════════════════════════════════════════════════ */
function luxBridge(g, R, Y) {
  var M = twLuxMats();
  var w = R.x1 - R.x0, d = R.z1 - R.z0, cz = (R.z0 + R.z1) / 2;

  /* ① 대리석 바닥 — 예전의 아이보리 대리석 리본·금장 라인은 바닥면과 0.005m 차이로
     겹쳐 걸을 때마다 지글지글 떨렸다(2026-12-06 지적). 바닥은 한 겹만 남긴다. */

  /* ② 통유리 바닥 난간 — 금장 기둥 + 강화유리 판 */
  glassRail(g, -20, -6, Y, cz - 1.9, R.z0, M);
  glassRail(g, 6, 20, Y, cz - 1.9, R.z0, M);
  glassRail(g, -8, -2, Y, cz + 1.9, R.z1, M);
  glassRail(g, 2, 8, Y, cz + 1.9, R.z1, M);

  /* ③ 바 — 골드 림 카운터 + 에스프레소 머신 + 유리 진열장 + 스툴 */
  var barX = R.x1 - 9, barZ = R.z0 + 2.4;
  g.add(twBox(9.4, 0.06, 1.42, barX, Y + 1.14, barZ, M.champagne));
  g.add(twBox(9.4, 0.9, 0.14, barX, Y + 0.62, barZ + 0.66, M.blackMarble));
  luxBackBar(g, barX, Y + 1.2, barZ - 0.72, 8.4, 1.5);
  luxEspresso(g, barX - 2.4, Y + 1.2, barZ - 0.15);
  g.add(twCyl(barX + 2.6, barZ - 0.1, 0.2, Y + 1.2, 0.3, 12, M.crystal, 0.16));   // 얼음통
  luxStool(g, barX - 2.4, barZ + 1.15, Y);
  luxStool(g, barX, barZ + 1.15, Y);
  luxStool(g, barX + 2.4, barZ + 1.15, Y);

  /* ④ 벨벳 라운지 소파 — 자리마다 하나씩(2026-12-06 지적: 기본 소파와 겹쳐 두 개로 보임)
     · 촛불이 놓여 있던 긴 대리석 탁자(luxTable) 4개는 삭제했다.
       그 자리에는 동쪽 라운지에 📺 유튜브 대형 화면(buildBridgeScreen)을 세웠다. */
  luxSofa(g, -22, R.z0 + 2.6, Y, 4.6, 0, M.velvet);
  luxSofa(g, -8, R.z0 + 2.6, Y, 4.6, 0, M.velvetWine);
  luxSofa(g, 16, R.z1 - 2.6, Y, 4.6, Math.PI, M.velvet);
  luxSofa(g, 27, R.z1 - 2.6, Y, 4.2, Math.PI, M.velvetWine);

  /* ⑤ 관엽식물 · 오브제 */
  [[-30, R.z0 + 1.3], [-30, R.z1 - 1.3], [-1.5, R.z0 + 1.2], [10.5, R.z1 - 1.2],
   [21, R.z0 + 1.2], [30.4, R.z1 - 4.6]].forEach(function (p) {
    luxPlant(g, p[0], p[1], Y, 1.0);
  });
  luxObjet(g, 0.5, cz, Y);

  /* ⑥ 천장 — 금장 코브 조명 + 황금 링 샹들리에 3개 */
  luxLed(g, w - 2.2, 0.06, 0, Y + R.h - 0.30, R.z0 + 0.6);
  luxLed(g, w - 2.2, 0.06, 0, Y + R.h - 0.30, R.z1 - 0.6);
  luxChandelier(g, -18, Y + R.h - 1.1, cz, 1.5);
  luxChandelier(g, 0, Y + R.h - 1.1, cz, 1.7);
  luxChandelier(g, 18, Y + R.h - 1.1, cz, 1.5);

  /* ⑦ 따뜻한 조명 2개 — 검은 대리석이 죽지 않게(거칠기를 올려 반사를 줄인 대신 은은하게) */
  var l1 = new THREE.PointLight(0xffd9a8, 0.36, 30, 2);
  l1.position.set(-16, Y + R.h - 1.0, cz);
  g.add(l1);
  var l2 = new THREE.PointLight(0xffe2bb, 0.32, 30, 2);
  l2.position.set(16, Y + R.h - 1.0, cz);
  g.add(l2);

  // 새 소품 충돌
  state.colliders.push({ type: 'box', x: -22, z: R.z0 + 3.0, hw: 2.4, hd: 1.1, level: 120 });
  state.colliders.push({ type: 'box', x: -8, z: R.z0 + 3.0, hw: 2.4, hd: 1.1, level: 120 });
  state.colliders.push({ type: 'box', x: 16, z: R.z1 - 3.0, hw: 2.4, hd: 1.1, level: 120 });
  state.colliders.push({ type: 'box', x: 27, z: R.z1 - 3.0, hw: 2.2, hd: 1.1, level: 120 });
  state.colliders.push({ type: 'circle', x: 0.5, z: cz, r: 0.6, level: 120 });
}

/* 강화유리 난간 — 금장 기둥 사이 유리 판 */
function glassRail(g, x0, x1, Y, z, wallZ, M) {
  var len = x1 - x0, cx = (x0 + x1) / 2;
  var pane = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.0), M.glass);
  pane.position.set(cx, Y + 0.62, z);
  pane.rotation.y = (z > wallZ) ? Math.PI : 0;
  g.add(pane);
  g.add(twBox(len, 0.07, 0.1, cx, Y + 1.14, z, M.champagne));
  for (var x = x0; x <= x1 + 0.01; x += len / 3) {
    g.add(twBox(0.09, 1.14, 0.09, x, Y + 0.57, z, M.brass));
  }
}

/* ══════════════════════════════════════════════════════════════
   200F 집무실 럭셔리 업그레이드
   ══════════════════════════════════════════════════════════════ */
function luxOffice(g, R, Y) {
  var M = twLuxMats();
  var w = R.x1 - R.x0, cz = (R.z0 + R.z1) / 2;
  var glassZ0 = -19;

  /* ① 바닥 — 검은 대리석은 바닥 자체(buildSkyOffice200)가 이미 그 재질이다.
     여기서 또 얹어 바닥과 겹쳤다(2026-12-06). 월넛 테두리·금장 몰딩만 남긴다. */
  var E2 = TW.OFFICE_EDGE, ew2 = E2.x1 - E2.x0;
  g.add(twBox(ew2 - 0.3, 0.09, 0.18, 0, Y + 0.08, glassZ0 + 0.12, M.walnut));
  g.add(twBox(ew2 - 0.3, 0.03, 0.06, 0, Y + 0.13, glassZ0 + 0.12, M.champagne));
  [-1, 1].forEach(function (s) {
    g.add(twBox(0.18, 0.09, E2.z1 - glassZ0, s * (ew2 / 2 - 0.2), Y + 0.08, (glassZ0 + E2.z1) / 2, M.walnut));
  });

  /* ② 집무 데스크 업그레이드 — 월넛+골드 엣지·듀얼 모니터·황금 명패·가죽 의장 */
  var dz = R.z0 + 4.2;   // (?v=70) 의장 뒤로 카메라가 물러날 자리를 남긴다(회사 판넬에 닿지 않게)
  var deskTop = new THREE.MeshStandardMaterial({
    map: twMarbleTexture('#2a1a10', 'rgba(200,170,120,.35)', 1.1), roughness: 0.3, metalness: 0.3
  });
  g.add(twBox(7.2, 0.1, 2.1, 0, Y + 1.16, dz, deskTop));
  g.add(twBox(7.3, 0.05, 2.2, 0, Y + 1.23, dz, M.champagne));
  g.add(twBox(7.3, 0.05, 2.2, 0, Y + 1.09, dz, M.brass));
  // 💻 (?v=70) 듀얼 모니터 — 예전 1.7×0.96m 판 2장이 의자 정면을 다 가렸다.
  //    책상 좌우 구석으로 비키고, 낮고 슬림한 노트북형(0.66×0.40m)으로 줄여 가운데 전망을 비운다.
  [-2.55, 2.55].forEach(function (mx) {
    g.add(twBox(0.66, 0.40, 0.035, mx, Y + 1.42, dz - 0.34, M.leather));
    var scr = new THREE.Mesh(new THREE.PlaneGeometry(0.60, 0.345),
      new THREE.MeshBasicMaterial({
        map: twTextTexture([{ text: mx < 0 ? '독도국제무역.com' : '국제상품 변곡', size: 76, color: '#ffe9b0' }],
          { W: 1024, H: 540, bg: '#07121e' }), toneMapped: false
      }));
    scr.position.set(mx, Y + 1.42, dz - 0.32);
    g.add(scr);
    // 받침 — 책상 모서리로 살짝 돌려 놓는다(정면을 비스듬히 향해도 시야를 가리지 않게)
    g.add(twBox(0.16, 0.16, 0.22, mx, Y + 1.29, dz - 0.30, M.brass));
    g.add(twBox(0.40, 0.02, 0.20, mx, Y + 1.215, dz - 0.30, M.dark));
  });
  // 황금 명패 2개 — '회장님' · '독도국제무역.com'
  [[-3.05, '회장님'], [2.55, '독도국제무역.com']].forEach(function (p) {
    var plate = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.34),
      new THREE.MeshBasicMaterial({
        map: twTextTexture([{ text: p[1], size: 120, color: '#fff3cf' }], { W: 900, H: 200, bg: '#1a1208' }),
        toneMapped: false
      }));
    plate.position.set(p[0], Y + 1.31, dz + 0.72);
    plate.rotation.x = -0.36;
    g.add(plate);
    g.add(twBox(1.58, 0.05, 0.24, p[0], Y + 1.26, dz + 0.74, M.champagne));
  });
  // 🪑 회장님 집무용 최고급 회전의자 — 높은 가죽 등받이 · 금장 팔걸이 · 5발 바퀴 다리 (한 대만)
  var ch = new THREE.Group();
  ch.position.set(0, Y, dz - 1.7);
  ch.rotation.y = Math.PI;
  ch.add(twBox(1.16, 0.20, 1.06, 0, 0.56, 0, M.leather));                  // 좌판
  ch.add(twBox(1.16, 1.62, 0.22, 0, 1.34, 0.47, M.leather));                 // 높은 등받이
  ch.add(twBox(1.02, 0.10, 0.18, 0, 2.12, 0.44, M.champagne));              // 등받이 상단 금장
  ch.add(twBox(0.10, 1.40, 0.16, -0.55, 1.30, 0.44, M.champagne));          // 등받이 금장 테두리
  ch.add(twBox(0.10, 1.40, 0.16, 0.55, 1.30, 0.44, M.champagne));
  ch.add(twBox(0.86, 0.14, 0.22, 0, 1.98, 0.30, M.leather));                // 머리 받침
  [-1, 1].forEach(function (s) {
    ch.add(twBox(0.18, 0.60, 1.00, s * 0.60, 0.88, 0, M.leather));          // 팔걸이 쿠션
    ch.add(twBox(0.22, 0.06, 1.02, s * 0.60, 1.20, 0, M.champagne));         // 금장 팔걸이 상판
    ch.add(twCyl(s * 0.60, 0.44, 0.045, 0.62, 0.30, 8, M.champagne, 0.045)); // 팔걸이 기둥
  });
  ch.add(twCyl(0, 0, 0.13, 0.10, 0.46, 12, M.brass, 0.13));                  // 회전 축
  ch.add(twCyl(0, 0, 0.44, 0.02, 0.07, 18, M.champagne, 0.44));              // 5발 중심 허브
  for (var wl = 0; wl < 5; wl++) {
    var wa = (Math.PI * 2 * wl) / 5;
    var leg = twBox(0.62, 0.05, 0.12, 0, 0.08, 0, M.champagne);
    leg.position.set(Math.sin(wa) * 0.30, 0.09, Math.cos(wa) * 0.30);
    leg.rotation.y = wa;
    ch.add(leg);
    ch.add(twCyl(Math.sin(wa) * 0.60, Math.cos(wa) * 0.60, 0.055, 0.0, 0.09, 10, M.brass, 0.055));   // 바퀴
  }
  g.add(ch);
  /* 앉을 수 있게 — CHAIRS 등록 + 누르기용 투명 프록시 */
  (function () {
    var idx = CHAIRS.length;
    CHAIRS.push({ x: 0, z: dz - 1.7, y: Y, ry: 0, kind: 'office' });
    var proxy = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.9, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    proxy.position.set(0, 1.0, 0);
    proxy.userData.hit = { kind: 'chair', index: idx };
    ch.add(proxy);
    state.pickable.push(proxy);
    state.colliders.push({ type: 'circle', x: 0, z: dz - 1.7, r: 0.62, level: 200 });
  })();

  /* ③ 응접 세트 — 벨벳 소파 + 1인 체어 2 + 대리석 테이블 */
  luxSofa(g, 0, R.z0 + 6.4, Y, 5.0, 0, M.velvet);
  [0, 1].forEach(function (i) {
    var sg = new THREE.Group();
    var sx = i ? 4.4 : -4.4;
    sg.position.set(sx, Y, R.z0 + 8.6);
    sg.rotation.y = i ? -Math.PI / 2 : Math.PI / 2;
    sg.add(twBox(1.15, 0.34, 1.05, 0, 0.36, 0, M.walnut));
    sg.add(twBox(1.0, 0.24, 0.92, 0, 0.58, 0.02, M.velvetWine));
    sg.add(twBox(1.15, 0.8, 0.2, 0, 0.78, -0.44, M.velvetWine));
    sg.add(twBox(0.2, 0.56, 1.0, -0.5, 0.72, 0, M.velvetWine));
    sg.add(twBox(0.2, 0.56, 1.0, 0.5, 0.72, 0, M.velvetWine));
    g.add(sg);
  });
  luxTable(g, 0, R.z0 + 8.8, Y, 2.6, 1.5);
  state.colliders.push({ type: 'box', x: 0, z: R.z0 + 6.4, hw: 2.6, hd: 0.7, level: 200 });
  state.colliders.push({ type: 'box', x: 0, z: R.z0 + 8.8, hw: 1.4, hd: 0.85, level: 200 });

  /* ④ 황금 지구본·나침반·오브제·관엽식물 */
  luxObjet(g, -10.3, R.z0 + 1.4, Y);
  luxPlant(g, -11.0, glassZ0 + 1.0, Y, 1.1);
  luxPlant(g, 11.0, glassZ0 + 1.0, Y, 1.1);
  luxPlant(g, 11.0, R.z0 + 1.2, Y, 1.0);
  luxPlant(g, -11.0, R.z0 + 1.2, Y, 1.0);

  /* ⑤ 천장 — 금장 코브 + 크리스털 샹들리에 2개 + 무드 조명 */
  luxLed(g, w - 2.0, 0.06, 0, Y + R.h - 0.28, R.z0 + 0.7);
  luxLed(g, w - 2.0, 0.06, 0, Y + R.h - 0.28, glassZ0 - 0.4);
  luxChandelier(g, -4.6, Y + R.h - 1.0, cz - 1.2, 1.35);
  luxChandelier(g, 4.6, Y + R.h - 1.0, cz - 1.2, 1.35);
  var p1 = new THREE.PointLight(0xffd9a8, 0.42, 28, 2);
  p1.position.set(0, Y + R.h - 1.1, R.z0 + 6.0);
  g.add(p1);
  var p2 = new THREE.PointLight(0xffe6c4, 0.32, 24, 2);
  p2.position.set(0, Y + R.h - 1.1, glassZ0 + 1.0);
  g.add(p2);

  /* ⑥ 방위·거리 표지판을 금장+유리 스탠드로 감싼다(표지판 축소(3.66×2.61)에 맞춤) */
  if (TW.bearingBoard) {
    var b = TW.bearingBoard;
    b.add(twBox(4.0, 0.1, 0.5, 0, 0.04, 0.1, M.champagne));       // 유리 받침
    b.add(twBox(4.0, 0.05, 0.06, 0, 3.45, 0.22, M.glass));
    luxLed(b, 3.9, 0.05, 0, 3.62, 0.24);
  }
}

/* ══════════════════════════════════════════════════════════════════════════
   🏖️ 1층 야외 해변 데크 — 문을 열고 걸어 나가 200층 타워를 올려다보는 자리
   (2026-12-05 지시: "1층 입구 바깥(야외 데크/해변 쪽)으로 걸어 나가서
    고개를 들어 200층 트윈 스카이 타워를 올려다볼 수 있게")
   ──────────────────────────────────────────────────────────────────────────
   · 동쪽 복도(z 50~56) 끝 벽(x=25)에 유리문을 내고, 그 밖으로 해변 데크.
   · 데크는 남쪽 테라스(x 24.4~66, z 42~80) + 남동 코트(x 24.4~46, z 13.2~42)
     + 동쪽 산책로(x 46~66, z -43~42) — 세 구역이 한 바닥으로 이어져 데크 전체를 걷는다.
     산책로 북쪽 끝(z≈-21)이 두 타워 바로 옆 — 고개를 들어 올려다보는 자리.
     (2026-12-06 ?v=69 지시: "데크가 반만 걸어갈 수 있고 반이 막혀" → 세 구역을 모두 열고
      테라스와 산책로 사이 남동쪽 빈 자리를 코트로 메워 끊김 없이 걸리게 했다)를
   · 수면(SEA_Y=9)보다 아래(1층 바닥 y=0)라, 데크에서 보이는 '아래 바다'를
     따로 한 장(y=-0.35) 깔아 수평선이 비지 않게 한다(위에서 보면 수면이 덮는다).
   ══════════════════════════════════════════════════════════════════════════ */
function twDeckTexture() {
  var S = 256, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  var c = cv.getContext('2d');
  var g = c.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#cfc3ae'); g.addColorStop(0.5, '#c2b6a0'); g.addColorStop(1, '#cdc1ab');
  c.fillStyle = g; c.fillRect(0, 0, S, S);
  // 트라버틴 결
  for (var i = 0; i < 60; i++) {
    c.fillStyle = 'rgba(150,136,112,' + (0.05 + Math.random() * 0.08) + ')';
    c.fillRect(0, Math.random() * S, S, 1 + Math.random() * 2);
  }
  // 이음선
  c.strokeStyle = 'rgba(120,108,88,.55)'; c.lineWidth = 1.4;
  for (var k = 0; k <= 4; k++) {
    c.beginPath(); c.moveTo(0, (k * S) / 4); c.lineTo(S, (k * S) / 4); c.stroke();
    c.beginPath(); c.moveTo((k * S) / 4, 0); c.lineTo((k * S) / 4, S); c.stroke();
  }
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

function buildSeasideDeck() {
  var scene = state.scene, M = twLuxMats();
  var g = new THREE.Group();
  g.name = 'seaside-deck';
  scene.add(g);
  TW.deck = g;

  var DECK_Y = 0.02;
  var deckMat = new THREE.MeshStandardMaterial({ map: twDeckTexture(), roughness: 0.9, metalness: 0.04 });
  deckMat.color.set(0x8f8a80).convertSRGBToLinear();
  deckMat.map.repeat.set(14, 18);

  /* ① 남쪽 테라스 · 남동 코트 · 동쪽 산책로 바닥 — 세 구역이 한 바닥으로 이어진다
     (?v=128) 📈 매매중 전체 현황실(1F 남동쪽 x 17.9~33.9 · z 13.25~30.25)이 남동 코트 서북쪽을 쓰고,
     코트는 방 동쪽(33.9~46)과 방 남쪽(24.4~33.9 · 30.25~42) 두 조각으로 남는다. */
  var terra = { x0: 24.4, x1: 66, z0: 42, z1: 80 };
  var courtE = { x0: 33.9, x1: 46, z0: 13.2, z1: 42 };
  var courtS = { x0: 24.4, x1: 33.9, z0: 30.25, z1: 42 };
  var court = courtE;
  var prom = { x0: 46, x1: 66, z0: -43, z1: 42 };
  [[terra, 13, 12, terra.z1], [courtE, 3, 9, courtE.z0], [courtS, 3, 4, courtS.z0], [prom, 6, 26, prom.z1]].forEach(function (b) {
    var r = b[0];
    var mat = deckMat.clone();
    mat.map = deckMat.map.clone();
    mat.map.needsUpdate = true;
    mat.map.repeat.set(b[1], b[2]);
    var m = new THREE.Mesh(new THREE.PlaneGeometry(r.x1 - r.x0, r.z1 - r.z0), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set((r.x0 + r.x1) / 2, DECK_Y, (r.z0 + r.z1) / 2);
    g.add(m);
    // 금장 테두리
    g.add(twBox(r.x1 - r.x0, 0.06, 0.18, (r.x0 + r.x1) / 2, DECK_Y + 0.02, r.z1, M.champagne));
  });

  /* ② 아래 바다 — 데크에서 수평선이 비지 않게(y=-0.35) + 잔파도가 울렁이는 실제 물결
     (2026-12-06 ?v=69 지시: "데크에선 바다도 움직임이 전혀 없어 잔파도들이 울렁이는 바다로")
     · 큰 너울 2겹 + 잔물결 3겹을 해석적 법선으로 계산해 햇빛 윤슬·수심색·포말까지 한 번에 낸다.
     · 데크 가장자리(남 테라스·남동 코트·동 산책로) 바로 밖 2.6m 띠에 잔잔한 흰 포말이
       밀려왔다 빠지며 부서진다. 지오메트리는 상자를 두지 않고 평면 한 장(드로우콜 1). */
  function twSeaWaveMat() {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDeep: { value: new THREE.Color(0x083a5c) },
        uMid: { value: new THREE.Color(0x1279a6) },
        uCrest: { value: new THREE.Color(0x6fdcec) },
        uHorizon: { value: new THREE.Color(0xc4dbe4) },
        uWarm: { value: new THREE.Color(0xffe2b8) },
        uSunXZ: { value: new THREE.Vector2(Math.sin(TW_SUN_AZ), -Math.cos(TW_SUN_AZ)).normalize() },
        /* 🍽️ (?v=178) 물개 셰프 식당 투명 유리 바닥 아래 — 바다 수면을 비워 수중이 보이게 (discard) */
        uHole: { value: new THREE.Vector4(0, 0, 0, 0) }, uHoleOn: { value: 0 }
      },
      vertexShader: [
        'uniform float uTime;',
        'varying vec3 vWorld;',
        'void main() {',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  vec2 q = wp.xz;',
        '  float near = 1.0 - smoothstep(40.0, 260.0, length(cameraPosition.xz - q));',
        '  wp.y += near * (sin(q.x * 0.55 + q.y * 0.31 + uTime * 0.9) * 0.04 + sin(q.x * 0.27 - q.y * 0.19 + uTime * 0.7) * 0.05 + sin(q.x * 0.13 + q.y * 0.17 - uTime * 0.5) * 0.05);',
        '  vWorld = wp.xyz;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}',
      ].join('\n'),
      fragmentShader: [
        'precision highp float;',
        'uniform float uTime;',
        'uniform vec3 uDeep, uMid, uCrest, uHorizon, uWarm;',
        'uniform vec2 uSunXZ;',
        'uniform vec4 uHole;',
        'uniform float uHoleOn;',
        'varying vec3 vWorld;',
        'float boxD(vec2 p, vec2 c, vec2 h) { vec2 d = abs(p - c) - h; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }',
        'void main() {',
        '  vec2 p = vWorld.xz;',
        '  float t = uTime;',
        '  vec3 toCam = cameraPosition - vWorld;',
        '  float dist = length(toCam.xz);',
        '  float near = 1.0 - smoothstep(50.0, 460.0, dist);',
        '  float amp = mix(0.25, 1.0, near);',
        '  // 큰 너울 3겹 — 20~40m 파장이 천천히 밀려온다 (?v=202 깊이감 강화)',
        '  float s1 = sin(p.x * 0.075 + p.y * 0.052 + t * 0.62);',
        '  float s2 = sin(p.x * 0.041 - p.y * 0.063 + t * 0.47 + 1.7);',
        '  float s3 = sin(p.x * 0.021 + p.y * 0.027 + t * 0.31 + 0.6);',
        '  float swell = s1 * 0.42 + s2 * 0.34 + s3 * 0.24;',
        '  // 잔물결 3겹 — 데크 가까이에서만 또렷하게 (멀리서는 별이 깜박이지 않게 약하게)',
        '  float r1 = sin(p.x * 1.15 + p.y * 0.86 - t * 1.45) * sin(p.x * 0.74 - p.y * 1.05 + t * 1.15);',
        '  float r2 = sin(p.x * 2.05 - p.y * 1.62 + t * 2.05);',
        '  float r3 = sin(p.x * 3.9 + p.y * 3.1 - t * 2.9) * sin(p.x * 2.7 - p.y * 3.4 + t * 2.4);',
        '  // 해석적 법선 — 물결의 기울기를 그대로 반사에 쓴다',
        '  float nx = 0.0, nz = 0.0;',
        '  nx += 0.075 * 0.42 * cos(p.x * 0.075 + p.y * 0.052 + t * 0.62);',
        '  nz += 0.052 * 0.42 * cos(p.x * 0.075 + p.y * 0.052 + t * 0.62);',
        '  nx += 0.041 * 0.34 * cos(p.x * 0.041 - p.y * 0.063 + t * 0.47 + 1.7);',
        '  nz -= 0.063 * 0.34 * cos(p.x * 0.041 - p.y * 0.063 + t * 0.47 + 1.7);',
        '  nx += 0.021 * 0.24 * cos(p.x * 0.021 + p.y * 0.027 + t * 0.31 + 0.6);',
        '  nz += 0.027 * 0.24 * cos(p.x * 0.021 + p.y * 0.027 + t * 0.31 + 0.6);',
        '  nx += amp * 0.30 * cos(p.x * 1.15 + p.y * 0.86 - t * 1.45);',
        '  nz += amp * 0.25 * cos(p.x * 0.74 - p.y * 1.05 + t * 1.15);',
        '  nx += amp * 0.17 * cos(p.x * 2.05 - p.y * 1.62 + t * 2.05);',
        '  nx += amp * 0.08 * cos(p.x * 3.9 + p.y * 3.1 - t * 2.9);',
        '  nz += amp * 0.07 * cos(p.x * 2.7 - p.y * 3.4 + t * 2.4);',
        '  vec3 N = normalize(vec3(-nx * 2.6, 1.0, -nz * 2.6));',
        '  vec3 V = normalize(toCam);',
        '  // 수심 그라데이션 — 가까울수록 짙은 코발트, 멀수록 청록·하늘빛',
        '  vec3 col = mix(uDeep, uMid, clamp(0.45 + 0.32 * swell + 0.14 * near * (r1 * 0.5 + 0.5), 0.0, 1.0));',
        '  // 파도 마루 — 밝은 청록 (가까울수록 또렷)',
        '  float crest = smoothstep(0.26, 0.92, swell);',
        '  col = mix(col, uCrest, crest * (0.40 + 0.24 * near));',
        '  // 잔물결 하이라이트 + 하늘 반사 잔광 (어느 방향을 봐도 물결이 살아 있다)',
        '  col += vec3(0.05, 0.12, 0.14) * amp * smoothstep(0.35, 1.0, r1 * 0.5 + 0.5) * 0.50;',
        '  float fres = pow(1.0 - clamp(dot(V, N), 0.0, 1.0), 4.0);',
        '  col = mix(col, uHorizon, fres * 0.50);',
        '  col += vec3(0.85, 0.93, 0.98) * pow(1.0 - clamp(dot(V, N), 0.0, 1.0), 7.0) * smoothstep(0.30, 1.0, r1 * 0.5 + 0.5) * 0.28 * near;',
        '  // 햇빛 윤슬 — 태양 방향 띠에서 두 겹(넓고 부드러운 윤슬 + 가늘고 강한 반짝임)',
        '  vec3 D = normalize(vWorld - cameraPosition);',
        '  float sunDot = max(0.0, dot(normalize(D.xz + vec2(0.0001)), normalize(uSunXZ)));',
        '  float align = pow(sunDot, 4.0);',
        '  float path = pow(sunDot, 12.0);',
        '  vec3 L = normalize(vec3(uSunXZ.x, 0.46, uSunXZ.y));',
        '  vec3 H = normalize(L + V);',
        '  float ndh = max(dot(N, H), 0.0);',
        '  float specWide = pow(ndh, 22.0);',
        '  float specTight = pow(ndh, 180.0);',
        '  float sp1 = smoothstep(0.42, 1.0, r1 * 0.5 + 0.5) * smoothstep(0.30, 1.0, r2 * 0.5 + 0.5);',
        '  float sp2 = smoothstep(0.55, 1.0, r3 * 0.5 + 0.5) * smoothstep(0.25, 1.0, sin(p.x * 1.31 - p.y * 1.77 + t * 2.3) * 0.5 + 0.5);',
        '  col += vec3(1.0, 0.98, 0.90) * (specWide * sp1 * 0.80 + specTight * (sp1 * 1.7 + sp2 * 1.3)) * (0.30 + 0.70 * near) * (0.45 + 0.55 * align) * 1.7;',
        '  col += vec3(1.0, 0.95, 0.82) * path * 0.40 * (0.35 + 0.65 * near) * (0.4 + 0.6 * smoothstep(0.2, 1.0, swell * 0.5 + 0.5));',
        '  // 어느 방향에서도 보이는 잔잔한 물표면 윤슬',
        '  col += vec3(0.9, 0.96, 1.0) * sp1 * 0.16 * near;',
        '  // 백파 — 드문드문 길게 늘어진 거품 줄기',
        '  float capN = sin(p.x * 0.31 + p.y * 0.22 + t * 0.75) * sin(p.x * 0.17 - p.y * 0.29 + t * 0.93);',
        '  col = mix(col, vec3(0.88, 0.94, 0.98), smoothstep(0.93, 1.0, capN) * 0.18 * (0.22 + 0.78 * near));',
        '  // 데크 가장자리 포말 — 세 구역(테라스·코트·산책로) + 식당 데크 바로 밖 2.6m 띠',
        '  float dT = boxD(p, vec2(45.2, 61.0), vec2(20.8, 19.0));',
        '  float dC = boxD(p, vec2(35.2, 27.6), vec2(10.8, 14.4));',
        '  float dP = boxD(p, vec2(56.0, -0.5), vec2(10.0, 42.5));',
        '  float dE = boxD(p, vec2(87.0, 67.75), vec2(21.0, 11.25));',   // (?v=178) 물개 셰프 식당 데크(입구 통로 + 36×22.5m)
        '  float dD = min(min(dT, dC), min(dP, dE));',
        '  float band = smoothstep(2.6, 0.0, dD) * step(-0.4, dD);',
        '  float foamN = sin(p.x * 1.9 + p.y * 1.2 + t * 1.35) * sin(p.x * 0.9 - p.y * 1.7 + t * 1.05);',
        '  float foam = band * smoothstep(0.05, 0.85, foamN * 0.5 + 0.5);',
        '  float edge = smoothstep(0.85, 0.0, dD) * step(-0.4, dD);',
        '  // (?v=202) 밀려왔다 부서지는 흰 줄 — 데크 변에서 0.8~2.2m 밖을 천천히 오간다',
        '  float swashD = 1.5 + 0.75 * sin(t * 0.9 + p.x * 0.21 + p.y * 0.17);',
        '  float swash = smoothstep(0.55, 0.0, abs(dD - swashD)) * step(-0.4, dD) * smoothstep(0.25, 0.8, sin(p.x * 0.8 + p.y * 0.6 + t * 0.7) * 0.5 + 0.5);',
        '  col = mix(col, vec3(0.95, 0.98, 1.0), clamp(foam * 0.85 + edge * 0.55 * (0.6 + 0.4 * sin(t * 1.6 + p.x * 0.8)) + swash * 0.5, 0.0, 0.95));',
        '  // (?v=202) 나무다리·선착장 주변 잔잔한 물빛 반사 — 기둥 아래가 가늘게 번쩍인다',
        '  float bridgeX = 59.5 - 0.0342 * (p.y + 42.8);',
        '  float bridgeShine = smoothstep(4.6, 0.0, abs(p.x - bridgeX)) * smoothstep(-38.0, -62.0, p.y) * smoothstep(-338.0, -312.0, p.y);',
        '  col += vec3(0.72, 0.88, 0.95) * bridgeShine * (0.08 + 0.08 * sin(p.y * 0.9 + t * 1.7)) * (0.35 + 0.65 * sp1);',
        '  float dockD = length(p - vec2(69.0, -328.0));',
        '  float dockShine = smoothstep(20.0, 2.0, dockD) * smoothstep(20.0, 4.0, dockD);',
        '  col += vec3(0.70, 0.88, 0.96) * dockShine * (0.16 + 0.12 * sin(dockD * 1.3 - t * 1.9)) * (0.4 + 0.6 * sp1);',
        '  // 먼 바다는 따뜻한 수평선 안개로 잦아든다 (?v=202 해 질 녘·낮 대기 원근감)',
        '  vec3 farCol = mix(uHorizon, uWarm, 0.22 + 0.50 * pow(sunDot, 1.5));',
        '  col = mix(col, farCol, smoothstep(260.0, 2200.0, dist) * 0.92);',
        '  // (?v=178) 물개 셰프 식당 투명 유리 바닥 아래 — 바다 표면을 비워 수중(물고기·산호·모래)을 그대로 보여 준다',
        '  if (uHoleOn > 0.5) { float hq = max(abs(p.x - uHole.x) - uHole.z, abs(p.y - uHole.y) - uHole.w); if (hq < 0.0) discard; }',
        '  gl_FragColor = vec4(col, 1.0);',
        '}',
      ].join('\n'),
      fog: false
    });
  }

  if (!TW.lowerSea) {
    var sea = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600, 120, 120), twSeaWaveMat());
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(10, TW.SEA_DECK, 0);
    sea.name = 'deck-sea';
    g.add(sea);
    TW.lowerSea = sea;
  }

  /* 🌅 (?v=202) 야외 전용 대기 연출 — 따뜻한 수평선 헤이즈(원통 1장·가산) + 바다 해무·윤슬 파티클(Points 1 draw · 110개).
     기본 숨김 · 야외 장면 분리(?v=202 OUT_ISO) 중에만 표시되고, 해변데크·다리·섬에서 warm dusk 항공 원근감을 준다. */
  if (!TW.outFx) {
    var hzCv = document.createElement('canvas'); hzCv.width = 16; hzCv.height = 256;
    var hzC = hzCv.getContext('2d');
    var hzG = hzC.createLinearGradient(0, 0, 0, 256);
    hzG.addColorStop(0.00, 'rgba(255,212,160,0)');
    hzG.addColorStop(0.55, 'rgba(255,208,158,0)');
    hzG.addColorStop(0.70, 'rgba(255,204,152,0.12)');
    hzG.addColorStop(0.79, 'rgba(255,198,146,0.44)');
    hzG.addColorStop(0.845, 'rgba(255,190,138,0.66)');
    hzG.addColorStop(0.885, 'rgba(255,182,130,0.30)');
    hzG.addColorStop(0.94, 'rgba(255,176,124,0.05)');
    hzG.addColorStop(1.00, 'rgba(255,170,118,0)');
    hzC.fillStyle = hzG; hzC.fillRect(0, 0, 16, 256);
    var hzTex = new THREE.CanvasTexture(hzCv); hzTex.encoding = THREE.sRGBEncoding;
    var haze = new THREE.Mesh(
      new THREE.CylinderGeometry(1680, 1680, 380, 40, 1, true),
      new THREE.MeshBasicMaterial({ map: hzTex, side: THREE.BackSide, transparent: true, opacity: 0.66,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })
    );
    haze.name = 'outdoor-haze';
    haze.position.set(40, 140, -60);
    haze.renderOrder = -50;
    haze.visible = false;
    g.add(haze);

    var MIST_N = 110;
    var mpos = new Float32Array(MIST_N * 3), mph = new Float32Array(MIST_N), msz = new Float32Array(MIST_N), msp = new Float32Array(MIST_N);
    var mseed = 20270102;
    var mrnd = function () { mseed = (mseed * 1664525 + 1013904223) >>> 0; return mseed / 4294967296; };
    for (var mi = 0; mi < MIST_N; mi++) {
      var mBridge = mi >= 74;
      var mx, mz, my;
      if (!mBridge) {
        mx = 24 + mrnd() * 84; mz = -46 + mrnd() * 182; my = 0.5 + mrnd() * 5.5;
      } else if (mrnd() < 0.62) {
        var mt = mrnd();
        mz = -42.8 - mt * 283.4; mx = 59.5 - 0.0342 * (mz + 42.8) + (mrnd() - 0.5) * 15; my = 0.7 + mrnd() * 4.2;
      } else {
        mx = 38 + mrnd() * 44; mz = -352 + mrnd() * 24; my = 0.9 + mrnd() * 4.5;
      }
      mpos[mi * 3] = mx; mpos[mi * 3 + 1] = my; mpos[mi * 3 + 2] = mz;
      mph[mi] = mrnd() * Math.PI * 2;
      msz[mi] = 0.5 + mrnd() * 1.1;
      msp[mi] = 0.35 + mrnd() * 0.65;
    }
    var mgeo = new THREE.BufferGeometry();
    mgeo.setAttribute('position', new THREE.BufferAttribute(mpos, 3));
    mgeo.setAttribute('aPhase', new THREE.BufferAttribute(mph, 1));
    mgeo.setAttribute('aSize', new THREE.BufferAttribute(msz, 1));
    mgeo.setAttribute('aSpeed', new THREE.BufferAttribute(msp, 1));
    var mmat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: [
        'uniform float uTime;',
        'attribute float aPhase;',
        'attribute float aSize;',
        'attribute float aSpeed;',
        'varying float vA;',
        'void main() {',
        '  float t = uTime * aSpeed + aPhase;',
        '  vec3 p = position;',
        '  p.x += sin(t * 0.31) * 1.6 + sin(t * 0.83) * 0.35;',
        '  p.z += cos(t * 0.27) * 1.6 + cos(t * 0.71) * 0.35;',
        '  p.y += sin(t * 0.55) * 0.45;',
        '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
        '  float dist = -mv.z;',
        '  float tw = 0.45 + 0.55 * pow(0.5 + 0.5 * sin(t * 2.3 + aPhase * 1.7), 2.0);',
        '  vA = tw * smoothstep(300.0, 100.0, dist) * smoothstep(1.2, 6.0, dist);',
        '  gl_PointSize = aSize * (150.0 / max(4.0, dist)) * (0.7 + 0.5 * tw);',
        '  gl_Position = projectionMatrix * mv;',
        '}',
      ].join('\n'),
      fragmentShader: [
        'precision highp float;',
        'varying float vA;',
        'void main() {',
        '  vec2 c = gl_PointCoord - 0.5;',
        '  float d = length(c);',
        '  float a = smoothstep(0.5, 0.0, d);',
        '  a = a * a;',
        '  gl_FragColor = vec4(1.0, 0.94, 0.80, a * vA * 0.75);',
        '}',
      ].join('\n'),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    });
    var mist = new THREE.Points(mgeo, mmat);
    mist.name = 'outdoor-mist';
    mist.frustumCulled = false;
    mist.renderOrder = 6;
    mist.visible = false;
    g.add(mist);
    TW.outFx = { haze: haze, mist: mist, mistCount: MIST_N };
  }

  /* ③ 유리 난간 — 금장 기둥 + 강화유리 + 금장 손잡이 */
  var railPostSeen = {};   /* 🧱 (?v=192) 두 난간이 맞닿는 모서리(46,-43)에 같은 기둥을 두 번 세워 정확히 겹치던 중복 제거 */
  function rail(x0, z0, x1, z1) {
    var len = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    var ry = Math.atan2(x1 - x0, z1 - z0);
    var pane = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.02), M.glass);
    pane.position.set(cx, DECK_Y + 0.62, cz);
    pane.rotation.y = ry + Math.PI / 2;
    g.add(pane);
    var bar = twBox(0.1, 0.08, len, 0, 0, 0, M.champagne);
    bar.position.set(cx, DECK_Y + 1.16, cz);
    bar.rotation.y = ry;
    g.add(bar);
    var n = Math.max(2, Math.round(len / 3.2));
    for (var i = 0; i <= n; i++) {
      var t = i / n;
      var px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t;
      var pkey = px.toFixed(2) + ',' + pz.toFixed(2);
      if (railPostSeen[pkey]) continue;
      railPostSeen[pkey] = 1;
      g.add(twBox(0.11, 1.2, 0.11, px, DECK_Y + 0.6, pz, M.brass));
    }
    state.colliders.push({ type: 'box', x: cx, z: cz, hw: Math.abs(x1 - x0) / 2 + 0.12, hd: Math.abs(z1 - z0) / 2 + 0.12, level: 1 });
  }
  /* 🍽️ (?v=178) 동쪽 난간 — 물개 셰프 식당 데크 입구 통로(z 56.5~63.5) 자리를 열어 두 토막으로 나눈다 */
  rail(66, -43, 66, 56.5);    // 동쪽 끝 — 식당 입구 북쪽까지
  rail(66, 63.5, 66, 80);     // 식당 입구 남쪽 ~ 남쪽 끝(낚시터 8번 z=64 앞 난간 유지)
  /* (?v=71) 남쪽 끝 난간은 농장 부두(x 41.6~50.4) 자리를 비워 두고 두 토막으로 나눈다 */
  rail(24.4, 80, 41.2, 80);   // 남쪽 끝 — 부두 왼쪽
  rail(50.8, 80, 66, 80);     // 남쪽 끝 — 부두 오른쪽
  /* 🌉 (?v=162) 북쪽 난간 — 동쪽 끝에 독도 연결 다리 입구(폭 5m · x 57~62)를 비워 둔다 */
  rail(46, -43, 57, -43);     // 북쪽 끝 — 다리 입구 왼쪽
  rail(62, -43, 66, -43);     // 북쪽 끝 — 다리 입구 오른쪽
  rail(46, -43, 46, -11);     // 산책로 서쪽(건물 밖 구간)
  rail(24.4, 68.5, 24.4, 80); // 테라스 서쪽(카페 남쪽)
  /* (?v=128) 매매중 전체 현황실이 코트 서북쪽을 쓰므로 남은 데크 서쪽 경계는 방 남벽(30.25)부터 */
  rail(24.4, 30.25, 24.4, 36); // 남동 코트 서쪽(전체 현황실 남벽 ~ 쉼터 북벽 사이)

  /* ③-b 🔒 데크 ↔ 실내 경계 — 오직 동쪽 복도 끝 유리문(x=25 · z 51.1~54.9)으로만 드나든다.
     (2026-12-06 ?v=69 지시: "데크에서 건물 외벽 틈새를 뚫고 내부 빈 공간으로 들어가 갇혔다")
     데크가 닿는 건물 외벽을 콜라이더로 빈틈없이 막는다. 난간 콜라이더보다 길게 잡아
     난간 끝과 벽 사이 0.5m 틈으로도 빠져나가지 못하게 한다. */
  function sealDeckEdge(x0, z0, x1, z1) {
    state.colliders.push({
      type: 'box',
      x: (x0 + x1) / 2, z: (z0 + z1) / 2,
      hw: Math.abs(x1 - x0) / 2 + 0.1, hd: Math.abs(z1 - z0) / 2 + 0.1, level: 1
    });
  }
  sealDeckEdge(24.4, 30.3, 24.4, 49.9);   // (?v=128) 남은 남동 코트 서쪽(전체 현황실 남벽 ~ 복도 북벽까지)
  sealDeckEdge(24.4, 68.4, 24.4, 80.2);   // 테라스 서쪽(카페 남벽~남쪽 끝)
  sealDeckEdge(24.3, 13.1, 46, 13.1);     // 코트 북쪽(1층 건물 남벽)
  sealDeckEdge(17.2, 15.0, 17.2, 42);     // (?v=128) 영화관 동쪽 벽 뒤편 — 연결 복도(z 13.25~14.75)는 열어 둔다
  sealDeckEdge(11.2, 35.2, 11.2, 50);     // 노래방 동쪽 벽 뒤편
  sealDeckEdge(11.2, 35.2, 17.2, 35.2);   // 영화관·노래방 사이 빈 틈

  /* ④ 가로등 6개 · 벤치 3개 · 화분 · 파라솔 테이블 */
  /* (?v=178) (62,60) 가로등은 물개 셰프 식당 입구 통로 정면을 막아 (61.5,66.5)로 비켰다 */
  [[30, 46], [30, 74], [50, 70], [61.5, 66.5], [62, 20], [54, -38]].forEach(function (p) {
    g.add(twCyl(p[0], p[1], 0.09, DECK_Y, 3.1, 8, M.brass, 0.07));
    g.add(twCyl(p[0], p[1], 0.24, DECK_Y, 0.14, 12, M.brass, 0.24));
    var gl = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), M.glow);
    gl.position.set(p[0], DECK_Y + 3.22, p[1]);
    g.add(gl);
    var arm = twBox(0.9, 0.07, 0.07, p[0] + 0.45, DECK_Y + 3.16, p[1], M.brass);
    g.add(arm);
    state.colliders.push({ type: 'circle', x: p[0], z: p[1], r: 0.3, level: 1 });
  });
  [[38, 55, Math.PI / 2], [58, 34, 0], [56, -34, 0]].forEach(function (b) {
    var bg = new THREE.Group();
    bg.position.set(b[0], DECK_Y, b[1]);
    bg.rotation.y = b[2];
    bg.add(twBox(2.4, 0.12, 0.62, 0, 0.46, 0, M.walnut));
    bg.add(twBox(2.4, 0.5, 0.12, 0, 0.72, -0.3, M.walnut));
    [-1, 1].forEach(function (s) { bg.add(twBox(0.1, 0.46, 0.56, s * 1.05, 0.23, 0, M.brass)); });
    g.add(bg);
    state.colliders.push({ type: 'box', x: b[0], z: b[1], hw: 1.3, hd: 0.45, level: 1 });
  });
  [[33, 62], [44, 76], [60, 46], [61, 6], [50, -30], [52, -6]].forEach(function (p) {
    luxPlant(g, p[0], p[1], DECK_Y, 1.15);
    state.colliders.push({ type: 'circle', x: p[0], z: p[1], r: 0.45, level: 1 });
  });
  [[36, 48], [36, 70], [58, 56], [62, 30]].forEach(function (p) {
    g.add(twCyl(p[0], p[1], 0.05, DECK_Y, 1.02, 8, M.brass, 0.05));
    g.add(twCyl(p[0], p[1], 0.62, DECK_Y + 1.02, 0.1, 8, M.ivory, 0.62));
    g.add(twCyl(p[0], p[1], 0.06, DECK_Y + 1.12, 1.3, 6, M.walnut, 0.06));
    var um = new THREE.Mesh(new THREE.ConeGeometry(1.75, 0.6, 10), M.ivory);
    um.position.set(p[0], DECK_Y + 2.6, p[1]);
    g.add(um);
    luxStool(g, p[0] - 0.95, p[1] + 0.3, DECK_Y);
    luxStool(g, p[0] + 0.95, p[1] + 0.3, DECK_Y);
    state.colliders.push({ type: 'circle', x: p[0], z: p[1], r: 0.72, level: 1 });
  });

  /* ⑤ 🏙️ 올려다보기 스폿 — 두 타워 바로 아래 산책로 북쪽 끝 */
  var sky = { x: 54, z: -21 };
  var med = new THREE.Mesh(new THREE.CircleGeometry(2.3, 48),
    new THREE.MeshBasicMaterial({ map: twCompassCanvas(), transparent: true, toneMapped: false }));
  med.rotation.x = -Math.PI / 2;
  med.position.set(sky.x, DECK_Y + 0.04, sky.z);
  g.add(med);
  var medRing = new THREE.Mesh(new THREE.RingGeometry(2.34, 2.48, 48),
    new THREE.MeshBasicMaterial({ color: 0xc9a227, transparent: true, opacity: 0.8, side: THREE.DoubleSide, toneMapped: false }));
  medRing.rotation.x = -Math.PI / 2;
  medRing.position.set(sky.x, DECK_Y + 0.05, sky.z);
  g.add(medRing);
  var tag = makeNameTag('🏙️ 여기서 고개를 들어 200층을 올려다보세요');
  tag.position.set(sky.x, DECK_Y + 2.6, sky.z);
  g.add(tag);
  // 망원경 2대 — 타워를 향해
  [[52.2, -24], [52.2, -18]].forEach(function (t) {
    g.add(twCyl(t[0], t[1], 0.13, DECK_Y, 1.25, 8, M.brass, 0.1));
    var tube = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 1.35, 12), M.champagne);
    tube.position.set(t[0], DECK_Y + 1.6, t[1]);
    tube.rotation.z = 0.9;
    tube.rotation.y = -Math.PI / 2;
    g.add(tube);
    state.colliders.push({ type: 'circle', x: t[0], z: t[1], r: 0.4, level: 1 });
  });

  /* ⑥ 문 옆 안내판 — '해변 데크 · 200층 타워 전망' */
  var sign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.95),
    new THREE.MeshBasicMaterial({
      map: twTextTexture([
        { text: '🏖️ 해변 데크 · 트윈 스카이 타워 전망', size: 84, color: '#fff3cf' },
        { text: '동쪽 산책로 끝에서 고개를 들어 200층을 올려다보세요', size: 44, color: '#e7cd77' }
      ], { W: 1280, H: 340, bg: '#0a1a2a' }),
      toneMapped: false
    }));
  sign.position.set(28.4, DECK_Y + 2.05, 46.8);
  sign.rotation.y = 0.9;
  g.add(sign);
  g.add(twBox(0.16, 2.6, 0.16, 26.6, DECK_Y + 1.3, 46.2, M.brass));
  g.add(twBox(0.16, 2.6, 0.16, 30.2, DECK_Y + 1.3, 47.4, M.brass));

  buildDeckGulls(g, DECK_Y);   // 🐦 (?v=70) 데크 하늘을 나는 갈매기 · 난간에 앉아 쉬는 갈매기
  rankBoardBuild(g);          // 🏆 (?v=93) 「이번 주 대어왕·농사왕」 랭킹 게시판(데크 입구 옆)
  try { if (typeof pgBuildLandingPad === 'function') pgBuildLandingPad(g, DECK_Y); } catch (eLp) {}   // 🪂 (?v=144) 활공 착지 패드
  try { ddlBuildBeachSphere(g); } catch (eDs) {}   // ✨ (?v=146) 해변 미니 스피어 — 해변 광장 동쪽 바다 위(기본 OFF)

  return g;
}

/* ══════════════════════════════════════════════════════════════
   🐦 (?v=70) 야외 해변 데크의 살아 있는 갈매기
   ──────────────────────────────────────────────────────────────
   · 나는 갈매기 7마리 — 데크 난간 바깥 바다 위·하늘(x 35~95 · y 4~16)을
     천천히 선회하며 날갯짓/활공을 번갈아 한다.
   · 앉은 갈매기 2마리 — 난간 기둥 꼭대기(y = DECK_Y + 1.2)에 발을 딛고 앉아
     고개를 두리번거리고, 몸통이 숨쉬듯 오르내리며, 가끔 날개를 털어 움직인다.
   · 🕊️ (?v=171) 교감·착지·새우깡 — 가까이 가면 고개를 돌려 바라보고 끄덕·갸웃·
     폴짝·날개퍼덕·울음 몸짓으로 반긴다. 하늘의 갈매기도 난간·데크 바닥에
     내려앉고, 한쪽 새우깡 준비대에서 챙겨 던져 주면 다가와 쪼아 먹은 뒤
     하트·음표로 화답한다. 외부 파일 0 · 드로우콜 최소(InstancedMesh·mergeGeos).
   ══════════════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════════════
   🕊️ (?v=173) 실물풍 갈매기 3D — 유선형 몸통(LatheGeometry · 등 회청색↔배 순백 캔버스
   깃털 텍스처) · 칼날형 날개(ExtrudeGeometry · 은회색 덮깃 → 검은 첫째날개깃 + 흰 반점) ·
   부채꼴 흰 꼬리 · 머리에 묻힌 반짝이는 눈 + 눈가 테 · 살짝 휜 노란 부리 + 아랫부리
   붉은 반점(괭이갈매기) · 붉은주황 다리 + 삼각형 물갈퀴 발.
   앉은 갈매기(makePerchedGull) · 나는 갈매기(makeGull, index.template.html) 공용 부품.
   외부 파일 0 · 캔버스 텍스처 5장(몸통·흰깃·날개·접은날개·꼬리) 1회 생성 후 공유.
   ══════════════════════════════════════════════════════════════ */
function gullPaintTex(w, h, draw) {
  var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  var c = cv.getContext('2d'); draw(c, w, h);
  var t = new THREE.CanvasTexture(cv);
  t.encoding = THREE.sRGBEncoding;
  t.flipY = false;                         // 캔버스 첫 줄 = uv v 0
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  try { t.anisotropy = maxAniso || 4; } catch (e) {}
  return t;
}
function gullRng(seed) {
  var s = seed || 17301;
  return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}
function gullRealMats() {
  if (TW._gullReal) return TW._gullReal;

  /* ① 몸통 깃털 — 가로(u)=꼬리→목 길이, 세로(v)=둘레(0 등 · 0.5 배 · 1 등)
     괭이갈매기: 가슴·배·목은 순백, 어깨~허리 등만 은회청색(#8c9baa~#a6b3bf) 맨틀 */
  var bodyTex = gullPaintTex(256, 256, function (c, W, H) {
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.00, '#68798a'); g.addColorStop(0.10, '#738596');
    g.addColorStop(0.24, '#bcc8d3'); g.addColorStop(0.40, '#f2f6f9');
    g.addColorStop(0.50, '#f8fafc');
    g.addColorStop(0.60, '#f2f6f9'); g.addColorStop(0.76, '#bcc8d3');
    g.addColorStop(0.90, '#738596'); g.addColorStop(1.00, '#68798a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    /* 앞쪽(목·가슴)과 꼬리 뿌리는 흰빛으로 — 회색 맨틀은 어깨에서 꼬리 앞까지만 */
    var g1 = c.createLinearGradient(W * 0.58, 0, W, 0);
    g1.addColorStop(0, 'rgba(249,251,252,0)'); g1.addColorStop(0.5, 'rgba(249,251,252,0.86)');
    g1.addColorStop(1, 'rgba(249,251,252,1)');
    c.fillStyle = g1; c.fillRect(W * 0.58, 0, W * 0.42, H);
    var g0 = c.createLinearGradient(0, 0, W * 0.15, 0);
    g0.addColorStop(0, 'rgba(249,251,252,0.96)'); g0.addColorStop(1, 'rgba(249,251,252,0)');
    c.fillStyle = g0; c.fillRect(0, 0, W * 0.15, H);
    /* 깃털 비늘 결 — 작은 반원 겹침 */
    var rnd = gullRng(17301);
    for (var i = 0; i < 520; i++) {
      var x = rnd() * W, y = rnd() * H, rw = 2.5 + rnd() * 3.5;
      var top = Math.min(1, Math.abs(y / H - 0.5) * 2);
      var str = top > 0.60 ? '90,104,118' : '170,182,194';
      c.strokeStyle = 'rgba(' + str + ',' + (0.045 + rnd() * 0.075).toFixed(3) + ')';
      c.lineWidth = 0.7 + rnd() * 0.7;
      c.beginPath(); c.arc(x, y, rw, 0.12 * Math.PI, 0.88 * Math.PI); c.stroke();
      c.fillStyle = 'rgba(255,255,255,' + (0.02 + rnd() * 0.035).toFixed(3) + ')';
      c.beginPath(); c.ellipse(x, y - rw * 0.35, rw * 0.85, rw * 0.55, 0, 0, Math.PI * 2); c.fill();
    }
  });

  /* ② 흰 깃(머리·목·가슴) — 미세한 솜깃 결 */
  var whiteTex = gullPaintTex(128, 128, function (c, W, H) {
    c.fillStyle = '#f9fbfc'; c.fillRect(0, 0, W, H);
    var rnd = gullRng(17302);
    for (var i = 0; i < 280; i++) {
      var x = rnd() * W, y = rnd() * H, l = 4 + rnd() * 7;
      c.strokeStyle = 'rgba(176,188,200,' + (0.07 + rnd() * 0.11).toFixed(3) + ')';
      c.lineWidth = 0.8 + rnd() * 0.8;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 2, y + l * 0.5, x, y + l); c.stroke();
    }
    for (var j = 0; j < 70; j++) {
      var xx = rnd() * W, yy = rnd() * H, r = 3 + rnd() * 4;
      c.strokeStyle = 'rgba(170,184,196,0.11)'; c.lineWidth = 0.9;
      c.beginPath(); c.arc(xx, yy, r, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    }
  });

  /* ③ 날개 한 장 텍스처(256×512) — 가로(u)=코드(0 뒤 가장자리 → 1 앞날개), 세로(v)=길이
     위 절반 v 0~0.5 = 안쪽 날개(어깨→손목) · 아래 절반 v 0.5~1 = 바깥 날개(손목→날개끝) */
  var wingTex = gullPaintTex(256, 512, function (c, W, H) {
    var rnd = gullRng(17303);
    /* 안쪽 날개 — 등과 이어지는 은회청색 덮깃, 뒤 가장자리는 흰빛 테 */
    var gi = c.createLinearGradient(0, 0, W, 0);
    gi.addColorStop(0.00, '#e4eaf0'); gi.addColorStop(0.09, '#aebcc9');
    gi.addColorStop(0.30, '#7c8d9c'); gi.addColorStop(0.62, '#6b7c8b');
    gi.addColorStop(0.92, '#58697a'); gi.addColorStop(1.00, '#75879a');
    c.fillStyle = gi; c.fillRect(0, 0, W, H * 0.5);
    /* 바깥 날개 — 은회색 → 끝쪽은 검은 첫째날개깃 */
    var go = c.createLinearGradient(0, H * 0.5, 0, H);
    go.addColorStop(0.00, '#6b7c8b'); go.addColorStop(0.26, '#5f7180');
    go.addColorStop(0.42, '#3f4c58'); go.addColorStop(0.56, '#1d242b');
    go.addColorStop(0.78, '#161c22'); go.addColorStop(1.00, '#0f1418');
    c.fillStyle = go; c.fillRect(0, H * 0.5, W, H * 0.5);
    /* 깃털 비늘 결 — 안쪽 날개 전체 + 바깥 날개의 회색 구간 */
    for (var i = 0; i < 900; i++) {
      var x = rnd() * W, y = rnd() * (H * 0.82);
      var spanFrac = y < H * 0.5 ? y / (H * 0.5) : (y - H * 0.5) / (H * 0.5);
      var rw = 4 + rnd() * 5;
      var dark = spanFrac < 0.42 || y < H * 0.5;
      c.strokeStyle = dark ? 'rgba(60,74,88,' + (0.05 + rnd() * 0.08).toFixed(3) + ')'
                           : 'rgba(8,10,13,' + (0.16 + rnd() * 0.14).toFixed(3) + ')';
      c.lineWidth = 0.7 + rnd() * 0.8;
      c.beginPath(); c.arc(x, y, rw, 0.12 * Math.PI, 0.88 * Math.PI); c.stroke();
      if (dark) {
        c.fillStyle = 'rgba(255,255,255,' + (0.02 + rnd() * 0.04).toFixed(3) + ')';
        c.beginPath(); c.ellipse(x, y - rw * 0.35, rw * 0.85, rw * 0.55, 0, 0, Math.PI * 2); c.fill();
      }
    }
    /* 덮깃 줄 — 날개 길이를 따라 반복되는 깃털 겹침 줄 (안쪽·바깥쪽 회색 구간) */
    for (var rr = 0; rr < 16; rr++) {
      var ry = H * (0.035 + rr * 0.0305);
      if (ry > H * 0.76) break;
      c.strokeStyle = 'rgba(58,72,86,0.16)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(W * 0.04, ry); c.quadraticCurveTo(W * 0.5, ry + 7, W * 0.97, ry + 2); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(W * 0.05, ry + 2.4); c.quadraticCurveTo(W * 0.5, ry + 9.4, W * 0.96, ry + 4.4); c.stroke();
    }
    /* 바깥 날개 회색 구간 뒤 가장자리(왼쪽) 흰 테 — 둘째날개 끝 무늬 */
    var gw = c.createLinearGradient(0, 0, W * 0.24, 0);
    gw.addColorStop(0, 'rgba(250,252,253,0.95)'); gw.addColorStop(1, 'rgba(250,252,253,0)');
    c.save(); c.beginPath(); c.rect(0, H * 0.5, W * 0.24, H * 0.5 * 0.50); c.clip();
    c.fillStyle = gw; c.fillRect(0, H * 0.5, W * 0.24, H * 0.5 * 0.50); c.restore();
    /* 검은 첫째날개깃 갈래 — 손끝 쪽으로 뻗은 깃가닥 선 */
    for (var k = 0; k < 7; k++) {
      var qx = W * (0.10 + k * 0.115), qy0 = H * (0.52 + 0.02 * (k % 3));
      var qx1 = W * (0.06 + k * 0.128), qy1 = H * (0.93 + 0.012 * (k % 2));
      c.strokeStyle = k % 2 ? 'rgba(70,80,92,0.42)' : 'rgba(6,8,11,0.55)';
      c.lineWidth = 2.2; c.beginPath(); c.moveTo(qx, qy0);
      c.quadraticCurveTo((qx + qx1) / 2 + 6, (qy0 + qy1) / 2, qx1, qy1); c.stroke();
    }
    /* 흰 반점(미러) — 괭이갈매기 첫째날개깃 끝의 작은 흰 점 2개 */
    c.fillStyle = 'rgba(247,250,252,0.96)';
    c.beginPath(); c.ellipse(W * 0.58, H * 0.5 + H * 0.5 * 0.70, 27, 10, -0.22, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(W * 0.44, H * 0.5 + H * 0.5 * 0.885, 15, 5.5, -0.28, 0, Math.PI * 2); c.fill();
  });

  /* ④ 접은 날개 텍스처(256×128) — 가로(u)=어깨→날개끝, 세로(v)=등 중심선→옆구리 가장자리 */
  var foldTex = gullPaintTex(256, 128, function (c, W, H) {
    var g = c.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0.00, '#748595'); g.addColorStop(0.40, '#6a7b8b');
    g.addColorStop(0.60, '#5e6f7f'); g.addColorStop(0.70, '#3a4653');
    g.addColorStop(0.82, '#1b2229'); g.addColorStop(1.00, '#0f1418');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    /* 등 중심선 쪽(v 0)은 밝게 — 어깨 덮깃이 겹친 빛 */
    var gt = c.createLinearGradient(0, 0, 0, H * 0.30);
    gt.addColorStop(0, 'rgba(206,218,228,0.30)'); gt.addColorStop(1, 'rgba(206,218,228,0)');
    c.fillStyle = gt; c.fillRect(0, 0, W, H * 0.30);
    /* 옆구리 가장자리(v 1) 쪽은 짙게 */
    var gv = c.createLinearGradient(0, H * 0.66, 0, H);
    gv.addColorStop(0, 'rgba(52,64,78,0)'); gv.addColorStop(1, 'rgba(52,64,78,0.52)');
    c.fillStyle = gv; c.fillRect(0, H * 0.66, W * 0.72, H * 0.34);
    /* 깃털 겹침 — 길이 방향으로 이어지는 둥근 비늘 결 + 덮깃 줄무늬 */
    var rnd = gullRng(17304);
    for (var i = 0; i < 520; i++) {
      var x = rnd() * W * 0.86, y = rnd() * H, rw = 4 + rnd() * 4.5;
      var dark = x < W * 0.66;
      c.strokeStyle = dark ? 'rgba(52,66,80,' + (0.07 + rnd() * 0.10).toFixed(3) + ')'
                           : 'rgba(6,8,11,' + (0.22 + rnd() * 0.14).toFixed(3) + ')';
      c.lineWidth = 0.7 + rnd() * 0.8;
      c.beginPath(); c.arc(x, y, rw, 0.12 * Math.PI, 0.88 * Math.PI); c.stroke();
      if (dark) {
        c.fillStyle = 'rgba(255,255,255,' + (0.025 + rnd() * 0.04).toFixed(3) + ')';
        c.beginPath(); c.ellipse(x, y - rw * 0.35, rw * 0.85, rw * 0.55, 0, 0, Math.PI * 2); c.fill();
      }
    }
    /* 접힌 둘째날개 깃줄 — 길이를 따라 흐르는 옅은 줄 3개 */
    for (var k = 1; k <= 3; k++) {
      var yy = H * (0.18 + k * 0.2);
      c.strokeStyle = 'rgba(60,74,88,0.16)'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(0, yy); c.quadraticCurveTo(W * 0.42, yy + 8, W * 0.72, yy + 16); c.stroke();
    }
    /* 흰 반점(미러) + 첫째날개깃 흰 끝 테 */
    c.fillStyle = 'rgba(247,250,252,0.94)';
    c.beginPath(); c.ellipse(W * 0.80, H * 0.34, 17, 5.5, 0.12, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(W * 0.70, H * 0.62, 10, 4, 0.1, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(238,242,246,0.55)'; c.fillRect(0, H * 0.93, W * 0.74, 2.5);
  });

  /* ⑤ 꼬리 텍스처(128×128) — 순백 부채꼴 · 깃대결 옅은 회색 줄 */
  var tailTex = gullPaintTex(128, 128, function (c, W, H) {
    c.fillStyle = '#f9fbfc'; c.fillRect(0, 0, W, H);
    var rnd = gullRng(17305);
    for (var i = 0; i < 200; i++) {
      var x = rnd() * W, y = rnd() * H, l = 6 + rnd() * 10;
      c.strokeStyle = 'rgba(168,180,192,' + (0.08 + rnd() * 0.10).toFixed(3) + ')';
      c.lineWidth = 0.8 + rnd();
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + (x - W / 2) * 0.06, y + l); c.stroke();
    }
    /* 꼬리 끝 살짝 회색 빛 테 */
    var g = c.createLinearGradient(0, H * 0.86, 0, H);
    g.addColorStop(0, 'rgba(176,188,200,0)'); g.addColorStop(1, 'rgba(158,170,184,0.34)');
    c.fillStyle = g; c.fillRect(0, H * 0.86, W, H * 0.14);
  });

  function std(o) {
    var m = new THREE.MeshStandardMaterial(o);
    if (o.color != null) m.color.convertSRGBToLinear();
    return m;
  }
  TW._gullReal = {
    body: new THREE.MeshStandardMaterial({ map: bodyTex, roughness: 0.86, metalness: 0.02 }),
    white: new THREE.MeshStandardMaterial({ map: whiteTex, roughness: 0.86, metalness: 0.02 }),
    wing: new THREE.MeshStandardMaterial({ map: wingTex, roughness: 0.82, metalness: 0.02, side: THREE.DoubleSide }),
    fold: new THREE.MeshStandardMaterial({ map: foldTex, roughness: 0.84, metalness: 0.02, side: THREE.DoubleSide }),
    tail: new THREE.MeshStandardMaterial({ map: tailTex, roughness: 0.86, metalness: 0.02, side: THREE.DoubleSide }),
    beak: std({ color: 0xf2b22c, roughness: 0.42, metalness: 0.08 }),
    beakRed: std({ color: 0xd6352a, roughness: 0.50, metalness: 0.02 }),
    eye: std({ color: 0x10151a, roughness: 0.12, metalness: 0.30 }),
    eyeRing: std({ color: 0xc0462c, roughness: 0.50, metalness: 0.04 }),
    leg: std({ color: 0xea9a3a, roughness: 0.55, metalness: 0.04 }),
    glint: new THREE.MeshBasicMaterial({ color: 0xffffff })
  };
  return TW._gullReal;
}

/* 유선형 몸통 — 프로파일 [x(꼬리→목), r] 을 X축 둘레로 회전(LatheGeometry).
   UV = (길이 u 0→1, 둘레 v: 등 0/1 · 옆 0.25/0.75 · 배 0.5) 로 다시 매핑 */
function gullLatheBody(profile, seg) {
  var pts = [], i;
  for (i = 0; i < profile.length; i++) pts.push(new THREE.Vector2(Math.max(0.0006, profile[i][1]), profile[i][0]));
  var geo = new THREE.LatheGeometry(pts, seg || 22);
  geo.rotateZ(-Math.PI / 2);
  var pos = geo.attributes.position, uv = geo.attributes.uv;
  var x0 = profile[0][0], x1 = profile[profile.length - 1][0];
  for (i = 0; i < pos.count; i++) {
    var px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    var u = Math.min(1, Math.max(0, (px - x0) / (x1 - x0)));
    var ang = Math.atan2(py, pz);
    var v = ((Math.PI / 2 - ang) / (Math.PI * 2) + 1) % 1;
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  return geo;
}

/* 칼날형 날개 한 장 — shape(x=코드: 앞+, y=날개 길이) → ExtrudeGeometry(두께 thin)
   UV=(코드 u, 길이 v) 재매핑(vBase 0 안쪽날개 · 0.5 바깥날개 → 한 장 텍스처 512) · 캐머 아치 */
function gullWingGeo(buildShape, thick, xmin, xmax, span, vBase, arch) {
  var sh = new THREE.Shape(); buildShape(sh);
  var geo = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false, curveSegments: 12 });
  geo.translate(0, 0, -thick / 2);
  var pos = geo.attributes.position, uv = geo.attributes.uv, i;
  var spanW = (typeof span === 'number') ? span : (span[0] || 1);
  var vSpan = (typeof span === 'number') ? 0.5 : (span[1] || 0.5);
  for (i = 0; i < pos.count; i++) {
    var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    var ct = Math.min(1, Math.max(0, (x - xmin) / (xmax - xmin)));
    if (arch) pos.setZ(i, z + arch * Math.sin(Math.PI * ct) * (0.35 + 0.65 * Math.min(1, y / spanW)));
    var uu = Math.min(1, Math.max(0, (x - xmin) / (xmax - xmin)));
    var vv = vBase + vSpan * Math.min(1, Math.max(0, y / spanW));
    uv.setXY(i, uu, vv);
  }
  pos.needsUpdate = true; uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/* 부채꼴 꼬리 — 납작한 쐐기판(ExtrudeGeometry). 로컬 -X(뒤)로 뻗고 Z 좌우 대칭 */
function gullTailGeo(len, halfRoot, halfTip, thick) {
  var sh = new THREE.Shape();
  sh.moveTo(0, halfRoot);
  sh.quadraticCurveTo(len * 0.55, halfRoot * 0.9 + halfTip * 0.55, len, halfTip);
  sh.quadraticCurveTo(len * 1.03, 0, len, -halfTip);
  sh.quadraticCurveTo(len * 0.55, -(halfRoot * 0.9 + halfTip * 0.55), 0, -halfRoot);
  sh.lineTo(0, halfRoot);
  var geo = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false, curveSegments: 10 });
  geo.translate(0, 0, -thick / 2);
  geo.rotateX(Math.PI / 2);           // (x,y,z) → (x,-z,y)
  geo.rotateY(Math.PI);               // → (-x,-z,-y) : 뒤(-X)로 뻗고 두께는 Y
  var pos = geo.attributes.position, uv = geo.attributes.uv;
  for (var i = 0; i < pos.count; i++) {
    var u = Math.min(1, Math.max(0, (-pos.getZ(i) + halfTip) / (2 * halfTip)));
    var v = Math.min(1, Math.max(0, (-pos.getX(i)) / len));
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/* 부리 — 살짝 아래로 휜 노란 윗부리 + 짧은 아랫부리 + 아랫부리 끝 붉은 반점.
   로컬 +X 로 뻗는다 · beak.userData.tip(Object3D) = 부리 끝 */
function gullBeak(len, r0, hook, M) {
  var g = new THREE.Group();
  function mand(lenK, rK, yOff, hookK) {
    var L = len * lenK, pts = [], n = 8, i;
    for (i = 0; i <= n; i++) {
      var t = i / n;
      var r = r0 * rK * (t < 0.5 ? 1 - 0.36 * (t / 0.5) : 0.64 * Math.pow(Math.max(0, 1 - (t - 0.5) / 0.5), 0.9) + 0.015);
      pts.push(new THREE.Vector2(Math.max(0.0025, r), t * L));
    }
    var geo = new THREE.LatheGeometry(pts, 10);
    geo.rotateZ(-Math.PI / 2);                   // +Y 축 → +X
    var p = geo.attributes.position;
    for (i = 0; i < p.count; i++) {
      var x = p.getX(i), t2 = Math.max(0, Math.min(1, x / L));
      p.setY(i, p.getY(i) * 0.84 + yOff - hook * hookK * Math.pow(t2, 2.3));
      p.setZ(i, p.getZ(i) * 0.9);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
    return geo;
  }
  var upper = new THREE.Mesh(mand(1.0, 1.0, 0, 1.0), M.beak); g.add(upper);
  var lower = new THREE.Mesh(mand(0.88, 0.70, -r0 * 0.40, 0.62), M.beak); g.add(lower);
  var spot = new THREE.Mesh(new THREE.SphereGeometry(r0 * 0.42, 8, 6), M.beakRed);
  spot.position.set(len * 0.79, -r0 * 0.44 - hook * 0.30, 0);
  spot.scale.set(1.7, 0.9, 1.15);
  g.add(spot);
  var tip = new THREE.Object3D();
  tip.position.set(len, -hook, 0);
  g.add(tip);
  g.userData.tip = tip; g.userData.upper = upper; g.userData.lower = lower;
  return g;
}

/* 삼각형 물갈퀴 발 — heel(0,0) 에서 +X 로 세 발가락 · 막은 안쪽으로 오목(ExtrudeGeometry) */
function gullFootGeo(len, spread, thick) {
  var sh = new THREE.Shape();
  sh.moveTo(0, 0.010);
  sh.quadraticCurveTo(len * 0.45, spread * 0.30, len * 0.86, spread * 0.94);
  sh.quadraticCurveTo(len * 0.80, spread * 0.52, len, 0.013);
  sh.lineTo(len, -0.013);
  sh.quadraticCurveTo(len * 0.80, -spread * 0.52, len * 0.86, -spread * 0.94);
  sh.quadraticCurveTo(len * 0.45, -spread * 0.30, 0, -0.010);
  sh.lineTo(0, 0.010);
  var geo = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false, curveSegments: 8 });
  geo.rotateX(Math.PI / 2);          // (x,y,z) → (x,-z,y): shape y → Z, 두께 z → -Y(0~-thick)
  geo.translate(0, thick, 0);        // 발바닥(y=0) ~ 윗면(y=thick)
  return geo;
}

/* 몸통 프로파일 [x, r] 에서 x 위치의 몸통 반지름(선형 보간 · 꼬리 뒤는 가늘게) */
function gullBodyRadiusAt(profile, x) {
  if (x <= profile[0][0]) return Math.max(0.018, profile[0][1] * 0.6);
  for (var i = 1; i < profile.length; i++) {
    if (x <= profile[i][0]) {
      var a = profile[i - 1], b = profile[i], k = (x - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return a[1] + (b[1] - a[1]) * k;
    }
  }
  return profile[profile.length - 1][1];
}
/* 접힌 날개 껍질 — 몸통 둘레 곡면을 따라 등 양옆을 감싸며 뒤로 뾰족하게 모이는 날개(검은 끝깃).
   uv: u = 어깨→날개끝(0→1), v = 등 중심선→옆구리 가장자리(0→1). 몸통 로컬 좌표계 그대로 만든다. */
function gullFoldedWingGeo(profile, x0, len, w0, phi0, gap, nS, nT, lead) {
  var n = nS || 16, m = nT || 5, pos = [], uv = [], idx = [], i, j;
  var ld = lead || 0;
  for (i = 0; i <= n; i++) {
    var s = i / n;
    var W = w0 * Math.pow(1 - s, 0.70) + 0.010;              // 어깨 아래 폭 → 끝은 뾰족
    for (j = 0; j <= m; j++) {
      var t = j / m;
      var x = x0 - len * s - ld * t * t;                    // 앞 가장자리는 옆구리로 갈수록 부드럽게 뒤로 휜다
      var R = Math.max(0.020, gullBodyRadiusAt(profile, x)) + gap;
      var phi = phi0 + (W * t) / R;
      pos.push(x, R * Math.cos(phi), R * Math.sin(phi));
      uv.push(s, t);
    }
  }
  for (i = 0; i < n; i++) {
    for (j = 0; j < m; j++) {
      var a = i * (m + 1) + j, b = a + m + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/* 난간 기둥 위에 앉은 갈매기 — 발바닥이 로컬 y=0 에 닿는다(서 있는 자세) */
function makePerchedGull(scale) {
  var M = gullRealMats();
  var g = new THREE.Group();
  var S = scale || 1;

  /* ① 다리·물갈퀴 발 — 기둥 꼭대기에 딛는다(y 0~0.16), 몸통 아랫배에 빈틈없이 연결 */
  var footGeo = gullFootGeo(0.082, 0.038, 0.010);
  [-1, 1].forEach(function (sd) {
    var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0115, 0.165, 8), M.leg);
    leg.position.set(0.006, 0.083, sd * 0.036);
    leg.rotation.z = 0.07; leg.rotation.x = -sd * 0.08;
    g.add(leg);
    var foot = new THREE.Mesh(footGeo, M.leg);
    foot.position.set(0.010, 0, sd * 0.039);
    foot.rotation.y = -sd * 0.20;
    g.add(foot);
  });

  /* ② 유선형 몸통 — 가슴 풍만 · 뒤로 매끈하게 좁아지는 LatheGeometry + 깃털 텍스처 */
  var bodyG = new THREE.Group();
  bodyG.position.y = 0.222;
  g.add(bodyG);
  var bodyProf = [
    [-0.244, 0.002], [-0.228, 0.030], [-0.195, 0.058], [-0.130, 0.078], [-0.040, 0.086],
    [0.045, 0.086], [0.105, 0.078], [0.150, 0.062], [0.180, 0.042], [0.190, 0.020], [0.193, 0.002]
  ];
  var body = new THREE.Mesh(gullLatheBody(bodyProf, 22), M.body);
  bodyG.add(body);

  /* ③ 부채꼴 순백 꼬리 — 뒤로 살짝 내려가며 퍼진 쐐기판 */
  var tail = new THREE.Mesh(gullTailGeo(0.215, 0.042, 0.105, 0.012), M.tail);
  tail.position.set(-0.205, 0.012, 0);
  tail.rotation.z = 0.10;
  bodyG.add(tail);

  /* ④ 접은 날개 — 등 둘레 곡면을 따라 옆구리까지 감싸며 뒤로 뾰족하게 모이는 날개(검은 끝깃+흰 반점)
     피벗이 몸통 중심(0,0,0)이라 rotation.x 로 날개를 몸통 축 둘레로 들어 올린다(퍼덕·환영 몸짓) */
  var wings = [];
  var foldGeo = gullFoldedWingGeo(bodyProf, 0.070, 0.470, 0.150, 0.10, 0.006, 18, 6, 0.050);
  [-1, 1].forEach(function (sd) {
    var wp = new THREE.Group();
    wp.scale.z = sd;
    wp.add(new THREE.Mesh(foldGeo, M.fold));
    wp.userData.sd = sd;
    bodyG.add(wp);
    wings.push(wp);
  });

  /* ⑤ 목·머리 — 몸통과 매끄럽게 이어지는 가는 목 + 둥글고 단정한 머리 */
  var neck = new THREE.Group();
  neck.position.set(0.105, 0.052, 0);
  bodyG.add(neck);
  var neckMesh = new THREE.Mesh(gullLatheBody([[-0.020, 0.052], [0.010, 0.043], [0.040, 0.032], [0.075, 0.029], [0.108, 0.033]], 14), M.white);
  neckMesh.rotation.z = Math.PI / 2;             // +X → +Y : 목이 위로 선다
  neck.add(neckMesh);
  var head = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), M.white);
  head.scale.set(0.060, 0.058, 0.056);
  head.position.set(0.038, 0.120, 0);
  neck.add(head);
  /* 눈 — 머리 측면에 자연스럽게 묻힌 작고 반짝이는 어두운 눈 + 붉은빛 눈가 테 + 작은 반짝임 */
  [-1, 1].forEach(function (sd) {
    var eye = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 10, 8), M.eye);
    eye.position.set(0.067, 0.132, sd * 0.0440);
    neck.add(eye);
    var ring = new THREE.Mesh(new THREE.TorusGeometry(0.0112, 0.0019, 6, 14), M.eyeRing);
    ring.position.set(0.067, 0.132, sd * 0.0458);
    ring.rotation.y = sd * 0.34;
    neck.add(ring);
    var glint = new THREE.Mesh(new THREE.SphereGeometry(0.0028, 6, 5), M.glint);
    glint.position.set(0.0705, 0.1355, sd * 0.0522);
    neck.add(glint);
  });
  /* 부리 — 노란 살짝 휜 부리(+아랫부리 붉은 반점) · rotation.z 로 벌린다(기존 규약 유지) */
  var beakPivot = new THREE.Group();
  beakPivot.position.set(0.082, 0.110, 0);
  var beakInner = new THREE.Group();
  beakInner.rotation.z = Math.PI / 2;            // 부리 +X → +Y
  var beakObj = gullBeak(0.135, 0.026, 0.032, M);
  beakInner.add(beakObj);
  beakPivot.add(beakInner);
  beakPivot.rotation.z = -Math.PI / 2 - 0.06;
  neck.add(beakPivot);

  g.scale.setScalar(S);
  g.userData.body = bodyG;
  g.userData.neck = neck;
  g.userData.wings = wings;
  g.userData.beak = beakPivot;          // (?v=171) 우는 몸짓 — 부리를 살짝 벌린다
  g.userData.beakObj = beakObj;
  g.userData.beakTip = beakObj.userData.tip;
  return g;
}

/* ══════════════════════════════════════════════════════════════
   🕊️ (?v=171) 해변 데크 갈매기 교감 · 착지 · 새우깡 준비대
   ══════════════════════════════════════════════════════════════ */
var GULL_K = {
  PERCH_NEAR: 6.2,                     // 앉은 갈매기가 플레이어를 알아보는 거리(m)
  TAKE_R: 3.3,                         // 새우깡 준비대 앞에서 버튼이 뜨는 거리(m)
  GIVE_R: 3.8,                         // '갈매기에게 주기' 로 바뀌는 거리(m)
  STAND: { x: 62.3, z: 51.0, ry: -Math.PI / 2, r: 0.55 },   // 동쪽 난간 안쪽 — 앉은 갈매기 옆
  RAIL_Y: 1.20,                        // 난간 손잡이 윗면 (DECK_Y 기준)
  TERR: { x0: 25.2, x1: 65.2, z0: 42.8, z1: 79.2 }
};
var GULL_ACTS = { nod: { dur: 0.95 }, tilt: { dur: 1.15 }, hop: { dur: 0.55 }, flap: { dur: 0.95 }, call: { dur: 0.85 } };

function gullMakeTex(w, h, draw) {
  var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  var c = cv.getContext('2d');
  draw(c, w, h);
  var t = new THREE.CanvasTexture(cv);
  t.encoding = THREE.sRGBEncoding;
  try { t.anisotropy = maxAniso || 4; } catch (e) {}
  return t;
}

function gullSnackMats() {
  if (TW._gullSnackMats) return TW._gullSnackMats;
  var L = twLuxMats();
  var signTex = gullMakeTex(1024, 256, function (c, w, h) {
    var g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#ff8a1f'); g.addColorStop(0.55, '#e8451a'); g.addColorStop(1, '#b8200e');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,232,170,.92)'; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '900 112px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    c.lineWidth = 12; c.strokeStyle = 'rgba(84,18,4,.85)';
    c.strokeText('🦐 새우깡', w / 2, 94); c.fillStyle = '#fff6d8'; c.fillText('🦐 새우깡', w / 2, 94);
    c.font = '800 42px "Pretendard","Apple SD Gothic Neo",sans-serif';
    c.fillStyle = '#ffe7a6'; c.fillText('Shrimp Snacks · かっぱえびせん', w / 2, 198);
  });
  var bagTex = gullMakeTex(256, 256, function (c, w, h) {
    var g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ffa32a'); g.addColorStop(0.45, '#f25a1c'); g.addColorStop(1, '#c22810');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,243,205,.96)'; c.fillRect(0, 0, w, 24); c.fillRect(0, h - 24, w, 24);
    c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(w / 2, 116, 56, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#c83a14'; c.lineWidth = 7; c.beginPath(); c.arc(w / 2, 116, 56, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#c42410'; c.font = '900 46px "Pretendard","Malgun Gothic",sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('새우깡', w / 2, 118);
    c.font = '800 20px sans-serif'; c.fillStyle = '#fff3d0'; c.fillText('SHRIMP SNACK', w / 2, 210);
  });
  var weaveTex = gullMakeTex(128, 128, function (c, w, h) {
    c.fillStyle = '#b9864a'; c.fillRect(0, 0, w, h);
    for (var y = 0; y < h; y += 16) {
      for (var x = 0; x < w; x += 16) {
        c.fillStyle = (((x + y) / 16) % 2) ? 'rgba(92,58,22,.42)' : 'rgba(255,226,172,.34)';
        c.fillRect(x, y, 15, 13);
        c.fillStyle = 'rgba(72,42,14,.38)'; c.fillRect(x + 7, y, 2, 13);
      }
      c.fillStyle = 'rgba(60,34,10,.45)'; c.fillRect(0, y + 14, w, 2);
    }
  });
  weaveTex.wrapS = weaveTex.wrapT = THREE.RepeatWrapping; weaveTex.repeat.set(3, 1);
  TW._gullSnackMats = {
    wood: L.walnut, brass: L.brass, champagne: L.champagne,
    sign: new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false }),
    signBack: new THREE.MeshBasicMaterial({ color: 0x7c2212 }),
    bag: new THREE.MeshStandardMaterial({ map: bagTex, roughness: 0.52, metalness: 0.04 }),
    basket: new THREE.MeshStandardMaterial({ map: weaveTex, roughness: 0.92, metalness: 0.0, side: THREE.DoubleSide }),
    basketRim: new THREE.MeshStandardMaterial({ color: 0x8f6332, roughness: 0.86, metalness: 0.02 }),
    snack: new THREE.MeshStandardMaterial({ color: 0xf7a12e, roughness: 0.58, metalness: 0.02, emissive: 0x4a2000, emissiveIntensity: 0.32 })
  };
  return TW._gullSnackMats;
}

/* 해변 데크 한쪽(동쪽 난간 안쪽) 새우깡 준비대 — 낮은 나무 테이블 + 바구니 + 봉지 + 작은 팻말 */
function buildGullSnackStand(deckGroup, DECK_Y) {
  if (TW.gullStand) return TW.gullStand;
  var SM = gullSnackMats(), S = GULL_K.STAND;
  var g = new THREE.Group(); g.name = 'gull-snack-stand';
  g.position.set(S.x, DECK_Y, S.z); g.rotation.y = S.ry;

  /* ① 낮은 나무 테이블 — 상판·선반·다리 4개를 mergeGeos 로 1메시(드로우콜 1) */
  var tbl = new THREE.Mesh(mergeGeos([
    { geo: new THREE.BoxGeometry(1.22, 0.06, 0.64), pos: [0, 0.63, 0] },
    { geo: new THREE.BoxGeometry(1.08, 0.045, 0.5), pos: [0, 0.2, 0] },
    { geo: new THREE.BoxGeometry(0.06, 0.6, 0.06), pos: [-0.55, 0.3, -0.26] },
    { geo: new THREE.BoxGeometry(0.06, 0.6, 0.06), pos: [0.55, 0.3, -0.26] },
    { geo: new THREE.BoxGeometry(0.06, 0.6, 0.06), pos: [-0.55, 0.3, 0.26] },
    { geo: new THREE.BoxGeometry(0.06, 0.6, 0.06), pos: [0.55, 0.3, 0.26] },
    { geo: new THREE.BoxGeometry(1.22, 0.026, 0.03), pos: [0, 0.612, 0.33] }
  ]), SM.wood);
  g.add(tbl);

  /* ② 바구니 — 짜임 텍스처 원통 + 바닥 + 테두리 링 */
  var bskX = -0.3, bskZ = 0.02, bskY = 0.66;
  var bsk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.24, 16, 1, true), SM.basket);
  bsk.position.set(bskX, bskY + 0.12, bskZ); g.add(bsk);
  var bskB = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), SM.basketRim);
  bskB.rotation.x = -Math.PI / 2; bskB.position.set(bskX, bskY + 0.012, bskZ); g.add(bskB);
  var rim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.022, 6, 18), SM.basketRim);
  rim.rotation.x = Math.PI / 2; rim.position.set(bskX, bskY + 0.24, bskZ); g.add(rim);

  /* ③ 새우깡 봉지 5개 — InstancedMesh 1콜(바구니 안 3 + 테이블 위 2) */
  var bags = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.235, 0.055), SM.bag, 5);
  var dm = new THREE.Object3D();
  var bagDefs = [
    [bskX - 0.08, bskY + 0.19, bskZ + 0.02, 0.16, -0.22, 0.25],
    [bskX + 0.07, bskY + 0.22, bskZ - 0.03, -0.12, 0.2, -0.3],
    [bskX + 0.0, bskY + 0.25, bskZ + 0.06, 0.1, 0.05, 0.12],
    [0.18, bskY + 0.118, 0.08, -0.12, 0.3, 0.06],
    [0.34, bskY + 0.118, -0.08, 0.1, -0.22, -0.08]
  ];
  for (var bi = 0; bi < bagDefs.length; bi++) {
    var bd = bagDefs[bi];
    dm.position.set(bd[0], bd[1], bd[2]); dm.rotation.set(bd[3], bd[4], bd[5]); dm.scale.set(1, 1, 1);
    dm.updateMatrix(); bags.setMatrixAt(bi, dm.matrix);
  }
  bags.instanceMatrix.needsUpdate = true; g.add(bags);

  /* ④ 새우깡 조각 9개 — Torus 조각 InstancedMesh 1콜 (테이블에 흘린 것 + 바구니 위) */
  var sticks = new THREE.InstancedMesh(new THREE.TorusGeometry(0.065, 0.021, 6, 10, 2.1), SM.snack, 9);
  var stickDefs = [
    [0.06, bskY + 0.026, 0.24, Math.PI / 2, 0, 0.4], [0.2, bskY + 0.026, 0.26, Math.PI / 2, 0, -0.8],
    [0.32, bskY + 0.026, 0.2, Math.PI / 2, 0, 1.5], [0.42, bskY + 0.026, 0.06, Math.PI / 2, 0, 2.2],
    [0.11, bskY + 0.026, 0.12, Math.PI / 2, 0, 0.9], [0.38, bskY + 0.026, -0.2, Math.PI / 2, 0, 0.1],
    [bskX + 0.05, bskY + 0.285, bskZ + 0.02, 0.9, 0.4, 0.3], [bskX - 0.1, bskY + 0.275, bskZ + 0.08, 1.1, -0.3, 1.2],
    [bskX + 0.12, bskY + 0.27, bskZ - 0.08, 0.8, 0.8, 0.5]
  ];
  for (var si = 0; si < stickDefs.length; si++) {
    var sd = stickDefs[si];
    dm.position.set(sd[0], sd[1], sd[2]); dm.rotation.set(sd[3], sd[4], sd[5]); dm.scale.set(1.15, 1.15, 1.15);
    dm.updateMatrix(); sticks.setMatrixAt(si, dm.matrix);
  }
  sticks.instanceMatrix.needsUpdate = true; g.add(sticks);

  /* ⑤ 작은 팻말 — 준비대 안쪽에 낮게 붙은 간판 (KO·EN·JA) */
  var posts = new THREE.Mesh(mergeGeos([
    { geo: new THREE.BoxGeometry(0.04, 0.46, 0.04), pos: [-0.4, 0.89, -0.275] },
    { geo: new THREE.BoxGeometry(0.04, 0.46, 0.04), pos: [0.4, 0.89, -0.275] }
  ]), SM.wood);
  g.add(posts);
  var sign = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.24), SM.sign);
  sign.position.set(0, 1.03, -0.252); g.add(sign);
  var signBack = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.24), SM.signBack);
  signBack.position.set(0, 1.03, -0.256); signBack.rotation.y = Math.PI; g.add(signBack);

  deckGroup.add(g);
  TW.gullStand = g;
  state.colliders.push({ type: 'circle', x: S.x, z: S.z, r: S.r, level: 1 });
  return g;
}

/* 던지는 새우깡 조각·손에 든 조각·하트/음표 파티클 풀 + 버튼 DOM */
function gullBuildExtras(g, DECK_Y) {
  var G = TW.gullPlay, SM = gullSnackMats();
  var fg = new THREE.TorusGeometry(0.085, 0.03, 6, 10, 2.05);
  for (var i = 0; i < 3; i++) {
    var m = new THREE.Mesh(fg, SM.snack);
    m.visible = false; m.rotation.order = 'YXZ';
    g.add(m); G.foodPool.push(m);
  }
  var hm = new THREE.Mesh(fg, SM.snack);
  hm.visible = false; hm.scale.setScalar(1.15); hm.rotation.order = 'YXZ';
  g.add(hm); G.heldMesh = hm;

  var heartTex = gullMakeTex(64, 64, function (c, w, h) {
    c.clearRect(0, 0, w, h); c.font = '900 48px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#ff5d7a'; c.fillText('\u2665', w / 2, h / 2 + 2);
  });
  var noteTex = gullMakeTex(64, 64, function (c, w, h) {
    c.clearRect(0, 0, w, h); c.font = '900 46px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#ffe07a'; c.fillText('\u266a', w / 2, h / 2 + 2);
  });
  for (var j = 0; j < 4; j++) {
    var hMat = new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false, toneMapped: false });
    var nMat = new THREE.SpriteMaterial({ map: noteTex, transparent: true, depthWrite: false, toneMapped: false });
    var sp = new THREE.Sprite(hMat);
    sp.visible = false; sp.scale.set(0.3, 0.3, 1);
    g.add(sp);
    G.fx.push({ sp: sp, heartMat: hMat, noteMat: nMat, t0: 0, dur: 1.35, on: false, x: 0, y0: 0, z: 0 });
  }
}

function gullInjectCss() {
  if (document.getElementById('gullSnackCss')) return;
  var st = document.createElement('style'); st.id = 'gullSnackCss';
  st.textContent = [
    /* 📱 (?v=174) 회장님 지시 "캐릭터 가리는 단추는 항상 제일밑으로" — 새우깡 챙기기/주기/던지기 단추가 bottom 98px 에서 캐릭터 다리를 가리던 것을
       맨 아래(고지 줄 바로 위 24px · 조이스틱 ↔ 오른쪽 단추 줄 사이 안전 칸 가운데 = left calc(50% - 10px))로 내렸다. */
    '#gullSnackBtn{position:fixed;left:calc(50% - 10px);transform:translateX(-50%);bottom:calc(24px + env(safe-area-inset-bottom));z-index:14;display:none;align-items:center;gap:5px;border:1.5px solid rgba(255,214,122,.9);background:linear-gradient(140deg,rgba(122,38,12,.92),rgba(70,20,8,.92));color:#fff1cf;font-family:inherit;font-size:12.5px;font-weight:900;letter-spacing:-.2px;border-radius:999px;padding:9px 15px;line-height:1.2;box-shadow:0 8px 22px rgba(4,10,20,.42);white-space:nowrap;-webkit-tap-highlight-color:transparent;cursor:pointer;backdrop-filter:blur(6px)}',
    '#gullSnackBtn.show{display:inline-flex}',
    '#gullSnackBtn:active{transform:translateX(-50%) scale(.95)}',
    'body.modal-open #gullSnackBtn,body.tower-view #gullSnackBtn,body.dk-zen #gullSnackBtn,body.dk-riding #gullSnackBtn,body.dk-island #gullSnackBtn,body.pg-fly #gullSnackBtn,body.ddl-show-active #gullSnackBtn{display:none!important}',
    '@media (max-width:400px){#gullSnackBtn{font-size:12px;padding:8px 13px}}'
  ].join('\n');
  document.head.appendChild(st);
  var btn = document.createElement('button');
  btn.type = 'button'; btn.id = 'gullSnackBtn'; btn.setAttribute('aria-live', 'polite');
  btn.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); gullButtonClick(); });
  document.body.appendChild(btn);
  TW.gullPlay.btn = btn;
}

/* ── 🕊️ (?v=171) 공용 도우미 ── */
function gullTurn(cur, target, maxStep) {
  var d = target - cur;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  if (Math.abs(d) <= maxStep) return target;
  return cur + (d > 0 ? maxStep : -maxStep);
}
function gullClampTerrace(x, z) {
  var T = GULL_K.TERR;
  return { x: Math.max(T.x0 + 0.3, Math.min(T.x1 - 0.3, x)), z: Math.max(T.z0 + 0.3, Math.min(T.z1 - 0.3, z)) };
}
/* 2차 베지어 — 출발 → 위로 솟은 제어점 → 도착 */
function gullArcPos(from, to, up, k) {
  var cx = (from.x + to.x) * 0.5, cz = (from.z + to.z) * 0.5;
  var cy = Math.max(from.y, to.y) + up;
  var u = 1 - k;
  return {
    x: u * u * from.x + 2 * u * k * cx + k * k * to.x,
    y: u * u * from.y + 2 * u * k * cy + k * k * to.y,
    z: u * u * from.z + 2 * u * k * cz + k * k * to.z
  };
}
/* (?v=173) 나는 갈매기 다리 자세 — tuck 0: 서기(물갈퀴 발이 데크에 닿음) ~ 1: 날 때 뒤로 접기 */
function gullLegsPose(b, tuck) {
  var L = b.g.userData.legs; if (!L) return;
  var tk = tuck || 0;
  L.rotation.z = -1.45 * tk;
  var ft = b.g.userData.feet;                      // 물갈퀴 발끝은 뒤(-X)로 나란히 접힌다
  if (ft) for (var i = 0; i < ft.length; i++) ft[i].rotation.z = -1.57 * tk;
}
/* 나는 갈매기 날개 자세 — ang: 활공·날갯짓 각(양수=위로 V), fold: 0(펼침)~1(등에 접기)
   (?v=173) 새 칼날형 날개는 접을 때 어깨에서 뒤로 90° 가까이 돌리고 폭·길이를 줄여 등 위에 얹는다 */
function gullWingsPose(b, ang, fold) {
  var wg = b.g.userData.wings;
  if (!wg || wg.length !== 2) return;
  var f = fold || 0, fly = 1 - f;
  var shell = b.g.userData.foldShell, useShell = f > 0.8;     // (?v=173) 착지 자세에선 접힌 날개 껍질로 바꿔 입는다
  if (shell) shell.visible = useShell;
  for (var i = 0; i < 2; i++) {
    var w = wg[i], sd = w.userData.sign;
    w.visible = !useShell;
    w.rotation.x = ang * sd * fly;
    w.rotation.y = sd * 1.42 * fly;
    w.rotation.z = 0;
    w.scale.x = 1; w.scale.z = sd;
    w.position.y = w.userData.py || 0.118; w.position.z = 0;
    if (w.userData.outer) w.userData.outer.rotation.y = -0.17 * fly;   // 펼치면 손목이 앞으로 꺾인 M자
  }
}
function gullSpotTaken(x, z) {
  var D = TW.deckGulls;
  for (var i = 0; i < D.fly.length; i++) {
    var b = D.fly[i]; if (b.mode === 'circle') continue;
    var tx = b.spot ? b.spot.x : b.g.position.x, tz = b.spot ? b.spot.z : b.g.position.z;
    if (Math.hypot(tx - x, tz - z) < 0.85) return true;
  }
  return false;
}
function gullFreeSpotNear(fx, fz, t) {
  var offs = [[1.35, 0.35], [-1.3, 0.5], [0.35, 1.4], [0.3, -1.35], [1.7, -0.7], [-1.55, -0.75],
              [1.1, 1.1], [-1.0, 1.05], [2.25, 0.55], [-2.15, 0.8], [0.6, 2.3], [-0.55, -2.25]];
  var T = GULL_K.TERR, n = offs.length, st = Math.floor(Math.random() * n);
  for (var k = 0; k < n; k++) {
    var o = offs[(st + k) % n];
    var x = fx + o[0], z = fz + o[1];
    if (x < T.x0 || x > T.x1 || z < T.z0 || z > T.z1) continue;
    if (Math.hypot(x - GULL_K.STAND.x, z - GULL_K.STAND.z) < 1.0) continue;
    if (gullSpotTaken(x, z)) continue;
    return { x: x, z: z, rail: false, ry: 0 };
  }
  return null;
}
function gullPickFreeSpot(t) {
  var G = TW.gullPlay, n = G.spots.length, st = Math.floor(Math.random() * n);
  for (var k = 0; k < n; k++) {
    var s = G.spots[(st + k) % n];
    if (gullSpotTaken(s.x, s.z)) continue;
    return { x: s.x, z: s.z, rail: s.rail, ry: s.ry };
  }
  return null;
}
function gullPickCircleGull(t, nearPos) {
  var D = TW.deckGulls, best = null, bs = 1e9;
  for (var i = 0; i < D.fly.length; i++) {
    var b = D.fly[i];
    if (b.mode !== 'circle' || t < b.restUntil) continue;
    var s = nearPos ? Math.hypot(b.g.position.x - nearPos.x, b.g.position.z - nearPos.z) : Math.random() * 100;
    if (s < bs) { bs = s; best = b; }
  }
  return best;
}
function gullLandAt(b, spot, t, stay) {
  var G = TW.gullPlay;
  b.mode = 'approach'; b.t0 = t; b.dur = 2.1 + Math.random() * 0.7;
  b.from = { x: b.g.position.x, y: b.g.position.y, z: b.g.position.z };
  b.to = { x: spot.x, y: (spot.rail ? G.DECK_Y + GULL_K.RAIL_Y : G.DECK_Y) + b.landLo, z: spot.z };
  b.spot = spot; b.stay = stay || 10;
  b.leaveAt = t + b.dur + b.stay;
  b.food = null; b.eatT0 = 0;
}
function gullTakeOff(b, t) {
  if (b.food && b.food.claim === b) b.food.claim = null;
  b.food = null;
  b.mode = 'takeoff'; b.t0 = t; b.dur = 1.85;
  b.from = { x: b.g.position.x, y: b.g.position.y, z: b.g.position.z };
  var tRes = t + b.dur;
  var azT = b.az + tRes * b.sp;
  b.resumeAz = azT;
  var rr = b.r + Math.sin(tRes * 0.19 + b.ph) * b.dr;
  b.to = { x: b.cx + Math.sin(azT) * rr, y: b.y + Math.sin(tRes * 0.31 + b.ph) * 0.9, z: b.cz - Math.cos(azT) * rr };
}
function gullNearestGull(a, maxD) {
  var D = TW.deckGulls;
  if (!D) return null;
  var best = null, bd = maxD || 1e9;
  D.perch.forEach(function (p) {
    if (p.mode !== 'post') return;
    var d = Math.hypot(a.x - p.home.x, a.z - p.home.z);
    if (d < bd) { bd = d; best = { kind: 'perch', o: p, d: d }; }
  });
  D.fly.forEach(function (b) {
    if (b.mode === 'circle' || b.mode === 'approach' || b.mode === 'takeoff') return;
    var d = Math.hypot(a.x - b.g.position.x, a.z - b.g.position.z);
    if (d < bd) { bd = d; best = { kind: 'fly', o: b, d: d }; }
  });
  return best;
}
function gullThrowTarget(a) {
  var near = gullNearestGull(a, 6.0), tx, tz, intended = null;
  /* 바라보는 쪽에 앉은 갈매기가 있으면 그 갈매기에게 우선 준다 */
  var fx0 = Math.sin(state.yaw), fz0 = Math.cos(state.yaw), aimPerch = null, ad = 5.6;
  TW.deckGulls.perch.forEach(function (p) {
    if (p.mode !== 'post') return;
    var qx = p.home.x - a.x, qz = p.home.z - a.z, ql = Math.hypot(qx, qz) || 1;
    var facing = (qx / ql) * fx0 + (qz / ql) * fz0;
    if (ql < ad && facing > 0.55) { ad = ql; aimPerch = p; }
  });
  if (aimPerch) near = { kind: 'perch', o: aimPerch, d: ad };
  if (near) {
    if (near.kind === 'perch') {
      var hx = near.o.home.x, hz = near.o.home.z;
      var dx = a.x - hx, dz = a.z - hz, dl = Math.hypot(dx, dz) || 1;
      tx = hx + dx / dl * 1.15; tz = hz + dz / dl * 1.15;
      if (near.d <= GULL_K.GIVE_R) intended = near.o;
    } else {
      var gp = near.o.g.position;
      var dx2 = a.x - gp.x, dz2 = a.z - gp.z, dl2 = Math.hypot(dx2, dz2) || 1;
      tx = gp.x + dx2 / dl2 * 0.6; tz = gp.z + dz2 / dl2 * 0.6;
      if (near.d <= GULL_K.GIVE_R) intended = near.o;
    }
  } else {
    tx = a.x + Math.sin(state.yaw) * 2.3; tz = a.z + Math.cos(state.yaw) * 2.3;
  }
  var p = gullClampTerrace(tx, tz);
  if (Math.hypot(p.x - GULL_K.STAND.x, p.z - GULL_K.STAND.z) < 0.85) {   // 준비대 안에는 떨어지지 않게
    p.x += (p.x >= GULL_K.STAND.x ? 0.8 : -0.8);
  }
  return { x: p.x, z: p.z, intended: intended };
}
function gullClaimValid(f, t) {
  var c = f.claim;
  if (!c) return false;
  if ((t - f.claimT) > 20) return false;
  if (c.home) return c.mode === 'post' || c.mode === 'flutterDown' || c.mode === 'ground';
  return c.mode === 'landed' || c.mode === 'linger' || c.mode === 'walk' || c.mode === 'eat';
}
function gullFindFood(who, pos, maxD, t) {
  var G = TW.gullPlay, best = null, bd = maxD;
  for (var i = 0; i < G.foods.length; i++) {
    var f = G.foods[i];
    if (f.state !== 'landed') continue;
    if (f.claim && f.claim !== who) {
      if (gullClaimValid(f, t)) continue;
      f.claim = null;                       // 떠났거나 오래된 우선권은 풀어 준다
    }
    var d = Math.hypot(pos.x - f.to.x, pos.z - f.to.z);
    if (d < bd) { bd = d; best = f; }
  }
  if (best) { best.claim = who; best.claimT = t; }
  return best;
}
/* 조각이 떨어지면 가장 가까운(또는 '주기'로 지목된) 갈매기에게 우선권 */
function gullAssignFood(f, t) {
  var D = TW.deckGulls, best = null, bd = 1e9;
  if (f.intended) best = f.intended;
  else {
    D.perch.forEach(function (p) {
      if (p.mode !== 'post') return;
      var d = Math.hypot(p.home.x - f.to.x, p.home.z - f.to.z);
      if (d < bd && d < 7) { bd = d; best = p; }
    });
    D.fly.forEach(function (b) {
      if (b.mode !== 'landed' && b.mode !== 'linger') return;
      if (b.spot && b.spot.rail) return;          // (?v=172) 난간에 앉은 갈매기는 데크의 새우깡 우선권에서 제외
      var d = Math.hypot(b.g.position.x - f.to.x, b.g.position.z - f.to.z);
      if (d < bd && d < 9) { bd = d; best = b; }
    });
  }
  f.intended = null;
  if (best) { f.claim = best; f.claimT = t; }
}
function gullRemoveFood(f) {
  var G = TW.gullPlay;
  if (!f) return;
  f.state = 'gone'; f.mesh.visible = false; f.claim = null;
  var i = G.foods.indexOf(f); if (i >= 0) G.foods.splice(i, 1);
}
function gullEatDone(f, t) {
  var G = TW.gullPlay;
  gullRemoveFood(f);
  if (t - G.lastEatToast > 5) {
    G.lastEatToast = t;
    if (typeof toast === 'function') toast(I18N.t('dk_shrimp_ate'), 2600);
  }
}
function gullSpawnFx(x, y, z, kind) {
  var G = TW.gullPlay; if (!G) return;
  var slot = null;
  for (var i = 0; i < G.fx.length; i++) { if (!G.fx[i].on) { slot = G.fx[i]; break; } }
  if (!slot) slot = G.fx[0];
  slot.sp.material = kind === 'heart' ? slot.heartMat : slot.noteMat;
  slot.sp.material.opacity = 1;
  slot.sp.position.set(x, y, z); slot.sp.scale.set(0.3, 0.3, 1);
  slot.sp.visible = true; slot.on = true; slot.t0 = state.elapsed; slot.dur = 1.35;
  slot.x = x; slot.y0 = y; slot.z = z;
}
/* 아주 작은 갈매기 울음(Web Audio 합성) — 창밖 소리 토글(VISTA_STATE.sound)·Zen 모드 존중 */
function gullChirp(kind) {
  try {
    if (document.body.classList.contains('dk-zen')) return;
    if (typeof VISTA_STATE !== 'undefined' && VISTA_STATE && !VISTA_STATE.sound) return;
    var G = TW.gullPlay, AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || !G) return;
    var c = G.audio.ctx || (G.audio.ctx = new AC());
    if (c.state === 'suspended') { try { var pr = c.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (e0) {} }
    if (c.state !== 'running') return;
    var t0 = c.currentTime + 0.02;
    var seq = kind === 'happy'
      ? [[1500, 1850, 0.00, 0.09, 0.030], [1700, 1450, 0.11, 0.12, 0.026]]
      : [[1650, 1250, 0.00, 0.13, 0.034], [1850, 1350, 0.15, 0.12, 0.028]];
    for (var i = 0; i < seq.length; i++) {
      var s = seq[i], o = c.createOscillator(), gg = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(s[0], t0 + s[2]);
      o.frequency.exponentialRampToValueAtTime(s[1], t0 + s[2] + s[3]);
      gg.gain.setValueAtTime(0.0001, t0 + s[2]);
      gg.gain.linearRampToValueAtTime(s[4], t0 + s[2] + 0.025);
      gg.gain.exponentialRampToValueAtTime(0.0001, t0 + s[2] + s[3]);
      o.connect(gg); gg.connect(c.destination);
      o.start(t0 + s[2]); o.stop(t0 + s[2] + s[3] + 0.02);
    }
  } catch (e) {}
}

/* 버튼 동작 — 안 들었으면 챙기기, 들었으면 던지기(가까운 갈매기에게 주기) */
function gullButtonClick() {
  var G = TW.gullPlay; if (!G || !state.avatar) return;
  if (document.body.classList.contains('modal-open')) return;
  var a = state.avatar.position, t = state.elapsed;
  if (!G.held) {
    if (state.floor !== 1 || Math.hypot(a.x - G.stand.x, a.z - G.stand.z) > GULL_K.TAKE_R + 0.6) return;
    G.held = true; G.heldAt = t; G.holdCrowd = false;
    if (typeof toast === 'function') toast(I18N.t('dk_shrimp_took'), 3000);
  } else {
    gullThrowSnack();
  }
}
function gullThrowSnack() {
  var G = TW.gullPlay, a = state.avatar.position, t = state.elapsed;
  if (!G.held) return false;
  G.held = false;
  var tgt = gullThrowTarget(a);
  var mesh = null;
  for (var i = 0; i < G.foodPool.length; i++) { if (!G.foodPool[i].visible) { mesh = G.foodPool[i]; break; } }
  if (!mesh && G.foods.length) { gullRemoveFood(G.foods[0]); for (var k = 0; k < G.foodPool.length; k++) { if (!G.foodPool[k].visible) { mesh = G.foodPool[k]; break; } } }
  if (!mesh) return false;
  var dx = tgt.x - a.x, dz = tgt.z - a.z, dist = Math.hypot(dx, dz);
  var from = { x: a.x, y: a.y + 1.15, z: a.z };
  var to = { x: tgt.x, y: G.DECK_Y + 0.035, z: tgt.z };
  mesh.visible = true; mesh.position.set(from.x, from.y, from.z);
  mesh.rotation.set(Math.PI / 2, state.yaw, 0); mesh.scale.setScalar(1.3);
  G.foods.push({
    mesh: mesh, state: 'fly', t0: t, dur: 0.62 + Math.min(0.5, dist * 0.07),
    from: from, to: to, apex: 0.55 + Math.min(1.1, dist * 0.16),
    claim: null, claimT: 0, landAt: 0, intended: tgt.intended || null, spin: (Math.random() < 0.5 ? 1 : -1)
  });
  return true;
}
/* 새우깡이 데크에 떨어지면 하늘의 갈매기 최대 2마리가 주변 빈 자리로 내려앉는다 */
function gullOnFoodLanded(f, t) {
  var G = TW.gullPlay, D = TW.deckGulls;
  gullAssignFood(f, t);
  var active = 0; for (var i = 0; i < D.fly.length; i++) if (D.fly[i].mode !== 'circle') active++;
  var want = Math.min(2, Math.max(0, 3 - active));
  for (var n = 0; n < want; n++) {
    var sp = gullFreeSpotNear(f.to.x, f.to.z, t);
    if (!sp) break;
    var b = gullPickCircleGull(t, f.to);
    if (!b) break;
    gullLandAt(b, sp, t, 14 + Math.random() * 5);
  }
}

/* 화면 하단 상황 버튼 1개 — 준비대 근처 또는 새우깡을 들었을 때만 보인다 */
function gullUiTick(a, t) {
  var G = TW.gullPlay, btn = G && G.btn;
  if (!btn) return;
  var show = false, mode = '';
  if (a && state.floor === 1) {
    var T = GULL_K.TERR;
    var inTerr = a.x > T.x0 - 0.6 && a.x < T.x1 + 0.6 && a.z > T.z0 - 0.6 && a.z < T.z1 + 0.6;
    if (inTerr) {
      if (!G.held) {
        if (Math.hypot(a.x - G.stand.x, a.z - G.stand.z) < GULL_K.TAKE_R) { show = true; mode = 'take'; }
      } else {
        show = true;
        mode = gullNearestGull(a, GULL_K.GIVE_R) ? 'give' : 'throw';
      }
    }
  }
  var bcl = document.body.classList;
  if (bcl.contains('modal-open') || bcl.contains('dk-zen') || bcl.contains('dk-riding') || bcl.contains('dk-island') ||
      bcl.contains('tower-view') || bcl.contains('ddl-show-active') || bcl.contains('pg-fly')) show = false;
  if (btn.classList.contains('show') !== show) btn.classList.toggle('show', show);
  if (show && mode !== G.btnMode) {
    G.btnMode = mode;
    btn.textContent = I18N.t(mode === 'take' ? 'dk_shrimp_take' : (mode === 'give' ? 'dk_shrimp_give' : 'dk_shrimp_throw'));
  }
  if (!show) G.btnMode = '';
}

/* 난간 위 앉은 갈매기 한 마리 — 근접 교감 몸짓·새우깡 받아먹기 */
function gullPerchTick(p, j, D, G, a, t, dt) {
  var g = p.g, ud = g.userData, DECK_Y = G.DECK_Y;
  var s0 = ud.wings[0].userData.sd, s1 = ud.wings[1].userData.sd;

  /* ── 새우깡을 향해 날아 내려가기 ── */
  if (p.mode === 'flutterDown') {
    var k = Math.min(1, (t - p.t0) / p.dur);
    var to = { x: p.to.x, y: DECK_Y, z: p.to.z };
    var pos = gullArcPos(p.from, to, 0.85, k);
    var pos2 = gullArcPos(p.from, to, 0.85, Math.min(1, k + 0.04));
    g.position.set(pos.x, pos.y, pos.z);
    var hx = pos2.x - pos.x, hz = pos2.z - pos.z;
    if (Math.abs(hx) + Math.abs(hz) > 1e-4) g.rotation.y = Math.atan2(-hz, hx);
    g.rotation.z = 0; g.rotation.x = 0;
    ud.body.rotation.x = 0; ud.body.rotation.z = 0;
    ud.neck.rotation.set(0, 0, 0.12);
    if (ud.beak) ud.beak.rotation.z = -Math.PI / 2 - 0.06;
    var wa = 0.55 + Math.sin(t * 22 + j) * 0.36;
    ud.wings[0].rotation.x = -s0 * wa; ud.wings[1].rotation.x = -s1 * wa;
    ud.wings[0].rotation.z = 0; ud.wings[1].rotation.z = 0;
    if (k >= 1) {
      p.mode = 'ground'; p.phase = 'walk';
      g.position.set(p.to.x, DECK_Y, p.to.z);
      ud.wings[0].rotation.x = -s0 * 0.16; ud.wings[1].rotation.x = -s1 * 0.16;
    }
    return;
  }
  /* ── 다 먹고 제 난간 기둥으로 날아 오르기 ── */
  if (p.mode === 'flutterUp') {
    var k2 = Math.min(1, (t - p.t0) / p.dur);
    var to2 = { x: p.home.x, y: p.baseY, z: p.home.z };
    var pos3 = gullArcPos(p.from, to2, 1.0, k2);
    var pos4 = gullArcPos(p.from, to2, 1.0, Math.min(1, k2 + 0.04));
    g.position.set(pos3.x, pos3.y, pos3.z);
    var hx2 = pos4.x - pos3.x, hz2 = pos4.z - pos3.z;
    if (Math.abs(hx2) + Math.abs(hz2) > 1e-4) g.rotation.y = Math.atan2(-hz2, hx2);
    g.rotation.z = 0; g.rotation.x = 0;
    ud.body.rotation.x = 0; ud.body.rotation.z = 0;
    var wa2 = 0.55 + Math.sin(t * 22 + j) * 0.36;
    ud.wings[0].rotation.x = -s0 * wa2; ud.wings[1].rotation.x = -s1 * wa2;
    ud.wings[0].rotation.z = 0; ud.wings[1].rotation.z = 0;
    ud.neck.rotation.set(0, 0, 0.12);
    if (k2 >= 1) {
      if (p.food && p.food.claim === p) p.food.claim = null;
      p.mode = 'post'; p.phase = ''; p.act = null; p.wasNear = false; p.food = null; p.nextAct = t + 1.0;
      p.lookYaw = 0; p.bodyYaw = 0;
      g.position.set(p.home.x, p.baseY, p.home.z);
      g.rotation.set(0, p.face, 0);
      ud.wings[0].rotation.x = 0; ud.wings[1].rotation.x = 0;
      ud.neck.rotation.set(0, 0, 0);
      if (ud.beak) ud.beak.rotation.z = -Math.PI / 2 - 0.06;
    }
    return;
  }
  /* ── 데크 바닥 — 종종걸음으로 다가가 쪼아 먹기 ── */
  if (p.mode === 'ground') {
    var f = p.food;
    if (p.phase === 'walk') {
      if (!f || f.state !== 'landed') { if (f && f.claim === p) f.claim = null; p.phase = 'toPost'; }
      else {
        var dx = f.to.x - g.position.x, dz = f.to.z - g.position.z, dl = Math.hypot(dx, dz);
        if (dl < 0.46) {
          p.phase = 'eat'; p.eatT0 = t;
          g.rotation.set(0, Math.atan2(-dz, dx), 0);
        } else {
          var mv = Math.min(dl - 0.38, dt * 0.9);
          g.position.x += dx / dl * mv; g.position.z += dz / dl * mv;
          g.position.y = DECK_Y + Math.abs(Math.sin((t + p.ph) * Math.PI / 0.4)) * 0.085;
          g.rotation.set(0, Math.atan2(-dz, dx), 0);
          ud.body.rotation.set(0, 0, 0);
          ud.wings[0].rotation.x = -s0 * 0.18; ud.wings[1].rotation.x = -s1 * 0.18;
          ud.wings[0].rotation.z = 0; ud.wings[1].rotation.z = 0;
          ud.neck.rotation.y = 0; ud.neck.rotation.x = 0; ud.neck.rotation.z = 0.14 + Math.sin(t * 10) * 0.05;
          if (ud.beak) ud.beak.rotation.z = -Math.PI / 2 - 0.06;
        }
      }
    }
    if (p.phase === 'eat') {
      if (!f || f.state !== 'landed') { p.phase = 'happy'; p.happyT0 = t - 0.95; }
      else {
        var ek = t - p.eatT0, pd = 0.4, tot = 4 * pd;
        if (ek >= tot) {
          gullEatDone(f, t);
          p.phase = 'happy'; p.happyT0 = t; p.food = null;
          gullSpawnFx(g.position.x, g.position.y + 0.52, g.position.z, 'heart');
          gullChirp('happy');
        } else {
          var pi = Math.floor(ek / pd), pk = (ek % pd) / pd, down = Math.sin(pk * Math.PI);
          ud.neck.rotation.y = 0; ud.neck.rotation.x = 0;
          /* (?v=173) 새 실물형 몸통·부리 비율로 재실측 — 몸통 -0.62rad·목 -0.35rad 숙임 + 0.012m 살짝 들며 쪼면
             부리 끝이 새우깡 윗면(데크 +0.074) 위 ≈0.03m(데크 +0.105)에서 멈추고, 몸 어느 부분도
             데크 아래로 내려가지 않는다(발바닥 +0.012 → min.y - DECK_Y > 0) */
          ud.neck.rotation.z = 0.1 - 0.40 * down;         // 목을 숙여 쪼기
          ud.body.rotation.z = -0.70 * down;              // 몸통을 앞으로 숙여 부리를 데크 가까이
          ud.body.rotation.x = 0;
          g.position.y = DECK_Y + 0.012 * down;
          ud.wings[0].rotation.x = -s0 * 0.16; ud.wings[1].rotation.x = -s1 * 0.16;
          f.mesh.scale.setScalar(1.3 * Math.max(0.03, 1 - (pi + down) / 4));
          if (ud.beak) ud.beak.rotation.z = -Math.PI / 2 - 0.06 + 0.35 * down;
        }
      }
    }
    if (p.phase === 'happy') {
      var hk = (t - p.happyT0) / 0.95;
      if (hk >= 1) { p.phase = 'wait'; p.waitT0 = t; }
      else {
        g.position.y = DECK_Y + Math.sin(hk * Math.PI) * 0.16;
        ud.body.rotation.z = 0; ud.body.rotation.x = 0;
        ud.neck.rotation.set(0, 0, 0.25);
        if (ud.beak) ud.beak.rotation.z = -Math.PI / 2 - 0.06;
        var ha = 0.28 + Math.abs(Math.sin(t * 16)) * 0.78 * Math.sin(hk * Math.PI);
        ud.wings[0].rotation.x = -s0 * ha; ud.wings[1].rotation.x = -s1 * ha;
      }
    } else if (p.phase === 'wait') {
      g.position.y = DECK_Y;
      ud.body.rotation.z = 0; ud.body.rotation.x = 0;
      ud.wings[0].rotation.x = -s0 * 0.16; ud.wings[1].rotation.x = -s1 * 0.16;
      ud.wings[0].rotation.z = 0; ud.wings[1].rotation.z = 0;
      ud.neck.rotation.set(0, Math.sin(t * 1.8 + p.ph) * 0.5, 0.1);
      if (t - p.waitT0 > 1.0) {
        p.mode = 'flutterUp'; p.t0 = t; p.dur = 1.2;
        p.from = { x: g.position.x, y: DECK_Y, z: g.position.z };
      }
    } else if (p.phase === 'toPost') {
      if (p.food && p.food.claim === p) p.food.claim = null; p.food = null;
      p.mode = 'flutterUp'; p.t0 = t; p.dur = 1.2;
      p.from = { x: g.position.x, y: DECK_Y, z: g.position.z };
    }
    return;
  }

  /* ── p.mode === 'post' : 난간 위 기본 자세 + 근접 교감 몸짓 ── */
  var dxp = (a ? a.x : 0) - p.home.x, dzp = (a ? a.z : 0) - p.home.z;
  var dPl = (a && state.floor === 1) ? Math.hypot(dxp, dzp) : 999;
  var near = dPl < GULL_K.PERCH_NEAR;
  var neckYaw = 0, neckPitch = 0, neckRoll = 0, hopY = 0, wingLift = 0, beakOpen = 0, bodyPitch = 0;

  if (!near) {
    p.wasNear = false;
    if (p.act) p.act = null;
    p.lookYaw = 0;
    p.bodyYaw = (p.bodyYaw || 0) * (1 - Math.min(1, dt * 4));
    var look = Math.sin(t * 0.52 + p.lookPh);
    neckYaw = look * 0.62 + Math.sin(t * 1.7 + p.ph) * 0.05;
    var peck = Math.max(0, Math.sin(t * 0.31 + p.ph) - 0.86) * 2.2;
    neckPitch = -peck * 0.25; neckRoll = peck * 0.55;
  } else {
    var beta = Math.atan2(-dzp, dxp);
    var localY = beta - p.face;
    while (localY > Math.PI) localY -= Math.PI * 2;
    while (localY < -Math.PI) localY += Math.PI * 2;
    localY = Math.max(-1.15, Math.min(1.15, localY));
    p.lookYaw = (p.lookYaw == null) ? localY : p.lookYaw + (localY - p.lookYaw) * Math.min(1, dt * 6.5);
    neckYaw = p.lookYaw;
    var bodyT = Math.max(-0.3, Math.min(0.3, localY * 0.26));
    p.bodyYaw = (p.bodyYaw == null) ? bodyT : p.bodyYaw + (bodyT - p.bodyYaw) * Math.min(1, dt * 3.4);

    if (!p.wasNear) {                       // 다가오면 반가운 첫 인사 — 폴짝 + 날개 퍼덕 + 끄덕
      p.wasNear = true;
      p.act = { kind: 'welcome', t0: t, dur: 1.75 };
      p.nextAct = t + 2.7 + Math.random() * 0.8;
      gullChirp('call');
      gullSpawnFx(p.home.x, p.baseY + 0.62, p.home.z, 'note');
    } else if (!p.act && t > p.nextAct) {
      var kinds = ['nod', 'tilt', 'hop', 'flap', 'call', 'nod', 'hop', 'tilt', 'flap'];
      var kk = kinds[Math.floor(Math.random() * kinds.length)];
      p.act = { kind: kk, t0: t, dur: GULL_ACTS[kk].dur, repeat: Math.random() < 0.5 };
      p.nextAct = t + p.act.dur + 0.8 + Math.random() * 1.7;
      if (kk === 'call') { gullChirp('call'); gullSpawnFx(p.home.x, p.baseY + 0.6, p.home.z, 'note'); }
    }
    if (p.act) {
      var ak = (t - p.act.t0) / p.act.dur;
      if (ak >= 1) p.act = null;
      else {
        var sn = Math.sin(ak * Math.PI), kd = p.act.kind;
        if (kd === 'nod') {
          var reps = p.act.repeat ? 3 : 2;
          neckPitch += -0.46 * Math.abs(Math.sin(ak * Math.PI * reps));
          bodyPitch += 0.05 * Math.abs(Math.sin(ak * Math.PI * reps));
        } else if (kd === 'tilt') {
          neckRoll += 0.62 * sn; neckPitch += 0.06 * sn;
        } else if (kd === 'hop') {
          hopY += sn * 0.16; wingLift += sn * 0.22; bodyPitch += 0.1 * sn;
        } else if (kd === 'flap') {
          wingLift += sn * (0.62 + 0.36 * Math.sin(ak * Math.PI * 3));
          hopY += sn * 0.035;
        } else if (kd === 'call') {
          neckPitch += 0.55 * sn;
          beakOpen = Math.abs(Math.sin(ak * Math.PI * 3)) * 0.55 * sn;
          neckRoll += 0.12 * Math.sin(ak * Math.PI * 2);
          wingLift += sn * 0.12;
        } else if (kd === 'welcome') {
          hopY += Math.sin(Math.min(1, ak / 0.24) * Math.PI) * 0.17;
          var fl = Math.min(1, Math.max(0, (ak - 0.12) / 0.48));
          wingLift += Math.sin(fl * Math.PI) * (0.66 + 0.34 * Math.sin(ak * Math.PI * 6));
          var nd = Math.max(0, (ak - 0.55) / 0.45);
          if (nd > 0) neckPitch += -0.42 * Math.abs(Math.sin(nd * Math.PI * 2));
        }
      }
    }
  }

  /* 자세 적용 */
  g.position.x = p.home.x; g.position.z = p.home.z;
  g.position.y = p.baseY + Math.sin(t * 1.25 + p.ph) * 0.006 + hopY;
  g.rotation.y = p.face + (p.bodyYaw || 0);
  g.rotation.x = 0; g.rotation.z = 0;
  ud.body.rotation.z = -bodyPitch;
  ud.body.rotation.x = 0;
  ud.neck.rotation.y = neckYaw;
  ud.neck.rotation.z = neckPitch;
  ud.neck.rotation.x = neckRoll;
  if (ud.beak) ud.beak.rotation.z = -Math.PI / 2 - 0.06 + beakOpen;
  ud.wings[0].rotation.x = -s0 * wingLift; ud.wings[1].rotation.x = -s1 * wingLift;
  ud.wings[0].rotation.z = 0; ud.wings[1].rotation.z = 0;

  /* 가끔 날개를 살짝 털어 다듬는다(기존 유지) */
  if (t > p.ruffleAt) { p.ruffleAt = t + 8.5 + (j * 3.7); p.ruffle = 0.001; }
  if (p.ruffle > 0) {
    p.ruffle += dt;
    var rk = p.ruffle / 0.85;
    if (rk >= 1) { p.ruffle = 0; ud.wings[0].rotation.z = 0; ud.wings[1].rotation.z = 0; ud.body.rotation.x = 0; }
    else {
      var amp = Math.sin(rk * Math.PI) * 0.42;
      ud.wings[0].rotation.z = amp * s0; ud.wings[1].rotation.z = amp * s1;
      ud.body.rotation.x = Math.sin(rk * Math.PI * 2) * 0.05;
    }
  }

  /* 새우깡이 가까이 떨어지면 앉은 갈매기도 내려가 먹는다 */
  if (!p.act || p.act.kind !== 'welcome') {
    var ffd = gullFindFood(p, p.home, 6.4, t);
    if (ffd) {
      var fdx = p.home.x - ffd.to.x, fdz = p.home.z - ffd.to.z, fdl = Math.hypot(fdx, fdz) || 1;
      var tc = gullClampTerrace(ffd.to.x + fdx / fdl * 0.9, ffd.to.z + fdz / fdl * 0.9);
      p.mode = 'flutterDown'; p.t0 = t; p.dur = 1.15; p.food = ffd;
      p.from = { x: p.home.x, y: p.baseY, z: p.home.z };
      p.to = { x: tc.x, z: tc.z };
      p.act = null; p.wasNear = false;
    }
  }
}

function buildDeckGulls(deckGroup, DECK_Y) {
  if (TW.deckGulls) return;
  var g = deckGroup;
  var fly = [], perch = [];

  /* ① 하늘을 나는 갈매기 7마리 — 난간 바깥 바다 위를 큰 원을 그리며 선회 */
  var courses = [
    { cx: 78, cz: 46, r: 11, y: 8.5 },
    { cx: 82, cz: 30, r: 16, y: 12.0 },
    { cx: 72, cz: 74, r: 13, y: 6.2 },
    { cx: 52, cz: 94, r: 15, y: 9.6 },
    { cx: 86, cz: 8, r: 19, y: 14.5 },
    { cx: 62, cz: 88, r: 9, y: 4.6 },
    { cx: 76, cz: 58, r: 7, y: 5.4 }
  ];
  for (var i = 0; i < courses.length; i++) {
    var c = courses[i];
    var s = 1.00 + (i % 3) * 0.18;
    var bird = makeGull(s);
    bird.userData.wings = bird.userData.wings || [];
    g.add(bird);
    bird.updateMatrixWorld(true);
    var lo = -new THREE.Box3().setFromObject(bird).min.y;      // 발끝이 지면에 닿는 높이(착지 보정)
    fly.push({
      idx: i, g: bird, cx: c.cx, cz: c.cz, r: c.r, y: c.y,
      az: (i * 1.31) % (Math.PI * 2),
      sp: (2.0 + (i % 4) * 0.35) / c.r,       // 2.0~3.05 m/s — 실제 갈매기 유영 속도
      ph: i * 0.9,
      flap: 2.6 + (i % 3) * 0.3,
      flapOn: 1.5 + (i % 4) * 0.4,
      glideOn: 3.2 + (i % 3) * 1.1,
      rw: 0.46 + (i % 3) * 0.05,
      glide: 0.15 + (i % 3) * 0.03,
      dr: 1.1 + (i % 4) * 0.5,
      /* 🕊️ (?v=171) 착지 상태 — 하늘에선 큰 날개, 내려앉으면 앉은 갈매기와 비슷한 몸집으로 */
      mode: 'circle', lo: lo, landLo: lo * 0.5, baseScale: s, landScale: s * 0.5, restUntil: 0, spot: null, food: null, leaveAt: 0,
      faceRest: 0, phase: '', eatT0: 0, happyT0: 0, hopPh: i * 1.7, resumeAz: 0
    });
  }

  /* ② 난간 기둥 위에 앉아 쉬는 갈매기 2마리 — 기둥 꼭대기 y = DECK_Y + 1.2 */
  var postTop = DECK_Y + 1.2;
  [
    { x: 66, z: 50, face: Math.PI },          // 동쪽 난간 기둥 — 서쪽(데크 안)을 본다
    { x: 52, z: 80, face: Math.PI / 2 }       // 남쪽 난간 기둥 — 북쪽(데크 안)을 본다
  ].forEach(function (p, k) {
    var bird = makePerchedGull(1.35 + k * 0.10);
    bird.position.set(p.x, postTop, p.z);
    bird.rotation.y = p.face;
    g.add(bird);
    perch.push({
      idx: k, g: bird, baseY: postTop, ph: k * 2.7,
      lookPh: k * 1.9, ruffleAt: 3.4 + k * 4.1, ruffle: 0,
      home: { x: p.x, z: p.z }, face: p.face,
      mode: 'post', phase: '', act: null, nextAct: 0, wasNear: false,
      lookYaw: 0, bodyYaw: 0, food: null, eatT0: 0, happyT0: 0, waitT0: 0
    });
  });

  buildGullSnackStand(g, DECK_Y);

  var G = TW.gullPlay = {
    DECK_Y: DECK_Y, deck: g, stand: GULL_K.STAND,
    held: false, heldAt: 0, holdCrowd: false,
    foods: [], foodPool: [], fx: [], nextPeriodic: state.elapsed + 7,
    lastEatToast: -99, btn: null, btnMode: '', audio: { ctx: null },
    spots: [
      /* 난간 손잡이 위 (표면 y = DECK_Y + 1.20) */
      { x: 66, z: 44.8, rail: true, ry: Math.PI },
      { x: 66, z: 53.4, rail: true, ry: Math.PI },
      { x: 66, z: 56.6, rail: true, ry: Math.PI },
      { x: 66, z: 58.6, rail: true, ry: Math.PI },
      { x: 55.6, z: 80, rail: true, ry: Math.PI / 2 },
      { x: 58.6, z: 80, rail: true, ry: Math.PI / 2 },
      { x: 61.4, z: 80, rail: true, ry: Math.PI / 2 },
      /* 데크 바닥 빈 자리 */
      { x: 62.8, z: 53.6, rail: false, ry: 2.4 },
      { x: 60.4, z: 49.4, rail: false, ry: 2.9 },
      { x: 63.6, z: 47.9, rail: false, ry: 2.1 },
      { x: 59.0, z: 52.8, rail: false, ry: 2.7 },
      { x: 64.0, z: 56.4, rail: false, ry: 1.9 },
      { x: 56.2, z: 51.6, rail: false, ry: 0.0 }
    ]
  };
  gullBuildExtras(g, DECK_Y);
  gullInjectCss();
  TW.deckGulls = { fly: fly, perch: perch };
  TW.gullState = gullPlayState;      // 검증용 — __G.TW.gullState()
  /* (?v=173) 검증용 키트 — 갈매기 부품·자세 함수를 단독으로 그려 볼 수 있게 공개 */
  TW.gullKit = { mats: gullRealMats, lathe: gullLatheBody, wing: gullWingGeo, tail: gullTailGeo,
    beak: gullBeak, foot: gullFootGeo, wingsPose: gullWingsPose, legsPose: gullLegsPose, perched: makePerchedGull };
}

/* (?v=173) 검증용 — 갈매기 메시 최저점·부리 끝 월드 높이 (DECK_Y 기준 상대값, m) */
function gullMeasure(g, tipObj, DECK_Y) {
  g.updateMatrixWorld(true);
  var v = new THREE.Vector3(), m = 1e9;
  g.traverse(function (o) {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes || !o.geometry.attributes.position) return;
    for (var q = o; q; q = q.parent) if (!q.visible) return;
    var pos = o.geometry.attributes.position;
    for (var i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); if (v.y < m) m = v.y; }
  });
  var ty = null;
  if (tipObj) ty = tipObj.getWorldPosition(v).y;
  return { minY: +(m - DECK_Y).toFixed(4), tipY: ty == null ? null : +(ty - DECK_Y).toFixed(4) };
}
/* ⚡ (?v=179) 갈매기 구역 절전 해제 — 구역 밖으로 나가면 새우깡 단추·손에 든 새우깡 표시를 숨긴다 */
function gullPowerOff() {
  var G = TW.gullPlay;
  if (!G) return;
  if (G.btn) G.btn.classList.remove('show');
  if (G.heldMesh) G.heldMesh.visible = false;
  G.btnMode = '';
}
/* 검증용 — 교감·착지·새우깡 상태 스냅샷 */
function gullPlayState() {
  var G = TW.gullPlay, D = TW.deckGulls;
  if (!G || !D) return null;
  var counts = {};
  D.fly.forEach(function (b) { counts[b.mode] = (counts[b.mode] || 0) + 1; });
  return {
    held: !!G.held, stand: { x: G.stand.x, z: G.stand.z },
    btn: G.btn ? { shown: G.btn.classList.contains('show'), text: G.btn.textContent } : null,
    foods: G.foods.map(function (f) { return { state: f.state, x: +f.to.x.toFixed(2), z: +f.to.z.toFixed(2), scale: +f.mesh.scale.x.toFixed(2), claim: f.claim ? (f.claim.home ? 'perch' : 'fly') : null }; }),
    fxOn: G.fx.filter(function (x) { return x.on; }).length,
    counts: counts,
    perch: D.perch.map(function (p) {
      var pm = gullMeasure(p.g, p.g.userData.beakTip, G.DECK_Y);
      return { x: p.home.x, z: p.home.z, mode: p.mode, phase: p.phase || '', act: p.act ? p.act.kind : null,
        y: +p.g.position.y.toFixed(3), neckYaw: +p.g.userData.neck.rotation.y.toFixed(2),
        neckPitch: +p.g.userData.neck.rotation.z.toFixed(2), wingX: +p.g.userData.wings[0].rotation.x.toFixed(2),
        near: !!p.wasNear, gx: +p.g.position.x.toFixed(2), gz: +p.g.position.z.toFixed(2),
        minY: pm.minY, beakTipY: pm.tipY, bodyZ: +p.g.userData.body.rotation.z.toFixed(3) };
    }),
    fly: D.fly.map(function (b) {
      var fm = (b.mode !== 'circle' && b.mode !== 'takeoff') ? gullMeasure(b.g, b.g.userData.beakTip, G.DECK_Y) : { minY: null, tipY: null };
      return { mode: b.mode, x: +b.g.position.x.toFixed(2), y: +b.g.position.y.toFixed(2), z: +b.g.position.z.toFixed(2), lo: +b.lo.toFixed(3), landLo: +b.landLo.toFixed(3),
        scale: +b.g.scale.x.toFixed(3), rotZ: +b.g.rotation.z.toFixed(3), minY: fm.minY, beakTipY: fm.tipY,
        spot: b.spot ? { x: b.spot.x, z: b.spot.z, rail: !!b.spot.rail } : null };
    })
  };
}

/* 매 프레임 — 나는 갈매기 선회·접근·착지·먹기, 앉은 갈매기 교감, 새우깡 조각·파티클·버튼 */
function updateDeckGulls(dt) {
  var D = TW.deckGulls;
  if (!D) return;
  /* ⚡ (?v=179) 갈매기 구역 밖 절전 — 교감·착지·비행·새우깡·파티클 업데이트 정지 */
  if (typeof POWER !== 'undefined' && POWER && !POWER.seagulls.active) return;
  var G = TW.gullPlay;
  var t = state.elapsed;
  var a = (state.floor === 1 && state.avatar) ? state.avatar.position : null;

  /* ── ⓪ 화면 하단 상황 버튼 · 손에 든 새우깡 ── */
  gullUiTick(a, t);
  if (G.heldMesh) {
    if (G.held && a && state.floor === 1 && !state.firstPerson) {
      var ry = state.yaw, fwx = Math.sin(ry), fwz = Math.cos(ry), rgx = -Math.cos(ry), rgz = Math.sin(ry);
      G.heldMesh.visible = true;
      G.heldMesh.position.set(a.x + rgx * 0.28 + fwx * 0.2, a.y + 0.86 + Math.sin(t * 2.1) * 0.012, a.z + rgz * 0.28 + fwz * 0.2);
      G.heldMesh.rotation.set(Math.PI / 2.6, ry, 0.3);
    } else G.heldMesh.visible = false;
  }

  /* ── ① 던진 새우깡 조각 포물선 ── */
  for (var fi = G.foods.length - 1; fi >= 0; fi--) {
    var f = G.foods[fi];
    if (f.state === 'fly') {
      var fk = (t - f.t0) / f.dur;
      if (fk >= 1) {
        f.state = 'landed'; f.landAt = t;
        f.mesh.position.set(f.to.x, f.to.y, f.to.z);
        f.mesh.rotation.set(Math.PI / 2, 0, f.spin * 1.2);
        f.mesh.scale.setScalar(1.3);
        gullOnFoodLanded(f, t);
      } else {
        f.mesh.position.set(
          f.from.x + (f.to.x - f.from.x) * fk,
          f.from.y + (f.to.y - f.from.y) * fk + Math.sin(fk * Math.PI) * f.apex,
          f.from.z + (f.to.z - f.from.z) * fk);
        f.mesh.rotation.x = Math.PI / 2 + Math.sin(fk * Math.PI) * 0.9;
        f.mesh.rotation.z += dt * 10 * f.spin;
      }
    } else if (f.state === 'landed' && t - f.landAt > 40) {
      gullRemoveFood(f);
    }
  }

  /* ── ② 하늘을 나는 갈매기 ── */
  for (var i = 0; i < D.fly.length; i++) {
    var b = D.fly[i];
    if (b.mode === 'circle') {
      var az = b.az + t * b.sp;
      var rr = b.r + Math.sin(t * 0.19 + b.ph) * b.dr;
      var y = b.y + Math.sin(t * 0.31 + b.ph) * 0.9;
      b.g.position.set(b.cx + Math.sin(az) * rr, y, b.cz - Math.cos(az) * rr);
      b.g.rotation.y = Math.atan2(-Math.sin(az), Math.cos(az));
      b.g.rotation.z = 0.10 + Math.sin(t * 0.4 + b.ph) * 0.02;
      b.g.rotation.x = Math.sin(t * 0.5 + b.ph) * 0.03;
      var P = b.flapOn + b.glideOn;
      var u = ((t + b.ph) % P + P) % P;
      var w = 0;
      if (u < b.flapOn) {
        var d = Math.min(u, b.flapOn - u);
        var e = d >= 0.5 ? 1 : d / 0.5;
        w = e * e * (3 - 2 * e);
      }
      var flapAng = Math.sin(t * b.flap + b.ph) * b.rw;
      var glideAng = b.glide + Math.sin(t * 0.4 + b.ph) * 0.02;
      var ang = glideAng + w * (flapAng - glideAng);
      gullWingsPose(b, ang, 0);
      gullLegsPose(b, 1);                        // (?v=173) 날 때는 다리를 뒤로 접는다
    } else if (b.mode === 'approach') {
      var ak = Math.min(1, (t - b.t0) / b.dur);
      var ke = ak * ak * (3 - 2 * ak) * 0.35 + ak * 0.65;
      var upA = 2.1 + Math.hypot(b.from.x - b.to.x, b.from.z - b.to.z) * 0.12;
      var pos = gullArcPos(b.from, b.to, upA, ke);
      var posN = gullArcPos(b.from, b.to, upA, Math.min(1, ke + 0.02));
      b.g.scale.setScalar(b.baseScale * (1 - 0.5 * ke));
      b.g.position.set(pos.x, pos.y, pos.z);
      var hx = posN.x - pos.x, hz = posN.z - pos.z, hy = posN.y - pos.y;
      if (Math.abs(hx) + Math.abs(hz) > 1e-5) b.g.rotation.y = Math.atan2(-hz, hx);
      b.g.rotation.z = Math.max(-0.5, Math.min(0.3, hy * 6));
      b.g.rotation.x = 0;
      var flare = ak > 0.78 ? (ak - 0.78) / 0.22 : 0;
      gullWingsPose(b, 0.32 + Math.sin(t * 15 + b.ph) * 0.5 * (1 - flare) + flare * 0.8, 0.15 + flare * 0.45);
      gullLegsPose(b, ak < 0.55 ? 1 : Math.max(0, 1 - (ak - 0.55) / 0.35));   // 착지 직전 다리를 내민다
      if (ak >= 1) {
        b.mode = 'landed'; b.phase = 'idle';
        b.g.scale.setScalar(b.landScale);
        b.g.position.set(b.to.x, b.to.y, b.to.z);
        b.g.rotation.set(0, b.g.rotation.y, 0);
        b.faceRest = b.g.rotation.y;
        b.eatT0 = 0;
        b.leaveAt = Math.max(b.leaveAt || 0, t + b.stay);
      }
    } else if (b.mode === 'landed' || b.mode === 'linger') {
      /* 자리 잡고 쉬기 — 플레이어가 가까우면 슬쩍 바라보고, 음식이 보이면 다가간다 */
      var bob = Math.max(0, Math.sin(t * 0.9 + b.ph) - 0.93) * 0.35;
      b.g.position.y = b.to.y + Math.sin(t * 1.5 + b.ph) * 0.004 + bob * 0.04;
      gullWingsPose(b, 1.1, 1);
      gullLegsPose(b, 0);
      var want = b.faceRest;
      if (a) {
        var ddx = a.x - b.to.x, ddz = a.z - b.to.z;
        if (Math.hypot(ddx, ddz) < 6.5) want = Math.atan2(-ddz, ddx);
      }
      b.g.rotation.y = gullTurn(b.g.rotation.y, want, dt * 2.6);
      b.g.rotation.z = 0.012 * Math.sin(t * 0.8 + b.ph) - 0.22 * bob;
      b.g.rotation.x = 0;
      if (!b.food && !(b.spot && b.spot.rail)) {      // (?v=172) 난간에 앉은 갈매기는 공중 걷기로 새우깡을 쫓지 않는다
        var fnd = gullFindFood(b, b.g.position, 8.5, t);
        if (fnd) { b.food = fnd; b.mode = 'walk'; b.g.rotation.z = 0; continue; }
      }
      if (t > b.leaveAt) { gullTakeOff(b, t); continue; }
    } else if (b.mode === 'walk') {
      var fw = b.food;
      if (!fw || fw.state !== 'landed') { if (fw && fw.claim === b) fw.claim = null; b.food = null; b.mode = 'landed'; b.leaveAt = Math.max(b.leaveAt, t + 5); continue; }
      var wdx = fw.to.x - b.g.position.x, wdz = fw.to.z - b.g.position.z, wd = Math.hypot(wdx, wdz);
      b.g.rotation.set(0, Math.atan2(-wdz, wdx), 0);
      /* (?v=172) 부리 끝 도달거리는 착지 몸집(0.50~0.68배)에 따라 0.56~0.76m — 몸집에 맞는 자리에서 멈춘다 */
      var reach = 1.12 * b.g.scale.x;
      if (wd < reach + 0.05) { b.mode = 'eat'; b.eatT0 = t; b.eatX = b.g.position.x; b.eatZ = b.g.position.z; continue; }
      var mv = Math.min(wd - (reach - 0.02), dt * 1.0);
      b.g.position.x += wdx / wd * mv; b.g.position.z += wdz / wd * mv;
      b.g.position.y = b.to.y + Math.abs(Math.sin((t + b.hopPh) * Math.PI / 0.36)) * 0.085;
      gullWingsPose(b, 1.05, 0.95);
      gullLegsPose(b, 0);
    } else if (b.mode === 'eat') {
      var fe = b.food;
      if (!fe || fe.state !== 'landed') { b.mode = 'linger'; b.food = null; b.g.rotation.z = 0; b.g.position.set(b.eatX != null ? b.eatX : b.to.x, b.to.y, b.eatZ != null ? b.eatZ : b.to.z); b.leaveAt = Math.max(b.leaveAt, t + 2.4); continue; }
      var ek = t - b.eatT0, pd = 0.4, tot = 4 * pd;
      if (ek >= tot) {
        gullEatDone(fe, t); b.food = null;
        b.mode = 'happy'; b.happyT0 = t;
        b.g.rotation.z = 0; b.g.position.set(b.eatX != null ? b.eatX : b.to.x, b.to.y, b.eatZ != null ? b.eatZ : b.to.z);
        gullSpawnFx(fe.to.x, fe.to.y + 0.45, fe.to.z, 'heart');
        gullChirp('happy');
      } else {
        var pi = Math.floor(ek / pd), pk = (ek % pd) / pd, down = Math.sin(pk * Math.PI);
        /* (?v=173) 새 실물형 몸통·다리(발바닥 로컬 y=-0.372)에 맞춰 재실측 — 발바닥 접지점을 축으로
           몸을 앞으로만 숙여(θ) 부리 끝이 새우깡 윗면(데크 +0.074) 위 ≈0.03m(데크 +0.106)에서 멈추고
           깃·발 어느 부분도 데크 아래로 내려가지 않는다(발바닥 +0.010·down 살짝 들림 → min.y - DECK_Y > 0) */
        var sc = b.g.scale.x;
        var FL = b.g.userData.footLocal, TL = b.g.userData.beakTipLocal;
        var dxT = TL.x - FL.x, dyT = TL.y - FL.y;
        var RR = Math.sqrt(dxT * dxT + dyT * dyT), PHI = Math.atan2(dyT, dxT);
        var lift = 0.014 * down;
        var want = Math.max(-0.6, Math.min(0.35, (0.106 - lift) / sc / RR));
        var th = down * (Math.asin(Math.min(1, want)) - PHI);
        var cth = Math.cos(th), sth = Math.sin(th);
        var rfx = FL.x * cth - FL.y * sth, rfy = FL.x * sth + FL.y * cth;
        var psi = b.g.rotation.y, ex = (b.eatX != null ? b.eatX : b.to.x), ez = (b.eatZ != null ? b.eatZ : b.to.z);
        b.g.position.x = ex - sc * rfx * Math.cos(psi);
        b.g.position.z = ez + sc * rfx * Math.sin(psi);
        b.g.position.y = (b.to.y + sc * FL.y) + lift - sc * rfy;   // b.to.y + sc*FL.y = 데크
        b.g.rotation.z = th;
        gullWingsPose(b, 1.05, 0.95);
        gullLegsPose(b, 0);
        var ft2 = b.g.userData.feet;                 // (?v=173) 몸을 숙여도 물갈퀴 발은 데크에 납작하게 붙는다
        if (ft2) for (var fi2 = 0; fi2 < ft2.length; fi2++) ft2[fi2].rotation.z = -th;
        fe.mesh.scale.setScalar(1.3 * Math.max(0.03, 1 - (pi + down) / 4));
      }
    } else if (b.mode === 'happy') {
      var hk = (t - b.happyT0) / 0.95;
      if (hk >= 1) {
        b.mode = 'linger'; b.g.rotation.z = 0; b.g.position.y = b.to.y;
        b.leaveAt = t + 2.4 + Math.random() * 1.8;
      } else {
        b.g.position.y = b.to.y + Math.sin(hk * Math.PI) * 0.15;
        b.g.rotation.z = 0.12 * Math.sin(hk * Math.PI);
        gullWingsPose(b, 0.3 + Math.abs(Math.sin(t * 16)) * 0.75 * Math.sin(hk * Math.PI), 0.15 * Math.sin(hk * Math.PI));
        gullLegsPose(b, 0);
      }
    } else if (b.mode === 'takeoff') {
      var tk = Math.min(1, (t - b.t0) / b.dur);
      b.g.scale.setScalar(b.baseScale * (0.5 + 0.5 * tk));
      var tp = gullArcPos(b.from, b.to, 1.8, tk);
      var tp2 = gullArcPos(b.from, b.to, 1.8, Math.min(1, tk + 0.02));
      b.g.position.set(tp.x, tp.y, tp.z);
      var thx = tp2.x - tp.x, thz = tp2.z - tp.z;
      if (Math.abs(thx) + Math.abs(thz) > 1e-5) b.g.rotation.y = Math.atan2(-thz, thx);
      b.g.rotation.z = 0.12; b.g.rotation.x = 0;
      gullWingsPose(b, 0.35 + Math.sin(t * 16 + b.ph) * 0.55, Math.max(0, tk - 0.55) * 2.2);
      gullLegsPose(b, Math.min(1, tk * 2.2));
      if (tk >= 1) {
        b.az = b.resumeAz - t * b.sp; b.mode = 'circle'; b.spot = null; b.food = null; b.restUntil = t + 5;
        b.g.scale.setScalar(b.baseScale);
      }
    }
  }

  /* ── ③ 앉은 갈매기 ── */
  for (var j = 0; j < D.perch.length; j++) gullPerchTick(D.perch[j], j, D, G, a, t, dt);

  /* ── ④ 새우깡을 들면 다른 갈매기도 모여들듯 내려앉는다(챙길 때 1회) ── */
  if (G.held && a && !G.holdCrowd) {
    var TT = GULL_K.TERR;
    if (a.x > TT.x0 - 0.6 && a.x < TT.x1 + 0.6 && a.z > TT.z0 - 0.6 && a.z < TT.z1 + 0.6) {
      G.holdCrowd = true;
      var act0 = 0; for (var q0 = 0; q0 < D.fly.length; q0++) if (D.fly[q0].mode !== 'circle') act0++;
      var add = Math.min(2, Math.max(0, 3 - act0));
      for (var q1 = 0; q1 < add; q1++) {
        var sp1 = gullFreeSpotNear(a.x, a.z, t);
        if (!sp1) break;
        var b1 = gullPickCircleGull(t, a);
        if (!b1) break;
        gullLandAt(b1, sp1, t, 12 + Math.random() * 6);
      }
    }
  }

  /* ── ⑤ 주기적으로 한 마리가 난간·빈 자리에 내려앉아 쉬다 이륙 ── */
  if (a && t > G.nextPeriodic) {
    if (Math.hypot(a.x - 44, a.z - 58) < 42) {
      G.nextPeriodic = t + 12 + Math.random() * 11;
      var actN = 0; for (var pn = 0; pn < D.fly.length; pn++) if (D.fly[pn].mode !== 'circle') actN++;
      if (actN < 3) {
        var spP = gullPickFreeSpot(t);
        var bP = gullPickCircleGull(t, null);
        if (spP && bP) gullLandAt(bP, spP, t, 9 + Math.random() * 7);
      }
    } else G.nextPeriodic = t + 4;
  }

  /* ── ⑥ 하트·음표 파티클 ── */
  for (var q = 0; q < G.fx.length; q++) {
    var fx = G.fx[q]; if (!fx.on) continue;
    var kq = (t - fx.t0) / fx.dur;
    if (kq >= 1) { fx.on = false; fx.sp.visible = false; continue; }
    fx.sp.position.set(fx.x + Math.sin(kq * 6 + q) * 0.06, fx.y0 + kq * 0.55, fx.z);
    var sc = 0.24 + 0.14 * Math.sin(Math.min(1, kq * 3) * Math.PI * 0.5);
    fx.sp.scale.set(sc, sc, 1);
    fx.sp.material.opacity = Math.max(0, 1 - kq * kq);
  }
}

/* 데크(야외) 판정 — updateTower·pitchRange·안내가 함께 쓴다 */
function twOnDeck(p) {
  if (!p) return false;
  if (p.x > 24.6) return true;
  /* 🌉 (?v=162) 독도 연결 다리·일주 탐방로 구역도 야외 데크 시야(OUT_LAYER·먼 바다·포말 소리)로 */
  return (typeof dkInZone === 'function') && dkInZone(p.x, p.z);
}

/* 🏙️ 데크 전망 스폿 — 1인칭으로 고개를 들어 200층을 올려다본다 */
function towerLookUp() {
  if (!state.avatar) return;
  state.yaw = -Math.PI / 2;             // 서쪽 = 두 타워
  state.pitch = -0.92;
  state.firstPerson = true;
  if (state.avatar) state.avatar.visible = false;
  var lab = $('view-label');
  if (lab) lab.textContent = '3인칭';
  toast('🏙️ 200층 동도·서도 트윈 스카이 타워 — 고개를 들어 올려다보세요 (V 로 3인칭)', 4200);
}

/* ══════════════════════════════════════════════════════════════
   🧱 1층 건물 바깥벽 마감 — 야외 데크에서 바라볼 때 흰 민벽이 드러나지 않게
   (동쪽 면 x=46 · 북쪽 면 z=-44) 석재 파사드 + 금장 띠. 실내는 건드리지 않는다.
   ══════════════════════════════════════════════════════════════ */
function buildPodiumFacade() {
  var g = TW.deck;
  if (!g) return;
  var M = twLuxMats();
  var stoneTex = twDeckTexture();
  var stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.9, metalness: 0.05 });
  stoneMat.color.set(0x8a8478).convertSRGBToLinear();
  stoneMat.map = stoneTex.clone();
  stoneMat.map.needsUpdate = true;
  stoneMat.map.repeat.set(10, 2);
  /* 🧱 (?v=192) 회장님 제보 "하얀벽이 움직여" — 폰 16비트 깊이 버퍼에서 0.06~0.2m 차이는 30m 밖에서 깊이 판정이 뒤집혀
     흰 외벽·금장 띠·기둥·파사드가 서로 비집고 나와 깜빡인다(16비트 정밀도: 30m 55mm · 40m 98mm · 60m 220mm).
     → 겹침 순서를 polygonOffset 레이어로 못박는다: 흰 외벽(0) < 석재 파사드(-1) < 금장 띠(-2) < 세로 기둥(-3).
     동시에 실제 간격도 넓힌다 — 띠 0.10→0.18m · 기둥 0.06→0.17m 돌출. */
  stoneMat.polygonOffset = true; stoneMat.polygonOffsetFactor = -1; stoneMat.polygonOffsetUnits = -1;
  var bandMat = M.champagne.clone();
  bandMat.polygonOffset = true; bandMat.polygonOffsetFactor = -2; bandMat.polygonOffsetUnits = -2;
  var pillarMat = M.brass.clone();
  pillarMat.polygonOffset = true; pillarMat.polygonOffsetFactor = -3; pillarMat.polygonOffsetUnits = -3;

  // 동쪽 면(x=46.2) — 데크 산책로에서 보이는 긴 벽
  var east = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7.6, 57), stoneMat);
  east.position.set(46.2, 3.8, -15.5);
  g.add(east);
  // 북쪽 면(z=-44.2)
  var north = new THREE.Mesh(new THREE.BoxGeometry(102, 7.6, 0.5), stoneMat);
  north.position.set(-5, 3.8, -44.2);
  g.add(north);
  // 금장 띠 — 상단 파라펫 · 중간 몰딩 (석재 앞면 46.45·-44.45 보다 0.18m 앞으로)
  [[0.22, 7.4], [0.12, 4.6]].forEach(function (b) {
    g.add(twBox(0.7, b[0], 57, 46.28, b[1], -15.5, bandMat));
    g.add(twBox(102, b[0], 0.7, -5, b[1], -44.28, bandMat));
  });
  // 동쪽 면 세로 금장 기둥 (석재 앞면보다 0.17m 앞으로)
  for (var z = -42; z <= 11; z += 7.5) {
    g.add(twBox(0.62, 7.4, 0.24, 46.31, 3.7, z, pillarMat));
  }
  /* 🧱 (?v=189) 회장님 제보 "하얀 벽이 떨리는 현상" — 데크에서 보이는 1층 외벽 파사드 위 은은한 창 불빛 평면이
     벽면과 0.03m 밖에 있어 모바일(16비트 깊이 버퍼)에서 Z-파이팅으로 떨렸다.
     → ① 동쪽 창을 벽면·금장 띠·세로 기둥 모두에서 0.1m 이상 띄우고(x=46.63)
       ② 세로 금장 기둥(z=-42 + 7.5k)과 겹치지 않게 기둥 사이 칸 가운데로 옮기고(4.4×2.4)
       ③ polygonOffset + depthWrite:false 로 깊이 판정을 고정한다. 북쪽 면 창도 벽·금장 띠에서 0.17m 앞(z=-44.62)으로. */
  // 북쪽 면 창 — 은은한 불빛
  for (var x2 = -48; x2 <= 42; x2 += 9) {
    var nw = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.9),
      new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.35, toneMapped: false,
        depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    nw.position.set(x2, 3.35, -44.62);
    nw.renderOrder = 2;
    g.add(nw);
  }
  // 동쪽 면 창 — 세로 기둥 사이 칸 가운데
  for (var z2 = -42 + 3.75; z2 <= 10.5; z2 += 7.5) {
    var w = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.9),
      new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.32, toneMapped: false,
        depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    w.position.set(46.63, 3.35, z2);
    w.rotation.y = Math.PI / 2;
    w.renderOrder = 2;
    g.add(w);
  }
}

/* ══════════════════════════════════════════════════════════════
   📺 120F 유튜브 대형 화면 — 창(모달) 연결
   · 주소/영상 ID → 바로 재생, 검색어 → 유튜브 검색 결과 카드
   · 고른 영상은 3D 화면(썸네일+제목)에 걸리고, 실제 재생은 이 창의
     유튜브 플레이어에서 한다(3D 평면에는 iframe 을 넣을 수 없다).
   ══════════════════════════════════════════════════════════════ */
var TW_YT_SEARCH = { seq: 0, busy: false, q: '' };

/* ══════════════════════════════════════════════════════════════
   📺 (?v=70) 120F 유튜브 소리 — 3D 판넬 뒤에서 실제로 재생되는 작은 플레이어
   ──────────────────────────────────────────────────────────────
   · 예전에는 썸네일 + '재생 중' 글자만 그려지고 소리는 모바일에서 늘 막혔다.
   · iframe 을 display:none/0×0 으로 숨기면 브라우저가 재생을 멈춘다 — 그래서 2×2px 로
     렌더 트리에 살려 두고(투명도 0.011), 엘리베이터의 120F 버튼 터치 안에서 동기적으로
     autoplay 재생을 건다.
   · 소리 있는 자동재생이 막히는 폰을 위해 무음(mute=1)으로 먼저 재생을 보장하고,
     바로 unMute·setVolume 을 여러 번 보낸다. 그래도 무음이면 [🔊 유튜브 소리 켜기]
     단추 하나로 즉시 소리가 난다.
   ══════════════════════════════════════════════════════════════ */
var TW_YT_AUDIO = {
  /* (?v=74) 기본 영상 교체 — 예전 기본값 'jfKfPfyJRdk'(lofi girl 옛 24시간 라이브)는
     방송이 끝나 "동영상을 재생할 수 없음 · 실시간 스트림 녹화를 볼 수 없습니다"가 떴다.
     지금 임베드 재생이 되는 겨울 카페 재즈 플레이리스트(10시간, 중간광고 없음)로 바꾼다. */
  DEFAULT_ID: 'V3nF8ag3jSg',
  DEFAULT_TITLE: '겨울 카페 재즈 · Winter Jazz (10시간)',
  /* 끝난 라이브 — 방문자 브라우저에 저장돼 있어도 새 기본 영상으로 갈아탄다 */
  RETIRED_IDS: ['jfKfPfyJRdk', '5qap5aO4i9A'],
  id: '', box: null, frame: null, soundBtn: null, on: false, muteTry: 0
};

function tw120SavedVideo() {
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem('mg_tw120_yt') || 'null'); } catch (e) { saved = null; }
  /* (?v=74) 저장된 영상이 이미 끝난 옛 기본 영상이면 버리고 새 기본 영상으로 */
  var retired = TW_YT_AUDIO.RETIRED_IDS || [];
  if (saved && saved.id && retired.indexOf(String(saved.id)) >= 0) {
    try { localStorage.removeItem('mg_tw120_yt'); } catch (e) {}
    saved = null;
  }
  if (TW_YT.id && retired.indexOf(String(TW_YT.id)) >= 0) TW_YT.id = '';
  var id = TW_YT.id || (saved && saved.id) || TW_YT_AUDIO.DEFAULT_ID;
  var title = TW_YT.title || (saved && saved.title) || TW_YT_AUDIO.DEFAULT_TITLE;
  return { id: String(id || ''), title: String(title || '유튜브 영상') };
}

/* [?] 120F 유튜브 소리 켜기 — 한 번 누르면 즉시 소리 */
function tw120SoundBtn() {
  if (TW_YT_AUDIO.soundBtn) return TW_YT_AUDIO.soundBtn;
  var b = document.createElement('button');
  b.type = 'button';
  b.id = 'yt120-sound';
  b.innerHTML = '🔊 유튜브 소리 켜기';
  b.style.display = 'none';
  b.addEventListener('click', function () {
    tw120Cmd('unMute', []);
    tw120Cmd('setVolume', [90]);
    tw120Cmd('playVideo', []);
    tw120Cmd('unMute', []);
    TW_YT_AUDIO.userSound = true;      // 사용자가 직접 켰다 — 단추는 다시 띄우지 않는다
    b.style.display = 'none';
  });
  document.body.appendChild(b);
  TW_YT_AUDIO.soundBtn = b;
  return b;
}

function tw120Cmd(func, args) {
  var f = TW_YT_AUDIO.frame;
  if (!f || !f.contentWindow) return;
  try {
    f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || [] }), '*');
  } catch (e) {}
}

/* 사용자 터치(엘리베이터 120F 버튼) 안에서 동기적으로 불리는 함수 */
function tw120StartAudio(force) {
  var A = TW_YT_AUDIO;
  var v = tw120SavedVideo();
  if (!v.id) return false;
  if (!TW_YT.id) twYtSetVideo(v.id, v.title);          // 3D 판넬에도 그 영상을 건다
  /* 2×2 플레이어 — 숨기지 않고 화면 모서리에 살려 둔다 */
  if (!A.box) {
    var box = document.createElement('div');
    box.id = 'yt120-audio';
    document.body.appendChild(box);
    A.box = box;
  }
  if (A.on && A.id === v.id && !force) {
    tw120Cmd('playVideo', []);
    return true;
  }
  A.id = v.id;
  A.on = true;
  var origin = (location.origin && location.origin !== 'null') ? location.origin : 'https://googgoogsgm-alt.github.io';
  /* 무음 먼저(모바일 보장) → 바로 unMute 시도 */
  A.box.innerHTML = '<iframe id="yt120-frame" src="https://www.youtube.com/embed/' + encodeURIComponent(v.id) +
    '?autoplay=1&mute=1&playsinline=1&controls=0&rel=0&loop=1&playlist=' + encodeURIComponent(v.id) +
    '&enablejsapi=1&origin=' + encodeURIComponent(origin) +
    '" title="120F 유튜브 소리" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" frameborder="0"></iframe>';
  A.frame = A.box.querySelector('iframe');
  A.muteTry = 0;
  [80, 400, 1100, 2200, 3800].forEach(function (ms) {
    setTimeout(function () {
      if (!TW_YT_AUDIO.on) return;
      tw120Cmd('playVideo', []);
      tw120Cmd('unMute', []);
      tw120Cmd('setVolume', [90]);
    }, ms);
  });
  /* 무음으로라도 반드시 재생되게 — 소리 안내 단추를 띄워 둔다 */
  tw120SoundBtn().style.display = 'inline-flex';   // 무음으로라도 재생 중 — 한 번 누르면 소리
  return true;
}

function tw120StopAudio() {
  var A = TW_YT_AUDIO;
  A.userSound = false;
  A.on = false;
  A.id = '';
  if (A.frame) { try { tw120Cmd('stopVideo', []); } catch (e) {} }
  if (A.box) { A.box.innerHTML = ''; A.frame = null; }
  if (A.soundBtn) A.soundBtn.style.display = 'none';
}


function tw120Open() {
  if (!$('tw120Modal')) return;
  var url = $('tw120-url');
  if (url && TW_YT.id && !url.value) url.value = '';
  $('tw120Modal').classList.remove('hidden');
  document.body.classList.add('modal-open');
  state.modalOpenedAt = performance.now();
  /* (?v=74) 창을 열면 마지막 영상(없으면 기본 영상)이 바로 걸린다 — 빈 검은 화면 대신
     기본 영상이 재생되므로 '기본 영상이 안 나온다'는 문제도 함께 막힌다. */
  var v = tw120SavedVideo();
  if (v.id) tw120Play(v.id, v.title, true);
}
function tw120Close() {
  var m = $('tw120Modal');
  if (!m) return;
  m.classList.add('hidden');
  document.body.classList.remove('modal-open');
  var p = $('tw120-player');
  if (p) { p.classList.add('hidden'); p.innerHTML = ''; }   // 재생 중이던 소리를 끊는다
  /* (?v=70) 창을 닫으면 120F 에 있는 동안 작은 플레이어로 계속 재생 */
  if (state.floor === 120) setTimeout(function () { try { tw120StartAudio(true); } catch (e) {} }, 260);
}
function tw120Play(id, title, keep) {
  var p = $('tw120-player');
  if (!p || !id) return;
  var prev = p.getAttribute('data-id');
  if (keep && prev === String(id)) return;
  p.setAttribute('data-id', String(id));
  p.classList.remove('hidden');
  var origin = (location.origin && location.origin !== 'null') ? location.origin : 'https://googgoogsgm-alt.github.io';
  /* 📺 모바일에서도 소리가 나게 — mute 없이 autoplay + IFrame API(enablejsapi) 로
     로드 직후 unMute·setVolume·playVideo 를 직접 보낸다(?v=69). */
  p.innerHTML = '<iframe id="tw120-frame" src="https://www.youtube.com/embed/' + encodeURIComponent(id) +
    '?autoplay=1&mute=0&playsinline=1&rel=0&enablejsapi=1&origin=' + encodeURIComponent(origin) +
    '" title="유튜브 영상" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" frameborder="0"></iframe>';
  /* (?v=70) 창 플레이어가 소리를 내므로 뒤의 작은 플레이어는 잠시 멈춘다 */
  try { if (typeof tw120StopAudio === 'function') tw120StopAudio(); } catch (e) {}
  twYtSetVideo(id, title);
  tw120Unmute();
  try {
    localStorage.setItem('mg_tw120_yt', JSON.stringify({ id: String(id), title: String(title || '') }));
  } catch (e) {}
  var res = $('tw120-res');
  if (res) res.classList.add('hidden');
  toast('📺 120F 대형 화면에 「' + String(title || '유튜브 영상').slice(0, 24) + '」 을 걸었습니다', 3000);
}

/* 🔉 유튜브 플레이어에 '소리 켜고 재생' 명령을 몇 차례 보낸다(로드 타이밍 차이 대응) */
function tw120Unmute() {
  var f = $('tw120-frame');
  if (!f || !f.contentWindow) return;
  var send = function (func, args) {
    try { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || [] }), '*'); } catch (e) {}
  };
  [300, 900, 1800, 3000].forEach(function (ms) {
    setTimeout(function () {
      var f2 = $('tw120-frame');
      if (!f2 || !f2.contentWindow) return;
      send('unMute', []);
      send('setVolume', [90]);
      send('playVideo', []);
    }, ms);
  });
}

/* 🛗 120F 도착 시 — 마지막으로 틀었던 유튜브를 자동 재생(?v=70: 창을 열지 않고 소리만) */
function tw120AutoResume() {
  return tw120StartAudio();
}
function tw120Paint(items, msg) {
  var list = $('tw120-list');
  if (!list) return;
  list.innerHTML = '';
  if (!items || !items.length) {
    var p = document.createElement('p');
    p.className = 'tw120-note';
    p.textContent = msg || '검색 결과가 없습니다 — ↗ 유튜브에서 직접 찾아 주소를 붙여 넣어 주세요.';
    list.appendChild(p);
    return;
  }
  items.forEach(function (o) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tw120-card';
    b.innerHTML = '<img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + o.id + '/mqdefault.jpg">' +
      '<b></b><i></i>';
    b.querySelector('b').textContent = String(o.title || '유튜브 영상');
    b.querySelector('i').textContent = String(o.channel || '') + (o.dur ? ' · ' + o.dur : '');
    b.addEventListener('click', function () { tw120Play(o.id, o.title); });
    list.appendChild(b);
  });
}
function tw120Search(q) {
  q = String(q || '').trim();
  if (!q) { toast('유튜브 주소 또는 검색어를 넣어 주세요', 2400); return; }
  TW_YT_SEARCH.q = q;
  TW_YT_SEARCH.seq++;
  var seq = TW_YT_SEARCH.seq;
  var box = $('tw120-res'), title = $('tw120-restitle'), link = $('tw120-ytlink');
  if (!box) return;
  box.classList.remove('hidden');
  if (title) title.textContent = '🔍 「' + q + '」 검색';
  if (link) {
    link.href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
    link.textContent = '↗ 유튜브에서 「' + q + '」 검색 결과 열기';
  }
  tw120Paint([], '유튜브에서 찾는 중입니다…');
  var qs = '/search?q=' + encodeURIComponent(q) + '&filter=videos&region=KR';
  var i = 0;
  function next() {
    if (seq !== TW_YT_SEARCH.seq) return;
    if (i >= CN_PIPED.length) { tw120Paint([], '지금은 유튜브 검색이 응답하지 않습니다 — ↗ 유튜브에서 찾아 주소를 붙여 넣어 주세요.'); return; }
    cnFetchJson(CN_PIPED[i++] + qs, 7000).then(function (d) {
      if (seq !== TW_YT_SEARCH.seq) return;
      var items = ((d && d.items) || []).filter(function (it) {
        return it && it.type === 'stream' && /[?&]v=[A-Za-z0-9_-]{11}/.test(String(it.url || ''));
      }).slice(0, 24).map(function (it) {
        var m = String(it.url || '').match(/[?&]v=([A-Za-z0-9_-]{11})/);
        return { id: m ? m[1] : '', title: it.title, channel: it.uploaderName || '', dur: cnFmtDur(it.duration) };
      }).filter(function (o) { return o.id; });
      if (!items.length) { next(); return; }
      tw120Paint(items);
    }).catch(function () { if (seq === TW_YT_SEARCH.seq) next(); });
  }
  next();
}
function tw120Submit() {
  var el = $('tw120-url');
  var raw = el ? String(el.value || '').trim() : '';
  if (!raw) { toast('유튜브 주소 또는 검색어를 넣어 주세요', 2400); return; }
  var id = cnParseId(raw);
  if (id) { tw120Play(id, '직접 입력한 영상'); return; }
  if (/^(https?:\/\/|www\.)/i.test(raw)) { toast('유튜브(youtube.com · youtu.be) 주소를 넣어 주세요', 2800); return; }
  tw120Search(raw);
}
function bindTowerScreen() {
  var m = $('tw120Modal');
  if (!m) return;
  var cl = $('tw120-close');
  if (cl) cl.addEventListener('click', tw120Close);
  m.addEventListener('click', function (e) {
    if (e.target === m && performance.now() - state.modalOpenedAt > 400) tw120Close();
  });
  var go = $('tw120-go');
  if (go) go.addEventListener('click', tw120Submit);
  var url = $('tw120-url');
  if (url) url.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); tw120Submit(); }
  });
  var x = $('tw120-resclose');
  if (x) x.addEventListener('click', function () { $('tw120-res').classList.add('hidden'); });
}

/* ══════════════════════════════════════════════════════════════════════════
   ✨ (?v=146) 독도라이트 — 200층 트윈 스카이 타워 외벽 미디어파사드 + 해변 미니 스피어
   ──────────────────────────────────────────────────────────────────────────
   · 1번 200층 타워 외벽: 동도·서도 날개 타워(1~120F) · 120F 스카이 브릿지 ·
     121~200F 중앙 타워 표면에 0.55m 띄운 초경량 래퍼 4장(8삼각형×4)을 얹어
     DDP 처럼 외벽을 타고 빛이 흐르는 3D 미디어파사드를 낸다.
     추가 그림자·후처리(Bloom)·다중 패스 없음 — 단일 셰이더 + 캔버스 아틀라스 1장.
     AdditiveBlending · depthWrite:false · FrontSide(바깥에서만 보임 → 실내 시야 무영향).
   · 2번 해변 미니 스피어: 1F 해변 광장(남쪽 테라스) 동쪽 바다 위(x 74 · z 58)
     반지름 5m 구체 + 낮은 부유 받침대. SphereGeometry(28×20) + 단일 셰이더.
   · 4종 테마: 0 aurora 🌊 오로라 독도 / 1 taegeuk 🇰🇷 태극 빛결 /
               2 market 💹 실시간 시세(positions.json 평가손익 부호·색·티커) /
               3 countdown ✨ 2027 빛 축제(상단 2027·DOKDO 밴드)
   · 기본 OFF: visible=false · ddlTick() 첫 줄에서 끝 — 평소 폰 속도 부담 0.
     localStorage 에는 마지막 테마 선택만 기억(접속 시 OFF 유지).
   · 🌙 밤하늘 함께 켜기: 하늘 돔 밤 텍스처 교체 · 해 숨김 · 안개/배경색 밤빛 ·
     야외 조명 밝기 55% — OFF·해제 시 모두 원상 복구.
   · 배경음·효과음 없음.
   ══════════════════════════════════════════════════════════════════════════ */
var DDL = {
  KEY: 'mg_dokdolight_theme_v1',
  THEMES: [
    { id: 'aurora', label: '🌊 오로라 독도' },
    { id: 'taegeuk', label: '🇰🇷 태극 빛결' },
    { id: 'market', label: '💹 실시간 시세' },
    { id: 'countdown', label: '✨ 2027 빛 축제' }
  ],
  master: false, towerOn: true, sphereOn: true, night: false,
  themeIdx: 0, active: false, panelOpen: false, uiBound: false,
  towerGroup: null, towerMats: [], towerParts: null, sphereGroup: null, sphereMat: null,
  atlas: null, atlasCv: null, atlasCtx: null, nightTex: null, dayTex: null,
  tick: { loaded: false, pnl: 0, count: 0, win: 0, lose: 0 },
  tickKey: '', tickText: '',
  u: null, mood: null, t: 0,
  SPHERE: { x: 74.0, z: 50.0, r: 5.0, baseY: -0.35 },
  stars: null, meteor: null, met: null, starU: null   // 🌌 (?v=147) 반짝이는 별 Points · 별똥별
};

function ddlFmtUsd(v) {
  v = +v || 0;
  var s;
  try { s = Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: 0 }); }
  catch (e) { s = String(Math.round(Math.abs(v))); }
  return (v > 0 ? '+$' : (v < 0 ? '-$' : '$')) + s;
}

/* ── 캔버스 아틀라스 1장 (1024×512) ─────────────────────────────
   위 절반(canvas y 0..256 → uv v 0.5..1)   : LED 티커 (흰 글씨 → 셰이더에서 테마 색 입힘)
   아래 절반(canvas y 256..512 → uv v 0..0.5): 2027 · DOKDO 밴드 (금빛 글씨) */
function ddlTileText(ctx, text, cy, color, glow, size) {
  var W = 2048;
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  var tw = 0, guard = 0;
  /* 글자가 캔버스 폭을 넘으면 글자 크기를 줄여 문구 전체가 한 번에 들어오게 한다 */
  while (guard++ < 90) {
    ctx.font = '900 ' + size + 'px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    tw = ctx.measureText(text).width;
    if (tw <= W * 0.98) break;
    size = Math.max(18, Math.floor(size * 0.94));
  }
  var n = Math.max(1, Math.round(W / (tw + size * 0.7)));
  var per = W / n;
  for (var k = 0; k < n; k++) {
    var cx = k * per + per / 2;
    if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = size * 0.30; }
    ctx.fillStyle = color;
    ctx.fillText(text, cx, cy);
  }
  ctx.restore();
}
function ddlMakeAtlas() {
  if (DDL.atlas) return DDL.atlas;
  var cv = document.createElement('canvas');
  cv.width = 2048; cv.height = 512;
  DDL.atlasCv = cv; DDL.atlasCtx = cv.getContext('2d');
  ddlPaintCountdownBand();
  ddlPaintTicker();
  var tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = (typeof maxAniso === 'number') ? maxAniso : 4;
  DDL.atlas = tex;
  return tex;
}
function ddlPaintTicker() {
  var c = DDL.atlasCtx;
  if (!c) return;
  c.clearRect(0, 0, 2048, 256);
  c.fillStyle = 'rgba(2,8,16,0.44)'; c.fillRect(0, 0, 2048, 256);
  var mk = DDL.tick, txt;
  if (mk.loaded) {
    txt = 'DOKDO TRADE  ✦  독도국제무역  ✦  ' + ddlFmtUsd(mk.pnl) + '  ✦  ';
  } else {
    txt = 'DOKDO TRADE  ✦  독도국제무역  ✦  시세 연결 중  ✦  ';
  }
  DDL.tickText = txt;
  ddlTileText(c, txt, 128, '#ffffff', 'rgba(255,255,255,.65)', 112);
  if (DDL.atlas) DDL.atlas.needsUpdate = true;
}
function ddlPaintCountdownBand() {
  var c = DDL.atlasCtx;
  if (!c) return;
  c.clearRect(0, 256, 2048, 256);
  c.fillStyle = 'rgba(4,6,18,0.50)'; c.fillRect(0, 256, 2048, 256);
  c.fillStyle = 'rgba(255,214,120,.78)';
  c.fillRect(0, 262, 2048, 5); c.fillRect(0, 499, 2048, 5);
  ddlTileText(c, '2027  ✦  DOKDO  ✦  2027  ✦  DOKDO  ✦  ', 382, '#ffe8ad', 'rgba(255,196,80,.9)', 122);
  if (DDL.atlas) DDL.atlas.needsUpdate = true;
}

/* ── positions.json 실시간 평가손익 읽기 ─────────────────────── */
function ddlReadMarket() {
  var out = { loaded: false, pnl: 0, count: 0, win: 0, lose: 0 };
  try {
    if (typeof PNL !== 'undefined' && PNL) {
      var t = PNL.totals;
      if ((!t || !(+t.count > 0)) && PNL.data && PNL.data.totals) t = PNL.data.totals;
      if ((!t || !(+t.count > 0)) && typeof PNL.raw !== 'undefined' && Array.isArray(PNL.raw)) {
        var sum0 = 0, n0 = 0, w0 = 0, l0 = 0;
        for (var i0 = 0; i0 < PNL.raw.length; i0++) {
          var p0 = PNL.raw[i0];
          if (!p0 || !isFinite(+p0.pnl_usd)) continue;
          if (typeof pnlIsClosed === 'function' && pnlIsClosed(p0)) continue;
          sum0 += +p0.pnl_usd; n0++;
          if (+p0.pnl_usd > 0) w0++; else if (+p0.pnl_usd < 0) l0++;
        }
        if (n0) t = { count: n0, pnl_usd: sum0, win: w0, lose: l0 };
      }
      if (t && +t.count > 0) {
        out = { loaded: true, pnl: +t.pnl_usd || 0, count: +t.count, win: +t.win || 0, lose: +t.lose || 0 };
      }
    }
  } catch (e) {}
  return out;
}
function ddlApplyMarketUniforms() {
  if (!DDL.u) return;
  var m = DDL.tick, sign = 0;
  if (m.loaded) sign = (m.pnl > 0) ? 1 : (m.pnl < 0 ? -1 : 0);
  DDL.u.uSign.value = sign;
  if (sign > 0) DDL.u.uMktCol.value.setRGB(0.16, 1.0, 0.58);
  else if (sign < 0) DDL.u.uMktCol.value.setRGB(1.0, 0.30, 0.30);
  else DDL.u.uMktCol.value.setRGB(0.20, 0.82, 0.96);
}
/* pnlRepaint() 에서 호출 — 데이터가 바뀔 때만 티커를 다시 그린다(가벼움) */
function ddlOnMarket() {
  try {
    var m = ddlReadMarket();
    var key = m.loaded ? (Math.round(m.pnl * 100) + '|' + m.count + '|' + m.win + '|' + m.lose) : 'none';
    if (key === DDL.tickKey) return;
    DDL.tickKey = key;
    DDL.tick = m;
    ddlApplyMarketUniforms();
    if (DDL.atlasCtx) ddlPaintTicker();
  } catch (e) {}
}

/* ── 셰이더 공용 uniform ─────────────────────────────────────── */
function ddlShared() {
  if (DDL.u) return DDL.u;
  var atlas = ddlMakeAtlas();
  DDL.u = {
    uTime: { value: 0 },
    uTheme: { value: DDL.themeIdx },
    uSign: { value: 0 },
    uMktCol: { value: new THREE.Color(0.20, 0.82, 0.96) },
    uTickOff: { value: 0 },
    uAtlas: { value: atlas },
    uTopBands: { value: new THREE.Vector4(600.0, 20.0, 668.0, 20.0) },
    uPhotoDim: { value: 0 }   // 📷 (?v=152) 사진 레이저 쇼 중 타워 빛 쇼 감광(0~1)
  };
  return DDL.u;
}

/* ── 외벽 래퍼 지오메트리 (바깥을 향하는 앞면 · 둘레 uv u 0..1 · 높이 v 0..1) ── */
function ddlWrapGeo(w0, d0, w1, d1, h) {
  var hw0 = w0 / 2, hd0 = d0 / 2, hw1 = w1 / 2, hd1 = d1 / 2;
  var b = [[-hw0, -hd0], [hw0, -hd0], [hw0, hd0], [-hw0, hd0]];
  var t = [[-hw1, -hd1], [hw1, -hd1], [hw1, hd1], [-hw1, hd1]];
  var lens = [], per = 0, i;
  for (i = 0; i < 4; i++) {
    var j0 = (i + 1) % 4;
    var L = Math.hypot(b[j0][0] - b[i][0], b[j0][1] - b[i][1]);
    lens.push(L); per += L;
  }
  var pos = [], uv = [], idx = [], u = 0;
  for (i = 0; i < 4; i++) {
    var j = (i + 1) % 4;
    var base = pos.length / 3;
    var uLo = u / per, uHi = (u + lens[i]) / per;
    /* 바깥에서 볼 때 CCW: b_i → t_i → t_j → b_j (앞면)
       바깥에서 보면 b_i 가 오른쪽 · b_j 가 왼쪽 → 글자가 왼쪽→오른쪽으로 읽히게 u 를 거꾸로 준다 */
    pos.push(b[i][0], 0, b[i][1],  t[i][0], h, t[i][1],  t[j][0], h, t[j][1],  b[j][0], 0, b[j][1]);
    uv.push(uHi, 0,  uHi, 1,  uLo, 1,  uLo, 0);
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    u += lens[i];
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function ddlTowerVS() {
  return [
    'varying vec2 vUv;',
    'varying vec3 vW;',
    'void main() {',
    '  vUv = uv;',
    '  vec4 wp = modelMatrix * vec4(position, 1.0);',
    '  vW = wp.xyz;',
    '  gl_Position = projectionMatrix * viewMatrix * wp;',
    '}'
  ].join('\n');
}
function ddlTowerFS() {
  return [
    'precision highp float;',
    'uniform float uTime, uTheme, uBaseY, uHeight, uTickRepeat, uTopRepeat, uTickOff, uSign;',
    'uniform vec3 uMktCol;',
    'uniform vec2 uTickBand;',
    'uniform vec4 uTopBands;',
    'uniform float uPhotoDim;',
    'uniform sampler2D uAtlas;',
    'varying vec2 vUv;',
    'varying vec3 vW;',
    'void main() {',
    '  float t = uTime;',
    '  float u = vUv.x;',
    '  float h = clamp((vW.y - uBaseY) / uHeight, 0.0, 1.0);',
    '  vec3 col = vec3(0.0);',
    '  if (uTheme < 0.5) {',
    '    /* 오로라 독도 — 청록·에메랄드·보라·남색 빛물결이 외벽을 타고 상승 */',
    '    float n1 = sin(u * 12.566 + h * 9.0 - t * 0.62 + sin(h * 15.0 + t * 0.35) * 1.8);',
    '    float n2 = sin(u * 18.85 - h * 6.5 + t * 0.46 + 1.7);',
    '    float n3 = sin(u * 6.283 + h * 14.0 - t * 0.95 + 0.4);',
    '    float curtain = pow(max(0.0, n1 * 0.5 + 0.5), 2.2);',
    '    float wave = max(0.0, n2 * 0.5 + 0.5);',
    '    vec3 teal = vec3(0.02, 0.78, 0.86);',
    '    vec3 emerald = vec3(0.12, 1.0, 0.60);',
    '    vec3 violet = vec3(0.58, 0.34, 1.0);',
    '    vec3 navy = vec3(0.03, 0.12, 0.38);',
    '    col = navy * (0.45 + 0.35 * wave);',
    '    col += teal * curtain * (0.55 + 0.45 * smoothstep(-0.3, 0.6, n3));',
    '    col += emerald * pow(max(0.0, n3 * 0.5 + 0.5), 3.0) * 0.55;',
    '    col += violet * (1.0 - curtain) * wave * 0.42;',
    '    col *= 0.78 + 0.34 * smoothstep(0.15, 0.95, h);',
    '  } else if (uTheme < 1.5) {',
    '    /* 태극 빛결 — 빨강·파랑·흰빛 리본이 대각선으로 감기며 회전 */',
    '    float a = u * 18.8495 + h * 7.5 - t * 0.85 + sin(h * 10.0 + t * 0.4) * 0.7;',
    '    float s = sin(a);',
    '    float red = smoothstep(0.05, 0.62, s);',
    '    float blue = smoothstep(0.05, 0.62, -s);',
    '    float core = 1.0 - smoothstep(0.0, 0.30, abs(s));',
    '    float fine = 0.55 + 0.45 * sin(u * 6.283 + h * 24.0 - t * 1.6);',
    '    vec3 cr = vec3(1.0, 0.14, 0.22);',
    '    vec3 cb = vec3(0.10, 0.34, 1.0);',
    '    vec3 cw = vec3(1.0, 0.98, 0.95);',
    '    col = cr * red * (0.72 + 0.22 * fine) + cb * blue * (0.72 + 0.22 * fine) + cw * core * 0.85;',
    '    col += vec3(0.35, 0.28, 0.12) * pow(core, 3.0) * 0.4;',
    '  } else if (uTheme < 2.5) {',
    '    /* 실시간 시세 — 평가손익 부호·색 연동 파동 */',
    '    float dirT = (uSign < -0.5) ? (t * 1.45) : (-t * 1.45);',
    '    float w1 = sin(u * 12.566 + h * 13.0 + dirT + sin(h * 21.0 + t * 0.5) * 0.8);',
    '    float w2 = sin(u * 18.85 - h * 9.0 - dirT * 0.6 + 0.9);',
    '    float glow = pow(max(0.0, w1 * 0.5 + 0.5), 2.6);',
    '    float pulse = 0.55 + 0.45 * (w2 * 0.5 + 0.5);',
    '    vec3 deep = vec3(0.015, 0.035, 0.065);',
    '    col = deep + uMktCol * (0.20 + 0.86 * glow) * pulse;',
    '    float gx = smoothstep(0.94, 1.0, sin(u * 301.59));',
    '    float gy = smoothstep(0.96, 1.0, sin(h * 160.0));',
    '    col += uMktCol * max(gx, gy) * 0.12;',
    '  } else {',
    '    /* 2027 빛 축제 — 금빛·청백색·로즈골드 빛줄기 상승 */',
    '    float colm = sin(u * 31.416 + 0.8 * sin(t * 0.5 + h * 4.0) + h * 3.0);',
    '    float pillar = pow(max(0.0, colm), 6.0);',
    '    float rise1 = pow(max(0.0, sin(h * 22.0 - t * 2.1 + u * 25.133)), 5.0);',
    '    float rise2 = pow(max(0.0, sin(h * 13.0 - t * 1.3 - u * 18.85 + 1.2)), 3.0);',
    '    vec3 gold = vec3(1.0, 0.80, 0.30);',
    '    vec3 ice = vec3(0.72, 0.90, 1.0);',
    '    vec3 rose = vec3(1.0, 0.55, 0.62);',
    '    col = gold * (0.22 + 0.80 * rise1) * (0.55 + 0.45 * rise2) + ice * pillar * 0.55 + rose * rise2 * 0.35;',
    '  }',
    '  if (uTheme > 1.5 && uTheme < 2.5) {',
    '    float ty = (vW.y - uTickBand.x) / uTickBand.y;',
    '    if (ty > 0.0 && ty < 1.0) {',
    '      vec4 tx = texture2D(uAtlas, vec2(u * uTickRepeat + uTickOff, 0.5 + 0.5 * ty));',
    '      col = mix(col, vec3(0.005, 0.012, 0.028), 0.80);',
    '      col += tx.rgb * tx.a * (uMktCol * 0.9 + vec3(0.28)) * 1.12;',
    '    }',
    '  }',
    '  if (uTheme > 2.5) {',
    '    float db = 0.0, vy = 0.0;',
    '    if (vW.y >= uTopBands.x && vW.y < uTopBands.x + uTopBands.y) { vy = (vW.y - uTopBands.x) / uTopBands.y; db = 1.0; }',
    '    else if (vW.y >= uTopBands.z && vW.y < uTopBands.z + uTopBands.w) { vy = (vW.y - uTopBands.z) / uTopBands.w; db = 1.0; }',
    '    if (db > 0.0) {',
    '      float ep = smoothstep(0.0, 0.07, vy) * (1.0 - smoothstep(0.93, 1.0, vy));',
    '      vec4 tx = texture2D(uAtlas, vec2(u * uTopRepeat + t * 0.02, vy * 0.5));',
    '      col = mix(col, vec3(0.02, 0.03, 0.08), db * ep * 0.55);',
    '      col += tx.rgb * tx.a * db * ep * vec3(1.05, 0.95, 0.78) * 1.55;',
    '    }',
    '  }',
    '  col *= (1.0 - 0.97 * uPhotoDim);',
    '  gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);',
    '}'
  ].join('\n');
}
function ddlSphereVS() {
  return [
    'varying vec2 vUv;',
    'varying vec3 vN;',
    'varying vec3 vView;',
    'void main() {',
    '  vUv = uv;',
    '  vN = normalize(mat3(modelMatrix) * normal);',
    '  vec4 wp = modelMatrix * vec4(position, 1.0);',
    '  vView = cameraPosition - wp.xyz;',
    '  gl_Position = projectionMatrix * viewMatrix * wp;',
    '}'
  ].join('\n');
}
function ddlSphereFS() {
  return [
    'precision highp float;',
    'uniform float uTime, uTheme, uSign, uTickOff, uTickRepeat;',
    'uniform vec3 uMktCol;',
    'uniform sampler2D uAtlas;',
    'varying vec2 vUv;',
    'varying vec3 vN;',
    'varying vec3 vView;',
    'void main() {',
    '  float u = vUv.x, v = vUv.y, t = uTime;',
    '  vec3 col = vec3(0.0);',
    '  if (uTheme < 0.5) {',
    '    /* 오로라 독도 — 바다 물결 구체 + 청록·에메랄드 오로라 링 회전 */',
    '    float lon = u * 12.566 + t * 0.22;',
    '    float wv = sin(lon * 2.0 + v * 16.0 - t * 1.1) * 0.5 + sin(u * 18.85 - v * 11.0 + t * 0.8) * 0.5;',
    '    vec3 ocean = mix(vec3(0.01, 0.08, 0.24), vec3(0.0, 0.50, 0.78), smoothstep(-0.7, 0.8, wv));',
    '    float ring = sin(v * 17.0 + sin(u * 12.566 + t * 0.45) * 1.5 - t * 0.85);',
    '    float aur = smoothstep(0.20, 0.95, ring);',
    '    float ring2 = sin(v * 31.0 - u * 18.85 + t * 1.25 + 0.8);',
    '    float aur2 = smoothstep(0.55, 1.0, ring2);',
    '    col = ocean * 0.55 + vec3(0.0, 0.95, 0.78) * aur * 0.82 + vec3(0.30, 1.0, 0.52) * pow(aur, 2.0) * 0.60;',
    '    col += vec3(0.62, 0.36, 1.0) * aur2 * 0.42 + vec3(0.02, 0.30, 0.42) * pow(max(0.0, wv), 3.0) * 0.5;',
    '  } else if (uTheme < 1.5) {',
    '    /* 태극 빛결 — 태극 문양 360° 회전 */',
    '    float uu = fract(u + t * 0.05);',
    '    float a = uu * 6.28318;',
    '    float lat = (v - 0.5) * 3.14159;',
    '    float s = sin(a + sin(lat * 2.2) * 1.15);',
    '    float red = smoothstep(0.02, 0.5, s);',
    '    float blue = smoothstep(0.02, 0.5, -s);',
    '    float edge = 1.0 - smoothstep(0.0, 0.20, abs(s));',
    '    col = vec3(1.0, 0.15, 0.24) * red * 0.95 + vec3(0.10, 0.34, 1.0) * blue * 0.95 + vec3(1.0, 0.97, 0.92) * edge * 0.9;',
    '    /* 태극 점 — 빨강 반쪽(중심 uu 0.25)에는 파랑 점, 파랑 반쪽(0.75)에는 빨강 점 · 회전 따라 함께 돈다 */',
    '    float dR = length(vec2((uu - 0.75) * 2.4, (v - 0.5) * 2.4));',
    '    float dB = length(vec2((uu - 0.25) * 2.4, (v - 0.5) * 2.4));',
    '    float dotB = 1.0 - smoothstep(0.18, 0.26, dB);',
    '    float dotR = 1.0 - smoothstep(0.18, 0.26, dR);',
    '    col = mix(col, vec3(0.10, 0.32, 1.0), dotB * 0.92);',
    '    col = mix(col, vec3(1.0, 0.15, 0.24), dotR * 0.92);',
    '  } else if (uTheme < 2.5) {',
    '    /* 실시간 시세 — 부호 색 파동 + 적도 LED 티커 */',
    '    float dT = (uSign < -0.5) ? (t * 1.3) : (-t * 1.3);',
    '    float wv = sin(u * 25.133 + v * 22.0 + dT) * sin(u * 12.566 - v * 14.0 - dT * 0.7);',
    '    col = vec3(0.012, 0.03, 0.055) + uMktCol * (0.22 + 0.80 * smoothstep(-0.15, 0.85, wv));',
    '    float ty = (v - 0.40) / 0.20;',
    '    if (ty > 0.0 && ty < 1.0) {',
    '      vec4 tx = texture2D(uAtlas, vec2(u * uTickRepeat + uTickOff, 0.5 + 0.5 * ty));',
    '      col = mix(col, vec3(0.005, 0.012, 0.03), 0.78);',
    '      col += tx.rgb * tx.a * (uMktCol * 0.9 + vec3(0.28)) * 1.1;',
    '    }',
    '  } else {',
    '    /* 2027 빛 축제 — 금빛·보라빛 불꽃 링 + 2027 숫자 회전 */',
    '    float ring1 = sin(v * 26.0 - t * 1.7 + sin(u * 12.566 + t * 0.5) * 1.3);',
    '    float ring2 = sin(u * 25.133 + v * 10.0 + t * 0.9);',
    '    vec3 gold = vec3(1.0, 0.80, 0.30);',
    '    vec3 ice = vec3(0.70, 0.90, 1.0);',
    '    vec3 violet = vec3(0.72, 0.40, 1.0);',
    '    vec3 rose = vec3(1.0, 0.58, 0.66);',
    '    col = gold * pow(max(0.0, ring1 * 0.5 + 0.5), 2.6) * 0.85',
    '        + violet * pow(max(0.0, sin(v * 12.0 + t * 0.7) * 0.5 + 0.5), 3.0) * 0.50',
    '        + ice * pow(max(0.0, ring2 * 0.5 + 0.5), 5.0) * 0.55 + rose * 0.12;',
    '    float ty = (v - 0.40) / 0.20;',
    '    if (ty > 0.0 && ty < 1.0) {',
    '      vec4 tx = texture2D(uAtlas, vec2(u * 2.0 + t * 0.02, ty * 0.5));',
    '      col = mix(col, vec3(0.03, 0.02, 0.06), 0.62);',
    '      col += tx.rgb * tx.a * vec3(1.05, 0.95, 0.78) * 1.5;',
    '    }',
    '  }',
    '  float rim = pow(1.0 - clamp(dot(normalize(vN), normalize(vView)), 0.0, 1.0), 2.6);',
    '  col += vec3(0.55, 0.72, 1.0) * rim * (uTheme < 0.5 ? 0.5 : (uTheme < 1.5 ? 0.34 : (uTheme < 2.5 ? 0.28 : 0.42)));',
    '  gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);',
    '}'
  ].join('\n');
}

function ddlTowerMat(d) {
  var u = DDL.u;
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: u.uTime, uTheme: u.uTheme, uSign: u.uSign, uMktCol: u.uMktCol,
      uTickOff: u.uTickOff, uAtlas: u.uAtlas, uTopBands: u.uTopBands, uPhotoDim: { value: 0 },
      uBaseY: { value: d.baseY }, uHeight: { value: d.height },
      uTickBand: { value: new THREE.Vector2(d.tickY, d.tickH) },
      uTickRepeat: { value: d.tickRepeat }, uTopRepeat: { value: d.topRepeat || 1 }
    },
    vertexShader: ddlTowerVS(), fragmentShader: ddlTowerFS(),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    side: THREE.FrontSide, fog: false, toneMapped: false
  });
}

/* ── ① 200층 타워 외벽 래퍼 — buildTwinTower 안에서 호출 (이후 setLayerDeep → OUT_LAYER) ── */
function ddlBuildTowerShow(g) {
  ddlPhotoBuild(g);          // 📷 (?v=152) 사진 레이저 쇼 스크린 (기본 숨김 — 사진 올리면 표시)
  if (DDL.towerGroup) return;
  ddlShared();
  var grp = new THREE.Group();
  grp.name = 'dokdolight-tower';
  grp.visible = false;
  var defs = [];
  if (!DDL.towerParts) DDL.towerParts = {};
  var wTop = TW.WING_TOP - 0.12, y0 = TW.SEA + 0.12, wh = wTop - y0;
  [-1, 1].forEach(function (side) {
    defs.push({
      part: side < 0 ? 'left_wing' : 'right_wing',   // ✨ (?v=159) 부위별 감광 — 왼쪽(서도) 날개 / 오른쪽(동도) 날개
      geo: ddlWrapGeo(TW.WING_W + 1.1, TW.WING_D + 1.1, (TW.WING_W - 4.0) + 1.1, (TW.WING_D - 5.0) + 1.1, wh),
      x: side * TW.WING_CX, y: y0, z: TW.WING_CZ,
      baseY: y0, height: wh, tickY: 98, tickH: 16, tickRepeat: 1
    });
  });
  var B = TW.BRIDGE;
  var by0 = B.y + 0.3, bh = B.h - 0.35;
  defs.push({
    part: 'bridge',
    geo: ddlWrapGeo((B.x1 - B.x0) + 1.1, (B.z1 - B.z0) + 1.1, (B.x1 - B.x0) + 1.1, (B.z1 - B.z0) + 1.1, bh),
    x: 0, y: by0, z: (B.z0 + B.z1) / 2,
    baseY: by0, height: bh, tickY: by0 + 0.45, tickH: bh - 0.9, tickRepeat: 4
  });
  var my0 = TW.Y120TOP + 0.08, mh = TW.Y200 - my0;
  defs.push({
    part: 'central',
    geo: ddlWrapGeo(46 + 1.1, 32 + 1.1, 36 + 1.1, 26 + 1.1, mh),
    x: 0, y: my0, z: TW.MAIN_CZ,
    baseY: my0, height: mh, tickY: 468, tickH: 22, tickRepeat: 1
  });
  defs.forEach(function (d) {
    /* ✨ (?v=159) 외벽 부위마다 uPhotoDim uniform 을 따로 가진다 — 사진이 올라간 부위만 소등하고
       반대쪽 타워·다른 부위는 선택 테마 빛을 그대로 유지하기 위해(기존에는 하나를 공유해 전체 소등) */
    var mat = ddlTowerMat(d);
    if (d.part) DDL.towerParts[d.part] = mat;
    var m = new THREE.Mesh(d.geo, mat);
    m.position.set(d.x, d.y, d.z);
    m.frustumCulled = true;
    m.renderOrder = 2;
    grp.add(m);
    DDL.towerMats.push(mat);
  });
  g.add(grp);
  DDL.towerGroup = grp;
}

/* ── ② 해변 미니 스피어 — buildSeasideDeck 끝에서 호출 ── */
function ddlBuildBeachSphere(parent) {
  if (DDL.sphereGroup) return;
  ddlShared();
  var S = DDL.SPHERE;
  var grp = new THREE.Group();
  grp.name = 'dokdolight-beach-sphere';
  grp.position.set(S.x, 0, S.z);
  grp.visible = false;
  /* 낮은 부유 받침대(폰툰) — 바다 위 y -0.35 ~ 0.55 */
  var baseMat = new THREE.MeshStandardMaterial({ color: 0x142c44, roughness: 0.55, metalness: 0.35, emissive: 0x0a1c30, emissiveIntensity: 0.6 });
  baseMat.color.convertSRGBToLinear(); baseMat.emissive.convertSRGBToLinear();
  var base = new THREE.Mesh(new THREE.CylinderGeometry(5.9, 6.3, 0.9, 32), baseMat);
  base.position.y = S.baseY + 0.45;
  grp.add(base);
  var rim = new THREE.Mesh(new THREE.TorusGeometry(6.05, 0.09, 6, 40),
    new THREE.MeshBasicMaterial({ color: 0xf0c860, toneMapped: false }));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = S.baseY + 0.93;
  grp.add(rim);
  var u = DDL.u;
  DDL.sphereMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: u.uTime, uTheme: u.uTheme, uSign: u.uSign, uMktCol: u.uMktCol,
      uTickOff: u.uTickOff, uAtlas: u.uAtlas,
      uTickRepeat: { value: 2 }
    },
    vertexShader: ddlSphereVS(), fragmentShader: ddlSphereFS(),
    side: THREE.FrontSide, fog: false, toneMapped: false
  });
  var orb = new THREE.Mesh(new THREE.SphereGeometry(S.r, 28, 20), DDL.sphereMat);
  orb.name = 'beach-sphere-orb';
  orb.position.y = S.baseY + 0.9 + S.r - 0.55;        // 중심 ≈ 5.0 → 아래 0.0 · 위 10.0
  orb.frustumCulled = true;
  grp.add(orb);
  /* 데크(카메라 0) · 전경/활공/야외(OUT_LAYER=3) 모두에서 보이게 */
  grp.traverse(function (o) { if (o.layers) o.layers.enable(OUT_LAYER); });
  parent.add(grp);
  DDL.sphereGroup = grp;
}

/* ══════════════════════════════════════════════════════════════════════════
   📷 (?v=152→154) 독도라이트 「사진 미디어파사드 HD & 기념 포토카드」
   ──────────────────────────────────────────────────────────────────────────
   · 방문자 누구나 자기 폰에서 사진을 올려(<input type="file" accept="image/*" multiple>)
     그 기기 브라우저 안에서만 타워에 투사한다 — 서버 업로드·저장 0.
     (URL.createObjectURL → Image → Canvas 2D 축소(최대 2048px · maxTextureSize 확인) → THREE.CanvasTexture · 내리면 dispose)
   · ✨ (?v=154) 기본 모드 = ✨ 파사드 HD — 주사선·멀리온 없이 원본 화질 그대로 · 하이라이트 글로우 · 타원 페더로 유리벽에 녹아든다.
     보조 모드 ✨ 레이저 쇼(컬러 빛투사 · 초미세 스캔 · 사선 빔) · 🌈 윤곽선 네온(Sobel) · 💡 선명(풀컬러 · NormalBlending).
     사진 뒤 어두운 네모(veil)는 없다 — 날개 외벽 자체 발광을 깊게 소등한 '어두운 유리캔버스' + 외벽 전체 앰비언트 컬러 워시.
   · ✨ (?v=153) 기본 투사 위치 = 🏢 오른쪽 외벽(right_wing) — 화면 오른쪽에 보이는 동도 날개 타워(x=+32) 남쪽 외벽.
     (?v=154) 빛 스크린 26.1×56m · y=38 · 날개 외벽면(높이 비례 z · 같은 기울기로 눕힘) + 래퍼 바로 앞에 밀착 — 사진은 비율 그대로 contain.
     보조 위치: 🏙️ 중앙 타워(121~200F) / 🌉 스카이 브리지(120F) / 🏗️ 전체 타워.
   · ✨ (?v=154) 화질·미디어파사드 일체감 — 사진 뒤 어두운 네모(veil) 삭제 · 날개 자체 발광 창문을 깊게 소등(어두운 유리캔버스) ·
     텍스처 최대 2048px(WebGL maxTextureSize 확인) · 굵은 주사선/멀리온 제거 · 타원 페더 · 사진 색 팔레트로 외벽 전체를 물들이는
     앰비언트 컬러 워시 + 볼류메트릭 레이저 빔(사진 띠에서 부채꼴로 뻗는 빛줄기).
     기본 모드 ✨ 파사드 HD(uMode 0) / ✨ 레이저 쇼(1) / 🌈 윤곽선 네온(2) / 💡 선명(3).
   · ✨ (?v=153) 사진이 나타나면 몰입 감상 모드(body.ddl-show-active — 상단·하단 HUD 숨김 · 하단 최소 조작),
     파도소리(DECK_SURF·AMBIENCE) STOP → 음악 PLAY(✨ 기본 BGM 자체 합성 / 🎵 내 음악 로컬 파일 반복).
     ✕ 끝내기/🗑️ 사진 내리기 → HUD 복귀 · 파도 복원 · 음악 정지.
   · 여러 장(최대 10장)이면 3.9초마다 페이드+상승 스캔으로 자동 전환(슬라이드쇼).
   · 📸 기념샷 저장 — 같은 태스크에서 renderer.render → 2D 캔버스 복사(블랙 스크린 0) +
     하단 딥네이비 바·골드 라인 워터마크 → dokdo-tower-photo-YYYYMMDD.png 다운로드 + 미리보기 모달.
   · 🗑️ 사진 내리기 → 즉시 기존 빛 쇼로 복귀. 사진이 없을 때는 기본과 같이 아무 부담도 없다.
   ══════════════════════════════════════════════════════════════════════════ */
var DDL_PH = {
  MAX: 10,
  SLIDE_S: 3.9, FADE_IN: 0.55, FADE_OUT: 0.30,
  items: [], idx: 0, mode: 'hd', target: 'right_wing',
  active: false, visible: false, phase: 'idle', phaseT: 0, fade: 0, showEntered: false,
  mesh: null, mat: null, wash: null, washMat: null, washBand: [0.1, 0.9, 0.42, 0.58],
  planeW: 0, planeH: 0, planeZ: 0, rect: [0, 0, 1, 1], photoW: 0, photoH: 0, wingDim: 0, zoomSaved: null, zoomK: 1,
  lastShot: null, shotUrl: '', shotOpen: false,
  /* ✨ (?v=155) 초고선명 파이프라인 제어 — texMip: 밉맵 A/B 비교용 스위치(기본 false = 밉맵 없음),
     dprLocked/dprSaved: 몰입 감상 중 렌더 버퍼 DPR 잠금 상태 */
  texMip: false, dprLocked: false, dprSaved: null,
  /* ✨ (?v=156) WebGL 컨텍스트 손실/복원 안전장치 — ctxLost: 지금 컨텍스트가 끊긴 상태,
     ctxTimer: 자동 복구 재시도 타이머, ctxRetries: restoreContext() 시도 횟수, recTries: 셰이더 재컴파일 횟수 */
  ctxBound: false, ctxLost: false, ctxTimer: 0, ctxRetries: 0, recTries: 0, ctxToldAt: 0, ctxExt: null, ctxTimes: [], ctxLostAt: 0,
  capOverride: null,      // 검증용 — 해상도 상한 A/B 비교(기본 null = 기기별 자동)
  /* ✨ (?v=159) 외벽 부위별 사진 감광(0=테마 빛 그대로 · 1=어두운 유리캔버스) — left_wing·right_wing·bridge·central */
  partDim: { left_wing: 0, right_wing: 0, bridge: 0, central: 0 }
};

/* ✨ (?v=159) 사진 투사 부위별 감광 목표값 — 사진이 올라간 벽면 뒤만 어둡게(1),
   사진이 없는 반대쪽 타워·다른 부위는 0(테마 레이저 빛 그대로). 전체 타워일 때만 전체 소등. */
function ddlPhotoPartTargets() {
  var o = { left_wing: 0, right_wing: 0, bridge: 0, central: 0 };
  if (!(DDL.master && DDL_PH.active && DDL_PH.items.length)) return o;
  var t = DDL_PH.target;
  if (t === 'right_wing') o.right_wing = 1;
  else if (t === 'central') o.central = 1;
  else if (t === 'bridge') o.bridge = 1;
  else { o.left_wing = 1; o.right_wing = 1; o.bridge = 1; o.central = 1; }
  return o;
}
function ddlPhotoPartDimApply() {
  var parts = DDL.towerParts; if (!parts) return;
  for (var k in parts) {
    var m = parts[k];
    if (m && m.uniforms && m.uniforms.uPhotoDim) m.uniforms.uPhotoDim.value = Math.max(0, Math.min(1, +DDL_PH.partDim[k] || 0));
  }
}
function ddlPhotoPartDimSnap() {
  var t = ddlPhotoPartTargets();
  for (var k in t) DDL_PH.partDim[k] = t[k];
  ddlPhotoPartDimApply();
}

/* ✨ (?v=156) 유한수 가드 — view/zoom 전환 중 NaN·무한대가 카메라·화각에 들어오지 않게 */
function ddlFin(v, d) { v = +v; return isFinite(v) ? v : d; }
function ddlFinVec(a, d) {
  if (!a || a.length < 3) return [d[0], d[1], d[2]];
  return [ddlFin(a[0], d[0]), ddlFin(a[1], d[1]), ddlFin(a[2], d[2])];
}

function ddlPhotoPad2(n) { return (n < 10 ? '0' : '') + n; }
function ddlPhotoKstDate() {
  var d = new Date(Date.now() + 9 * 3600 * 1000);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() };
}

/* ── (?v=154) 투사 영역 — 건물 외벽 전체가 빛으로 살아 숨쉬는 미디어파사드 ──────────
   · 오른쪽 외벽(right_wing, 기본): 화면 오른쪽에 보이는 동도(동쪽) 날개 타워 — 중심 x=+32, z=−22.
     날개는 바닥 27×34m → 120F 23×29m 로 기울어진 사다리꼴 — 높이에 따라 남쪽 면 z 를 계산해
     독도라이트 래퍼(+0.55m) 앞 0.12m 에 밀착하고, 같은 기울기(rotation.x)로 살짝 눕혀 벽과 나란히 세운다.
     (?v=154) 빛 스크린 26.1×56m · y=38 중심 — 사진은 비율 그대로(16:9 → 26.1×14.7m) 외벽 폭을 꽉 채운다.
   · 🏙️ 중앙 타워(121~200F): 98m × 284.6m · z −3.4
   · 🌉 스카이 브리지(120F): 108m × 64m · z −3.4
   · 🏗️ 전체 타워: 190m × 708.6m · z +23 (27F·108F 유리 상자 앞)
   영역(bw×bh)은 '빛의 스크린' 전체 — 사진은 원본 비율 그대로 contain 으로 안에 놓이고
   주변은 레이저 빔·광채가 벽면을 타고 번진다. */
function ddlPhotoWingFace(y) {
  var t = Math.max(0, Math.min(1, (y - TW.SEA) / (TW.WING_TOP - TW.SEA)));
  var hw = (TW.WING_W - 4.0 * t) / 2;
  var hd = (TW.WING_D - 5.0 * t) / 2;
  return { x: TW.WING_CX, z: TW.WING_CZ + hd + 0.55 + 0.12, hw: hw };
}
/* 날개 남쪽 외벽의 기울기(dz/dy) — 위로 갈수록 깊이가 2.5m 줄어드는 사다리꼴 */
function ddlPhotoWingSlope() { return -2.5 / (TW.WING_TOP - TW.SEA); }
function ddlPhotoBox(id) {
  var c;
  if (id === 'right_wing') {
    var cy = 38, bh = 56;
    var wf = ddlPhotoWingFace(cy);
    c = { cx: TW.WING_CX, cy: cy, z: wf.z, bw: 26.1, bh: bh, tilt: Math.atan(ddlPhotoWingSlope()) };
  } else if (id === 'bridge') {
    c = { cx: 0, cy: TW.Y120 + 4.3, z: -3.4, bw: 108, bh: 64 };
  } else if (id === 'whole') {
    c = { cx: 0, cy: (TW.SEA + TW.Y200) / 2, z: 23.0, bw: 190, bh: (TW.Y200 - TW.SEA) * 0.994 };
  } else {
    c = { cx: 0, cy: (TW.Y120TOP + TW.Y200) / 2, z: -3.4, bw: 98, bh: (TW.Y200 - TW.Y120TOP) + 4 };
  }
  var it = DDL_PH.items[DDL_PH.idx] || null;
  var asp = (it && it.aspect > 0) ? it.aspect : 0.5625;
  var boxAsp = c.bw / c.bh;
  var fw, fh;
  if (asp >= boxAsp) { fw = 1; fh = boxAsp / asp; }
  else { fh = 1; fw = asp / boxAsp; }
  return {
    x: c.cx, y: c.cy, z: c.z, w: c.bw, h: c.bh, aspect: boxAsp, photoAspect: asp, tilt: c.tilt || 0,
    rect: [(1 - fw) / 2, (1 - fh) / 2, (1 + fw) / 2, (1 + fh) / 2], pw: c.bw * fw, ph: c.bh * fh
  };
}

function ddlPhotoVS() {
  return [
    'varying vec2 vUv;',
    'void main() {',
    '  vUv = uv;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
    '}'
  ].join('\n');
}
/* ✨ (?v=155) 사진 화면 셰이더 — 모드 4종
   0 ✨ 파사드 HD(기본) : 주사선·멀리온 0 · 무경계 라운디드 슈퍼엘립스 페더 · 화면 픽셀 기준 5탭
                         라플라시안 언샤프(후광 제한) + 클래리티 + 채도·블랙레벨·S-커브 → 초고선명
   1 ✨ 레이저 쇼       : 컬러 빛투사 · 사진 선명도 유지(초미세 스캔 2.5%) · 상승 스윕 · 사선 레이저 빔
   2 🌈 윤곽선 네온     : Sobel 네온 윤곽선
   3 💡 선명(풀컬러)    : 원본 색 그대로 · 노멀 블렌딩
   · (?v=155) 페더(photoFeather) — 중앙 60%×50% 는 1.0, 좌우 바깥 21%·상하 바깥 25% 구간을
     smoothstep 으로 1→0(네 귀퉁이는 라운디드 슈퍼엘립스 n=3). HD 모드에서는 fe 를 알파로 내보내
     (가산 합성 = src.rgb × src.a) 사진이 0이 되는 자리에서 빛이 완전히 꺼져 사각 띠 컷이 없다. */
function ddlPhotoFS() {
  return [
    'precision highp float;',
    'uniform sampler2D uTex;',
    'uniform float uTime, uMode, uFade, uEdge, uAspect, uHasTex, uFeather;',
    'uniform float uTexAspect;',
    'uniform vec2 uTexel;',
    'uniform vec4 uRect;',
    'uniform vec3 uNeonA, uNeonB, uNeonC;',
    'varying vec2 vUv;',
    'float lum(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }',
    'vec2 pUv(vec2 uv) { return vec2((uv.x - uRect.x) / max(1e-4, uRect.z - uRect.x), (uv.y - uRect.y) / max(1e-4, uRect.w - uRect.y)); }',
    'vec3 tAt(vec2 p) { return texture2D(uTex, clamp(p, vec2(0.002), vec2(0.998))).rgb; }',
    'float photoFeather(vec2 p) {',
    '  vec2 d = clamp(abs(p - 0.5) * 2.0, 0.0, 1.0);',
    '  float sx = 1.0 - smoothstep(0.58, 1.0, d.x);',
    '  float sy = 1.0 - smoothstep(0.50, 1.0, d.y);',
    '  float se = pow(pow(d.x, 3.0) + pow(d.y, 3.0), 1.0 / 3.0);',
    '  float cr = 1.0 - smoothstep(0.92, 1.12, se);',
    '  return sx * sy * cr;',
    '}',
    'float sob(float s, vec2 p) {',
    '  vec2 d = vec2(uEdge * s, uEdge * s * uAspect);',
    '  vec2 du = d / vec2(max(1e-4, uRect.z - uRect.x), max(1e-4, uRect.w - uRect.y));',
    '  float tl = lum(tAt(p + vec2(-du.x,  du.y)));',
    '  float tc = lum(tAt(p + vec2( 0.0,   du.y)));',
    '  float tr = lum(tAt(p + vec2( du.x,  du.y)));',
    '  float ml = lum(tAt(p + vec2(-du.x,  0.0)));',
    '  float mr = lum(tAt(p + vec2( du.x,  0.0)));',
    '  float bl = lum(tAt(p + vec2(-du.x, -du.y)));',
    '  float bc = lum(tAt(p + vec2( 0.0,  -du.y)));',
    '  float br = lum(tAt(p + vec2( du.x, -du.y)));',
    '  float gx = -tl - 2.0 * ml - bl + tr + 2.0 * mr + br;',
    '  float gy = -tl - 2.0 * tc - tr + bl + 2.0 * bc + br;',
    '  return length(vec2(gx, gy));',
    '}',
    'void main() {',
    '  if (uHasTex < 0.5) discard;',
    '  vec2 p = pUv(vUv);',
    '  vec2 pc = clamp(p, 0.0, 1.0);',
    '  float fe = photoFeather(pc);',
    '  float boxE = smoothstep(0.0, 0.075, min(min(vUv.x, 1.0 - vUv.x) * uAspect, min(vUv.y, 1.0 - vUv.y)));',
    '  float g = fract((vUv.x * 0.85 + vUv.y * 0.35) * 1.15 - uTime * 0.085);',
    '  vec3 neon = g < 0.36 ? mix(uNeonA, uNeonB, g / 0.36) : (g < 0.72 ? mix(uNeonB, uNeonC, (g - 0.36) / 0.36) : mix(uNeonC, uNeonA, (g - 0.72) / 0.28));',
    '  vec3 col = vec3(0.0); float aM = 1.0;',
    '  if (uMode < 0.5) {',
    '    /* ✨ (?v=155) 파사드 HD — 초고선명: 화면 픽셀 기준 미세 언샤프(5탭 · 후광 제한) + 클래리티 + S-커브 · 중앙 헤이즈 0 */',
    '    vec3 c0 = tAt(pc);',
    '    vec2 ruv = clamp(vec2(length(dFdx(pc)), length(dFdy(pc))), vec2(0.00018), vec2(0.012));',
    '    vec3 nf = tAt(pc + vec2(ruv.x, 0.0)) + tAt(pc - vec2(ruv.x, 0.0)) + tAt(pc + vec2(0.0, ruv.y)) + tAt(pc - vec2(0.0, ruv.y));',
    '    nf *= 0.25;',
    '    vec3 hp = clamp(c0 - nf, vec3(-0.16), vec3(0.16));',
    '    vec3 c = c0 + hp * 1.0;',
    '    vec3 nw = tAt(pc + vec2(ruv.x * 2.8, 0.0)) + tAt(pc - vec2(ruv.x * 2.8, 0.0)) + tAt(pc + vec2(0.0, ruv.y * 2.8)) + tAt(pc - vec2(0.0, ruv.y * 2.8));',
    '    nw *= 0.25;',
    '    c += clamp(c0 - nw, vec3(-0.20), vec3(0.20)) * 0.24;',
    '    float l0 = lum(c);',
    '    c = mix(vec3(l0), c, 1.22);',
    '    c = max((c - 0.010) * 1.05, 0.0);',
    '    c = pow(c, vec3(0.94));',
    '    vec3 cs = clamp(c, 0.0, 1.0);',
    '    c = mix(c, cs * cs * (3.0 - 2.0 * cs), 0.32);',
    '    /* 하이라이트 글로우 — 사진 중앙(얼굴) 위에는 헤이즈를 얹지 않는다 */',
    '    vec2 br = vec2(0.0075 / max(1.0, uTexAspect), 0.0075);',
    '    vec3 bl = tAt(pc + vec2(br.x, 0.0)) + tAt(pc - vec2(br.x, 0.0)) + tAt(pc + vec2(0.0, br.y)) + tAt(pc - vec2(0.0, br.y));',
    '    bl += tAt(pc + br) + tAt(pc - br) + tAt(pc + vec2(br.x, -br.y)) + tAt(pc + vec2(-br.x, br.y));',
    '    bl *= 0.125;',
    '    float hl = max(lum(bl) - 0.72, 0.0);',
    '    vec3 bloom = mix(vec3(lum(bl)), bl, 1.25) * hl * 1.3;',
    '    float cm = smoothstep(0.55, 1.0, fe);',
    '    float sweep = exp(-pow((pc.y - fract(uTime * 0.065)) * 5.0, 2.0));',
    '    col = c + bloom * 0.20 * (1.0 - 0.92 * cm) + c * sweep * 0.03;',
    '    aM = fe;',
    '  } else if (uMode < 1.5) {',
    '    /* ✨ 레이저 쇼 — 컬러 빛투사: 사진 본연의 선명도 유지 · 초미세 스캔(2.5%) · 상승 스윕 · 사선 레이저 빔 */',
    '    vec3 c0 = tAt(pc);',
    '    float l = lum(c0);',
    '    vec3 c = mix(vec3(l), c0, 1.26);',
    '    c = pow(max(c, 0.0), vec3(0.90));',
    '    c = (c - 0.5) * 1.10 + 0.51;',
    '    c = max(c, 0.0);',
    '    float scan = 0.975 + 0.025 * sin(pc.y * 1400.0 + uTime * 2.2);',
    '    float sweep = exp(-pow((pc.y - fract(uTime * 0.12)) * 4.5, 2.0));',
    '    float beamA = pow(max(0.0, sin((pc.x * 1.1 + pc.y * 0.9 - uTime * 0.21) * 6.2832)), 46.0);',
    '    float beamB = pow(max(0.0, sin((pc.x * 1.1 - pc.y * 0.9 + uTime * 0.16) * 6.2832)), 46.0);',
    '    float beamMask = 1.0 - 0.55 * fe;',
    '    col = c * scan;',
    '    col += c * sweep * 0.20;',
    '    col += mix(c, neon, 0.6) * (beamA + beamB) * 0.55 * beamMask;',
    '    col *= fe;',
    '    aM = 1.0;',
    '  } else if (uMode < 2.5) {',
    '    /* 🌈 윤곽선 네온(Sobel) — 네온 윤곽선 · 초미세 스캔 · 상승 스윕 (테두리 프레임 없음) */',
    '    float e1 = sob(1.0, pc);',
    '    float e2 = sob(2.4, pc);',
    '    float sharp = smoothstep(0.16, 0.62, e1);',
    '    float halo = smoothstep(0.08, 0.50, e2) * 0.55;',
    '    float l = lum(tAt(pc));',
    '    float scan = 0.94 + 0.06 * sin(vUv.y * 1400.0 - uTime * 5.5);',
    '    float sweep = 1.0 - smoothstep(0.0, 0.11, abs(pc.y - fract(uTime * 0.16)));',
    '    float inner = pow(l, 2.4) * 0.30;',
    '    col = neon * (sharp * 1.55 + halo + inner + sharp * sweep * 1.4) * scan * fe;',
    '  } else {',
    '    /* 💡 선명(풀컬러) — 원본 색 그대로 · 무경계 페더 */',
    '    vec3 c0 = tAt(pc);',
    '    float l = lum(c0);',
    '    vec3 c = mix(vec3(l), c0, 1.12);',
    '    c = max((c - 0.5) * 1.05 + 0.5, 0.0);',
    '    col = c;',
    '    aM = fe * 0.965;',
    '  }',
    '  if (uMode > 0.5 && uMode < 1.5) {',
    '    /* 레이저 빛줄기 — 사진 위·아래 스크린 안쪽으로 뻗는 빔 (가산 모드 전용) */',
    '    float rx = vUv.x * 11.0; float rid = floor(rx); float rf = fract(rx) - 0.5;',
    '    float on = smoothstep(0.30, 0.72, sin(uTime * 0.55 + rid * 1.9) * 0.5 + 0.5);',
    '    float ray = (1.0 - smoothstep(0.0, 0.10, abs(rf))) * on;',
    '    float cyv = (uRect.y + uRect.w) * 0.5;',
    '    float dv = abs(vUv.y - cyv);',
    '    float fall = exp(-dv * 6.0) + 0.30 * exp(-dv * 2.4);',
    '    float outside = 1.0 - fe;',
    '    col += neon * ray * fall * 0.34 * boxE * (0.10 + 0.90 * outside);',
    '  }',
    '  float tr = 1.0 - smoothstep(0.0, 0.045, abs(vUv.y - uFade));',
    '  col += vec3(1.0, 0.92, 0.70) * tr * (1.0 - uFade) * 1.15 * boxE;',
    '  /* (?v=155) 페더는 알파로 — 가산 합성에서도 가장자리 빛이 정확히 0 이 된다 */',
    '  gl_FragColor = vec4(max(col, vec3(0.0)), clamp(aM * uFade, 0.0, 1.0));',
    '}'
  ].join('\n');
}

/* ✨ (?v=155) 앰비언트 컬러 워시 + 볼류메트릭 레이저 빔 — 사진 가장자리와 '끊김 0'으로 이어지는 빛막.
   · 색 번짐(fillW)은 밴드 안에서 (1 - 사진 페더), 밖에서는 경계값 1 에서 시작하는 연속 지수 감쇠 —
     v154 의 outMask 단절 · 0.26 rim · inside 0.05 점프를 없애 경계선(사각 띠)이 보이지 않는다.
   · 광선도 같은 가중치(rayW)라 사진 띠 옆에서 갑자기 켜지지 않고 페더 구간에서 완만하게 나타난다. */
function ddlPhotoWashFS() {
  return [
    'precision highp float;',
    'uniform sampler2D uPal;',
    'uniform float uTime, uFade, uWash, uHasTex;',
    'uniform vec4 uPhotoBand;',
    'varying vec2 vUv;',
    'float photoFeatherW(vec2 p) {',
    '  vec2 d = clamp(abs(p - 0.5) * 2.0, 0.0, 1.0);',
    '  float sx = 1.0 - smoothstep(0.58, 1.0, d.x);',
    '  float sy = 1.0 - smoothstep(0.50, 1.0, d.y);',
    '  float se = pow(pow(d.x, 3.0) + pow(d.y, 3.0), 1.0 / 3.0);',
    '  float cr = 1.0 - smoothstep(0.92, 1.12, se);',
    '  return sx * sy * cr;',
    '}',
    'void main() {',
    '  if (uHasTex < 0.5) discard;',
    '  float ux = vUv.x, v = vUv.y;',
    '  vec2 bp = vec2((ux - uPhotoBand.x) / max(1e-4, uPhotoBand.y - uPhotoBand.x), (v - uPhotoBand.z) / max(1e-4, uPhotoBand.w - uPhotoBand.z));',
    '  vec2 bpc = clamp(bp, 0.0, 1.0);',
    '  float fe = photoFeatherW(bpc);',
    '  float dv = max(max(v - uPhotoBand.w, uPhotoBand.z - v), 0.0);',
    '  float fillW; float rayW;',
    '  if (dv > 0.0) {',
    '    fillW = 0.40 * exp(-dv * 120.0) + 0.30 * exp(-dv * 30.0) + 0.22 * exp(-dv * 8.0) + 0.08 * exp(-dv * 2.0);',
    '    rayW = 0.50 * exp(-dv * 22.0) + 0.50 * exp(-dv * 3.0);',
    '  } else { fillW = 1.0 - fe; rayW = 1.0 - fe; }',
    '  vec3 pc = texture2D(uPal, vec2(bpc.x, 0.5)).rgb;',
    '  /* 색 번짐 — 사진 페더가 0 이 되는 자리에서 사진과 같은 밝기로 이어져 위·아래 외벽으로 번진다 */',
    '  vec3 base = pc * 0.95 + vec3(0.010, 0.008, 0.014);',
    '  vec3 col = base * fillW;',
    '  /* 볼류메트릭 레이저 광선 — 사진 띠에서 부채꼴로 뻗어 나가는 빛줄기 2겹 (경계 연속) */',
    '  float fx = (ux - 0.5) / (1.0 + 2.6 * dv) + 0.5;',
    '  float rx = fx * 9.0; float rid = floor(rx); float rf = fract(rx) - 0.5;',
    '  float on = smoothstep(0.20, 0.90, sin(uTime * 0.55 + rid * 1.9) * 0.5 + 0.5);',
    '  float ray = (1.0 - smoothstep(0.0, 0.20, abs(rf))) * on;',
    '  float fx2 = (ux - 0.5) / (1.0 + 1.35 * dv) + 0.5;',
    '  float rx2 = fx2 * 4.0 + 0.37; float rid2 = floor(rx2); float rf2 = fract(rx2) - 0.5;',
    '  float on2 = smoothstep(0.30, 0.95, sin(uTime * 0.31 + rid2 * 2.7 + 1.0) * 0.5 + 0.5);',
    '  float ray2 = (1.0 - smoothstep(0.0, 0.30, abs(rf2))) * on2;',
    '  float fall = 0.60 * exp(-dv * 16.0) + 0.40 * exp(-dv * 2.6);',
    '  col += mix(pc, vec3(1.0), 0.28) * (ray * 0.45 + ray2 * 0.26) * fall * rayW;',
    '  /* 위로 흐르는 은은한 빛결 */',
    '  float sw = exp(-pow((v - fract(uTime * 0.035)) * 55.0, 2.0));',
    '  col += pc * sw * 0.05 * rayW;',
    '  float edgeX = smoothstep(0.0, 0.06, min(ux, 1.0 - ux));',
    '  col *= edgeX * uFade * uWash;',
    '  gl_FragColor = vec4(max(col, 0.0), 1.0);',
    '}'
  ].join('\n');
}

/* ── (?v=154) 오른쪽 날개 남쪽 외벽 전체를 덮는 빛막 지오메트리 (사다리꼴 · 벽 기울기 그대로) ── */
function ddlPhotoWashGeo() {
  var y0 = TW.SEA + 0.12, y1 = TW.WING_TOP - 0.12;
  var t0 = (y0 - TW.SEA) / (TW.WING_TOP - TW.SEA), t1 = (y1 - TW.SEA) / (TW.WING_TOP - TW.SEA);
  var w0 = (TW.WING_W - 4.0 * t0) / 2 + 0.55 + 0.02;
  var w1 = (TW.WING_W - 4.0 * t1) / 2 + 0.55 + 0.02;
  var z0 = TW.WING_CZ + (TW.WING_D - 5.0 * t0) / 2 + 0.55 + 0.05;
  var z1 = TW.WING_CZ + (TW.WING_D - 5.0 * t1) / 2 + 0.55 + 0.05;
  var cx = TW.WING_CX;
  var pos = [cx - w0, y0, z0,  cx + w0, y0, z0,  cx + w1, y1, z1,  cx - w1, y1, z1];
  var uv = [0, 0, 1, 0, 1, 1, 0, 1];
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  return geo;
}

/* ── 스크린 메시 (buildTwinTower → ddlBuildTowerShow 안에서 1회) ────────── */
function ddlPhotoBuild(parent) {
  if (DDL_PH.mesh) return;
  var mat = new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: null },
      uTime: { value: 0 },
      uMode: { value: 0 },
      uFade: { value: 0 },
      uEdge: { value: 0.004 },
      uAspect: { value: 1 },
      uHasTex: { value: 0 },
      uTexAspect: { value: 1 },
      uTexel: { value: new THREE.Vector2(1 / 1024, 1 / 1024) },
      uFeather: { value: 0.13 },
      uRect: { value: new THREE.Vector4(0, 0, 1, 1) },
      uNeonA: { value: new THREE.Color(1.0, 0.80, 0.30) },
      uNeonB: { value: new THREE.Color(0.10, 0.88, 1.0) },
      uNeonC: { value: new THREE.Color(1.0, 0.30, 0.72) }
    },
    vertexShader: ddlPhotoVS(),
    fragmentShader: ddlPhotoFS(),
    /* ✨ (?v=155) HD 언샤프가 화면 픽셀 크기(dFdx/dFdy)를 읽는다 — WebGL1 에서도 확장 지시자를 켠다 */
    extensions: { derivatives: true },
    transparent: true, depthWrite: false, depthTest: true,
    blending: THREE.AdditiveBlending, side: THREE.FrontSide, fog: false, toneMapped: false
  });
  var mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.name = 'dokdolight-photo';
  mesh.visible = false;
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  mesh.position.set(0, (TW.Y120TOP + TW.Y200) / 2, -3.4);
  mesh.scale.set(98, 130, 1);
  parent.add(mesh);
  DDL_PH.mesh = mesh;
  DDL_PH.mat = mat;

  /* ✨ (?v=154) 앰비언트 컬러 워시 — 사진 뒤 어두운 네모(veil)는 없앴다.
     대신 오른쪽 날개 외벽 전체가 사진 색으로 은은하게 물들고 빛줄기가 뻗어 나간다. */
  var washMat = new THREE.ShaderMaterial({
    uniforms: {
      uPal: { value: null },
      uTime: mat.uniforms.uTime,
      uFade: mat.uniforms.uFade,
      uWash: { value: 1.0 },
      uHasTex: mat.uniforms.uHasTex,
      uPhotoBand: { value: new THREE.Vector4(0.1, 0.9, 0.42, 0.58) }
    },
    vertexShader: ddlPhotoVS(),
    fragmentShader: ddlPhotoWashFS(),
    transparent: true, depthWrite: false, depthTest: true,
    blending: THREE.AdditiveBlending, side: THREE.FrontSide, fog: false, toneMapped: false
  });
  var wash = new THREE.Mesh(ddlPhotoWashGeo(), washMat);
  wash.name = 'dokdolight-photo-wash';
  wash.visible = false;
  wash.frustumCulled = false;
  wash.renderOrder = 2;
  parent.add(wash);
  DDL_PH.wash = wash;
  DDL_PH.washMat = washMat;
}

/* ── (?v=154) 오른쪽(동도) 날개 외벽 소등 — 사진이 떠 있는 동안 자체 발광 창문을 깊게 낮춘다 ──
   v: 0 = 평소(원래 밤 풍경) → 1 = 어두운 밤 유리캔버스(발광 6% · 반사 18%) */
function ddlPhotoWingDimApply(v) {
  var m = TW.wingMatE;
  if (!m) return;
  var k = Math.max(0, Math.min(1, v));
  var base = (m.userData && m.userData.baseEmissive != null) ? m.userData.baseEmissive : 0.42;
  m.emissiveIntensity = base * (1 - 0.99 * k);
  var c = 1 - 0.975 * k;
  if (m.color) m.color.setRGB(c, c, c);
}

function ddlPhotoApplySize() {
  if (!DDL_PH.mesh) return;
  var b = ddlPhotoBox(DDL_PH.target);
  DDL_PH.mesh.position.set(b.x, b.y, b.z);
  DDL_PH.mesh.rotation.x = b.tilt || 0;
  DDL_PH.mesh.scale.set(b.w, b.h, 1);
  DDL_PH.planeW = b.w; DDL_PH.planeH = b.h; DDL_PH.planeZ = b.z;
  DDL_PH.rect = b.rect; DDL_PH.photoW = b.pw; DDL_PH.photoH = b.ph;
  if (DDL_PH.mat) {
    var u = DDL_PH.mat.uniforms;
    u.uAspect.value = b.w / b.h;
    u.uTexAspect.value = b.photoAspect;
    u.uRect.value.set(b.rect[0], b.rect[1], b.rect[2], b.rect[3]);
  }
  if (DDL_PH.washMat) {
    var t = Math.max(0, Math.min(1, (b.y - TW.SEA) / (TW.WING_TOP - TW.SEA)));
    var hwWrap = (TW.WING_W + 1.1 - 4.0 * t) / 2 + 0.02;
    var wy0 = TW.SEA + 0.12, wy1 = TW.WING_TOP - 0.12;
    var wu0 = 0.5 - (b.pw / 2) / (2 * hwWrap), wu1 = 0.5 + (b.pw / 2) / (2 * hwWrap);
    var wv0 = (b.y - b.ph / 2 - wy0) / (wy1 - wy0), wv1 = (b.y + b.ph / 2 - wy0) / (wy1 - wy0);
    DDL_PH.washBand = [wu0, wu1, wv0, wv1];
    DDL_PH.washMat.uniforms.uPhotoBand.value.set(wu0, wu1, wv0, wv1);
  }
}
function ddlPhotoBindItem() {
  var it = DDL_PH.items[DDL_PH.idx] || null;
  if (!DDL_PH.mat) return;
  DDL_PH.mat.uniforms.uTex.value = it ? it.tex : null;
  DDL_PH.mat.uniforms.uHasTex.value = it ? 1 : 0;
  if (it && it.w > 0 && it.h > 0) DDL_PH.mat.uniforms.uTexel.value.set(1 / it.w, 1 / it.h);
  if (DDL_PH.washMat) DDL_PH.washMat.uniforms.uPal.value = it ? it.pal : null;
  ddlPhotoApplySize();
}
/* ── 사진 읽기 — 전부 이 기기 안에서 (서버 전송 없음) ─────────────────── */
/* ✨ (?v=156) 모바일 GPU 메모리 안전 상한 — 사진 텍스처가 GPU 메모리를 지나치게 잡아
   WebGL 컨텍스트가 손실(멈춤)되지 않도록 기기·장수에 맞춰 장당 픽셀 예산을 나눈다.
   · 데스크톱: 장변 4096 · 장당 4096×2304(≈9.4MP) — ?v=155 그대로
   · 모바일(터치): 장변 2560 · 1장 2560×1440(≈3.7MP, 15MB) — 2.0× 확대에서도 화소가 남아
     ?v=155의 얼굴 선명도를 유지한다(실측 검증). 여러 장이면 예산을 나눠 총량을 묶는다 */
function ddlPhotoIsMobile() {
  try {
    if (navigator && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')) return true;
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return true;
  } catch (e) {}
  return false;
}
function ddlPhotoCapFor(nPhotos) {
  var n = Math.max(1, Math.round(ddlFin(nPhotos, 1)));
  if (DDL_PH.capOverride) return DDL_PH.capOverride;
  if (ddlPhotoIsMobile()) return { side: 2560, pix: Math.max(1280 * 720, Math.floor(2560 * 1440 * 2 / n)) };
  return { side: 4096, pix: Math.max(2048 * 1152, Math.floor(4096 * 2304 * 2 / n)) };
}
/* ✨ (?v=154) 외벽 앰비언트 워시용 색 팔레트 — 사진을 16열로 뽑아 가로 방향 색흐름을 만든다 */
function ddlPhotoPalette(cv) {
  try {
    var N = 16, S = 32;
    var scv = document.createElement('canvas'); scv.width = S; scv.height = S;
    var c2 = scv.getContext('2d');
    c2.imageSmoothingEnabled = true; c2.imageSmoothingQuality = 'high';
    c2.drawImage(cv, 0, 0, S, S);
    var d = c2.getImageData(0, 0, S, S).data;
    var out = new Uint8Array(N * 3), colW = S / N;
    for (var x = 0; x < N; x++) {
      var r = 0, g = 0, b = 0, n = 0;
      var xa = Math.floor(x * colW), xb = Math.max(xa + 1, Math.floor((x + 1) * colW));
      for (var yy = 0; yy < S; yy++) {
        for (var xx = xa; xx < xb; xx++) {
          var i = (yy * S + xx) * 4; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
        }
      }
      if (n < 1) n = 1;
      r /= n; g /= n; b /= n;
      var l = 0.299 * r + 0.587 * g + 0.114 * b;
      r = l + (r - l) * 1.25; g = l + (g - l) * 1.25; b = l + (b - l) * 1.25;
      out[x * 3] = Math.max(0, Math.min(255, Math.round(r)));
      out[x * 3 + 1] = Math.max(0, Math.min(255, Math.round(g)));
      out[x * 3 + 2] = Math.max(0, Math.min(255, Math.round(b)));
    }
    var pt = new THREE.DataTexture(out, N, 1, THREE.RGBFormat);
    pt.magFilter = THREE.LinearFilter; pt.minFilter = THREE.LinearFilter;
    pt.wrapS = pt.wrapT = THREE.ClampToEdgeWrapping;
    pt.generateMipmaps = false;
    /* ✨ (?v=154 후속) 주기적 비등방성 일괄 보정(재업로드)에서 제외 — THREE r128 텍스처에는 userData 가 없다 */
    if (!pt.userData) pt.userData = {};
    pt.userData.keepAniso = true;
    pt.needsUpdate = true;
    return pt;
  } catch (eP) { return null; }
}
function ddlPhotoLoadFile(file, capOpt) {
  return new Promise(function (resolve) {
    var url = null;
    try { url = URL.createObjectURL(file); } catch (e0) { url = null; }
    if (!url) { resolve(null); return; }
    var img = new Image();
    img.onload = function () {
      try {
        var w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
        if (!w0 || !h0) { try { URL.revokeObjectURL(url); } catch (eR) {} resolve(null); return; }
        /* ✨ (?v=156) 초고선명 유지 + 모바일 메모리 안전 — 기기 WebGL maxTextureSize·모바일 상한·장수 예산.
           데스크톱은 ?v=155 그대로(최대 4096px · 9.4MP), 모바일은 장변 2560px · 총량 예산을 나눠 쓴다 */
        var capSet = capOpt && capOpt.side ? capOpt : ddlPhotoCapFor(DDL_PH.items.length + 1);
        var cap = Math.min(4096, capSet.side || 4096);
        try {
          var mt = (state.renderer && state.renderer.capabilities && state.renderer.capabilities.maxTextureSize) || 4096;
          cap = Math.max(1024, Math.min(cap, mt));
        } catch (eC) {}
        var maxSide = cap;
        var sc = Math.min(1, maxSide / Math.max(w0, h0));
        var pixBudget = capSet.pix || (4096 * 2304);
        if (w0 * h0 * sc * sc > pixBudget) sc = Math.sqrt(pixBudget / (w0 * h0));
        var cw = Math.max(1, Math.round(w0 * sc)), ch = Math.max(1, Math.round(h0 * sc));
        var cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
        var c = cv.getContext('2d');
        c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
        c.drawImage(img, 0, 0, cw, ch);
        var tex = new THREE.CanvasTexture(cv);
        /* ✨ (?v=155) 밉맵 흐림 제거 — 해변데크에서 사선으로 올려다보는 각도에서 LinearMipmapLinearFilter 가
           하위 밉맵을 골라 얼굴을 뭉개던 문제. 밉맵 없이(LinearFilter) 원본 픽셀을 그대로 샘플한다.
           (DDL_PH.texMip = true 로 두면 예전 밉맵+비등방성 방식과 A/B 비교 가능) */
        var useMip = !!DDL_PH.texMip;
        var gl2 = !!(state.renderer && state.renderer.capabilities && state.renderer.capabilities.isWebGL2);
        tex.generateMipmaps = useMip;
        tex.minFilter = useMip ? (gl2 ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter) : THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        var anisoMax = 8;
        try { if (state.renderer && state.renderer.capabilities) anisoMax = state.renderer.capabilities.getMaxAnisotropy(); } catch (eA) {}
        /* (?v=154 후속) 앱 공통 상한(8)에 맞춰 둔다 — 주기적 비등방성 보정과 값이 같아 불필요한 재업로드가 없다 */
        tex.anisotropy = useMip ? Math.max(1, Math.min(8, Math.min(anisoMax || 8, 8))) : 1;
        /* 화면값 그대로 쓰는 셰이더(디스플레이 공간) — sRGB→선형 변환 없이 원본 색·대비를 유지 */
        tex.encoding = THREE.LinearEncoding;
        tex.name = 'dokdolight-photo-tex';
        /* ✨ (?v=154 후속) 주기적 비등방성 일괄 보정에서 제외 (재업로드 시 피사체가 검게 뜨는 현상 방지) */
        if (!tex.userData) tex.userData = {};
        tex.userData.keepAniso = true;
        tex.needsUpdate = true;
        var pal = ddlPhotoPalette(cv);
        try { URL.revokeObjectURL(url); } catch (eR2) {}
        resolve({ name: file.name || 'photo', w: cw, h: ch, sw: w0, sh: h0, aspect: cw / ch, tex: tex, cv: cv, pal: pal, maxSide: maxSide, cap: cap, budget: pixBudget, aniso: tex.anisotropy, mip: !!tex.generateMipmaps, filter: useMip ? 'mipmap' : 'linear' });
      } catch (e1) { try { URL.revokeObjectURL(url); } catch (eR3) {} resolve(null); }
    };
    img.onerror = function () { try { URL.revokeObjectURL(url); } catch (eR4) {} resolve(null); };
    img.src = url;
  });
}

function ddlPhotoSetMode(m) {
  if (m !== 'hd' && m !== 'laser' && m !== 'neon' && m !== 'color') m = 'hd';
  DDL_PH.mode = m;
  if (DDL_PH.mat) {
    var add = (m !== 'color');                      // ✨ 파사드 HD · 레이저 쇼 · 윤곽선 네온 = 빛을 더하는 가산 혼합
    DDL_PH.mat.blending = add ? THREE.AdditiveBlending : THREE.NormalBlending;
    DDL_PH.mat.uniforms.uMode.value = (m === 'hd') ? 0 : (m === 'laser' ? 1 : (m === 'neon' ? 2 : 3));
    /* blending·uniform 은 셰이더 재컴파일 없이 상태값만 바뀐다(Three.js setMaterial 이 매 드로우마다 반영 — needsUpdate 불필요) */
  }
  if (DDL_PH.washMat) {
    DDL_PH.washMat.uniforms.uWash.value = (m === 'hd') ? 1.0 : (m === 'laser' ? 0.92 : (m === 'neon' ? 0.72 : 0.82));
  }
  ddlApplyVisibility();
  ddlSyncUI();
  return DDL_PH.mode;
}
function ddlPhotoSetTarget(t) {
  if (t !== 'right_wing' && t !== 'central' && t !== 'bridge' && t !== 'whole') return DDL_PH.target;
  DDL_PH.target = t;
  ddlPhotoApplySize();
  if (DDL_PH.active) ddlPhotoEnsureView();
  ddlApplyVisibility();
  ddlSyncUI();
  return DDL_PH.target;
}
function ddlPhotoNext() {
  var n = DDL_PH.items.length;
  if (!n) return -1;
  DDL_PH.idx = (DDL_PH.idx + 1) % n;
  ddlPhotoBindItem();
  DDL_PH.phase = 'in'; DDL_PH.phaseT = 0; DDL_PH.fade = 0;
  ddlSyncUI();
  return DDL_PH.idx;
}

/* ── (?v=153) 오른쪽 날개 외벽을 바라보는 시점 ─────────────────────────────
   해변데크에 서 있으면 자리를 그대로 두고 1인칭으로 오른쪽 벽을 올려다본다.
   실내(중앙홀·다른 층·타워 전경 드론)에서 올렸을 때만 오른쪽 벽이 잘 보이는 야외 시점으로 옮긴다. */
function ddlPhotoAimRightWing() {
  if (!state.avatar) return;
  var a = state.avatar.position;
  var b = ddlPhotoBox('right_wing');
  var dx = b.x - a.x, dz = b.z - a.z;
  var dist = Math.max(1, Math.sqrt(dx * dx + dz * dz));
  var eyeY = 1.16 + a.y;
  var elev = Math.atan2(b.y - eyeY, dist);
  state.yaw = ddlFin(Math.atan2(dx, dz), -3.11);
  state.pitch = ddlFin(Math.max(-1.28, Math.min(0.35, -elev + 0.10)), -0.43);     // 사진이 화면 가운데보다 살짝 위에 오도록
  var cp = Math.cos(-state.pitch);
  state.camLook.set(ddlFin(a.x + Math.sin(state.yaw) * cp, a.x), ddlFin(eyeY + Math.sin(-state.pitch), eyeY), ddlFin(a.z + Math.cos(state.yaw) * cp, a.z));
  /* ✨ (?v=154) 시야 — 사진이 외벽을 꽉 채워 웅장하게 보이도록 화각을 1.22× 당긴다(끝나면 원래 배율로 복원) */
  if (DDL_PH.zoomSaved == null) DDL_PH.zoomSaved = (+state.zoom || 1);
  ddlPhotoZoomApply();             // ✨ (?v=154 후속) 확대 배율(zoomK) 유지 — 카메라 화각 1.22×zoomK
}
/* ✨ (?v=154 후속) 몰입 감상 중 화면 확대·축소 — CSS 배율이 아니라 카메라 화각(FOV)·드론 거리로 진짜 선명하게.
   · 해변데크 1인칭 : state.zoom = 1.22 × zoomK (적용 범위 1.0×~3.2× → fov 64°~20°) · applyZoom(fov)
   · 타워 전경 드론 : towerCam.fov = fovBase / zoomK (오른쪽 날개 46° 기본 → 최대 17.6° 클로즈업)
   · zoomK 1.0 = (?v=154) 기본 구도 · 범위 0.82 ~ 2.62
   · 조작: 하단 바 − / ＋ 버튼 · 두 손가락 핀치 · 마우스 휠 · 한 손가락 드래그(시선/팬) · ✕ 끝내면 원복 */
function ddlPhotoZoomApply() {
  var k = Math.max(0.82, Math.min(2.62, ddlFin(DDL_PH.zoomK, 1)));
  DDL_PH.zoomK = k;
  var mag = k;
  if (state.towerCam && state.towerCam.orbit) {
    var tc = state.towerCam;
    var fb = (tc.fovBase && tc.fovBase > 8) ? ddlFin(tc.fovBase, 46) : 46;
    var nf = Math.max(10, Math.min(78, fb / k));
    tc.fov = ddlFin(nf, 46);
    mag = fb / tc.fov;
  } else {
    state.zoom = Math.max(0.65, Math.min(3.2, 1.22 * k));
    if (!isFinite(state.zoom) || state.zoom <= 0) state.zoom = 1;
    if (typeof applyZoom === 'function') applyZoom();
    mag = state.zoom;
  }
  if (!isFinite(mag)) mag = 1;
  var el = document.getElementById('ddlShowZoomVal');
  if (el) el.textContent = mag.toFixed(1) + '×';
  var bo = document.getElementById('ddlShowZoomOut'); if (bo) bo.disabled = (k <= 0.821);
  var bi = document.getElementById('ddlShowZoomIn'); if (bi) bi.disabled = (k >= 2.619);
  return mag;
}
function ddlPhotoZoomSet(k) {
  DDL_PH.zoomK = Math.max(0.82, Math.min(2.62, +k || 1));
  return ddlPhotoZoomApply();
}
function ddlPhotoZoomStep(dir) {
  return ddlPhotoZoomSet((+DDL_PH.zoomK || 1) * (dir > 0 ? 1.28 : 1 / 1.28));
}
function ddlPhotoZoomBy(ratio) {
  return ddlPhotoZoomSet((+DDL_PH.zoomK || 1) * (ratio || 1));
}
function ddlPhotoZoomReset() { DDL_PH.zoomK = 1; return ddlPhotoZoomApply(); }
function ddlShowZoomActive() {
  return !!(typeof ddlShowActive === 'function' && ddlShowActive() && DDL_PH.active && DDL_PH.items.length);
}
/* ✨ (?v=154 후속) 타워 전경(드론) 확대 중 한 손가락 드래그 = 좌우·상하 팬 — 시선(look)을 사진 상자 안에서 움직인다 */
function ddlPhotoPan(dx, dy) {
  if (!ddlShowZoomActive()) return false;
  var tc = state.towerCam;
  if (!tc || !tc.orbit) return false;           // 1인칭은 기존 시선 이동(yaw·pitch)이 그대로 동작한다
  var s = 2 * (tc.dist || 95) * Math.tan((tc.fov || 46) * Math.PI / 360) / Math.max(200, window.innerHeight || 800);
  var b = ddlPhotoBox(DDL_PH.target);
  if (!tc.look) tc.look = [b.x, b.y, TW.MAIN_CZ];
  var lx = ddlFin(tc.look[0], b.x), ly = ddlFin(tc.look[1], b.y), lz = ddlFin(tc.look[2], TW.MAIN_CZ);
  var nx = lx + ddlFin(dx, 0) * ddlFin(s, 1);
  var ny = ly - ddlFin(dy, 0) * ddlFin(s, 1);
  nx = Math.max(b.x - b.w / 2, Math.min(b.x + b.w / 2, nx));
  ny = Math.max(b.y - b.h / 2 + 1, Math.min(b.y + b.h / 2 - 1, ny));
  tc.look[0] = ddlFin(nx, lx); tc.look[1] = ddlFin(ny, ly); tc.look[2] = lz;
  return true;
}
/* ✨ (?v=154) 타워 전경(드론)에서 위치별로 사진이 크게 담기는 클로즈업 구도 */
function ddlPhotoDroneFrame(tgt) {
  var tc = state.towerCam;
  if (!tc || !tc.orbit) return;
  var b = ddlPhotoBox(tgt);
  if (!b || !isFinite(b.x) || !isFinite(b.y)) return;
  if (tgt === 'right_wing') {
    tc.az = 0.18; tc.dist = 95; tc.y = 20;
    tc.look = [b.x, b.y, TW.WING_CZ]; tc.fovBase = 46;
  } else if (tgt === 'bridge') {
    tc.az = 0.07; tc.dist = 250; tc.y = b.y - 4;
    tc.look = [0, b.y, TW.MAIN_CZ]; tc.fovBase = 52;
  } else if (tgt === 'central') {
    tc.az = 0.07; tc.dist = 330; tc.y = b.y - 26;
    tc.look = [0, b.y, TW.MAIN_CZ]; tc.fovBase = 52;
  } else {
    tc.az = 0.07; tc.dist = 780; tc.y = b.y;
    tc.look = [0, b.y, TW.MAIN_CZ]; tc.fovBase = 58;
  }
  tc.look = ddlFinVec(tc.look, [0, b.y, TW.MAIN_CZ]);
  tc.az = ddlFin(tc.az, 0.07); tc.dist = ddlFin(tc.dist, 330); tc.y = ddlFin(tc.y, b.y);
  DDL_PH.panHome = { look: [tc.look[0], tc.look[1]], dist: tc.dist, y: tc.y };
  ddlPhotoZoomApply();
}
function ddlPhotoEnsureView() {
  var tgt = DDL_PH.target;
  /* 드론(타워 전경) 시점이면 그대로 유지 — right_wing 은 오른쪽 날개로 클로즈업 */
  if (state.towerCam && state.towerCam.orbit) {
    ddlPhotoDroneFrame(tgt);
    if (DDL.panelOpen) ddlPositionPanel();
    return true;
  }
  if (tgt !== 'right_wing') {
    /* 가운데 타워· 브릿지· 전체 타워 — 예전처럼 타워 전경(드론 정면)으로 */
    towerView('orbit');
    document.body.classList.add('tower-view');
    var bt = $('btn-tower'); if (bt) { bt.classList.add('on'); bt.setAttribute('aria-pressed', 'true'); }
    ddlPhotoDroneFrame(tgt);
    if (DDL.panelOpen) ddlPositionPanel();
    return true;
  }
  /* 🏢 오른쪽 외벽 — 해변데크에 있으면 그 자리에서, 실내면 해변데크 야외 시점으로 */
  var onDeck = (state.floor === 1 && state.avatar && typeof twOnDeck === 'function' && twOnDeck(state.avatar.position));
  if (state.towerCam) towerView(null);
  if (!onDeck) {
    teleport({ x: 34.0, z: 58.0, yaw: -3.11, pitch: -0.6 });
  }
  if (!state.firstPerson) {
    state.firstPerson = true;
    if (state.avatar) state.avatar.visible = false;
    var vl = $('view-label'); if (vl) vl.textContent = '3인칭';
  }
  ddlPhotoAimRightWing();
  if (DDL.panelOpen) ddlPositionPanel();
  return true;
}
function ddlPhotoShow() {
  DDL_PH.active = true;
  DDL_PH.idx = Math.max(0, Math.min(DDL_PH.idx, DDL_PH.items.length - 1));
  DDL_PH.phase = 'in'; DDL_PH.phaseT = 0; DDL_PH.fade = 0;
  ddlPhotoBindItem();
  if (!DDL.master) ddlSetMaster(true);      // 빛 쇼 전체 ON
  if (!DDL.night) ddlSetNight(true);        // 밤하늘에서 가장 선명 — 함께 켜기
  ddlPhotoSetMode(DDL_PH.mode);
  ddlShowEnter();                           // ✨ 몰입 감상 모드 · 파도 멈춤 · 음악 시작
  ddlPhotoEnsureView();
  ddlApplyVisibility();
  ddlSyncUI();
}
function ddlPhotoAddFiles(files) {
  var arr = [];
  try {
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      if (!f) continue;
      var ty = (f.type || '');
      if (ty && ty.indexOf('image/') !== 0) continue;
      arr.push(f);
    }
  } catch (e) {}
  if (!arr.length) { toast('📷 이미지 파일을 골라 주세요', 2200); return Promise.resolve(null); }
  var room = DDL_PH.MAX - DDL_PH.items.length;
  if (room <= 0) { toast('📷 사진은 최대 ' + DDL_PH.MAX + '장까지 — 🗑️ 사진 내리기로 비운 뒤 다시 올려 주세요', 3000); return Promise.resolve(null); }
  if (arr.length > room) { arr = arr.slice(0, room); toast('📷 사진은 최대 ' + DDL_PH.MAX + '장까지 — ' + room + '장만 추가했어요', 2600); }
  var capSet = ddlPhotoCapFor(DDL_PH.items.length + arr.length);
  return Promise.all(arr.map(function (f) { return ddlPhotoLoadFile(f, capSet); })).then(function (loaded) {
    var ok = [];
    for (var i = 0; i < loaded.length; i++) if (loaded[i]) ok.push(loaded[i]);
    if (!ok.length) { toast('📷 사진을 읽지 못했어요 — 다른 사진으로 다시 시도해 주세요', 2600); return null; }
    var wasEmpty = DDL_PH.items.length === 0;
    for (var j = 0; j < ok.length; j++) DDL_PH.items.push(ok[j]);
    if (wasEmpty) DDL_PH.idx = 0;      // (?v=153) 기본 위치는 언제나 🏢 오른쪽 외벽 — 비율로 위치를 바꾸지 않는다
    ddlPhotoShow();
    if (wasEmpty) {
      var wh = (DDL_PH.target === 'right_wing') ? '🏢 오른쪽 외벽' : (DDL_PH.target === 'bridge' ? '🌉 스카이 브리지' : (DDL_PH.target === 'whole' ? '🏗️ 전체 타워' : '🏙️ 중앙 타워'));
      toast('📷 ' + wh + '에 레이저 쇼를 쏩니다 · ' + DDL_PH.items.length + '장', 2800);
    }
    return { count: DDL_PH.items.length, added: ok.length, target: DDL_PH.target, aspect: +ok[0].aspect.toFixed(3) };
  });
}

function ddlPhotoClear() {
  DDL_PH.active = false;
  for (var i = 0; i < DDL_PH.items.length; i++) {
    try { if (DDL_PH.items[i].tex) DDL_PH.items[i].tex.dispose(); } catch (e) {}
    try { if (DDL_PH.items[i].pal) DDL_PH.items[i].pal.dispose(); } catch (eP) {}
    try { if (DDL_PH.items[i].cv) { DDL_PH.items[i].cv.width = 1; DDL_PH.items[i].cv.height = 1; } } catch (e2) {}
  }
  DDL_PH.items = []; DDL_PH.idx = 0;
  DDL_PH.phase = 'idle'; DDL_PH.phaseT = 0; DDL_PH.fade = 0;
  if (DDL_PH.mat) {
    DDL_PH.mat.uniforms.uTex.value = null;
    DDL_PH.mat.uniforms.uHasTex.value = 0;
    DDL_PH.mat.uniforms.uFade.value = 0;
  }
  if (DDL_PH.washMat) DDL_PH.washMat.uniforms.uPal.value = null;
  DDL_PH.wingDim = 0; ddlPhotoWingDimApply(0);     // ✨ (?v=154) 오른쪽 날개 외벽 원래 밝기로 복원
  ddlPhotoPartDimSnap();                            // ✨ (?v=159) 부위별 감광 0 — 타워 전체 테마 빛 복원
  ddlShowExit();                       // ✨ 몰입 감상 모드 종료 — HUD 복귀 · 파도 복원 · 음악 정지
  ddlApplyVisibility();
  ddlSyncUI();
  return true;
}

/* ── 매 프레임 — 페이드 · 슬라이드쇼 · 레이저 윤곽선 샘플 간격 ─────────── */
function ddlPhotoTick(dt) {
  if (!DDL_PH.active || !DDL_PH.mat) return;
  var u = DDL_PH.mat.uniforms;
  u.uTime.value = DDL.t;
  /* ✨ (?v=154) 오른쪽 날개 외벽 소등 — 사진 쇼 동안 부드럽게 어두운 유리캔버스로(끝나면 원복) */
  var wantDim = (DDL_PH.items.length && DDL.master && DDL_PH.target === 'right_wing') ? 1 : 0;
  DDL_PH.wingDim += (wantDim - DDL_PH.wingDim) * Math.min(1, dt * (wantDim > DDL_PH.wingDim ? 3.2 : 5.0));
  ddlPhotoWingDimApply(DDL_PH.wingDim);
  /* ✨ (?v=159) 부위별 감광 — 사진이 올라간 부위만 부드럽게 1로, 반대쪽 타워는 0 유지 */
  var pTgt = ddlPhotoPartTargets();
  for (var pk in pTgt) {
    var pc = +DDL_PH.partDim[pk] || 0, pt2 = pTgt[pk];
    DDL_PH.partDim[pk] = pc + (pt2 - pc) * Math.min(1, dt * (pt2 > pc ? 3.6 : 5.0));
  }
  ddlPhotoPartDimApply();
  if (!DDL_PH.mesh || !DDL_PH.mesh.visible) return;
  var n = DDL_PH.items.length;
  if (!n) return;
  if (DDL_PH.mode === 'neon') {
    var cam = state.camera, d = 800;
    if (cam) d = Math.max(1, cam.position.distanceTo(DDL_PH.mesh.position));
    var fov = (cam && cam.fov) ? cam.fov : 58;
    var pxm = (window.innerHeight * 0.5) / (Math.tan(fov * Math.PI / 360) * d);
    var pxw = Math.max(8, DDL_PH.planeW * pxm);
    u.uEdge.value = Math.min(0.012, Math.max(0.0016, 1.4 / pxw));
  }
  if (DDL_PH.phase === 'in') {
    DDL_PH.phaseT += dt;
    var k = Math.min(1, DDL_PH.phaseT / DDL_PH.FADE_IN);
    DDL_PH.fade = k * k * (3 - 2 * k);
    if (k >= 1) { DDL_PH.phase = 'hold'; DDL_PH.phaseT = 0; DDL_PH.fade = 1; }
  } else if (DDL_PH.phase === 'hold') {
    DDL_PH.fade = 1;
    if (n > 1) {
      DDL_PH.phaseT += dt;
      if (DDL_PH.phaseT >= DDL_PH.SLIDE_S) { DDL_PH.phase = 'out'; DDL_PH.phaseT = 0; }
    }
  } else if (DDL_PH.phase === 'out') {
    DDL_PH.phaseT += dt;
    var k2 = Math.max(0, 1 - DDL_PH.phaseT / DDL_PH.FADE_OUT);
    DDL_PH.fade = k2 * k2 * (3 - 2 * k2);
    if (k2 <= 0.0001) {
      DDL_PH.idx = (DDL_PH.idx + 1) % n;
      ddlPhotoBindItem();
      DDL_PH.phase = 'in'; DDL_PH.phaseT = 0; DDL_PH.fade = 0;
      ddlSyncUI();
    }
  }
  u.uFade.value = DDL_PH.fade;
}

/* ── 📸 기념샷 저장 — 현재 프레임 → 2D 캔버스 → 딥네이비 바·골드 라인 워터마크 ── */
function ddlPhotoWatermark(c, W, H) {
  var barH = Math.round(H * 0.125);
  barH = Math.max(90, Math.min(barH, Math.round(H * 0.26)));
  var top = H - Math.round(barH * 1.55);
  var g = c.createLinearGradient(0, top, 0, H);
  g.addColorStop(0, 'rgba(4,11,24,0)');
  g.addColorStop(0.38, 'rgba(4,11,24,0.70)');
  g.addColorStop(1, 'rgba(4,11,24,0.94)');
  c.fillStyle = g; c.fillRect(0, top, W, H - top);
  var ly = Math.round(H - barH * 0.88);
  c.save();
  c.shadowColor = 'rgba(236,198,98,0.95)'; c.shadowBlur = Math.max(4, Math.round(barH * 0.09));
  c.fillStyle = '#e8c463';
  c.fillRect(Math.round(W * 0.055), ly, Math.round(W * 0.89), Math.max(2, Math.round(H * 0.0032)));
  c.restore();
  var k = ddlPhotoKstDate();
  var ymd = k.y + '.' + ddlPhotoPad2(k.m) + '.' + ddlPhotoPad2(k.d);
  var t1 = '독도국제무역 · Dokdo International Trade';
  var t2 = '200F Twin Sky Tower · 37.24°N 131.86°E · ' + ymd;
  var fam = '"Pretendard","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",Arial,sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  var s1 = Math.round(barH * 0.30), s2 = Math.round(barH * 0.185);
  c.font = '900 ' + s1 + 'px ' + fam;
  var w1 = c.measureText(t1).width;
  if (w1 > W * 0.88) { s1 = Math.max(10, Math.floor(s1 * (W * 0.88) / w1)); c.font = '900 ' + s1 + 'px ' + fam; }
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = Math.round(s1 * 0.25);
  c.fillStyle = '#f8e6b0';
  c.fillText(t1, W / 2, Math.round(H - barH * 0.58));
  c.restore();
  c.font = '700 ' + s2 + 'px ' + fam;
  var w2 = c.measureText(t2).width;
  if (w2 > W * 0.9) { s2 = Math.max(8, Math.floor(s2 * (W * 0.9) / w2)); c.font = '700 ' + s2 + 'px ' + fam; }
  c.fillStyle = '#cfe2f8';
  c.fillText(t2, W / 2, Math.round(H - barH * 0.25));
}
function ddlPhotoShot() {
  var r = state.renderer, sc = state.scene, cam = state.camera;
  if (!r || !sc || !cam) return null;
  var glctx = r.getContext ? r.getContext() : null;
  if (glctx && glctx.isContextLost && glctx.isContextLost()) {
    toast('📸 3D 화면이 잠시 멈췄어요 — 페이지를 새로 고친 뒤 다시 찍어 주세요', 2800);
    return null;
  }
  try { r.render(sc, cam); } catch (e0) {}      // 현재 프레임을 즉시 한 번 그려 캔버스에 복사
  if (glctx && glctx.isContextLost && glctx.isContextLost()) {
    toast('📸 3D 화면이 잠시 멈췄어요 — 페이지를 새로 고친 뒤 다시 찍어 주세요', 2800);
    return null;
  }
  var glc = r.domElement;
  var sw = glc.width, sh = glc.height;
  if (!sw || !sh || sw < 16) return null;
  var maxOut = 1600;
  var k = Math.min(1, maxOut / sw);
  var cw = Math.round(sw * k), ch = Math.round(sh * k);
  var cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
  var c = cv.getContext('2d');
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(glc, 0, 0, cw, ch);
  /* 블랙 스크린 가드 — 캡처가 사실상 검은 화면이면 카드를 만들지 않고 안내 */
  try {
    var probe = document.createElement('canvas'); probe.width = 24; probe.height = 24;
    var pcx = probe.getContext('2d');
    pcx.drawImage(cv, 0, 0, 24, 24);
    var pd = pcx.getImageData(0, 0, 24, 24).data, sm = 0;
    for (var pi = 0; pi < pd.length; pi += 4) sm += pd[pi] + pd[pi + 1] + pd[pi + 2];
    if (sm / (24 * 24 * 3) < 2) { toast('📸 사진을 만들지 못했어요 — 잠시 후 다시 시도해 주세요', 2600); return null; }
  } catch (eProbe) {}
  ddlPhotoWatermark(c, cw, ch);
  var kd = ddlPhotoKstDate();
  var fn = 'dokdo-tower-photo-' + kd.y + ddlPhotoPad2(kd.m) + ddlPhotoPad2(kd.d) + '.png';
  var url = '';
  try { url = cv.toDataURL('image/png'); } catch (e1) {}
  if (!url || url.length < 6000) { toast('📸 기념샷을 만들지 못했어요 — 잠시 후 다시 시도해 주세요', 2600); return null; }
  var ymd = kd.y + '.' + ddlPhotoPad2(kd.m) + '.' + ddlPhotoPad2(kd.d);
  DDL_PH.shotUrl = url;
  DDL_PH.lastShot = { filename: fn, w: cw, h: ch, len: url.length, at: Date.now(),
    text1: '독도국제무역 · Dokdo International Trade',
    text2: '200F Twin Sky Tower · 37.24°N 131.86°E · ' + ymd };
  var img = $('ddlShotImg'), dl = $('ddlShotDl'), meta = $('ddlShotMeta'), modal = $('ddlShot');
  if (img) img.src = url;
  if (dl) { dl.setAttribute('href', url); dl.setAttribute('download', fn); }
  if (meta) meta.textContent = '📸 독도라이트 기념샷 · ' + cw + '×' + ch + 'px · ' + ymd + ' · 📱 폰에서는 사진을 길게 눌러도 저장돼요';
  if (modal) modal.classList.remove('hidden');
  document.body.classList.add('modal-open');
  DDL_PH.shotOpen = true;
  state.modalOpenedAt = performance.now();
  try {
    var a = document.createElement('a');
    a.href = url; a.download = fn; a.style.display = 'none';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  } catch (e2) {}
  return { ok: true, filename: fn, w: cw, h: ch, len: url.length };
}
function ddlShotClose() {
  var modal = $('ddlShot'); if (modal) modal.classList.add('hidden');
  document.body.classList.remove('modal-open');
  DDL_PH.shotOpen = false;
  return true;
}
function ddlPhotoDataUrlToBlob(url) {
  try {
    var p = url.split(',');
    var mime = /:(.*?);/.exec(p[0]);
    var bin = atob(p[1]);
    var len = bin.length, buf = new Uint8Array(len);
    for (var i = 0; i < len; i++) buf[i] = bin.charCodeAt(i);
    return new Blob([buf], { type: mime ? mime[1] : 'image/png' });
  } catch (e) { return null; }
}
function ddlShotShare() {
  var u = DDL_PH.shotUrl, ls = DDL_PH.lastShot;
  if (!u || !ls) return false;
  try {
    if (navigator.canShare && window.File) {
      var blob = ddlPhotoDataUrlToBlob(u);
      if (blob) {
        var f = new File([blob], ls.filename, { type: 'image/png' });
        if (navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: '독도라이트 기념샷' }); return true; }
      }
    }
    if (navigator.share) { navigator.share({ title: '독도라이트 기념샷', text: '독도국제무역 200층 트윈 스카이 타워', url: location.href }); return true; }
  } catch (e) {}
  toast('📤 이 브라우저는 공유를 지원하지 않아요 — ⬇️ 사진 저장을 눌러 주세요', 2400);
  return false;
}

function ddlPhotoState() {
  var it = DDL_PH.items[DDL_PH.idx] || null;
  return {
    active: !!DDL_PH.active, visible: !!(DDL_PH.mesh && DDL_PH.mesh.visible),
    mode: DDL_PH.mode, target: DDL_PH.target,
    count: DDL_PH.items.length, idx: DDL_PH.idx,
    phase: DDL_PH.phase, fade: +(+DDL_PH.fade || 0).toFixed(3),
    aspect: it ? +it.aspect.toFixed(4) : 0,
    texSize: it ? [it.w, it.h] : null,
    texInfo: it ? { src: [it.sw, it.sh], maxSide: it.maxSide || 0, cap: it.cap || 0, budget: it.budget || 0, aniso: it.aniso || 0, pal: !!it.pal, mip: !!it.mip, filter: it.filter || '' } : null,
    ctx: { bound: !!DDL_PH.ctxBound, lost: !!DDL_PH.ctxLost, glLost: ddlPhotoCtxIsLost(), retries: DDL_PH.ctxRetries, recTries: DDL_PH.recTries, mobile: ddlPhotoIsMobile(), ext: !!DDL_PH.ctxExt, times: (DDL_PH.ctxTimes || []).slice(-8) },
    renderer: state.renderer ? { pr: +(+state.renderer.getPixelRatio()).toFixed(3), cw: state.renderer.domElement.width, ch: state.renderer.domElement.height,
      dpr: +(+window.devicePixelRatio || 1).toFixed(2), locked: !!DDL_PH.dprLocked, saved: DDL_PH.dprSaved != null ? +(+DDL_PH.dprSaved).toFixed(3) : null } : null,
    names: DDL_PH.items.map(function (x) { return x.name; }),
    plane: DDL_PH.mesh ? [+DDL_PH.planeW.toFixed(1), +DDL_PH.planeH.toFixed(1), +DDL_PH.planeZ.toFixed(1)] : null,
    pos: DDL_PH.mesh ? [+DDL_PH.mesh.position.x.toFixed(2), +DDL_PH.mesh.position.y.toFixed(2), +DDL_PH.mesh.position.z.toFixed(2)] : null,
    tilt: DDL_PH.mesh ? +(DDL_PH.mesh.rotation.x || 0).toFixed(4) : 0,
    rect: DDL_PH.rect ? DDL_PH.rect.map(function (v) { return +v.toFixed(4); }) : null,
    photoBox: [+(DDL_PH.photoW || 0).toFixed(1), +(DDL_PH.photoH || 0).toFixed(1)],
    blending: DDL_PH.mat ? (DDL_PH.mat.blending === THREE.AdditiveBlending ? 'additive' : 'normal') : null,
    uMode: DDL_PH.mat ? DDL_PH.mat.uniforms.uMode.value : null,
    wash: !!(DDL_PH.wash && DDL_PH.wash.visible),
    washMode: DDL_PH.washMat ? DDL_PH.washMat.uniforms.uWash.value : null,
    washBand: DDL_PH.washBand ? DDL_PH.washBand.map(function (v) { return +v.toFixed(4); }) : null,
    wingDim: +(+DDL_PH.wingDim || 0).toFixed(3),
    wingEmissive: (TW.wingMatE && TW.wingMatE.emissiveIntensity != null) ? +TW.wingMatE.emissiveIntensity.toFixed(4) : null,
    zoomK: +(+DDL_PH.zoomK || 1).toFixed(3),
    zoom: +(+state.zoom || 1).toFixed(3),
    droneFov: (state.towerCam && state.towerCam.fov) ? +state.towerCam.fov.toFixed(2) : null,
    towerDim: (function () { var m = 0, pd = DDL_PH.partDim || {}; for (var k in pd) m = Math.max(m, +pd[k] || 0); return +m.toFixed(3); })(),
    partDim: (function () { var o = {}, pd = DDL_PH.partDim || {}; for (var k in pd) o[k] = +((+pd[k]) || 0).toFixed(3); return o; })(),
    shotOpen: !!DDL_PH.shotOpen, lastShot: DDL_PH.lastShot,
    slide: DDL_PH.items.length > 1,
    show: ddlShowActive(),
    musicSheetOpen: !!(document.getElementById('ddlMusicSheet') && document.getElementById('ddlMusicSheet').classList.contains('open')),
    audio: ddlAudioState()
  };
}
function ddlPhotoCountText() {
  var n = DDL_PH.items.length;
  if (!n) return I18N.t('ddl_none');
  var i = DDL_PH.idx + 1;
  var lg = I18N.get();
  if (lg === 'ja') return '📷 ' + n + '枚' + (n > 1 ? ' · ' + i + '/' + n : '');
  if (lg === 'en') return '📷 ' + n + (n > 1 ? ' photos · ' + i + '/' + n : ' photo');
  return '📷 ' + n + '장' + (n > 1 ? ' · ' + i + '/' + n : '');
}
/* ✨ (?v=159) 몰입 감상 하단 바 1인칭 ↔ 3인칭 전환 버튼 문구 — 기존 #btn-view(#view-label) 와 같은 규칙:
   지금 시점의 '반대(누르면 바뀔)' 시점을 짧게 보여 준다. KO 1인칭/3인칭 · EN 1st/3rd · JA 1人称/3人称 */
function ddlViewShortLabel(toFirstPerson) {
  var lg = 'ko';
  try { if (typeof I18N !== 'undefined' && I18N.get) lg = I18N.get(); } catch (e) {}
  if (toFirstPerson) return lg === 'ja' ? '1人称' : (lg === 'en' ? '1st' : '1인칭');
  return lg === 'ja' ? '3人称' : (lg === 'en' ? '3rd' : '3인칭');
}
function ddlViewShortAria(toFirstPerson) {
  var lg = 'ko';
  try { if (typeof I18N !== 'undefined' && I18N.get) lg = I18N.get(); } catch (e) {}
  if (toFirstPerson) return lg === 'ja' ? '1人称に切替' : (lg === 'en' ? 'Switch to 1st person' : '1인칭으로 전환');
  return lg === 'ja' ? '3人称に切替' : (lg === 'en' ? 'Switch to 3rd person' : '3인칭으로 전환');
}
function ddlPhotoSyncUI() {
  var pc = $('ddlPhotoCount');
  if (pc) pc.textContent = ddlPhotoCountText();
  /* ✨ (?v=159) 몰입 감상 하단 바 — 1인칭 ↔ 3인칭 전환 버튼(#ddlShowView)을 지금 시점·언어와 동기화 */
  var svb = $('ddlShowView');
  if (svb) {
    var to1p = !state.firstPerson;      // 누르면 바뀔 시점(기존 #btn-view(#view-label) 와 같은 규칙)
    svb.textContent = ddlViewShortLabel(to1p);
    svb.setAttribute('aria-label', ddlViewShortAria(to1p));
    svb.setAttribute('title', ddlViewShortAria(to1p));
  }
  var mw = $('ddlPhotoModes');
  if (mw) {
    var mb = mw.querySelectorAll('[data-ph-mode]');
    for (var mi = 0; mi < mb.length; mi++) mb[mi].classList.toggle('on', mb[mi].getAttribute('data-ph-mode') === DDL_PH.mode);
  }
  var tw = $('ddlPhotoTargets');
  if (tw) {
    var tb = tw.querySelectorAll('[data-ph-target]');
    for (var ti = 0; ti < tb.length; ti++) tb[ti].classList.toggle('on', tb[ti].getAttribute('data-ph-target') === DDL_PH.target);
  }
  var pn = $('ddlPhotoNight');
  if (pn) pn.textContent = DDL.night ? I18N.t('ddl_day_view') : I18N.t('ddl_night_view');
  var pcl = $('ddlPhotoClear');
  if (pcl) pcl.disabled = !DDL_PH.items.length;
  ddlAudioSyncUI();
}
function ddlPhotoInitUI() {
  var phi = $('ddlPhotoInput');
  if (phi) phi.addEventListener('change', function () {
    var fl = phi.files;
    var copy = [];
    try { for (var i = 0; i < fl.length; i++) copy.push(fl[i]); } catch (e) {}
    phi.value = '';
    ddlAudioPrime();                    // 사용자 제스처 안에서 오디오 잠금 해제(모바일 자동재생 정책)
    ddlPhotoAddFiles(copy);
  });
  var pcl = $('ddlPhotoClear'); if (pcl) pcl.addEventListener('click', function (e) { e.preventDefault(); ddlPhotoClear(); });
  var mw = $('ddlPhotoModes');
  if (mw) mw.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-ph-mode]') : null;
    if (b) ddlPhotoSetMode(b.getAttribute('data-ph-mode'));
  });
  var tw = $('ddlPhotoTargets');
  if (tw) tw.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-ph-target]') : null;
    if (b) ddlPhotoSetTarget(b.getAttribute('data-ph-target'));
  });
  var pn = $('ddlPhotoNight'); if (pn) pn.addEventListener('click', function (e) { e.preventDefault(); ddlSetNight(!DDL.night); });
  var ps = $('ddlPhotoShot'); if (ps) ps.addEventListener('click', function (e) { e.preventDefault(); ddlPhotoShot(); });
  var sc = $('ddlShotClose'); if (sc) sc.addEventListener('click', ddlShotClose);
  var sh = $('ddlShotShare'); if (sh) sh.addEventListener('click', ddlShotShare);
  var ov = $('ddlShot'); if (ov) ov.addEventListener('click', function (e) { if (e.target === ov) ddlShotClose(); });
  /* ✨ (?v=153) 몰입 감상 모드 하단 최소 조작 (✕ 끝내기 · 📸 · 🎵) */
  var se = $('ddlShowEnd'); if (se) se.addEventListener('click', function (e) { e.preventDefault(); ddlPhotoClear(); });
  /* ✨ (?v=159) 하단 바 1인칭 ↔ 3인칭 전환 — 기존 #btn-view 와 같은 toggleView() 를 불러 동기화 */
  var svw = $('ddlShowView'); if (svw) svw.addEventListener('click', function (e) {
    e.preventDefault();
    if (typeof toggleView === 'function') toggleView();
    ddlPhotoSyncUI();
  });
  var ss = $('ddlShowShot'); if (ss) ss.addEventListener('click', function (e) { e.preventDefault(); ddlPhotoShot(); });
  var sm = $('ddlShowMusic'); if (sm) sm.addEventListener('click', function (e) { e.preventDefault(); ddlMusicSheetToggle(); });
  /* ✨ (?v=154 후속) 몰입 감상 하단 바 — − / ＋ 화면 확대·축소 */
  var zo = $('ddlShowZoomOut'); if (zo) zo.addEventListener('click', function (e) { e.preventDefault(); ddlPhotoZoomStep(-1); });
  var zi = $('ddlShowZoomIn'); if (zi) zi.addEventListener('click', function (e) { e.preventDefault(); ddlPhotoZoomStep(1); });
  var sx = $('ddlMusicSheetX'); if (sx) sx.addEventListener('click', function (e) { e.preventDefault(); ddlMusicSheetClose(); });
  var mp = $('ddlMusicPickBtn'); if (mp) mp.addEventListener('click', function (e) { e.preventDefault(); var inp = $('ddlMusicInput'); if (inp) inp.click(); });
  /* 🎵 음악 파일 고르기 — 이 기기 안에서만 재생(서버 업로드 0) */
  var mi = $('ddlMusicInput');
  if (mi) mi.addEventListener('change', function () {
    var f = mi.files && mi.files[0] ? mi.files[0] : null;
    mi.value = '';
    if (f) ddlMusicPickFile(f);
  });
  /* 🎵 / ✨ / 🔇 3단 전환 — 패널과 몰입 감상 시트 둘 다 data-ddl-music */
  var dm = document.querySelectorAll('[data-ddl-music]');
  for (var di = 0; di < dm.length; di++) dm[di].addEventListener('click', function (e) {
    e.preventDefault();
    ddlMusicSetMode(this.getAttribute('data-ddl-music'));
  });
  var dv = document.querySelectorAll('[data-ddl-vol]');
  for (var vi = 0; vi < dv.length; vi++) dv[vi].addEventListener('input', function () { ddlMusicSetVol((+this.value) / 100); });
  ddlPhotoBindCtx();          // ✨ (?v=156) WebGL 컨텍스트 손실·복원 감시
  ddlPhotoSyncUI();
}

/* ✨ (?v=156) WebGL 컨텍스트 손실 · 복원 안전장치 — 폰 GPU 메모리 압박·GPU 리셋으로 컨텍스트가 끊기면
   (재현: ?v=155 모바일 DPR2 에서 사진 쇼 중 컨텍스트 손실 → 캔버스가 빈 화면/검은 사진으로 고정 = '멈춤')
   ① e.preventDefault() 로 복원 자격을 지키고 ② 일정 시간 안에 복원이 안 오면(재현 환경에서는 영영 안 돌아옴)
   WEBGL_lose_context.restoreContext() 로 직접 복원을 요청(최대 8회) ③ 복원되면 사진 텍스처·팔레트·셰이더·
   워시·DPR 잠금·확대 화각·가시성을 전부 다시 올린다.
   · 복원 직후 컨텍스트가 다시 끊기면 program not valid 로 사진이 검은 사각형이 되던 문제(재현됨) →
     ddlPhotoCheckProgram() 이 프로그램 diagnostics 를 확인해 실패한 프로그램을 다시 컴파일한다. */
function ddlPhotoCtxGl() {
  try { var r = state.renderer; return (r && r.getContext) ? r.getContext() : null; } catch (e) { return null; }
}
function ddlPhotoCtxIsLost() {
  try { var gl = ddlPhotoCtxGl(); return !!(gl && gl.isContextLost && gl.isContextLost()); } catch (e) { return false; }
}
function ddlPhotoTryRestore() {
  if (!DDL_PH.ctxLost && !ddlPhotoCtxIsLost()) return true;
  if (DDL_PH.ctxRetries >= 12) return false;
  DDL_PH.ctxRetries++;
  try { (DDL_PH.ctxTimes || (DDL_PH.ctxTimes = [])).push(Math.round((window.performance && performance.now) ? performance.now() : Date.now())); if (DDL_PH.ctxTimes.length > 12) DDL_PH.ctxTimes.shift(); } catch (eT) {}
  try {
    /* ⚠️ 컨텍스트가 끊긴 뒤에는 gl.getExtension() 이 null 을 돌려준다(스펙) —
       그래서 살아있을 때 미리 잡아 둔 ext 핸들(DDL_PH.ctxExt)을 쓴다 */
    var ext = DDL_PH.ctxExt || null;
    if (!ext) {
      var r = state.renderer;
      var gl = ddlPhotoCtxGl();
      if (gl && gl.getExtension && gl.isContextLost && !gl.isContextLost()) ext = gl.getExtension('WEBGL_lose_context');
      if (!ext && r && r.extensions && r.extensions.get) { try { ext = r.extensions.get('WEBGL_lose_context'); } catch (eX) {} }
      if (ext) DDL_PH.ctxExt = ext;
    }
    if (ext && ext.restoreContext) ext.restoreContext();
  } catch (e) {}
  return true;
}
function ddlPhotoOnContextLost(ev) {
  if (ev && ev.cancelable && ev.preventDefault) ev.preventDefault();
  DDL_PH.ctxLost = true; DDL_PH.ctxRetries = 0;
  var now = (window.performance && performance.now) ? performance.now() : Date.now();
  DDL_PH.ctxLostAt = now;
  if (!DDL_PH.ctxToldAt || now - DDL_PH.ctxToldAt > 8000) {
    DDL_PH.ctxToldAt = now;
    try { toast('📷 3D 화면이 잠시 끊겼어요 — 곧 자동으로 돌아와요', 2600); } catch (e0) {}
  }
  if (DDL_PH.ctxTimer) { clearInterval(DDL_PH.ctxTimer); DDL_PH.ctxTimer = 0; }
  /* ⚠️ (?v=156) 컨텍스트 손실 직후 restoreContext() 를 곧바로 부르면 안 된다(재현) —
     컨텍스트는 돌아오지만 셰이더 컴파일이 INVALID_OPERATION(1282)·program not valid 로 실패해
     화면이 검게 남는다. 브라우저가 스스로 복원하면(실측 1~6초) 정상적으로 돌아온다.
     그래서 12초가 지나도 안 돌아올 때만 1회 직접 복원을 요청하고, 그래도 안 되면 새로고침을 안내한다. */
  DDL_PH.ctxTimer = setInterval(function () {
    if (!DDL_PH.ctxLost || !ddlPhotoCtxIsLost()) { clearInterval(DDL_PH.ctxTimer); DDL_PH.ctxTimer = 0; return; }
    var t = (window.performance && performance.now) ? performance.now() : Date.now();
    var el = t - ddlFin(DDL_PH.ctxLostAt, 0);
    if (el < 12000) return;
    if (DDL_PH.ctxRetries >= 1) {
      if (el < 20000) return;
      clearInterval(DDL_PH.ctxTimer); DDL_PH.ctxTimer = 0;
      try { toast('📷 3D 화면이 복구되지 않았어요 — 페이지를 새로 고쳐 주세요', 4000); } catch (e1) {}
      return;
    }
    ddlPhotoTryRestore();
  }, 1000);
  return true;
}
function ddlPhotoCheckProgram() {
  try {
    var r = state.renderer;
    if (!r || !DDL_PH.mat || ddlPhotoCtxIsLost()) return false;
    var bad = false;
    var mats = [DDL_PH.mat, DDL_PH.washMat];
    for (var i = 0; i < mats.length; i++) {
      var m = mats[i]; if (!m || !r.properties) continue;
      var mp = r.properties.get(m);
      if (mp && mp.programs && mp.programs.forEach) mp.programs.forEach(function (pr) {
        if (pr && pr.diagnostics && pr.diagnostics.runnable === false) bad = true;
      });
    }
    if (bad && DDL_PH.recTries < 3) {
      DDL_PH.recTries++;
      DDL_PH.mat.needsUpdate = true;
      if (DDL_PH.washMat) DDL_PH.washMat.needsUpdate = true;
      setTimeout(function () { try { ddlPhotoCheckProgram(); } catch (e2) {} }, 900);
      return true;
    }
  } catch (e) {}
  return false;
}
function ddlPhotoOnContextRestored() {
  DDL_PH.ctxLost = false; DDL_PH.ctxRetries = 0; DDL_PH.recTries = 0;
  if (DDL_PH.ctxTimer) { clearInterval(DDL_PH.ctxTimer); DDL_PH.ctxTimer = 0; }
  try { var glR = ddlPhotoCtxGl(); if (glR && glR.getExtension) { var exR = glR.getExtension('WEBGL_lose_context'); if (exR) DDL_PH.ctxExt = exR; } } catch (eEx) {}
  /* 텍스처·팔레트 재업로드 + 셰이더 재컴파일 */
  for (var i = 0; i < DDL_PH.items.length; i++) {
    var it = DDL_PH.items[i];
    try { if (it.tex) it.tex.needsUpdate = true; } catch (e1) {}
    try { if (it.pal) it.pal.needsUpdate = true; } catch (e2) {}
  }
  try { if (DDL.nightTex) DDL.nightTex.needsUpdate = true; } catch (eN) {}
  try { if (DDL_PH.mat) DDL_PH.mat.needsUpdate = true; } catch (e3) {}
  try { if (DDL_PH.washMat) DDL_PH.washMat.needsUpdate = true; } catch (e4) {}
  /* 상태 복원 — 사진·모드·확대 화각·DPR 잠금·가시성 */
  try { if (DDL_PH.active && DDL_PH.items.length) { ddlPhotoBindItem(); ddlPhotoSetMode(DDL_PH.mode); ddlPhotoZoomApply(); } } catch (e5) {}
  try { if (DDL_PH.active && DDL_PH.showEntered) ddlDprLockOn(); } catch (e6) {}
  try { if (typeof ddlApplyVisibility === 'function') ddlApplyVisibility(); } catch (e7) {}
  try { state._anisoNext = 0; } catch (e8) {}        // 다음 프레임에 비등방성 다시 적용
  setTimeout(function () { try { ddlPhotoCheckProgram(); } catch (e9) {} }, 1100);
  try { toast('✅ 3D 화면이 복구됐어요', 2000); } catch (e10) {}
  return true;
}
function ddlPhotoBindCtx() {
  if (DDL_PH.ctxBound) return false;
  var r = state.renderer;
  var cv = r && r.domElement ? r.domElement : null;
  if (!cv || !cv.addEventListener) return false;
  DDL_PH.ctxBound = true;
  try { var gl0 = ddlPhotoCtxGl(); if (gl0 && gl0.getExtension) DDL_PH.ctxExt = gl0.getExtension('WEBGL_lose_context'); } catch (eX0) {}
  cv.addEventListener('webglcontextlost', function (e) { try { ddlPhotoOnContextLost(e); } catch (e0) {} }, false);
  cv.addEventListener('webglcontextrestored', function () { try { ddlPhotoOnContextRestored(); } catch (e0) {} }, false);
  return true;
}
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('webglcontextrestored', function () { try { if (!DDL_PH.ctxBound) ddlPhotoOnContextRestored(); } catch (e) {} }, false);
}

/* ══════════════════════════════════════════════════════════════════════════
   ✨ (?v=153) 몰입 감상 모드 · 파도 멈춤 · 레이저 쇼 음악
   ──────────────────────────────────────────────────────────────────────────
   · 사진 레이저 쇼가 켜지는 순간:
       ① body.ddl-show-active — 상단·하단 HUD 전부 숨김(하단 최소 조작만 남김)
       ② 파도소리 STOP — 해변데크 잔파도(DECK_SURF)와 2층·120F 창밖 파도(AMBIENCE)를 빠르게 0.25초 만에 멈춤
       ③ 음악 PLAY — ‘✨ 기본 BGM’(Web Audio 자체 합성, 요청 0) 또는 ‘🎵 내 음악’(로컬 파일 반복)
   · ✕ 끝내기/🗑️ 사진 내리기 → HUD 복귀 · 파도소리 원래 상태로 복원(켜져 있었다면) · 음악 정지
   · 음악 파일은 URL.createObjectURL 로만 읽는다 — 서버·저장소 업로드 0.
   ══════════════════════════════════════════════════════════════════════════ */
var DDL_AUD = {
  mode: 'bgm', vol: 0.7, playing: false,
  audio: null, fileName: '', fileUrl: '',
  ctx: null, master: null, timer: 0, susT: 0, nextT: 0, step: 0, voices: [], noiseBuf: null,
  wasDeck: false, wasAmb: false,
  CH: [
    { notes: [146.83, 174.61, 220.00, 293.66], bass: 73.42 },   // Dm
    { notes: [116.54, 146.83, 174.61, 233.08], bass: 58.27 },   // Bb
    { notes: [174.61, 220.00, 261.63, 349.23], bass: 87.31 },   // F
    { notes: [130.81, 164.81, 196.00, 261.63], bass: 65.41 }    // C
  ]
};

function ddlShowActive() { return !!(document.body && document.body.classList.contains('ddl-show-active')); }
/* ✨ (?v=155) 초고선명 렌더 버퍼 — 사진 미디어파사드 몰입 감상 동안에는 프레임 드랍 방지용
   적응형 DPR 저하(spbFps)를 멈추고, 선명한 버퍼(Math.min(Math.max(devicePixelRatio, 1.5), 2))로 그린다.
   · 실폰에서 걷다가 fps 가 낮아지면 DPR 이 1.0 까지 떨어져 사진·얼굴이 뭉개지던 문제의 해결.
   · ✕ 끝내기(ddlShowExit) → 사진 쇼 전 배율로 되돌리고 원래 적응형 로직을 다시 돌린다. */
function ddlDprLockOn() {
  var r = state.renderer;
  if (!r || !r.setPixelRatio) return false;
  if (!DDL_PH.dprLocked) {
    DDL_PH.dprLocked = true;
    try { var sv = r.getPixelRatio ? r.getPixelRatio() : null; DDL_PH.dprSaved = (sv != null && isFinite(+sv) && +sv > 0) ? +sv : null; } catch (e0) { DDL_PH.dprSaved = null; }
  }
  var dpr = ddlFin(window.devicePixelRatio, 1);
  if (dpr <= 0) dpr = 1;
  var want = Math.min(Math.max(dpr, 1.5), 2);
  try {
    var cur = ddlFin(r.getPixelRatio ? r.getPixelRatio() : 1, 1);
    /* ✨ (?v=156) 실제 값이 다를 때만 1회 — 같은 값으로 setPixelRatio 를 부르면 캔버스 버퍼를 헛되이 다시 만든다 */
    if (Math.abs(cur - want) > 0.01) r.setPixelRatio(want);
  } catch (e1) {}
  return true;
}
function ddlDprLockOff() {
  if (!DDL_PH.dprLocked) return false;
  DDL_PH.dprLocked = false;
  var r = state.renderer;
  try {
    if (r && r.setPixelRatio && DDL_PH.dprSaved != null && isFinite(DDL_PH.dprSaved)) {
      var cur2 = ddlFin(r.getPixelRatio ? r.getPixelRatio() : 1, 1);
      if (Math.abs(cur2 - DDL_PH.dprSaved) > 0.01) r.setPixelRatio(DDL_PH.dprSaved);
    }
  } catch (e) {}
  DDL_PH.dprSaved = null;
  return true;
}
function ddlShowEnter() {
  if (DDL_PH.showEntered) return;
  DDL_PH.showEntered = true;
  ddlDprLockOn();          // ✨ (?v=155) 초고선명 버퍼 — 몰입 감상 동안 DPR 저하 정지
  document.body.classList.add('ddl-show-active');
  document.body.classList.remove('ddl-open');
  var p = $('ddlPanel'); if (p) p.classList.add('hidden');
  DDL.panelOpen = false;
  var b = $('btn-dokdolight'); if (b) b.setAttribute('aria-expanded', 'false');
  ddlMusicSheetClose();
  ddlAudioShowStart();
}
function ddlShowExit() {
  if (!DDL_PH.showEntered) return;
  DDL_PH.showEntered = false;
  document.body.classList.remove('ddl-show-active');
  ddlDprLockOff();         // ✨ (?v=155) 사진 쇼 전 렌더 버퍼 배율 복원 — 원래 적응형 로직 재개
  ddlMusicSheetClose();
  ddlAudioShowStop();
  /* ✨ (?v=154) 사진 쇼 동안 당겨 두었던 화각을 원래 배율로 되돌린다 */
  DDL_PH.zoomK = 1;
  if (DDL_PH.zoomSaved != null) {
    var zs = DDL_PH.zoomSaved; DDL_PH.zoomSaved = null;
    if (typeof applyZoom === 'function' && Math.abs((+state.zoom || 1) - zs) > 0.001) { state.zoom = zs; applyZoom(); }
  }
  /* 드론 전경을 오른쪽 날개로 클로즈업했으면 원래 전경 시점으로 되돌린다 */
  if (state.towerCam && state.towerCam.orbit) {
    state.towerCam.az = 0.14; state.towerCam.dist = 800; state.towerCam.y = 330;
    state.towerCam.look = [0, 330, TW.MAIN_CZ]; state.towerCam.fov = 58; state.towerCam.fovBase = 0;
  }
}
function ddlMusicSheetToggle() {
  var sh = $('ddlMusicSheet'); if (!sh) return false;
  var open = !sh.classList.contains('open');
  sh.classList.toggle('open', open);
  var b = $('ddlShowMusic'); if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
  ddlAudioSyncUI();
  return open;
}
function ddlMusicSheetClose() {
  var sh = $('ddlMusicSheet'); if (sh) sh.classList.remove('open');
  var b = $('ddlShowMusic'); if (b) b.setAttribute('aria-expanded', 'false');
  return true;
}

/* ── ✨ 기본 BGM — 외부 파일·요청 0 · Web Audio 자체 합성 (Dm–Bb–F–C 장엄한 레이저 쇼) ── */
function ddlBgmCtx() {
  if (DDL_AUD.ctx) return DDL_AUD.ctx;
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  var ctx;
  try { ctx = new AC(); } catch (e) { return null; }
  var master = ctx.createGain(); master.gain.value = 0.0001;
  var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600; lp.Q.value = 0.4;
  var dly = ctx.createDelay(0.8); dly.delayTime.value = 0.31;
  var wet = ctx.createGain(); wet.gain.value = 0.16;
  master.connect(lp); lp.connect(ctx.destination);
  master.connect(dly); dly.connect(wet); wet.connect(lp);
  DDL_AUD.ctx = ctx; DDL_AUD.master = master;
  return ctx;
}
function ddlBgmVoice(t, f, dur, gain, attack, release) {
  var ctx = DDL_AUD.ctx; if (!ctx) return;
  var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
  o.detune.value = (Math.random() * 2 - 1) * 7;
  var g = ctx.createGain(); g.gain.value = 0.0001;
  o.connect(g); g.connect(DDL_AUD.master);
  var at = attack || 0.08, rel = release || 0.3;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + at);
  g.gain.setValueAtTime(gain, Math.max(t + at, t + dur - rel));
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  o.start(t); o.stop(t + dur + 0.05);
  DDL_AUD.voices.push(o);
  o.onended = function () { var i = DDL_AUD.voices.indexOf(o); if (i >= 0) DDL_AUD.voices.splice(i, 1); };
}
function ddlBgmPad(t, f, len) {
  var ctx = DDL_AUD.ctx; if (!ctx) return;
  var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = (Math.random() * 2 - 1) * 8;
  var g = ctx.createGain(); g.gain.value = 0.0001;
  var flt = ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 1100; flt.Q.value = 0.3;
  o.connect(flt); flt.connect(g); g.connect(DDL_AUD.master);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.050, t + 1.1);
  g.gain.linearRampToValueAtTime(0.040, t + len - 0.9);
  g.gain.linearRampToValueAtTime(0.0001, t + len - 0.05);
  o.start(t); o.stop(t + len);
  DDL_AUD.voices.push(o);
  o.onended = function () { var i = DDL_AUD.voices.indexOf(o); if (i >= 0) DDL_AUD.voices.splice(i, 1); };
}
function ddlBgmBass(t, f, len) {
  var ctx = DDL_AUD.ctx; if (!ctx) return;
  var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
  var g = ctx.createGain(); g.gain.value = 0.0001;
  o.connect(g); g.connect(DDL_AUD.master);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.13, t + 0.5);
  g.gain.linearRampToValueAtTime(0.10, t + len - 0.5);
  g.gain.linearRampToValueAtTime(0.0001, t + len - 0.05);
  o.start(t); o.stop(t + len);
  DDL_AUD.voices.push(o);
  o.onended = function () { var i = DDL_AUD.voices.indexOf(o); if (i >= 0) DDL_AUD.voices.splice(i, 1); };
}
function ddlBgmWhoosh(t) {
  var ctx = DDL_AUD.ctx; if (!ctx) return;
  try {
    if (!DDL_AUD.noiseBuf) {
      var b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.6), ctx.sampleRate);
      var d = b.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      DDL_AUD.noiseBuf = b;
    }
    var s = ctx.createBufferSource(); s.buffer = DDL_AUD.noiseBuf; s.loop = true;
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(320, t); bp.frequency.exponentialRampToValueAtTime(2600, t + 1.2);
    var g = ctx.createGain(); g.gain.value = 0.0001;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.055, t + 0.7);
    g.gain.linearRampToValueAtTime(0.0001, t + 1.5);
    s.connect(bp); bp.connect(g); g.connect(DDL_AUD.master);
    s.start(t); s.stop(t + 1.55);
    DDL_AUD.voices.push(s);
    s.onended = function () { var j = DDL_AUD.voices.indexOf(s); if (j >= 0) DDL_AUD.voices.splice(j, 1); };
  } catch (e) {}
}
function ddlBgmChord(t, ci, len) {
  var ch = DDL_AUD.CH[ci % DDL_AUD.CH.length];
  for (var i = 0; i < ch.notes.length; i++) { ddlBgmPad(t, ch.notes[i], len); ddlBgmPad(t, ch.notes[i] * 1.0055, len); }
  ddlBgmBass(t, ch.bass, len);
}
function ddlBgmPluck(t, ci, s) {
  var ch = DDL_AUD.CH[ci % DDL_AUD.CH.length];
  var idx = [0, 1, 2, 3, 2, 1, 3, 2][s % 8];
  var f = ch.notes[idx] * ((s % 8 === 3 || s % 8 === 6) ? 4 : 2);
  ddlBgmVoice(t, f, 0.55, 0.040, 0.015, 0.35);
}
function ddlBgmSched() {
  try {
    var ctx = DDL_AUD.ctx; if (!ctx || !DDL_AUD.playing) return;
    var eighth = (60 / 78) / 2, bar = eighth * 8;
    var guard = 0;
    while (DDL_AUD.nextT < ctx.currentTime + 0.7 && guard++ < 16) {
      var s = DDL_AUD.step, t = DDL_AUD.nextT;
      var ci = Math.floor(s / 8) % DDL_AUD.CH.length;
      if (s % 8 === 0) { ddlBgmChord(t, ci, bar); ddlBgmWhoosh(t); }
      if (s % 2 === 0) ddlBgmPluck(t, ci, s);
      DDL_AUD.nextT += eighth;
      DDL_AUD.step++;
    }
  } catch (e) {}
}
function ddlBgmOn() {
  var ctx = ddlBgmCtx(); if (!ctx) return false;
  var go = function () {
    if (!DDL_AUD.playing) return;
    try {
      var t = ctx.currentTime;
      DDL_AUD.master.gain.cancelScheduledValues(t);
      DDL_AUD.master.gain.setValueAtTime(0.0001, t);
      DDL_AUD.master.gain.linearRampToValueAtTime(0.9 * DDL_AUD.vol, t + 0.6);
      DDL_AUD.nextT = t + 0.08; DDL_AUD.step = 0;
      if (!DDL_AUD.timer) DDL_AUD.timer = setInterval(ddlBgmSched, 180);
    } catch (e) {}
  };
  try {
    if (ctx.state === 'suspended') { var pr = ctx.resume(); if (pr && pr.then) pr.then(go).catch(function () {}); else go(); }
    else go();
  } catch (e2) { go(); }
  return true;
}
function ddlBgmOff() {
  if (DDL_AUD.timer) { clearInterval(DDL_AUD.timer); DDL_AUD.timer = 0; }
  var ctx = DDL_AUD.ctx;
  if (!ctx) return;
  try {
    var t = ctx.currentTime;
    DDL_AUD.master.gain.cancelScheduledValues(t);
    DDL_AUD.master.gain.setValueAtTime(Math.max(0.0001, DDL_AUD.master.gain.value), t);
    DDL_AUD.master.gain.linearRampToValueAtTime(0.0001, t + 0.18);
  } catch (e) {}
  var vs = DDL_AUD.voices.slice(); DDL_AUD.voices.length = 0;
  for (var i = 0; i < vs.length; i++) { try { vs[i].stop(ctx.currentTime + 0.25); } catch (e2) {} }
  clearTimeout(DDL_AUD.susT);
  DDL_AUD.susT = setTimeout(function () {
    if (!DDL_AUD.playing && DDL_AUD.ctx && DDL_AUD.ctx.state === 'running') { try { DDL_AUD.ctx.suspend(); } catch (e3) {} }
  }, 900);
}

/* ── 파도 멈춤 · 음악 시작/정지 ─────────────────────────────── */
function ddlAudioShowStart() {
  DDL_AUD.wasDeck = (typeof DECK_SURF !== 'undefined') && !!(DECK_SURF.want || DECK_SURF.running);
  DDL_AUD.wasAmb = (typeof AMBIENCE !== 'undefined') && !!(AMBIENCE.running || AMBIENCE.want);
  if (typeof DECK_SURF !== 'undefined') { try { DECK_SURF.hush(); } catch (e) {} }
  if (typeof AMBIENCE !== 'undefined') { try { AMBIENCE.hush(); } catch (e2) {} }
  ddlMusicStart();
}
function ddlAudioShowStop() {
  DDL_AUD.playing = false;
  ddlBgmOff();
  if (DDL_AUD.audio) { try { DDL_AUD.audio.pause(); DDL_AUD.audio.currentTime = 0; } catch (e) {} }
  var soundPref = (typeof VISTA_STATE !== 'undefined') && VISTA_STATE.sound;
  if (typeof AMBIENCE !== 'undefined' && DDL_AUD.wasAmb && soundPref && AMBIENCE.floorOn()) { try { AMBIENCE.start(); } catch (e2) {} }
  DDL_AUD.wasDeck = false; DDL_AUD.wasAmb = false;
  if (typeof DECK_SURF !== 'undefined') { try { DECK_SURF.tick(); } catch (e3) {} }
  ddlAudioSyncUI();
}
function ddlAudioPrime() {
  try {
    if (DDL_AUD.mode !== 'off') {
      var ctx = ddlBgmCtx();
      if (ctx && ctx.state === 'suspended') { var pr = ctx.resume(); if (pr && pr.catch) pr.catch(function () {}); }
    }
  } catch (e) {}
}
function ddlMusicStart() {
  DDL_AUD.playing = false;
  if (DDL_AUD.mode === 'off') { ddlAudioSyncUI(); return false; }
  if (DDL_AUD.mode === 'file' && DDL_AUD.audio) {
    ddlBgmOff();
    DDL_AUD.playing = true;
    try {
      var a = DDL_AUD.audio;
      a.volume = DDL_AUD.vol; a.currentTime = 0;
      var pr = a.play(); if (pr && pr.catch) pr.catch(function () {});
    } catch (e) {}
  } else {
    if (DDL_AUD.audio) { try { DDL_AUD.audio.pause(); } catch (e2) {} }
    DDL_AUD.playing = true;
    ddlBgmOn();
  }
  ddlAudioSyncUI();
  return DDL_AUD.playing;
}
function ddlMusicSetMode(m) {
  if (m !== 'file' && m !== 'bgm' && m !== 'off') return DDL_AUD.mode;
  if (m === 'file' && !DDL_AUD.audio) {
    var inp = $('ddlMusicInput'); if (inp) inp.click();
    return DDL_AUD.mode;
  }
  DDL_AUD.mode = m;
  if (ddlShowActive() && DDL_PH.active) ddlMusicStart();
  ddlAudioSyncUI();
  return DDL_AUD.mode;
}
function ddlMusicPickFile(file) {
  if (!file) return false;
  var ty = file.type || '';
  if (ty && ty.indexOf('audio/') !== 0 && !/\.(mp3|m4a|wav|ogg|aac|flac|opus|webm)$/i.test(file.name || '')) {
    toast('🎵 음악 파일(mp3 · m4a · wav)을 골라 주세요', 2400); return false;
  }
  try { if (DDL_AUD.fileUrl) URL.revokeObjectURL(DDL_AUD.fileUrl); } catch (e) {}
  if (DDL_AUD.audio) { try { DDL_AUD.audio.pause(); } catch (e2) {} DDL_AUD.audio = null; }
  var url = '';
  try { url = URL.createObjectURL(file); } catch (e3) { url = ''; }
  if (!url) { toast('🎵 음악을 읽지 못했어요 — 다른 파일로 다시 시도해 주세요', 2400); return false; }
  var a = new Audio();
  a.src = url; a.loop = true; a.preload = 'auto'; a.volume = DDL_AUD.vol;
  DDL_AUD.audio = a; DDL_AUD.fileUrl = url; DDL_AUD.fileName = file.name || '음악';
  DDL_AUD.mode = 'file';
  if (ddlShowActive() && DDL_PH.active) { ddlMusicStart(); toast('🎵 ' + DDL_AUD.fileName + ' — 반복 재생', 2600); }
  ddlAudioSyncUI();
  return true;
}
function ddlMusicSetVol(v) {
  v = Math.max(0, Math.min(1, +v || 0));
  DDL_AUD.vol = v;
  if (DDL_AUD.audio) { try { DDL_AUD.audio.volume = v; } catch (e) {} }
  if (DDL_AUD.ctx && DDL_AUD.master && DDL_AUD.playing) {
    try {
      var t = DDL_AUD.ctx.currentTime;
      DDL_AUD.master.gain.cancelScheduledValues(t);
      DDL_AUD.master.gain.setTargetAtTime(0.9 * v, t, 0.1);
    } catch (e2) {}
  }
  ddlAudioSyncUI();
}
function ddlAudioSyncUI() {
  var dm = document.querySelectorAll('[data-ddl-music]');
  for (var i = 0; i < dm.length; i++) dm[i].classList.toggle('on', dm[i].getAttribute('data-ddl-music') === DDL_AUD.mode);
  var dv = document.querySelectorAll('[data-ddl-vol]');
  var pct = Math.round(DDL_AUD.vol * 100);
  for (var j = 0; j < dv.length; j++) { if ((+dv[j].value) !== pct) dv[j].value = String(pct); }
  var dvv = document.querySelectorAll('[data-ddl-volval]');
  for (var k = 0; k < dvv.length; k++) dvv[k].textContent = pct + '%';
  var now = document.querySelectorAll('[data-ddl-musnow]');
  var txt = DDL_AUD.mode === 'off' ? I18N.t('mus_now_off')
    : (DDL_AUD.mode === 'file' ? I18N.t('mus_now_file').replace('{name}', DDL_AUD.fileName || I18N.t('my_music'))
      : I18N.t('mus_now_bgm'));
  for (var n = 0; n < now.length; n++) now[n].textContent = txt;
  var sm = $('ddlShowMusic'); if (sm) sm.classList.toggle('on', DDL_AUD.mode !== 'off');
}
function ddlAudioState() {
  var deck = (typeof DECK_SURF !== 'undefined') ? DECK_SURF.state() : null;
  var amb = (typeof AMBIENCE !== 'undefined') ? AMBIENCE.state() : null;
  return {
    mode: DDL_AUD.mode, playing: !!DDL_AUD.playing, vol: +DDL_AUD.vol.toFixed(2),
    file: DDL_AUD.fileName || '', hasFile: !!DDL_AUD.audio,
    audioPaused: DDL_AUD.audio ? DDL_AUD.audio.paused : null,
    audioTime: DDL_AUD.audio ? +(+DDL_AUD.audio.currentTime || 0).toFixed(2) : null,
    audioLoop: DDL_AUD.audio ? !!DDL_AUD.audio.loop : null,
    audioReady: DDL_AUD.audio ? DDL_AUD.audio.readyState : null,
    bgm: !!(DDL_AUD.playing && DDL_AUD.mode === 'bgm' && DDL_AUD.ctx),
    ctx: DDL_AUD.ctx ? DDL_AUD.ctx.state : 'none',
    gain: DDL_AUD.master ? +(+DDL_AUD.master.gain.value).toFixed(4) : 0,
    timer: !!DDL_AUD.timer, voices: DDL_AUD.voices.length, step: DDL_AUD.step,
    waves: {
      deckRunning: deck ? !!deck.running : null, deckWant: deck ? !!deck.want : null, deckGain: deck ? deck.gain : null,
      deckOnDeck: deck ? !!deck.onDeck : null,
      ambRunning: amb ? !!amb.running : null, ambGain: amb ? amb.gain : null, ambFloor: amb ? amb.floor : null,
      ambFloorOn: (typeof AMBIENCE !== 'undefined') ? AMBIENCE.floorOn() : null
    }
  };
}

/* ── 🌌 (?v=147) 밤하늘 — 2048×1024 은하수 돔 텍스처 · 반짝이는 별 Points · 별똥별 ──
   등장방형(equirect) 하늘 돔 텍스처:
     가로 u = (0.75 − az/2π) mod 1 (az 0=정북 · +π/2=정동) → x = u·W
     세로 y = (90° − 고도)/180° · H → 지평선 y = H/2
   은하수 띠는 대권(great circle) 평면 — az −20°·el 26°(북북서)와 az +85°·el 16°(동)을 지난다.
   200층 타워 전경(북쪽 하늘)과 1층 해변 광장(동쪽 하늘) 정면/위쪽에 모두 대각선 아치로 걸린다. */
var DDL_SKY = {
  W: 2048, H: 1024,
  R: 2040,                 // 하늘 돔(2100) 안쪽 ×0.97 — 별·별똥별 구면 반지름
  STARS: 1600,             // 별 개수(대부분 작게 · 1등성 26개는 살짝 크게)
  BULGE_AZ: 1.75,          // ≈100°(동남동) — 은하 중심의 가장 밝은 부위
  normal: null
};
function ddlSkyAzElToDir(az, el) {
  var ce = Math.cos(el);
  return [ce * Math.sin(az), Math.sin(el), -ce * Math.cos(az)];
}
function ddlMilkyNormal() {
  if (DDL_SKY.normal) return DDL_SKY.normal;
  var A = ddlSkyAzElToDir(-20 * Math.PI / 180, 26 * Math.PI / 180);
  var B = ddlSkyAzElToDir(85 * Math.PI / 180, 16 * Math.PI / 180);
  var n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]];
  var L = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]) || 1;
  DDL_SKY.normal = [n[0] / L, n[1] / L, n[2] / L];
  return DDL_SKY.normal;
}
/* 방위 az에서 은하수 띠 중심의 고도(라디안, −π/2..π/2) */
function ddlMilkyEl(az) {
  var n = ddlMilkyNormal();
  return Math.atan(-(n[0] * Math.sin(az) - n[2] * Math.cos(az)) / n[1]);
}
/* 시드 PRNG — 밤하늘 텍스처를 지울 때까지 같은 모양으로 */
function ddlRng(seed) {
  var s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    var t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function ddlGauss(r) {
  var u = 1 - r(), v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307 * v);
}
/* 부드러운 타원 글로우 스탬프 — radial gradient라 픽셀 사각 경계가 없다 */
function ddlGlowStamp(c, x, y, rx, ry, rgb, a) {
  if (!(rx > 0) || !(ry > 0) || !(a > 0)) return;
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  var g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0.00, 'rgba(' + rgb + ',' + a.toFixed(4) + ')');
  g.addColorStop(0.30, 'rgba(' + rgb + ',' + (a * 0.78).toFixed(4) + ')');
  g.addColorStop(0.62, 'rgba(' + rgb + ',' + (a * 0.34).toFixed(4) + ')');
  g.addColorStop(1.00, 'rgba(' + rgb + ',0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(0, 0, 1, 0, 6.283185307); c.fill();
  c.restore();
}
function ddlNightSkyTexture() {
  if (DDL.nightTex) return DDL.nightTex;
  var W = DDL_SKY.W, H = DDL_SKY.H, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  var c = cv.getContext('2d');
  var i, x, az, el, cy;

  /* ① 밤하늘 바탕 — 천정(짙은 먹남색) → 지평선(청남색 잔광) → 수면 아래(밤 바다) */
  var g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0.00, '#01030a');
  g.addColorStop(0.16, '#02060f');
  g.addColorStop(0.30, '#050d1e');
  g.addColorStop(0.42, '#081830');
  g.addColorStop(0.48, '#0b2140');
  g.addColorStop(0.50, '#0d2748');
  g.addColorStop(0.53, '#081a33');
  g.addColorStop(0.66, '#040c1c');
  g.addColorStop(1.00, '#01040a');
  c.fillStyle = g; c.fillRect(0, 0, W, H);

  /* ② 지평선 밤 바다 잔광 — 옅은 청남색 띠 (독도라이트 빛 쇼를 가리지 않게 은은하게) */
  var hg = c.createLinearGradient(0, H * 0.40, 0, H * 0.52);
  hg.addColorStop(0.00, 'rgba(34,78,140,0)');
  hg.addColorStop(0.66, 'rgba(40,88,156,0.10)');
  hg.addColorStop(0.90, 'rgba(70,128,196,0.20)');
  hg.addColorStop(1.00, 'rgba(30,70,120,0.02)');
  c.fillStyle = hg; c.fillRect(0, H * 0.40, W, H * 0.12);
  var hl = c.createLinearGradient(0, H * 0.486, 0, H * 0.514);
  hl.addColorStop(0.00, 'rgba(96,152,214,0)');
  hl.addColorStop(0.50, 'rgba(120,176,232,0.20)');
  hl.addColorStop(1.00, 'rgba(20,48,92,0)');
  c.fillStyle = hl; c.fillRect(0, H * 0.486, W, H * 0.028);

  /* ③ 은하수 띠 — 대각선 대권 아치 · 청백~연보라 성운 광채 + 금빛 은하 중심 + 먼지 띠 */
  var BUL = DDL_SKY.BULGE_AZ;
  function colAz(ax) { return (0.75 - ax / W) * Math.PI * 2; }
  function bulgeAt(azv) {
    var d = azv - BUL;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    return Math.exp(-(d * d) / (0.80 * 0.80));
  }
  function stampAll(ax, yy, rx, ry, rgb, a) {
    ddlGlowStamp(c, ax, yy, rx, ry, rgb, a);
    if (ax < 260) ddlGlowStamp(c, ax + W, yy, rx, ry, rgb, a);
    else if (ax > W - 260) ddlGlowStamp(c, ax - W, yy, rx, ry, rgb, a);
  }
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (x = 0; x < W; x += 8) {
    az = colAz(x);
    el = ddlMilkyEl(az);
    if (el < -0.02) continue;
    cy = H * (0.5 - el / Math.PI);
    var bg = bulgeAt(az);
    var br = 0.46 + 0.54 * bg;
    var hs = 1 / Math.max(0.46, Math.cos(el));          // 등장방형 — 고도가 높을수록 가로로 늘림
    var wob = Math.sin(az * 2.6 + 0.6) * 11 + Math.sin(az * 5.1 + 2.2) * 5;
    var yy0 = cy + wob;
    stampAll(x, yy0, 150 * hs, 108, '64,92,180', 0.020 * br);          // 옅은 청람 외곽 성운
    stampAll(x, yy0, 104 * hs, 68, '118,110,222', 0.019 * br);         // 연보라 중간층
    if (bg > 0.03) stampAll(x, yy0, 92 * hs, 58, '255,198,138', 0.036 * bg);  // 은하 중심의 따뜻한 금빛
    stampAll(x, yy0, 60 * hs, 33, '182,210,255', 0.025 * br);          // 청백 코어
  }

  /* ④ 먼지 띠(dust lanes) — 은하수 중심을 따라 구불구불 어둡게 갉아내는 가는 띠 */
  c.globalCompositeOperation = 'source-over';
  for (x = 0; x < W; x += 10) {
    az = colAz(x);
    el = ddlMilkyEl(az);
    if (el < 0.05) continue;
    cy = H * (0.5 - el / Math.PI);
    var hs2 = 1 / Math.max(0.46, Math.cos(el));
    var cnt = 0.55 + 0.45 * Math.sin(az * 5.7 + 1.1);       // 성기게 끊어지는 먼지
    if (cnt < 0.12) continue;
    var l1 = Math.sin(az * 4.3 + 0.9) * 20 + Math.sin(az * 9.1 + 2.0) * 8;
    var l2 = Math.sin(az * 3.1 + 2.6) * 16 + 12;
    ddlGlowStamp(c, x, cy + l1, 52 * hs2, 11, '2,5,14', 0.30 * cnt);
    if (cnt > 0.45) ddlGlowStamp(c, x, cy - l2, 40 * hs2, 8, '2,5,14', 0.22 * cnt);
  }

  /* ⑤ 은하 중심 별구름 — 따뜻한 금빛·청백 빛덩어리 */
  c.globalCompositeOperation = 'lighter';
  var rnd = ddlRng(20261223);
  for (i = 0; i < 26; i++) {
    var aaz = BUL + (rnd() - 0.5) * 0.95;
    var ael = ddlMilkyEl(aaz) + (rnd() - 0.5) * 0.10;
    if (ael < 0.04) continue;
    var axx = (((0.75 - aaz / (Math.PI * 2)) % 1) + 1) % 1 * W;
    var ayy = H * (0.5 - ael / Math.PI);
    ddlGlowStamp(c, axx, ayy, 44 + rnd() * 30, 24 + rnd() * 14,
      rnd() < 0.5 ? '255,222,178' : '198,218,255', 0.020 + rnd() * 0.028);
  }

  /* ⑥ 캔버스 그라데이션 1비트 디더(격자 점무늬) 제거 — 2048 돔에 확대되면 별이 격자로 찍힌 것처럼 보인다.
     배경·성운·먼지 띠를 다 그린 뒤 부드럽게 한 번 블러하고, 단색 둥근 별가루(디더 없음)는 그 뒤에 그린다. */
  try {
    var tcv = document.createElement('canvas'); tcv.width = W; tcv.height = H;
    var tc = tcv.getContext('2d');
    if (typeof tc.filter === 'string') {
      c.globalCompositeOperation = 'source-over';
      tc.filter = 'blur(1.6px)';
      tc.drawImage(cv, 0, 0);
      tc.filter = 'none';
      c.clearRect(0, 0, W, H);
      c.drawImage(tcv, 0, 0);
    }
  } catch (eBlur) {}

  /* ⑦ 별가루 — 아주 미세한 둥근 배경 별(사각 fillRect 금지) · 실제 반짝이는 별은 Points 별도 레이어 */
  c.globalCompositeOperation = 'source-over';
  for (i = 0; i < 1100; i++) {
    az = rnd() * Math.PI * 2;
    el = ddlMilkyEl(az) + ddlGauss(rnd) * 0.115;
    if (el < 0.02 || el > 1.545) continue;
    var px = (((0.75 - az / (Math.PI * 2)) % 1) + 1) % 1 * W;
    var py = H * (0.5 - el / Math.PI);
    var rr = 0.45 + rnd() * 0.70;
    var al = 0.10 + rnd() * 0.22;
    c.fillStyle = 'rgba(' + (rnd() < 0.3 ? '255,236,210' : '212,226,255') + ',' + al.toFixed(2) + ')';
    c.beginPath(); c.arc(px, py, rr, 0, 6.283185307); c.fill();
  }
  c.restore();

  var tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = (typeof maxAniso === 'number') ? maxAniso : 4;
  tex.needsUpdate = true;
  DDL.nightTex = tex;
  return tex;
}

/* ── 🌠 (?v=147) 초경량 반짝이는 별 무리 — THREE.Points 1개 + 단일 GLSL 셰이더(draw call +1) ── */
function ddlStarVS() {
  return [
    'attribute float aSize;',
    'attribute vec3 aCol;',
    'attribute float aPhase;',
    'attribute float aSpeed;',
    'uniform float uTime, uProj, uDpr;',
    'varying vec3 vCol;',
    'varying float vTw;',
    'varying float vBig;',
    'void main() {',
    '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
    '  gl_Position = projectionMatrix * mv;',
    '  float big = step(7.0, aSize);',
    '  float tw = 0.5 + 0.5 * sin(uTime * aSpeed + aPhase);',
    '  float gl = 0.5 + 0.5 * sin(uTime * aSpeed * 1.9 + aPhase * 1.7);',
    '  vTw = mix(0.50 + 0.50 * tw, 0.30 + 0.70 * gl * gl, big);',
    '  vCol = aCol;',
    '  vBig = big;',
    '  float ps = aSize * uProj / max(1.0, -mv.z);',
    '  ps *= mix(0.90 + 0.10 * tw, 0.80 + 0.35 * gl, big);',
    '  gl_PointSize = clamp(ps, 1.0 * uDpr, 26.0 * uDpr);',
    '}'
  ].join('\n');
}
function ddlStarFS() {
  return [
    'precision highp float;',
    'varying vec3 vCol;',
    'varying float vTw;',
    'varying float vBig;',
    'void main() {',
    '  vec2 d = gl_PointCoord - vec2(0.5);',
    '  float r2 = dot(d, d) * 4.0;',
    '  if (r2 > 1.0) discard;',
    '  float core = exp(-r2 * 18.0);',
    '  float halo = exp(-r2 * 4.5) * 0.34;',
    '  vec2 ad = abs(d);',
    '  float spike = (exp(-ad.x * 46.0) * exp(-ad.y * 8.0) + exp(-ad.y * 46.0) * exp(-ad.x * 8.0)) * 0.85;',
    '  float a = (core + halo + spike * vBig) * vTw;',
    '  if (a < 0.003) discard;',
    '  gl_FragColor = vec4(vCol * a * 1.45, 1.0);',
    '}'
  ].join('\n');
}
function ddlBuildStars() {
  if (DDL.stars) return DDL.stars;
  if (!state.scene || !DDL.u) return null;
  var N = DDL_SKY.STARS, R = DDL_SKY.R, CY = TW.SEA;
  var pos = new Float32Array(N * 3), sz = new Float32Array(N), col = new Float32Array(N * 3);
  var ph = new Float32Array(N), sp = new Float32Array(N);
  var rnd = ddlRng(147147);
  var BIG = 26, BANDN = Math.round(N * 0.55);
  var i, az, el, ce, tc, rr, gg, bb, br;
  for (i = 0; i < N; i++) {
    if (i < BIG) {
      /* 1등성 26개 — 은하수 띠 근처 60% · 나머지는 밤하늘 전체 */
      if (rnd() < 0.6) {
        az = rnd() * 6.283185307;
        el = ddlMilkyEl(az) + ddlGauss(rnd) * 0.16;
        if (el < 0.12) el = 0.12 + Math.abs(el) * 0.5;
      } else {
        az = rnd() * 6.283185307;
        el = 0.14 + rnd() * 1.22;
      }
      if (el > 1.52) el = 1.52;
      sz[i] = 8.5 + rnd() * 4.5;
    } else if (i < BANDN) {
      /* 은하수 띠 근처 밀집 별 — 띠 밀도 2~3배 */
      az = rnd() * 6.283185307;
      el = ddlMilkyEl(az) + ddlGauss(rnd) * 0.125;
      if (el < 0.02) el = 0.02 + Math.abs(el) * 0.4;
      if (el > 1.53) el = 1.53;
      sz[i] = 2.6 + Math.pow(rnd(), 2.0) * 3.3;
    } else {
      /* 위쪽 반구 전체 — 위쪽으로 살짝 편향 */
      az = rnd() * 6.283185307;
      el = Math.asin(0.03 + 0.97 * Math.pow(rnd(), 0.75));
      sz[i] = 2.4 + Math.pow(rnd(), 2.2) * 3.0;
    }
    ce = Math.cos(el);
    pos[i * 3]     = ce * Math.sin(az) * R;
    pos[i * 3 + 1] = CY + Math.sin(el) * R;
    pos[i * 3 + 2] = -ce * Math.cos(az) * R;
    tc = rnd();
    if (tc < 0.42)      { rr = 0.78; gg = 0.87; bb = 1.00; }   // 청백
    else if (tc < 0.72) { rr = 1.00; gg = 0.97; bb = 0.93; }   // 흰색
    else if (tc < 0.90) { rr = 1.00; gg = 0.88; bb = 0.68; }   // 미세한 금빛
    else                { rr = 1.00; gg = 0.77; bb = 0.54; }   // 연주황
    br = (i < BIG) ? 0.92 + rnd() * 0.08 : 0.70 + rnd() * 0.30;
    col[i * 3] = rr * br; col[i * 3 + 1] = gg * br; col[i * 3 + 2] = bb * br;
    ph[i] = rnd() * 6.283185307;
    sp[i] = (i < BIG) ? 0.9 + rnd() * 1.2 : 0.7 + rnd() * 1.6;   // 반짝임 속도(rad/s) — 잔잔하게
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
  geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
  geo.setAttribute('aSpeed', new THREE.BufferAttribute(sp, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, CY, 0), R + 60);
  var uS = {
    uTime: DDL.u.uTime,
    uProj: { value: 1500 },
    uDpr: { value: 1 }
  };
  var mat = new THREE.ShaderMaterial({
    uniforms: uS,
    vertexShader: ddlStarVS(), fragmentShader: ddlStarFS(),
    transparent: true, depthWrite: false, depthTest: true,
    blending: THREE.AdditiveBlending, fog: false, toneMapped: false
  });
  var pts = new THREE.Points(geo, mat);
  pts.name = 'ddl-stars';
  pts.visible = false;
  pts.frustumCulled = true;
  pts.renderOrder = -900;
  pts.layers.enable(OUT_LAYER);            // 카메라 레이어 0(데크·해변) + OUT_LAYER(전경·활공·고층)
  state.scene.add(pts);
  DDL.stars = pts;
  DDL.starU = uS;
  return pts;
}

/* ── 🌠 (?v=147) 가끔 흐르는 별똥별 — 가산 스트릭 평면 1장(draw call +1 이하) · 4~9초 랜덤 간격 ── */
function ddlMeteorTexture() {
  var W = 256, H = 32, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  var c = cv.getContext('2d');
  var img = c.createImageData(W, H), d = img.data;
  for (var y = 0; y < H; y++) {
    var v = (y + 0.5) / H * 2 - 1;
    for (var x = 0; x < W; x++) {
      var t = (x + 0.5) / W;                      // 0 = 꼬리 끝 → 1 = 머리
      var w = 0.10 + 0.42 * t;                    // 꼬리는 가늘고 머리로 갈수록 굵다
      var core = Math.exp(-(v * v) / (w * w) * 3.2);
      var tail = Math.pow(t, 2.1) * (1 - Math.pow(t, 22));
      var head = Math.pow(t, 26) * 1.25;
      var a = Math.min(1, core * (tail * 0.85 + head));
      if (a < 0.01) a = 0;
      var idx = (y * W + x) * 4;
      d[idx] = 224; d[idx + 1] = 236; d[idx + 2] = 255; d[idx + 3] = Math.round(a * 255);
    }
  }
  c.putImageData(img, 0, 0);
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}
function ddlBuildMeteor() {
  if (DDL.meteor) return DDL.meteor;
  if (!state.scene) return null;
  var mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
    map: ddlMeteorTexture(), transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, depthTest: true, side: THREE.DoubleSide, fog: false, toneMapped: false, opacity: 0
  }));
  mesh.name = 'ddl-meteor';
  mesh.visible = false;
  mesh.frustumCulled = false;
  mesh.renderOrder = -899;
  mesh.layers.enable(OUT_LAYER);
  state.scene.add(mesh);
  DDL.meteor = mesh;
  DDL.met = {
    active: false, t: 0, dur: 0.95, next: 4 + Math.random() * 5,
    u0: new THREE.Vector3(), u1: new THREE.Vector3(),
    head: new THREE.Vector3(), tail: new THREE.Vector3(), vh: new THREE.Vector3(), vt: new THREE.Vector3(),
    mid: new THREE.Vector3(), axis: new THREE.Vector3(), side: new THREE.Vector3(), norm: new THREE.Vector3(),
    len: 300, wid: 12, basis: new THREE.Matrix4()
  };
  return mesh;
}
var _ddlCamDir = null;
function ddlMeteorSpawn(durMul) {
  var m = ddlBuildMeteor();
  if (!m) return false;
  var met = DDL.met;
  var az0 = Math.random() * 6.283185307, el0 = 0.34 + Math.random() * 0.16;
  var cam = state.camera;
  if (cam && cam.getWorldDirection) {
    if (!_ddlCamDir) _ddlCamDir = new THREE.Vector3();
    cam.getWorldDirection(_ddlCamDir);
    az0 = Math.atan2(_ddlCamDir.x, -_ddlCamDir.z);
    var cel = Math.asin(Math.max(-1, Math.min(1, _ddlCamDir.y)));
    el0 = Math.max(0.18, Math.min(1.05, cel + 0.16 + Math.random() * 0.14));
  }
  /* 시야 가장자리에서 출발해 화면 안쪽으로 비스듬히 흐른다 — 200층 타워 전경처럼
     화면 중앙에 타워가 있어도 별똥별이 타워 뒤에 가리지 않고 좌·우 하늘에 보인다. */
  var side = Math.random() < 0.5 ? -1 : 1;
  var a0 = side * (0.20 + Math.random() * 0.07);        // 시야 가장자리(방위 ±12~15°)
  var a1 = side * (0.03 + Math.random() * 0.05);        // 중앙(타워) 앞에서 멈추기 전까지
  var azA = az0 + a0;
  var azB = az0 + a1;
  var elA = el0 + 0.06;
  var elB = Math.max(0.06, elA - (0.09 + Math.random() * 0.07));   // 살짝 아래로 흐르며 사라진다
  var d0 = ddlSkyAzElToDir(azA, elA), d1 = ddlSkyAzElToDir(azB, elB);
  met.u0.set(d0[0], d0[1], d0[2]).normalize();
  met.u1.set(d1[0], d1[1], d1[2]).normalize();
  met.len = 240 + Math.random() * 160;             // 2040m 반경에서 약 7~11° 꼬리
  met.wid = 9 + Math.random() * 5;                 // ~3~4 CSS px 두께
  met.dur = (0.75 + Math.random() * 0.4) * ((durMul > 0) ? Math.min(8, durMul) : 1);   // 검증용 느리게 옵션
  met.t = 0; met.active = true;
  m.visible = true;
  return true;
}
function ddlMeteorTick(dt) {
  var met = DDL.met, m = DDL.meteor;
  if (!met || !m) return;
  if (!met.active) {
    met.next -= dt;
    if (met.next <= 0) { ddlMeteorSpawn(); met.next = 4 + Math.random() * 5; }   // 다음 별똥별 4~9초 뒤
    return;
  }
  met.t += dt / met.dur;
  var t = met.t;
  if (t >= 1) {
    met.active = false; m.visible = false; m.material.opacity = 0;
    return;
  }
  var R = DDL_SKY.R - 24, CY = TW.SEA;
  var tailT = Math.max(0, t - 0.34);
  met.head.set(met.u0.x, met.u0.y, met.u0.z).lerp(met.u1, t).normalize();       // 단위 방향(머리)
  met.tail.set(met.u0.x, met.u0.y, met.u0.z).lerp(met.u1, tailT).normalize();   // 단위 방향(꼬리)
  met.vh.set(met.head.x * R, CY + met.head.y * R, met.head.z * R);              // 머리 월드 좌표
  met.vt.set(met.tail.x * R, CY + met.tail.y * R, met.tail.z * R);              // 꼬리 월드 좌표
  met.axis.copy(met.vh).sub(met.vt);                                            // 꼬리 → 머리
  var L = met.axis.length();
  if (L < 1) { met.active = false; m.visible = false; return; }
  met.axis.multiplyScalar(1 / L);
  met.side.crossVectors(met.head, met.axis);                                    // 반지름(단위) × 축 → 구면 접선
  if (met.side.lengthSq() < 1e-8) met.side.set(0, 1, 0);
  met.side.normalize();
  met.norm.crossVectors(met.axis, met.side).normalize();
  met.mid.copy(met.vh).add(met.vt).multiplyScalar(0.5);
  m.position.copy(met.mid);
  met.basis.makeBasis(met.axis, met.side, met.norm);
  m.quaternion.setFromRotationMatrix(met.basis);
  m.scale.set(L, met.wid, 1);
  var op = Math.min(1, t / 0.10) * (1 - Math.max(0, (t - 0.55) / 0.45));
  m.material.opacity = Math.max(0, Math.min(1, op)) * 0.95;
}

/* ── 밤하늘 레이어 켜기/끄기 · 픽셀 크기 스케일 (별·별똥별은 master && night 일 때만 보인다) ── */
function ddlNightPixelScale() {
  if (!DDL.starU || !state.camera) return;
  var h = (state.renderer && state.renderer.domElement) ? state.renderer.domElement.height : (window.innerHeight * 2);
  var fov = state.camera.fov || 58;
  DDL.starU.uProj.value = h / (2 * Math.tan(fov * Math.PI / 360));
  DDL.starU.uDpr.value = (state.renderer && state.renderer.getPixelRatio) ? state.renderer.getPixelRatio() : 1;
}
function ddlNightFxVisible(want) {
  if (want) {
    ddlBuildStars();
    ddlBuildMeteor();
    ddlNightPixelScale();
  }
  if (DDL.stars) DDL.stars.visible = !!want;
  if (DDL.meteor) {
    if (!want) {
      if (DDL.met) { DDL.met.active = false; DDL.met.next = 3 + Math.random() * 4; }
      DDL.meteor.visible = false;
      DDL.meteor.material.opacity = 0;
    } else {
      DDL.meteor.visible = !!(DDL.met && DDL.met.active);
    }
  }
}
function ddlNightTick(dt) {
  ddlMoodFrame();
  ddlNightPixelScale();
  ddlMeteorTick(dt);
}

/* ── 밤하늘 분위기 (하늘 돔·해·안개·배경·야외 조명) ── */
function ddlFindSky() {
  var dome = state.vistaSkyDome || null, sun = state.vistaSkySun || null;
  if ((!dome || !sun) && state.vistaGroup) {
    for (var i = 0; i < state.vistaGroup.children.length; i++) {
      var ch = state.vistaGroup.children[i];
      if (!dome && ch.isMesh && ch.geometry && ch.geometry.type === 'SphereGeometry' && ch.geometry.parameters && ch.geometry.parameters.radius >= 1500) dome = ch;
      if (!sun && ch.isSprite) sun = ch;
    }
    if (dome) state.vistaSkyDome = dome;
    if (sun) state.vistaSkySun = sun;
  }
  return { dome: dome, sun: sun };
}
var DDL_NIGHT_FOG = 0x0a1230, DDL_NIGHT_BG = 0x070b1a;
function ddlMoodRefs() {
  if (!DDL.mood) DDL.mood = { on: false, fogs: [], lights: [] };
  return DDL.mood;
}
function ddlApplyMood() {
  var want = !!(DDL.master && DDL.night);
  var M = ddlMoodRefs();
  var sky = ddlFindSky();
  if (sky.dome && !DDL.dayTex && sky.dome.material && sky.dome.material.map) DDL.dayTex = sky.dome.material.map;
  if (sky.dome && DDL.dayTex && sky.dome.material) {
    var tex = want ? ddlNightSkyTexture() : DDL.dayTex;
    if (sky.dome.material.map !== tex) { sky.dome.material.map = tex; sky.dome.material.needsUpdate = true; }
  }
  if (sky.sun) sky.sun.visible = !want;
  /* 해무 띠(지평선 흰 띠) — 밤에는 옅게 */
  var haze = state.vistaHaze;
  if (haze && haze.material) {
    if (M.hazeOrig == null) M.hazeOrig = haze.material.opacity;
    haze.material.opacity = want ? M.hazeOrig * 0.28 : M.hazeOrig;
  }
  var sc = state.scene;
  if (sc) {
    if (sc.background && sc.background.isColor) {
      if (M.bgOrig == null) M.bgOrig = sc.background.getHex();
      sc.background.setHex(want ? DDL_NIGHT_BG : M.bgOrig);
    }
    if (sc.fog && sc.fog.color) {
      var fog = sc.fog, rec = null;
      for (var i = 0; i < M.fogs.length; i++) if (M.fogs[i].fog === fog) { rec = M.fogs[i]; break; }
      if (!rec) { rec = { fog: fog, orig: fog.color.getHex() }; M.fogs.push(rec); }
      fog.color.setHex(want ? DDL_NIGHT_FOG : rec.orig);
    }
  }
  var lights = [];
  if (TW.lights) for (var li = 0; li < TW.lights.length; li++) lights.push(TW.lights[li]);
  if (state.vistaGroup) state.vistaGroup.traverse(function (o) { if (o.isLight) lights.push(o); });
  for (var k = 0; k < lights.length; k++) {
    var L = lights[k];
    if (L.userData._ddlOrigInt == null) L.userData._ddlOrigInt = L.intensity;
    L.intensity = want ? L.userData._ddlOrigInt * 0.55 : L.userData._ddlOrigInt;
  }
  if (!want) {
    for (var j = 0; j < M.fogs.length; j++) {
      var fr = M.fogs[j];
      fr.fog.color.setHex(fr.orig);
    }
  }
  ddlNightFxVisible(want);             // 🌌 (?v=147) 반짝이는 별·은하수·별똥별 — master && night 일 때만
  M.on = want;
}
/* 밤 모드 유지 중 층·시점 전환으로 안개 객체가 새로 만들어지면 그때그때 밤빛을 입힌다 */
function ddlMoodFrame() {
  var sc = state.scene;
  if (!sc) return;
  var M = DDL.mood || ddlMoodRefs();
  if (sc.fog && sc.fog.color) {
    var fog = sc.fog, rec = null;
    for (var i = 0; i < M.fogs.length; i++) if (M.fogs[i].fog === fog) { rec = M.fogs[i]; break; }
    if (!rec) { rec = { fog: fog, orig: fog.color.getHex() }; M.fogs.push(rec); }
    if (fog.color.getHex() !== DDL_NIGHT_FOG) fog.color.setHex(DDL_NIGHT_FOG);
  }
  var sky = ddlFindSky();
  if (sky.dome && DDL.nightTex && sky.dome.material && sky.dome.material.map !== DDL.nightTex) {
    sky.dome.material.map = DDL.nightTex; sky.dome.material.needsUpdate = true;
  }
  if (sky.sun && sky.sun.visible) sky.sun.visible = false;
  var haze = state.vistaHaze;
  if (haze && haze.material && M.hazeOrig != null && haze.material.opacity !== M.hazeOrig * 0.28) {
    haze.material.opacity = M.hazeOrig * 0.28;
  }
  if (DDL.stars && !DDL.stars.visible) DDL.stars.visible = true;   // 🌌 (?v=147) 층 전환 재적용 뒤에도 별 레이어 유지
}

/* ── 상태 적용 · 토글 ─────────────────────────────────────────── */
function ddlApplyVisibility() {
  var towerV = !!(DDL.master && DDL.towerOn);
  var sphereV = !!(DDL.master && DDL.sphereOn);
  if (DDL.towerGroup) DDL.towerGroup.visible = towerV;
  if (DDL.sphereGroup) DDL.sphereGroup.visible = sphereV;
  /* 📷 (?v=152→154) 사진 미디어파사드 — master && 사진 있음 일 때만.
     ✨ (?v=154) 사진 뒤 어두운 네모(veil)는 없앴다 — 대신 외벽 전체 앰비언트 워시(가산) + 오른쪽 날개 자체 발광 소등 */
  var photoV = !!(DDL.master && DDL_PH.active && DDL_PH.items.length);
  if (DDL_PH.mesh) DDL_PH.mesh.visible = photoV;
  if (DDL_PH.wash) DDL_PH.wash.visible = !!(photoV && DDL_PH.target === 'right_wing');
  DDL_PH.visible = photoV;
  if (!photoV) {
    DDL_PH.wingDim = 0; ddlPhotoWingDimApply(0);
    for (var pk0 in DDL_PH.partDim) DDL_PH.partDim[pk0] = 0;   // ✨ (?v=159) 사진이 없으면 부위별 감광 0 — 테마 빛 전체 복원
    ddlPhotoPartDimApply();
  }
  if (DDL.u && DDL.u.uPhotoDim) DDL.u.uPhotoDim.value = photoV ? 1 : 0;
  DDL.active = towerV || sphereV;
}
function ddlSetMaster(on) {
  on = !!on;
  DDL.master = on;
  if (on) { ddlOnMarket(); ddlApplyMarketUniforms(); }
  if (DDL.u) { DDL.u.uTheme.value = DDL.themeIdx; }
  ddlApplyVisibility();
  ddlApplyMood();
  ddlSyncUI();
  return DDL.master;
}
function ddlSetTheme(idOrIdx) {
  var idx = DDL.themeIdx;
  if (typeof idOrIdx === 'number') idx = idOrIdx;
  else {
    for (var i = 0; i < DDL.THEMES.length; i++) if (DDL.THEMES[i].id === idOrIdx) idx = i;
  }
  idx = Math.max(0, Math.min(DDL.THEMES.length - 1, idx | 0));
  DDL.themeIdx = idx;
  try { localStorage.setItem(DDL.KEY, DDL.THEMES[idx].id); } catch (e) {}
  if (DDL.u) DDL.u.uTheme.value = idx;
  if (DDL.THEMES[idx].id === 'market') ddlOnMarket();
  ddlSyncUI();
  return DDL.THEMES[idx].id;
}
function ddlSetNight(on) {
  DDL.night = !!on;
  ddlApplyMood();
  ddlSyncUI();
  return DDL.night;
}
function ddlSetPart(k, on) {
  if (k === 'tower') DDL.towerOn = !!on;
  else if (k === 'sphere') DDL.sphereOn = !!on;
  ddlApplyVisibility();
  ddlSyncUI();
  return DDL.active;
}
/* 검증용 한 번에 설정 */
function ddlSet(o) {
  if (!o || typeof o !== 'object') return ddlState();
  if (o.theme != null) ddlSetTheme(o.theme);
  if (o.tower != null) ddlSetPart('tower', o.tower);
  if (o.sphere != null) ddlSetPart('sphere', o.sphere);
  if (o.night != null) ddlSetNight(o.night);
  if (o.master != null) ddlSetMaster(o.master);
  return ddlState();
}

/* ── UI ───────────────────────────────────────────────────────── */
function ddlLoadTheme() {
  try {
    var id = localStorage.getItem(DDL.KEY);
    for (var i = 0; i < DDL.THEMES.length; i++) if (DDL.THEMES[i].id === id) { DDL.themeIdx = i; break; }
  } catch (e) {}
}
function ddlPositionPanel() {
  /* ✨ (?v=158) 화면 높이가 낮은 모바일(삼성 인터넷 주소창·툴바 → 가시 높이 ~600px)에서 메뉴판 위쪽(제목·ON/OFF·✕)이
     화면 밖으로 잘려 나가지 않도록, 남은 높이를 계산해 max-height 를 걸고 top >= 12px · 아래 여백 >= 78px 를 보장한다.
     넘치는 내용은 패널 안쪽 스크롤(#ddlPanel overflow-y:auto)로만 내려가고 상단 헤더(.ddl-head sticky)는 항상 보인다. */
  var p = $('ddlPanel'), f = $('fabs');
  if (!p) return;
  var vh = window.innerHeight || document.documentElement.clientHeight || 600;
  var topMin = 12, botMin = 78, maxH = vh - 130;
  if (document.body.classList.contains('tower-view')) {
    var tTop = Math.max(topMin, Math.min(62, vh - 260));
    p.style.top = tTop + 'px'; p.style.bottom = 'auto';
    maxH = Math.min(maxH, vh - tTop - botMin);
  } else {
    var bottom = 72;
    if (f) {
      var r = f.getBoundingClientRect();
      if (r.height > 0) bottom = Math.max(72, Math.round(vh - r.top + 10));
    }
    bottom = Math.min(bottom, Math.max(12, vh - topMin - 200));   // 위쪽 최소 200px 공간은 남긴다
    p.style.top = 'auto';
    p.style.bottom = bottom + 'px';
    maxH = Math.min(maxH, vh - bottom - topMin);
  }
  p.style.maxHeight = Math.max(120, Math.round(maxH)) + 'px';
}
function ddlOpenPanel() {
  var p = $('ddlPanel');
  if (!p) return false;
  ddlPositionPanel();
  p.classList.remove('hidden');
  p.scrollTop = 0;
  document.body.classList.add('ddl-open');
  DDL.panelOpen = true;
  var b = $('btn-dokdolight'); if (b) b.setAttribute('aria-expanded', 'true');
  ddlSyncUI();
  return true;
}
function ddlClosePanel() {
  var p = $('ddlPanel');
  if (p) p.classList.add('hidden');
  document.body.classList.remove('ddl-open');
  DDL.panelOpen = false;
  var b = $('btn-dokdolight'); if (b) b.setAttribute('aria-expanded', 'false');
  return true;
}
function ddlTogglePanel() { return DDL.panelOpen ? ddlClosePanel() : ddlOpenPanel(); }
function ddlSyncUI() {
  var b = $('btn-dokdolight');
  if (b) { b.classList.toggle('on', !!DDL.master); b.setAttribute('aria-pressed', DDL.master ? 'true' : 'false'); }
  var tv = $('ddlTv'); if (tv) tv.classList.toggle('on', !!DDL.master);
  var m = $('ddlMaster');
  if (m) { m.textContent = DDL.master ? 'ON' : 'OFF'; m.classList.toggle('on', !!DDL.master); m.setAttribute('aria-checked', DDL.master ? 'true' : 'false'); }
  var n = $('ddlNight');
  if (n) { n.textContent = DDL.night ? 'ON' : 'OFF'; n.classList.toggle('on', !!DDL.night); n.setAttribute('aria-checked', DDL.night ? 'true' : 'false'); }
  var tc = $('ddlTowerChk'); if (tc) tc.checked = !!DDL.towerOn;
  var sc = $('ddlSphereChk'); if (sc) sc.checked = !!DDL.sphereOn;
  var wrap = $('ddlThemes');
  if (wrap) {
    var bs = wrap.querySelectorAll('[data-ddl-theme]');
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].getAttribute('data-ddl-theme') === DDL.THEMES[DDL.themeIdx].id);
  }
  var note = $('ddlNote');
  if (note) {
    note.textContent = DDL.master
      ? (I18N.t('ddl_on') + [DDL.towerOn ? I18N.t('ddl_note_tower') : '', DDL.sphereOn ? I18N.t('ddl_note_sphere') : '', DDL.night ? I18N.t('ddl_note_night') : ''].filter(Boolean).join(' · '))
      : I18N.t('ddl_note');
  }
  ddlPhotoSyncUI();   // 📷 (?v=152) 사진 레이저 쇼 UI
}
function ddlInitUI() {
  if (DDL.uiBound) return;
  DDL.uiBound = true;
  ddlLoadTheme();
  ddlShared();
  ddlOnMarket();
  var btn = $('btn-dokdolight');
  if (btn) btn.addEventListener('click', function (e) { e.preventDefault(); ddlTogglePanel(); });
  var tv = $('ddlTv');
  if (tv) tv.addEventListener('click', function (e) { e.preventDefault(); ddlTogglePanel(); });
  var x = $('ddlClose'); if (x) x.addEventListener('click', ddlClosePanel);
  var m = $('ddlMaster'); if (m) m.addEventListener('click', function () { ddlSetMaster(!DDL.master); });
  var n = $('ddlNight'); if (n) n.addEventListener('click', function () { ddlSetNight(!DDL.night); });
  var tc = $('ddlTowerChk'); if (tc) tc.addEventListener('change', function () { ddlSetPart('tower', tc.checked); });
  var sc = $('ddlSphereChk'); if (sc) sc.addEventListener('change', function () { ddlSetPart('sphere', sc.checked); });
  var themes = $('ddlThemes');
  if (themes) themes.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-ddl-theme]') : null;
    if (b) ddlSetTheme(b.getAttribute('data-ddl-theme'));
  });
  ddlPhotoInitUI();          // 📷 (?v=152) 사진 올리기·모드·투사 위치·기념샷 저장·미리보기 모달
  /* ✨ (?v=158) 주소창·툴바 접힘/펼침·화면 회전으로 뷰포트 높이가 바뀌면 열려 있는 메뉴판을 다시 뷰포트 안에 맞춘다 */
  window.addEventListener('resize', function () { if (DDL.panelOpen) ddlPositionPanel(); });
  window.addEventListener('orientationchange', function () { setTimeout(function () { if (DDL.panelOpen) ddlPositionPanel(); }, 250); });
  if (DDL.u) DDL.u.uTheme.value = DDL.themeIdx;
  ddlApplyVisibility();
  ddlApplyMarketUniforms();
  ddlSyncUI();
}

/* ── 매 프레임 — animate() 에서 호출. master OFF(접속 기본값)면 첫 줄에서 끝 ── */
function ddlTick(dt) {
  if (!DDL.master || !DDL.u) return;                 // ✨ (?v=146) 기본 OFF — 평소 폰 부담 0
  var phOn = !!(DDL_PH.active && DDL_PH.items.length);
  if (!DDL.active && !DDL.night && !phOn) return;    // 빛 쇼도 밤하늘도 사진도 꺼져 있으면 진행 없음
  DDL.t += dt;
  DDL.u.uTime.value = DDL.t;
  DDL.u.uTickOff.value = DDL.t * 0.018;
  if (DDL.night) ddlNightTick(dt);                   // 🌌 (?v=147) 별 반짝임(uTime) · 별똥별 · 밤하늘 유지
  if (phOn) ddlPhotoTick(dt);                        // 📷 (?v=152) 사진 페이드·슬라이드쇼·레이저 윤곽선 두께
}

/* ── 검증용 상태 ── */
function ddlState() {
  var m = DDL.tick;
  var sky = ddlFindSky();
  return {
    master: !!DDL.master, towerOn: !!DDL.towerOn, sphereOn: !!DDL.sphereOn,
    active: !!DDL.active, night: !!DDL.night, nightApplied: !!(DDL.mood && DDL.mood.on),
    theme: DDL.THEMES[DDL.themeIdx].id, themeIdx: DDL.themeIdx,
    towerVisible: !!(DDL.towerGroup && DDL.towerGroup.visible),
    sphereVisible: !!(DDL.sphereGroup && DDL.sphereGroup.visible),
    panelOpen: !!DDL.panelOpen,
    ticker: { loaded: m.loaded, pnl: m.pnl, count: m.count, win: m.win, lose: m.lose,
              sign: DDL.u ? DDL.u.uSign.value : 0, text: DDL.tickText,
              colorHex: DDL.u ? DDL.u.uMktCol.value.getHexString() : null },
    skyMapNight: !!(sky.dome && DDL.nightTex && sky.dome.material.map === DDL.nightTex),
    sunVisible: sky.sun ? !!sky.sun.visible : null,
    fogHex: state.scene && state.scene.fog && state.scene.fog.color ? state.scene.fog.color.getHexString() : null,
    bgHex: state.scene && state.scene.background && state.scene.background.isColor ? state.scene.background.getHexString() : null,
    towerMeshes: DDL.towerGroup ? DDL.towerGroup.children.length : 0,
    sphereMeshes: DDL.sphereGroup ? DDL.sphereGroup.children.length : 0,
    spherePos: DDL.sphereGroup ? { x: DDL.sphereGroup.position.x, z: DDL.sphereGroup.position.z } : null,
    starsVisible: !!(DDL.stars && DDL.stars.visible),
    starsCount: DDL.stars ? DDL.stars.geometry.attributes.position.count : 0,
    starsBig: DDL.stars ? 26 : 0,
    starDrawCalls: (DDL.stars && DDL.stars.visible) ? 1 : 0,
    starTime: DDL.u ? +DDL.u.uTime.value.toFixed(2) : 0,
    starProj: DDL.starU ? +DDL.starU.uProj.value.toFixed(1) : 0,
    nightTexSize: (DDL.nightTex && DDL.nightTex.image) ? [DDL.nightTex.image.width, DDL.nightTex.image.height] : null,
    meteorVisible: !!(DDL.meteor && DDL.meteor.visible),
    meteorActive: !!(DDL.met && DDL.met.active),
    meteorT: DDL.met ? +DDL.met.t.toFixed(3) : 0,
    meteorNext: DDL.met ? +DDL.met.next.toFixed(2) : 0,
    photo: ddlPhotoState(),                            // 📷 (?v=152) 사진 레이저 쇼 상태
    t: +DDL.t.toFixed(2)
  };
}
function ddlInfo() {
  var info = state.renderer && state.renderer.info && state.renderer.info.render ? state.renderer.info.render : null;
  return { calls: info ? info.calls : null, triangles: info ? info.triangles : null, state: ddlState() };
}
