(function () {
  'use strict';

  const STORAGE_KEY = 'yks_ea_edebiyat_camp_v1';
  const OVERLAY_ID = 'edebiyatCampOverlay';
  const LAUNCHER_ID = 'edebiyatCampLauncherCard';
  const V38_SLOT_ID = 'v38EdebiyatProSlot';

  // =========================================================================
  // 1. DATA DECKS (%100 ÇEVRİMDIŞI ÖSYM AYT EDEBİYAT)
  // =========================================================================

  // --- 1A. SÖZ SANATLARI (26) + UYAK & REDİF (22) = 48 KART ---
  const SANATLAR_DECK = [
    // ---- SÖZ SANATLARI (26) ----
    {
      id: 'sn_01',
      sub: 'sanat',
      topic: 'Teşbih (Benzetme)',
      lines: [
        'Cennet gibi güzel vatanım,',
        'Güneşten altın bir taç giymiş dağların.'
      ],
      poet: 'Anonim / Klasik Örnek',
      prompt: 'İlk dizede altı çizili ifade ("cennet gibi güzel vatanım") hangi söz sanatıdır?',
      options: ['Teşbih (Benzetme)', 'Açık İstiare', 'Kinaye', 'Tevriye'],
      answer: 0,
      explanation: 'Benzeyen (vatanım), kendisine benzetilen (cennet), benzetme edatı (gibi) ve benzetme yönü (güzel) bir arada kullanıldığı için tam teşbihtir.'
    },
    {
      id: 'sn_02',
      sub: 'sanat',
      topic: 'Teşbih-i Beliğ (Güzel Benzetme)',
      lines: [
        'Selvi boylum, kömür gözlüm,',
        'Sen gidince sönmüş oldu ocağım.'
      ],
      poet: 'Halk Şiiri Örneği',
      prompt: '"Selvi boylum, kömür gözlüm" ifadelerinde hangi sanat vardır?',
      options: ['Teşbih-i Beliğ', 'Kapalı İstiare', 'Tenasüp', 'Mübalağa'],
      answer: 0,
      explanation: 'Edat ve benzetme yönü olmadan yalnızca benzeyen (boy/göz) ve benzetilen (selvi/kömür) kullanıldığı için teşbih-i beliğdir.'
    },
    {
      id: 'sn_03',
      sub: 'sanat',
      topic: 'Açık İstiare',
      lines: [
        'Kurban olam, kurban olam,',
        'Beşikte yatan kuzuya.'
      ],
      poet: 'Halk Türküsü / Ninnisi',
      prompt: 'Beşikteki bebek yerine yalnızca "kuzu" sözcüğünün kullanılması hangi söz sanatıdır?',
      options: ['Açık İstiare', 'Kapalı İstiare', 'Mecazımürsel', 'Teşbih'],
      answer: 0,
      explanation: 'Benzeyen (bebek) söylenmeyip yalnızca kendisine benzetilen ("kuzu") kullanıldığı için açık istiaredir.'
    },
    {
      id: 'sn_04',
      sub: 'sanat',
      topic: 'Açık İstiare',
      lines: [
        'Şakaklarıma kar mı yağdı ne var?',
        'Benim mi Allahım bu çizgili yüz?'
      ],
      poet: 'Cahit Sıtkı Tarancı',
      prompt: 'İlk dizede "ak saçlar" yerine yalnızca "kar" sözcüğünün kullanılması hangi sanattır?',
      options: ['Açık İstiare', 'Kapalı İstiare', 'Tezat', 'Hüsnütalil'],
      answer: 0,
      explanation: 'Benzeyen (ak saçlar) söylenmeyip sadece kendisine benzetilen ("kar") verildiğinden açık istiare vardır.'
    },
    {
      id: 'sn_05',
      sub: 'sanat',
      topic: 'Kapalı İstiare',
      lines: [
        'Can kafeste durmaz uçar,',
        'Dünya bir han, konan göçer.'
      ],
      poet: 'Halk Şiiri / Yunus Emre',
      prompt: 'İlk dizede "can"ın bir kuşa benzetilip "kuş"un söylenmemesi hangi sanattır?',
      options: ['Kapalı İstiare', 'Açık İstiare', 'Mecazımürsel', 'İrsalimesel'],
      answer: 0,
      explanation: 'Benzeyen ("can") söylenmiş, benzetilen ("kuş") söylenmeden özelliği ("uçar") verilmiştir; bu kapalı istiaredir.'
    },
    {
      id: 'sn_06',
      sub: 'sanat',
      topic: 'Kapalı İstiare',
      lines: [
        'Tekerlekler yollara bir şeyler anlatıyor,',
        'Uzun yollar bu sesten silkinip uyanıyor.'
      ],
      poet: 'Faruk Nafiz Çamlıbel',
      prompt: 'Tekerleklere ve yollara insan özelliği verilerek kurulan sanat aşağıdakilerden hangisidir?',
      options: ['Kapalı İstiare (Teşhis)', 'Açık İstiare', 'Telmih', 'Tariz'],
      answer: 0,
      explanation: 'Her kişileştirmede (teşhis) insan benzetilen olup söylenmediği için aynı zamanda kapalı istiare vardır.'
    },
    {
      id: 'sn_07',
      sub: 'sanat',
      topic: 'Mecazımürsel (Ad Aktarması)',
      lines: [
        'Çatma, kurban olayım, çehreni ey nazlı hilâl!',
        'Kahraman ırkıma bir gül… ne bu şiddet, bu celâl?'
      ],
      poet: 'Mehmet Akif Ersoy',
      prompt: '"Hilâl" sözcüğünün Türk bayrağını kastetmesi hangi söz sanatıdır?',
      options: ['Mecazımürsel', 'Kinaye', 'Tevriye', 'İntak'],
      answer: 0,
      explanation: 'Benzetme amacı gütmeden parça–bütün ilişkisiyle hilâl yerine bayrak kastedildiği için mecazımürseldir.'
    },
    {
      id: 'sn_08',
      sub: 'sanat',
      topic: 'Mecazımürsel (Ad Aktarması)',
      lines: [
        'Bir hilâl uğruna, yâ Rab, ne güneşler batıyor!',
        'Bütün İstanbul o akşam pencereye koşmuştu.'
      ],
      poet: 'Edebî Örnek',
      prompt: 'İkinci dizede "İstanbul" sözcüğüyle İstanbul halkının kastedilmesi hangi sanattır?',
      options: ['Mecazımürsel', 'Açık İstiare', 'Hüsnütalil', 'Tenasüp'],
      answer: 0,
      explanation: 'Yer–insan ilişkisiyle benzetme amacı olmadan şehir adı halk yerine kullanıldığı için mecazımürseldir.'
    },
    {
      id: 'sn_09',
      sub: 'sanat',
      topic: 'Tevriye (İki Anlamlılık)',
      lines: [
        'Bâki kalan bu kubbede bir hoş sadâ imiş,',
        'Bâki’nin adı kalır dillerde.'
      ],
      poet: 'Bâki',
      prompt: '"Bâki" sözcüğünün hem "sonsuz/kalıcı" hem de şairin mahlası olarak kullanılması hangi sanattır?',
      options: ['Tevriye', 'Kinaye', 'Telmih', 'Cinas'],
      answer: 0,
      explanation: 'İki gerçek anlamı olan bir sözcüğü her iki anlamını da çağrıştıracak şekilde kullanmak tevriyedir.'
    },
    {
      id: 'sn_10',
      sub: 'sanat',
      topic: 'Tevriye',
      lines: [
        'Ulusun, korkma! Nasıl böyle bir imânı boğar,',
        '“Medeniyyet!” dediğin tek dişi kalmış canavar?'
      ],
      poet: 'Mehmet Akif Ersoy',
      prompt: '"Ulusun" sözcüğünün hem "büyüksün/yücesin" hem de "köpek gibi ulusun" anlamını taşıması hangi sanattır?',
      options: ['Tevriye', 'Mecazımürsel', 'Tecahülüarif', 'Mübalağa'],
      answer: 0,
      explanation: 'Aynı sözcüğün yakın ("yücesin") ve uzak ("ulusun") iki gerçek anlamını birden sezdirmek tevriye sanatıdır.'
    },
    {
      id: 'sn_11',
      sub: 'sanat',
      topic: 'Hüsnütalil (Güzel Nedene Bağlama)',
      lines: [
        'Sen geldin diye çiçekler açtı bahçede,',
        'Bülbüller senin için şakıyor sabaha kadar.'
      ],
      poet: 'Klasik Şiir Örneği',
      prompt: 'Çiçeklerin açmasını gerçek doğa yasası yerine sevgilinin gelişine bağlamak hangi sanattır?',
      options: ['Hüsnütalil', 'Tecahülüarif', 'Telmih', 'Kinaye'],
      answer: 0,
      explanation: 'Gerçek nedeni bilinen bir olayı hayalî ve güzel bir nedene bağlamak hüsnütalil sanatıdır.'
    },
    {
      id: 'sn_12',
      sub: 'sanat',
      topic: 'Hüsnütalil',
      lines: [
        'Güzel şeyler düşünelim diye',
        'Yemyeşil oluvermiş ağaçlar.'
      ],
      poet: 'Orhan Veli Kanık',
      prompt: 'Ağaçların yeşermesini "güzel şeyler düşünelim diye" açıklaması hangi sanattır?',
      options: ['Hüsnütalil', 'Teşbih', 'Tezat', 'Tekrir'],
      answer: 0,
      explanation: 'Ağaçların doğal yeşermesi duygusal ve şairane bir nedene bağlandığından hüsnütalildir.'
    },
    {
      id: 'sn_13',
      sub: 'sanat',
      topic: 'Kinaye (Değinmece)',
      lines: [
        'Ey benim sarı tamburam,',
        'Ben bu yola baş koydum, ateş olmayan yerden duman çıkmaz.'
      ],
      poet: 'Halk Söyleyişi',
      prompt: '"Ateş olmayan yerden duman çıkmaz" sözünde hem gerçek hem mecaz anlamın kastedilip mecazın öne çıkması hangi sanattır?',
      options: ['Kinaye', 'Tevriye', 'İstiare', 'Nida'],
      answer: 0,
      explanation: 'Bir sözü hem gerçek hem mecaz anlama gelecek biçimde kullanıp asıl mecaz anlamı kastetmek kinayedir.'
    },
    {
      id: 'sn_14',
      sub: 'sanat',
      topic: 'Kinaye',
      lines: [
        'Dadaloğlu der ki belim büküldü,',
        'Gözümün cevheri yere döküldü.'
      ],
      poet: 'Dadaloğlu',
      prompt: '"Belim büküldü" ifadesi hem fiziksel eğilmeyi hem de "çaresiz kaldım / yaşlandım" mecazını anlatıyorsa hangi sanattır?',
      options: ['Kinaye', 'Mübalağa', 'Tevriye', 'Leffüneşr'],
      answer: 0,
      explanation: 'Gerçek anlam da düşünülebilse asıl amaç mecaz ("bitkin/çaresiz kalmak") olduğundan kinaye vardır.'
    },
    {
      id: 'sn_15',
      sub: 'sanat',
      topic: 'Telmih (Hatırlatma)',
      lines: [
        'Gökyüzünde İsa ile,',
        'Tûr dağında Musa ile,\nElindeki asa ile\nÇağırayım Mevlam seni.'
      ],
      poet: 'Yunus Emre',
      prompt: 'İsa, Musa ve Tûr dağı gibi bilinen peygamber kıssalarına gönderme yapılması hangi sanattır?',
      options: ['Telmih', 'Tenasüp', 'Hüsnütalil', 'Tekrir'],
      answer: 0,
      explanation: 'Herkesçe bilinen tarihî veya dinî bir olayı ve kişiyi hatırlatmaya telmih denir.'
    },
    {
      id: 'sn_16',
      sub: 'sanat',
      topic: 'Telmih',
      lines: [
        'Ne büyüksün ki kanın kurtarıyor Tevhîd’i,',
        'Bedr’in arslanları ancak, bu kadar şanlı idi.'
      ],
      poet: 'Mehmet Akif Ersoy',
      prompt: '"Bedr’in arslanları" ifadesiyle tarihî Bedir Savaşı’na yapılan gönderme hangi sanattır?',
      options: ['Telmih', 'İrsalimesel', 'Mecazımürsel', 'Rücu'],
      answer: 0,
      explanation: 'Bilinen bir tarihî olaya (Bedir Savaşı) çağrışım yapıldığı için telmih sanatıdır.'
    },
    {
      id: 'sn_17',
      sub: 'sanat',
      topic: 'Tecahülüarif (Bilmezlikten Gelme)',
      lines: [
        'Sular mı yandı, neden tunca benziyor mermer?',
        'Mehtâb, iri güller ve senin en güzel aksin...'
      ],
      poet: 'Ahmet Haşim',
      prompt: 'Şairin gün batımından dolayı suların kızardığını bildiği hâlde "Sular mı yandı?" diye sorması hangi sanattır?',
      options: ['Tecahülüarif', 'Hüsnütalil', 'Kinaye', 'Tezat'],
      answer: 0,
      explanation: 'Bilinen bir gerçeği (akşam kızıllığını) nükte ve duygu katmak için bilmiyor gibi sormak tecahülüariftir.'
    },
    {
      id: 'sn_18',
      sub: 'sanat',
      topic: 'Tecahülüarif',
      lines: [
        'Geç fark ettim taşın sert olduğunu,',
        'Su insanı boğar, ateş yakarmış!'
      ],
      poet: 'Cahit Sıtkı Tarancı',
      prompt: 'Herkesin bildiği basit gerçekleri yeni öğreniyormuş gibi şaşırarak söylemek hangi sanattır?',
      options: ['Tecahülüarif', 'İstifham', 'Tariz', 'Tevriye'],
      answer: 0,
      explanation: 'Taşın sertliğini ve ateşin yaktığını bilmezlikten gelme tavrı tecahülüarif sanatıdır.'
    },
    {
      id: 'sn_19',
      sub: 'sanat',
      topic: 'Tenasüp (Uygunluk)',
      lines: [
        'Arı, bal, petek ve çiçek bir aradadır,',
        'Bahçede gül, sümbül, lale açar baharda.'
      ],
      poet: 'Edebî Örnek',
      prompt: 'Anlamca birbiriyle ilgili "gül, sümbül, lale, bahçe, bahar" sözcüklerinin birlikte kullanılması hangi sanattır?',
      options: ['Tenasüp', 'Leffüneşr', 'Tezat', 'Tekrir'],
      answer: 0,
      explanation: 'Aralarında anlam ilgisi bulunan sözcükleri aynı dize veya beyitte toplamak tenasüp (uygunluk) sanatıdır.'
    },
    {
      id: 'sn_20',
      sub: 'sanat',
      topic: 'Tezat (Karşıtlık)',
      lines: [
        'Ağlarım hatıra geldikçe gülüştüklerimiz,',
        'Çözülmez bir sırdır ölüm ve hayat.'
      ],
      poet: 'Klasik Şiir Örneği',
      prompt: '"Ağlarım / gülüştüklerimiz" ve "ölüm / hayat" gibi karşıt kavramların birlikte verilmesi hangi sanattır?',
      options: ['Tezat', 'Tenasüp', 'Mübalağa', 'Kinaye'],
      answer: 0,
      explanation: 'Birbirine zıt durum ve kavramların aynı dizede karşılaştırılarak verilmesi tezat sanatıdır.'
    },
    {
      id: 'sn_21',
      sub: 'sanat',
      topic: 'Mübalağa (Abartma)',
      lines: [
        'Bir ah çeksem dağı taşı eritir,',
        'Gözüm yaşı değirmeni yürütür.'
      ],
      poet: 'Halk Şiiri / Erzurumlu Emrah',
      prompt: 'Ahın dağı taşı eritmesi ve gözyaşının değirmeni döndürmesi hangi söz sanatıdır?',
      options: ['Mübalağa (Abartma)', 'Hüsnütalil', 'Teşbih', 'Kinaye'],
      answer: 0,
      explanation: 'Bir durumu gerçeğin çok üstünde, mantık sınırlarını aşacak biçimde anlatmak mübalağadır.'
    },
    {
      id: 'sn_22',
      sub: 'sanat',
      topic: 'İntak (Konuşturma)',
      lines: [
        'Benim adım dertli dolap,',
        'Suyum akar yalap yalap.'
      ],
      poet: 'Yunus Emre',
      prompt: 'Su dolabının insan gibi "Benim adım dertli dolap" diye konuşması hangi sanattır?',
      options: ['İntak (Konuşturma)', 'Mecazımürsel', 'Telmih', 'Tariz'],
      answer: 0,
      explanation: 'İnsan dışındaki bir varlığın konuşturulması intak sanatıdır; her intak aynı zamanda teşhis içerir.'
    },
    {
      id: 'sn_23',
      sub: 'sanat',
      topic: 'Teşhis (Kişileştirme)',
      lines: [
        'Rüzgâr esiyor dallarda ıslık çalarak,',
        'Ağaçlar kederle eğiyor başını akşama.'
      ],
      poet: 'Edebî Örnek',
      prompt: 'Rüzgârın ıslık çalması ve ağaçların kederlenmesi hangi söz sanatıdır?',
      options: ['Teşhis (Kişileştirme)', 'İntak', 'Açık İstiare', 'Tenasüp'],
      answer: 0,
      explanation: 'İnsana özgü duyguların ve eylemlerin doğa varlıklarına aktarılması teşhis (kişileştirme) sanatıdır.'
    },
    {
      id: 'sn_24',
      sub: 'sanat',
      topic: 'Tariz (İğneleme)',
      lines: [
        'Her nereye gitsen eyle talanı,',
        'Öyle yap ki ağlatasın güleni!\nBir saatte söyle yüz bin yalanı!'
      ],
      poet: 'Seyrani (Taşlama Örneği)',
      prompt: 'Kötü davranışları över gibi görünerek aslında eleştiren bu söyleyişte hangi sanat vardır?',
      options: ['Tariz (İğneleme)', 'Tevriye', 'İrsalimesel', 'Rücu'],
      answer: 0,
      explanation: 'Sözün tam tersini kastederek alaycı biçimde eleştiri yapmak tariz sanatıdır.'
    },
    {
      id: 'sn_25',
      sub: 'sanat',
      topic: 'İrsalimesel (Atasözü Kullanma)',
      lines: [
        'Kirpikleri uzundur yârin hayale sığmaz,',
        'Meşhur bir meseldir: Mızrak çuvala sığmaz.'
      ],
      poet: 'Koca Ragıp Paşa',
      prompt: 'Şiirde düşünceyi güçlendirmek için atasözüne ("Mızrak çuvala sığmaz") yer vermek hangi sanattır?',
      options: ['İrsalimesel', 'Telmih', 'Kinaye', 'Tekrir'],
      answer: 0,
      explanation: 'Şiirde atasözü veya özdeyiş kullanarak anlatımı pekiştirmek irsalimesel sanatıdır.'
    },
    {
      id: 'sn_26',
      sub: 'sanat',
      topic: 'Tekrir (Yineleme)',
      lines: [
        'Beni candan usandırdı cefâdan yâr usanmaz mı?',
        'Felekler yandı âhımdan murâdım şem’i yanmaz mı?'
      ],
      poet: 'Fuzuli',
      prompt: '"Usan- / yan-" fiillerinin her iki dizede ahenk için yinelenmesi hangi sanata örnektir?',
      options: ['Tekrir (Yineleme)', 'Nida', 'Leffüneşr', 'Rücu'],
      answer: 0,
      explanation: 'Anlamı ve ahengi güçlendirmek amacıyla aynı sözcüğün veya kökün tekrar edilmesine tekrir denir.'
    },

    // ---- UYAK & REDİF (22) — RENKLİ VURGU (segments: {pre, uyak, redif}) ----
    {
      id: 'ur_01',
      sub: 'uyak',
      topic: 'Yarım Uyak + Ek Hâlinde Redif',
      lines: [
        'Gönül dağlarında esen yellerim,',
        'Sana kavuşmaya açar güllerim.'
      ],
      segments: [
        { pre: 'Gönül dağlarında esen ye', uyak: 'l', redif: 'lerim' },
        { pre: 'Sana kavuşmaya açar gü', uyak: 'l', redif: 'lerim' }
      ],
      poet: 'Halk Şiiri Örneği',
      prompt: 'Bu dizelerin uyak ve redif türü aşağıdakilerden hangisidir?',
      options: [
        'Yarım uyak + ek hâlinde redif',
        'Tam uyak + ek hâlinde redif',
        'Zengin uyak + redifsiz',
        'Tunç uyak + sözcük hâlinde redif'
      ],
      answer: 0,
      explanation: '"-lerim" (çoğul + 1. tekil iyelik) aynı görevde olduğundan rediftir; geriye kalan "yel / gül"deki tek "l" sesi yarım uyaktır.'
    },
    {
      id: 'ur_02',
      sub: 'uyak',
      topic: 'Zengin Uyak (Redifsiz)',
      lines: [
        'Akşam oldu yine çöktü kara gece,',
        'Gözlerimden dökülür her bir hece.'
      ],
      segments: [
        { pre: 'Akşam oldu yine çöktü kara g', uyak: 'ece', redif: '' },
        { pre: 'Gözlerimden dökülür her bir h', uyak: 'ece', redif: '' }
      ],
      poet: 'Halk / Serbest Örnek',
      prompt: '"gece / hece" dizelerindeki uyak ve redif durumu nedir?',
      options: [
        'Zengin uyak (redifsiz)',
        'Tam uyak (redifsiz)',
        'Yarım uyak + ek redif',
        'Cinaslı uyak'
      ],
      answer: 0,
      explanation: 'İki sözcük de kök hâlinde olup redif yoktur; sondaki "e-c-e" (3 ses) benzerliği zengin uyaktır.'
    },
    {
      id: 'ur_03',
      sub: 'uyak',
      topic: 'Yarım Uyak + Ek Redif',
      lines: [
        'Gönlümün sırrını söyledim sana,',
        'Sen ise uzaktan güldün de bana.'
      ],
      segments: [
        { pre: 'Gönlümün sırrını söyledim sa', uyak: 'n', redif: 'a' },
        { pre: 'Sen ise uzaktan güldün de ba', uyak: 'n', redif: 'a' }
      ],
      poet: 'Klasik Dize Örneği',
      prompt: '"sana / bana" dizelerinde uyak ve redif nasıl ayrılır?',
      options: [
        'Yarım uyak ("-n") + yönelme eki redifi ("-a")',
        'Tam uyak ("-na") + redifsiz',
        'Zengin uyak ("-ana")',
        'Cinaslı uyak'
      ],
      answer: 0,
      explanation: 'Sondaki "-a" yönelme hâl ekleri aynı görevde rediftir; kalan "san-/ban-" arasındaki tek "n" sesi yarım uyaktır.'
    },
    {
      id: 'ur_04',
      sub: 'uyak',
      topic: 'Tam Uyak + Ek Hâlinde Redif',
      lines: [
        'Mevsim değişti de soldu bağları,',
        'Duman bürüdü yine yüce dağları.'
      ],
      segments: [
        { pre: 'Mevsim değişti de soldu b', uyak: 'ağ', redif: 'ları' },
        { pre: 'Duman bürüdü yine yüce d', uyak: 'ağ', redif: 'ları' }
      ],
      poet: 'Halk Şiiri Örneği',
      prompt: '"bağları / dağları" dizelerinin uyak ve redif türü nedir?',
      options: [
        'Tam uyak ("-ağ") + ek hâlinde redif ("-ları")',
        'Zengin uyak ("-ağları") + redifsiz',
        'Yarım uyak ("-ğ") + ek hâlinde redif ("-ları")',
        'Tunç uyak + redifsiz'
      ],
      answer: 0,
      explanation: '"-ları" ekleri aynı görevde (çoğul + belirtme/iyelik) rediftir; köklerdeki "a-ğ" (2 ses) tam uyaktır.'
    },
    {
      id: 'ur_05',
      sub: 'uyak',
      topic: 'Yarım Uyak + Sözcük Redifi',
      lines: [
        'Bir garip yolcuyum, yok bir iz bile,',
        'Sırrımı açmadım geçen güz bile.'
      ],
      segments: [
        { pre: 'Bir garip yolcuyum, yok bir i', uyak: 'z', redif: ' bile' },
        { pre: 'Sırrımı açmadım geçen gü', uyak: 'z', redif: ' bile' }
      ],
      poet: 'Klasik Örnek',
      prompt: '"iz bile / güz bile" dizelerindeki uyak ve redif türü hangisidir?',
      options: [
        'Yarım uyak ("-z") + sözcük hâlinde redif ("bile")',
        'Tam uyak ("-iz") + sözcük hâlinde redif ("bile")',
        'Zengin uyak ("-z bile")',
        'Redifsiz tam uyak'
      ],
      answer: 0,
      explanation: 'Aynen tekrarlanan "bile" sözcüğü rediftir; önceki "iz / güz" sözcüklerindeki tek "z" sesi yarım uyaktır.'
    },
    {
      id: 'ur_06',
      sub: 'uyak',
      topic: 'Tam Uyak + Sözcük Hâlinde Redif',
      lines: [
        'Bahçede açılmış beyaz gül gibi,',
        'Öterdi şafakta dertli bülbül gibi.'
      ],
      segments: [
        { pre: 'Bahçede açılmış beyaz g', uyak: 'ül', redif: ' gibi' },
        { pre: 'Öterdi şafakta dertli bülb', uyak: 'ül', redif: ' gibi' }
      ],
      poet: 'Halk Şiiri Örneği',
      prompt: '"gül gibi / bülbül gibi" dizelerinde uyak ve redif nedir?',
      options: [
        'Tam uyak ("-ül") + sözcük hâlinde redif ("gibi")',
        'Zengin uyak ("-gül") + redif ("gibi")',
        'Yarım uyak ("-l") + redif ("gibi")',
        'Cinaslı uyak'
      ],
      answer: 0,
      explanation: '"gibi" edatı sözcük hâlinde rediftir; kök sonlarındaki "ü-l" (2 ses) benzerliği tam uyaktır.'
    },
    {
      id: 'ur_07',
      sub: 'uyak',
      topic: 'Tam Uyak + Ek Redif',
      lines: [
        'Gecenin sesini dinler gözlerim,',
        'Yıllarca yolunu bekler özlerim.'
      ],
      segments: [
        { pre: 'Gecenin sesini dinler g', uyak: 'öz', redif: 'lerim' },
        { pre: 'Yıllarca yolunu bekler ', uyak: 'öz', redif: 'lerim' }
      ],
      poet: 'Klasik Örnek',
      prompt: '"gözlerim / özlerim" dizelerindeki uyak ve redif nedir?',
      options: [
        'Tam uyak ("-öz") + ek hâlinde redif ("-lerim")',
        'Zengin uyak ("-özlerim") + redifsiz',
        'Yarım uyak ("-z") + ek hâlinde redif ("-lerim")',
        'Cinaslı uyak'
      ],
      answer: 0,
      explanation: '"-lerim" ekleri aynı görevde rediftir; geriye kalan "göz / öz"deki "ö-z" (2 ses) tam uyaktır.'
    },
    {
      id: 'ur_08',
      sub: 'uyak',
      topic: 'Zengin Uyak + Redifsiz',
      lines: [
        'Ufukta parlayan nazlı bir bahar,',
        'Gönlüme dökülür sessiz bir nehar.'
      ],
      segments: [
        { pre: 'Ufukta parlayan nazlı bir ba', uyak: 'har', redif: '' },
        { pre: 'Gönlüme dökülür sessiz bir ne', uyak: 'har', redif: '' }
      ],
      poet: 'Divan Tarzı Örnek',
      prompt: '"bahar / nehar" dizelerindeki uyak türü nedir? (har: 3 ortak ses)',
      options: [
        'Zengin uyak (redifsiz)',
        'Tam uyak (redifsiz)',
        'Yarım uyak + ek redif',
        'Tunç uyak'
      ],
      answer: 0,
      explanation: 'Redif yoktur; "bahar / nehar" sonundaki "h-a-r" (3 ses) benzerliği zengin uyaktır.'
    },
    {
      id: 'ur_09',
      sub: 'uyak',
      topic: 'Zengin Uyak + Ek Hâlinde Redif',
      lines: [
        'Yıldızlar parlıyor uzak felekten,',
        'Haberler geliyor beyaz melekten.'
      ],
      segments: [
        { pre: 'Yıldızlar parlıyor uzak f', uyak: 'elek', redif: 'ten' },
        { pre: 'Haberler geliyor beyaz m', uyak: 'elek', redif: 'ten' }
      ],
      poet: 'Klasik Örnek',
      prompt: '"felekten / melekten" dizelerinde uyak ve redif nasıl bulunur?',
      options: [
        'Zengin uyak ("-elek") + ek hâlinde redif ("-ten")',
        'Tam uyak ("-ek") + ek hâlinde redif ("-ten")',
        'Yarım uyak ("-k") + redif ("-ten")',
        'Cinaslı uyak'
      ],
      answer: 0,
      explanation: '"-ten" ayrılma hâl ekleri rediftir; köklerdeki "e-l-e-k" (4 ses) benzerliği zengin uyaktır.'
    },
    {
      id: 'ur_10',
      sub: 'uyak',
      topic: 'Tunç Uyak',
      lines: [
        'Her sabah dağların başına yağar kar,',
        'Yollar kapanır da kimse dışarı çıkar.'
      ],
      segments: [
        { pre: 'Her sabah dağların başına yağar ', uyak: 'kar', redif: '' },
        { pre: 'Yollar kapanır da kimse dışarı çı', uyak: 'kar', redif: '' }
      ],
      poet: 'Uyak Örneği',
      prompt: '"kar" sözcüğünün "çıkar" sözcüğünün içinde aynen geçmesi hangi uyak türüdür?',
      options: [
        'Tunç uyak',
        'Cinaslı uyak',
        'Yarım uyak',
        'Ek hâlinde redif'
      ],
      answer: 0,
      explanation: 'Dize sonundaki bir sözcüğün ("kar"), diğer dize sonundaki sözcüğün ("çıkar") içinde aynen yer alması tunç uyaktır.'
    },
    {
      id: 'ur_11',
      sub: 'uyak',
      topic: 'Tunç Uyak',
      lines: [
        'Bir ömür geçer de sönmez bu hayal,',
        'Uzanır gönlüme ince bir el, al.'
      ],
      segments: [
        { pre: 'Bir ömür geçer de sönmez bu hay', uyak: 'al', redif: '' },
        { pre: 'Uzanır gönlüme ince bir el, ', uyak: 'al', redif: '' }
      ],
      poet: 'Uyak Örneği',
      prompt: '"al" sözcüğünün "hayal"in içinde yer alması hangi uyak türüdür?',
      options: [
        'Tunç uyak',
        'Cinaslı uyak',
        'Yarım uyak',
        'Sözcük hâlinde redif'
      ],
      answer: 0,
      explanation: '"al" sözcüğü "hayal" sözcüğünün sonunda tamamen yer aldığı için tunç uyaktır (redifsiz).'
    },
    {
      id: 'ur_12',
      sub: 'uyak',
      topic: 'Tunç Uyak',
      lines: [
        'Sensiz geçen her saat, her gün,',
        'Gönlüme vurulan ağır bir sürgün.'
      ],
      segments: [
        { pre: 'Sensiz geçen her saat, her ', uyak: 'gün', redif: '' },
        { pre: 'Gönlüme vurulan ağır bir sür', uyak: 'gün', redif: '' }
      ],
      poet: 'Uyak Örneği',
      prompt: '"gün / sürgün" dizelerindeki uyak türü nedir?',
      options: [
        'Tunç uyak',
        'Cinaslı uyak',
        'Yarım uyak',
        'Ek hâlinde redif'
      ],
      answer: 0,
      explanation: '"gün" sözcüğünün tamamı "sürgün" sözcüğünün içinde yer aldığı için tunç uyaktır.'
    },
    {
      id: 'ur_13',
      sub: 'uyak',
      topic: 'Cinaslı Uyak',
      lines: [
        'Dönülmez akşamın ufkundayım, geçer yaz,',
        'Sen de kalem al da bir hatıra yaz.'
      ],
      segments: [
        { pre: 'Dönülmez akşamın ufkundayım, geçer ', uyak: 'yaz', redif: '' },
        { pre: 'Sen de kalem al da bir hatıra ', uyak: 'yaz', redif: '' }
      ],
      poet: 'Mani / Cinas Örneği',
      prompt: '"yaz" (mevsim) ve "yaz" (yazmak) sözcükleriyle kurulan uyak türü hangisidir?',
      options: [
        'Cinaslı uyak',
        'Sözcük hâlinde redif',
        'Yarım uyak',
        'Tunç uyak'
      ],
      answer: 0,
      explanation: 'Yazılışları aynı, anlamları farklı ("mevsim" ve "yazmak") sözcükler redif değil, cinaslı uyaktır.'
    },
    {
      id: 'ur_14',
      sub: 'uyak',
      topic: 'Cinaslı Uyak',
      lines: [
        'Bahçelerde açar gonca bir gül,',
        'Ağlama artık ey gönül, biraz gül.'
      ],
      segments: [
        { pre: 'Bahçelerde açar gonca bir ', uyak: 'gül', redif: '' },
        { pre: 'Ağlama artık ey gönül, biraz ', uyak: 'gül', redif: '' }
      ],
      poet: 'Mani / Cinas Örneği',
      prompt: '"gül" (çiçek) ve "gül" (gülmek) sözcüklerinin dize sonundaki kullanımı hangisidir?',
      options: [
        'Cinaslı uyak',
        'Sözcük hâlinde redif',
        'Tam uyak + redif',
        'Yarım uyak'
      ],
      answer: 0,
      explanation: 'Anlamları farklı sesteş sözcükler ("çiçek" ve "gülmek") cinaslı uyak oluşturur.'
    },
    {
      id: 'ur_15',
      sub: 'uyak',
      topic: 'Cinaslı Uyak',
      lines: [
        'Çözülmez bağlarla bağlıdır bu bağ,',
        'Üzümler toplanır, şenlenir o bağ.'
      ],
      segments: [
        { pre: 'Çözülmez bağlarla bağlıdır bu ', uyak: 'bağ', redif: '' },
        { pre: 'Üzümler toplanır, şenlenir o ', uyak: 'bağ', redif: '' }
      ],
      poet: 'Mani / Cinas Örneği',
      prompt: '"bağ" (düğüm/ilgi) ve "bağ" (üzüm bahçesi) dizeleri hangi uyak türüne örnektir?',
      options: [
        'Cinaslı uyak',
        'Sözcük hâlinde redif',
        'Tunç uyak',
        'Yarım uyak'
      ],
      answer: 0,
      explanation: 'Farklı anlamlardaki eş sesli sözcüklerin dize sonunda kullanılması cinaslı uyaktır.'
    },
    {
      id: 'ur_16',
      sub: 'uyak',
      topic: 'Yalnızca Redif (Uyak Yok)',
      lines: [
        'Derin uykulardan uyanır sular,',
        'Uzaklardan bana seslenir dağlar.'
      ],
      segments: [
        { pre: 'Derin uykulardan uyanır su', uyak: '', redif: 'lar' },
        { pre: 'Uzaklardan bana seslenir dağ', uyak: '', redif: 'lar' }
      ],
      poet: 'Halk Şiiri Örneği',
      prompt: 'Bu iki dizede yalnızca "-lar" ekleri ortaksa ("su / dağ"da ortak ses yoksa) ne vardır?',
      options: [
        'Yalnızca redif vardır (uyak yok)',
        'Tam uyak + redif',
        'Zengin uyak',
        'Yarım uyak + redif'
      ],
      answer: 0,
      explanation: '"-lar" çoğul eki aynı görevde rediftir; geriye kalan "su / dağ" sözcüklerinde ses benzerliği olmadığından uyak yoktur.'
    },
    {
      id: 'ur_17',
      sub: 'uyak',
      topic: 'Yalnızca Redif (Uyak Yok)',
      lines: [
        'Uçtu gönül kuşu engin sulara,',
        'İzimi kaybettim yüce dağlara.'
      ],
      segments: [
        { pre: 'Uçtu gönül kuşu engin su', uyak: '', redif: 'lara' },
        { pre: 'İzimi kaybettim yüce dağ', uyak: '', redif: 'lara' }
      ],
      poet: 'Halk Şiiri Örneği',
      prompt: '"sulara / dağlara" dizelerinde uyak ve redif analizi hangisidir?',
      options: [
        'Yalnızca ek hâlinde redif ("-lara"), uyak yok',
        'Tam uyak ("-ra") + ek redif ("-la")',
        'Zengin uyak ("-lara")',
        'Yarım uyak ("-a")'
      ],
      answer: 0,
      explanation: '"-lara" (çoğul + yönelme) tamamen aynı görevde rediftir; "su / dağ" köklerinde ortak ses yoktur.'
    },
    {
      id: 'ur_18',
      sub: 'uyak',
      topic: 'Tam Uyak + Ek Hâlinde Redif',
      lines: [
        'Bülbül öter oldu ince dalında,',
        'Arı bal topluyor çiçek balında.'
      ],
      segments: [
        { pre: 'Bülbül öter oldu ince d', uyak: 'al', redif: 'ında' },
        { pre: 'Arı bal topluyor çiçek b', uyak: 'al', redif: 'ında' }
      ],
      poet: 'Halk Şiiri Örneği',
      prompt: '"dalında / balında" dizelerindeki uyak ve redif türü hangisidir?',
      options: [
        'Tam uyak ("-al") + ek hâlinde redif ("-ında")',
        'Yarım uyak ("-l") + redif ("-ında")',
        'Zengin uyak ("-alında")',
        'Cinaslı uyak'
      ],
      answer: 0,
      explanation: '"-ında" (iyelik + bulunma) aynı görevde rediftir; kök sonlarındaki "a-l" (2 ses) tam uyaktır.'
    },
    {
      id: 'ur_19',
      sub: 'uyak',
      topic: 'Yarım Uyak + Ek Hâlinde Redif',
      lines: [
        'Yolları gözlerim akşam olunca,',
        'Yüreğim ferahlar seni bulunca.'
      ],
      segments: [
        { pre: 'Yolları gözlerim akşam o', uyak: 'l', redif: 'unca' },
        { pre: 'Yüreğim ferahlar seni bu', uyak: 'l', redif: 'unca' }
      ],
      poet: 'Halk Şiiri Örneği',
      prompt: '"olunca / bulunca" dizelerindeki uyak ve redif nedir?',
      options: [
        'Yarım uyak ("-l") + ek hâlinde redif ("-unca")',
        'Zengin uyak ("-lunca")',
        'Tam uyak ("-ul") + redif ("-unca")',
        'Tunç uyak'
      ],
      answer: 0,
      explanation: '"-unca" zarf-fiil ekleri aynı görevde rediftir; "ol- / bul-" köklerindeki tek "l" sesi yarım uyaktır.'
    },
    {
      id: 'ur_20',
      sub: 'uyak',
      topic: 'Tam Uyak + Ek Hâlinde Redif',
      lines: [
        'Gönül yorgun düştü gurbet elinde,',
        'Tükendi umudum sevda selinde.'
      ],
      segments: [
        { pre: 'Gönül yorgun düştü gurbet ', uyak: 'el', redif: 'inde' },
        { pre: 'Tükendi umudum sevda s', uyak: 'el', redif: 'inde' }
      ],
      poet: 'Halk Şiiri Örneği',
      prompt: '"elinde / selinde" dizelerindeki uyak ve redif ayrımı hangisidir?',
      options: [
        'Tam uyak ("-el") + ek hâlinde redif ("-inde")',
        'Zengin uyak ("-elinde")',
        'Yarım uyak ("-l") + redif ("-inde")',
        'Tunç uyak'
      ],
      answer: 0,
      explanation: '"-inde" (iyelik + bulunma) aynı görevde rediftir; kalan "el / sel"deki "e-l" (2 ses) tam uyaktır.'
    },
    {
      id: 'ur_21',
      sub: 'uyak',
      topic: 'Zengin Uyak (Redifsiz — Görev Farkı)',
      lines: [
        'Uzak diyarlardan bir haber geldi,',
        'Karanlık gecede tek dostum eldi.'
      ],
      segments: [
        { pre: 'Uzak diyarlardan bir haber g', uyak: 'eldi', redif: '' },
        { pre: 'Karanlık gecede tek dostum ', uyak: 'eldi', redif: '' }
      ],
      poet: 'Klasik Örnek',
      prompt: '"geldi" (fiil + geçmiş zaman) ile "eldi" (isim + ek eylem) dizelerinde uyak/redif nedir?',
      options: [
        'Zengin uyak ("-eldi", redif yok — ek görevleri farklı)',
        'Tam uyak ("-el") + ek hâlinde redif ("-di")',
        'Yarım uyak ("-l") + ek hâlinde redif ("-di")',
        'Cinaslı uyak'
      ],
      answer: 0,
      explanation: '"geldi"de "-di" geçmiş zaman eki, "eldi"de ek eylemdir; görevler farklı olduğundan redif yoktur, "e-l-d-i" (4 ses) zengin uyaktır.'
    },
    {
      id: 'ur_22',
      sub: 'uyak',
      topic: 'Tam Uyak + Ek Hâlinde Redif',
      lines: [
        'Aylar geçti sen gelmedin yurduma,',
        'Derman olmaz hiç kimse bu derdime.'
      ],
      segments: [
        { pre: 'Aylar geçti sen gelmedin yu', uyak: 'rd', redif: 'uma' },
        { pre: 'Derman olmaz hiç kimse bu de', uyak: 'rd', redif: 'ime' }
      ],
      poet: 'Halk Şiiri Örneği',
      prompt: '"yurduma / derdime" dizelerinde "-uma / -ime" eklerinin görevi nedir?',
      options: [
        'Yarım uyak ("-d") + ek hâlinde redif ("-uma/-ime")',
        'Zengin uyak ("-rduma")',
        'Tam uyak ("-rd") + ek hâlinde redif ("-uma/-ime")',
        'Redifsiz yarım uyak'
      ],
      answer: 2,
      explanation: '"-uma / -ime" (1. tekil iyelik + yönelme) aynı görevde rediftir; köklerdeki "r-d" (2 ses) tam uyaktır.'
    }
  ];

  // --- 1B. ŞİİR DÖRTLÜĞÜ / BEYİT → ŞAİR & DÖNEM AVCISI (36 KART) ---
  const BEYIT_DECK = [
    // İslamiyet Öncesi (3)
    {
      id: 'by_01',
      era: 'eski',
      eraLabel: 'İslamiyet Öncesi (Sagu)',
      lines: [
        'Alp Er Tunga öldü mü?',
        'Issız ajun kaldı mu?\nÖdlek öçin aldı mu?\nEmdi yürek yırtılur.'
      ],
      options: [
        'Anonim — İslamiyet Öncesi (Sagu)',
        'Yunus Emre — Tekke Edebiyatı (İlahi)',
        'Pir Sultan Abdal — Halk Edebiyatı (Koşma)',
        'Kaşgarlı Mahmut — Divan Edebiyatı (Gazel)'
      ],
      answer: 0,
      clue: '7’li hece ölçüsü, öz Türkçe ("ajun, ödlek, emdi") ve Alp Er Tunga’nın ölümü → İslamiyet Öncesi Sagu.'
    },
    {
      id: 'by_02',
      era: 'eski',
      eraLabel: 'İslamiyet Öncesi (Koşuk)',
      lines: [
        'Kar buz kamuğ erüşdi,',
        'Tağlar suvı akışdı,\nKökşin bulıt örüşdi,\nKayguk bolup egrişür.'
      ],
      options: [
        'Anonim — İslamiyet Öncesi (Koşuk)',
        'Karacaoğlan — Halk Edebiyatı (Semai)',
        'Dadaloğlu — Halk Edebiyatı (Koşma)',
        'Fuzuli — Divan Edebiyatı (Kaside)'
      ],
      answer: 0,
      clue: 'Bahar ve doğa sevinci, 7’li hece, "kamuğ, tağlar, bulıt" gibi Eski Türkçe sözcükler → Koşuk.'
    },
    {
      id: 'by_03',
      era: 'eski',
      eraLabel: 'İslamiyet Öncesi (Koşuk)',
      lines: [
        'Öpkem kelip ogradım,',
        'Arslanlayu kökredim,\nAlplar başın togradım,\nEmdi meni kim tutar?'
      ],
      options: [
        'Anonim — İslamiyet Öncesi (Koşuk)',
        'Köroğlu — Halk Edebiyatı (Koçaklama)',
        'Nef’i — Divan Edebiyatı (Fahriye)',
        'Mehmet Akif Ersoy — Bağımsız'
      ],
      answer: 0,
      clue: 'Yiğitlik teması, 7’li hece ölçüsü ve "öpkem, kökredim, togradım" gibi Eski Türkçe biçimler → Koşuk.'
    },

    // Halk Edebiyatı (5)
    {
      id: 'by_04',
      era: 'eski',
      eraLabel: 'Halk Edebiyatı (Tekke / İlahi)',
      lines: [
        'Bana seni gerek seni,',
        'Ben yürürüm yane yane,\nAşk boyadı beni kane.'
      ],
      options: [
        'Yunus Emre — Tekke-Tasavvuf (İlahi)',
        'Hacı Bayram Veli — Divan (Gazel)',
        'Karacaoğlan — Âşık Tarzı (Semai)',
        'Kaygusuz Abdal — Taşlama'
      ],
      answer: 0,
      clue: 'Sade Türkçe, ilahi aşk, "Bana seni gerek seni" nakaratı → Yunus Emre (İlahi).'
    },
    {
      id: 'by_05',
      era: 'eski',
      eraLabel: 'Halk Edebiyatı (Koşma)',
      lines: [
        'İncecikten bir kar yağar,',
        'Tozar Elif Elif diye.\nDeli gönül abdal olmuş\nGezer Elif Elif diye.'
      ],
      options: [
        'Karacaoğlan — Âşık Edebiyatı (Semai)',
        'Dadaloğlu — Koçaklama',
        'Yunus Emre — İlahi',
        'Aşık Veysel — Cumhuriyet Halk'
      ],
      answer: 0,
      clue: '8’li hece, sevgili adı ("Elif"), yalın ve lirik doğa-aşk söylemi → Karacaoğlan (Semai).'
    },
    {
      id: 'by_06',
      era: 'eski',
      eraLabel: 'Halk Edebiyatı (Koçaklama)',
      lines: [
        'Benden selam olsun Bolu Beyi’ne,',
        'Çıkıp şu dağlara yaslanmalıdır.'
      ],
      options: [
        'Köroğlu — Halk Edebiyatı (Koçaklama)',
        'Pir Sultan Abdal — Tekke (Nefes)',
        'Seyrani — Halk (Taşlama)',
        'Ziya Gökalp — Millî Edebiyat'
      ],
      answer: 0,
      clue: 'Bolu Beyi’ne meydan okuma, dağlar ve gür sesli yiğitlik → Köroğlu (Koçaklama).'
    },
    {
      id: 'by_07',
      era: 'eski',
      eraLabel: 'Halk Edebiyatı (Koçaklama)',
      lines: [
        'Kalktı göç eyledi Avşar elleri,',
        'Ağır ağır giden eller bizimdir.\nFerman padişahın dağlar bizimdir!'
      ],
      options: [
        'Dadaloğlu — Halk Edebiyatı (Koçaklama)',
        'Köroğlu — Halk Edebiyatı (Koçaklama)',
        'Karacaoğlan — Semai',
        'Bayburtlu Zihni — Koşma'
      ],
      answer: 0,
      clue: 'Avşar obaları ve "Ferman padişahın, dağlar bizimdir!" haykırışı → Dadaloğlu.'
    },
    {
      id: 'by_08',
      era: 'eski',
      eraLabel: 'Halk Edebiyatı (Cumhuriyet)',
      lines: [
        'Dost dost diye nicesine sarıldım,',
        'Benim sadık yârim kara topraktır.'
      ],
      options: [
        'Âşık Veysel — Halk Şiiri Geleneği',
        'Pir Sultan Abdal — 16. yy Tekke',
        'Yunus Emre — 13. yy Tasavvuf',
        'Cahit Sıtkı — Öz Şiir'
      ],
      answer: 0,
      clue: '11’li hece, toprak sevgisi ve "kara toprak" mazmunu → Âşık Veysel Şatıroğlu.'
    },

    // Divan Edebiyatı (5)
    {
      id: 'by_09',
      era: 'divan',
      eraLabel: 'Divan Edebiyatı (Gazel)',
      lines: [
        'Beni candan usandırdı cefâdan yâr usanmaz mı?',
        'Felekler yandı âhımdan murâdım şem’i yanmaz mı?'
      ],
      options: [
        'Fuzuli — 16. yy Divan (Gazel)',
        'Bâki — 16. yy Divan (Kaside)',
        'Nedim — 18. yy Divan (Şarkı)',
        'Nabi — 17. yy Divan (Hikemî)'
      ],
      answer: 0,
      clue: 'Azeri Türkçesi izi, ıstırap/kavuşamama ve lirik âşıkane eda → Fuzuli.'
    },
    {
      id: 'by_10',
      era: 'divan',
      eraLabel: 'Divan Edebiyatı (Gazel)',
      lines: [
        'Âvâzeyi bu âleme Dâvûd gibi sal,',
        'Bâki kalan bu kubbede bir hoş sadâ imiş.'
      ],
      options: [
        'Bâki — 16. yy Divan (Gazel)',
        'Fuzuli — 16. yy Divan (Gazel)',
        'Şeyh Galip — 18. yy Sebk-i Hindî',
        'Nef’i — 17. yy Divan (Kaside)'
      ],
      answer: 0,
      clue: 'Mahlasla yapılan tevriye ("Bâki"), kusursuz İstanbul Türkçesi ve rindane eda → Bâki.'
    },
    {
      id: 'by_11',
      era: 'divan',
      eraLabel: 'Divan Edebiyatı (Şarkı / Gazel)',
      lines: [
        'Gülüm şöyle, gülüm böyle, demektir yâre mu’tâdım,',
        'Seni ey gül, sever cânım ki cânâna hitâbımsın.\nGidelim serv-i revânım yürü Sa’dâbâd’a.'
      ],
      options: [
        'Nedim — 18. yy Divan (Lale Devri)',
        'Nabi — 17. yy Divan (Hikemî)',
        'Şeyh Galip — 18. yy Divan',
        'Bâki — 16. yy Divan'
      ],
      answer: 0,
      clue: 'Lale Devri eğlenceleri, "Sa’dâbâd" ve İstanbul yaşantısı → Nedim.'
    },
    {
      id: 'by_12',
      era: 'divan',
      eraLabel: 'Divan Edebiyatı (Hikemî Gazel)',
      lines: [
        'Sakın terk-i edebden kûy-i mahbûb-i Hudâ’dır bu,',
        'Nazargâh-ı İlâhî’dir makâm-ı Mustafâ’dır bu.'
      ],
      options: [
        'Nabi — 17. yy Divan (Hikemî Tarz)',
        'Nef’i — 17. yy Divan (Hiciv)',
        'Fuzuli — 16. yy Divan',
        'Taşlıcalı Yahya — 16. yy Mesnevi'
      ],
      answer: 0,
      clue: 'Öğüt verici, düşündürücü hikemî tarz ve naat duyarlığı → Nabi.'
    },
    {
      id: 'by_13',
      era: 'divan',
      eraLabel: 'Divan Edebiyatı (Kaside / Hiciv)',
      lines: [
        'Tahir efendi bana kelp demiş,',
        'İltifatı bu sözde zâhirdir.\nMâlikî mezhebim benim zira\nİtikadımca kelp tâhirdir.'
      ],
      options: [
        'Nef’i — 17. yy Divan (Hiciv)',
        'Bâki — 16. yy Divan',
        'Nedim — 18. yy Divan',
        'Şeyhî — 15. yy Divan'
      ],
      answer: 0,
      clue: 'Keskin mizah, zekice kelime oyunu ve sert hiciv geleneği → Nef’i (Sihâm-ı Kazâ).'
    },

    // Tanzimat (3)
    {
      id: 'by_14',
      era: 'tanzimat_milli',
      eraLabel: 'Tanzimat I. Dönem',
      lines: [
        'Görüp ahkâm-ı asrı münharif sıdk u selâmetten,',
        'Çekildik izzet ü ikbâl ile bâb-ı hükûmetten.'
      ],
      options: [
        'Namık Kemal — Tanzimat I. Dönem (Hürriyet Kasidesi)',
        'Ziya Paşa — Tanzimat I. Dönem (Terkib-i Bent)',
        'Şinasi — Tanzimat I. Dönem',
        'Abdülhak Hamit Tarhan — Tanzimat II. Dönem'
      ],
      answer: 0,
      clue: 'Eski nazım şekli (kaside) ile yeni kavramlar (hürriyet, hükümet, vatan) → Namık Kemal.'
    },
    {
      id: 'by_15',
      era: 'tanzimat_milli',
      eraLabel: 'Tanzimat I. Dönem',
      lines: [
        'Âyinesi iştir kişinin lâfa bakılmaz,',
        'Şahsın görünür rütbe-i aklı eserinde.'
      ],
      options: [
        'Ziya Paşa — Tanzimat I. Dönem (Terkib-i Bent)',
        'Namık Kemal — Tanzimat I. Dönem',
        'Recaizade Mahmut Ekrem — Tanzimat II. Dönem',
        'Tevfik Fikret — Servet-i Fünun'
      ],
      answer: 0,
      clue: 'Vecize (atasözü gibi) söyleyişler ve Terkib-i Bent geleneği → Ziya Paşa.'
    },
    {
      id: 'by_16',
      era: 'tanzimat_milli',
      eraLabel: 'Tanzimat II. Dönem',
      lines: [
        'Eyvâh! Ne yer, ne yâr kaldı,',
        'Gönlüm dolu âh ü zâr kaldı.\nŞimdi buradaydı, gitti elden,\nGitti ebede gelip ezelden.'
      ],
      options: [
        'Abdülhak Hamit Tarhan — Tanzimat II. Dönem (Makber)',
        'Recaizade Mahmut Ekrem — Tanzimat II. Dönem',
        'Tevfik Fikret — Servet-i Fünun',
        'Cahit Sıtkı Tarancı — Öz Şiir'
      ],
      answer: 0,
      clue: 'Metafizik ölüm acısı, eşin kaybı üzerine yazılan uzun ağıt → Abdülhak Hamit (Makber).'
    },

    // Servet-i Fünun (3)
    {
      id: 'by_17',
      era: 'tanzimat_milli',
      eraLabel: 'Servet-i Fünun',
      lines: [
        'Sarmış yine âfâkını bir dûd-ı muannid,',
        'Bir zulmet-i beyzâ ki peyâpey mütezâyid.\n...\nSisler içinde uyuyan İstanbul!'
      ],
      options: [
        'Tevfik Fikret — Servet-i Fünun (Sis)',
        'Cenap Şahabettin — Servet-i Fünun (Elhân-ı Şitâ)',
        'Yahya Kemal — Bağımsız',
        'Namık Kemal — Tanzimat I.'
      ],
      answer: 0,
      clue: 'İstanbul’a karanlık, sisli bir karamsarlıkla seslenme → Tevfik Fikret (Sis).'
    },
    {
      id: 'by_18',
      era: 'tanzimat_milli',
      eraLabel: 'Servet-i Fünun',
      lines: [
        'Bir beyaz lerze, bir dumanlı uçuş;',
        'Eşini gâib eyleyen bir kuş gibi kar\nGeçen eyyâm-ı nevbahârı arar.'
      ],
      options: [
        'Cenap Şahabettin — Servet-i Fünun (Elhân-ı Şitâ)',
        'Tevfik Fikret — Servet-i Fünun',
        'Ahmet Haşim — Fecriati',
        'Mehmet Akif Ersoy — Bağımsız'
      ],
      answer: 0,
      clue: 'Kar yağışını müzikal ritim ve ağır tamlamalarla ("lerze, eyyâm-ı nevbahâr") anlatan sembolist tablo → Cenap Şahabettin.'
    },
    {
      id: 'by_19',
      era: 'tanzimat_milli',
      eraLabel: 'Fecriati / Saf Şiir Öncüsü',
      lines: [
        'Ağır, ağır çıkacaksın bu merdivenlerden,',
        'Eteklerinde güneş rengi bir yığın yaprak,\nVe bir zaman bakacaksın semâya ağlayarak.'
      ],
      options: [
        'Ahmet Haşim — Fecriati (Merdiven)',
        'Cenap Şahabettin — Servet-i Fünun',
        'Yahya Kemal — Saf Şiir',
        'Ahmet Muhip Dıranas — Öz Şiir'
      ],
      answer: 0,
      clue: 'Akşam, kızıllık, hüzünlü sembolizm ve ömrün basamakları → Ahmet Haşim (Merdiven).'
    },

    // Millî Edebiyat (3)
    {
      id: 'by_20',
      era: 'tanzimat_milli',
      eraLabel: 'Millî Edebiyat',
      lines: [
        'Ben bir Türk’üm; dinim, cinsim uludur,',
        'Sinem, özüm ateş ile doludur.\nİnsan olan vatanının kuludur.'
      ],
      options: [
        'Mehmet Emin Yurdakul — Millî Edebiyat',
        'Ziya Gökalp — Millî Edebiyat',
        'Faruk Nafiz Çamlıbel — Beş Hececiler',
        'Arif Nihat Asya — Cumhuriyet'
      ],
      answer: 0,
      clue: 'Sade dil, "Ben bir Türk’üm" haykırışı ve didaktik millî şuur → Mehmet Emin Yurdakul.'
    },
    {
      id: 'by_21',
      era: 'tanzimat_milli',
      eraLabel: 'Millî Edebiyat',
      lines: [
        'Güzel dil Türkçe bize,',
        'Başka dil gece bize.\nİstanbul konuşması\nEn sâf, en ince bize.'
      ],
      options: [
        'Ziya Gökalp — Millî Edebiyat (Lisan)',
        'Mehmet Emin Yurdakul — Millî Edebiyat',
        'Ali Canip Yöntem — Millî Edebiyat',
        'Ömer Seyfettin — Genç Kalemler'
      ],
      answer: 0,
      clue: 'Hece ölçüsüyle dil bilinci ve "İstanbul Türkçesi" ilkesini öğretici biçimde aktarma → Ziya Gökalp.'
    },
    {
      id: 'by_22',
      era: 'tanzimat_milli',
      eraLabel: 'Millî Edebiyat / Bağımsız',
      lines: [
        'Ağlarım, ağlatamam; hissederim, söyleyemem;',
        'Dili yok kalbimin, ondan ne kadar bîzârım!'
      ],
      options: [
        'Mehmet Akif Ersoy — Bağımsız (Safahat)',
        'Yahya Kemal Beyatlı — Bağımsız',
        'Tevfik Fikret — Servet-i Fünun',
        'Ziya Paşa — Tanzimat'
      ],
      answer: 0,
      clue: 'Aruzla gerçekçi, içli, toplumsal ve vicdani söyleyiş → Mehmet Akif Ersoy.'
    },

    // Beş Hececiler (3)
    {
      id: 'by_23',
      era: 'tanzimat_milli',
      eraLabel: 'Beş Hececiler',
      lines: [
        'Başka sanat bilmeyiz karşımızda dururken',
        'Yazılmamış bir destan gibi Anadolu’muz.\nArkadaş, biz bu yolda türküler tuttururken\nSana uğurlar olsun… ayrılıyor yolumuz.'
      ],
      options: [
        'Faruk Nafiz Çamlıbel — Beş Hececiler (Sanat)',
        'Orhan Seyfi Orhon — Beş Hececiler',
        'Yusuf Ziya Ortaç — Beş Hececiler',
        'Ahmet Kutsi Tecer — Memleketçi Şiir'
      ],
      answer: 0,
      clue: 'Memleketçi edebiyatın manifestosu ("Sanat" şiiri) ve Anadolu vurgusu → Faruk Nafiz Çamlıbel.'
    },
    {
      id: 'by_24',
      era: 'tanzimat_milli',
      eraLabel: 'Beş Hececiler',
      lines: [
        'Yağız atlar kişnedi, meşin kırbaç şakladı,',
        'Bir dakika araba yerinde durakladı.\nNeden sonra sarsıldı altımda demir yaylar,\nGözlerimin önünden geçti kervansaraylar.'
      ],
      options: [
        'Faruk Nafiz Çamlıbel — Beş Hececiler (Han Duvarları)',
        'Orhan Seyfi Orhon — Beş Hececiler',
        'Yusuf Ziya Ortaç — Beş Hececiler',
        'Nâzım Hikmet — Toplumcu Gerçekçi'
      ],
      answer: 0,
      clue: '14’lü hece ölçüsü, Anadolu yolculuğu ve "kervansaraylar" tablosu → Faruk Nafiz Çamlıbel (Han Duvarları).'
    },
    {
      id: 'by_25',
      era: 'tanzimat_milli',
      eraLabel: 'Beş Hececiler',
      lines: [
        'Orda bir köy var, uzakta,',
        'O köy bizim köyümüzdür.\nGezmesek de, tozmasak da\nO köy bizim köyümüzdür.'
      ],
      options: [
        'Ahmet Kutsi Tecer — Memleketçi / Hece Geleneği',
        'Halit Fahri Ozansoy — Beş Hececiler',
        'Enis Behiç Koryürek — Beş Hececiler',
        'Cemal Süreya — İkinci Yeni'
      ],
      answer: 0,
      clue: 'Hece ölçüsüyle sade köy özlemi (Aşık Veysel’i edebiyata kazandıran şair) → Ahmet Kutsi Tecer.'
    },

    // Garip / I. Yeni (3)
    {
      id: 'by_26',
      era: 'cumhuriyet',
      eraLabel: 'Garip (I. Yeni)',
      lines: [
        'Hiçbir şeyden çekmedi dünyada',
        'Nasırdan çektiği kadar;\nHatta çirkin yaratıldığından bile\nO kadar müteessir değildi.'
      ],
      options: [
        'Orhan Veli Kanık — Garip (I. Yeni)',
        'Melih Cevdet Anday — Garip',
        'Cemal Süreya — İkinci Yeni',
        'Attila İlhan — Maviciler'
      ],
      answer: 0,
      clue: 'Ölçüsüz, uyaksız, sıradan insanın küçük derdini ("nasır") konu alan ironik şiir → Orhan Veli (Kitabe-i Seng-i Mezar).'
    },
    {
      id: 'by_27',
      era: 'cumhuriyet',
      eraLabel: 'Garip (I. Yeni)',
      lines: [
        'İstanbul’u dinliyorum, gözlerim kapalı;',
        'Önce hafiften bir rüzgâr esiyor;\nYavaş yavaş sallanıyor yapraklar ağaçlarda.'
      ],
      options: [
        'Orhan Veli Kanık — Garip (I. Yeni)',
        'Yahya Kemal Beyatlı — Öz Şiir',
        'Sait Faik Abasıyanık — Hikâye',
        'Edip Cansever — İkinci Yeni'
      ],
      answer: 0,
      clue: 'Günlük konuşma dili, tekrar eden dize ve serbest biçimde İstanbul sevgisi → Orhan Veli Kanık.'
    },
    {
      id: 'by_28',
      era: 'cumhuriyet',
      eraLabel: 'Garip (I. Yeni)',
      lines: [
        'Yaşamak güzel şey doğrusu,',
        'Üstelik hava da güzelse...\nHele gücün kuvvetin yerindeyse.'
      ],
      options: [
        'Melih Cevdet Anday — Garip (I. Yeni)',
        'Oktay Rifat — Garip',
        'Ece Ayhan — İkinci Yeni',
        'Necip Fazıl — Öz Şiir'
      ],
      answer: 0,
      clue: 'Yaşama sevinci, yalın konuşma dili ve Garip dönemi gündelik gözlemi → Melih Cevdet Anday (Rahatı Kaçan Ağaç dönemi).'
    },

    // İkinci Yeni (3)
    {
      id: 'by_29',
      era: 'cumhuriyet',
      eraLabel: 'İkinci Yeni',
      lines: [
        'Biliyorum sana giden yollar kapalı,',
        'Üstelik sen de hiçbir zaman sevmedin beni.\nÜvercinka... bir güvercin kanadı.'
      ],
      options: [
        'Cemal Süreya — İkinci Yeni',
        'Orhan Veli — Garip (I. Yeni)',
        'Faruk Nafiz — Beş Hececiler',
        'Yahya Kemal — Öz Şiir'
      ],
      answer: 0,
      clue: 'Soyut imge, özgün sözcük türetme ("Üvercinka") ve erotik-lirik yoğunluk → Cemal Süreya.'
    },
    {
      id: 'by_30',
      era: 'cumhuriyet',
      eraLabel: 'İkinci Yeni',
      lines: [
        'İkimiz birden sevinebiliriz göğe bakalım,',
        'Şu kaçamak ışıklardan, şu şeker kamışlarından\nBebe dişlerinden güneşlerden yanan otlardan.'
      ],
      options: [
        'Turgut Uyar — İkinci Yeni (Göğe Bakma Durağı)',
        'Edip Cansever — İkinci Yeni',
        'Sezai Karakoç — İkinci Yeni / Mistik',
        'Ahmet Haşim — Fecriati'
      ],
      answer: 0,
      clue: 'Alışılmamış bağdaştırmalar ("kaçamak ışıklar, bebe dişleri") ve uzun serbest dize → Turgut Uyar.'
    },
    {
      id: 'by_31',
      era: 'cumhuriyet',
      eraLabel: 'İkinci Yeni',
      lines: [
        'Adam yaşama sevinci içinde,',
        'Masaya anahtarlarını koydu.\nBakır kâseye çiçekleri koydu.'
      ],
      options: [
        'Edip Cansever — İkinci Yeni (Masa da Masaymış Ha)',
        'İlhan Berk — İkinci Yeni',
        'Melih Cevdet Anday — Garip',
        'Behçet Necatigil — Bağımsız'
      ],
      answer: 0,
      clue: 'Tekrarlanan eşya/durum kurgusu ve sürrealist-soyut yoğunlaşma → Edip Cansever.'
    },

    // Öz Şiir (3)
    {
      id: 'by_32',
      era: 'cumhuriyet',
      eraLabel: 'Öz Şiir (Saf Şiir)',
      lines: [
        'Yaş otuz beş! Yolun yarısı eder.',
        'Dante gibi ortasındayız ömrün.\nDelikanlı çağımızdaki cevher\nYalvarmak, yakarmak nafile bugün.'
      ],
      options: [
        'Cahit Sıtkı Tarancı — Öz Şiir',
        'Ahmet Hamdi Tanpınar — Öz Şiir',
        'Necip Fazıl Kısakürek — Öz Şiir',
        'Yahya Kemal Beyatlı — Öz Şiir'
      ],
      answer: 0,
      clue: 'Hece ölçüsü, yaşlanma ve ölüm kaygısı, Dante telmihi → Cahit Sıtkı Tarancı (Otuz Beş Yaş).'
    },
    {
      id: 'by_33',
      era: 'cumhuriyet',
      eraLabel: 'Öz Şiir (Saf Şiir)',
      lines: [
        'Ne içindeyim zamanın,',
        'Ne de büsbütün dışında;\nYekpâre, geniş bir ânın\nParçalanmaz akışında.'
      ],
      options: [
        'Ahmet Hamdi Tanpınar — Öz Şiir',
        'Cahit Sıtkı Tarancı — Öz Şiir',
        'Ziya Osman Saba — Yedi Meşaleciler',
        'Orhan Veli — Garip'
      ],
      answer: 0,
      clue: 'Bütünlüklü zaman, rüya ve musiki estetiği → Ahmet Hamdi Tanpınar.'
    },
    {
      id: 'by_34',
      era: 'cumhuriyet',
      eraLabel: 'Öz Şiir (Saf Şiir)',
      lines: [
        'Sokaktayım, kimsesiz bir sokak ortasında;',
        'Yürüyorum, arkama bakmadan yürüyorum.\nYolumun karanlığa saplanan noktasında\nSanki beni bekleyen bir hayal görüyorum.'
      ],
      options: [
        'Necip Fazıl Kısakürek — Öz Şiir (Kaldırımlar)',
        'Ahmet Muhip Dıranas — Öz Şiir',
        'Yahya Kemal Beyatlı — Öz Şiir',
        'Ece Ayhan — İkinci Yeni'
      ],
      answer: 0,
      clue: '14’lü hece, yalnızlık, gece/karanlık ve ürpertici iç dünya → Necip Fazıl (Kaldırımlar).'
    },

    // Toplumcu Gerçekçi (2)
    {
      id: 'by_35',
      era: 'cumhuriyet',
      eraLabel: 'Toplumcu Gerçekçi',
      lines: [
        'Mavi gözlü bir devdi.',
        'Minnacık bir kadın sevdi.\nKadının hayali minnacık bir evdi,\nBahçesinde ebruliii hanımeli açan bir ev.'
      ],
      options: [
        'Nâzım Hikmet — Toplumcu Gerçekçi',
        'Rıfat Ilgaz — Toplumcu Gerçekçi',
        'Ahmed Arif — Toplumcu Gerçekçi',
        'Attila İlhan — Maviciler'
      ],
      answer: 0,
      clue: 'Serbest nazım, basamaklı dizeler ve güçlü lirizm-görüntü → Nâzım Hikmet Ran.'
    },
    {
      id: 'by_36',
      era: 'cumhuriyet',
      eraLabel: 'Toplumcu Gerçekçi',
      lines: [
        'Terk etmedi sevdan beni,',
        'Aç kaldım, susuz kaldım,\nHayın, karanlıktı gece,\nCan garip, can suskun...'
      ],
      options: [
        'Ahmed Arif — Toplumcu Gerçekçi',
        'Nâzım Hikmet — Toplumcu Gerçekçi',
        'Cemal Süreya — İkinci Yeni',
        'Hasan Hüseyin Korkmazgil — Toplumcu'
      ],
      answer: 0,
      clue: 'Doğu Anadolu türkü dili, sert ve yakıcı sevda-direniş lirizmi → Ahmed Arif (Hasretinden Prangalar Eskittim).'
    }
  ];

  // --- 1C. EDEBİYATIN İLKLERİ (31) + YAZAR LAKAPLARI (27) = 58 KART ---
  const ILKLER_DECK = [
    // ---- İLKLER (31) ----
    { id: 'il_01', sub: 'ilk', front: 'İlk yerli romanımız hangisidir?', back: 'Taaşşuk-ı Talat ve Fitnat — Şemsettin Sami', note: 'Tanzimat 1. Dönem’de (1872) yayımlanan ilk yerli Türk romanıdır.' },
    { id: 'il_02', sub: 'ilk', front: 'İlk edebî romanımız hangisidir?', back: 'İntibah — Namık Kemal', note: 'İlk adı "Son Pişmanlık" olup romantizmin etkisindedir.' },
    { id: 'il_03', sub: 'ilk', front: 'İlk realist romanımız hangisidir?', back: 'Araba Sevdası — Recaizade Mahmut Ekrem', note: 'Yanlış Batılılaşmayı (Bihruz Bey) ironiyle ele alır.' },
    { id: 'il_04', sub: 'ilk', front: 'İlk psikolojik romanımız hangisidir?', back: 'Eylül — Mehmet Rauf', note: 'Servet-i Fünun dönemindedir (Suat, Süreyya, Necip).' },
    { id: 'il_05', sub: 'ilk', front: 'İlk psikolojik roman denemesi ve ilk tezli roman hangisidir?', back: 'Zehra — Nabizade Nazım', note: 'Kıskançlık temasını natüralizm-realizm etkisiyle işler.' },
    { id: 'il_06', sub: 'ilk', front: 'İlk köy romanımız hangisidir?', back: 'Karabibik — Nabizade Nazım', note: 'Antalya’nın Beymelik köyünü gözlemci bir dille anlatır.' },
    { id: 'il_07', sub: 'ilk', front: 'İlk tarihî romanımız hangisidir?', back: 'Cezmi — Namık Kemal', note: '16. yüzyıl Osmanlı–İran savaşlarını konu alır.' },
    { id: 'il_08', sub: 'ilk', front: 'İlk çeviri romanımız hangisidir?', back: 'Telemak — Yusuf Kamil Paşa (Fénelon’dan)', note: '1859’da Fransızcadan çevrilen ilk romandır.' },
    { id: 'il_09', sub: 'ilk', front: 'İlk polisiye romanımız hangisidir?', back: 'Esrâr-ı Cinâyât — Ahmet Mithat Efendi', note: 'Türk edebiyatında polisiye türünün ilk örneğidir.' },
    { id: 'il_10', sub: 'ilk', front: 'Batılı anlamda ilk modern romanımız hangisidir?', back: 'Mai ve Siyah / Aşk-ı Memnu — Halit Ziya Uşaklıgil', note: 'Teknik bakımdan kusursuz ilk modern romanlar Servet-i Fünun’da verilmiştir.' },
    { id: 'il_11', sub: 'ilk', front: 'İlk makale örneğimiz hangisidir?', back: 'Tercümân-ı Ahvâl Mukaddimesi — Şinasi', note: '1860’ta ilk özel gazetenin giriş yazısı olarak yayımlandı.' },
    { id: 'il_12', sub: 'ilk', front: 'İlk yerli tiyatro (yazılan ilk oyun) hangisidir?', back: 'Şair Evlenmesi — Şinasi', note: 'Görücü usulü evliliği eleştiren tek perdelik töre komedisidir.' },
    { id: 'il_13', sub: 'ilk', front: 'Sahnelenen ilk tiyatro oyunumuz hangisidir?', back: 'Vatan yahut Silistre — Namık Kemal', note: '1873’te Güllü Agop Tiyatrosu’nda sahnelendi.' },
    { id: 'il_14', sub: 'ilk', front: 'İlk özel gazetemiz hangisidir?', back: 'Tercümân-ı Ahvâl (1860) — Şinasi & Agâh Efendi', note: 'Türk gazeteciliğinde özel girişimin başlangıcıdır.' },
    { id: 'il_15', sub: 'ilk', front: 'İlk yarı resmî gazetemiz hangisidir?', back: 'Ceride-i Havadis (1840) — William Churchill', note: 'Yarı resmî nitelikli ilk gazetedir.' },
    { id: 'il_16', sub: 'ilk', front: 'İlk resmî gazetemiz hangisidir?', back: 'Takvim-i Vakayi (1831)', note: 'II. Mahmut döneminde çıkarılan ilk Türkçe resmî gazetedir.' },
    { id: 'il_17', sub: 'ilk', front: 'İlk edebî eleştiri eserimiz hangisidir?', back: 'Tahrib-i Harâbât — Namık Kemal', note: 'Ziya Paşa’nın "Harâbât" antolojisini eleştirir.' },
    { id: 'il_18', sub: 'ilk', front: 'İlk hikâye kitabımız hangisidir?', back: 'Letâif-i Rivâyât — Ahmet Mithat Efendi', note: 'Geleneksel anlatımla modern hikâye arasında köprü kurar.' },
    { id: 'il_19', sub: 'ilk', front: 'Batılı anlamda ilk modern hikâye kitabımız hangisidir?', back: 'Küçük Şeyler — Sami Paşazade Sezai', note: 'Realizm etkisindeki ilk çağdaş öykü kitabıdır.' },
    { id: 'il_20', sub: 'ilk', front: 'Türk edebiyatında ilk anı (hatırat) örneği hangisidir?', back: 'Babürnâme — Babür Şah', note: 'Çağatay Türkçesiyle yazılmış ilk büyük anı kitabıdır.' },
    { id: 'il_21', sub: 'ilk', front: 'İlk gezi yazısı (seyahatname) örneğimiz hangisidir?', back: 'Mir’âtü’l-Memâlik — Seydi Ali Reis', note: '16. yüzyılda Hindistan dönüşü maceralarını anlatır.' },
    { id: 'il_22', sub: 'ilk', front: 'İlk bibliyografya eserimiz hangisidir?', back: 'Keşfü’z-Zünûn — Kâtip Çelebi', note: 'Binlerce Arapça, Farsça ve Türkçe eseri tanıtan dev kaynaktır.' },
    { id: 'il_23', sub: 'ilk', front: 'İlk antoloji (şiir seçkisi) eserimiz hangisidir?', back: 'Harâbât — Ziya Paşa', note: 'Üç ciltlik Divan şiiri antolojisidir.' },
    { id: 'il_24', sub: 'ilk', front: 'İlk Türkçe sözlük hangisidir?', back: 'Dîvânu Lugâti’t-Türk — Kaşgarlı Mahmut (1072–1074)', note: 'Türkçenin Arapça kadar zengin olduğunu kanıtlamak için yazıldı.' },
    { id: 'il_25', sub: 'ilk', front: 'Türk edebiyatındaki ilk şairler tezkiresi hangisidir?', back: 'Mecâlisü’n-Nefâis — Ali Şîr Nevâî', note: '15. yüzyılda Çağatay sahasında yazılmıştır.' },
    { id: 'il_26', sub: 'ilk', front: 'İlk pastoral şiirimiz hangisidir?', back: 'Sahra — Abdülhak Hamit Tarhan', note: 'Doğa ve kır yaşamını yücelten Tanzimat 2. Dönem şiiridir.' },
    { id: 'il_27', sub: 'ilk', front: 'İlk mensur şiir örneklerimiz hangisidir?', back: 'Mensur Şiirler — Halit Ziya Uşaklıgil', note: 'Ölçü ve uyaksız, şiirsel düzyazı türünün ilk eseridir.' },
    { id: 'il_28', sub: 'ilk', front: 'İlk kafiyesiz şiirimiz hangisidir?', back: 'Validem — Abdülhak Hamit Tarhan', note: 'Biçimde kuralsızlık arayan yenilikçi Tanzimat 2. Dönem şiiridir.' },
    { id: 'il_29', sub: 'ilk', front: 'Türk edebiyatının ilk siyasetnamesi hangisidir?', back: 'Kutadgu Bilig — Yusuf Has Hacip (1069)', note: 'Alegorik dört karakterle ideal devlet yönetimini anlatır.' },
    { id: 'il_30', sub: 'ilk', front: 'Türk edebiyatında ilk fabl örneği hangisidir?', back: 'Harnâme — Şeyhî', note: '15. yüzyılda yazılmış hiciv yüklü alegorik mesnevidir.' },
    { id: 'il_31', sub: 'ilk', front: 'İlk köy şiirimiz hangisidir?', back: 'Köylü Kızların Şarkısı — Muallim Naci', note: 'Sade dili ve köy temasıyla öne çıkar.' },

    // ---- LAKAPLAR & ÜNVANLAR (27) ----
    { id: 'lk_01', sub: 'lakap', front: '"Sultanü’ş-Şuara" (Şairler Sultanı) kimdir?', back: 'Bâki', note: '16. yy Divan şiirinin rindane gazel üstadıdır.' },
    { id: 'lk_02', sub: 'lakap', front: '"Vatan Şairi" kimdir?', back: 'Namık Kemal', note: 'Vatan, millet ve hürriyet kavramlarını edebiyatımıza taşıdı.' },
    { id: 'lk_03', sub: 'lakap', front: '"Yazı Makinesi" lakaplı yazar kimdir?', back: 'Ahmet Mithat Efendi', note: '200’den fazla eser yazarak halkı eğitmeyi amaçladı.' },
    { id: 'lk_04', sub: 'lakap', front: '"Şair-i Azam" (En Büyük Şair) kimdir?', back: 'Abdülhak Hamit Tarhan', note: 'Tanzimat 2. Dönem’in metafizik ve yenilikçi şairidir.' },
    { id: 'lk_05', sub: 'lakap', front: '"Üstat" lakabıyla anılan Tanzimat 2. Dönem sanatçısı kimdir?', back: 'Recaizade Mahmut Ekrem', note: 'Servet-i Fünun’un kurulmasına öncülük etti.' },
    { id: 'lk_06', sub: 'lakap', front: '"Sokağı Edebiyata Getiren Yazar" kimdir?', back: 'Hüseyin Rahmi Gürpınar', note: 'Natüralist gözlemle İstanbul sokak dilini romanlaştırdı.' },
    { id: 'lk_07', sub: 'lakap', front: '"Bayrak Şairi" kimdir?', back: 'Arif Nihat Asya', note: 'Bir Bayrak Rüzgâr Bekliyor adlı eseriyle tanınır.' },
    { id: 'lk_08', sub: 'lakap', front: '"Halikarnas Balıkçısı" kimdir?', back: 'Cevat Şakir Kabaağaçlı', note: 'Ege ve Akdeniz denizcilerini anlattığı hikâye ve romanlarıyla ünlüdür.' },
    { id: 'lk_09', sub: 'lakap', front: '"İstanbul Şairi" kimdir?', back: 'Yahya Kemal Beyatlı', note: 'Kendi Gök Kubbemiz’de İstanbul’u ve tarihî estetiği işledi.' },
    { id: 'lk_10', sub: 'lakap', front: '"Destan Şairi" olarak anılan Cumhuriyet şairi kimdir?', back: 'Fazıl Hüsnü Dağlarca', note: 'Üç Şehitler Destanı ve Çocuk ve Allah ile tanınır.' },
    { id: 'lk_11', sub: 'lakap', front: '"Evler Şairi" kimdir?', back: 'Behçet Necatigil', note: 'Orta hâlli aile yaşamını ve ev içi dünyasını işledi.' },
    { id: 'lk_12', sub: 'lakap', front: '"Ölüm Şairi" olarak bilinen şair kimdir?', back: 'Cahit Sıtkı Tarancı', note: 'Otuz Beş Yaş şiiriyle yaşlanma ve ölüm temasını ölümsüzleştirdi.' },
    { id: 'lk_13', sub: 'lakap', front: '"Çamdeviren" takma adını kullanan şair kimdir?', back: 'Faruk Nafiz Çamlıbel', note: 'Akbaba dergisindeki mizahi yazılarında Çamdeviren adını kullandı.' },
    { id: 'lk_14', sub: 'lakap', front: '"Kaldırımlar Şairi" kimdir?', back: 'Necip Fazıl Kısakürek', note: 'Kaldırımlar şiiriyle mistik ve metafizik bunalımı işledi.' },
    { id: 'lk_15', sub: 'lakap', front: '"Kirpi" takma adını kullanan yazar kimdir?', back: 'Refik Halit Karay', note: 'Mizahi-eleştirel yazılarını "Kirpi’nin Dedikleri"nde topladı.' },
    { id: 'lk_16', sub: 'lakap', front: '"Server Bedi" takma adıyla polisiye roman yazan kimdir?', back: 'Peyami Safa', note: 'Cingöz Recai serisini Server Bedi adıyla kaleme aldı.' },
    { id: 'lk_17', sub: 'lakap', front: '"Millî Şair" kimdir?', back: 'Mehmet Emin Yurdakul', note: 'Cenge Giderken şiiriyle Millî Edebiyat’ın öncüsü oldu.' },
    { id: 'lk_18', sub: 'lakap', front: '"İstiklâl Şairi" kimdir?', back: 'Mehmet Akif Ersoy', note: 'İstiklâl Marşı’mızın ve Safahat’ın şairidir.' },
    { id: 'lk_19', sub: 'lakap', front: '"Akşam Şairi" kimdir?', back: 'Ahmet Haşim', note: 'Gün batımı, göller ve belirsizlik sembolizminin ustasıdır.' },
    { id: 'lk_20', sub: 'lakap', front: '"Zaman ve Rüya Şairi" kimdir?', back: 'Ahmet Hamdi Tanpınar', note: 'Bursa’da Zaman, Huzur ve Saatleri Ayarlama Enstitüsü’nün yazarıdır.' },
    { id: 'lk_21', sub: 'lakap', front: '"Lale Devri Şairi" kimdir?', back: 'Nedim', note: '18. yy İstanbul eğlencelerini ve şarkı türünü zirveye taşıdı.' },
    { id: 'lk_22', sub: 'lakap', front: '"Hiciv ve Kaside Üstadı" Divan şairi kimdir?', back: 'Nef’i', note: 'Sihâm-ı Kazâ hicivleri ve abartılı kasideleriyle ünlüdür.' },
    { id: 'lk_23', sub: 'lakap', front: '"Hikemî Tarzın Öncüsü" Divan şairi kimdir?', back: 'Nabi', note: 'Düşündürücü, öğretici ve atasözüne yakın söyleyişin temsilcisidir.' },
    { id: 'lk_24', sub: 'lakap', front: '"Aşk ve Izdırap Şairi" kimdir?', back: 'Fuzuli', note: 'Tasavvufi aşkın acısını lirik gazellerle (ve Leyla vü Mecnun’la) işledi.' },
    { id: 'lk_25', sub: 'lakap', front: '"Mavi Gözlü Dev" olarak bilinen şair kimdir?', back: 'Nâzım Hikmet Ran', note: 'Türk şiirine serbest nazmı ve toplumcu gerçekçiliği yerleştirdi.' },
    { id: 'lk_26', sub: 'lakap', front: '"Çukurova / Toroslar Romancısı" kimdir?', back: 'Yaşar Kemal', note: 'İnce Memed ile Çukurova doğasını destansı dille dünyaya tanıttı.' },
    { id: 'lk_27', sub: 'lakap', front: '"İstanbul Öykücüsü" kimdir?', back: 'Sait Faik Abasıyanık', note: 'Burgazada, balıkçılar ve sıradan insanı durum öyküsüyle anlattı.' }
  ];

  // =========================================================================
  // 2. STATE & PERSISTENCE (yks_ea_edebiyat_camp_v1)
  // =========================================================================

  function createEmptyState() {
    return {
      version: 1,
      updatedAt: 0,
      sanatlar: {},
      beyit: {},
      ilkler: {}
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyState();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return createEmptyState();
      return {
        version: 1,
        updatedAt: Number(parsed.updatedAt) || 0,
        sanatlar: (parsed.sanatlar && typeof parsed.sanatlar === 'object') ? parsed.sanatlar : {},
        beyit: (parsed.beyit && typeof parsed.beyit === 'object') ? parsed.beyit : {},
        ilkler: (parsed.ilkler && typeof parsed.ilkler === 'object') ? parsed.ilkler : {}
      };
    } catch (e) {
      return createEmptyState();
    }
  }

  function saveState(state) {
    try {
      state.version = 1;
      state.updatedAt = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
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

  // =========================================================================
  // 3. PROGRESS & STATS API
  // =========================================================================

  function getStats() {
    const st = loadState();
    const sanatTotal = SANATLAR_DECK.length;
    const sanatOnlyTotal = SANATLAR_DECK.filter((c) => c.sub === 'sanat').length;
    const uyakOnlyTotal = SANATLAR_DECK.filter((c) => c.sub === 'uyak').length;
    let sanatCorrect = 0;
    let sanatAttempted = 0;
    SANATLAR_DECK.forEach((c) => {
      const rec = st.sanatlar[c.id];
      if (rec) {
        sanatAttempted++;
        if (rec.status === 'correct') sanatCorrect++;
      }
    });

    const beyitTotal = BEYIT_DECK.length;
    let beyitCorrect = 0;
    let beyitAttempted = 0;
    BEYIT_DECK.forEach((c) => {
      const rec = st.beyit[c.id];
      if (rec) {
        beyitAttempted++;
        if (rec.status === 'correct') beyitCorrect++;
      }
    });

    const ilklerTotal = ILKLER_DECK.length;
    const ilkOnlyTotal = ILKLER_DECK.filter((c) => c.sub === 'ilk').length;
    const lakapOnlyTotal = ILKLER_DECK.filter((c) => c.sub === 'lakap').length;
    let ilklerKnown = 0;
    let ilklerRepeat = 0;
    ILKLER_DECK.forEach((c) => {
      const rec = st.ilkler[c.id];
      if (rec) {
        if (rec.status === 'known') ilklerKnown++;
        else if (rec.status === 'repeat') ilklerRepeat++;
      }
    });

    const totalItems = sanatTotal + beyitTotal + ilklerTotal;
    const totalMastered = sanatCorrect + beyitCorrect + ilklerKnown;
    const pct = (n, d) => (d > 0 ? Math.round((n / d) * 100) : 0);

    return {
      totalItems,
      totalMastered,
      overallPercent: pct(totalMastered, totalItems),
      sanatlar: {
        total: sanatTotal,
        sanatCount: sanatOnlyTotal,
        uyakCount: uyakOnlyTotal,
        attempted: sanatAttempted,
        mastered: sanatCorrect,
        percent: pct(sanatCorrect, sanatTotal)
      },
      beyit: {
        total: beyitTotal,
        attempted: beyitAttempted,
        mastered: beyitCorrect,
        percent: pct(beyitCorrect, beyitTotal)
      },
      ilkler: {
        total: ilklerTotal,
        ilkCount: ilkOnlyTotal,
        lakapCount: lakapOnlyTotal,
        known: ilklerKnown,
        repeat: ilklerRepeat,
        percent: pct(ilklerKnown, ilklerTotal)
      }
    };
  }

  function getProgress() {
    return loadState();
  }

  // =========================================================================
  // 4. ACTIVE SESSION STATE (FULL-SCREEN OVERLAY)
  // =========================================================================

  let session = {
    mode: null,          // 'sanatlar' | 'beyit' | 'ilkler'
    subFilter: 'all',    // sanatlar: 'sanat'|'uyak'|'mix' | beyit: 'all'|'eski'|'divan'|'tanzimat_milli'|'cumhuriyet' | ilkler: 'ilk'|'lakap'|'all'
    onlyRepeat: false,
    queue: [],
    index: 0,
    answered: false,
    selectedOpt: -1,
    flipped: false,
    roundCorrect: 0,
    roundWrong: 0,
    wrongIds: [],
    finished: false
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
    ov.className = 'fixed inset-0 z-[75] hidden flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 overflow-y-auto overflow-x-hidden';
    document.body.appendChild(ov);
    return ov;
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

  function buildQueue(mode, subFilter, onlyRepeat, customIds) {
    let base = [];
    if (mode === 'sanatlar') {
      base = SANATLAR_DECK.slice();
      if (subFilter === 'sanat') base = base.filter((c) => c.sub === 'sanat');
      else if (subFilter === 'uyak') base = base.filter((c) => c.sub === 'uyak');
    } else if (mode === 'beyit') {
      base = BEYIT_DECK.slice();
      if (subFilter && subFilter !== 'all') base = base.filter((c) => c.era === subFilter);
    } else if (mode === 'ilkler') {
      const st = loadState();
      base = ILKLER_DECK.slice();
      if (subFilter === 'ilk') base = base.filter((c) => c.sub === 'ilk');
      else if (subFilter === 'lakap') base = base.filter((c) => c.sub === 'lakap');
      if (onlyRepeat) base = base.filter((c) => st.ilkler[c.id] && st.ilkler[c.id].status === 'repeat');
    }

    if (Array.isArray(customIds) && customIds.length > 0) {
      const idSet = new Set(customIds);
      base = base.filter((c) => idSet.has(c.id));
    }
    if (mode === 'sanatlar' || mode === 'beyit') {
      base = base.map((c) => {
        const indices = shuffle(c.options.map((_, i) => i));
        return Object.assign({}, c, {
          options: indices.map((idx) => c.options[idx]),
          answer: indices.indexOf(c.answer)
        });
      });
    }
    return base;
  }

  function openMode(mode, opts) {
    if (!['sanatlar', 'beyit', 'ilkler'].includes(mode)) return;
    const options = opts || {};
    const defaultSub = mode === 'sanatlar' ? 'mix' : mode === 'ilkler' ? 'ilk' : 'all';
    const subFilter = options.subFilter || defaultSub;
    const onlyRepeat = Boolean(options.onlyRepeat);
    const shouldShuffle = options.shuffle !== false;
    let queue = buildQueue(mode, subFilter, onlyRepeat, options.customIds);
    if (shouldShuffle && mode !== 'ilkler') queue = shuffle(queue);
    if (options.forceShuffle) queue = shuffle(queue);

    session = {
      mode,
      subFilter,
      onlyRepeat,
      queue,
      index: 0,
      answered: false,
      selectedOpt: -1,
      flipped: false,
      roundCorrect: 0,
      roundWrong: 0,
      wrongIds: [],
      finished: false
    };

    if (typeof document !== 'undefined') {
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
  }

  // =========================================================================
  // 5. FULL-SCREEN OVERLAY RENDERERS
  // =========================================================================

  function renderTopBar(title, subtitle, rightBadge) {
    return `
      <header class="sticky top-0 z-10 border-b border-slate-200/80 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div class="mx-auto flex min-h-[64px] w-full max-w-3xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div class="flex min-w-0 items-center gap-3">
            <button type="button" id="ecCloseBtn" class="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-[15px] font-bold text-slate-800 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 transition">
              ← Kapat
            </button>
            <div class="min-w-0">
              <h2 class="truncate text-[16px] sm:text-lg font-extrabold text-slate-900 dark:text-white">${title}</h2>
              <p class="truncate text-xs sm:text-sm text-slate-500 dark:text-slate-400">${subtitle}</p>
            </div>
          </div>
          <span class="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-xs sm:text-sm font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">${rightBadge}</span>
        </div>
      </header>
    `;
  }

  function renderSummaryCard(title, correct, wrong, total, wrongIds, restartLabel) {
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    return `
      <div class="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-3xl dark:bg-emerald-950/60">🏆</div>
        <div>
          <h3 class="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">${title}</h3>
          <p class="mt-1 text-[15px] text-slate-600 dark:text-slate-300">Bu turda <strong>%${pct}</strong> başarı yakaladın.</p>
        </div>
        <div class="mx-auto grid max-w-md grid-cols-3 gap-3">
          <div class="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/40">
            <div class="text-xs font-bold text-emerald-700 dark:text-emerald-300">Doğru</div>
            <div class="mt-1 text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">${correct}</div>
          </div>
          <div class="rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40">
            <div class="text-xs font-bold text-rose-700 dark:text-rose-300">Yanlış</div>
            <div class="mt-1 text-2xl font-extrabold text-rose-700 dark:text-rose-300">${wrong}</div>
          </div>
          <div class="rounded-xl bg-indigo-50 p-3 dark:bg-indigo-950/40">
            <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300">Toplam</div>
            <div class="mt-1 text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">${total}</div>
          </div>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-3 pt-1">
          ${wrongIds.length > 0 ? `<button type="button" id="ecRetryWrongBtn" class="min-h-[48px] rounded-xl bg-rose-600 px-5 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:bg-rose-700 transition">🔁 Yanlışları Tekrarla (${wrongIds.length})</button>` : ''}
          <button type="button" id="ecRestartBtn" class="min-h-[48px] rounded-xl bg-indigo-600 px-5 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:bg-indigo-700 transition">${restartLabel || '↻ Baştan Başla'}</button>
          <button type="button" id="ecDoneCloseBtn" class="min-h-[48px] rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-[15px] font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 transition">Lobiye Dön</button>
        </div>
      </div>
    `;
  }

  function renderVerseLinesHtml(card, revealHighlight) {
    if (card.sub === 'uyak' && Array.isArray(card.segments)) {
      return card.segments.map((seg) => {
        if (!revealHighlight) {
          return `<div class="leading-relaxed">${escapeHtml(seg.pre + seg.uyak + seg.redif)}</div>`;
        }
        const preHtml = escapeHtml(seg.pre);
        const uyakHtml = seg.uyak
          ? `<span class="ed-uyak-hl rounded px-1 py-0.5 font-extrabold bg-emerald-200 text-emerald-950 dark:bg-emerald-700/85 dark:text-emerald-50" title="Uyak">${escapeHtml(seg.uyak)}</span>`
          : '';
        const redifHtml = seg.redif
          ? `<mark class="ed-redif-hl rounded px-1 py-0.5 font-extrabold bg-amber-200 text-amber-950 dark:bg-amber-400 dark:text-slate-950" title="Redif">${escapeHtml(seg.redif)}</mark>`
          : '';
        return `<div class="leading-relaxed">${preHtml}${uyakHtml}${redifHtml}</div>`;
      }).join('');
    }

    return (card.lines || []).map((ln) => `<div class="whitespace-pre-line leading-relaxed">${escapeHtml(ln)}</div>`).join('');
  }

  function renderSanatlarBody(stats) {
    const subTabs = [
      { id: 'sanat', label: `🎭 Söz Sanatları (${stats.sanatlar.sanatCount})` },
      { id: 'uyak', label: `🎵 Uyak & Redif (${stats.sanatlar.uyakCount})` },
      { id: 'mix', label: `🔀 Karışık (${stats.sanatlar.total})` }
    ];

    const filterBar = `
      <div class="flex flex-wrap gap-2">
        ${subTabs.map((t) => {
          const active = session.subFilter === t.id;
          const cls = active
            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-800';
          return `<button type="button" data-ec-sub="${t.id}" class="min-h-[44px] rounded-xl border px-4 py-2 text-[15px] font-bold transition ${cls}">${t.label}</button>`;
        }).join('')}
      </div>
    `;

    if (session.finished || session.index >= session.queue.length) {
      return `
        ${filterBar}
        ${renderSummaryCard('Söz Sanatları & Uyak–Redif Turu Bitti!', session.roundCorrect, session.roundWrong, session.queue.length, session.wrongIds, '↻ Yeni Tur Başlat')}
      `;
    }

    const card = session.queue[session.index];
    const progressPct = Math.round(((session.index + (session.answered ? 1 : 0)) / Math.max(1, session.queue.length)) * 100);
    const isUyak = card.sub === 'uyak';

    const legendHtml = isUyak && session.answered ? `
      <div class="mt-3 flex flex-wrap items-center gap-3 text-sm font-bold">
        <span class="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-2.5 py-1 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-200">
          <span class="inline-block h-3 w-3 rounded bg-emerald-500"></span> Yeşil: Uyak
        </span>
        <span class="inline-flex items-center gap-1.5 rounded-lg bg-amber-100 px-2.5 py-1 text-amber-950 dark:bg-amber-900/50 dark:text-amber-200">
          <span class="inline-block h-3 w-3 rounded bg-amber-400"></span> Sarı: Redif
        </span>
      </div>
    ` : '';

    const optionsHtml = card.options.map((opt, i) => {
      const letters = ['A', 'B', 'C', 'D'];
      let cls = 'border-slate-200 bg-white text-slate-900 hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-indigo-500 dark:hover:bg-slate-800';
      if (session.answered) {
        if (i === card.answer) {
          cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100 ring-1 ring-emerald-400';
        } else if (i === session.selectedOpt && i !== card.answer) {
          cls = 'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/60 dark:text-rose-100';
        } else {
          cls = 'border-slate-200 bg-slate-50 text-slate-500 opacity-75 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400';
        }
      }
      return `
        <button type="button" data-ec-opt="${i}" ${session.answered ? 'disabled' : ''} class="flex min-h-[52px] w-full items-center gap-3 rounded-xl border p-3.5 text-left text-[15px] sm:text-base font-semibold transition ${cls}">
          <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-200">${letters[i]}</span>
          <span class="min-w-0 break-words">${escapeHtml(opt)}</span>
        </button>
      `;
    }).join('');

    const feedbackHtml = session.answered ? `
      <div class="rounded-2xl border p-4 sm:p-5 space-y-3 ${session.selectedOpt === card.answer ? 'border-emerald-300 bg-emerald-50/90 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100' : 'border-rose-300 bg-rose-50/90 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100'}">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="text-[16px] font-extrabold">${session.selectedOpt === card.answer ? '✅ Harika! Doğru cevap.' : '❌ Yanlış — doğru cevap işaretlendi.'}</p>
          <span class="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-extrabold text-slate-700 dark:bg-slate-900/70 dark:text-slate-200">${escapeHtml(card.topic)}</span>
        </div>
        <p class="text-[15px] leading-relaxed">${escapeHtml(card.explanation)}</p>
        <div class="pt-1">
          <button type="button" id="ecNextBtn" class="min-h-[48px] w-full sm:w-auto rounded-xl bg-indigo-600 px-6 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:bg-indigo-700 transition">
            ${session.index + 1 >= session.queue.length ? 'Sonucu Gör →' : 'Sonraki Soru →'}
          </button>
        </div>
      </div>
    ` : '';

    return `
      ${filterBar}
      <div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div class="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300" style="width:${progressPct}%"></div>
      </div>
      <div class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="rounded-full px-3 py-1 text-xs sm:text-sm font-extrabold ${isUyak ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300'}">
            ${isUyak ? '🎵 Uyak & Redif' : '🎭 Söz Sanatı'}
          </span>
          <span class="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">Doğru: ${session.roundCorrect} · Yanlış: ${session.roundWrong}</span>
        </div>

        <div class="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 sm:p-5 dark:border-amber-900/50 dark:bg-amber-950/20">
          <div class="font-serif text-lg sm:text-xl font-semibold text-slate-900 dark:text-amber-50 space-y-1 break-words">
            ${renderVerseLinesHtml(card, session.answered)}
          </div>
          <p class="mt-3 text-xs sm:text-sm font-medium text-amber-800/80 dark:text-amber-300/80">— ${escapeHtml(card.poet)}</p>
          ${legendHtml}
        </div>

        <p class="text-[16px] font-bold text-slate-900 dark:text-white">${escapeHtml(card.prompt)}</p>

        <div class="space-y-2.5">
          ${optionsHtml}
        </div>

        ${feedbackHtml}
      </div>
    `;
  }

  function renderBeyitBody() {
    const eras = [
      { id: 'all', label: '🌐 Tümü (36)' },
      { id: 'eski', label: 'İslamiyet Öncesi & Halk' },
      { id: 'divan', label: 'Divan' },
      { id: 'tanzimat_milli', label: 'Tanzimat–Millî' },
      { id: 'cumhuriyet', label: 'Cumhuriyet' }
    ];

    const filterBar = `
      <div class="flex flex-wrap gap-2">
        ${eras.map((t) => {
          const active = session.subFilter === t.id;
          const cls = active
            ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-800';
          return `<button type="button" data-ec-sub="${t.id}" class="min-h-[44px] rounded-xl border px-3.5 py-2 text-sm sm:text-[15px] font-bold transition ${cls}">${t.label}</button>`;
        }).join('')}
      </div>
    `;

    if (session.finished || session.index >= session.queue.length) {
      return `
        ${filterBar}
        ${renderSummaryCard('Beyit & Dörtlük Avcısı Bitti!', session.roundCorrect, session.roundWrong, session.queue.length, session.wrongIds, '↻ Yeni Tur Başlat')}
      `;
    }

    const card = session.queue[session.index];
    const progressPct = Math.round(((session.index + (session.answered ? 1 : 0)) / Math.max(1, session.queue.length)) * 100);
    const letters = ['A', 'B', 'C', 'D'];

    const optionsHtml = card.options.map((opt, i) => {
      let cls = 'border-slate-200 bg-white text-slate-900 hover:border-amber-400 hover:bg-amber-50/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-amber-500 dark:hover:bg-slate-800';
      if (session.answered) {
        if (i === card.answer) {
          cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100 ring-1 ring-emerald-400';
        } else if (i === session.selectedOpt && i !== card.answer) {
          cls = 'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/60 dark:text-rose-100';
        } else {
          cls = 'border-slate-200 bg-slate-50 text-slate-500 opacity-75 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400';
        }
      }
      return `
        <button type="button" data-ec-opt="${i}" ${session.answered ? 'disabled' : ''} class="flex min-h-[52px] w-full items-center gap-3 rounded-xl border p-3.5 text-left text-[15px] sm:text-base font-semibold transition ${cls}">
          <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-200">${letters[i]}</span>
          <span class="min-w-0 break-words">${escapeHtml(opt)}</span>
        </button>
      `;
    }).join('');

    const feedbackHtml = session.answered ? `
      <div class="rounded-2xl border p-4 sm:p-5 space-y-3 ${session.selectedOpt === card.answer ? 'border-emerald-300 bg-emerald-50/90 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100' : 'border-rose-300 bg-rose-50/90 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100'}">
        <p class="text-[16px] font-extrabold">${session.selectedOpt === card.answer ? '✅ İsabetli tahmin!' : '❌ Bu sefer kaçtı — cevabı incele.'}</p>
        <div class="rounded-xl border border-amber-300/80 bg-white/90 p-3.5 text-slate-900 dark:border-amber-700/60 dark:bg-slate-900/80 dark:text-slate-100">
          <div class="text-xs sm:text-sm font-extrabold text-amber-700 dark:text-amber-300">💡 Nereden Anlardın?</div>
          <p class="mt-1 text-[15px] leading-relaxed">${escapeHtml(card.clue)}</p>
        </div>
        <button type="button" id="ecNextBtn" class="min-h-[48px] w-full sm:w-auto rounded-xl bg-amber-600 px-6 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:bg-amber-700 transition">
          ${session.index + 1 >= session.queue.length ? 'Sonucu Gör →' : 'Sonraki Beyit →'}
        </button>
      </div>
    ` : '';

    return `
      ${filterBar}
      <div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div class="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-500 transition-all duration-300" style="width:${progressPct}%"></div>
      </div>
      <div class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="rounded-full bg-amber-50 px-3 py-1 text-xs sm:text-sm font-extrabold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
            ${session.answered ? escapeHtml(card.eraLabel) : '🎭 Hangi Şair & Dönem?'}
          </span>
          <span class="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">Doğru: ${session.roundCorrect} · Yanlış: ${session.roundWrong}</span>
        </div>

        <div class="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 dark:border-slate-700 dark:bg-slate-800/60">
          <div class="font-serif text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 space-y-1 break-words">
            ${renderVerseLinesHtml(card, false)}
          </div>
        </div>

        <p class="text-[16px] font-bold text-slate-900 dark:text-white">Bu dizeler aşağıdaki şair–dönem eşleşmelerinden hangisine aittir?</p>

        <div class="space-y-2.5">
          ${optionsHtml}
        </div>

        ${feedbackHtml}
      </div>
    `;
  }

  function renderIlklerBody(stats) {
    const st = loadState();
    const subTabs = [
      { id: 'ilk', label: `🥇 Edebiyatın İlkleri (${stats.ilkler.ilkCount})` },
      { id: 'lakap', label: `🏷️ Yazar Lakapları (${stats.ilkler.lakapCount})` },
      { id: 'all', label: `🔀 Tümü (${stats.ilkler.total})` }
    ];

    const filterBar = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap gap-2">
          ${subTabs.map((t) => {
            const active = session.subFilter === t.id;
            const cls = active
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-800';
            return `<button type="button" data-ec-sub="${t.id}" class="min-h-[44px] rounded-xl border px-3.5 py-2 text-sm sm:text-[15px] font-bold transition ${cls}">${t.label}</button>`;
          }).join('')}
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" id="ecToggleRepeatBtn" class="min-h-[44px] rounded-xl border px-3.5 py-2 text-sm sm:text-[15px] font-bold transition ${session.onlyRepeat ? 'border-amber-500 bg-amber-500 text-white' : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'}">
            🔁 Sadece "Tekrar Et" (${stats.ilkler.repeat})
          </button>
          <button type="button" id="ecShuffleDeckBtn" class="min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm sm:text-[15px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition">
            🔀 Karıştır
          </button>
        </div>
      </div>
    `;

    if (session.queue.length === 0) {
      return `
        ${filterBar}
        <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900 space-y-4">
          <div class="text-4xl">🎉</div>
          <p class="text-lg font-extrabold text-slate-900 dark:text-white">${session.onlyRepeat ? '"Tekrar Et" işaretli kartın kalmadı!' : 'Bu filtrede kart bulunamadı.'}</p>
          <p class="text-[15px] text-slate-600 dark:text-slate-300">Tüm kartları görmek için filtreyi kapatabilirsin.</p>
          <button type="button" id="ecClearRepeatFilterBtn" class="min-h-[48px] rounded-xl bg-emerald-600 px-5 py-2.5 text-[15px] font-extrabold text-white hover:bg-emerald-700 transition">Tüm Kartları Göster</button>
        </div>
      `;
    }

    const card = session.queue[session.index];
    const rec = st.ilkler[card.id];
    const badgeText = rec ? (rec.status === 'known' ? '✅ Biliyorum' : '🔁 Tekrar Et') : 'Yeni Kart';
    const badgeCls = rec
      ? (rec.status === 'known'
        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
        : 'bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300')
      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';

    const cardFaceHtml = session.flipped ? `
      <div class="flex min-h-[260px] sm:min-h-[290px] flex-col justify-between rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 p-6 sm:p-8 text-white shadow-md">
        <div class="flex items-center justify-between gap-2">
          <span class="rounded-full bg-white/20 px-3 py-1 text-xs sm:text-sm font-bold">${card.sub === 'ilk' ? '🥇 Edebiyatın İlkleri' : '🏷️ Lakap & Ünvan'}</span>
          <span class="text-xs sm:text-sm font-semibold text-emerald-100">Ön yüz için dokun</span>
        </div>
        <div class="my-6 text-center space-y-3">
          <p class="text-xl sm:text-2xl font-extrabold leading-snug break-words">${escapeHtml(card.back)}</p>
          <p class="mx-auto max-w-xl text-[15px] sm:text-base leading-relaxed text-emerald-50 break-words">${escapeHtml(card.note)}</p>
        </div>
        <div class="text-center text-xs sm:text-sm font-semibold text-emerald-100">Alttan bilme durumunu işaretle 👇</div>
      </div>
    ` : `
      <div class="flex min-h-[260px] sm:min-h-[290px] flex-col justify-between rounded-2xl border-2 border-slate-200 bg-white p-6 sm:p-8 shadow-md hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-emerald-500 transition">
        <div class="flex items-center justify-between gap-2">
          <span class="rounded-full bg-emerald-50 px-3 py-1 text-xs sm:text-sm font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">${card.sub === 'ilk' ? '🥇 Edebiyatın İlkleri' : '🏷️ Lakap & Ünvan'}</span>
          <span class="rounded-full px-3 py-1 text-xs font-bold ${badgeCls}">${badgeText}</span>
        </div>
        <div class="my-6 text-center">
          <p class="text-xl sm:text-2xl font-extrabold leading-snug text-slate-900 dark:text-white break-words">${escapeHtml(card.front)}</p>
        </div>
        <div class="text-center text-[15px] font-bold text-emerald-600 dark:text-emerald-400">👆 Cevabı görmek için karta dokun</div>
      </div>
    `;

    return `
      ${filterBar}
      <div class="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
        <span>Kart <strong>${session.index + 1} / ${session.queue.length}</strong></span>
        <span>Öğrenilen: <strong class="text-emerald-600 dark:text-emerald-400">${stats.ilkler.known}</strong> · Tekrar: <strong class="text-amber-600 dark:text-amber-400">${stats.ilkler.repeat}</strong></span>
      </div>

      <button type="button" id="ecFlipCardBtn" class="block w-full text-left focus:outline-none">
        ${cardFaceHtml}
      </button>

      <div class="grid grid-cols-2 gap-3">
        <button type="button" id="ecMarkKnownBtn" class="min-h-[54px] rounded-xl bg-emerald-600 px-4 py-3 text-base font-extrabold text-white shadow-sm hover:bg-emerald-700 transition">
          ✅ Biliyorum
        </button>
        <button type="button" id="ecMarkRepeatBtn" class="min-h-[54px] rounded-xl bg-amber-500 px-4 py-3 text-base font-extrabold text-white shadow-sm hover:bg-amber-600 transition">
          🔁 Tekrar Et
        </button>
      </div>

      <div class="flex items-center justify-between gap-3">
        <button type="button" id="ecCardPrevBtn" ${session.index === 0 ? 'disabled' : ''} class="min-h-[48px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-[15px] font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition">
          ← Önceki
        </button>
        <button type="button" id="ecCardNextBtn" ${session.index >= session.queue.length - 1 ? 'disabled' : ''} class="min-h-[48px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-[15px] font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition">
          Sonraki →
        </button>
      </div>
    `;
  }

  function renderOverlay() {
    const ov = ensureOverlay();
    if (!ov || !session.mode) return;
    const stats = getStats();

    let topTitle = '';
    let topSub = '';
    let rightBadge = '';
    let bodyHtml = '';

    if (session.mode === 'sanatlar') {
      topTitle = '✨ Söz Sanatları & Uyak–Redif';
      topSub = `Yeşil: Uyak · Sarı: Redif · İlerleme %${stats.sanatlar.percent}`;
      rightBadge = session.queue.length > 0 && !session.finished
        ? `${session.index + 1} / ${session.queue.length}`
        : `${stats.sanatlar.mastered} / ${stats.sanatlar.total}`;
      bodyHtml = renderSanatlarBody(stats);
    } else if (session.mode === 'beyit') {
      topTitle = '🎭 Beyit & Dörtlük Avcısı';
      topSub = `Şair & dönem tahmini · İlerleme %${stats.beyit.percent}`;
      rightBadge = session.queue.length > 0 && !session.finished
        ? `${session.index + 1} / ${session.queue.length}`
        : `${stats.beyit.mastered} / ${stats.beyit.total}`;
      bodyHtml = renderBeyitBody();
    } else {
      topTitle = '🏆 İlkler & Lakaplar Destesi';
      topSub = `Dokun, çevir, tekrar et · %${stats.ilkler.percent} biliyorum`;
      rightBadge = `${stats.ilkler.known} / ${stats.ilkler.total}`;
      bodyHtml = renderIlklerBody(stats);
    }

    ov.innerHTML = `
      ${renderTopBar(topTitle, topSub, rightBadge)}
      <main class="mx-auto w-full max-w-3xl flex-1 px-4 py-5 sm:px-6 sm:py-6 space-y-5 min-w-0">
        ${bodyHtml}
      </main>
    `;

    bindOverlayEvents(ov);
  }

  function recordQuizAttempt(mode, cardId, isCorrect) {
    const st = loadState();
    const bucket = mode === 'beyit' ? st.beyit : st.sanatlar;
    const prev = bucket[cardId] || { attempts: 0, correct: 0 };
    bucket[cardId] = {
      status: isCorrect ? 'correct' : 'wrong',
      attempts: (prev.attempts || 0) + 1,
      correct: (prev.correct || 0) + (isCorrect ? 1 : 0),
      updatedAt: Date.now()
    };
    saveState(st);
  }

  function bindOverlayEvents(ov) {
    const closeBtn = ov.querySelector('#ecCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeOverlay);

    const doneCloseBtn = ov.querySelector('#ecDoneCloseBtn');
    if (doneCloseBtn) doneCloseBtn.addEventListener('click', closeOverlay);

    ov.querySelectorAll('[data-ec-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openMode(session.mode, {
          subFilter: btn.getAttribute('data-ec-sub'),
          onlyRepeat: session.mode === 'ilkler' ? session.onlyRepeat : false
        });
      });
    });

    ov.querySelectorAll('[data-ec-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (session.answered || session.finished) return;
        const idx = Number(btn.getAttribute('data-ec-opt'));
        const card = session.queue[session.index];
        if (!card) return;
        session.answered = true;
        session.selectedOpt = idx;
        const isCorrect = idx === card.answer;
        if (isCorrect) {
          session.roundCorrect++;
        } else {
          session.roundWrong++;
          if (!session.wrongIds.includes(card.id)) session.wrongIds.push(card.id);
        }
        recordQuizAttempt(session.mode, card.id, isCorrect);
        renderOverlay();
      });
    });

    const nextBtn = ov.querySelector('#ecNextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (session.index + 1 >= session.queue.length) {
          session.finished = true;
        } else {
          session.index++;
          session.answered = false;
          session.selectedOpt = -1;
        }
        renderOverlay();
        ov.scrollTop = 0;
      });
    }

    const retryWrongBtn = ov.querySelector('#ecRetryWrongBtn');
    if (retryWrongBtn) {
      retryWrongBtn.addEventListener('click', () => {
        openMode(session.mode, {
          subFilter: session.subFilter,
          customIds: session.wrongIds.slice()
        });
      });
    }

    const restartBtn = ov.querySelector('#ecRestartBtn');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        openMode(session.mode, { subFilter: session.subFilter });
      });
    }

    // Flashcard events
    const flipBtn = ov.querySelector('#ecFlipCardBtn');
    if (flipBtn) {
      flipBtn.addEventListener('click', () => {
        session.flipped = !session.flipped;
        renderOverlay();
      });
    }

    const markKnownBtn = ov.querySelector('#ecMarkKnownBtn');
    if (markKnownBtn) {
      markKnownBtn.addEventListener('click', () => {
        const card = session.queue[session.index];
        if (!card) return;
        const st = loadState();
        st.ilkler[card.id] = { status: 'known', updatedAt: Date.now() };
        saveState(st);
        if (session.onlyRepeat) {
          session.queue.splice(session.index, 1);
          if (session.index >= session.queue.length) session.index = Math.max(0, session.queue.length - 1);
        } else if (session.index < session.queue.length - 1) {
          session.index++;
        }
        session.flipped = false;
        renderOverlay();
      });
    }

    const markRepeatBtn = ov.querySelector('#ecMarkRepeatBtn');
    if (markRepeatBtn) {
      markRepeatBtn.addEventListener('click', () => {
        const card = session.queue[session.index];
        if (!card) return;
        const st = loadState();
        st.ilkler[card.id] = { status: 'repeat', updatedAt: Date.now() };
        saveState(st);
        if (session.index < session.queue.length - 1) {
          session.index++;
        }
        session.flipped = false;
        renderOverlay();
      });
    }

    const prevCardBtn = ov.querySelector('#ecCardPrevBtn');
    if (prevCardBtn) {
      prevCardBtn.addEventListener('click', () => {
        if (session.index > 0) {
          session.index--;
          session.flipped = false;
          renderOverlay();
        }
      });
    }

    const nextCardBtn = ov.querySelector('#ecCardNextBtn');
    if (nextCardBtn) {
      nextCardBtn.addEventListener('click', () => {
        if (session.index < session.queue.length - 1) {
          session.index++;
          session.flipped = false;
          renderOverlay();
        }
      });
    }

    const toggleRepeatBtn = ov.querySelector('#ecToggleRepeatBtn');
    if (toggleRepeatBtn) {
      toggleRepeatBtn.addEventListener('click', () => {
        openMode('ilkler', {
          subFilter: session.subFilter,
          onlyRepeat: !session.onlyRepeat
        });
      });
    }

    const clearRepeatBtn = ov.querySelector('#ecClearRepeatFilterBtn');
    if (clearRepeatBtn) {
      clearRepeatBtn.addEventListener('click', () => {
        openMode('ilkler', {
          subFilter: session.subFilter,
          onlyRepeat: false
        });
      });
    }

    const shuffleDeckBtn = ov.querySelector('#ecShuffleDeckBtn');
    if (shuffleDeckBtn) {
      shuffleDeckBtn.addEventListener('click', () => {
        openMode('ilkler', {
          subFilter: session.subFilter,
          onlyRepeat: session.onlyRepeat,
          forceShuffle: true
        });
      });
    }
  }

  // =========================================================================
  // 6. LAUNCHER CARD IN #studyLobby
  // =========================================================================

  function ensureLauncherCard() {
    if (typeof document === 'undefined') return null;
    let card = document.getElementById(LAUNCHER_ID);
    if (card) return card;

    const lobby = document.getElementById('studyLobby');
    if (!lobby) return null;

    card = document.createElement('section');
    card.id = LAUNCHER_ID;
    card.className = 'min-w-0 rounded-2xl border border-amber-200/80 bg-white p-4 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4';

    const sfPanel = document.getElementById('sourceFilterLibraryPanel');
    if (sfPanel && sfPanel.parentNode === lobby) {
      sfPanel.insertAdjacentElement('afterend', card);
    } else {
      lobby.insertBefore(card, lobby.firstChild);
    }
    return card;
  }

  function render() {
    const card = ensureLauncherCard();
    if (!card) return;
    const stats = getStats();

    // Preserve existing v38 slot content if v38 already rendered inside it
    const existingV38 = document.getElementById(V38_SLOT_ID);
    const v38Html = existingV38 ? existingV38.innerHTML : '';

    card.innerHTML = `
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">📚 AYT Edebiyat Kampı (20+ Net Hedefi)</h2>
            <span class="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">Bölüm 1 · 0 Token</span>
          </div>
          <p class="mt-1 text-[15px] text-slate-600 dark:text-slate-300">Tam ekran, renkli ve çevrimdışı ${stats.totalItems} ÖSYM kartı — ilerlemen otomatik eşitlenir.</p>
        </div>
        <span class="shrink-0 rounded-full bg-indigo-50 px-3.5 py-1.5 text-sm font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">%${stats.overallPercent} tamamlandı</span>
      </div>

      <div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div class="h-full rounded-full bg-gradient-to-r from-indigo-500 via-amber-500 to-emerald-500 transition-all duration-300" style="width:${stats.overallPercent}%"></div>
      </div>

      <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
        <button type="button" data-ec-launch="sanatlar" class="flex min-h-[112px] flex-col justify-between rounded-2xl border border-indigo-200/80 bg-indigo-50/70 p-4 text-left hover:border-indigo-400 hover:bg-indigo-50 dark:border-indigo-900/60 dark:bg-indigo-950/30 dark:hover:border-indigo-600 transition">
          <div>
            <div class="flex items-center justify-between gap-2">
              <span class="text-[16px] font-extrabold text-indigo-950 dark:text-indigo-100">✨ Söz Sanatları &amp; Uyak</span>
              <span class="rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-extrabold text-indigo-700 dark:bg-slate-900 dark:text-indigo-300">%${stats.sanatlar.percent}</span>
            </div>
            <p class="mt-1 text-[14px] text-indigo-900/80 dark:text-indigo-200/80">Sarı redif &amp; yeşil uyak vurgulu ${stats.sanatlar.total} kart</p>
          </div>
          <div class="mt-3 flex items-center justify-between text-xs font-bold text-indigo-700 dark:text-indigo-300">
            <span>${stats.sanatlar.mastered} / ${stats.sanatlar.total} ustalaşıldı</span>
            <span>Başlat →</span>
          </div>
        </button>

        <button type="button" data-ec-launch="beyit" class="flex min-h-[112px] flex-col justify-between rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 text-left hover:border-amber-400 hover:bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/30 dark:hover:border-amber-600 transition">
          <div>
            <div class="flex items-center justify-between gap-2">
              <span class="text-[16px] font-extrabold text-amber-950 dark:text-amber-100">🎭 Beyit &amp; Dörtlük Avcısı</span>
              <span class="rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-extrabold text-amber-800 dark:bg-slate-900 dark:text-amber-300">%${stats.beyit.percent}</span>
            </div>
            <p class="mt-1 text-[14px] text-amber-900/80 dark:text-amber-200/80">Şair–dönem &amp; ÖSYM ipuçlu ${stats.beyit.total} örnek</p>
          </div>
          <div class="mt-3 flex items-center justify-between text-xs font-bold text-amber-800 dark:text-amber-300">
            <span>${stats.beyit.mastered} / ${stats.beyit.total} yakalandı</span>
            <span>Başlat →</span>
          </div>
        </button>

        <button type="button" data-ec-launch="ilkler" class="flex min-h-[112px] flex-col justify-between rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-4 text-left hover:border-emerald-400 hover:bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:hover:border-emerald-600 transition">
          <div>
            <div class="flex items-center justify-between gap-2">
              <span class="text-[16px] font-extrabold text-emerald-950 dark:text-emerald-100">🏆 İlkler &amp; Lakaplar</span>
              <span class="rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700 dark:bg-slate-900 dark:text-emerald-300">%${stats.ilkler.percent}</span>
            </div>
            <p class="mt-1 text-[14px] text-emerald-900/80 dark:text-emerald-200/80">Biliyorum / Tekrar Et destekli ${stats.ilkler.total} kart</p>
          </div>
          <div class="mt-3 flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <span>${stats.ilkler.known} / ${stats.ilkler.total} biliyorum${stats.ilkler.repeat > 0 ? ` · ${stats.ilkler.repeat} tekrar` : ''}</span>
            <span>Başlat →</span>
          </div>
        </button>
      </div>

      <div id="${V38_SLOT_ID}" class="v-slot">${v38Html}</div>
    `;

    card.querySelectorAll('[data-ec-launch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openMode(btn.getAttribute('data-ec-launch'));
      });
    });
  }

  // =========================================================================
  // 7. HOOKS & PUBLIC API
  // =========================================================================

  function installHooks() {
    if (typeof window === 'undefined') return;

    if (typeof window.setActiveView === 'function' && !window.setActiveView._ecWrapped) {
      const origSetView = window.setActiveView;
      const wrapped = function (view) {
        const res = origSetView.apply(this, arguments);
        if (view === 'study') {
          try { render(); } catch (e) {}
        }
        return res;
      };
      wrapped._ecWrapped = true;
      window.setActiveView = wrapped;
    }

    window.addEventListener('yks-cloud-sync-complete', () => {
      try { render(); } catch (e) {}
    });

    window.addEventListener('storage', (e) => {
      if (e && e.key === STORAGE_KEY) {
        try { render(); } catch (err) {}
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
    window.YksEdebiyatCamp = {
      openMode,
      getProgress,
      getStats,
      render,
      _decks: {
        sanatlar: SANATLAR_DECK,
        beyit: BEYIT_DECK,
        ilkler: ILKLER_DECK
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
