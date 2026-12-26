/* 전국 한 바퀴 택배왕 - 지도·문제 데이터 (브라우저/노드 공용) */
(function (root) {
'use strict';
var K = {};
var X0 = 124.4, Y0 = 39.0, SX = 80, SY = 98;
K.W = 540; K.H = 590;
function proj(lo, la) { return [Math.round((lo - X0) * SX * 10) / 10, Math.round((Y0 - la) * SY * 10) / 10]; }
K.proj = proj;

/* ---------- 공유 꼭짓점 (경도, 위도) ---------- */
var V = {
  A: [126.7, 37.95], G1: [127.3, 38.2], D: [128.37, 38.62], E1: [129.35, 37.05], GE1: [128.9, 37.15],
  G5: [128.45, 37.1], G3: [127.7, 37.3], G2: [127.5, 37.7], CBN: [128.1, 37.2], G4: [127.25, 36.95],
  GC1: [127.5, 37.1], W1: [126.85, 36.95], G6: [128.0, 36.0], H1: [127.75, 36.1], CC1: [127.45, 36.4],
  CC2: [127.35, 36.65], W2: [126.65, 35.99], W3: [126.5, 35.45], J1: [127.65, 35.25], G7: [128.0, 35.75],
  S1: [127.75, 34.92], K1: [128.6, 35.62], K2: [129.0, 35.62], E2: [129.4, 35.65]
};
function P(list) { return list.map(function (p) { return typeof p === 'string' ? V[p] : p; }); }
function blob(cx, cy, rx, ry, n, seed) {
  var out = [];
  for (var i = 0; i < n; i++) {
    var a = Math.PI * 2 * i / n, j = 1 + 0.07 * Math.sin(i * 2.1 + seed);
    out.push([+(cx + Math.cos(a) * rx * j).toFixed(3), +(cy + Math.sin(a) * ry * j).toFixed(3)]);
  }
  return out;
}
K.blob = blob;

/* ---------- 17개 시·도 ---------- */
K.R = [
  { id: 'gyeonggi', short: '경기', full: '경기도', kind: '도', color: '#ffd166', lab: [127.38, 37.28], fs: 12,
    poly: P(['W1', [126.75, 37.2], [126.7, 37.5], [126.7, 37.75], 'A', [127.0, 38.1], 'G1', 'G2', 'G3', 'GC1', 'G4', [127.0, 36.95]]) },
  { id: 'gangwon', short: '강원', full: '강원특별자치도', kind: '도', color: '#5fd3a3', lab: [128.45, 37.75], fs: 13,
    poly: P(['G1', [127.8, 38.3], 'D', [128.6, 38.2], [128.9, 37.8], [129.15, 37.5], 'E1', 'GE1', 'G5', 'CBN', 'G3', 'G2']) },
  { id: 'chungbuk', short: '충북', full: '충청북도', kind: '도', color: '#8fd0f0', lab: [127.95, 36.72], fs: 12,
    poly: P(['G3', 'CBN', 'G5', [128.3, 36.75], [128.1, 36.45], 'G6', 'H1', 'CC1', 'CC2', 'G4', 'GC1']) },
  { id: 'chungnam', short: '충남', full: '충청남도', kind: '도', color: '#c4e86b', lab: [126.88, 36.4], fs: 12,
    poly: P(['W1', [127.0, 36.95], 'G4', 'CC2', 'CC1', 'H1', [127.4, 36.0], [127.0, 36.0], 'W2', [126.5, 36.2], [126.55, 36.5], [126.2, 36.75], [126.4, 36.95]]) },
  { id: 'jeonbuk', short: '전북', full: '전북특별자치도', kind: '도', color: '#ffb84d', lab: [127.2, 35.72], fs: 12,
    poly: P(['H1', 'G6', 'G7', [127.7, 35.5], 'J1', [127.3, 35.35], [127.0, 35.45], 'W3', [126.55, 35.7], [126.5, 35.85], 'W2', [127.0, 36.0], [127.4, 36.0]]) },
  { id: 'jeonnam', short: '전남', full: '전라남도', kind: '도', color: '#c9a0ff', lab: [127.05, 34.85], fs: 13,
    poly: P(['W3', [127.0, 35.45], [127.3, 35.35], 'J1', [127.75, 35.05], 'S1', [127.7, 34.65], [127.45, 34.6], [127.3, 34.45], [127.0, 34.45], [126.7, 34.4], [126.5, 34.3], [126.35, 34.5], [126.3, 34.8], [126.4, 35.1]]) },
  { id: 'gyeongbuk', short: '경북', full: '경상북도', kind: '도', color: '#9bd36e', lab: [128.85, 36.45], fs: 13,
    poly: P(['G5', 'GE1', 'E1', [129.4, 36.7], [129.55, 36.1], [129.5, 35.85], 'E2', 'K2', 'K1', [128.3, 35.7], 'G7', 'G6', [128.1, 36.45], [128.3, 36.75]]) },
  { id: 'gyeongnam', short: '경남', full: '경상남도', kind: '도', color: '#ff9a62', lab: [128.3, 35.22], fs: 13,
    poly: P(['J1', [127.7, 35.5], 'G7', [128.3, 35.7], 'K1', 'K2', 'E2', [129.45, 35.5], [129.3, 35.25], [129.15, 35.03], [128.8, 35.0], [128.55, 34.85], [128.2, 34.9], [128.0, 34.82], 'S1', [127.75, 35.05]]) },
  { id: 'jeju', short: '제주', full: '제주특별자치도', kind: '도', color: '#4cc9f0', lab: [126.55, 33.38], fs: 11,
    poly: blob(126.55, 33.38, 0.42, 0.17, 30, 1.3) },
  { id: 'incheon', short: '인천', full: '인천광역시', kind: '광역시', color: '#ff8e72', lab: [126.55, 37.52], fs: 9,
    poly: [[126.34, 37.32], [126.62, 37.28], [126.77, 37.45], [126.77, 37.62], [126.62, 37.78], [126.4, 37.78], [126.3, 37.6]] },
  { id: 'seoul', short: '서울', full: '서울특별시', kind: '특별시', color: '#ef476f', lab: [127.0, 37.56], fs: 10,
    poly: blob(127.0, 37.56, 0.22, 0.12, 12, 0.4) },
  { id: 'sejong', short: '세종', full: '세종특별자치시', kind: '특별자치시', color: '#ff9f1c', lab: [127.26, 36.56], fs: 8,
    poly: blob(127.26, 36.51, 0.12, 0.1, 10, 2.2) },
  { id: 'daejeon', short: '대전', full: '대전광역시', kind: '광역시', color: '#e76f51', lab: [127.4, 36.3], fs: 8.5,
    poly: blob(127.4, 36.3, 0.15, 0.1, 10, 0.9) },
  { id: 'gwangju', short: '광주', full: '광주광역시', kind: '광역시', color: '#9d4edd', lab: [126.85, 35.15], fs: 9,
    poly: blob(126.85, 35.15, 0.14, 0.1, 10, 1.7) },
  { id: 'daegu', short: '대구', full: '대구광역시', kind: '광역시', color: '#2fb58b', lab: [128.6, 35.78], fs: 9,
    poly: blob(128.6, 35.78, 0.17, 0.15, 12, 0.2) },
  { id: 'ulsan', short: '울산', full: '울산광역시', kind: '광역시', color: '#5b7fa6', lab: [129.24, 35.55], fs: 8.5,
    poly: blob(129.22, 35.55, 0.17, 0.19, 12, 1.1) },
  { id: 'busan', short: '부산', full: '부산광역시', kind: '광역시', color: '#f94144', lab: [129.06, 35.2], fs: 9,
    poly: blob(129.06, 35.2, 0.2, 0.15, 12, 2.6) }
];
K.RID = {}; K.R.forEach(function (r) { K.RID[r.id] = r; });
/* 섬(꾸밈 + 터치 대상) */
K.ISL = [
  { id: 'ulleung', name: '울릉도', region: 'gyeongbuk', c: [130.45, 37.52], rx: 0.13, ry: 0.1 },
  { id: 'dokdo', name: '독도', region: 'gyeongbuk', c: [130.8, 37.2], rx: 0.07, ry: 0.05, twin: [130.88, 37.17] },
  { id: 'baengnyeong', name: '백령도', region: 'incheon', c: [124.78, 37.95], rx: 0.15, ry: 0.08 },
  { id: 'geoje', name: '거제도', region: 'gyeongnam', c: [128.65, 34.77], rx: 0.17, ry: 0.1 },
  { id: 'jindo', name: '진도', region: 'jeonnam', c: [126.2, 34.5], rx: 0.13, ry: 0.08 }
];
K.ISLID = {}; K.ISL.forEach(function (r) { K.ISLID[r.id] = r; });
K.NK = [[125.9, 38.15], [126.3, 37.95], V.A, [127.0, 38.1], V.G1, [127.8, 38.3], V.D, [128.75, 39.0], [125.9, 39.0]];
K.DMZ = [V.A, [127.0, 38.1], V.G1, [127.8, 38.3], V.D];
K.SEAL = [['서해', 125.2, 36.4], ["동해", 130.35, 36.0], ['남해', 127.6, 33.75]];

/* 자연 겹침 지도 */
K.NAT = {
  ranges: [
    { name: '태백산맥', pts: [[128.45, 38.45], [128.7, 38.0], [128.95, 37.55], [129.0, 37.1], [129.05, 36.6], [129.0, 36.1]], lab: [129.12, 37.55] },
    { name: '소백산맥', pts: [[128.95, 37.1], [128.6, 36.75], [128.3, 36.45], [128.05, 36.1], [127.85, 35.85], [127.7, 35.4], [127.72, 35.3]], lab: [127.9, 36.15] }
  ],
  rivers: [
    { name: '한강', pts: [[128.35, 37.0], [127.9, 37.0], [127.65, 37.3], [127.5, 37.5], [127.0, 37.52], [126.8, 37.62], [126.6, 37.75]], lab: [127.6, 37.65] },
    { name: '낙동강', pts: [[128.95, 37.1], [128.8, 36.7], [128.5, 36.4], [128.4, 36.0], [128.45, 35.6], [128.7, 35.3], [128.95, 35.1]], lab: [128.78, 36.18] },
    { name: '금강', pts: [[127.62, 35.7], [127.5, 36.1], [127.5, 36.4], [127.1, 36.45], [126.9, 36.3], [126.7, 35.99]], lab: [126.2, 36.02] },
    { name: '영산강', pts: [[126.9, 35.3], [126.8, 35.15], [126.65, 35.0], [126.4, 34.8]], lab: [126.02, 34.76] },
    { name: '섬진강', pts: [[127.4, 35.7], [127.45, 35.4], [127.65, 35.2], [127.75, 35.0], [127.75, 34.92]], lab: [127.95, 34.66] }
  ],
  mountains: [
    { name: '한라산', c: [126.55, 33.38], lab: [126.55, 33.06] }, { name: '설악산', c: [128.45, 38.12] }, { name: '지리산', c: [127.73, 35.33] }
  ],
  plains: [
    { name: '호남평야', c: [126.85, 35.72], rx: 0.4, ry: 0.17, lab: [126.14, 35.72] },
    { name: '나주평야', c: [126.62, 34.98], rx: 0.2, ry: 0.12, lab: [125.98, 35.02] },
    { name: '김해평야', c: [128.85, 35.3], rx: 0.17, ry: 0.1, lab: [129.12, 34.86] }
  ]
};

/* ---------- 말 도우미 ---------- */
function jong(s) { var c = s.charCodeAt(s.length - 1); if (c < 0xAC00 || c > 0xD7A3) return 0; return (c - 0xAC00) % 28; }
K.jong = jong;
function ro(s) { var j = jong(s); return s + ((j === 0 || j === 8) ? '로' : '으로'); }
K.ro = ro;

/* ---------- 한국 문제 풀 ---------- */
var P_SEA = [
  ['동해와 맞닿은 육지의 도로 배달해요!', ['gangwon', 'gyeongbuk']],
  ['서해와 맞닿은 육지의 도로 배달해요!', ['gyeonggi', 'chungnam', 'jeonbuk', 'jeonnam']],
  ['남해와 맞닿은 육지의 도로 배달해요!', ['jeonnam', 'gyeongnam']],
  ['서해와 남해, 두 바다에 모두 닿은 도로 배달해요!', ['jeonnam']],
  ['바다가 없는 도로 배달해요!', ['chungbuk']],
  ['바다가 없는 광역시로 배달해요!', ['daejeon', 'gwangju', 'daegu']],
  ['섬이 가장 많은 도로 배달해요!', ['jeonnam']],
  ['땅끝마을 해남이 있는 도로 배달해요!', ['jeonnam']],
  ['우리나라에서 가장 넓은 도로 배달해요!', ['gyeongbuk']],
  ['서울을 빙 둘러싼 도로 배달해요!', ['gyeonggi']]
];
var P_CITY1 = [
  ['「수원」이 있는 곳으로 배달해요!', ['gyeonggi']], ['「춘천」이 있는 곳으로 배달해요!', ['gangwon']],
  ['「청주」가 있는 곳으로 배달해요!', ['chungbuk']], ['「홍성」이 있는 곳으로 배달해요!', ['chungnam']],
  ['「전주」가 있는 곳으로 배달해요!', ['jeonbuk']], ['「무안」이 있는 곳으로 배달해요!', ['jeonnam']],
  ['「안동」이 있는 곳으로 배달해요!', ['gyeongbuk']], ['「창원」이 있는 곳으로 배달해요!', ['gyeongnam']],
  ['「제주시」가 있는 곳으로 배달해요!', ['jeju']]
];
var P_CITY2 = [
  ['「경주」가 있는 곳으로 배달해요!', ['gyeongbuk']], ['「포항」이 있는 곳으로 배달해요!', ['gyeongbuk']],
  ['「강릉」이 있는 곳으로 배달해요!', ['gangwon']], ['「속초」가 있는 곳으로 배달해요!', ['gangwon']],
  ['「여수」가 있는 곳으로 배달해요!', ['jeonnam']], ['「순천」이 있는 곳으로 배달해요!', ['jeonnam']],
  ['「목포」가 있는 곳으로 배달해요!', ['jeonnam']], ['「군산」이 있는 곳으로 배달해요!', ['jeonbuk']],
  ['「남원」이 있는 곳으로 배달해요!', ['jeonbuk']], ['「천안」이 있는 곳으로 배달해요!', ['chungnam']],
  ['「공주」가 있는 곳으로 배달해요!', ['chungnam']], ['「부여」가 있는 곳으로 배달해요!', ['chungnam']],
  ['「충주」가 있는 곳으로 배달해요!', ['chungbuk']], ['「제천」이 있는 곳으로 배달해요!', ['chungbuk']],
  ['「통영」이 있는 곳으로 배달해요!', ['gyeongnam']], ['「진주」가 있는 곳으로 배달해요!', ['gyeongnam']],
  ['「김해」가 있는 곳으로 배달해요!', ['gyeongnam']], ['「서귀포」가 있는 곳으로 배달해요!', ['jeju']],
  ['「파주」가 있는 곳으로 배달해요!', ['gyeonggi']], ['「용인」이 있는 곳으로 배달해요!', ['gyeonggi']]
];
var P_FOOD = [
  ['귤 주문이에요! 귤로 유명한 곳으로!', ['jeju']], ['한라봉 주문이에요! 어디로 갈까요?', ['jeju']],
  ['갈치 주문! 제주 바다의 갈치를 받을 곳은?', ['jeju']],
  ['사과를 가장 많이 키우는 곳으로 배달해요!', ['gyeongbuk']], ['성주 참외 주문이에요!', ['gyeongbuk']],
  ['영덕 대게 주문이에요!', ['gyeongbuk']], ['포항 과메기 주문이에요!', ['gyeongbuk']],
  ['보성 녹차 주문이에요!', ['jeonnam']], ['나주 배 주문이에요!', ['jeonnam']], ['완도 전복 주문이에요!', ['jeonnam']],
  ['담양 대나무 주문이에요!', ['jeonnam']],
  ['감자 주문이에요! 감자로 유명한 곳으로!', ['gangwon']], ['대관령 황태 주문이에요!', ['gangwon']],
  ['춘천 닭갈비 주문이에요!', ['gangwon']], ['강릉 초당두부 주문이에요!', ['gangwon']],
  ['이천 쌀 주문이에요!', ['gyeonggi']],
  ['전주비빔밥 주문이에요!', ['jeonbuk']], ['고창 복분자 주문이에요!', ['jeonbuk']],
  ['임실 치즈 주문이에요!', ['jeonbuk']], ['순창 고추장 주문이에요!', ['jeonbuk']],
  ['천안 호두과자 주문이에요!', ['chungnam']], ['금산 인삼 주문이에요!', ['chungnam']],
  ['태안 꽃게 주문이에요!', ['chungnam']],
  ['보은 대추 주문이에요!', ['chungbuk']], ['영동 포도 주문이에요!', ['chungbuk']],
  ['통영 굴 주문이에요!', ['gyeongnam']], ['남해 마늘 주문이에요!', ['gyeongnam']], ['하동 녹차 주문이에요!', ['gyeongnam']],
  ['부산 어묵 주문이에요!', ['busan']], ['광주 무등산 수박 주문이에요!', ['gwangju']]
];
var P_PLACE = [
  ['불국사와 석굴암이 있는 곳으로!', ['gyeongbuk']], ['하회마을이 있는 곳으로!', ['gyeongbuk']],
  ['울릉도와 독도가 속한 도로!', ['gyeongbuk']],
  ['해운대 해수욕장이 있는 곳으로!', ['busan']], ['순천만 갈대밭이 있는 곳으로!', ['jeonnam']],
  ['성산일출봉이 있는 곳으로!', ['jeju']], ['경복궁이 있는 곳으로!', ['seoul']],
  ['인천국제공항이 있는 곳으로!', ['incheon']], ['새만금 방조제가 있는 곳으로!', ['jeonbuk']],
  ['보령 머드축제가 열리는 곳으로!', ['chungnam']], ['백제의 옛 도읍 공주·부여가 있는 곳으로!', ['chungnam']],
  ['설악산이 있는 곳으로!', ['gangwon']], ['평창 동계올림픽이 열린 곳으로!', ['gangwon']],
  ['광한루가 있는 곳으로!', ['jeonbuk']], ['대덕연구단지가 있는 곳으로!', ['daejeon']],
  ['정부세종청사가 있는 곳으로!', ['sejong']], ['한강이 가운데를 가로지르는 곳으로!', ['seoul']],
  ['한라산이 있는 곳으로!', ['jeju']], ['무등산이 있는 곳으로!', ['gwangju', 'jeonnam']],
  ['팔공산이 있는 곳으로!', ['daegu', 'gyeongbuk']]
];
var P_NAT = [
  ['한라산이 있는 곳으로!', ['jeju']], ['설악산이 있는 곳으로!', ['gangwon']],
  ['지리산이 걸쳐 있는 도로!', ['jeonbuk', 'jeonnam', 'gyeongnam']],
  ['태백산맥이 지나는 도로!', ['gangwon', 'gyeongbuk']],
  ['호남평야가 펼쳐진 도로!', ['jeonbuk']], ['나주평야가 있는 도로!', ['jeonnam']],
  ['김해평야가 있는 곳으로!', ['gyeongnam', 'busan']],
  ['한강이 가운데를 흐르는 곳으로!', ['seoul']],
  ['낙동강이 바다로 나가는 광역시로!', ['busan']],
  ['금강이 서해로 나가는 도로!', ['jeonbuk', 'chungnam']],
  ['영산강이 흐르는 곳으로!', ['gwangju', 'jeonnam']],
  ['섬진강이 남해로 나가는 도로!', ['jeonnam', 'gyeongnam']]
];
var P_IND = [
  ['자동차와 배를 만드는 공업 도시로!', ['ulsan']], ['우리나라에서 가장 큰 항구가 있는 광역시로!', ['busan']],
  ['거제 조선소에 부품을 배달해요!', ['gyeongnam']], ['포항 제철소에 부품을 배달해요!', ['gyeongbuk']],
  ['반도체 공장이 많은 화성·평택·이천이 있는 도로!', ['gyeonggi']],
  ['과학 연구 기관이 모여 있는 곳으로!', ['daejeon']], ['나라의 수도로 배달해요!', ['seoul']],
  ['행정 기관이 모인 세종으로!', ['sejong']], ['큰 국제공항이 있는 곳으로!', ['incheon']],
  ['창원 기계 공장에 부품을 배달해요!', ['gyeongnam']], ['고래 문화마을 장생포가 있는 곳으로!', ['ulsan']]
];
var P_NEI = [
  ['서울 서쪽에 붙은 광역시로 배달해요!', ['incheon']], ['인천 동쪽에 붙은 특별시로 배달해요!', ['seoul']],
  ['충남 남쪽에 붙은 도로 배달해요!', ['jeonbuk']], ['전북 남쪽에 붙은 도로 배달해요!', ['jeonnam']],
  ['경북 남쪽에 붙은 도로 배달해요!', ['gyeongnam']], ['강원 남쪽에 붙은 도로 배달해요!', ['chungbuk', 'gyeongbuk']],
  ['충북 북쪽에 붙은 도로 배달해요!', ['gyeonggi', 'gangwon']], ['경기 남쪽에 붙은 도로 배달해요!', ['chungnam', 'chungbuk']],
  ['경남 서쪽에 붙은 도로 배달해요!', ['jeonnam', 'jeonbuk']], ['제주 북쪽에 있는 육지의 도로 배달해요!', ['jeonnam']],
  ['울산 남쪽에 붙은 광역시로 배달해요!', ['busan']], ['부산 북쪽에 붙은 광역시로 배달해요!', ['ulsan']],
  ['대전 북쪽에 붙은 특별자치시로 배달해요!', ['sejong']], ['세종 남쪽에 붙은 광역시로 배달해요!', ['daejeon']],
  ['광주를 빙 둘러싼 도로 배달해요!', ['jeonnam']], ['전남 북쪽에 붙은 도로 배달해요!', ['jeonbuk']]
];
var P_ISL = [
  ['제일 큰 섬 제주도로 배달해요!', [], ['jeju']], ['동쪽 끝 섬 독도로 배달해요!', [], ['dokdo']],
  ['울릉도로 배달해요!', [], ['ulleung']], ['서해 가장 북쪽 섬 백령도로 배달해요!', [], ['baengnyeong']],
  ['남해의 큰 섬 거제도로 배달해요!', [], ['geoje']], ['전남의 섬 진도로 배달해요!', [], ['jindo']],
  ['울릉군에 속한 가장 동쪽의 섬 독도로!', [], ['dokdo']], ['한라산이 솟은 섬 제주도로 배달해요!', [], ['jeju']]
];
K.POOLS = { P_SEA: P_SEA, P_CITY1: P_CITY1, P_CITY2: P_CITY2, P_FOOD: P_FOOD, P_PLACE: P_PLACE, P_NAT: P_NAT, P_IND: P_IND, P_NEI: P_NEI, P_ISL: P_ISL };

/* ---------- 우리 동네 지도 ---------- */
K.T = {
  cols: 6, rows: 4, cell: 84, ox: 18, oy: 38,
  grid: [
    ['school', 'library', 'park', 'hall', 'post', 'hospital'],
    ['market', 'pond', 'station', 'bank', 'fire', 'police'],
    ['house', 'bakery', 'museum', 'cafe', 'temple', 'gym'],
    ['playground', 'pharmacy', 'field', 'flower', 'forest', 'cinema']
  ],
  name: { school: '학교', library: '도서관', park: '공원', hall: '시청', post: '우체국', hospital: '병원', market: '시장', station: '기차역', bank: '은행', fire: '소방서', police: '경찰서', house: '우리 집', bakery: '빵집', museum: '박물관', cafe: '카페', temple: '절', gym: '체육관', playground: '놀이터', pharmacy: '약국', flower: '꽃집', cinema: '영화관' },
  decor: { pond: 1, field: 1, forest: 1 }
};
K.DIRS = {
  '북': [0, -1], '동': [1, 0], '남': [0, 1], '서': [-1, 0],
  '북동': [1, -1], '남동': [1, 1], '남서': [-1, 1], '북서': [-1, -1]
};
K.DIR4 = ['북', '동', '남', '서']; K.DIR8 = ['북동', '남동', '남서', '북서'];
function cellOf(id) {
  var g = K.T.grid;
  for (var r = 0; r < g.length; r++) for (var c = 0; c < g[r].length; c++) if (g[r][c] === id) return [c, r];
  return null;
}
K.cellOf = cellOf;
function typeAt(c, r) { var g = K.T.grid; if (r < 0 || r >= g.length || c < 0 || c >= g[0].length) return null; var t = g[r][c]; return K.T.decor[t] ? null : t; }
K.typeAt = typeAt;
K.BUILDINGS = [];
K.T.grid.forEach(function (row, r) { row.forEach(function (t, c) { if (!K.T.decor[t]) K.BUILDINGS.push({ id: t, c: c, r: r }); }); });

/* ---------- 언덕(등고선) 지도 ---------- */
K.HL = { cx: 270, cy: 215, H: 450, sw: 70, se: 130, sy: 95, levels: [100, 200, 300, 400] };
function hillR(level, th) {
  var h = K.HL, cs = Math.cos(th), sn = Math.sin(th);
  var sx = cs < 0 ? h.sw : h.se;
  var q = cs * cs / (2 * sx * sx) + sn * sn / (2 * h.sy * h.sy);
  return Math.sqrt(Math.log(h.H / level) / q);
}
K.hillR = hillR;
K.hillElev = function (x, y) {
  var h = K.HL, dx = x - h.cx, dy = y - h.cy, sx = dx < 0 ? h.sw : h.se;
  return h.H * Math.exp(-(dx * dx / (2 * sx * sx) + dy * dy / (2 * h.sy * h.sy)));
};
var HH = [
  { id: 'ga', letter: '가', level: 100, deg: 170 }, { id: 'na', letter: '나', level: 200, deg: 10 },
  { id: 'da', letter: '다', level: 200, deg: 195 }, { id: 'ra', letter: '라', level: 300, deg: 100 },
  { id: 'ma', letter: '마', level: 400, deg: 280 }, { id: 'ba', letter: '바', level: 300, deg: 340 }
];
HH.forEach(function (h) {
  var th = h.deg * Math.PI / 180, r = hillR(h.level, th);
  h.x = +(K.HL.cx + r * Math.cos(th)).toFixed(1); h.y = +(K.HL.cy + r * Math.sin(th)).toFixed(1);
});
K.HH = HH;

/* ---------- 난수·도우미 ---------- */
K.mulberry = function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
function shuffle(a, rnd) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
K.shuffle = shuffle;
function fm(m) { if (m >= 1000) { var k = m / 1000; return (Math.round(k * 100) / 100) + "km"; } return m + 'm'; }
K.fm = fm;
function uniq(arr) { var o = [], s = {}; arr.forEach(function (x) { if (!s[x]) { s[x] = 1; o.push(x); } }); return o; }
function choiceOrder(text, opts, rnd, extra) {
  var list = shuffle(opts.map(function (t, i) { return { t: t, ok: i === 0 }; }), rnd);
  var o = { mode: 'town', kind: 'choice', text: text, choices: list };
  for (var k in extra) o[k] = extra[k];
  return o;
}

/* ---------- 후보 생성기 ---------- */
var G = {};
G.name = function (set) {
  return K.R.filter(function (r) { return set === 'all' || (set === 'big' ? r.kind === '도' : r.kind !== '도'); }).map(function (r) {
    return { key: 'n:' + r.id, mode: 'korea', kind: 'tap', text: '「' + r.full + '」' + (jong(r.full) ? '으로' : '로') + ' 배달해요!', ok: { regions: [r.id], ids: [] } };
  });
};
function fromPool(pool, mode, pre) {
  return pool.map(function (p, i) { return { key: pre + i, mode: 'korea', kind: 'tap', text: p[0], ok: { regions: p[1], ids: p[2] || [] } }; });
}
G.sea = function () { return fromPool(P_SEA, 'korea', 's:'); };
G.city1 = function () { return fromPool(P_CITY1, 'korea', 'c1:'); };
G.city2 = function () { return fromPool(P_CITY2, 'korea', 'c2:'); };
G.food = function () { return fromPool(P_FOOD, 'korea', 'f:'); };
G.place = function () { return fromPool(P_PLACE, 'korea', 'p:'); };
G.nat = function () { return fromPool(P_NAT, 'korea', 'nt:'); };
G.ind = function () { return fromPool(P_IND, 'korea', 'in:'); };
G.nei = function () { return fromPool(P_NEI, 'korea', 'ne:'); };
G.isl = function () { return fromPool(P_ISL, 'korea', 'is:'); };

function nm(id) { return K.T.name[id]; }
function dirword(d) { return d + '쪽'; }
G.adj = function (set) {
  var dirs = set === 8 ? K.DIR4.concat(K.DIR8) : K.DIR4, out = [];
  K.BUILDINGS.forEach(function (b) {
    dirs.forEach(function (d) {
      var v = K.DIRS[d], t = typeAt(b.c + v[0], b.r + v[1]);
      if (!t) return;
      out.push({ key: 'adj:' + b.id, mode: 'town', kind: 'tap', text: '「' + nm(b.id) + '」의 ' + dirword(d) + ' 바로 옆 건물로 배달해요!', ok: { ids: [t] }, from: b.id, only8: K.DIR8.indexOf(d) >= 0 });
    });
  });
  return set === 8 ? out.filter(function (o) { return o.only8; }) : out;
};
G.adj8 = function () { return G.adj(8); };
G.adj4 = function () { return G.adj(4); };
G.steps = function (arg) {
  var scale = arg && arg.m ? arg.m : 0, out = [];
  K.BUILDINGS.forEach(function (b) {
    K.DIR4.forEach(function (d) {
      for (var k = 1; k <= 3; k++) {
        var v = K.DIRS[d], t = typeAt(b.c + v[0] * k, b.r + v[1] * k);
        if (!t) continue;
        var dist = scale ? fm(k * scale) : k + '칸';
        out.push({ key: 'st:' + b.id, mode: 'town', kind: 'tap', scale: scale || 0,
          text: '「' + nm(b.id) + '」에서 ' + dirword(d) + '으로 ' + dist + ' 가면 나오는 곳으로 배달해요!', ok: { ids: [t] }, from: b.id });
      }
    });
  });
  return out;
};
G.dirread = function (set) {
  var out = [];
  K.BUILDINGS.forEach(function (a) {
    K.BUILDINGS.forEach(function (b) {
      if (a === b) return;
      var dx = b.c - a.c, dy = b.r - a.r, name = null;
      if (set === 4) { if (dx === 0 || dy === 0) name = dx === 0 ? (dy < 0 ? '북' : '남') : (dx > 0 ? '동' : '서'); }
      else if (Math.abs(dx) === Math.abs(dy)) name = (dy < 0 ? '북' : '남') + (dx > 0 ? '동' : '서');
      if (!name) return;
      out.push({ a: a.id, b: b.id, name: name });
    });
  });
  return out.map(function (p, i) { return { key: 'dr' + set + ':' + i, build: p }; });
};
G.sym = function (set) {
  var ids = set === 'easy' ? ['school', 'hospital', 'post', 'fire', 'police', 'park', 'library', 'station', 'bank', 'market']
    : K.BUILDINGS.map(function (b) { return b.id; });
  return ids.map(function (id) {
    return { key: 'sy:' + id, mode: 'town', kind: 'tap', text: '범례를 보고 「' + nm(id) + '」 기호가 있는 곳으로!', ok: { ids: [id] }, sym: true };
  });
};
G.scalem = function () { var out = []; return [{ key: 'sm' }]; };
G.hill = function () {
  var out = [];
  K.HL.levels.forEach(function (L) {
    out.push({ key: 'hl:' + L, mode: 'hill', kind: 'tap', text: '해발 ' + L + 'm 등고선 위에 있는 집으로 배달해요!', ok: { ids: HH.filter(function (h) { return h.level === L; }).map(function (h) { return h.id; }) } });
  });
  out.push({ key: 'hl:max', mode: 'hill', kind: 'tap', text: '가장 높은 곳에 있는 집으로 배달해요!', ok: { ids: ['ma'] } });
  out.push({ key: 'hl:min', mode: 'hill', kind: 'tap', text: '가장 낮은 곳에 있는 집으로 배달해요!', ok: { ids: ['ga'] } });
  out.push({ key: 'hl:top', mode: 'hill', kind: 'tap', text: '산꼭대기에 가장 가까운 집으로 배달해요!', ok: { ids: ['ma'] } });
  return out;
};
G.hillq = function (rnd) {
  var out = [];
  out.push(function () { return choiceOrder('서쪽과 동쪽 중, 경사가 더 가파른 쪽은 어디일까요?', ['서쪽', '동쪽'], rnd, { mode: 'hill', key: 'hq:steep', why: '서쪽의 등고선이 더 촘촘해요.' }); });
  out.push(function () { return choiceOrder('등고선이 촘촘할수록 땅의 경사는 어떨까요?', ['가파르다', '완만하다', '평평하다'], rnd, { mode: 'hill', key: 'hq:dense' }); });
  out.push(function () { return choiceOrder('등고선의 숫자가 클수록 땅은 어떨까요?', ['높다', '낮다'], rnd, { mode: 'hill', key: 'hq:num' }); });
  out.push(function () { return choiceOrder('등고선이 넓게 떨어져 있는 곳의 땅은 어떨까요?', ['완만하다', '가파르다'], rnd, { mode: 'hill', key: 'hq:wide' }); });
  var pairs = [['da', 'ma'], ['ga', 'ma'], ['ga', 'ra'], ['ga', 'na'], ['na', 'ra'], ['da', 'ba']];
  pairs.forEach(function (p) {
    out.push(function () {
      var a = HH.filter(function (h) { return h.id === p[0]; })[0], b = HH.filter(function (h) { return h.id === p[1]; })[0];
      var d = Math.abs(b.level - a.level);
      var wrong = uniq([d + 100, d + 200, Math.max(100, d - 100), d + 300]).filter(function (x) { return x !== d; }).slice(0, 2);
      return choiceOrder('「' + a.letter + '」 집과 「' + b.letter + '」 집의 높이 차이는 몇 m일까요?', [d + 'm', wrong[0] + 'm', wrong[1] + 'm'], rnd, { mode: 'hill', key: 'hq:d' + p.join(''), why: Math.max(a.level, b.level) + 'm − ' + Math.min(a.level, b.level) + 'm = ' + d + 'm' });
    });
  });
  return out;
};
G.scaleM = function (rnd) {
  var out = [];
  K.BUILDINGS.forEach(function (a) {
    K.BUILDINGS.forEach(function (b) {
      if (a === b) return;
      var dx = b.c - a.c, dy = b.r - a.r;
      if (dx !== 0 && dy !== 0) return;
      var k = Math.abs(dx) + Math.abs(dy);
      if (k > 4) return;
      [100, 200, 500].forEach(function (s) {
        out.push(function () {
          var ans = k * s, cand = uniq([(k + 1) * s, Math.max(s, (k - 1) * s), (k + 2) * s, k * s * 10]).filter(function (x) { return x !== ans; }).slice(0, 2);
          return choiceOrder('한 칸은 실제 ' + fm(s) + '예요. 「' + nm(a.id) + '」에서 「' + nm(b.id) + '」까지 실제 거리는?', [fm(ans), fm(cand[0]), fm(cand[1])], rnd, { mode: 'town', key: 'sc:' + a.id + b.id + s, scale: s, from: a.id, to: b.id, why: k + '칸 × ' + fm(s) + ' = ' + fm(ans) });
        });
      });
    });
  });
  return out;
};
G.scaleCm = function (rnd) {
  var out = [];
  [5000, 10000, 25000, 50000].forEach(function (N) {
    [2, 3, 4, 5, 6, 8].forEach(function (c) {
      out.push(function () {
        var m = c * N / 100, cand = uniq([m * 10, m / 10, m * 2, m * 5]).filter(function (x) { return x !== m && x >= 10 && x % 1 === 0; }).slice(0, 2);
        return choiceOrder('축척이 1:' + N.toLocaleString('en-US') + '인 지도에서 ' + c + 'cm는 실제로 얼마일까요?', [fm(m), fm(cand[0]), fm(cand[1])], rnd, { mode: 'ruler', key: 'cm:' + N + ':' + c, cm: c, N: N, why: c + 'cm × ' + N.toLocaleString('en-US') + ' = ' + (c * N).toLocaleString('en-US') + 'cm = ' + fm(m) });
      });
    });
  });
  return out;
};
K.G = G;

/* 후보에서 n개 뽑아 주문으로 만들기 */
function realize(item, rnd, kind) {
  if (typeof item === 'function') return item();
  if (item.build) {
    var p = item.build, n8 = kind === 8;
    var all = n8 ? K.DIR4.concat(K.DIR8) : K.DIR4;
    var others = shuffle(all.filter(function (d) { return d !== p.name; }), rnd).slice(0, 3);
    return choiceOrder('「' + nm(p.a) + '」에서 「' + nm(p.b) + '」' + (jong(nm(p.b)) ? '은' : '는') + ' 어느 쪽에 있을까요?', [p.name + '쪽'].concat(others.map(function (d) { return d + '쪽'; })), rnd, { mode: 'town', key: item.key, from: p.a, to: p.b });
  }
  return item;
}
K.realize = realize;

K.makeOrders = function (spec, rnd) {
  var out = [], seen = {};
  spec.slots.forEach(function (sl) {
    var name = sl[0], arg = sl[1], n = sl[2];
    var cands;
    if (name === 'adj') cands = G.adj(arg);
    else if (name === 'dirread') cands = G.dirread(arg);
    else if (name === 'steps') cands = G.steps(arg);
    else if (name === 'sym') cands = G.sym(arg);
    else if (name === 'scaleM') cands = G.scaleM(rnd);
    else if (name === 'scaleCm') cands = G.scaleCm(rnd);
    else if (name === 'hillq') cands = G.hillq(rnd);
    else cands = G[name](arg);
    cands = shuffle(cands, rnd);
    var got = 0;
    for (var i = 0; i < cands.length && got < n; i++) {
      var c = cands[i], key = c.key || ('f' + i);
      var k = typeof c === 'function' ? 'fn' + name + i : key;
      var gk = typeof c === 'function' ? null : key;
      if (gk && seen[gk]) continue;
      var o = realize(c, rnd, arg);
      if (o.key && seen[o.key] && typeof c === 'function') continue;
      if (seen['t:' + o.text]) continue;
      seen['t:' + o.text] = 1;
      seen[o.key || k] = 1; seen[gk || k] = 1;
      o.src = name;
      out.push(o); got++;
    }
  });
  return spec.shuffle ? shuffle(out, rnd) : out;
};

/* ---------- 스테이지 ---------- */
K.STAGES = {
  a: [
    { name: '동네 우체부', time: 16, labels: 'show', slots: [['adj', 4, 4], ['dirread', 4, 2]] },
    { name: '비밀 나침반', time: 16, labels: 'show', slots: [['adj', 8, 4], ['dirread', 8, 2]] },
    { name: '몇 칸 갈까?', time: 16, labels: 'show', slots: [['steps', {}, 6]] },
    { name: '기호 도둑 1', time: 16, labels: 'hide', slots: [['sym', 'easy', 6]] },
    { name: '기호 도둑 2', time: 15, labels: 'hide', slots: [['sym', 'all', 7]] },
    { name: '길이 재기', time: 17, labels: 'show', slots: [['steps', { m: 100 }, 3], ['steps', { m: 200 }, 3]] },
    { name: '계산 택배', time: 18, labels: 'show', slots: [['scaleM', null, 6]] },
    { name: '지도 줄이기', time: 20, labels: 'show', slots: [['scaleCm', null, 6]] },
    { name: '산 위의 집', time: 16, labels: 'show', slots: [['hill', null, 6]] },
    { name: '가파른 길', time: 17, labels: 'show', slots: [['hill', null, 3], ['hillq', null, 4]] },
    { name: '마을과 산', time: 16, labels: 'show', shuffle: true, slots: [['adj', 8, 2], ['steps', { m: 200 }, 2], ['scaleM', null, 1], ['hill', null, 2], ['hillq', null, 1]] },
    { name: '지도왕 시험', time: 14, labels: 'hide', shuffle: true, boss: true, slots: [['sym', 'all', 3], ['adj', 8, 1], ['steps', { m: 100 }, 2], ['scaleM', null, 1], ['scaleCm', null, 1], ['hill', null, 1], ['hillq', null, 1]] }
  ],
  b: [
    { name: '첫 배달', time: 16, labels: 'all', slots: [['name', 'big', 6]] },
    { name: '도시도 있어요', time: 16, labels: 'all', slots: [['name', 'metro', 6]] },
    { name: '이름표를 줄여요', time: 15, labels: 'big', shuffle: true, slots: [['name', 'big', 3], ['name', 'metro', 4]] },
    { name: '바다를 따라서', time: 17, labels: 'big', slots: [['sea', null, 6]] },
    { name: '도청을 찾아라', time: 15, labels: 'big', slots: [['city1', null, 6]] },
    { name: '이웃집 배달', time: 17, labels: 'big', slots: [['nei', null, 6]] },
    { name: '맛있는 특산물', time: 15, labels: 'big', slots: [['food', null, 7]] },
    { name: '섬 배달', time: 15, labels: 'big', slots: [['isl', null, 5], ['sea', null, 1]] },
    { name: '산·강·들', time: 16, labels: 'big', nature: true, slots: [['nat', null, 7]] },
    { name: '일하는 도시', time: 15, labels: 'big', shuffle: true, slots: [['ind', null, 4], ['place', null, 3]] },
    { name: '전국 일주', time: 13, labels: 'none', shuffle: true, slots: [['name', 'all', 2], ['sea', null, 1], ['city2', null, 1], ['food', null, 1], ['nei', null, 1], ['place', null, 1], ['ind', null, 1], ['isl', null, 1]] },
    { name: '택배왕 시험', time: 11, labels: 'none', shuffle: true, boss: true, slots: [['name', 'all', 2], ['sea', null, 1], ['city2', null, 2], ['food', null, 2], ['nei', null, 2], ['place', null, 1], ['nat', null, 1], ['isl', null, 1]] }
  ]
};
K.STAGES.b[11].n = 12;

if (typeof module !== 'undefined' && module.exports) module.exports = K; else root.KD = K;
})(typeof window !== 'undefined' ? window : this);
