(function () {
  'use strict';

  const STATS_KEY = 'yks_ea_arena_stats_v1';
  const TRAPS_KEY = 'yks_ea_tdk_traps_v1';
  const QUESTIONS_KEY = 'yks_ea_questions_v1';
  const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

  // =========================================================================
  // 1. STATIC DATA (0-TOKEN, 100% OFFLINE, ÖSYM / MEB / GÜNCEL TDK)
  // =========================================================================

  const TURKEY_POINTS = [
    { id: 'tr_agri', name: 'Ağrı Dağı', category: 'Dağ', lon: 44.30, lat: 39.70, info: 'Türkiye\'nin en yüksek volkanik dağıdır (5.137 m); Doğu Anadolu\'dadır.' },
    { id: 'tr_erciyes', name: 'Erciyes Dağı', category: 'Dağ', lon: 35.45, lat: 38.53, info: 'İç Anadolu\'nun en yüksek volkanik dağıdır (Kayseri); kış turizmi önemlidir.' },
    { id: 'tr_kackar', name: 'Kaçkar Dağları', category: 'Dağ', lon: 41.16, lat: 40.84, info: 'Doğu Karadeniz\'in en yüksek kıvrım dağıdır; buzul şekilleri görülür.' },
    { id: 'tr_uludag', name: 'Uludağ', category: 'Dağ', lon: 29.22, lat: 40.07, info: 'Marmara\'nın en yüksek dağıdır; batolit (iç püskürük) kökenlidir.' },
    { id: 'tr_kaz', name: 'Kaz Dağları', category: 'Dağ', lon: 26.83, lat: 39.70, info: 'Ege\'nin kuzeyinde horst (kırık) dağıdır; Biga Yarımadası\'ndadır.' },
    { id: 'tr_bolkar', name: 'Bolkar Dağları (Toroslar)', category: 'Dağ', lon: 34.55, lat: 37.40, info: 'Orta Toroslar\'da karstik ve yüksek kıvrımlı dağ kuşağıdır.' },
    { id: 'tr_van', name: 'Van Gölü', category: 'Göl', lon: 42.85, lat: 38.65, info: 'Türkiye\'nin en büyük gölüdür; volkanik set (Nemrut) gölü ve sodalıdır.' },
    { id: 'tr_tuz', name: 'Tuz Gölü', category: 'Göl', lon: 33.40, lat: 38.80, info: 'Tektonik oluşumludur; Türkiye tuz ihtiyacının büyük kısmını karşılar.' },
    { id: 'tr_beysehir', name: 'Beyşehir Gölü', category: 'Göl', lon: 31.55, lat: 37.75, info: 'Türkiye\'nin en büyük tatlı su gölüdür; tektonik-karstik kökenlidir.' },
    { id: 'tr_cukurova', name: 'Çukurova', category: 'Ova', lon: 35.30, lat: 36.85, info: 'Seyhan ve Ceyhan nehirlerinin oluşturduğu Türkiye\'nin en büyük delta ovasıdır.' },
    { id: 'tr_bafra', name: 'Bafra Ovası', category: 'Ova', lon: 35.95, lat: 41.57, info: 'Kızılırmak\'ın Karadeniz kıyısında oluşturduğu verimli delta ovasıdır.' },
    { id: 'tr_carsamba', name: 'Çarşamba Ovası', category: 'Ova', lon: 36.73, lat: 41.22, info: 'Yeşilırmak\'ın Orta Karadeniz\'de oluşturduğu delta ovasıdır.' },
    { id: 'tr_gediz', name: 'Gediz Ovası', category: 'Ova', lon: 27.35, lat: 38.55, info: 'Ege\'de graben içinde uzanan verimli tektonik/delta ovasıdır (üzüm, pamuk).' },
    { id: 'tr_harran', name: 'Harran Ovası', category: 'Ova', lon: 39.00, lat: 36.90, info: 'GAP ile sulamaya açılan Güneydoğu\'nun dev pamuk ve tahıl ovasıdır.' },
    { id: 'tr_rize', name: 'Rize', category: 'İklim', lon: 40.52, lat: 41.02, info: 'Türkiye\'nin en fazla yağış alan ilidir; çay ve kivi tarımı yaygındır.' },
    { id: 'tr_igdir', name: 'Iğdır Ovası', category: 'İklim', lon: 44.04, lat: 39.92, info: 'Çevresine göre alçak olduğu için mikroklima alanıdır; pamuk yetişir.' },
    { id: 'tr_zonguldak', name: 'Zonguldak', category: 'Maden', lon: 31.79, lat: 41.45, info: 'Türkiye\'de taş kömürü çıkarımının tek ana merkezidir (I. Jeolojik Zaman).' },
    { id: 'tr_batman', name: 'Batman', category: 'Maden', lon: 41.13, lat: 37.88, info: 'Türkiye\'de ilk petrolün (Raman) çıkarıldığı önemli enerji merkezidir.' },
    { id: 'tr_divrigi', name: 'Divriği (Sivas)', category: 'Maden', lon: 38.12, lat: 39.37, info: 'Türkiye\'nin en kaliteli ve önemli demir yataklarından biridir.' },
    { id: 'tr_bor', name: 'Balıkesir (Susurluk/Bigadiç)', category: 'Maden', lon: 28.15, lat: 39.90, info: 'Dünya bor rezervinin büyük bölümüne sahip Türkiye\'nin ana bor havzasıdır.' }
  ];

  const WORLD_POINTS = [
    { id: 'wd_hurmuz', name: 'Hürmüz Boğazı', category: 'Boğaz', lon: 56.3, lat: 26.6, info: 'Basra Körfezi\'ni Umman Denizi\'ne bağlar; dünya petrol taşımacılığının kalbidir.' },
    { id: 'wd_malakka', name: 'Malakka Boğazı', category: 'Boğaz', lon: 101.2, lat: 2.7, info: 'Hint Okyanusu ile Büyük Okyanus\'u (Güney Çin Denizi) bağlayan en işlek boğazdır.' },
    { id: 'wd_suveys', name: 'Süveyş Kanalı', category: 'Kanal', lon: 32.3, lat: 30.5, info: 'Akdeniz ile Kızıldeniz\'i birleştirerek Ümit Burnu yolunu büyük ölçüde kısaltır.' },
    { id: 'wd_panama', name: 'Panama Kanalı', category: 'Kanal', lon: -79.8, lat: 9.1, info: 'Atlas Okyanusu ile Büyük Okyanus\'u bağlar; havuzlu (kilitli) kanal sistemidir.' },
    { id: 'wd_cebelitarik', name: 'Cebelitarık Boğazı', category: 'Boğaz', lon: -5.6, lat: 35.9, info: 'Akdeniz\'i Atlas Okyanusu\'na bağlar; İspanya ile Fas arasındadır.' },
    { id: 'wd_babulmendep', name: 'Babülmendep Boğazı', category: 'Boğaz', lon: 43.3, lat: 12.6, info: 'Kızıldeniz\'i Hint Okyanusu\'na (Aden Körfezi) bağlayan stratejik geçittir.' },
    { id: 'wd_bering', name: 'Bering Boğazı', category: 'Boğaz', lon: -169.0, lat: 65.8, info: 'Asya ile Kuzey Amerika\'yı ayırır; tarih değiştirme çizgisi buradan geçer.' },
    { id: 'wd_macellan', name: 'Macellan Boğazı', category: 'Boğaz', lon: -70.8, lat: -53.2, info: 'Güney Amerika ucunda Atlas ve Büyük Okyanus\'u bağlar; Panama ile önemi azalmıştır.' },
    { id: 'wd_sahra', name: 'Sahra Çölü', category: 'Çöl', lon: 11.0, lat: 23.0, info: 'Kuzey Afrika\'da 30° enlemindeki dinamik yüksek basınca bağlı en büyük sıcak çöldür.' },
    { id: 'wd_amazon', name: 'Amazon Havzası', category: 'İklim', lon: -62.0, lat: -3.0, info: 'Ekvatoral iklim bölgesi; yıl boyu sıcak ve yağışlı, geniş yapraklı gür ormanlar.' },
    { id: 'wd_kongo', name: 'Kongo Havzası', category: 'İklim', lon: 21.5, lat: -0.5, info: 'Afrika\'nın ekvatoral iklim bölgesidir; yüksek nem nedeniyle yerleşim seyrektir.' },
    { id: 'wd_muson', name: 'Muson Asyası (Hindistan)', category: 'İklim', lon: 78.5, lat: 21.0, info: 'Yaz musonlarıyla aşırı yağış alır; dünyada nüfusun en yoğun olduğu alanlardandır.' },
    { id: 'wd_gobi', name: 'Gobi Çölü', category: 'Çöl', lon: 103.5, lat: 42.5, info: 'Orta Asya\'da deniz etkisine uzaklığa bağlı oluşan karasal (soğuk) çöldür.' },
    { id: 'wd_atacama', name: 'Atacama Çölü', category: 'Çöl', lon: -69.5, lat: -23.5, info: 'Şili\'de soğuk su akıntısı (Humboldt) nedeniyle oluşan dünyanın en kurak çölüdür.' },
    { id: 'wd_victoria', name: 'Büyük Victoria Çölü', category: 'Çöl', lon: 129.0, lat: -28.5, info: 'Avustralya iç kesimlerinde Dönence çevresindeki dinamik yüksek basınç çölüdür.' },
    { id: 'wd_sibirya', name: 'Sibirya (Tayga/Tundra)', category: 'İklim', lon: 98.0, lat: 64.0, info: 'Sert karasal ve tundra ikliminin hâkim olduğu seyrek nüfuslu kuzey bölgesidir.' }
  ];

  const AUTHOR_WORK_PAIRS = [
    { work: 'Araba Sevdası', author: 'Recaizade Mahmut Ekrem', note: 'İlk realist Türk romanı.' },
    { work: 'İntibah', author: 'Namık Kemal', note: 'İlk edebi Türk romanı.' },
    { work: 'Mai ve Siyah', author: 'Halit Ziya Uşaklıgil', note: 'Servet-i Fünun kuşağının hayal-gerçek çatışması.' },
    { work: 'Aşk-ı Memnu', author: 'Halit Ziya Uşaklıgil', note: 'Batılı anlamda ilk modern Türk romanı.' },
    { work: 'Eylül', author: 'Mehmet Rauf', note: 'Türk edebiyatının ilk psikolojik romanı.' },
    { work: 'Felatun Bey ile Rakım Efendi', author: 'Ahmet Mithat Efendi', note: 'Yanlış Batılılaşma temasını işler.' },
    { work: 'Taaşşuk-ı Talat ve Fitnat', author: 'Şemsettin Sami', note: 'İlk yerli Türk romanı.' },
    { work: 'Şair Evlenmesi', author: 'Şinasi', note: 'Batılı anlamda ilk Türk tiyatrosu (tek perdelik komedi).' },
    { work: 'Zehra', author: 'Nabizade Nazım', note: 'İlk psikolojik roman denemesi (natüralizm).' },
    { work: 'Karabibik', author: 'Nabizade Nazım', note: 'Türk edebiyatının ilk köy romanı.' },
    { work: 'Sergüzeşt', author: 'Samipaşazade Sezai', note: 'Romantizmden realizme geçiş, esaret teması.' },
    { work: 'Kiralık Konak', author: 'Yakup Kadri Karaosmanoğlu', note: 'Kuşak çatışmasını üç kuşak üzerinden anlatır.' },
    { work: 'Yaban', author: 'Yakup Kadri Karaosmanoğlu', note: 'Kurtuluş Savaşı\'nda aydın-köylü kopukluğu.' },
    { work: 'Ateşten Gömlek', author: 'Halide Edib Adıvar', note: 'Kurtuluş Savaşı\'nı doğrudan anlatan ilk roman.' },
    { work: 'Sinekli Bakkal', author: 'Halide Edib Adıvar', note: 'Doğu-Batı sentezi (Rabia ve Peregrini).' },
    { work: 'Çalıkuşu', author: 'Reşat Nuri Güntekin', note: 'Feride\'nin Anadolu öğretmenliği serüveni.' },
    { work: 'Yaprak Dökümü', author: 'Reşat Nuri Güntekin', note: 'Ali Rıza Bey ailesinin çözülüşü.' },
    { work: 'Dokuzuncu Hariciye Koğuşu', author: 'Peyami Safa', note: 'Otobiyografik özellikli önemli psikolojik roman.' },
    { work: 'Fatih-Harbiye', author: 'Peyami Safa', note: 'Doğu-Batı ikilemi ve değer çatışması.' },
    { work: 'Saatleri Ayarlama Enstitüsü', author: 'Ahmet Hamdi Tanpınar', note: 'İronik Doğu-Batı modernleşme eleştirisi.' },
    { work: 'Huzur', author: 'Ahmet Hamdi Tanpınar', note: 'Mümtaz üzerinden İstanbul, aşk ve kültür.' },
    { work: 'Tutunamayanlar', author: 'Oğuz Atay', note: 'Türk edebiyatının ilk önemli postmodern romanı.' },
    { work: 'İnce Memed', author: 'Yaşar Kemal', note: 'Çukurova\'da ağalık düzenine başkaldırı.' },
    { work: 'Bereketli Topraklar Üzerinde', author: 'Orhan Kemal', note: 'Toplumcu gerçekçi göç ve işçi romanı.' },
    { work: 'Kuyucaklı Yusuf', author: 'Sabahattin Ali', note: 'Toplumcu gerçekçi anlayışın başyapıtı.' },
    { work: 'Kürk Mantolu Madonna', author: 'Sabahattin Ali', note: 'Raif Efendi ile Maria Puder\'in hikâyesi.' },
    { work: 'Aylak Adam', author: 'Yusuf Atılgan', note: 'Bireyin iç dünyası ve yabancılaşma (C.).' },
    { work: 'Anayurt Oteli', author: 'Yusuf Atılgan', note: 'Zebercet\'in yalnızlığı ve psikolojik gerilimi.' },
    { work: 'Kara Kitap', author: 'Orhan Pamuk', note: 'Galip\'in kimlik arayışı; postmodern roman.' },
    { work: 'Çile', author: 'Necip Fazıl Kısakürek', note: 'Mistisizm ve öz şiir anlayışının sembol kitabı.' },
    { work: 'Safahat', author: 'Mehmet Akif Ersoy', note: '7 kitaptan oluşan manzum toplumcu/İslamcı eser.' },
    { work: 'Memleketimden İnsan Manzaraları', author: 'Nâzım Hikmet', note: 'Epik-toplumcu şiir ve serbest nazım.' }
  ];

  const CHRONOLOGY_EVENTS = [
    { id: 'ch_1071', event: 'Malazgirt Savaşı', year: 1071, note: 'Anadolu\'nun kapıları Türklere açıldı.' },
    { id: 'ch_1176', event: 'Miryokefalon Savaşı', year: 1176, note: 'Anadolu kesin olarak Türk yurdu oldu.' },
    { id: 'ch_1243', event: 'Kösedağ Savaşı', year: 1243, note: 'Anadolu Selçuklu Devleti Moğol hâkimiyetine girdi.' },
    { id: 'ch_1363', event: 'Edirne\'nin Fethi', year: 1363, note: 'Sazlıdere Savaşı sonrası I. Murat döneminde fethedildi.' },
    { id: 'ch_1402', event: 'Ankara Savaşı', year: 1402, note: 'Osmanlı\'da Fetret Devri başladı.' },
    { id: 'ch_1453', event: 'İstanbul\'un Fethi', year: 1453, note: 'Orta Çağ kapandı, Yeni Çağ başladı.' },
    { id: 'ch_1514', event: 'Çaldıran Savaşı', year: 1514, note: 'Yavuz Sultan Selim, Safevi tehdidini önledi.' },
    { id: 'ch_1517', event: 'Ridaniye Savaşı', year: 1517, note: 'Memlük Devleti yıkıldı, Halifelik Osmanlı\'ya geçti.' },
    { id: 'ch_1526', event: 'Mohaç Meydan Muharebesi', year: 1526, note: 'Macaristan Osmanlı egemenliğine girdi.' },
    { id: 'ch_1538', event: 'Preveze Deniz Savaşı', year: 1538, note: 'Akdeniz Türk gölü hâline geldi.' },
    { id: 'ch_1699', event: 'Karlofça Antlaşması', year: 1699, note: 'Osmanlı Batı\'da ilk kez büyük toprak kaybetti.' },
    { id: 'ch_1718', event: 'Pasarofça Antlaşması', year: 1718, note: 'Lale Devri başladı.' },
    { id: 'ch_1774', event: 'Küçük Kaynarca Antlaşması', year: 1774, note: 'Kırım bağımsız oldu, ilk kez savaş tazminatı ödendi.' },
    { id: 'ch_1808', event: 'Sened-i İttifak', year: 1808, note: 'Padişahın yetkileri ilk kez ayanlarla sınırlandı.' },
    { id: 'ch_1826', event: 'Vaka-i Hayriye (Yeniçeri Ocağının Kaldırılması)', year: 1826, note: 'II. Mahmut döneminde modern ordu kuruldu.' },
    { id: 'ch_1839', event: 'Tanzimat Fermanı (Gülhane Hatt-ı Hümayunu)', year: 1839, note: 'Hukuk üstünlüğü ilkesi benimsendi.' },
    { id: 'ch_1856', event: 'Islahat Fermanı', year: 1856, note: 'Gayrimüslimlere yönelik haklar genişletildi.' },
    { id: 'ch_1876', event: 'I. Meşrutiyet ve Kanun-ı Esasi', year: 1876, note: 'İlk anayasal düzene geçildi.' },
    { id: 'ch_1908', event: 'II. Meşrutiyet\'in İlanı', year: 1908, note: 'Çok partili siyasi hayata geçiş hızlandı.' },
    { id: 'ch_1918', event: 'Mondros Ateşkes Antlaşması', year: 1918, note: 'Osmanlı fiilen sona erdi, işgaller başladı.' },
    { id: 'ch_1919', event: 'Amasya Genelgesi', year: 1919, note: 'Millî Mücadele\'nin amacı, gerekçesi ve yöntemi belirlendi.' },
    { id: 'ch_1920', event: 'TBMM\'nin Açılması', year: 1920, note: '23 Nisan 1920\'de millî egemenlik kurumsallaştı.' },
    { id: 'ch_1921', event: 'Sakarya Meydan Muharebesi', year: 1921, note: 'Yunan ordusunun saldırı gücü kırıldı.' },
    { id: 'ch_1922', event: 'Saltanatın Kaldırılması', year: 1922, note: '1 Kasım 1922\'de iki başlı yönetim sona erdi.' },
    { id: 'ch_1923', event: 'Lozan Barış Antlaşması', year: 1923, note: 'Yeni Türk devletinin bağımsızlığı tanındı.' },
    { id: 'ch_1924', event: 'Tevhid-i Tedrisat Kanunu', year: 1924, note: 'Eğitim-öğretim birleştirildi.' },
    { id: 'ch_1928', event: 'Harf İnkılabı', year: 1928, note: 'Latin esaslı yeni Türk alfabesi kabul edildi.' },
    { id: 'ch_1934', event: 'Kadınlara Milletvekili Seçme ve Seçilme Hakkı', year: 1934, note: 'Tam siyasi eşitlik sağlandı.' }
  ];

  // Current TDK verified pairs (including 2023 update: ünvan)
  const TDK_WORDS = [
    { id: 'tdk_yalniz', correct: 'yalnız', wrong: 'yanlız', rule: 'Kökü "yalın"dır (yalın+ız); "n" ünsüzü düşer değil, "ı" düşer.' },
    { id: 'tdk_yanlis', correct: 'yanlış', wrong: 'yalnış', rule: 'Kökü "yanıl-" fiilidir; "yanıl+ış > yanlış".' },
    { id: 'tdk_egzoz', correct: 'egzoz', wrong: 'egsoz', rule: 'İkinci ünsüz "z", son harf "z"dir.' },
    { id: 'tdk_orijinal', correct: 'orijinal', wrong: 'orjinal', rule: '"r"den sonra mutlaka "i" ünlüsü yazılır.' },
    { id: 'tdk_surpriz', correct: 'sürpriz', wrong: 'süpriz', rule: '"p"den önce "r" vardır: sür-priz.' },
    { id: 'tdk_tiras', correct: 'tıraş', wrong: 'traş', rule: 'Türkçe yazım kuralına göre başta "ı" bulunur.' },
    { id: 'tdk_dokuman', correct: 'doküman', wrong: 'döküman', rule: 'İlk hece "o" ile yazılır, "ö" değil.' },
    { id: 'tdk_unvan', correct: 'ünvan', wrong: 'unvan', rule: 'TDK 2023 güncellemesine göre doğru yazım "ünvan"dır.' },
    { id: 'tdk_entelektuel', correct: 'entelektüel', wrong: 'entellektüel', rule: 'Tek "l" ile yazılır: en-te-lek-tü-el.' },
    { id: 'tdk_inisiyatif', correct: 'inisiyatif', wrong: 'insiyatif', rule: '"n"den sonra "i" vardır: i-ni-si-ya-tif.' },
    { id: 'tdk_pekcok', correct: 'pek çok', wrong: 'pekçok', rule: '"Pek çok" her zaman ayrı yazılır.' },
    { id: 'tdk_hersey', correct: 'her şey', wrong: 'herşey', rule: '"Şey" sözcüğü TDK\'ye göre daima ayrı yazılır.' },
    { id: 'tdk_hicbir', correct: 'hiçbir', wrong: 'hiç bir', rule: 'Belgisiz sıfat/zamir olarak "hiçbir" bitişik yazılır.' },
    { id: 'tdk_sarj', correct: 'şarj', wrong: 'şarz', rule: 'Son harf "j"dir, "z" değil.' },
    { id: 'tdk_kravat', correct: 'kravat', wrong: 'kıravat', rule: 'Alıntı sözcükte başta ünlü türetilmez.' },
    { id: 'tdk_laboratuvar', correct: 'laboratuvar', wrong: 'labaratuvar', rule: '"b"den sonra "o", "t"den sonra "u" gelir.' },
    { id: 'tdk_rastlanti', correct: 'rastlantı', wrong: 'raslantı', rule: 'Kökü "rast"tır; "t" düşmez.' },
    { id: 'tdk_stajyer', correct: 'stajyer', wrong: 'stajer', rule: '"j"den sonra "y" ünsüzü bulunur.' },
    { id: 'tdk_sofor', correct: 'şoför', wrong: 'şöför', rule: 'İlk hece "o", ikinci hece "ö"dür.' },
    { id: 'tdk_makine', correct: 'makine', wrong: 'makina', rule: 'Güncel TDK yazımı sonu "e" ile "makine"dir.' },
    { id: 'tdk_komodin', correct: 'komodin', wrong: 'komidin', rule: 'İkinci hece "o" iledir: ko-mo-din.' },
    { id: 'tdk_pardosu', correct: 'pardösü', wrong: 'pardesü', rule: 'İkinci hece "ö" ile yazılır.' },
    { id: 'tdk_kilavuz', correct: 'kılavuz', wrong: 'klavuz', rule: '"k"den sonra "ı" ünlüsü bulunur.' },
    { id: 'tdk_espri', correct: 'espri', wrong: 'espiri', rule: '"p" ile "r" arasında ünlü yoktur.' },
    { id: 'tdk_kirpik', correct: 'kirpik', wrong: 'kiprik', rule: '"r" harfi "p"den önce gelir.' },
    { id: 'tdk_esofman', correct: 'eşofman', wrong: 'eşortman', rule: '"o"dan sonra "f" vardır: e-şof-man.' },
    { id: 'tdk_meyve', correct: 'meyve', wrong: 'meyva', rule: 'Son harf "e"dir, "a" değil.' },
    { id: 'tdk_maydanoz', correct: 'maydanoz', wrong: 'maydonoz', rule: 'İkinci hece "a" ile yazılır.' },
    { id: 'tdk_studyo', correct: 'stüdyo', wrong: 'sütüdyo', rule: 'Başta "s" ile "t" arasında ünlü yoktur.' },
    { id: 'tdk_bircok', correct: 'birçok', wrong: 'bir çok', rule: 'Belgisiz sıfat/zamir "birçok" bitişik yazılır.' },
    { id: 'tdk_herhangi', correct: 'herhangi', wrong: 'her hangi', rule: '"Herhangi" sözcüğü bitişik yazılır.' },
    { id: 'tdk_artarda', correct: 'art arda', wrong: 'ardarda', rule: 'İkileme olduğu için ayrı ve ilk sözcük "t" ile yazılır.' },
    { id: 'tdk_hoscakal', correct: 'hoşça kal', wrong: 'hoşçakal', rule: 'Kalıplaşmış iyi dilek ifadesi ayrı yazılır.' },
    { id: 'tdk_sagol', correct: 'sağ ol', wrong: 'sağol', rule: 'İki ayrı sözcüktür; bitişik yazılmaz.' },
    { id: 'tdk_pespese', correct: 'peş peşe', wrong: 'peşpeşe', rule: 'Tüm ikilemeler gibi ayrı yazılır.' },
    { id: 'tdk_kurdele', correct: 'kurdele', wrong: 'kurdela', rule: 'Son harf "e" ile yazılır: kur-de-le.' },
    { id: 'tdk_kolektif', correct: 'kolektif', wrong: 'kollektif', rule: 'Tek "l" ile yazılır.' },
    { id: 'tdk_koreografi', correct: 'koreografi', wrong: 'kareografi', rule: 'İlk hece "o", ikinci hece "e"dir.' }
  ];

  const LIT_CARDS = [
    {
      clues: ['"Sanat toplum içindir" anlayışı hâkimdir.', 'Gazete önemli bir kitle iletişim aracıdır.', 'Şinasi, Namık Kemal, Ziya Paşa öncüleridir.'],
      answer: 'Tanzimat 1. Dönem',
      options: ['Tanzimat 1. Dönem', 'Tanzimat 2. Dönem', 'Servet-i Fünun', 'Fecr-i Ati'],
      note: '1860 Tercüman-ı Ahval ile başlayan bu dönemde vatan, hürriyet ve eşitlik temaları işlendi.'
    },
    {
      clues: ['Baskıcı siyasi ortam nedeniyle bireysel konulara yönelinmiştir.', '"Sanat sanat içindir" ilkesi benimsenmiştir.', 'Recaizade Mahmut Ekrem ve Abdülhak Hamit Tarhan öne çıkar.'],
      answer: 'Tanzimat 2. Dönem',
      options: ['Tanzimat 1. Dönem', 'Tanzimat 2. Dönem', 'Millî Edebiyat', 'Toplumcu Gerçekçiler'],
      note: 'Tanzimat 2. Dönem, Servet-i Fünun\'a zemin hazırlayan geçiş evresidir.'
    },
    {
      clues: ['Edebiyat-ı Cedide adıyla da anılır.', 'Ağır, Arapça-Farsça tamlamalı süslü bir dil kullanılmıştır.', 'Tevfik Fikret, Cenap Şahabettin, Halit Ziya öncüleridir.'],
      answer: 'Servet-i Fünun',
      options: ['Servet-i Fünun', 'Fecr-i Ati', 'Beş Hececiler', 'Hisarcılar'],
      note: 'Batılı anlamda ilk modern roman teknikleri Halit Ziya ile bu dönemde olgunlaşmıştır.'
    },
    {
      clues: ['"Sanat şahsi ve muhteremdir" bildirisiyle ortaya çıkmışlardır.', 'Türk edebiyatında ilk edebi beyannameyi yayımlamışlardır.', 'En güçlü temsilcisi Ahmet Haşim\'dir.'],
      answer: 'Fecr-i Ati',
      options: ['Fecr-i Ati', 'Yedi Meşaleciler', 'Garip (I. Yeni)', 'Maviciler'],
      note: 'Kısa ömürlü bu topluluk Servet-i Fünun\'u eleştirse de onun devamı olmaktan çıkamamıştır.'
    },
    {
      clues: ['1911\'de Genç Kalemler dergisinde "Yeni Lisan" makalesi yayımlanmıştır.', 'Konuşma dili olan İstanbul Türkçesi esas alınmıştır.', 'Ömer Seyfettin, Ziya Gökalp, Ali Canip Yöntem öncüleridir.'],
      answer: 'Millî Edebiyat',
      options: ['Millî Edebiyat', 'Tanzimat 1. Dönem', 'Divan Edebiyatı', 'İkinci Yeni'],
      note: 'Hece ölçüsü ve Anadolu gerçeği bu dönemle birlikte merkezî konuma gelmiştir.'
    },
    {
      clues: ['Şiirde ölçü, uyak ve şairaneliğe karşı çıkmışlardır.', 'Günlük konuşma dili ve sıradan insanı (Süleyman Efendi) konu edinmişlerdir.', 'Orhan Veli, Melih Cevdet, Oktay Rifat temsilcileridir.'],
      answer: 'Garip (I. Yeni)',
      options: ['Garip (I. Yeni)', 'İkinci Yeni', 'Öz Şiir', 'Yedi Meşaleciler'],
      note: '1941\'de yayımladıkları "Garip" ortak kitabıyla geleneksel şiir kalıplarını yıktılar.'
    },
    {
      clues: ['Soyut, imgeci ve kapalı bir şiir anlayışı benimsenmiştir.', 'Sözcüklerin çağrışım gücünü ve alışılmamış bağdaştırmaları öne çıkarırlar.', 'Cemal Süreya, Edip Cansever, Turgut Uyar, Ece Ayhan bu akımdadır.'],
      answer: 'İkinci Yeni',
      options: ['İkinci Yeni', 'Garip (I. Yeni)', 'Beş Hececiler', 'Halk Edebiyatı'],
      note: 'Garip şiirinin basitliğine tepki olarak 1950\'lerde doğmuştur.'
    },
    {
      clues: ['İşçi, köylü, ağa çatışması ve sınıf mücadelesi işlenir.', 'Fütürizm ve serbest nazım (Nâzım Hikmet) etkili olmuştur.', 'Yaşar Kemal, Orhan Kemal, Kemal Tahir romanlarıyla öne çıkar.'],
      answer: 'Toplumcu Gerçekçiler',
      options: ['Toplumcu Gerçekçiler', 'Hisarcılar', 'Öz Şiir', 'Fecr-i Ati'],
      note: 'Amaç sanat aracılığıyla toplumsal sorunlara dikkat çekmek ve dönüştürmektir.'
    },
    {
      clues: ['"Canlılık, samimiyet ve daima yenilik" sloganını kullanmışlardır.', 'Beş Hececiler\'e tepki olarak 1928\'de ortak kitap çıkarmışlardır.', 'Ziya Osman Saba, Sabri Esat Siyavuşgil, Yaşar Nabi Nayır üyeleridir.'],
      answer: 'Yedi Meşaleciler',
      options: ['Yedi Meşaleciler', 'Beş Hececiler', 'Maviciler', 'Hisarcılar'],
      note: 'Cumhuriyet döneminin ilk edebi topluluğu olarak kabul edilirler.'
    },
    {
      clues: ['Millî Edebiyat\'ın hece ölçüsü geleneğini Cumhuriyet\'e taşımışlardır.', 'Memleket edebiyatını romantik ve sade bir dille işlemişlerdir.', 'Faruk Nafiz Çamlıbel, Yusuf Ziya Ortaç, Orhan Seyfi Orhon üyeleridir.'],
      answer: 'Beş Hececiler',
      options: ['Beş Hececiler', 'Yedi Meşaleciler', 'Garip (I. Yeni)', 'Servet-i Fünun'],
      note: '"Han Duvarları" şiiri bu topluluğun en bilinen örneklerindendir.'
    },
    {
      clues: ['Anlamdan çok musiki, ahenk ve biçim kusursuzluğu önemlidir.', 'Paul Valéry ve sembolizmden etkilenmişlerdir.', 'Ahmet Hamdi Tanpınar, Cahit Sıtkı Tarancı, Necip Fazıl temsilcileridir.'],
      answer: 'Öz (Saf) Şiir',
      options: ['Öz (Saf) Şiir', 'Toplumcu Gerçekçiler', 'Garip (I. Yeni)', 'Tanzimat 1. Dönem'],
      note: 'Şiirde ideolojiden uzak, estetik zevki merkeze alan bir yaklaşımdır.'
    },
    {
      clues: ['"Sanatçının dili yaşayan Türkçe olmalıdır" ilkesini savunmuşlardır.', 'Ne Garip\'e ne de aşırı yenilikçi akımlara tam katılmışlardır.', 'Munis Faik Ozansoy, Mehmet Çınarlı, İlhan Geçer öne çıkar.'],
      answer: 'Hisarcılar',
      options: ['Hisarcılar', 'Maviciler', 'İkinci Yeni', 'Fecr-i Ati'],
      note: 'Gelenekten kopmadan yenileşmeyi savunan Cumhuriyet topluluğudur.'
    },
    {
      clues: ['Garipçilere karşı çıkarak "şairaneliği" ve toplumsal duyarlılığı savunmuşlardır.', 'Atilla İlhan\'ın etrafında aynı adlı dergide toplanmışlardır.', 'Ferit Edgü ve Ahmet Oktay da dergi çevresinde yer almıştır.'],
      answer: 'Maviciler',
      options: ['Maviciler', 'Hisarcılar', 'Beş Hececiler', 'Tanzimat 2. Dönem'],
      note: 'Sosyal realizm ile bireysel duyarlılığı birleştiren bir çizgi izlediler.'
    },
    {
      clues: ['Aruz ölçüsü ve beyit nazım birimi esastır.', 'Aşk, şarap, tabiat ve soyut sevgili (mazmun) işlenir.', 'Fuzulî, Bâkî, Nedim en büyük ustalarıdır.'],
      answer: 'Divan Edebiyatı',
      options: ['Divan Edebiyatı', 'Halk Edebiyatı', 'Millî Edebiyat', 'Tanzimat 1. Dönem'],
      note: 'Yüksek zümre / klasik İslamî Türk edebiyatı geleneğidir.'
    },
    {
      clues: ['Hece ölçüsü ve dörtlük nazım birimi temeldir.', 'Sözlü kültürde bağlama eşliğinde doğaçlama söylenir.', 'Karacaoğlan, Köroğlu, Dadaloğlu önemli âşıklardandır.'],
      answer: 'Halk Edebiyatı',
      options: ['Halk Edebiyatı', 'Divan Edebiyatı', 'Servet-i Fünun', 'Fecr-i Ati'],
      note: 'Sade dil ve somut benzetmelerle Anadolu insanının yaşamını yansıtır.'
    },
    {
      clues: ['Türk edebiyatında "Hâce-i Evvel" (ilk öğretmen) lakabıyla anılır.', 'Halkı eğitmek için romanın akışını kesip bilgi verir.', 'Felatun Bey ile Rakım Efendi ve Hasan Mellah eserleridir.'],
      answer: 'Ahmet Mithat Efendi',
      options: ['Ahmet Mithat Efendi', 'Namık Kemal', 'Şinasi', 'Recaizade Mahmut Ekrem'],
      note: 'Tanzimat 1. Dönem\'in en üretken romancısıdır.'
    },
    {
      clues: ['"Akşam şairi" olarak tanınır; şiirde musikiyi her şeyin üstünde tutar.', 'Piyale ve Göl Saatleri önemli şiir kitaplarıdır.', 'Fecr-i Ati dağıldıktan sonra da bağımsız çizgisini korumuştur.'],
      answer: 'Ahmet Haşim',
      options: ['Ahmet Haşim', 'Tevfik Fikret', 'Yahya Kemal Beyatlı', 'Mehmet Akif Ersoy'],
      note: '"Merdiven" ve "O Belde" Türk sembolizminin başyapıtlarındandır.'
    },
    {
      clues: ['Türk edebiyatında "Olay hikâyesi" (Maupassant tarzı) öncüsüdür.', 'Kaşağı, Pembe İncili Kaftan, Forsa en ünlü hikâyeleridir.', 'Millî Edebiyat\'ın Yeni Lisan hareketini başlatmıştır.'],
      answer: 'Ömer Seyfettin',
      options: ['Ömer Seyfettin', 'Sait Faik Abasıyanık', 'Memduh Şevket Esendal', 'Sabahattin Ali'],
      note: 'Çocukluk anıları ve tarihsel kahramanlık temalarını yalın dille yazdı.'
    },
    {
      clues: ['"Durum (kesit) hikâyesi"nin (Çehov tarzı) en güçlü ismidir.', 'İstanbul, Burgazada, balıkçılar ve sıradan insanlar ana temasıdır.', 'Semaver, Sarnıç, Son Kuşlar önemli eserleridir.'],
      answer: 'Sait Faik Abasıyanık',
      options: ['Sait Faik Abasıyanık', 'Ömer Seyfettin', 'Orhan Kemal', 'Refik Halit Karay'],
      note: '1954\'te kaybettiğimiz yazar adına her yıl Sait Faik Hikâye Armağanı verilir.'
    },
    {
      clues: ['Rübab-ı Şikeste, Haluk\'un Defteri ve Şermin eserlerini yazmıştır.', 'Çocuklar için hece ölçüsüyle yazdığı Şermin dışındaki şiirleri aruzladır.', 'Servet-i Fünun dergisinin yazı işleri müdürlüğünü yapmıştır.'],
      answer: 'Tevfik Fikret',
      options: ['Tevfik Fikret', 'Cenap Şahabettin', 'Namık Kemal', 'Ziya Paşa'],
      note: 'Hem bireysel hem de "Sis", "Hân-ı Yağma" gibi toplumsal şiirleriyle tanınır.'
    },
    {
      clues: ['"Ok" şiiri dışındaki bütün şiirlerini aruz ölçüsüyle yazmıştır.', 'Kendi Gök Kubbemiz\'de İstanbul sevgisi ve Osmanlı tarihi işlenir.', 'Türkçeyi aruza ustalıkla uygulayan önemli isimlerdendir.'],
      answer: 'Yahya Kemal Beyatlı',
      options: ['Yahya Kemal Beyatlı', 'Necip Fazıl Kısakürek', 'Ahmet Haşim', 'Mehmet Akif Ersoy'],
      note: '"Sözlerimde nağme, şiirimde musiki" anlayışını sürdürmüştür.'
    },
    {
      clues: ['İstiklal Marşı\'nın şairidir; eserlerini "Safahat"ta toplamıştır.', 'Toplumcu ve İslamcı bir çizgiyle aruz ölçüsünü kullanmıştır.', 'Manzum hikâye (Küfe, Mahalle Kahvesi, Seyfi Baba) ustasıdır.'],
      answer: 'Mehmet Akif Ersoy',
      options: ['Mehmet Akif Ersoy', 'Yahya Kemal Beyatlı', 'Ziya Gökalp', 'Tevfik Fikret'],
      note: 'Hiçbir zaman "Safahat" kitabına İstiklal Marşı\'nı koymamış, millete armağan etmiştir.'
    },
    {
      clues: ['Kaldırımlar ve Çile şiirleriyle tanınır.', 'Büyük Doğu dergisini çıkarmıştır.', 'Bir Adam Yaratmak ve Reis Bey önemli tiyatro eserleridir.'],
      answer: 'Necip Fazıl Kısakürek',
      options: ['Necip Fazıl Kısakürek', 'Cahit Sıtkı Tarancı', 'Sezai Karakoç', 'Ahmet Hamdi Tanpınar'],
      note: 'Madde-ruh çatışması ve metafizik ürperti şiirinin belirgin özelliğidir.'
    },
    {
      clues: ['Otuz Beş Yaş şiiriyle ölüm ve yaşama sevincini birlikte işlemiştir.', 'Öz şiir anlayışına bağlıdır.', 'Düşten Güzel ve Ziya\'ya Mektuplar diğer önemli eserleridir.'],
      answer: 'Cahit Sıtkı Tarancı',
      options: ['Cahit Sıtkı Tarancı', 'Ziya Osman Saba', 'Orhan Veli', 'Behçet Necatigil'],
      note: 'Türkçeyi yalın ve lirik biçimde kullanmasıyla bilinir.'
    },
    {
      clues: ['Türk edebiyatında "Evler Şairi" olarak tanınır.', 'Radyo oyunlarıyla (Yıldızlara Bakmak) da öne çıkmıştır.', 'Kapalı Çarşı ve Sevgilerde en bilinen eserleridir.'],
      answer: 'Behçet Necatigil',
      options: ['Behçet Necatigil', 'Fazıl Hüsnü Dağlarca', 'Attilâ İlhan', 'Cemal Süreya'],
      note: 'Orta hâlli aile yaşamını ve bireysel duyarlılığı incelikle işler.'
    },
    {
      clues: ['Nobel Edebiyat Ödülü\'nü alan ilk ve tek Türk yazardır.', 'Postmodern roman tekniğini ve Tarih/İstanbul kurgularını kullanır.', 'Benim Adım Kırmızı, Kara Kitap ve Kar ünlü romanlarıdır.'],
      answer: 'Orhan Pamuk',
      options: ['Orhan Pamuk', 'Yaşar Kemal', 'Oğuz Atay', 'Adalet Ağaoğlu'],
      note: '2006 yılında Nobel Edebiyat Ödülü\'nü kazanmıştır.'
    },
    {
      clues: ['Anadolu\'yu ve Çukurova\'yı destansı bir dille anlatmıştır.', 'İnce Memed serisi 40\'tan fazla dile çevrilmiştir.', 'Yer Demir Gök Bakır ve Teneke önemli eserleridir.'],
      answer: 'Yaşar Kemal',
      options: ['Yaşar Kemal', 'Orhan Kemal', 'Kemal Tahir', 'Fakir Baykurt'],
      note: 'Doğa betimlemeleri ve halk ağzı kullanımıyla özgün bir üslup kurmuştur.'
    },
    {
      clues: ['Şarkiyat, tasavvuf ve Osmanlı tarihini kurguya ustaca yedirir.', 'Puslu Kıtalar Atlası postmodern Türk romanının kült eseridir.', 'Kitab-ül Hiyel ve Suskunlar diğer eserleridir.'],
      answer: 'İhsan Oktay Anar',
      options: ['İhsan Oktay Anar', 'Oğuz Atay', 'Yusuf Atılgan', 'Peyami Safa'],
      note: 'Eski dilin tadını modern anlatım teknikleriyle buluşturur.'
    }
  ];

  const EYE_PASSAGES = [
    {
      title: 'Okuma Hızı ve Anlama İlişkisi',
      text: 'Birçok öğrenci hızlı okumanın anlamayı zayıflattığını düşünür. Oysa beyin, gözün kelime kelime takılarak duraklamasından çok, anlamlı kelime gruplarını tek bakışta kavramaya yatkındır. Göz kası ritmik bloklarla eğitildiğinde içten seslendirme azalır ve dikkat dağılmadan metnin ana omurgası daha net yakalanır. Bu nedenle düzenli kısa odak ısınmaları, uzun paragraf testlerinde zaman baskısını azaltmanın en etkili yollarından biridir.',
      question: 'Bu parçanın ana fikri aşağıdakilerden hangisidir?',
      options: [
        'Kelime kelime yüksek sesle okumak en kalıcı anlama yöntemidir.',
        'Anlamlı bloklarla ritmik okuma, dikkati ve anlama verimliliğini artırır.',
        'Uzun paragraflarda yalnızca son cümleyi okumak yeterlidir.',
        'Hızlı okuma alışkanlığı edebî metinlerde tamamen zararlıdır.'
      ],
      correctIndex: 1,
      explanation: 'Metin, beynin kelime gruplarını tek bakışta kavramaya yatkın olduğunu ve ritmik ısınmanın dikkati artırıp zaman baskısını azalttığını vurgular.'
    },
    {
      title: 'Edebiyatta Mekânın Rolü',
      text: 'Roman sanatında mekân yalnızca olayların geçtiği durağan bir dekor değildir. Özellikle realist yazarlar, karakterin yetiştiği mahalle ile ruh hâli arasında sıkı bir bağ kurar. Dar sokaklar, eski konaklar ya da kalabalık meydanlar; kahramanın sıkışmışlığını, dönüşümünü veya toplumsal konumunu sessizce anlatır. Okur bu ayrıntıları fark ettiğinde karakterin davranışlarını ezberlemek yerine doğal bir sonuç olarak kavrar.',
      question: 'Parçaya göre realist romanlarda mekânın temel işlevi nedir?',
      options: [
        'Okura yalnızca coğrafi bilgi vermek',
        'Olay örgüsünü uzatıp sayfa sayısını artırmak',
        'Karakterin ruh hâlini ve toplumsal konumunu yansıtmak',
        'Tarihsel olayların kronolojik sırasını göstermek'
      ],
      correctIndex: 2,
      explanation: 'Yazar mekânın durağan bir dekor değil, kahramanın iç dünyasını ve toplumsal yerini sessizce aktaran bir unsur olduğunu belirtir.'
    },
    {
      title: 'Tarih Biliminde Kaynak Tenkidi',
      text: 'Geçmişi araştıran bir tarihçi, elindeki her belgeyi mutlak doğru kabul edemez. Belgenin hangi dönemde, kim tarafından ve hangi amaçla yazıldığı titizlikle incelenmelidir. Aynı olayı anlatan iki farklı kaynağın çelişmesi çoğu zaman bir kusur değil, gerçeğe yaklaşmak için değerli bir fırsattır. Çünkü tarafsız değerlendirme ancak çok yönlü karşılaştırma ve eleştirel bakış açısıyla mümkün olur.',
      question: 'Metinde vurgulanan temel düşünce hangisidir?',
      options: [
        'Tarihçiler yalnızca resmî devlet belgelerini kullanmalıdır.',
        'Birbiriyle çelişen kaynaklar araştırmadan tamamen çıkarılmalıdır.',
        'Tarihsel gerçekliğe kaynakların eleştirel ve çok yönlü incelenmesiyle ulaşılır.',
        'Geçmiş olayları yorumlamak bilimsel yöntem gerektirmez.'
      ],
      correctIndex: 2,
      explanation: 'Parça, belgelerin kimlik/amaç yönünden eleştirilmesini ve çelişen kaynakların karşılaştırılmasını öne çıkarır.'
    },
    {
      title: 'Boğazların Küresel Ticaretteki Yeri',
      text: 'Dünya ticaretinin büyük bölümü hâlâ deniz yoluyla taşınır çünkü yük başına maliyet karayoluna kıyasla çok düşüktür. Ancak gemilerin rotasını kısaltan boğaz ve kanallar, yalnızca zaman değil ciddi yakıt tasarrufu da sağlar. Bu nedenle Hürmüz, Malakka veya Süveyş gibi dar geçitlerde yaşanacak kısa süreli bir aksama bile küresel fiyatlara doğrudan yansır. Coğrafi konum bu anlamda ülkeler için stratejik bir güç kaynağıdır.',
      question: 'Bu parçadan çıkarılabilecek en kapsamlı yargı nedir?',
      options: [
        'Deniz yolu ulaşımı yakıt tüketimi açısından en pahalı yöntemdir.',
        'Su yollarındaki stratejik boğaz ve kanallar küresel ekonomiyi doğrudan etkiler.',
        'Tüm uluslararası ticaret yakın zamanda hava yoluna taşınacaktır.',
        'Hürmüz Boğazı yalnızca yerel balıkçılık için kullanılır.'
      ],
      correctIndex: 1,
      explanation: 'Dar geçitlerin maliyet/zaman avantajı ve aksamaların küresel fiyatlara etkisi ana düşünceyi oluşturur.'
    },
    {
      title: 'Unutmayı Azaltan Tekrar Ritmi',
      text: 'Yeni öğrenilen bir bilgiye yalnızca bir kez saatlerce bakmak kalıcı hafıza oluşturmaz. Zihin, kendisine geri çağrılan bilgiyi önemli sayar. Bu yüzden kısa aralıklarla kendini sınamak, yanlış yapılan noktaları küçük notlarla tekrar gözden geçirmek ve bilgiyi sesli ifade etmek öğrenmeyi derinleştirir. Düzenli ve hafif tekrarlar, sınav haftasındaki yoğun panik çalışmasından çok daha verimlidir.',
      question: 'Parçaya göre kalıcı öğrenmeyi sağlayan en güçlü yöntem hangisidir?',
      options: [
        'Sınava son gece kalana kadar hiç tekrar yapmamak',
        'Aynı metni altı çizmeden defalarca sessizce okumak',
        'Aralıklı ve aktif geri çağırma (kendini sınama) ile tekrar yapmak',
        'Tüm konuları tek bir günde ezberlemeye çalışmak'
      ],
      correctIndex: 2,
      explanation: 'Metin, zihnin geri çağrılan bilgiyi önemsediğini ve aralıklı sınama/sesli tekrarın verimli olduğunu anlatır.'
    }
  ];

  const BUILTIN_VOICE_CARDS = [
    { q: 'Türk edebiyatında ilk psikolojik roman hangisidir?', a: 'Eylül — Mehmet Rauf.', exp: 'Servet-i Fünun döneminde yazılmıştır; ilk psikolojik roman denemesi ise Zehra\'dır.' },
    { q: 'Batılı anlamda ilk Türk tiyatrosu hangisidir?', a: 'Şair Evlenmesi — Şinasi.', exp: '1860\'ta Tercüman-ı Ahval\'de yayımlanan tek perdelik töre komedisidir.' },
    { q: 'Anadolu\'nun kapılarını Türklere açan 1071 savaşı hangisidir?', a: 'Malazgirt Savaşı.', exp: 'Büyük Selçuklu Sultanı Alparslan komutasındaki zaferdir.' },
    { q: 'Akdeniz\'in Türk gölü hâline geldiği 1538 deniz zaferi hangisidir?', a: 'Preveze Deniz Savaşı.', exp: 'Barbaros Hayrettin Paşa komutasındaki Osmanlı donanması kazanmıştır.' },
    { q: 'Basra Körfezi\'ni Umman Denizi\'ne bağlayan stratejik petrol boğazı hangisidir?', a: 'Hürmüz Boğazı.', exp: 'Dünya petrol taşımacılığının en kritik boğazlarından biridir.' },
    { q: 'TDK 2023 güncellemesine göre unvan mı ünvan mı doğrudur?', a: 'Ünvan doğrudur.', exp: 'Önceden unvan yazılırken güncel TDK sözlüğünde ünvan olarak değiştirilmiştir.' },
    { q: 'İlk realist Türk romanı hangisidir?', a: 'Araba Sevdası — Recaizade Mahmut Ekrem.', exp: 'Bihruz Bey üzerinden yanlış Batılılaşmayı hicveder.' },
    { q: 'Osmanlı\'da Batı\'da ilk kez büyük toprak kaybı yaşanan antlaşma hangisidir?', a: 'Karlofça Antlaşması, 1699.', exp: 'Bu antlaşma ile Osmanlı\'da gerileme dönemi başlamıştır.' },
    { q: 'Türkiye\'nin en büyük gölü hangisidir ve nasıl oluşmuştur?', a: 'Van Gölü, volkanik set gölüdür.', exp: 'Nemrut Dağı lavlarının vadi önünü kapatmasıyla oluşmuştur, suları sodalıdır.' },
    { q: 'Şey sözcüğü TDK kurallarına göre nasıl yazılır?', a: 'Her zaman ayrı yazılır.', exp: 'Her şey, bir şey, çok şey örneklerinde olduğu gibi bitişik yazılmaz.' },
    { q: 'Türk edebiyatında ilk köy romanı hangisidir?', a: 'Karabibik — Nabizade Nazım.', exp: 'Antalya\'nın Kaş ilçesindeki Beymelek köyünde geçer.' },
    { q: 'Millî Edebiyat\'ın manifestosu sayılan makale hangisidir?', a: 'Yeni Lisan — Ömer Seyfettin.', exp: '1911\'de Selanik\'te Genç Kalemler dergisinde yayımlanmıştır.' },
    { q: 'Kızıldeniz ile Akdeniz\'i birleştiren insan yapımı su yolu hangisidir?', a: 'Süveyş Kanalı.', exp: 'Ümit Burnu\'nu dolaşma zorunluluğunu ortadan kaldırarak yolu kısaltmıştır.' },
    { q: 'Türkiye\'de taş kömürünün çıkarıldığı başlıca merkez neresidir?', a: 'Zonguldak.', exp: 'Birinci jeolojik zamanda (Paleozoik) oluşmuş yataklardır.' },
    { q: 'Garip hareketinin üç kurucu şairi kimlerdir?', a: 'Orhan Veli, Melih Cevdet ve Oktay Rifat.', exp: '1941\'de Garip ortak kitabıyla ölçü, uyak ve şairaneliğe karşı çıkmışlardır.' },
    { q: 'Amasya Genelgesi hangi yılda yayımlandı?', a: '1919 yılında.', exp: 'Millî Mücadele\'nin amacı, gerekçesi ve yöntemini ortaya koymuştur.' },
    { q: 'Atacama Çölü neden dünyanın en kurak çölüdür?', a: 'Humboldt soğuk su akıntısı nedeniyle.', exp: 'Şili kıyılarında buharlaşmayı ve yağışı büyük ölçüde engeller.' },
    { q: 'Türk edebiyatında durum hikâyesinin en güçlü öncüsü kimdir?', a: 'Sait Faik Abasıyanık.', exp: 'Çehov tarzı kesit hikâyeciliğinin ustasıdır; Semaver ve Son Kuşlar ünlüdür.' },
    { q: 'Saltanat hangi tarihte kaldırıldı?', a: '1 Kasım 1922.', exp: 'Lozan görüşmeleri öncesinde yönetimde iki başlılığı sona erdirdi.' },
    { q: 'Pek çok ve birçok sözcüklerinin yazımı nasıldır?', a: 'Pek çok ayrı, birçok bitişik yazılır.', exp: 'ÖSYM\'nin en sık sorduğu bitişik/ayrı yazım ikilisidir.' }
  ];

  // =========================================================================
  // 2. STORAGE & PURE HELPERS
  // =========================================================================

  function getStorageObj() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    } catch (e) {}
    try {
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (e) {}
    return null;
  }

  function safeReadStorage(key) {
    const ls = getStorageObj();
    if (!ls) return null;
    try { return ls.getItem(key); } catch (e) { return null; }
  }

  function safeWriteStorage(key, val) {
    const ls = getStorageObj();
    if (!ls) return false;
    try { ls.setItem(key, val); return true; } catch (e) { return false; }
  }

  function safeParseJSON(raw, fallback) {
    if (!raw) return fallback;
    try {
      const parsed = JSON.parse(raw);
      return parsed !== null && typeof parsed === 'object' ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function notify(msg, type) {
    try {
      if (typeof window !== 'undefined' && typeof window.showToast === 'function') {
        window.showToast(msg, type || 'info');
      }
    } catch (e) {}
  }

  function defaultStats() {
    return {
      version: 1,
      bestScores: {
        map_turkey: 0,
        map_world: 0,
        sprint_author: 0,
        sprint_chrono: 0,
        tdk_sprint: 0,
        lit_period: 0,
        eye_warmup: 0
      },
      totals: {
        sessionsPlayed: 0,
        correctAnswers: 0,
        wrongAnswers: 0,
        voiceCardsHeard: 0
      },
      lastPlayedAt: null
    };
  }

  function getStats() {
    const parsed = safeParseJSON(safeReadStorage(STATS_KEY), null);
    const base = defaultStats();
    if (!parsed || typeof parsed !== 'object') return base;
    if (parsed.bestScores && typeof parsed.bestScores === 'object') {
      Object.keys(base.bestScores).forEach((k) => {
        const v = Number(parsed.bestScores[k]);
        base.bestScores[k] = Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
      });
    }
    if (parsed.totals && typeof parsed.totals === 'object') {
      Object.keys(base.totals).forEach((k) => {
        const v = Number(parsed.totals[k]);
        base.totals[k] = Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
      });
    }
    base.lastPlayedAt = parsed.lastPlayedAt || null;
    return base;
  }

  function saveStats(stats) {
    return safeWriteStorage(STATS_KEY, JSON.stringify(stats));
  }

  function recordScore(modeKey, score, { correct = 0, wrong = 0, voiceHeard = 0, incrementSession = true } = {}) {
    const stats = getStats();
    const s = Math.max(0, Math.floor(Number(score) || 0));
    if (modeKey && Object.prototype.hasOwnProperty.call(stats.bestScores, modeKey)) {
      if (s > stats.bestScores[modeKey]) {
        stats.bestScores[modeKey] = s;
      }
    }
    if (incrementSession) stats.totals.sessionsPlayed += 1;
    stats.totals.correctAnswers += Math.max(0, Math.floor(Number(correct) || 0));
    stats.totals.wrongAnswers += Math.max(0, Math.floor(Number(wrong) || 0));
    stats.totals.voiceCardsHeard += Math.max(0, Math.floor(Number(voiceHeard) || 0));
    stats.lastPlayedAt = new Date().toISOString();
    saveStats(stats);
    return stats;
  }

  function getTdkTraps() {
    const raw = safeParseJSON(safeReadStorage(TRAPS_KEY), []);
    if (!Array.isArray(raw)) return [];
    return raw.filter((item) => item && item.id && item.correct && item.wrong);
  }

  function saveTdkTraps(list) {
    return safeWriteStorage(TRAPS_KEY, JSON.stringify(Array.isArray(list) ? list : []));
  }

  function addTdkTrap(entry) {
    if (!entry || !entry.id || !entry.correct || !entry.wrong) return getTdkTraps();
    const traps = getTdkTraps();
    const existing = traps.find((t) => t.id === entry.id);
    if (existing) {
      existing.mistakeCount = (Number(existing.mistakeCount) || 1) + 1;
      existing.updatedAt = new Date().toISOString();
    } else {
      traps.unshift({
        id: String(entry.id),
        correct: String(entry.correct),
        wrong: String(entry.wrong),
        rule: String(entry.rule || ''),
        mistakeCount: 1,
        addedAt: new Date().toISOString()
      });
    }
    saveTdkTraps(traps);
    return traps;
  }

  function removeTdkTrap(trapId) {
    if (!trapId) return false;
    const traps = getTdkTraps();
    const next = traps.filter((t) => t.id !== String(trapId));
    if (next.length === traps.length) return false;
    saveTdkTraps(next);
    return true;
  }

  function compareChronology(eventA, eventB) {
    const yA = Number(eventA && eventA.year);
    const yB = Number(eventB && eventB.year);
    if (!Number.isFinite(yA) || !Number.isFinite(yB)) return 'EQUAL';
    if (yA < yB) return 'A';
    if (yB < yA) return 'B';
    return 'EQUAL';
  }

  function getGlobalQuestions() {
    try {
      if (typeof questions !== 'undefined' && Array.isArray(questions)) return questions;
    } catch (e) {}
    try {
      if (typeof window !== 'undefined' && Array.isArray(window.questions)) return window.questions;
    } catch (e) {}
    const parsed = safeParseJSON(safeReadStorage(QUESTIONS_KEY), []);
    return Array.isArray(parsed) ? parsed : [];
  }

  function formatClock(sec) {
    const abs = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(abs / 60);
    const s = abs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function stopVoiceSafely() {
    try {
      if (typeof window !== 'undefined' && window.YksVoice && typeof window.YksVoice.stopSpeaking === 'function') {
        window.YksVoice.stopSpeaking();
      } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch (e) {}
  }

  function speakTextSafely(text, rate, onEnd) {
    const clean = String(text || '').trim();
    if (!clean) {
      if (typeof onEnd === 'function') onEnd();
      return;
    }
    try {
      if (typeof window !== 'undefined' && window.YksVoice && typeof window.YksVoice.speak === 'function') {
        const started = window.YksVoice.speak(clean, { rate: rate || 1.0, onEnd });
        if (!started && typeof onEnd === 'function') {
          // Fallback delay so hands-free mode keeps flowing even without TTS voices
          setTimeout(onEnd, 900);
        }
        return;
      }
    } catch (e) {}
    if (typeof onEnd === 'function') {
      setTimeout(onEnd, 900);
    }
  }

  // =========================================================================
  // 3. RUNTIME STATE & TIMER CLEANUP
  // =========================================================================

  const runtime = {
    activeMode: null,
    timers: [],
    timeouts: [],
    voiceToken: 0,
    state: {}
  };

  function clearAllTimers() {
    while (runtime.timers.length) clearInterval(runtime.timers.pop());
    while (runtime.timeouts.length) clearTimeout(runtime.timeouts.pop());
    runtime.voiceToken += 1;
    stopVoiceSafely();
  }

  function trackInterval(fn, ms) {
    const id = setInterval(fn, ms);
    runtime.timers.push(id);
    return id;
  }

  function trackTimeout(fn, ms) {
    const id = setTimeout(fn, ms);
    runtime.timeouts.push(id);
    return id;
  }

  // =========================================================================
  // 4. OVERLAY SHELL
  // =========================================================================

  function ensureOverlayEl() {
    if (typeof document === 'undefined') return null;
    let el = document.getElementById('v21ArenaOverlay');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v21ArenaOverlay';
      el.className = 'fixed inset-0 z-[85] hidden overflow-y-auto overflow-x-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100';
      document.body.appendChild(el);
    }
    return el;
  }

  function openOverlayShell(title, subtitle, bodyHtml) {
    const el = ensureOverlayEl();
    if (!el) return null;
    el.innerHTML = `
      <div class="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-4 px-4 py-4 sm:px-6 sm:py-6">
        <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div class="min-w-0 flex-1">
            <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(title)}</h2>
            <p class="mt-0.5 text-sm text-slate-600 dark:text-slate-300 break-words">${escapeHtml(subtitle)}</p>
          </div>
          <button id="v21CloseOverlayBtn" type="button" class="min-h-[46px] shrink-0 rounded-xl border border-slate-300 bg-slate-100 px-4 py-2 text-[15px] font-extrabold text-slate-800 hover:bg-slate-200 transition dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700">✕ Kapat</button>
        </div>
        <div id="v21ArenaBody" class="flex-1 space-y-4">${bodyHtml}</div>
      </div>
    `;
    el.classList.remove('hidden');
    if (document.body && document.body.classList) {
      document.body.classList.add('overflow-hidden');
    }
    const closeBtn = document.getElementById('v21CloseOverlayBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeMode);
    return document.getElementById('v21ArenaBody');
  }

  function closeMode() {
    clearAllTimers();
    runtime.activeMode = null;
    runtime.state = {};
    if (typeof document !== 'undefined') {
      const el = document.getElementById('v21ArenaOverlay');
      if (el) {
        el.classList.add('hidden');
        el.innerHTML = '';
      }
      if (document.body && document.body.classList) {
        document.body.classList.remove('overflow-hidden');
      }
      renderSlot();
    }
  }

  // =========================================================================
  // 5. MODE 1: CLICKABLE BLIND MAP (TURKEY + WORLD)
  // =========================================================================

  function projectPoint(lon, lat, bounds, width, height, pad) {
    const p = pad || 18;
    const x = p + ((lon - bounds.lonMin) / (bounds.lonMax - bounds.lonMin)) * (width - p * 2);
    const y = p + ((bounds.latMax - lat) / (bounds.latMax - bounds.latMin)) * (height - p * 2);
    return [x, y];
  }

  function buildPolyPath(rings, bounds, width, height, pad) {
    if (!Array.isArray(rings)) return '';
    return rings.map((ring) => {
      if (!Array.isArray(ring) || ring.length < 2) return '';
      const pts = ring.map(([lon, lat]) => {
        const [x, y] = projectPoint(lon, lat, bounds, width, height, pad);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      });
      return `M${pts.join('L')}Z`;
    }).join(' ');
  }

  function getMapDataset(region) {
    const raw = (typeof window !== 'undefined' && window.OSYM_MAPS_DATA) ? window.OSYM_MAPS_DATA : null;
    if (region === 'turkey') {
      return {
        data: raw && raw.turkey ? raw.turkey : null,
        points: TURKEY_POINTS,
        width: 900,
        height: 430,
        pad: 20,
        statsKey: 'map_turkey',
        label: 'Türkiye'
      };
    }
    return {
      data: raw && raw.world ? raw.world : null,
      points: WORLD_POINTS,
      width: 960,
      height: 470,
      pad: 16,
      statsKey: 'map_world',
      label: 'Dünya'
    };
  }

  function startMapMode(region = 'turkey') {
    clearAllTimers();
    runtime.activeMode = 'map';
    const ds = getMapDataset(region);
    runtime.state = {
      region,
      queue: shuffleArray(ds.points),
      index: 0,
      correct: 0,
      wrong: 0,
      answered: false,
      lastClickedId: null,
      lastResult: null,
      feedback: null
    };
    renderMapMode();
  }

  function renderMapMode() {
    const st = runtime.state;
    const ds = getMapDataset(st.region);
    const done = st.index >= st.queue.length;
    const current = done ? null : st.queue[st.index];
    const stats = getStats();
    const best = stats.bestScores[ds.statsKey] || 0;

    let svgHtml = '';
    if (ds.data && ds.data.bounds && Array.isArray(ds.data.polygons)) {
      const landD = buildPolyPath(ds.data.polygons, ds.data.bounds, ds.width, ds.height, ds.pad);
      const lakesD = Array.isArray(ds.data.lakes)
        ? buildPolyPath(ds.data.lakes, ds.data.bounds, ds.width, ds.height, ds.pad)
        : '';

      const pinsSvg = ds.points.map((pt) => {
        const [cx, cy] = projectPoint(pt.lon, pt.lat, ds.data.bounds, ds.width, ds.height, ds.pad);
        let fill = '#4f46e5';
        let stroke = '#ffffff';
        let radius = st.region === 'turkey' ? 10 : 8.5;
        if (st.answered && current) {
          if (pt.id === current.id) {
            fill = '#10b981';
            radius = st.region === 'turkey' ? 13 : 11;
          } else if (pt.id === st.lastClickedId && st.lastResult === 'wrong') {
            fill = '#ef4444';
            radius = st.region === 'turkey' ? 12 : 10.5;
          } else {
            fill = '#94a3b8';
          }
        }
        const label = (st.answered && current && pt.id === current.id)
          ? `<text x="${cx.toFixed(1)}" y="${(cy - radius - 8).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="800" fill="#065f46" stroke="#ffffff" stroke-width="3" paint-order="stroke">${escapeHtml(pt.name)}</text>`
          : '';
        return `
          <g class="v21-map-pin cursor-pointer" data-pin-id="${escapeHtml(pt.id)}" role="button" tabindex="0" aria-label="${escapeHtml(pt.name)}">
            <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="19" fill="transparent" />
            <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="2.5" />
            ${label}
          </g>
        `;
      }).join('');

      svgHtml = `
        <svg id="v21BlindMapSvg" viewBox="0 0 ${ds.width} ${ds.height}" class="h-auto w-full rounded-2xl border border-sky-200 bg-sky-100/80 shadow-inner dark:border-slate-700 dark:bg-slate-800/90">
          <path d="${landD}" fill="#f1f5f9" stroke="#64748b" stroke-width="${st.region === 'turkey' ? '1.6' : '0.8'}" stroke-linejoin="round" />
          ${lakesD ? `<path d="${lakesD}" fill="#7dd3fc" stroke="#0284c7" stroke-width="1" />` : ''}
          ${pinsSvg}
        </svg>
      `;
    } else {
      svgHtml = `<div class="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-base font-semibold text-amber-900">maps_data.js yüklenemedi. Lütfen çevrimdışı dosyaların eksiksiz olduğundan emin olun.</div>`;
    }

    const promptHtml = done ? `
      <div class="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-center dark:border-emerald-800 dark:bg-emerald-950/40">
        <p class="text-xl font-extrabold text-emerald-900 dark:text-emerald-200">🎉 ${ds.label} Turu Tamamlandı!</p>
        <p class="mt-2 text-base font-semibold text-slate-700 dark:text-slate-200">Doğru: ${st.correct} • Yanlış: ${st.wrong} • En İyi Skor: ${best}</p>
        <button id="v21MapRestartBtn" type="button" class="mt-4 min-h-[48px] rounded-xl bg-emerald-600 px-6 py-2.5 text-base font-extrabold text-white hover:bg-emerald-700 transition">🔄 Yeniden Başla</button>
      </div>
    ` : `
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/40">
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-lg bg-indigo-600 px-2.5 py-0.5 text-xs font-extrabold text-white">${escapeHtml(current.category)}</span>
            <span class="text-sm font-bold text-slate-600 dark:text-slate-300">Soru ${st.index + 1} / ${st.queue.length}</span>
          </div>
          <p class="mt-1.5 text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white break-words">Haritada göster: <span class="text-indigo-700 dark:text-indigo-300">${escapeHtml(current.name)}</span></p>
        </div>
        <div class="flex items-center gap-2 text-[15px] font-extrabold">
          <span class="rounded-xl bg-emerald-100 px-3 py-1.5 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">✓ ${st.correct}</span>
          <span class="rounded-xl bg-rose-100 px-3 py-1.5 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300">✗ ${st.wrong}</span>
          <span class="rounded-xl bg-white px-3 py-1.5 text-slate-700 dark:bg-slate-900 dark:text-slate-200">Rekor: ${best}</span>
        </div>
      </div>
    `;

    const feedbackHtml = st.feedback ? `
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${st.lastResult === 'correct' ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200' : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'}">
        <div class="min-w-0 flex-1 text-[15px] sm:text-base font-semibold break-words">${st.feedback}</div>
        <button id="v21MapNextBtn" type="button" class="min-h-[48px] shrink-0 rounded-xl bg-slate-900 px-5 py-2.5 text-[15px] font-extrabold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 transition">${st.index + 1 >= st.queue.length ? 'Sonucu Gör →' : 'Sonraki Nokta →'}</button>
      </div>
    ` : '';

    const body = `
      <div class="flex flex-wrap items-center gap-2">
        <button type="button" data-map-region="turkey" class="v21-map-region-btn min-h-[48px] rounded-xl px-5 py-2.5 text-[15px] font-extrabold transition ${st.region === 'turkey' ? 'bg-indigo-600 text-white shadow' : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'}">🇹🇷 Türkiye (${TURKEY_POINTS.length} Nokta)</button>
        <button type="button" data-map-region="world" class="v21-map-region-btn min-h-[48px] rounded-xl px-5 py-2.5 text-[15px] font-extrabold transition ${st.region === 'world' ? 'bg-indigo-600 text-white shadow' : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'}">🌍 Dünya (${WORLD_POINTS.length} Nokta)</button>
      </div>
      ${promptHtml}
      <div class="rounded-2xl border border-slate-200 bg-white p-2 sm:p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">${svgHtml}</div>
      ${feedbackHtml}
      <p class="text-sm text-slate-500 dark:text-slate-400">Haritadaki işaretçi noktalardan birine dokun. Yeşil = doğru nokta, kırmızı = hatalı seçim.</p>
    `;

    openOverlayShell('🗺️ Tıklanabilir Kör Harita', 'Çevrimdışı ÖSYM favorisi Türkiye ve Dünya noktaları', body);

    document.querySelectorAll('.v21-map-region-btn').forEach((btn) => {
      btn.addEventListener('click', () => startMapMode(btn.getAttribute('data-map-region')));
    });

    if (!done && !st.answered) {
      document.querySelectorAll('.v21-map-pin').forEach((pin) => {
        const handleClick = () => {
          const clickedId = pin.getAttribute('data-pin-id');
          const clickedPt = ds.points.find((p) => p.id === clickedId);
          if (!clickedPt || !current) return;
          st.answered = true;
          st.lastClickedId = clickedId;
          if (clickedId === current.id) {
            st.correct += 1;
            st.lastResult = 'correct';
            st.feedback = `✅ Doğru! <strong>${escapeHtml(current.name)}</strong> — ${escapeHtml(current.info)}`;
          } else {
            st.wrong += 1;
            st.lastResult = 'wrong';
            st.feedback = `❌ Yanlış! Tıkladığın yer: <strong>${escapeHtml(clickedPt.name)}</strong>. Doğrusu (yeşil): <strong>${escapeHtml(current.name)}</strong> — ${escapeHtml(current.info)}`;
          }
          recordScore(ds.statsKey, st.correct, {
            correct: clickedId === current.id ? 1 : 0,
            wrong: clickedId === current.id ? 0 : 1,
            incrementSession: false
          });
          renderMapMode();
        };
        pin.addEventListener('click', handleClick);
        pin.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        });
      });
    }

    const nextBtn = document.getElementById('v21MapNextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        st.index += 1;
        st.answered = false;
        st.lastClickedId = null;
        st.lastResult = null;
        st.feedback = null;
        if (st.index >= st.queue.length) {
          recordScore(ds.statsKey, st.correct, { incrementSession: true });
        }
        renderMapMode();
      });
    }

    const restartBtn = document.getElementById('v21MapRestartBtn');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => startMapMode(st.region));
    }
  }

  // =========================================================================
  // 6. MODE 2: AUTHOR-WORK & CHRONOLOGY 60s SPRINT
  // =========================================================================

  function pickAuthorQuestion() {
    const item = AUTHOR_WORK_PAIRS[Math.floor(Math.random() * AUTHOR_WORK_PAIRS.length)];
    const uniqueAuthors = Array.from(new Set(AUTHOR_WORK_PAIRS.map((p) => p.author))).filter((a) => a !== item.author);
    const distractors = shuffleArray(uniqueAuthors).slice(0, 3);
    return {
      type: 'author',
      prompt: item.work,
      correct: item.author,
      note: item.note,
      options: shuffleArray([item.author, ...distractors])
    };
  }

  function pickChronoQuestion() {
    const pool = shuffleArray(CHRONOLOGY_EVENTS);
    const a = pool[0];
    const b = pool.find((ev) => ev.year !== a.year) || pool[1];
    return {
      type: 'chrono',
      a,
      b,
      earlier: compareChronology(a, b)
    };
  }

  function startSprintMode(subMode = 'author') {
    clearAllTimers();
    runtime.activeMode = 'sprint';
    runtime.state = {
      subMode,
      running: true,
      finished: false,
      timeLeft: 60,
      score: 0,
      combo: 0,
      maxCombo: 0,
      correct: 0,
      wrong: 0,
      feedback: '',
      feedbackType: '',
      question: subMode === 'author' ? pickAuthorQuestion() : pickChronoQuestion()
    };
    trackInterval(() => {
      const st = runtime.state;
      if (runtime.activeMode !== 'sprint' || !st.running || st.finished) return;
      st.timeLeft -= 1;
      if (st.timeLeft <= 0) {
        st.timeLeft = 0;
        st.running = false;
        st.finished = true;
        const key = st.subMode === 'author' ? 'sprint_author' : 'sprint_chrono';
        recordScore(key, st.score, { incrementSession: true });
        renderSprintMode();
        return;
      }
      const timerEl = document.getElementById('v21SprintTimer');
      if (timerEl) {
        timerEl.textContent = `${st.timeLeft} sn`;
        if (st.timeLeft <= 10) timerEl.classList.add('text-rose-600', 'dark:text-rose-400');
      }
    }, 1000);
    renderSprintMode();
  }

  function renderSprintMode() {
    const st = runtime.state;
    const stats = getStats();
    const key = st.subMode === 'author' ? 'sprint_author' : 'sprint_chrono';
    const best = stats.bestScores[key] || 0;

    let stageHtml = '';
    if (st.finished) {
      stageHtml = `
        <div class="rounded-2xl border border-emerald-300 bg-emerald-50 p-6 text-center dark:border-emerald-800 dark:bg-emerald-950/40">
          <p class="text-2xl font-extrabold text-emerald-900 dark:text-emerald-200">⏱️ Süre Doldu!</p>
          <p class="mt-2 text-lg font-bold text-slate-800 dark:text-slate-100">Skor: ${st.score} • En Yüksek: ${best}</p>
          <p class="mt-1 text-[15px] text-slate-600 dark:text-slate-300">Doğru: ${st.correct} • Yanlış: ${st.wrong} • Maks Seri: ${st.maxCombo}🔥</p>
          <button id="v21SprintRestartBtn" type="button" class="mt-5 min-h-[48px] rounded-xl bg-indigo-600 px-6 py-3 text-base font-extrabold text-white hover:bg-indigo-700 transition">🔄 Yeni 60 sn Turu</button>
        </div>
      `;
    } else if (st.subMode === 'author') {
      const q = st.question;
      stageHtml = `
        <div class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p class="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Bu eserin yazarı kimdir?</p>
          <p class="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white break-words">“${escapeHtml(q.prompt)}”</p>
          <div class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            ${q.options.map((opt, idx) => `
              <button type="button" data-author-opt="${escapeHtml(opt)}" class="v21-author-opt min-h-[54px] rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-base font-bold text-slate-900 hover:border-indigo-400 hover:bg-indigo-50 transition dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:border-indigo-500">
                <span class="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white text-sm font-extrabold text-indigo-700 dark:bg-slate-900 dark:text-indigo-300">${OPTION_LETTERS[idx]}</span>
                ${escapeHtml(opt)}
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else {
      const q = st.question;
      stageHtml = `
        <div class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p class="text-sm font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Hangisi daha ÖNCE oldu?</p>
          <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <button type="button" data-chrono-pick="A" class="v21-chrono-opt flex min-h-[120px] flex-col items-center justify-center rounded-2xl border-2 border-slate-200 bg-slate-50 p-5 text-center text-lg font-extrabold text-slate-900 hover:border-indigo-500 hover:bg-indigo-50 transition dark:border-slate-700 dark:bg-slate-800 dark:text-white">
              <span class="mb-1 text-xs font-bold uppercase text-indigo-600 dark:text-indigo-400">Olay A</span>
              <span class="break-words">${escapeHtml(q.a.event)}</span>
            </button>
            <button type="button" data-chrono-pick="B" class="v21-chrono-opt flex min-h-[120px] flex-col items-center justify-center rounded-2xl border-2 border-slate-200 bg-slate-50 p-5 text-center text-lg font-extrabold text-slate-900 hover:border-indigo-500 hover:bg-indigo-50 transition dark:border-slate-700 dark:bg-slate-800 dark:text-white">
              <span class="mb-1 text-xs font-bold uppercase text-violet-600 dark:text-violet-400">Olay B</span>
              <span class="break-words">${escapeHtml(q.b.event)}</span>
            </button>
          </div>
        </div>
      `;
    }

    const body = `
      <div class="flex flex-wrap items-center gap-2">
        <button type="button" data-sprint-sub="author" class="v21-sprint-sub min-h-[48px] rounded-xl px-4 py-2 text-[15px] font-extrabold transition ${st.subMode === 'author' ? 'bg-indigo-600 text-white shadow' : 'border border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'}">📚 Yazar–Eser (${AUTHOR_WORK_PAIRS.length})</button>
        <button type="button" data-sprint-sub="chrono" class="v21-sprint-sub min-h-[48px] rounded-xl px-4 py-2 text-[15px] font-extrabold transition ${st.subMode === 'chrono' ? 'bg-indigo-600 text-white shadow' : 'border border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'}">⏳ Tarih Kronoloji (${CHRONOLOGY_EVENTS.length})</button>
      </div>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div class="rounded-2xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900"><span class="block text-xs font-bold text-slate-500">Süre</span><span id="v21SprintTimer" class="text-xl font-extrabold tabular-nums ${st.timeLeft <= 10 ? 'text-rose-600 dark:text-rose-400' : ''}">${st.timeLeft} sn</span></div>
        <div class="rounded-2xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900"><span class="block text-xs font-bold text-slate-500">Skor</span><span class="text-xl font-extrabold tabular-nums text-indigo-700 dark:text-indigo-300">${st.score}</span></div>
        <div class="rounded-2xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900"><span class="block text-xs font-bold text-slate-500">Seri (Combo)</span><span class="text-xl font-extrabold tabular-nums text-amber-600 dark:text-amber-400">${st.combo}🔥</span></div>
        <div class="rounded-2xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900"><span class="block text-xs font-bold text-slate-500">Rekor</span><span class="text-xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">${best}</span></div>
      </div>
      ${stageHtml}
      ${st.feedback ? `<div class="rounded-2xl border px-4 py-3 text-[15px] font-semibold ${st.feedbackType === 'ok' ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200' : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'}">${st.feedback}</div>` : ''}
    `;

    openOverlayShell('⚡ 60 sn Eşleştirme Sprinti', 'Yazar–Eser ve Tarih Kronoloji hız antrenmanı', body);

    document.querySelectorAll('.v21-sprint-sub').forEach((btn) => {
      btn.addEventListener('click', () => startSprintMode(btn.getAttribute('data-sprint-sub')));
    });

    const restartBtn = document.getElementById('v21SprintRestartBtn');
    if (restartBtn) restartBtn.addEventListener('click', () => startSprintMode(st.subMode));

    document.querySelectorAll('.v21-author-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (st.finished) return;
        const pick = btn.getAttribute('data-author-opt');
        const q = st.question;
        if (pick === q.correct) {
          st.correct += 1;
          st.combo += 1;
          st.maxCombo = Math.max(st.maxCombo, st.combo);
          st.score += 10 + Math.min(st.combo, 5) * 2;
          st.feedback = `✅ Doğru! ${escapeHtml(q.prompt)} → ${escapeHtml(q.correct)} (${escapeHtml(q.note)})`;
          st.feedbackType = 'ok';
          recordScore('sprint_author', st.score, { correct: 1, incrementSession: false });
        } else {
          st.wrong += 1;
          st.combo = 0;
          st.feedback = `❌ Yanlış! ${escapeHtml(q.prompt)} → Doğrusu: ${escapeHtml(q.correct)}`;
          st.feedbackType = 'bad';
          recordScore('sprint_author', st.score, { wrong: 1, incrementSession: false });
        }
        st.question = pickAuthorQuestion();
        renderSprintMode();
      });
    });

    document.querySelectorAll('.v21-chrono-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (st.finished) return;
        const pick = btn.getAttribute('data-chrono-pick');
        const q = st.question;
        const ok = pick === q.earlier;
        const earlierEv = q.earlier === 'A' ? q.a : q.b;
        const laterEv = q.earlier === 'A' ? q.b : q.a;
        if (ok) {
          st.correct += 1;
          st.combo += 1;
          st.maxCombo = Math.max(st.maxCombo, st.combo);
          st.score += 10 + Math.min(st.combo, 5) * 2;
          st.feedback = `✅ Doğru! ${escapeHtml(earlierEv.event)} (${earlierEv.year}) → ${escapeHtml(laterEv.event)} (${laterEv.year})`;
          st.feedbackType = 'ok';
          recordScore('sprint_chrono', st.score, { correct: 1, incrementSession: false });
        } else {
          st.wrong += 1;
          st.combo = 0;
          st.feedback = `❌ Yanlış! Önce olan: ${escapeHtml(earlierEv.event)} (${earlierEv.year}), sonra: ${escapeHtml(laterEv.event)} (${laterEv.year})`;
          st.feedbackType = 'bad';
          recordScore('sprint_chrono', st.score, { wrong: 1, incrementSession: false });
        }
        st.question = pickChronoQuestion();
        renderSprintMode();
      });
    });
  }

  // =========================================================================
  // 7. MODE 3: TDK SPELLING TRUE/FALSE SPRINT + MY TRAP WORDS
  // =========================================================================

  function makeTdkRoundItem(entry) {
    const showCorrect = Math.random() >= 0.5;
    return {
      entry,
      shown: showCorrect ? entry.correct : entry.wrong,
      isCorrect: showCorrect
    };
  }

  function startTdkMode(tab = 'sprint', onlyTraps = false) {
    clearAllTimers();
    runtime.activeMode = 'tdk';
    const traps = getTdkTraps();
    let pool = TDK_WORDS;
    if (onlyTraps && traps.length > 0) {
      pool = traps.map((t) => TDK_WORDS.find((w) => w.id === t.id) || t);
    }
    runtime.state = {
      tab,
      onlyTraps,
      queue: shuffleArray(pool).map(makeTdkRoundItem),
      index: 0,
      correct: 0,
      wrong: 0,
      answered: false,
      feedback: '',
      lastOk: true
    };
    renderTdkMode();
  }

  function renderTdkMode() {
    const st = runtime.state;
    const traps = getTdkTraps();
    const stats = getStats();
    const best = stats.bestScores.tdk_sprint || 0;

    let contentHtml = '';
    if (st.tab === 'traps') {
      if (traps.length === 0) {
        contentHtml = `
          <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
            <p class="text-lg font-extrabold text-slate-800 dark:text-slate-100">Harika! Tuzak kelime listen boş.</p>
            <p class="mt-1 text-[15px] text-slate-600 dark:text-slate-400">Sprintte yanlış yaptığın her kelime otomatik olarak buraya kaydedilir.</p>
          </div>
        `;
      } else {
        contentHtml = `
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="text-[15px] font-bold text-slate-700 dark:text-slate-200">Toplam ${traps.length} tuzak kelime</p>
            <button id="v21PracticeTrapsBtn" type="button" class="min-h-[46px] rounded-xl bg-indigo-600 px-4 py-2 text-[15px] font-extrabold text-white hover:bg-indigo-700 transition">🎯 Sadece Tuzakları Çalış</button>
          </div>
          <div class="space-y-2.5">
            ${traps.map((t) => `
              <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-2 text-base font-extrabold">
                    <span class="text-emerald-700 dark:text-emerald-400">✅ ${escapeHtml(t.correct)}</span>
                    <span class="text-slate-400">/</span>
                    <span class="text-rose-600 line-through dark:text-rose-400">${escapeHtml(t.wrong)}</span>
                    <span class="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">${Number(t.mistakeCount) || 1} hata</span>
                  </div>
                  <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">${escapeHtml(t.rule)}</p>
                </div>
                <button type="button" data-remove-trap="${escapeHtml(t.id)}" class="v21-remove-trap min-h-[46px] shrink-0 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-extrabold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">Öğrendim ✓</button>
              </div>
            `).join('')}
          </div>
        `;
      }
    } else if (st.index >= st.queue.length) {
      contentHtml = `
        <div class="rounded-2xl border border-emerald-300 bg-emerald-50 p-6 text-center dark:border-emerald-800 dark:bg-emerald-950/40">
          <p class="text-2xl font-extrabold text-emerald-900 dark:text-emerald-200">🎉 TDK Sprinti Bitti!</p>
          <p class="mt-2 text-lg font-bold text-slate-800 dark:text-slate-100">Doğru: ${st.correct} • Yanlış: ${st.wrong} • Rekor: ${best}</p>
          <p class="mt-1 text-[15px] text-slate-600 dark:text-slate-300">Tuzak listendeki kelime sayısı: ${traps.length}</p>
          <div class="mt-5 flex flex-wrap justify-center gap-3">
            <button id="v21TdkRestartBtn" type="button" class="min-h-[48px] rounded-xl bg-indigo-600 px-6 py-2.5 text-base font-extrabold text-white hover:bg-indigo-700">🔄 Yeni Tur</button>
            <button id="v21TdkGoTrapsBtn" type="button" class="min-h-[48px] rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-base font-extrabold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">📌 Tuzaklarımı Gör</button>
          </div>
        </div>
      `;
    } else {
      const item = st.queue[st.index];
      contentHtml = `
        <div class="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div class="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-slate-500 dark:text-slate-400">
            <span>Kelime ${st.index + 1} / ${st.queue.length}${st.onlyTraps ? ' (Tuzak Tekrar)' : ''}</span>
            <span>✓ ${st.correct} • ✗ ${st.wrong} • Rekor: ${best}</span>
          </div>
          <p class="mt-5 text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Güncel TDK'ye göre bu yazım doğru mu?</p>
          <p class="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white break-words">${escapeHtml(item.shown)}</p>
          <div class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button id="v21TdkTrueBtn" type="button" ${st.answered ? 'disabled' : ''} class="min-h-[56px] rounded-2xl bg-emerald-600 px-6 py-3 text-lg font-extrabold text-white hover:bg-emerald-700 disabled:opacity-50 transition">✅ Doğru</button>
            <button id="v21TdkFalseBtn" type="button" ${st.answered ? 'disabled' : ''} class="min-h-[56px] rounded-2xl bg-rose-600 px-6 py-3 text-lg font-extrabold text-white hover:bg-rose-700 disabled:opacity-50 transition">❌ Yanlış</button>
          </div>
        </div>
        ${st.answered ? `
          <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${st.lastOk ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200' : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'}">
            <div class="min-w-0 flex-1 text-[15px] font-semibold break-words">${st.feedback}</div>
            <button id="v21TdkNextBtn" type="button" class="min-h-[48px] shrink-0 rounded-xl bg-slate-900 px-5 py-2.5 text-[15px] font-extrabold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700">Sonraki →</button>
          </div>
        ` : ''}
      `;
    }

    const body = `
      <div class="flex flex-wrap items-center gap-2">
        <button id="v21TdkTabSprint" type="button" class="min-h-[48px] rounded-xl px-4 py-2 text-[15px] font-extrabold transition ${st.tab === 'sprint' ? 'bg-indigo-600 text-white shadow' : 'border border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'}">✍️ Doğru / Yanlış (${TDK_WORDS.length})</button>
        <button id="v21TdkTabTraps" type="button" class="min-h-[48px] rounded-xl px-4 py-2 text-[15px] font-extrabold transition ${st.tab === 'traps' ? 'bg-indigo-600 text-white shadow' : 'border border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'}">📌 Benim Tuzak Kelimelerim (${traps.length})</button>
      </div>
      ${contentHtml}
    `;

    openOverlayShell('✍️ TDK Yazım Kuralları Sprinti', 'Güncel TDK kurallarına göre Doğru/Yanlış ve kişisel tuzak listesi', body);

    const tabSprint = document.getElementById('v21TdkTabSprint');
    if (tabSprint) tabSprint.addEventListener('click', () => startTdkMode('sprint', false));
    const tabTraps = document.getElementById('v21TdkTabTraps');
    if (tabTraps) tabTraps.addEventListener('click', () => { st.tab = 'traps'; renderTdkMode(); });

    const practiceTrapsBtn = document.getElementById('v21PracticeTrapsBtn');
    if (practiceTrapsBtn) practiceTrapsBtn.addEventListener('click', () => startTdkMode('sprint', true));

    const restartBtn = document.getElementById('v21TdkRestartBtn');
    if (restartBtn) restartBtn.addEventListener('click', () => startTdkMode('sprint', false));
    const goTrapsBtn = document.getElementById('v21TdkGoTrapsBtn');
    if (goTrapsBtn) goTrapsBtn.addEventListener('click', () => { st.tab = 'traps'; renderTdkMode(); });

    document.querySelectorAll('.v21-remove-trap').forEach((btn) => {
      btn.addEventListener('click', () => {
        removeTdkTrap(btn.getAttribute('data-remove-trap'));
        notify('Kelime tuzak listenden kaldırıldı ✓', 'success');
        renderTdkMode();
      });
    });

    const handleAnswer = (userSaysTrue) => {
      if (st.answered || st.index >= st.queue.length) return;
      const item = st.queue[st.index];
      const ok = userSaysTrue === item.isCorrect;
      st.answered = true;
      st.lastOk = ok;
      if (ok) {
        st.correct += 1;
        st.feedback = `✅ Harika! Doğru yazım: <strong>${escapeHtml(item.entry.correct)}</strong>. ${escapeHtml(item.entry.rule)}`;
        recordScore('tdk_sprint', st.correct, { correct: 1, incrementSession: false });
      } else {
        st.wrong += 1;
        addTdkTrap(item.entry);
        st.feedback = `❌ Dikkat! Tuzak listene eklendi. Doğru yazım: <strong>${escapeHtml(item.entry.correct)}</strong> (yanlış: ${escapeHtml(item.entry.wrong)}). ${escapeHtml(item.entry.rule)}`;
        recordScore('tdk_sprint', st.correct, { wrong: 1, incrementSession: false });
      }
      renderTdkMode();
    };

    const trueBtn = document.getElementById('v21TdkTrueBtn');
    if (trueBtn) trueBtn.addEventListener('click', () => handleAnswer(true));
    const falseBtn = document.getElementById('v21TdkFalseBtn');
    if (falseBtn) falseBtn.addEventListener('click', () => handleAnswer(false));

    const nextBtn = document.getElementById('v21TdkNextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        st.index += 1;
        st.answered = false;
        st.feedback = '';
        if (st.index >= st.queue.length) {
          recordScore('tdk_sprint', st.correct, { incrementSession: true });
        }
        renderTdkMode();
      });
    }
  }

  // =========================================================================
  // 8. MODE 4: AYT LITERATURE "WHICH PERIOD / MOVEMENT / AUTHOR?"
  // =========================================================================

  function startLitMode() {
    clearAllTimers();
    runtime.activeMode = 'lit';
    runtime.state = {
      queue: shuffleArray(LIT_CARDS).map((c) => ({ ...c, shuffledOpts: shuffleArray(c.options) })),
      index: 0,
      correct: 0,
      wrong: 0,
      selected: null
    };
    renderLitMode();
  }

  function renderLitMode() {
    const st = runtime.state;
    const stats = getStats();
    const best = stats.bestScores.lit_period || 0;
    const done = st.index >= st.queue.length;

    let contentHtml = '';
    if (done) {
      contentHtml = `
        <div class="rounded-2xl border border-emerald-300 bg-emerald-50 p-6 text-center dark:border-emerald-800 dark:bg-emerald-950/40">
          <p class="text-2xl font-extrabold text-emerald-900 dark:text-emerald-200">📜 Tur Tamamlandı!</p>
          <p class="mt-2 text-lg font-bold text-slate-800 dark:text-slate-100">Doğru: ${st.correct} / ${st.queue.length} • Rekor: ${best}</p>
          <button id="v21LitRestartBtn" type="button" class="mt-5 min-h-[48px] rounded-xl bg-indigo-600 px-6 py-2.5 text-base font-extrabold text-white hover:bg-indigo-700">🔄 Tekrar Oyna</button>
        </div>
      `;
    } else {
      const card = st.queue[st.index];
      const answered = st.selected !== null;
      contentHtml = `
        <div class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div class="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-slate-500 dark:text-slate-400">
            <span>Kart ${st.index + 1} / ${st.queue.length}</span>
            <span>✓ ${st.correct} • ✗ ${st.wrong} • Rekor: ${best}</span>
          </div>
          <p class="mt-4 text-sm font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">İpuçlarına göre bu hangi dönem, akım veya yazardır?</p>
          <ul class="mt-3 space-y-2 rounded-2xl border border-violet-100 bg-violet-50/70 p-4 text-base font-semibold text-slate-900 dark:border-violet-900/50 dark:bg-violet-950/30 dark:text-slate-100">
            ${card.clues.map((c) => `<li class="flex items-start gap-2"><span class="text-violet-600 dark:text-violet-400">•</span><span class="break-words">${escapeHtml(c)}</span></li>`).join('')}
          </ul>
          <div class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            ${card.shuffledOpts.map((opt, idx) => {
              let cls = 'border-slate-200 bg-slate-50 text-slate-900 hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white';
              if (answered) {
                if (opt === card.answer) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200';
                else if (opt === st.selected) cls = 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200';
                else cls = 'border-slate-200 bg-slate-50 text-slate-400 opacity-70 dark:border-slate-800 dark:bg-slate-900';
              }
              return `
                <button type="button" data-lit-opt="${escapeHtml(opt)}" ${answered ? 'disabled' : ''} class="v21-lit-opt min-h-[54px] rounded-2xl border-2 px-4 py-3 text-left text-base font-bold transition ${cls}">
                  <span class="mr-2 font-extrabold">${OPTION_LETTERS[idx]})</span>${escapeHtml(opt)}
                </button>
              `;
            }).join('')}
          </div>
        </div>
        ${answered ? `
          <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${st.selected === card.answer ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200' : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'}">
            <div class="min-w-0 flex-1 text-[15px] font-semibold break-words">${st.selected === card.answer ? '✅ Doğru!' : `❌ Doğrusu: <strong>${escapeHtml(card.answer)}</strong>.`} ${escapeHtml(card.note)}</div>
            <button id="v21LitNextBtn" type="button" class="min-h-[48px] shrink-0 rounded-xl bg-slate-900 px-5 py-2.5 text-[15px] font-extrabold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700">${st.index + 1 >= st.queue.length ? 'Sonucu Gör →' : 'Sonraki Kart →'}</button>
          </div>
        ` : ''}
      `;
    }

    openOverlayShell('📜 Hangi Dönem / Akım / Yazar?', `${LIT_CARDS.length} ÖSYM tarzı AYT Edebiyat ipucu kartı`, contentHtml);

    const restartBtn = document.getElementById('v21LitRestartBtn');
    if (restartBtn) restartBtn.addEventListener('click', startLitMode);

    document.querySelectorAll('.v21-lit-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (st.selected !== null || done) return;
        const opt = btn.getAttribute('data-lit-opt');
        const card = st.queue[st.index];
        st.selected = opt;
        if (opt === card.answer) {
          st.correct += 1;
          recordScore('lit_period', st.correct, { correct: 1, incrementSession: false });
        } else {
          st.wrong += 1;
          recordScore('lit_period', st.correct, { wrong: 1, incrementSession: false });
        }
        renderLitMode();
      });
    });

    const nextBtn = document.getElementById('v21LitNextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        st.index += 1;
        st.selected = null;
        if (st.index >= st.queue.length) {
          recordScore('lit_period', st.correct, { incrementSession: true });
        }
        renderLitMode();
      });
    }
  }

  // =========================================================================
  // 9. MODE 5: 2-MINUTE PARAGRAPH EYE & FOCUS WARMUP
  // =========================================================================

  function chunkTextToBlocks(text, wordsPerBlock) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    const blocks = [];
    for (let i = 0; i < words.length; i += wordsPerBlock) {
      blocks.push(words.slice(i, i + wordsPerBlock).join(' '));
    }
    return blocks;
  }

  function startEyeMode(passageIdx = 0) {
    clearAllTimers();
    runtime.activeMode = 'eye';
    const p = EYE_PASSAGES[passageIdx % EYE_PASSAGES.length];
    const blocks = chunkTextToBlocks(p.text, 3);
    runtime.state = {
      passageIdx: passageIdx % EYE_PASSAGES.length,
      wpm: 280,
      timeLeft: 120,
      blocks,
      blockIdx: 0,
      running: false,
      showQuestion: false,
      selectedOpt: null
    };
    renderEyeMode();
  }

  function stopEyeLoops() {
    while (runtime.timers.length) clearInterval(runtime.timers.pop());
  }

  function startEyeLoops() {
    stopEyeLoops();
    const st = runtime.state;
    const blockWords = 3;
    const intervalMs = Math.max(250, Math.round((blockWords / st.wpm) * 60000));

    trackInterval(() => {
      if (runtime.activeMode !== 'eye' || !st.running || st.showQuestion) return;
      st.timeLeft -= 1;
      if (st.timeLeft <= 0) {
        st.timeLeft = 0;
        st.running = false;
        st.showQuestion = true;
        stopEyeLoops();
        renderEyeMode();
        return;
      }
      const el = document.getElementById('v21EyeTimer');
      if (el) el.textContent = formatClock(st.timeLeft);
    }, 1000);

    trackInterval(() => {
      if (runtime.activeMode !== 'eye' || !st.running || st.showQuestion) return;
      st.blockIdx += 1;
      if (st.blockIdx >= st.blocks.length) {
        st.blockIdx = 0;
      }
      const displayEl = document.getElementById('v21EyeBlock');
      const progEl = document.getElementById('v21EyeProgress');
      if (displayEl) displayEl.textContent = st.blocks[st.blockIdx] || '';
      if (progEl) progEl.textContent = `${st.blockIdx + 1} / ${st.blocks.length}`;
    }, intervalMs);
  }

  function renderEyeMode() {
    const st = runtime.state;
    const p = EYE_PASSAGES[st.passageIdx];

    let stageHtml = '';
    if (st.showQuestion) {
      const answered = st.selectedOpt !== null;
      stageHtml = `
        <div class="rounded-2xl border border-indigo-200 bg-white p-5 sm:p-6 shadow-sm dark:border-indigo-900/60 dark:bg-slate-900">
          <p class="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Hızlı Ana Fikir Kontrolü</p>
          <p class="mt-2 text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">${escapeHtml(p.question)}</p>
          <div class="mt-4 space-y-2.5">
            ${p.options.map((opt, idx) => {
              let cls = 'border-slate-200 bg-slate-50 text-slate-900 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white';
              if (answered) {
                if (idx === p.correctIndex) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200';
                else if (idx === st.selectedOpt) cls = 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200';
              }
              return `<button type="button" data-eye-opt="${idx}" ${answered ? 'disabled' : ''} class="v21-eye-opt flex min-h-[50px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[15px] sm:text-base font-bold transition ${cls}"><span>${OPTION_LETTERS[idx]})</span><span class="break-words">${escapeHtml(opt)}</span></button>`;
            }).join('')}
          </div>
          ${answered ? `
            <div class="mt-4 rounded-xl bg-slate-100 p-4 text-[15px] font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-100">
              ${st.selectedOpt === p.correctIndex ? '✅ Doğru yakaladın!' : '❌ Ana fikir farklıydı.'} ${escapeHtml(p.explanation)}
            </div>
            <div class="mt-4 flex flex-wrap gap-2">
              <button id="v21EyeNextPassageBtn" type="button" class="min-h-[48px] rounded-xl bg-indigo-600 px-5 py-2.5 text-[15px] font-extrabold text-white hover:bg-indigo-700">Sonraki Metin →</button>
              <button id="v21EyeRestartBtn" type="button" class="min-h-[48px] rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-[15px] font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">Tekrar Oku</button>
            </div>
          ` : ''}
        </div>
      `;
    } else {
      stageHtml = `
        <div class="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div class="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-slate-500 dark:text-slate-400">
            <span>${escapeHtml(p.title)}</span>
            <span id="v21EyeProgress">${st.blockIdx + 1} / ${st.blocks.length}</span>
          </div>
          <div class="my-8 flex min-h-[140px] items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 px-4 dark:border-indigo-900/60 dark:bg-indigo-950/20">
            <span id="v21EyeBlock" class="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white break-words">${escapeHtml(st.blocks[st.blockIdx] || '')}</span>
          </div>
          <div class="flex flex-wrap items-center justify-center gap-3">
            <button id="v21EyeToggleBtn" type="button" class="min-h-[48px] rounded-xl bg-indigo-600 px-6 py-2.5 text-base font-extrabold text-white hover:bg-indigo-700 transition">${st.running ? '⏸️ Duraklat' : '▶️ Başlat'}</button>
            <button id="v21EyeFinishNowBtn" type="button" class="min-h-[48px] rounded-xl border border-emerald-400 bg-emerald-50 px-5 py-2.5 text-[15px] font-extrabold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">🧠 Kontrol Sorusuna Geç</button>
          </div>
        </div>
      `;
    }

    const body = `
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-sm font-bold text-slate-600 dark:text-slate-300">Hız:</span>
          ${[200, 280, 350].map((wpm) => `
            <button type="button" data-eye-wpm="${wpm}" class="v21-eye-wpm min-h-[44px] rounded-xl px-3.5 py-2 text-sm font-extrabold transition ${st.wpm === wpm ? 'bg-indigo-600 text-white' : 'border border-slate-300 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'}">${wpm} k/dk</button>
          `).join('')}
        </div>
        <div class="flex items-center gap-3">
          <span class="rounded-xl bg-slate-100 px-3.5 py-2 text-base font-extrabold tabular-nums dark:bg-slate-800" id="v21EyeTimer">${formatClock(st.timeLeft)}</span>
          <button id="v21EyeSwitchBtn" type="button" class="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">Metin Değiştir</button>
        </div>
      </div>
      ${stageHtml}
    `;

    openOverlayShell('👁️ 2 Dk Paragraf Göz & Odak Isınması', '2–3 kelimelik ritmik bloklarla odak ve hız ısınması', body);

    document.querySelectorAll('.v21-eye-wpm').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.wpm = Number(btn.getAttribute('data-eye-wpm')) || 280;
        if (st.running) startEyeLoops();
        renderEyeMode();
      });
    });

    const switchBtn = document.getElementById('v21EyeSwitchBtn');
    if (switchBtn) switchBtn.addEventListener('click', () => startEyeMode((st.passageIdx + 1) % EYE_PASSAGES.length));

    const toggleBtn = document.getElementById('v21EyeToggleBtn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        st.running = !st.running;
        if (st.running) startEyeLoops();
        else stopEyeLoops();
        renderEyeMode();
      });
    }

    const finishNowBtn = document.getElementById('v21EyeFinishNowBtn');
    if (finishNowBtn) {
      finishNowBtn.addEventListener('click', () => {
        st.running = false;
        stopEyeLoops();
        st.showQuestion = true;
        renderEyeMode();
      });
    }

    document.querySelectorAll('.v21-eye-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (st.selectedOpt !== null) return;
        st.selectedOpt = Number(btn.getAttribute('data-eye-opt'));
        const ok = st.selectedOpt === p.correctIndex;
        recordScore('eye_warmup', ok ? st.wpm : 0, {
          correct: ok ? 1 : 0,
          wrong: ok ? 0 : 1,
          incrementSession: true
        });
        renderEyeMode();
      });
    });

    const nextPBtn = document.getElementById('v21EyeNextPassageBtn');
    if (nextPBtn) nextPBtn.addEventListener('click', () => startEyeMode((st.passageIdx + 1) % EYE_PASSAGES.length));
    const restartBtn = document.getElementById('v21EyeRestartBtn');
    if (restartBtn) restartBtn.addEventListener('click', () => startEyeMode(st.passageIdx));
  }

  // =========================================================================
  // 10. MODE 6: HANDS-FREE HEADPHONE VOICE REVIEW
  // =========================================================================

  function buildVoiceDeck(source) {
    if (source === 'pool') {
      const pool = getGlobalQuestions();
      if (pool.length > 0) {
        return shuffleArray(pool).map((q) => {
          const opts = Array.isArray(q.siklar) ? q.siklar : [];
          const ansIdx = Number(q.dogru);
          const ansText = opts[ansIdx] != null ? opts[ansIdx] : '';
          return {
            q: String(q.soru || ''),
            a: ansText ? `${OPTION_LETTERS[ansIdx] || ''} şıkkı: ${ansText}` : 'Cevap metni yok.',
            exp: String(q.cozum || q.aciklama || '')
          };
        }).filter((c) => c.q);
      }
    }
    return shuffleArray(BUILTIN_VOICE_CARDS);
  }

  function startVoiceMode() {
    clearAllTimers();
    runtime.activeMode = 'voice';
    const hasPool = getGlobalQuestions().length > 0;
    const source = hasPool ? 'pool' : 'builtin';
    runtime.state = {
      source,
      hasPool,
      deck: buildVoiceDeck(source),
      index: 0,
      waitSeconds: 4,
      waitRemaining: 0,
      phase: 'idle', // idle | reading_q | waiting | reading_a | paused
      running: false
    };
    renderVoiceMode();
  }

  function stopVoiceCycle() {
    runtime.voiceToken += 1;
    while (runtime.timers.length) clearInterval(runtime.timers.pop());
    while (runtime.timeouts.length) clearTimeout(runtime.timeouts.pop());
    stopVoiceSafely();
  }

  function runVoiceStep() {
    const st = runtime.state;
    if (runtime.activeMode !== 'voice' || !st.running || st.deck.length === 0) return;
    stopVoiceCycle();
    const myToken = runtime.voiceToken;
    const card = st.deck[st.index % st.deck.length];
    st.phase = 'reading_q';
    st.waitRemaining = st.waitSeconds;
    renderVoiceMode();

    speakTextSafely(`Soru: ${card.q}`, 1.0, () => {
      if (runtime.activeMode !== 'voice' || runtime.voiceToken !== myToken || !st.running) return;
      st.phase = 'waiting';
      st.waitRemaining = st.waitSeconds;
      renderVoiceMode();

      trackInterval(() => {
        if (runtime.activeMode !== 'voice' || runtime.voiceToken !== myToken || !st.running) return;
        st.waitRemaining -= 1;
        const cntEl = document.getElementById('v21VoiceWaitCount');
        if (cntEl) cntEl.textContent = `${Math.max(0, st.waitRemaining)} sn`;
        if (st.waitRemaining <= 0) {
          while (runtime.timers.length) clearInterval(runtime.timers.pop());
          st.phase = 'reading_a';
          renderVoiceMode();
          const answerSpeech = card.exp ? `Cevap: ${card.a}. Açıklama: ${card.exp}` : `Cevap: ${card.a}`;
          speakTextSafely(answerSpeech, 1.0, () => {
            if (runtime.activeMode !== 'voice' || runtime.voiceToken !== myToken || !st.running) return;
            recordScore(null, 0, { voiceHeard: 1, incrementSession: false });
            trackTimeout(() => {
              if (runtime.activeMode !== 'voice' || runtime.voiceToken !== myToken || !st.running) return;
              st.index = (st.index + 1) % st.deck.length;
              runVoiceStep();
            }, 600);
          });
        }
      }, 1000);
    });
  }

  function renderVoiceMode() {
    const st = runtime.state;
    const card = st.deck[st.index % st.deck.length] || { q: 'Kart bulunamadı.', a: '', exp: '' };
    const phaseLabel = {
      idle: 'Başlamak için oynat tuşuna bas',
      paused: 'Duraklatıldı',
      reading_q: '🔊 Soru sesli okunuyor...',
      waiting: '🤔 Düşünme süresi...',
      reading_a: '✅ Cevap ve açıklama okunuyor...'
    }[st.phase] || '';

    const body = `
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" data-voice-src="pool" ${st.hasPool ? '' : 'disabled'} class="v21-voice-src min-h-[44px] rounded-xl px-3.5 py-2 text-sm font-bold ${st.source === 'pool' ? 'bg-indigo-600 text-white' : 'border border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'} disabled:opacity-40">Soru Havuzum (${getGlobalQuestions().length})</button>
          <button type="button" data-voice-src="builtin" class="v21-voice-src min-h-[44px] rounded-xl px-3.5 py-2 text-sm font-bold ${st.source === 'builtin' ? 'bg-indigo-600 text-white' : 'border border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'}">Hızlı EA Kartları (${BUILTIN_VOICE_CARDS.length})</button>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-sm font-bold text-slate-600 dark:text-slate-300">Bekleme:</span>
          ${[3, 4, 5, 6].map((sec) => `
            <button type="button" data-voice-wait="${sec}" class="v21-voice-wait min-h-[44px] min-w-[44px] rounded-xl px-2.5 py-1.5 text-sm font-extrabold ${st.waitSeconds === sec ? 'bg-amber-500 text-slate-950' : 'border border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'}">${sec}s</button>
          `).join('')}
        </div>
      </div>

      <div class="rounded-2xl border border-indigo-200 bg-white p-6 text-center shadow-sm dark:border-indigo-900/60 dark:bg-slate-900">
        <div class="flex items-center justify-between text-sm font-bold text-slate-500 dark:text-slate-400">
          <span>Kart ${st.index + 1} / ${st.deck.length}</span>
          <span>${phaseLabel}</span>
        </div>
        <p class="mt-5 text-xl sm:text-2xl font-extrabold leading-snug text-slate-900 dark:text-white break-words">${escapeHtml(card.q)}</p>

        ${st.phase === 'waiting' ? `
          <div class="mx-auto mt-5 flex h-24 w-24 items-center justify-center rounded-full border-4 border-amber-400 bg-amber-50 text-2xl font-extrabold tabular-nums text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            <span id="v21VoiceWaitCount">${st.waitRemaining} sn</span>
          </div>
        ` : ''}

        ${st.phase === 'reading_a' ? `
          <div class="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-left dark:border-emerald-800 dark:bg-emerald-950/40">
            <p class="text-lg font-extrabold text-emerald-900 dark:text-emerald-200">✅ ${escapeHtml(card.a)}</p>
            ${card.exp ? `<p class="mt-1.5 text-[15px] text-slate-700 dark:text-slate-200">${escapeHtml(card.exp)}</p>` : ''}
          </div>
        ` : ''}

        <div class="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <button id="v21VoicePlayPauseBtn" type="button" class="min-h-[48px] rounded-xl bg-indigo-600 px-5 py-3 text-base font-extrabold text-white hover:bg-indigo-700 transition">${st.running ? '⏸️ Duraklat' : '▶️ Başlat'}</button>
          <button id="v21VoiceNextBtn" type="button" class="min-h-[48px] rounded-xl border border-slate-300 bg-slate-100 px-5 py-3 text-base font-extrabold text-slate-800 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">⏭️ Sonraki</button>
          <button id="v21VoiceStopBtn" type="button" class="col-span-2 sm:col-span-1 min-h-[48px] rounded-xl bg-rose-600 px-5 py-3 text-base font-extrabold text-white hover:bg-rose-700 transition">⏹️ Bitir</button>
        </div>
      </div>
      <p class="text-sm text-slate-500 dark:text-slate-400">tr-TR ses motoru (<code>window.YksVoice</code>) kullanılır. Yürürken veya gözlerini dinlendirirken ekran kapalı olmasa da eller serbest tekrar yapabilirsin.</p>
    `;

    openOverlayShell('🎧 Kulaklıkla Eller Serbest Sesli Tekrar', 'Soru oku → düşünme sayacı → cevap + açıklama → sonraki kart', body);

    document.querySelectorAll('.v21-voice-src').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-voice-src');
        if (src === 'pool' && !st.hasPool) return;
        stopVoiceCycle();
        st.source = src;
        st.deck = buildVoiceDeck(src);
        st.index = 0;
        st.running = false;
        st.phase = 'idle';
        renderVoiceMode();
      });
    });

    document.querySelectorAll('.v21-voice-wait').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.waitSeconds = Number(btn.getAttribute('data-voice-wait')) || 4;
        renderVoiceMode();
      });
    });

    const playPauseBtn = document.getElementById('v21VoicePlayPauseBtn');
    if (playPauseBtn) {
      playPauseBtn.addEventListener('click', () => {
        if (st.running) {
          st.running = false;
          st.phase = 'paused';
          stopVoiceCycle();
          renderVoiceMode();
        } else {
          st.running = true;
          runVoiceStep();
        }
      });
    }

    const nextBtn = document.getElementById('v21VoiceNextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        stopVoiceCycle();
        st.index = (st.index + 1) % st.deck.length;
        if (st.running) runVoiceStep();
        else {
          st.phase = 'idle';
          renderVoiceMode();
        }
      });
    }

    const stopBtn = document.getElementById('v21VoiceStopBtn');
    if (stopBtn) {
      stopBtn.addEventListener('click', () => {
        recordScore(null, 0, { incrementSession: true });
        closeMode();
      });
    }
  }

  // =========================================================================
  // 11. MODE ROUTER & SLOT RENDERING (#v21ArenaSlot)
  // =========================================================================

  function openMode(mode, option) {
    switch (mode) {
      case 'map':
        startMapMode(option === 'world' ? 'world' : 'turkey');
        return true;
      case 'sprint':
        startSprintMode(option === 'chrono' ? 'chrono' : 'author');
        return true;
      case 'tdk':
        startTdkMode(option === 'traps' ? 'traps' : 'sprint', option === 'onlyTraps');
        return true;
      case 'lit':
        startLitMode();
        return true;
      case 'eye':
        startEyeMode(Number(option) || 0);
        return true;
      case 'voice':
        startVoiceMode();
        return true;
      default:
        return false;
    }
  }

  function renderSlot() {
    if (typeof document === 'undefined') return;
    const slot = document.getElementById('v21ArenaSlot');
    if (!slot) return;

    const stats = getStats();
    const trapCount = getTdkTraps().length;

    const cards = [
      {
        mode: 'map',
        icon: '🗺️',
        title: 'Kör Harita (TR + Dünya)',
        desc: `Türkiye (${TURKEY_POINTS.length}) ve Dünya (${WORLD_POINTS.length}) ÖSYM noktalarıyla tıklanabilir SVG harita.`,
        badge: `TR: ${stats.bestScores.map_turkey} • Dünya: ${stats.bestScores.map_world}`
      },
      {
        mode: 'sprint',
        icon: '⚡',
        title: '60 sn Eşleştirme Sprinti',
        desc: `Yazar–Eser (${AUTHOR_WORK_PAIRS.length} çift) ve Tarih Kronoloji (${CHRONOLOGY_EVENTS.length} olay).`,
        badge: `Yazar: ${stats.bestScores.sprint_author} • Tarih: ${stats.bestScores.sprint_chrono}`
      },
      {
        mode: 'tdk',
        icon: '✍️',
        title: 'TDK Yazım Sprinti',
        desc: `${TDK_WORDS.length} güncel tuzak kelime ve kişisel "Benim Tuzak Kelimelerim" listesi.`,
        badge: trapCount > 0 ? `${trapCount} Tuzak Kelime` : `Rekor: ${stats.bestScores.tdk_sprint}`
      },
      {
        mode: 'lit',
        icon: '📜',
        title: 'Hangi Dönem / Akım?',
        desc: `${LIT_CARDS.length} ipucu kartıyla AYT Edebiyat dönem, akım ve yazar tahmini.`,
        badge: `Rekor: ${stats.bestScores.lit_period}`
      },
      {
        mode: 'eye',
        icon: '👁️',
        title: '2 Dk Paragraf Göz Isınması',
        desc: '200 / 280 / 350 kelime/dk ritmik blok okuma + ana fikir kontrol sorusu.',
        badge: stats.bestScores.eye_warmup > 0 ? `En hızlı: ${stats.bestScores.eye_warmup} k/dk` : '5 Metin'
      },
      {
        mode: 'voice',
        icon: '🎧',
        title: 'Eller Serbest Sesli Tekrar',
        desc: 'tr-TR sesli soru okuma, 3–6 sn düşünme sayacı ve otomatik cevap geçişi.',
        badge: `${stats.totals.voiceCardsHeard} kart dinlendi`
      }
    ];

    slot.classList.remove('hidden');
    slot.innerHTML = `
      <div class="mt-5 space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span class="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">🏟️ 0-Token Çevrimdışı Antrenman</span>
            <h2 class="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">EA Antrenman Arenası &amp; Sesli Tekrar</h2>
            <p class="mt-1 text-[15px] text-slate-600 dark:text-slate-300">Herhangi bir karta dokun; ilgili mod ferah tam ekran sayfasında açılsın.</p>
          </div>
          <span class="rounded-xl bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">${stats.totals.sessionsPlayed} tur tamamlandı</span>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          ${cards.map((c) => `
            <button type="button" data-arena-mode="${c.mode}" class="v21-arena-card flex min-h-[132px] flex-col items-start justify-between gap-2.5 rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5 text-left shadow-sm transition hover:border-indigo-400 hover:shadow dark:border-slate-800 dark:from-slate-800/70 dark:to-slate-900 dark:hover:border-indigo-600">
              <div class="flex w-full items-start justify-between gap-2">
                <span class="text-2xl leading-none">${c.icon}</span>
                <span class="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">${escapeHtml(c.badge)}</span>
              </div>
              <div class="space-y-1">
                <h3 class="text-base font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(c.title)}</h3>
                <p class="text-[14px] leading-snug text-slate-600 dark:text-slate-300 break-words">${escapeHtml(c.desc)}</p>
              </div>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    slot.querySelectorAll('.v21-arena-card').forEach((btn) => {
      btn.addEventListener('click', () => openMode(btn.getAttribute('data-arena-mode')));
    });
  }

  // =========================================================================
  // 12. PUBLIC API (window.YksArena) & BOOTSTRAP
  // =========================================================================

  const api = {
    openMode,
    closeMode,
    getTdkTraps,
    addTdkTrap,
    removeTdkTrap,
    getStats,
    recordScore,
    compareChronology
  };

  if (typeof window !== 'undefined') {
    window.YksArena = api;
  } else if (typeof globalThis !== 'undefined') {
    globalThis.YksArena = api;
  }

  function init() {
    if (typeof document === 'undefined') return;
    renderSlot();
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && runtime.activeMode) {
        closeMode();
      }
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})();
