# 🎆 Yeni Yıl Kelimeleri

![Yeni Yıl Kelimeleri bilgisayarda](ekran.png)

![Yeni Yıl Kelimeleri telefonda](ekran-telefon.png)

Yıl sonunda hep aynı oyun dönüyor: bir harf tablosu paylaşılıyor, ilk gördüğün üç kelime yeni yılını anlatıyor. Ben bunun Türkçe harflerle çalışan, içine herkesin kendi dileklerini saklayabildiği hâlini yaptım.

## Ben nasıl kullanıyorum?

1. `index.html` dosyasına çift tıklıyorum; sayfa tarayıcıda açılıyor, sunucu gerekmiyor. İçinde 14 kelimelik bir örnek hazır.
2. Tabloda gördüğüm kelimenin ilk harfinden son harfine sürüklüyorum ya da iki ucuna dokunuyorum. İlk üç kelime yeni yılım oluyor; istersem kalanları da arıyorum.
3. Takılınca **İpucu** bir kelimenin ilk harfini gösteriyor. **Listeyi göster** saklı kelimeleri açıyor.
4. **Kendi tablonu kur** kartına kendi kelimelerimi ve istersem gizli bir mesaj yazıyorum. Bütün kelimeler bulununca mesajın harfleri parlıyor.
5. Zorluğu seçiyorum: kolayda kelimeler sağa ve aşağı, ortada çapraz da, zorda tersten de yazılıyor. Tablo boyu kendiliğinden ayarlanıyor; kaydırıcıyla değiştirebiliyorum.
6. **Arkadaşına gönder** aynı tabloyu açan bir bağlantı kopyalıyor. **Yazdır** tabloyu kâğıda uygun, siyah beyaz basıyor.

## Ben içeride ne yaptım?

- **Yerleştirme:** önce en uzun kelimeyi koyuyorum. Her kelime için önce yönü, sonra yeri rastgele seçiyorum; ortak harfi olan kelimeler bazen kesişiyor. Sığmazsa baştan deniyorum, yine olmazsa tabloyu bir boy büyütüyorum.
- **Tek yer kuralı:** boşlukları Türkçedeki harf sıklığına yakın rastgele harflerle dolduruyorum. Bu harfler bir kelimeyi yanlışlıkla ikinci kez yazarsa değiştiriyorum. Böylece her kelime tabloda tam bir kez duruyor.
- **İç içe kelimeler:** "aşk" ile "aşkım" gibi biri ötekinin içinde geçen kelimeleri kabul etmiyorum. Tersten de bakıyorum: "kar" tersten "rak", o da "raket"in içinde.
- **Türkçe harfler:** i büyüyünce İ, ı büyüyünce I oluyor.
- **Bağlantı:** adres kelimeleri, mesajı ve tabloyu üreten sayıyı taşıyor; aynı sayı her tarayıcıda aynı tabloyu kuruyor. Kendi tablom yalnız benim tarayıcımda saklanıyor.
- **Tek dosya:** `index.html`, `sayfa.html`, `style.css`, `core.mjs` ve `app.mjs` dosyalarından `node yap.mjs` ile üretiliyor.

## Ben neyi kontrol ettim?

`node test.mjs` 8 kontrol yapıyor:

- 300 rastgele tabloda her kelime tam bir kez geçiyor. Bunu tablonun bütün satır, sütun ve çaprazlarını yazıya döküp arayan ayrı bir sayımla denetliyorum.
- Kelimeler yalnız seçilen zorluğun yönlerinde duruyor; gizli mesaj kelimelerin dışındaki harflerde ve düz bir satırda okunmuyor.
- 200 bağlantı kodu gidip geliyor; bozuk ve uydurma kodlar reddediliyor.
- Türkçe büyük harfler, liste hataları, sığmayan listeler ve parmağı en yakın yöne oturtma doğru.

## Ben ne öğrendim?

- Gizli mesajı önce artan ilk harflere sırayla yazmıştım. Tabloyu açınca ilk satırda düpedüz "MUTLUYILLAR" okunuyordu. Şimdi harfleri tabloya dağıtıyorum.
- "Kar" ile "raket"in çakışmadığını sanmıştım; testim bana tersten okumayı hatırlattı.

Benim sınırlarım var:

- Bu bir eğlence; ilk görülen kelimeler gelecek hakkında bir şey söylemiyor.
- Rastgele harfler saklamadığım başka bir kelimeyi yazabilir; sayfa onu saymıyor.
- Bağlantı şifreli değil; meraklı biri kodu çözüp kelimeleri görebilir.
- Oyun fare ya da parmak istiyor; tabloda klavyeyle kelime seçilmiyor.

## Ben bugünün kaynaklarına nasıl baktım?

Ben 23 Aralık 2026 saat 11.21 Türkiye vaktinde [Trends24 dünya listesine](https://trends24.in/) baktım. İlk sırada ünlü bir oyuncu ve yönetmenin adı vardı. Kırk birinci sırada Japonca "あなたの新年" (senin yeni yılın), kırk üçüncü sırada "わたしの新年" (benim yeni yılım), kırk dördüncü sırada "開運キーワード" (uğur getiren anahtar kelime) vardı. Bunların hangi paylaşımdan çıktığına bakmadım; benim fikrim bu üç başlıktan doğdu. Bu liste üçüncü taraf bir anlık görünümdür; bütün günün kesin en çok konuşulan konusu demem.

Ben aynı anda [GitHub Trending günlük listesine](https://github.com/trending?since=daily) baktım. Gördüğüm 20 repo arasında ilk sıradaki repo "bugün 2,518 yıldız" almıştı. Projeme zorla eklemedim. Bu liste bütün GitHub'ın kesin sıralaması değildir.

Ben [Reddit r/popular Top/Today listesine](https://www.reddit.com/r/popular/top/?t=day) de bakmak istedim ama ulaşamadım. 11.21'de denedim; Reddit isteğimi 403 hatasıyla geri çevirdi. Bu yüzden bugün Reddit'in ilk sırasını yazamıyorum.

Ben bu projeyi MIT lisansı ile paylaşıyorum.
