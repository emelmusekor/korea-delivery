/* 틀린 주문을 지도 위에 그림으로 풀어 보이고, 힌트도 그림으로 준다. data.js 다음, game.js 앞에 불러온다. */
(function () {
'use strict';
var K = window.KD, X = window.KDX = {};
var OK = '#0a7a33', NO = '#cf2130', INK = '#20304d';
var map, root, see, taken, soft, unit, risen = null, stand = null, run = 0;

/* ---------- 그리기 도구 ---------- */
function add(tag, at, text, to) {
  var e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (var k in at) e.setAttribute(k, at[k]);
  if (text != null) e.textContent = text;
  (to || root).appendChild(e); return e;
}
function late(s) { return '--d:' + (+s).toFixed(2) + 's'; }
function cell(c, r) { var t = K.T; return [t.ox + c * t.cell + t.cell / 2, t.oy + r * t.cell + t.cell / 2]; }
function at(id) { var c = K.cellOf(id); return cell(c[0], c[1]); }
// 지금 화면에 보이는 네모(지도 좌표). 화면 비율 때문에 viewBox보다 넓게 보인다.
function seen(vb) {
  var b = map.getBoundingClientRect(), s = Math.min(b.width / vb[2], b.height / vb[3]) || 1, w = b.width / s, h = b.height / s;
  return [vb[0] - (w - vb[2]) / 2, vb[1] - (h - vb[3]) / 2, w, h, s];
}
function begin(mapEl, vb, hint) {
  run++; if (root && root.parentNode) root.parentNode.removeChild(root);
  map = mapEl; map.classList.remove('hinted'); map.classList.add(hint ? 'hinted' : 'why');
  see = seen(vb); unit = Math.max(1, 15 / (19 * see[4])); // 작은 화면에서도 이름표 글자가 15px보다 작아지지 않게
  root = add('g', { id: 'why', 'pointer-events': 'none' }, null, map); taken = []; soft = [];
}
X.clear = function () { run++; stand = null; root = risen = null; if (map) map.classList.remove('why', 'hinted'); }; // 새 지도를 그리기 바로 앞에 부른다
function block(x, y, r, r2) { taken.push([x - r, y - (r2 || r), 2 * r, 2 * (r2 || r)]); }
function hit(a, b) { var w = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]), h = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]); return w > 0 && h > 0 ? w * h : 0; }
// 지도에 적힌 이름들의 자리를 모은다. 이름표가 되도록 이 위를 덮지 않는다.
function written() {
  var back = root.getCTM().inverse();
  soft = [].filter.call(map.querySelectorAll('text'), function (t) { return !root.contains(t) && t.style.display !== 'none' && !t.closest('#mcomp'); }).map(function (t) {
    var b = t.getBBox(), m = back.multiply(t.getCTM()), x = [], y = [];
    [b.x, b.x + b.width].forEach(function (p) { [b.y + b.height * .15, b.y + b.height * .85].forEach(function (q) { x.push(m.a * p + m.c * q + m.e); y.push(m.b * p + m.d * q + m.f); }); });
    var l = Math.min.apply(0, x), t0 = Math.min.apply(0, y); return [l, t0, Math.max.apply(0, x) - l, Math.max.apply(0, y) - t0];
  });
}
// 이름표. (x, y)에서 r만큼 떨어진 빈자리를 골라 적는다. r이 0이면 그 자리에 적고, 다른 것이 있으면 조금 비킨다.
function tag(x, y, r, text, col, d, size, first, spots) {
  var fs = (size || 19) * unit, g = add('g', { 'class': 'wpop', style: late(d || 0) });
  var box = add('rect', { rx: 9 * unit, fill: col, stroke: '#fff', 'stroke-width': 2.4 * unit }, null, g), tip = add('path', { fill: col }, null, g);
  var t = add('text', { 'font-size': fs, 'font-weight': 900, 'text-anchor': 'middle', fill: '#fff' }, text, g);
  var w = t.getBBox().width + 18 * unit, h = fs * 1.62, gap = 10 * unit, best = null;
  var tries = spots ? spots(w, h) : r ? [[0, -1], [0, 1], [1, 0], [-1, 0], [.8, -.8], [-.8, -.8], [.8, .8], [-.8, .8]].map(function (v) { return [x + v[0] * (r + gap + w / 2), y + v[1] * (r + gap + h / 2), 1]; }) :
    [[0, 0], [0, .55], [0, -.55], [.3, 0], [-.3, 0], [.3, .55], [-.3, .55], [.3, -.55], [-.3, -.55], [0, 1.1], [0, -1.1], [.6, .8], [-.6, .8], [.6, -.8], [-.6, -.8]].map(function (v) { return [x + v[0] * w, y + v[1] * h, 0]; });
  tries.forEach(function (p, i) {
    var cx = Math.max(see[0] + w / 2 + 5, Math.min(see[0] + see[2] - w / 2 - 5, p[0])), cy = Math.max(see[1] + h / 2 + 5, Math.min(see[1] + see[3] - h / 2 - 5, p[1]));
    var b = [cx - w / 2, cy - h / 2, w, h], bad = i * 30 + (first != null && i !== first ? 25 + 30 * first : 0) + (Math.abs(cx - p[0]) + Math.abs(cy - p[1])) * 6;
    taken.forEach(function (o) { bad += hit(b, o) * 2; }); soft.forEach(function (o) { bad += hit(b, o) * 1.2; });
    if (!best || bad < best.bad) best = { bad: bad, b: b, cx: cx, cy: cy, tail: p[2] };
  });
  var b = best.b; taken.push(b);
  box.setAttribute('x', b[0]); box.setAttribute('y', b[1]); box.setAttribute('width', w); box.setAttribute('height', h);
  t.setAttribute('x', best.cx); t.setAttribute('y', best.cy + fs * .36);
  if (best.tail) { // 가리키는 꼬리
    var dx = x - best.cx, dy = y - best.cy, side = best.tail === 2 || Math.abs(dx) / w > Math.abs(dy) / h, q = 7 * unit, ex, ey;
    if (side) { ex = best.cx + Math.sign(dx) * w / 2; ey = Math.max(b[1] + q + 3, Math.min(b[1] + h - q - 3, y)); tip.setAttribute('d', 'M' + ex + ' ' + (ey - q) + 'l' + Math.sign(dx) * q * 1.2 + ' ' + q + 'l' + -Math.sign(dx) * q * 1.2 + ' ' + q + 'z'); }
    else { ey = best.cy + Math.sign(dy) * h / 2; ex = Math.max(b[0] + q + 5, Math.min(b[0] + w - q - 5, x)); tip.setAttribute('d', 'M' + (ex - q) + ' ' + ey + 'l' + q + ' ' + Math.sign(dy) * q * 1.2 + 'l' + q + ' ' + -Math.sign(dy) * q * 1.2 + 'z'); }
  }
  return g;
}
// 흰 테두리를 두른 굵은 선. 앞에서부터 그어진다.
function line(d, col, wide, wait, time) {
  [['#fff', wide + 5 * unit], [col, wide]].forEach(function (c) { add('path', { d: d, 'class': 'wdraw', pathLength: 1, fill: 'none', stroke: c[0], 'stroke-width': c[1], 'stroke-linejoin': 'round', 'stroke-linecap': 'round', style: late(wait || 0) + ';--t:' + (time || .5) + 's' }); });
}
function dashes(d, d0) { add('path', { d: d, 'class': 'wpop', fill: 'none', stroke: '#fff', 'stroke-width': 8 * unit, 'stroke-opacity': .85, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', style: late(d0) }); add('path', { d: d, 'class': 'wpop', fill: 'none', stroke: NO, 'stroke-width': 4 * unit, 'stroke-dasharray': 9 * unit + ' ' + 7 * unit, 'stroke-linejoin': 'round', style: late(d0) }); }
function head(x, y, dx, dy, col, size, wait) { // 화살촉. (x, y)가 뾰족한 끝
  var l = Math.hypot(dx, dy) || 1, a = dx / l, b = dy / l, s = size;
  add('path', { d: 'M' + x + ' ' + y + 'L' + (x - a * s - b * s * .7) + ' ' + (y - b * s + a * s * .7) + 'L' + (x - a * s + b * s * .7) + ' ' + (y - b * s - a * s * .7) + 'Z', fill: col, stroke: '#fff', 'stroke-width': 2.4 * unit, 'stroke-linejoin': 'round', 'class': 'wpop', style: late(wait) });
}
function arrow(a, b, col, wide, wait, time) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = wide * 2.3, k = Math.max(0, (l - s * .8) / l); line('M' + a[0] + ' ' + a[1] + 'L' + (a[0] + (b[0] - a[0]) * k) + ' ' + (a[1] + (b[1] - a[1]) * k), col, wide, wait, time); head(b[0], b[1], b[0] - a[0], b[1] - a[1], col, s, wait + (time || .5) * .8); }

/* ---------- 우리 동네: 나침반과 칸 세기 ---------- */
function dirName(dx, dy) { var n = dy < 0 ? '북' : dy > 0 ? '남' : ''; return n + (dx > 0 ? '동' : dx < 0 ? '서' : ''); }
function wayText(dx, dy, m, down) { // 출발에서 어디로 몇 칸
  if (dx && dy && Math.abs(dx) === Math.abs(dy) && Math.abs(dx) === 1 && !m) return dirName(dx, dy) + '쪽';
  var far = function (n) { return m ? K.fm(n * m) : n + '칸'; }, out = [];
  if (dx) out.push((dx > 0 ? '동' : '서') + '쪽 ' + far(Math.abs(dx)));
  if (dy) out.push((dy > 0 ? '남' : '북') + '쪽 ' + far(Math.abs(dy)));
  return (down ? out.reverse() : out).join(', ');
}
// 건물 이름을 덮지 않는 자리: 맨 윗줄은 동네 바깥 풀밭, 나머지는 건물 바로 아래 길
function road(x, y) {
  return function (w, h) { return (y < K.T.oy + K.T.cell ? [[x, K.T.oy - 18 - h / 2, 1]] : []).concat([0, -.32, .32, -1, 1].map(function (k) { return [x + k * (w / 2 + 26), y + 34 + h / 2, 0]; })); };
}
// 지도 구석의 나침반을 출발 건물에 옮겨 놓는다.
function compass(id, eight, good, bad) {
  var p = at(id), g = add('g', { 'class': 'wfly', style: '--x:' + p[0] + 'px;--y:' + p[1] + 'px' });
  var old = map.querySelector('#mcomp'); if (old) old.style.opacity = 0;
  K.DIR4.concat(eight ? K.DIR8 : []).forEach(function (n) {
    var v = K.DIRS[n], hot = n === good || n === bad, col = n === good ? OK : NO, two = n.length > 1, r = hot ? 15 : 12.5, w = two ? r * 2.75 : r * 2;
    var up = v[1] < 0, far = up ? hot ? two ? 35 : 31 : 40 : two ? 44 : hot ? 46 : 44, t = up ? two ? 28 : 22 : v[1] && !two ? 24 : two ? 31 : 27; // 위쪽 건물의 이름과 출발 건물의 이름을 덮지 않는 자리와 꼬리 길이
    var q = add('g', { transform: 'translate(' + v[0] * (up && two && hot ? 36 : 42) + ' ' + v[1] * far + ')' }, null, g);
    if (hot) { // 그쪽을 가리키는 꼬리
      var l = Math.hypot(v[0], v[1]), ux = v[0] / l, uy = v[1] / l;
      add('path', { d: 'M' + ux * t + ' ' + uy * t + 'L' + (ux * 8 - uy * 13) + ' ' + (uy * 8 + ux * 13) + 'L' + (ux * 8 + uy * 13) + ' ' + (uy * 8 - ux * 13) + 'Z', fill: col, stroke: '#fff', 'stroke-width': 2, 'stroke-linejoin': 'round' }, null, q);
    }
    add('rect', { x: -w / 2, y: -r, width: w, height: 2 * r, rx: r, fill: hot ? col : '#fff', stroke: hot ? 'none' : INK, 'stroke-width': 2 }, null, q);
    add('text', { y: r * .4, 'font-size': hot ? 18 : 15, 'font-weight': 900, 'text-anchor': 'middle', fill: hot ? '#fff' : n === '북' ? NO : INK }, n, q);
  });
}
// 길을 한 번 건널 때마다 한 칸. 건너는 자리에 숫자가 놓인다.
function count(id, dx, dy, words, wait) {
  var c = K.cellOf(id), k = Math.max(Math.abs(dx), Math.abs(dy)), vx = Math.sign(dx), vy = Math.sign(dy);
  for (var i = 1; i <= k; i++) {
    var a = cell(c[0] + vx * (i - 1), c[1] + vy * (i - 1)), b = cell(c[0] + vx * i, c[1] + vy * i), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (vy < 0 ? 11 : vy > 0 ? 4 : 0)], t = wait + (i - 1) * .34;
    var g = add('g', { 'class': 'wpop', style: late(t) }), fs = 17, wd = add('text', { 'font-size': fs, 'font-weight': 900, 'text-anchor': 'middle', fill: '#fff' }, words(i), g), w = Math.max(28, wd.getBBox().width + 16), h = 27;
    wd.setAttribute('x', m[0]); wd.setAttribute('y', m[1] + 6);
    var s = vx ? w / 2 + 11 : h / 2 + (vy < 0 ? 9 : 12), q = 11, px = m[0] + vx * s, py = m[1] + vy * s;
    g.insertBefore(add('path', { d: 'M' + px + ' ' + py + 'L' + (px - vx * q - vy * q) + ' ' + (py - vy * q - vx * q) + 'L' + (px - vx * q + vy * q) + ' ' + (py - vy * q + vx * q) + 'Z', fill: OK, stroke: '#fff', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, null, g), wd);
    g.insertBefore(add('rect', { x: m[0] - w / 2, y: m[1] - h / 2, width: w, height: h, rx: 14, fill: OK, stroke: '#fff', 'stroke-width': 2.4 }, null, g), wd);
    block(m[0], m[1], w / 2, h / 2);
  }
  return wait + k * .34;
}
function town(o, pick, hint) {
  if (o.sym) { // 기호: 두 건물의 이름을 붙인다
    if (hint) { var l = document.querySelector('#p-legend [data-id="' + o.ok.ids[0] + '"]'); if (l) l.classList.add('look'); return; }
    var s = at(o.ok.ids[0]); block(s[0], s[1], 34); if (pick) { var z = at(pick); block(z[0], z[1], 34); tag(z[0], z[1], 34, K.T.name[pick], NO, .05); }
    tag(s[0], s[1], 34, K.T.name[o.ok.ids[0]], OK, .35); return;
  }
  var A = K.cellOf(o.from), to = o.to || o.ok.ids[0], B = K.cellOf(to), dx = B[0] - A[0], dy = B[1] - A[1], m = o.scale || 0, name = dirName(dx, dy);
  if (o.src === 'scaleM') { count(o.from, dx, dy, function (i) { return hint ? i : K.fm(i * m); }, .1); return; }
  var eight = name.length > 1 || o.src === 'dirread' && o.choices.some(function (c) { return c.t.length > 2; }) || o.only8;
  if (hint) { compass(o.from, eight); return; }
  var bad = typeof pick === 'number' ? o.choices[pick].t.replace('쪽', '') : null;
  compass(o.from, eight, name, bad);
  var a = at(o.from), b = at(to); block(a[0], a[1], 54); block(b[0], b[1], 34);
  var wrong = typeof pick === 'string' && pick !== o.from && at(pick), W = wrong && K.cellOf(pick), wx = W && W[0] - A[0], wy = W && W[1] - A[1], sx = Math.sign(wx), sy = Math.sign(wy), turn = wx && wy && Math.abs(wx) !== Math.abs(wy), down = turn && wy > 0;
  if (wrong && Math.max(Math.abs(wx), Math.abs(wy)) > 1) { // 잘못 간 길. 내려갈 때는 세로로 먼저 가야 건물 이름을 덜 지난다
    var ox = !dx && sy === Math.sign(dy) && (!wx || down) ? 20 * (sx || 1) : 0, oy = !dy && sx === Math.sign(dx) && (!wy || turn && !down) ? -20 : 0; // 맞는 길과 겹치면 조금 비킨다
    var p = down ? [a[0] + ox, a[1] + 60] : [a[0] + sx * 60 + ox, a[1] + (turn ? 0 : sy * 60) + oy], c = down ? [a[0] + ox, wrong[1]] : [wrong[0], a[1] + oy], q = down ? [wrong[0] - sx * 37, wrong[1]] : [wrong[0] - (turn ? 0 : sx * 37) + ox, wrong[1] - sy * 37 + (turn ? 0 : oy)];
    dashes('M' + p + (turn ? 'L' + c : '') + 'L' + q, .45); head(q[0], q[1], turn && !down ? 0 : sx, down ? 0 : sy, NO, 15, .5);
  }
  if (o.src === 'steps') count(o.from, dx, dy, function (i) { return (i === 1 ? name + ' ' : '') + (m ? K.fm(i * m) : i); }, .75);
  else if (Math.max(Math.abs(dx), Math.abs(dy)) > 1) { var l2 = Math.hypot(dx, dy), ux = dx / l2, uy = dy / l2, far = name.length > 1 ? 80 : 60; arrow([a[0] + ux * far, a[1] + uy * far], [b[0] - ux * 34, b[1] - uy * 34], OK, 9, .75, .45); }
  if (wrong) { written(); tag(wrong[0], wrong[1], 34, wayText(wx, wy, m, down), NO, .55, 19, null, road(wrong[0], wrong[1])); }
}

/* ---------- 축척: 1cm마다 실제 거리를 놓는다 ---------- */
function ruler(o, pick, hint) {
  var one = o.N / 100, n = hint ? 1 : o.cm, y = 272;
  for (var i = 0; i < n; i++) {
    var g = add('g', { 'class': 'wpop', style: late(.15 + (i ? .5 + i * .18 : 0)) });
    add('rect', { x: 61 + i * 50, y: y, width: 48, height: 24, rx: 5, fill: i % 2 ? '#2c9c50' : OK }, null, g);
    add('text', { x: 85 + i * 50, y: y + 17, 'font-size': 15, 'font-weight': 900, 'text-anchor': 'middle', fill: '#fff' }, K.fm(one), g);
  }
  var t = add('text', { x: 270, y: 404, 'font-size': 27, 'font-weight': 900, 'text-anchor': 'middle', fill: INK, 'class': 'wpop', style: late(.2) });
  add('tspan', {}, '1cm = ' + K.fm(one), t);
  if (!hint) add('tspan', { fill: OK, 'class': 'wpop', style: late(.7 + n * .18), dx: 26 }, o.cm + 'cm = ' + K.fm(one * o.cm), t);
}

/* ---------- 등고선: 지도가 산으로 일어선다 ---------- */
var BASE = 300, FLAT = .42, UP = .5; // 바닥 높이, 눕힌 정도, 1m를 몇 칸으로 세우는지
var EARTH = [['#c7e79b', '#8db264'], ['#a9d77f', '#6f9f4b'], ['#c8bf7a', '#938a4a'], ['#b49a5f', '#7b683a']];
function spot(x, y, lv, t) { return y + (BASE + (y - K.HL.cy) * FLAT - lv * UP - y) * t; }
X.hillY = function (h) { return stand == null ? h.y : spot(h.x, h.y, h.level, stand); };
function raise(after) {
  var L = K.HL, me = run, flat = map.querySelector('#flat'), first = map.querySelector('.hh'), up = stand === 1, hill = add('g', {}, null, root), marks = add('g', {}, null, root);
  if (risen) map.removeChild(risen); // 힌트로 이미 세운 산
  map.insertBefore(hill, first); risen = hill;
  var rings = L.levels.map(function (lv, i) {
    var p = []; for (var d = 0; d < 360; d += 5) { var th = d * Math.PI / 180, r = K.hillR(lv, th); p.push([L.cx + r * Math.cos(th), L.cy + r * Math.sin(th)]); }
    var l = 0, r2 = 0; p.forEach(function (q, j) { if (q[0] < p[l][0]) l = j; if (q[0] > p[r2][0]) r2 = j; });
    return { lv: lv, p: p, l: l, r: r2, low: add('path', { fill: EARTH[i][1] }, null, hill), mid: add('path', { fill: EARTH[i][1] }, null, hill), top: add('path', { fill: EARTH[i][0], stroke: '#6b4e26', 'stroke-width': 2, 'stroke-linejoin': 'round', 'data-lv': lv }, null, hill) };
  });
  var num = L.levels.map(function (lv) {
    var th = 62 * Math.PI / 180, r = K.hillR(lv, th), g = add('g', {}, null, marks); add('rect', { x: -23, y: -11, width: 46, height: 22, rx: 11, fill: '#fff' }, null, g);
    add('text', { y: 5.5, 'font-size': 16, 'font-weight': 900, 'text-anchor': 'middle', fill: '#6a4a1f' }, lv + 'm', g); g.p = [L.cx + r * Math.cos(th), L.cy + r * Math.sin(th), lv]; return g;
  });
  var flag = add('path', { d: 'M0 0V-26l14 7-14 7', fill: '#e63946', stroke: '#8f1422', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, null, marks);
  if (flat) flat.style.display = 'none';
  function draw(t) {
    stand = t;
    rings.forEach(function (g, i) {
      var dn = (g.lv - (i ? rings[i - 1].lv : 0)) * UP * t, q = g.p.map(function (p) { return [p[0], spot(p[0], p[1], g.lv, t)]; });
      var d = function (k) { return 'M' + q.map(function (p) { return p[0].toFixed(1) + ' ' + (p[1] + k).toFixed(1); }).join('L') + 'Z'; }, a = q[g.l], b = q[g.r];
      g.low.setAttribute('d', d(dn)); g.top.setAttribute('d', d(0)); g.mid.setAttribute('d', 'M' + a + 'L' + b + 'L' + b[0] + ' ' + (b[1] + dn) + 'L' + a[0] + ' ' + (a[1] + dn) + 'Z');
    });
    num.forEach(function (g) { g.setAttribute('transform', 'translate(' + g.p[0].toFixed(1) + ' ' + spot(g.p[0], g.p[1], g.p[2], t).toFixed(1) + ')'); });
    flag.setAttribute('transform', 'translate(' + L.cx + ' ' + spot(L.cx, L.cy, 400, t).toFixed(1) + ')');
    K.HH.forEach(function (h) { var e = map.querySelector('.hh[data-id="' + h.id + '"]'); if (e) e.setAttribute('transform', 'translate(0 ' + (spot(h.x, h.y, h.level, t) - h.y).toFixed(1) + ')'); });
  }
  var t0 = performance.now(), ms = X.fast || up ? 1 : 750;
  draw(up ? 1 : 0);
  (function step(now) { if (me !== run) return; var k = Math.max(0, Math.min(1, (now - t0) / ms)); draw(k * k * (3 - 2 * k)); if (k < 1) (X.fast ? function (f) { setTimeout(function () { f(performance.now()); }, 16); } : requestAnimationFrame)(step); else if (after) { root.parentNode.appendChild(root); num.forEach(function (g) { soft.push([g.p[0] - 23, spot(g.p[0], g.p[1], g.p[2], 1) - 11, 46, 22]); }); after(rings, marks); } })(t0);
}
function house(id) { return K.HH.filter(function (h) { return h.id === id; })[0]; }
function hill(o, pick, hint) {
  raise(hint ? null : function (rings, marks) {
    var key = o.key || '', L = K.HL, hh = function (h) { return [h.x, spot(h.x, h.y, h.level, 1)]; };
    K.HH.forEach(function (h) { var p = hh(h); block(p[0], p[1], 15); block(p[0] + 13, p[1] - 13, 10); });
    var say = function (id, col, d) { var h = house(id), p = hh(h); tag(p[0], p[1], 16, h.letter + ' ' + h.level + 'm', col, d); };
    if (o.kind === 'tap') {
      var lv = +key.slice(3);
      if (lv) rings.forEach(function (g) { if (g.lv === lv) { g.top.setAttribute('stroke', '#ffe100'); g.top.setAttribute('stroke-width', 6); } });
      o.ok.ids.forEach(function (id) { say(id, OK, .25); }); if (pick) say(pick, NO, 0);
      return;
    }
    if (/^hq:d([gndrmb]a){2}$/.test(key)) { // 두 집의 높이 차이
      var a = house(key.slice(4, 6)), b = house(key.slice(6, 8)), lo = a.level < b.level ? a : b, hi = lo === a ? b : a, pl = hh(lo), ph = hh(hi), yl = BASE - lo.level * UP, yh = BASE - hi.level * UP, x = 512;
      [[pl, yl], [ph, yh]].forEach(function (q) { root.insertBefore(add('path', { d: 'M' + q[0][0] + ' ' + q[0][1] + 'L' + q[0][0] + ' ' + q[1] + 'H' + x, fill: 'none', stroke: INK, 'stroke-width': 2.5, 'stroke-dasharray': '6 5', 'class': 'wpop', style: late(.3) }), marks); }); // 높이 숫자 아래로 깐다
      arrow([x, yl], [x, yh + 2], OK, 7, .55, .5);
      tag(x - 4, (yl + yh) / 2, 8, (hi.level - lo.level) + 'm', OK, .95, 23, null, function (w, h) { // 화살표를 따라 오르내리며 집을 피한다. 화살표가 짧거나 옆이 막히면 그 위에 놓는다
        var top = [[see[0] + see[2] - w / 2 - 6, yh - 12 * unit - h / 2, 1]], side = [0, .3, -.3, .6, -.6, .9, -.9].map(function (k) { return [x - 12 - 10 * unit - w / 2, (yl + yh) / 2 + k * Math.max(0, yl - yh - h) / 2, 2]; }); // 2는 꼬리를 옆으로 낸다
        return yl - yh < h * 1.7 ? top.concat(side) : side.concat(top);
      });
      say(lo.id, INK, .1); say(hi.id, INK, .1); return;
    }
    var put = function (x, y, text, col, d, cx, cy) { tag(x, y, 8, text, col, d, 19, null, function () { return [[cx, cy, 1]]; }); }; // 집과 높이 숫자를 피해 정해 둔 자리
    if (key === 'hq:num') { arrow([107, 270], [194, 94], OK, 8, .1, .6); put(107, 270, L.levels[0] + 'm: 낮다', INK, .1, 78, 302); put(192, 94, L.levels[3] + 'm: 높다', OK, .6, 110, 94); return; }
    // 가파른 쪽과 완만한 쪽
    var west = rings.map(function (g) { return [g.p[g.l][0], BASE - g.lv * UP]; }), east = rings.map(function (g) { return [g.p[g.r][0], BASE - g.lv * UP]; }), wide = key === 'hq:wide';
    line('M' + west.join('L'), wide ? INK : OK, 7, .1, .6); line('M' + east.join('L'), wide ? OK : INK, 7, .5, .6);
    var ns = key === 'hq:steep'; put(204, ns ? 160 : 128, ns ? '서쪽: 가파르다' : '촘촘한 쪽: 가파르다', wide ? INK : OK, .6, ns ? 98 : 106, ns ? 160 : 128); put(338, 90, ns ? '동쪽: 완만하다' : '넓은 쪽: 완만하다', wide ? OK : INK, 1, 448, 88);
  });
}

/* ---------- 우리나라 지도 ---------- */
// 주문에 나오는 곳의 경도와 위도. 지도를 단순하게 그려서 시·도 안쪽에 오도록 조금 옮긴 곳이 있다.
var S = K.SPOT = {};
('수원 127.01 37.26,춘천 127.73 37.88,청주 127.49 36.64,홍성 126.66 36.6,전주 127.15 35.82,무안 126.48 34.99,안동 128.73 36.57,창원 128.68 35.23,제주시 126.53 33.5,' +
 '경주 129.22 35.86,포항 129.37 36.02,강릉 128.88 37.75,속초 128.55 38.2,여수 127.66 34.76,순천 127.49 34.95,목포 126.39 34.81,군산 126.74 35.97,남원 127.39 35.42,천안 127.15 36.81,공주 127.12 36.45,부여 126.91 36.28,' +
 '충주 127.93 36.99,제천 128.19 37.13,통영 128.43 34.9,진주 128.11 35.18,김해 128.8 35.27,서귀포 126.56 33.25,파주 126.78 37.76,용인 127.18 37.24,' +
 '성주 128.28 35.92,영덕 129.37 36.42,보성 127.08 34.77,나주 126.71 35.02,완도 126.76 34.45,담양 126.99 35.32,대관령 128.71 37.68,이천 127.44 37.27,고창 126.7 35.48,임실 127.29 35.61,순창 127.14 35.43,금산 127.49 36.11,태안 126.35 36.75,보은 127.73 36.49,영동 127.78 36.17,남해 마늘 127.89 34.9 남해군,하동 127.8 35.07,무등산 126.99 35.13,' +
 '불국사 129.33 35.79,하회마을 128.52 36.54,해운대 129.16 35.16,순천만 127.51 34.88,성산일출봉 126.9 33.44,경복궁 126.98 37.58,인천국제공항 126.44 37.46,새만금 126.6 35.8,보령 126.61 36.33,설악산 128.45 38.12,평창 128.39 37.37,광한루 127.39 35.42,대덕연구단지 127.36 36.36,정부세종청사 127.265 36.504,한라산 126.55 33.38,팔공산 128.695 35.9,' +
 '거제 조선소 128.62 34.9,화성 126.9 37.2,평택 127.11 36.99,장생포 129.35 35.5,해남 126.57 34.5').split(',').forEach(function (t) {
  var m = /^(.+?) ([\d.]+) ([\d.]+)(?: (.+))?$/.exec(t); S[m[1]] = [+m[2], +m[3], m[4] || m[1]];
});
function mid(r) { return K.proj(r.lab[0], r.lab[1]); }
function inSea(r) { // 시·도의 경계 가운데 바다 쪽 선만 모은다: { 동해: [선], ... }
  var out = {}, n = r.poly.length, same = function (a, b) { return Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6; };
  function shared(a, b) {
    return K.R.some(function (q) { if (q === r) return false; return q.poly.some(function (p, i) { var s = q.poly[(i + 1) % q.poly.length]; return same(p, b) && same(s, a) || same(p, a) && same(s, b); }); }) ||
      K.DMZ.some(function (p, i) { var s = K.DMZ[i + 1]; return s && (same(p, a) && same(s, b) || same(p, b) && same(s, a)); });
  }
  r.poly.forEach(function (a, i) {
    var b = r.poly[(i + 1) % n]; if (shared(a, b)) return;
    var x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, sea = x > 128.3 && y > 35.4 ? '동해' : x < 126.75 && y > 34.45 ? '서해' : '남해';
    (out[sea] = out[sea] || []).push(pt(a) + 'L' + pt(b));
  });
  return out;
}
function pt(p) { var q = K.proj(p[0], p[1]); return q[0] + ' ' + q[1]; }
var SEA = { gangwon: ['동해'], gyeongbuk: ['동해'], ulsan: ['동해'], busan: ['동해', '남해'], gyeongnam: ['남해'], jeonnam: ['서해', '남해'], jeonbuk: ['서해'], chungnam: ['서해'], gyeonggi: ['서해'], incheon: ['서해'] };
function ask(o) { return /동해|서해|남해|바다가 없는/.test(o.text); }
function need(o) { var m = /(통합특별시|특별자치시|특별시|광역시|도)로( 배달해요)?!$/.exec(o.text); return m && !o.ok.ids.length && o.src !== 'name' ? m[1] : null; }
function inside(poly, p) { var c = false; for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) { var a = poly[i], b = poly[j]; if (a[1] > p[1] !== b[1] > p[1] && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function runs(r, v) { return (v.pts || [v.c]).some(function (p, i, all) { var q = all[i + 1] || p; for (var k = 0; k < 8; k++) if (inside(r.poly, [p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8])) return true; return false; }); } // 산맥이나 강이 그 시·도를 지나는가
X.why = function (o, pick) { // 누른 곳에 붙이는 말: '부산은 동쪽', '충북은 도', '울산은 동해'
  var r = K.RID[pick]; if (!r) return K.ISLID[pick].name;
  var is = r.short + (K.jong(r.short) ? '은 ' : '는 '), nb = X.neighbor(o.text), want = need(o), sea = SEA[pick] || [], ask = o.src === 'sea' ? o.text.match(/동해|서해|남해/g) || (/바다가 없는/.test(o.text) ? [] : null) : null, nat = o.src === 'nat' ? X.nature(o.text) : [];
  if (nb) { var a = mid(nb.r), b = mid(r), d = K.DIR4.concat(K.DIR8)[[1, 5, 2, 6, 3, 7, 0, 4][(Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) / (Math.PI / 4)) + 8) % 8]]; if (r !== nb.r && d !== nb.d) return is + d + '쪽'; }
  if (ask && (ask.length ? !ask.every(function (s) { return sea.indexOf(s) >= 0; }) : sea.length || pick === 'jeju')) return is + (sea.length ? sea.join('와 ') : pick === 'jeju' ? '섬' : '바다 없음');
  if (want && r.kind !== want && (!nat.length || nat.some(function (n) { return runs(r, n[1]); }))) return is + r.kind;
  return r.short;
};
function edge(b, to, gap) { var cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2, dx = to[0] - cx, dy = to[1] - cy, l = Math.hypot(dx, dy) || 1, k = Math.min(b[2] / 2 / Math.max(Math.abs(dx), .01), b[3] / 2 / Math.max(Math.abs(dy), .01)); return [cx + dx * k + dx / l * gap, cy + dy * k + dy / l * gap]; } // 네모에서 그쪽으로 나가는 점
function coast(r, sea, col, wait) { var c = inSea(r); Object.keys(c).forEach(function (k) { if (sea && k !== sea) return; c[k].forEach(function (d, i) { line('M' + d, col, 6, wait + i * .07, .2); }); }); }
function zoom(pts, after) { // 나온 곳이 모두 보이게 지도를 당긴다
  var vb = map.viewBox.baseVal, from = [vb.x, vb.y, vb.width, vb.height], lo = [1e9, 1e9], hi = [-1e9, -1e9], me = run;
  pts.forEach(function (p) { for (var i = 0; i < 2; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); } });
  var b = map.getBoundingClientRect(), r = b.width / b.height, full = seen(from), h = Math.max(hi[1] - lo[1] + 190, (hi[0] - lo[0] + 210) / r, 300);
  if (h > full[3] * .86) { after(from); return; }
  var w = h * r, cx = (lo[0] + hi[0]) / 2, cy = (lo[1] + hi[1]) / 2, to = [cx - w / 2, cy - h / 2, w, h], src = [full[0], full[1], full[2], full[3]], t0 = performance.now(), ms = X.fast ? 1 : 550;
  after(to);
  (function step(now) { if (me !== run) return; var k = Math.max(0, Math.min(1, (now - t0) / ms)), e = k * k * (3 - 2 * k); map.setAttribute('viewBox', src.map(function (v, i) { return (v + (to[i] - v) * e).toFixed(2); }).join(' ')); if (k < 1) (X.fast ? function (f) { setTimeout(function () { f(performance.now()); }, 16); } : requestAnimationFrame)(step); })(t0);
}
X.spots = function (text) { return Object.keys(S).filter(function (n) { return text.indexOf(n) >= 0; }).filter(function (n, i, all) { return !all.some(function (m) { return m !== n && m.indexOf(n) >= 0; }); }); };
X.neighbor = function (text) { var m = /^(\S+) ([동서남북])쪽[에,]/.exec(text); if (!m) return null; var r = K.R.filter(function (q) { return q.short === m[1]; })[0]; return r ? { r: r, d: m[2] } : null; };
X.nature = function (text) { var out = []; ['ranges', 'rivers', 'plains', 'mountains'].forEach(function (k) { K.NAT[k].forEach(function (n) { if (text.indexOf(n.name) >= 0) out.push([k, n]); }); }); return out; };
function korea(o, pick, hint) {
  var good = o.ok.regions.slice(), isl = o.ok.ids.slice(), all = map.querySelectorAll('.reg,.isl');
  if (hint) { // 세 곳으로 좁힌다
    var keep = isl.length ? isl : good.slice(0, 1), rest = [].filter.call(all, function (e) { return good.indexOf(e.dataset.region) < 0 && isl.indexOf(e.dataset.id) < 0 && e.classList.contains('isl') === !!isl.length; }).map(function (e) { return e.dataset.id; });
    while (rest.length && keep.length < 3) keep = keep.concat(rest.splice(Math.floor(Math.random() * rest.length), 1));
    [].forEach.call(all, function (e) { e.classList.toggle('dim', keep.indexOf(e.dataset.id) < 0 && !(good.indexOf(e.dataset.region) >= 0 && keep.indexOf(e.dataset.region) >= 0 && good[0] === e.dataset.region)); });
    return;
  }
  [].forEach.call(all, function (e) { var id = e.dataset.id; e.classList.toggle('dim', id !== pick && good.indexOf(id) < 0 && isl.indexOf(id) < 0); });
  var nat = o.src === 'nat' ? X.nature(o.text) : [], spots = nat.length ? [] : X.spots(o.text), nb = X.neighbor(o.text), pts = [], wr = pick && K.RID[pick], wi = pick && K.ISLID[pick], where = function (id) { var s = K.ISLID[id]; return s ? K.proj(s.c[0], s.c[1]) : mid(K.RID[id]); };
  var targets = isl.length ? isl : good; targets.forEach(function (id) { pts.push(where(id)); }); if (pick) pts.push(where(pick)); if (nb) pts.push(mid(nb.r));
  spots.forEach(function (n) { pts.push(K.proj(S[n][0], S[n][1])); });
  if (nat.length || o.src === 'sea') pts = [[104, 40], [436, 560]];
  zoom(pts, function (vb) {
    see = seen(vb); var u = unit = Math.max(see[2] / 560, 16 / (19 * see[4])), name = Math.max(19, 19 / u); // 시·도 이름표는 지도에 있던 글자보다 작아지지 않게
    var sea = o.src === 'sea' && ask(o), pin = [];
    nat.forEach(function (n) { // 자연: 산맥과 강을 따라 그린다
      var k = n[0], v = n[1];
      if (v.pts) { line('M' + v.pts.map(pt).join('L'), k === 'rivers' ? '#0b5cd6' : '#7a4a1c', 7 * u, .1, 1); if (/나가는/.test(o.text)) { var z = v.pts[v.pts.length - 1], q = K.proj(z[0], z[1]); add('circle', { cx: q[0], cy: q[1], r: 12 * u, fill: 'none', stroke: '#ffe100', 'stroke-width': 5 * u, 'class': 'wpop', style: late(1) }); } }
      else { var c = K.proj(v.c[0], v.c[1]); add('circle', { cx: c[0], cy: c[1], r: (k === 'plains' ? v.rx * 80 : 15) + 5, fill: 'none', stroke: '#ffe100', 'stroke-width': 5 * u, 'class': 'wpop', style: late(.2) }); }
    });
    if (sea) good.forEach(function (id) { var s = /(동해|서해|남해)/.exec(o.text); if (SEA[id]) coast(K.RID[id], s && o.text.indexOf('두 바다') < 0 ? s[1] : null, '#0b5cd6', .5); });
    spots.forEach(function (n, i) { // 도시와 명소: 그 자리에 핀을 꽂는다
      var q = K.proj(S[n][0], S[n][1]), d = late(.45 + i * .15), g = add('g', { transform: 'translate(' + q[0] + ' ' + q[1] + ') scale(' + u + ')' });
      g = add('g', { 'class': 'wdrop', style: d }, null, g); add('path', { d: 'M0 0c-9-14-12-18-12-25a12 12 0 0 1 24 0c0 7-3 11-12 25z', fill: '#ffe100', stroke: INK, 'stroke-width': 2.4 }, null, g); add('circle', { cy: -25, r: 4.5, fill: INK }, null, g);
      block(q[0], q[1] - 18 * u, 13 * u, 20 * u); pin.push(q);
    });
    // 시·도 이름. 지도에 있던 글자는 지우고 이름표를 놓는다
    targets.concat(pick || [], nb ? nb.r.id : []).forEach(function (id) { var l = map.querySelector('.lab[data-lab="' + id + '"]'); if (l) l.style.display = 'none'; }); written();
    var put = function (id, text, col, d, first) { // 이름표가 놓인 네모(작은 시·도는 그 땅의 네모)를 돌려준다
      var p = where(id), r = K.RID[id], big = r && r.big && id !== 'jeju', q = (r ? 9 : 13) * u; if (!big) block(p[0], p[1], q);
      tag(p[0], p[1], big ? 0 : q, text, col, d, big && col === OK ? name : 19, big ? null : first); return big ? taken[taken.length - 1] : [p[0] - q, p[1] - q, 2 * q, 2 * q];
    };
    var home = nb && put(nb.r.id, nb.r.short + '의 ' + nb.d + '쪽', INK, .1, { '북': 1, '남': 0, '서': 2, '동': 3 }[nb.d]);
    var ends = targets.map(function (id, i) { var s = K.ISLID[id]; if (s) { var p = where(id); add('circle', { cx: p[0], cy: p[1], r: 16 * u, fill: 'none', stroke: '#ffe100', 'stroke-width': 4 * u, 'class': 'wpop', style: late(.2) }); } return put(id, s ? s.name : K.RID[id].short, OK, .4 + i * .12); });
    if (nb) ends.forEach(function (b, i) { // 이웃: 기준이 되는 곳에서 화살표를 긋는다
      var m0 = [home[0] + home[2] / 2, home[1] + home[3] / 2], m1 = [b[0] + b[2] / 2, b[1] + b[3] / 2], f = edge(home, m1, 4 * u), g = edge(b, m0, 4 * u); if (Math.hypot(g[0] - f[0], g[1] - f[1]) > 12 * u && (g[0] - f[0]) * (m1[0] - m0[0]) + (g[1] - f[1]) * (m1[1] - m0[1]) > 0) arrow(f, g, OK, 6 * u, .5 + i * .2, .5);
    });
    if (pick && !(nb && pick === nb.r.id)) { if (o.src === 'sea' && ask(o) && SEA[pick]) coast(wr, null, NO, .2); put(pick, X.why(o, pick), NO, .1); }
    spots.forEach(function (n, i) { tag(pin[i][0], pin[i][1] - 18 * u, 19 * u, S[n][2], INK, .7 + i * .15); });
  });
}

/* ---------- 바깥에서 부르는 것 ---------- */
// pick: 잘못 누른 곳의 이름표(id), 보기 번호(숫자), 시간이 다 됐으면 null
function start(mapEl, o, hint) {
  var v = mapEl.viewBox.baseVal, vb = o.mode === 'hill' ? [0, 0, 540, 440] : [v.x, v.y, v.width, v.height];
  if (o.mode === 'hill') mapEl.setAttribute('viewBox', vb.join(' '));
  begin(mapEl, vb, hint);
}
X.show = function (mapEl, o, pick) { start(mapEl, o, false); ({ town: town, ruler: ruler, hill: hill, korea: korea })[o.mode](o, pick, false); };
X.hint = function (mapEl, o) { start(mapEl, o, true); ({ town: town, ruler: ruler, hill: hill, korea: korea })[o.mode](o, null, true); };
})();
