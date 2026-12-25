/* Mesin ujian: dipakai tes modul, simulasi penuh, ulang satu bagian, dan soal ulang */
const XE = $('#exam'); let X = null, xTik = null, xAud = null, xwT = '';
const DUR = { reading: 3600, writing: 3600 }, waktuA = id => (window.WAKTU_AUDIO || {})[id] || { d: 300, q: {} };
const jalanK = () => 'il-jalan-' + SESS.user.username;
const simpanX = () => { if (X && X.jenis !== 'ulang') LS.set(jalanK(), X) };
const seksiKini = () => X.seksi[X.iS], partKini = () => PART[seksiKini().parts[X.iP]].p;

/* ---------- memulai ---------- */
function buatSeksi(u, s) { if (s === 'listening') return { s, parts: u.listening.map(p => p.id), dur: u.listening.reduce((a, p) => a + waktuA(p.id).d, 0) + 120 }; if (s === 'reading') return { s, parts: u.reading.map(p => p.id), dur: DUR.reading }; if (s === 'writing') return { s, parts: [], dur: DUR.writing }; return { s, parts: [], dur: 840 } }
const xDasar = () => ({ id: rid(), iS: 0, iP: 0, n: null, ans: {}, fl: {}, hl: {}, cat: '', teks: {}, pakai: {}, fase: 'intro', ts0: Date.now(), left: 0, bic: { audio: [] } });
async function mulaiUjian(uj, mode) {
  const u = UJ(uj), L = LS.get(jalanK());
  if (L && !(await dialog('Masih ada ujian yang belum selesai', `<p>${esc(L.judul)} belum dikumpulkan. Memulai yang baru akan menghapus jawaban itu.</p>`, 'Mulai yang baru'))) return;
  X = { ...xDasar(), jenis: 'ujian', uj, mode, judul: u.nama + (mode === 'penuh' ? ' · Simulasi penuh' : ' · ' + SK[mode]), seksi: (mode === 'penuh' ? SKK : [mode]).map(s => buatSeksi(u, s)) }; bukaX();
}
function mulaiTes(mod) { const m = MOD(mod), p = m.test.parts[0]; X = { ...xDasar(), jenis: 'tes', mod, judul: 'Tes Modul ' + m.n + ' · ' + m.t, seksi: [{ s: p.skill === 'listening' ? 'listening' : p.skill === 'reading' ? 'reading' : 'umum', parts: m.test.parts.map(p => p.id), dur: p.skill === 'listening' ? waktuA(p.id).d + 60 : m.test.menit * 60 }] }; bukaX() }
function mulaiUlang(items) {
  const only = {}; items.forEach(i => (only[i.pid] = only[i.pid] || []).push(i.no)); const ids = Object.keys(only).sort();
  X = { ...xDasar(), jenis: 'ulang', judul: 'Soal Ulang · ' + items.length + ' soal', only, seksi: [{ s: 'ulang', parts: ids, dur: 0 }], fase: 'jalan' }; bukaX();
}
function lanjutUjian() { X = LS.get(jalanK()); if (!X) return; X.lanjut = X.fase === 'jalan' || X.fase === 'cek'; if (X.lanjut) X.fase0 = X.fase, X.fase = 'intro'; bukaX() }
function bukaX() { hentiSuara(); document.body.classList.add('ujian'); XE.hidden = false; const T = LS.get('il-tampil') || {}; XE.className = (T.k || '') + ' ' + (T.f || ''); if (X.fase === 'jalan') jalankan(); else introX() }
function tutupX() { clearInterval(xTik); xTik = null; if (xAud) { xAud.pause(); xAud = null } Rek.batal(); XE.hidden = true; XE.innerHTML = ''; document.body.classList.remove('ujian'); popTutup(); X = null }

/* ---------- layar pembuka tiap bagian ---------- */
const INTRO = {
  listening: { t: 'Listening', li: ['Ada 4 part dan 40 soal. Setiap rekaman diputar satu kali dan tidak bisa dijeda.', 'Anda diberi waktu membaca soal sebelum tiap bagian rekaman.', 'Setelah rekaman terakhir selesai, ada 2 menit untuk memeriksa jawaban.', 'Pakai headphone. Periksa suaranya dulu di bawah ini.'] },
  reading: { t: 'Academic Reading', li: ['Ada 3 teks dan 40 soal. Waktunya 60 menit, tanpa waktu tambahan.', 'Blok kata di teks untuk menyorot. Geser garis tengah untuk mengatur lebar panel.', 'Tandai soal yang ragu dengan Tinjau, lalu kembali bila sempat.'] },
  writing: { t: 'Academic Writing', li: ['Kerjakan dua tugas dalam 60 menit. Task 2 bernilai dua kali Task 1.', 'Task 1 minimal 150 kata (± 20 menit), Task 2 minimal 250 kata (± 40 menit).', 'Pemeriksa ejaan dimatikan, sama seperti di ruang ujian.'] },
  speaking: { t: 'Speaking', li: ['Wawancara 11–14 menit dalam 3 part. Pertanyaan diucapkan penguji, bukan ditulis.', 'Part 2: 1 menit persiapan dengan kartu topik, lalu bicara sampai 2 menit.', 'Suara Anda direkam agar bisa didengar ulang dan dinilai pembimbing.'] }
};
function introX() {
  xwT = '';
  const S = seksiKini(), I = INTRO[S.s], tes = X.jenis === 'tes', m = tes && MOD(X.mod), dengar = S.s === 'listening';
  XE.innerHTML = kepalaX() + `<div class="xm satu"><div class="xint"><h2>${tes ? esc('Tes Modul ' + m.n) : I.t}</h2>${tes ? `<p><b>${esc(m.t)}</b></p><ul><li>${partNos(PART[S.parts[0]].p).length} soal${dengar ? '' : ', waktu ' + m.test.menit + ' menit'}.</li>${dengar ? '<li>Rekaman diputar satu kali, lalu ada 1 menit untuk memeriksa. Pakai headphone.</li>' : ''}<li>Kunci dan pembahasan muncul setelah dikumpulkan.</li></ul>` : `<ul>${I.li.map(l => `<li>${l}</li>`).join('')}</ul>`}
  ${dengar ? `<div class="xk baris"><button class="xb" id="cekS">▶ Putar contoh suara</button><label class="baris">Volume <input type="range" id="vol" min="0" max="1" step=".05" value="${LS.get('il-vol') ?? 1}"></label></div>` : ''}${S.s === 'speaking' ? `<div class="xk baris"><button class="xb" id="cekM">● Tes mikrofon 4 detik</button><span id="mikS">Belum dites</span></div>` : ''}
  ${X.lanjut ? '<p><b>Melanjutkan ujian yang tersimpan.</b> Jawaban dan sisa waktu Anda dipulihkan.</p>' : X.jenis === 'ujian' && X.mode === 'penuh' && X.iS ? '<p>Di ujian sebenarnya tidak ada jeda antarbagian. Bagian ini dimulai otomatis dalam <b id="oto">60</b> detik.</p>' : ''}
  <div class="baris"><button class="xb p" id="mulaiS">${X.lanjut ? 'Lanjutkan' : 'Mulai'} ${tes ? 'tes' : I.t}</button><button class="xb" id="batalS">${X.iS ? 'Simpan dan keluar' : 'Batal'}</button></div></div></div><div></div>`;
  $('#mulaiS').onclick = () => { clearInterval(xTik); jalankan() };
  $('#batalS').onclick = () => { if (X.iS || X.lanjut) { if (X.fase0) X.fase = X.fase0; simpanX(); tutupX(); ke('ujian') } else { const t = X.jenis === 'tes', id = X.mod; tutupX(); t ? ke('modul', id) : ke('ujian') } };
  if ($('#cekS')) { $('#cekS').onclick = () => { putarDari('m04b', 0, 5).then(a => a.volume = +$('#vol').value).catch(() => dialog('Suara', '<p>Rekaman belum bisa diputar. Periksa sambungan internet, lalu coba lagi.</p>', 'Mengerti', null, false)) }; $('#vol').oninput = e => { LS.set('il-vol', +e.target.value); if (suaraKini) suaraKini.volume = +e.target.value } }
  if ($('#cekM')) $('#cekM').onclick = async () => { const s = $('#mikS'); s.textContent = 'Merekam, silakan bicara…'; try { await Rek.mulai(); setTimeout(async () => { const b = await Rek.selesai(); s.innerHTML = ''; const a = document.createElement('audio'); a.controls = true; a.src = URL.createObjectURL(b); s.append('Berhasil. Dengarkan: ', a) }, 4000) } catch (e) { s.textContent = 'Mikrofon tidak tersedia atau tidak diizinkan. Anda tetap bisa berlatih tanpa rekaman.' } };
  if ($('#oto')) { let k = 60; clearInterval(xTik); xTik = setInterval(() => { k--; const o = $('#oto'); if (o) o.textContent = k; if (k <= 0) { clearInterval(xTik); jalankan() } }, 1000) }
  ikatKepala();
}

/* ---------- kepala layar ujian ---------- */
const kepalaX = () => `<div class="xt"><div class="nm">${esc(SESS.user.nama)}<small>${esc(X.judul)}</small></div><span class="wk" id="xw" role="timer">${xwT}</span><button class="xb" id="xcat">Catatan</button><button class="xb" id="xset">Tampilan</button><button class="xb" id="xout">Keluar</button></div>`;
function ikatKepala() {
  $('#xout').onclick = async () => { if (X.jenis === 'ulang') { if (await dialog('Tinggalkan Soal Ulang?', '<p>Jawaban yang sudah diisi tidak dinilai.</p>', 'Keluar')) { tutupX(); ke('ulang') } return } const L = X.jenis === 'tes' ? 'tes' : 'ujian'; if (await dialog('Keluar dari ' + L + '?', `<p>Jawaban dan sisa waktu disimpan di perangkat ini. Anda bisa melanjutkan dari menu Beranda.</p>`, 'Simpan dan keluar')) { if (xAud && xAud._siap && X.aud) X.aud.t = xAud.currentTime; if (X.fase === 'intro' && X.fase0) X.fase = X.fase0; simpanX(); const m = X.mod, t = X.jenis === 'tes'; tutupX(); t ? ke('modul', m) : ke('ujian') } };
  $('#xset').onclick = () => { const T = LS.get('il-tampil') || {}; dialog('Tampilan layar ujian', `<p><b>Ukuran huruf</b></p><p class="baris">${[['', 'Biasa'], ['f2', 'Besar'], ['f3', 'Sangat besar']].map(([k, n]) => `<button class="btn sm ${(T.f || '') === k ? 'p' : ''}" data-f="${k}">${n}</button>`).join('')}</p><p><b>Warna</b></p><p class="baris">${[['', 'Hitam di atas putih'], ['k-gelap', 'Putih di atas hitam'], ['k-kuning', 'Kuning di atas hitam']].map(([k, n]) => `<button class="btn sm ${(T.k || '') === k ? 'p' : ''}" data-k="${k}">${n}</button>`).join('')}</p>`, 'Selesai', null, false); $('#mP').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.f != null) T.f = b.dataset.f; else T.k = b.dataset.k; LS.set('il-tampil', T); XE.className = (T.k || '') + ' ' + (T.f || ''); $$('#mP button').forEach(x => x.classList.toggle('p', x.dataset.f != null ? x.dataset.f === (T.f || '') : x.dataset.k === (T.k || ''))) } };
  $('#xcat').onclick = () => { const o = $('.cat', XE); if (o) { o.remove(); return } const d = document.createElement('div'); d.className = 'cat'; d.innerHTML = '<b>Catatan</b><textarea aria-label="Catatan" placeholder="Hanya Anda yang melihat catatan ini"></textarea>'; $('.xm', XE).append(d); const t = $('textarea', d); t.value = X.cat; t.oninput = () => { X.cat = t.value }; t.focus() };
}

/* ---------- menjalankan bagian ---------- */
async function jalankan() {
  hentiSuara(); popTutup(); const S = seksiKini(), baru = !X.lanjut; if (S.s === 'speaking') { X.fase = 'jalan'; X.lanjut = false; simpanX(); return bicaraX() }
  if (baru) { X.left = S.dur; X.iP = 0; X.n = null; X.aud = { i: 0, t: 0 } } X.fase = X.fase0 === 'cek' && !baru ? 'cek' : 'jalan'; X.lanjut = false; X.fase0 = null;
  xwT = S.s === 'listening' ? 'Menyiapkan rekaman' : S.s === 'ulang' ? '0:00' : 'Sisa ' + fmt(X.left); gambarX(); let l0 = Date.now(), sv = 0; clearInterval(xTik);
  if (S.s === 'listening' && X.fase !== 'cek') putarPart();
  xTik = setInterval(() => {
    const kini = Date.now(), dt = (kini - l0) / 1000; l0 = kini; X.pakai[S.s] = (X.pakai[S.s] || 0) + dt;
    if (S.s === 'ulang') { $('#xw').textContent = fmt(X.pakai.ulang); return }
    if (S.s === 'listening' && X.fase === 'jalan') { const sisa = S.parts.slice(X.aud.i + 1).reduce((a, p) => a + waktuA(p).d, 0) + Math.max(0, waktuA(S.parts[X.aud.i]).d - (xAud && xAud._siap ? xAud.currentTime : X.aud.t)); X.left = sisa + (X.jenis === 'tes' ? 60 : 120); if (xAud && xAud._siap) X.aud.t = xAud.currentTime; $('#xw').textContent = (S.parts.length > 1 ? 'Part ' + (X.aud.i + 1) + ' diputar · ' : 'Rekaman diputar · ') + fmt(sisa) }
    else { X.left -= dt; const w = $('#xw'); w.textContent = (S.s === 'listening' ? 'Periksa jawaban · ' : 'Sisa ') + fmt(X.left); w.classList.toggle('dkt', X.left <= 300) }
    xwT = $('#xw').textContent; if (++sv % 10 === 0) simpanX();
    if (X.left <= 0) { clearInterval(xTik); $('#modal').classList.remove('show'); selesaiSeksi(true) }
  }, 500);
}
async function putarPart() {
  const S = seksiKini(), id = S.parts[X.aud.i]; if (!xAud) xAud = new Audio(); const a = xAud, dari = X.aud.t; a._siap = false; a.volume = LS.get('il-vol') ?? 1; a.src = await urlAudio(id); if (!X || xAud !== a) return; if (dari > 1) a.currentTime = dari;
  if (S.parts[X.aud.i + 1]) urlAudio(S.parts[X.aud.i + 1]);
  a.onended = () => { if (!X) return; X.aud.t = 0; if (X.aud.i < S.parts.length - 1) { X.aud.i++; X.iP = X.aud.i; X.n = null; gambarX(); putarPart() } else { X.fase = 'cek'; X.left = X.jenis === 'tes' ? 60 : 120; xAud = null } };
  a.onpause = () => { if (X && xAud === a && !a.ended && X.fase === 'jalan') setTimeout(() => { if (X && xAud === a && a.paused && !a.ended) a.play().catch(() => mintaPutar()) }, 400) };
  a.onerror = () => { if (X) mintaPutar('Rekaman gagal dimuat. Periksa sambungan internet, lalu coba lagi.') };
  try { await a.play(); a._siap = true } catch (e) { mintaPutar() }
}
function mintaPutar(p) { dialog('Putar rekaman', `<p>${p || 'Peramban menahan suara. Tekan tombol di bawah untuk melanjutkan rekaman.'}</p>`, 'Putar rekaman', () => { if (p) delete AUD[seksiKini().parts[X.aud.i]]; putarPart() }, false) }

/* ---------- soal → HTML ---------- */
const aktif = (pid, n) => !X || !X.only || !X.only[pid] || X.only[pid].includes(n);
function rentang(ns) { return ns.length > 1 ? 'Questions ' + ns[0] + '–' + ns[ns.length - 1] : 'Question ' + ns[0] }
function grupHTML(p, g, ans, o = {}) {
  const pid = p.id, ns = nosOf(g), dis = n => (o.kunci || !(o.semua || aktif(pid, n))) ? 'disabled' : '';
  const v = n => X && X.only && !o.kunci && !aktif(pid, +n) ? (g.type === 'gap' ? g.key[n].a[0] : g.type === 'match' ? g.qs.find(q => q.n === +n).a : ans[n]) : ans[n];   // soal yang tidak diulang: tampilkan kuncinya sebagai konteks
  const isian = n => `<span class="isikan qs" data-n="${n}"><input data-p="${pid}" data-g="${n}" value="${esc(v(n) || '')}" placeholder="${n}" aria-label="Jawaban nomor ${n}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${dis(n)}></span>`;
  const pilihan = (n, keys) => `<select data-p="${pid}" data-s="${n}" aria-label="Jawaban nomor ${n}" ${dis(n)}><option value="">${n}</option>${keys.map(k => `<option ${v(n) === k ? 'selected' : ''}>${k}</option>`).join('')}</select>`;
  let h = `<section class="grp"><h4><span class="rg">${rentang(ns)}</span></h4><p class="ins">${esc(g.instr)}</p>`;
  if (g.fig) h += GAMBAR[g.fig];
  if (g.type === 'gap') h += `<div class="kotak">${g.html.replace(/\[\[(\d+)\]\]/g, (_, n) => isian(+n))}</div>`;
  else if (g.type === 'mc') h += g.qs.map(q => `<div class="qs ${dis(q.n) && !o.kunci ? 'kunci' : ''}" data-n="${q.n}"><p class="tq"><span class="qno">${q.n}</span><span>${q.q}</span></p><div class="op">${q.o.map((t, i) => `<label><input type="radio" name="${pid}-${q.n}" data-p="${pid}" data-r="${q.n}" value="${i}" ${v(q.n) === i ? 'checked' : ''} ${dis(q.n)}><span class="hr">${'ABCDE'[i]}</span><span>${t}</span></label>`).join('')}</div></div>`).join('');
  else if (g.type === 'tf') h += g.qs.map(q => `<div class="qs ${dis(q.n) && !o.kunci ? 'kunci' : ''}" data-n="${q.n}"><p class="tq"><span class="qno">${q.n}</span><span>${q.q}</span></p><div class="op">${g.v.map(t => `<label><input type="radio" name="${pid}-${q.n}" data-p="${pid}" data-t="${q.n}" value="${t}" ${v(q.n) === t ? 'checked' : ''} ${dis(q.n)}><span>${t}</span></label>`).join('')}</div></div>`).join('');
  else if (g.type === 'multi') { const n = g.ns[0], s = v(n) || [], d = g.ns.some(x => o.semua || aktif(pid, x)) && !o.kunci ? '' : 'disabled'; h += `<div class="qs" data-n="${n}"><p class="tq"><span class="qno">${g.ns.join('–')}</span><span>${g.q}</span></p><div class="op">${g.o.map((t, i) => `<label><input type="checkbox" data-p="${pid}" data-m="${n}" data-mx="${g.ns.length}" value="${i}" ${s.includes(i) ? 'checked' : ''} ${d}><span class="hr">${'ABCDE'[i]}</span><span>${t}</span></label>`).join('')}</div></div>` }
  else if (g.type === 'match') {
    const keys = g.opts ? Object.keys(g.opts) : g.letters.split(''), seret = !o.kunci && !!g.opts, dipakai = new Set(g.qs.map(q => v(q.n)));
    const kotak = g.opts ? `<div class="box2"><b class="jd">${esc(g.title || 'Options')}</b><ol>${keys.map(k => `<li class="${seret ? 'drg' : ''} ${dipakai.has(k) ? 'pk' : ''}" ${seret ? 'draggable="true"' : ''} data-k="${k}"><b>${k}</b><span>${g.opts[k]}</span></li>`).join('')}</ol></div>` : '';
    if (g.inline) h += `<div class="kotak">${g.inline.replace(/\[\[(\d+)\]\]/g, (_, n) => `<span class="jd2 qs" style="display:inline-flex;margin:0" data-n="${n}">${pilihan(+n, keys)}</span>`)}</div>` + kotak;
    else { const it = g.qs.map(q => g.flow ? `<p class="jd2 qs" data-n="${q.n}"><span>${q.q.replace('@@', pilihan(q.n, keys))}</span></p>` : `<div class="jd2 qs" data-n="${q.n}"><span class="qno">${q.n}</span><span class="kt">${q.q}</span>${pilihan(q.n, keys)}</div>`).join(''); h += (g.before || g.opts ? kotak : '') + (g.flow ? `<div class="kotak alir">${it}</div>` : it) }
  }
  return h + '</section>';
}
const teksHTML = p => `<h3>${esc(p.t)}</h3>` + p.paras.map((t, i) => `<p>${p.label ? `<span class="lb">${'ABCDEFGHIJ'[i]}</span>` : ''}${t}</p>`).join('');

/* ---------- menggambar layar ---------- */
function gambarX() {
  const S = seksiKini(); popTutup();
  if (S.s === 'writing') return gambarTulis();
  const pid = S.parts[X.iP], p = PART[pid].p, ans = X.ans[pid] = X.ans[pid] || {}, baca = !!p.paras, ns = partNos(p).filter(n => aktif(pid, n)); if (X.n == null || !ns.includes(X.n)) X.n = ns[0];
  const kepala = X.jenis === 'ulang' ? `<div class="xk"><b>${esc(PART[pid].label)}</b>Nomor yang diulang: ${ns.join(', ')}. ${p.script ? 'Rekaman boleh diputar berulang.' : ''} Soal lain dikunci.${p.script ? '<div style="margin-top:8px"><audio controls id="uaud" style="width:100%"></audio></div>' : ''}</div>` : X.jenis === 'ujian' ? `<div class="xk"><b>${esc(p.judul)}</b>${baca ? 'You should spend about 20 minutes on ' + rentang(ns) + ', which are based on the reading passage.' : 'Listen and answer ' + rentang(ns).toLowerCase() + '.'}</div>` : '';
  const soal = kepala + p.groups.filter(g => nosOf(g).some(n => aktif(pid, n))).map(g => grupHTML(p, g, ans)).join('');
  XE.innerHTML = kepalaX() + (baca ? `<div class="xm"><div class="xs ${X.hp || 'a'}" style="--kiri:${LS.get('il-kiri') || 50}%"><div class="pn txt hlable" data-hl="${pid}">${X.hl[pid] || teksHTML(p)}</div><div class="geser" role="separator" aria-label="Atur lebar panel"></div><div class="pn">${soal}</div></div></div>` : `<div class="xm satu"><div class="xi">${soal}</div></div>`) + kakiX();
  ikatKepala(); ikatKaki(); if ($('#uaud')) urlAudio(pid).then(u => { const a = $('#uaud'); if (a) a.src = u });
  if (baca) { const g = $('.geser', XE), xs = $('.xs', XE); g.onpointerdown = e => { g.setPointerCapture(e.pointerId); g.onpointermove = m => { const r = xs.getBoundingClientRect(), k = Math.min(75, Math.max(25, (m.clientX - r.left) / r.width * 100)); xs.style.setProperty('--kiri', k + '%'); LS.set('il-kiri', k) } }; g.onpointerup = () => g.onpointermove = null }
  $$('.kunci input,.kunci select', XE).forEach(e => e.disabled = true);
}
function kakiX() {
  const S = seksiKini(), tulis = S.s === 'writing', akhir = X.iS === X.seksi.length - 1;
  const bag = tulis ? UJ(X.uj).writing.map((w, i) => `<div class="pt"><button class="pj" data-pt="${i}" ${X.iP === i ? 'aria-current="true" style="text-decoration:underline"' : ''}>Task ${w.no}</button><small id="kt${i}">${NOKATA(X.teks[w.id])} kata</small></div>`).join('') : S.parts.map((id, i) => { const p = PART[id].p, ns = partNos(p).filter(n => aktif(id, n)), isi = ns.filter(n => terisi(id, n)).length; return `<div class="pt ${X.iP === i ? 'kini' : ''}"><button class="pj" data-pt="${i}">${S.parts.length > 1 ? (X.jenis === 'ulang' ? 'Kelompok ' : p.paras ? 'Passage ' : 'Part ') + (i + 1) : 'Soal'}</button>${X.iP === i ? `<span class="ns">${ns.map(n => `<button data-no="${n}" class="${kelasNo(id, n)}">${n}</button>`).join('')}</span>` : `<small>${isi}/${ns.length}</small>`}</div>` }).join('');
  return `<div class="xf"><button class="xb hanyaHp" id="xhp">${X.hp === 'b' ? 'Lihat teks' : 'Lihat soal'}</button><div class="pts">${bag}</div>${tulis ? '' : `<label class="baris" style="gap:6px"><input type="checkbox" id="xfl" style="width:20px;height:20px" ${X.fl[S.parts[X.iP] + '|' + X.n] ? 'checked' : ''}>Tinjau</label><button class="xb" id="xsb" aria-label="Soal sebelumnya">◀</button><button class="xb" id="xsd" aria-label="Soal berikutnya">▶</button>`}<button class="xb p" id="xkum">${X.jenis === 'ujian' && !akhir ? 'Akhiri bagian ini' : 'Kumpulkan'}</button></div>`;
}
const terisi = (pid, n) => { const g = PART[pid].p.groups.find(g => nosOf(g).includes(n)), a = X.ans[pid] || {}; if (!g) return false; if (g.type === 'multi') return (a[g.ns[0]] || []).length > g.ns.indexOf(n); return !kosong(a[n]) };
const kelasNo = (id, n) => (terisi(id, n) ? 'dn ' : '') + (X.n === n ? 'cr ' : '') + (X.fl[id + '|' + n] ? 'fl' : '');
function segarKaki() { const S = seksiKini(); if (S.s === 'writing') return; const id = S.parts[X.iP]; $$('.ns button', XE).forEach(b => b.className = kelasNo(id, +b.dataset.no)); const f = $('#xfl'); if (f) f.checked = !!X.fl[id + '|' + X.n] }
function keSoal(n) { X.n = n; const g = partKini().groups.find(g => g.type === 'multi' && g.ns.includes(n)), e = $(`.qs[data-n="${g ? g.ns[0] : n}"]`, XE); if (X.hp !== 'b' && partKini().paras && innerWidth <= 760) { X.hp = 'b'; const xs = $('.xs', XE); xs.classList.replace('a', 'b'); $('#xhp').textContent = 'Lihat teks' } if (e) { e.scrollIntoView({ block: 'center' }); const i = $('input,select', e); if (i) i.focus({ preventScroll: true }) } segarKaki() }
function ikatKaki() {
  $$('[data-pt]', XE).forEach(b => b.onclick = () => { X.iP = +b.dataset.pt; X.n = null; gambarX() });
  $$('.ns button', XE).forEach(b => b.onclick = () => keSoal(+b.dataset.no));
  const S = seksiKini(), geser = d => { const id = S.parts[X.iP], ns = partNos(partKini()).filter(n => aktif(id, n)), i = ns.indexOf(X.n) + d; if (i >= 0 && i < ns.length) keSoal(ns[i]); else if (S.parts[X.iP + d]) { X.iP += d; X.n = null; gambarX(); if (d < 0) { const m = partNos(partKini()).filter(n => aktif(S.parts[X.iP], n)); keSoal(m[m.length - 1]) } } };
  if ($('#xsb')) { $('#xsb').onclick = () => geser(-1); $('#xsd').onclick = () => geser(1); $('#xfl').onchange = e => { const k = S.parts[X.iP] + '|' + X.n; if (e.target.checked) X.fl[k] = 1; else delete X.fl[k]; segarKaki() } }
  $('#xhp').hidden = !(S.s !== 'writing' ? partKini().paras : true); $('#xhp').textContent = X.hp === 'b' ? (S.s === 'writing' ? 'Lihat soal' : 'Lihat teks') : (S.s === 'writing' ? 'Tulis jawaban' : 'Lihat soal');
  $('#xhp').onclick = () => { X.hp = X.hp === 'b' ? 'a' : 'b'; gambarX() };
  $('#xkum').onclick = async () => {
    let p = ''; if (S.s === 'writing') { const w = UJ(X.uj).writing; p = `<p>Task 1: ${NOKATA(X.teks[w[0].id])} kata (minimal 150). Task 2: ${NOKATA(X.teks[w[1].id])} kata (minimal 250).</p>` } else { const ks = S.parts.reduce((a, id) => a + partNos(PART[id].p).filter(n => aktif(id, n) && !terisi(id, n)).length, 0), fl = Object.keys(X.fl).filter(k => S.parts.includes(k.split('|')[0])).length; p = `<p>${ks ? `Masih ada <b>${ks} soal kosong</b>. Jawaban salah tidak mengurangi nilai, jadi lebih baik ditebak.` : 'Semua soal sudah terisi.'}${fl ? ` ${fl} soal ditandai untuk ditinjau.` : ''}</p>` }
    if (S.s === 'listening' && X.fase === 'jalan') p += '<p>Rekaman masih diputar. Kalau diakhiri sekarang, sisanya tidak terdengar.</p>';
    if (await dialog(X.jenis === 'ujian' && X.iS < X.seksi.length - 1 ? 'Akhiri ' + SK[S.s] + '?' : 'Kumpulkan jawaban?', p + '<p>Setelah ini jawaban bagian ini tidak bisa diubah.</p>', 'Ya, akhiri')) selesaiSeksi(false) };
}
/* perubahan jawaban */
XE.addEventListener('input', e => { const t = e.target, d = t.dataset; if (!X || !d) return; if (d.g) X.ans[d.p][d.g] = t.value; else if (d.w) { X.teks[d.w] = t.value; const n = NOKATA(t.value); $('#kata').textContent = n + ' kata'; $('#kt' + X.iP).textContent = n + ' kata'; return } else return; X.n = +d.g; segarKaki() });
XE.addEventListener('change', e => { const t = e.target, d = t.dataset; if (!X || !d || !d.p) return; const a = X.ans[d.p];
  if (d.r) { a[d.r] = +t.value; X.n = +d.r } else if (d.t) { a[d.t] = t.value; X.n = +d.t } else if (d.s) { a[d.s] = t.value; X.n = +d.s; tandaiPakai(t) } else if (d.m) { let s = (a[d.m] || []).slice(); const i = +t.value; if (t.checked) { s.push(i); if (s.length > +d.mx) { const b = s.shift(); const o = $(`input[data-m="${d.m}"][data-p="${d.p}"][value="${b}"]`, XE); if (o) o.checked = false } } else s = s.filter(x => x !== i); a[d.m] = s; X.n = +d.m } segarKaki(); simpanX() });
XE.addEventListener('focusin', e => { const q = e.target.closest && e.target.closest('.qs'); if (q && X && X.fase !== 'intro' && seksiKini().parts.length) { X.n = +q.dataset.n; segarKaki() } });
function tandaiPakai(sel) { const g = sel.closest('.grp'), v = new Set($$('select', g).map(s => s.value)); $$('.box2 li', g).forEach(l => l.classList.toggle('pk', v.has(l.dataset.k))) }
/* seret pilihan ke kotak jawaban */
XE.addEventListener('dragstart', e => { const l = e.target.closest('.drg'); if (l) e.dataTransfer.setData('text/plain', l.dataset.k) });
XE.addEventListener('dragover', e => { const j = e.target.closest('.jd2'); $$('.jd2.drop', XE).forEach(x => x !== j && x.classList.remove('drop')); if (j) { e.preventDefault(); j.classList.add('drop') } });
XE.addEventListener('drop', e => { const j = e.target.closest('.jd2'); if (!j) return; e.preventDefault(); j.classList.remove('drop'); const s = $('select', j), k = e.dataTransfer.getData('text/plain'); if (s && !s.disabled && [...s.options].some(o => o.value === k)) { s.value = k; s.dispatchEvent(new Event('change', { bubbles: true })) } });
/* sorotan pada teks bacaan */
function popTutup() { const p = $('.pop'); if (p) p.remove() }
function popBuka(x, y, btn) { popTutup(); const d = document.createElement('div'); d.className = 'pop'; btn.forEach(([t, f]) => { const b = document.createElement('button'); b.textContent = t; b.onpointerdown = e => { e.preventDefault(); f(); popTutup() }; d.append(b) }); document.body.append(d); d.style.left = Math.max(6, Math.min(innerWidth - d.offsetWidth - 6, x - d.offsetWidth / 2)) + 'px'; d.style.top = Math.max(6, y - d.offsetHeight - 10) + 'px' }
function simpanHl(c) { X.hl[c.dataset.hl] = c.innerHTML; simpanX() }
document.addEventListener('pointerup', e => { if (!X || e.target.closest && e.target.closest('.pop')) return; setTimeout(() => { const s = getSelection(), c = e.target.closest && e.target.closest('.hlable'); if (!c) { popTutup(); return }
  if (s.isCollapsed) { const m = e.target.closest('mark.hl'); if (m) { const r = m.getBoundingClientRect(); popBuka(r.left + r.width / 2, r.top, [['Hapus sorotan', () => { m.replaceWith(...m.childNodes); c.normalize(); simpanHl(c) }]]) } else popTutup(); return }
  const R = s.getRangeAt(0); if (!c.contains(R.commonAncestorContainer)) return; const b = R.getBoundingClientRect(), kt = s.toString();
  popBuka(b.left + b.width / 2, b.top, [['Sorot', () => { const W = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), L = []; while (W.nextNode()) if (R.intersectsNode(W.currentNode)) L.push(W.currentNode); L.forEach(n => { const a = n === R.startContainer ? R.startOffset : 0, z = n === R.endContainer ? R.endOffset : n.length; if (z <= a || !n.data.slice(a, z).trim() || n.parentNode.closest('mark.hl')) return; const t = n.splitText(a); t.splitText(z - a); const m = document.createElement('mark'); m.className = 'hl'; t.replaceWith(m); m.append(t) }); s.removeAllRanges(); simpanHl(c) }], ['Ke catatan', () => { X.cat += (X.cat ? '\n' : '') + '- ' + kt.trim(); s.removeAllRanges(); const o = $('.cat textarea', XE); if (o) o.value = X.cat; else $('#xcat').click() }]]) }, 10) });

/* ---------- writing ---------- */
function gambarTulis() {
  const w = UJ(X.uj).writing[X.iP];
  XE.innerHTML = kepalaX() + `<div class="xm"><div class="xs ${X.hp || 'a'}"><div class="pn txt"><div class="xk"><b>Writing Task ${w.no}</b>You should spend about ${w.menit} minutes on this task. Write at least ${w.min} words.</div>${w.soal}${w.fig ? GAMBAR[w.fig] : ''}</div><div class="geser"></div><div class="tl"><b>Task ${w.no}</b><textarea data-w="${w.id}" aria-label="Jawaban Task ${w.no}" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off">${esc(X.teks[w.id] || '')}</textarea><span id="kata">${NOKATA(X.teks[w.id])} kata</span></div></div></div>` + kakiX();
  ikatKepala(); ikatKaki();
}

/* ---------- akhir bagian dan penyimpanan ---------- */
async function selesaiSeksi(habis) {
  clearInterval(xTik); if (xAud) { const a = xAud; xAud = null; a.pause() } popTutup(); if (habis) X.habis = true;
  if (X.iS < X.seksi.length - 1) { X.iS++; X.iP = 0; X.n = null; X.fase = 'intro'; X.hp = 'a'; simpanX(); introX(); return }
  const r = { id: X.id, ts: Date.now(), kind: X.jenis === 'ujian' ? 'ujian' : X.jenis, durasi: Math.round(Object.values(X.pakai).reduce((a, b) => a + b, 0)), habis: !!X.habis, det: {}, jwb: {} };
  X.seksi.forEach(S => S.parts.forEach(pid => { const H = nilaiPart(PART[pid].p, X.ans[pid]); r.det[pid] = {}; r.jwb[pid] = X.ans[pid] || {}; for (const n in H) if (!X.only || X.only[pid].includes(+n)) r.det[pid][n] = H[n].ok ? 1 : 0 }));
  const semua = Object.values(r.det).flatMap(Object.values), b = semua.filter(Boolean).length;
  if (X.jenis === 'ujian') { r.uj = X.uj; r.mode = X.mode; r.bag = {}; X.seksi.forEach(S => { const d = Math.round(X.pakai[S.s] || 0); if (S.s === 'listening' || S.s === 'reading') { const raw = S.parts.reduce((a, p) => a + Object.values(r.det[p]).filter(Boolean).length, 0); r.bag[S.s] = { raw, band: bandDari(S.s, raw), dur: d } } else if (S.s === 'writing') { const w = UJ(X.uj).writing; r.bag.writing = { t1: (X.teks[w[0].id] || '').slice(0, 9000), t2: (X.teks[w[1].id] || '').slice(0, 12000), dur: d } } else r.bag.speaking = { audio: X.bic.audio, dur: d } }) }
  else { r.n = semua.length; r.benar = b; r.skor = Math.round(b / semua.length * 1000) / 10; if (X.jenis === 'tes') { r.mod = X.mod; r.ke = tesModul(RES, X.mod).length + 1 } }
  if (X.jenis !== 'ulang') LS.del(jalanK()); tutupX(); const janji = catat(r); if (r.kind === 'ujian') hasilUjian(r); else hasilTes(r);
  const ok = await janji, s = $('#simpanS'), tx = ok ? 'Hasil tersimpan di akun Anda.' : 'Hasil tersimpan sementara di perangkat ini dan dikirim ulang saat terhubung.'; if (s) s.textContent = tx;
  if (r.kind === 'ujian') { Object.defineProperty(r, '_s', { value: tx, configurable: true }); if (ok) otomatisAI(r) }
}

/* ---------- perekam suara ---------- */
const Rek = { m: null, s: null, c: [], ada: () => !!(navigator.mediaDevices && window.MediaRecorder),
  async mulai() { if (!this.ada()) throw new Error('tidak ada'); if (!this.s || !this.s.active) this.s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); const t = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg'].find(x => MediaRecorder.isTypeSupported(x)); this.c = []; this.m = new MediaRecorder(this.s, { ...(t ? { mimeType: t } : {}), audioBitsPerSecond: 24000 }); this.m.ondataavailable = e => e.data.size && this.c.push(e.data); this.m.start(1000) },
  selesai() { return new Promise(r => { if (!this.m || this.m.state === 'inactive') return r(null); this.m.onstop = () => { const b = new Blob(this.c, { type: this.m.mimeType || 'audio/webm' }); r(b) }; this.m.stop() }) },
  lepas() { if (this.s) this.s.getTracks().forEach(t => t.stop()); this.s = null }, batal() { try { if (this.m && this.m.state !== 'inactive') this.m.stop() } catch (e) { } this.lepas() } };
const keB64 = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1]); f.readAsDataURL(b) });
async function kirimRekaman(id, bagian, b) { try { return (await panggil('saveAudio', { rid: id, bagian, mime: b.type, b64: await keB64(b) })).ok } catch (e) { return false } }

/* ---------- speaking: wawancara dengan suara penguji ---------- */
async function bicaraX() {
  const sp = UJ(X.uj).speaking, K = (waktuA(sp.id).clip) || {}, id0 = X.id, S = seksiKini(); let mic = false, tampil = false, lanjut = null, tunggu = null; const t0 = Date.now();
  X.bic = { audio: [] }; try { await Rek.mulai(); await Rek.selesai(); mic = true } catch (e) { }
  const hidup = () => X && X.id === id0;
  const gambar = (o) => { XE.innerHTML = kepalaX() + `<div class="xm satu"><div class="xint"><div class="xk"><b>Speaking ${o.part}</b>${o.ket || ''}</div>${o.kartu ? kartuHTML(sp.p2) : ''}<div class="peng"><div class="lingk ${o.bic ? 'bic' : ''}" aria-hidden="true"><svg viewBox="0 0 60 60" width="66" fill="#fff"><circle cx="30" cy="21" r="12"/><path d="M8 56q2-21 22-21t22 21z"/></svg></div><b id="stt">${o.stt}</b>${o.teks && tampil ? `<p style="font-size:1.1em">${esc(o.teks)}</p>` : ''}<span class="rek ${o.rek && mic ? '' : 'mati'}">${o.rek ? (mic ? 'Merekam' : 'Tanpa rekaman (mikrofon tidak tersedia)') : 'Tidak merekam'}</span><span id="hit" style="font-size:1.6em;font-weight:700;font-variant-numeric:tabular-nums"></span></div>${o.catatan ? `<textarea id="cb" class="isian" style="min-height:120px" placeholder="Catatan persiapan Anda" aria-label="Catatan persiapan">${esc(X.cat)}</textarea>` : ''}<div class="baris" style="justify-content:center;margin-top:14px">${o.tbl ? `<button class="xb p" id="nx">${o.tbl}</button>` : ''}${o.teks ? `<button class="xb" id="tt">${tampil ? 'Sembunyikan' : 'Tampilkan'} teks pertanyaan</button><button class="xb" id="lg">Ulangi pertanyaan</button>` : ''}</div></div></div><div></div>`; ikatKepala(); $('#xw').textContent = 'Speaking · ' + fmt((Date.now() - t0) / 1000); if ($('#cb')) $('#cb').oninput = e => X.cat = e.target.value };
  const ucap = async (k) => { const c = K[k]; if (!c) return; try { const a = await putarDari(sp.id, c[0], c[1]); await new Promise(r => { a.addEventListener('selesai', r, { once: true }); setTimeout(r, (c[1] - c[0] + 3) * 1000) }) } catch (e) { tampil = true } };
  const giliran = (det, o, kunci, teks) => new Promise(r => { let s = 0; const ulang = () => { gambar({ ...o, teks }); ikat(); }; const tik = () => { const h = $('#hit'); if (h) h.textContent = o.mundur ? fmt(det - s) : fmt(s) }; const ikat = () => { const n = $('#nx'); if (n) n.onclick = sel; const t = $('#tt'); if (t) t.onclick = () => { tampil = !tampil; ulang() }; const l = $('#lg'); if (l) l.onclick = () => ucap(kunci); tik() }; const sel = () => { clearInterval(tunggu); hentiSuara(); r(s) }; clearInterval(tunggu); ulang(); tunggu = setInterval(() => { if (!hidup()) { clearInterval(tunggu); return } s++; tik(); $('#xw').textContent = 'Speaking · ' + fmt((Date.now() - t0) / 1000); if (s >= det) sel() }, 1000) });
  const rekam = async () => { if (mic) try { await Rek.mulai() } catch (e) { mic = false } }, stop = async bag => { if (!mic) return; const b = await Rek.selesai(); if (b && b.size > 500 && hidup()) { X.bic.audio.push(bag); kirimRekaman(id0, bag, b) } };
  const tanya = async (k, teks, det, part, ket) => { if (!hidup()) return; gambar({ part, ket, stt: 'Penguji berbicara', bic: 1, rek: 1, teks: tampil ? teks : null }); await ucap(k); if (!hidup()) return; await giliran(det, { part, ket, stt: 'Giliran Anda berbicara', rek: 1, tbl: 'Selesai menjawab' }, k, teks) };
  await rekam(); const k1 = 'Introduction and interview · 4–5 menit';
  await tanya('halo', 'Could you tell me your full name, please?', 12, 'Part 1', k1); if (!hidup()) return; gambar({ part: 'Part 1', ket: k1, stt: 'Penguji berbicara', bic: 1, rek: 1 }); await ucap('mulai1');
  let pakai = 0; const m1 = Date.now(); for (let i = 0; i < sp.p1.length; i++) for (let j = 0; j < sp.p1[i].q.length; j++) { if (!hidup()) return; if ((Date.now() - m1) / 1000 > 300) break; await tanya(`p1-${i}-${j}`, sp.p1[i].q[j], 45, 'Part 1', k1) }
  await stop('Part 1'); if (!hidup()) return; const k2 = 'Long turn · 3–4 menit';
  gambar({ part: 'Part 2', ket: k2, stt: 'Penguji berbicara', bic: 1, kartu: 1 }); await ucap('mulai2'); if (!hidup()) return;
  await giliran(60, { part: 'Part 2', ket: k2, stt: 'Waktu persiapan', kartu: 1, catatan: 1, mundur: 1, tbl: 'Saya siap' }); if (!hidup()) return; await rekam(); gambar({ part: 'Part 2', ket: k2, stt: 'Penguji berbicara', bic: 1, kartu: 1, catatan: 1 }); await ucap('bicara2'); if (!hidup()) return;
  X.dur2 = await giliran(120, { part: 'Part 2', ket: k2, stt: 'Bicaralah 1–2 menit', kartu: 1, catatan: 1, rek: 1, tbl: 'Selesai berbicara' }); if (!hidup()) return; await ucap('stop2');
  for (let i = 0; i < sp.p2.lanjut.length; i++) await tanya('p2-' + i, sp.p2.lanjut[i], 30, 'Part 2', k2); await stop('Part 2'); if (!hidup()) return;
  const k3 = 'Discussion · 4–5 menit'; await rekam(); gambar({ part: 'Part 3', ket: k3, stt: 'Penguji berbicara', bic: 1, rek: 1 }); await ucap('mulai3');
  const m3 = Date.now(); for (let i = 0; i < sp.p3.length; i++) for (let j = 0; j < sp.p3[i].q.length; j++) { if (!hidup()) return; if ((Date.now() - m3) / 1000 > 330) break; await tanya(`p3-${i}-${j}`, sp.p3[i].q[j], 80, 'Part 3', k3) }
  await stop('Part 3'); if (!hidup()) return; gambar({ part: 'Part 3', ket: k3, stt: 'Penguji menutup wawancara', bic: 1 }); await ucap('selesai'); if (!hidup()) return; Rek.lepas(); X.pakai.speaking = (Date.now() - t0) / 1000; selesaiSeksi(false);
}
const kartuHTML = c => `<div class="kartu"><b>${esc(c.kartu)}</b><p style="margin:8px 0 0">You should say:</p><ul>${c.poin.map(p => `<li>${esc(p)}</li>`).join('')}</ul><p style="margin:0">${esc(c.akhir)}</p></div>`;
