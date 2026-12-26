/* healing108.js — ?v=160 1단계-B 지연 로딩 청크 · 원본 src/healing108.js · build.py 가 생성(직접 수정하지 말 것) */
(function () {
'use strict';
var G = window.__G;
var AMBIENCE = G.AMBIENCE; var OUT_LAYER = G.OUT_LAYER; var fontOf = G.fontOf; var labCanvasTex = G.labCanvasTex; var maxAniso = G.maxAniso; var roundRect = G.roundRect; var setLayerDeep = G.setLayerDeep; var state = G.state; var toast = G.toast; var TW = G.TW; var twBox = G.twBox; var twCyl = G.twCyl; var twLuxMats = G.twLuxMats; var twMarbleTexture = G.twMarbleTexture; var twRoomMats = G.twRoomMats; var twTextTexture = G.twTextTexture;
/* ══════════════════════════════════════════════════════════════════════════
   🕊️ 108F 「독도 마음 수련원」 (?v=94)
   ──────────────────────────────────────────────────────────────────────────
   2026-12-11 지시: "종교와 관련된 마음수련원을 3곳 만들어 불교·교회·성당,
   더 필요한 곳 있으면 너가 생각해서 더 늘려도 돼" → 4곳 구성(불교·교회·성당 +
   무종교 '별빛 자연 명상실')을 회장님이 "응"으로 승인.

   · 자리  두 날개 타워 사이 허공, SEA 9m + 108×3.5m = 387m (TW.Y108).
          27F(103.5m)·120F(429m)와 겹치는 면이 하나도 없다.
   · 구조  27F 기록관과 같은 방식 — 사방 통유리 + 금장 멀리언, 아래는 대각
          트러스로 두 날개 타워에 매단 유리 상자(외관은 OUT_LAYER).
   · 구성  가운데 로비(나침반 바닥 문양 + 안내 푯말 + 조용한 파도 소리)
          네 귀퉁이에 ① 🪷 불교 하늘 암자 ② ✝️ 교회 작은 예배당
          ③ ⛪ 성당 바닷가 성당 ④ 🌿 별빛 자연 명상실.
          공간 사이는 0.45m 낮은 화단으로만 나눈다 — 중앙 시야·입구·동선을
          막는 벽·기둥은 두지 않는다(회장님 기존 지적).
   · 상호작용  각 공간의 중심물(염주·강단·촛대·명상 매트)을 직접 누르면
          WebAudio 로 합성한 은은한 소리 + 움직임 + '오늘의 한 줄'이 뜬다.
   · 소리  108F 에 있을 때만 조용한 바닷가 파도(아주 낮게)가 흐르고,
          층을 나가면 정리된다. AudioContext 는 AMBIENCE 것을 함께 쓴다
          (폰의 컨텍스트 개수 제한을 넘지 않게).
   ══════════════════════════════════════════════════════════════════════════ */

var H108 = {
  M: null, ext: null, group: null, ready: false,
  /* ① 염주 — 누르면 구슬이 한 바퀴 돈다 */
  beadGroup: null, beadSpin: 0, beadSpeed: 0,
  /* ③ 촛불 — 누르면 환해진다 */
  flames: [], candleLight: null, lit: 0,
  /* ④ 별빛·숨 */
  starMat: null, starGroup: null, breath: null, water: null, waterMat: null,
  /* ② 기도 — 아바타 머리 위 후광 */
  halo: null, haloUntil: 0,
  /* 진행 중인 연출 */
  actKind: '', actUntil: 0, breathT: 0,
  panels: {}, last: {}, hits: {},
  quotes: {
    buddha: [
      '기다림도 수행이요, 비움도 포지션이다',
      '오르는 것을 탐하지 않으면 내리는 것도 두렵지 않다',
      '차트는 소리 없이 말하고, 마음은 조용할 때 듣는다',
      '한 번의 호흡이 한 번의 판단을 맑게 한다',
      '가진 것을 세지 말고, 비울 것을 먼저 비워라',
      '물은 낮은 곳을 채우고, 마음은 빈 곳을 채운다',
      '조급함은 가장 비싼 수수료다',
      '떠난 배를 붙잡지 말고, 올 배를 기다려라',
      '바람이 불면 돛을 다스리고, 파도가 치면 배를 낮춰라',
      '크게 얻으려는 마음이 크게 잃는 길이 된다',
      '마음이 고요하면 만 리도 가깝다',
      '지금 이 순간이 유일하게 내가 있는 자리다'
    ],
    church: [
      '평안을 너희에게 끼치노니 곧 나의 평안을 너희에게 주노라 — 요한복음 14:27',
      '수고하고 무거운 짐 진 자들아 다 내게로 오라 — 마태복음 11:28',
      '너는 마음을 다하여 여호와를 신뢰하고 네 명철을 의지하지 말라 — 잠언 3:5',
      '두려워하지 말라 내가 너와 함께 함이라 — 이사야 41:10',
      '범사에 감사하라 — 데살로니가전서 5:18',
      '너희 염려를 다 주께 맡겨 버리라 — 베드로전서 5:7',
      '여호와는 나의 목자시니 내게 부족함이 없으리로다 — 시편 23:1',
      '내게 능력 주시는 자 안에서 내가 모든 것을 할 수 있느니라 — 빌립보서 4:13',
      '너희는 먼저 그의 나라와 그의 의를 구하라 — 마태복음 6:33',
      '기뻐하는 자들과 함께 기뻐하고 우는 자들과 함께 울라 — 로마서 12:15',
      '오늘 우리에게 일용할 양식을 주시옵고 — 마태복음 6:11'
    ],
    chapel: [
      '촛불 하나가 어둠을 이기면, 마음의 등불도 하나로 충분하다',
      '서두르지 않는 마음이 가장 멀리 간다',
      '오늘 하루, 내게 주어진 것에 감사하는 것으로 시작하자',
      '침묵은 가장 정직한 기도다',
      '작은 불빛을 지키는 사람이 큰 빛을 얻는다',
      '흔들릴 때일수록 중심을 보라',
      '기다릴 줄 아는 마음이 때를 만난다',
      '내일의 걱정을 오늘의 촛불에 태워 보내자',
      '용서는 남을 위한 것이 아니라 나를 놓아주는 일이다',
      '지금 곁에 있는 사람에게 따뜻한 말 한마디를'
    ],
    nature: [
      '들이쉬고 — 내쉬고. 그 사이에 마음이 놓인다',
      '나무는 서두르지 않으면서도 한 해를 다 자란다',
      '파도는 밀려오고 물러나며 바다를 이룬다',
      '빈 마음이 가장 크게 담는다',
      '오늘의 하루도 별처럼 천천히 빛난다',
      '흐린 날에도 하늘은 그 자리에 있다',
      '내 몫의 바람을 타면 되지, 남의 돛을 부러워 말라',
      '멀리 보면 작은 파도는 작은 파도일 뿐이다',
      '몸을 낮추면 보이지 않던 것이 보인다',
      '쉬는 것도 앞으로 가는 한 방법이다',
      '지금 숨 한 번이면 충분하다'
    ]
  }
};

/* ══════════════════════════════════════════════════════════════
   재질 · 캔버스 텍스처
   ══════════════════════════════════════════════════════════════ */
function h108WoodTex(base, seam, seed) {
  var S = 256, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  var c = cv.getContext('2d');
  c.fillStyle = base; c.fillRect(0, 0, S, S);
  var rnd = seed || 7;
  function r() { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; }
  for (var i = 0; i < 110; i++) {
    var x = r() * S;
    c.strokeStyle = 'rgba(0,0,0,' + (0.02 + r() * 0.055).toFixed(3) + ')';
    c.lineWidth = 0.6 + r() * 1.7;
    c.beginPath(); c.moveTo(x, 0);
    c.bezierCurveTo(x + (r() - 0.5) * 7, S * 0.34, x + (r() - 0.5) * 7, S * 0.68, x + (r() - 0.5) * 5, S);
    c.stroke();
  }
  c.strokeStyle = seam; c.globalAlpha = 0.5; c.lineWidth = 1.4;
  for (var p = 0; p <= S; p += 64) { c.beginPath(); c.moveTo(p, 0); c.lineTo(p, S); c.stroke(); }
  c.globalAlpha = 1;
  var t = new THREE.CanvasTexture(cv);
  t.encoding = THREE.sRGBEncoding; t.anisotropy = maxAniso;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function h108MossTex() {
  var S = 256, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  var c = cv.getContext('2d');
  c.fillStyle = '#2c4a2e'; c.fillRect(0, 0, S, S);
  var rnd = 3;
  function r() { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; }
  for (var i = 0; i < 900; i++) {
    var x = r() * S, y = r() * S, s = 0.7 + r() * 1.9;
    c.fillStyle = 'rgba(' + (52 + Math.floor(r() * 60)) + ',' + (92 + Math.floor(r() * 70)) + ',' +
      (58 + Math.floor(r() * 40)) + ',' + (0.25 + r() * 0.5).toFixed(2) + ')';
    c.beginPath(); c.arc(x, y, s, 0, Math.PI * 2); c.fill();
  }
  var t = new THREE.CanvasTexture(cv);
  t.encoding = THREE.sRGBEncoding; t.anisotropy = maxAniso;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function h108Mats() {
  if (H108.M) return H108.M;
  var R = twRoomMats();
  var L = twLuxMats();
  var woodT = h108WoodTex('#6b4526', '#2c1a0e', 11);
  var oakT = h108WoodTex('#8a6238', '#3d2712', 23);
  var mossT = h108MossTex();
  var stoneT = twMarbleTexture('#b7ab92', 'rgba(108,96,76,.55)', 1.9);
  stoneT.encoding = THREE.sRGBEncoding;
  var floorT = twMarbleTexture('#101a26', 'rgba(126,158,188,.12)', 2.2);
  floorT.encoding = THREE.sRGBEncoding;
  floorT.repeat.set(4, 4);
  woodT.repeat.set(2.4, 2.4);
  oakT.repeat.set(3, 3);
  mossT.repeat.set(3, 3);
  stoneT.repeat.set(2.4, 2.4);
  var M = {
    gold: R.gold, goldDark: R.goldDark, glass: R.glass, dark: R.dark,
    champagne: L.champagne, brass: L.brass, ivory: L.ivory, glow: L.glow, leaf: L.leaf, leaf2: L.leaf2,
    floor: new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.72, metalness: 0.06 }),
    wood: new THREE.MeshStandardMaterial({ map: woodT, roughness: 0.68, metalness: 0.04 }),
    oak: new THREE.MeshStandardMaterial({ map: oakT, roughness: 0.7, metalness: 0.04 }),
    plank: new THREE.MeshStandardMaterial({ color: 0x4a2f1c, roughness: 0.66, metalness: 0.05 }),
    mat: new THREE.MeshStandardMaterial({ color: 0xbfae8c, roughness: 0.95, metalness: 0.0 }),
    moss: new THREE.MeshStandardMaterial({ map: mossT, roughness: 0.96, metalness: 0.0 }),
    stone: new THREE.MeshStandardMaterial({ map: stoneT, roughness: 0.42, metalness: 0.06 }),
    tile: new THREE.MeshStandardMaterial({ color: 0x2b3138, roughness: 0.55, metalness: 0.18 }),
    cloth: new THREE.MeshStandardMaterial({ color: 0xf4efe2, roughness: 0.95, metalness: 0.0 }),
    wine: new THREE.MeshStandardMaterial({ color: 0x5a1e27, roughness: 0.92, metalness: 0.02 }),
    navy: new THREE.MeshBasicMaterial({ color: 0x0c1622, fog: false }),
    navyDeep: new THREE.MeshBasicMaterial({ color: 0x080f18, fog: false }),
    /* 넓은 벽·천장은 조명을 받지 않는 Basic — 층마다 켜진 수십 개 불빛에 뜨지 않게 */
    wallWarm: new THREE.MeshBasicMaterial({ color: 0x241a14, fog: false }),
    ceil: new THREE.MeshBasicMaterial({ color: 0x121a24, fog: false, side: THREE.DoubleSide }),
    lamp: new THREE.MeshBasicMaterial({ color: 0xffe6b8, toneMapped: false, fog: false }),
    ember: new THREE.MeshBasicMaterial({ color: 0xff9a3c, toneMapped: false, fog: false }),
    flame: new THREE.MeshBasicMaterial({ color: 0xffd27a, toneMapped: false, fog: false,
      transparent: true, opacity: 0.9 })
  };
  ['navy', 'navyDeep', 'wallWarm', 'ceil'].forEach(function (k) {
    if (M[k] && M[k].color) M[k].color.convertSRGBToLinear();
  });
  ['plank', 'mat', 'tile', 'cloth', 'wine'].forEach(function (k) {
    if (M[k] && M[k].color) M[k].color.convertSRGBToLinear();
  });
  H108.M = M;
  return M;
}

/* 캔버스를 그대로 올린 판 — 글씨가 스스로 빛난다(MeshBasic) */
function h108Panel(w, h, x, y, z, ry) {
  var cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = Math.max(96, Math.round(1024 * h / w));
  var tex = labCanvasTex(cv);
  var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, fog: false,
      side: THREE.FrontSide }));
  m.position.set(x, y, z);
  m.rotation.y = ry || 0;
  return { mesh: m, cv: cv, ctx: cv.getContext('2d'), tex: tex, w: w, h: h, ry: ry || 0 };
}

/* 판 뒤에 단단한 금장/남색 뒷판 — 뒤에서 보면 비치는 글씨 대신 판때기가 보인다 */
function h108PanelBack(g, M, P, mat) {
  var ry = P.ry || 0;
  var back = twBox(P.w + 0.1, P.h + 0.1, 0.07,
    P.mesh.position.x - Math.sin(ry) * 0.06, P.mesh.position.y,
    P.mesh.position.z - Math.cos(ry) * 0.06, mat || M.navyDeep);
  back.rotation.y = ry;
  g.add(back);
  g.add(twBox(P.w + 0.16, 0.05, 0.1, P.mesh.position.x + Math.sin(ry) * 0.02,
    P.mesh.position.y + P.h / 2 + 0.07, P.mesh.position.z + Math.cos(ry) * 0.02, M.gold));
  g.add(twBox(P.w + 0.16, 0.05, 0.1, P.mesh.position.x + Math.sin(ry) * 0.02,
    P.mesh.position.y - P.h / 2 - 0.07, P.mesh.position.z + Math.cos(ry) * 0.02, M.gold));
  return back;
}

function h108Wrap(c, text, maxW) {
  var words = String(text).split(' ');
  var lines = [], cur = '';
  for (var i = 0; i < words.length; i++) {
    var t = cur ? cur + ' ' + words[i] : words[i];
    if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = words[i]; }
    else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

/* '오늘의 한 줄' 판 — 제목 + 본문(자동 줄바꿈) + 안내 */
function h108DrawLine(P, title, text, color) {
  var c = P.ctx, W = P.cv.width, Hh = P.cv.height;
  c.clearRect(0, 0, W, Hh);
  c.fillStyle = 'rgba(8,14,22,0.82)';
  roundRect(c, 8, 8, W - 16, Hh - 16, 30); c.fill();
  c.strokeStyle = color || '#d8b344'; c.lineWidth = 3;
  roundRect(c, 8, 8, W - 16, Hh - 16, 30); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  var titleSize = Math.round(Hh * (title ? 0.155 : 0));
  if (title) {
    c.fillStyle = color || '#e7cd77';
    c.font = '800 ' + titleSize + 'px ' + fontOf();
    while (titleSize > 10 && c.measureText(title).width > W - 90) {
      titleSize -= 2;
      c.font = '800 ' + titleSize + 'px ' + fontOf();
    }
    c.fillText(title, W / 2, Math.round(Hh * 0.19));
  }
  /* 본문 — 들어갈 때까지 글자를 줄인다 */
  var size = Math.round(Hh * 0.30);
  var lines = [];
  for (var k = 0; k < 8; k++) {
    c.font = '700 ' + size + 'px ' + fontOf();
    lines = h108Wrap(c, text, W - 120);
    if (lines.length <= 2) break;
    size -= Math.max(2, Math.round(size * 0.09));
  }
  c.fillStyle = '#f6efdd';
  c.font = '700 ' + size + 'px ' + fontOf();
  var baseY = Hh * (title ? 0.60 : 0.52);
  var lh = size * 1.24;
  var y0 = baseY - (lines.length - 1) * lh * 0.5;
  for (var i = 0; i < lines.length; i++) c.fillText(lines[i], W / 2, y0 + i * lh);
  P.tex.needsUpdate = true;
}

/* ══════════════════════════════════════════════════════════════
   소리 — 합성만 쓴다(파일 없음). 108F 에서만 흐른다
   ══════════════════════════════════════════════════════════════ */
var H108_AUD = {
  ctx: null, sfx: null, amb: null, ambGain: null, srcs: [],
  want: false, running: false, lastTry: 0, noiseBuf: null,

  ctxGet: function () {
    if (H108_AUD.ctx) return H108_AUD.ctx;
    var c = null;
    /* 폰의 AudioContext 개수 제한을 넘지 않도록 2층 파도 소리의 컨텍스트를 함께 쓴다 */
    try { if (typeof AMBIENCE !== 'undefined' && AMBIENCE && AMBIENCE.ensure) c = AMBIENCE.ensure(); } catch (e) { c = null; }
    if (!c) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      c = new AC();
    }
    H108_AUD.ctx = c;
    var s = c.createGain(); s.gain.value = 0.9; s.connect(c.destination);
    H108_AUD.sfx = s;
    return c;
  },
  unlock: function () {
    var c = H108_AUD.ctxGet();
    if (!c) return null;
    if (c.state !== 'running') { try { c.resume().catch(function () {}); } catch (e) {} }
    return c;
  },
  noise: function (sec) {
    var c = H108_AUD.ctxGet();
    if (!c) return null;
    if (H108_AUD.noiseBuf && H108_AUD.noiseBuf.duration >= sec) return H108_AUD.noiseBuf;
    var sr = c.sampleRate || 44100, len = Math.floor(sr * Math.max(2, sec));
    var buf = c.createBuffer(1, len, sr), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    H108_AUD.noiseBuf = buf;
    return buf;
  },

  /* ① 목탁 — 낮고 부드러운 나무 울림 두 번 */
  moktak: function () {
    var c = H108_AUD.unlock(); if (!c) return;
    var t0 = c.currentTime + 0.02;
    [0, 0.42].forEach(function (off, idx) {
      var t = t0 + off;
      var o = c.createOscillator(); o.type = 'triangle';
      o.frequency.setValueAtTime(392, t);
      o.frequency.exponentialRampToValueAtTime(268, t + 0.10);
      var g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(idx ? 0.30 : 0.42, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1000; lp.Q.value = 0.7;
      o.connect(g); g.connect(lp); lp.connect(H108_AUD.sfx);
      o.start(t); o.stop(t + 0.36);
      /* 나무를 두드리는 짧은 숨 */
      var n = c.createBufferSource(); n.buffer = H108_AUD.noise(0.06);
      var ng = c.createGain();
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.exponentialRampToValueAtTime(0.13, t + 0.008);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
      var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1250; bp.Q.value = 1.1;
      n.connect(bp); bp.connect(ng); ng.connect(H108_AUD.sfx);
      n.start(t); n.stop(t + 0.07);
    });
  },

  /* ② 파이프오르간 화음 — 따뜻한 장3화음, 은은하게 2.6초 */
  organ: function () {
    var c = H108_AUD.unlock(); if (!c) return;
    var t0 = c.currentTime + 0.03;
    var freqs = [261.63, 329.63, 392.00, 523.25];
    var gains = [0.16, 0.13, 0.12, 0.07];
    freqs.forEach(function (f, i) {
      var o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      var o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2;   // 부드러운 배음
      var g = c.createGain(), g2 = c.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(gains[i], t0 + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.7);
      g2.gain.setValueAtTime(0.0001, t0);
      g2.gain.linearRampToValueAtTime(gains[i] * 0.22, t0 + 0.2);
      g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.1);
      var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
      o.connect(g); o2.connect(g2); g.connect(lp); g2.connect(lp); lp.connect(H108_AUD.sfx);
      o.start(t0); o2.start(t0); o.stop(t0 + 2.8); o2.stop(t0 + 2.2);
    });
  },

  /* ③ 성당 종 — 맑은 배음이 길게 사라진다 */
  bell: function () {
    var c = H108_AUD.unlock(); if (!c) return;
    var t0 = c.currentTime + 0.02;
    [[587.33, 0.20, 3.4], [1174.7, 0.10, 2.6], [1760.0, 0.055, 1.9], [2349.3, 0.03, 1.3]]
      .forEach(function (p) {
        var o = c.createOscillator(); o.type = 'sine'; o.frequency.value = p[0];
        var g = c.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(p[1], t0 + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + p[2]);
        o.connect(g); g.connect(H108_AUD.sfx);
        o.start(t0); o.stop(t0 + p[2] + 0.05);
      });
  },

  /* ④ 바람 한 줄기 + 물방울 두 방울 */
  nature: function () {
    var c = H108_AUD.unlock(); if (!c) return;
    var t0 = c.currentTime + 0.02;
    var n = c.createBufferSource(); n.buffer = H108_AUD.noise(2.6); n.loop = true;
    var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(420, t0);
    bp.frequency.linearRampToValueAtTime(880, t0 + 1.2); bp.Q.value = 0.9;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.10, t0 + 0.9);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.6);
    n.connect(bp); bp.connect(g); g.connect(H108_AUD.sfx);
    n.start(t0); n.stop(t0 + 2.7);
    [[0.55, 1150], [1.35, 880]].forEach(function (d) {
      var t = t0 + d[0];
      var o = c.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(d[1], t);
      o.frequency.exponentialRampToValueAtTime(d[1] * 0.42, t + 0.13);
      var gg = c.createGain();
      gg.gain.setValueAtTime(0.0001, t);
      gg.gain.exponentialRampToValueAtTime(0.11, t + 0.012);
      gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(gg); gg.connect(H108_AUD.sfx);
      o.start(t); o.stop(t + 0.24);
    });
  },

  /* 조용한 바닷가 파도 — 아주 낮게, 천천히 밀려왔다 빠진다 */
  ambStart: function () {
    H108_AUD.want = true;
    var c = H108_AUD.ctxGet();
    if (!c) return;
    H108_AUD.lastTry = Date.now();
    var go = function () {
      if (!H108_AUD.want) return;
      if (H108_AUD.running && H108_AUD.ambGain) {
        var tt = c.currentTime;
        H108_AUD.ambGain.gain.cancelScheduledValues(tt);
        H108_AUD.ambGain.gain.setValueAtTime(Math.max(0.0001, H108_AUD.ambGain.gain.value), tt);
        H108_AUD.ambGain.gain.linearRampToValueAtTime(0.055, tt + 2.4);
        return;
      }
      var sr = c.sampleRate || 44100, len = Math.floor(sr * 10), fade = Math.floor(sr * 1.2);
      var buf = c.createBuffer(2, len, sr);
      for (var ch = 0; ch < 2; ch++) {
        var tmp = new Float32Array(len + fade), last = 0, peak = 0;
        for (var i = 0; i < len + fade; i++) {
          last = (last + 0.016 * (Math.random() * 2 - 1)) / 1.016;
          tmp[i] = last;
          if (Math.abs(last) > peak) peak = Math.abs(last);
        }
        var k = peak > 1e-6 ? 0.65 / peak : 1;
        var d = buf.getChannelData(ch);
        for (var j = 0; j < len; j++) d[j] = tmp[j] * k;
        for (var f = 0; f < fade; f++) {
          var m = f / fade;
          d[f] = (tmp[f] * m + tmp[len + f] * (1 - m)) * k;
        }
      }
      var master = c.createGain(); master.gain.value = 0.0001;
      var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300; lp.Q.value = 0.5;
      var body = c.createBiquadFilter(); body.type = 'peaking';
      body.frequency.value = 130; body.Q.value = 0.9; body.gain.value = 5;
      master.connect(body); body.connect(lp); lp.connect(c.destination);
      var src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      var sg = c.createGain(); sg.gain.value = 0.34;
      var lfo = c.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 1 / 9.5;
      var lg = c.createGain(); lg.gain.value = 0.10;
      lfo.connect(lg); lg.connect(sg.gain);
      src.connect(sg); sg.connect(master);
      src.start(); lfo.start();
      H108_AUD.amb = src; H108_AUD.ambGain = master; H108_AUD.srcs = [src, lfo];
      var t = c.currentTime;
      master.gain.linearRampToValueAtTime(0.055, t + 2.6);
      H108_AUD.running = true;
    };
    if (c.state === 'suspended') c.resume().then(go).catch(function () {});
    else go();
  },
  ambStop: function () {
    H108_AUD.want = false;
    var c = H108_AUD.ctx;
    if (!c || !H108_AUD.ambGain) { H108_AUD.running = false; return; }
    var t = c.currentTime;
    try {
      H108_AUD.ambGain.gain.cancelScheduledValues(t);
      H108_AUD.ambGain.gain.setValueAtTime(Math.max(0.0001, H108_AUD.ambGain.gain.value), t);
      H108_AUD.ambGain.gain.linearRampToValueAtTime(0.0001, t + 1.2);
    } catch (e) {}
    var srcs = H108_AUD.srcs.slice();
    H108_AUD.srcs = [];
    setTimeout(function () {
      srcs.forEach(function (s) { try { s.stop(); } catch (e) {} });
    }, 1400);
    H108_AUD.amb = null; H108_AUD.ambGain = null; H108_AUD.running = false;
  },
  tick: function () {
    if (!H108_AUD.want) return;
    var c = H108_AUD.ctx;
    if (!c) return;
    if (c.state !== 'running' || !H108_AUD.running) {
      var now = Date.now();
      if (now - H108_AUD.lastTry > 1600) H108_AUD.ambStart();
    }
  }
};

/* ══════════════════════════════════════════════════════════════
   외관 — 허공에 매단 유리 상자 (OUT_LAYER)
   ══════════════════════════════════════════════════════════════ */
function h108Strut(x1, y1, z1, x2, y2, z2, r, mat) {
  var a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2);
  var d = new THREE.Vector3().subVectors(b, a);
  var len = d.length();
  var m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
  m.position.copy(a).add(d.multiplyScalar(0.5));
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return m;
}

function h108BuildExterior() {
  var R = TW.H108, Y = R.y, H = R.h, M = h108Mats();
  var g = new THREE.Group();
  g.name = 'healing108-exterior';
  state.scene.add(g);
  H108.ext = g;
  var w = R.x1 - R.x0, d = R.z1 - R.z0, cx = 0, cz = (R.z0 + R.z1) / 2;

  /* 밑면 — 금장 테두리로 마감한 슬래브 */
  g.add(twBox(w + 0.2, 0.8, d + 0.2, cx, Y - 1.0, cz, M.navyDeep));
  g.add(twBox(w + 0.5, 0.16, d + 0.5, cx, Y - 0.58, cz, M.goldDark));
  g.add(twBox(w + 0.6, 0.1, d + 0.6, cx, Y - 1.42, cz, M.gold));

  /* 사방 통유리 + 금장 멀리언 */
  [R.z0, R.z1].forEach(function (z) {
    g.add(twBox(w, H, 0.07, cx, Y + H / 2, z, M.glass));
  });
  [R.x0, R.x1].forEach(function (x) {
    g.add(twBox(0.07, H, d, x, Y + H / 2, cz, M.glass));
  });
  for (var bx = R.x0; bx <= R.x1 + 0.01; bx += 2.1) {
    g.add(twBox(0.1, H, 0.1, bx, Y + H / 2, R.z0, M.goldDark));
    g.add(twBox(0.1, H, 0.1, bx, Y + H / 2, R.z1, M.goldDark));
  }
  for (var bz = R.z0; bz <= R.z1 + 0.01; bz += 2.1) {
    g.add(twBox(0.1, H, 0.1, R.x0, Y + H / 2, bz, M.goldDark));
    g.add(twBox(0.1, H, 0.1, R.x1, Y + H / 2, bz, M.goldDark));
  }
  /* 천장 띠 — 가운데 12×12m 천창(사각)은 뚫어 하늘·별이 보이게 한다 */
  var hole = 12.0, hh = hole / 2;
  var bandY = Y + H + 0.04;
  var bsz = (d / 2 - hh);
  g.add(twBox(w, 0.2, bsz, cx, bandY, cz - hh - bsz / 2, M.ceil));
  g.add(twBox(w, 0.2, bsz, cx, bandY, cz + hh + bsz / 2, M.ceil));
  var bsx = (w / 2 - hh);
  g.add(twBox(bsx, 0.2, hole, cx - hh - bsx / 2, bandY, cz, M.ceil));
  g.add(twBox(bsx, 0.2, hole, cx + hh + bsx / 2, bandY, cz, M.ceil));
  /* 천창 테두리 금장 — 사각 개구부 네 변 */
  g.add(twBox(hole + 0.6, 0.12, 0.3, cx, Y + H + 0.12, cz - hh, M.gold));
  g.add(twBox(hole + 0.6, 0.12, 0.3, cx, Y + H + 0.12, cz + hh, M.gold));
  g.add(twBox(0.3, 0.12, hole + 0.6, cx - hh, Y + H + 0.12, cz, M.gold));
  g.add(twBox(0.3, 0.12, hole + 0.6, cx + hh, Y + H + 0.12, cz, M.gold));
  /* 바깥 난간 — 네 변만 세워 천창을 가리지 않는다 */
  g.add(twBox(w + 1.0, 0.62, 0.5, cx, Y + H + 0.31, R.z0 - 0.05, M.navyDeep));
  g.add(twBox(w + 1.0, 0.62, 0.5, cx, Y + H + 0.31, R.z1 + 0.05, M.navyDeep));
  g.add(twBox(0.5, 0.62, d + 0.6, R.x0 - 0.05, Y + H + 0.31, cz, M.navyDeep));
  g.add(twBox(0.5, 0.62, d + 0.6, R.x1 + 0.05, Y + H + 0.31, cz, M.navyDeep));
  g.add(twBox(w + 1.1, 0.12, 0.62, cx, Y + H + 0.66, R.z0 - 0.05, M.gold));
  g.add(twBox(w + 1.1, 0.12, 0.62, cx, Y + H + 0.66, R.z1 + 0.05, M.gold));
  g.add(twBox(0.62, 0.12, d + 0.7, R.x0 - 0.05, Y + H + 0.66, cz, M.gold));
  g.add(twBox(0.62, 0.12, d + 0.7, R.x1 + 0.05, Y + H + 0.66, cz, M.gold));

  /* 두 날개 타워와 잇는 유리 복도 — 상자 북쪽 벽에서 타워 안쪽 면(x ±20.4)으로 */
  [-1, 1].forEach(function (sd) {
    var x0 = sd * (w / 2), x1 = sd * 20.4, mx = (x0 + x1) / 2, len = Math.abs(x1 - x0) + 0.2;
    var cz2 = R.z0 - 2.2;
    g.add(twBox(len, 0.34, 3.0, mx, Y - 0.17, cz2, M.navy));
    g.add(twBox(len, 0.1, 3.1, mx, Y + 0.04, cz2, M.goldDark));
    [cz2 - 1.5, cz2 + 1.5].forEach(function (z) {
      g.add(twBox(len, 2.8, 0.06, mx, Y + 1.5, z, M.glass));
      g.add(twBox(len, 0.06, 0.08, mx, Y + 2.9, z, M.gold));
    });
    g.add(twBox(len, 0.3, 3.0, mx, Y + 3.1, cz2, M.navyDeep));
    g.add(h108Strut(x0, Y - 0.3, cz2 - 1.3, x1, Y - 2.4, cz2 - 1.3, 0.09, M.goldDark));
    g.add(h108Strut(x0, Y - 0.3, cz2 + 1.3, x1, Y - 2.4, cz2 + 1.3, 0.09, M.goldDark));
  });
  /* 상자를 받치는 대각 트러스 4개 */
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) {
    g.add(h108Strut(q[0] * (w / 2 - 1), Y - 1.4, R.z0 + 1.6 + (q[1] > 0 ? 4 : 0),
      q[0] * 20.2, Y + 6.4, -7.6, 0.11, M.goldDark));
  });

  /* 간판 — 남쪽·동쪽에서 보인다 */
  var sign = new THREE.Mesh(new THREE.PlaneGeometry(13.0, 1.05),
    new THREE.MeshBasicMaterial({
      map: twTextTexture([{ text: '108F  독도 마음 수련원 · 불교 · 교회 · 성당 · 별빛 명상', size: 62, color: '#ffe9b0' }],
        { W: 1600, H: 130, bg: 'rgba(6,14,24,.0)' }),
      transparent: true, toneMapped: false, fog: false
    }));
  sign.position.set(cx, Y + H + 1.4, R.z1 + 0.6);
  g.add(sign);
  var signE = sign.clone();
  signE.position.set(R.x1 + 0.6, Y + H + 1.4, cz);
  signE.rotation.y = Math.PI / 2;
  g.add(signE);

  setLayerDeep(g, OUT_LAYER);
  g.traverse(function (o) { if (o.isLight) o.layers.enable(OUT_LAYER); });
  return g;
}

/* ══════════════════════════════════════════════════════════════
   내부 — 바닥·천장·가운데 로비
   ══════════════════════════════════════════════════════════════ */
/* 바닥 문양 — 네 공간으로 이어지는 나침반 */
function h108DrawMedallion(P) {
  var c = P.ctx, W = P.cv.width;
  c.clearRect(0, 0, W, W);
  var g = c.createRadialGradient(W / 2, W / 2, W * 0.05, W / 2, W / 2, W * 0.5);
  g.addColorStop(0, 'rgba(36,52,72,0.96)');
  g.addColorStop(1, 'rgba(14,23,34,0.96)');
  c.fillStyle = g;
  c.beginPath(); c.arc(W / 2, W / 2, W * 0.485, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#d8b344'; c.lineWidth = 5;
  c.beginPath(); c.arc(W / 2, W / 2, W * 0.462, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 2; c.strokeStyle = 'rgba(216,179,68,.55)';
  c.beginPath(); c.arc(W / 2, W / 2, W * 0.30, 0, Math.PI * 2); c.stroke();
  /* 4방위 이름 */
  c.textAlign = 'center'; c.textBaseline = 'middle';
  /* 캔버스 위쪽 = 북쪽, 왼쪽 = 서쪽 — 남쪽에서 들어오는 사람이 바닥 글씨를 바로 읽는다 */
  var labels = [
    ['🪷 불교 · 하늘 암자', -0.79, -0.79],
    ['✝️ 교회 · 작은 예배당', 0.79, -0.79],
    ['⛪ 성당 · 바닷가 성당', -0.79, 0.79],
    ['🌿 별빛 자연 명상', 0.79, 0.79]
  ];
  labels.forEach(function (L) {
    c.fillStyle = '#f3e4b8';
    c.font = '800 ' + Math.round(W * 0.052) + 'px ' + fontOf();
    c.fillText(L[0], W / 2 + L[1] * W * 0.30, W / 2 + L[2] * W * 0.30);
  });
  c.fillStyle = '#ffe9b0';
  c.font = '900 ' + Math.round(W * 0.058) + 'px ' + fontOf();
  c.fillText('🕊️ 독도 마음 수련원', W / 2, W / 2 - W * 0.02);
  c.fillStyle = 'rgba(240,232,210,.9)';
  c.font = '700 ' + Math.round(W * 0.040) + 'px ' + fontOf();
  c.fillText('편한 곳에서 마음을 쉬어 가세요', W / 2, W / 2 + W * 0.07);
  P.tex.needsUpdate = true;
}

function h108BuildLobby(g, M, Y) {
  var R = TW.H108;
  var LZ = 7.4;                      // 네 공간이 만나는 십자 통로의 한가운데
  /* 바닥 문양 — 두 공간 사이를 잇는 타원(복도 폭에 맞춘다) */
  var med = h108Panel(6.4, 6.4, 0, Y + 0.028, LZ, 0);
  med.mesh.rotation.x = -Math.PI / 2;     // 바닥에 눕힌다
    med.mesh.scale.set(1, 0.60, 1);
  med.mesh.material.depthWrite = false;
  g.add(med.mesh);
  h108DrawMedallion(med);
  H108.panels.medallion = med;

  /* 네 공간으로 이어지는 금장 길 */
  [[-8.6, 0.0], [8.6, 0.0], [-8.6, 14.4], [8.6, 14.4]].forEach(function (p) {
    var dx = p[0], dz = p[1] - LZ;
    var a = Math.atan2(dx, dz);
    var startR = 2.2, len = Math.max(1.0, Math.hypot(dx, dz) - startR - 2.6);
    var strip = twBox(0.5, 0.02, len, Math.sin(a) * (startR + len / 2), Y + 0.022,
      LZ + Math.cos(a) * (startR + len / 2), M.goldDark);
    strip.rotation.y = a;
    g.add(strip);
  });

  /* 안내 푯말 — 엘리베이터에서 나와 오른쪽, 동선을 막지 않는 자리 */
  var sign = h108Panel(1.9, 1.16, 2.95, Y + 1.62, 17.7, 0);
  g.add(sign.mesh);
  h108PanelBack(g, M, sign);
  h108DrawLine(sign, '🕊️ 108F 독도 마음 수련원',
    '네 곳의 수련 공간 — 염주 · 강단 · 촛대 · 명상 매트를 직접 눌러 보세요', '#e7cd77');
  H108.panels.info = sign;
  g.add(twBox(0.09, 1.62, 0.09, 2.95, Y + 0.81, 17.62, M.goldDark));
  g.add(twCyl(2.95, 17.62, 0.26, Y, 0.05, 12, M.gold, 0.26));
  state.colliders.push({ type: 'circle', x: 2.95, z: 17.62, r: 0.3, level: 108 });
}

function h108BuildShell(g, M, Y) {
  var R = TW.H108, H = R.h;
  var w = R.x1 - R.x0, d = R.z1 - R.z0, cx = 0, cz = (R.z0 + R.z1) / 2;

  /* 바닥 (윗면 = 걷는 높이) */
  var slab = twBox(w, 0.5, d, cx, Y - 0.25, cz, M.floor);
  g.add(slab);
  g.updateMatrixWorld(true);
  TW.Y108_WALK = Math.round(new THREE.Box3().setFromObject(slab).max.y * 1000) / 1000;

  /* 바닥 상감 — 중앙을 가로지르는 금장 띠 */
  g.add(twBox(w - 1.0, 0.02, 0.06, cx, Y + 0.012, R.z1 - 2.2, M.goldDark));
  g.add(twBox(w - 1.0, 0.02, 0.06, cx, Y + 0.012, R.z0 + 2.2, M.goldDark));

  /* 천장 — 가운데 12×12m 는 하늘로 뚫린 사각 천창(코너까지 빈틈 없이 덮는다) */
  var cw = w, cd = d, hole = 12.0, hh = hole / 2;
  var cy = Y + H - 0.12;
  var cM = new THREE.MeshBasicMaterial({ color: 0x1e2836, side: THREE.DoubleSide, fog: false });
  cM.color.convertSRGBToLinear();
  var sz = (cd / 2 - hh);
  g.add(twBox(cw, 0.24, sz, cx, cy, cz - hh - sz / 2, cM));
  g.add(twBox(cw, 0.24, sz, cx, cy, cz + hh + sz / 2, cM));
  var sx = (cw / 2 - hh);
  g.add(twBox(sx, 0.24, hole, cx - hh - sx / 2, cy, cz, cM));
  g.add(twBox(sx, 0.24, hole, cx + hh + sx / 2, cy, cz, cM));
  /* 천창 금장 테두리 */
  g.add(twBox(hole + 0.5, 0.1, 0.24, cx, cy - 0.02, cz - hh, M.gold));
  g.add(twBox(hole + 0.5, 0.1, 0.24, cx, cy - 0.02, cz + hh, M.gold));
  g.add(twBox(0.24, 0.1, hole + 0.5, cx - hh, cy - 0.02, cz, M.gold));
  g.add(twBox(0.24, 0.1, hole + 0.5, cx + hh, cy - 0.02, cz, M.gold));
  /* 은은한 코브 조명 4줄 */
  [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (q) {
    var len = q[0] ? d - 2.4 : w - 2.4;
    var bx = q[0] ? cx + q[0] * (w / 2 - 1.1) : cx;
    var bz = q[1] ? cz + q[1] * (d / 2 - 1.1) : cz;
    var barL = q[0] ? twBox(0.14, 0.05, len, bx, Y + H - 0.42, bz, M.lamp)
                    : twBox(len, 0.05, 0.14, bx, Y + H - 0.42, bz, M.lamp);
    g.add(barL);
  });

  /* 벽 충돌 — 사방 통유리 (108F) */
  state.colliders.push({ type: 'box', x: R.x0, z: cz, hw: 0.3, hd: d / 2, level: 108 });
  state.colliders.push({ type: 'box', x: R.x1, z: cz, hw: 0.3, hd: d / 2, level: 108 });
  state.colliders.push({ type: 'box', x: cx, z: R.z0, hw: w / 2, hd: 0.32, level: 108 });
  state.colliders.push({ type: 'box', x: cx, z: R.z1, hw: w / 2, hd: 0.32, level: 108 });

  /* 조명 — 부드러운 하늘빛 + 네 공간의 따뜻한 등불 */
  var hemi = new THREE.HemisphereLight(0xeaf6ff, 0x36485c, 0.55);
  hemi.position.set(cx, Y + 5, cz);
  g.add(hemi);
  var amb = new THREE.AmbientLight(0xbcd6e8, 0.2);
  g.add(amb);
}

/* 공간 사이 낮은 화단 — 가운데 2.4m 는 비워 동선을 막지 않는다 */
function h108Hedge(g, M, Y, x0, z0, x1, z1, gapC, gapW) {
  var horiz = Math.abs(z1 - z0) < 0.01;
  var len = horiz ? Math.abs(x1 - x0) : Math.abs(z1 - z0);
  var cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  var segs = [];
  if (horiz) {
    var g0 = gapC - gapW / 2, g1 = gapC + gapW / 2;
    segs.push([Math.min(x0, x1), g0], [g1, Math.max(x0, x1)]);
    segs.forEach(function (s) {
      var l = s[1] - s[0];
      if (l <= 0.1) return;
      var mx = (s[0] + s[1]) / 2;
      g.add(twBox(l, 0.42, 0.72, mx, Y + 0.21, cz, M.plank));
      g.add(twBox(l, 0.12, 0.78, mx, Y + 0.47, cz, M.leaf));
      state.colliders.push({ type: 'box', x: mx, z: cz, hw: l / 2, hd: 0.42, level: 108 });
    });
  } else {
    var h0 = gapC - gapW / 2, h1 = gapC + gapW / 2;
    segs.push([Math.min(z0, z1), h0], [h1, Math.max(z0, z1)]);
    segs.forEach(function (s) {
      var l = s[1] - s[0];
      if (l <= 0.1) return;
      var mz = (s[0] + s[1]) / 2;
      g.add(twBox(0.72, 0.42, l, cx, Y + 0.21, mz, M.plank));
      g.add(twBox(0.78, 0.12, l, cx, Y + 0.47, mz, M.leaf));
      state.colliders.push({ type: 'box', x: cx, z: mz, hw: 0.42, hd: l / 2, level: 108 });
    });
  }
}

/* 공간 이름판 — 눈높이 위(3.0m), 중앙 시야를 가리지 않는 크기 */
function h108NamePlate(g, M, Y, text, x, z, ry, color) {
  var P = h108Panel(2.5, 0.66, x, Y + 3.02, z, ry);
  g.add(P.mesh);
  h108DrawLine(P, '', text, color || '#e7cd77');
  /* 판 뒤 얇은 금장 테 — 판의 법선(sin ry, 0, cos ry) 반대쪽에 둔다 */
  var back = twBox(2.56, 0.72, 0.05, x - Math.sin(ry) * 0.07, Y + 3.02,
    z - Math.cos(ry) * 0.07, M.goldDark);
  back.rotation.y = ry;
  g.add(back);
  return P;
}

/* ══════════════════════════════════════════════════════════════
   ① 🪷 불교 · 독도 하늘 암자
   ══════════════════════════════════════════════════════════════ */
function h108BuildBuddha(g, M, Y) {
  var cx = -8.6, cz = 0.0;
  var x0 = -13.8, x1 = -3.4, z0 = -5.4, z1 = 5.4;

  /* 바닥 — 원목 + 가운데 돗자리 */
  g.add(twBox(x1 - x0 - 0.5, 0.04, z1 - z0 - 0.5, cx, Y + 0.02, cz, M.wood));
  g.add(twBox(6.4, 0.035, 6.6, cx, Y + 0.048, cz + 0.2, M.mat));

  /* 한옥 기둥 4개 + 기와 지붕 */
  [[cx - 3.4, cz - 3.6], [cx + 3.4, cz - 3.6], [cx - 3.4, cz + 3.4], [cx + 3.4, cz + 3.4]]
    .forEach(function (p) {
      g.add(twBox(0.2, 3.5, 0.2, p[0], Y + 1.75, p[1], M.plank));
      g.add(twBox(0.3, 0.1, 0.3, p[0], Y + 3.52, p[1], M.tile));
      state.colliders.push({ type: 'circle', x: p[0], z: p[1], r: 0.26, level: 108 });
    });
  /* 지붕 — 두 장의 경사 판 + 용마루 */
  [-1, 1].forEach(function (s) {
    var roof = twBox(8.6, 0.2, 3.5, cx, Y + 4.05, cz + s * 1.55, M.tile);
    roof.rotation.x = s * 0.34;
    g.add(roof);
    var eave = twBox(8.9, 0.12, 0.4, cx, Y + 3.78, cz + s * 3.15, M.tile);
    g.add(eave);
    g.add(twBox(8.92, 0.05, 0.42, cx, Y + 3.84, cz + s * 3.15, M.goldDark));
  });
  g.add(twBox(8.9, 0.26, 0.4, cx, Y + 4.36, cz, M.tile));
  /* 한옥 내부 천장 — 들보와 원목 천장(지붕 밑면이 검은 구멍처럼 보이지 않게) */
  g.add(twBox(7.4, 0.1, 7.0, cx, Y + 3.46, cz, M.plank));
  [-2.2, 0, 2.2].forEach(function (dz) {
    g.add(twBox(7.6, 0.16, 0.18, cx, Y + 3.38, cz + dz - 0.1, M.tile));
  });
  g.add(twBox(7.5, 0.08, 0.1, cx, Y + 3.3, cz - 3.4, M.goldDark));

  /* 따뜻한 등불 두 개 */
  [-1, 1].forEach(function (s) {
    g.add(twBox(0.04, 0.5, 0.04, cx + s * 2.1, Y + 3.55, cz - 2.9, M.goldDark));
    var lantern = twCyl(cx + s * 2.1, cz - 2.9, 0.17, Y + 2.94, 0.34, 14, M.lamp, 0.17);
    g.add(lantern);
    g.add(twCyl(cx + s * 2.1, cz - 2.9, 0.19, Y + 2.9, 0.05, 14, M.goldDark, 0.19));
  });

  /* 불단 — 작은 석탑과 연꽃 */
  g.add(twBox(2.0, 0.5, 0.72, cx, Y + 0.25, cz - 3.1, M.plank));
  g.add(twBox(2.06, 0.06, 0.78, cx, Y + 0.52, cz - 3.1, M.goldDark));
  var px = cx - 0.55, pz = cz - 3.1;
  g.add(twBox(0.62, 0.12, 0.62, px, Y + 0.59, pz, M.stone));
  g.add(twBox(0.44, 0.32, 0.44, px, Y + 0.81, pz, M.stone));
  g.add(twCyl(px, pz, 0.3, Y + 0.97, 0.1, 8, M.stone, 0.22));
  g.add(twBox(0.3, 0.26, 0.3, px, Y + 1.15, pz, M.stone));
  g.add(twCyl(px, pz, 0.1, Y + 1.28, 0.24, 8, M.gold, 0.02));
  /* 연꽃 그릇 */
  var bx = cx + 0.62;
  g.add(twCyl(bx, pz, 0.34, Y + 0.55, 0.16, 16, M.brass, 0.4));
  for (var i = 0; i < 7; i++) {
    var a = i * Math.PI * 2 / 7;
    var petal = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xe9a7bd, roughness: 0.75, metalness: 0.0 }));
    petal.material.color.convertSRGBToLinear();
    petal.scale.set(1, 0.55, 1.5);
    petal.position.set(bx + Math.sin(a) * 0.12, Y + 0.74, pz + Math.cos(a) * 0.12);
    g.add(petal);
  }
  state.colliders.push({ type: 'box', x: cx, z: cz - 3.1, hw: 1.05, hd: 0.42, level: 108 });

  /* 염주 — 누르면 구슬이 한 바퀴 도는 큰 마음 구슬 */
  var bg = new THREE.Group();
  bg.position.set(cx, Y + 1.45, cz + 0.2);
  g.add(bg);
  var woodMat = new THREE.MeshStandardMaterial({ color: 0x8a5a2c, roughness: 0.45, metalness: 0.12 });
  woodMat.color.convertSRGBToLinear();
  var beadN = 30;
  for (var b = 0; b < beadN; b++) {
    var ang = b / beadN * Math.PI * 2;
    var bead = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8), woodMat);
    bead.position.set(Math.sin(ang) * 0.78, Math.cos(ang) * 0.78, 0);
    bg.add(bead);
  }
  var frame = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.028, 8, 48), M.gold);
  bg.add(frame);
  /* 큰 구슬 하나(스승 구슬) */
  var bigBead = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), M.champagne);
  bigBead.position.set(0, 0.78, 0);
  bg.add(bigBead);
  H108.beadGroup = bg;
  /* 받침대 */
  [-1, 1].forEach(function (s) {
    g.add(twBox(0.1, 1.5, 0.1, cx + s * 0.95, Y + 0.75, cz + 0.2, M.plank));
  });
  g.add(twBox(2.0, 0.08, 0.16, cx, Y + 1.5, cz + 0.2, M.plank));
  g.add(twBox(2.1, 0.06, 0.3, cx, Y + 0.03, cz + 0.2, M.plank));
  state.colliders.push({ type: 'box', x: cx, z: cz + 0.2, hw: 1.05, hd: 0.2, level: 108 });

  /* 염주를 누르는 자리(투명 판) — 염주 자체를 그대로 누를 수 있게 히트만 */
  frame.userData.hit = { kind: 'h108-buddha' };
  bg.children.forEach(function (o) { if (o.isMesh) o.userData.hit = { kind: 'h108-buddha' }; });
  state.pickable.push(frame, bigBead);
  /* 염주 가운데를 눌러도 되게 — 보이지 않는 둥근 판(구슬 사이 빈 자리를 메운다) */
  var beadHit = new THREE.Mesh(new THREE.CircleGeometry(0.95, 24),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
  beadHit.position.set(cx, Y + 1.45, cz + 0.2);
  beadHit.visible = false;
  beadHit.userData.hit = { kind: 'h108-buddha' };
  g.add(beadHit);
  state.pickable.push(beadHit);
  H108.hits.buddha = { x: cx, z: cz + 1.2 };

  /* 좌복 4개 */
  [[-1, 1.7], [1, 1.7], [-1, 3.1], [1, 3.1]].forEach(function (q) {
    g.add(twCyl(cx + q[0] * 0.95, cz + q[1], 0.42, Y + 0.06, 0.1, 18, M.wine, 0.42));
  });

  /* 오늘의 법구 판 — 불단 위 */
  var P = h108Panel(3.6, 1.05, cx, Y + 2.62, cz - 4.28, 0);
  g.add(P.mesh);
  h108PanelBack(g, M, P);
  H108.panels.buddha = P;
  h108DrawLine(P, '🪷 오늘의 법구', H108.quotes.buddha[0], '#e9c46a');

  /* 이름판 */
  h108NamePlate(g, M, Y, '🪷 불교 · 독도 하늘 암자', cx, z1 - 0.1, 0, '#e9c46a');

  var light = new THREE.PointLight(0xffcf95, 0.55, 15, 1.7);
  light.position.set(cx, Y + 2.6, cz - 1.0);
  g.add(light);

  /* 공간 경계 화단 */
  h108Hedge(g, M, Y, x0, z1, x1, z1, cx, 2.4);
  h108Hedge(g, M, Y, x1, z0, x1, z1, cz, 2.4);
}

/* ══════════════════════════════════════════════════════════════
   ② ✝️ 교회 · 독도 작은 예배당
   ══════════════════════════════════════════════════════════════ */
function h108BuildChurch(g, M, Y) {
  var cx = 8.6, cz = 0.0;
  var x0 = 3.4, x1 = 13.8, z0 = -5.4, z1 = 5.4;

  g.add(twBox(x1 - x0 - 0.5, 0.04, z1 - z0 - 0.5, cx, Y + 0.02, cz, M.oak));
  /* 중앙 통로 러너 */
  g.add(twBox(1.5, 0.035, z1 - z0 - 1.4, cx, Y + 0.045, cz, M.wine));

  /* 십자가 — 북쪽 유리벽 앞 */
  var crossZ = z0 + 1.0;
  g.add(twBox(0.18, 2.7, 0.18, cx, Y + 1.35, crossZ, M.plank));
  g.add(twBox(1.42, 0.18, 0.18, cx, Y + 2.12, crossZ, M.plank));
  g.add(twBox(0.24, 0.24, 0.24, cx, Y + 0.06, crossZ, M.stone));
  state.colliders.push({ type: 'circle', x: cx, z: crossZ, r: 0.24, level: 108 });

  /* 강단 */
  var pz = cz - 2.6;
  var pulpit = new THREE.Group();
  pulpit.position.set(cx, Y, pz);
  g.add(pulpit);
  pulpit.add(twBox(0.95, 1.05, 0.62, 0, 0.52, 0, M.plank));
  var top = twBox(1.05, 0.08, 0.72, 0, 1.09, 0, M.oak);
  top.rotation.x = -0.16;
  pulpit.add(top);
  pulpit.add(twBox(0.86, 0.06, 0.5, 0, 0.12, 0.02, M.goldDark));
  state.colliders.push({ type: 'box', x: cx, z: pz, hw: 0.55, hd: 0.4, level: 108 });
  var pulpitHit = twBox(1.0, 1.2, 0.7, cx, Y + 0.6, pz, M.plank);
  pulpitHit.visible = false;
  pulpitHit.userData.hit = { kind: 'h108-church' };
  g.add(pulpitHit);
  state.pickable.push(pulpitHit);
  H108.hits.church = { x: cx, z: pz + 1.3 };

  /* 긴 의자 6개 — 통로를 비운 두 줄 */
  [-1, 1].forEach(function (s) {
    [0.6, 2.5, 4.4].forEach(function (dz) {
      var px = cx + s * 2.0, pzz = cz + dz;
      g.add(twBox(1.75, 0.42, 0.5, px, Y + 0.23, pzz, M.plank));
      g.add(twBox(1.75, 0.52, 0.12, px, Y + 0.72, pzz + 0.24, M.plank));
      g.add(twBox(1.8, 0.07, 0.56, px, Y + 0.45, pzz, M.oak));
      state.colliders.push({ type: 'box', x: px, z: pzz, hw: 0.9, hd: 0.3, level: 108 });
    });
  });

  /* 스테인드글라스 — 북쪽 유리벽 안쪽, 따뜻한 빛 판 + 바닥 광斑 */
  var glassCols = [0x4a7bd8, 0xe0a84a, 0x56a86a];
  [-3.0, 0, 3.0].forEach(function (dx, i) {
    var gm = new THREE.MeshBasicMaterial({ color: glassCols[i], transparent: true,
      opacity: 0.42, toneMapped: false, fog: false, side: THREE.DoubleSide });
    gm.color.convertSRGBToLinear();
    var pane = twBox(1.5, 2.5, 0.04, cx + dx, Y + 2.4, z0 + 0.35, gm);
    g.add(pane);
    g.add(twBox(1.62, 0.08, 0.1, cx + dx, Y + 3.68, z0 + 0.35, M.goldDark));
    g.add(twBox(1.62, 0.08, 0.1, cx + dx, Y + 1.12, z0 + 0.35, M.goldDark));
    g.add(twBox(0.08, 2.6, 0.1, cx + dx - 0.78, Y + 2.4, z0 + 0.35, M.goldDark));
    g.add(twBox(0.08, 2.6, 0.1, cx + dx + 0.78, Y + 2.4, z0 + 0.35, M.goldDark));
    var pool = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.5),
      new THREE.MeshBasicMaterial({ color: glassCols[i], transparent: true, opacity: 0.16,
        toneMapped: false, fog: false, depthWrite: false }));
    pool.material.color.convertSRGBToLinear();
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(cx + dx, Y + 0.055, z0 + 2.0);
    g.add(pool);
  });

  /* 오늘의 말씀 판 — 십자가 위 */
  var P = h108Panel(4.0, 1.1, cx, Y + 3.9, crossZ + 0.35, 0);
  g.add(P.mesh);
  h108PanelBack(g, M, P);
  H108.panels.church = P;
  h108DrawLine(P, '✝️ 오늘의 말씀', H108.quotes.church[0], '#e9c46a');

  h108NamePlate(g, M, Y, '✝️ 교회 · 독도 작은 예배당', cx, z1 - 0.1, 0, '#e9c46a');

  var light = new THREE.PointLight(0xffd9a8, 0.5, 15, 1.7);
  light.position.set(cx, Y + 2.4, cz - 1.6);
  g.add(light);

  h108Hedge(g, M, Y, x0, z1, x1, z1, cx, 2.4);
  h108Hedge(g, M, Y, x0, z0, x0, z1, cz, 2.4);
}

/* ══════════════════════════════════════════════════════════════
   ③ ⛪ 성당 · 독도 바닷가 성당
   ══════════════════════════════════════════════════════════════ */
function h108RoseTex() {
  var S = 256, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  var c = cv.getContext('2d'), C = S / 2;
  var cols = ['#4d6aa6', '#a95a6c', '#c39a45', '#4f8a72', '#7561a8', '#b4744a'];
  c.fillStyle = 'rgba(8,14,22,1)';
  c.beginPath(); c.arc(C, C, C - 1, 0, Math.PI * 2); c.fill();
  for (var i = 0; i < 12; i++) {
    var a0 = i * Math.PI / 6, a1 = a0 + Math.PI / 6;
    c.beginPath();
    c.moveTo(C, C);
    c.arc(C, C, C * 0.90, a0, a1);
    c.closePath();
    c.fillStyle = cols[i % cols.length];
    c.globalAlpha = 0.88; c.fill(); c.globalAlpha = 1;
  }
  c.strokeStyle = '#d8b344'; c.lineWidth = 4;
  for (var k = 0; k < 12; k++) {
    var a = k * Math.PI / 6;
    c.beginPath(); c.moveTo(C, C); c.lineTo(C + Math.cos(a) * C * 0.90, C + Math.sin(a) * C * 0.90); c.stroke();
  }
  c.beginPath(); c.arc(C, C, C * 0.90, 0, Math.PI * 2); c.stroke();
  /* 납선 — 24가닥 실선과 두 겹 고리 (스테인드글라스) */
  c.strokeStyle = 'rgba(28,22,14,.85)'; c.lineWidth = 2;
  for (var q = 0; q < 24; q++) {
    var aq = q * Math.PI / 12;
    c.beginPath(); c.moveTo(C + Math.cos(aq) * C * 0.22, C + Math.sin(aq) * C * 0.22);
    c.lineTo(C + Math.cos(aq) * C * 0.90, C + Math.sin(aq) * C * 0.90); c.stroke();
  }
  [0.56, 0.74].forEach(function (rr2) {
    c.beginPath(); c.arc(C, C, C * rr2, 0, Math.PI * 2); c.stroke();
  });
  c.strokeStyle = '#d8b344';
  c.beginPath(); c.arc(C, C, C * 0.24, 0, Math.PI * 2);
  c.fillStyle = '#f6e3a3'; c.fill(); c.stroke();
  c.beginPath(); c.arc(C, C, C * 0.965, 0, Math.PI * 2);
  c.lineWidth = 9; c.strokeStyle = '#c9a227'; c.stroke();
  var t = new THREE.CanvasTexture(cv);
  t.encoding = THREE.sRGBEncoding; t.anisotropy = maxAniso;
  return t;
}

function h108BuildChapel(g, M, Y) {
  var cx = -8.6, cz = 14.4;
  var x0 = -13.8, x1 = -3.4, z0 = 9.4, z1 = 19.6;

  g.add(twBox(x1 - x0 - 0.5, 0.04, z1 - z0 - 0.5, cx, Y + 0.02, cz, M.stone));
  g.add(twBox(1.4, 0.032, z1 - z0 - 1.2, cx, Y + 0.045, cz, M.wine));

  /* 제대 — 서쪽 유리벽 앞, 바다를 등지고 동쪽을 향한다 */
  var ax = x0 + 1.1;
  g.add(twBox(0.95, 0.78, 2.1, ax, Y + 0.39, cz, M.stone));
  g.add(twBox(1.05, 0.06, 2.2, ax, Y + 0.81, cz, M.cloth));
  g.add(twBox(1.06, 0.5, 0.06, ax, Y + 0.55, cz - 1.05, M.cloth));
  /* 작은 금장 십자가 */
  g.add(twBox(0.07, 0.62, 0.07, ax, Y + 1.18, cz, M.gold));
  g.add(twBox(0.34, 0.07, 0.07, ax, Y + 1.34, cz, M.gold));
  state.colliders.push({ type: 'box', x: ax, z: cz, hw: 0.6, hd: 1.15, level: 108 });

  /* 장미창 — 제대 위 서쪽 유리벽 */
  var rose = new THREE.Mesh(new THREE.CircleGeometry(1.25, 40),
    new THREE.MeshBasicMaterial({ map: h108RoseTex(), transparent: true, toneMapped: false, fog: false,
      side: THREE.DoubleSide }));
  rose.position.set(x0 + 0.32, Y + 3.15, cz);
  rose.rotation.y = Math.PI / 2;
  g.add(rose);
  var roseGlow = new THREE.Mesh(new THREE.CircleGeometry(1.45, 32),
    new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.14,
      toneMapped: false, fog: false, depthWrite: false, side: THREE.DoubleSide }));
  roseGlow.position.set(x0 + 0.28, Y + 3.15, cz);
  roseGlow.rotation.y = Math.PI / 2;
  g.add(roseGlow);

  /* 아치 2개 — 서쪽 벽 양옆 */
  [cz - 3.6, cz + 3.6].forEach(function (z) {
    [-1, 1].forEach(function (s) {
      g.add(twBox(0.16, 2.6, 0.16, x0 + 0.55, Y + 1.3, z + s * 1.15, M.stone));
    });
    var arch = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.09, 8, 24, Math.PI), M.stone);
    arch.position.set(x0 + 0.55, Y + 2.6, z);
    arch.rotation.y = Math.PI / 2;
    arch.rotation.z = 0;
    g.add(arch);
  });

  /* 촛대 — 누르면 촛불이 환해진다 */
  var kx = cx + 1.9, kz = cz;
  var kG = new THREE.Group();
  kG.position.set(kx, Y, kz);
  g.add(kG);
  kG.add(twCyl(0, 0, 0.3, 0, 0.06, 16, M.brass, 0.34));
  kG.add(twCyl(0, 0, 0.09, 0.06, 1.3, 12, M.brass, 0.07));
  kG.add(twBox(1.5, 0.07, 0.12, 0, 1.34, 0, M.brass));
  H108.flames = [];
  [-0.66, -0.33, 0, 0.33, 0.66].forEach(function (dx, i) {
    kG.add(twCyl(dx, 0, 0.055, 1.38, 0.26, 10, M.cloth, 0.05));
    var fl = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 8), M.flame.clone());
    fl.position.set(dx, 1.70, 0);
    kG.add(fl);
    H108.flames.push(fl);
  });
  var glow = new THREE.PointLight(0xffb060, 0.35, 9, 1.9);
  glow.position.set(kx, Y + 1.9, kz);
  g.add(glow);
  /* 제대 위 작은 등불 — 촛불 빛이 제대 앞면까지 닿게 */
  var alt = new THREE.PointLight(0xffd9a8, 0.5, 7.5, 1.7);
  alt.position.set(ax + 0.9, Y + 2.1, cz);
  g.add(alt);
  H108.candleLight = glow;
  var flameHit = twBox(1.7, 1.9, 0.7, kx, Y + 0.95, kz, M.brass);
  flameHit.visible = false;
  flameHit.userData.hit = { kind: 'h108-chapel' };
  g.add(flameHit);
  state.pickable.push(flameHit);
  state.colliders.push({ type: 'circle', x: kx, z: kz, r: 0.42, level: 108 });
  H108.hits.chapel = { x: kx - 1.4, z: kz };

  /* 긴 의자 4개 — 제대를 향해 */
  [cz - 1.7, cz + 1.7].forEach(function (z) {
    [-2.2, 2.2].forEach(function (dz) {
      var px = cx + 2.4, pz2 = z + dz * 0;
      g.add(twBox(0.5, 0.42, 1.5, px, Y + 0.23, z + (dz > 0 ? 0.9 : -0.9), M.plank));
      g.add(twBox(0.12, 0.5, 1.5, px + 0.24, Y + 0.7, z + (dz > 0 ? 0.9 : -0.9), M.plank));
      state.colliders.push({ type: 'box', x: px, z: z + (dz > 0 ? 0.9 : -0.9), hw: 0.3, hd: 0.8, level: 108 });
    });
  });

  /* 성찰의 한 줄 판 — 남쪽 유리벽 안쪽 */
  var P = h108Panel(3.8, 1.05, cx, Y + 2.5, z1 - 0.42, Math.PI);
  g.add(P.mesh);
  h108PanelBack(g, M, P);
  [-1.55, 1.55].forEach(function (dx) {
    g.add(twBox(0.05, 1.3, 0.05, cx + dx, Y + 3.68, z1 - 0.42, M.goldDark));
  });
  H108.panels.chapel = P;
  h108DrawLine(P, '⛪ 오늘의 성찰', H108.quotes.chapel[0], '#e9c46a');

  h108NamePlate(g, M, Y, '⛪ 성당 · 독도 바닷가 성당', cx, z0 + 0.1, Math.PI, '#e9c46a');

  h108Hedge(g, M, Y, x0, z0, x1, z0, cx, 2.4);
  h108Hedge(g, M, Y, x1, z0, x1, z1, cz, 2.4);
}

/* ══════════════════════════════════════════════════════════════
   ④ 🌿 무종교 · 별빛 자연 명상실
   ══════════════════════════════════════════════════════════════ */
function h108BuildNature(g, M, Y) {
  var cx = 8.6, cz = 14.4;
  var x0 = 3.4, x1 = 13.8, z0 = 9.4, z1 = 19.6;

  g.add(twBox(x1 - x0 - 0.5, 0.05, z1 - z0 - 0.5, cx, Y + 0.025, cz, M.moss));

  /* 둥근 명상 매트 */
  g.add(twCyl(cx, cz + 0.4, 1.7, Y + 0.05, 0.09, 32, M.mat, 1.7));
  g.add(twCyl(cx, cz + 0.4, 1.34, Y + 0.1, 0.02, 32, M.wine, 1.34));
  var breath = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.045, 8, 48),
    new THREE.MeshBasicMaterial({ color: 0x9ff0ea, transparent: true, opacity: 0.5,
      toneMapped: false, fog: false }));
  breath.position.set(cx, Y + 0.15, cz + 0.4);
  breath.rotation.x = -Math.PI / 2;
  g.add(breath);
  H108.breath = breath;
  var matHit = twCyl(cx, cz + 0.4, 1.7, Y + 0.04, 0.14, 20, M.mat, 1.7);
  matHit.visible = false;
  matHit.userData.hit = { kind: 'h108-nature' };
  g.add(matHit);
  state.pickable.push(matHit);
  H108.hits.nature = { x: cx, z: cz + 2.6 };

  /* 화분 나무 4그루 */
  [[x0 + 1.5, z0 + 1.6], [x1 - 1.5, z0 + 1.6], [x0 + 1.5, z1 - 1.6], [x1 - 1.5, z1 - 1.6]]
    .forEach(function (p, idx) {
      g.add(twCyl(p[0], p[1], 0.42, Y, 0.62, 14, M.stone, 0.48));
      g.add(twCyl(p[0], p[1], 0.13, Y + 0.62, 1.1, 8, M.plank, 0.1));
      for (var i = 0; i < 4; i++) {
        var a = i * 1.7 + idx;
        var leaf = new THREE.Mesh(new THREE.SphereGeometry(0.44, 10, 8), i % 2 ? M.leaf : M.leaf2);
        leaf.scale.set(1, 0.72, 1);
        leaf.position.set(p[0] + Math.sin(a) * 0.3, Y + 1.85 + (i % 2) * 0.32, p[1] + Math.cos(a) * 0.3);
        g.add(leaf);
      }
      state.colliders.push({ type: 'circle', x: p[0], z: p[1], r: 0.5, level: 108 });
    });

  /* 작은 물그릇 — 잔물결 */
  var wx = cx - 3.0, wz = cz + 3.0;
  g.add(twCyl(wx, wz, 0.72, Y, 0.34, 18, M.stone, 0.78));
  H108.waterMat = new THREE.MeshBasicMaterial({ color: 0x2f6f8f, transparent: true,
    opacity: 0.8, toneMapped: false, fog: false });
  H108.waterMat.color.convertSRGBToLinear();
  H108.water = new THREE.Mesh(new THREE.CircleGeometry(0.68, 24), H108.waterMat);
  H108.water.rotation.x = -Math.PI / 2;
  H108.water.position.set(wx, Y + 0.3, wz);
  g.add(H108.water);
  state.colliders.push({ type: 'circle', x: wx, z: wz, r: 0.78, level: 108 });

  /* 별빛 천장 — 반투명 밤하늘 캐노피 + 별 (너무 크면 위에서 검은 원판처럼 보이므로 3.6m) */
  var canopy = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40),
    new THREE.MeshBasicMaterial({ color: 0x0a1220, transparent: true, opacity: 0.74,
      side: THREE.DoubleSide, fog: false, toneMapped: false }));
  canopy.material.color.convertSRGBToLinear();
  canopy.rotation.x = Math.PI / 2;
  canopy.position.set(cx, Y + 4.5, cz + 0.3);
  g.add(canopy);
  var canopyRim = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.05, 8, 56), M.gold);
  canopyRim.rotation.x = Math.PI / 2;
  canopyRim.position.set(cx, Y + 4.5, cz + 0.3);
  g.add(canopyRim);
  var N = 110, pos = new Float32Array(N * 3);
  for (var s = 0; s < N; s++) {
    var rr = Math.sqrt(Math.random()) * 3.35, aa = Math.random() * Math.PI * 2;
    pos[s * 3] = cx + Math.cos(aa) * rr;
    pos[s * 3 + 1] = Y + 4.44;
    pos[s * 3 + 2] = cz + 0.3 + Math.sin(aa) * rr;
  }
  var sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  var sm = new THREE.PointsMaterial({ color: 0xfff6d8, size: 0.22, transparent: true, opacity: 0.95,
    depthWrite: false, sizeAttenuation: true, blending: THREE.AdditiveBlending, toneMapped: false });
  sm.color.convertSRGBToLinear();
  var stars = new THREE.Points(sg, sm);
  g.add(stars);
  H108.starMat = sm;
  H108.starGroup = stars;
  /* 둥근 달 — 캐노피 남서쪽에 은은히 */
  var moon = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff3cf, transparent: true, opacity: 0.72,
      toneMapped: false, fog: false, blending: THREE.AdditiveBlending, depthWrite: false }));
  moon.material.color.convertSRGBToLinear();
  moon.rotation.x = Math.PI / 2;
  moon.position.set(cx - 2.2, Y + 4.43, cz + 2.0);
  g.add(moon);
  var moonGlow = new THREE.Mesh(new THREE.CircleGeometry(1.1, 24),
    new THREE.MeshBasicMaterial({ color: 0xbfd8ff, transparent: true, opacity: 0.06,
      toneMapped: false, fog: false, blending: THREE.AdditiveBlending, depthWrite: false }));
  moonGlow.rotation.x = Math.PI / 2;
  moonGlow.position.set(cx - 2.2, Y + 4.42, cz + 2.0);
  g.add(moonGlow);

  /* 오늘의 한 줄 — 남쪽 유리벽 안쪽 */
  var P = h108Panel(3.8, 1.05, cx, Y + 2.5, z1 - 0.42, Math.PI);
  g.add(P.mesh);
  h108PanelBack(g, M, P);
  [-1.55, 1.55].forEach(function (dx) {
    g.add(twBox(0.05, 1.3, 0.05, cx + dx, Y + 3.68, z1 - 0.42, M.goldDark));
  });
  H108.panels.nature = P;
  h108DrawLine(P, '🌿 오늘의 한 줄', H108.quotes.nature[0], '#9ff0ea');

  h108NamePlate(g, M, Y, '🌿 무종교 · 별빛 자연 명상실', cx, z0 + 0.1, Math.PI, '#9ff0ea');

  var light = new THREE.PointLight(0xbfe8ff, 0.4, 14, 1.8);
  light.position.set(cx, Y + 3.0, cz);
  g.add(light);

  h108Hedge(g, M, Y, x0, z0, x1, z0, cx, 2.4);
  h108Hedge(g, M, Y, x0, z0, x0, z1, cz, 2.4);
}

/* ══════════════════════════════════════════════════════════════
   내부 조립
   ══════════════════════════════════════════════════════════════ */
function h108BuildInterior() {
  var R = TW.H108, Y = R.y, M = h108Mats();
  var g = new THREE.Group();
  g.name = 'healing108-interior';
  g.visible = false;
  state.scene.add(g);
  H108.group = g;
  TW.healGroup = g;

  h108BuildShell(g, M, Y);
  h108BuildLobby(g, M, Y);
  h108BuildBuddha(g, M, Y);
  h108BuildChurch(g, M, Y);
  h108BuildChapel(g, M, Y);
  h108BuildNature(g, M, Y);

  /* ② 기도할 때 아바타 머리 위에 뜨는 작은 빛 */
  var cv = document.createElement('canvas');
  cv.width = 128; cv.height = 128;
  var c = cv.getContext('2d');
  var gr = c.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(255,244,214,.95)');
  gr.addColorStop(0.45, 'rgba(255,214,140,.35)');
  gr.addColorStop(1, 'rgba(255,200,120,0)');
  c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  halo.scale.set(1.5, 1.5, 1);
  halo.visible = false;
  g.add(halo);
  H108.halo = halo;

  return g;
}

function buildHealing108Floor() {
  if (H108.ready) return H108.group;
  h108BuildExterior();
  h108BuildInterior();
  H108.ready = true;
  return H108.group;
}

/* ══════════════════════════════════════════════════════════════
   상호작용 — 네 공간의 중심물을 직접 누른다
   ══════════════════════════════════════════════════════════════ */
function h108Pick(kind) {
  var h = H108.hits[kind];
  if (!h || !state.avatar) return;
  var d = Math.hypot(state.avatar.position.x - h.x, state.avatar.position.z - h.z);
  if (d > 3.6) {
    toast('조금 더 가까이 가서 눌러 주세요', 2200);
    return;
  }
  h108Act(kind);
}

/* 다음 문구 — 같은 것이 연달아 나오지 않게 */
function h108NextQuote(kind) {
  var arr = H108.quotes[kind] || [];
  if (!arr.length) return '';
  var pick = arr[Math.floor(Math.random() * arr.length)];
  if (arr.length > 1 && pick === H108.last[kind]) pick = arr[(arr.indexOf(pick) + 1) % arr.length];
  H108.last[kind] = pick;
  return pick;
}

function h108Act(kind) {
  var t = state.elapsed || 0;
  var q = h108NextQuote(kind);
  if (kind === 'buddha') {
    H108_AUD.moktak();
    H108.beadSpeed = 7.4;             // 한 바퀴 도는 속도(rad/s)
    H108.actKind = 'buddha'; H108.actUntil = t + 1.1;
    h108DrawLine(H108.panels.buddha, '🪷 오늘의 법구', q, '#e9c46a');
    toast('🪷 목탁 소리와 함께 염주가 한 바퀴 돌았습니다', 3000);
  } else if (kind === 'church') {
    H108_AUD.organ();
    H108.actKind = 'church'; H108.actUntil = t + 3.4;
    H108.haloUntil = t + 3.4;
    /* 아바타가 십자가 쪽을 바라보며 잠시 기도한다 */
    var hp = H108.hits.church;
    if (state.avatar) {
      var dx = 8.6 - state.avatar.position.x, dz = (-15.4 + 1.0) - state.avatar.position.z;
      if (Math.hypot(dx, dz) > 0.4) state.yaw = Math.atan2(dx, dz);
    }
    h108DrawLine(H108.panels.church, '✝️ 오늘의 말씀', q, '#e9c46a');
    toast('✝️ 오르간 화음이 울리고, 말씀이 내려왔습니다', 3200);
  } else if (kind === 'chapel') {
    H108_AUD.bell();
    H108.actKind = 'chapel'; H108.actUntil = t + 6.0;
    H108.lit = 1;
    h108DrawLine(H108.panels.chapel, '⛪ 오늘의 성찰', q, '#e9c46a');
    toast('⛪ 촛불이 환해지고 종소리가 은은히 울립니다', 3200);
  } else if (kind === 'nature') {
    H108_AUD.nature();
    H108.actKind = 'nature'; H108.actUntil = t + 12.0;
    H108.breathT = 0;
    h108DrawLine(H108.panels.nature, '🌿 오늘의 한 줄', q + '  ·  4초 들이쉬고 6초 내쉬기', '#9ff0ea');
    toast('🌿 바람과 물방울 소리와 함께 깊은 호흡을 시작합니다', 3200);
  }
}

function h108OnEnter() {
  H108_AUD.ambStart();
  /* 처음 들어온 기기는 자동재생이 막혀 있을 수 있다 — 첫 터치에서 한 번 더 깨운다 */
  if (!H108_AUD.unlockBound) {
    H108_AUD.unlockBound = true;
    document.addEventListener('pointerdown', function () {
      if (state.floor === 108) H108_AUD.unlock();
    }, { passive: true });
  }
  h108RefreshAll();
}
function h108OnLeave() {
  H108_AUD.ambStop();
  H108.actKind = '';
  H108.haloUntil = 0;
  if (H108.halo) H108.halo.visible = false;
}
function h108RefreshAll() {
  ['buddha', 'church', 'chapel', 'nature'].forEach(function (k) {
    var P = H108.panels[k];
    if (!P) return;
    if (!H108.last[k]) H108.last[k] = H108.quotes[k][0];   // 첫 인사 문구를 '마지막'으로 두어 첫 누름에서 다른 말이 나온다
    var title = { buddha: '🪷 오늘의 법구', church: '✝️ 오늘의 말씀',
      chapel: '⛪ 오늘의 성찰', nature: '🌿 오늘의 한 줄' }[k];
    var color = (k === 'nature') ? '#9ff0ea' : '#e9c46a';
    h108DrawLine(P, title, H108.last[k] || H108.quotes[k][0], color);
  });
  if (H108.panels.medallion) h108DrawMedallion(H108.panels.medallion);
}

/* ══════════════════════════════════════════════════════════════
   매 프레임 — 염주 회전 · 촛불 · 별 · 숨
   ══════════════════════════════════════════════════════════════ */
function h108Update(dt) {
  H108_AUD.tick();
  if (state.floor !== 108 || !H108.group) return;
  var t = state.elapsed || 0;

  /* ① 염주 */
  if (H108.beadGroup) {
    if (H108.beadSpeed > 0.02) {
      H108.beadGroup.rotation.z += H108.beadSpeed * dt;
      H108.beadSpeed *= Math.pow(0.22, dt);
      if (H108.beadSpeed < 0.06) {
        H108.beadSpeed = 0;
        /* 30개 간격(12°)에 맞춰 멈춘다 */
        var k = Math.PI * 2 / 30;
        H108.beadGroup.rotation.z = Math.round(H108.beadGroup.rotation.z / k) * k;
      }
    } else {
      H108.beadGroup.rotation.z += 0.16 * dt;      // 평소엔 아주 천천히
    }
  }

  /* ③ 촛불 — 누를 때 확 밝아졌다가 은은한 상태로 */
  if (H108.flames.length) {
    var lit = (t < H108.actUntil && H108.actKind === 'chapel');
    H108.lit = lit ? Math.min(1, H108.lit + dt * 2.2) : Math.max(0.32, H108.lit - dt * 0.3);
    for (var i = 0; i < H108.flames.length; i++) {
      var f = H108.flames[i];
      var fl = 0.72 + 0.28 * Math.sin(t * 7.3 + i * 1.7) + 0.12 * Math.sin(t * 17.1 + i);
      f.scale.set(1, 0.9 + 0.35 * H108.lit + 0.12 * fl, 1);
      f.material.opacity = 0.62 + 0.32 * H108.lit;
    }
    if (H108.candleLight) H108.candleLight.intensity = 0.34 + 0.95 * H108.lit;
  }

  /* ④ 별 · 물그릇 */
  if (H108.starMat) H108.starMat.opacity = 0.62 + 0.30 * Math.sin(t * 1.7);
  if (H108.starGroup) H108.starGroup.rotation.y += dt * 0.03;
  if (H108.waterMat) H108.waterMat.opacity = 0.66 + 0.18 * Math.sin(t * 2.3);

  /* ④ 호흡 링 — 4초 들이쉬고 6초 내쉬기 */
  if (H108.breath) {
    var active = (t < H108.actUntil && H108.actKind === 'nature');
    if (active) {
      var c = 10.0, ph = (t % c) / c;            // 0~0.4 들이쉬기 · 0.4~1 내쉬기
      var s = (ph < 0.4) ? 0.75 + 0.55 * (ph / 0.4)
                         : 1.30 - 0.55 * ((ph - 0.4) / 0.6);
      H108.breath.scale.set(s, s, 1);
      H108.breath.material.opacity = 0.30 + 0.45 * (ph < 0.4 ? ph / 0.4 : 1 - (ph - 0.4) / 0.6);
    } else {
      var s2 = 0.75 + 0.06 * Math.sin(t * 0.9);
      H108.breath.scale.set(s2, s2, 1);
      H108.breath.material.opacity = 0.34;
    }
  }

  /* ② 기도 후광 — 아바타를 따라간다 */
  if (H108.halo) {
    var on = t < H108.haloUntil;
    H108.halo.visible = on;
    if (on && state.avatar) {
      H108.halo.position.set(state.avatar.position.x, state.avatar.position.y + 2.15,
        state.avatar.position.z);
      var k2 = 1.35 + 0.12 * Math.sin(t * 3.1);
      H108.halo.scale.set(k2, k2, 1);
      H108.halo.material.opacity = 0.55 + 0.25 * Math.sin(t * 2.2);
    }
  }
}

/* 검증용 — 지금 판에 그려진 글씨를 그대로 돌려준다 */
function h108PanelText(k) {
  var P = H108.panels[k];
  if (!P) return null;
  return H108.last[k] || (H108.quotes[k] ? H108.quotes[k][0] : '');
}

/* ── 전역 공개 — template(__gallery·tower·로더)이 이 이름으로 읽는다 ── */
window.H108 = H108; window.h108WoodTex = h108WoodTex; window.h108MossTex = h108MossTex; window.h108Mats = h108Mats; window.h108Panel = h108Panel; window.h108PanelBack = h108PanelBack;
window.h108Wrap = h108Wrap; window.h108DrawLine = h108DrawLine; window.H108_AUD = H108_AUD; window.h108Strut = h108Strut; window.h108BuildExterior = h108BuildExterior; window.h108DrawMedallion = h108DrawMedallion;
window.h108BuildLobby = h108BuildLobby; window.h108BuildShell = h108BuildShell; window.h108Hedge = h108Hedge; window.h108NamePlate = h108NamePlate; window.h108BuildBuddha = h108BuildBuddha; window.h108BuildChurch = h108BuildChurch;
window.h108RoseTex = h108RoseTex; window.h108BuildChapel = h108BuildChapel; window.h108BuildNature = h108BuildNature; window.h108BuildInterior = h108BuildInterior; window.buildHealing108Floor = buildHealing108Floor; window.h108Pick = h108Pick;
window.h108NextQuote = h108NextQuote; window.h108Act = h108Act; window.h108OnEnter = h108OnEnter; window.h108OnLeave = h108OnLeave; window.h108RefreshAll = h108RefreshAll; window.h108Update = h108Update;
window.h108PanelText = h108PanelText;
})();
