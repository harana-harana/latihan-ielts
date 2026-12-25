/* Gambar soal: grafik, peta, dan diagram (SVG). Selalu di atas kertas putih seperti di ujian. */
window.GAMBAR = {};
{
const K = '#1a1a1a', G = '#c9ccd3', F = 'font-family="Source Sans 3,Arial,sans-serif"';
const svg = (w, h, b, lab) => `<figure class="gbr"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${lab}" ${F} font-size="14" style="max-width:${w}px">${b}</svg></figure>`;
const T = (x, y, s, o = '') => `<text x="${x}" y="${y}" fill="${K}" ${o}>${s}</text>`;
const mid = 'text-anchor="middle"';
/* ---- grafik garis ---- */
function garis(o) {
  const W = 640, H = 380, l = 56, r = o.r || 120, t = 44, b = 56, n = o.x.length;
  const X = i => l + (W - l - r) * i / (n - 1), Y = v => t + (H - t - b) * (1 - (v - (o.min || 0)) / (o.max - (o.min || 0)));
  let g = T(l, 22, o.judul, 'font-weight="700" font-size="15"');
  for (let v = o.min || 0; v <= o.max; v += o.step) g += `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${G}"/>` + T(l - 8, Y(v) + 5, v, 'text-anchor="end"');
  o.x.forEach((c, i) => g += T(X(i), H - b + 22, c, mid));
  g += `<line x1="${l}" x2="${W - r}" y1="${Y(o.min || 0)}" y2="${Y(o.min || 0)}" stroke="${K}"/>`;
  o.s.forEach(s => { g += `<polyline points="${s.v.map((v, i) => X(i) + ',' + Y(v)).join(' ')}" fill="none" stroke="${s.c}" stroke-width="2.5" ${s.d ? `stroke-dasharray="${s.d}"` : ''} stroke-linejoin="round"/>`; s.v.forEach((v, i) => g += s.m === 's' ? `<rect x="${X(i) - 4}" y="${Y(v) - 4}" width="8" height="8" fill="${s.c}" stroke="#fff" stroke-width="1.5"/>` : `<circle cx="${X(i)}" cy="${Y(v)}" r="4.5" fill="${s.c}" stroke="#fff" stroke-width="1.5"/>`); const e = s.v[n - 1]; g += T(W - r + 10, Y(e) + 5 + (s.dy || 0), s.n, 'font-weight="600"') });
  g += `<text transform="translate(16 ${(t + H - b) / 2}) rotate(-90)" ${mid} fill="${K}">${o.yl}</text>` + T((l + W - r) / 2, H - 8, 'Year', mid);
  return svg(W, H, g, o.judul);
}
GAMBAR.grafikListrik = garis({ judul: 'Electricity production by source, 1990–2020', yl: 'Percentage of total', x: [1990, 1995, 2000, 2005, 2010, 2015, 2020], max: 70, step: 10, s: [
  { n: 'Renewables', v: [3, 3, 4, 6, 13, 27, 41], c: '#008a17' }, { n: 'Gas', v: [10, 16, 25, 31, 33, 34, 36], c: '#c65a11', d: '7 4', dy: 6 }, { n: 'Nuclear', v: [23, 22, 21, 18, 16, 15, 14], c: '#6a4ce2', d: '2 4', m: 's' }, { n: 'Coal', v: [62, 57, 49, 44, 37, 22, 8], c: '#1a1a1a', m: 's' }] });
GAMBAR.grafikMuseum = garis({ judul: 'Visitors to three museums, 2000–2020', yl: 'Visitors (thousands)', x: [2000, 2005, 2010, 2015, 2020], max: 400, step: 50, r: 130, s: [
  { n: 'City Museum', v: [200, 220, 260, 310, 380], c: '#1b45b4' }, { n: 'Science Centre', v: [350, 340, 300, 260, 240], c: '#c65a11', d: '7 4', m: 's' }, { n: 'Art Gallery', v: [150, 160, 155, 150, 160], c: '#008a17', d: '2 4' }] });
/* ---- grafik batang berkelompok ---- */
{ const W = 640, H = 380, l = 56, r = 16, t = 60, b = 56, D = [['Watching TV', 19, 11], ['Using the internet', 4, 18], ['Reading', 5, 3], ['Playing sport', 3, 4]], mx = 20, Y = v => t + (H - t - b) * (1 - v / mx);
  let g = T(l, 22, 'Average hours per week spent on four activities', 'font-weight="700" font-size="15"') + `<rect x="${l}" y="34" width="13" height="13" fill="#1b45b4"/>` + T(l + 19, 46, '2004') + `<rect x="${l + 72}" y="34" width="13" height="13" fill="#f0a35e"/>` + T(l + 91, 46, '2024');
  for (let v = 0; v <= mx; v += 5) g += `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${G}"/>` + T(l - 8, Y(v) + 5, v, 'text-anchor="end"');
  D.forEach((d, i) => { const w = (W - l - r) / 4, x = l + w * i + w / 2; [[d[1], '#1b45b4', -36], [d[2], '#f0a35e', 2]].forEach(([v, c, dx]) => { g += `<rect x="${x + dx}" y="${Y(v)}" width="34" height="${Y(0) - Y(v)}" fill="${c}"/>` + T(x + dx + 17, Y(v) - 6, v, mid) }); g += T(x, H - b + 22, d[0], mid) });
  g += `<line x1="${l}" x2="${W - r}" y1="${Y(0)}" y2="${Y(0)}" stroke="${K}"/><text transform="translate(16 ${(t + H - b) / 2}) rotate(-90)" ${mid} fill="${K}">Hours per week</text>`;
  GAMBAR.grafikWaktu = svg(W, H, g, 'Bar chart: average hours per week on four activities in 2004 and 2024') }
/* ---- denah ---- */
const huruf = (x, y, s, w = 54, h = 40) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="#fff" stroke="${K}" stroke-width="2"/>` + T(x, y + 7, s, mid + ' font-weight="700" font-size="20"');
const kotak = (x, y, w, h, s, f = '#e8eaee') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${K}" stroke-width="1.5"/>` + s.split('|').map((z, i, a) => T(x + w / 2, y + h / 2 + 5 + (i - (a.length - 1) / 2) * 16, z, mid)).join('');
const jalan = d => `<path d="${d}" fill="none" stroke="#d8c9a5" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>`;
const pohon = (x, y) => `<circle cx="${x}" cy="${y}" r="12" fill="#a9cfa0" stroke="#5c8f55"/><line x1="${x}" x2="${x}" y1="${y + 12}" y2="${y + 20}" stroke="#7a5c3a" stroke-width="3"/>`;
const utara = (x, y) => `<path d="M${x} ${y}l-7 20 7-5 7 5z" fill="${K}"/>` + T(x, y + 36, 'N', mid + ' font-weight="700"');
{ let g = `<rect x="2" y="2" width="696" height="496" fill="#f3f7ee" stroke="${K}" stroke-width="2"/>` + jalan('M350 490V120') + jalan('M70 260H630')
    + `<circle cx="350" cy="260" r="42" fill="#a8d3ee" stroke="#4d8fb8" stroke-width="2"/>` + T(350, 265, 'Pond', mid) + kotak(270, 40, 160, 66, 'Glasshouse') + kotak(196, 398, 118, 52, 'Visitor Centre')
    + [[60, 60], [100, 90], [145, 55], [185, 100], [70, 130], [125, 140]].map(p => pohon(...p)).join('') + T(118, 182, 'Woodland', mid + ' font-style="italic"')
    + huruf(410, 424, 'A') + huruf(48, 260, 'B') + huruf(205, 318, 'C') + huruf(215, 204, 'D') + huruf(492, 52, 'E') + huruf(495, 204, 'F') + huruf(652, 260, 'G') + huruf(495, 318, 'H') + T(350, 484, 'MAIN ENTRANCE', mid + ' font-weight="700"') + utara(660, 24);
  GAMBAR.petaLarkfield = svg(700, 500, g, 'Plan of Larkfield Botanic Garden with places marked A to H') }
{ let g = `<rect x="2" y="2" width="696" height="496" fill="#f3f7ee" stroke="${K}" stroke-width="2"/>` + jalan('M350 420V120') + jalan('M70 250H630')
    + `<circle cx="350" cy="250" r="34" fill="#fff" stroke="${K}" stroke-width="2"/>` + T(350, 247, 'Clock', mid + ' font-size="13"') + T(350, 262, 'tower', mid + ' font-size="13"')
    + `<ellipse cx="455" cy="190" rx="44" ry="26" fill="#a8d3ee" stroke="#4d8fb8" stroke-width="2"/>` + T(455, 195, 'Lake', mid) + kotak(275, 418, 150, 58, 'Main Hall|(you are here)')
    + [[80, 70], [130, 95], [590, 80], [625, 120], [110, 390], [150, 420], [590, 400]].map(p => pohon(...p)).join('')
    + huruf(48, 250, 'A') + huruf(225, 196, 'B') + huruf(350, 78, 'C', 130, 54) + huruf(225, 306, 'D') + huruf(560, 196, 'E') + huruf(420, 345, 'F') + huruf(652, 250, 'G') + utara(660, 24);
  GAMBAR.petaKampus = svg(700, 500, g, 'Map of Ashdown College campus with places marked A to G') }
/* ---- dua peta desa Marlby ---- */
{ const laut = `<path d="M0 262Q90 250 180 262T360 262V300H0z" fill="#a8d3ee"/>` + T(180, 288, 'SEA', mid + ' font-weight="700" letter-spacing="3"');
  const jl = `<path d="M0 128H360M205 128V240" stroke="#b9bcc4" stroke-width="13" fill="none"/>` + T(10, 132, 'Main road', 'font-size="11"');
  const pantai = `<path d="M0 240H205V260Q90 250 0 262z" fill="#f2dfae" stroke="#c9b27a"/>` + T(80, 255, 'Beach', mid + ' font-size="12"');
  const rumah = [14, 38, 62].map(x => `<path d="M${x} 92l10-9 10 9v14h-20z" fill="#e6b8a6" stroke="${K}"/>`).join('') + T(48, 78, 'Cottages', mid + ' font-size="12"');
  const a = `<rect width="360" height="300" fill="#eef4e6"/>${laut}${jl}${pantai}${rumah}` + kotak(100, 14, 246, 92, 'Farmland', '#dfe8b8') + [[30, 165], [60, 185], [95, 165], [160, 165], [40, 212], [165, 212]].map(p => pohon(...p)).join('') + `` + T(110, 212, 'Woodland', mid + ' font-size="12"') + kotak(224, 146, 122, 36, 'Fish market') + kotak(224, 194, 122, 58, 'Fishing port', '#c9d6e2');
  const b = `<rect width="360" height="300" fill="#eef4e6"/>${laut}${jl}<circle cx="205" cy="128" r="17" fill="#eef4e6" stroke="#b9bcc4" stroke-width="10"/>${pantai}${rumah}` + kotak(100, 14, 146, 92, 'Golf course', '#cfe6c0') + kotak(256, 14, 90, 92, 'Car park') + [[22, 165], [50, 190], [24, 212]].map(p => pohon(...p)).join('') + kotak(82, 158, 104, 62, 'Hotel', '#f6d7c4') + kotak(228, 146, 118, 36, 'Apartments', '#f6d7c4') + kotak(224, 194, 122, 58, 'Marina', '#c9d6e2');
  GAMBAR.petaDesa = svg(780, 350, `<g transform="translate(10 34)">${a}<rect width="360" height="300" fill="none" stroke="${K}" stroke-width="2"/></g><g transform="translate(410 34)">${b}<rect width="360" height="300" fill="none" stroke="${K}" stroke-width="2"/></g>` + T(190, 22, 'Marlby in 1990', mid + ' font-weight="700" font-size="16"') + T(590, 22, 'Marlby in 2020', mid + ' font-weight="700" font-size="16"') + utara(390, 60), 'Two maps of the village of Marlby in 1990 and 2020') }
/* ---- proses daur ulang kaca ---- */
{ const S = [['Collection point', 'empty bottles returned'], ['Lorry', 'taken to recycling plant'], ['Sorting', 'by colour: clear, green, brown'], ['Washing', 'labels and dirt removed'], ['Crushing', 'broken into small pieces'], ['Furnace', 'melted at 1,500 °C'], ['Moulding', 'shaped into new bottles, cooled'], ['Shops', 'filled bottles delivered and sold']];
  const P = [[10, 46], [205, 46], [400, 46], [595, 46], [595, 196], [400, 196], [205, 196], [10, 196]], w = 165, h = 104;
  const btl = (x, y, c) => `<path d="M${x - 4} ${y - 18}h8v8q6 4 6 10v18h-20v-18q0-6 6-10z" fill="${c}" stroke="${K}"/>`;
  const I = [(x, y) => btl(x - 14, y, '#d6ecd2') + btl(x + 14, y, '#f0dcc0'), (x, y) => `<rect x="${x - 30}" y="${y - 14}" width="38" height="24" fill="#dfe4ee" stroke="${K}"/><path d="M${x + 8} ${y - 6}h12l8 8v8h-20z" fill="#dfe4ee" stroke="${K}"/><circle cx="${x - 18}" cy="${y + 12}" r="6" fill="${K}"/><circle cx="${x + 14}" cy="${y + 12}" r="6" fill="${K}"/>`, (x, y) => btl(x - 26, y, '#fff') + btl(x, y, '#9fcf9a') + btl(x + 26, y, '#b98a5a'), (x, y) => btl(x, y, '#fff') + [[-22, -12], [22, -12], [-26, 4], [26, 4]].map(([a, b]) => `<path d="M${x + a} ${y + b}q-5 8 0 11q5-3 0-11z" fill="#a8d3ee" stroke="#4d8fb8"/>`).join(''), (x, y) => [[-20, 2], [-6, 8], [8, 0], [20, 8], [0, -8]].map(([a, b]) => `<path d="M${x + a} ${y + b}l8-6 4 9-9 3z" fill="#cfe6c0" stroke="${K}"/>`).join(''), (x, y) => `<rect x="${x - 22}" y="${y - 14}" width="44" height="30" fill="#d9d3cb" stroke="${K}"/><path d="M${x - 10} ${y + 14}q-4-10 4-16 0 6 6 2 0-6 4-10 8 12 2 24z" fill="#f47230"/>`, (x, y) => `<rect x="${x - 26}" y="${y - 20}" width="52" height="40" fill="#e8eaee" stroke="${K}"/>` + btl(x, y, '#d6ecd2'), (x, y) => `<rect x="${x - 26}" y="${y - 8}" width="52" height="26" fill="#fff" stroke="${K}"/><path d="M${x - 30} ${y - 8}l6-12h48l6 12z" fill="#f0a35e" stroke="${K}"/>`];
  let g = `<defs><marker id="pn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" fill="${K}"/></marker></defs>` + T(10, 24, 'How glass bottles are recycled', 'font-weight="700" font-size="16"');
  P.forEach(([x, y], i) => { g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fff" stroke="${K}" stroke-width="1.5"/>` + I[i](x + w / 2, y + 30) + T(x + w / 2, y + 70, S[i][0], mid + ' font-weight="700"') + T(x + w / 2, y + 90, S[i][1], mid + ' font-size="11.5"') });
  const ar = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${K}" stroke-width="2" marker-end="url(#pn)"/>`;
  g += ar(177, 98, 202, 98) + ar(372, 98, 397, 98) + ar(567, 98, 592, 98) + ar(677, 152, 677, 193) + ar(593, 248, 568, 248) + ar(398, 248, 373, 248) + ar(203, 248, 178, 248) + ar(92, 194, 92, 153);
  GAMBAR.prosesKaca = svg(772, 316, g, 'Process diagram showing how glass bottles are recycled') }
/* ---- qanat ---- */
{ const no = (x, y, n) => `<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="${K}" stroke-width="2"/>` + T(x, y + 6, n, mid + ' font-weight="700" font-size="16"');
  const tn = x => 168 + (x - 96) * .083, tp = x => 40 + (x - 90) * .291;   // dasar terowongan turun ke kanan; permukaan tanah turun lebih curam
  let g = `<path d="M0 60L90 40 640 200H720V380H0z" fill="#e9d9b6"/><path d="M0 60L90 40 640 200H720" fill="none" stroke="#a8864d" stroke-width="3"/><path d="M0 140Q110 138 190 178T420 300L440 380H0z" fill="#a8d3ee"/>` + T(110, 300, 'water in soil and rock', mid + ' font-size="13"')
    + `<path d="M96 ${tn(96)}L640 ${tn(640)}" stroke="#4d8fb8" stroke-width="12"/>` + [96, 200, 300, 400, 500].map((x, i) => `<rect x="${x - 6}" y="${tp(x)}" width="12" height="${tn(x) - tp(x) + (i ? 0 : 30)}" fill="#fff" stroke="${K}"/><path d="M${x - 24} ${tp(x) + (i ? -4 : 2)}q9-16 16 1zM${x + 8} ${tp(x) + 3}q9-14 18 5z" fill="#b08a50" stroke="#7a5c3a"/>`).join('')
    + `<path d="M640 ${tn(640)}h80" stroke="#4d8fb8" stroke-width="7"/>` + [662, 682, 702].map(x => `<path d="M${x} 200v-14m0 4l-6-6m6 6l6-6" stroke="#4c8a3f" stroke-width="3" fill="none"/>`).join('') + T(682, 174, 'fields', mid) + T(470, 226, 'tunnel', mid + ' font-style="italic"')
    + `<path d="M46 98L89 112M432 84L404 142M322 50L312 94M600 290L638 222" stroke="${K}" stroke-width="1.5"/>` + no(34, 92, 1) + no(440, 72, 2) + no(328, 38, 3) + no(594, 304, 4);
  GAMBAR.qanat = svg(720, 380, g, 'Cross-section of a qanat with four numbered labels') }
}
