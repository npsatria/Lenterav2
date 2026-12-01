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
};
