import { harfler, kelimeHatalari, ZORLUK, onerilenBoy, tabloKur, cizgi, oturt, secimiBul, kodla, coz, ORNEK, ORNEK_MESAJ, EN_BUYUK, EN_UZUN_MESAJ } from './core.mjs';

const $ = id => document.getElementById(id);
const ANAHTAR = 'yeni-yil-kelimeleri-v1';
const RENK = ['#ffcf3a', '#5fcf7a', '#e8645c', '#6fb7ff', '#c792ff', '#ff9f45', '#4fd6cf', '#ff8fc4'];
const simdi = new Date(), YIL = simdi.getFullYear() + (simdi.getMonth() >= 6 ? 1 : 0); // yılın ikinci yarısında gelecek yıl
const yeniTohum = () => Math.floor(Math.random() * 4294967296);
const buyuk = s => s.toLocaleUpperCase('tr-TR');

let p = { kelimeler: ORNEK, mesaj: ORNEK_MESAJ, boy: onerilenBoy(ORNEK, ORNEK_MESAJ), zorluk: 'orta', tohum: yeniTohum() };
let misafir = false, elleBoy = false, tablo = null, bulunan = [], acik = false, bas = null, son = null, surukle = false, secili = false;

// ---------- Kurma ----------
function kur(yeni) {
  const h = kelimeHatalari(yeni.kelimeler);
  if ([...harfler(yeni.mesaj)].length > EN_UZUN_MESAJ) h.push(`Gizli mesaj en çok ${EN_UZUN_MESAJ} harf olabilir.`);
  let t = null, boy = yeni.boy;
  if (!h.length) {
    t = tabloKur(yeni);
    // Boyu kendim seçtiysem sığana kadar büyüt
    while (!t && !misafir && !elleBoy && boy < EN_BUYUK) t = tabloKur({ ...yeni, boy: ++boy });
    if (!t) h.push('Kelimeler bu tabloya sığmıyor; tabloyu büyüt ya da kelime çıkar.');
  }
  $('hata').hidden = !h.length; $('hata').textContent = h.slice(0, 3).join(' ');
  if (h.length) return false;
  p = { ...yeni, boy }; tablo = t; bulunan = []; acik = false; bas = son = null; surukle = secili = false;
  if (!misafir) { try { localStorage.setItem(ANAHTAR, kodla(p)); } catch { /* saklama kapalı olabilir */ } }
  $('harfler').style.setProperty('--n', boy);
  $('harfler').innerHTML = tablo.tablo.map(x => `<span>${x}</span>`).join('');
  $('cizim').setAttribute('viewBox', `0 0 ${boy} ${boy}`);
  formuDoldur(false); ciz();
  durum('Kelimenin ilk harfinden son harfine sürükle ya da iki ucuna dokun.');
  return true;
}
const durum = s => { $('durum').textContent = s; };

// ---------- Çizim ----------
function ciz() {
  const n = p.boy, m = i => [i % n + 0.5, Math.floor(i / n) + 0.5];
  const dogru = (a, b, ek) => { const [x1, y1] = m(a), [x2, y2] = m(b); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2 + (a === b ? 0.001 : 0)}" ${ek}/>`; };
  $('cizim').innerHTML = bulunan.map((w, i) => dogru(tablo.yer[w][0], tablo.yer[w].at(-1), `stroke="${RENK[i % RENK.length]}"`)).join('')
    + (bas !== null ? dogru(bas, son ?? bas, 'class="secim"') : '');
  const N = p.kelimeler.length, bitti = bulunan.length === N, mesaj = harfler(p.mesaj);
  $('tabloBaslik').textContent = `İlk gördüğün 3 kelime ${YIL} yılın`;
  $('bulunan').textContent = `${bulunan.length} / ${N}`;
  $('yilBaslik').textContent = `${YIL} yılım`;
  $('yilim').innerHTML = [0, 1, 2].map(i => `<div class="${i < bulunan.length ? 'dolu' : ''}"></div>`).join('');
  [...$('yilim').children].forEach((d, i) => { d.textContent = i < bulunan.length ? buyuk(p.kelimeler[bulunan[i]]) : i + 1 + '.'; });
  $('kopyala').disabled = bulunan.length < 3; $('ipucu').disabled = bitti;
  $('goster').textContent = acik ? '🙈 Listeyi gizle' : '👀 Listeyi göster';
  $('liste').innerHTML = '';
  p.kelimeler.forEach((ad, w) => {
    const s = document.createElement('span'), t = bulunan.includes(w);
    s.className = t ? 'tamam' : acik ? '' : 'gizli'; s.textContent = t || acik ? buyuk(ad) : '•'.repeat([...harfler(ad)].length);
    $('liste').append(s);
  });
  const h = $('harfler').children, yak = new Set(bitti && mesaj ? tablo.mesajYeri : []);
  for (let i = 0; i < h.length; i++) h[i].classList.toggle('mesaj', yak.has(i));
  $('yazBaslik').textContent = `İlk gördüğün 3 kelime ${YIL} yılın`;
  $('yazNot').textContent = `Tabloda ${N} kelime saklı · ${ZORLUK[p.zorluk].not}`;
}

// ---------- Seçme ----------
function hucre(e) {
  const k = $('tablo').getBoundingClientRect(), n = p.boy, sin = v => Math.max(0, Math.min(n - 1, v));
  return [sin(Math.floor((e.clientY - k.top) / k.height * n)), sin(Math.floor((e.clientX - k.left) / k.width * n))];
}
function bitir(a, b) {
  bas = son = null; secili = false;
  const w = secimiBul(tablo.yer, a, b);
  if (w < 0) { const c = cizgi(a, b, p.boy); durum(c ? `${c.map(i => tablo.tablo[i]).join('')} saklı kelimelerden değil.` : 'Bu iki harf aynı çizgide değil.'); }
  else if (bulunan.includes(w)) durum(`${buyuk(p.kelimeler[w])} zaten bulunmuştu.`);
  else {
    bulunan.push(w); const ad = buyuk(p.kelimeler[w]), n = bulunan.length;
    durum(n === p.kelimeler.length ? (harfler(p.mesaj) ? `Hepsini buldun! Gizli mesaj: ${buyuk(p.mesaj)}` : 'Hepsini buldun! 🎉')
      : n < 3 ? `${ad}! ${3 - n} kelime daha bul.` : n === 3 ? `${YIL} yılın belli oldu: ${bulunan.map(i => buyuk(p.kelimeler[i])).join(', ')}` : `${ad} de tabloda saklıydı.`);
  }
  ciz();
}
$('tablo').addEventListener('pointerdown', e => {
  if (e.button) return;
  e.preventDefault(); try { $('tablo').setPointerCapture(e.pointerId); } catch { /* bazı aygıtlarda yok */ }
  const [r, c] = hucre(e), i = r * p.boy + c;
  if (secili && i !== bas) { bitir(bas, i); return; } // ikinci uca dokunuldu
  if (secili) { bas = son = null; secili = false; ciz(); return; } // aynı harf: vazgeç
  bas = son = i; surukle = true; ciz();
});
$('tablo').addEventListener('pointermove', e => {
  if (!surukle) return;
  const y = oturt(bas, ...hucre(e), p.boy); if (y !== son) { son = y; ciz(); }
});
$('tablo').addEventListener('pointerup', () => {
  if (!surukle) return; surukle = false;
  if (son !== bas) bitir(bas, son); else { secili = true; durum(`${tablo.tablo[bas]} seçildi; şimdi kelimenin öbür ucuna dokun.`); }
});
$('tablo').addEventListener('pointercancel', () => { surukle = secili = false; bas = son = null; ciz(); });

// ---------- Düğmeler ----------
$('yeni').addEventListener('click', () => { if (misafir) kendimKur(); else kur({ ...p, tohum: yeniTohum() }); });
$('bastan').addEventListener('click', () => { bulunan = []; bas = son = null; surukle = secili = false; ciz(); durum('Baştan başladın.'); });
$('ipucu').addEventListener('click', () => {
  const k = p.kelimeler.map((_, i) => i).filter(i => !bulunan.includes(i)), w = k[Math.floor(Math.random() * k.length)];
  bas = son = tablo.yer[w][0]; secili = true; ciz();
  durum(`${[...harfler(p.kelimeler[w])].length} harfli bir kelime parlayan harften başlıyor. Son harfine dokun.`);
});
$('goster').addEventListener('click', () => { acik = !acik; ciz(); });
$('yazdir').addEventListener('click', () => window.print());
async function panoya(m, tamam) {
  let oldu = true;
  try { await navigator.clipboard.writeText(m); }
  catch { const t = document.createElement('textarea'); t.value = m; document.body.append(t); t.select(); oldu = document.execCommand('copy'); t.remove(); }
  durum(oldu ? tamam : 'Kopyalanamadı; tarayıcı izin vermedi.');
}
$('kopyala').addEventListener('click', () => panoya(`${YIL} yılım: ${bulunan.slice(0, 3).map(i => buyuk(p.kelimeler[i])).join(' · ')}`, 'Yılın kopyalandı.'));
$('baglanti').addEventListener('click', () => panoya(location.href.split('#')[0] + '#k=' + kodla(p), location.protocol === 'file:' ? 'Bağlantı kopyalandı, ama sayfa senin bilgisayarındaki dosya; başkasında açılması için sayfayı internete koyman gerekiyor.' : 'Bağlantı kopyalandı. Açan kişi aynı tabloyu görür.'));

// ---------- Form ----------
function formuDoldur(hepsi) {
  if (hepsi && !misafir) { $('kelimeler').value = p.kelimeler.join('\n'); $('mesaj').value = p.mesaj; }
  $('boy').value = p.boy; $('boyYazi').textContent = `${p.boy} × ${p.boy}`;
  for (const b of $('zorluk').children) { b.classList.toggle('acik', b.dataset.z === p.zorluk); b.setAttribute('aria-pressed', b.dataset.z === p.zorluk); }
  $('kurForm').hidden = misafir; $('kurKapali').hidden = !misafir;
  $('yeni').textContent = misafir ? '✏️ Kendi tablomu kurayım' : '🎲 Yeni tablo';
}
for (const [z, o] of Object.entries(ZORLUK)) { const b = document.createElement('button'); b.className = 'ikinci'; b.dataset.z = z; b.textContent = `${o.ad}: ${o.not}`; b.addEventListener('click', () => kur({ ...formdan(), zorluk: z })); $('zorluk').append(b); }
function formdan() {
  const kelimeler = $('kelimeler').value.split(/[\n,;]+/).map(s => s.trim().replace(/\s+/g, ' ')).filter(Boolean), mesaj = $('mesaj').value.trim();
  return { ...p, kelimeler, mesaj, boy: elleBoy ? p.boy : onerilenBoy(kelimeler, mesaj), tohum: yeniTohum() };
}
$('kelimeler').addEventListener('change', () => kur(formdan()));
$('mesaj').addEventListener('change', () => kur(formdan()));
$('boy').addEventListener('input', () => { $('boyYazi').textContent = `${$('boy').value} × ${$('boy').value}`; });
$('boy').addEventListener('change', () => { const eski = p.boy, onceki = elleBoy; elleBoy = true; if (!kur({ ...formdan(), boy: Number($('boy').value) })) { elleBoy = onceki; $('boy').value = eski; $('boyYazi').textContent = `${eski} × ${eski}`; } });
$('ornek').addEventListener('click', () => { elleBoy = false; kur({ kelimeler: ORNEK, mesaj: ORNEK_MESAJ, boy: onerilenBoy(ORNEK, ORNEK_MESAJ), zorluk: 'orta', tohum: yeniTohum() }); formuDoldur(true); });

// ---------- Açılış ----------
function kendimKur() {
  misafir = false; elleBoy = false; history.replaceState(null, '', location.pathname + location.search);
  let k = null; try { k = coz(localStorage.getItem(ANAHTAR) || ''); } catch { /* saklama kapalı olabilir */ }
  if (!k || !kur(k)) kur({ kelimeler: ORNEK, mesaj: ORNEK_MESAJ, boy: onerilenBoy(ORNEK, ORNEK_MESAJ), zorluk: 'orta', tohum: yeniTohum() });
  formuDoldur(true);
}
function ac() {
  const m = location.hash.match(/^#k=(.+)$/), g = m && coz(m[1]);
  if (g) { misafir = true; if (kur(g)) return; }
  kendimKur();
  if (m) durum('Bu bağlantı bozuk; kendi tablonu gösteriyorum.');
}
$('kendim').addEventListener('click', kendimKur);
window.addEventListener('hashchange', ac);
ac();
