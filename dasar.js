/* Fungsi dasar: teks, tanggal, penilaian, band, grafik, unduhan */
const $ = (s, el) => (el || document).querySelector(s), $$ = (s, el) => [...(el || document).querySelectorAll(s)];
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch (e) { return false } }, del(k) { try { localStorage.removeItem(k) } catch (e) { } } };
const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const num = (x, d = 1) => x == null || isNaN(x) ? '–' : String(Math.round(x * 10 ** d) / 10 ** d).replace('.', ',');
const bnd = x => x == null || isNaN(x) ? '–' : Number(x).toFixed(1);
const fmt = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), d = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(d).padStart(2, '0') };
const jam = t => { const h = Math.floor(t / 3600), m = Math.round(t % 3600 / 60); return h ? `${h} j ${m} m` : `${m} m` };
const tgl = t => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
const tglJam = t => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const SK = { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking' }, SKK = Object.keys(SK), SKV = { listening: 'var(--l)', reading: 'var(--r)', writing: 'var(--w)', speaking: 'var(--s)', umum: 'var(--mute)' };
const rata = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const MOD = id => MODUL.find(m => m.id === id), UJ = id => UJIAN.find(u => u.id === id);
const SBX = !!(window.claude && window.claude.use);   // pratinjau di Claude: cetak & service worker tidak tersedia

/* ---------- acak posisi kunci (tetap, tidak berubah antarpercobaan) agar jawaban tidak menumpuk di huruf B ---------- */
{ let k = 0;
  const putar = q => { if (/[Pp]ilihan (pertama|kedua|ketiga|keempat|terakhir)|Pilihan [A-E]\b/.test(q.x || '') || q.o.every(o => /^[\d<]/.test(o))) return; const n = q.o.length, mau = k++ * 7 % n, g = (mau - q.a + n) % n; q.o = q.o.map((_, i) => q.o[(i - g + n) % n]); q.a = mau };
  MODUL.forEach(m => { m.steps.forEach(s => s.cek.forEach(putar)); m.test.parts.forEach(p => { if (['umum', 'writing', 'speaking'].includes(p.skill)) p.groups.forEach(g => g.type === 'mc' && g.qs.forEach(putar)) }) }) }

/* ---------- akses soal ---------- */
const nosOf = g => g.type === 'gap' ? Object.keys(g.key).map(Number) : g.type === 'multi' ? g.ns : g.qs.map(q => q.n);
const partNos = p => p.groups.flatMap(nosOf);
const PART = {};   // id part → { p, src, label }
MODUL.forEach(m => m.test.parts.forEach(p => { PART[p.id] = { p, src: m.id, skill: p.skill, label: 'Tes Modul ' + m.n } }));
UJIAN.forEach(u => ['listening', 'reading'].forEach(s => (u[s] || []).forEach(p => { PART[p.id] = { p, src: u.id, skill: s, label: u.nama + ' · ' + SK[s] + ' ' + p.judul.replace('Reading Passage', 'Passage') } })));

/* ---------- penilaian ---------- */
function rapi(s) { s = String(s ?? '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[–—]/g, '-').replace(/[£$€]/g, '').replace(/\s+/g, ' ').trim().replace(/^[.,;:'"]+|[.,;:'"!?]+$/g, '').trim(); return /^[\d\s-]{6,}$/.test(s) ? s.replace(/[\s-]/g, '') : s }
const cocok = (j, acc) => { const g = rapi(j); return !!g && acc.some(a => rapi(a) === g || rapi(a).replace(/-/g, ' ') === g.replace(/-/g, ' ')) };
/* hasil satu part: { nomor: {ok, jwb, kunci, x, kind, q} } */
function nilaiPart(p, ans) {
  const R = {}; ans = ans || {};
  p.groups.forEach(g => {
    if (g.type === 'gap') for (const n in g.key) R[n] = { ok: cocok(ans[n], g.key[n].a), jwb: ans[n] || '', kunci: g.key[n].a[0], x: g.key[n].x, kind: g.kind, q: '' };
    else if (g.type === 'mc') g.qs.forEach(q => { R[q.n] = { ok: ans[q.n] === q.a, jwb: ans[q.n] == null ? '' : 'ABCDE'[ans[q.n]] + '. ' + q.o[ans[q.n]], kunci: 'ABCDE'[q.a] + '. ' + q.o[q.a], x: q.x, kind: g.kind, q: q.q } });
    else if (g.type === 'tf') g.qs.forEach(q => { R[q.n] = { ok: ans[q.n] === q.a, jwb: ans[q.n] || '', kunci: q.a, x: q.x, kind: g.kind, q: q.q } });
    else if (g.type === 'match') g.qs.forEach(q => { const t = l => l ? l + (g.opts ? '. ' + g.opts[l] : '') : ''; R[q.n] = { ok: ans[q.n] === q.a, jwb: t(ans[q.n]), kunci: t(q.a), x: q.x, kind: g.kind, q: String(q.q || '').replace('@@', '…') } });
    else if (g.type === 'multi') { const s = ans[g.ns[0]] || [], hit = s.filter(i => g.a.includes(i)); const L = i => 'ABCDE'[i] + '. ' + g.o[i]; g.ns.forEach((n, i) => { R[n] = { ok: i < hit.length, jwb: s.map(L).join(' | '), kunci: g.a.map(L).join(' | '), x: g.x, kind: g.kind, q: g.q } }) }
  });
  return R;
}
const kosong = v => v == null || v === '' || (Array.isArray(v) && !v.length);
const TB = { listening: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [7, 3.5], [4, 3], [2, 2], [1, 1], [0, 0]], reading: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [7, 3.5], [4, 3], [2, 2], [1, 1], [0, 0]] };
const bandDari = (s, raw) => TB[s].find(([m]) => raw >= m)[1];
const bulat = x => Math.floor(x * 2 + .5 + 1e-9) / 2;   // .25 dan .75 dibulatkan ke atas
const KW = [['ta', 'Task Achievement / Response'], ['cc', 'Coherence & Cohesion'], ['lr', 'Lexical Resource'], ['gra', 'Grammatical Range & Accuracy']], KSP = [['fc', 'Fluency & Coherence'], ['lr', 'Lexical Resource'], ['gra', 'Grammatical Range & Accuracy'], ['p', 'Pronunciation']];
const rtKrit = (o, K) => { if (!o) return null; const v = K.map(([k]) => o[k]).filter(x => x != null && x !== '' && +x >= 0).map(Number); return v.length === K.length ? rata(v) : null };
/* nilai {w1,w2,sp} → band */
const bandW = n => { const a = rtKrit(n && n.w1, KW), b = rtKrit(n && n.w2, KW); return a != null && b != null ? bulat((a + 2 * b) / 3) : null };
const bandS = n => { const v = rtKrit(n && n.sp, KSP); return v == null ? null : bulat(v) };
const NOKATA = s => (String(s || '').trim().match(/\S+/g) || []).length;

/* ---------- dialog ---------- */
function dialog(t, isi, ya, fn, tidak) { const m = $('#modal'); $('#mT').textContent = t; $('#mP').innerHTML = isi; const y = $('#mYes'), n = $('#mNo'); y.textContent = ya || 'Ya'; n.textContent = tidak || 'Kembali'; n.hidden = tidak === false; m.classList.add('show'); y.focus(); return new Promise(r => { n.onclick = () => { m.classList.remove('show'); r(false) }; y.onclick = () => { if (fn && fn() === false) return; m.classList.remove('show'); r(true) } }) }
addEventListener('keydown', e => { if (e.key === 'Escape' && $('#modal').classList.contains('show') && !$('#mNo').hidden) $('#mNo').click() });

/* ---------- petunjuk grafik ---------- */
const tipEl = $('#tip');
function tipOn(e) { const t = e.target.closest && e.target.closest('[data-tip]'); if (!t) { tipEl.hidden = true; return } tipEl.textContent = t.dataset.tip; tipEl.hidden = false; const b = t.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight; tipEl.style.left = Math.max(6, Math.min(innerWidth - w - 6, b.left + b.width / 2 - w / 2)) + 'px'; tipEl.style.top = (b.top - h - 8 < 4 ? b.bottom + 8 : b.top - h - 8) + 'px' }
addEventListener('pointerover', tipOn); addEventListener('focusin', tipOn); addEventListener('focusout', () => tipEl.hidden = true); addEventListener('scroll', () => tipEl.hidden = true, true);

/* ---------- grafik (SVG, digambar selebar wadahnya) ---------- */
const GRF = []; const ro = new ResizeObserver(es => es.forEach(e => { const f = e.target._gambar; if (f && Math.abs((e.target._w || 0) - e.contentRect.width) > 4) { e.target._w = e.contentRect.width; f(e.target) } }));
function pasangGrafik(el, f) { el._gambar = f; el._w = el.clientWidth; f(el); ro.observe(el) }
/* garis: { x:[label], s:[{n,c,v:[..|null]}], min,max,step, target, fmt } */
function grGaris(el, o) {
  const W = el.clientWidth || 600, H = 290, l = 40, r = 16, t = 16, b = 34, n = o.x.length, X = i => n < 2 ? (l + W - r) / 2 : l + 14 + (W - l - r - 28) * i / (n - 1), Y = v => t + (H - t - b) * (1 - (v - o.min) / (o.max - o.min)), F = o.fmt || num;
  let g = '';
  for (let v = o.min; v <= o.max + 1e-9; v += o.step) g += `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--grid)"/><text x="${l - 8}" y="${Y(v) + 5}" text-anchor="end">${v}</text>`;
  if (o.target) g += `<line x1="${l}" x2="${W - r}" y1="${Y(o.target)}" y2="${Y(o.target)}" stroke="var(--red)" stroke-width="1.5" stroke-dasharray="6 5"/><text class="kuat" x="${W - r}" y="${Y(o.target) - 6}" text-anchor="end">Target ${bnd(o.target)}</text>`;
  const geser = (k, i) => { const v = o.s[k].v[i], sama = o.s.map((s, j) => s.v[i] === v ? j : -1).filter(j => j >= 0); return sama.length < 2 ? 0 : (sama.indexOf(k) - (sama.length - 1) / 2) * 7 };   // nilai kembar digeser sedikit agar semua garis terlihat
  const st = Math.ceil(n / Math.max(2, Math.floor((W - 60) / 78))); o.x.forEach((c, i) => { if (i % st === 0) g += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle">${esc(c)}</text>` });
  o.s.forEach((s, k) => { let d = '', on = false; s.v.forEach((v, i) => { if (v == null) { return } d += (on ? 'L' : 'M') + X(i) + ' ' + (Y(v) + geser(k, i)); on = true }); g += `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.tebal || 2}" stroke-linejoin="round"/>`; s.v.forEach((v, i) => { if (v != null) g += `<circle cx="${X(i)}" cy="${Y(v) + geser(k, i)}" r="5" fill="${s.c}" stroke="var(--card)" stroke-width="2"/><circle cx="${X(i)}" cy="${Y(v) + geser(k, i)}" r="${o.s.length > 1 ? 9 : 14}" fill="transparent" tabindex="0" data-tip="${esc(s.n + ' · ' + o.x[i] + ': ' + F(v))}"/>` }) });
  el.innerHTML = (o.s.length > 1 ? `<div class="leg">${o.s.map(s => `<span><i style="background:${s.c}"></i>${esc(s.n)}</span>`).join('')}</div>` : '') + `<svg class="grf" viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${esc(o.judul || 'Grafik garis')}">${g}</svg>`;
}
/* halter: percobaan pertama → terakhir. rows: [{n, a, b, ket}] */
function grHalter(el, o) {
  const W = el.clientWidth || 600, kc = W < 520, lw = kc ? -4 : Math.min(230, W * .38), r = 46, rh = kc ? 50 : 34, t = 26, H = t + rh * o.rows.length + 8, X = v => lw + 10 + (W - lw - 10 - r) * (v - o.min) / (o.max - o.min), F = o.fmt || num;
  let g = ''; for (let v = o.min; v <= o.max + 1e-9; v += o.step) g += `<line x1="${X(v)}" x2="${X(v)}" y1="${t - 4}" y2="${H - 6}" stroke="var(--grid)"/><text x="${X(v)}" y="14" text-anchor="middle">${v}</text>`;
  o.rows.forEach((d, i) => { const y = t + rh * i + (kc ? 34 : rh / 2), up = d.b >= d.a, mk = (kc ? W : lw) / 7.3, nm = d.n.length > mk ? d.n.slice(0, Math.floor(mk) - 1) + '…' : d.n;
    g += `<text class="kuat" x="0" y="${kc ? y - 15 : y + 5}">${esc(nm)}</text><line x1="${X(d.a)}" x2="${X(d.b)}" y1="${y}" y2="${y}" stroke="${up ? 'var(--l)' : 'var(--red)'}" stroke-width="3" opacity=".55"/><circle cx="${X(d.a)}" cy="${y}" r="5.5" fill="var(--card)" stroke="var(--mute)" stroke-width="2.5"/><circle cx="${X(d.b)}" cy="${y}" r="6.5" fill="${up ? 'var(--l)' : 'var(--red)'}" stroke="var(--card)" stroke-width="2"/><text class="kuat" x="${X(Math.max(d.a, d.b)) + 12}" y="${y + 5}">${F(d.b)}</text><rect x="0" y="${t + rh * i}" width="${W}" height="${rh}" fill="transparent" tabindex="0" data-tip="${esc(d.n + ': ' + F(d.a) + ' → ' + F(d.b) + (d.ket ? ' · ' + d.ket : ''))}"/>` });
  el.innerHTML = `<div class="leg"><span><i style="background:var(--card);border:2.5px solid var(--mute);border-radius:50%"></i>${o.la || 'Percobaan pertama'}</span><span><i style="background:var(--l);border-radius:50%"></i>${o.lb || 'Percobaan terakhir'}</span></div><svg class="grf" viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${esc(o.judul || '')}">${g}</svg>`;
}
/* batang mendatar: rows [{n, v, ket, c}] v dalam persen */
function grBatang(el, rows, o = {}) {
  const W = el.clientWidth || 600, kc = W < 520, lw = kc ? -10 : Math.min(260, W * .46), r = 54, rh = kc ? 46 : 34, H = rh * rows.length + 4, mx = o.max || 100, X = v => (W - lw - 10 - r) * v / mx, F = o.fmt || (v => num(v, 0) + '%');
  el.innerHTML = `<svg class="grf" viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${esc(o.judul || '')}">${rows.map((d, i) => { const y = rh * i + (kc ? 12 : 0), mk = (kc ? W : lw) / 7.4, nm = d.n.length > mk ? d.n.slice(0, Math.floor(mk) - 1) + '…' : d.n, w = Math.max(5, X(d.v)); return `<text class="kuat" x="0" y="${kc ? y + 3 : y + rh / 2 + 5}">${esc(nm)}</text><rect x="${lw + 10}" y="${y + 9}" width="${X(mx)}" height="16" rx="4" fill="var(--grid)"/><path d="M${lw + 10} ${y + 9}h${w - 4}a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-${w - 4}z" fill="${d.c || 'var(--l)'}"/><text class="kuat" x="${lw + 18 + X(mx)}" y="${y + 22}">${F(d.v)}</text><rect x="0" y="${rh * i}" width="${W}" height="${rh}" fill="transparent" tabindex="0" data-tip="${esc(d.n + ': ' + F(d.v) + (d.ket ? ' · ' + d.ket : ''))}"/>` }).join('')}</svg>`;
}

/* ---------- unduhan ---------- */
async function simpanBerkas(blob, nama) {
  if (SBX) { try { const d = await claude.use('downloads'); if (d) { await d.save({ filename: nama, data: blob }); return } } catch (e) { return } dialog('Unduhan', '<p>Unduhan tidak tersedia di pratinjau ini. Setelah aplikasi dipasang di domain sendiri, tombol ini langsung mengunduh berkas.</p>', 'Mengerti', null, false); return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const unduhCSV = (rows, nama) => simpanBerkas(new Blob(['\ufeff' + rows.map(r => r.map(c => { let v = String(c ?? ''); if (/^[=+\-@]/.test(v) && isNaN(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"' }).join(',')).join('\n')], { type: 'text/csv' }), nama);
const CRCT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 } return t })();
function zipSimpan(files) {
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0; const u16 = v => [v & 255, (v >>> 8) & 255], u32 = v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
  for (const [name, txt] of files) { const nm = enc.encode(name), d = enc.encode(txt); let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = CRCT[(c ^ d[i]) & 255] ^ (c >>> 8); c = (c ^ 0xFFFFFFFF) >>> 0;
    const head = [...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(d.length), ...u32(d.length), ...u16(nm.length), ...u16(0)];
    parts.push(new Uint8Array([0x50, 0x4b, 3, 4, ...head]), nm, d); cen.push(new Uint8Array([0x50, 0x4b, 1, 2, ...u16(20), ...head, ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), nm); off += 30 + nm.length + d.length }
  const cl = cen.reduce((a, x) => a + x.length, 0);
  return new Blob([...parts, ...cen, new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(files.length), ...u16(files.length), ...u32(cl), ...u32(off), 0, 0])], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
function unduhXLSX(sheets, nama) {
  const x = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''), col = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26) } return s }, X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', NS = 'http://schemas.openxmlformats.org/', S = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const lembar = rows => { const w = []; rows.forEach(r => r.forEach((v, i) => { w[i] = Math.min(50, Math.max(w[i] || 8, String(v ?? '').length + 2)) })); return `${X}<worksheet xmlns="${NS}spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${w.map((v, i) => `<col min="${i + 1}" max="${i + 1}" width="${v}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((r, ri) => `<row r="${ri + 1}">${r.map((v, ci) => { const f = col(ci) + (ri + 1), st = ri === 0 ? ' s="1"' : ''; return typeof v === 'number' && isFinite(v) ? `<c r="${f}"${st}><v>${v}</v></c>` : `<c r="${f}" t="inlineStr"${st}><is><t xml:space="preserve">${x(v)}</t></is></c>` }).join('')}</row>`).join('')}</sheetData></worksheet>` };
  simpanBerkas(zipSimpan([
    ['[Content_Types].xml', `${X}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${S}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${S}styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${S}worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${X}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${X}<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${x(s.name).slice(0, 31)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="${NS}package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${NS}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${X}<styleSheet xmlns="${NS}spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1B45B4"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`]
  ].concat(sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, lembar(s.rows)]))), nama);
}
function cetakPDF(judul, sub, bag) {
  if (SBX) { dialog('Cetak PDF', '<p>Jendela cetak tidak tersedia di pratinjau. Setelah aplikasi dipasang di domain sendiri, tombol ini membuka jendela cetak untuk disimpan sebagai PDF.</p>', 'Mengerti', null, false); return }
  let el = $('#cetak'); if (!el) { el = document.createElement('div'); el.id = 'cetak'; document.body.appendChild(el) }
  el.innerHTML = `<h1>${esc(judul)}</h1><p>${esc(sub)} · dicetak ${esc(tglJam(Date.now()))}</p>` + bag.map(s => `<h2>${esc(s.h)}</h2><table><thead><tr>${s.rows[0].map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${s.rows.slice(1).map(r => `<tr>${r.map(c => `<td>${esc(typeof c === 'number' ? num(c) : c)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${s.rows[0].length}">Belum ada data</td></tr>`}</tbody></table>`).join('') + '<p>Latihan IELTS · harana_project</p>';
  const t0 = document.title; document.title = judul; document.body.classList.add('cetak'); const done = () => { document.body.classList.remove('cetak'); document.title = t0; removeEventListener('afterprint', done) }; addEventListener('afterprint', done); setTimeout(() => { print(); setTimeout(done, 1500) }, 60);
}
/* tiga tombol unduh; data = { nama, judul, sub, sheets:[{name,rows}] } */
const tblUnduh = id => `<span class="baris" id="${id}"><button class="btn sm" data-x="csv">CSV</button><button class="btn sm" data-x="xlsx">Excel</button><button class="btn sm" data-x="pdf">PDF</button></span>`;
const ikatUnduh = (id, f) => { const e = $('#' + id); if (e) e.onclick = ev => { const k = ev.target.dataset.x; if (!k) return; const d = f(); if (k === 'csv') unduhCSV(d.sheets[0].rows, d.nama + '.csv'); else if (k === 'xlsx') unduhXLSX(d.sheets, d.nama + '.xlsx'); else cetakPDF(d.judul, d.sub, d.sheets.map(s => ({ h: s.name, rows: s.rows }))) } };

/* ---------- audio: diambil utuh supaya bisa dilompati ke detik mana pun ---------- */
const AUD = {}; async function urlAudio(id) { if (AUD[id]) return AUD[id]; try { const r = await fetch('audio/' + id + '.mp3'); if (!r.ok) throw 0; AUD[id] = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mpeg' })) } catch (e) { AUD[id] = 'audio/' + id + '.mp3' } return AUD[id] }
let suaraKini = null; const hentiSuara = () => { if (suaraKini) { suaraKini.pause(); suaraKini = null } $$('audio').forEach(a => a.pause()) };
async function putarDari(id, dt, sampai) { hentiSuara(); const a = new Audio(await urlAudio(id)); suaraKini = a; a.currentTime = dt || 0; if (sampai) a.ontimeupdate = () => { if (a.currentTime >= sampai) { a.pause(); a.ontimeupdate = null; a.dispatchEvent(new Event('selesai')) } }; a.onended = () => a.dispatchEvent(new Event('selesai')); await a.play(); return a }
