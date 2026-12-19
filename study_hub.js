(function () {
  'use strict';

  const STORAGE_KEY = 'yks_ea_study_hub_v1';
  const QUESTIONS_KEY = 'yks_ea_questions_v1';
  const SUBJECTS = [
    'TYT Dil Bilgisi',
    'AYT Edebiyat',
    'AYT Tarih-1',
    'AYT Coğrafya-1',
    'TYT Sosyal'
  ];

  // =========================================================================
  // 1. DATA CATALOGS (OFFLINE 2027 MEB)
  // =========================================================================

  const TOPICS = [
    // --- TYT Dil Bilgisi (4) ---
    {
      id: 'db_ses_olaylari',
      subject: 'TYT Dil Bilgisi',
      title: 'Ses Olayları',
      searchKeywords: ['ses olayı', 'ünlü düşmesi', 'ünsüz benzeşmesi', 'yumuşama', 'daralma'],
      favorites: [
        'Ünlü düşmesi: türetilirken (oyna-, ilerle-, kavşak) ve birleşik fiillerde (kaybetti, sabretti) sık sorulur.',
        'Ünsüz benzeşmesi (sertleşme): Fıstıkçı Şahap + c,d,g → ç,t,k (kitapçı, 1923’te).',
        'Ünlü daralması: yalnızca "-yor" ekinin daralttığı geniş ünlüler + "de-/ye-/ne" (diyor, yiyecek, niye).'
      ],
      traps: [
        '"Geliyor, seviyor, bakıyor" sözcüklerinde daralma YOKTUR; "ı/i" yardımcı ünlüdür.',
        'Özel adlarda yumuşama yazıda gösterilmez (Zonguldak’ı), sadece okunuşta hissedilir.'
      ],
      goldenTip: 'Sözcüğü kök + ek diye parçala; ek ünlüyle mi yoksa c,d,g ile mi başlıyor diye tek tek kontrol et.',
      feynmanConcepts: [
        { label: 'Ünlü düşmesi', stems: ['unlu dus', 'hece dus', 'kaybet', 'sabret', 'kavsak', 'ilerle'] },
        { label: 'Ünsüz benzeşmesi (sertleşme)', stems: ['benzesme', 'sertlesme', 'fistikci sahap'] },
        { label: 'Ünsüz yumuşaması', stems: ['yumusama', 'degisim', 'p c t k', 'b c d g'] },
        { label: 'Ünlü daralması', stems: ['daralma', 'yor', 'diyor', 'yiyor', 'niye'] },
        { label: 'Ünsüz türemesi', stems: ['tureme', 'ikizlesme', 'hisset', 'affet', 'reddet'] }
      ]
    },
    {
      id: 'db_yazim_kurallari',
      subject: 'TYT Dil Bilgisi',
      title: 'Yazım Kuralları (TDK)',
      searchKeywords: ['yazım', 'TDK', 'bitişik', 'ayrı', 'büyük harf', 'bağlaç'],
      favorites: [
        'Büyük harfler: tarihî olay/dönem adları (Kurtuluş Savaşı), kurum adları ve yer-yön (Doğu Anadolu vs doğusu).',
        'Bitişik/ayrı: "şey" her zaman ayrı; "birçok/birkaç/hiçbir" bitişik; "pek çok/herhangi bir" ayrı.',
        'Birleşik fiil: ses olayı varsa bitişik (hissetmek, kaybolmak), yoksa ayrı (terk etmek, fark etmek).'
      ],
      traps: [
        'TDK güncel yazımlar: "ünvan" (eski: unvan), "yeşilzeytin", "siyahzeytin", "günaydın", "başvurmak".',
        'Kurum ve kuruluş adlarına gelen ekler kesme işaretiyle AYRILMAZ (Türkiye Büyük Millet Meclisinin).'
      ],
      goldenTip: '"-de" ve "ki"yi cümleden çıkar: anlam bozulmuyorsa bağlaçtır (ayrı), bozuluyorsa ektir (bitişik).',
      feynmanConcepts: [
        { label: 'Bitişik / ayrı yazım', stems: ['bitisik', 'ayri', 'sey', 'bircok', 'pek cok'] },
        { label: 'Bağlaç de / ki', stems: ['baglac', 'de', 'ki', 'cikar'] },
        { label: 'Birleşik fiiller', stems: ['yardimci fiil', 'ses olay', 'terk et', 'hisset', 'kaybol'] },
        { label: 'Büyük harf ve kesme işareti', stems: ['buyuk harf', 'kesme', 'kurum', 'ozel ad'] }
      ]
    },
    {
      id: 'db_noktalama',
      subject: 'TYT Dil Bilgisi',
      title: 'Noktalama İşaretleri',
      searchKeywords: ['noktalama', 'virgül', 'noktalı virgül', 'iki nokta', 'üç nokta'],
      favorites: [
        'Noktalı virgül (;): kendi içinde virgül bulunan tür/takımları veya sıralı cümleleri ayırmak için kullanılır.',
        'İki nokta (:): örnek verilecekse küçük harf (sayı/özel ad hariç), tam cümle açıklanacaksa büyük harfle başlanır.',
        'Virgül (,) gelmeyen yerler: şart eki (-se/-sa), tekil zarf-fiil, "ve/ya da/hem…hem", isim/sıfat tamlaması arası.'
      ],
      traps: [
        'Virgül olmadan noktalı virgül (;) KULLANILMAZ; önce cümlede en az bir virgül olmalı.',
        'Soru anlamı taşısa da "mı" zarf-fiil görevindeyse ("Geldi mi işler biter.") sona soru işareti konmaz.'
      ],
      goldenTip: 'ÖSYM boşluklu sorularda önce virgülün yasak olduğu yerleri ele, sonra ";" ile ":" ayrımına bak.',
      feynmanConcepts: [
        { label: 'Noktalı virgül görevi', stems: ['noktali virgul', 'tur takim', 'sirali cumle'] },
        { label: 'İki nokta büyük/küçük harf', stems: ['iki nokta', 'ornek', 'aciklama', 'buyuk harf'] },
        { label: 'Virgülün yasak olduğu yerler', stems: ['zarf-fiil', 'zarf fiil', 'sart', 'tamlama', 'baglac'] },
        { label: 'Üç nokta ve soru işareti', stems: ['uc nokta', 'soru isareti', 'tamamlanmamis'] }
      ]
    },
    {
      id: 'db_fiilimsi_ogeler',
      subject: 'TYT Dil Bilgisi',
      title: 'Fiilimsiler & Cümlenin Ögeleri',
      searchKeywords: ['fiilimsi', 'isim-fiil', 'sıfat-fiil', 'zarf-fiil', 'özne', 'nesne', 'yüklem'],
      favorites: [
        'Fiilimsi ekleri: İsim-fiil (-ma/-iş/-mak), Sıfat-fiil (-an/-ası/-mez/-ar/-dik/-ecek/-miş), Zarf-fiil (-ıp/-arak/-ken/-ince...).',
        'Öge bulma sırası: Yüklem → Özne ("kim/ne") → Nesne ("ne/neyi/kimi") → Yer Tamlayıcısı → Zarf Tamlayıcısı.',
        'Tamlamalar, deyimler, birleşik fiiller ve fiilimsi grupları ögeler ayrılırken ASLA bölünmez.'
      ],
      traps: [
        '"Dolma, dondurma, çakmak, görüş" gibi kalıcı adlar fiilimsi DEĞİLDİR; olumsuzluk eki (-ma) almazlar.',
        'Sıfat-fiil ekleri (-miş, -ecek, -ar, -mez) yüklemde kip eki olursa fiilimsi sayılmaz.'
      ],
      goldenTip: 'Özne ile belirtisiz nesneyi karıştırmamak için önce özneyi sor ("olan kim/ne?"), sonra nesneyi bul.',
      feynmanConcepts: [
        { label: 'Üç fiilimsi türü', stems: ['isim-fiil', 'isim fiil', 'sifat-fiil', 'sifat fiil', 'zarf-fiil', 'zarf fiil'] },
        { label: 'Kalıcı ad farkı', stems: ['kalici ad', 'kalici isim', 'olumsuz'] },
        { label: 'Öge bulma sırası', stems: ['yuklem', 'ozne', 'nesne', 'tumlec'] },
        { label: 'Söz öbeklerinin bölünmemesi', stems: ['tamlama', 'bolunmez', 'deyim'] }
      ]
    },

    // --- AYT Edebiyat (5) ---
    {
      id: 'ed_tanzimat',
      subject: 'AYT Edebiyat',
      title: 'Tanzimat Edebiyatı (1. & 2. Dönem)',
      searchKeywords: ['Tanzimat', 'Şinasi', 'Namık Kemal', 'Ziya Paşa', 'Recaizade', 'Abdülhak Hamit'],
      favorites: [
        '1. Dönem: "Sanat toplum için"; vatan, hürriyet, adalet temaları; gazete ve ilkler (Şinasi, Namık Kemal, Ziya Paşa).',
        '2. Dönem: "Sanat sanat için"; baskı ortamında bireysel temalar, realizm/natüralizm geçişi (Recaizade, Abdülhak Hamit, Sami Paşazade).',
        'Kritik ilkler: Şair Evlenmesi (ilk tiyatro), İntibah (ilk edebî roman), Araba Sevdası (ilk realist roman), Karabibik (ilk köy romanı).'
      ],
      traps: [
        'Şinasi’nin Şair Evlenmesi tek perdelik komedidir; sahnelenen ilk tiyatro ise Namık Kemal’in Vatan yahut Silistre’sidir.',
        'Ziya Paşa "Şiir ve İnşa"da halk şiirini savunup "Harabat"ta divan şiirine dönmesiyle çelişkili tutumuyla sorulur.'
      ],
      goldenTip: '1. Dönem "meydanda gazete okuyan", 2. Dönem "evde bireysel roman yazan" kuşak olarak kodla.',
      feynmanConcepts: [
        { label: 'Sanat anlayışı farkı', stems: ['toplum icin', 'sanat icin', 'bireysel', 'siyasi'] },
        { label: '1. Dönem öncüleri', stems: ['sinasi', 'namik kemal', 'ziya pasa', 'ahmet mithat'] },
        { label: '2. Dönem öncüleri', stems: ['recaizade', 'abdulhak hamit', 'sami pasazade', 'nabizade'] },
        { label: 'İlk eserler', stems: ['sair evlenmesi', 'intibah', 'araba sevdasi', 'karabibik', 'tazzuk'] }
      ]
    },
    {
      id: 'ed_servetifunun_fecriati',
      subject: 'AYT Edebiyat',
      title: 'Servet-i Fünun & Fecr-i Ati',
      searchKeywords: ['Servet-i Fünun', 'Fecr-i Ati', 'Tevfik Fikret', 'Halit Ziya', 'Mehmet Rauf', 'Ahmet Haşim'],
      favorites: [
        'Servet-i Fünun: "Sanat sanat için", ağır/süslü dil, salon romanı, serbest müstezat ve mensur şiir (Tevfik Fikret, Cenap Şahabettin, Halit Ziya).',
        'Teknik açıdan ilk Batılı romanlar: Mai ve Siyah, Aşk-ı Memnu (Halit Ziya); ilk psikolojik roman Eylül (Mehmet Rauf).',
        'Fecr-i Ati (1909): Türk edebiyatında ilk beyannameyi yayımlayan topluluk; "Sanat şahsi ve muhteremdir" — en güçlü ismi Ahmet Haşim.'
      ],
      traps: [
        'Hüseyin Rahmi Gürpınar ve Ahmet Rasim Servet-i Fünun DÖNEMİNDE yaşar ama topluluğa BAĞIMSIZ olarak katılmazlar.',
        'Tevfik Fikret’in "Sis" şiiri İstanbul’u kötüler; Yahya Kemal "Siste Söyleniş" ile ona cevap verir.'
      ],
      goldenTip: 'Servet-i Fünun’da şiirde Fikret-Cenap, romanda Halit Ziya-Mehmet Rauf; Fecr-i Ati’de tek dev isim Ahmet Haşim’dir.',
      feynmanConcepts: [
        { label: 'Servet-i Fünun özellikleri', stems: ['agir dil', 'sanat sanat', 'serbest mustezat', 'mensur siir'] },
        { label: 'Halit Ziya ve Mehmet Rauf', stems: ['halit ziya', 'ask-i memnu', 'mai ve siyah', 'eylul', 'mehmet rauf'] },
        { label: 'Fecr-i Ati beyannamesi', stems: ['beyanname', 'sahsi ve muhterem', '1909'] },
        { label: 'Ahmet Haşim', stems: ['ahmet hasim', 'oz siir', 'sembolizm', 'aksam', 'piyale'] }
      ]
    },
    {
      id: 'ed_milli_edebiyat',
      subject: 'AYT Edebiyat',
      title: 'Millî Edebiyat Dönemi',
      searchKeywords: ['Millî Edebiyat', 'Yeni Lisan', 'Genç Kalemler', 'Ömer Seyfettin', 'Ziya Gökalp', 'Yakup Kadri', 'Reşat Nuri'],
      favorites: [
        '1911 Selanik / Genç Kalemler dergisi: "Yeni Lisan" makalesi (Ömer Seyfettin) → sade Türkçe, hece ölçüsü, Anadolu’ya yöneliş.',
        'Ziya Gökalp (sosyolog, Türkçülüğün Esasları), Mehmet Emin Yurdakul (millî şair), Ali Canip Yöntem.',
        'Roman/hikâye devleri: Yakup Kadri (Yaban, Kiralık Konak), Halide Edip (Ateşten Gömlek), Reşat Nuri (Çalıkuşu), Refik Halit (Memleket/Gurbet Hikâyeleri).'
      ],
      traps: [
        'Mehmet Akif Ersoy ve Yahya Kemal bu dönemde eser vermiş ama "bağımsız" kalmışlardır; ikisi de şiirlerinde ARUZ ölçüsünü kullanmıştır.',
        'Ömer Seyfettin olay (Maupassant) hikâyecisidir; durum (Çehov) hikâyesinin öncüsü ise Cumhuriyet’te Memduh Şevket ve Sait Faik’tir.'
      ],
      goldenTip: 'Yeni Lisan’ı "Genç Kalemler’in Türkçe manifestosu" olarak aklında tut: yabancı tamlama yok, hece var, Anadolu var.',
      feynmanConcepts: [
        { label: 'Yeni Lisan ve Genç Kalemler', stems: ['yeni lisan', 'genc kalemler', '1911', 'selanik'] },
        { label: 'Sade dil ve hece ölçüsü', stems: ['sade dil', 'hece', 'anadolu', 'turkce'] },
        { label: 'Önemli sanatçılar', stems: ['omer seyfettin', 'ziya gokalp', 'yakup kadri', 'halide edip', 'resat nuri'] },
        { label: 'Bağımsız isimler', stems: ['mehmet akif', 'yahya kemal', 'aruz', 'bagimsiz'] }
      ]
    },
    {
      id: 'ed_cumhuriyet_siir',
      subject: 'AYT Edebiyat',
      title: 'Cumhuriyet Şiiri (Beş Hececiler, Garip, İkinci Yeni)',
      searchKeywords: ['Cumhuriyet', 'Beş Hececiler', 'Yedi Meşaleciler', 'Garip', 'İkinci Yeni', 'Orhan Veli', 'Cemal Süreya'],
      favorites: [
        'Beş Hececiler (FEYHO): Millî zevki hece ve Anadolu temasıyla sürdürdüler. Yedi Meşaleciler: "Canlılık, samimiyet ve daima yenilik".',
        'Garip (I. Yeni, 1941): Orhan Veli, Melih Cevdet, Oktay Rifat → ölçü, uyak ve şairaneliğe karşı; sokaktaki insan, günlük konuşma.',
        'İkinci Yeni (1950’ler): Cemal Süreya, Turgut Uyar, Edip Cansever, Ece Ayhan, Sezai Karakoç, İlhan Berk → soyut, imgeci, kapalı anlatım.'
      ],
      traps: [
        'İkinci Yeni şairleri Garip’in "basit ve gündelik" diline TEPKİ olarak doğmuştur; ikisini asla aynı kefeye koyma.',
        'Maviciler (Attilâ İlhan) hem Garip’in basitliğine hem İkinci Yeni’nin aşırılığına mesafeli durmuştur.'
      ],
      goldenTip: 'Garip = sade/açık/sokaktaki adam; İkinci Yeni = kapalı/imgeli/bilinçaltı. Bu tek cümle 2 soruyu çözdürür.',
      feynmanConcepts: [
        { label: 'Beş Hececiler / Yedi Meşaleciler', stems: ['bes hececiler', 'yedi mesaleciler', 'hece', 'canlilik'] },
        { label: 'Garip (I. Yeni)', stems: ['garip', 'orhan veli', 'olcu', 'uyak', 'sairanelik', 'gundelik'] },
        { label: 'İkinci Yeni', stems: ['ikinci yeni', 'imge', 'kapali', 'soyut', 'cemal sureya', 'turgut uyar'] },
        { label: 'İki akım arasındaki tepki', stems: ['tepki', 'karsi', 'fark'] }
      ]
    },
    {
      id: 'ed_divan',
      subject: 'AYT Edebiyat',
      title: 'Divan Edebiyatı Nazım Biçimleri & Akımlar',
      searchKeywords: ['Divan', 'gazel', 'kaside', 'mesnevi', 'tuyuğ', 'rubai', 'Sebk-i Hindi', 'Mahallileşme'],
      favorites: [
        'Beyitlerle kurulanlar: Gazel (aşk/şarap, 5-15 beyit), Kaside (övgü, 33-99 beyit), Mesnevi (roman işlevli uzun öykü, aa-bb-cc).',
        'Tek dörtlüklüler: Rubai (İran kökenli, felsefi) ve Tuyuğ (Türklere özgü, aruzun tek kalıbı, Kadı Burhaneddin).',
        'Akımlar: Sebk-i Hindi (ağır/imgeli: Şeyh Galip, Nailî), Mahallileşme (günlük hayat/İstanbul: Nedim), Hikemî tarz (öğüt: Nâbi).'
      ],
      traps: [
        'Divan edebiyatında Türklerin kazandırdığı iki nazım biçimi "şarkı" ve "tuyuğ"dur; gazel ve kaside Arap/İran kaynaklıdır.',
        'Mahlas (takma ad) gazelde "makta" (son beyit), kasidede "taç beyit"te geçer.'
      ],
      goldenTip: 'ÖSYM ipuçları: "İran/felsefe→Rubai", "Türk/tek dörtlük→Tuyuğ", "İstanbul/şarkı→Nedim", "öğüt/atasözü→Nâbi".',
      feynmanConcepts: [
        { label: 'Gazel / Kaside / Mesnevi', stems: ['gazel', 'kaside', 'mesnevi', 'beyit'] },
        { label: 'Türklerin kattığı biçimler', stems: ['tuyug', 'sarki', 'turk'] },
        { label: 'Rubai özelliği', stems: ['rubai', 'dortluk', 'felsef'] },
        { label: 'Divan akımları', stems: ['sebk-i hindi', 'mahallilesme', 'hikemi', 'nedim', 'nabi', 'seyh galip'] }
      ]
    },

    // --- AYT Tarih-1 (4) ---
    {
      id: 'tr_ilk_turk_islam',
      subject: 'AYT Tarih-1',
      title: 'İslamiyet Öncesi & İlk Türk-İslam Devletleri',
      searchKeywords: ['Göktürk', 'Uygur', 'Karahanlı', 'Gazneli', 'Selçuklu', 'Kut', 'Malazgirt', 'Orhun'],
      favorites: [
        'Kut anlayışı: Devleti yönetme yetkisinin Tanrı’dan geldiğine inanılması → "ülke hanedanın ortak malı" ve taht kavgaları.',
        'Uygurlar: Yerleşik hayata geçen, matbaa ve kâğıt kullanan, Maniheizm’i benimseyen ilk Türk devleti.',
        'Türk-İslam: Karahanlılar (ilk Müslüman Türk devleti, Türkçe resmî dil), Büyük Selçuklu (1040 Dandanakan, 1071 Malazgirt).'
      ],
      traps: [
        'Orhun Yazıtları Göktürklere (II. Göktürk) aittir; Uygurlara ait olanlar ise Karabalgasun ve Şine Usu yazıtlarıdır.',
        'İlk Müslüman Türk devleti Karahanlılardır; İslamiyet’i kabul eden ilk Türk boyu ise Karluklardır.'
      ],
      goldenTip: '1040 Dandanakan = kuruluş, 1071 Malazgirt = Anadolu’ya giriş, 1176 Miryokefalon = Anadolu’nun kesin Türk yurdu oluşu.',
      feynmanConcepts: [
        { label: 'Kut ve veraset anlayışı', stems: ['kut', 'hanedan', 'ortak mal', 'taht'] },
        { label: 'Uygurların yerleşik hayatı', stems: ['uygur', 'yerlesik', 'maniheizm', 'matbaa'] },
        { label: 'Karahanlılar ve Türkçe', stems: ['karahanli', 'turkce', 'ilk musluman'] },
        { label: 'Malazgirt / Dandanakan', stems: ['malazgirt', '1071', 'dandanakan', 'selcuklu'] }
      ]
    },
    {
      id: 'tr_osmanli_islahat',
      subject: 'AYT Tarih-1',
      title: 'Osmanlı Kültür-Uygarlık & Islahatlar',
      searchKeywords: ['Osmanlı', 'Divan-ı Hümayun', 'Tımar', 'Tanzimat Fermanı', 'Islahat Fermanı', 'Meşrutiyet'],
      favorites: [
        'Divan-ı Hümayun sınıfları: Seyfiye (askerî/yönetim: sadrazam), İlmiye (din/hukuk/eğitim: kazasker, şeyhülislam), Kalemiye (maliye/yazışma: nişancı, defterdar).',
        'Tımar (dirlik) sistemi: Verginin doğrudan devlet görevlisine/sipahiye bırakılması → hazineden para çıkmadan ordu ve üretim kontrolü.',
        '1839 Tanzimat Fermanı (herkese eşitlik, kanun üstünlüğü), 1856 Islahat Fermanı (gayrimüslimlere geniş haklar), 1876 I. Meşrutiyet (Kanun-ı Esasi, ilk anayasa).'
      ],
      traps: [
        'Sened-i İttifak (1808) padişahın yetkilerini İLK KEZ sınırlandıran belgedir; anayasal belge DEĞİLDİR (ilk anayasa 1876 Kanun-ı Esasi).',
        'Tanzimat Fermanı Müslüman + gayrimüslim herkesi kapsarken Islahat Fermanı ağırlıkla gayrimüslimleri hedefler.'
      ],
      goldenTip: 'Seyfiye = kılıç, İlmiye = kitap/cübbe, Kalemiye = kalem/defter; bu eşleşme tüm kültür sorularını çözer.',
      feynmanConcepts: [
        { label: 'Seyfiye / İlmiye / Kalemiye', stems: ['seyfiye', 'ilmiye', 'kalemiye', 'divan'] },
        { label: 'Tımar sistemi faydaları', stems: ['timar', 'dirlik', 'sipahi', 'uretim', 'ordu'] },
        { label: 'Tanzimat vs Islahat', stems: ['tanzimat', 'islahat', '1839', '1856', 'gayrimuslim'] },
        { label: 'Kanun-ı Esasi / Meşrutiyet', stems: ['mesrutiyet', 'kanun-i esasi', 'anayasa', '1876'] }
      ]
    },
    {
      id: 'tr_kurtulus_hazirlik',
      subject: 'AYT Tarih-1',
      title: 'Kurtuluş Savaşı Hazırlık Dönemi',
      searchKeywords: ['Amasya', 'Erzurum', 'Sivas', 'Misak-ı Millî', 'TBMM', 'Samsun', 'manda'],
      favorites: [
        'Amasya Genelgesi (1919): Kurtuluş Savaşı’nın amacı, gerekçesi ve yöntemi ("Milletin bağımsızlığını yine milletin azim ve kararı...").',
        'Erzurum Kongresi (bölgesel toplanış, ulusal kararlar): "Millî sınırlar içinde vatan bir bütündür", manda-himaye ilk kez reddedildi.',
        'Sivas Kongresi (tamamen ulusal): Tüm cemiyetler tek çatı altında (ARMHC) birleşti, manda-himaye kesin reddedildi.'
      ],
      traps: [
        'Sivas Kongresi’nde kurulan gazete "İrade-i Millîye", TBMM’nin yarı resmî yayın organı ise "Hâkimiyet-i Millîye"dir.',
        'Misak-ı Millî (28 Ocak 1920) TBMM’de DEĞİL, son Osmanlı Mebusan Meclisinde kabul edilmiştir.'
      ],
      goldenTip: 'Sıralamayı "Samsun → Havza → Amasya → Erzurum → Sivas → Amasya Görüşmeleri → Misak-ı Millî → TBMM" zinciriyle ezberle.',
      feynmanConcepts: [
        { label: 'Amasya Genelgesi (amaç/gerekçe/yöntem)', stems: ['amasya', 'amac', 'gerekce', 'yontem', 'azim ve karar'] },
        { label: 'Erzurum Kongresi', stems: ['erzurum', 'bolgesel', 'ulusal', 'manda'] },
        { label: 'Sivas Kongresi', stems: ['sivas', 'cemiyet', 'birlesti', 'kesin red'] },
        { label: 'Misak-ı Millî', stems: ['misak-i milli', 'mebusan'] }
      ]
    },
    {
      id: 'tr_cepheler_ilkeler',
      subject: 'AYT Tarih-1',
      title: 'Kurtuluş Savaşı Cepheler, Lozan & İlkeler',
      searchKeywords: ['İnönü', 'Sakarya', 'Büyük Taarruz', 'Gümrü', 'Mudanya', 'Lozan', 'Atatürk İlkeleri'],
      favorites: [
        'Cephe → Antlaşma: Doğu (Ermeniler → Gümrü), Güney (Fransızlar → Ankara), Batı (Yunanlar → Mudanya → Lozan).',
        'I. İnönü sonrası "MİLAT": Moskova, İstiklâl Marşı, Londra Konferansı, Afgan Dostluk, Teşkilat-ı Esasiye.',
        'Sakarya Savaşı (son savunma, "Hattı müdafaa yoktur…") → Büyük Taarruz (saldırı, "Ordular ilk hedefiniz Akdeniz’dir").'
      ],
      traps: [
        'Kapitülasyonlar ve duyun-u umumiye Lozan’da kesin kaldırıldı; ancak Musul (Irak sınırı), Boğazlar komisyonu ve Hatay Lozan’da tam çözülememişti.',
        'Halkçılık = eşitlik/sosyal devlet; Milliyetçilik = bağımsızlık/ortak kültür; Devletçilik = ekonomik kalkınma/planlama.'
      ],
      goldenTip: 'Sakarya = son savunma (Mustafa Kemal’e Gazilik/Mareşallik), Büyük Taarruz = kesin taarruz ve zafer.',
      feynmanConcepts: [
        { label: 'Üç cephe ve antlaşmaları', stems: ['dogu', 'gumru', 'guney', 'ankara', 'bati', 'mudanya'] },
        { label: 'I. İnönü sonuçları (MİLAT)', stems: ['inonu', 'milat', 'moskova', 'londra', 'istiklal'] },
        { label: 'Sakarya ve Büyük Taarruz farkı', stems: ['sakarya', 'savunma', 'buyuk taarruz', 'saldiri'] },
        { label: 'Lozan ve Atatürk ilkeleri', stems: ['lozan', 'kapitulasyon', 'halkcilik', 'milliyetcilik', 'devletcilik', 'laiklik'] }
      ]
    },

    // --- AYT Coğrafya-1 (4) ---
    {
      id: 'cog_yer_sekilleri',
      subject: 'AYT Coğrafya-1',
      title: "Türkiye'nin Yer Şekilleri (Dağlar, Ovalar, Platolar)",
      searchKeywords: ['kırık dağ', 'kıvrım dağ', 'volkanik', 'plato', 'karstik', 'delta', 'horst', 'graben'],
      favorites: [
        'Kırık dağlar (Ege): Kaz, Madra, Yunt, Bozdağlar, Aydın, Menteşe + Hatay’da Nur (Amanos) Dağı.',
        'Volkanik dağlar: Doğu’da Ağrı, Tendürek, Süphan, Nemrut; İç Anadolu’da Erciyes, Melendiz, Hasan, Karadağ, Karacadağ.',
        'Delta ovaları (akarsu biriktirmesi): Çukurova (Seyhan-Ceyhan), Bafra (Kızılırmak), Çarşamba (Yeşilırmak), Gediz, Büyük/Küçük Menderes.'
      ],
      traps: [
        'Menteşe Dağları kıyıya PARALEL uzandığı için bölgede nemli hava içe sokulamaz ve yağış artar (Ege’de istisna!).',
        'Karstik ovalar (TAKKE: Tefenni, Acıpayam, Korkuteli, Kestel, Elmalı) Akdeniz’de görülür; delta ovalarıyla karıştırma.'
      ],
      goldenTip: 'Ege’de dağlar kıyıya dik (kırık), Karadeniz-Akdeniz’de paralel (kıvrım). İstisna: Menteşe & Amanos.',
      feynmanConcepts: [
        { label: 'Kırık dağlar (horst-graben)', stems: ['kirik', 'horst', 'graben', 'kaz', 'madra', 'boz', 'aydin', 'mentese', 'nur'] },
        { label: 'Kıvrım dağlar', stems: ['kivrim', 'toros', 'kuzey anadolu'] },
        { label: 'Volkanik dağlar', stems: ['volkanik', 'agri', 'erciyes', 'nemrut', 'suphan'] },
        { label: 'Delta ve karstik ovalar', stems: ['delta', 'cukurova', 'bafra', 'karstik', 'takke'] }
      ]
    },
    {
      id: 'cog_iklim',
      subject: 'AYT Coğrafya-1',
      title: "Türkiye'nin İklimi & Bitki Örtüsü",
      searchKeywords: ['Akdeniz iklimi', 'Karadeniz iklimi', 'karasal iklim', 'maki', 'step', 'yağış', 'rüzgar'],
      favorites: [
        'Akdeniz: Yazlar sıcak-kurak, kışlar ılık-yağışlı (cephesel yağış); bitki örtüsü kızılçam ve maki.',
        'Karadeniz: Her mevsim yağışlı, en çok sonbaharda (yamaç/orografik yağış), sıcaklık farkı en az; gür orman.',
        'Karasal (İç Anadolu): En çok yağış ilkbaharda (konveksiyonel/kırkikindi), Erzurum-Kars sert karasalda yazın yağış ve çayır.'
      ],
      traps: [
        'Kırkikindi (konveksiyonel) yağışlar İç Anadolu’da ilkbaharda, Erzurum-Kars’ta ise YAZIN görülür.',
        'Yıllık sıcaklık farkının en az olduğu bölge Karadeniz (nem fazla), en fazla olduğu bölge Doğu Anadolu’dur.'
      ],
      goldenTip: 'En yağışlı mevsim için "E" harfi kuralını çiz: İç (İlkbahar) → Doğu (Yaz) → Karadeniz (Sonbahar) → Akdeniz (Kış).',
      feynmanConcepts: [
        { label: 'Akdeniz iklimi ve maki', stems: ['akdeniz', 'kis', 'kurak', 'maki', 'kizilcam'] },
        { label: 'Karadeniz iklimi ve her mevsim yağış', stems: ['karadeniz', 'her mevsim', 'sonbahar', 'yamac', 'orman'] },
        { label: 'Karasal iklim (ilkbahar/yaz)', stems: ['karasal', 'ilkbahar', 'konveksiyonel', 'kirkikindi', 'bozkir'] },
        { label: 'Rüzgârlar (KAYIP SAKAL)', stems: ['karayel', 'yildiz', 'poyraz', 'samyeli', 'kible', 'lodos'] }
      ]
    },
    {
      id: 'cog_nufus_goc',
      subject: 'AYT Coğrafya-1',
      title: 'Nüfus, Yerleşme & Göç',
      searchKeywords: ['nüfus', 'göç', 'yerleşme', 'yoğunluk', 'mevsimlik göç', 'beyin göçü', 'piramit'],
      favorites: [
        'Nüfusun seyrek olduğu alanlar: Hakkâri, Tuz Gölü çevresi, Menteşe Yöresi, Taşeli ve Teke Platoları, Yıldız Dağları.',
        'Mevsimlik (geçici) göç: tarım (Çukurova, fındık/Karadeniz), turizm (Ege-Akdeniz) ve inşaat amaçlı.',
        'Nüfus piramitleri: Tabanı geniş → yüksek doğum/genç nüfus; tabanı daralan → doğum hızı düşen, gelişmiş ülke.'
      ],
      traps: [
        'Nüfus yoğunluğu düşük olan yerlerin hepsi dağlık değildir; Tuz Gölü çevresi kuraklık, Taşeli-Teke karstik yapı nedeniyle seyrektir.',
        'Dış göçte en nitelikli nüfus kaybına "beyin göçü" denir; işçi göçüyle karıştırılmaz.'
      ],
      goldenTip: 'Seyrek nüfusu her zaman "enlem/iklim + yer şekilleri + su kaynakları + ulaşım" dörtlüsüyle yorumla.',
      feynmanConcepts: [
        { label: 'Seyrek nüfuslu yerler', stems: ['hakkari', 'tuz golu', 'mentese', 'taseli', 'teke', 'yildiz'] },
        { label: 'Mevsimlik göç nedenleri', stems: ['mevsimlik', 'gecici', 'tarim', 'turizm', 'cukurova'] },
        { label: 'Beyin göçü ve sürekli göç', stems: ['beyin gocu', 'surekli', 'dis goc'] },
        { label: 'Nüfus piramidi yorumu', stems: ['piramit', 'taban', 'dogum', 'yasli', 'genc'] }
      ]
    },
    {
      id: 'cog_bogaz_afet',
      subject: 'AYT Coğrafya-1',
      title: 'Dünya Boğazları, Kanallar & Doğal Afetler',
      searchKeywords: ['boğaz', 'kanal', 'Hürmüz', 'Süveyş', 'Panama', 'Malakka', 'deprem', 'heyelan', 'erozyon'],
      favorites: [
        'Yapay kanallar: Süveyş (Akdeniz–Kızıldeniz), Panama (Atlas–Büyük Okyanus), Kiel, Korint.',
        'Doğal boğazlar: Hürmüz (Basra–Umman/petrol), Cebelitarık (Atlas–Akdeniz), Malakka (Hint–Pasifik), Bering, Babülmendep.',
        'Doğal afetler: Deprem (Pasifik Ateş Çemberi, Alp-Himalaya), Heyelan (eğim + kil + yağış → en çok Karadeniz), Erozyon (bitki örtüsü cılız/kurak → İç Anadolu).'
      ],
      traps: [
        'Ağaç dikmek EROZYONU büyük ölçüde önler ama HEYELANI tek başına durduramaz (heyelanda yamaç dengesi ve su/kil belirleyicidir).',
        'Süveyş ve Panama doğal BOĞAZ değil, insan yapımı KANALDIR.'
      ],
      goldenTip: 'Heyelan = toprak kütlesinin ani kayması (yağışlı/eğimli); Erozyon = toprağın üst katmanının yavaş süpürülmesi (kurak/çıplak).',
      feynmanConcepts: [
        { label: 'Kritik kanallar (Süveyş, Panama)', stems: ['suveys', 'panama', 'kanal', 'yapay'] },
        { label: 'Stratejik boğazlar (Hürmüz, Malakka, Cebelitarık)', stems: ['hurmuz', 'malakka', 'cebelitarik', 'bogaz'] },
        { label: 'Heyelan vs erozyon farkı', stems: ['heyelan', 'erozyon', 'karadeniz', 'agac', 'kil'] },
        { label: 'Deprem kuşakları', stems: ['deprem', 'pasifik', 'alp-himalaya', 'fay'] }
      ]
    },

    // --- TYT Sosyal (3) ---
    {
      id: 'fel_bilgi_varlik',
      subject: 'TYT Sosyal',
      title: 'Bilgi & Varlık Felsefesi',
      searchKeywords: ['felsefe', 'rasyonalizm', 'empirizm', 'kritisizm', 'idealizm', 'materyalizm', 'ontoloji', 'epistemoloji'],
      favorites: [
        'Bilgi kaynakları: Rasyonalizm (akıl: Platon, Descartes), Empirizm (deney/duyu: Locke, Hume), Kritisizm (akıl+deney: Kant), Entüisyonizm (sezgi: Bergson).',
        'Varlık felsefesi (Ontoloji): İdealizm (zihin/düşünce), Materyalizm (madde), Düalizm (madde+ruh: Descartes), Fenomenoloji (öz/paranteze alma: Husserl).',
        'Sofistler & Septisizm: Kesin ve genelgeçer bilginin mümkün olmadığını savunurlar (Protagoras, Gorgias, Pyrrhon).'
      ],
      traps: [
        'Kritisizm (Kant) hem akla hem deneye yer verir; "algılamasız kavram boş, kavramsız algılama kördür" sözü tipik ÖSYM ipucudur.',
        'Rasyonalizm doğuştan (a priori) bilgiyi kabul eder; empirizm zihni doğuştan "boş levha (tabula rasa)" sayar.'
      ],
      goldenTip: 'Soru kökünde "doğuştan" varsa Rasyonalizm, "deney/gözlem/tabula rasa" varsa Empirizm, "ikisi birlikte" varsa Kritisizm.',
      feynmanConcepts: [
        { label: 'Rasyonalizm (akıl)', stems: ['rasyonalizm', 'akil', 'descartes', 'platon', 'dogustan'] },
        { label: 'Empirizm (deney/duyu)', stems: ['empirizm', 'deney', 'duyu', 'locke', 'tabula rasa'] },
        { label: 'Kritisizm (Kant)', stems: ['kritisizm', 'kant', 'ikisi', 'sentez'] },
        { label: 'İdealizm vs materyalizm', stems: ['idealizm', 'materyalizm', 'madde', 'dusunce'] }
      ]
    },
    {
      id: 'fel_ahlak_siyaset_sanat',
      subject: 'TYT Sosyal',
      title: 'Ahlak, Siyaset & Sanat Felsefesi',
      searchKeywords: ['ahlak', 'etik', 'ödev', 'faydacılık', 'siyaset', 'devlet', 'estetik', 'sanat'],
      favorites: [
        'Evrensel ahlak yasasını kabul edenler: Kant (ödev ahlakı/iyi niyet), Bentham-Mill (faydacılık/utilitarizm), Sokrates-Platon.',
        'Siyaset: Devlet doğal mı (Platon-Aristoteles) yoksa yapay sözleşme mi (Hobbes, Locke, Rousseau)? Ütopyalar (Devlet, Güneş Ülkesi) ve distopyalar (1984).',
        'Sanat: Taklit/yansıtma (mimesis: Platon, Aristoteles), Yaratma (Croce), Oyun (Schiller).'
      ],
      traps: [
        'Kant’a göre bir eylemin ahlaki değeri SONUCUNA değil, arkasındaki İYİ NİYETE ve ödev bilincine göre ölçülür.',
        'Egoizm (bencillik), hedonizm (hazcılık) ve anarşizm evrensel ahlak yasasını reddeder.'
      ],
      goldenTip: 'Ödev/niyet → Kant; en çok kişiye en çok mutluluk → Utilitarizm; sözleşme → Hobbes/Locke/Rousseau.',
      feynmanConcepts: [
        { label: 'Kant ödev ahlakı', stems: ['kant', 'odev', 'niyet', 'sonuc'] },
        { label: 'Faydacılık (utilitarizm)', stems: ['fayda', 'utilitarizm', 'mutluluk', 'mill', 'bentham'] },
        { label: 'Toplumsal sözleşme', stems: ['sozlesme', 'hobbes', 'locke', 'rousseau', 'yapay'] },
        { label: 'Sanat kuramları (taklit/oyun/yaratma)', stems: ['taklit', 'mimesis', 'oyun', 'yaratma', 'estetik'] }
      ]
    },
    {
      id: 'din_inanc_ibadet',
      subject: 'TYT Sosyal',
      title: 'Din Kültürü: İnanç, İbadet & İslam Düşüncesi Yorumları',
      searchKeywords: ['tevhid', 'kader', 'kaza', 'tevekkül', 'itikadi', 'fıkhi', 'Hanefi', 'Maturidi', 'Eşari'],
      favorites: [
        'Tevhid: Allah’ın bir ve tek olması. İhlas: sadece Allah rızası. Tevekkül: gerekli tedbiri aldıktan sonra Allah’a güvenmek.',
        'İtikadi (inanç) mezhepler: Mâturîdîlik (akıl vurgusu yüksek) ve Eş‘arîlik (Ehl-i Sünnet).',
        'Amelî/fıkhi mezhepler: Hanefî, Şâfiî, Mâlikî, Hanbelî — temel inançta birdirler, uygulama ayrıntılarında farklılaşırlar.'
      ],
      traps: [
        'İslam’da "tedbir almadan beklemek" tevekkül DEĞİLDİR; tevekkül önce emek, sonra teslimiyettir.',
        'Fıkhi farklılıklar ayetlerin özüne değil, kültürel/coğrafi koşullara bağlı yorum (içtihat) farklılıklarına dayanır.'
      ],
      goldenTip: 'Soru kökünde "akıl + irade + sorumluluk" varsa genellikle Mâturîdîlik veya tevekkül-tedbir ilişkisi soruluyordur.',
      feynmanConcepts: [
        { label: 'Tevhid ve ihlas', stems: ['tevhid', 'ihlas', 'allah'] },
        { label: 'Tevekkül (tedbir + güven)', stems: ['tevekkul', 'tedbir', 'emek', 'guven'] },
        { label: 'İtikadi mezhepler', stems: ['itikadi', 'maturidi', 'esari'] },
        { label: 'Fıkhi mezhepler', stems: ['fikhi', 'hanefi', 'safii', 'maliki', 'hanbeli'] }
      ]
    }
  ];

  // --- 15 Confused EA Pairs ---
  const CONFUSED_PAIRS = [
    {
      id: 'pair_tanzimat_1_2',
      subject: 'AYT Edebiyat',
      title: 'Tanzimat 1. Dönem vs 2. Dönem',
      leftName: 'Tanzimat 1. Dönem',
      rightName: 'Tanzimat 2. Dönem',
      rows: [
        { aspect: 'Sanat Anlayışı', left: 'Sanat toplum içindir; toplumsal fayda önde.', right: 'Sanat sanat içindir; estetik ve birey önde.' },
        { aspect: 'Temalar', left: 'Vatan, hürriyet, adalet, yanlış Batılılaşma.', right: 'Aşk, ölüm, doğa, bireysel dramlar.' },
        { aspect: 'Dil', left: 'Sadeleşme amaçlandı (kısmen başarılı).', right: 'Dil yeniden ağırlaştı ve süslendi.' },
        { aspect: 'Temsilciler', left: 'Şinasi, Namık Kemal, Ziya Paşa, Ahmet Mithat.', right: 'Recaizade, Abdülhak Hamit, Sami Paşazade.' }
      ],
      quiz: [
        { q: 'Hangi dönemde "Sanat toplum içindir" anlayışıyla vatan ve hürriyet işlenmiştir?', options: ['Tanzimat 1. Dönem', 'Tanzimat 2. Dönem'], answerIdx: 0, exp: 'İlk kuşak (Şinasi, Namık Kemal) toplumsal temalar ve gazeteyi öne çıkardı.' },
        { q: 'Recaizade Mahmut Ekrem ve Abdülhak Hamit Tarhan hangi kuşağa aittir?', options: ['Tanzimat 1. Dönem', 'Tanzimat 2. Dönem'], answerIdx: 1, exp: 'İkinci kuşak sanatçılarıdır; baskı ortamında bireysel temalara yönelmişlerdir.' },
        { q: 'İlk realist roman "Araba Sevdası" hangi dönemde yazılmıştır?', options: ['Tanzimat 1. Dönem', 'Tanzimat 2. Dönem'], answerIdx: 1, exp: 'Recaizade Mahmut Ekrem’in eseri 2. Dönem ürünüdür.' },
        { q: 'İlk Batılı tiyatro "Şair Evlenmesi" hangi döneme aittir?', options: ['Tanzimat 1. Dönem', 'Tanzimat 2. Dönem'], answerIdx: 0, exp: 'Şinasi’nin 1860’ta yayımladığı ilk yerli tiyatrodur.' }
      ]
    },
    {
      id: 'pair_sf_fa',
      subject: 'AYT Edebiyat',
      title: 'Servet-i Fünun vs Fecr-i Ati',
      leftName: 'Servet-i Fünun',
      rightName: 'Fecr-i Ati',
      rows: [
        { aspect: 'Beyanname', left: 'Resmî beyannamesi yok; dergi etrafında toplandı.', right: 'Türk edebiyatında İLK beyannameyi yayımladı (1909).' },
        { aspect: 'Slogan', left: 'Sanat sanat içindir (genel tutum).', right: '"Sanat şahsi ve muhteremdir."' },
        { aspect: 'Dönem & Süre', left: '1896–1901 (5 yıl, etkili roman & şiir).', right: '1909–1912 (kısa ömürlü, dağıldı).' },
        { aspect: 'Öne Çıkanlar', left: 'Tevfik Fikret, Halit Ziya, Mehmet Rauf.', right: 'Ahmet Haşim (topluluğun en kalıcı ismi).' }
      ],
      quiz: [
        { q: 'Türk edebiyatında ilk beyannameyi yayımlayan topluluk hangisidir?', options: ['Servet-i Fünun', 'Fecr-i Ati'], answerIdx: 1, exp: 'Fecr-i Ati 1909’da ilk sanat bildirisini yayımlamıştır.' },
        { q: '"Eylül" ve "Aşk-ı Memnu" hangi dönemin eserleridir?', options: ['Servet-i Fünun', 'Fecr-i Ati'], answerIdx: 0, exp: 'Mehmet Rauf ve Halit Ziya, Servet-i Fünun romancılarıdır.' },
        { q: '"Sanat şahsi ve muhteremdir" ilkesi kime aittir?', options: ['Servet-i Fünun', 'Fecr-i Ati'], answerIdx: 1, exp: 'Fecr-i Ati beyannamesinin meşhur ilkesidir.' }
      ]
    },
    {
      id: 'pair_garip_ikinci',
      subject: 'AYT Edebiyat',
      title: 'Garip (I. Yeni) vs İkinci Yeni',
      leftName: 'Garip (I. Yeni)',
      rightName: 'İkinci Yeni',
      rows: [
        { aspect: 'Dil & Anlatım', left: 'Sade, açık, günlük konuşma dili.', right: 'Soyut, kapalı, alışılmamış imge ve çağrışımlar.' },
        { aspect: 'Şiir Anlayışı', left: 'Ölçü, uyak ve şairaneliğe karşı.', right: 'Garip’in basitliğine tepki; derin ve özgün imge.' },
        { aspect: 'Tema', left: 'Sokaktaki sıradan insanın günlük yaşamı.', right: 'Bireyin bunalımı, yalnızlık, bilinçaltı.' },
        { aspect: 'Temsilciler', left: 'Orhan Veli, Melih Cevdet, Oktay Rifat.', right: 'Cemal Süreya, Turgut Uyar, Edip Cansever, Ece Ayhan.' }
      ],
      quiz: [
        { q: 'Hangi akım sokaktaki sıradan insanı, ölçüsüz ve yalın bir dille anlatmıştır?', options: ['Garip (I. Yeni)', 'İkinci Yeni'], answerIdx: 0, exp: 'Orhan Veli ve arkadaşları şairaneliği reddetti.' },
        { q: 'Alışılmamış bağdaştırmalar ve kapalı/soyut anlatım hangisinin özelliğidir?', options: ['Garip (I. Yeni)', 'İkinci Yeni'], answerIdx: 1, exp: 'İkinci Yeni imgeyi ve kapalı anlamı öne çıkardı.' },
        { q: 'Cemal Süreya ve Turgut Uyar hangi topluluktandır?', options: ['Garip (I. Yeni)', 'İkinci Yeni'], answerIdx: 1, exp: 'İkisi de İkinci Yeni’nin kurucu/öncü şairleridir.' },
        { q: '1941’de yayımlanan ortak kitapla başlayan akım hangisidir?', options: ['Garip (I. Yeni)', 'İkinci Yeni'], answerIdx: 0, exp: 'Garip ortak kitabı 1941’de yayımlanmıştır.' }
      ]
    },
    {
      id: 'pair_olay_durum',
      subject: 'AYT Edebiyat',
      title: 'Olay Hikâyesi vs Durum Hikâyesi',
      leftName: 'Olay Hikâyesi (Maupassant)',
      rightName: 'Durum Hikâyesi (Çehov)',
      rows: [
        { aspect: 'Kurgu', left: 'Serim–düğüm–çözüm planı belirgindir.', right: 'Belirgin düğüm/çözüm yok; hayattan bir kesit.' },
        { aspect: 'Merak Unsuru', left: 'Olay ve merak duygusu ön planda.', right: 'Mekân, ruh hâli ve gözlem ön planda.' },
        { aspect: 'Son', left: 'Genellikle şaşırtıcı veya net sonla biter.', right: 'Açık uçlu biter; okur hayalinde tamamlar.' },
        { aspect: 'Temsilciler', left: 'Ömer Seyfettin, Refik Halit, Yakup Kadri.', right: 'Sait Faik Abasıyanık, Memduh Şevket Esendal.' }
      ],
      quiz: [
        { q: 'Serim, düğüm ve çözüm bölümlerinin belirgin olduğu tür hangisidir?', options: ['Olay Hikâyesi', 'Durum Hikâyesi'], answerIdx: 0, exp: 'Maupassant tarzı olay hikâyesi klasik plana uyar.' },
        { q: 'Sait Faik Abasıyanık ve Memduh Şevket Esendal hangi türün öncüsüdür?', options: ['Olay Hikâyesi', 'Durum Hikâyesi'], answerIdx: 1, exp: 'Çehov tarzı kesit/durum hikâyesinin Türk edebiyatındaki öncüleridir.' },
        { q: 'Merak ögesinin geri planda kalıp ruhsal kesitin anlatıldığı tür hangisidir?', options: ['Olay Hikâyesi', 'Durum Hikâyesi'], answerIdx: 1, exp: 'Durum hikâyesi atmosfer ve ruh hâline odaklanır.' }
      ]
    },
    {
      id: 'pair_inonu_sakarya',
      subject: 'AYT Tarih-1',
      title: 'I.–II. İnönü vs Sakarya & Büyük Taarruz',
      leftName: 'I. & II. İnönü',
      rightName: 'Sakarya & Büyük Taarruz',
      rows: [
        { aspect: 'Savaş Niteliği', left: 'Düzenli ordunun ilk savunma başarıları.', right: 'Sakarya = son savunma; Büyük Taarruz = kesin saldırı.' },
        { aspect: 'Komutan', left: 'İsmet İnönü (Batı Cephesi).', right: 'Mustafa Kemal Paşa (Başkomutan).' },
        { aspect: 'Siyasi Sonuçlar', left: 'I. İnönü sonrası MİLAT (Moskova, Londra, Teşkilat-ı Esasiye).', right: 'Sakarya → Ankara/Kars Antlaşmaları; Taarruz → Mudanya.' },
        { aspect: 'Unvan / Söz', left: '"Siz orada yalnız düşmanı değil, milletin makûs talihini yendiniz."', right: '"Hattı müdafaa yoktur..." & "İlk hedefiniz Akdeniz!"' }
      ],
      quiz: [
        { q: 'Moskova Antlaşması ve İstiklâl Marşı’nın kabulü hangi zaferden sonra oldu?', options: ['I. İnönü', 'Sakarya / Büyük Taarruz'], answerIdx: 0, exp: 'MİLAT kodlaması I. İnönü zaferinin sonuçlarıdır.' },
        { q: 'Mustafa Kemal’e Gazilik ve Mareşallik unvanı hangi savaştan sonra verildi?', options: ['I. İnönü', 'Sakarya'], answerIdx: 1, exp: 'Sakarya Meydan Muharebesi’nin ardından verilmiştir.' },
        { q: 'Türk ordusunun savunmadan taarruza geçtiği kesin zafer hangisidir?', options: ['II. İnönü', 'Büyük Taarruz'], answerIdx: 1, exp: 'Büyük Taarruz (1922) saldırı savaşıdır ve Mudanya’yı getirmiştir.' }
      ]
    },
    {
      id: 'pair_amasya_erzurum',
      subject: 'AYT Tarih-1',
      title: 'Amasya Genelgesi vs Erzurum–Sivas Kongreleri',
      leftName: 'Amasya Genelgesi',
      rightName: 'Erzurum & Sivas Kongreleri',
      rows: [
        { aspect: 'Nitelik', left: 'Kurtuluş Savaşı’nın çağrısı / ihtilal bildirisi.', right: 'Örgütlenme ve kararların alındığı kongreler.' },
        { aspect: 'Temel İçerik', left: 'Amaç, gerekçe ve yöntem belirlendi.', right: 'Manda reddedildi, cemiyetler birleştirildi (Sivas).' },
        { aspect: 'Toplanış Şekli', left: 'Tek merkezli komutanlar arası bildiri.', right: 'Erzurum: bölgesel/kararları ulusal. Sivas: tam ulusal.' },
        { aspect: 'Önemli İlke', left: '"Milletin azim ve kararı" → ulusal egemenlik sinyali.', right: 'Temsil Heyeti (Erzurum’da kuruldu, Sivas’ta ulusallaştı).' }
      ],
      quiz: [
        { q: 'Kurtuluş Savaşı’nın amacı, gerekçesi ve yöntemi ilk kez nerede açıklandı?', options: ['Amasya Genelgesi', 'Erzurum/Sivas'], answerIdx: 0, exp: 'Amasya Genelgesi (22 Haziran 1919) program belgesidir.' },
        { q: 'Tüm millî cemiyetler tek çatı altında nerede birleştirildi?', options: ['Amasya Genelgesi', 'Sivas Kongresi'], answerIdx: 1, exp: 'Sivas Kongresi’nde Anadolu ve Rumeli Müdafaa-i Hukuk Cemiyeti kuruldu.' },
        { q: 'Manda ve himaye ilk kez nerede reddedildi?', options: ['Amasya Genelgesi', 'Erzurum Kongresi'], answerIdx: 1, exp: 'İlk kez Erzurum’da, kesin olarak Sivas’ta reddedildi.' }
      ]
    },
    {
      id: 'pair_tanzimat_islahat',
      subject: 'AYT Tarih-1',
      title: 'Tanzimat Fermanı vs Islahat Fermanı',
      leftName: 'Tanzimat Fermanı (1839)',
      rightName: 'Islahat Fermanı (1856)',
      rows: [
        { aspect: 'Kapsam', left: 'Müslüman ve gayrimüslim TÜM tebaa.', right: 'Ağırlıkla gayrimüslim tebaa.' },
        { aspect: 'Amaç / Baskı', left: 'İç düzenleme + Mısır sorununda Avrupa desteği.', right: 'Kırım Savaşı sonrası Paris Konferansı öncesi dış baskı.' },
        { aspect: 'Temel Haklar', left: 'Can/mal/namus güvenliği, kanun üstünlüğü.', right: 'Devlet memurluğu, okul/ibadethane açma, nakdi bedel.' },
        { aspect: 'Padişah', left: 'Abdülmecit (Mustafa Reşit Paşa okudu).', right: 'Abdülmecit (Paris Antlaşması’nda yer aldı).' }
      ],
      quiz: [
        { q: 'Müslüman ve gayrimüslim herkesi kapsayan 1839 fermanı hangisidir?', options: ['Tanzimat Fermanı', 'Islahat Fermanı'], answerIdx: 0, exp: 'Tanzimat Fermanı eşitlik ve kanun üstünlüğünü tüm halka ilan etti.' },
        { q: 'Gayrimüslimlere küçük düşürücü sözlerin yasaklanması ve memurluk hakkı hangisinde yer alır?', options: ['Tanzimat Fermanı', 'Islahat Fermanı'], answerIdx: 1, exp: 'Islahat Fermanı (1856) gayrimüslim haklarını genişletti.' },
        { q: 'Kırım Savaşı’ndan hemen sonra Paris Konferansı öncesi ilan edilen ferman hangisidir?', options: ['Tanzimat Fermanı', 'Islahat Fermanı'], answerIdx: 1, exp: '1856 Islahat Fermanı Paris Antlaşması öncesindedir.' }
      ]
    },
    {
      id: 'pair_akdeniz_karadeniz',
      subject: 'AYT Coğrafya-1',
      title: 'Akdeniz İklimi vs Karadeniz İklimi',
      leftName: 'Akdeniz İklimi',
      rightName: 'Karadeniz İklimi',
      rows: [
        { aspect: 'Yağış Rejimi', left: 'Düzensiz: kışın yağışlı, yazın sıcak ve kurak.', right: 'Düzenli: her mevsim yağışlı, en çok sonbaharda.' },
        { aspect: 'Yağış Türü', left: 'Cephesel (frontal) yağışlar baskın.', right: 'Yamaç (orografik) yağışlar baskın.' },
        { aspect: 'Sıcaklık Farkı', left: 'Yıllık sıcaklık farkı orta düzeyde (15–18°C).', right: 'Yıllık sıcaklık farkı EN AZ (10–13°C).' },
        { aspect: 'Bitki Örtüsü', left: 'Kızılçam ormanları ve maki.', right: 'Gür geniş/iğne yapraklı ormanlar.' }
      ],
      quiz: [
        { q: 'Her mevsim yağışlı olup yağış rejimi en düzenli olan iklim hangisidir?', options: ['Akdeniz İklimi', 'Karadeniz İklimi'], answerIdx: 1, exp: 'Karadeniz ikliminde kurak mevsim yoktur.' },
        { q: 'Yaz kuraklığının belirgin ve bitki örtüsünün maki olduğu iklim hangisidir?', options: ['Akdeniz İklimi', 'Karadeniz İklimi'], answerIdx: 0, exp: 'Kızılçam ve maki Akdeniz ikliminin karakteristiğidir.' },
        { q: 'Yamaç (orografik) yağışları en çok hangi iklimde görülür?', options: ['Akdeniz İklimi', 'Karadeniz İklimi'], answerIdx: 1, exp: 'Dağların kıyıya paralel ve yakın uzandığı Karadeniz’de baskındır.' }
      ]
    },
    {
      id: 'pair_kirik_kivrim',
      subject: 'AYT Coğrafya-1',
      title: 'Kırık Dağlar vs Kıvrım Dağlar',
      leftName: 'Kırık Dağlar (Horst)',
      rightName: 'Kıvrım Dağlar (Antiklinal)',
      rows: [
        { aspect: 'Kaya Yapısı', left: 'Sert tabakalar basınçla kırılır (fay oluşur).', right: 'Esnek tabakalar yan basınçla bükülür.' },
        { aspect: 'Yer Şekli', left: 'Yükselen = horst, çöken = graben.', right: 'Yükselen = antiklinal, çöken = senklinal.' },
        { aspect: 'Türkiye Örnekleri', left: 'Kaz, Madra, Yunt, Boz, Aydın, Menteşe, Nur.', right: 'Kuzey Anadolu Dağları, Toroslar, Bolkar, Aladağlar.' },
        { aspect: 'Ek Özellik', left: 'Fay hatları, sıcak su/jeotermal kaynakları zengin.', right: 'Akdeniz/Karadeniz’de kıyıya paralel uzanır.' }
      ],
      quiz: [
        { q: 'Sert tabakaların faylanarak horst-graben oluşturduğu dağ türü hangisidir?', options: ['Kırık Dağlar', 'Kıvrım Dağlar'], answerIdx: 0, exp: 'Kırılma Ege ve Hatay Nur Dağlarında yaygındır.' },
        { q: 'Toroslar ve Kaçkarlar hangi oluşum türüne örnektir?', options: ['Kırık Dağlar', 'Kıvrım Dağlar'], answerIdx: 1, exp: 'Esnek tortul tabakaların kıvrılmasıyla oluşmuşlardır.' },
        { q: 'Kaz, Madra, Yunt ve Bozdağlar hangi gruba girer?', options: ['Kırık Dağlar', 'Kıvrım Dağlar'], answerIdx: 0, exp: 'KAZMA YUTMUŞ BOZ AYI kodlaması kırık dağları verir.' }
      ]
    },
    {
      id: 'pair_mevsimlik_surekli_goc',
      subject: 'AYT Coğrafya-1',
      title: 'Mevsimlik Göç vs Sürekli / Dış Göç',
      leftName: 'Mevsimlik (Geçici) Göç',
      rightName: 'Sürekli / Dış Göç',
      rows: [
        { aspect: 'Süre', left: 'Yılın belirli dönemlerinde gidilir, geri dönülür.', right: 'Kalıcı yerleşme ve ikamet değişikliği.' },
        { aspect: 'Neden', left: 'Tarım hasadı, turizm, inşaat, yaylacılık.', right: 'İş/sanayi, eğitim, güvenlik, beyin göçü.' },
        { aspect: 'Örnekler', left: 'Çukurova pamuk, Karadeniz fındık, Antalya turizm.', right: 'Büyükşehirlere göç, yurt dışı mühendis/doktor göçü.' },
        { aspect: 'Nüfus Etkisi', left: 'Kalıcı nüfus sayımını az değiştirir.', right: 'Kırsalı boşaltır, şehirlerde altyapı sorunu doğurur.' }
      ],
      quiz: [
        { q: 'Yazın Antalya’ya çalışmaya gidip kışın memlekete dönmek nedir?', options: ['Mevsimlik Göç', 'Sürekli / Dış Göç'], answerIdx: 0, exp: 'Belirli dönemle sınırlı geri dönüşlü göçtür.' },
        { q: 'Ülkeden yetişmiş bilim insanlarının başka ülkeye kalıcı gitmesi nedir?', options: ['Mevsimlik Göç', 'Sürekli / Dış Göç'], answerIdx: 1, exp: 'Beyin göçü sürekli dış göçün özel bir türüdür.' },
        { q: 'Karadeniz’de fındık toplama döneminde yaşanan hareketlilik hangisidir?', options: ['Mevsimlik Göç', 'Sürekli / Dış Göç'], answerIdx: 0, exp: 'Mevsimlik tarım işçiliği geçici göç örneğidir.' }
      ]
    },
    {
      id: 'pair_rasyonalizm_empirizm',
      subject: 'TYT Sosyal',
      title: 'Rasyonalizm vs Empirizm',
      leftName: 'Rasyonalizm (Akılcılık)',
      rightName: 'Empirizm (Deneycilik)',
      rows: [
        { aspect: 'Bilgi Kaynağı', left: 'Doğru bilginin kaynağı AKILDIR.', right: 'Doğru bilginin kaynağı DENEY ve DUYULARDIR.' },
        { aspect: 'Doğuştan Bilgi', left: 'Doğuştan (a priori) bilgi vardır.', right: 'Doğuştan bilgi yok; zihin "boş levha"dır (tabula rasa).' },
        { aspect: 'Yöntem', left: 'Tümdengelim (matematiksel kesinlik).', right: 'Tümevarım ve gözlem.' },
        { aspect: 'Temsilciler', left: 'Platon, Aristoteles, Descartes, Hegel.', right: 'John Locke, David Hume, Berkeley.' }
      ],
      quiz: [
        { q: '"Zihin doğuştan boş bir levhadır (tabula rasa)" diyen akım hangisidir?', options: ['Rasyonalizm', 'Empirizm'], answerIdx: 1, exp: 'John Locke’a (Empirizm) ait temel görüştür.' },
        { q: 'Descartes ve Platon hangi bilgi akımının temsilcisidir?', options: ['Rasyonalizm', 'Empirizm'], answerIdx: 0, exp: 'Aklı ve doğuştan bilgiyi esas alan rasyonalistlerdir.' },
        { q: 'Tümdengelim ve a priori (deney öncesi) bilgi vurgusu hangisine aittir?', options: ['Rasyonalizm', 'Empirizm'], answerIdx: 0, exp: 'A priori bilgi rasyonalizmin ayırt edici özelliğidir.' }
      ]
    },
    {
      id: 'pair_idealizm_materyalizm',
      subject: 'TYT Sosyal',
      title: 'İdealizm vs Materyalizm',
      leftName: 'İdealizm',
      rightName: 'Materyalizm (Maddecilik)',
      rows: [
        { aspect: 'Asıl Varlık', left: 'Varlık temelde düşünce, ruh veya idea’dır.', right: 'Varlık temelde MADDEDİR; ruh maddenin ürünüdür.' },
        { aspect: 'Değişim & Bilinç', left: 'Düşünce maddeyi şekillendirir.', right: 'Madde bilincin dışındadır ve önceliklidir.' },
        { aspect: 'Temsilciler', left: 'Platon, Berkeley, Hegel.', right: 'Demokritos, Hobbes, Karl Marx.' },
        { aspect: 'Anahtar Kelime', left: 'İdea, tin, ruh, algılanmış olmak.', right: 'Atom, madde, fiziksel gerçeklik, diyalektik madde.' }
      ],
      quiz: [
        { q: '"Var olmak algılanmış olmaktır" sözü hangi yaklaşıma uyar?', options: ['İdealizm', 'Materyalizm'], answerIdx: 0, exp: 'Berkeley’in öznel idealizmine aittir.' },
        { q: 'Her şeyi atomlar ve maddi hareketlerle açıklayan akım hangisidir?', options: ['İdealizm', 'Materyalizm'], answerIdx: 1, exp: 'Demokritos ve materyalistler maddeyi temel alır.' },
        { q: 'Hegel’in "Mutlak Tin (Geist)" anlayışı hangi gruba girer?', options: ['İdealizm', 'Materyalizm'], answerIdx: 0, exp: 'Hegel nesnel idealizmin en önemli temsilcisidir.' }
      ]
    },
    {
      id: 'pair_isimfiil_kalici',
      subject: 'TYT Dil Bilgisi',
      title: 'İsim-Fiil vs Kalıcı Ad',
      leftName: 'İsim-Fiil (Mastar)',
      rightName: 'Kalıcı Ad (Kalıcı İsim)',
      rows: [
        { aspect: 'Fiil Özelliği', left: 'Eylem anlamını korur.', right: 'Eylem anlamını kaybeder; bir nesne/kavram adı olur.' },
        { aspect: 'Olumsuzluk (-ma)', left: 'Olumsuzu yapılabilir (okumak → okumamak).', right: 'Olumsuzu YAPILAMAZ ("dondurmama" ≠ yiyecek).' },
        { aspect: 'Ekler', left: '-ma/-me, -iş/-ış, -mak/-mek.', right: 'Aynı ekleri alır ama artık isimleşmiştir.' },
        { aspect: 'Örnekler', left: 'Kitap okuması, erken gitmek, gülüşü.', right: 'Dondurma, sarma, dolma, çakmak, görüş, ekmek.' }
      ],
      quiz: [
        { q: '"Masadaki dolma çok sıcaktı." cümlesindeki "dolma" nedir?', options: ['İsim-Fiil', 'Kalıcı Ad'], answerIdx: 1, exp: 'Yemek adı olduğu için eylem anlamını kaybetmiş kalıcı addır.' },
        { q: '"Şişenin ağzına kadar dolması uzun sürdü." cümlesindeki "dolması" nedir?', options: ['İsim-Fiil', 'Kalıcı Ad'], answerIdx: 0, exp: 'Olumsuzu "dolmaması" yapılabilir; eylem anlamı sürer.' },
        { q: '"Bize yeni bir çakmak al." cümlesindeki "çakmak" nedir?', options: ['İsim-Fiil', 'Kalıcı Ad'], answerIdx: 1, exp: 'Somut bir nesnenin adıdır, kalıcı addır.' }
      ]
    },
    {
      id: 'pair_sifatfiil_sifat',
      subject: 'TYT Dil Bilgisi',
      title: 'Sıfat-Fiil vs Sıfat',
      leftName: 'Sıfat-Fiil (Ortaç)',
      rightName: 'Sıfat (Ön Ad)',
      rows: [
        { aspect: 'Kök / Ek', left: 'Fiil kök/gövdesine "-an/-ası/-mez/-ar/-dik/-ecek/-miş" gelir.', right: 'İsim köklü veya türemiş sade sıfatlardır; fiilimsi eki yok.' },
        { aspect: 'Olumsuzluk', left: 'Olumsuzluk eki (-ma/-me) alır (koşan → koşmayan).', right: 'Fiilimsi olumsuzu almaz ("kırmızı" → olmaz).' },
        { aspect: 'Cümle Görevi', left: 'Hem fiilimsi hem sıfat görevi üstlenir.', right: 'Yalnızca ismi niteler veya belirtir.' },
        { aspect: 'Örnekler', left: 'Kırılan cam, okunacak kitap, tanıdık yüz.', right: 'Kırık cam, kalın kitap, eski yüz, güzel ev.' }
      ],
      quiz: [
        { q: '"Çürük elmaları ayırdık." cümlesindeki "çürük" nedir?', options: ['Sıfat-Fiil', 'Sıfat'], answerIdx: 1, exp: 'Fiilimsi eki (-an/-miş vb.) yoktur; yapım ekli sade sıfattır.' },
        { q: '"Çürüyen elmaları ayırdık." cümlesindeki "çürüyen" nedir?', options: ['Sıfat-Fiil', 'Sıfat'], answerIdx: 0, exp: 'Fiile "-an/-en" eki gelmiş, olumsuzu "çürümeyen" yapılabilir.' },
        { q: '"Tanıdık bir ses duydum." cümlesindeki "tanıdık" nedir?', options: ['Sıfat-Fiil', 'Sıfat'], answerIdx: 0, exp: 'Fiile "-dık" sıfat-fiil eki gelmiştir.' }
      ]
    },
    {
      id: 'pair_de_ki_baglac_ek',
      subject: 'TYT Dil Bilgisi',
      title: 'Bağlaç "de/ki" vs Ek "-de/-ki"',
      leftName: 'Bağlaç (de / ki)',
      rightName: 'Ek (-de / -ki)',
      rows: [
        { aspect: 'Yazım', left: 'Kendinden önceki sözcükten AYRI yazılır.', right: 'Kendinden önceki sözcüğe BİTİŞİK yazılır.' },
        { aspect: 'Ünlü / Ünsüz Uyumu', left: '"de/da" sertleşmez ("te/ta" olmaz); "ki" hep "ki"dir.', right: '"-de/-da/-te/-ta" sertleşir; "-ki"nadiren "-kü" olur (dünkü).' },
        { aspect: 'Çıkarma Testi', left: 'Cümleden çıkarınca anlam bozulmaz.', right: 'Cümleden çıkarınca anlam/yapı bozulur.' },
        { aspect: 'Örnekler', left: 'Sen de gel. / Bilirim ki gelecek.', right: 'Evde kaldı. / Evdeki hesap. / Onunki.' }
      ],
      quiz: [
        { q: 'Hangisinde "de/da" BAĞLAÇtır?', options: ['Evde kimse yok.', 'O da bizimle geldi.'], answerIdx: 1, exp: 'Çıkarınca "O bizimle geldi." anlamlıdır; ayrı yazılır.' },
        { q: '"Benimki çok eskidi." cümlesindeki "-ki" nedir?', options: ['Bağlaç', 'İlgi Zamiri (Ek)'], answerIdx: 1, exp: 'Bir ismin yerini tutan ilgi zamiridir; bitişik yazılır.' },
        { q: 'Sertleşip "-te/-ta" şeklini ALAMAYAN hangisidir?', options: ['Bağlaç "de"', 'Bulunma Eki "-de"'], answerIdx: 0, exp: 'Bağlaç olan "de/da" hiçbir zaman "te/ta" biçimine girmez.' }
      ]
    }
  ];

  // --- EA Mnemonics ---
  const MNEMONICS = [
    {
      id: 'mn_kirik_daglar',
      subject: 'AYT Coğrafya-1',
      title: 'Ege Kırık Dağları',
      code: 'KAZMA YUTMUŞ BOZ AYI',
      expansion: 'Kaz, Madra, Yunt, Bozdağlar, Aydın ( + Menteşe ve Hatay’da Nur/Amanos)',
      tip: 'Ege’de kuzeyden güneye doğru sırayla iner; aralarındaki çöküntü ovaları (graben) verimli tarım alanlarıdır.'
    },
    {
      id: 'mn_bes_hececiler',
      subject: 'AYT Edebiyat',
      title: 'Beş Hececiler',
      code: 'F E Y H O',
      expansion: 'Faruk Nafiz Çamlıbel • Enis Behiç Koryürek • Yusuf Ziya Ortaç • Halit Fahri Ozansoy • Orhan Seyfi Orhon',
      tip: 'Hepsi şiire aruzla başlayıp Ziya Gökalp etkisiyle heceye geçti; Anadolu’yu memleketçi ruhla anlattılar.'
    },
    {
      id: 'mn_yedi_mesaleciler',
      subject: 'AYT Edebiyat',
      title: 'Yedi Meşaleciler',
      code: 'CEVİZ SaMSuN',
      expansion: 'Cevdet Kudret • Vasfi Mahir • Yaşar Nabi • Ziya Osman Saba • Sabri Esat • Muammer Lütfi • Kenan Hulusi (tek hikâyeci)',
      tip: 'Sloganları: "Canlılık, samimiyet ve daima yenilik!" — Beş Hececiler’in memleketçi havasına tepki.'
    },
    {
      id: 'mn_fecriati',
      subject: 'AYT Edebiyat',
      title: 'Fecr-i Ati Temel Bilgileri',
      code: 'Ş-M-B-H',
      expansion: 'Şahsi (sanat şahsi) • Muhterem (sanat muhterem) • Beyanname (ilk bildiri, 1909) • Haşim (en güçlü isim Ahmet Haşim)',
      tip: 'Kısa ömürlü oldular ama edebiyatımızda ilk bildiriyi yayımlayan topluluk olarak ÖSYM’de sık sorulurlar.'
    },
    {
      id: 'mn_cepheler',
      subject: 'AYT Tarih-1',
      title: 'Kurtuluş Savaşı Cepheleri',
      code: 'D-G / G-A / B-M',
      expansion: 'Doğu → Gümrü Antlaşması • Güney → Ankara Antlaşması • Batı → Mudanya Ateşkesi (→ Lozan)',
      tip: 'Kronolojik kapanış sırası da aynıdır: Doğu (1920) → Güney (1921) → Batı (1922).'
    },
    {
      id: 'mn_ruzgarlar',
      subject: 'AYT Coğrafya-1',
      title: 'Türkiye Yerel Rüzgârları',
      code: 'KAYIP SAKAL',
      expansion: 'Kuzeyden (soğuk): Karayel, Yıldız, Poyraz • Güneyden (sıcak): Samyeli (Keşişleme), Kıble, Lodos',
      tip: 'Kuzeyden esenler sıcaklığı düşürür, güneyden esenler artırır (enlem etkisi).'
    },
    {
      id: 'mn_fiilimsi',
      subject: 'TYT Dil Bilgisi',
      title: 'Sıfat-Fiil Ekleri',
      code: 'ANASI MEZAR DİKECEKMİŞ',
      expansion: '-an/-en, -ası/-esi, -mez/-maz, -ar/-er, -dik/-dık, -ecek/-acak, -miş/-mış',
      tip: 'Bu ekler cümle sonunda çekimli fiil (kip eki) olursa fiilimsi DEĞİLDİR; mutlaka ismi nitelediğini veya adlaştığını kontrol et.'
    },
    {
      id: 'mn_sert_unsuz',
      subject: 'TYT Dil Bilgisi',
      title: 'Sert Ünsüzler (Benzeşme)',
      code: 'FISTIKÇI ŞAHAP',
      expansion: 'f, s, t, k, ç, ş, h, p',
      tip: 'Bu harflerle biten sözcüğe c, d, g ile başlayan ek geldiğinde ç, t, k’ye dönüşür (sınıf-da → sınıfta).'
    },
    {
      id: 'mn_karstik_ovalar',
      subject: 'AYT Coğrafya-1',
      title: 'Akdeniz Karstik Ovaları (Polye)',
      code: 'T A K K E',
      expansion: 'Tefenni • Acıpayam • Korkuteli • Kestel • Elmalı (+ Muğla)',
      tip: 'Kireçtaşının (kalker) erimesiyle oluşan polye ovalarıdır; delta ovalarıyla karıştırma.'
    },
    {
      id: 'mn_milat',
      subject: 'AYT Tarih-1',
      title: 'I. İnönü Zaferi Sonuçları',
      code: 'M İ L A T',
      expansion: 'Moskova Antlaşması • İstiklâl Marşı • Londra Konferansı • Afgan Dostluk Antlaşması • Teşkilat-ı Esasiye (1921 Anayasası)',
      tip: 'Hepsi 1921’de gerçekleşen I. İnönü sonrası diplomatik ve hukuki kazanımlardır.'
    }
  ];

  // --- 4 Clean Responsive SVG Mind Maps ---
  const MIND_MAPS = [
    {
      id: 'mm_edebiyat',
      title: 'Tanzimat – Cumhuriyet Edebiyatı',
      subject: 'AYT Edebiyat',
      svg: `
        <svg viewBox="0 0 900 500" class="w-full h-auto max-w-full block" role="img" aria-label="Tanzimat-Cumhuriyet Edebiyatı Zihin Haritası">
          <rect x="0" y="0" width="900" height="500" rx="20" fill="#f8fafc" />
          <g stroke-width="3.5" fill="none" stroke-linecap="round">
            <path d="M450 250 C340 160, 260 115, 195 100" stroke="#4f46e5" />
            <path d="M450 250 C560 160, 640 115, 705 100" stroke="#7c3aed" />
            <path d="M450 250 C320 250, 250 255, 185 255" stroke="#0891b2" />
            <path d="M450 250 C580 250, 650 255, 715 255" stroke="#059669" />
            <path d="M450 250 C340 350, 260 390, 195 405" stroke="#d97706" />
            <path d="M450 250 C560 350, 640 390, 705 405" stroke="#e11d48" />
          </g>
          <g font-family="Inter, system-ui, sans-serif">
            <!-- Center -->
            <rect x="345" y="210" width="210" height="80" rx="18" fill="#4f46e5" />
            <text x="450" y="244" text-anchor="middle" fill="#ffffff" font-size="18" font-weight="800">TÜRK EDEBİYATI</text>
            <text x="450" y="269" text-anchor="middle" fill="#e0e7ff" font-size="13" font-weight="600">Tanzimat → Cumhuriyet</text>

            <!-- Top Left -->
            <rect x="30" y="46" width="240" height="106" rx="16" fill="#eef2ff" stroke="#6366f1" stroke-width="2" />
            <text x="150" y="75" text-anchor="middle" fill="#312e81" font-size="15" font-weight="800">Tanzimat (1860–1896)</text>
            <text x="150" y="99" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">1. Dönem: Toplum için sanat</text>
            <text x="150" y="119" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">2. Dönem: Sanat için sanat</text>
            <text x="150" y="139" text-anchor="middle" fill="#475569" font-size="11.5">Şinasi • N. Kemal • Recaizade</text>

            <!-- Top Right -->
            <rect x="630" y="46" width="240" height="106" rx="16" fill="#f5f3ff" stroke="#8b5cf6" stroke-width="2" />
            <text x="750" y="75" text-anchor="middle" fill="#4c1d95" font-size="15" font-weight="800">Servet-i Fünun (1896)</text>
            <text x="750" y="99" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Ağır dil • Salon romanı</text>
            <text x="750" y="119" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">İlk Batılı roman &amp; Eylül</text>
            <text x="750" y="139" text-anchor="middle" fill="#475569" font-size="11.5">T. Fikret • Halit Ziya • M. Rauf</text>

            <!-- Mid Left -->
            <rect x="20" y="206" width="225" height="96" rx="16" fill="#ecfeff" stroke="#0891b2" stroke-width="2" />
            <text x="132" y="235" text-anchor="middle" fill="#164e63" font-size="15" font-weight="800">Fecr-i Ati (1909)</text>
            <text x="132" y="259" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">İlk beyanname &amp; öz şiir</text>
            <text x="132" y="280" text-anchor="middle" fill="#475569" font-size="11.5">Ahmet Haşim (en kalıcı)</text>

            <!-- Mid Right -->
            <rect x="655" y="206" width="225" height="96" rx="16" fill="#ecfdf5" stroke="#059669" stroke-width="2" />
            <text x="767" y="235" text-anchor="middle" fill="#064e3b" font-size="15" font-weight="800">Millî Edebiyat (1911)</text>
            <text x="767" y="259" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Yeni Lisan • Sade Türkçe</text>
            <text x="767" y="280" text-anchor="middle" fill="#475569" font-size="11.5">Ö. Seyfettin • Y. Kadri • Reşat Nuri</text>

            <!-- Bottom Left -->
            <rect x="30" y="352" width="240" height="106" rx="16" fill="#fffbeb" stroke="#d97706" stroke-width="2" />
            <text x="150" y="381" text-anchor="middle" fill="#78350f" font-size="15" font-weight="800">Garip / I. Yeni (1941)</text>
            <text x="150" y="405" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Ölçü &amp; şairaneliğe karşı</text>
            <text x="150" y="425" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Sokaktaki insan • Sade dil</text>
            <text x="150" y="445" text-anchor="middle" fill="#475569" font-size="11.5">Orhan Veli • Melih C. • Oktay R.</text>

            <!-- Bottom Right -->
            <rect x="630" y="352" width="240" height="106" rx="16" fill="#fff1f2" stroke="#e11d48" stroke-width="2" />
            <text x="750" y="381" text-anchor="middle" fill="#881337" font-size="15" font-weight="800">İkinci Yeni (1950+)</text>
            <text x="750" y="405" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Soyut, kapalı &amp; imgeci şiir</text>
            <text x="750" y="425" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Garip’in basitliğine tepki</text>
            <text x="750" y="445" text-anchor="middle" fill="#475569" font-size="11.5">C. Süreya • T. Uyar • E. Cansever</text>
          </g>
        </svg>
      `
    },
    {
      id: 'mm_kurtulus',
      title: 'Kurtuluş Savaşı',
      subject: 'AYT Tarih-1',
      svg: `
        <svg viewBox="0 0 900 500" class="w-full h-auto max-w-full block" role="img" aria-label="Kurtuluş Savaşı Zihin Haritası">
          <rect x="0" y="0" width="900" height="500" rx="20" fill="#f8fafc" />
          <g stroke-width="3.5" fill="none" stroke-linecap="round">
            <path d="M450 245 C320 155, 250 120, 175 110" stroke="#b45309" />
            <path d="M450 245 C580 155, 650 120, 725 110" stroke="#dc2626" />
            <path d="M450 245 C320 345, 250 385, 175 395" stroke="#0f766e" />
            <path d="M450 245 C580 345, 650 385, 725 395" stroke="#4338ca" />
            <path d="M450 245 L450 85" stroke="#2563eb" />
          </g>
          <g font-family="Inter, system-ui, sans-serif">
            <rect x="345" y="205" width="210" height="80" rx="18" fill="#dc2626" />
            <text x="450" y="239" text-anchor="middle" fill="#ffffff" font-size="18" font-weight="800">KURTULUŞ SAVAŞI</text>
            <text x="450" y="264" text-anchor="middle" fill="#fee2e2" font-size="13" font-weight="600">1919 – 1923</text>

            <rect x="330" y="22" width="240" height="72" rx="15" fill="#eff6ff" stroke="#2563eb" stroke-width="2" />
            <text x="450" y="51" text-anchor="middle" fill="#1e3a8a" font-size="14.5" font-weight="800">TBMM (23 Nisan 1920)</text>
            <text x="450" y="73" text-anchor="middle" fill="#334155" font-size="12">Millî Egemenlik • Güçler Birliği</text>

            <rect x="28" y="60" width="245" height="114" rx="16" fill="#fffbeb" stroke="#d97706" stroke-width="2" />
            <text x="150" y="90" text-anchor="middle" fill="#78350f" font-size="15" font-weight="800">1. Hazırlık (1919)</text>
            <text x="150" y="114" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Amasya: Amaç, Gerekçe, Yöntem</text>
            <text x="150" y="135" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Erzurum: Bölgesel, Ulusal Karar</text>
            <text x="150" y="156" text-anchor="middle" fill="#475569" font-size="11.5">Sivas: Tüm cemiyetler birleşti</text>

            <rect x="627" y="60" width="245" height="114" rx="16" fill="#fef2f2" stroke="#dc2626" stroke-width="2" />
            <text x="750" y="90" text-anchor="middle" fill="#7f1d1d" font-size="15" font-weight="800">2. Doğu &amp; Güney Cephesi</text>
            <text x="750" y="114" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Doğu: Ermeniler → Gümrü (1920)</text>
            <text x="750" y="135" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Güney: Fransızlar → Ankara (1921)</text>
            <text x="750" y="156" text-anchor="middle" fill="#475569" font-size="11.5">Doğu’da Kazım Karabekir (XV. Kolordu)</text>

            <rect x="28" y="330" width="255" height="126" rx="16" fill="#f0fdfa" stroke="#0f766e" stroke-width="2" />
            <text x="155" y="360" text-anchor="middle" fill="#134e4a" font-size="15" font-weight="800">3. Batı Cephesi (1921–1922)</text>
            <text x="155" y="384" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">I. İnönü → MİLAT sonuçları</text>
            <text x="155" y="405" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Sakarya → Son savunma, Gazilik</text>
            <text x="155" y="426" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Büyük Taarruz → Kesin Zafer</text>
            <text x="155" y="445" text-anchor="middle" fill="#475569" font-size="11.5">Mudanya Ateşkesi (11 Ekim 1922)</text>

            <rect x="617" y="330" width="255" height="126" rx="16" fill="#eef2ff" stroke="#4338ca" stroke-width="2" />
            <text x="744" y="360" text-anchor="middle" fill="#312e81" font-size="15" font-weight="800">4. Diplomatik Sonuç</text>
            <text x="744" y="384" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Saltanat kaldırıldı (1 Kas 1922)</text>
            <text x="744" y="405" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Lozan Antlaşması (24 Tem 1923)</text>
            <text x="744" y="426" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Kapitülasyonlar tamamen kalktı</text>
            <text x="744" y="445" text-anchor="middle" fill="#475569" font-size="11.5">Cumhuriyetin İlanı (29 Ekim 1923)</text>
          </g>
        </svg>
      `
    },
    {
      id: 'mm_cografya',
      title: 'Türkiye Yer Şekilleri & İklimi',
      subject: 'AYT Coğrafya-1',
      svg: `
        <svg viewBox="0 0 900 500" class="w-full h-auto max-w-full block" role="img" aria-label="Türkiye Yer Şekilleri ve İklimi Zihin Haritası">
          <rect x="0" y="0" width="900" height="500" rx="20" fill="#f8fafc" />
          <g stroke-width="3.5" fill="none" stroke-linecap="round">
            <path d="M450 250 C310 155, 240 120, 175 110" stroke="#059669" />
            <path d="M450 250 C590 155, 660 120, 725 110" stroke="#0284c7" />
            <path d="M450 250 C310 345, 240 385, 175 395" stroke="#d97706" />
            <path d="M450 250 C590 345, 660 385, 725 395" stroke="#7c3aed" />
          </g>
          <g font-family="Inter, system-ui, sans-serif">
            <rect x="335" y="208" width="230" height="84" rx="18" fill="#0f766e" />
            <text x="450" y="242" text-anchor="middle" fill="#ffffff" font-size="17" font-weight="800">TÜRKİYE FİZİKİ</text>
            <text x="450" y="268" text-anchor="middle" fill="#ccfbf1" font-size="13" font-weight="600">Yer Şekilleri &amp; İklim</text>

            <rect x="28" y="48" width="255" height="128" rx="16" fill="#ecfdf5" stroke="#059669" stroke-width="2" />
            <text x="155" y="78" text-anchor="middle" fill="#064e3b" font-size="15" font-weight="800">Dağ Oluşumu</text>
            <text x="155" y="102" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Kırık (Ege): Kaz-Madra-Yunt-Boz</text>
            <text x="155" y="123" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Kıvrım: Toroslar &amp; K. Anadolu</text>
            <text x="155" y="144" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Volkanik: Ağrı, Erciyes, Nemrut</text>
            <text x="155" y="164" text-anchor="middle" fill="#475569" font-size="11.5">İstisna: Menteşe &amp; Nur Dağları</text>

            <rect x="617" y="48" width="255" height="128" rx="16" fill="#f0f9ff" stroke="#0284c7" stroke-width="2" />
            <text x="744" y="78" text-anchor="middle" fill="#0c4a6e" font-size="15" font-weight="800">Ovalar &amp; Platolar</text>
            <text x="744" y="102" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Delta: Çukurova, Bafra, Çarşamba</text>
            <text x="744" y="123" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Karstik (TAKKE): Acıpayam, Elmalı</text>
            <text x="744" y="144" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Lav Platosu: Erzurum-Kars</text>
            <text x="744" y="164" text-anchor="middle" fill="#475569" font-size="11.5">Karstik Plato: Teke &amp; Taşeli</text>

            <rect x="28" y="328" width="255" height="128" rx="16" fill="#fffbeb" stroke="#d97706" stroke-width="2" />
            <text x="155" y="358" text-anchor="middle" fill="#78350f" font-size="15" font-weight="800">3 Ana İklim Tipi</text>
            <text x="155" y="382" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Akdeniz: Kış yağış, maki</text>
            <text x="155" y="403" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Karadeniz: Her mevsim, orman</text>
            <text x="155" y="424" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Karasal: İlkbahar yağış, bozkır</text>
            <text x="155" y="444" text-anchor="middle" fill="#475569" font-size="11.5">Erzurum-Kars: Yaz yağışı, çayır</text>

            <rect x="617" y="328" width="255" height="128" rx="16" fill="#f5f3ff" stroke="#7c3aed" stroke-width="2" />
            <text x="744" y="358" text-anchor="middle" fill="#4c1d95" font-size="15" font-weight="800">Rüzgârlar &amp; Yağış</text>
            <text x="744" y="382" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Soğuk: Karayel, Yıldız, Poyraz</text>
            <text x="744" y="403" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Sıcak: Samyeli, Kıble, Lodos</text>
            <text x="744" y="424" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">Yağış: Yamaç / Cephe / Konveks.</text>
            <text x="744" y="444" text-anchor="middle" fill="#475569" font-size="11.5">Kodlama: KAYIP SAKAL</text>
          </g>
        </svg>
      `
    },
    {
      id: 'mm_fiilimsiler',
      title: 'Fiilimsiler & Sözcük Türleri',
      subject: 'TYT Dil Bilgisi',
      svg: `
        <svg viewBox="0 0 900 500" class="w-full h-auto max-w-full block" role="img" aria-label="Fiilimsiler ve Sözcük Türleri Zihin Haritası">
          <rect x="0" y="0" width="900" height="500" rx="20" fill="#f8fafc" />
          <g stroke-width="3.5" fill="none" stroke-linecap="round">
            <path d="M450 120 C310 175, 220 205, 165 225" stroke="#4f46e5" />
            <path d="M450 120 L450 225" stroke="#059669" />
            <path d="M450 120 C590 175, 680 205, 735 225" stroke="#e11d48" />
            <path d="M450 365 L165 365" stroke="#64748b" stroke-dasharray="6 5" />
            <path d="M450 365 L735 365" stroke="#64748b" stroke-dasharray="6 5" />
          </g>
          <g font-family="Inter, system-ui, sans-serif">
            <rect x="330" y="42" width="240" height="78" rx="18" fill="#312e81" />
            <text x="450" y="76" text-anchor="middle" fill="#ffffff" font-size="18" font-weight="800">FİİLİMSİLER (EYLEMSİ)</text>
            <text x="450" y="100" text-anchor="middle" fill="#c7d2fe" font-size="12.5" font-weight="600">Fiil kökü + özel ek • Kip almaz</text>

            <rect x="32" y="218" width="260" height="128" rx="16" fill="#eef2ff" stroke="#4f46e5" stroke-width="2" />
            <text x="162" y="248" text-anchor="middle" fill="#312e81" font-size="16" font-weight="800">1. İsim-Fiil (Mastar)</text>
            <text x="162" y="274" text-anchor="middle" fill="#4f46e5" font-size="14" font-weight="800">-ma / -ış / -mak</text>
            <text x="162" y="298" text-anchor="middle" fill="#334155" font-size="12.5">Örn: okuma, gülüş, yazmak</text>
            <text x="162" y="324" text-anchor="middle" fill="#b45309" font-size="11.5" font-weight="700">Tuzak: dolma, dondurma = kalıcı ad!</text>

            <rect x="320" y="218" width="260" height="128" rx="16" fill="#ecfdf5" stroke="#059669" stroke-width="2" />
            <text x="450" y="248" text-anchor="middle" fill="#064e3b" font-size="16" font-weight="800">2. Sıfat-Fiil (Ortaç)</text>
            <text x="450" y="274" text-anchor="middle" fill="#059669" font-size="13.5" font-weight="800">-an -ası -mez -ar -dik -ecek -miş</text>
            <text x="450" y="298" text-anchor="middle" fill="#334155" font-size="12.5">Örn: koşan at, okunacak kitap</text>
            <text x="450" y="324" text-anchor="middle" fill="#b45309" font-size="11.5" font-weight="700">Kod: ANASI MEZAR DİKECEKMİŞ</text>

            <rect x="608" y="218" width="260" height="128" rx="16" fill="#fff1f2" stroke="#e11d48" stroke-width="2" />
            <text x="738" y="248" text-anchor="middle" fill="#881337" font-size="16" font-weight="800">3. Zarf-Fiil (Ulaç)</text>
            <text x="738" y="274" text-anchor="middle" fill="#e11d48" font-size="13" font-weight="800">-ıp -arak -ken -ince -eli -meden</text>
            <text x="738" y="298" text-anchor="middle" fill="#334155" font-size="12.5">Durum / zaman anlamı katar</text>
            <text x="738" y="324" text-anchor="middle" fill="#b45309" font-size="11.5" font-weight="700">Tekil zarf-fiilden sonra VİRGÜL YOK</text>

            <rect x="115" y="392" width="670" height="74" rx="16" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2" />
            <text x="450" y="422" text-anchor="middle" fill="#0f172a" font-size="14.5" font-weight="800">Sözcük Türleri Kısa Özet</text>
            <text x="450" y="446" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="600">İsim (ad) • Sıfat (ismi niteler) • Zamir (ismin yerini tutar) • Zarf (fiili/sıfatı niteler) • Edat • Bağlaç • Ünlem • Fiil</text>
          </g>
        </svg>
      `
    }
  ];

  // --- Synchronized History–Literature Timeline (1839 → 1965) ---
  const TIMELINE_EVENTS = [
    {
      id: 'tl_1839',
      era: 'Tanzimat',
      year: '1839',
      historyTitle: 'Tanzimat Fermanı (Gülhane Hatt-ı Hümâyunu)',
      historyDetail: 'Kanun üstünlüğü ve tüm tebaa için can, mal, namus güvenliği ilan edildi.',
      litTitle: 'Batılılaşma & İlk Çeviriler Zemini',
      litDetail: 'Gazetecilik öncesi çeviri ve yenileşme fikri filizlendi; Avrupa kültürüyle doğrudan temas arttı.',
      authors: 'Mustafa Reşit Paşa'
    },
    {
      id: 'tl_1856',
      era: 'Tanzimat',
      year: '1856',
      historyTitle: 'Islahat Fermanı & Paris Antlaşması',
      historyDetail: 'Kırım Savaşı sonrası gayrimüslimlere geniş haklar verildi; Osmanlı Avrupa devleti sayıldı.',
      litTitle: 'Tanzimat Öncüsü Yayınlar',
      litDetail: 'Batı edebiyatından ilk şiir çevirileri (Tercüme-i Manzume, 1859) ve tiyatro ilgisi hızlandı.',
      authors: 'Şinasi, Yusuf Kâmil Paşa'
    },
    {
      id: 'tl_1860',
      era: 'Tanzimat',
      year: '1860',
      historyTitle: 'Yeni Osmanlılar Hareketinin Doğuşu',
      historyDetail: 'Meşrutiyet ve anayasal yönetim talepleri aydınlar arasında güçlendi.',
      litTitle: 'Tanzimat 1. Dönem Başlangıcı',
      litDetail: 'İlk özel gazete Tercüman-ı Ahval ve ilk yerli tiyatro Şair Evlenmesi yayımlandı. "Sanat toplum içindir."',
      authors: 'Şinasi, Agâh Efendi, Namık Kemal, Ziya Paşa'
    },
    {
      id: 'tl_1876',
      era: 'Tanzimat',
      year: '1876',
      historyTitle: 'I. Meşrutiyet & Kanun-ı Esasi',
      historyDetail: 'Osmanlı tarihinin ilk anayasası yürürlüğe girdi; 1877–78 Osmanlı-Rus Savaşı sonrası Meclis kapandı.',
      litTitle: 'Tanzimat 2. Döneme Geçiş',
      litDetail: 'Baskı ortamında toplumsal konulardan bireysel temalara, "Sanat sanat içindir" anlayışına dönüldü.',
      authors: 'Recaizade Mahmut Ekrem, Abdülhak Hamit, Sami Paşazade'
    },
    {
      id: 'tl_1896',
      era: 'Servet-i Fünun & Fecr-i Ati',
      year: '1896',
      historyTitle: 'II. Abdülhamit Dönemi & İstibdat',
      historyDetail: 'Basın sansürünün yoğun olduğu, siyasi faaliyetlerin kısıtlandığı yıllar.',
      litTitle: 'Servet-i Fünun (Edebiyat-ı Cedide)',
      litDetail: 'Ağır dil, salon romanı, serbest müstezat; teknik açıdan ilk Batılı romanlar (Aşk-ı Memnu, Eylül).',
      authors: 'Tevfik Fikret, Cenap Şahabettin, Halit Ziya, Mehmet Rauf'
    },
    {
      id: 'tl_1908',
      era: 'Servet-i Fünun & Fecr-i Ati',
      year: '1908–09',
      historyTitle: 'II. Meşrutiyet & 31 Mart Olayı',
      historyDetail: 'İttihat ve Terakki etkili oldu; basın özgürlüğü kısmen yeniden açıldı.',
      litTitle: 'Fecr-i Ati Topluluğu (1909)',
      litDetail: 'Türk edebiyatında ilk beyanname: "Sanat şahsi ve muhteremdir." Kısa sürede dağıldı.',
      authors: 'Ahmet Haşim (en kalıcı), Tahsin Nahit, Emin Bülent'
    },
    {
      id: 'tl_1911',
      era: 'Millî Edebiyat',
      year: '1911–18',
      historyTitle: 'Trablusgarp, Balkan & I. Dünya Savaşı',
      historyDetail: 'Osmanlı’nın büyük toprak kayıpları ve Türkçülük fikrinin güçlenmesi.',
      litTitle: 'Millî Edebiyat & Yeni Lisan',
      litDetail: 'Selanik’te Genç Kalemler dergisinde "Yeni Lisan" yayımlandı. Sade Türkçe, hece ölçüsü, Anadolu.',
      authors: 'Ömer Seyfettin, Ziya Gökalp, Ali Canip Yöntem'
    },
    {
      id: 'tl_1919',
      era: 'Millî Edebiyat',
      year: '1919–22',
      historyTitle: 'Millî Mücadele & TBMM’nin Açılışı',
      historyDetail: 'Samsun, Amasya, Erzurum, Sivas, Sakarya, Büyük Taarruz ve Mudanya Ateşkesi.',
      litTitle: 'Kurtuluş Savaşı Edebiyatı',
      litDetail: 'Savaş yılları ve Anadolu gerçekliği roman/hikâyeye yansıdı (Ateşten Gömlek, Yaban, Çalıkuşu).',
      authors: 'Halide Edip, Yakup Kadri, Reşat Nuri, Mehmet Akif'
    },
    {
      id: 'tl_1923',
      era: 'Cumhuriyet',
      year: '1923–28',
      historyTitle: 'Cumhuriyetin İlanı & Harf İnkılabı',
      historyDetail: 'Lozan Antlaşması (1923), Cumhuriyet (29 Ekim 1923) ve Latin alfabesine geçiş (1928).',
      litTitle: 'Beş Hececiler & Yedi Meşaleciler',
      litDetail: 'Cumhuriyetin ilk yıllarında hece ölçüsüyle Anadolu sevgisi; 1928’de Yedi Meşaleciler bildirisi.',
      authors: 'Faruk Nafiz, Yusuf Ziya, Ziya Osman Saba, Yaşar Nabi'
    },
    {
      id: 'tl_1941',
      era: 'Cumhuriyet',
      year: '1941',
      historyTitle: 'II. Dünya Savaşı Yılları',
      historyDetail: 'Türkiye savaş dışı kaldı ancak ekonomik darlık, karne ve kıtlık gündelik hayatı etkiledi.',
      litTitle: 'Garip Hareketi (I. Yeni)',
      litDetail: 'Ortak kitapla ölçü, uyak ve şairanelik reddedildi. Sokaktaki sıradan insanın sade dili öne çıktı.',
      authors: 'Orhan Veli, Melih Cevdet Anday, Oktay Rifat'
    },
    {
      id: 'tl_1950',
      era: 'Cumhuriyet',
      year: '1950–54',
      historyTitle: 'Çok Partili Hayat & Kırdan Kente Göç',
      historyDetail: 'Demokrat Parti dönemi, sanayileşme ve büyükşehirlere hızlı iç göç dalgası.',
      litTitle: 'Toplumcu Gerçekçi & Mavi Hareketi',
      litDetail: 'Köy ve işçi sorunları (Yaşar Kemal, Orhan Kemal) ile Maviciler’in şairane ama diri şiir anlayışı.',
      authors: 'Yaşar Kemal, Orhan Kemal, Attilâ İlhan, Fakir Baykurt'
    },
    {
      id: 'tl_1956',
      era: 'Cumhuriyet',
      year: '1956–65',
      historyTitle: '1960 Darbesi & 1961 Anayasası',
      historyDetail: 'Toplumsal değişim, sendikal haklar ve özgürlük tartışmalarının arttığı dönem.',
      litTitle: 'İkinci Yeni Şiiri',
      litDetail: 'Garip’in basitliğine tepki: soyut, imgeci, kapalı anlatım ve bireysel bunalım.',
      authors: 'Cemal Süreya, Turgut Uyar, Edip Cansever, Ece Ayhan, Sezai Karakoç'
    }
  ];

  // =========================================================================
  // 2. SAFE STORAGE & NORMALIZATION HELPERS
  // =========================================================================

  function getGlobalScope() {
    if (typeof window !== 'undefined') return window;
    return globalThis;
  }

  function getLocalStorage() {
    const g = getGlobalScope();
    try {
      if (g && g.localStorage) return g.localStorage;
    } catch (e) {}
    return null;
  }

  function safeReadStorage(key) {
    const ls = getLocalStorage();
    if (!ls) return null;
    try { return ls.getItem(key); } catch (e) { return null; }
  }

  function safeWriteStorage(key, val) {
    const ls = getLocalStorage();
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

  function normalizeTrAscii(str) {
    return String(str == null ? '' : str)
      .toLocaleLowerCase('tr-TR')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/â/g, 'a')
      .replace(/î/g, 'i')
      .replace(/û/g, 'u')
      .replace(/[^\w\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function notify(message, type) {
    const g = getGlobalScope();
    if (g && typeof g.showToast === 'function') {
      try { g.showToast(message, type || 'info'); } catch (e) {}
    }
  }

  function defaultStore() {
    return {
      studiedTopics: {},
      pairScores: {},
      feynmanLogs: []
    };
  }

  function loadStore() {
    const parsed = safeParseJSON(safeReadStorage(STORAGE_KEY), null);
    const base = defaultStore();
    if (!parsed || typeof parsed !== 'object') return base;
    if (parsed.studiedTopics && typeof parsed.studiedTopics === 'object' && !Array.isArray(parsed.studiedTopics)) {
      base.studiedTopics = { ...parsed.studiedTopics };
    }
    if (parsed.pairScores && typeof parsed.pairScores === 'object' && !Array.isArray(parsed.pairScores)) {
      base.pairScores = { ...parsed.pairScores };
    }
    if (Array.isArray(parsed.feynmanLogs)) {
      base.feynmanLogs = parsed.feynmanLogs.slice(0, 50);
    }
    return base;
  }

  function saveStore(store) {
    return safeWriteStorage(STORAGE_KEY, JSON.stringify(store || defaultStore()));
  }

  function formatClock(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function getGlobalQuestions() {
    const g = getGlobalScope();
    try {
      if (typeof questions !== 'undefined' && Array.isArray(questions)) return questions;
    } catch (e) {}
    try {
      if (g && Array.isArray(g.questions)) return g.questions;
    } catch (e) {}
    const parsed = safeParseJSON(safeReadStorage(QUESTIONS_KEY), []);
    return Array.isArray(parsed) ? parsed : [];
  }

  // =========================================================================
  // 3. DATA & LOGIC API (PURE / NULL-SAFE)
  // =========================================================================

  function getTopics(subjectFilter) {
    if (!subjectFilter || subjectFilter === 'all') return TOPICS.map((t) => ({ ...t }));
    return TOPICS.filter((t) => t.subject === subjectFilter).map((t) => ({ ...t }));
  }

  function getPairs(subjectFilter) {
    if (!subjectFilter || subjectFilter === 'all') return CONFUSED_PAIRS.map((p) => ({ ...p }));
    return CONFUSED_PAIRS.filter((p) => p.subject === subjectFilter).map((p) => ({ ...p }));
  }

  function getStudiedTopics() {
    const store = loadStore();
    return { ...store.studiedTopics };
  }

  function markTopicStudied(topicId, studied = true) {
    const id = String(topicId || '').trim();
    if (!id) return getStudiedTopics();
    const store = loadStore();
    if (studied) {
      store.studiedTopics[id] = new Date().toISOString();
    } else {
      delete store.studiedTopics[id];
    }
    saveStore(store);
    return { ...store.studiedTopics };
  }

  function recordPairScore(pairId, score, total) {
    const id = String(pairId || '').trim();
    if (!id) return null;
    const store = loadStore();
    const prev = store.pairScores[id] || { best: 0, total: 0 };
    const s = Math.max(0, Math.floor(Number(score) || 0));
    const tot = Math.max(1, Math.floor(Number(total) || 1));
    store.pairScores[id] = {
      best: Math.max(Number(prev.best) || 0, s),
      total: tot,
      updatedAt: new Date().toISOString()
    };
    saveStore(store);
    return store.pairScores[id];
  }

  function getDailyPairs(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date();
    const seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
    const total = CONFUSED_PAIRS.length;
    if (total === 0) return [];
    const picks = [];
    const used = new Set();
    let idx = seed % total;
    let guard = 0;
    while (picks.length < Math.min(3, total) && guard < total * 2) {
      if (!used.has(idx)) {
        used.add(idx);
        picks.push(CONFUSED_PAIRS[idx]);
      }
      idx = (idx + 5) % total;
      guard++;
    }
    return picks;
  }

  function buildCepOzetiData() {
    const g = getGlobalScope();

    let weakTopics = [];
    try {
      if (g && g.YksKarne && typeof g.YksKarne.getTopLeverageTopics === 'function') {
        const res = g.YksKarne.getTopLeverageTopics(5);
        if (Array.isArray(res)) weakTopics = res.filter(Boolean);
      }
    } catch (e) {}

    let recentWrongs = {
      count: 0,
      negativeStemCount: 0,
      negativeStemRate: 0,
      negativeStemAlert: false,
      reasonCounts: { knowledge: 0, two_options: 0, careless: 0, untagged: 0 },
      topPatterns: [],
      items: []
    };
    try {
      if (g && g.YksExamIQ && typeof g.YksExamIQ.getRecentWrongSummary === 'function') {
        const res = g.YksExamIQ.getRecentWrongSummary(10);
        if (res && typeof res === 'object') {
          recentWrongs = {
            ...recentWrongs,
            ...res,
            items: Array.isArray(res.items) ? res.items : []
          };
        }
      }
    } catch (e) {}

    let tdkTraps = [];
    try {
      if (g && g.YksArena && typeof g.YksArena.getTdkTraps === 'function') {
        const res = g.YksArena.getTdkTraps();
        if (Array.isArray(res)) tdkTraps = res.filter(Boolean);
      }
    } catch (e) {}

    let formulas = [];
    try {
      if (g && g.YksMathSolver && typeof g.YksMathSolver.getFormulas === 'function') {
        const res = g.YksMathSolver.getFormulas();
        if (Array.isArray(res)) formulas = res.filter(Boolean);
      }
    } catch (e) {}

    const dailyPairs = getDailyPairs(new Date());

    return {
      generatedAt: new Date().toISOString(),
      weakTopics,
      recentWrongs,
      tdkTraps,
      formulas,
      dailyPairs,
      counts: {
        weakTopics: weakTopics.length,
        recentWrongCount: Number(recentWrongs.count) || 0,
        tdkTraps: tdkTraps.length,
        formulas: formulas.length,
        dailyPairs: dailyPairs.length
      }
    };
  }

  function evaluateFeynmanLocal(topicOrId, userText) {
    const topic = typeof topicOrId === 'string'
      ? TOPICS.find((t) => t.id === topicOrId) || TOPICS.find((t) => normalizeTrAscii(t.title) === normalizeTrAscii(topicOrId))
      : (topicOrId && typeof topicOrId === 'object' ? topicOrId : null);

    const rawText = String(userText || '').trim();
    const norm = normalizeTrAscii(rawText);

    if (!topic) {
      return {
        topicId: '',
        topicTitle: '',
        wordCount: rawText ? rawText.split(/\s+/).length : 0,
        score: 0,
        covered: [],
        missing: [],
        summary: 'Lütfen geçerli bir konu seç.'
      };
    }

    const concepts = Array.isArray(topic.feynmanConcepts) ? topic.feynmanConcepts : [];
    const wordCount = rawText ? rawText.split(/\s+/).filter(Boolean).length : 0;

    if (!norm) {
      return {
        topicId: topic.id,
        topicTitle: topic.title,
        wordCount: 0,
        score: 0,
        covered: [],
        missing: concepts.map((c) => c.label),
        summary: 'Henüz anlatım girilmedi. Konuyu kendi cümlelerinle 2–3 satırda özetleyip tekrar dene.'
      };
    }

    const covered = [];
    const missing = [];

    concepts.forEach((c) => {
      const stems = Array.isArray(c.stems) ? c.stems : [];
      const hit = stems.some((st) => {
        const ns = normalizeTrAscii(st);
        return ns && norm.includes(ns);
      });
      if (hit) covered.push(c.label);
      else missing.push(c.label);
    });

    const total = Math.max(1, concepts.length);
    const score = Math.round((covered.length / total) * 100);
    let summary = '';
    if (score >= 80) {
      summary = 'Harika! Konunun ana kavramlarının neredeyse tamamını kendi cümlelerinle yakalamışsın.';
    } else if (score >= 50) {
      summary = `İyi başlangıç (%${score}). Eksik kalan şu noktalara kısaca göz at: ${missing.slice(0, 2).join(', ')}.`;
    } else {
      summary = `Başlangıç düzeyi (%${score}). ÖSYM için özellikle şu noktaları eklemelisin: ${missing.slice(0, 3).join(', ')}.`;
    }

    return {
      topicId: topic.id,
      topicTitle: topic.title,
      wordCount,
      score,
      covered,
      missing,
      summary
    };
  }

  function findQuestionsForTopic(topic) {
    if (!topic) return [];
    const g = getGlobalScope();
    const keywords = Array.isArray(topic.searchKeywords) && topic.searchKeywords.length > 0
      ? topic.searchKeywords
      : [topic.title];
    const seen = new Set();
    const collected = [];

    const pushUnique = (list) => {
      if (!Array.isArray(list)) return;
      list.forEach((q) => {
        if (!q) return;
        const key = q.id ? String(q.id) : String(q.soru || '').slice(0, 80);
        if (!key || seen.has(key)) return;
        seen.add(key);
        collected.push(q);
      });
    };

    if (g && g.YksExamIQ && typeof g.YksExamIQ.searchQuestions === 'function') {
      for (let i = 0; i < keywords.length && collected.length < 20; i++) {
        try {
          const matches = g.YksExamIQ.searchQuestions(keywords[i], { subject: topic.subject, limit: 20 });
          pushUnique(matches);
        } catch (e) {}
      }
      if (collected.length === 0) {
        try {
          const loose = g.YksExamIQ.searchQuestions(keywords[0], { subject: 'all', limit: 20 });
          pushUnique(loose);
        } catch (e) {}
      }
    }

    if (collected.length === 0) {
      const pool = getGlobalQuestions();
      const normKws = keywords.map(normalizeTrAscii).filter(Boolean);
      const matches = pool.filter((q) => {
        if (!q) return false;
        const text = normalizeTrAscii(`${q.ders || ''} ${q.konu || ''} ${q.soru || ''} ${q.konu_ozeti || ''}`);
        const subjMatch = !topic.subject || q.ders === topic.subject;
        const kwMatch = normKws.some((kw) => text.includes(kw));
        return subjMatch && kwMatch;
      });
      pushUnique(matches);
      if (collected.length === 0) {
        pushUnique(pool.filter((q) => q && q.ders === topic.subject).slice(0, 15));
      }
    }

    return collected.slice(0, 20);
  }

  function renderMathSafe(formulaStr) {
    const g = getGlobalScope();
    const raw = String(formulaStr == null ? '' : formulaStr);
    const display = raw.includes('$') ? raw : `$${raw}$`;
    try {
      if (g && g.YksMathSolver && typeof g.YksMathSolver.renderMathHtml === 'function') {
        return g.YksMathSolver.renderMathHtml(display);
      }
    } catch (e) {}
    return `<span class="font-mono font-semibold">${escapeHtml(raw)}</span>`;
  }

  // =========================================================================
  // 4. RUNTIME UI STATE & OVERLAY SHELL
  // =========================================================================

  const ui = {
    activeSection: null, // 'summaries' | 'pairs' | 'mnemonics' | 'timeline' | 'feynman' | 'cep'
    summarySubject: 'all',
    summaryUnreadOnly: false,
    pairSubject: 'all',
    activePairQuizId: null,
    pairQuizAnswers: {},
    mnemonicSubject: 'all',
    activeMindMapId: MIND_MAPS[0].id,
    timelineEra: 'all',
    feynmanTopicId: TOPICS[0].id,
    feynmanText: '',
    feynmanSeconds: 30,
    feynmanRunning: false,
    feynmanTimerId: null,
    feynmanListening: false,
    feynmanListener: null,
    feynmanBusy: false,
    feynmanLocalResult: null,
    feynmanAiFeedback: '',
    feynmanAiModel: '',
    feynmanAiNote: '',
    cepSeconds: 15 * 60,
    cepRunning: false,
    cepTimerId: null
  };

  function clearFeynmanTimer() {
    if (ui.feynmanTimerId) {
      clearInterval(ui.feynmanTimerId);
      ui.feynmanTimerId = null;
    }
    ui.feynmanRunning = false;
  }

  function stopFeynmanMic() {
    if (ui.feynmanListener && typeof ui.feynmanListener.stop === 'function') {
      try { ui.feynmanListener.stop(); } catch (e) {}
    }
    ui.feynmanListener = null;
    ui.feynmanListening = false;
  }

  function clearCepTimer() {
    if (ui.cepTimerId) {
      clearInterval(ui.cepTimerId);
      ui.cepTimerId = null;
    }
    ui.cepRunning = false;
  }

  function stopAllActiveMedia() {
    clearFeynmanTimer();
    stopFeynmanMic();
    clearCepTimer();
  }

  function ensureOverlayEl() {
    if (typeof document === 'undefined') return null;
    let el = document.getElementById('v24StudyHubOverlay');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v24StudyHubOverlay';
      el.className = 'fixed inset-0 z-[86] hidden overflow-y-auto overflow-x-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      document.body.appendChild(el);
    }
    return el;
  }

  function closeOverlay() {
    stopAllActiveMedia();
    ui.activeSection = null;
    if (typeof document !== 'undefined') {
      const el = document.getElementById('v24StudyHubOverlay');
      if (el) {
        el.classList.add('hidden');
        el.innerHTML = '';
      }
      if (document.body && document.body.classList) {
        document.body.classList.remove('overflow-hidden');
      }
      renderSlots();
    }
  }

  function renderOverlayShell(title, subtitle, bodyHtml, headerExtraHtml) {
    const el = ensureOverlayEl();
    if (!el) return null;
    el.innerHTML = `
      <div class="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-4 px-4 py-4 sm:px-6 sm:py-6">
        <div class="sticky top-2 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
          <div class="min-w-0 flex-1">
            <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(title)}</h2>
            <p class="mt-0.5 text-[14.5px] text-slate-600 dark:text-slate-300 break-words">${escapeHtml(subtitle)}</p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            ${headerExtraHtml || ''}
            <button id="v24CloseOverlayBtn" type="button" class="min-h-[46px] shrink-0 rounded-xl border border-slate-300 bg-slate-100 px-4 py-2 text-[15px] font-extrabold text-slate-800 hover:bg-slate-200 transition dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700">✕ Kapat</button>
          </div>
        </div>
        <div id="v24OverlayBody" class="min-w-0 flex-1 space-y-5 pb-10">${bodyHtml}</div>
      </div>
    `;
    el.classList.remove('hidden');
    if (document.body && document.body.classList) {
      document.body.classList.add('overflow-hidden');
    }
    const closeBtn = document.getElementById('v24CloseOverlayBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeOverlay);
    return document.getElementById('v24OverlayBody');
  }

  // =========================================================================
  // 5. SECTION RENDERERS
  // =========================================================================

  function renderSummariesSection() {
    const studied = getStudiedTopics();
    const totalStudied = Object.keys(studied).filter((id) => TOPICS.some((t) => t.id === id)).length;
    const subjects = ['all', ...SUBJECTS];
    const filtered = TOPICS.filter((t) => {
      if (ui.summarySubject !== 'all' && t.subject !== ui.summarySubject) return false;
      if (ui.summaryUnreadOnly && studied[t.id]) return false;
      return true;
    });

    const filterHtml = `
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div class="flex flex-wrap gap-2">
          ${subjects.map((s) => {
            const active = ui.summarySubject === s;
            const label = s === 'all' ? 'Tümü' : s;
            return `<button type="button" data-v24-sum-subj="${escapeHtml(s)}" class="min-h-[44px] rounded-xl px-3.5 py-2 text-[14.5px] font-bold transition ${
              active
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }">${escapeHtml(label)}</button>`;
          }).join('')}
        </div>
        <button id="v24ToggleUnreadBtn" type="button" class="min-h-[44px] rounded-xl border px-3.5 py-2 text-[14.5px] font-bold transition ${
          ui.summaryUnreadOnly
            ? 'border-emerald-600 bg-emerald-600 text-white'
            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
        }">
          ${ui.summaryUnreadOnly ? '✓ Sadece Okunmayanlar' : 'Tümünü Göster / Okunmayan'}
        </button>
      </div>
    `;

    const cardsHtml = filtered.length === 0
      ? `<div class="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-[15px] font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">Bu filtrede gösterilecek konu kalmadı. Tebrikler!</div>`
      : `<div class="grid grid-cols-1 gap-4">
          ${filtered.map((t) => {
            const isDone = !!studied[t.id];
            return `
              <article class="min-w-0 space-y-4 rounded-2xl border ${isDone ? 'border-emerald-300 dark:border-emerald-800' : 'border-slate-200 dark:border-slate-800'} bg-white p-5 shadow-sm dark:bg-slate-900">
                <div class="flex flex-wrap items-start justify-between gap-2">
                  <div class="min-w-0">
                    <span class="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">${escapeHtml(t.subject)}</span>
                    <h3 class="mt-2 text-lg font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(t.title)}</h3>
                  </div>
                  <span class="rounded-full px-3 py-1 text-xs font-extrabold ${isDone ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}">
                    ${isDone ? 'Okundu ✓' : '2 Dk Özet'}
                  </span>
                </div>

                <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div class="min-w-0 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/25">
                    <h4 class="text-[15px] font-extrabold text-indigo-900 dark:text-indigo-200">⭐ 3 ÖSYM Favorisi</h4>
                    <ul class="mt-2 space-y-1.5 text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
                      ${t.favorites.map((item) => `<li class="break-words">• ${escapeHtml(item)}</li>`).join('')}
                    </ul>
                  </div>
                  <div class="min-w-0 rounded-xl border border-rose-100 bg-rose-50/60 p-4 dark:border-rose-900/50 dark:bg-rose-950/25">
                    <h4 class="text-[15px] font-extrabold text-rose-900 dark:text-rose-200">⚠️ 2 Klasik Tuzak</h4>
                    <ul class="mt-2 space-y-1.5 text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
                      ${t.traps.map((item) => `<li class="break-words">• ${escapeHtml(item)}</li>`).join('')}
                    </ul>
                  </div>
                </div>

                <div class="rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-[15px] leading-relaxed text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/25 dark:text-amber-200 break-words">
                  <strong>💡 1 Altın İpucu:</strong> ${escapeHtml(t.goldenTip)}
                </div>

                <div class="flex flex-wrap gap-2.5">
                  <button type="button" data-v24-mark-topic="${escapeHtml(t.id)}" class="min-h-[46px] flex-1 basis-[170px] rounded-xl border px-4 py-2.5 text-[15px] font-extrabold transition ${
                    isDone
                      ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'border-slate-300 bg-white text-slate-800 hover:bg-emerald-50 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                  }">
                    ${isDone ? 'Okudum ✓ (Geri Al)' : 'Okudum ✓'}
                  </button>
                  <button type="button" data-v24-quiz-topic="${escapeHtml(t.id)}" class="min-h-[46px] flex-1 basis-[200px] rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:from-indigo-700 hover:to-violet-700 transition">
                    🎯 Bu Konudan Test Çöz
                  </button>
                </div>
              </article>
            `;
          }).join('')}
        </div>`;

    const body = renderOverlayShell(
      '📖 Test Öncesi 2 Dakikalık Konu Özeti',
      `Çevrimdışı 2027 MEB • ${TOPICS.length} yüksek getirili ÖSYM konusu`,
      `${filterHtml}${cardsHtml}`,
      `<span class="rounded-xl bg-emerald-50 px-3 py-2 text-[14px] font-extrabold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">${totalStudied} / ${TOPICS.length} okundu</span>`
    );
    if (!body) return;

    body.querySelectorAll('[data-v24-sum-subj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.summarySubject = btn.getAttribute('data-v24-sum-subj') || 'all';
        renderSummariesSection();
      });
    });

    const unreadBtn = body.querySelector('#v24ToggleUnreadBtn');
    if (unreadBtn) {
      unreadBtn.addEventListener('click', () => {
        ui.summaryUnreadOnly = !ui.summaryUnreadOnly;
        renderSummariesSection();
      });
    }

    body.querySelectorAll('[data-v24-mark-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-v24-mark-topic');
        const current = !!getStudiedTopics()[id];
        markTopicStudied(id, !current);
        notify(!current ? 'Konu okundu olarak işaretlendi ✓' : 'Okundu işareti kaldırıldı.', 'success');
        renderSummariesSection();
      });
    });

    body.querySelectorAll('[data-v24-quiz-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-v24-quiz-topic');
        const topic = TOPICS.find((t) => t.id === id);
        if (!topic) return;
        const matches = findQuestionsForTopic(topic);
        const g = getGlobalScope();
        if (matches.length === 0) {
          notify(`"${topic.title}" için havuzda eşleşen soru bulunamadı. PDF veya AI ile soru ekleyebilirsin.`, 'info');
          return;
        }
        if (g && typeof g.startQuiz === 'function') {
          closeOverlay();
          g.startQuiz({
            mode: 'practice',
            title: `🎯 ${topic.title}`,
            items: matches,
            durationMin: 0
          });
        } else {
          notify('Quiz motoru bulunamadı.', 'error');
        }
      });
    });
  }

  function renderPairMiniQuizHtml(pair) {
    const questionsList = Array.isArray(pair.quiz) ? pair.quiz : [];
    const answers = ui.pairQuizAnswers[pair.id] || {};
    let correctCount = 0;
    let answeredCount = 0;
    questionsList.forEach((item, idx) => {
      if (answers[idx] !== undefined) {
        answeredCount++;
        if (answers[idx] === item.answerIdx) correctCount++;
      }
    });

    return `
      <div class="mt-4 space-y-3 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/25">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h4 class="text-[15.5px] font-extrabold text-indigo-900 dark:text-indigo-200">⚡ Mini Ayrım Testi (${questionsList.length} Soru • 0-Token)</h4>
          <span class="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-indigo-700 dark:bg-slate-900 dark:text-indigo-300">
            ${answeredCount} / ${questionsList.length} • ${correctCount} doğru
          </span>
        </div>
        ${questionsList.map((item, idx) => {
          const picked = answers[idx];
          const isAnswered = picked !== undefined;
          return `
            <div class="space-y-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <p class="text-[15px] font-bold text-slate-900 dark:text-white break-words">${idx + 1}. ${escapeHtml(item.q)}</p>
              <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
                ${item.options.map((opt, optIdx) => {
                  let cls = 'border-slate-300 bg-slate-50 text-slate-800 hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100';
                  if (isAnswered) {
                    if (optIdx === item.answerIdx) cls = 'border-emerald-600 bg-emerald-600 text-white';
                    else if (optIdx === picked) cls = 'border-rose-600 bg-rose-600 text-white';
                    else cls = 'border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-500';
                  }
                  return `<button type="button" data-v24-pq-pair="${escapeHtml(pair.id)}" data-v24-pq-idx="${idx}" data-v24-pq-opt="${optIdx}" ${isAnswered ? 'disabled' : ''} class="min-h-[46px] rounded-xl border px-3.5 py-2 text-[14.5px] font-bold text-left transition ${cls}">${escapeHtml(opt)}</button>`;
                }).join('')}
              </div>
              ${isAnswered ? `
                <p class="rounded-lg px-3 py-2 text-[14px] font-semibold ${picked === item.answerIdx ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200' : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200'} break-words">
                  ${picked === item.answerIdx ? '✓ Doğru!' : '✗ Yanlış.'} ${escapeHtml(item.exp)}
                </p>
              ` : ''}
            </div>
          `;
        }).join('')}
        ${answeredCount === questionsList.length ? `
          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span class="text-[15px] font-extrabold text-slate-900 dark:text-white">Sonuç: ${correctCount} / ${questionsList.length}</span>
            <button type="button" data-v24-pq-reset="${escapeHtml(pair.id)}" class="min-h-[44px] rounded-xl border border-indigo-300 bg-white px-4 py-2 text-[14.5px] font-extrabold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-200">↺ Tekrar Çöz</button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderPairsSection() {
    const store = loadStore();
    const subjects = ['all', ...SUBJECTS];
    const filtered = getPairs(ui.pairSubject);

    const filterHtml = `
      <div class="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        ${subjects.map((s) => {
          const active = ui.pairSubject === s;
          return `<button type="button" data-v24-pair-subj="${escapeHtml(s)}" class="min-h-[44px] rounded-xl px-3.5 py-2 text-[14.5px] font-bold transition ${
            active
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }">${escapeHtml(s === 'all' ? 'Tümü' : s)}</button>`;
        }).join('')}
      </div>
    `;

    const listHtml = filtered.map((pair) => {
      const quizOpen = ui.activePairQuizId === pair.id;
      const savedScore = store.pairScores[pair.id];
      return `
        <article id="v24-pair-${escapeHtml(pair.id)}" class="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div class="min-w-0">
              <span class="inline-block rounded-full bg-violet-50 px-3 py-1 text-xs font-extrabold text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">${escapeHtml(pair.subject)}</span>
              <h3 class="mt-2 text-lg font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(pair.title)}</h3>
            </div>
            ${savedScore ? `<span class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">En iyi: ${savedScore.best}/${savedScore.total}</span>` : ''}
          </div>

          <div class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div class="min-w-0 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/20">
              <h4 class="text-base font-extrabold text-indigo-800 dark:text-indigo-200 break-words">A) ${escapeHtml(pair.leftName)}</h4>
              <div class="mt-3 space-y-2.5">
                ${pair.rows.map((r) => `
                  <div class="rounded-lg bg-white/80 p-2.5 text-[14.5px] leading-snug dark:bg-slate-900/70">
                    <span class="block text-xs font-extrabold uppercase tracking-wide text-indigo-600 dark:text-indigo-300">${escapeHtml(r.aspect)}</span>
                    <span class="mt-0.5 block text-slate-800 dark:text-slate-200 break-words">${escapeHtml(r.left)}</span>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="min-w-0 rounded-xl border border-amber-200 bg-amber-50/40 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
              <h4 class="text-base font-extrabold text-amber-900 dark:text-amber-200 break-words">B) ${escapeHtml(pair.rightName)}</h4>
              <div class="mt-3 space-y-2.5">
                ${pair.rows.map((r) => `
                  <div class="rounded-lg bg-white/80 p-2.5 text-[14.5px] leading-snug dark:bg-slate-900/70">
                    <span class="block text-xs font-extrabold uppercase tracking-wide text-amber-700 dark:text-amber-300">${escapeHtml(r.aspect)}</span>
                    <span class="mt-0.5 block text-slate-800 dark:text-slate-200 break-words">${escapeHtml(r.right)}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="mt-4">
            <button type="button" data-v24-toggle-pq="${escapeHtml(pair.id)}" class="min-h-[46px] w-full sm:w-auto rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:from-indigo-700 hover:to-violet-700 transition">
              ${quizOpen ? '▲ Mini Testi Gizle' : `⚡ Bu İkiliden Mini Test (${pair.quiz.length} Soru)`}
            </button>
          </div>

          ${quizOpen ? renderPairMiniQuizHtml(pair) : ''}
        </article>
      `;
    }).join('');

    const body = renderOverlayShell(
      '🔄 "En Çok Karıştırılan İkililer"',
      `${CONFUSED_PAIRS.length} klasik EA karşılaştırma kartı • 0-token yerleşik ayrım testi`,
      `${filterHtml}<div class="space-y-4">${listHtml}</div>`
    );
    if (!body) return;

    body.querySelectorAll('[data-v24-pair-subj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.pairSubject = btn.getAttribute('data-v24-pair-subj') || 'all';
        renderPairsSection();
      });
    });

    body.querySelectorAll('[data-v24-toggle-pq]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-v24-toggle-pq');
        ui.activePairQuizId = ui.activePairQuizId === id ? null : id;
        renderPairsSection();
      });
    });

    body.querySelectorAll('[data-v24-pq-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pairId = btn.getAttribute('data-v24-pq-pair');
        const qIdx = Number(btn.getAttribute('data-v24-pq-idx'));
        const optIdx = Number(btn.getAttribute('data-v24-pq-opt'));
        const pair = CONFUSED_PAIRS.find((p) => p.id === pairId);
        if (!pair) return;
        if (!ui.pairQuizAnswers[pairId]) ui.pairQuizAnswers[pairId] = {};
        if (ui.pairQuizAnswers[pairId][qIdx] !== undefined) return;
        ui.pairQuizAnswers[pairId][qIdx] = optIdx;
        let done = 0;
        let correct = 0;
        pair.quiz.forEach((item, i) => {
          if (ui.pairQuizAnswers[pairId][i] !== undefined) {
            done++;
            if (ui.pairQuizAnswers[pairId][i] === item.answerIdx) correct++;
          }
        });
        if (done === pair.quiz.length) {
          recordPairScore(pairId, correct, pair.quiz.length);
        }
        renderPairsSection();
      });
    });

    body.querySelectorAll('[data-v24-pq-reset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pairId = btn.getAttribute('data-v24-pq-reset');
        ui.pairQuizAnswers[pairId] = {};
        renderPairsSection();
      });
    });
  }

  function renderMnemonicsSection() {
    const activeMap = MIND_MAPS.find((m) => m.id === ui.activeMindMapId) || MIND_MAPS[0];
    const subjects = ['all', ...SUBJECTS];
    const filteredMn = ui.mnemonicSubject === 'all'
      ? MNEMONICS
      : MNEMONICS.filter((m) => m.subject === ui.mnemonicSubject);

    const mindMapHtml = `
      <div class="min-w-0 space-y-4 rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm dark:border-indigo-900/50 dark:bg-slate-900">
        <div>
          <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">🗺️ Etkileşimli SVG Zihin Haritaları (${MIND_MAPS.length})</h3>
          <p class="mt-0.5 text-[14.5px] text-slate-600 dark:text-slate-300">Bir harita seç; tüm ekranda temiz, keskin ve çevrimdışı olarak görüntüle.</p>
        </div>
        <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          ${MIND_MAPS.map((m) => {
            const active = m.id === activeMap.id;
            return `<button type="button" data-v24-mm-id="${escapeHtml(m.id)}" class="min-h-[48px] rounded-xl border px-3.5 py-2.5 text-[14px] font-extrabold text-left transition ${
              active
                ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
            }">${escapeHtml(m.title)}</button>`;
          }).join('')}
        </div>
        <div id="v24SvgMindMapCanvas" class="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-800/50">
          ${activeMap.svg}
        </div>
      </div>
    `;

    const mnemonicsHtml = `
      <div class="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">🧠 EA Hafıza Kodlamaları (${filteredMn.length})</h3>
          <div class="flex flex-wrap gap-2">
            ${subjects.map((s) => {
              const active = ui.mnemonicSubject === s;
              return `<button type="button" data-v24-mn-subj="${escapeHtml(s)}" class="min-h-[44px] rounded-xl px-3 py-1.5 text-[14px] font-bold transition ${
                active
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }">${escapeHtml(s === 'all' ? 'Tümü' : s)}</button>`;
            }).join('')}
          </div>
        </div>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          ${filteredMn.map((mn) => `
            <article class="min-w-0 space-y-2 rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm dark:border-slate-700 dark:from-slate-800/70 dark:to-slate-900">
              <span class="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">${escapeHtml(mn.subject)}</span>
              <h4 class="text-base font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(mn.title)}</h4>
              <p class="rounded-xl bg-indigo-600 px-3.5 py-2 text-[16px] font-extrabold tracking-wide text-white break-words">${escapeHtml(mn.code)}</p>
              <p class="text-[15px] font-semibold text-slate-800 dark:text-slate-100 break-words">${escapeHtml(mn.expansion)}</p>
              <p class="text-[14px] text-slate-600 dark:text-slate-300 break-words">💡 ${escapeHtml(mn.tip)}</p>
            </article>
          `).join('')}
        </div>
      </div>
    `;

    const body = renderOverlayShell(
      '🧠 Hafıza Kodlaması & SVG Zihin Haritası',
      'EA klasikleri için akılda kalıcı şifreler ve 4 temiz vektörel zihin haritası',
      `${mindMapHtml}${mnemonicsHtml}`
    );
    if (!body) return;

    body.querySelectorAll('[data-v24-mm-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.activeMindMapId = btn.getAttribute('data-v24-mm-id') || MIND_MAPS[0].id;
        renderMnemonicsSection();
      });
    });

    body.querySelectorAll('[data-v24-mn-subj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.mnemonicSubject = btn.getAttribute('data-v24-mn-subj') || 'all';
        renderMnemonicsSection();
      });
    });
  }

  function renderTimelineSection() {
    const eras = ['all', 'Tanzimat', 'Servet-i Fünun & Fecr-i Ati', 'Millî Edebiyat', 'Cumhuriyet'];
    const events = ui.timelineEra === 'all'
      ? TIMELINE_EVENTS
      : TIMELINE_EVENTS.filter((e) => e.era === ui.timelineEra);

    const filterHtml = `
      <div class="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        ${eras.map((era) => {
          const active = ui.timelineEra === era;
          return `<button type="button" data-v24-tl-era="${escapeHtml(era)}" class="min-h-[44px] rounded-xl px-3.5 py-2 text-[14.5px] font-bold transition ${
            active
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }">${escapeHtml(era === 'all' ? 'Tüm Dönemler (1839–1965)' : era)}</button>`;
        }).join('')}
      </div>
    `;

    const legendHtml = `
      <div class="hidden md:grid md:grid-cols-[1fr_110px_1fr] gap-4 px-2 text-center text-sm font-extrabold uppercase tracking-wider">
        <span class="rounded-xl bg-amber-100 py-2 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">🏛️ Sol: Siyasi / Tarihî Olay</span>
        <span class="rounded-xl bg-indigo-600 py-2 text-white">Yıl</span>
        <span class="rounded-xl bg-violet-100 py-2 text-violet-900 dark:bg-violet-950/60 dark:text-violet-300">📜 Sağ: Edebiyat &amp; Sanatçılar</span>
      </div>
    `;

    const rowsHtml = `
      <div id="v24TimelineSpine" class="relative space-y-5">
        <div class="hidden md:block pointer-events-none absolute left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 rounded-full bg-indigo-200 dark:bg-indigo-900"></div>
        ${events.map((ev) => `
          <div class="v24-tl-item relative grid grid-cols-1 gap-3 md:grid-cols-[1fr_110px_1fr] md:items-stretch md:gap-4">
            <!-- History (Left) -->
            <div class="min-w-0 rounded-2xl border border-amber-200 bg-white p-4 shadow-sm dark:border-amber-900/50 dark:bg-slate-900">
              <div class="flex items-center justify-between gap-2 md:hidden mb-2">
                <span class="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-extrabold text-white">${escapeHtml(ev.year)}</span>
                <span class="text-xs font-bold text-slate-500 dark:text-slate-400">${escapeHtml(ev.era)}</span>
              </div>
              <span class="text-xs font-extrabold uppercase tracking-wide text-amber-700 dark:text-amber-300">🏛️ Tarih</span>
              <h3 class="mt-1 text-base font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(ev.historyTitle)}</h3>
              <p class="mt-1.5 text-[14.5px] leading-relaxed text-slate-700 dark:text-slate-300 break-words">${escapeHtml(ev.historyDetail)}</p>
            </div>

            <!-- Year Center Node (Desktop) -->
            <div class="hidden md:flex flex-col items-center justify-center relative z-10">
              <span class="rounded-full border-4 border-slate-50 bg-indigo-600 px-3 py-2 text-sm font-extrabold text-white shadow-md dark:border-slate-950">${escapeHtml(ev.year)}</span>
              <span class="mt-1.5 text-center text-[11px] font-bold text-slate-500 dark:text-slate-400 leading-tight">${escapeHtml(ev.era)}</span>
            </div>

            <!-- Literature (Right) -->
            <div class="min-w-0 rounded-2xl border border-violet-200 bg-white p-4 shadow-sm dark:border-violet-900/50 dark:bg-slate-900">
              <span class="text-xs font-extrabold uppercase tracking-wide text-violet-700 dark:text-violet-300">📜 Edebiyat</span>
              <h3 class="mt-1 text-base font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(ev.litTitle)}</h3>
              <p class="mt-1.5 text-[14.5px] leading-relaxed text-slate-700 dark:text-slate-300 break-words">${escapeHtml(ev.litDetail)}</p>
              <p class="mt-2 rounded-lg bg-violet-50 px-3 py-1.5 text-[13.5px] font-bold text-violet-800 dark:bg-violet-950/40 dark:text-violet-200 break-words">✍️ ${escapeHtml(ev.authors)}</p>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    const body = renderOverlayShell(
      '🕰️ Eşzamanlı Tarih–Edebiyat Zaman Tüneli',
      '1839 Tanzimat’tan Cumhuriyet ve İkinci Yeni’ye tek dikey çizgide Tarih ↔ Edebiyat',
      `${filterHtml}${legendHtml}${rowsHtml}`
    );
    if (!body) return;

    body.querySelectorAll('[data-v24-tl-era]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.timelineEra = btn.getAttribute('data-v24-tl-era') || 'all';
        renderTimelineSection();
      });
    });
  }

  function renderFeynmanSection() {
    const topic = TOPICS.find((t) => t.id === ui.feynmanTopicId) || TOPICS[0];
    const localRes = ui.feynmanLocalResult;

    const feedbackHtml = (localRes || ui.feynmanAiFeedback) ? `
      <div class="space-y-3 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 dark:border-indigo-900/50 dark:bg-indigo-950/25">
        ${localRes ? `
          <div class="space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h4 class="text-base font-extrabold text-slate-900 dark:text-white">📋 Yerel Kavram Kapsamı (0-Token)</h4>
              <span class="rounded-full px-3 py-1 text-sm font-extrabold ${
                localRes.score >= 80
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                  : localRes.score >= 50
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
              }">%${localRes.score} kapsam</span>
            </div>
            <p class="text-[15px] text-slate-800 dark:text-slate-200 break-words">${escapeHtml(localRes.summary)}</p>
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div class="rounded-xl bg-white p-3.5 dark:bg-slate-900">
                <p class="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">✓ Değindiğin Noktalar (${localRes.covered.length})</p>
                <p class="mt-1.5 text-[14.5px] text-slate-700 dark:text-slate-200 break-words">${localRes.covered.length ? escapeHtml(localRes.covered.join(' • ')) : 'Henüz tespit edilmedi.'}</p>
              </div>
              <div class="rounded-xl bg-white p-3.5 dark:bg-slate-900">
                <p class="text-xs font-extrabold text-rose-700 dark:text-rose-300">! Eksik Kalanlar (${localRes.missing.length})</p>
                <p class="mt-1.5 text-[14.5px] text-slate-700 dark:text-slate-200 break-words">${localRes.missing.length ? escapeHtml(localRes.missing.join(' • ')) : 'Tümü yakalandı!'}</p>
              </div>
            </div>
          </div>
        ` : ''}
        ${ui.feynmanAiFeedback ? `
          <div class="rounded-xl border border-violet-200 bg-white p-4 dark:border-violet-800 dark:bg-slate-900">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h4 class="text-[15px] font-extrabold text-violet-800 dark:text-violet-300">🤖 AI Eksik Analizi</h4>
              ${ui.feynmanAiModel ? `<span class="text-xs font-bold text-slate-500 dark:text-slate-400">${escapeHtml(ui.feynmanAiModel)}</span>` : ''}
            </div>
            <p class="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-slate-800 dark:text-slate-200 break-words">${escapeHtml(ui.feynmanAiFeedback)}</p>
          </div>
        ` : ''}
        ${ui.feynmanAiNote ? `<p class="text-[13.5px] font-semibold text-slate-600 dark:text-slate-400 break-words">${escapeHtml(ui.feynmanAiNote)}</p>` : ''}
      </div>
    ` : '';

    const html = `
      <div class="min-w-0 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto] md:items-end">
          <label class="block min-w-0">
            <span class="block text-[14.5px] font-extrabold text-slate-800 dark:text-slate-100">Anlatacağın Konuyu Seç</span>
            <select id="v24FeynmanTopicSelect" class="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-[15px] font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
              ${TOPICS.map((t) => `<option value="${escapeHtml(t.id)}" ${t.id === topic.id ? 'selected' : ''}>${escapeHtml(t.subject)} — ${escapeHtml(t.title)}</option>`).join('')}
            </select>
          </label>
          <div class="flex flex-wrap items-center gap-2 rounded-2xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 dark:border-indigo-900/50 dark:bg-indigo-950/30">
            <span id="v24FeynmanTimerText" class="min-w-[68px] text-center text-2xl font-extrabold tabular-nums text-indigo-700 dark:text-indigo-300">${formatClock(ui.feynmanSeconds)}</span>
            <button id="v24FeynmanStartBtn" type="button" class="min-h-[44px] rounded-xl bg-indigo-600 px-3.5 py-2 text-[14.5px] font-extrabold text-white hover:bg-indigo-700">${ui.feynmanRunning ? '⏸ Duraklat' : '▶ Başlat'}</button>
            <button id="v24FeynmanResetBtn" type="button" class="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[14.5px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">↺ Sıfırla</button>
          </div>
        </div>

        <p class="rounded-xl bg-slate-50 px-4 py-3 text-[15px] text-slate-700 dark:bg-slate-800/60 dark:text-slate-300 break-words">
          <strong>Görev:</strong> "${escapeHtml(topic.title)}" konusunu hiç bilmeyen bir arkadaşına 30 saniyede kendi cümlelerinle anlat.
        </p>

        <div class="space-y-2.5">
          <textarea id="v24FeynmanInput" rows="5" placeholder="Buraya yaz veya mikrofonla Türkçe anlat (iPhone'da klavye diktesi de çalışır)..." class="w-full rounded-2xl border border-slate-300 bg-white p-4 text-base leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white">${escapeHtml(ui.feynmanText)}</textarea>
          <div class="flex flex-wrap gap-2.5">
            <button id="v24FeynmanMicBtn" type="button" class="min-h-[48px] flex-1 basis-[180px] rounded-xl border px-4 py-2.5 text-[15px] font-extrabold transition ${
              ui.feynmanListening
                ? 'border-rose-600 bg-rose-600 text-white'
                : 'border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 dark:border-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-200'
            }">${ui.feynmanListening ? '⏹ Dinlemeyi Durdur' : '🎙️ Mikrofonla Anlat'}</button>
            <button id="v24FeynmanCheckBtn" type="button" ${ui.feynmanBusy ? 'disabled' : ''} class="min-h-[48px] flex-1 basis-[220px] rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 transition">
              ${ui.feynmanBusy ? '⏳ Kontrol Ediliyor...' : '🤖 Eksiklerimi Kontrol Et'}
            </button>
          </div>
        </div>

        ${feedbackHtml}
      </div>
    `;

    const body = renderOverlayShell(
      '🎤 Feynman "Kendi Cümlelerinle Anlat" (30 sn)',
      'Anlattığını test et: API varsa AI 1–2 eksiğini söyler, yoksa 0-token yerel kontrol çalışır',
      html
    );
    if (!body) return;

    const selectEl = body.querySelector('#v24FeynmanTopicSelect');
    const textareaEl = body.querySelector('#v24FeynmanInput');
    const startBtn = body.querySelector('#v24FeynmanStartBtn');
    const resetBtn = body.querySelector('#v24FeynmanResetBtn');
    const micBtn = body.querySelector('#v24FeynmanMicBtn');
    const checkBtn = body.querySelector('#v24FeynmanCheckBtn');

    if (selectEl) {
      selectEl.addEventListener('change', () => {
        clearFeynmanTimer();
        stopFeynmanMic();
        ui.feynmanTopicId = selectEl.value;
        ui.feynmanSeconds = 30;
        ui.feynmanLocalResult = null;
        ui.feynmanAiFeedback = '';
        ui.feynmanAiNote = '';
        renderFeynmanSection();
      });
    }

    if (textareaEl) {
      textareaEl.addEventListener('input', () => {
        ui.feynmanText = textareaEl.value;
      });
    }

    if (startBtn) {
      startBtn.addEventListener('click', () => {
        if (ui.feynmanRunning) {
          clearFeynmanTimer();
          renderFeynmanSection();
          return;
        }
        if (ui.feynmanSeconds <= 0) ui.feynmanSeconds = 30;
        ui.feynmanRunning = true;
        ui.feynmanTimerId = setInterval(() => {
          ui.feynmanSeconds -= 1;
          const el = document.getElementById('v24FeynmanTimerText');
          if (el) el.textContent = formatClock(ui.feynmanSeconds);
          if (ui.feynmanSeconds <= 0) {
            clearFeynmanTimer();
            notify('30 saniye doldu! Şimdi eksiklerini kontrol edebilirsin.', 'info');
            renderFeynmanSection();
          }
        }, 1000);
        renderFeynmanSection();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        clearFeynmanTimer();
        ui.feynmanSeconds = 30;
        renderFeynmanSection();
      });
    }

    if (micBtn) {
      micBtn.addEventListener('click', () => {
        if (ui.feynmanListening) {
          stopFeynmanMic();
          renderFeynmanSection();
          return;
        }
        const g = getGlobalScope();
        if (!g || !g.YksVoice || typeof g.YksVoice.startListening !== 'function') {
          notify('Ses modülü bulunamadı. Yazarak veya iPhone diktesiyle anlatabilirsin.', 'info');
          if (textareaEl) textareaEl.focus();
          return;
        }
        ui.feynmanListening = true;
        const handle = g.YksVoice.startListening({
          lang: 'tr-TR',
          fallbackInputEl: textareaEl,
          onResult: (transcript) => {
            const added = String(transcript || '').trim();
            if (added) {
              ui.feynmanText = ui.feynmanText ? `${ui.feynmanText} ${added}` : added;
            }
            ui.feynmanListening = false;
            ui.feynmanListener = null;
            renderFeynmanSection();
          },
          onError: ({ message }) => {
            ui.feynmanListening = false;
            ui.feynmanListener = null;
            notify(message || 'Ses algılanamadı; klavyeyle yazabilirsin.', 'info');
            renderFeynmanSection();
          },
          onEnd: () => {
            ui.feynmanListening = false;
            ui.feynmanListener = null;
            if (ui.activeSection === 'feynman') renderFeynmanSection();
          }
        });
        if (handle && handle.supported) {
          ui.feynmanListener = handle;
          renderFeynmanSection();
        } else {
          ui.feynmanListening = false;
          ui.feynmanListener = null;
        }
      });
    }

    if (checkBtn) {
      checkBtn.addEventListener('click', async () => {
        clearFeynmanTimer();
        stopFeynmanMic();
        const text = textareaEl ? textareaEl.value.trim() : ui.feynmanText.trim();
        ui.feynmanText = text;
        const localResult = evaluateFeynmanLocal(topic, text);
        ui.feynmanLocalResult = localResult;
        ui.feynmanAiFeedback = '';
        ui.feynmanAiModel = '';
        ui.feynmanAiNote = '';

        const g = getGlobalScope();
        const online = typeof navigator === 'undefined' || navigator.onLine !== false;
        const hasAi = !!(g && g.YksAI && typeof g.YksAI.generate === 'function');
        const hasKey = hasAi && (typeof g.YksAI.hasApiKey === 'function' ? g.YksAI.hasApiKey() : true);

        if (!text) {
          ui.feynmanAiNote = 'Önce konuyu kısaca yaz veya mikrofonla anlat.';
          renderFeynmanSection();
          return;
        }

        if (hasAi && hasKey && online) {
          ui.feynmanBusy = true;
          renderFeynmanSection();
          try {
            const prompt = [
              `Ders: ${topic.subject}`,
              `Konu: ${topic.title}`,
              `Beklenen ana noktalar: ${topic.favorites.join(' | ')}`,
              `Öğrencinin 30 saniyelik anlatımı: "${text}"`,
              'Görev: Öğrencinin doğru bildiği noktayı 1 kısa cümleyle onayla, eksik veya hatalı bıraktığı EN FAZLA 1–2 kritik ÖSYM noktasını madde madde net söyle. Kısa ve motive edici ol.'
            ].join('\n');
            const res = await g.YksAI.generate({
              prompt,
              systemInstruction: 'Sen 2027 MEB müfredatına hâkim, özlü ve destekleyici bir YKS EA öğretmenisin.',
              feature: 'feynman',
              temperature: 0.3,
              maxOutputTokens: 320
            });
            ui.feynmanAiFeedback = res && res.text ? res.text : '';
            ui.feynmanAiModel = res && res.modelUsed ? res.modelUsed : '';
          } catch (err) {
            ui.feynmanAiNote = 'Çevrimdışı / API anahtarı yok — 0-token yerel kavram kapsamı gösterildi.';
          } finally {
            ui.feynmanBusy = false;
            renderFeynmanSection();
          }
        } else {
          ui.feynmanAiNote = '0-token yerel anahtar kavram kontrolü yapıldı (API anahtarı eklersen AI yorumu da alırsın).';
          renderFeynmanSection();
        }
      });
    }
  }

  function renderCepOzetiSection() {
    const data = buildCepOzetiData();

    const block1WeakHtml = data.weakTopics.length > 0
      ? `<div class="space-y-2">
          ${data.weakTopics.map((w) => `
            <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-100 bg-rose-50/50 px-3.5 py-2.5 dark:border-rose-900/50 dark:bg-rose-950/20">
              <div class="min-w-0">
                <span class="text-xs font-extrabold text-rose-700 dark:text-rose-300">${escapeHtml(w.subject || w.examLevel || 'EA')}</span>
                <p class="text-[15px] font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(w.topic || '')}</p>
              </div>
              <span class="rounded-full bg-white px-2.5 py-1 text-xs font-extrabold text-rose-700 dark:bg-slate-900 dark:text-rose-300">
                ${Number(w.wrongCount) || 0} Y • ${Number(w.emptyCount) || 0} B
              </span>
            </div>
          `).join('')}
        </div>`
      : `<p class="text-[15px] text-slate-600 dark:text-slate-300">Henüz deneme karnesi yüklenmedi. Karne yüklediğinde en yüksek getirili zayıf konuların burada otomatik toplanır.</p>`;

    const negAlertHtml = data.recentWrongs.count > 0
      ? `<div class="mt-3 rounded-xl border ${data.recentWrongs.negativeStemAlert ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200' : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200'} px-4 py-3 text-[14.5px] font-semibold break-words">
          Son ${data.recentWrongs.count} yanlışında olumsuz/mutlak soru kökü oranı: <strong>%${data.recentWrongs.negativeStemRate || 0}</strong>${data.recentWrongs.negativeStemAlert ? ' — Soru kökünün altını çizerek oku!' : '.'}
        </div>`
      : '';

    const block2TrapsHtml = data.tdkTraps.length > 0
      ? `<div class="flex flex-wrap gap-2">
          ${data.tdkTraps.slice(0, 12).map((t) => `
            <div class="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-[14.5px] dark:border-amber-900/50 dark:bg-amber-950/25">
              <span class="line-through text-rose-600 dark:text-rose-400 font-semibold">${escapeHtml(t.wrong)}</span>
              <span class="mx-1.5 text-slate-400">→</span>
              <strong class="text-emerald-700 dark:text-emerald-300">${escapeHtml(t.correct)}</strong>
            </div>
          `).join('')}
        </div>`
      : `<p class="text-[15px] text-slate-600 dark:text-slate-300">TDK Yazım Sprintinde hata yaptığın kelimeler burada kişisel tuzak listesi olarak birikir.</p>`;

    const block3FormulasHtml = data.formulas.length > 0
      ? `<div class="grid grid-cols-1 gap-3 md:grid-cols-2">
          ${data.formulas.slice(0, 6).map((f) => `
            <div class="min-w-0 rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5 dark:border-indigo-900/50 dark:bg-indigo-950/20">
              <span class="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">${escapeHtml(f.subject || 'Matematik')}</span>
              <h4 class="mt-0.5 text-[15px] font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(f.title || 'Formül')}</h4>
              <div class="mt-2 overflow-x-auto rounded-lg bg-white px-3 py-2 text-[15.5px] text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                ${renderMathSafe(f.formula || '')}
              </div>
              ${f.note ? `<p class="mt-1.5 text-[13.5px] text-slate-600 dark:text-slate-300 break-words">${escapeHtml(f.note)}</p>` : ''}
            </div>
          `).join('')}
        </div>`
      : `<p class="text-[15px] text-slate-600 dark:text-slate-300">Formül &amp; Kural Defterin henüz boş. Matematik Çözücü’den formül ekledikçe burada KaTeX ile listelenir.</p>`;

    const block4PairsHtml = `
      <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
        ${data.dailyPairs.map((pair) => {
          const firstRow = pair.rows && pair.rows[0] ? pair.rows[0] : { left: '', right: '' };
          return `
            <div class="min-w-0 flex flex-col justify-between gap-3 rounded-xl border border-violet-200 bg-violet-50/40 p-4 dark:border-violet-900/50 dark:bg-violet-950/20">
              <div class="space-y-1.5">
                <span class="text-xs font-extrabold text-violet-700 dark:text-violet-300">${escapeHtml(pair.subject)}</span>
                <h4 class="text-[15px] font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(pair.title)}</h4>
                <p class="text-[13.5px] text-slate-700 dark:text-slate-300 break-words"><strong>A:</strong> ${escapeHtml(firstRow.left)}</p>
                <p class="text-[13.5px] text-slate-700 dark:text-slate-300 break-words"><strong>B:</strong> ${escapeHtml(firstRow.right)}</p>
              </div>
              <button type="button" data-v24-cep-open-pair="${escapeHtml(pair.id)}" class="min-h-[44px] rounded-xl bg-violet-600 px-3 py-2 text-[14px] font-extrabold text-white hover:bg-violet-700 transition">
                ⚡ Mini Test Aç
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;

    const html = `
      <div class="space-y-4">
        <section class="rounded-2xl border border-rose-200 bg-white p-5 shadow-sm dark:border-rose-900/50 dark:bg-slate-900 space-y-3">
          <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">1️⃣ Zayıf &amp; Yüksek Getirili Konular</h3>
          ${block1WeakHtml}
          ${negAlertHtml}
        </section>

        <section class="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm dark:border-amber-900/50 dark:bg-slate-900 space-y-3">
          <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">2️⃣ Benim Tuzak Kelimelerim (TDK)</h3>
          ${block2TrapsHtml}
        </section>

        <section class="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm dark:border-indigo-900/50 dark:bg-slate-900 space-y-3">
          <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">3️⃣ Formül &amp; Kural Defterim</h3>
          ${block3FormulasHtml}
        </section>

        <section class="rounded-2xl border border-violet-200 bg-white p-5 shadow-sm dark:border-violet-900/50 dark:bg-slate-900 space-y-3">
          <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">4️⃣ Günün 3 Karıştırılan İkilisi</h3>
          ${block4PairsHtml}
        </section>
      </div>
    `;

    const timerBadge = `
      <button id="v24CepTimerBtn" type="button" class="min-h-[46px] rounded-xl bg-emerald-50 px-3.5 py-2 text-[15px] font-extrabold tabular-nums text-emerald-700 border border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-300">
        ${ui.cepRunning ? '⏸' : '⏱️'} ${formatClock(ui.cepSeconds)}
      </button>
    `;

    const body = renderOverlayShell(
      '🧠 Deneme Öncesi Son 15 Dk Kişisel Cep Özeti',
      '0-token otomatik derleme — sakin, tek sayfalık sınav öncesi tekrar',
      html,
      timerBadge
    );
    if (!body) return;

    const cepTimerBtn = document.getElementById('v24CepTimerBtn');
    if (cepTimerBtn) {
      cepTimerBtn.addEventListener('click', () => {
        if (ui.cepRunning) {
          clearCepTimer();
          renderCepOzetiSection();
          return;
        }
        if (ui.cepSeconds <= 0) ui.cepSeconds = 15 * 60;
        ui.cepRunning = true;
        ui.cepTimerId = setInterval(() => {
          ui.cepSeconds -= 1;
          const b = document.getElementById('v24CepTimerBtn');
          if (b) b.textContent = `⏸ ${formatClock(ui.cepSeconds)}`;
          if (ui.cepSeconds <= 0) {
            clearCepTimer();
            notify('15 dakika tamamlandı. Sınavında başarılar!', 'success');
            renderCepOzetiSection();
          }
        }, 1000);
        renderCepOzetiSection();
      });
    }

    body.querySelectorAll('[data-v24-cep-open-pair]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pairId = btn.getAttribute('data-v24-cep-open-pair');
        ui.pairSubject = 'all';
        ui.activePairQuizId = pairId;
        openSection('pairs');
      });
    });
  }

  // =========================================================================
  // 6. LAUNCHER SLOTS (#v24StudyHubSlot & #v24CepOzetiSlot)
  // =========================================================================

  function renderStudyHubSlot() {
    if (typeof document === 'undefined') return;
    const slot = document.getElementById('v24StudyHubSlot');
    if (!slot) return;

    const studiedCount = Object.keys(getStudiedTopics()).filter((id) => TOPICS.some((t) => t.id === id)).length;
    const cards = [
      {
        section: 'summaries',
        icon: '📖',
        title: '2 Dk Konu Özeti',
        desc: '5 sözel EA dersi, 3 ÖSYM favorisi, 2 klasik tuzak ve 1 altın ipucu.',
        badge: `${studiedCount}/${TOPICS.length} okundu`
      },
      {
        section: 'pairs',
        icon: '🔄',
        title: 'Karıştırılan İkililer',
        desc: '15 klasik EA fark kartı ve yerleşik 0-token mini ayrım testleri.',
        badge: `${CONFUSED_PAIRS.length} ikili`
      },
      {
        section: 'mnemonics',
        icon: '🧠',
        title: 'Kodlamalar & Zihin Haritası',
        desc: '10 EA hafıza şifresi ve 4 temiz, etkileşimli SVG zihin haritası.',
        badge: `${MIND_MAPS.length} SVG harita`
      },
      {
        section: 'timeline',
        icon: '🕰️',
        title: 'Tarih–Edebiyat Zaman Tüneli',
        desc: '1839’dan 1965’e eşzamanlı siyasi olaylar ve edebiyat akımları.',
        badge: `${TIMELINE_EVENTS.length} durak`
      },
      {
        section: 'feynman',
        icon: '🎤',
        title: 'Feynman (30 sn)',
        desc: 'Konuyu kendi cümlelerinle anlat, sesle/yazıyla eksiklerini yakala.',
        badge: 'Sesli & AI'
      }
    ];

    slot.classList.remove('hidden');
    slot.innerHTML = `
      <div class="mt-5 min-w-0 space-y-4 rounded-2xl border border-indigo-200/80 bg-white p-5 sm:p-6 shadow-sm dark:border-indigo-900/50 dark:bg-slate-900">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">v24 • Çevrimdışı MEB &amp; Hafıza Merkezi</span>
            <h2 class="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">📚 Konu Çalışma &amp; Hafıza Merkezi</h2>
            <p class="mt-1 text-[15px] text-slate-600 dark:text-slate-300">Bir karta dokun; ilgili çalışma bölümü ferah tam ekran sayfasında açılsın.</p>
          </div>
          <span class="rounded-xl bg-emerald-50 px-3 py-1.5 text-sm font-extrabold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">${studiedCount} / ${TOPICS.length} konu okundu</span>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          ${cards.map((c) => `
            <button type="button" data-v24-open-section="${c.section}" class="v24-hub-card flex min-h-[132px] min-w-0 flex-col items-start justify-between gap-2.5 rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5 text-left shadow-sm transition hover:border-indigo-400 hover:shadow dark:border-slate-800 dark:from-slate-800/70 dark:to-slate-900 dark:hover:border-indigo-600">
              <div class="flex w-full items-start justify-between gap-2">
                <span class="text-2xl leading-none">${c.icon}</span>
                <span class="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-extrabold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">${escapeHtml(c.badge)}</span>
              </div>
              <div class="min-w-0 space-y-1">
                <h3 class="text-base font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(c.title)}</h3>
                <p class="text-[14.5px] leading-snug text-slate-600 dark:text-slate-300 break-words">${escapeHtml(c.desc)}</p>
              </div>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    slot.querySelectorAll('[data-v24-open-section]').forEach((btn) => {
      btn.addEventListener('click', () => openSection(btn.getAttribute('data-v24-open-section')));
    });
  }

  function renderCepOzetiSlot() {
    if (typeof document === 'undefined') return;
    const slot = document.getElementById('v24CepOzetiSlot');
    if (!slot) return;

    const data = buildCepOzetiData();
    slot.classList.remove('hidden');
    slot.innerHTML = `
      <div class="min-w-0 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200/90 bg-gradient-to-br from-emerald-50/80 via-white to-indigo-50/60 p-5 sm:p-6 shadow-sm dark:border-emerald-900/50 dark:from-emerald-950/25 dark:via-slate-900 dark:to-slate-900">
        <div class="min-w-0 flex-1 space-y-1.5">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">🧠 Deneme Öncesi Son 15 Dk Cep Özeti</h2>
            <span class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">0-Token Otomatik</span>
          </div>
          <p class="text-[15px] text-slate-700 dark:text-slate-300 break-words">
            Zayıf konular, TDK tuzakların, formül defterin ve günün 3 karıştırılan ikilisi tek sakin sayfada.
          </p>
          <div class="flex flex-wrap gap-2 pt-1 text-xs font-extrabold">
            <span class="rounded-full bg-white px-2.5 py-1 text-rose-700 border border-rose-200 dark:bg-slate-800 dark:border-rose-900/50 dark:text-rose-300">${data.counts.weakTopics} zayıf konu</span>
            <span class="rounded-full bg-white px-2.5 py-1 text-amber-800 border border-amber-200 dark:bg-slate-800 dark:border-amber-900/50 dark:text-amber-300">${data.counts.tdkTraps} TDK tuzak</span>
            <span class="rounded-full bg-white px-2.5 py-1 text-indigo-700 border border-indigo-200 dark:bg-slate-800 dark:border-indigo-900/50 dark:text-indigo-300">${data.counts.formulas} formül</span>
            <span class="rounded-full bg-white px-2.5 py-1 text-violet-700 border border-violet-200 dark:bg-slate-800 dark:border-violet-900/50 dark:text-violet-300">${data.counts.dailyPairs} günlük ikili</span>
          </div>
        </div>
        <button id="v24OpenCepBtn" type="button" class="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3 text-base font-extrabold text-white shadow-md hover:from-emerald-700 hover:to-teal-700 transition">
          🧠 Cep Özetini Aç
        </button>
      </div>
    `;

    const btn = slot.querySelector('#v24OpenCepBtn');
    if (btn) btn.addEventListener('click', openCepOzeti);
  }

  function renderSlots() {
    renderStudyHubSlot();
    renderCepOzetiSlot();
  }

  // =========================================================================
  // 7. NAVIGATION / PUBLIC API & INIT
  // =========================================================================

  function openSection(sectionId) {
    stopAllActiveMedia();
    const key = String(sectionId || 'summaries').toLowerCase();
    ui.activeSection = key;

    if (typeof document === 'undefined') return key;

    if (key === 'summaries') renderSummariesSection();
    else if (key === 'pairs') renderPairsSection();
    else if (key === 'mnemonics') renderMnemonicsSection();
    else if (key === 'timeline') renderTimelineSection();
    else if (key === 'feynman') renderFeynmanSection();
    else if (key === 'cep') renderCepOzetiSection();
    else {
      ui.activeSection = 'summaries';
      renderSummariesSection();
    }
    return ui.activeSection;
  }

  function openCepOzeti() {
    return openSection('cep');
  }

  const api = {
    STORAGE_KEY,
    openSection,
    closeOverlay,
    openCepOzeti,
    getTopics,
    getStudiedTopics,
    markTopicStudied,
    getPairs,
    buildCepOzetiData,
    evaluateFeynmanLocal,
    render: renderSlots
  };

  const g = getGlobalScope();
  if (g) g.YksStudyHub = api;

  function init() {
    if (typeof document === 'undefined') return;
    renderSlots();
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && ui.activeSection) {
        closeOverlay();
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
