import type { Event } from "@/features/events/types";
import type { MediaAsset } from "@/features/media/types";
import type {
  Assignment,
  Department,
  Period,
  Person,
} from "@/features/people/types";
import type { Publication } from "@/features/publications/types";

export const SEED_MEDIA: MediaAsset[] = [
  {
    id: "media-lab-mineral",
    name: "lab-mineral-processing.jpg",
    src: "/images/demo/lab-mineral-processing.jpg",
    alt: "Sampel bijih mineral tembaga dan besi, ayakan kuningan bertingkat, kacamata keselamatan, serta buku catatan praktikum di meja laboratorium",
    caption: "Foto ilustrasi · Meja praktikum pengolahan mineral dan analisis ukuran butir",
    mimeType: "image/jpeg",
    sizeBytes: 389120,
    width: 1408,
    height: 768,
    isIllustration: true,
    isDemoFixture: true,
    createdAt: "2026-11-10T09:00:00+07:00",
  },
  {
    id: "media-seminar-metalurgi",
    name: "hero-metallurgy-seminar.jpg",
    src: "/images/demo/hero-metallurgy-seminar.jpg",
    alt: "Pemateri menjelaskan kurva diagram fasa di papan tulis sementara mahasiswa teknik mencatat materi di ruang kelas bercahaya alami",
    caption: "Foto ilustrasi · Sesi kuliah teknis dan diskusi metalurgi kampus",
    mimeType: "image/jpeg",
    sizeBytes: 342500,
    width: 1408,
    height: 768,
    isIllustration: true,
    isDemoFixture: true,
    createdAt: "2026-11-15T10:30:00+07:00",
  },
  {
    id: "media-kunjungan-smelter",
    name: "field-smelter-visit.jpg",
    src: "/images/demo/field-smelter-visit.jpg",
    alt: "Mahasiswa teknik mengenakan helm dan rompi keselamatan mengamati peralatan tanur putar smelter dari jalur inspeksi",
    caption: "Foto ilustrasi · Pengamatan fasilitas tanur putar pada kunjungan lapangan",
    mimeType: "image/jpeg",
    sizeBytes: 412800,
    width: 1408,
    height: 768,
    isIllustration: true,
    isDemoFixture: true,
    createdAt: "2026-11-18T14:00:00+07:00",
  },
];

export const SEED_EVENTS: Event[] = [
  {
    id: "evt-workshop-mineral",
    slug: "workshop-pengolahan-mineral-analisis-butir",
    title: "Workshop Pengolahan Mineral dan Analisis Ukuran Butir",
    category: "Workshop",
    startAt: "2026-12-18T09:00:00+07:00",
    registrationDeadline: "2026-12-15T23:59:00+07:00",
    location: "Lab Pengolahan Mineral FT UNTIRTA, Cilegon (Luring)",
    description:
      "Pelatihan teknis pengantar preparasi sampel bijih, pemilihan seri ayakan standar, serta pembacaan kurva distribusi ukuran butir (P80) untuk tahap kominusi.\n\nPeserta diharapkan membawa buku catatan laboratorium, kalkulator ilmiah, dan memakai sepatu tertutup sesuai ketentuan keselamatan laboratorium. Materi modul dibagikan kepada peserta terdaftar sebelum sesi dimulai.",
    documentationSummary: "",
    status: "published",
    posterMediaId: "media-lab-mineral",
    registrationMode: "demo_preview",
    registrationUrl: "",
    registrationNote:
      "Contoh data demo. Pendaftaran peserta asli pada rilis produksi akan diteruskan ke formulir panitia SMENET UNTIRTA.",
    isDemoFixture: true,
    publishedAt: "2026-12-01T10:00:00+07:00",
    createdAt: "2026-11-28T13:00:00+07:00",
    updatedAt: "2026-12-01T10:00:00+07:00",
  },
  {
    id: "evt-sosialisasi-oprec",
    slug: "sosialisasi-oprec-pengurus-smenet-2027",
    title: "Sosialisasi Open Recruitment Pengurus SMENET UNTIRTA 2027",
    category: "Rekrutmen",
    startAt: "2026-12-28T13:30:00+07:00",
    registrationDeadline: null,
    location: "Aula Dekanat FT UNTIRTA & Zoom Meeting (Hibrida)",
    description:
      "Sesi pengenalan struktur divisi, agenda program kerja tahunan, dan tahapan seleksi Open Recruitment (OPREC) SMENET UNTIRTA Student Chapter bagi mahasiswa Teknik Metalurgi dan rumpun ilmu terkait.\n\nPeserta dapat berdiskusi langsung bersama pengurus aktif mengenai peran di Divisi Keilmuan, IT dan Media Digital, Hubungan Eksternal, serta Pengembangan Anggota.",
    documentationSummary: "",
    status: "published",
    posterMediaId: "media-seminar-metalurgi",
    registrationMode: "info_only",
    registrationUrl: "",
    registrationNote:
      "Kegiatan bersifat terbuka tanpa pendaftaran awal. Tautan ruang daring dan pembaruan tahap seleksi diumumkan melalui Instagram resmi @smenet.untirtasc.",
    isDemoFixture: true,
    publishedAt: "2026-12-03T11:00:00+07:00",
    createdAt: "2026-12-02T09:15:00+07:00",
    updatedAt: "2026-12-03T11:00:00+07:00",
  },
  {
    id: "evt-kunjungan-smelter",
    slug: "kunjungan-industri-inspeksi-peralatan-smelter",
    title: "Kunjungan Lapangan: Pengenalan Inspeksi Peralatan Smelter",
    category: "Kunjungan Industri",
    startAt: "2026-11-14T08:30:00+07:00",
    registrationDeadline: "2026-11-10T18:00:00+07:00",
    location: "Kawasan Industri Cilegon, Banten (Luring)",
    description:
      "Kunjungan akademik untuk mengamati alur preparasi bahan baku, pengoperasian tanur putar, serta prosedur keselamatan kerja dan inspeksi rutin peralatan pirometalurgi di area pabrik.",
    documentationSummary:
      "Kegiatan berlangsung sesuai jadwal dengan sesi pengarahan K3 di awal kunjungan, pengamatan jalur inspeksi area tanur putar, dan tanya jawab teknis bersama insinyur proses mengenai pemantauan suhu refraktori serta efisiensi energi.\n\nCatatan ringkasan teknis dari kunjungan ini juga telah dirangkum oleh tim redaksi pada kanal Publikasi agar dapat dibaca kembali oleh mahasiswa yang belum berkesempatan hadir.",
    status: "published",
    posterMediaId: "media-kunjungan-smelter",
    registrationMode: "demo_preview",
    registrationUrl: "",
    registrationNote:
      "Kegiatan contoh arsip yang telah selesai dilaksanakan.",
    isDemoFixture: true,
    publishedAt: "2026-11-01T09:00:00+07:00",
    createdAt: "2026-10-29T16:00:00+07:00",
    updatedAt: "2026-11-16T15:00:00+07:00",
  },
  {
    id: "evt-draf-eksplorasi",
    slug: "diskusi-teknis-eksplorasi-mineral-kritis",
    title: "Diskusi Teknis Eksplorasi Mineral Kritis dan Pemodelan Sumber Daya",
    category: "Seminar",
    startAt: "2027-01-14T10:00:00+07:00",
    registrationDeadline: "2027-01-11T17:00:00+07:00",
    location: "Ruang Seminar Gedung B FT UNTIRTA (Luring)",
    description:
      "Draf rencana diskusi teknis mengenai metode eksplorasi awal, sampling inti bor, dan dasar klasifikasi sumber daya mineral kritis di Indonesia. Jadwal pembicara masih dalam tahap konfirmasi pengurus.",
    documentationSummary: "",
    status: "draft",
    posterMediaId: "media-seminar-metalurgi",
    registrationMode: "info_only",
    registrationUrl: "",
    registrationNote: "Draf internal pengurus, belum dipublikasikan.",
    isDemoFixture: true,
    publishedAt: null,
    createdAt: "2026-12-06T14:20:00+07:00",
    updatedAt: "2026-12-07T09:40:00+07:00",
  },
];

export const SEED_PUBLICATIONS: Publication[] = [
  {
    id: "pub-catatan-ayakan",
    slug: "catatan-praktikum-evaluasi-efisiensi-ayakan",
    title: "Catatan Praktikum Metalurgi: Evaluasi Efisiensi Ayakan pada Pengolahan Bijih",
    category: "Catatan Teknis",
    author: "Tim Redaksi Keilmuan SMENET (Contoh)",
    excerpt:
      "Ringkasan langkah kerja analisis ayak bertingkat, perhitungan persen lolos kumulatif, serta sumber galat umum saat preparasi sampel di laboratorium.",
    content:
      "Analisis distribusi ukuran butir merupakan tahap dasar yang menentukan kinerja proses pemisahan mineral berikutnya. Dalam praktikum pengolahan mineral, mahasiswa umumnya menggunakan seri ayakan bertingkat dari bukaan kasar hingga halus untuk memperoleh kurva persen lolos kumulatif dan nilai ukuran P80.\n\nSalah satu kendala yang paling sering ditemui di meja laboratorium adalah kelebihan beban sampel pada ayakan teratas serta kelembapan material yang menyebabkan partikel halus menggumpal. Sebelum pengayakan dimulai, sampel bijih sebaiknya dikeringkan secara terkendali dan dibagi menggunakan riffle splitter agar representatif.\n\nSetelah waktu pengayakan selesai, setiap fraksi massa ditimbang dan dibandingkan terhadap massa umpan awal. Selisih kehilangan massa perlu dicatat untuk mengevaluasi ketelitian prosedur. Kebiasaan mencatat kondisi sampel dan waktu pengayakan membantu tim praktikum membaca anomali kurva secara lebih objektif.",
    coverMediaId: "media-lab-mineral",
    references: [
      "Wills, B. A., & Finch, J. A. (2016). Wills' Mineral Processing Technology (8th ed.). Butterworth-Heinemann.",
      "Catatan Modul Praktikum Pengolahan Mineral (Contoh Referensi Demo).",
    ],
    status: "published",
    isDemoFixture: true,
    publishedAt: "2026-12-04T09:00:00+07:00",
    createdAt: "2026-12-02T19:00:00+07:00",
    updatedAt: "2026-12-04T09:00:00+07:00",
  },
  {
    id: "pub-liputan-smelter",
    slug: "ringkasan-kunjungan-inspeksi-tanur-putar-smelter",
    title: "Ringkasan Kunjungan Lapangan: Mengenal Tahap Reduksi dan Inspeksi Tanur Putar",
    category: "Liputan Kegiatan",
    author: "Raka Pratama (Contoh)",
    excerpt:
      "Pelajaran utama dari kunjungan akademik mahasiswa ke fasilitas pirometalurgi, mulai dari persiapan umpan hingga pemantauan lapisan refraktori.",
    content:
      "Pada pertengahan November, rombongan mahasiswa peserta kunjungan lapangan mengamati langsung alur pengolahan bijih pada jalur tanur putar. Sebelum memasuki area observasi, seluruh peserta menerima pengarahan keselamatan kerja wajib mencakup jalur pejalan kaki, alat pelindung diri, dan batas zona panas.\n\nDari jalur inspeksi, pemandu teknis memaparkan peran pengeringan awal dan pengendalian profil temperatur sepanjang badan tanur agar reaksi reduksi berlangsung stabil. Pemeriksaan visual berkala pada selubung baja dan pemantauan titik panas (hot spot) menjadi indikator dini kondisi bata refraktori di sisi dalam.\n\nMelalui sesi tanya jawab, mahasiswa memperoleh gambaran konkret bahwa teori perpindahan panas dan termodinamika metalurgi di kelas berkaitan erat dengan keandalan operasi peralatan di lapangan.",
    coverMediaId: "media-kunjungan-smelter",
    references: [
      "Catatan Kunjungan Akademik SMENET UNTIRTA (Materi Contoh Demo).",
    ],
    status: "published",
    isDemoFixture: true,
    publishedAt: "2026-11-20T14:30:00+07:00",
    createdAt: "2026-11-18T11:00:00+07:00",
    updatedAt: "2026-11-20T14:30:00+07:00",
  },
  {
    id: "pub-draf-diagram-fasa",
    slug: "panduan-ringkas-membaca-diagram-fasa-biner",
    title: "Panduan Ringkas Membaca Diagram Fasa Biner untuk Mahasiswa Tingkat Awal",
    category: "Opini & Kajian",
    author: "Nadia Kusuma (Contoh)",
    excerpt:
      "Draf catatan belajar tentang garis likuidus, solidus, dan aturan tuas (lever rule) dalam penentuan fraksi fasa paduan logam.",
    content:
      "Diagram fasa biner sering menjadi pintu masuk mahasiswa teknik metalurgi dalam memahami hubungan antara komposisi, temperatur, dan struktur mikro paduan logam.\n\nPada draf ini, tim redaksi sedang menyusun contoh soal langkah demi langkah menggunakan sistem biner isomorf dan eutektik sederhana agar mudah dipelajari sebelum kuis tengah semester.",
    coverMediaId: null,
    references: [
      "Callister, W. D., & Rethwisch, D. G. Materials Science and Engineering: An Introduction.",
    ],
    status: "draft",
    isDemoFixture: true,
    publishedAt: null,
    createdAt: "2026-12-06T16:15:00+07:00",
    updatedAt: "2026-12-07T08:45:00+07:00",
  },
];

export const SEED_PERIODS: Period[] = [
  {
    id: "period-2026-2027",
    label: "Periode 2026/2027",
    yearRange: "2026/2027",
    isActive: true,
    summary:
      "Kepengurusan aktif SMENET UNTIRTA Student Chapter Periode 2026/2027.",
    order: 1,
  },
];

export const SEED_DEPARTMENTS: Department[] = [
  {
    id: "dept-bph",
    name: "Badan Pengurus Harian (BPH)",
    shortCode: "BPH",
    summary:
      "Mengoordinasikan arah kerja chapter, tata kelola organisasi, kesekretariatan, dan administrasi keuangan.",
    focusAreas: [
      "Perencanaan kalender kerja tahunan chapter",
      "Koordinasi dengan dosen pembina dan induk SME",
      "Administrasi surat, arsip, dan pelaporan periode",
    ],
    order: 1,
  },
  {
    id: "dept-keilmuan",
    name: "Divisi Keilmuan & Akademik",
    shortCode: "Keilmuan",
    summary:
      "Menyelenggarakan kuliah tamu, diskusi teknis pertambangan dan metalurgi, serta menyunting tulisan kajian mahasiswa.",
    focusAreas: [
      "Kuliah tamu dan workshop laboratorium",
      "Penyusunan catatan teknis dan kajian ilmiah",
      "Pendampingan persiapan kompetisi keilmuan",
    ],
    order: 2,
  },
  {
    id: "dept-it",
    name: "Divisi IT & Media Digital",
    shortCode: "IT & Media",
    summary:
      "Mengelola platform digital chapter, pembaruan agenda dan publikasi, dokumentasi kegiatan, serta kanal media sosial.",
    focusAreas: [
      "Pengembangan dan pemeliharaan website SMENET UNTIRTA",
      "Publikasi agenda dan dokumentasi kegiatan",
      "Pengelolaan arsip aset digital chapter",
    ],
    order: 3,
  },
  {
    id: "dept-eksternal",
    name: "Divisi Hubungan Eksternal & Kemitraan",
    shortCode: "Eksternal",
    summary:
      "Membangun komunikasi dengan alumni, praktisi industri, komunitas keilmuan, dan chapter mahasiswa lain.",
    focusAreas: [
      "Koordinasi kunjungan lapangan dan pembicara tamu",
      "Komunikasi kemitraan kegiatan akademik",
      "Jejaring antar student chapter SME",
    ],
    order: 4,
  },
  {
    id: "dept-psdm",
    name: "Divisi Pengembangan Anggota (PSDM)",
    shortCode: "PSDM",
    summary:
      "Menjalankan rekrutmen anggota baru, pengenalan organisasi, dan program penguatan kompetensi pengurus.",
    focusAreas: [
      "Pelaksanaan Open Recruitment musiman",
      "Orientasi anggota baru dan kaderisasi",
      "Evaluasi keaktifan dan regenerasi pengurus",
    ],
    order: 5,
  },
];

export const SEED_PEOPLE: Person[] = [
  {
    id: "person-raka",
    fullName: "Raka Pratama (Contoh)",
    major: "Teknik Metalurgi",
    cohort: "Angkatan 2023",
    shortBio: "Fokus kajian pirometalurgi dan koordinasi program kerja chapter.",
    isDemoFixture: true,
  },
  {
    id: "person-siti",
    fullName: "Siti Rahmawati (Contoh)",
    major: "Teknik Metalurgi",
    cohort: "Angkatan 2023",
    shortBio: "Mendampingi koordinasi lintas divisi dan tata kelola kegiatan.",
    isDemoFixture: true,
  },
  {
    id: "person-nadia",
    fullName: "Nadia Kusuma (Contoh)",
    major: "Teknik Metalurgi",
    cohort: "Angkatan 2023",
    shortBio: "Penanggung jawab platform digital dan standar dokumentasi konten.",
    isDemoFixture: true,
  },
  {
    id: "person-bagas",
    fullName: "Bagas Wicaksono (Contoh)",
    major: "Teknik Metalurgi",
    cohort: "Angkatan 2023",
    shortBio: "Penggerak kelas diskusi pengolahan mineral dan tulisan teknis.",
    isDemoFixture: true,
  },
  {
    id: "person-putri",
    fullName: "Putri Anggraini (Contoh)",
    major: "Teknik Metalurgi",
    cohort: "Angkatan 2024",
    shortBio: "Mengelola komunikasi pembicara tamu dan kunjungan industri.",
    isDemoFixture: true,
  },
  {
    id: "person-laras",
    fullName: "Larasati Dewi (Contoh)",
    major: "Teknik Metalurgi",
    cohort: "Angkatan 2023",
    shortBio: "Koordinator rekrutmen musiman dan pendampingan anggota baru.",
    isDemoFixture: true,
  },
  {
    id: "person-farhan",
    fullName: "Farhan Hidayat (Contoh)",
    major: "Teknik Metalurgi",
    cohort: "Angkatan 2024",
    shortBio: "Pengelola publikasi agenda, media kegiatan, dan arsip digital.",
    isDemoFixture: true,
  },
  {
    id: "person-dimas",
    fullName: "Dimas Mahendra (Contoh)",
    major: "Teknik Metalurgi",
    cohort: "Angkatan 2022",
    shortBio: "Pengurus periode sebelumnya yang kini mendampingi sebagai alumni chapter.",
    isDemoFixture: true,
  },
];

export const SEED_ASSIGNMENTS: Assignment[] = [
  // Periode 2026/2027 (Aktif)
  {
    id: "asg-2627-raka",
    personId: "person-raka",
    periodId: "period-2026-2027",
    departmentId: "dept-bph",
    roleTitle: "Ketua Chapter (President)",
    isLead: true,
    order: 1,
  },
  {
    id: "asg-2627-siti",
    personId: "person-siti",
    periodId: "period-2026-2027",
    departmentId: "dept-bph",
    roleTitle: "Wakil Ketua Chapter (Vice President)",
    isLead: true,
    order: 2,
  },
  {
    id: "asg-2627-bagas",
    personId: "person-bagas",
    periodId: "period-2026-2027",
    departmentId: "dept-keilmuan",
    roleTitle: "Kepala Divisi Keilmuan & Akademik",
    isLead: true,
    order: 3,
  },
  {
    id: "asg-2627-nadia",
    personId: "person-nadia",
    periodId: "period-2026-2027",
    departmentId: "dept-it",
    roleTitle: "Kepala Divisi IT & Media Digital",
    isLead: true,
    order: 4,
  },
  {
    id: "asg-2627-farhan",
    personId: "person-farhan",
    periodId: "period-2026-2027",
    departmentId: "dept-it",
    roleTitle: "Staf Divisi IT & Media Digital",
    isLead: false,
    order: 5,
  },
  {
    id: "asg-2627-putri",
    personId: "person-putri",
    periodId: "period-2026-2027",
    departmentId: "dept-eksternal",
    roleTitle: "Kepala Divisi Hubungan Eksternal",
    isLead: true,
    order: 6,
  },
  {
    id: "asg-2627-laras",
    personId: "person-laras",
    periodId: "period-2026-2027",
    departmentId: "dept-psdm",
    roleTitle: "Kepala Divisi PSDM",
    isLead: true,
    order: 7,
  },
];
