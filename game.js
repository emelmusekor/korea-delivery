/* 전국 한 바퀴 택배왕 */
(function () {
'use strict';
var K = window.KD, X = window.KDX;
var $ = function (s) { return document.querySelector(s); };
var QS = new URLSearchParams(location.search);
var AUTO = QS.has('auto'), AUTOMODE = QS.get('auto') || '';
var SPD = AUTO ? 0.25 : 1;
var raf = AUTO ? function (f) { setTimeout(function () { f(performance.now()); }, 16); } : function (f) { requestAnimationFrame(f); };
var KEY = 'korea-delivery:save';
X.fast = AUTO;

window.onerror = function (m, s, l) { document.title = 'ERR ' + m + ' @' + l; var lg = $('#log'); if (lg) lg.textContent += 'ERR ' + m + ' @' + l + '\n'; };

/* ---------- 저장 ---------- */
var S;
function loadSave() {
  var d = { coins: 0, owned: ['bike'], veh: 'bike', stars: {}, stamps: {}, sound: true };
  try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) for (var k in o) d[k] = o[k]; } catch (e) {}
  return d;
}
function save() { if (AUTO && !QS.has('keep')) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
S = AUTO && !QS.has('keep') ? { coins: 0, owned: ['bike'], veh: 'bike', stars: {}, stamps: {}, sound: false } : loadSave();
if (QS.get('coins')) S.coins = +QS.get('coins');
if (QS.has('unlock')) for (var ti = 0; ti < 2; ti++) for (var si = 0; si < 12; si++) S.stars[(ti ? 'b' : 'a') + (si + 1)] = Math.max(S.stars[(ti ? 'b' : 'a') + (si + 1)] || 0, 1);

/* ---------- 소리 ---------- */
var AC = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type, vol, delay, slide) {
  if (!S.sound) return; var a = ac(); if (!a) return;
  var t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
  g.gain.setValueAtTime(vol || 0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02);
}
var SFX = {
  tap: function () { tone(520, 0.05, 'triangle', 0.1); },
  ok: function () { tone(660, 0.1, 'triangle', 0.2); tone(990, 0.16, 'triangle', 0.18, 0.09); },
  combo: function (n) { tone(660 + n * 40, 0.1, 'square', 0.1); tone(880 + n * 40, 0.1, 'square', 0.1, 0.08); tone(1320 + n * 40, 0.2, 'square', 0.1, 0.16); },
  bad: function () { tone(220, 0.25, 'sawtooth', 0.14, 0, 110); },
  tick: function () { tone(900, 0.04, 'square', 0.06); },
  win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.2, i * 0.12); }); },
  lose: function () { [392, 330, 262].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.18, i * 0.16); }); },
  buy: function () { tone(880, 0.08, 'square', 0.1); tone(1175, 0.18, 'square', 0.1, 0.08); },
  stamp: function () { tone(180, 0.12, 'square', 0.2, 0, 90); tone(1200, 0.2, 'triangle', 0.12, 0.1); },
  go: function () { tone(140, 0.4, 'sawtooth', 0.04, 0, 260); }
};
function soundIcon() {
  var h = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 9v6h4l5 4V5L7 9z" fill="#26364d"/>' + (S.sound ? '<path d="M15 8a5 5 0 0 1 0 8M17.5 5.5a9 9 0 0 1 0 13" stroke="#26364d" stroke-width="2" fill="none" stroke-linecap="round"/>' : '<path d="M15 9l6 6M21 9l-6 6" stroke="#e63946" stroke-width="2.4" stroke-linecap="round"/>') + '</svg>';
  $('#t-sound').innerHTML = h; $('#p-sound').innerHTML = h;
}
function toggleSound() { S.sound = !S.sound; save(); soundIcon(); if (S.sound) SFX.tap(); }

/* ---------- 도우미 ---------- */
function NS(tag, attrs) { var e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
function pts(poly) { return poly.map(function (p) { var q = K.proj(p[0], p[1]); return q[0] + ',' + q[1]; }).join(' '); }
function pathOf(poly) { return 'M' + poly.map(function (p) { var q = K.proj(p[0], p[1]); return q[0] + ' ' + q[1]; }).join('L') + 'Z'; }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
var starSvg = function (on, sz) { return '<svg viewBox="0 0 24 24" width="' + (sz || 16) + '" height="' + (sz || 16) + '"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.5 5.7 21l1.5-7L2 9.3l7-.8z" fill="' + (on ? '#ffc933' : '#cdd7e3') + '" stroke="' + (on ? '#d98c00' : '#a9b5c4') + '" stroke-width="1.4" stroke-linejoin="round"/></svg>'; };
var heartSvg = '<svg viewBox="0 0 24 24"><path d="M12 21s-8.5-5.2-8.5-11.2A4.8 4.8 0 0 1 12 7.3a4.8 4.8 0 0 1 8.5 2.5C20.5 15.8 12 21 12 21z" fill="#ff4d6d" stroke="#b3203f" stroke-width="1.5" stroke-linejoin="round"/><path d="M7 9.5a2.5 2.5 0 0 1 2.2-1.6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';

/* ---------- 탈것 ---------- */
var VEH = [
  { id: 'bike', name: '자전거', price: 0, time: 0, hints: 1, hearts: 0 },
  { id: 'scooter', name: '스쿠터', price: 120, time: 2, hints: 1, hearts: 0 },
  { id: 'van', name: '용달차', price: 300, time: 3, hints: 2, hearts: 0 },
  { id: 'truck', name: '택배 트럭', price: 600, time: 4, hints: 2, hearts: 0 },
  { id: 'heli', name: '헬리콥터', price: 1000, time: 5, hints: 3, hearts: 1 },
  { id: 'rocket', name: '로켓', price: 1600, time: 6, hints: 3, hearts: 1 }
];
var VID = {}; VEH.forEach(function (v) { VID[v.id] = v; });
var VG = {
  bike: '<circle cx="-11" cy="5" r="5.5" fill="none" stroke="#333" stroke-width="2"/><circle cx="11" cy="5" r="5.5" fill="none" stroke="#333" stroke-width="2"/><path d="M-11 5L-3-3H6L11 5M-3-3L0 5H-11M6-3l-2-4h4" stroke="#e63946" stroke-width="2" fill="none" stroke-linejoin="round"/><rect x="-14" y="-12" width="11" height="8" rx="1" fill="#ffb703" stroke="#b36b00" stroke-width="1.5"/><circle cx="3" cy="-9" r="3.2" fill="#ffcf70"/><path d="M0-14h7l-1-3z" fill="#e63946"/>',
  scooter: '<circle cx="-11" cy="7" r="4.2" fill="#333"/><circle cx="12" cy="7" r="4.2" fill="#333"/><path d="M-15 4q3-6 11-6h9l5 9h-25z" fill="#ef476f"/><rect x="-15" y="-11" width="11" height="9" rx="1" fill="#ffb703" stroke="#b36b00" stroke-width="1.5"/><path d="M12 5L10-9h5" stroke="#444" stroke-width="2" fill="none"/><circle cx="3" cy="-8" r="3.2" fill="#ffcf70"/>',
  van: '<rect x="-18" y="-10" width="27" height="17" rx="3" fill="#ffd23f" stroke="#c99a00" stroke-width="1.5"/><path d="M9-5h5l5 5v7H9z" fill="#ffe27a" stroke="#c99a00" stroke-width="1.5"/><rect x="11" y="-3" width="5" height="4" fill="#9be0ff"/><rect x="-12" y="-5" width="10" height="8" fill="#e8a317"/><path d="M-12-1h10M-7-5v8" stroke="#fff" stroke-width="1.4"/><circle cx="-9" cy="8" r="4" fill="#333"/><circle cx="12" cy="8" r="4" fill="#333"/>',
  truck: '<rect x="-21" y="-14" width="25" height="21" rx="2" fill="#fff" stroke="#2a9df4" stroke-width="2"/><rect x="-16" y="-9" width="14" height="11" fill="#e8a317"/><path d="M-16-3h14M-9-9v11" stroke="#fff" stroke-width="1.6"/><path d="M4-7h9l7 7v8H4z" fill="#2a9df4"/><rect x="9" y="-4" width="6" height="5" fill="#cdefff"/><circle cx="-12" cy="8" r="4.5" fill="#333"/><circle cx="-2" cy="8" r="4.5" fill="#333"/><circle cx="14" cy="8" r="4.5" fill="#333"/>',
  heli: '<ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#ee4b2b"/><rect x="-24" y="-3" width="13" height="3.5" rx="1.5" fill="#ee4b2b"/><path d="M-24-3v-6" stroke="#333" stroke-width="2"/><rect x="-1.5" y="-13" width="3" height="5" fill="#333"/><g class="heli-rotor" style="transform-origin:0 -13px"><rect x="-20" y="-14.5" width="40" height="2.4" rx="1" fill="#333"/></g><circle cx="6" cy="-1.5" r="4.5" fill="#cdefff"/><path d="M-11 11h22M-6 8.5v2.5M6 8.5v2.5" stroke="#333" stroke-width="2"/><rect x="-5" y="12" width="10" height="7" rx="1" fill="#e8a317" stroke="#b36b00"/>',
  rocket: '<path d="M-14-6h15q11 0 15 6-4 6-15 6h-15z" fill="#fff" stroke="#b9c6d6" stroke-width="1.5"/><path d="M13-4q5 1 4 4-4 4-4 4q8 0 6-4q2-4-6-4z" fill="#ef476f"/><path d="M-14-6l-7-8v14zM-14 6l-7 8V0z" fill="#ef476f"/><circle cx="3" cy="0" r="3.8" fill="#9be0ff" stroke="#4a8fc0" stroke-width="1.5"/><path d="M-14-3l-11 3 11 3z" fill="#ffb703"/><path d="M-14-1.5l-6 1.5 6 1.5z" fill="#fff35c"/>'
};
function vehSvg(id) { return '<svg viewBox="-26 -22 52 44">' + VG[id] + '</svg>'; }

/* ---------- 마스코트 ---------- */
var MASCOT = '<svg viewBox="0 0 64 64"><path d="M14 24L12 6l16 10zM50 24l2-18-16 10z" fill="#ffcf70" stroke="#c9902a" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="38" r="21" fill="#ffd98a" stroke="#c9902a" stroke-width="2"/><path d="M12 31Q32 2 52 31z" fill="#e63946" stroke="#a31224" stroke-width="2" stroke-linejoin="round"/><rect x="9" y="29" width="46" height="6" rx="3" fill="#c1121f"/><circle cx="32" cy="14" r="4" fill="#fff"/><circle cx="24" cy="42" r="3.4" fill="#26364d"/><circle cx="40" cy="42" r="3.4" fill="#26364d"/><circle cx="25" cy="41" r="1.1" fill="#fff"/><circle cx="41" cy="41" r="1.1" fill="#fff"/><path d="M27 48q5 5 10 0" stroke="#26364d" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="17" cy="47" r="3.4" fill="#ff9aa8" opacity=".7"/><circle cx="47" cy="47" r="3.4" fill="#ff9aa8" opacity=".7"/></svg>';
var IC_MAP = '<svg viewBox="0 0 54 54"><rect x="4" y="6" width="46" height="42" rx="9" fill="#fff"/><path d="M10 38l10-10 8 6 14-16" stroke="#27a64a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="42" cy="18" r="5" fill="#ee4b2b"/><path d="M10 14h10M10 20h6" stroke="#ffb703" stroke-width="3" stroke-linecap="round"/></svg>';
var IC_KOR = '<svg viewBox="0 0 54 54"><rect x="4" y="4" width="46" height="46" rx="10" fill="#fff"/><path d="M20 8l8-2 8 3 4 8-3 6 2 7-5 9-8 4-5-6-6-3 2-9-3-6 3-7z" fill="#ffa23b" stroke="#c1471b" stroke-width="2" stroke-linejoin="round"/><circle cx="26" cy="26" r="3" fill="#fff"/></svg>';

/* ---------- 건물 기호 ---------- */
var GL = {
  school: ['#f4733a', '<path d="M-11 6V-3L0-10l11 7v9z" fill="#fff"/><rect x="-3" y="0" width="6" height="6" fill="#f4733a"/><path d="M0-10v-4" stroke="#fff" stroke-width="2"/><path d="M0-14h6v3.5H0" fill="#ffd23f"/>'],
  library: ['#8d6ee8', '<path d="M-11-8h9v16h-9zM2-8h9v16H2z" fill="#fff"/><path d="M-9-4h5M-9 0h5M4-4h5M4 0h5" stroke="#8d6ee8" stroke-width="1.5"/>'],
  park: ['#3fb55f', '<circle cx="0" cy="-4" r="8" fill="#d6ffd9"/><circle cx="-6" cy="0" r="5" fill="#d6ffd9"/><circle cx="6" cy="0" r="5" fill="#d6ffd9"/><rect x="-2" y="2" width="4" height="9" fill="#8a5a2b"/>'],
  hall: ['#5b7fc8', '<path d="M-11 10h22v-3h-22zM-9 7V-1h18v8" fill="#fff"/><path d="M-12-1L0-10l12 9z" fill="#ffd23f"/><path d="M-5 7v-7M0 7v-7M5 7v-7" stroke="#5b7fc8" stroke-width="2"/>'],
  post: ['#e63946', '<rect x="-12" y="-8" width="24" height="16" rx="2" fill="#fff"/><path d="M-12-6l12 9 12-9" fill="none" stroke="#e63946" stroke-width="2"/>'],
  hospital: ['#ff5d73', '<path d="M-3.5-10h7v6.5H10v7H3.5V10h-7V3.5H-10v-7h6.5z" fill="#fff"/>'],
  market: ['#ffa41b', '<path d="M-12-3l2-8h20l2 8z" fill="#fff"/><path d="M-6-11l-1 8M0-11v8M6-11l1 8" stroke="#ffa41b" stroke-width="2"/><rect x="-10" y="-3" width="20" height="12" fill="#ffe9bf"/><circle cx="-4" cy="3" r="3" fill="#e63946"/><circle cx="4" cy="3" r="3" fill="#7ac943"/>'],
  station: ['#2f9be0', '<rect x="-9" y="-11" width="18" height="18" rx="5" fill="#fff"/><rect x="-6" y="-7" width="12" height="7" rx="1.5" fill="#2f9be0"/><circle cx="-4" cy="3" r="1.8" fill="#2f9be0"/><circle cx="4" cy="3" r="1.8" fill="#2f9be0"/><path d="M-7 8l-3 4M7 8l3 4" stroke="#fff" stroke-width="2"/>'],
  bank: ['#e0a800', '<circle r="11.5" fill="#fff4b8"/><text y="5.5" font-size="15" text-anchor="middle" fill="#b57e00" font-weight="900">원</text>'],
  fire: ['#ee4b2b', '<path d="M0-12C3-6 9-3 8 4A8 8 0 0 1-8 4C-8-1-3-3 0-12z" fill="#fff"/><path d="M0-1C2 1 4 3 3 6A3.5 3.5 0 0 1-3 6C-3 3-1 2 0-1z" fill="#ffb703"/>'],
  police: ['#2d4a9e', '<path d="M0-12l10 3v7c0 6-5 9-10 11-5-2-10-5-10-11v-7z" fill="#fff"/><path d="M0-6l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4z" fill="#2d4a9e"/>'],
  house: ['#ff7aa8', '<path d="M-12 0L0-11l12 11z" fill="#fff"/><rect x="-8" y="0" width="16" height="10" fill="#fff"/><rect x="-2.5" y="3" width="5" height="7" fill="#ff7aa8"/>'],
  bakery: ['#c98a4b', '<ellipse cy="2" rx="12" ry="8" fill="#ffe3b3"/><path d="M-6-3l3 8M0-5l2 10M6-3l-1 8" stroke="#c98a4b" stroke-width="2" stroke-linecap="round"/>'],
  museum: ['#7a6bd1', '<path d="M-12-4L0-11l12 7z" fill="#fff"/><rect x="-10" y="-2" width="3" height="10" fill="#fff"/><rect x="-1.5" y="-2" width="3" height="10" fill="#fff"/><rect x="7" y="-2" width="3" height="10" fill="#fff"/><rect x="-12" y="8" width="24" height="3" fill="#fff"/>'],
  cafe: ['#a0643a', '<path d="M-9-4h16v8a8 8 0 0 1-16 0z" fill="#fff"/><path d="M7-2h3a4 4 0 0 1 0 8H7" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M-4-12q-2 3 0 5M2-12q-2 3 0 5" stroke="#fff" stroke-width="1.8" fill="none"/>'],
  temple: ['#b84a3a', '<path d="M-14 0Q-8-2-6-8H6Q8-2 14 0z" fill="#fff"/><rect x="-7" y="0" width="14" height="10" fill="#fff"/><rect x="-2.5" y="3" width="5" height="7" fill="#b84a3a"/><path d="M0-8v-4" stroke="#fff" stroke-width="2"/>'],
  gym: ['#20a39e', '<rect x="-11" y="-6" width="4" height="12" rx="1.5" fill="#fff"/><rect x="7" y="-6" width="4" height="12" rx="1.5" fill="#fff"/><rect x="-7" y="-1.5" width="14" height="3" fill="#fff"/><rect x="-14" y="-3" width="3" height="6" fill="#fff"/><rect x="11" y="-3" width="3" height="6" fill="#fff"/>'],
  playground: ['#f2a900', '<rect x="-11" y="-10" width="3" height="20" fill="#fff"/><path d="M-8-8L10 9l-2 2L-8-4z" fill="#fff"/><circle cx="8" cy="-6" r="3" fill="#fff"/>'],
  pharmacy: ['#29b36b', '<g transform="rotate(-35)"><rect x="-12" y="-5" width="24" height="10" rx="5" fill="#fff"/><path d="M0-5v10" stroke="#29b36b" stroke-width="2"/></g>'],
  flower: ['#e75fa8', '<g fill="#fff"><circle cy="-6" r="4.5"/><circle cx="6" cy="-1" r="4.5"/><circle cx="4" cy="6" r="4.5"/><circle cx="-4" cy="6" r="4.5"/><circle cx="-6" cy="-1" r="4.5"/></g><circle r="3.5" fill="#ffd23f"/>'],
  cinema: ['#3a3a5c', '<rect x="-12" y="-9" width="24" height="18" rx="2" fill="#fff"/><path d="M-12-4h24M-12 4h24" stroke="#3a3a5c" stroke-width="2" stroke-dasharray="3 2.5"/><path d="M-3-3l6 3-6 3z" fill="#3a3a5c"/>']
};
function glyphSvg(id, sz) { var g = GL[id]; return '<svg viewBox="-17 -17 34 34" width="' + sz + '" height="' + sz + '"><circle r="16" fill="' + g[0] + '" stroke="#fff" stroke-width="2"/>' + g[1] + '</svg>'; }

/* ---------- 지도 그리기 ---------- */
var map = $('#map');
var MV = { korea: '0 0 540 590', town: '0 0 540 440', hill: '0 0 540 440', ruler: '0 0 540 440' };
var cellC = function (c, r) { var t = K.T; return [t.ox + c * t.cell + t.cell / 2, t.oy + r * t.cell + t.cell / 2]; };

// 폭이 모자란 화면에서는 먼 섬이 필요 없는 주문의 지도를 육지에, 등고선 지도를 언덕에 맞춰 크게 그린다.
var CROP = { korea: '104 -8 350 606', hill: '104 0 404 440' };
function useCrop(o) {
  var b = $('#mapwrap').getBoundingClientRect(), r = b.width / b.height;
  return o.mode === 'korea' ? r < 0.91 && !o.ok.ids.length : o.mode === 'hill' && r < 1.2;
}
function drawKorea(spec, nature, crop) {
  var h = '<defs><filter id="sh" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#0a3a70" flood-opacity=".4"/></filter></defs>';
  h += '<rect x="-1200" y="-1200" width="2940" height="2990" fill="#4db2ee"/>';
  for (var i = 0; i < 9; i++) h += '<path class="wave" style="animation-delay:' + (-i * .7) + 's" d="M' + (20 + (i * 97) % 480) + ' ' + (30 + (i * 151) % 540) + 'q10-8 20 0t20 0t20 0" stroke="#fff" stroke-opacity=".35" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
  h += '<g filter="url(#sh)"><path d="' + pathOf(K.NK) + '" fill="#cfd5db" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></g>';
  h += '<text x="300" y="30" font-size="15" fill="#7b8794" font-weight="900" text-anchor="middle">북한</text>';
  var base = K.R.filter(function (r) { return r.big; }), metro = K.R.filter(function (r) { return !r.big; });
  h += '<g filter="url(#sh)">';
  base.concat(metro).forEach(function (r) {
    h += '<g class="reg" tabindex="0" data-id="' + r.id + '" data-region="' + r.id + '" data-name="' + r.short + '"><path d="' + pathOf(r.poly) + '" fill="' + r.color + '"/></g>';
  });
  K.ISL.forEach(function (s) {
    var p = K.proj(s.c[0], s.c[1]);
    h += '<g class="isl" tabindex="0" data-id="' + s.id + '" data-region="' + s.region + '" data-name="' + s.name + '"><ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + (s.rx * 80) + '" ry="' + (s.ry * 98) + '"/>';
    if (s.twin) { var q = K.proj(s.twin[0], s.twin[1]); h += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="4" ry="3"/>'; }
    h += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + (s.rx * 80 + 12) + '" ry="' + (s.ry * 98 + 12) + '" fill="transparent" stroke="none" class="hit"/></g>';
  });
  h += '</g>';
  // 휴전선
  h += '<path d="' + pathOf(K.DMZ).replace('Z', '') + '" fill="none" stroke="#e63946" stroke-width="2" stroke-dasharray="6 4" opacity=".8"/>';
  // 자연
  if (nature) {
    var N = K.NAT;
    N.plains.forEach(function (p) { var q = K.proj(p.c[0], p.c[1]); h += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="' + p.rx * 80 + '" ry="' + p.ry * 98 + '" fill="#fff7a8" fill-opacity=".55" stroke="#c9b400" stroke-dasharray="4 3" pointer-events="none"/>'; if (p.lab) q = K.proj(p.lab[0], p.lab[1]); h += '<text class="natlab" x="' + q[0] + '" y="' + (q[1] + 3) + '">' + p.name + '</text>'; });
    N.ranges.forEach(function (r) { h += '<polyline points="' + pts(r.pts) + '" fill="none" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 7" pointer-events="none"/>'; var q = K.proj(r.lab[0], r.lab[1]); h += '<text class="natlab" x="' + q[0] + '" y="' + q[1] + '" transform="rotate(70 ' + q[0] + ' ' + q[1] + ')">' + r.name + '</text>'; });
    N.rivers.forEach(function (r) { h += '<polyline points="' + pts(r.pts) + '" fill="none" stroke="#1a73e8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>'; var q = K.proj(r.lab[0], r.lab[1]); h += '<text class="natlab" style="fill:#0b4aa3" x="' + q[0] + '" y="' + q[1] + '">' + r.name + '</text>'; });
    N.mountains.forEach(function (m) { var q = K.proj(m.c[0], m.c[1]); h += '<path d="M' + (q[0] - 8) + ' ' + (q[1] + 6) + 'l8-14 8 14z" fill="#8a5a2b" stroke="#fff" stroke-width="1.4" pointer-events="none"/><text class="natlab" x="' + (m.lab ? K.proj(m.lab[0], m.lab[1])[0] : q[0]) + '" y="' + (m.lab ? K.proj(m.lab[0], m.lab[1])[1] : q[1] + 17) + '">' + m.name + '</text>'; });
  }
  // 바다 이름
  K.SEAL.forEach(function (s) { var q = !crop ? K.proj(s[1], s[2]) : s[0] === '서해' ? [130, 262] : s[0] === '동해' ? [426, 140] : K.proj(s[1], s[2]); h += '<text class="sealab" x="' + q[0] + '" y="' + q[1] + '">' + s[0] + '</text>'; });
  // 이름표
  if (spec.labels !== 'none') {
    K.R.forEach(function (r) {
      if (spec.labels === 'big' && !r.big) return;
      var q = K.proj(r.lab[0], r.lab[1]); if (nature && r.id === 'jeju') q = K.proj(127.2, 33.36); if (nature && r.id === 'jeonnam') q = K.proj(127.15, 34.86);
      if (r.id === 'sejong') q = [q[0], q[1] - 11]; if (r.id === 'daejeon') q = [q[0] + 2, q[1] + 15]; // 작은 두 도시는 이름을 위아래로 비켜 적는다
      h += '<text class="lab" data-lab="' + r.id + '" x="' + q[0] + '" y="' + (q[1] + 5) + '" font-size="' + (r.id === 'jeju' ? 16 : !r.big ? 12.5 : nature ? 15 : 17) + '">' + r.short + '</text>';
    });
  }
  // 나침반
  h += '<g transform="translate(' + (crop ? '398' : '54') + ' 505)" pointer-events="none"><circle r="30" fill="#fff" fill-opacity=".85" stroke="#2a7fc0" stroke-width="2"/><path d="M0-24l6 24h-12z" fill="#e63946"/><path d="M0 24l6-24h-12z" fill="#7a8ca3"/><text y="-30" font-size="17" text-anchor="middle" class="lab" style="fill:#e63946">북</text><text x="41" y="5" font-size="15" class="lab">동</text><text x="-41" y="5" font-size="15" class="lab">서</text><text y="46" font-size="15" class="lab">남</text></g>';
  map.innerHTML = h;
}

function trees(list) { return '<g pointer-events="none">' + list.map(function (t) { return '<g transform="translate(' + t[0] + ' ' + t[1] + ') scale(' + t[2] + ')"><path d="M-3 4h6v16h-6z" fill="#8a5a2b"/><circle cx="-10" cy="2" r="11" fill="#57a862"/><circle cx="10" cy="2" r="11" fill="#57a862"/><circle cy="-8" r="15" fill="#67b872"/></g>'; }).join('') + '</g>'; }
function drawTown(spec, scale) {
  var t = K.T, h = '<rect x="-1200" y="-1200" width="2940" height="2840" fill="#bfe8a0"/>' + trees([[52, -40, 1], [118, -96, 1.3], [214, -58, .9], [318, -120, 1.2], [404, -62, 1], [486, -104, 1.3], [46, 486, 1.2], [140, 548, 1], [250, 500, 1.3], [342, 566, .9], [420, 494, 1], [500, 540, 1.3], [180, -160, 1], [450, 606, 1.1], [80, 606, 1.2]]);
  h += '<rect x="' + (t.ox - 8) + '" y="' + (t.oy - 8) + '" width="' + (t.cols * t.cell + 16) + '" height="' + (t.rows * t.cell + 16) + '" rx="18" fill="#8d96a3"/>';
  for (var i = 1; i < t.cols; i++) h += '<path d="M' + (t.ox + i * t.cell) + ' ' + (t.oy + 4) + 'V' + (t.oy + t.rows * t.cell - 4) + '" stroke="#fff" stroke-width="2.5" stroke-dasharray="8 7" opacity=".8"/>';
  for (var j = 1; j < t.rows; j++) h += '<path d="M' + (t.ox + 4) + ' ' + (t.oy + j * t.cell) + 'H' + (t.ox + t.cols * t.cell - 4) + '" stroke="#fff" stroke-width="2.5" stroke-dasharray="8 7" opacity=".8"/>';
  t.grid.forEach(function (row, r) {
    row.forEach(function (id, c) {
      var p = cellC(c, r), x = p[0] - 33, y = p[1] - 33;
      if (t.decor[id]) {
        h += '<rect x="' + x + '" y="' + y + '" width="66" height="66" rx="14" fill="' + (id === 'pond' ? '#8fd3ff' : id === 'field' ? '#f3e08a' : '#7fc66b') + '"/>';
        if (id === 'pond') h += '<path d="M' + (p[0] - 18) + ' ' + p[1] + 'q8-6 14 0t14 0t14 0M' + (p[0] - 14) + ' ' + (p[1] + 12) + 'q8-6 14 0t14 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
        if (id === 'field') for (var k = 0; k < 4; k++) h += '<path d="M' + (x + 8) + ' ' + (y + 12 + k * 14) + 'h50" stroke="#d9b94a" stroke-width="4" stroke-linecap="round"/>';
        if (id === 'forest') [[-14, -10], [10, -14], [-4, 10], [16, 8]].forEach(function (o) { h += '<circle cx="' + (p[0] + o[0]) + '" cy="' + (p[1] + o[1]) + '" r="10" fill="#3f9d4a" stroke="#2c7a37" stroke-width="2"/>'; });
        return;
      }
      var g = GL[id], showName = spec.labels === 'show';
      h += '<g class="bld" tabindex="0" data-id="' + id + '" data-name="' + K.T.name[id] + '"><rect class="blk" x="' + x + '" y="' + y + '" width="66" height="66" rx="14" fill="#fffdf2" stroke="' + g[0] + '"/>';
      h += '<g transform="translate(' + p[0] + ' ' + (p[1] + (showName ? -10 : 0)) + ') scale(' + (showName ? 1.15 : 1.55) + ')"><circle r="16" fill="' + g[0] + '" stroke="#fff" stroke-width="2"/>' + g[1] + '</g>';
      if (showName) h += '<text x="' + p[0] + '" y="' + (p[1] + 28) + '" font-size="17" text-anchor="middle" fill="#26364d" font-weight="900">' + K.T.name[id] + '</text>';
      h += '</g>';
    });
  });
  h += '<g id="mcomp" transform="translate(38 28)" pointer-events="none"><circle r="20" fill="#fff" stroke="#2a7fc0" stroke-width="2"/><path d="M0-15l5 15h-10z" fill="#e63946"/><path d="M0 15l5-15h-10z" fill="#7a8ca3"/><text y="-23" x="0" font-size="12" text-anchor="middle" fill="#e63946" font-weight="900">북</text></g>';
  var sb = t.cell, y0 = t.oy + t.rows * t.cell + 42;
  h += '<g id="scalebar"><path d="M18 ' + y0 + 'h' + sb + 'M18 ' + (y0 - 6) + 'v12M' + (18 + sb) + ' ' + (y0 - 6) + 'v12" stroke="#26364d" stroke-width="3"/><rect x="18" y="' + (y0 - 3) + '" width="' + sb + '" height="6" fill="#fff"/><text x="' + (28 + sb) + '" y="' + (y0 + 5) + '" font-size="18" font-weight="900" fill="#26364d" id="sbtxt">한 칸 = ' + K.fm(scale || 100) + '</text></g>';
  map.innerHTML = h;
}

function drawHill(crop) {
  var L = K.HL, h = '<rect x="-1200" y="-1200" width="2940" height="2840" fill="#dcf0c0"/>' + trees([[150, -60, 1.2], [252, -110, 1], [346, -58, 1.3], [440, -120, 1.1], [500, -50, .9], [60, -96, 1], [150, 500, 1], [226, 560, 1.3], [300, 498, 1.1], [396, 552, 1], [470, 500, 1.3], [66, 540, 1.1], [330, 612, 1], [130, 620, 1.2]]);
  var cols = ['#c7e79b', '#a9d77f', '#c8bf7a', '#b49a5f'];
  function ring(level) { var s = []; for (var d = 0; d < 360; d += 6) { var th = d * Math.PI / 180, r = K.hillR(level, th); s.push((L.cx + r * Math.cos(th)).toFixed(1) + ' ' + (L.cy + r * Math.sin(th)).toFixed(1)); } return 'M' + s.join('L') + 'Z'; }
  h += '<g id="flat">';
  L.levels.forEach(function (lv, i) { h += '<path d="' + ring(lv) + '" fill="' + cols[i] + '" stroke="#7a5a2f" stroke-width="1.8" stroke-linejoin="round"/>'; });
  L.levels.forEach(function (lv) { var th = 62 * Math.PI / 180, r = K.hillR(lv, th), x = L.cx + r * Math.cos(th), y = L.cy + r * Math.sin(th); h += '<rect x="' + (x - 22) + '" y="' + (y - 10) + '" width="44" height="20" rx="10" fill="#fff" opacity=".92"/><text x="' + x + '" y="' + (y + 5) + '" font-size="15" font-weight="900" text-anchor="middle" fill="#6a4a1f">' + lv + 'm</text>'; });
  h += '<path d="M' + L.cx + ' ' + (L.cy - 4) + 'v-16l11 5-11 5" fill="#e63946" stroke="#a31224" stroke-width="1.5"/><path d="M' + L.cx + ' ' + (L.cy + 4) + 'V' + (L.cy - 20) + '" stroke="#555" stroke-width="2"/><text x="' + (L.cx) + '" y="' + (L.cy + 20) + '" font-size="14" font-weight="900" text-anchor="middle" fill="#fff" stroke="#6a4a1f" stroke-width="3" paint-order="stroke">산꼭대기</text></g>';
  K.HH.forEach(function (hh) {
    h += '<g class="hh" tabindex="0" data-id="' + hh.id + '" data-name="' + hh.letter + ' 집"><circle class="hit" cx="' + hh.x + '" cy="' + hh.y + '" r="22" fill="transparent"/><g transform="translate(' + hh.x + ' ' + hh.y + ')" pointer-events="none"><circle class="hbadge" r="14" fill="#fff" stroke="#e8575a" stroke-width="3"/><path d="M-8 0L0-8l8 8z" fill="#ff7a7a"/><rect x="-5.5" y="0" width="11" height="7" fill="#ffd9a0"/><text y="-12" x="0" font-size="1" fill="none">.</text></g><g transform="translate(' + (hh.x + 13) + ' ' + (hh.y - 13) + ')" pointer-events="none"><circle r="10.5" fill="#26364d"/><text y="5" font-size="15" text-anchor="middle" fill="#fff" font-weight="900">' + hh.letter + '</text></g></g>';
  });
  h += '<g transform="translate(' + (crop ? 146 : 38) + ' 38)" pointer-events="none"><circle r="20" fill="#fff" stroke="#2a7fc0" stroke-width="2"/><path d="M0-15l5 15h-10z" fill="#e63946"/><path d="M0 15l5-15h-10z" fill="#7a8ca3"/><text y="-23" font-size="12" text-anchor="middle" fill="#e63946" font-weight="900">북</text></g>';
  h += '<text x="' + (crop ? 126 : 40) + '" y="418" font-size="17" fill="#26364d" font-weight="900">서쪽</text><text x="500" y="418" font-size="17" text-anchor="end" fill="#26364d" font-weight="900">동쪽</text>';
  map.innerHTML = h;
}

function drawRuler(o) {
  var h = '<rect x="-1200" y="-1200" width="2940" height="2840" fill="#f6efd8"/><rect x="24" y="52" width="492" height="230" rx="20" fill="#cfe9b8" stroke="#8fba6a" stroke-width="3"/>';
  h += '<path d="M40 230Q140 110 260 200T500 110" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M40 230Q140 110 260 200T500 110" fill="none" stroke="#e0b25a" stroke-width="2" stroke-dasharray="8 6"/>';
  var x0 = 60, per = 50, x1 = x0 + o.cm * per;
  h += '<text x="270" y="40" font-size="20" font-weight="900" text-anchor="middle" fill="#6a5a2a">축척 1:' + o.N.toLocaleString('en-US') + ' 지도</text>';
  h += '<path d="M' + x0 + ' 260H' + x1 + '" stroke="#e63946" stroke-width="5" stroke-linecap="round"/>';
  h += '<g transform="translate(' + x0 + ' 190)"><path d="M0 70c-10-18-14-26-14-34a14 14 0 0 1 28 0c0 8-4 16-14 34z" fill="#2a9df4" stroke="#fff" stroke-width="3"/><circle cy="36" r="5" fill="#fff"/></g>';
  h += '<g transform="translate(' + x1 + ' 190)"><path d="M0 70c-10-18-14-26-14-34a14 14 0 0 1 28 0c0 8-4 16-14 34z" fill="#ee4b2b" stroke="#fff" stroke-width="3"/><circle cy="36" r="5" fill="#fff"/></g>';
  h += '<rect x="30" y="300" width="480" height="64" rx="8" fill="#ffe27a" stroke="#c9a200" stroke-width="3"/>';
  for (var i = 0; i <= 8; i++) { var x = 60 + i * per; h += '<path d="M' + x + ' 300v26" stroke="#6a5000" stroke-width="2.5"/><text x="' + x + '" y="352" font-size="19" font-weight="900" text-anchor="middle" fill="#6a5000">' + i + '</text>'; if (i < 8) for (var m = 1; m < 5; m++) h += '<path d="M' + (x + m * 10) + ' 300v10" stroke="#6a5000" stroke-width="1.4"/>'; }
  h += '<text x="498" y="352" font-size="14" font-weight="900" text-anchor="end" fill="#6a5000">cm</text>';
  h += '<text x="' + ((x0 + x1) / 2) + ' " y="250" font-size="22" font-weight="900" text-anchor="middle" fill="#e63946">' + o.cm + 'cm</text>';
  map.innerHTML = h;
}

/* ---------- 탈것 이동 ---------- */
var VOFF = { busan: [34, 33], daejeon: [28, 22], sejong: [0, -7] }; // 도착한 곳과 이웃 도시 이름을 가리지 않게 비켜 세운다
var veh = null, pos = { korea: null, town: null, hill: null, ruler: null };
function placeVeh(x, y, flip) {
  if (!veh || !veh.parentNode) { veh = NS('g', { 'class': 'veh' }); map.appendChild(veh); }
  var s = G && G.cur && G.cur.mode === 'korea' ? 1.05 : 1.25;
  veh.innerHTML = '<g transform="scale(' + (flip ? -s : s) + ' ' + s + ')">' + VG[S.veh] + '</g>';
  var md = G && G.cur && G.cur.mode; // 도착한 곳의 이름을 가리지 않게 조금 비켜 세운다
  veh.setAttribute('transform', 'translate(' + (md === 'hill' ? Math.max(x - 26, map.viewBox.baseVal.x + 21) : x) + ' ' + (md === 'town' ? y - 8 : md === 'korea' ? y - 23 : y) + ')');
  veh._p = [x, y];
}
function startPos(mode, o) {
  if (mode === 'korea') return pos.korea || K.proj(126.05, 37.0); // 서해에서 출발: 대전·세종을 가리지 않게
  if (mode === 'town') { var f = o && o.from ? K.cellOf(o.from) : (pos.town ? null : K.cellOf('post')); if (f) return cellC(f[0], f[1]); return pos.town; }
  if (mode === 'hill') return pos.hill || [74, 345];
  return [60, 238];
}
function moveVeh(to, dur, cb) {
  if (!veh) { cb && cb(); return; }
  var from = veh._p.slice(), t0 = performance.now(), d = dur * SPD, dx = to[0] - from[0], flip = dx < 0;
  var arc = Math.min(60, Math.hypot(dx, to[1] - from[1]) * 0.18);
  SFX.go();
  function step(now) {
    var k = Math.min(1, (now - t0) / d), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    var x = from[0] + dx * e, y = from[1] + (to[1] - from[1]) * e - Math.sin(Math.PI * e) * arc;
    placeVeh(x, y, flip); veh._p = [x, y];
    if (k < 1) raf(step); else { veh._p = to.slice(); placeVeh(to[0], to[1], flip); cb && cb(); }
  }
  raf(step);
}
function hop(cb) {
  if (!veh) { cb && cb(); return; }
  var p = veh._p.slice(), t0 = performance.now(), d = 500 * SPD;
  (function step(now) { var k = Math.min(1, (now - t0) / d); placeVeh(p[0], p[1] - Math.sin(Math.PI * k) * 14); veh._p = p; if (k < 1) raf(step); else { placeVeh(p[0], p[1]); cb && cb(); } })(t0);
}

/* ---------- 화면 ---------- */
var screens = ['title', 'stages', 'garage', 'stamps', 'play', 'result'];
function show(id) { screens.forEach(function (s) { $('#' + s).classList.toggle('on', s === id); }); document.body.dataset.screen = id; }
function coinsRefresh() { ['t-coins', 's-coins', 'g-coins', 'p-coins'].forEach(function (i) { var e = $('#' + i); if (e) e.textContent = S.coins; }); }

function titleScene() {
  var h = '<svg viewBox="0 0 800 200" preserveAspectRatio="xMidYMax slice"><path d="M0 160Q200 120 400 150T800 140V200H0z" fill="#4fb860"/><path d="M0 178h800v22H0z" fill="#8b95a5"/><path d="M0 188h800" stroke="#fff" stroke-width="3" stroke-dasharray="26 18"/>';
  h += '<g transform="translate(110 130) scale(1.1)"><ellipse cx="0" cy="40" rx="30" ry="5" fill="rgba(0,0,0,.18)"/><path d="M0-30l20 14h-40z" fill="#ff7aa8"/><rect x="-16" y="-16" width="32" height="42" fill="#fff4cf"/><rect x="-5" y="4" width="10" height="22" fill="#a0643a"/></g>';
  h += '<g transform="translate(680 140)"><circle cx="0" cy="-10" r="22" fill="#3fb55f"/><circle cx="-18" cy="0" r="15" fill="#3fb55f"/><circle cx="18" cy="0" r="15" fill="#3fb55f"/><rect x="-5" y="6" width="10" height="26" fill="#8a5a2b"/></g>';
  h += '<g id="ts-veh" transform="translate(300 160) scale(2.3)">' + VG[S.veh] + '</g></svg>';
  $('#t-scene').innerHTML = h;
  var v = $('#ts-veh'); if (v) { var x = 140, dir = 1; clearInterval(titleScene.t); titleScene.t = setInterval(function () { x += dir * 3; if (x > 640) dir = -1; if (x < 140) dir = 1; v.setAttribute('transform', 'translate(' + x + ' 156) scale(' + (dir * 2.3) + ' 2.3)'); }, 40); }
}

function goTitle() { show('title'); coinsRefresh(); soundIcon(); titleScene(); }
var curTrack = 'a';
function goStages(tr) {
  curTrack = tr; show('stages'); coinsRefresh();
  $('#s-title').textContent = tr === 'a' ? '4학년 지도 읽기' : '5학년 우리나라 국토';
  var specs = K.STAGES[tr], h = '', nextShown = false;
  specs.forEach(function (sp, i) {
    var key = tr + (i + 1), st = S.stars[key] || 0, unlocked = i === 0 || (S.stars[tr + i] || 0) > 0;
    var cls = 'node' + (!unlocked ? ' lock' : (!st && !nextShown ? ' next' : ''));
    if (unlocked && !st) nextShown = true;
    h += '<button class="' + cls + '" data-i="' + i + '" ' + (unlocked ? '' : 'disabled') + '><span>' + (unlocked ? (i + 1) : '<svg viewBox="0 0 24 24" width="30" height="30"><rect x="5" y="11" width="14" height="10" rx="2" fill="#8a97a8"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="#8a97a8" stroke-width="2.4" fill="none"/></svg>') + '</span>';
    h += '<small>' + sp.name + '</small><span class="nstars">' + starSvg(st >= 1, 14) + starSvg(st >= 2, 14) + starSvg(st >= 3, 14) + '</span></button>';
  });
  $('#s-grid').innerHTML = h;
  $('#s-grid').onclick = function (e) { var b = e.target.closest('.node'); if (b && !b.disabled) { SFX.tap(); startStage(tr, +b.dataset.i); } };
}
function goGarage(back) {
  show('garage'); coinsRefresh(); G_back = back || 'title';
  var h = '';
  VEH.forEach(function (v) {
    var own = S.owned.indexOf(v.id) >= 0, on = S.veh === v.id;
    h += '<div class="vcard' + (on ? ' on' : '') + '">' + vehSvg(v.id) + '<div class="vn">' + v.name + '</div><div class="vp">시간 +' + v.time + '초 · 힌트 ' + v.hints + '개' + (v.hearts ? ' · 하트 +' + v.hearts : '') + '</div>';
    if (on) h += '<button class="dis" disabled>타는 중</button>';
    else if (own) h += '<button data-eq="' + v.id + '">타기</button>';
    else h += '<button class="buy' + (S.coins < v.price ? ' dis' : '') + '" data-buy="' + v.id + '">' + v.price + ' 코인</button>';
    h += '</div>';
  });
  $('#g-grid').innerHTML = h;
}
var G_back = 'title';
$('#g-grid').addEventListener('click', function (e) {
  var b = e.target.closest('button'); if (!b) return;
  if (b.dataset.eq) { S.veh = b.dataset.eq; save(); SFX.tap(); goGarage(G_back); }
  if (b.dataset.buy) { var v = VID[b.dataset.buy]; if (S.coins >= v.price) { S.coins -= v.price; S.owned.push(v.id); S.veh = v.id; save(); SFX.buy(); goGarage(G_back); } else { SFX.bad(); b.textContent = (v.price - S.coins) + ' 코인 모자라요'; setTimeout(function () { b.textContent = v.price + ' 코인'; }, 1400); } }
});
function stampSvg(r, cnt, sz) {
  var xs = r.poly.map(function (p) { return K.proj(p[0], p[1]); }), minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
  xs.forEach(function (q) { minx = Math.min(minx, q[0]); maxx = Math.max(maxx, q[0]); miny = Math.min(miny, q[1]); maxy = Math.max(maxy, q[1]); });
  var w = maxx - minx, hh = maxy - miny, sc = 64 / Math.max(w, hh, 30);
  var d = 'M' + xs.map(function (q) { return ((q[0] - minx - w / 2) * sc).toFixed(1) + ' ' + ((q[1] - miny - hh / 2) * sc).toFixed(1); }).join('L') + 'Z';
  var tier = cnt >= 5 ? 'gold' : cnt >= 3 ? 'silver' : cnt >= 1 ? 'bronze' : 'none';
  var ring = { gold: '#e0a800', silver: '#9aa7b8', bronze: '#c77a3a', none: '#cfd9e5' }[tier];
  return '<svg viewBox="-50 -50 100 100"><circle r="46" fill="' + (cnt ? '#fff' : '#eef2f7') + '" stroke="' + ring + '" stroke-width="' + (cnt ? 6 : 3) + '" ' + (cnt ? '' : 'stroke-dasharray="6 5"') + '/><g transform="rotate(' + (cnt ? -8 : 0) + ')"><path d="' + d + '" fill="' + (cnt ? r.color : '#cfd9e5') + '" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></g>' + (cnt ? '<path d="M-40 28Q0 44 40 28" fill="none" stroke="' + ring + '" stroke-width="3" opacity=".6"/>' : '<text y="8" font-size="26" text-anchor="middle" fill="#9aa7b8" font-weight="900">?</text>') + '</svg>';
}
var STAMPS = K.R.map(function (r) { return r.id; });
function goStamps(back) {
  show('stamps'); S_back = back || 'title';
  var n = 0, h = '';
  K.R.forEach(function (r) { var c = (S.stamps[r.id] || 0) + (r.id === 'jeonnam' ? S.stamps.gwangju || 0 : 0); // 합치기 전에 모은 광주 도장도 함께 센다
    if (c) n++; h += '<div class="stamp">' + stampSvg(r, c) + '<div class="sn">' + (c ? r.full : '???') + '</div><div class="sc">' + (c ? '배달 ' + c + '번' : '아직 못 갔어요') + '</div></div>'; });
  $('#m-title').textContent = '도장첩 ' + n + '/' + K.R.length;
  $('#m-grid').innerHTML = h;
}
var S_back = 'title';

/* ---------- 게임 ---------- */
var G = null, timerId = null, botId = null, hiddenAt = 0, autoLog = [];
function maxHearts() { return 3 + VID[S.veh].hearts; }
function heartsHtml() { var h = '', m = G.maxHearts; for (var i = 0; i < m; i++) h += heartSvg.replace('<svg', '<svg class="' + (i >= G.hearts ? 'lost' : '') + '"'); return h; }
function dotsHtml() { var h = ''; G.dots.forEach(function (d, i) { h += '<i class="' + d + (i === G.dotIdx ? ' cur' : '') + '"></i>'; }); return h; }

function startStage(tr, idx) {
  var spec = K.STAGES[tr][idx];
  var seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0, rnd = K.mulberry(seed);
  var orders = K.makeOrders(spec, rnd); orders.forEach(function (o, i) { o.dotIdx = i; });
  G = { track: tr, idx: idx, spec: spec, queue: orders.slice(), total: orders.length, hearts: maxHearts(), maxHearts: maxHearts(), coins: 0, streak: 0, best: 0, hints: VID[S.veh].hints, lost: 0, done: 0, newStamps: [], misses: [], dots: orders.map(function () { return ''; }), dotIdx: 0, cur: null, locked: true, rnd: rnd, firstTry: 0 };
  pos = { korea: null, town: null, hill: null, ruler: null }; veh = null;
  show('play'); coinsRefresh(); soundIcon();
  $('#p-name').innerHTML = (tr === 'a' ? '4-' : '5-') + (idx + 1) + '<span class="nm"> ' + spec.name + '</span>';
  $('#p-mascot').innerHTML = MASCOT;
  $('#p-hearts').innerHTML = heartsHtml(); $('#p-dots').innerHTML = dotsHtml();
  $('#p-hints').textContent = G.hints; $('#p-hint').classList.toggle('off', G.hints <= 0);
  $('#p-legend').classList.remove('on');
  var mine = G; setTimeout(function () { if (G === mine) nextOrder(); }, 350 * SPD);
}

function renderMap(o) {
  var spec = G.spec;
  var crop = useCrop(o);
  X.clear(); map.setAttribute('viewBox', crop ? CROP[o.mode] : MV[o.mode]);
  veh = null;
  if (o.mode === 'korea') drawKorea(spec, spec.nature, crop);
  else if (o.mode === 'town') drawTown(spec, o.scale || (spec.slots.some(function (s) { return s[0] === 'steps' && s[1] && s[1].m; }) ? 100 : 100));
  else if (o.mode === 'hill') drawHill(crop);
  else drawRuler(o);
  var legend = $('#p-legend');
  if (o.mode === 'town' && spec.labels === 'hide') {
    var lh = ''; K.BUILDINGS.forEach(function (b) { lh += '<span class="lg" data-id="' + b.id + '">' + glyphSvg(b.id, 22) + K.T.name[b.id] + '</span>'; });
    legend.innerHTML = lh; legend.classList.add('on');
  } else legend.classList.remove('on');
  var sp = startPos(o.mode, o);
  if (crop) sp = o.mode === 'hill' && !pos.hill ? [176, 372] : [Math.max(126, Math.min(436, sp[0])), sp[1]];
  if (o.mode === 'town') {
    pos.town = sp;
    var mk = '';
    if (o.from) { var fc = K.cellOf(o.from), p1 = cellC(fc[0], fc[1]); mk += '<g class="mk"><circle cx="' + p1[0] + '" cy="' + p1[1] + '" r="40" fill="none" stroke="#e63946" stroke-width="4" stroke-dasharray="7 5" pointer-events="none"/><text x="' + p1[0] + '" y="' + (p1[1] - 37) + '" font-size="15.5" text-anchor="middle" fill="#e63946" font-weight="900" stroke="#fff" stroke-width="3" paint-order="stroke" pointer-events="none">출발</text></g>'; }
    if (o.to) { var tc = K.cellOf(o.to), p2 = cellC(tc[0], tc[1]); mk += '<g class="mk"><circle cx="' + p2[0] + '" cy="' + p2[1] + '" r="40" fill="none" stroke="#2a7fc0" stroke-width="4" stroke-dasharray="7 5" pointer-events="none"/><text x="' + p2[0] + '" y="' + (p2[1] - 37) + '" font-size="15.5" text-anchor="middle" fill="#2a7fc0" font-weight="900" stroke="#fff" stroke-width="3" paint-order="stroke" pointer-events="none">도착</text></g>'; }
    map.insertAdjacentHTML('beforeend', mk);
  }
  placeVeh(sp[0], sp[1], false);
}

function nextOrder() {
  if (!G) return;
  if (G.hearts <= 0) return finish(false);
  if (!G.queue.length) return finish(true);
  var o = G.cur = G.queue.shift();
  G.dotIdx = o.dotIdx;
  $('#p-dots').innerHTML = dotsHtml();
  renderMap(o);
  var card = $('#p-card'); $('#p-text').textContent = o.text;
  card.classList.remove('new'); void card.offsetWidth; card.classList.add('new');
  var ch = $('#p-choices'); ch.innerHTML = '';
  if (o.kind === 'choice') {
    o.choices.forEach(function (c, i) { var b = document.createElement('button'); b.className = 'choice'; b.textContent = (i + 1) + '. ' + c.t; b.dataset.i = i; ch.appendChild(b); });
  }
  G.hintUsed = false; G.locked = false; $('#side').classList.remove('missed');
  G.timeMax = G.spec.time + VID[S.veh].time + (o.retry ? 4 : 0);
  G.t0 = Date.now(); G.paused = 0; G.warned = false;
  $('#p-tbar').style.width = '100%'; $('#p-tbar').className = ''; $('.timer').classList.remove('warn');
  clearInterval(timerId); timerId = setInterval(tick, 100);
  if (AUTO) schedBot();
}
function tick() {
  if (!G || G.locked) return;
  if (document.hidden || G.pausedAt) { return; }
  var left = G.timeMax - (Date.now() - G.t0 - G.paused) / 1000, f = Math.max(0, left / G.timeMax);
  var b = $('#p-tbar'); b.style.width = (f * 100) + '%'; b.className = f < .25 ? 'low' : f < .5 ? 'mid' : '';
  if (left < 3 && !AUTO) { $('.timer').classList.add('warn'); if (Math.floor(left * 10) % 10 === 0) SFX.tick(); }
  if (left <= 0) result(false, null, 'time');
}
document.addEventListener('visibilitychange', function () { if (!G) return; if (document.hidden) hiddenAt = Date.now(); else if (hiddenAt) { G.paused += Date.now() - hiddenAt; hiddenAt = 0; } });

function answerText(o) {
  if (o.kind === 'choice') return o.choices.filter(function (c) { return c.ok; })[0].t;
  if (o.mode === 'korea') { var a = o.ok.regions.map(function (r) { return K.RID[r].short; }).concat(o.ok.ids.map(function (i) { return K.ISLID[i] ? K.ISLID[i].name : K.RID[i].short; })); return a.join(', '); }
  if (o.mode === 'town') return o.ok.ids.map(function (i) { return K.T.name[i]; }).join(', ');
  return o.ok.ids.map(function (i) { return K.HH.filter(function (h) { return h.id === i; })[0].letter + ' 집'; }).join(', ');
}
function be(w) { return w + (K.jong(w) ? '이에요' : '예요'); }
function targetEls(o) {
  var sel = [];
  if (o.mode === 'korea') { o.ok.regions.forEach(function (r) { sel.push('.reg[data-id="' + r + '"]'); }); o.ok.ids.forEach(function (i) { sel.push('[data-id="' + i + '"]'); }); }
  else o.ok.ids.forEach(function (i) { sel.push('[data-id="' + i + '"]'); });
  var out = []; sel.forEach(function (s) { var e = map.querySelector(s); if (e) out.push(e); });
  return out;
}
function elCenter(e, o) {
  var id = e.dataset.id;
  if (o.mode === 'korea') { var isl = K.ISLID[id]; if (isl) return K.proj(isl.c[0], isl.c[1]); var r = K.RID[id]; return K.proj(r.lab[0], r.lab[1] + (r.fs <= 9 ? 0.02 : 0)); }
  if (o.mode === 'town') { var c = K.cellOf(id); return cellC(c[0], c[1]); }
  var h = K.HH.filter(function (x) { return x.id === id; })[0]; return [h.x, X.hillY(h)];
}
function isOk(o, el) {
  var id = el.dataset.id, rg = el.dataset.region;
  if (o.mode === 'korea') return o.ok.ids.length ? o.ok.ids.indexOf(id) >= 0 : o.ok.regions.indexOf(rg) >= 0;
  return o.ok.ids.indexOf(id) >= 0;
}
function svgToPx(x, y) {
  var r = map.getBoundingClientRect(), vb = map.viewBox.baseVal, s = Math.min(r.width / vb.width, r.height / vb.height);
  var ox = (r.width - vb.width * s) / 2, oy = (r.height - vb.height * s) / 2, w = $('#mapwrap').getBoundingClientRect();
  return [r.left - w.left + ox + (x - vb.x) * s, r.top - w.top + oy + (y - vb.y) * s];
}
function fx(x, y, text, spark, big) {
  var p = svgToPx(x, y), box = $('#fx');
  if (text) { var d = document.createElement('div'); d.className = 'pop' + (big ? ' big' : ''); d.style.left = p[0] + 'px'; d.style.top = p[1] + 'px'; d.textContent = text; box.appendChild(d); setTimeout(function () { d.remove(); }, 1000); }
  if (spark) for (var i = 0; i < 9; i++) { var s = document.createElement('div'); s.className = 'spark'; s.style.left = p[0] + 'px'; s.style.top = p[1] + 'px'; var a = i / 9 * Math.PI * 2; s.style.setProperty('--dx', Math.cos(a) * 40 + 'px'); s.style.setProperty('--dy', Math.sin(a) * 40 + 'px'); box.appendChild(s); (function (q) { setTimeout(function () { q.remove(); }, 800); })(s); }
}
var toastT = 0;
function toast(t, ms) { var e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove('on'); }, ms || 1600); }

map.addEventListener('click', function (e) {
  if (!G || G.locked || !G.cur || G.cur.kind !== 'tap') return;
  if (G.pausedAt) return;
  var el = e.target.closest('[data-id]'); if (!el) return;
  tapEl(nearCity(el, e));
});
map.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var el = e.target.closest('[data-id]'); if (el && G && !G.locked && G.cur.kind === 'tap') { e.preventDefault(); tapEl(el); } } });
// 휴대폰에서 광역시는 손톱보다 작다. 정답 도시에서 16px 안쪽을 누르면 그 도시를 누른 것으로 본다.
function nearCity(el, e) {
  var o = G.cur; if (!e || o.mode !== 'korea' || isOk(o, el)) return el;
  var best = el, bd = 16, w = $('#mapwrap').getBoundingClientRect();
  targetEls(o).forEach(function (t) {
    var r = K.RID[t.dataset.id]; if (r && r.big) return;
    var c = elCenter(t, o), p = svgToPx(c[0], c[1]), d = Math.hypot(e.clientX - w.left - p[0], e.clientY - w.top - p[1]);
    if (d < bd) { bd = d; best = t; }
  });
  return best;
}
function tapEl(el) {
  SFX.tap();
  var o = G.cur;
  result(isOk(o, el), el, 'tap');
}
$('#p-go').addEventListener('click', function () { if (G && G.skip) { SFX.tap(); G.skip(); } });
$('#mapwrap').addEventListener('pointerdown', function () { if (G && G.skip) G.hold(); }); // 그림을 짚어 보는 동안에는 기다린다
$('#p-choices').addEventListener('click', function (e) {
  var b = e.target.closest('.choice'); if (!b || !G || G.locked) return;
  choose(+b.dataset.i);
});
function choose(i) {
  var o = G.cur, c = o.choices[i], btns = $('#p-choices').children;
  SFX.tap();
  result(c.ok, btns[i], 'choice');
}
document.addEventListener('keydown', function (e) {
  if (!G || !$('#play').classList.contains('on')) return;
  if (e.key >= '1' && e.key <= '4' && G.cur && G.cur.kind === 'choice' && !G.locked && G.cur.choices[+e.key - 1]) choose(+e.key - 1);
});

function useHint() {
  if (!G || G.locked || G.hints <= 0 || G.hintUsed) return;
  G.hints--; G.hintUsed = true; $('#p-hints').textContent = G.hints; $('#p-hint').classList.toggle('off', G.hints <= 0);
  SFX.ok();
  X.hint(map, G.cur);
}
$('#p-hint').addEventListener('click', useHint);

function setHud() { $('#p-hearts').innerHTML = heartsHtml(); $('#p-dots').innerHTML = dotsHtml(); $('#p-coins').textContent = S.coins; }

function result(ok, el, how) {
  if (!G || G.locked) return;
  G.locked = true; clearInterval(timerId); clearTimeout(botId);
  var o = G.cur, left = Math.max(0, G.timeMax - (Date.now() - G.t0 - G.paused) / 1000);
  $('.timer').classList.remove('warn');
  if (ok) {
    SFX.ok();
    G.streak++; G.best = Math.max(G.best, G.streak); G.done++;
    var gain = 10, bonus = 0;
    if (!G.hintUsed) { if (left / G.timeMax > .5) bonus += 5; if (G.streak >= 5) bonus += 10; else if (G.streak >= 3) bonus += 5; } else gain = 5;
    if (o.retry) bonus += 5;
    gain += bonus; G.coins += gain; S.coins += gain; save();
    G.dots[o.dotIdx] = 'ok';
    var tgt = null, tel = null;
    if (o.kind === 'tap') { tel = el; tgt = elCenter(el, o); var off = VOFF[el.dataset.id]; if (off) tgt = [tgt[0] + off[0], tgt[1] + off[1]]; tel.classList.add('good'); }
    else { el.classList.add('good'); tgt = null; if (o.mode === 'ruler') tgt = [60 + o.cm * 50, 238]; else if (o.mode === 'town' && o.to) { var tcc = K.cellOf(o.to); tgt = cellC(tcc[0], tcc[1]); } }
    // 도장
    var stampRegion = null;
    if (o.mode === 'korea' && el && el.dataset) stampRegion = el.dataset.region;
    var gNow = G;
    function after() {
      if (G !== gNow) return;
      if (stampRegion) {
        var had = S.stamps[stampRegion] || 0; S.stamps[stampRegion] = had + 1; save(); if (stampRegion === 'jeonnam') had += S.stamps.gwangju || 0;
        if (!had) { G.newStamps.push(stampRegion); SFX.stamp(); toast('새 도장! ' + K.RID[stampRegion].full, 1400); }
      }
      setHud();
      setTimeout(function () { if (G === gNow) nextOrder(); }, (G.streak >= 3 ? 650 : 400) * SPD);
    }
    if (G.streak >= 3) { SFX.combo(Math.min(G.streak, 8)); $('#p-combo').textContent = '연속 ' + G.streak + '!'; var vb = map.viewBox.baseVal; fx(vb.x + vb.width / 2, vb.height * (o.mode === 'korea' ? 0.06 : 0.1), '연속 ' + G.streak + '!', false, true); } else $('#p-combo').textContent = '';
    if (tgt) { pos[o.mode] = tgt; fx(tgt[0], tgt[1] - 16, '+' + gain, true); moveVeh(tgt, 800, after); }
    else { fx(veh ? veh._p[0] : 200, veh ? veh._p[1] - 18 : 200, '+' + gain, true); hop(after); }
    if (o.retry) toast('아까 틀린 주문도 배달했어요!', 1400);
    setHud();
  } else {
    SFX.bad();
    G.streak = 0; $('#p-combo').textContent = ''; G.hearts--; G.lost++; G.dots[o.dotIdx] = 'bad';
    var ans = answerText(o), rest = 10000;
    var all = ans.split(', '), one = all.length > 2 ? ans + ' 가운데 한 곳이에요' : be(all.length === 2 ? all[0] + (K.jong(all[0]) ? '이나 ' : '나 ') + all[1] : /다$/.test(ans) && o.kind === 'choice' ? '「' + ans + '」' : ans);
    $('#p-why').textContent = (how === 'tap' ? '누른 곳은 ' + be(el.dataset.name) + '.\n' : how === 'time' ? '시간이 다 됐어요.\n' : '') + '정답은 ' + one + '.' + (o.why ? '\n' + o.why : '');
    $('#side').classList.add('missed'); $('#p-go').classList.remove('hold'); $('#p-go').style.setProperty('--t', rest * SPD + 'ms');
    if (el) el.classList.add('bad');
    if (o.kind === 'tap') { targetEls(o).forEach(function (e) { e.classList.add('good'); }); }
    else { var bs = $('#p-choices').children; o.choices.forEach(function (c, i) { if (c.ok) bs[i].classList.add('good'); }); }
    G.misses.push({ text: o.text, ans: ans, why: o.why });
    if (!o.retry) { var again = {}; for (var k in o) again[k] = o[k]; again.retry = true; G.queue.push(again); G.dots.push(''); again.dotIdx = G.dots.length - 1; G.total++; G.dots[o.dotIdx] = 'bad'; }
    setHud();
    var g0 = G, done = false;
    G.skip = function () { if (done) return; done = true; if (G === g0) { G.skip = null; nextOrder(); } };
    X.show(map, o, el ? (how === 'tap' ? el.dataset.id : +el.dataset.i) : null);
    var auto = setTimeout(G.skip, rest * SPD); G.hold = function () { clearTimeout(auto); $('#p-go').classList.add('hold'); };
  }
}

/* 자동 시험 */
function schedBot() {
  clearTimeout(botId);
  var o = G.cur, wait = 120 + Math.random() * 200;
  var wrongNow = (AUTOMODE === 'err' && Math.random() < 0.3) || AUTOMODE === 'fail';
  botId = setTimeout(function () {
    if (!G || G.locked) return;
    if (o.kind === 'choice') {
      var idx = -1; o.choices.forEach(function (c, i) { if (c.ok !== wrongNow && idx < 0) idx = i; }); choose(idx);
    } else {
      var els = targetEls(o), all = Array.prototype.slice.call(map.querySelectorAll('[data-id]')), pick = null;
      if (wrongNow) pick = all.filter(function (e) { return !isOk(o, e); })[0];
      else pick = els[0];
      if (pick) tapEl(pick);
    }
  }, wait);
}

/* ---------- 끝 ---------- */
function finish(win) {
  clearInterval(timerId); clearTimeout(botId);
  var tr = G.track, idx = G.idx, key = tr + (idx + 1), stars = win ? (G.lost === 0 ? 3 : G.lost === 1 ? 2 : 1) : 0;
  var bonus = 0;
  if (win) { var prev = S.stars[key] || 0; if (stars > prev) { bonus = (stars - prev) * 20; S.coins += bonus; G.coins += bonus; S.stars[key] = stars; } }
  save(); coinsRefresh();
  if (AUTO) { autoLog.push(key + ':' + (win ? 'WIN' + stars : 'FAIL') + ' coins=' + G.coins); var lg = $('#log'); lg.textContent = autoLog.join('\n'); window.__autoLog = autoLog; document.title = 'AUTO ' + autoLog.length + ' last=' + autoLog[autoLog.length - 1]; }
  setTimeout(function () { showResult(win, stars, bonus); if (win) SFX.win(); else SFX.lose(); }, 300 * SPD);
}
function showResult(win, stars, bonus) {
  show('result');
  $('#r-title').textContent = !win ? '배달이 멈췄어요' : G.idx === 11 ? (G.track === 'a' ? '지도왕이 됐어요!' : '택배왕이 됐어요!') : '배달 완료!';
  $('#r-stars').innerHTML = win ? starSvg(stars >= 1, 64) + starSvg(stars >= 2, 64) + starSvg(stars >= 3, 64) : '<svg viewBox="-26 -22 52 44" width="120" height="76">' + VG[S.veh] + '</svg>';
  $('#r-line1').textContent = '배달한 상자 ' + G.done + '개, 코인 +' + G.coins;
  $('#r-line2').textContent = win ? (G.best >= 3 ? '최고 연속 ' + G.best + '번!' : (stars === 3 ? '하트를 하나도 안 잃었어요!' : '한 번도 안 틀리면 별이 3개예요.')) : '하트를 다 썼어요.';
  var nh = ''; G.newStamps.forEach(function (id) { nh += stampSvg(K.RID[id], 1); });
  $('#r-new').innerHTML = nh;
  var mh = G.misses.slice(0, 3).map(function (m) { return '· ' + esc(m.text.replace(/ ?배달해요!?$/, '').replace(/!$/, '')) + ' → <b>' + esc(m.ans) + '</b>' + (m.why ? ' <span class="why">' + esc(m.why) + '</span>' : ''); }).join('<br>');
  var mb = $('#r-miss'); mb.innerHTML = mh ? '<div>틀린 주문</div>' + mh : ''; mb.classList.toggle('on', !!mh);
  var hasNext = win && G.idx + 1 < K.STAGES[G.track].length;
  var bt = '';
  if (hasNext) bt += '<button class="big green small" id="b-next">다음 단계</button>';
  bt += '<button class="big orange small" id="b-again">' + (win ? '다시 하기' : '다시 도전') + '</button><button class="big gray small" id="b-list">목록</button>';
  $('#r-btns').innerHTML = bt;
  var tr = G.track, idx = G.idx;
  if ($('#b-next')) $('#b-next').onclick = function () { SFX.tap(); startStage(tr, idx + 1); };
  $('#b-again').onclick = function () { SFX.tap(); startStage(tr, idx); };
  $('#b-list').onclick = function () { SFX.tap(); G = null; goStages(tr); };
  if (AUTO) {
    var chain = AUTOMODE !== 'once' && QS.has('chain');
    setTimeout(function () {
      if (win && hasNext && chain) startStage(tr, idx + 1);
      else if (!win && chain) startStage(tr, idx);
      else document.title = 'AUTODONE ' + autoLog.join(' | ');
    }, 400);
  }
}

/* ---------- 버튼 ---------- */
function enter(tr) { SFX.tap(); if (K.STAGES[tr].some(function (s, i) { return S.stars[tr + (i + 1)]; })) goStages(tr); else startStage(tr, 0); } // 처음이면 1단계로 바로 들어간다
$('#go-a').onclick = function () { enter('a'); };
$('#go-b').onclick = function () { enter('b'); };
$('#go-garage').onclick = function () { SFX.tap(); goGarage('title'); };
$('#go-stamps').onclick = function () { SFX.tap(); goStamps('title'); };
$('#s-back').onclick = function () { SFX.tap(); goTitle(); };
$('#s-garage').onclick = function () { SFX.tap(); goGarage('stages'); };
$('#s-stamps').onclick = function () { SFX.tap(); goStamps('stages'); };
$('#g-back').onclick = function () { SFX.tap(); G_back === 'stages' ? goStages(curTrack) : goTitle(); };
$('#m-back').onclick = function () { SFX.tap(); S_back === 'stages' ? goStages(curTrack) : goTitle(); };
$('#t-sound').onclick = toggleSound; $('#p-sound').onclick = toggleSound;
$('#p-back').onclick = function () { if (!G) return; G.pausedAt = Date.now(); $('#quit').classList.add('on'); };
$('#q-no').onclick = function () { if (G && G.pausedAt) { G.paused += Date.now() - G.pausedAt; G.pausedAt = 0; } $('#quit').classList.remove('on'); };
$('#q-yes').onclick = function () { $('#quit').classList.remove('on'); clearInterval(timerId); clearTimeout(botId); var tr = G.track; G = null; goStages(tr); };
$('#ico-a').innerHTML = IC_MAP; $('#ico-b').innerHTML = IC_KOR;
document.addEventListener('pointerdown', function () { ac(); }, { once: true });

/* ---------- 시작 ---------- */
soundIcon(); coinsRefresh(); titleScene();
var qt = QS.get('track'), qs = QS.get('stage');
if (qt && qs) { startStage(qt, +qs - 1); }
else if (QS.get('view') === 'stages') goStages(qt || 'b');
else if (QS.get('view') === 'garage') goGarage('title');
else if (QS.get('view') === 'stamps') { if (QS.has('demo')) { K.R.forEach(function (r, i) { S.stamps[r.id] = (i * 2) % 7; }); } goStamps('title'); }
if (QS.has('dbg')) document.title = innerWidth + 'x' + innerHeight;
window.__G = function () { return G; };
})();
