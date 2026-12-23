import assert from 'node:assert/strict';
import { harfler, rastgele, kelimeHatalari, ZORLUK, yerler, onerilenBoy, tabloKur, cizgi, oturt, secimiBul, kodla, coz, ORNEK, ORNEK_MESAJ, EN_BUYUK } from './core.mjs';

let sayac = 0;
const kontrol = (ad, fn) => { try { fn(); sayac++; } catch (e) { console.error('✗ ' + ad); throw e; } };
const r = rastgele(2027), tam = (a, b) => a + Math.floor(r() * (b - a + 1));
const HAVUZ = [...ORNEK, 'para', 'gezi', 'kitap', 'deniz', 'umut', 'sabır', 'kedi', 'bahçe', 'spor', 'iyilik', 'ışık', 'özgürlük', 'gülmek', 'yıldız', 'çalışmak', 'kapak', 'ütü', 'aile', 'bisiklet', 'günaydın'];
function rastListe() {
  for (;;) { const n = tam(3, 20), l = [...HAVUZ].sort(() => r() - 0.5).slice(0, n); if (!kelimeHatalari(l).length) return l; }
}
// Bağımsız sayım: tablonun bütün satır, sütun ve çaprazlarını yazıya döküp içinde arar
function say(tablo, boy, kelime) {
  const cizgiler = new Map(), ekle = (ad, h) => cizgiler.set(ad, (cizgiler.get(ad) || '') + h);
  for (let y = 0; y < boy; y++) for (let x = 0; x < boy; x++) { const h = tablo[y * boy + x]; ekle('s' + y, h); ekle('d' + x, h); ekle('c' + (y - x), h); ekle('t' + (y + x), h); }
  const tersi = [...kelime].reverse().join('');
  let n = 0;
  for (const c of cizgiler.values()) for (const k of new Set([kelime, tersi])) for (let i = c.indexOf(k); i >= 0; i = c.indexOf(k, i + 1)) n++;
  return n;
}

kontrol('Türkçe harfler: i → İ, ı → I, boşluk ve işaret atılıyor', () => {
  assert.equal(harfler('yeni ev'), 'YENİEV'); assert.equal(harfler('ışık'), 'IŞIK');
  assert.equal(harfler("İyi ki, doğdun! 2027"), 'İYİKİDOĞDUN');
});

kontrol('kelime listesi hataları', () => {
  assert.deepEqual(kelimeHatalari(ORNEK), []);
  assert.match(kelimeHatalari(['aşk', 'huzur'])[0], /En az 3/);
  assert.match(kelimeHatalari(['ev', 'huzur', 'neşe'])[0], /çok kısa/);
  assert.match(kelimeHatalari(['muvaffakiyetsizleş', 'huzur', 'neşe'])[0], /çok uzun/);
  assert.match(kelimeHatalari(['aşk', 'AŞK', 'neşe']).join(), /iki kez/);
  assert.match(kelimeHatalari(['aşk', 'aşkım', 'neşe'])[0], /içinde/);
});

kontrol('tersten geçen kelime de yakalanıyor', () => {
  assert.match(kelimeHatalari(['kar', 'raket', 'neşe'])[0], /"kar" kelimesi "raket" içinde/); // KAR ↔ RAK
  assert.match(kelimeHatalari(['tak', 'katman', 'neşe'])[0], /içinde/);
  assert.deepEqual(kelimeHatalari(['kar', 'rapor', 'neşe']), []);
});

kontrol('300 rastgele tablo: her kelime tam bir kez, doğru yerde ve izin verilen yönde', () => {
  for (let i = 0; i < 300; i++) {
    const kelimeler = rastListe(), zorluk = ['kolay', 'orta', 'zor'][i % 3], mesaj = i % 2 ? ORNEK_MESAJ : '';
    let boy = onerilenBoy(kelimeler, mesaj), t = null;
    while (!t && boy <= EN_BUYUK) { t = tabloKur({ kelimeler, mesaj, boy, zorluk, tohum: i }); if (!t) boy++; }
    assert.ok(t, kelimeler.join());
    assert.equal(t.tablo.length, boy * boy); assert.ok(t.tablo.every(h => /^\p{Lu}$/u.test(h)));
    kelimeler.forEach((ad, w) => {
      const k = harfler(ad), y = t.yer[w];
      assert.equal(y.map(p => t.tablo[p]).join(''), k);
      assert.equal(say(t.tablo, boy, k), 1, `${k} birden çok`);
      assert.equal(yerler(t.tablo, boy, k).length, 1);
      const dr = Math.floor(y[1] / boy) - Math.floor(y[0] / boy), dc = y[1] % boy - y[0] % boy;
      assert.ok(ZORLUK[zorluk].yon.some(([a, b]) => a === dr && b === dc));
      assert.deepEqual(cizgi(y[0], y.at(-1), boy), y);
      assert.equal(secimiBul(t.yer, y[0], y.at(-1)), w); assert.equal(secimiBul(t.yer, y.at(-1), y[0]), w);
    });
    // Mesaj: kelimelerin dışındaki hücrelerde, okuma sırasıyla; düz bir satırda okunmuyor
    const dolu = new Set(t.yer.flat()), m = harfler(mesaj);
    assert.equal(t.mesajYeri.map(q => t.tablo[q]).join(''), m);
    assert.ok(t.mesajYeri.every((q, j) => !dolu.has(q) && (!j || q > t.mesajYeri[j - 1])));
    if (m) assert.equal(say(t.tablo, boy, m), 0);
  }
});

kontrol('aynı tohum aynı tablo, başka tohum başka tablo', () => {
  const a = { kelimeler: ORNEK, mesaj: ORNEK_MESAJ, boy: 13, zorluk: 'zor', tohum: 7 };
  assert.deepEqual(tabloKur(a), tabloKur(a));
  assert.notDeepEqual(tabloKur(a).tablo, tabloKur({ ...a, tohum: 8 }).tablo);
});

kontrol('sığmayan liste null dönüyor', () => {
  assert.equal(tabloKur({ kelimeler: ORNEK, boy: 7, zorluk: 'kolay', tohum: 1 }), null);
  assert.equal(tabloKur({ kelimeler: ['bisiklet', 'aşk', 'neşe'], boy: 6, zorluk: 'zor', tohum: 1 }), null);
});

kontrol('çizgi ve parmağı yöne oturtma', () => {
  assert.deepEqual(cizgi(0, 3, 5), [0, 1, 2, 3]); assert.deepEqual(cizgi(24, 0, 5), [24, 18, 12, 6, 0]);
  assert.equal(cizgi(0, 7, 5), null); assert.deepEqual(cizgi(6, 6, 5), [6]);
  assert.equal(oturt(0, 0, 3, 5), 3); assert.equal(oturt(0, 1, 4, 5), 4); assert.equal(oturt(0, 3, 4, 5), 24);
  for (let i = 0; i < 2000; i++) { const b = tam(5, 20), a = tam(0, b * b - 1), s = oturt(a, tam(0, b - 1), tam(0, b - 1), b); assert.ok(s >= 0 && s < b * b && cizgi(a, s, b)); }
});

kontrol('bağlantı kodu gidip geliyor; bozuk kod reddediliyor', () => {
  for (let i = 0; i < 200; i++) {
    const a = { kelimeler: rastListe(), mesaj: 'Öptüm 🎉 seni', boy: tam(5, 20), zorluk: ['kolay', 'orta', 'zor'][i % 3], tohum: Math.floor(r() * 4294967296) };
    const k = kodla(a); assert.match(k, /^[\w-]+$/); assert.deepEqual(coz(k), a);
  }
  const taban = { kelimeler: ORNEK, mesaj: '', boy: 12, zorluk: 'orta', tohum: 1 };
  for (const f of [{ boy: 9999 }, { boy: '12' }, { zorluk: 'constructor' }, { kelimeler: ['aşk'] }, { kelimeler: [1, 2, 3] }, { tohum: -1 }, { mesaj: 'a'.repeat(99) }]) assert.equal(coz(kodla({ ...taban, ...f })), null);
  for (const b of ['', 'abc', '%%%', kodla(taban).slice(0, -9)]) assert.equal(coz(b), null);
});

console.log(`${sayac} kontrol geçti.`);

// index.html tek dosya ve kaynaklarla güncel mi (çift tıklayınca çalışsın diye)
{
  const { uret } = await import('./yap.mjs');
  const { readFileSync } = await import('node:fs');
  const h = readFileSync(new URL('index.html', import.meta.url), 'utf8');
  if (h !== uret()) throw new Error('index.html eski: node yap.mjs çalıştır');
  if (/<script[^>]+src=/.test(h) || /href="style\.css"/.test(h)) throw new Error('index.html ayrı dosya yüklüyor');
  console.log('index.html tek dosya ve güncel.');
}
