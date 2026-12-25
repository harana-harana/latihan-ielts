/* Merakit urutan akhir: menempelkan pendalaman ke modul lama, memanjangkan naskah dan teks tes,
   memasang gambar, lalu memberi nomor modul sesuai urutan belajar. Harus dimuat paling akhir di antara berkas data. */
{
const cari = id => MODUL.find(m => m.id === id), bagian = id => { for (const m of MODUL) for (const p of m.test.parts) if (m.id === id || p.id === id) return p; for (const u of UJIAN) for (const p of u.listening) if (p.id === id) return p };
const H = 'ABCDEFGHIJKL';
(window.TAMBAH || []).forEach(t => {
  if (t.tambah) { const m = cari(t.tambah); m.steps.push(...t.steps); if (t.audio) m.audio = [...(m.audio || []), ...t.audio]; m.menit += 8 * t.steps.length }
  if (t.selip) { const p = bagian(t.selip), S = []; p.script.forEach((b, i) => { S.push(b); t.baris.forEach(([n, v, s]) => { if (n === i) S.push([v, s]) }) }); p.script = S }
  if (t.luas) { const m = cari(t.luas), p = m.test.parts[0], lama = p.paras.length; p.paras = [...p.paras, ...t.paras];
    p.groups.forEach(g => { (g.qs || []).forEach(q => { const c = t.ganti.find(x => x[0] === q.n); if (c) q.q = c[1] });
      if (/passage has (five|four) paragraphs/i.test(g.instr) && t.instr) g.instr = t.instr;
      if (g.type === 'match' && g.letters === H.slice(0, lama)) g.letters = H.slice(0, p.paras.length); if (Array.isArray(g.letters) && g.letters.length === lama) g.letters = H.slice(0, p.paras.length).split('') });
    p.groups.push(...t.groups); m.test.menit += 6 }
});
const URUT = 'm01 m02 m21 m03 m22 m23 m04 m24 m05 m25 m26 m06 m27 m28 m07 m08 m09 m29 m10 m30 m11 m31 m32 m33 m34 m12 m35 m36 m13 m37 m38 m39 m14 m15 m40 m41 m42 m16 m43 m17 m44 m18 m19 m45 m46 m20'.split(' ');
MODUL.sort((a, b) => URUT.indexOf(a.id) - URUT.indexOf(b.id));
MODUL.forEach((m, i) => m.n = i + 1);
const nomor = Object.fromEntries(MODUL.map(m => [m.id, m.n]));
const isi = s => typeof s !== 'string' ? s : s.replace(/\{\{(#?)(m\d\d)\}\}/g, (_, k, id) => (k ? '' : 'Modul ') + nomor[id]).replace(/\{\{gbr (\w+)\}\}/g, (_, g) => GAMBAR[g] || '');
MODUL.forEach(m => {
  m.steps.forEach(s => { s.h = isi(s.h); s.cek.forEach(q => { q.q = isi(q.q); q.x = isi(q.x); q.o = q.o.map(isi) }) });
  m.test.parts.forEach(p => { p.judul = 'Tes Modul ' + m.n; p.groups.forEach(g => (g.qs || []).forEach(q => { q.x = isi(q.x); if (q.o) q.o = q.o.map(isi) })) });
});
}
