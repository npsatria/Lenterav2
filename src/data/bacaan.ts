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
      "Pesut Mahakam adalah satwa nyata, yaitu mamalia air yang mirip lumba-lumba. Hewan ini terancam punah. Salah satu bahayanya adalah tersangkut jaring ikan. Karena itu, kisah ini juga mengingatkan kita untuk menyayangi keluarga dan menjaga Sungai Mahakam.",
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
];
