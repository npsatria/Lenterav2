/* Naskah bacaan Ruang Baca. Diceritakan ulang dengan kalimat sendiri dari sumber yang dicantumkan.
 * Modul ini diuji langsung di Node, jadi tidak boleh mengimpor nilai dari modul lain. */

export interface Bacaan {
  ceritaId: string;
  paragraf: string[];
  sumber: { judul: string; url?: string }[];
}

export function hitungKata(paragraf: string[]): number {
  return paragraf.join(" ").split(/\s+/).filter(Boolean).length;
}

export const BACAAN: Bacaan[] = [
  {
    ceritaId: "pesut-mahakam",
    paragraf: [
      "Dahulu, di sebuah desa dekat Sungai Mahakam, Kalimantan Timur, hidup sebuah keluarga kecil. Ayah dan Ibu saling menyayangi. Mereka mempunyai dua anak, seorang laki-laki dan seorang perempuan. Rumah mereka selalu terasa hangat. Ayah rajin mengurus ladang dan mencari kayu, sedangkan Ibu merawat rumah serta kedua anaknya.",
      "Kebahagiaan itu berubah ketika Ibu jatuh sakit. Keluarganya sudah berusaha mengobati, tetapi keadaan Ibu tidak kunjung membaik. Akhirnya Ibu meninggal dunia. Ayah sangat kehilangan. Hari-harinya diisi dengan melamun dan menangis. Persediaan kayu bakar menipis, ladang mengering, dan anak-anaknya tidak lagi diperhatikan. Tubuh mereka semakin kurus.",
      "Ketika musim panen tiba, penduduk desa mengadakan pesta syukur. Teman-teman Ayah mengajaknya menonton pertunjukan untuk menghibur hati. Di sana Ayah melihat seorang penari yang membuatnya terpikat. Setiap malam ia datang lagi. Pada hari ketujuh, Ayah memberanikan diri mengajak penari itu berbicara. Tidak lama kemudian mereka menikah, walaupun Ayah belum mengenal asal-usulnya.",
      "Ayah kembali bersemangat dan rajin bekerja. Namun, saat Ayah pergi, ibu tiri bersikap sangat berbeda. Ia menyuruh anak-anak mengerjakan semua pekerjaan rumah. Ketika Ayah pulang, ibu tiri mengatakan bahwa mereka hanya bermalas-malasan. Ayah percaya begitu saja dan menegur anak-anaknya. Ia bahkan membiarkan mereka hanya diberi makanan sisa.",
      "Tugas yang diberikan semakin berat. Suatu hari, anak-anak disuruh mencari kayu bakar ke hutan tanpa sarapan. Mereka baru boleh pulang setelah satu keranjang penuh. Keesokan harinya, ibu tiri meminta dua keranjang. Sampai malam tiba, mereka baru mengumpulkan satu keranjang. Karena takut dimarahi, keduanya bermalam di hutan dengan perut lapar.",
      "Pagi harinya mereka kembali mencari kayu. Karena terlalu lapar, keduanya pingsan. Saat sadar, mereka berada di bawah pohon rindang yang dikelilingi banyak buah. Setelah makan dan menyelesaikan tugas, mereka pulang. Alangkah terkejutnya mereka karena rumah sudah kosong. Ayah dan ibu tiri telah pindah. Setelah menangis, anak-anak menjual sisa kayu bakar kepada tetangga untuk bekal mencari orang tua mereka.",
      "Dua hari mereka berjalan hingga tiba di tepi Sungai Mahakam. Di sana ada sebuah rumah kecil. Baju yang dijemur di depannya tampak seperti baju Ayah. Rumah itu kosong, tetapi di dapur ada sekuali bubur yang sedang mendidih. Karena sangat lapar, mereka memakan bubur panas itu sampai habis. Tiba-tiba tubuh mereka terasa panas seperti terbakar. Air di dapur tidak cukup untuk menolong, sehingga mereka berlari dan melompat ke sungai.",
      "Ketika Ayah pulang, dapur sudah berantakan. Ia melihat barang anak-anaknya di dekat kuali kosong. Barulah ia sadar bahwa mereka datang mencarinya. Di sungai, Ayah hanya melihat dua makhluk mirip ikan dengan wajah seperti manusia. Keduanya menyemburkan air dan berenang berputar di dekatnya. Ibu tiri menghilang tanpa jejak. Ayah menyesal karena terlalu percaya pada perkataan orang lain daripada anak-anaknya sendiri. Warga kemudian menyebut kedua makhluk itu pesut Mahakam.",
      "Pesut Mahakam adalah satwa nyata, yaitu mamalia yang termasuk lumba-lumba air tawar. Hewan ini terancam punah. Salah satu bahayanya adalah tersangkut jaring ikan. Karena itu, kisah ini juga mengingatkan kita untuk menyayangi keluarga dan menjaga Sungai Mahakam.",
    ],
    sumber: [
      {
        judul: "Indonesia Kaya, “Cerita Rakyat Kalimantan Timur: Kisah Pesut Mahakam”",
        url: "https://indonesiakaya.com/pustaka-indonesia/cerita-rakyat-kalimantan-timur-kisah-pesut-mahakam/",
      },
    ],
  },
  {
    ceritaId: "si-pahit-lidah",
    paragraf: [
      "Di Sumatra Selatan, dahulu hidup seorang pangeran bernama Serunting. Ia berasal dari Sumidang dan dikenal kuat serta sakti. Di sebuah desa, tinggallah gadis bernama Siti bersama adik laki-lakinya, Aria Tebing. Mereka menempati gubuk sederhana peninggalan orang tua. Pekarangan gubuk itu cukup luas. Sesuai pesan orang tua, lahannya dibagi dua, satu bagian untuk Siti dan satu bagian untuk Aria.",
      "Pangeran Serunting jatuh hati kepada Siti, lalu menikahinya. Siti dibawa ke istana, tetapi ia sering murung karena memikirkan adiknya yang tinggal sendirian. Serunting pun mengajak Aria tinggal di istana. Aria menolak dengan sopan. Ia lebih senang tinggal di rumahnya dan mengurus lahan. Sebelum berpisah, Aria menunjukkan batas pekarangan. Serunting mengusulkan agar sebatang pohon ditancapkan di tengah sebagai pembatas, dan Aria setuju.",
      "Suatu hari terjadi hal aneh pada kayu pembatas itu. Pada sisi yang menghadap lahan Aria tumbuh jamur berwarna emas. Pada sisi lahan Siti, yang tumbuh hanyalah jamur biasa. Aria bersorak gembira. Melihat itu, Serunting merasa iri. Tanpa mencari bukti, ia menuduh Aria memutar kayu dengan curang. Karena sangat marah, ia menantang adik iparnya bertarung.",
      "Aria bingung karena tidak mungkin mengalahkan Serunting. Ia meminta waktu dua hari untuk berpikir. Diam-diam ia menemui Siti. Siti bimbang karena harus memilih antara adik dan suaminya. Akhirnya ia memberi tahu kelemahan Serunting, setelah Aria berjanji tidak akan membunuh pangeran itu.",
      "Pada hari pertarungan, mereka bertemu di padang ilalang. Dalam waktu singkat Aria terdesak dan hampir tidak berdaya. Saat itulah ia mengambil sehelai ilalang istimewa yang dapat bergetar walaupun tidak ada angin. Ia melemparkannya ke arah lengan Serunting. Serunting terkejut karena kelemahannya diketahui. Ia merasa dikhianati, lalu meninggalkan kerajaan menuju Gunung Siguntang untuk bertapa.",
      "Di sana Serunting mendengar suara Sang Hyang Mahameru. Ia ditawari kesaktian dengan satu syarat. Ia harus bertapa di bawah pohon bambu sampai daun bambu menutupi seluruh tubuhnya. Serunting menyanggupi. Dua tahun lamanya ia bertapa dan melupakan urusan dunia. Setelah syarat itu terpenuhi, setiap ucapannya dapat menjadi kutukan yang benar-benar terjadi.",
      "Serunting mencoba kesaktiannya pada tanaman tebu. Ketika ia menyuruh tebu itu menjadi batu, seketika tebu berubah. Sang Hyang Mahameru mengingatkannya agar memakai kesaktian dengan bijak. Karena ucapannya begitu ampuh, ia dikenal sebagai Si Pahit Lidah.",
      "Dalam perjalanan pulang, Serunting melewati tanah yang tandus. Dengan ucapannya, tanah gersang itu berubah menjadi hutan lebat. Ia juga bertemu sepasang suami istri tua yang tidak memiliki anak. Dengan sehelai rambut sang nenek, ia menghadirkan seorang bayi bagi mereka. Sepanjang jalan menuju Sumidang, Serunting terus berbuat baik.",
      "Setiba di kampung, ia menemui Siti, lalu mendatangi Aria. Serunting meminta maaf karena pernah serakah dan sombong. Ternyata Aria sudah lama memaafkannya. Sejak itu Serunting, Siti, dan Aria Tebing hidup rukun. Kisah ini mengajarkan bahwa rasa iri mudah membuat orang menuduh. Sebaliknya, kemampuan yang dimiliki sebaiknya dipakai untuk menolong sesama.",
    ],
    sumber: [
      {
        judul: "Indonesia Kaya, “Cerita Rakyat Sumatra Selatan: Kebaikan Si Pahit Lidah”",
        url: "https://indonesiakaya.com/pustaka-indonesia/cerita-rakyat-sumatra-selatan-kebaikan-si-pahit-lidah/",
      },
    ],
  },
  {
    ceritaId: "danau-toba",
    paragraf: [
      "Di Sumatra Utara, dahulu hidup seorang petani bernama Toba. Ia pekerja keras. Setiap hari ia menanam, merawat, dan memanen hasil ladangnya. Setelah berladang, ia sering pergi ke sungai untuk memancing. Ikan yang didapat kadang dimasak sendiri, kadang dijual.",
      "Pada suatu hari, Toba merasa sangat lapar setelah bekerja. Ia memancing seperti biasa, tetapi tidak seekor ikan pun menyambar kailnya. Sambil menunggu, ia berandai-andai mempunyai istri yang menyambutnya di rumah dan makan bersamanya. Tiba-tiba kailnya bergoyang. Toba segera menariknya. Ia mendapat seekor ikan mas yang sangat besar, lebih besar daripada ikan yang pernah ia lihat di sungai itu. Dengan gembira ia membawanya pulang.",
      "Toba menyimpan ikan itu di dapur, lalu pergi menyiapkan keperluan memasak. Ketika ia kembali, ikannya sudah hilang. Di dapur berdiri seorang perempuan cantik. Perempuan itu berterima kasih kepadanya. Ia bercerita bahwa dirinya seorang putri yang dikutuk menjadi ikan. Sebagai tanda balas budi, ia bersedia menjadi istri Toba dengan satu syarat. Toba harus merahasiakan bahwa istrinya berasal dari seekor ikan. Toba setuju, lalu mereka menikah.",
      "Beberapa waktu kemudian, lahirlah seorang anak laki-laki yang diberi nama Samosir. Ayah dan ibunya sangat menyayanginya. Berbeda dengan Toba yang rajin, Samosir tumbuh menjadi anak yang sering membantah dan enggan membantu. Makannya juga sangat banyak, sehingga ayahnya harus bekerja lebih giat. Walaupun lelah, Toba tidak pernah mengeluh karena ia sayang kepada anaknya.",
      "Suatu siang yang terik, ibu meminta Samosir mengantarkan bekal untuk ayahnya di ladang. Samosir berangkat sambil menggerutu. Ia berjalan lambat. Aroma masakan membuatnya lapar, lalu ia mencicipi sedikit bekal itu. Ia mengira ayahnya tidak akan tahu. Namun, ia mencicipinya berkali-kali sampai tiba di ladang.",
      "Toba sudah lapar dan lelah setelah bekerja sejak pagi. Ketika membuka bungkusan, ia tidak menemukan sesuap nasi pun. Ia bertanya ke mana makanannya. Samosir mengaku telah memakannya, tetapi tidak tampak menyesal. Amarah Toba memuncak. Ia melontarkan kata-kata kasar dan berteriak, “Dasar anak ikan!” Dalam kemarahannya, Toba membuka rahasia yang sudah ia janjikan untuk dijaga.",
      "Samosir berlari pulang sambil menangis dan menceritakan ucapan ayahnya. Sang ibu terkejut dan sangat sedih. Anaknya terluka, dan janji suaminya telah dilanggar. Ia pergi dari rumah bersama Samosir. Toba segera sadar dan bergegas pulang, tetapi istri dan anaknya sudah tidak ada. Langit menjadi gelap dan guruh terdengar di mana-mana. Toba mencari mereka ke segala arah tanpa hasil.",
      "Sang putri tahu bahwa bencana akan datang. Ia menyuruh Samosir naik ke tempat paling tinggi agar selamat. Ibu dan anak itu berpisah dengan hati sedih. Dari tanah yang dilewati sang putri, air terus memancar. Makin lama airnya makin deras sampai menenggelamkan seluruh desa. Sang putri kembali menjadi ikan.",
      "Genangan yang luas itu menjadi danau yang sekarang dikenal sebagai Danau Toba. Tempat tinggi yang menyelamatkan Samosir menjadi Pulau Samosir. Kisah ini mengingatkan kita untuk menghormati orang tua, menahan amarah, dan menepati janji. Ucapan yang keluar saat marah dapat melukai orang yang paling kita sayangi.",
    ],
    sumber: [
      {
        judul: "Indonesia Kaya, “Cerita Rakyat Sumatra Utara: Asal-usul Danau Toba”",
        url: "https://indonesiakaya.com/pustaka-indonesia/cerita-rakyat-sumatra-utara-asal-usul-danau-toba/",
      },
    ],
  },
  {
    ceritaId: "biwar-naga",
    paragraf: [
      "Dahulu ada sebuah kampung kecil di Mimika, Papua. Warganya hidup rukun dan tenteram. Setiap hari mereka mencari pohon sagu di hutan, lalu mengambil sarinya sebagai bahan makanan. Para lelaki biasanya mencari pohonnya, sedangkan para perempuan mengolah sagu menjadi hidangan.",
      "Pada suatu hari, persediaan sagu di kampung hampir habis. Para lelaki dan beberapa perempuan berangkat ke hutan. Untuk sampai ke sana, mereka harus menyeberangi sungai besar dengan sepuluh perahu kecil. Di tengah penyeberangan, seekor naga besar muncul menghadang. Naga itu menghancurkan perahu-perahu mereka. Hampir semua penumpang tewas. Namun, seorang perempuan yang sedang mengandung berhasil menyelamatkan diri.",
      "Perempuan itu berlari ke hutan dan bersembunyi di sebuah gua. Ia sadar tidak dapat kembali ke kampung. Untuk bertahan hidup, ia mencari umbi dan buah-buahan. Beberapa bulan kemudian, ia melahirkan bayi laki-laki yang diberi nama Biwar. Ketika Biwar tumbuh, ibunya mengajarinya menanam umbi, memanah, dan berburu. Mereka juga membangun honai, rumah adat Papua, sehingga tidak lagi tinggal di gua.",
      "Suatu pagi, Biwar meminta izin untuk berburu. Ibunya mengizinkan, tetapi melarangnya mendekati sungai besar. Biwar heran dan penasaran. Ia malah pergi ke sungai yang dilarang itu. Di sana banyak ikan yang sangat besar. Walaupun teringat pesan ibunya, ia tetap menangkap beberapa ekor.",
      "Sesampainya di rumah, Biwar memamerkan hasil tangkapannya. Ibunya tidak tampak senang. Ia curiga karena ikan itu jauh lebih besar daripada biasanya. Biwar akhirnya mengaku. Setelah sempat berdebat, ibunya menceritakan peristiwa pilu di sungai itu. Biwar juga mengetahui bahwa naga tersebut telah membunuh ayahnya. Ia marah, lalu memeluk ibunya sambil menangis.",
      "Sejak itu Biwar bertekad melawan sang naga. Ibunya melarang karena takut anaknya terluka. Biwar tidak menyerah dan terus meminta izin setiap hari. Dengan berat hati, ibunya akhirnya mengizinkan. Keesokan harinya, Biwar berpamitan sambil membawa panah dan tombak. Ibunya menangis dan berdoa agar ia selamat.",
      "Biwar mendatangi tempat tinggal naga dan memanggilnya keluar. Dari danau tempat sungai bermuara, muncul naga raksasa. Biwar menghujaninya dengan tombak dan anak panah. Tidak satu pun senjata itu melukai tubuh naga. Naga lalu membalas dengan semburan api. Biwar menghindar dengan cepat.",
      "Biwar sadar bahwa senjatanya tidak mempan. Ia tidak memaksakan cara yang sama, melainkan memikirkan cara lain. Sambil menghindari api, ia berlari menuju tebing di tepi sungai. Ketika naga bersiap menyemburkan api yang paling besar, Biwar mendorong sebuah batu besar ke arah kepalanya. Naga itu mati, dan tubuhnya hanyut terbawa arus.",
      "Biwar pulang menemui ibunya yang menunggu sambil berdoa. Ibunya menangis bahagia. Karena sungai sudah aman, keduanya kembali ke kampung halaman. Warga menyambut mereka dengan gembira. Setelah mendengar cerita sang ibu, warga menyebut Biwar sebagai sang penakluk naga. Kisah ini mengajarkan keberanian, ketekunan, dan kemauan mencari cara baru ketika cara pertama gagal.",
    ],
    sumber: [
      {
        judul: "Indonesia Kaya, “Cerita Rakyat Papua: Biwar Sang Penakluk Naga”",
        url: "https://indonesiakaya.com/pustaka-indonesia/cerita-rakyat-papua-biwar-sang-penakluk-naga/",
      },
    ],
  },
  {
    ceritaId: "malin-kundang",
    paragraf: [
      "Pada zaman dahulu, di desa nelayan Air Manis, Sumatra Barat, hidup sebuah keluarga sederhana. Karena kebutuhan keluarga, sang ayah pergi merantau menyeberangi lautan. Ia tidak pernah kembali. Istrinya, Mande Rubayah, membesarkan anak mereka seorang diri. Anak itu bernama Malin. Karena sering dibawa ibunya ke mana-mana, atau dikundang-kundang, ia dipanggil Malin Kundang.",
      "Malin tumbuh menjadi anak yang pintar, tetapi agak nakal. Ia sering mengejar ayam dan memukulnya dengan sapu. Suatu hari, saat mengejar ayam, Malin terjatuh. Lengannya terbentur batu dan terluka. Luka itu meninggalkan bekas.",
      "Ketika dewasa, Malin merasa iba melihat ibunya bersusah payah mencari nafkah. Ia ingin merantau bersama sebuah kapal dagang. Ibunya tidak mengizinkan. Ia tidak rela berpisah dari anak satu-satunya, dan takut Malin tidak pulang seperti ayahnya. Namun, Malin terus membujuk. Akhirnya ibunya mengizinkan dengan berat hati. Malin berpamitan dan meyakinkan ibunya bahwa ia akan baik-baik saja.",
      "Di tengah pelayaran, kapal yang ditumpangi Malin mengalami musibah. Malin terdampar di sebuah pantai. Warga setempat menolongnya serta memberinya tempat tinggal dan pekerjaan. Malin mengolah tanah desa yang subur dengan sangat rajin. Usahanya berkembang sampai ia memiliki seratus orang pekerja dan sejumlah kapal dagang. Setelah kaya, Malin menikah dengan anak seorang saudagar.",
      "Sementara itu, Mande Rubayah tidak pernah menerima kabar. Bertahun-tahun ia memandangi laut dan berdoa agar anaknya selamat. Setiap kali kapal besar bersandar, ia bertanya kepada nakhoda dan awak kapal tentang Malin. Tidak seorang pun membawa kabar.",
      "Suatu ketika, Malin berlayar bersama istri dan anak buahnya. Kapal mereka berlabuh di sebuah tempat yang ternyata kampung halaman Malin. Warga berkumpul di pantai menyambut kapal yang tampak mewah itu. Mande Rubayah melihat seorang pemuda di anjungan. Setelah pemuda itu turun, ia mendekat dan melihat bekas luka di lengannya. Ia semakin yakin bahwa pemuda itu Malin, lalu memeluknya dan menanyakan kabarnya.",
      "Istri Malin terkejut melihat perempuan tua berpakaian lusuh mengaku sebagai ibu suaminya. Selama ini Malin berkata bahwa orang tuanya bangsawan dan sudah meninggal. Karena malu kepada istrinya, Malin mendorong ibunya dan berkata kasar. Ia tidak mau mengakui perempuan miskin itu sebagai ibunya. Malin pun memerintahkan rombongannya kembali ke kapal.",
      "Mande Rubayah sangat sakit hati sampai pingsan. Ketika sadar, ia tinggal sendirian di pantai dan kapal Malin sudah jauh. Sambil menangis, ia berdoa. Jika pemuda itu bukan Malin, ia memaafkannya. Jika pemuda itu benar anaknya, ia memohon agar Malin menjadi batu.",
      "Langit yang cerah mendadak gelap. Hujan deras dan badai datang. Kapal Malin disambar petir dan hancur. Keesokan harinya, puing kapal yang sudah menjadi batu terbawa ombak ke pantai. Di antaranya ada batu yang bentuknya seperti orang menunduk. Masyarakat setempat memercayai bahwa itu Malin. Kisah ini mengajarkan kita untuk menghormati orang tua, rendah hati, dan jujur tentang asal-usul kita.",
    ],
    sumber: [
      {
        judul: "Indonesia Kaya, “Cerita Rakyat Sumatra Barat: Legenda Malin Kundang”",
        url: "https://indonesiakaya.com/pustaka-indonesia/cerita-rakyat-sumatra-barat-legenda-malin-kundang/",
      },
    ],
  },
  {
    ceritaId: "batu-golog",
    paragraf: [
      "Dalam cerita masyarakat Sasak di Lombok, hiduplah pasangan Amaq Lembain dan Inaq Lembain bersama dua anak mereka. Rumah mereka jauh dari rumah warga lain. Rumah itu sempit, pagarnya berlubang, dan atapnya bocor saat hujan. Setiap hari mereka berpikir tentang apa yang dapat dimakan. Walaupun hidup kekurangan, suami istri itu saling mendukung.",
      "Pada suatu hari di musim kemarau, Amaq Lembain mencari kayu ke hutan sebelah timur. Kayu itu akan dijual ke pasar untuk membeli beras. Inaq Lembain pergi ke kampung sebelah untuk menawarkan jasa menumbuk padi. Biasanya ia mendapat sebagian beras sebagai upah. Karena tidak ada yang menjaga di rumah, kedua anaknya ikut bersamanya.",
      "Mereka berjalan melewati sawah yang kering dan panas. Anak yang kecil minta digendong, sedangkan anak sulung berjalan sambil memegang tangan ibunya. Sesampainya di kampung, Inaq Lembain mendatangi rumah satu per satu. Tidak ada yang membutuhkan jasanya. Ketika tinggal satu rumah, ia berdoa memohon jalan. Pemilik rumah itu ternyata memang sedang menunggu penumbuk padi.",
      "Inaq Lembain mengambil beberapa ikat padi dari lumbung. Ia menyiapkan alu, yaitu kayu penumbuk, dan wadah kayu tempat menumbuk. Agar anak-anaknya dapat beristirahat, ia mendudukkan mereka di atas batu besar yang pipih dan teduh. Batu itu bernama Batu Goloq. Ia berjanji akan memasak nasi setelah pekerjaannya selesai. Lalu ia mulai menumbuk sambil membelakangi anak-anaknya.",
      "Saat bunyi tumbukan terdengar, Batu Goloq perlahan meninggi. Awalnya kedua anak itu tidak menyadarinya. Kemudian kaki mereka tidak lagi dapat menyentuh tanah. Si sulung memanggil ibunya, tetapi suaranya kalah oleh bunyi alu. Kedua anak itu menangis dan berteriak. Inaq Lembain hanya mendengar sayup-sayup. Tanpa menoleh, ia meminta mereka bersabar. Ia terus menumbuk, dan batu itu terus meninggi sampai suara anak-anaknya tidak terdengar.",
      "Setelah selesai, Inaq Lembain mengira anak-anaknya tertidur. Ia menerima upah beras, lalu meminta izin memasaknya di sana. Ketika nasi sudah siap, ia membawanya kepada anak-anaknya. Batu rendah tempat mereka duduk sudah tidak ada. Setelah mengingat teriakan tadi, ia menoleh dan melihat batu yang sangat tinggi. Puncaknya tidak terlihat.",
      "Inaq Lembain berlari, memeluk batu itu, dan menangis. Ia menyesal karena tidak memperhatikan teriakan anak-anaknya. Kemudian ia merasakan sabuk kain di pinggangnya. Ia melecutkan sabuk itu ke arah batu. Terdengar suara menggelegar, dan Batu Goloq terbelah menjadi tiga bagian yang jatuh di tempat berjauhan.",
      "Menurut cerita, tempat jatuhnya ketiga bagian itu dikenal sebagai Desa Gembong, Dasan Batu, dan Montong Teker. Inaq Lembain mencari anak-anaknya, tetapi tidak menemukan mereka. Tiba-tiba dua burung terbang mengelilinginya dan berbunyi setiap kali ia memanggil nama anaknya. Inaq Lembain yakin kedua burung itu jelmaan anak-anaknya, yaitu burung Kuwo dan Kelik. Ia merawat mereka dengan penuh kasih. Kisah ini mengingatkan kita untuk sungguh-sungguh mendengarkan orang yang kita sayangi, juga saat sedang sibuk.",
    ],
    sumber: [
      {
        judul: "Syaiful Bahri, “Batu Goloq”, Kantor Bahasa Nusa Tenggara Barat (diceritakan ulang)",
        url: "https://repositori.kemendikdasmen.go.id/16830/1/22_Batu%20Goloq_cover.pdf",
      },
    ],
  },
  {
    ceritaId: "batu-badaong",
    paragraf: [
      "Di sebuah desa kecil, tinggal seorang ibu yang biasa dipanggil Mama Lea. Ia hidup bersama dua anak lelakinya, Ado dan Fito. Ayah mereka meninggal lima belas tahun sebelumnya karena kecelakaan perahu. Sejak itu Mama Lea bekerja di kebun. Ia menanam pisang, jagung, dan singkong. Hasil kebun itulah sumber utama kehidupan keluarga mereka.",
      "Waktu berlalu dengan cepat. Ado dan Fito sudah lulus SMA, tetapi belum mempunyai pekerjaan. Mama Lea berharap kedua anaknya tumbuh dewasa dan mau bekerja. Namun, setiap hari mereka hanya bermalas-malasan. Padahal, merawat tanaman di kebun memerlukan waktu yang lama. Mama Lea yang mulai menua juga tidak sanggup lagi mencangkul sendirian. Ia sudah sering meminta bantuan, tetapi permintaannya tidak dihiraukan.",
      "Pada suatu hari, Mama Lea mendatangi tempat Ado dan Fito biasa berkumpul bersama teman-teman mereka. Kedua anaknya sedang asyik bermain domino. Dengan suara lemah, Mama Lea bertanya apakah mereka punya waktu sebentar. Ia menjelaskan bahwa badannya sedang tidak sehat, sedangkan jagung sudah waktunya dipanen. Hasil panen itu harus segera dijual ke pasar. Karena itu, ia meminta mereka ikut ke kebun.",
      "Ado menjawab bahwa ibunya biasa berkebun sendiri, jadi sebaiknya memanen sendiri juga. Fito menambahkan bahwa permainan mereka sedang seru. Ia meminta ibunya pergi dan tidak mengganggu. Mendengar perkataan itu, hati Mama Lea terluka. Ia berjalan pergi dengan perasaan sedih dan kecewa.",
      "Mama Lea mengenakan kebaya lusuh dan menutup kepalanya dengan selendang. Ia menuju sebuah tempat di hutan yang tidak jauh dari kebunnya. Di sana ada batu besar yang sangat dikeramatkan warga desa. Menurut cerita, batu itu dapat mendengar keluhan orang yang berhati bersih dan tulus. Orang menyebutnya Batu Badaong, atau batu berdaun, karena di atasnya tumbuh daun yang lebat. Tinggi batu itu tiga meter dan lebarnya empat meter.",
      "Sambil menangis di depan batu, Mama Lea menceritakan kesedihannya. Ia merasa tidak sanggup lagi karena anak-anaknya tidak pernah membantu dan tidak memedulikannya. Ia memohon agar batu itu mau menerima dirinya. Tidak lama kemudian terdengar guntur. Awan menjadi gelap, angin bertiup kencang, dan dahan pohon bergoyang hebat. Gerimis turun perlahan. Tanah bergetar, lalu batu itu terbuka di hadapan Mama Lea. Ia pun melangkah masuk.",
      "Malam harinya, Ado dan Fito pulang. Rumah mereka sunyi. Tidak ada makanan, dan ibu mereka juga tidak ada. Hingga hampir tengah malam, Mama Lea belum kembali. Mereka mulai lapar dan heran, sebab biasanya pada jam itu mereka sudah makan. Mereka bertanya kepada tetangga satu per satu, tetapi tidak seorang pun tahu. Akhirnya mereka pergi ke rumah tetua adat.",
      "Tetua adat menduga ibu mereka pergi ke batu keramat di hutan. Ia mengatakan bahwa siapa pun yang masuk ke dalam batu itu tidak akan bisa keluar lagi. Tanpa berpikir panjang, Ado dan Fito berlari ke hutan. Mereka menemukan batu besar seperti yang diceritakan. Mereka memanggil ibu mereka, meminta maaf, dan berjanji akan berubah serta mau bekerja.",
      "Saat itu mereka melihat selendang ibunya terjepit di celah batu. Barulah mereka mengerti bahwa ibu mereka berada di dalamnya. Sambil berlutut dan menangis, mereka memohon agar batu itu juga menerima mereka. Namun, batu itu tidak terbuka lagi. Di depan batu, keduanya menyanyikan lagu tentang Batu Badaong dan betapa sepi hidup tanpa ibu. Penyesalan mereka datang terlambat. Kisah ini mengingatkan kita untuk menghargai jerih payah orang tua dan segera membantu selagi masih ada kesempatan.",
    ],
    sumber: [
      {
        judul: "Ida Costansa Tamaela, “Batu Berdaun (Batu Badaong)”, Kantor Bahasa Provinsi Maluku, 2022 (diceritakan ulang)",
        url: "https://repositori.kemendikdasmen.go.id/29068/",
      },
    ],
  },
];
