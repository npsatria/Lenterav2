/* KHUSUS SERVER: berisi kunci jawaban. Jangan diimpor komponen klien. */

export type Soal = {
  id: string;
  jenis: "pemahaman" | "numerasi";
  tanya: string;
  pilihan: string[];
  kunci: string;
};

export const SOAL_KUIS: Record<string, Soal[]> = {
  "pesut-mahakam": [
    {
      id: "pm-1",
      jenis: "pemahaman",
      tanya: "Mengapa kedua anak bermalam di hutan?",
      pilihan: [
        "Takut dimarahi karena kayu yang diminta belum lengkap",
        "Ingin memetik buah yang banyak tumbuh di bawah pohon rindang pada malam hari",
        "Disuruh Ayah menjaga ladang sampai musim panen di desa mereka selesai",
        "Tersesat ketika mencari jalan menuju rumah kecil di tepi Sungai Mahakam",
      ],
      kunci: "Takut dimarahi karena kayu yang diminta belum lengkap",
    },
    {
      id: "pm-2",
      jenis: "pemahaman",
      tanya: "Apa yang terjadi sebelum kedua anak melompat ke sungai?",
      pilihan: [
        "Mereka memakan bubur panas lalu tubuh mereka terasa terbakar",
        "Mereka dikejar ibu tiri yang marah karena kayu bakar belum juga terkumpul",
        "Mereka mencari Ayah yang sedang memancing ikan di tengah sungai pada sore hari",
        "Mereka ingin mengambil air sungai untuk memasak bubur di dapur rumah kecil",
      ],
      kunci: "Mereka memakan bubur panas lalu tubuh mereka terasa terbakar",
    },
    {
      id: "pm-3",
      jenis: "pemahaman",
      tanya: "Apa yang disesali Ayah di akhir cerita?",
      pilihan: [
        "Terlalu percaya pada perkataan orang lain daripada anaknya sendiri",
        "Menjual semua kayu bakar kepada tetangga tanpa menyisakannya untuk keperluan rumah",
        "Pindah ke tepi Sungai Mahakam tanpa membawa perahu dan perlengkapan untuk mencari ikan",
        "Terlalu sering bekerja di ladang sehingga tidak sempat memasak makanan untuk keluarganya",
      ],
      kunci: "Terlalu percaya pada perkataan orang lain daripada anaknya sendiri",
    },
    {
      id: "pm-4",
      jenis: "numerasi",
      tanya:
        "Menurut cerita, saat malam tiba pada hari kedua mencari kayu, berapa persen tugas hari itu yang sudah selesai?",
      pilihan: ["25%", "50%", "75%", "100%"],
      kunci: "50%",
    },
    {
      id: "pm-5",
      jenis: "numerasi",
      tanya:
        "Menurut cerita, anak-anak berjalan beberapa hari menuju tepi Sungai Mahakam. Jika setiap hari mereka berjalan 6 jam, berapa jam lama seluruh perjalanan itu?",
      pilihan: ["6 jam", "12 jam", "18 jam", "42 jam"],
      kunci: "12 jam",
    },
  ],
  "si-pahit-lidah": [
    {
      id: "spl-1",
      jenis: "pemahaman",
      tanya: "Apa yang membuat Serunting menuduh Aria berbuat curang?",
      pilihan: [
        "Jamur emas hanya tumbuh pada sisi yang menghadap lahan Aria",
        "Aria diam-diam menebang pohon pembatas lalu memindahkannya ke lahan milik Siti",
        "Aria menolak membagikan hasil panen dari lahan yang diwariskan oleh orang tuanya",
        "Aria hendak menjual lahan milik Siti kepada warga desa tanpa meminta izin lebih dulu",
      ],
      kunci: "Jamur emas hanya tumbuh pada sisi yang menghadap lahan Aria",
    },
    {
      id: "spl-2",
      jenis: "pemahaman",
      tanya: "Apa syarat Siti sebelum memberi tahu kelemahan Serunting?",
      pilihan: [
        "Aria berjanji tidak akan membunuh Serunting",
        "Aria harus mau pindah dan tinggal bersama mereka di istana",
        "Aria menyerahkan seluruh lahan warisan kepada Serunting",
        "Aria bertapa lebih dahulu di bawah pohon bambu yang rimbun",
      ],
      kunci: "Aria berjanji tidak akan membunuh Serunting",
    },
    {
      id: "spl-3",
      jenis: "pemahaman",
      tanya: "Bagaimana Serunting memakai kesaktiannya dalam perjalanan pulang?",
      pilihan: [
        "Menolong, misalnya mengubah tanah tandus menjadi hutan lebat",
        "Menghukum warga yang ditemuinya dengan mengubah rumah mereka menjadi batu",
        "Menaklukkan kerajaan-kerajaan lain agar namanya ditakuti di seluruh negeri",
        "Mengumpulkan jamur emas sebanyak-banyaknya untuk dibawa kembali ke istananya",
      ],
      kunci: "Menolong, misalnya mengubah tanah tandus menjadi hutan lebat",
    },
    {
      id: "spl-4",
      jenis: "numerasi",
      tanya:
        "Menurut cerita, berapa bulan lama Serunting bertapa di bawah pohon bambu? (1 tahun = 12 bulan)",
      pilihan: ["12 bulan", "24 bulan", "36 bulan", "84 bulan"],
      kunci: "24 bulan",
    },
    {
      id: "spl-5",
      jenis: "numerasi",
      tanya:
        "Menurut cerita, Aria meminta waktu untuk berpikir sebelum bertarung. Jika 1 hari = 24 jam, berapa jam waktu yang ia minta?",
      pilihan: ["24 jam", "48 jam", "72 jam", "168 jam"],
      kunci: "48 jam",
    },
  ],
  "danau-toba": [
    {
      id: "dt-1",
      jenis: "pemahaman",
      tanya: "Apa syarat yang harus dipenuhi Toba untuk menikah dengan sang putri?",
      pilihan: [
        "Merahasiakan bahwa istrinya berasal dari seekor ikan",
        "Berhenti memancing selamanya di sungai tempat ia menemukan sang putri",
        "Pindah dari desanya dan tinggal di tempat paling tinggi di dekat ladang",
        "Membangun rumah baru di tepi sungai agar istrinya dekat dengan air",
      ],
      kunci: "Merahasiakan bahwa istrinya berasal dari seekor ikan",
    },
    {
      id: "dt-2",
      jenis: "pemahaman",
      tanya: "Mengapa Toba sangat marah kepada Samosir?",
      pilihan: [
        "Bekal makan siangnya sudah habis dimakan Samosir",
        "Samosir merusak tanaman di ladang yang sudah dirawat sejak pagi",
        "Samosir menghilangkan kail yang biasa dipakai ayahnya untuk memancing",
        "Samosir pergi bermain tanpa pamit padahal diminta membantu di ladang",
      ],
      kunci: "Bekal makan siangnya sudah habis dimakan Samosir",
    },
    {
      id: "dt-3",
      jenis: "pemahaman",
      tanya: "Apa yang menjadi Pulau Samosir?",
      pilihan: [
        "Tempat tinggi yang menyelamatkan Samosir",
        "Rumah Toba yang terapung di tengah genangan air yang sangat luas",
        "Ladang tempat Toba biasa menanam, merawat, dan memanen hasil kebunnya",
        "Batu besar tempat sang putri berdiri sebelum ia kembali menjadi ikan",
      ],
      kunci: "Tempat tinggi yang menyelamatkan Samosir",
    },
    {
      id: "dt-4",
      jenis: "numerasi",
      tanya:
        "Menurut cerita, berapa orang anggota keluarga Toba setelah Samosir lahir? Jika setiap orang makan 3 kali sehari, berapa porsi yang disiapkan dalam sehari?",
      pilihan: ["6 porsi", "9 porsi", "12 porsi", "15 porsi"],
      kunci: "9 porsi",
    },
    {
      id: "dt-5",
      jenis: "numerasi",
      tanya:
        "Menurut cerita, berapa orang yang pergi meninggalkan rumah setelah rahasia terbongkar? Jika masing-masing membawa 4 bungkus bekal, berapa bungkus seluruhnya?",
      pilihan: ["4 bungkus", "8 bungkus", "12 bungkus", "16 bungkus"],
      kunci: "8 bungkus",
    },
  ],
  "biwar-naga": [
    {
      id: "bw-1",
      jenis: "pemahaman",
      tanya: "Mengapa ibu Biwar curiga saat melihat ikan hasil tangkapan anaknya?",
      pilihan: ["Ikannya jauh lebih besar daripada tangkapan biasanya", "Ikan itu sudah dimasak lebih dahulu oleh Biwar sebelum dibawa pulang ke honai", "Biwar membawa pulang ikan bersama seorang warga dari kampung halaman ibunya", "Biwar pulang tanpa membawa panah dan tombak yang biasa dipakainya berburu"],
      kunci: "Ikannya jauh lebih besar daripada tangkapan biasanya",
    },
    {
      id: "bw-2",
      jenis: "pemahaman",
      tanya: "Apa yang dilakukan Biwar setelah senjatanya tidak mampu melukai naga?",
      pilihan: ["Mendorong batu besar dari tebing ke arah kepala naga", "Pulang ke honai untuk meminta ibunya membuat tombak baru yang jauh lebih tajam", "Memanggil seluruh warga kampung agar bersama-sama menyerang naga dari perahu", "Menyelam ke danau lalu menunggu sampai naga tertidur pada malam hari"],
      kunci: "Mendorong batu besar dari tebing ke arah kepala naga",
    },
    {
      id: "bw-3",
      jenis: "pemahaman",
      tanya: "Mengapa ibu Biwar tinggal di hutan setelah serangan naga?",
      pilihan: ["Ia sadar tidak dapat kembali ke kampung", "Warga kampung melarangnya pulang karena menganggapnya penyebab datangnya naga", "Ia ingin mencari pohon sagu yang lebih banyak untuk dijual kepada warga", "Ia sedang menunggu perahu suaminya yang berlayar ke seberang lautan luas"],
      kunci: "Ia sadar tidak dapat kembali ke kampung",
    },
    {
      id: "bw-4",
      jenis: "numerasi",
      tanya: "Menurut cerita, warga menyeberang dengan beberapa perahu. Jika tiap perahu memuat 6 orang dan seperempat penumpangnya perempuan, berapa jumlah penumpang perempuan?",
      pilihan: ["12 orang", "15 orang", "18 orang", "24 orang"],
      kunci: "15 orang",
    },
    {
      id: "bw-5",
      jenis: "numerasi",
      tanya: "Menurut cerita, warga menyeberang dengan beberapa perahu. Jika 40% perahu membawa 5 orang dan sisanya membawa 7 orang, berapa jumlah seluruh penumpang?",
      pilihan: ["58 orang", "60 orang", "62 orang", "70 orang"],
      kunci: "62 orang",
    },
  ],
  "malin-kundang": [
    {
      id: "mk-1",
      jenis: "pemahaman",
      tanya: "Tanda apa yang membuat Mande Rubayah semakin yakin bahwa pemuda itu Malin?",
      pilihan: ["Bekas luka di lengannya", "Pakaian mewah yang dahulu dijahitkan ibunya sebelum ia berangkat merantau", "Kapal dagang yang bentuknya sama dengan kapal yang dulu membawanya pergi", "Cara bicaranya yang masih sama ketika menyapa nakhoda di tepi pantai"],
      kunci: "Bekas luka di lengannya",
    },
    {
      id: "mk-2",
      jenis: "pemahaman",
      tanya: "Mengapa Malin menolak mengakui ibunya?",
      pilihan: ["Ia malu kepada istrinya", "Ia lupa wajah ibunya karena sudah terlalu lama bekerja di negeri yang jauh", "Ia mengira perempuan itu hendak mengambil kapal dagang beserta seluruh isinya", "Anak buah kapalnya melarang ia berbicara dengan warga yang ada di pantai"],
      kunci: "Ia malu kepada istrinya",
    },
    {
      id: "mk-3",
      jenis: "pemahaman",
      tanya: "Mengapa pada awalnya Mande Rubayah tidak mengizinkan Malin merantau?",
      pilihan: ["Ia takut Malin tidak pulang seperti ayahnya", "Ia ingin Malin segera menikah dengan anak seorang saudagar di kampung mereka", "Ia membutuhkan Malin untuk memimpin seratus pekerja yang mengolah ladangnya", "Ia khawatir kapal dagang itu tidak memberi upah kepada para pekerja baru"],
      kunci: "Ia takut Malin tidak pulang seperti ayahnya",
    },
    {
      id: "mk-4",
      jenis: "numerasi",
      tanya: "Menurut cerita, Malin memiliki sejumlah pekerja. Jika 35% bekerja di kapal dan sisanya dibagi menjadi 5 kelompok ladang yang sama besar, berapa orang dalam satu kelompok?",
      pilihan: ["7 orang", "13 orang", "20 orang", "65 orang"],
      kunci: "13 orang",
    },
    {
      id: "mk-5",
      jenis: "numerasi",
      tanya: "Menurut cerita, Malin memiliki sejumlah pekerja. Misalkan 3 dari setiap 5 pekerja masuk pagi dan sisanya masuk sore. Berapa selisih jumlah pekerja pagi dan sore?",
      pilihan: ["10 orang", "20 orang", "40 orang", "60 orang"],
      kunci: "20 orang",
    },
  ],
  "batu-golog": [
    {
      id: "bg-1",
      jenis: "pemahaman",
      tanya: "Mengapa Inaq Lembain mendudukkan anak-anaknya di Batu Goloq?",
      pilihan: ["Agar mereka beristirahat sementara ia menumbuk padi", "Agar mereka dapat melihat Amaq Lembain pulang dari hutan sambil membawa kayu", "Karena pemilik rumah melarang anak-anak berada di dekat lumbung penyimpanan padi", "Karena anak sulungnya ingin bermain di tempat yang lebih tinggi daripada sawah"],
      kunci: "Agar mereka beristirahat sementara ia menumbuk padi",
    },
    {
      id: "bg-2",
      jenis: "pemahaman",
      tanya: "Mengapa teriakan anak-anak tidak segera ditanggapi dengan sungguh-sungguh?",
      pilihan: ["Ibu terus menumbuk dan hanya mendengarnya sayup-sayup", "Ibu sedang pergi ke pasar untuk menjual beras yang diterimanya sebagai upah", "Ibu mengira teriakan itu berasal dari anak-anak pemilik rumah yang sedang bermain", "Ibu tertidur di dekat lumbung karena lelah berjalan melewati sawah yang kering"],
      kunci: "Ibu terus menumbuk dan hanya mendengarnya sayup-sayup",
    },
    {
      id: "bg-3",
      jenis: "pemahaman",
      tanya: "Apa yang dilakukan Inaq Lembain untuk membelah batu yang meninggi?",
      pilihan: ["Melecutkan sabuk kain dari pinggangnya", "Menumbuk bagian bawah batu dengan alu yang biasa dipakainya untuk menumbuk padi", "Meminta Amaq Lembain menebang pohon besar agar menimpa batu yang tinggi itu", "Memanggil warga kampung untuk bersama-sama menggali tanah di sekeliling batu"],
      kunci: "Melecutkan sabuk kain dari pinggangnya",
    },
    {
      id: "bg-4",
      jenis: "numerasi",
      tanya: "Menurut cerita, batu itu terbelah menjadi beberapa bagian. Jika tiap bagian jatuh 4 km dari tempat semula dan Inaq Lembain mendatangi tiap bagian pergi-pulang, berapa km seluruh perjalanannya?",
      pilihan: ["12 km", "16 km", "24 km", "32 km"],
      kunci: "24 km",
    },
    {
      id: "bg-5",
      jenis: "numerasi",
      tanya: "Menurut cerita, berapa anggota keluarga Lembain? Misalkan 6 kg beras dibagi sama rata kepada seluruh anggota keluarga. Berapa kg bagian tiap orang?",
      pilihan: ["1 kg", "1,5 kg", "2 kg", "3 kg"],
      kunci: "1,5 kg",
    },
  ],
  "batu-badaong": [
    {
      id: "bb-1",
      jenis: "pemahaman",
      tanya: "Apa yang diminta Mama Lea saat mendatangi kedua anaknya?",
      pilihan: ["Membantunya memanen jagung di kebun", "Mencari ikan di laut untuk lauk makan malam seluruh keluarga mereka", "Memperbaiki perahu peninggalan ayah supaya dapat dipakai pergi ke pasar", "Mengantarnya ke rumah tetua adat untuk membicarakan masa depan mereka"],
      kunci: "Membantunya memanen jagung di kebun",
    },
    {
      id: "bb-2",
      jenis: "pemahaman",
      tanya: "Petunjuk apa yang membuat Ado dan Fito mengerti bahwa ibu mereka berada di dalam batu?",
      pilihan: ["Selendang ibu terjepit di celah batu", "Suara ibu terdengar memanggil mereka dari puncak batu yang tinggi", "Bekas kaki ibu mengarah dari rumah sampai ke tepi laut di dekat desa", "Daun di atas batu berguguran ketika mereka menyanyikan sebuah lagu"],
      kunci: "Selendang ibu terjepit di celah batu",
    },
    {
      id: "bb-3",
      jenis: "pemahaman",
      tanya: "Apa yang terjadi ketika kedua anak memohon agar batu itu juga menerima mereka?",
      pilihan: ["Batu itu tidak terbuka lagi", "Batu itu terbuka lalu mengembalikan ibu mereka dalam keadaan selamat", "Batu itu bergeser sehingga tampak jalan menuju kebun milik keluarga", "Tetua adat datang dan membuka batu itu dengan membacakan mantra"],
      kunci: "Batu itu tidak terbuka lagi",
    },
    {
      id: "bb-4",
      jenis: "numerasi",
      tanya: "Menurut cerita, berapa tinggi dan lebar batu itu? Jika sisi depannya dianggap persegi panjang, berapa selisih angka luas (m²) dan angka keliling (m)?",
      pilihan: ["2", "5", "12", "14"],
      kunci: "2",
    },
    {
      id: "bb-5",
      jenis: "numerasi",
      tanya: "Menurut cerita, sudah berapa tahun ayah mereka meninggal? Jika sekarang Ado berumur 19 tahun dan Fito 2 tahun lebih muda, berapa umur Fito saat ayahnya meninggal?",
      pilihan: ["2 tahun", "4 tahun", "6 tahun", "17 tahun"],
      kunci: "2 tahun",
    },
  ],
};
