// Yeni Yıl Kelimeleri — tablo çekirdeği (arayüzden bağımsız, test edilebilir)

// ---------- Harfler ----------
// Türkçe metinlerdeki yaklaşık sıklık; doldurma harfleri göze Türkçe gibi görünsün diye
const SIKLIK = { A: 12, E: 9, İ: 8, N: 7, R: 7, L: 6, I: 5, K: 5, D: 5, M: 4, Y: 3, U: 3, T: 3, S: 3, B: 3, O: 2, Ü: 2, Ş: 2, Z: 2, G: 1, Ç: 1, H: 1, Ğ: 1, V: 1, C: 1, Ö: 1, P: 1, F: 1 };
const TORBA = Object.entries(SIKLIK).flatMap(([h, n]) => Array(n).fill(h));
export const EN_KISA = 3, EN_UZUN = 14, EN_COK = 24, EN_BUYUK = 20, EN_UZUN_MESAJ = 40;
// "yeni ev" → "YENİEV": Türkçe büyük harf, harf olmayanlar atılır
export const harfler = s => [...s.toLocaleUpperCase('tr-TR')].filter(h => /\p{L}/u.test(h)).join('');
const uzunluk = s => [...s].length;
const ters = s => [...s].reverse().join('');

// ---------- Rastgelelik: aynı tohum her cihazda aynı tabloyu verir ----------
export function rastgele(tohum) {
  let a = tohum >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Kelime listesi ----------
export function kelimeHatalari(liste) {
  const h = [], k = liste.map(harfler);
  if (liste.length < 3) h.push('En az 3 kelime yaz.');
  if (liste.length > EN_COK) h.push(`En çok ${EN_COK} kelime olabilir.`);
  liste.forEach((ad, i) => {
    const n = uzunluk(k[i]);
    if (n < EN_KISA) h.push(`"${ad}" çok kısa; en az ${EN_KISA} harf olmalı.`);
    else if (n > EN_UZUN) h.push(`"${ad}" çok uzun; en çok ${EN_UZUN} harf olabilir.`);
  });
  if (h.length) return h;
  // Biri ötekinin içinde (düz ya da tersten) geçerse tabloda iki kez bulunur
  for (let i = 0; i < k.length; i++) for (let j = 0; j < k.length; j++) {
    if (i === j) continue;
    if (k[i] === k[j]) { if (i < j) h.push(`"${liste[i]}" iki kez yazılmış.`); }
    else if (k[j].includes(k[i]) || k[j].includes(ters(k[i]))) h.push(`"${liste[i]}" kelimesi "${liste[j]}" içinde de geçiyor; birini çıkar.`);
  }
  return h;
}

// ---------- Yönler ----------
export const ZORLUK = {
  kolay: { ad: 'Kolay', not: 'sağa ve aşağı', yon: [[0, 1], [1, 0]] },
  orta: { ad: 'Orta', not: 'sağa, aşağı ve çapraz', yon: [[0, 1], [1, 0], [1, 1], [-1, 1]] },
  zor: { ad: 'Zor', not: 'her yöne, tersten de', yon: [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]] },
};
const SEKIZ = ZORLUK.zor.yon;

// Kelimenin tablodaki bütün yerleri (8 yön). Tersten de aynı okunan kelime aynı hücrelerde bir kez sayılır.
export function yerler(tablo, boy, kelime) {
  const h = [...kelime], n = h.length, bulunan = new Map();
  for (let r = 0; r < boy; r++) for (let c = 0; c < boy; c++) {
    if (tablo[r * boy + c] !== h[0]) continue;
    for (const [dr, dc] of SEKIZ) {
      const sr = r + dr * (n - 1), sc = c + dc * (n - 1);
      if (sr < 0 || sc < 0 || sr >= boy || sc >= boy) continue;
      let i = 1; while (i < n && tablo[(r + dr * i) * boy + c + dc * i] === h[i]) i++;
      if (i < n) continue;
      const hucre = h.map((_, q) => (r + dr * q) * boy + c + dc * q);
      const ad = Math.min(hucre[0], hucre[n - 1]) + '-' + Math.max(hucre[0], hucre[n - 1]);
      if (!bulunan.has(ad)) bulunan.set(ad, hucre);
    }
  }
  return [...bulunan.values()];
}

// Kelimelere ve mesaja göre önerilen boy
export function onerilenBoy(liste, mesaj = '') {
  const k = liste.map(harfler), t = k.reduce((s, x) => s + uzunluk(x), 0);
  return Math.min(EN_BUYUK, Math.max(8, ...k.map(x => uzunluk(x) + 1), Math.ceil(Math.sqrt((t + uzunluk(harfler(mesaj))) / 0.55))));
}

// ---------- Tablo ----------
function dene(k, mesaj, boy, yonler, r) {
  const tablo = Array(boy * boy).fill(null), yer = Array(k.length);
  const kar = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const sira = kar(k.map((_, i) => i)).sort((a, b) => k[b].length - k[a].length);
  for (const w of sira) {
    const h = k[w], n = h.length;
    let secim = null;
    // Önce yönü seç, sonra yeri: çaprazlar da düzler kadar sık çıksın
    for (const [dr, dc] of kar([...yonler])) {
      const uygun = [], kesisen = [];
      for (let y = 0; y < boy; y++) for (let x = 0; x < boy; x++) {
        const sy = y + dr * (n - 1), sx = x + dc * (n - 1);
        if (sy < 0 || sx < 0 || sy >= boy || sx >= boy) continue;
        let ortak = 0, i = 0;
        for (; i < n; i++) { const v = tablo[(y + dr * i) * boy + x + dc * i]; if (v === null) continue; if (v !== h[i]) break; ortak++; }
        if (i < n || ortak === n) continue;
        (ortak ? kesisen : uygun).push([y, x]);
      }
      const l = kesisen.length && (r() < 0.4 || !uygun.length) ? kesisen : uygun;
      if (l.length) { const [y, x] = l[Math.floor(r() * l.length)]; secim = h.map((_, i) => (y + dr * i) * boy + x + dc * i); break; }
    }
    if (!secim) return null;
    secim.forEach((p, i) => { tablo[p] = h[i]; });
    yer[w] = secim;
  }
  // Gizli mesaj: harfleri artan hücrelere okuma sırasını koruyarak dağıtılır (yan yana dursa hemen okunurdu)
  const bos = tablo.map((v, i) => (v === null ? i : -1)).filter(i => i >= 0);
  if (bos.length < mesaj.length) return null;
  const mesajYeri = kar([...bos]).slice(0, mesaj.length).sort((a, b) => a - b), mesajda = new Set(mesajYeri);
  mesajYeri.forEach((p, i) => { tablo[p] = mesaj[i]; });
  const serbest = new Set(bos.filter(x => !mesajda.has(x)));
  for (const p of serbest) tablo[p] = TORBA[Math.floor(r() * TORBA.length)];
  // Doldurma harfleri bir kelimeyi ikinci kez yazdıysa o harfleri değiştir
  for (let tur = 0; tur < 40; tur++) {
    let fazla = false;
    for (let w = 0; w < k.length; w++) {
      const l = yerler(tablo, boy, k[w].join(''));
      if (l.length === 1) continue;
      fazla = true;
      const asil = [...yer[w]].sort((a, b) => a - b).join();
      for (const y of l) {
        if ([...y].sort((a, b) => a - b).join() === asil) continue;
        const d = y.filter(p => serbest.has(p));
        if (!d.length) return null;
        tablo[d[Math.floor(r() * d.length)]] = TORBA[Math.floor(r() * TORBA.length)];
      }
    }
    if (!fazla) return { boy, tablo, yer, mesajYeri };
  }
  return null;
}

// Döndürür: { boy, tablo: harf[], yer: hücre[][] (kelime sırasıyla), mesajYeri } ya da sığmazsa null
export function tabloKur({ kelimeler, mesaj = '', boy, zorluk = 'orta', tohum = 1 }) {
  const k = kelimeler.map(x => [...harfler(x)]), m = [...harfler(mesaj)], r = rastgele(tohum);
  for (let i = 0; i < 80; i++) { const t = dene(k, m, boy, ZORLUK[zorluk].yon, r); if (t) return t; }
  return null;
}

// a'dan b'ye düz ya da çapraz çizgideki hücreler; çizgi değilse null
export function cizgi(a, b, boy) {
  const dr = Math.floor(b / boy) - Math.floor(a / boy), dc = b % boy - a % boy, n = Math.max(Math.abs(dr), Math.abs(dc));
  if (dr && dc && Math.abs(dr) !== Math.abs(dc)) return null;
  return Array.from({ length: n + 1 }, (_, i) => a + (Math.sign(dr) * boy + Math.sign(dc)) * i);
}
// Parmak tam çizgide değilken en yakın yöne oturt
export function oturt(a, satir, sutun, boy) {
  const ar = Math.floor(a / boy), ac = a % boy, y = satir - ar, x = sutun - ac;
  if (!y && !x) return a;
  const aci = Math.round(Math.atan2(y, x) / (Math.PI / 4)), dr = Math.round(Math.sin(aci * Math.PI / 4)), dc = Math.round(Math.cos(aci * Math.PI / 4));
  let n = Math.max(Math.abs(y), Math.abs(x));
  while (ar + dr * n < 0 || ar + dr * n >= boy || ac + dc * n < 0 || ac + dc * n >= boy) n--;
  return (ar + dr * n) * boy + ac + dc * n;
}
// Seçilen iki uç hangi kelime? (iki yönden de olur) yoksa -1
export const secimiBul = (yer, a, b) => yer.findIndex(y => (y[0] === a && y[y.length - 1] === b) || (y[0] === b && y[y.length - 1] === a));

// ---------- Bağlantı ----------
export function kodla({ kelimeler, mesaj, boy, zorluk, tohum }) {
  const b = new TextEncoder().encode(JSON.stringify([1, kelimeler, mesaj, boy, zorluk, tohum]));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function coz(kod) {
  try {
    const s = atob(kod.replace(/-/g, '+').replace(/_/g, '/'));
    const [v, kelimeler, mesaj, boy, zorluk, tohum] = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(s, c => c.charCodeAt(0))));
    if (v !== 1 || !Array.isArray(kelimeler) || !kelimeler.every(x => typeof x === 'string' && x.length <= 40) || kelimeHatalari(kelimeler).length) return null;
    if (typeof mesaj !== 'string' || uzunluk(harfler(mesaj)) > EN_UZUN_MESAJ || !Object.hasOwn(ZORLUK, zorluk)) return null;
    if (!Number.isInteger(boy) || boy < 5 || boy > EN_BUYUK || !Number.isInteger(tohum) || tohum < 0 || tohum > 4294967295) return null;
    return { kelimeler, mesaj, boy, zorluk, tohum };
  } catch { return null; }
}

export const ORNEK = ['sağlık', 'huzur', 'aşk', 'bolluk', 'seyahat', 'başarı', 'neşe', 'cesaret', 'dostluk', 'şans', 'müzik', 'merak', 'yeni ev', 'uyku'];
export const ORNEK_MESAJ = 'Mutlu yıllar';
