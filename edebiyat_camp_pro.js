(function () {
  'use strict';

  const STORAGE_KEY = 'yks_ea_edebiyat_pro_v1';
  const SLOT_ID = 'v38EdebiyatProSlot';
  const OVERLAY_ID = 'edebiyatProOverlay';

  // =========================================================================
  // 1. DATA DECKS (%100 ÇEVRİMDIŞI ÖSYM AYT EDEBİYAT — BÖLÜM 2)
  // =========================================================================

  // --- 1A. 45 BABA ROMAN & TİYATRO (Tanzimat · Servet-i Fünun · Millî Edebiyat · Cumhuriyet) ---
  const NOVELS_DECK = [
    // ---- TANZİMAT (10) ----
    {
      id: 'nv_01',
      title: 'Taaşşuk-ı Talat ve Fitnat',
      author: 'Şemsettin Sami',
      era: 'Tanzimat',
      genre: 'Roman',
      heroes: ['Talat', 'Fitnat', 'Hacı Baba', 'Ali Bey'],
      summary: 'Talat, kadın kılığına girerek komşu kızı Fitnat ile görüşür ve ona âşık olur. Fitnat, üvey babası Hacı Baba tarafından yaşlı ve zengin Ali Bey ile zorla evlendirilir. Gerdek gecesi Fitnat’ın boynundaki muskadan Ali Bey’in aslında öz babası olduğu ortaya çıkar ve olay trajik bir şekilde sonuçlanır.',
      osymKey: 'İlk yerli roman · Görücü usulü evlilik eleştirisi'
    },
    {
      id: 'nv_02',
      title: 'İntibah',
      author: 'Namık Kemal',
      era: 'Tanzimat',
      genre: 'Roman',
      heroes: ['Ali Bey', 'Mahpeyker', 'Dilaşub'],
      summary: 'İyi eğitimli ancak deneyimsiz Ali Bey, hafifmeşrep Mahpeyker’in büyüsüne kapılarak servetini ve dengesini kaybeder. Annesinin aldığı cariye Dilaşub ile evlenip toparlansa da Mahpeyker’in intikam tuzağına düşer. Ali Bey, kendisini kurtarmaya çalışırken ölen Dilaşub’un ardından Mahpeyker’i öldürüp pişmanlık içinde can verir.',
      osymKey: 'İlk edebî roman · Alt başlığı: "Son Pişmanlık"'
    },
    {
      id: 'nv_03',
      title: 'Cezmi',
      author: 'Namık Kemal',
      era: 'Tanzimat',
      genre: 'Roman',
      heroes: ['Cezmi', 'Adil Giray', 'Şehriyar', 'Perihan'],
      summary: 'Osmanlı–İran savaşları sırasında şair ve cesur bir sipahi olan Cezmi, Kırım şehzadesi Adil Giray ile dost olur. Esir düşen Adil Giray, İran şahının kardeşi Perihan ile aşk yaşarken şahın karısı Şehriyar’ın kıskançlığına hedef olur. Cezmi, arkadaşını kurtarmak için İran sarayına girip büyük fedakârlık gösterir.',
      osymKey: 'İlk tarihî roman · 16. yüzyıl Osmanlı–İran savaşı'
    },
    {
      id: 'nv_04',
      title: 'Felatun Bey ile Rakım Efendi',
      author: 'Ahmet Mithat Efendi',
      era: 'Tanzimat',
      genre: 'Roman',
      heroes: ['Felatun Bey', 'Rakım Efendi', 'Canan'],
      summary: 'Batılılaşmayı yalnızca gösteriş ve savurganlık sanan alafranga Felatun Bey mirasını hızla tüketir. Buna karşılık çalışkan, tutumlu ve bilinçli Rakım Efendi kendi emeğiyle yükselir ve çevresine faydalı olur. Yazar, iki zıt tipi karşılaştırarak doğru ve yanlış Batılılaşmayı okura ders verir biçimde işler.',
      osymKey: 'Yanlış Batılılaşma · Alafranga züppe tipi (Felatun)'
    },
    {
      id: 'nv_05',
      title: 'Araba Sevdası',
      author: 'Recaizade Mahmut Ekrem',
      era: 'Tanzimat',
      genre: 'Roman',
      heroes: ['Bihruz Bey', 'Periveş', 'Keşfi Bey'],
      summary: 'Gösteriş meraklısı ve yarı cahil Bihruz Bey, Çamlıca’da şık arabasıyla dolaşırken gördüğü Periveş’e tek taraflı âşık olur. Periveş’i soylu bir kadın sanır; arkadaşı Keşfi Bey’in yalanları yüzünden onun öldüğüne inanıp şiirlerle yas tutar. Sonunda gerçeği acı bir alayla öğrenerek kendi hayal dünyasının gülünçlüğüyle yüzleşir.',
      osymKey: 'İlk realist roman · Bihruz Bey’in yanlış Batılılaşması'
    },
    {
      id: 'nv_06',
      title: 'Sergüzeşt',
      author: 'Samipaşazade Sezai',
      era: 'Tanzimat',
      genre: 'Roman',
      heroes: ['Dilber', 'Celal Bey', 'Asaf Paşa'],
      summary: 'Küçük yaşta Kafkasya’dan kaçırılıp esir olarak satılan Dilber, konaktan konağa el değiştirerek türlü eziyetler görür. Asaf Paşa’nın konağında ressam Celal Bey’e âşık olur fakat aile bu evliliğe karşı çıkarak kızı Mısırlı bir tüccara satar. Özgürlüğünden ve aşkından umudunu kesen Dilber kendini Nil Nehri’ne atarak yaşamına son verir.',
      osymKey: 'Romantizmden realizme geçiş · Esaret ve özgürlük'
    },
    {
      id: 'nv_07',
      title: 'Karabibik',
      author: 'Nabizade Nazım',
      era: 'Tanzimat',
      genre: 'Roman',
      heroes: ['Karabibik', 'Yosturoğlu', 'Huri', 'Sarı İsmail'],
      summary: 'Antalya’nın Beymelek köyünde yaşayan yoksul Karabibik, elindeki küçük tarlayı komşusu Yosturoğlu’na kaptırmamak için direnir. Tarlasını sürmek üzere bir çift öküz alabilmek için Rum tefeciye borçlanır ve türlü zorluklara katlanır. Kızı Huri’yi Sarı İsmail’le evlendirme hayalleriyle boğuşurken öküzlerine kavuşup kısa süreli huzuru tadar.',
      osymKey: 'İlk köy romanı · Antalya/Kaş yöresi ve yerel ağız'
    },
    {
      id: 'nv_08',
      title: 'Zehra',
      author: 'Nabizade Nazım',
      era: 'Tanzimat',
      genre: 'Roman',
      heroes: ['Zehra', 'Suphi', 'Sırrıcemal', 'Ürani'],
      summary: 'Çocukluğundan beri hastalıklı derecede kıskanç büyüyen Zehra, babasının kâtibi Suphi ile evlenir. Suphi’nin cariye Sırrıcemal’e ilgi duyması üzerine Zehra’nın kıskançlığı felaketlere yol açar; evlilik yıkılır ve Suphi Ürani’ye kapılıp sefalete sürüklenir. Vicdan azabı çeken Zehra, yaşadıklarının ağırlığına dayanamayıp veremden ölür.',
      osymKey: 'İlk psikolojik roman denemesi · İlk natüralist roman'
    },
    {
      id: 'nv_09',
      title: 'Şair Evlenmesi',
      author: 'Şinasi',
      era: 'Tanzimat',
      genre: 'Tiyatro',
      heroes: ['Müştak Bey', 'Kumru Hanım', 'Sakine Hanım', 'Ebulaklaka'],
      summary: 'Şair Müştak Bey, sevdiği güzel Kumru Hanım ile evleneceğini sanırken görücü usulü nikâhta ona büyük ablası çirkin Sakine Hanım verilir. Duruma itiraz edince mahalle imamı Ebulaklaka ve mahalleli tarafından baskı altına alınır. Arkadaşı Hikmet Efendi, imama rüşvet vererek hatayı düzelttirir ve Müştak Bey Kumru Hanım’a kavuşur.',
      osymKey: 'İlk modern yerli tiyatro · Tek perdelik töre komedisi'
    },
    {
      id: 'nv_10',
      title: 'Vatan yahut Silistre',
      author: 'Namık Kemal',
      era: 'Tanzimat',
      genre: 'Tiyatro',
      heroes: ['İslam Bey', 'Zekiye', 'Sıtkı Bey', 'Abdullah Çavuş'],
      summary: 'Vatan savunması için Silistre Kalesi’ne gönüllü giden İslam Bey, sevgilisi Zekiye ile vedalaşır. Zekiye, erkek kılığına girip Adem adıyla onun peşinden cepheye gelir ve yaralanan İslam Bey’e bakar. Kale kurtarıldığında Zekiye’nin kimliği ve komutan Sıtkı Bey’in öz babası olduğu ortaya çıkar; oyun coşkulu vatan çağrısıyla biter.',
      osymKey: 'Sahnelenen ilk yerli tiyatro · Vatanseverlik coşkusu'
    },

    // ---- SERVET-İ FÜNUN (5) ----
    {
      id: 'nv_11',
      title: 'Mai ve Siyah',
      author: 'Halit Ziya Uşaklıgil',
      era: 'Servet-i Fünun',
      genre: 'Roman',
      heroes: ['Ahmet Cemil', 'Lamia', 'Raci', 'Hüseyin Nazmi'],
      summary: 'Genç şair Ahmet Cemil, babasının ölümünden sonra ailesine bakmak zorunda kalırken büyük bir şiir eseri yazma ve Lamia ile evlenme hayalleri kurar. Basın dünyasındaki kıskançlıklar, kız kardeşi İkbal’in ölümü ve Lamia’nın başkasıyla evlenmesi tüm umutlarını yıkar. Hayalleri (mai) sönen Ahmet Cemil, karanlık (siyah) bir gecede İstanbul’dan ayrılır.',
      osymKey: 'Servet-i Fünun neslinin hayal kırıklığı (mai = hayal, siyah = gerçek)'
    },
    {
      id: 'nv_12',
      title: 'Aşk-ı Memnu',
      author: 'Halit Ziya Uşaklıgil',
      era: 'Servet-i Fünun',
      genre: 'Roman',
      heroes: ['Bihter', 'Behlül', 'Adnan Bey', 'Nihal'],
      summary: 'Genç ve hırslı Bihter, zengin ve yaşlı Adnan Bey ile evlenerek yalıya gelir fakat mutsuz olur. Adnan Bey’in çapkın yeğeni Behlül ile yasak bir ilişkiye sürüklenir; ardından Behlül’ün Nihal’le evlenme kararı Bihter’i sarsar. İhanet ortaya çıkınca Nihal bayılır, Behlül kaçar ve Bihter intihar eder.',
      osymKey: 'Yasak aşk · Batılı anlamda olgunlaşan Türk romanı'
    },
    {
      id: 'nv_13',
      title: 'Kırık Hayatlar',
      author: 'Halit Ziya Uşaklıgil',
      era: 'Servet-i Fünun',
      genre: 'Roman',
      heroes: ['Ömer Behiç', 'Vedide', 'Neyyir'],
      summary: 'İdealist doktor Ömer Behiç, eşi Vedide ve iki kızıyla kurduğu mutlu yuvaya rağmen Veli Bey’in karısı Neyyir’in tuzağına düşer. Eşi gerçeği öğrenince büyük sarsıntı yaşar ve aile içi huzur parçalanır. Kızlarından Leyla’nın menenjitten ölümü üzerine Ömer Behiç pişmanlık duyarak evine döner.',
      osymKey: 'Aile içi çözülme · Ömer Behiç’in vicdan muhasebesi'
    },
    {
      id: 'nv_14',
      title: 'Eylül',
      author: 'Mehmet Rauf',
      era: 'Servet-i Fünun',
      genre: 'Roman',
      heroes: ['Suat', 'Süreyya', 'Necip'],
      summary: 'Evli çift Suat ve Süreyya, Boğaziçi’nde bir yalıya taşınınca aile dostları Necip sık sık onları ziyaret eder. Müzik ve ortak duygular Necip ile Suat arasında gizli ve tutkulu bir aşka dönüşür; iki taraf da büyük bir iç çatışma yaşar. Konakta çıkan yangında Suat içeride kalır ve Necip onu kurtarmaya girince ikisi de alevler içinde ölür.',
      osymKey: 'İlk psikolojik roman · İç çözümleme ve duygusal çatışma'
    },
    {
      id: 'nv_15',
      title: 'Şıpsevdi',
      author: 'Hüseyin Rahmi Gürpınar',
      era: 'Servet-i Fünun',
      genre: 'Roman',
      heroes: ['Meftun', 'Edibe', 'Kasım Efendi', 'Lebibe'],
      summary: 'Paris’te okuyup dönen züppe Meftun, ailesine zorla alafranga yaşam tarzı dayatmaya çalışır ve borca batar. Cimri zengin Kasım Efendi’nin servetine konmak için onun kızı Edibe ile evlenme planı yapar ve kendi kız kardeşi Lebibe’yi de Mahir’e yönlendirir. Çeşitli entrikalar ters teper; Meftun sonunda kurnazlıklarının kurbanı olup rezil olur.',
      osymKey: 'Sokağı edebiyata taşıyan roman · Yanlış Batılılaşma mizahı'
    },

    // ---- MİLLÎ EDEBİYAT (11) ----
    {
      id: 'nv_16',
      title: 'Ateşten Gömlek',
      author: 'Halide Edib Adıvar',
      era: 'Millî Edebiyat',
      genre: 'Roman',
      heroes: ['Ayşe', 'Peyami', 'İhsan', 'Kezban'],
      summary: 'İzmir’in işgalinde eşini ve çocuğunu kaybeden Ayşe, İstanbul’dan Anadolu’ya geçerek Millî Mücadele’ye katılır. Cephede hemşirelik yapan Ayşe’ye kuzeni Peyami ve arkadaşı Binbaşı İhsan gizliden âşıktır. Sakarya Savaşı’nda İhsan ve Ayşe şehit düşer; yaralı Peyami hatıralarını yazdıktan sonra ameliyatta hayatını kaybeder.',
      osymKey: 'Kurtuluş Savaşı’nı anlatan ilk roman'
    },
    {
      id: 'nv_17',
      title: 'Sinekli Bakkal',
      author: 'Halide Edib Adıvar',
      era: 'Millî Edebiyat',
      genre: 'Roman',
      heroes: ['Rabia', 'Peregrini', 'Kız Tevfik', 'Vehbi Dede'],
      summary: 'II. Abdülhamit devrinde yoksul Sinekli Bakkal mahallesinde yetişen Rabia, dedesinin baskıcı din anlayışına rağmen güzel sesiyle ünlenir. Ortaoyuncu babası Kız Tevfik’in ve Mevlevi dedesi Vehbi Dede’nin etkisiyle sanatçı ruhunu geliştirir. İtalyan piyanist Peregrini’nin Müslüman olup Osman adını almasıyla onunla evlenir ve Doğu–Batı sentezini temsil eder.',
      osymKey: 'Doğu–Batı sentezi · İlk adı: "The Clown and His Daughter"'
    },
    {
      id: 'nv_18',
      title: 'Vurun Kahpeye',
      author: 'Halide Edib Adıvar',
      era: 'Millî Edebiyat',
      genre: 'Roman',
      heroes: ['Aliye', 'Tosun Bey', 'Hacı Fettah', 'Uzun Hüseyin'],
      summary: 'İdealist genç öğretmen Aliye, Millî Mücadele yıllarında Anadolu’daki bir kasabaya atanır ve Kuvayımilliye komutanı Tosun Bey ile nişanlanır. Kasaba işgal edilince gerici Hacı Fettah ve çıkarcı Uzun Hüseyin, Aliye’yi düşmanla işbirliği yapmakla suçlar. Kasabanın kurtuluşu sırasında halkı kışkırtan yobazlar Aliye’yi taşlayarak linç eder.',
      osymKey: 'Millî Mücadele · Anadolu öğretmeni ve yobazlık eleştirisi'
    },
    {
      id: 'nv_19',
      title: 'Kiralık Konak',
      author: 'Yakup Kadri Karaosmanoğlu',
      era: 'Millî Edebiyat',
      genre: 'Roman',
      heroes: ['Naim Efendi', 'Seniha', 'Hakkı Celis', 'Faik Bey'],
      summary: 'Emekli nazır Naim Efendi geleneksel Osmanlı değerlerini korurken damadı Servet Bey ve torunu Seniha alafranga hayata özenir. Seniha, şımarık Faik Bey’le yaşadığı maceraların ardından Avrupa’ya gider; konak maddi ve manevi olarak çöker. Seniha’yı platonik olarak seven idealist şair Hakkı Celis ise Çanakkale’de şehit düşer.',
      osymKey: 'Üç kuşak çatışması · Tanzimat’tan I. Dünya Savaşı’na çözülme'
    },
    {
      id: 'nv_20',
      title: 'Yaban',
      author: 'Yakup Kadri Karaosmanoğlu',
      era: 'Millî Edebiyat',
      genre: 'Roman',
      heroes: ['Ahmet Celal', 'Emine', 'Salih Ağa', 'Mehmet Ali'],
      summary: 'I. Dünya Savaşı’nda sağ kolunu kaybeden subay Ahmet Celal, emir eri Mehmet Ali’nin Orta Anadolu’daki köyüne yerleşir. Aydın ile köylü arasındaki derin uçurum yüzünden köyde "yaban" olarak dışlanır ve Salih Ağa gibi çıkarcılarla çatışır. Yunan işgali sırasında köy yakılır; Ahmet Celal sevdiği Emine ile kaçmaya çalışırken yaralanıp günlüğünü bırakır.',
      osymKey: 'Aydın–köylü çatışması · Porsuk Çayı kıyısında bir köy'
    },
    {
      id: 'nv_21',
      title: 'Sodom ve Gomore',
      author: 'Yakup Kadri Karaosmanoğlu',
      era: 'Millî Edebiyat',
      genre: 'Roman',
      heroes: ['Necdet', 'Leyla', 'Sami Bey', 'Yüzbaşı Jackson Read'],
      summary: 'Mütareke dönemi işgal altındaki İstanbul’da bir kesim, işgalci subaylarla eğlence ve çıkar peşinde koşar. Vatansever ama iradesiz Necdet, nişanlısı Leyla’nın İngiliz Yüzbaşı Jackson Read’e duyduğu yakınlık yüzünden acı çeker. Anadolu’da Büyük Zafer kazanılınca İstanbul’daki yozlaşmış çevre dağılır ve Necdet gerçeğe uyanır.',
      osymKey: 'Mütareke İstanbul’unda ahlaki çöküş · Tevrat’taki lanetli kentler'
    },
    {
      id: 'nv_22',
      title: 'Ankara',
      author: 'Yakup Kadri Karaosmanoğlu',
      era: 'Millî Edebiyat',
      genre: 'Roman',
      heroes: ['Selma Hanım', 'Hakkı Bey', 'Nazif', 'Neşet Sabit'],
      summary: 'Roman üç bölümde Ankara’nın Millî Mücadele yıllarını, Cumhuriyet’in ilk dönemini ve 1940’lar ütopyasını Selma Hanım üzerinden anlatır. Selma Hanım önce korkak memur Nazif ile, ardından gösterişe kapılan Hakkı Bey ile evlenir. Sonunda gerçek Cumhuriyet idealini taşıyan yazar Neşet Sabit’le birleşerek yeni başkentin ruhunu yakalar.',
      osymKey: 'Üç dönem Ankara’sı · Tezli Cumhuriyet ütopyası'
    },
    {
      id: 'nv_23',
      title: 'Çalıkuşu',
      author: 'Reşat Nuri Güntekin',
      era: 'Millî Edebiyat',
      genre: 'Roman',
      heroes: ['Feride', 'Kamran', 'Munise', 'Dr. Hayrullah Bey'],
      summary: 'Yaramazlığı yüzünden Çalıkuşu lakabı takılan Feride, nişanlısı Kamran’ın ihanetini düğün arifesinde öğrenip İstanbul’u terk eder. Anadolu’nun çeşitli köy ve kasabalarında öğretmenlik yaparak güçlüklerle mücadele eder ve küçük Munise’yi evlat edinir. Yaşlı Dr. Hayrullah Bey’le kâğıt üzerinde evlenir; doktor ölünce günlüğünü Kamran’a ulaştırır ve iki sevgili kavuşur.',
      osymKey: 'Anadolu’ya açılan idealist öğretmen · Günlük tekniği'
    },
    {
      id: 'nv_24',
      title: 'Yaprak Dökümü',
      author: 'Reşat Nuri Güntekin',
      era: 'Millî Edebiyat',
      genre: 'Roman',
      heroes: ['Ali Rıza Bey', 'Fikret', 'Leyla', 'Necla'],
      summary: 'Dürüst ve ilkeli emekli memur Ali Rıza Bey, ailesine geleneksel ahlak anlayışını aşılamaya çalışır. Ancak eşi ve kızları Leyla ile Necla gösterişçi eğlence hayatına kapılır; oğlu Şevket ise borç yüzünden zimmetine para geçirip hapse girer. Her bir aile ferdinin "yaprak gibi" kopmasıyla konak dağılır ve Ali Rıza Bey yapayalnız kalır.',
      osymKey: 'Aile içi çözülme · Ahlaki yozlaşma ve kuşak farkı'
    },
    {
      id: 'nv_25',
      title: 'Yeşil Gece',
      author: 'Reşat Nuri Güntekin',
      era: 'Millî Edebiyat',
      genre: 'Roman',
      heroes: ['Şahin', 'Hafız Eyüp', 'Zeyni Baba', 'Kızıl İsmail'],
      summary: 'Medrese eğitimi alan Şahin Efendi, gördüğü bağnazlık ve ikiyüzlülük üzerine dinî eğitimden soğuyarak Darülmuallimin’e girip öğretmen olur. İdealist bir eğitimci olarak atandığı Sarıova kasabasında gerici çevreler ve işgal döneminin oportünistleriyle savaşır. Cumhuriyet’in kurulmasından sonra bile çıkarcıların saf değiştirip güçlendiğini görerek buruk bir gerçeklikle yüzleşir.',
      osymKey: 'Medrese–öğretmen okulu çatışması · Sarıova kasabası'
    },
    {
      id: 'nv_26',
      title: 'Acımak',
      author: 'Reşat Nuri Güntekin',
      era: 'Millî Edebiyat',
      genre: 'Roman',
      heroes: ['Zehra', 'Mürşit Efendi', 'Maarif Müdürü'],
      summary: 'Başarılı fakat merhametsiz öğretmen Zehra, babası Mürşit Efendi’den çocukluk travmaları nedeniyle nefret eder. Babasının ölüm döşeğindeyken bıraktığı hatıra defterini okuduğunda gerçeklerin sandığı gibi olmadığını öğrenir. Aslında annesinin ve anneannesinin kötü davranışları yüzünden babasının yıkıldığını anlar ve yüreğinde ilk kez acıma duygusu uyanır.',
      osymKey: 'Geriye dönüş ve günlük tekniği · Önyargı ve yüzleşme'
    },

    // ---- CUMHURİYET (19) ----
    {
      id: 'nv_27',
      title: 'Kuyucaklı Yusuf',
      author: 'Sabahattin Ali',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['Yusuf', 'Muazzez', 'Şahinde', 'Salahattin Bey'],
      summary: 'Ailesi eşkıyalarca öldürülen Yusuf’u kaymakam Salahattin Bey evlat edinip Edremit’e götürür. Yusuf, üvey kız kardeşi Muazzez’e âşık olup evlenir fakat annesi Şahinde’nin ve kasabanın zenginlerinin entrikalarına direnemez. Bir gece baskınında Muazzez vurulup ölünce Yusuf kasabayı terk ederek dağlara çıkar.',
      osymKey: 'Toplumcu gerçekçiliğin ilk başyapıtlarından · Edremit'
    },
    {
      id: 'nv_28',
      title: 'İçimizdeki Şeytan',
      author: 'Sabahattin Ali',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['Ömer', 'Macide', 'Bedri', 'İsmet Şerif'],
      summary: 'Sorumluluk almaktan kaçan genç memur Ömer, konservatuvar öğrencisi Macide ile evlenir fakat sürekli zayıflıklarına "içimizdeki şeytan" bahanesini bulur. Çevresindeki yozlaşmış aydın çevresi ve İsmet Şerif gibi kişilerin etkisiyle Macide’yi yalnız bırakır. Sonunda Macide, kararlı arkadaşı Bedri’nin desteğiyle kendi yolunu çizerek Ömer’den ayrılır.',
      osymKey: '1940’lar İstanbul aydınları · İradesiz aydın eleştirisi'
    },
    {
      id: 'nv_29',
      title: 'Kürk Mantolu Madonna',
      author: 'Sabahattin Ali',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['Raif Efendi', 'Maria Puder', 'Rasim'],
      summary: 'Sessiz ve içine kapanık tercüman Raif Efendi’nin ölümünden sonra iş arkadaşı Rasim onun siyah kaplı defterini okur. Defterde Raif’in gençliğinde Berlin’de bir sergide gördüğü "Kürk Mantolu Madonna" tablosunun ressamı Maria Puder’le yaşadığı büyük aşk anlatılır. Babasının ölümü üzerine Türkiye’ye dönen Raif, Maria’nın öldüğünü sanarak bütün ömrünü ruhsuz bir evlilikte tüketmiştir.',
      osymKey: 'Çerçeve hikâye / anı defteri · Yalnızlık ve büyük aşk'
    },
    {
      id: 'nv_30',
      title: 'Dokuzuncu Hariciye Koğuşu',
      author: 'Peyami Safa',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['Hasta Genç', 'Nüzhet', 'Dr. Ragıp'],
      summary: 'Kemik veremi yüzünden bacağının kesilme tehlikesiyle boğuşan on beş yaşındaki genç, tedavi için paşa akrabalarının köşkünde kalır. Burada kendisinden yaşça büyük Nüzhet’e derin bir aşkla bağlanır fakat Nüzhet’in Dr. Ragıp ile evlenme kararı onu yıkar. Ağır ameliyatlardan sağ çıkar; hastane koğuşundaki acılar onu olgunlaştırır.',
      osymKey: 'Otobiyografik psikolojik roman · Anlatıcının adı verilmez'
    },
    {
      id: 'nv_31',
      title: 'Fatih-Harbiye',
      author: 'Peyami Safa',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['Neriman', 'Şinasi', 'Macit', 'Faiz Bey'],
      summary: 'Geleneksel Fatih semtinde büyüyen Neriman, Batılı eğlencenin simgesi Harbiye’ye özenerek sözlüsü Şinasi’den ve udundan soğur. Modern yaşamı temsil eden Macit’in peşinde balolara gitmeye hazırlanır. Babası Faiz Bey’in sağduyulu duruşu ve balo öncesi gördüğü Rus çiftin hikâyesi sayesinde kendi köklerine ve Şinasi’ye döner.',
      osymKey: 'Doğu–Batı çatışması · Fatih (Doğu/Ud) vs Harbiye (Batı/Keman)'
    },
    {
      id: 'nv_32',
      title: 'Yalnızız',
      author: 'Peyami Safa',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['Samim', 'Meral', 'Besim', 'Feriha'],
      summary: 'Materyalist yaşamın yozlaştırdığı çevre içinde bocalayan idealist Samim, kötülüklerden arındırılmış "Simeranya" adlı hayali bir ülke tasarlar. Sevgilisi Meral’in çevresindeki yüzeyselliğe ve maddeci arkadaşı Feriha’nın oyunlarına karşı maneviyatı savunur. Meral’in trajik ölümüyle madde–mana çatışması doruğa ulaşır.',
      osymKey: 'Simeranya ütopyası · Doğu–Batı ve madde–ruh çatışması'
    },
    {
      id: 'nv_33',
      title: 'Huzur',
      author: 'Ahmet Hamdi Tanpınar',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['Mümtaz', 'Nuran', 'İhsan', 'Suat'],
      summary: 'II. Dünya Savaşı arifesinde bir tek gün içinde geçen roman, Mümtaz’ın hasta hocası İhsan’a ilaç ararken geçmişi hatırlamasıyla ilerler. Mümtaz’ın Nuran’a duyduğu büyük aşk, eski İstanbul’un musikisi, mimarisi ve Doğu–Batı kültürel senteziyle iç içe anlatılır. Karamsar Suat’ın intiharı ve Nuran’dan ayrılık Mümtaz’ın iç dünyasındaki huzur arayışını derinleştirir.',
      osymKey: 'İstanbul, musiki ve zaman · 4 bölüm (İhsan, Nuran, Suat, Mümtaz)'
    },
    {
      id: 'nv_34',
      title: 'Saatleri Ayarlama Enstitüsü',
      author: 'Ahmet Hamdi Tanpınar',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['Hayri İrdal', 'Halit Ayarcı', 'Doktor Ramiz', 'Muvakkit Nuri Efendi'],
      summary: 'Muvakkit Nuri Efendi’nin yanında büyüyen saf ve uyumsuz Hayri İrdal, pratik zekâlı Halit Ayarcı ile tanışır. İkili, hiçbir gerçek işlevi olmayan görkemli bir "Saatleri Ayarlama Enstitüsü" kurarak hızla büyür ve bürokrasiyi büyüler. Roman, Türk toplumunun şekilci modernleşme serüvenini keskin bir ironiyle hicveder.',
      osymKey: 'Modernleşme ve bürokrasi ironisi · 4 bölüm, kara mizah'
    },
    {
      id: 'nv_35',
      title: 'İnce Memed',
      author: 'Yaşar Kemal',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['İnce Memed', 'Abdi Ağa', 'Hatçe', 'Döne'],
      summary: 'Çukurova’nın Değirmenoluk köyünde zalim Abdi Ağa’nın baskısı altında büyüyen Memed, sevdiği Hatçe’nin ağanın yeğenine verilmesi üzerine onunla kaçar. Çatışmada ağayı yaralayıp yeğenini öldürür ve dağa çıkarak yoksul köylünün koruyucu eşkıyası olur. Annesi Döne’nin ve Hatçe’nin acılarıyla bilenen Memed, ağalık düzenine karşı ölümsüz bir isyan sembolüne dönüşür.',
      osymKey: 'Çukurova’da ağalık düzenine isyan · 4 ciltlik efsane roman'
    },
    {
      id: 'nv_36',
      title: 'Bereketli Topraklar Üzerinde',
      author: 'Orhan Kemal',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['İflahsızın Yusuf', 'Pehlivan Ali', 'Köse Hasan', 'Zeynel'],
      summary: 'Orta Anadolu’nun yoksul köyünden çalışmak için Çukurova’ya gelen üç arkadaş; Köse Hasan, Pehlivan Ali ve İflahsızın Yusuf büyük umutlarla işe başlar. Ağır fabrika ve tarla koşulları, işçi sömürüsü ve acımasızlık yüzünden Köse Hasan hastalıktan, Pehlivan Ali ise patoz kazasında ölür. Yalnız kalan Yusuf duvarcılık öğrenip köyüne dönmeye çalışırken emeğin trajedisi gözler önüne serilir.',
      osymKey: 'Toplumcu gerçekçilik · Çukurova’da işçi sömürüsü ve göç'
    },
    {
      id: 'nv_37',
      title: 'Hanımın Çiftliği',
      author: 'Orhan Kemal',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['Güllü (Serap)', 'Muzaffer Bey', 'Kemal', 'Ramazan'],
      summary: 'Yoksul fabrika işçisi Güllü, sevdiği Kemal’den koparılıp zorla zengin çiftlik sahibi Muzaffer Bey’le evlendirilmek istenir. Muzaffer Bey ölünce büyük toprakların ve çiftliğin tek sahibi olan Güllü, Serap adını alarak güç ve değişimle tanışır. Roman, 1950’ler Türkiye’sinde toprak kavgasını, siyaseti ve sınıf atlama çatışmalarını gerçekçi biçimde işler.',
      osymKey: 'Toprak ağalığı ve sınıf çatışması · "Vukuat Var"ın devamı'
    },
    {
      id: 'nv_38',
      title: 'Devlet Ana',
      author: 'Kemal Tahir',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['Osman Bey', 'Şeyh Edebali', 'Bacıbey', 'Ertuğrul Bey'],
      summary: 'Anadolu Selçuklu’nun çöküşü sırasında Söğüt’teki küçük Osmanlı beyliğinin adaletli bir devlete dönüşüm süreci anlatılır. Ahilik teşkilatı, Şeyh Edebali’nin bilgeliği ve Bacıbey’in gücü etrafında Bizans feodalizmi ile Osmanlı düzeni karşılaştırılır. Yazar, Batı’dan farklı olarak şefkatli ve koruyucu "Kerim Devlet" tezini savunur.',
      osymKey: 'Osmanlı’nın kuruluşu · "Kerim Devlet" tezi'
    },
    {
      id: 'nv_39',
      title: 'Yorgun Savaşçı',
      author: 'Kemal Tahir',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['Cehennem Yüzbaşı Cemil', 'Neriman', 'Doktor Münir', 'Halil Paşa'],
      summary: 'I. Dünya Savaşı yenilgisi sonrası İstanbul’a dönen Cehennem Yüzbaşı Cemil, teyzesinin kızı Neriman ile evlenip derin bir umutsuzluk yaşar. İttihatçıların dağılışı ve Anadolu’daki direnişin filizlenmesi arasında kalarak kendini Kuvayımilliye saflarına atar. Roman, Kurtuluş Savaşı’nın başlangıcını kahramanlaştırmadan, yorgun subayların iç çatışmalarıyla gerçekçi biçimde verir.',
      osymKey: 'Kurtuluş Savaşı’na gerçekçi/eleştirel bakış'
    },
    {
      id: 'nv_40',
      title: 'Tutunamayanlar',
      author: 'Oğuz Atay',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['Selim Işık', 'Turgut Özben', 'Nermin', 'Olric'],
      summary: 'Arkadaşı Selim Işık’ın intiharını öğrenen mühendis Turgut Özben, onun geçmişini ve bıraktığı metinleri araştırmaya başlar. Bu yolculuk boyunca Turgut kendi küçük burjuva yaşamını sorgular, iç sesi "Olric" ile konuşarak toplumun kalıplarından kopar. Bilinç akışı, parodi ve üstkurmaca teknikleriyle küçük burjuva dünyası sarsıcı biçimde eleştirilir.',
      osymKey: 'İlk postmodern romanlarımızdan · Bilinç akışı ve Olric'
    },
    {
      id: 'nv_41',
      title: 'Tehlikeli Oyunlar',
      author: 'Oğuz Atay',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['Hikmet Benol', 'Sevgi', 'Bilge', 'Albay Hüsamettin Tambay'],
      summary: 'Eşi Sevgi’den ayrılıp eski bir gecekondunun üst katına taşınan Hikmet Benol, alt komşusu emekli Albay Hüsamettin Tambay ile hayali oyunlar kurar. Gerçek yaşamla kurduğu oyunlar ve yazdığı piyes birbirine karışırken, kadın–erkek ilişkileri ve aydın bunalımı ironiyle irdelenir. Hikmet sonunda kendi oynadığı "tehlikeli oyunun" trajik doruğuna ulaşır.',
      osymKey: 'Postmodern üstkurmaca · Gecekondu ve Albay Hüsamettin'
    },
    {
      id: 'nv_42',
      title: 'Anayurt Oteli',
      author: 'Yusuf Atılgan',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['Zebercet', 'Ortalıkçı Kadın', 'Gecikmeli Ankara Treniyle Gelen Kadın'],
      summary: 'Manisa’da bir istasyon yakınındaki eski Anayurt Oteli’nin kâtibi Zebercet, düzenli fakat yapayalnız bir hayat sürer. Bir gece otele "Gecikmeli Ankara Treniyle Gelen Kadın"ın kalıp gitmesi Zebercet’in tüm takıntılarını ve dengesini altüst eder. Kadını beklerken ruhsal çöküşe sürüklenen Zebercet korkunç bir cinayet işler ve sonunda kendi hayatına son verir.',
      osymKey: 'Yabancılaşma ve psikolojik bunalım · Bilinç akışı'
    },
    {
      id: 'nv_43',
      title: 'Aylak Adam',
      author: 'Yusuf Atılgan',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['Bay C.', 'Ayşe', 'Güner', 'Sadık'],
      summary: 'Çalışmadan kiralarla yaşayan Bay C., babasından kalan travmalar yüzünden sıradan toplum değerlerine uyum sağlayamaz. Dört mevsim boyunca İstanbul sokaklarında dolaşarak Güner ve Ayşe gibi kadınlarla ilişki kurar ama aradığı "mutlak sevgiyi" bulamaz. Roman, modern kent bireyinin anlamsızlık duygusunu ve sonsuz arayışını işler.',
      osymKey: 'Bireyin iç dünyası ve yabancılaşma · Dört mevsim kurgusu'
    },
    {
      id: 'nv_44',
      title: 'Kara Kitap',
      author: 'Orhan Pamuk',
      era: 'Cumhuriyet',
      genre: 'Roman',
      heroes: ['Galip', 'Rüya', 'Celâl Salik'],
      summary: 'Avukat Galip, karısı Rüya’nın ortadan kaybolması üzerine onun köşe yazarı ağabeyi Celâl Salik’in izini sürmeye başlar. İstanbul’un gizemli sokaklarında, labirentvari hikâyeler ve eski Doğu metinleri arasında dolaşırken giderek Celâl’in kimliğine bürünür. Galip’in arayışı, bireysel ve kültürel olarak "kendisi olma" meselesine dair postmodern bir soruşturmaya dönüşür.',
      osymKey: 'Postmodern roman · Metinlerarasılık ve kimlik arayışı'
    },
    {
      id: 'nv_45',
      title: 'Keşanlı Ali Destanı',
      author: 'Haldun Taner',
      era: 'Cumhuriyet',
      genre: 'Tiyatro',
      heroes: ['Keşanlı Ali', 'Zilha', 'Şerif Abla', 'İhya Onaran'],
      summary: 'Sevgilisi Zilha’nın dayısını öldürdüğü iddiasıyla hapse girip çıkan Ali, Sineklidağ gecekondusunda işlemediği suç sayesinde kahramana dönüşür. Muhtar seçilip kendi adalet düzenini kuran Ali, siyasilerin ve kentin çıkar ilişkileriyle yüzleşir. Ancak gerçek katilin ortaya çıkması ve Zilha ile yaşadığı çatışma, kahramanlık mitini acı bir sonla bozar.',
      osymKey: 'İlk epik tiyatro eseri · Sineklidağ gecekondusu'
    }
  ];

  // --- 1B. 36 BABA YAZAR / ŞAİR KİMLİK KARTI ---
  const AUTHORS_DECK = [
    // ---- HALK & DİVAN (6) ----
    {
      id: 'au_01',
      name: 'Yunus Emre',
      era: '13. yy · Tekke–Tasavvuf',
      eraGroup: 'Halk & Divan',
      epithet: 'Türkçenin Büyük Mutasavvıf Şairi',
      works: ['Risaletü’n-Nushiyye', 'Divan', 'İlahi Geleneği', 'Sehl-i Mümteni Şiirleri'],
      osymTip: 'Sehl-i mümteni ustasıdır; hem hece hem aruz kullanmış, ilahilerinde ilahi aşk ve hoşgörüyü sade Türkçeyle işlemiştir.'
    },
    {
      id: 'au_02',
      name: 'Karacaoğlan',
      era: '17. yy · Âşık Edebiyatı',
      eraGroup: 'Halk & Divan',
      epithet: 'Torosların Aşk ve Doğa Şairi',
      works: ['Koşma Örnekleri', 'Semai Örnekleri', 'Varsağı Örnekleri', 'Türkü / Destanlar'],
      osymTip: 'Tasavvuf ve din dışı temaları tamamen hece ölçüsüyle, en arı Türkçeyle işler; divan etkisinden uzak tek büyük 17. yy ozanıdır.'
    },
    {
      id: 'au_03',
      name: 'Fuzuli',
      era: '16. yy · Divan Edebiyatı',
      eraGroup: 'Halk & Divan',
      epithet: 'Aşk ve Izdırap Şairi',
      works: ['Leyla vü Mecnun', 'Şikâyetname', 'Beng ü Bade', 'Su Kasidesi'],
      osymTip: 'Azeri Türkçesiyle yazar; "Şikâyetname" edebiyatımızın ilk mektup örneği sayılır. Aşk acısını dindirmeyi değil büyütmeyi ister.'
    },
    {
      id: 'au_04',
      name: 'Baki',
      era: '16. yy · Divan Edebiyatı',
      eraGroup: 'Halk & Divan',
      epithet: 'Sultanü’ş-Şuara (Şairler Sultanı)',
      works: ['Kanuni Mersiyesi', 'Türkçe Divan', 'Fezailü’l-Cihad', 'Fezail-i Mekke'],
      osymTip: 'Mesnevisi yoktur! Tasavvufa yer vermez; dünya zevklerini, İstanbul Türkçesini ve kusursuz biçim ustalığını öne çıkarır.'
    },
    {
      id: 'au_05',
      name: 'Nedim',
      era: '18. yy · Divan (Lale Devri)',
      eraGroup: 'Halk & Divan',
      epithet: 'Lale Devri’nin Şarkı Ustası',
      works: ['Türkçe Divan', 'Şarkı Türü Şiirleri', 'Heceyle Yazdığı Türkü', 'İstanbul Kasideleri'],
      osymTip: 'Mahallîleşme akımının zirvesidir; mesnevisi yoktur, şarkı türünün en büyük ustasıdır ve heceyle tek bir türküsü vardır.'
    },
    {
      id: 'au_06',
      name: 'Şeyh Galip',
      era: '18. yy · Divan Edebiyatı',
      eraGroup: 'Halk & Divan',
      epithet: 'Sebk-i Hindî’nin Son Büyük Ustası',
      works: ['Hüsn ü Aşk', 'Divan', 'Şerh-i Cezire-i Mesnevi', 'Tercî-i Bend'],
      osymTip: 'Divan şiirinin son büyük şairidir; allegorik "Hüsn ü Aşk" mesnevisini Nabi’nin Hayrabad’ına üstün bir eser yazmak için kaleme almıştır.'
    },

    // ---- TANZİMAT (6) ----
    {
      id: 'au_07',
      name: 'Şinasi',
      era: 'Tanzimat I. Dönem',
      eraGroup: 'Tanzimat',
      epithet: 'İlklerin ve Akılcılığın Öncüsü',
      works: ['Şair Evlenmesi', 'Tercüme-i Manzume', 'Durub-ı Emsal-i Osmaniye', 'Müntehabat-ı Eş’ar'],
      osymTip: 'İlk özel gazete (Tercüman-ı Ahval), ilk tiyatro (Şair Evlenmesi), ilk noktalama işaretleri ve ilk makale onunla başlar.'
    },
    {
      id: 'au_08',
      name: 'Namık Kemal',
      era: 'Tanzimat I. Dönem',
      eraGroup: 'Tanzimat',
      epithet: 'Vatan Şairi',
      works: ['Vatan yahut Silistre', 'İntibah', 'Cezmi', 'Tahrib-i Harabat'],
      osymTip: 'Romantizm ve "toplum için sanat" çizgisindedir; ilk edebî roman, ilk tarihî roman ve sahnelenen ilk tiyatronun yazarıdır.'
    },
    {
      id: 'au_09',
      name: 'Ziya Paşa',
      era: 'Tanzimat I. Dönem',
      eraGroup: 'Tanzimat',
      epithet: 'Çelişkiler ve Hikmet Şairi',
      works: ['Terkib-i Bend', 'Harabat', 'Defter-i Amal', 'Şiir ve İnşa'],
      osymTip: '"Şiir ve İnşa"da Halk edebiyatını savunup "Harabat"ta Divan’a yöneldiği için Namık Kemal tarafından eleştirilmiştir.'
    },
    {
      id: 'au_10',
      name: 'Ahmet Mithat Efendi',
      era: 'Tanzimat I. Dönem',
      eraGroup: 'Tanzimat',
      epithet: 'Hace-i Evvel / Yazı Makinesi',
      works: ['Felatun Bey ile Rakım Efendi', 'Letaif-i Rivayat', 'Hasan Mellah', 'Avrupa’da Bir Cevelan'],
      osymTip: 'Okuru bilgilendirmek için romanın akışını kesip ansiklopedik bilgi verir; ilk hikâye kitabımız Letaif-i Rivayat onundur.'
    },
    {
      id: 'au_11',
      name: 'Recaizade Mahmut Ekrem',
      era: 'Tanzimat II. Dönem',
      eraGroup: 'Tanzimat',
      epithet: 'Üstat (Eski–Yeni Tartışması)',
      works: ['Araba Sevdası', 'Zemzeme', 'Talim-i Edebiyat', 'Çok Bilen Çok Yanılır'],
      osymTip: '"Kafiye göz içindir değil, kulak içindir" diyerek Servet-i Fünun’un doğuşunu hazırladı; "Araba Sevdası" ilk realist romandır.'
    },
    {
      id: 'au_12',
      name: 'Abdülhak Hamit Tarhan',
      era: 'Tanzimat II. Dönem',
      eraGroup: 'Tanzimat',
      epithet: 'Şair-i Azam',
      works: ['Makber', 'Sahra', 'Validem', 'Eşber'],
      osymTip: 'İlk pastoral şiir (Sahra) ve ilk uyaksız şiir (Validem) onundur; tiyatrolarını okunmak için yazmıştır.'
    },

    // ---- SERVET-İ FÜNUN & FECR-İ ATİ (6) ----
    {
      id: 'au_13',
      name: 'Tevfik Fikret',
      era: 'Servet-i Fünun',
      eraGroup: 'Servet-i Fünun & Fecr-i Ati',
      epithet: 'Aruzu Türkçeye En İyi Uygulayan Şair',
      works: ['Rübab-ı Şikeste', 'Haluk’un Defteri', 'Şermin', 'Sis'],
      osymTip: 'Manzum hikâye ve müstezad/sone ustasıdır; hece ölçüsünü yalnızca çocuklar için yazdığı "Şermin"de kullanmıştır.'
    },
    {
      id: 'au_14',
      name: 'Cenap Şahabettin',
      era: 'Servet-i Fünun',
      eraGroup: 'Servet-i Fünun & Fecr-i Ati',
      epithet: 'Sembolizm ve Parnasizmin Öncüsü',
      works: ['Elhan-ı Şita', 'Tamat', 'Hac Yolunda', 'Avrupa Mektupları'],
      osymTip: '"Saat-i semen-fam" gibi yeni tamlamalar kurdu; kar yağışını musikiyle anlattığı "Elhan-ı Şita" en ünlü şiiridir.'
    },
    {
      id: 'au_15',
      name: 'Halit Ziya Uşaklıgil',
      era: 'Servet-i Fünun',
      eraGroup: 'Servet-i Fünun & Fecr-i Ati',
      epithet: 'Modern Türk Romanının Babası',
      works: ['Mai ve Siyah', 'Aşk-ı Memnu', 'Kırık Hayatlar', 'Kırk Yıl'],
      osymTip: 'Batılı anlamda ilk olgun romanları yazdı; "Mezardan Sesler" mensur şiir, "Kırk Yıl" ise en önemli anı kitabıdır.'
    },
    {
      id: 'au_16',
      name: 'Mehmet Rauf',
      era: 'Servet-i Fünun',
      eraGroup: 'Servet-i Fünun & Fecr-i Ati',
      epithet: 'İlk Psikolojik Romanın Yazarı',
      works: ['Eylül', 'Siyah İnciler', 'Genç Kız Kalbi', 'Ferda-yı Garam'],
      osymTip: 'Halit Ziya’dan sonra topluluğun en güçlü romancısıdır; "Siyah İnciler" mensur şiir türünün önemli örneğidir.'
    },
    {
      id: 'au_17',
      name: 'Hüseyin Rahmi Gürpınar',
      era: 'Servet-i Fünun (Bağımsız)',
      eraGroup: 'Servet-i Fünun & Fecr-i Ati',
      epithet: 'Sokağı Edebiyata Taşıyan Yazar',
      works: ['Şıpsevdi', 'Şık', 'Mürebbiye', 'Gulyabani'],
      osymTip: 'Natüralizmin öncüsüdür; Ahmet Mithat çizgisinde "toplum için sanat" anlayışıyla İstanbul mahallelerini mizahla anlatır.'
    },
    {
      id: 'au_18',
      name: 'Ahmet Haşim',
      era: 'Fecr-i Ati',
      eraGroup: 'Servet-i Fünun & Fecr-i Ati',
      epithet: 'Akşam ve Musiki Şairi',
      works: ['Piyale', 'Göl Saatleri', 'Bize Göre', 'Gurabahane-i Laklakan'],
      osymTip: '"Şiirde anlam aramak, bülbülü eti için öldürmeye benzer." Bütün şiirlerini aruzla ve saf şiir anlayışıyla yazdı.'
    },

    // ---- MİLLÎ EDEBİYAT (7) ----
    {
      id: 'au_19',
      name: 'Ömer Seyfettin',
      era: 'Millî Edebiyat',
      eraGroup: 'Millî Edebiyat',
      epithet: 'Olay Hikâyeciliğinin Ustası',
      works: ['Kaşağı', 'Yüksek Ökçeler', 'Bomba', 'Başını Vermeyen Şehit'],
      osymTip: '"Yeni Lisan" makalesiyle sade Türkçenin manifestosunu yazdı; Maupassant tarzı (olay/durum dışı) hikâyenin öncüsüdür.'
    },
    {
      id: 'au_20',
      name: 'Ziya Gökalp',
      era: 'Millî Edebiyat',
      eraGroup: 'Millî Edebiyat',
      epithet: 'Türkçülüğün Sistemleştiricisi',
      works: ['Türkçülüğün Esasları', 'Kızıl Elma', 'Yeni Hayat', 'Altın Işık'],
      osymTip: 'Türkleşmek, İslamlaşmak, Muasırlaşmak düşüncesini sistemleştirdi; şiirlerini öğretici amaçla hece ölçüsüyle yazdı.'
    },
    {
      id: 'au_21',
      name: 'Mehmet Akif Ersoy',
      era: 'Millî Edebiyat (Bağımsız)',
      eraGroup: 'Millî Edebiyat',
      epithet: 'İstiklal Şairi',
      works: ['Safahat', 'Süleymaniye Kürsüsünde', 'Asım', 'Gölgeler'],
      osymTip: 'İstiklal Marşı’nı "Safahat"a almamıştır; aruzu Türkçeye kusursuz uygulayıp manzum hikâye ve toplumcu realizmi birleştirir.'
    },
    {
      id: 'au_22',
      name: 'Yahya Kemal Beyatlı',
      era: 'Millî Edebiyat (Bağımsız)',
      eraGroup: 'Millî Edebiyat',
      epithet: 'İstanbul ve Neoklasisizm Şairi',
      works: ['Kendi Gök Kubbemiz', 'Eski Şiirin Rüzgârıyla', 'Aziz İstanbul', 'Eğil Dağlar'],
      osymTip: '"Ok" şiiri dışındaki bütün şiirlerini aruzla yazmıştır; "Türkçe ağzımda annemin sütüdür" diyerek saf şiiri savundu.'
    },
    {
      id: 'au_23',
      name: 'Yakup Kadri Karaosmanoğlu',
      era: 'Millî Edebiyat',
      eraGroup: 'Millî Edebiyat',
      epithet: 'Nehir Romanların ve Aydın–Köylü Çatışmasının Ustası',
      works: ['Kiralık Konak', 'Yaban', 'Sodom ve Gomore', 'Nur Baba'],
      osymTip: 'Tanzimat’tan Cumhuriyet’e Türk toplumunun geçirdiği bütün dönüşümleri birbirini tamamlayan tezli romanlarla işlemiştir.'
    },
    {
      id: 'au_24',
      name: 'Halide Edib Adıvar',
      era: 'Millî Edebiyat',
      eraGroup: 'Millî Edebiyat',
      epithet: 'Kurtuluş Savaşı’nın Kadın Romancısı',
      works: ['Ateşten Gömlek', 'Sinekli Bakkal', 'Vurun Kahpeye', 'Türk’ün Ateşle İmtihanı'],
      osymTip: 'İlk döneminde kadın psikolojisi, sonrasında Millî Mücadele ve toplumsal sentez üzerine odaklanır; dili yer yer savruktur.'
    },
    {
      id: 'au_25',
      name: 'Reşat Nuri Güntekin',
      era: 'Millî Edebiyat',
      eraGroup: 'Millî Edebiyat',
      epithet: 'Anadolu’yu Gezen Müfettiş Yazar',
      works: ['Çalıkuşu', 'Yaprak Dökümü', 'Yeşil Gece', 'Anadolu Notları'],
      osymTip: 'Eğitim müfettişliği sırasında Anadolu’yu bizzat gözlemledi; sıcak, akıcı ve iyimser diliyle geniş kitlelere ulaştı.'
    },

    // ---- CUMHURİYET (11) ----
    {
      id: 'au_26',
      name: 'Peyami Safa',
      era: 'Cumhuriyet · Bireyin İç Dünyası',
      eraGroup: 'Cumhuriyet',
      epithet: 'Doğu–Batı ve Ruh Çözümlemelerinin Ustası',
      works: ['Dokuzuncu Hariciye Koğuşu', 'Fatih-Harbiye', 'Yalnızız', 'Matmazel Noraliya’nın Koltuğu'],
      osymTip: '"Server Bedi" takma adıyla Cingöz Recai polisiye serisini yazdı; psikolojik tahlil ve madde–mana çatışmasında zirvedir.'
    },
    {
      id: 'au_27',
      name: 'Ahmet Hamdi Tanpınar',
      era: 'Cumhuriyet · Saf Şiir & İç Dünya',
      eraGroup: 'Cumhuriyet',
      epithet: 'Zaman, Rüya ve İstanbul Şairi',
      works: ['Huzur', 'Saatleri Ayarlama Enstitüsü', 'Beş Şehir', 'Bursa’da Zaman'],
      osymTip: 'Şiirinde zaman, rüya ve bilinçaltı; romanlarında kültürel sentez ve ince ironi hâkimdir. Beş Şehir başyapıt denemesidir.'
    },
    {
      id: 'au_28',
      name: 'Orhan Veli Kanık',
      era: 'Cumhuriyet · Garip (I. Yeni)',
      eraGroup: 'Cumhuriyet',
      epithet: 'Garip Akımının Kurucusu',
      works: ['Garip', 'Vazgeçemediğim', 'Destan Gibi', 'Yenisi'],
      osymTip: 'Ölçü, uyak ve şairaneliğe baş kaldırdı; "sokağı ve sıradan insanı" (Süleyman Efendi) nükteyle şiire taşıdı.'
    },
    {
      id: 'au_29',
      name: 'Necip Fazıl Kısakürek',
      era: 'Cumhuriyet · Saf Şiir / Mistisizm',
      eraGroup: 'Cumhuriyet',
      epithet: 'Kaldırımlar Şairi',
      works: ['Çile', 'Kaldırımlar', 'Bir Adam Yaratmak', 'Ben ve Ötesi'],
      osymTip: 'Şiirlerinde korku, yalnızlık, metafizik ürperti ve mistisizm ağır basar; "Bir Adam Yaratmak" otobiyografik izler taşır.'
    },
    {
      id: 'au_30',
      name: 'Fazıl Hüsnü Dağlarca',
      era: 'Cumhuriyet · Bağımsız',
      eraGroup: 'Cumhuriyet',
      epithet: 'Destan Şairi / Türkçe Ses Bayrağım',
      works: ['Çocuk ve Allah', 'Üç Şehitler Destanı', 'Havaya Çizilen Dünya', 'Çakır’ın Destanı'],
      osymTip: '"Türkçem benim ses bayrağımdır" sözüyle tanınır; hiçbir edebî topluluğa katılmadan epik ve lirik şiir üretti.'
    },
    {
      id: 'au_31',
      name: 'Nazım Hikmet',
      era: 'Cumhuriyet · Toplumcu Gerçekçi',
      eraGroup: 'Cumhuriyet',
      epithet: 'Serbest Nazmın Öncüsü',
      works: ['Memleketimden İnsan Manzaraları', 'Kuvâyi Milliye Destanı', '835 Satır', 'Şeyh Bedreddin Destanı'],
      osymTip: 'Mayakovski ve fütürizmden etkilenerek basamaklı serbest nazmı Türk şiirine getirdi; toplumsal duyarlılıkla lirizmi birleştirdi.'
    },
    {
      id: 'au_32',
      name: 'Sabahattin Ali',
      era: 'Cumhuriyet · Toplumcu Gerçekçi',
      eraGroup: 'Cumhuriyet',
      epithet: 'Kasaba ve Anadolu Gerçekliğinin Güçlü Kalemi',
      works: ['Kuyucaklı Yusuf', 'Kürk Mantolu Madonna', 'İçimizdeki Şeytan', 'Değirmen'],
      osymTip: 'Klasik olay hikâyeciliğinin en başarılı temsilcilerindendir; şiirlerinin pek çoğu (Aldırma Gönül, Leylim Ley) bestelenmiştir.'
    },
    {
      id: 'au_33',
      name: 'Yaşar Kemal',
      era: 'Cumhuriyet · Toplumcu Gerçekçi',
      eraGroup: 'Cumhuriyet',
      epithet: 'Çukurova’nın Efsane Anlatıcısı',
      works: ['İnce Memed', 'Yer Demir Gök Bakır', 'Teneke', 'Ağrı Dağı Efsanesi'],
      osymTip: 'Şiirsel anlatım, destan ve folklor öğeleriyle Çukurova’yı ve Toros insanını dünya edebiyatına taşıdı.'
    },
    {
      id: 'au_34',
      name: 'Orhan Kemal',
      era: 'Cumhuriyet · Toplumcu Gerçekçi',
      eraGroup: 'Cumhuriyet',
      epithet: 'İşçi, Çırak ve Gecekondu Yazarı',
      works: ['Bereketli Topraklar Üzerinde', 'Hanımın Çiftliği', 'Baba Evi', 'Murtaza'],
      osymTip: 'Diyalog ustalığıyla öne çıkar; hızlı olay akışlı eserlerinde küçük insanın, işçilerin ve çocukların ekmek kavgasını anlatır.'
    },
    {
      id: 'au_35',
      name: 'Oğuz Atay',
      era: 'Cumhuriyet · Postmodernizm',
      eraGroup: 'Cumhuriyet',
      epithet: 'Postmodern Romanın Öncüsü',
      works: ['Tutunamayanlar', 'Tehlikeli Oyunlar', 'Bir Bilim Adamının Romanı', 'Korkuyu Beklerken'],
      osymTip: 'İroni, parodi, bilinç akışı ve iç konuşmayı ustaca harmanladı; "Bir Bilim Adamının Romanı" hocası Mustafa İnan’ın biyografisidir.'
    },
    {
      id: 'au_36',
      name: 'Yusuf Atılgan',
      era: 'Cumhuriyet · Modernizm',
      eraGroup: 'Cumhuriyet',
      epithet: 'Yalnızlık ve Yabancılaşma Ustası',
      works: ['Anayurt Oteli', 'Aylak Adam', 'Canistan', 'Bodur Minareden Öte'],
      osymTip: 'Modern kentte tutunamayan, içine kapanık bireyin psikolojisini (Bay C. ve Zebercet) bilinç akışı ve yalın bir dille verir.'
    }
  ];

  // =========================================================================
  // 2. STORAGE & HELPERS
  // =========================================================================

  function defaultState() {
    return {
      version: 1,
      novelsRead: {},
      authorsStudied: {},
      heroQuiz: {
        totalAnswered: 0,
        totalCorrect: 0,
        bestStreak: 0,
        updatedAt: 0
      },
      updatedAt: 0
    };
  }

  function loadState() {
    try {
      if (typeof localStorage === 'undefined') return defaultState();
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaultState();
      const hq = parsed.heroQuiz && typeof parsed.heroQuiz === 'object' ? parsed.heroQuiz : {};
      return {
        version: 1,
        novelsRead: parsed.novelsRead && typeof parsed.novelsRead === 'object' ? parsed.novelsRead : {},
        authorsStudied: parsed.authorsStudied && typeof parsed.authorsStudied === 'object' ? parsed.authorsStudied : {},
        heroQuiz: {
          totalAnswered: Number(hq.totalAnswered) || 0,
          totalCorrect: Number(hq.totalCorrect) || 0,
          bestStreak: Number(hq.bestStreak) || 0,
          updatedAt: Number(hq.updatedAt) || 0
        },
        updatedAt: Number(parsed.updatedAt) || 0
      };
    } catch (e) {
      return defaultState();
    }
  }

  function saveState(st) {
    try {
      if (typeof localStorage === 'undefined') return;
      st.updatedAt = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (e) {}
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function trLower(str) {
    return String(str == null ? '' : str).toLocaleLowerCase('tr-TR');
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function isMarkedDone(map, id) {
    const entry = map && map[id];
    if (!entry) return false;
    if (entry === true) return true;
    if (typeof entry === 'object') return entry.done === true || entry.status === 'done' || entry.status === 'read';
    return false;
  }

  // =========================================================================
  // 3. PUBLIC PROGRESS / STATS / MUTATION API
  // =========================================================================

  function getProgress() {
    return loadState();
  }

  function getStats() {
    const st = loadState();
    const novelsTotal = NOVELS_DECK.length;
    const authorsTotal = AUTHORS_DECK.length;
    let novelsRead = 0;
    let authorsStudied = 0;

    NOVELS_DECK.forEach((n) => {
      if (isMarkedDone(st.novelsRead, n.id)) novelsRead++;
    });
    AUTHORS_DECK.forEach((a) => {
      if (isMarkedDone(st.authorsStudied, a.id)) authorsStudied++;
    });

    const pct = (n, d) => (d > 0 ? Math.round((n / d) * 100) : 0);
    return {
      novels: {
        total: novelsTotal,
        read: novelsRead,
        percent: pct(novelsRead, novelsTotal)
      },
      authors: {
        total: authorsTotal,
        studied: authorsStudied,
        percent: pct(authorsStudied, authorsTotal)
      },
      heroQuiz: {
        totalAnswered: st.heroQuiz.totalAnswered,
        totalCorrect: st.heroQuiz.totalCorrect,
        bestStreak: st.heroQuiz.bestStreak,
        accuracy: pct(st.heroQuiz.totalCorrect, st.heroQuiz.totalAnswered)
      },
      totalItems: novelsTotal + authorsTotal,
      totalDone: novelsRead + authorsStudied,
      overallPercent: pct(novelsRead + authorsStudied, novelsTotal + authorsTotal)
    };
  }

  function toggleNovelRead(id, forceValue) {
    if (!NOVELS_DECK.some((n) => n.id === id)) return false;
    const st = loadState();
    const next = typeof forceValue === 'boolean' ? forceValue : !isMarkedDone(st.novelsRead, id);
    st.novelsRead[id] = { done: next, updatedAt: Date.now() };
    saveState(st);
    render();
    return next;
  }

  function toggleAuthorStudied(id, forceValue) {
    if (!AUTHORS_DECK.some((a) => a.id === id)) return false;
    const st = loadState();
    const next = typeof forceValue === 'boolean' ? forceValue : !isMarkedDone(st.authorsStudied, id);
    st.authorsStudied[id] = { done: next, updatedAt: Date.now() };
    saveState(st);
    render();
    return next;
  }

  // Precompute hero occurrence map so hero quiz questions are unambiguous
  function buildUniqueHeroPool() {
    const counts = Object.create(null);
    NOVELS_DECK.forEach((n) => {
      n.heroes.forEach((h) => {
        const key = trLower(h).trim();
        counts[key] = (counts[key] || 0) + 1;
      });
    });
    const pool = [];
    NOVELS_DECK.forEach((n) => {
      n.heroes.forEach((h) => {
        const key = trLower(h).trim();
        if (counts[key] === 1) {
          pool.push({ novel: n, hero: h, heroKey: key });
        }
      });
    });
    return pool;
  }

  const UNIQUE_HERO_POOL = buildUniqueHeroPool();

  function generateHeroQuestion(excludeKey) {
    const pool = UNIQUE_HERO_POOL.length > 0 ? UNIQUE_HERO_POOL : NOVELS_DECK.map((n) => ({
      novel: n,
      hero: n.heroes[0],
      heroKey: trLower(n.heroes[0]).trim()
    }));

    const candidates = excludeKey && pool.length > 1
      ? pool.filter((item) => `${item.novel.id}::${item.heroKey}` !== excludeKey)
      : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    const target = chosen.novel;

    // Prefer distractors from same era first (richer ÖSYM-style challenge), ensuring hero isn't in distractor
    const otherNovels = NOVELS_DECK.filter(
      (n) => n.id !== target.id && !n.heroes.some((h) => trLower(h).trim() === chosen.heroKey)
    );
    const sameEra = shuffle(otherNovels.filter((n) => n.era === target.era));
    const diffEra = shuffle(otherNovels.filter((n) => n.era !== target.era));
    const distractors = sameEra.concat(diffEra).slice(0, 3);

    const optionObjects = shuffle([target].concat(distractors));
    const answerIndex = optionObjects.findIndex((o) => o.id === target.id);

    return {
      key: `${target.id}::${chosen.heroKey}`,
      hero: chosen.hero,
      novelId: target.id,
      title: target.title,
      author: target.author,
      era: target.era,
      genre: target.genre,
      osymKey: target.osymKey,
      options: optionObjects.map((o) => o.title),
      optionMeta: optionObjects.map((o) => ({ id: o.id, title: o.title, author: o.author, era: o.era })),
      answer: answerIndex
    };
  }

  // =========================================================================
  // 4. OVERLAY SESSION STATE
  // =========================================================================

  let session = {
    mode: null,          // null | 'novels' | 'authors'
    novelSubView: 'list', // 'list' | 'quiz'
    novelEra: 'Tümü',
    novelQuery: '',
    novelOnlyUnread: false,
    authorEra: 'Tümü',
    authorQuery: '',
    authorOnlyUnstudied: false,
    quiz: {
      current: null,
      lastKey: '',
      answered: false,
      selectedOpt: -1,
      roundCorrect: 0,
      roundWrong: 0,
      streak: 0
    }
  };

  let prevBodyOverflow = '';

  function ensureOverlay() {
    if (typeof document === 'undefined') return null;
    let ov = document.getElementById(OVERLAY_ID);
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = OVERLAY_ID;
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.className = 'fixed inset-0 z-[76] hidden flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 overflow-y-auto overflow-x-hidden';
    document.body.appendChild(ov);
    return ov;
  }

  function showOverlay() {
    if (typeof document === 'undefined') return;
    const ov = ensureOverlay();
    if (!ov) return;
    if (ov.classList.contains('hidden')) {
      prevBodyOverflow = document.body.style.overflow || '';
    }
    ov.classList.remove('hidden');
    ov.classList.add('flex');
    document.body.style.overflow = 'hidden';
    renderOverlay();
    ov.scrollTop = 0;
  }

  function closeOverlay() {
    if (typeof document === 'undefined') return;
    const ov = document.getElementById(OVERLAY_ID);
    if (ov) {
      ov.classList.add('hidden');
      ov.classList.remove('flex');
    }
    session.mode = null;
    document.body.style.overflow = prevBodyOverflow || '';
    render();
  }

  function nextHeroQuestion() {
    const q = generateHeroQuestion(session.quiz.lastKey);
    session.quiz.current = q;
    session.quiz.lastKey = q.key;
    session.quiz.answered = false;
    session.quiz.selectedOpt = -1;
  }

  function openMode(mode, opts) {
    if (mode !== 'novels' && mode !== 'authors') return;
    const options = opts || {};
    session.mode = mode;
    if (mode === 'novels') {
      session.novelSubView = options.subView === 'quiz' ? 'quiz' : 'list';
      if (typeof options.era === 'string') session.novelEra = options.era;
      if (session.novelSubView === 'quiz' && !session.quiz.current) {
        nextHeroQuestion();
      }
    } else if (mode === 'authors') {
      if (typeof options.era === 'string') session.authorEra = options.era;
    }
    showOverlay();
  }

  function openNovels(opts) {
    openMode('novels', Object.assign({ subView: 'list' }, opts || {}));
  }

  function openHeroQuiz() {
    session.mode = 'novels';
    session.novelSubView = 'quiz';
    nextHeroQuestion();
    showOverlay();
  }

  function openAuthors(opts) {
    openMode('authors', opts || {});
  }

  // =========================================================================
  // 5. FILTERING HELPERS
  // =========================================================================

  const NOVEL_ERAS = ['Tümü', 'Tanzimat', 'Servet-i Fünun', 'Millî Edebiyat', 'Cumhuriyet'];
  const AUTHOR_ERAS = ['Tümü', 'Halk & Divan', 'Tanzimat', 'Servet-i Fünun & Fecr-i Ati', 'Millî Edebiyat', 'Cumhuriyet'];

  function getFilteredNovels(st) {
    const q = trLower(session.novelQuery).trim();
    return NOVELS_DECK.filter((n) => {
      if (session.novelEra !== 'Tümü' && n.era !== session.novelEra) return false;
      if (session.novelOnlyUnread && isMarkedDone(st.novelsRead, n.id)) return false;
      if (!q) return true;
      const hay = trLower([
        n.title,
        n.author,
        n.era,
        n.genre,
        n.osymKey,
        n.heroes.join(' ')
      ].join(' '));
      return hay.includes(q);
    });
  }

  function getFilteredAuthors(st) {
    const q = trLower(session.authorQuery).trim();
    return AUTHORS_DECK.filter((a) => {
      if (session.authorEra !== 'Tümü' && a.eraGroup !== session.authorEra) return false;
      if (session.authorOnlyUnstudied && isMarkedDone(st.authorsStudied, a.id)) return false;
      if (!q) return true;
      const hay = trLower([
        a.name,
        a.era,
        a.eraGroup,
        a.epithet,
        a.osymTip,
        a.works.join(' ')
      ].join(' '));
      return hay.includes(q);
    });
  }

  // =========================================================================
  // 6. FULL-SCREEN OVERLAY RENDERERS
  // =========================================================================

  function renderTopBar(title, subtitle, rightBadge) {
    return `
      <header class="sticky top-0 z-20 border-b border-slate-200/90 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div class="mx-auto flex min-h-[66px] w-full max-w-4xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div class="flex min-w-0 items-center gap-3">
            <button type="button" id="epCloseBtn" class="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-[15px] font-bold text-slate-800 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 transition">
              ← Kapat
            </button>
            <div class="min-w-0">
              <h2 class="truncate text-[16px] sm:text-lg font-extrabold text-slate-900 dark:text-white">${title}</h2>
              <p class="truncate text-xs sm:text-sm text-slate-500 dark:text-slate-400">${subtitle}</p>
            </div>
          </div>
          <span id="epTopBadge" class="shrink-0 rounded-full bg-rose-50 px-3 py-1 text-xs sm:text-sm font-extrabold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">${rightBadge}</span>
        </div>
      </header>
    `;
  }

  function eraBadgeClass(era) {
    if (era === 'Tanzimat') return 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-900/60';
    if (era === 'Servet-i Fünun' || era === 'Servet-i Fünun & Fecr-i Ati') return 'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-900/60';
    if (era === 'Millî Edebiyat') return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900/60';
    if (era === 'Halk & Divan') return 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-900/60';
    return 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-900/60';
  }

  function renderNovelsCardsHtml(st) {
    const items = getFilteredNovels(st);
    if (items.length === 0) {
      return `
        <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900 space-y-2">
          <div class="text-3xl">🔍</div>
          <p class="text-[16px] font-extrabold text-slate-900 dark:text-white">Sonuç bulunamadı</p>
          <p class="text-[15px] text-slate-500 dark:text-slate-400">Farklı bir eser, yazar veya kahraman adı dene ya da dönem filtresini temizle.</p>
        </div>
      `;
    }

    return items.map((n) => {
      const done = isMarkedDone(st.novelsRead, n.id);
      const genreCls = n.genre === 'Tiyatro'
        ? 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-950/60 dark:text-fuchsia-300'
        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
      return `
        <article class="rounded-2xl border p-4 sm:p-5 shadow-sm transition space-y-3.5 min-w-0 ${done ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-800/80 dark:bg-emerald-950/15' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0 flex-1 space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${eraBadgeClass(n.era)}">${escapeHtml(n.era)}</span>
                <span class="rounded-full px-2.5 py-0.5 text-xs font-bold ${genreCls}">${n.genre === 'Tiyatro' ? '🎭 Tiyatro' : '📖 Roman'}</span>
              </div>
              <h3 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(n.title)}</h3>
              <p class="text-[15px] font-semibold text-slate-600 dark:text-slate-300">✍️ ${escapeHtml(n.author)}</p>
            </div>
            <button type="button" data-ep-toggle-novel="${n.id}" class="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-[15px] font-extrabold transition ${done ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'}">
              ${done ? '✅ Okudum' : '☐ Okudum'}
            </button>
          </div>

          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 mr-1">Başkahramanlar:</span>
            ${n.heroes.map((h) => `<span class="rounded-lg bg-indigo-50 px-2.5 py-1 text-sm font-bold text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200">${escapeHtml(h)}</span>`).join('')}
          </div>

          <div class="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
            <div class="text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">3 Cümlede Olay</div>
            <p class="text-[15px] sm:text-base leading-relaxed text-slate-800 dark:text-slate-100 break-words">${escapeHtml(n.summary)}</p>
          </div>

          <div class="flex flex-wrap items-center gap-2 rounded-xl border border-amber-200/90 bg-amber-50/80 px-3.5 py-2.5 dark:border-amber-900/60 dark:bg-amber-950/30">
            <span class="text-xs sm:text-sm font-extrabold text-amber-900 dark:text-amber-300">🔑 ÖSYM Anahtarı:</span>
            <span class="text-[15px] font-semibold text-amber-950 dark:text-amber-100 break-words">${escapeHtml(n.osymKey)}</span>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderHeroQuizHtml(stats) {
    if (!session.quiz.current) nextHeroQuestion();
    const q = session.quiz.current;
    const letters = ['A', 'B', 'C', 'D'];
    const optionsHtml = q.options.map((title, i) => {
      const meta = q.optionMeta[i];
      let cls = 'border-slate-200 bg-white text-slate-900 hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-indigo-500 dark:hover:bg-slate-800';
      if (session.quiz.answered) {
        if (i === q.answer) {
          cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-400 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100';
        } else if (i === session.quiz.selectedOpt && i !== q.answer) {
          cls = 'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/60 dark:text-rose-100';
        } else {
          cls = 'border-slate-200 bg-slate-50 text-slate-500 opacity-75 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400';
        }
      }
      return `
        <button type="button" data-ep-quiz-opt="${i}" ${session.quiz.answered ? 'disabled' : ''} class="flex min-h-[54px] w-full items-center gap-3 rounded-xl border p-3.5 text-left text-[15px] sm:text-base font-bold transition ${cls}">
          <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-200">${letters[i]}</span>
          <div class="min-w-0">
            <div class="break-words">${escapeHtml(title)}</div>
            ${session.quiz.answered ? `<div class="text-xs font-semibold opacity-80">${escapeHtml(meta.author)} · ${escapeHtml(meta.era)}</div>` : ''}
          </div>
        </button>
      `;
    }).join('');

    const isCorrect = session.quiz.selectedOpt === q.answer;
    const feedbackHtml = session.quiz.answered ? `
      <div class="rounded-2xl border p-4 sm:p-5 space-y-3 ${isCorrect ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100' : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100'}">
        <p class="text-[16px] font-extrabold">${isCorrect ? '✅ Harika! Kahramanı doğru yakaladın.' : `❌ Yanlış — Doğru eser: ${escapeHtml(q.title)}`}</p>
        <div class="rounded-xl bg-white/90 p-3.5 text-slate-900 dark:bg-slate-900/80 dark:text-slate-100 space-y-1">
          <div class="text-[15px] font-bold">📖 ${escapeHtml(q.title)} — ${escapeHtml(q.author)} (${escapeHtml(q.era)} · ${escapeHtml(q.genre)})</div>
          <div class="text-[15px] text-amber-800 dark:text-amber-300 font-semibold">🔑 ${escapeHtml(q.osymKey)}</div>
        </div>
        <div class="flex flex-wrap gap-2.5 pt-1">
          <button type="button" id="epQuizNextBtn" class="min-h-[48px] flex-1 sm:flex-none rounded-xl bg-indigo-600 px-6 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:bg-indigo-700 transition">
            Sonraki Kahraman →
          </button>
          <button type="button" id="epQuizBackListBtn" class="min-h-[48px] rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-[15px] font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 transition">
            📖 Özetlere Dön
          </button>
        </div>
      </div>
    ` : '';

    return `
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div class="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <div class="text-xs font-bold text-emerald-700 dark:text-emerald-300">Bu Tur Doğru</div>
          <div class="mt-0.5 text-xl font-extrabold text-emerald-700 dark:text-emerald-300">${session.quiz.roundCorrect}</div>
        </div>
        <div class="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-center dark:border-rose-900/60 dark:bg-rose-950/30">
          <div class="text-xs font-bold text-rose-700 dark:text-rose-300">Bu Tur Yanlış</div>
          <div class="mt-0.5 text-xl font-extrabold text-rose-700 dark:text-rose-300">${session.quiz.roundWrong}</div>
        </div>
        <div class="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-center dark:border-amber-900/60 dark:bg-amber-950/30">
          <div class="text-xs font-bold text-amber-800 dark:text-amber-300">Seri / Rekor</div>
          <div class="mt-0.5 text-xl font-extrabold text-amber-800 dark:text-amber-300">${session.quiz.streak} / ${stats.heroQuiz.bestStreak}</div>
        </div>
        <div class="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-center dark:border-indigo-900/60 dark:bg-indigo-950/30">
          <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300">Toplam Başarı</div>
          <div class="mt-0.5 text-xl font-extrabold text-indigo-700 dark:text-indigo-300">%${stats.heroQuiz.accuracy} (${stats.heroQuiz.totalAnswered})</div>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div class="text-center rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50 to-violet-50 p-6 dark:border-indigo-900/60 dark:from-indigo-950/40 dark:to-violet-950/30">
          <div class="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">🕵️ Bu Kahraman Hangi Eserde?</div>
          <div class="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(q.hero)}</div>
          <p class="mt-2 text-[15px] text-slate-600 dark:text-slate-300">Aşağıdaki 4 eserden doğru olanı seç.</p>
        </div>

        <div class="space-y-2.5">
          ${optionsHtml}
        </div>

        ${feedbackHtml}
      </div>
    `;
  }

  function renderAuthorsCardsHtml(st) {
    const items = getFilteredAuthors(st);
    if (items.length === 0) {
      return `
        <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900 space-y-2">
          <div class="text-3xl">🔍</div>
          <p class="text-[16px] font-extrabold text-slate-900 dark:text-white">Yazar bulunamadı</p>
          <p class="text-[15px] text-slate-500 dark:text-slate-400">Farklı bir isim, lakap veya eser adı yaz ya da filtreyi değiştir.</p>
        </div>
      `;
    }

    return items.map((a) => {
      const done = isMarkedDone(st.authorsStudied, a.id);
      return `
        <article class="rounded-2xl border p-4 sm:p-5 shadow-sm transition space-y-3.5 min-w-0 ${done ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-800/80 dark:bg-emerald-950/15' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0 flex-1 space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${eraBadgeClass(a.eraGroup)}">${escapeHtml(a.era)}</span>
              </div>
              <h3 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(a.name)}</h3>
              <p class="text-[15px] font-bold text-indigo-700 dark:text-indigo-300 break-words">🏷️ ${escapeHtml(a.epithet)}</p>
            </div>
            <button type="button" data-ep-toggle-author="${a.id}" class="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-[15px] font-extrabold transition ${done ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'}">
              ${done ? '✅ Çalıştım' : '☐ Çalıştım'}
            </button>
          </div>

          <div class="space-y-1.5">
            <div class="text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">En Kritik 4 Eseri</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${a.works.map((w) => `<div class="rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-[15px] font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 break-words">📘 ${escapeHtml(w)}</div>`).join('')}
            </div>
          </div>

          <div class="rounded-xl border border-amber-200/90 bg-amber-50/80 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/30">
            <div class="text-xs sm:text-sm font-extrabold text-amber-900 dark:text-amber-300">🎯 ÖSYM’nin Ayırt Edici İpucu</div>
            <p class="mt-1 text-[15px] leading-relaxed text-amber-950 dark:text-amber-100 break-words">${escapeHtml(a.osymTip)}</p>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderOverlay() {
    const ov = ensureOverlay();
    if (!ov || !session.mode) return;
    const st = loadState();
    const stats = getStats();

    if (session.mode === 'novels') {
      const isQuiz = session.novelSubView === 'quiz';
      const filteredCount = getFilteredNovels(st).length;
      const topControls = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button type="button" id="epSwitchListBtn" class="min-h-[48px] rounded-xl border px-4 py-2.5 text-[15px] sm:text-base font-extrabold transition ${!isQuiz ? 'border-rose-600 bg-rose-600 text-white shadow-sm' : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800'}">
            📖 45 Özet &amp; Kahramanlar (${stats.novels.read}/${stats.novels.total})
          </button>
          <button type="button" id="epSwitchQuizBtn" class="min-h-[48px] rounded-xl border px-4 py-2.5 text-[15px] sm:text-base font-extrabold transition ${isQuiz ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm' : 'border-indigo-300 bg-indigo-50 text-indigo-900 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200 dark:hover:bg-indigo-950/80'}">
            🕵️ Bu Kahraman Hangi Eserde?
          </button>
        </div>
      `;

      const bodyContent = isQuiz
        ? renderHeroQuizHtml(stats)
        : `
          <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div class="flex flex-wrap gap-2">
              ${NOVEL_ERAS.map((era) => {
                const active = session.novelEra === era;
                const cls = active
                  ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700';
                return `<button type="button" data-ep-novel-era="${escapeHtml(era)}" class="min-h-[44px] rounded-xl border px-3.5 py-2 text-[15px] font-bold transition ${cls}">${escapeHtml(era)}</button>`;
              }).join('')}
            </div>
            <div class="flex flex-col sm:flex-row gap-2.5">
              <input type="search" id="epNovelSearchInput" value="${escapeHtml(session.novelQuery)}" placeholder="Eser, yazar veya kahraman ara (örn. Bihruz, Tutunamayanlar)..." class="min-h-[46px] flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-[15px] text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900" />
              <button type="button" id="epNovelUnreadBtn" class="min-h-[46px] shrink-0 rounded-xl border px-4 py-2 text-[15px] font-bold transition ${session.novelOnlyUnread ? 'border-amber-500 bg-amber-500 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'}">
                ${session.novelOnlyUnread ? '👁️ Sadece Okunmayanlar' : 'Tümünü Göster'}
              </button>
            </div>
            <div class="flex items-center justify-between text-sm font-semibold text-slate-500 dark:text-slate-400">
              <span id="epNovelResultCount">${filteredCount} / ${stats.novels.total} eser gösteriliyor</span>
              <span>Okunan: <strong class="text-emerald-600 dark:text-emerald-400">${stats.novels.read}</strong> (%${stats.novels.percent})</span>
            </div>
          </div>
          <div id="epNovelsList" class="space-y-4">
            ${renderNovelsCardsHtml(st)}
          </div>
        `;

      ov.innerHTML = `
        ${renderTopBar('📖 45 Baba Roman & Tiyatro', `3 cümlede olay + kahramanlar · %${stats.novels.percent} okundu`, `${stats.novels.read} / ${stats.novels.total}`)}
        <main class="mx-auto w-full max-w-4xl flex-1 px-4 py-5 sm:px-6 sm:py-6 space-y-5 min-w-0">
          ${topControls}
          ${bodyContent}
        </main>
      `;
    } else {
      const filteredCount = getFilteredAuthors(st).length;
      ov.innerHTML = `
        ${renderTopBar('🧬 35+ Baba Yazar Kimlik Kartı', `Dönem, lakap, 4 kritik eser & ÖSYM ipucu · %${stats.authors.percent} çalışıldı`, `${stats.authors.studied} / ${stats.authors.total}`)}
        <main class="mx-auto w-full max-w-4xl flex-1 px-4 py-5 sm:px-6 sm:py-6 space-y-5 min-w-0">
          <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div class="flex flex-wrap gap-2">
              ${AUTHOR_ERAS.map((era) => {
                const active = session.authorEra === era;
                const cls = active
                  ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700';
                return `<button type="button" data-ep-author-era="${escapeHtml(era)}" class="min-h-[44px] rounded-xl border px-3.5 py-2 text-[15px] font-bold transition ${cls}">${escapeHtml(era)}</button>`;
              }).join('')}
            </div>
            <div class="flex flex-col sm:flex-row gap-2.5">
              <input type="search" id="epAuthorSearchInput" value="${escapeHtml(session.authorQuery)}" placeholder="Yazar, lakap, dönem veya eser ara (örn. Vatan Şairi, Safahat)..." class="min-h-[46px] flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-[15px] text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900" />
              <button type="button" id="epAuthorUnstudiedBtn" class="min-h-[46px] shrink-0 rounded-xl border px-4 py-2 text-[15px] font-bold transition ${session.authorOnlyUnstudied ? 'border-amber-500 bg-amber-500 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'}">
                ${session.authorOnlyUnstudied ? '👁️ Sadece Çalışılmayanlar' : 'Tümünü Göster'}
              </button>
            </div>
            <div class="flex items-center justify-between text-sm font-semibold text-slate-500 dark:text-slate-400">
              <span id="epAuthorResultCount">${filteredCount} / ${stats.authors.total} yazar gösteriliyor</span>
              <span>Çalışılan: <strong class="text-emerald-600 dark:text-emerald-400">${stats.authors.studied}</strong> (%${stats.authors.percent})</span>
            </div>
          </div>
          <div id="epAuthorsList" class="grid grid-cols-1 gap-4">
            ${renderAuthorsCardsHtml(st)}
          </div>
        </main>
      `;
    }

    bindOverlayEvents(ov);
  }

  function refreshNovelsListOnly() {
    const ov = document.getElementById(OVERLAY_ID);
    if (!ov) return;
    const st = loadState();
    const list = ov.querySelector('#epNovelsList');
    if (list) {
      list.innerHTML = renderNovelsCardsHtml(st);
      bindNovelToggleButtons(list);
    }
    const cnt = ov.querySelector('#epNovelResultCount');
    if (cnt) {
      cnt.textContent = `${getFilteredNovels(st).length} / ${NOVELS_DECK.length} eser gösteriliyor`;
    }
  }

  function refreshAuthorsListOnly() {
    const ov = document.getElementById(OVERLAY_ID);
    if (!ov) return;
    const st = loadState();
    const list = ov.querySelector('#epAuthorsList');
    if (list) {
      list.innerHTML = renderAuthorsCardsHtml(st);
      bindAuthorToggleButtons(list);
    }
    const cnt = ov.querySelector('#epAuthorResultCount');
    if (cnt) {
      cnt.textContent = `${getFilteredAuthors(st).length} / ${AUTHORS_DECK.length} yazar gösteriliyor`;
    }
  }

  function bindNovelToggleButtons(root) {
    root.querySelectorAll('[data-ep-toggle-novel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-ep-toggle-novel');
        toggleNovelRead(id);
        renderOverlay();
      });
    });
  }

  function bindAuthorToggleButtons(root) {
    root.querySelectorAll('[data-ep-toggle-author]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-ep-toggle-author');
        toggleAuthorStudied(id);
        renderOverlay();
      });
    });
  }

  function bindOverlayEvents(ov) {
    const closeBtn = ov.querySelector('#epCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeOverlay);

    const switchListBtn = ov.querySelector('#epSwitchListBtn');
    if (switchListBtn) {
      switchListBtn.addEventListener('click', () => {
        session.novelSubView = 'list';
        renderOverlay();
        ov.scrollTop = 0;
      });
    }

    const switchQuizBtn = ov.querySelector('#epSwitchQuizBtn');
    if (switchQuizBtn) {
      switchQuizBtn.addEventListener('click', () => {
        session.novelSubView = 'quiz';
        if (!session.quiz.current) nextHeroQuestion();
        renderOverlay();
        ov.scrollTop = 0;
      });
    }

    ov.querySelectorAll('[data-ep-novel-era]').forEach((btn) => {
      btn.addEventListener('click', () => {
        session.novelEra = btn.getAttribute('data-ep-novel-era') || 'Tümü';
        renderOverlay();
      });
    });

    const novelSearch = ov.querySelector('#epNovelSearchInput');
    if (novelSearch) {
      novelSearch.addEventListener('input', () => {
        session.novelQuery = novelSearch.value;
        refreshNovelsListOnly();
      });
    }

    const novelUnreadBtn = ov.querySelector('#epNovelUnreadBtn');
    if (novelUnreadBtn) {
      novelUnreadBtn.addEventListener('click', () => {
        session.novelOnlyUnread = !session.novelOnlyUnread;
        renderOverlay();
      });
    }

    ov.querySelectorAll('[data-ep-author-era]').forEach((btn) => {
      btn.addEventListener('click', () => {
        session.authorEra = btn.getAttribute('data-ep-author-era') || 'Tümü';
        renderOverlay();
      });
    });

    const authorSearch = ov.querySelector('#epAuthorSearchInput');
    if (authorSearch) {
      authorSearch.addEventListener('input', () => {
        session.authorQuery = authorSearch.value;
        refreshAuthorsListOnly();
      });
    }

    const authorUnstudiedBtn = ov.querySelector('#epAuthorUnstudiedBtn');
    if (authorUnstudiedBtn) {
      authorUnstudiedBtn.addEventListener('click', () => {
        session.authorOnlyUnstudied = !session.authorOnlyUnstudied;
        renderOverlay();
      });
    }

    ov.querySelectorAll('[data-ep-quiz-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (session.quiz.answered || !session.quiz.current) return;
        const idx = Number(btn.getAttribute('data-ep-quiz-opt'));
        session.quiz.answered = true;
        session.quiz.selectedOpt = idx;
        const isCorrect = idx === session.quiz.current.answer;

        const st = loadState();
        st.heroQuiz.totalAnswered += 1;
        if (isCorrect) {
          session.quiz.roundCorrect += 1;
          session.quiz.streak += 1;
          st.heroQuiz.totalCorrect += 1;
          if (session.quiz.streak > st.heroQuiz.bestStreak) {
            st.heroQuiz.bestStreak = session.quiz.streak;
          }
        } else {
          session.quiz.roundWrong += 1;
          session.quiz.streak = 0;
        }
        st.heroQuiz.updatedAt = Date.now();
        saveState(st);
        renderOverlay();
      });
    });

    const quizNextBtn = ov.querySelector('#epQuizNextBtn');
    if (quizNextBtn) {
      quizNextBtn.addEventListener('click', () => {
        nextHeroQuestion();
        renderOverlay();
        ov.scrollTop = 0;
      });
    }

    const quizBackListBtn = ov.querySelector('#epQuizBackListBtn');
    if (quizBackListBtn) {
      quizBackListBtn.addEventListener('click', () => {
        session.novelSubView = 'list';
        renderOverlay();
        ov.scrollTop = 0;
      });
    }

    bindNovelToggleButtons(ov);
    bindAuthorToggleButtons(ov);
  }

  // =========================================================================
  // 7. LAUNCHER SLOT RENDER (#v38EdebiyatProSlot)
  // =========================================================================

  function render() {
    if (typeof document === 'undefined') return;
    const slot = document.getElementById(SLOT_ID);
    if (!slot) return;
    const stats = getStats();

    slot.innerHTML = `
      <div class="mt-2 pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <h3 class="text-[16px] sm:text-lg font-extrabold text-slate-900 dark:text-white">📚 AYT Edebiyat Kampı · Bölüm 2</h3>
            <span class="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-extrabold text-rose-800 dark:bg-rose-950/70 dark:text-rose-300">Romanlar &amp; Yazarlar · 0 Token</span>
          </div>
          <span class="rounded-full bg-slate-100 px-3 py-1 text-xs sm:text-sm font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-200">${stats.totalDone} / ${stats.totalItems} (%${stats.overallPercent})</span>
        </div>

        <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
          <button type="button" data-ep-launch="novels" class="flex min-h-[116px] w-full flex-col justify-between rounded-2xl border border-rose-200/90 bg-rose-50/75 p-4 text-left hover:border-rose-400 hover:bg-rose-50 dark:border-rose-900/60 dark:bg-rose-950/30 dark:hover:border-rose-600 transition min-w-0">
            <div>
              <div class="flex items-start justify-between gap-2">
                <span class="text-[16px] font-extrabold text-rose-950 dark:text-rose-100 leading-snug">📖 45 Baba Roman &amp; Tiyatro Özeti + Kahraman Testi</span>
                <span class="shrink-0 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-extrabold text-rose-700 dark:bg-slate-900 dark:text-rose-300">%${stats.novels.percent}</span>
              </div>
              <p class="mt-1.5 text-[15px] text-rose-900/80 dark:text-rose-200/85">3 cümlede olay, başkahramanlar, ÖSYM anahtarı &amp; 4 şıklı kahraman testi</p>
            </div>
            <div class="mt-3 flex items-center justify-between text-xs sm:text-sm font-bold text-rose-700 dark:text-rose-300">
              <span>${stats.novels.read} / ${stats.novels.total} okundu</span>
              <span>Aç →</span>
            </div>
          </button>

          <button type="button" data-ep-launch="authors" class="flex min-h-[116px] w-full flex-col justify-between rounded-2xl border border-teal-200/90 bg-teal-50/75 p-4 text-left hover:border-teal-400 hover:bg-teal-50 dark:border-teal-900/60 dark:bg-teal-950/30 dark:hover:border-teal-600 transition min-w-0">
            <div>
              <div class="flex items-start justify-between gap-2">
                <span class="text-[16px] font-extrabold text-teal-950 dark:text-teal-100 leading-snug">🧬 35 Baba Yazar Kimlik Kartı</span>
                <span class="shrink-0 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-extrabold text-teal-700 dark:bg-slate-900 dark:text-teal-300">%${stats.authors.percent}</span>
              </div>
              <p class="mt-1.5 text-[15px] text-teal-900/80 dark:text-teal-200/85">Dönem, lakap, en kritik 4 eser &amp; ÖSYM ipucu (${stats.authors.total} usta kalem)</p>
            </div>
            <div class="mt-3 flex items-center justify-between text-xs sm:text-sm font-bold text-teal-700 dark:text-teal-300">
              <span>${stats.authors.studied} / ${stats.authors.total} çalışıldı</span>
              <span>Aç →</span>
            </div>
          </button>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 8. HOOKS & PUBLIC API
  // =========================================================================

  let hooksInstalled = false;

  function installHooks() {
    if (typeof window === 'undefined' || hooksInstalled) return;
    hooksInstalled = true;

    // Event delegation on document so clicks keep working even if v37 copies slot innerHTML
    if (typeof document !== 'undefined') {
      document.addEventListener('click', (e) => {
        const target = e.target && typeof e.target.closest === 'function'
          ? e.target.closest('[data-ep-launch]')
          : null;
        if (!target) return;
        const mode = target.getAttribute('data-ep-launch');
        if (mode === 'novels' || mode === 'authors') {
          openMode(mode);
        }
      });
    }

    // Wrap v37's render so v38 counters stay fresh after v37 re-renders
    if (window.YksEdebiyatCamp && typeof window.YksEdebiyatCamp.render === 'function' && !window.YksEdebiyatCamp.render._epWrapped) {
      const origCampRender = window.YksEdebiyatCamp.render;
      const wrappedCampRender = function () {
        const res = origCampRender.apply(this, arguments);
        try { render(); } catch (e) {}
        return res;
      };
      wrappedCampRender._epWrapped = true;
      window.YksEdebiyatCamp.render = wrappedCampRender;
    }

    if (typeof window.setActiveView === 'function' && !window.setActiveView._epWrapped) {
      const origSetView = window.setActiveView;
      const wrappedSetView = function (view) {
        const res = origSetView.apply(this, arguments);
        if (view === 'study') {
          try { render(); } catch (e) {}
        }
        return res;
      };
      wrappedSetView._epWrapped = true;
      window.setActiveView = wrappedSetView;
    }

    window.addEventListener('yks-cloud-sync-complete', () => {
      try {
        render();
        if (session.mode) renderOverlay();
      } catch (e) {}
    });

    window.addEventListener('storage', (e) => {
      if (e && e.key === STORAGE_KEY) {
        try {
          render();
          if (session.mode) renderOverlay();
        } catch (err) {}
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && session.mode) {
        e.preventDefault();
        closeOverlay();
      }
    });
  }

  if (typeof window !== 'undefined') {
    window.YksEdebiyatPro = {
      openMode,
      openNovels,
      openAuthors,
      openHeroQuiz,
      closeOverlay,
      toggleNovelRead,
      toggleAuthorStudied,
      generateHeroQuestion,
      getProgress,
      getStats,
      render,
      _decks: {
        novels: NOVELS_DECK,
        authors: AUTHORS_DECK
      }
    };

    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
          installHooks();
          render();
        });
      } else {
        installHooks();
        render();
      }
    }
  }
})();
