/* Gambar tambahan v3: grafik, denah, peta, dan diagram untuk modul baru, Ujian 3, dan Ujian 4. */
{
const K = '#1a1a1a', G = '#c9ccd3', F = 'font-family="Source Sans 3,Arial,sans-serif"', mid = 'text-anchor="middle"';
const BIRU = '#1b45b4', JINGGA = '#c65a11', HIJAU = '#008a17', UNGU = '#6a4ce2';
const svg = (w, h, b, lab) => `<figure class="gbr"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${lab}" ${F} font-size="14" style="max-width:${w}px">${b}</svg></figure>`;
const T = (x, y, s, o = '') => `<text x="${x}" y="${y}" fill="${K}" ${o}>${s}</text>`;
const tebal = 'font-weight="700" font-size="15"';
/* ---- grafik garis: mengembalikan isi svg agar bisa digabung ---- */
function garis(o) {
  const W = o.w || 640, H = o.h || 380, l = 56, r = o.r || 120, t = 44, b = 56, n = o.x.length;
  const X = i => l + (W - l - r) * i / (n - 1), Y = v => t + (H - t - b) * (1 - v / o.max), f = v => o.des ? v.toFixed(o.des) : v;
  let g = T(l - 40, 22, o.judul, tebal);
  for (let v = 0; v <= o.max + 1e-9; v += o.step) g += `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${G}"/>` + T(l - 8, Y(v) + 5, f(v), 'text-anchor="end"');
  o.x.forEach((c, i) => g += T(X(i), H - b + 22, c, mid));
  g += `<line x1="${l}" x2="${W - r}" y1="${Y(0)}" y2="${Y(0)}" stroke="${K}"/>`;
  if (o.proyeksi) g += `<rect x="${X(o.proyeksi)}" y="${t}" width="${W - r - X(o.proyeksi)}" height="${H - t - b}" fill="#6b7280" opacity=".09"/>` + T((X(o.proyeksi) + W - r) / 2, t + 14, 'projected', mid + ' font-size="12" font-style="italic"');
  o.s.forEach(s => {
    g += `<polyline points="${s.v.map((v, i) => X(i) + ',' + Y(v)).join(' ')}" fill="none" stroke="${s.c}" stroke-width="2.5" ${s.d ? `stroke-dasharray="${s.d}"` : ''} stroke-linejoin="round"/>`;
    s.v.forEach((v, i) => g += s.m === 's' ? `<rect x="${X(i) - 4}" y="${Y(v) - 4}" width="8" height="8" fill="${s.c}" stroke="#fff" stroke-width="1.5"/>` : `<circle cx="${X(i)}" cy="${Y(v)}" r="4.5" fill="${s.c}" stroke="#fff" stroke-width="1.5"/>`);
    if (s.n) g += T(W - r + 10, Y(s.v[n - 1]) + 5 + (s.dy || 0), s.n, 'font-weight="600"')
  });
  g += `<text transform="translate(16 ${(t + H - b) / 2}) rotate(-90)" ${mid} fill="${K}">${o.yl}</text>` + T((l + W - r) / 2, H - 8, 'Year', mid);
  return [g, W, H];
}
const jadi = (a, lab) => svg(a[1], a[2], a[0], lab);
GAMBAR.garisMinuman = jadi(garis({ judul: 'Consumption of four drinks, 1970–2020', yl: 'Litres per person per year', x: [1970, 1980, 1990, 2000, 2010, 2020], max: 160, step: 20, s: [
  { n: 'Coffee', v: [50, 60, 75, 85, 100, 110], c: JINGGA, d: '7 4', dy: -4 }, { n: 'Soft drinks', v: [20, 35, 60, 90, 105, 95], c: UNGU, d: '2 4', m: 's', dy: 3 }, { n: 'Tea', v: [140, 130, 115, 100, 85, 75], c: BIRU }, { n: 'Bottled water', v: [2, 5, 10, 25, 45, 70], c: HIJAU, m: 's', dy: 10 }] }), 'Line graph: consumption of tea, coffee, soft drinks and bottled water, 1970 to 2020');
GAMBAR.garisKomuter = jadi(garis({ judul: 'How people travelled to work in one city, 1970–2030', yl: 'Commuters (thousands)', x: [1970, 1980, 1990, 2000, 2010, 2020, 2030], max: 80, step: 10, r: 92, proyeksi: 5, s: [
  { n: 'Train', v: [20, 22, 25, 32, 45, 55, 65], c: HIJAU, m: 's' }, { n: 'Car', v: [40, 55, 70, 78, 74, 65, 55], c: BIRU }, { n: 'Bus', v: [60, 50, 42, 38, 40, 45, 50], c: JINGGA, d: '7 4', dy: 4 }, { n: 'Bicycle', v: [15, 10, 6, 5, 9, 18, 30], c: UNGU, d: '2 4', m: 's' }] }), 'Line graph: commuters by car, bus, train and bicycle, 1970 to 2030, last period projected');
/* ---- batang berkelompok ---- */
function batang(o) {
  const W = o.w || 640, H = o.h || 380, l = 56, r = 16, t = 62, b = o.xl ? 56 : 40, Y = v => t + (H - t - b) * (1 - v / o.max), k = o.s.length, bw = Math.min(34, (W - l - r) / o.d.length / (k + .8));
  let g = T(16, 22, o.judul, tebal), lx = l;
  o.s.forEach(([n, c]) => { g += `<rect x="${lx}" y="34" width="13" height="13" fill="${c}"/>` + T(lx + 19, 46, n); lx += 34 + n.length * 8 + 8 });
  for (let v = 0; v <= o.max; v += o.step) g += `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${G}"/>` + T(l - 8, Y(v) + 5, v, 'text-anchor="end"');
  o.d.forEach((d, i) => { const w = (W - l - r) / o.d.length, x0 = l + w * i + w / 2 - k * bw / 2; d[1].forEach((v, j) => g += `<rect x="${x0 + j * bw + 1}" y="${Y(v)}" width="${bw - 2}" height="${Y(0) - Y(v)}" fill="${o.s[j][1]}"/>` + T(x0 + j * bw + bw / 2, Y(v) - 6, v, mid + ' font-size="13"')); g += T(l + w * i + w / 2, H - b + 21, d[0], mid) });
  g += `<line x1="${l}" x2="${W - r}" y1="${Y(0)}" y2="${Y(0)}" stroke="${K}"/><text transform="translate(16 ${(t + H - b) / 2}) rotate(-90)" ${mid} fill="${K}">${o.yl}</text>`;
  return [g, W, H];
}
GAMBAR.batangBelanja = jadi(batang({ judul: 'Household spending in three countries', yl: '% of household spending', max: 50, step: 10, s: [['Arland', BIRU], ['Borden', '#f0a35e'], ['Caldia', '#7a8b99']], d: [['Food', [18, 26, 41]], ['Housing', [32, 25, 15]], ['Transport', [14, 16, 9]], ['Leisure', [16, 12, 5]]] }), 'Bar chart: percentage of household spending on food, housing, transport and leisure in three countries');
/* ---- lingkaran ---- */
const WP = ['#1b45b4', '#f0a35e', '#4c9a6a', '#9a8bd8', '#c9ccd3'];
function pie(cx, cy, R, D, judul) {
  let a = -Math.PI / 2, g = T(cx, cy - R - 30, judul, mid + ' font-weight="700"'); const tot = D.reduce((s, d) => s + d[1], 0);
  D.forEach(([n, v], i) => { const e = a + v / tot * 2 * Math.PI, m = (a + e) / 2, P = q => [cx + R * Math.cos(q), cy + R * Math.sin(q)], [x1, y1] = P(a), [x2, y2] = P(e);
    g += `<path d="M${cx} ${cy}L${x1.toFixed(1)} ${y1.toFixed(1)}A${R} ${R} 0 ${e - a > Math.PI ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}z" fill="${WP[i]}" stroke="#fff" stroke-width="2"/>`;
    const q = v / tot < .07 ? 1.13 : .66; g += `<text x="${(cx + R * q * Math.cos(m)).toFixed(1)}" y="${(cy + R * q * Math.sin(m) + 5).toFixed(1)}" ${mid} font-weight="700" fill="${q < 1 && i === 0 ? '#fff' : K}">${v}%</text>`; a = e });
  return g;
}
const legenda = (x, y, D, dy = 24) => D.map((d, i) => `<rect x="${x}" y="${y + i * dy - 11}" width="13" height="13" fill="${WP[i]}"/>` + T(x + 20, y + i * dy, d[0])).join('');
{ const a = [['Heating', 58], ['Hot water', 20], ['Lighting', 8], ['Appliances', 10], ['Cooking', 4]], b = [['Heating', 42], ['Hot water', 17], ['Lighting', 3], ['Appliances', 33], ['Cooking', 5]];
  GAMBAR.pieRumah = svg(680, 330, T(16, 24, 'How energy was used in an average home', tebal) + pie(140, 195, 105, a, '1990') + pie(400, 195, 105, b, '2020') + legenda(548, 150, a), 'Two pie charts: household energy use by purpose in 1990 and 2020') }
{ const b = batang({ w: 400, h: 330, judul: 'Books sold (millions)', yl: 'Copies (millions)', max: 140, step: 20, s: [['2010', BIRU], ['2020', '#f0a35e']], d: [['Printed', [120, 95]], ['E-books', [10, 38]], ['Audiobooks', [4, 27]]] }), D = [['while travelling', 44], ['doing housework', 28], ['before going to sleep', 16], ['other', 12]];
  GAMBAR.campuranBuku = svg(740, 340, b[0] + pie(575, 150, 88, D, 'When people listened to audiobooks, 2020') + legenda(490, 268, D, 21), 'Bar chart of book sales by format and pie chart of when people listened to audiobooks') }
{ const a = garis({ w: 440, h: 330, r: 24, judul: 'Visitors to the park, 2000–2020', yl: 'Visitors (millions)', x: [2000, 2005, 2010, 2015, 2020], max: 3, step: .5, des: 1, s: [{ v: [1.2, 1.5, 1.9, 2.6, 2.1], c: BIRU }] }), D = [['private car', 68], ['coach', 17], ['train', 9], ['bicycle or on foot', 6]];
  GAMBAR.campuranTaman = svg(740, 340, a[0] + pie(590, 150, 88, D, 'Transport used by visitors, 2020') + legenda(520, 268, D, 21), 'Line graph of visitors to a national park and pie chart of transport used in 2020') }
/* ---- tabel ---- */
{ const H = ['Country', 'Pupils per teacher', 'Hours of teaching|per year', 'Spending per pupil|(US$ per year)', 'Young people going|to university'], R = [['A', '10', '870', '14,200', '71%'], ['B', '13', '1,010', '11,500', '64%'], ['C', '18', '1,120', '6,300', '58%'], ['D', '24', '940', '3,100', '39%'], ['E', '31', '1,180', '1,900', '22%']], x = [10, 100, 250, 400, 560, 720];
  let g = T(10, 24, 'Education in five countries', tebal) + `<rect x="10" y="38" width="710" height="52" fill="#e8ecf6"/>`;
  H.forEach((h, i) => h.split('|').forEach((s, j, a) => g += T((x[i] + x[i + 1]) / 2, a.length > 1 ? 60 + j * 18 : 69, s, mid + ' font-weight="700"')));
  R.forEach((r, k) => { r.forEach((c, i) => g += T((x[i] + x[i + 1]) / 2, 115 + k * 38, c, mid + (i ? '' : ' font-weight="700"'))); });
  for (let k = 0; k <= 6; k++) { const y = k ? 52 + 38 * k : 38; g += `<line x1="10" x2="720" y1="${y}" y2="${y}" stroke="${K}" stroke-width="${k < 2 || k > 5 ? 1.5 : .6}"/>` }
  x.forEach((v, i) => g += `<line x1="${v}" x2="${v}" y1="38" y2="280" stroke="${K}" stroke-width="${i && i < 5 ? .6 : 1.5}"/>`);
  GAMBAR.tabelSekolah = svg(730, 292, g, 'Table: class size, teaching hours, spending per pupil and university entry in five countries') }
/* ---- denah dan peta ---- */
const huruf = (x, y, s, w = 48, h = 36) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="#fff" stroke="${K}" stroke-width="2"/>` + T(x, y + 7, s, mid + ' font-weight="700" font-size="20"');
const kotak = (x, y, w, h, s, f = '#e8eaee', o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${K}" stroke-width="1.5"/>` + s.split('|').map((z, i, a) => T(x + w / 2, y + h / 2 + 5 + (i - (a.length - 1) / 2) * 16, z, mid + o)).join('');
const jalan = (d, w = 24) => `<path d="${d}" fill="none" stroke="#d8c9a5" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const pohon = (x, y) => `<circle cx="${x}" cy="${y}" r="12" fill="#a9cfa0" stroke="#5c8f55"/><line x1="${x}" x2="${x}" y1="${y + 12}" y2="${y + 20}" stroke="#7a5c3a" stroke-width="3"/>`;
const utara = (x, y) => `<path d="M${x} ${y}l-7 20 7-5 7 5z" fill="${K}"/>` + T(x, y + 36, 'N', mid + ' font-weight="700"');
{ const ruang = (x, y, w, h, s) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${K}" stroke-width="2"/>` + T(x + w / 2, y + h / 2 + 7, s, mid + ' font-weight="700" font-size="20"'), pintu = (x, y) => `<line x1="${x}" x2="${x}" y1="${y - 12}" y2="${y + 12}" stroke="#fff" stroke-width="5"/>`;
  let g = `<rect x="60" y="20" width="560" height="470" fill="#f4f1ea" stroke="${K}" stroke-width="3"/>` + kotak(60, 20, 560, 74, 'THEATRE', '#dfe4ee', ' font-weight="700"') + kotak(60, 424, 560, 66, 'ENTRANCE HALL|(you are here)', '#dfe4ee', ' font-weight="700"')
    + T(340, 262, 'corridor', mid + ' font-style="italic" transform="rotate(-90 340 262)"')
    + ruang(195, 324, 105, 100, 'A') + ruang(60, 324, 135, 100, 'B') + ruang(60, 204, 135, 120, 'C') + kotak(195, 204, 105, 120, 'LIFTS', '#e8eaee') + ruang(195, 94, 105, 110, 'D') + ruang(60, 94, 135, 110, 'E')
    + ruang(380, 344, 240, 80, 'F') + ruang(380, 184, 240, 160, 'G') + ruang(380, 94, 240, 90, 'H')
    + [[300, 374], [195, 374], [300, 149], [195, 149], [300, 264]].map(p => pintu(...p)).join('') + [[380, 384], [380, 264], [380, 139]].map(p => pintu(...p)).join('')
    + `<path d="M340 424v-34m-6 8l6-8 6 8" fill="none" stroke="${K}" stroke-width="2"/><path d="M20 20q-10 60 0 118t0 118 0 118 0 116" fill="none" stroke="#7fb3d5" stroke-width="16"/>` + T(20, 262, 'River', mid + ' transform="rotate(-90 20 262)" font-size="12" dy="4"');
  GAMBAR.denahMuseum = svg(640, 510, g, 'Plan of the Hartwell Science Museum with rooms marked A to H') }
{ let g = `<rect x="2" y="2" width="696" height="496" fill="#f3f7ee" stroke="${K}" stroke-width="2"/><rect x="2" y="2" width="34" height="496" fill="#c9ccd3"/>` + T(19, 400, 'Road', mid + ' transform="rotate(-90 19 400)" font-weight="700"') + `<rect x="664" y="2" width="34" height="496" fill="#a8d3ee"/>` + T(681, 400, 'Canal', mid + ' transform="rotate(-90 681 400)" font-weight="700"')
    + jalan('M350 490V110') + jalan('M50 270H650') + [[250, 40], [290, 56], [330, 36], [370, 56], [410, 38], [450, 56], [310, 86], [390, 86]].map(p => pohon(...p)).join('') + T(350, 112, 'Orchard', mid + ' font-weight="700"') + kotak(196, 420, 118, 48, 'Shop') + kotak(500, 380, 110, 44, 'Barn')
    + huruf(66, 228, 'A') + huruf(74, 44, 'B') + huruf(210, 228, 'C') + huruf(290, 318, 'D') + huruf(430, 228, 'E') + huruf(626, 228, 'F') + huruf(618, 44, 'G') + huruf(412, 444, 'H') + T(350, 488, 'ENTRANCE', mid + ' font-weight="700"') + utara(150, 330);
  GAMBAR.petaKebun = svg(700, 500, g, 'Plan of Hollin Lane City Farm with places marked A to H') }
{ let g = `<rect x="2" y="2" width="596" height="616" fill="#a8d3ee" stroke="${K}" stroke-width="2"/><path d="M300 34q110-14 150 60 44 70 34 150 34 60 6 140-10 110-90 160-90 50-190 6-92-44-104-150-30-70 2-150-14-100 52-160 56-54 140-56z" fill="#eef4e0" stroke="#8a9a6a" stroke-width="2.5"/>`
    + jalan('M300 566V92', 14) + jalan('M124 290H476', 14) + jalan('M210 290L140 212', 10) + `<ellipse cx="222" cy="438" rx="44" ry="26" fill="#a8d3ee" stroke="#4d8fb8" stroke-width="2"/>` + T(222, 443, 'Loch', mid) + `<path d="M300 408Q262 398 222 398T160 434M300 470Q262 480 222 478T160 446" fill="none" stroke="#b9a878" stroke-width="3" stroke-dasharray="6 5"/>`
    + `<circle cx="300" cy="70" r="15" fill="#fff" stroke="${K}" stroke-width="2"/><circle cx="300" cy="70" r="5" fill="${K}"/>` + T(326, 66, 'Lighthouse', 'font-weight="700"') + `<path d="M276 590h48v-14h-48z" fill="#b08d5a" stroke="${K}"/>` + T(300, 610, 'HARBOUR', mid + ' font-weight="700"')
    + huruf(244, 128, 'A', 42, 32) + huruf(352, 128, 'B', 42, 32) + huruf(126, 196, 'C', 42, 32) + huruf(496, 290, 'D', 42, 32) + huruf(100, 290, 'E', 42, 32) + huruf(134, 440, 'F', 42, 32) + huruf(446, 430, 'G', 42, 32) + huruf(346, 530, 'H', 42, 32) + utara(560, 24);
  GAMBAR.petaPulau = svg(600, 620, g, 'Map of the island of Stennay with places marked A to H') }
/* ---- kawasan tepi sungai Kelsby ---- */
{ const sungai = `<rect y="236" width="360" height="40" fill="#a8d3ee"/>` + T(300, 261, 'River', mid + ' font-style="italic"') + `<rect y="276" width="360" height="24" fill="#e2ecd3"/>`;
  const st = kotak(120, 14, 130, 40, 'Railway station', '#dfe4ee'), rm = [0, 1, 2].map(i => `<path d="M14 ${96 + i * 42}l16-13 16 13v20h-32z" fill="#e6b8a6" stroke="${K}"/>`).join('') + T(30, 78, 'Houses', mid + ' font-size="12"'), rel = `<path d="M0 62H360" stroke="${K}" stroke-width="2" stroke-dasharray="8 4"/>`;
  const bing = `<rect width="360" height="300" fill="none" stroke="${K}" stroke-width="2"/>`;
  const a = `<rect width="360" height="300" fill="#f4f1ea"/>${sungai}${rel}${st}${rm}` + kotak(84, 96, 116, 92, 'Factory', '#cfd3da') + kotak(232, 96, 108, 40, 'Warehouse', '#e3d3bb') + kotak(232, 148, 108, 40, 'Warehouse', '#e3d3bb') + `<path d="M0 216H360" stroke="#b9bcc4" stroke-width="16"/>` + T(180, 221, 'Road', mid + ' font-size="12"');
  const b = `<rect width="360" height="300" fill="#f4f1ea"/>${sungai}${rel}${st}${rm}` + kotak(84, 96, 116, 92, 'Apartments', '#f2dfae') + `<rect x="232" y="96" width="108" height="92" fill="#d9cdeb" stroke="${K}" stroke-width="1.5"/>` + T(286, 146, 'Arts centre', mid) + kotak(266, 14, 82, 40, 'Car park', '#c9ccd3') + `<rect y="204" width="360" height="32" fill="#cfe6c0"/>` + [20, 64, 108, 252, 296, 340].map(x => pohon(x, 214)).join('') + T(180, 225, 'Park', mid + ' font-weight="600"') + `<rect x="204" y="232" width="13" height="50" fill="#fff" stroke="${K}"/>` + T(222, 291, 'Footbridge', 'font-size="12"');
  GAMBAR.petaTepi = svg(780, 350, `<g transform="translate(10 34)">${a}${bing}</g><g transform="translate(410 34)">${b}${bing}</g>` + T(190, 24, 'Kelsby riverside, 1985', mid + ' font-weight="700"') + T(590, 24, 'Kelsby riverside, today', mid + ' font-weight="700"'), 'Two maps of the riverside area of Kelsby, in 1985 and today') }
/* ---- proses ---- */
const panah = `<defs><marker id="pq" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" fill="${K}"/></marker></defs>`;
const ar = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${K}" stroke-width="2" marker-end="url(#pq)"/>`;
const tahap = (x, y, w, h, n, j, B, ik) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fff" stroke="${K}" stroke-width="1.5"/>` + `<circle cx="${x + 15}" cy="${y + 15}" r="10" fill="${K}"/><text x="${x + 15}" y="${y + 20}" ${mid} fill="#fff" font-size="13" font-weight="700">${n}</text>` + (ik ? ik(x + w / 2, y + 32) : '') + T(x + w / 2, y + (ik ? 72 : 42), j, mid + ' font-weight="700"') + B.map((s, i) => T(x + w / 2, y + (ik ? 90 : 60) + i * 16, s, mid + ' font-size="13"')).join('');
{ const ombak = (x, y, w = 60) => `<path d="M${x - w / 2} ${y}q${w / 8}-9 ${w / 4} 0t${w / 4} 0 ${w / 4} 0 ${w / 4} 0" fill="none" stroke="#4d8fb8" stroke-width="3"/>`;
  const mata = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="#f0a35e" stroke="${K}"/>` + [0, 45, 90, 135, 180, 225, 270, 315].map(a => { const r = a * Math.PI / 180; return `<line x1="${x + 11 * Math.cos(r)}" y1="${y + 11 * Math.sin(r)}" x2="${x + 16 * Math.cos(r)}" y2="${y + 16 * Math.sin(r)}" stroke="#c65a11" stroke-width="2"/>` }).join('');
  const I = [(x, y) => ombak(x, y - 8) + ombak(x, y + 4), (x, y) => `<path d="M${x - 34} ${y - 14}l8 26h52l8-26" fill="#a8d3ee" stroke="${K}"/><path d="M${x - 27} ${y + 9}h54" stroke="#a58b5a" stroke-width="5"/>`, (x, y) => `<circle cx="${x}" cy="${y}" r="14" fill="#dfe4ee" stroke="${K}"/><path d="M${x - 6} ${y - 7}l12 7-12 7z" fill="${K}"/><path d="M${x - 34} ${y}h20M${x + 14} ${y}h20" stroke="#4d8fb8" stroke-width="5"/>`, (x, y) => mata(x - 14, y - 6) + `<path d="M${x + 12} ${y + 10}q-6-8 0-14t0-14M${x + 26} ${y + 10}q-6-8 0-14t0-14" fill="none" stroke="#4d8fb8" stroke-width="2.5"/>`,
    (x, y) => `<path d="M${x - 34} ${y + 12}q20-24 40 0z" fill="#fff" stroke="${K}"/><path d="M${x + 34} ${y - 16}L${x + 8} ${y + 8}m-6-6l12 12" stroke="#7a5c3a" stroke-width="4" fill="none"/>`, (x, y) => `<path d="M${x - 30} ${y - 6}h60l-7 20h-46z" fill="#a8d3ee" stroke="${K}"/><path d="M${x - 20} ${y - 6}q20-20 40 0z" fill="#fff" stroke="${K}"/>`, (x, y) => `<rect x="${x - 28}" y="${y - 16}" width="56" height="30" rx="3" fill="#e3b58f" stroke="${K}"/><path d="M${x - 14} ${y + 8}q-4-9 0-16M${x} ${y + 8}q-4-9 0-16M${x + 14} ${y + 8}q-4-9 0-16" stroke="#b3380e" stroke-width="2.5" fill="none"/>`, (x, y) => `<path d="M${x - 30} ${y + 14}v-22l6-6h12l6 6v22z" fill="#f4f1ea" stroke="${K}"/><path d="M${x + 6} ${y + 14}v-16l5-5h12l5 5v16z" fill="#f4f1ea" stroke="${K}"/>`];
  const S = [['Reservoir', ['sea water enters', 'through a gate', 'at high tide']], ['Settling', ['water left for 1 week;', 'sand and mud', 'sink to the bottom']], ['Pump', ['clean water moved', 'to shallow ponds']], ['Evaporation', ['sun and wind,', '4–6 weeks']], ['Collection', ['salt 5 cm thick,', 'gathered by hand', 'with wooden rakes']], ['Washing', ['in salt water']], ['Drying', ['in an oven at 150°C']], ['Packing', ['large crystals: restaurants', 'fine salt: shops']]];
  const w = 176, h = 134, P = [[10, 40], [202, 40], [394, 40], [586, 40], [586, 216], [394, 216], [202, 216], [10, 216]];
  let g = panah + T(10, 24, 'How salt is produced from sea water', tebal) + P.map(([x, y], i) => tahap(x, y, w, h, i + 1, S[i][0], S[i][1], I[i])).join('') + ar(186, 107, 200, 107) + ar(378, 107, 392, 107) + ar(570, 107, 584, 107) + ar(674, 174, 674, 214) + ar(586, 283, 572, 283) + ar(394, 283, 380, 283) + ar(202, 283, 188, 283);
  GAMBAR.prosesGaram = svg(772, 360, g, 'Process diagram: eight stages in the production of salt from sea water') }
{ const S = [['Nesting', ['female comes ashore at night', 'and digs a hole in the sand']], ['Eggs', ['about 100 eggs laid', 'and covered with sand']], ['Hatching', ['after about 60 days;', 'young turtles go to the sea']], ['Drifting', ['carried by ocean currents', 'for about 10 years']], ['Growing', ['in shallow water', 'near the coast']], ['Adults', ['mate at about 25 years;', 'females return to the same beach']]];
  const w = 214, h = 86, P = [[263, 40], [510, 100], [510, 240], [263, 300], [16, 240], [16, 100]];
  let g = panah + T(10, 24, 'The life cycle of the sea turtle', tebal) + P.map(([x, y], i) => tahap(x, y, w, h, i + 1, S[i][0], S[i][1])).join('') + ar(479, 84, 540, 98) + ar(617, 188, 617, 238) + ar(560, 328, 481, 345) + ar(261, 345, 180, 328) + ar(123, 238, 123, 188) + ar(200, 98, 261, 84)
    + `<g transform="translate(370 212)"><ellipse rx="34" ry="25" fill="#8fbf7f" stroke="${K}" stroke-width="2"/><path d="M-16-14l16 8 16-8M0-6v18M-18 8L0 12 18 8" fill="none" stroke="${K}"/><ellipse cx="43" cy="0" rx="11" ry="8" fill="#b9d8a9" stroke="${K}" stroke-width="2"/><path d="M-18-20q-12-14-24-12 2 12 14 20M-18 20q-12 14-24 12 2-12 14-20M16-21q10-15 24-13-2 12-14 20M16 21q10 15 24 13-2-12-14-20" fill="#b9d8a9" stroke="${K}" stroke-width="2"/><circle cx="46" cy="-2" r="1.8" fill="${K}"/></g>`;
  GAMBAR.siklusPenyu = svg(740, 400, g, 'Diagram: six stages in the life cycle of the sea turtle') }
/* ---- kincir pasang ---- */
{ const no = (x, y, n) => `<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="${K}" stroke-width="2"/>` + T(x, y + 6, n, mid + ' font-weight="700" font-size="16"'), grs = d => `<path d="${d}" fill="none" stroke="${K}" stroke-width="1.5"/>`;
  let g = `<rect width="720" height="420" fill="#fff"/><path d="M0 206H250V360H0z" fill="#a8d3ee"/><path d="M430 332H720V370H430z" fill="#a8d3ee"/><path d="M0 344H250V400H0zM250 372H720V400H0z" fill="#c9b48a"/>` + T(70, 290, 'Pond (full)', mid + ' font-weight="700"') + T(640, 356, 'Sea (low tide)', mid + ' font-weight="700"')
    + `<path d="M196 186H292V372H196z" fill="#9aa0ab" stroke="${K}" stroke-width="2"/>` + T(244, 240, 'Dam', mid + ' font-weight="700" fill="#fff"')
    /* pintu laut, digambar pada sisi bendungan */
    + `<rect x="208" y="262" width="40" height="52" fill="#7a5c3a" stroke="${K}" stroke-width="2"/><circle cx="213" cy="267" r="3" fill="#fff" stroke="${K}"/><circle cx="243" cy="267" r="3" fill="#fff" stroke="${K}"/><path d="M208 288h40" stroke="${K}"/>`
    /* saluran dan pintu air */
    + `<path d="M196 330H348L372 344V356H196z" fill="#a8d3ee" stroke="#4d8fb8"/><rect x="292" y="296" width="9" height="42" fill="#7a5c3a" stroke="${K}"/><path d="M296 296v-26m-6 7l6-7 6 7" stroke="${K}" stroke-width="2" fill="none"/>`
    /* bangunan */
    + `<path d="M330 372V120H570V372" fill="none" stroke="${K}" stroke-width="3"/><path d="M318 122L450 52 582 122z" fill="#e6b8a6" stroke="${K}" stroke-width="2"/><path d="M330 232H570" stroke="${K}" stroke-width="4"/>`
    /* roda */
    + `<circle cx="396" cy="318" r="46" fill="none" stroke="#7a5c3a" stroke-width="7"/>` + [0, 45, 90, 135].map(a => `<line x1="${396 - 50 * Math.cos(a * Math.PI / 180)}" y1="${318 - 50 * Math.sin(a * Math.PI / 180)}" x2="${396 + 50 * Math.cos(a * Math.PI / 180)}" y2="${318 + 50 * Math.sin(a * Math.PI / 180)}" stroke="#7a5c3a" stroke-width="4"/>`).join('') + `<path d="M396 318H500" stroke="${K}" stroke-width="7"/>`
    /* gigi dan poros tegak */
    + `<rect x="478" y="292" width="10" height="52" fill="#c9ccd3" stroke="${K}" stroke-width="1.5"/>` + [296, 306, 316, 326, 336].map(y => `<path d="M488 ${y}h6" stroke="${K}" stroke-width="3"/>`).join('') + `<rect x="494" y="286" width="44" height="10" fill="#c9ccd3" stroke="${K}" stroke-width="1.5"/><path d="M516 286V200" stroke="${K}" stroke-width="6"/>`
    /* batu */
    + `<rect x="466" y="212" width="100" height="16" fill="#8b8f98" stroke="${K}"/><rect x="466" y="192" width="100" height="16" fill="#b9bcc4" stroke="${K}"/>` + T(396, 204, 'grinding', mid + ' font-size="13"') + T(396, 219, 'stones', mid + ' font-size="13"') + grs('M424 206H464')
    + `<path d="M490 136h52l-16 40h-20z" fill="#e3b58f" stroke="${K}" stroke-width="2"/><path d="M516 176v14" stroke="#c9a14a" stroke-width="4" stroke-dasharray="3 3"/>`
    + T(396, 392, 'water wheel', mid + ' font-size="13"') + no(140, 226, 6) + grs('M153 234L208 280') + no(268, 150, 7) + grs('M273 164L294 292') + no(622, 292, 8) + grs('M607 292L540 292') + no(622, 152, 9) + grs('M607 152L540 152');
  GAMBAR.kincirPasang = svg(720, 410, g, 'Cross-section of a tide mill at low tide with four numbered labels') }
}
