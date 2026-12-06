// Proposal kit — the offers a proposal can start from. Scope wording follows the service pages on the website, so a
// proposal never promises more than the site does. Every field is in English and Indonesian. Everything here is a
// starting point: the form lets you edit the deliverables, steps, inputs, assumptions and payment schedule per proposal.
// planFee is the working price from the business plan, shown only as a hint in the fee field; it is never filled in.
// basis: "fixed" (instalments), "monthly" (retainer) or "mandate" (monthly retainer credited against a success fee).

const B = (en, id) => ({ en, id });

export const OFFERS = [
  {
    key: "deckAudit", basis: "fixed", planFee: 15000000,
    name: B("Deck Audit", "Audit Dek"),
    subjectHint: B("the FY25 board update deck", "dek pembaruan dewan FY25"),
    objective: B("An independent review of {subject} before it goes out: every figure checked against every other mention of it and against the source you supply, the storyline read title by title, and anything that still looks like a draft marked, with a written report on what to fix.",
      "Tinjauan independen atas {subject} sebelum dikirim: setiap angka dicocokkan dengan setiap penyebutannya dan dengan sumber yang Anda berikan, alur cerita dibaca judul demi judul, dan apa pun yang masih tampak seperti draf ditandai, disertai laporan tertulis tentang apa yang harus diperbaiki."),
    deliverables: [
      B("A written report (PDF): our view, what to fix before the deck goes out, the page to rebuild first, and every finding with what to do about it", "Laporan tertulis (PDF): pandangan kami, apa yang harus diperbaiki sebelum dek dikirim, halaman yang dibangun ulang lebih dulu, dan setiap temuan beserta tindak lanjutnya"),
      B("Figures traced to your model or source document, where you supply one", "Penelusuran angka ke model atau dokumen sumber Anda, jika Anda memberikannya"),
      B("A 45-minute readout with the people who will make the changes", "Sesi pembahasan 45 menit bersama orang yang akan mengerjakan perbaikannya"),
    ],
    steps: [
      { title: B("Send the deck", "Pengiriman dek"), text: B("You send the deck as PowerPoint or PDF, with the model or source document if you want figures traced to it.", "Anda mengirim dek dalam bentuk PowerPoint atau PDF, beserta model atau dokumen sumber jika Anda ingin angkanya ditelusuri."), when: B("Day 0", "Hari ke-0") },
      { title: B("Review", "Tinjauan"), text: B("Software reads every figure, title and page; a senior reviewer goes through each finding, sets aside what is not an issue and adds a view.", "Perangkat lunak membaca setiap angka, judul dan halaman; peninjau senior menelaah setiap temuan, menyisihkan yang bukan masalah, dan menambahkan pandangan."), when: B("Within three working days", "Dalam tiga hari kerja") },
      { title: B("Report and readout", "Laporan dan pembahasan"), text: B("We send the written report and walk through it with your team.", "Kami mengirim laporan tertulis dan membahasnya bersama tim Anda."), when: B("At a time agreed with you", "Pada waktu yang disepakati dengan Anda") },
    ],
    inputs: [
      B("The final or near-final deck, as PowerPoint (preferred) or PDF", "Dek final atau hampir final, dalam bentuk PowerPoint (lebih disukai) atau PDF"),
      B("The model or source document the figures come from, if you want them traced", "Model atau dokumen sumber angka-angkanya, jika Anda ingin angka ditelusuri"),
      B("One contact for questions during the review", "Satu narahubung untuk pertanyaan selama tinjauan"),
    ],
    assumptions: [
      B("One deck, in Indonesian or English.", "Satu dek, berbahasa Indonesia atau Inggris."),
      B("The report is written in the language you choose; the readout is in Indonesian or English.", "Laporan ditulis dalam bahasa yang Anda pilih; sesi pembahasan dalam bahasa Indonesia atau Inggris."),
    ],
    exclusions: [
      B("Rewriting or rebuilding the deck. If you want us to make the changes, we quote that separately.", "Penulisan ulang atau pembangunan ulang dek. Jika Anda ingin kami yang mengerjakan perbaikannya, kami memberikan penawaran terpisah."),
      B("Verifying the accounts or the model behind the deck. We report where the deck disagrees with itself or with the source you send; we do not confirm that the underlying figures are correct.", "Verifikasi pembukuan atau model di balik dek. Kami melaporkan di mana dek tidak konsisten dengan dirinya sendiri atau dengan sumber yang Anda kirim; kami tidak memastikan bahwa angka dasarnya benar."),
      B("Figures inside charts pasted as pictures, which can be checked by eye only.", "Angka di dalam grafik yang ditempel sebagai gambar, yang hanya dapat diperiksa secara visual."),
    ],
    schedule: [{ label: B("On acceptance of this proposal", "Pada saat proposal ini diterima"), pct: 100 }],
  },
  {
    key: "deckAuditQuarterly", basis: "fixed", planFee: null,
    name: B("Deck Audit every results season", "Audit Dek setiap musim rilis kinerja"),
    subjectHint: B("the four quarterly results decks for FY2026", "empat dek hasil triwulanan FY2026"),
    objective: B("To audit {subject} before each one goes out, so every figure agrees with the rest of the deck, with the source you supply and with what you reported last quarter.",
      "Mengaudit {subject} sebelum masing-masing dirilis, agar setiap angka selaras dengan bagian lain dek, dengan sumber yang Anda berikan, dan dengan apa yang Anda laporkan pada triwulan lalu."),
    deliverables: [
      B("An audit of each quarter's results deck before release: every figure checked against every other mention of it and against your source, the storyline read title by title, and anything that still looks like a draft marked", "Audit atas dek hasil setiap triwulan sebelum dirilis: setiap angka dicocokkan dengan setiap penyebutannya dan dengan sumber Anda, alur cerita dibaca judul demi judul, dan apa pun yang masih tampak seperti draf ditandai"),
      B("A comparison with last quarter's deck: figures for earlier periods that changed without a note, and what changed in the storyline", "Perbandingan dengan dek triwulan lalu: angka periode sebelumnya yang berubah tanpa catatan, dan perubahan pada alur cerita"),
      B("A written report each quarter (PDF), with the findings set against last quarter's", "Laporan tertulis setiap triwulan (PDF), dengan temuan yang dibandingkan dengan triwulan lalu"),
      B("A readout each quarter with the people who will make the changes", "Sesi pembahasan setiap triwulan bersama orang yang akan mengerjakan perbaikannya"),
    ],
    steps: [
      { title: B("Results calendar", "Kalender rilis"), text: B("We agree the year's results dates and reserve a review slot before each release.", "Kami menyepakati tanggal rilis hasil sepanjang tahun dan menyiapkan jadwal tinjauan sebelum setiap rilis."), when: B("At the start", "Di awal") },
      { title: B("Each quarter", "Setiap triwulan"), text: B("You send the deck, with the source document if you want figures traced; we compare it with last quarter's deck and send the report.", "Anda mengirim dek, beserta dokumen sumber jika Anda ingin angkanya ditelusuri; kami membandingkannya dengan dek triwulan lalu dan mengirim laporannya."), when: B("On the agreed dates", "Pada tanggal yang disepakati") },
      { title: B("Readout", "Pembahasan"), text: B("We walk your team through the findings before the deck is released.", "Kami membahas temuan bersama tim Anda sebelum dek dirilis."), when: B("Before each release", "Sebelum setiap rilis") },
    ],
    inputs: [
      B("The results calendar for the year", "Kalender rilis hasil untuk tahun tersebut"),
      B("Each quarter's deck as PowerPoint (preferred) or PDF on the agreed date, with the source document if you want figures traced", "Dek setiap triwulan dalam bentuk PowerPoint (lebih disukai) atau PDF pada tanggal yang disepakati, beserta dokumen sumber jika Anda ingin angkanya ditelusuri"),
      B("Last quarter's deck as released, for the first review", "Dek triwulan lalu sebagaimana dirilis, untuk tinjauan pertama"),
      B("One contact for questions during each review", "Satu narahubung untuk pertanyaan selama setiap tinjauan"),
    ],
    assumptions: [
      B("Four results decks in twelve months, in Indonesian or English.", "Empat dek hasil dalam dua belas bulan, berbahasa Indonesia atau Inggris."),
      B("The turnaround for each review is agreed with the results calendar at the start.", "Waktu penyelesaian setiap tinjauan disepakati bersama kalender rilis di awal."),
    ],
    exclusions: [
      B("Rewriting or rebuilding the decks. If you want us to make the changes, we quote that separately.", "Penulisan ulang atau pembangunan ulang dek. Jika Anda ingin kami yang mengerjakan perbaikannya, kami memberikan penawaran terpisah."),
      B("Verifying the accounts or the model behind the decks. We report where a deck disagrees with itself, with your source or with last quarter's deck; we do not confirm that the underlying figures are correct.", "Verifikasi pembukuan atau model di balik dek. Kami melaporkan di mana dek tidak konsisten dengan dirinya sendiri, dengan sumber Anda, atau dengan dek triwulan lalu; kami tidak memastikan bahwa angka dasarnya benar."),
      B("Figures inside charts pasted as pictures, which can be checked by eye only.", "Angka di dalam grafik yang ditempel sebagai gambar, yang hanya dapat diperiksa secara visual."),
    ],
    schedule: [
      { label: B("Before the first results season (on acceptance)", "Sebelum musim rilis pertama (pada saat proposal diterima)"), pct: 25 },
      { label: B("Before the second results season", "Sebelum musim rilis kedua"), pct: 25 },
      { label: B("Before the third results season", "Sebelum musim rilis ketiga"), pct: 25 },
      { label: B("Before the fourth results season", "Sebelum musim rilis keempat"), pct: 25 },
    ],
  },
  {
    key: "deckProject", basis: "fixed", planFee: 85000000,
    name: B("Board and executive deck", "Dek dewan dan eksekutif"),
    subjectHint: B("the 2027 strategy deck for the board", "dek strategi 2027 untuk dewan"),
    objective: B("To build {subject} from one investment thesis, so the board, the executive team and the market hear the same story, with every figure reconciled to your model.",
      "Membangun {subject} dari satu tesis investasi, agar dewan, tim eksekutif dan pasar mendengar cerita yang sama, dengan setiap angka direkonsiliasi ke model Anda."),
    deliverables: [
      B("Investment-thesis workshop with management", "Lokakarya tesis investasi bersama manajemen"),
      B("The deck, with an action title on every page and a one-page decision memo", "Dek dengan judul aksi di setiap halaman dan memo keputusan satu halaman"),
      B("Reconciliation log tying every figure to your model", "Log rekonsiliasi yang mengaitkan setiap angka dengan model Anda"),
      B("Rehearsal with the presenters", "Gladi bersih bersama para penyaji"),
    ],
    steps: [
      { title: B("Brief", "Brief"), text: B("A one-page brief: audience, decision, sources and deadline.", "Brief satu halaman: audiens, keputusan, sumber dan tenggat."), when: null },
      { title: B("Storyline", "Alur cerita"), text: B("Thesis workshop and storyboard; the storyboard is signed off before layout starts.", "Lokakarya tesis dan storyboard; storyboard disetujui sebelum tata letak dimulai."), when: null },
      { title: B("Build", "Penyusunan"), text: B("Pages built and figures reconciled to your model; a four-eyes check before anything reaches the board.", "Halaman disusun dan angka direkonsiliasi ke model Anda; pemeriksaan empat mata sebelum apa pun sampai ke dewan."), when: null },
      { title: B("Rehearsal and final", "Gladi dan final"), text: B("Rehearsal with the presenters and the final files.", "Gladi bersama para penyaji dan berkas final."), when: null },
    ],
    inputs: [
      B("Access to management for the thesis workshop", "Akses ke manajemen untuk lokakarya tesis"),
      B("The model and the figures the deck must use, and the person who owns them", "Model dan angka yang harus digunakan dek, serta pemiliknya"),
      B("Your brand guidelines and template, if you have them", "Pedoman merek dan templat Anda, jika ada"),
      B("Sign-off on the storyboard and on the final deck by a named person", "Persetujuan atas storyboard dan dek final oleh orang yang ditunjuk"),
    ],
    assumptions: [
      B("One deck in one language; a version in the second language is quoted separately unless listed above.", "Satu dek dalam satu bahasa; versi dalam bahasa kedua ditawarkan terpisah kecuali tercantum di atas."),
      B("The timeline assumes feedback within two working days at each sign-off.", "Jadwal mengasumsikan masukan dalam dua hari kerja pada setiap tahap persetujuan."),
    ],
    exclusions: [
      B("Building or auditing the financial model.", "Penyusunan atau audit model keuangan."),
      B("Legal, tax or regulatory advice on the content.", "Nasihat hukum, pajak atau regulasi atas isinya."),
      B("Printing and venue production.", "Pencetakan dan produksi acara."),
    ],
    schedule: [{ label: B("On acceptance of this proposal", "Pada saat proposal ini diterima"), pct: 50 }, { label: B("On delivery of the final deck", "Pada saat dek final diserahkan"), pct: 50 }],
  },
  {
    key: "businessCase", basis: "fixed", planFee: null,
    name: B("Business case and feasibility study", "Kajian bisnis dan studi kelayakan"),
    subjectHint: B("the business case for the new distribution centre", "kajian bisnis untuk pusat distribusi baru"),
    objective: B("To build {subject}: a model your board and lenders can test, the assumptions behind it with their sources, and the board paper that presents the result, with every figure reconciled between them.",
      "Menyusun {subject}: model yang dapat diuji dewan dan pemberi pinjaman, asumsi beserta sumbernya, serta makalah dewan yang menyajikan hasilnya, dengan setiap angka direkonsiliasi di antara keduanya."),
    deliverables: [
      B("Financial model to our modelling standard: inputs with sources, three statements, returns, sensitivities and integrity checks", "Model keuangan sesuai standar pemodelan kami: input beserta sumber, tiga laporan keuangan, imbal hasil, sensitivitas dan pemeriksaan integritas"),
      B("Assumptions book: every assumption, its source, its owner and how much the result depends on it", "Buku asumsi: setiap asumsi, sumbernya, pemiliknya dan seberapa besar hasil bergantung padanya"),
      B("A memo of the method, the result, the sensitivities and the limitations", "Memo tentang metode, hasil, sensitivitas dan keterbatasan"),
      B("The board or lender paper, reconciled to the model", "Makalah untuk dewan atau pemberi pinjaman, direkonsiliasi dengan model"),
    ],
    steps: [
      { title: B("Scope and data", "Lingkup dan data"), text: B("The decision the case supports, the options compared, and a data request.", "Keputusan yang didukung kajian, opsi yang dibandingkan, dan permintaan data."), when: null },
      { title: B("Model and assumptions", "Model dan asumsi"), text: B("The model built and every assumption sourced; a working session on the assumptions with your team.", "Model disusun dan setiap asumsi bersumber; sesi kerja tentang asumsi bersama tim Anda."), when: null },
      { title: B("Results and review", "Hasil dan tinjauan"), text: B("Results and sensitivities; a second review of the model against our checklist before you see it.", "Hasil dan sensitivitas; tinjauan kedua atas model berdasarkan daftar periksa kami sebelum diserahkan."), when: null },
      { title: B("Paper and presentation", "Makalah dan presentasi"), text: B("The memo and the board or lender paper; presentation to the decision-makers if you wish.", "Memo serta makalah untuk dewan atau pemberi pinjaman; presentasi kepada pengambil keputusan bila diinginkan."), when: null },
    ],
    inputs: [
      B("Historical financial statements or management accounts", "Laporan keuangan historis atau laporan manajemen"),
      B("The operating and cost data the case depends on, and the people who own them", "Data operasional dan biaya yang menjadi dasar kajian, beserta pemiliknya"),
      B("Quotes, contracts or term sheets for the main costs and the financing, where they exist", "Penawaran, kontrak atau term sheet untuk biaya utama dan pembiayaan, bila ada"),
      B("One decision-maker who signs off the scope and the final paper", "Satu pengambil keputusan yang menyetujui lingkup dan makalah final"),
    ],
    assumptions: [
      B("The options compared are agreed at the start; further options are quoted separately.", "Opsi yang dibandingkan disepakati di awal; opsi tambahan ditawarkan terpisah."),
      B("Data is provided within five working days of the request.", "Data diberikan dalam lima hari kerja sejak permintaan."),
    ],
    exclusions: [
      B("Investment recommendations on securities, and valuations or fairness opinions for capital-market purposes, which must come from an OJK-registered appraiser.", "Rekomendasi investasi atas efek, serta penilaian atau pendapat kewajaran untuk keperluan pasar modal, yang harus dikerjakan oleh penilai yang terdaftar di OJK."),
      B("Audit or verification of the historical figures.", "Audit atau verifikasi atas angka historis."),
      B("Legal, tax and regulatory advice.", "Nasihat hukum, pajak dan regulasi."),
    ],
    schedule: [{ label: B("On acceptance of this proposal", "Pada saat proposal ini diterima"), pct: 50 }, { label: B("On delivery of the final paper", "Pada saat makalah final diserahkan"), pct: 50 }],
  },
  {
    key: "entryPack", basis: "fixed", planFee: null,
    name: B("Indonesia entry decision pack", "Paket keputusan masuk pasar Indonesia"),
    subjectHint: B("the decision on entering Indonesia with the new product line", "keputusan masuk ke Indonesia dengan lini produk baru"),
    objective: B("To give your board {subject}: the market evidence, the entry options compared, the business case for the preferred option and a first-year plan, in one paper your headquarters can test.",
      "Memberikan kepada dewan Anda {subject}: bukti pasar, perbandingan opsi masuk, kajian bisnis untuk opsi terpilih dan rencana tahun pertama, dalam satu makalah yang dapat diuji kantor pusat Anda."),
    deliverables: [
      B("Market assessment: demand, customers, competitors and prices, with every source named", "Penilaian pasar: permintaan, pelanggan, pesaing dan harga, dengan setiap sumber disebutkan"),
      B("Regulatory and licensing map, prepared with the law firm named in this proposal", "Peta regulasi dan perizinan, disusun bersama firma hukum yang disebut dalam proposal ini"),
      B("Entry options compared: own company, partner or distributor, acquisition or joint venture", "Perbandingan opsi masuk: perusahaan sendiri, mitra atau distributor, akuisisi atau usaha patungan"),
      B("Business case for the preferred option, to our modelling standard", "Kajian bisnis untuk opsi terpilih, sesuai standar pemodelan kami"),
      B("Board paper and first-year plan", "Makalah dewan dan rencana tahun pertama"),
    ],
    steps: [
      { title: B("Questions and scope", "Pertanyaan dan lingkup"), text: B("The questions the board must answer, the options in scope, and the data request.", "Pertanyaan yang harus dijawab dewan, opsi dalam lingkup, dan permintaan data."), when: null },
      { title: B("Market and regulation", "Pasar dan regulasi"), text: B("Market assessment, and the regulatory and licensing map with the law firm.", "Penilaian pasar, serta peta regulasi dan perizinan bersama firma hukum."), when: null },
      { title: B("Options and business case", "Opsi dan kajian bisnis"), text: B("Options compared on cost, time, control and risk; the business case for the preferred one.", "Opsi dibandingkan dari sisi biaya, waktu, kendali dan risiko; kajian bisnis untuk opsi terpilih."), when: null },
      { title: B("Board paper", "Makalah dewan"), text: B("The paper and the first-year plan; presentation to the board or headquarters if you wish.", "Makalah dan rencana tahun pertama; presentasi kepada dewan atau kantor pusat bila diinginkan."), when: null },
    ],
    inputs: [
      B("Your strategy for the region, the products in scope and the budget envelope", "Strategi Anda untuk kawasan, produk dalam lingkup, dan batas anggaran"),
      B("Product, cost and pricing data for the business case", "Data produk, biaya dan harga untuk kajian bisnis"),
      B("A sponsor at headquarters who signs off the scope and the paper", "Sponsor di kantor pusat yang menyetujui lingkup dan makalah"),
    ],
    assumptions: [
      B("The law firm's fees are agreed and paid separately unless included above.", "Biaya firma hukum disepakati dan dibayar terpisah kecuali tercantum di atas."),
      B("Market data comes from public and purchased sources named in the paper; interviews are included only if listed above.", "Data pasar berasal dari sumber publik dan sumber berbayar yang disebut dalam makalah; wawancara termasuk hanya bila tercantum di atas."),
    ],
    exclusions: [
      B("Legal opinions, which come from the law firm.", "Pendapat hukum, yang diberikan oleh firma hukum."),
      B("Company set-up, licensing applications and compliance, which a corporate-services firm handles.", "Pendirian perusahaan, pengajuan perizinan dan kepatuhan, yang ditangani oleh firma jasa korporasi."),
      B("Representing your company in the market or searching for partners and sites.", "Mewakili perusahaan Anda di pasar atau mencari mitra dan lokasi."),
    ],
    schedule: [{ label: B("On acceptance of this proposal", "Pada saat proposal ini diterima"), pct: 50 }, { label: B("On delivery of the board paper", "Pada saat makalah dewan diserahkan"), pct: 50 }],
  },
  // Transactions (December 2026 M&A assessment, P1). Fixed-fee work that prepares for a transaction; none of these
  // offers runs a sale, approaches buyers or recommends securities. Valuation reports and fairness opinions stay
  // with a KJPP, legal work with a law firm, audit-grade due diligence with a public accounting firm.
  {
    key: "sellReady", basis: "fixed", planFee: null,
    name: B("Sell-side readiness package", "Paket kesiapan penjualan"),
    subjectHint: B("the possible sale of a majority stake in the company", "rencana penjualan saham mayoritas perusahaan"),
    objective: B("To prepare the company for {subject}: what a buyer will find in your numbers, an indicative price range and the evidence for it, the equity story, the documents a buyer reads first and a longlist of plausible buyers, so the shareholders can decide whether, when and how to go to market.",
      "Menyiapkan perusahaan untuk {subject}: apa yang akan ditemukan pembeli dalam angka Anda, kisaran harga indikatif beserta dasarnya, kisah ekuitas, dokumen yang pertama kali dibaca pembeli, dan daftar panjang calon pembeli yang masuk akal, agar pemegang saham dapat memutuskan apakah, kapan dan bagaimana masuk ke pasar."),
    deliverables: [
      B("Information-quality review: what a buyer's due diligence is likely to find in the accounts, tax, licences and contracts, and what to fix before marketing", "Tinjauan kualitas informasi: apa yang kemungkinan ditemukan uji tuntas pembeli dalam pembukuan, pajak, perizinan dan kontrak, serta apa yang perlu diperbaiki sebelum dipasarkan"),
      B("Normalised three-year financials and a forward model to our modelling standard", "Laporan keuangan tiga tahun yang dinormalisasi dan model proyeksi sesuai standar pemodelan kami"),
      B("Indicative price range with the method and comparables behind it, for the shareholders' own decision (not a valuation report)", "Kisaran harga indikatif beserta metode dan pembanding yang mendasarinya, untuk keputusan pemegang saham sendiri (bukan laporan penilaian)"),
      B("Equity story, information memorandum and a two-page anonymous teaser, in Indonesian and English", "Kisah ekuitas, memorandum informasi dan teaser anonim dua halaman, dalam bahasa Indonesia dan Inggris"),
      B("Data-room index and the request list a buyer will send", "Indeks data room dan daftar permintaan yang akan dikirim pembeli"),
      B("Longlist of 30 to 100 plausible strategic, financial and foreign buyers, with the reason each fits", "Daftar panjang 30 hingga 100 calon pembeli strategis, finansial dan asing yang masuk akal, beserta alasan kecocokan masing-masing"),
      B("Board paper: the options (sell now, prepare further, partial sale, growth capital) and the recommended next step", "Makalah dewan: opsi-opsinya (menjual sekarang, persiapan lebih lanjut, penjualan sebagian, modal pertumbuhan) dan langkah berikutnya yang direkomendasikan"),
    ],
    steps: [
      { title: B("Scope and data request", "Lingkup dan permintaan data"), text: B("What the shareholders want from a transaction, the perimeter of the business, the insider list, and the data request.", "Apa yang diinginkan pemegang saham dari transaksi, batas usaha yang dicakup, daftar orang dalam, dan permintaan data."), when: null },
      { title: B("Numbers and findings", "Angka dan temuan"), text: B("Financials normalised and the model built; the information-quality review discussed with your finance team.", "Laporan keuangan dinormalisasi dan model disusun; tinjauan kualitas informasi dibahas bersama tim keuangan Anda."), when: null },
      { title: B("Price range and story", "Kisaran harga dan kisah"), text: B("The indicative price range and the equity story agreed with the shareholders before any document is written.", "Kisaran harga indikatif dan kisah ekuitas disepakati dengan pemegang saham sebelum dokumen apa pun ditulis."), when: null },
      { title: B("Documents and board paper", "Dokumen dan makalah dewan"), text: B("Information memorandum, teaser, data-room index, buyer longlist and the board paper; a second review of every figure before you see them.", "Memorandum informasi, teaser, indeks data room, daftar panjang pembeli dan makalah dewan; tinjauan kedua atas setiap angka sebelum diserahkan."), when: null },
    ],
    inputs: [
      B("Financial statements or management accounts for three years, the general ledger and the tax returns", "Laporan keuangan atau laporan manajemen tiga tahun, buku besar dan SPT pajak"),
      B("Corporate documents, licences (NIB and sector licences), land titles and major contracts", "Dokumen perusahaan, perizinan (NIB dan izin sektoral), sertifikat tanah dan kontrak utama"),
      B("Access to the owner and the finance lead; one shareholder representative who signs off the price range and the story", "Akses ke pemilik dan pimpinan keuangan; satu perwakilan pemegang saham yang menyetujui kisaran harga dan kisahnya"),
    ],
    assumptions: [
      B("One company or group perimeter agreed at the start; further entities are quoted separately.", "Satu perusahaan atau satu batas grup yang disepakati di awal; entitas tambahan ditawarkan terpisah."),
      B("Data is provided within five working days of each request.", "Data diberikan dalam lima hari kerja sejak setiap permintaan."),
      B("Everything is confidential; no buyer is contacted and no document leaves the firm without the shareholders' written approval.", "Seluruhnya bersifat rahasia; tidak ada pembeli yang dihubungi dan tidak ada dokumen yang keluar dari firma tanpa persetujuan tertulis pemegang saham."),
    ],
    exclusions: [
      B("Approaching buyers, running a sale process or negotiating, which is a separate engagement with its own proposal.", "Menghubungi pembeli, menjalankan proses penjualan atau bernegosiasi, yang merupakan penugasan terpisah dengan proposalnya sendiri."),
      B("Valuation reports and fairness opinions, which must come from a licensed public appraiser (KJPP); the price range is for the shareholders' own decision and may not be relied on by others.", "Laporan penilaian dan pendapat kewajaran, yang harus dikerjakan oleh penilai publik berizin (KJPP); kisaran harga ditujukan untuk keputusan pemegang saham sendiri dan tidak dapat diandalkan oleh pihak lain."),
      B("Audit or financial due diligence with an assurance opinion, which comes from a public accounting firm.", "Audit atau uji tuntas keuangan dengan opini asurans, yang dikerjakan oleh kantor akuntan publik."),
      B("Legal, tax and regulatory advice, and investment recommendations on securities.", "Nasihat hukum, pajak dan regulasi, serta rekomendasi investasi atas efek."),
    ],
    schedule: [{ label: B("On acceptance of this proposal", "Pada saat proposal ini diterima"), pct: 50 }, { label: B("On delivery of the board paper", "Pada saat makalah dewan diserahkan"), pct: 50 }],
  },
  {
    key: "dealDocs", basis: "fixed", planFee: null,
    name: B("Deal documents for an adviser (white-label)", "Dokumen transaksi untuk penasihat (white-label)"),
    subjectHint: B("the information memorandum and teaser for your client's sale", "memorandum informasi dan teaser untuk penjualan klien Anda"),
    objective: B("To produce {subject} under your firm's name, in Indonesian and English, with every figure reconciled to the model and the source your client supplies.",
      "Menyusun {subject} atas nama firma Anda, dalam bahasa Indonesia dan Inggris, dengan setiap angka direkonsiliasi ke model dan sumber yang diberikan klien Anda."),
    deliverables: [
      B("Information memorandum in your template", "Memorandum informasi dalam templat Anda"),
      B("Two-page anonymous teaser", "Teaser anonim dua halaman"),
      B("Management presentation for buyer meetings", "Presentasi manajemen untuk pertemuan dengan pembeli"),
      B("Figure register tying every number in the documents to its source", "Register angka yang mengaitkan setiap angka dalam dokumen dengan sumbernya"),
    ],
    steps: [
      { title: B("Brief and sources", "Brief dan sumber"), text: B("Your brief, the agreed story, the model and the source documents; the insider list and confidentiality terms confirmed.", "Brief Anda, kisah yang disepakati, model dan dokumen sumber; daftar orang dalam dan ketentuan kerahasiaan dikonfirmasi."), when: null },
      { title: B("Storyboard", "Storyboard"), text: B("Section-by-section storyboard, signed off by you before drafting.", "Storyboard per bagian, disetujui oleh Anda sebelum penulisan."), when: null },
      { title: B("Draft and check", "Draf dan pemeriksaan"), text: B("Documents drafted in both languages; every figure checked against the register before you see them.", "Dokumen disusun dalam dua bahasa; setiap angka diperiksa terhadap register sebelum diserahkan."), when: null },
      { title: B("Final", "Final"), text: B("Your comments in two review rounds, then the final files.", "Masukan Anda dalam dua putaran tinjauan, lalu berkas final."), when: null },
    ],
    inputs: [
      B("The engagement brief and the agreed equity story", "Brief penugasan dan kisah ekuitas yang disepakati"),
      B("The financial model and the source documents for every figure", "Model keuangan dan dokumen sumber untuk setiap angka"),
      B("Your template and one person who signs off the storyboard and the final files", "Templat Anda dan satu orang yang menyetujui storyboard dan berkas final"),
    ],
    assumptions: [
      B("Two review rounds are included; further rounds are agreed in writing.", "Dua putaran tinjauan termasuk; putaran tambahan disepakati secara tertulis."),
      B("We work for your firm and do not contact your client's buyers or advisers unless you ask us to in writing.", "Kami bekerja untuk firma Anda dan tidak menghubungi pembeli atau penasihat klien Anda kecuali Anda memintanya secara tertulis."),
    ],
    exclusions: [
      B("Building or auditing the financial model; we reconcile the documents to the model you supply.", "Penyusunan atau audit model keuangan; kami merekonsiliasi dokumen dengan model yang Anda berikan."),
      B("Valuation, legal, tax and regulatory advice, and the regulated role of financial adviser on a listed-company transaction, which stay with your firm and its licensed partners.", "Nasihat penilaian, hukum, pajak dan regulasi, serta peran penasihat keuangan yang diatur pada transaksi perusahaan tercatat, yang tetap menjadi tanggung jawab firma Anda dan mitra berizinnya."),
    ],
    schedule: [{ label: B("On acceptance of this proposal", "Pada saat proposal ini diterima"), pct: 50 }, { label: B("On delivery of the final files", "Pada saat berkas final diserahkan"), pct: 50 }],
  },
  {
    key: "successionPack", basis: "fixed", planFee: null,
    name: B("Succession and exit-options board pack", "Paket dewan opsi suksesi dan divestasi"),
    subjectHint: B("the future ownership and leadership of the company", "kepemilikan dan kepemimpinan perusahaan ke depan"),
    objective: B("To give the family and the board one paper on {subject}: the options compared on value, risk, control and timing, against the objectives the shareholders set, so the decision is taken on the same numbers by everyone.",
      "Memberikan kepada keluarga dan dewan satu makalah tentang {subject}: opsi-opsi dibandingkan dari sisi nilai, risiko, kendali dan waktu, terhadap tujuan yang ditetapkan pemegang saham, agar keputusan diambil oleh semua pihak berdasarkan angka yang sama."),
    deliverables: [
      B("The shareholders' objectives, agreed in a working session", "Tujuan pemegang saham, disepakati dalam sesi kerja"),
      B("Options compared: family handover, professional management, partial sale, full sale, growth capital", "Perbandingan opsi: alih kelola ke keluarga, manajemen profesional, penjualan sebagian, penjualan penuh, modal pertumbuhan"),
      B("An indicative value range for each option, with the method behind it (not a valuation report)", "Kisaran nilai indikatif untuk setiap opsi, beserta metode yang mendasarinya (bukan laporan penilaian)"),
      B("Readiness gaps and a timeline for the preferred option", "Kesenjangan kesiapan dan jadwal untuk opsi terpilih"),
      B("Board paper and presentation", "Makalah dewan dan presentasi"),
    ],
    steps: [
      { title: B("Objectives", "Tujuan"), text: B("Interviews with the shareholders and a working session to agree what the decision must achieve.", "Wawancara dengan pemegang saham dan sesi kerja untuk menyepakati apa yang harus dicapai keputusan ini."), when: null },
      { title: B("Numbers", "Angka"), text: B("The financial base and an indicative value range for each option.", "Dasar keuangan dan kisaran nilai indikatif untuk setiap opsi."), when: null },
      { title: B("Options compared", "Perbandingan opsi"), text: B("Options set against the objectives; the draft paper reviewed with the sponsor.", "Opsi dibandingkan dengan tujuan; draf makalah ditinjau bersama sponsor."), when: null },
      { title: B("Board paper", "Makalah dewan"), text: B("The paper and its presentation to the family or the board.", "Makalah dan presentasinya kepada keluarga atau dewan."), when: null },
    ],
    inputs: [
      B("Financial statements or management accounts for three years", "Laporan keuangan atau laporan manajemen tiga tahun"),
      B("The shareholding structure and any shareholder agreements", "Struktur kepemilikan saham dan perjanjian pemegang saham yang ada"),
      B("Time with each shareholder who takes part in the decision, and one sponsor who signs off the scope and the paper", "Waktu dengan setiap pemegang saham yang ikut mengambil keputusan, dan satu sponsor yang menyetujui lingkup dan makalah"),
    ],
    assumptions: [
      B("The options compared are agreed at the start; further options are quoted separately.", "Opsi yang dibandingkan disepakati di awal; opsi tambahan ditawarkan terpisah."),
      B("Interviews are held in Indonesian or English; everything said is confidential to the shareholders.", "Wawancara dilakukan dalam bahasa Indonesia atau Inggris; semua yang disampaikan bersifat rahasia bagi pemegang saham."),
    ],
    exclusions: [
      B("Family-governance counselling, mediation and the drafting of a family constitution.", "Konseling tata kelola keluarga, mediasi dan penyusunan konstitusi keluarga."),
      B("Valuation reports and fairness opinions, which must come from a licensed public appraiser (KJPP).", "Laporan penilaian dan pendapat kewajaran, yang harus dikerjakan oleh penilai publik berizin (KJPP)."),
      B("Legal, tax and estate-planning advice.", "Nasihat hukum, pajak dan perencanaan warisan."),
      B("Approaching buyers or investors, which is a separate engagement.", "Menghubungi pembeli atau investor, yang merupakan penugasan terpisah."),
    ],
    schedule: [{ label: B("On acceptance of this proposal", "Pada saat proposal ini diterima"), pct: 50 }, { label: B("On delivery of the board paper", "Pada saat makalah dewan diserahkan"), pct: 50 }],
  },
  {
    key: "acqEntry", basis: "fixed", planFee: null,
    name: B("Acquisition-led entry screening", "Penyaringan target akuisisi untuk masuk pasar"),
    subjectHint: B("entering Indonesia by acquiring a local business", "masuk ke Indonesia melalui akuisisi usaha lokal"),
    objective: B("To give your board the evidence on {subject}: whether foreign ownership is open in the sector, which companies could be acquired, how buying compares with building or partnering, and how to approach the shortlist.",
      "Memberikan kepada dewan Anda bukti tentang {subject}: apakah kepemilikan asing terbuka di sektor tersebut, perusahaan mana yang dapat diakuisisi, bagaimana membeli dibandingkan dengan membangun sendiri atau bermitra, dan bagaimana mendekati daftar pendek."),
    deliverables: [
      B("Sector map: size, structure and the main players, with every source named", "Peta sektor: ukuran, struktur dan pemain utama, dengan setiap sumber disebutkan"),
      B("Foreign-ownership and licensing screen, prepared with the law firm named in this proposal", "Penyaringan kepemilikan asing dan perizinan, disusun bersama firma hukum yang disebut dalam proposal ini"),
      B("A longlist of 30 to 80 targets from public and purchased sources, and profiles of a shortlist of 5 to 10", "Daftar panjang 30 hingga 80 target dari sumber publik dan sumber berbayar, serta profil daftar pendek 5 hingga 10"),
      B("Build, partner or buy compared on cost, time, control and risk", "Perbandingan membangun sendiri, bermitra atau membeli dari sisi biaya, waktu, kendali dan risiko"),
      B("Board paper and an approach plan for the shortlist", "Makalah dewan dan rencana pendekatan untuk daftar pendek"),
    ],
    steps: [
      { title: B("Criteria", "Kriteria"), text: B("The acquisition criteria, the budget envelope and the sectors in scope, agreed with your sponsor.", "Kriteria akuisisi, batas anggaran dan sektor dalam lingkup, disepakati dengan sponsor Anda."), when: null },
      { title: B("Screen", "Penyaringan"), text: B("Foreign-ownership and licensing screen with the law firm; the longlist built and scored against the criteria.", "Penyaringan kepemilikan asing dan perizinan bersama firma hukum; daftar panjang disusun dan dinilai terhadap kriteria."), when: null },
      { title: B("Shortlist and comparison", "Daftar pendek dan perbandingan"), text: B("Profiles of the shortlist from public information; build, partner or buy compared.", "Profil daftar pendek dari informasi publik; perbandingan membangun sendiri, bermitra atau membeli."), when: null },
      { title: B("Board paper", "Makalah dewan"), text: B("The paper and the approach plan; presentation to the board or headquarters if you wish.", "Makalah dan rencana pendekatan; presentasi kepada dewan atau kantor pusat bila diinginkan."), when: null },
    ],
    inputs: [
      B("Your acquisition criteria: sector, size, capabilities wanted and the budget envelope", "Kriteria akuisisi Anda: sektor, ukuran, kapabilitas yang dicari dan batas anggaran"),
      B("Your strategy for the region and any companies you already know of", "Strategi Anda untuk kawasan dan perusahaan yang sudah Anda ketahui"),
      B("A sponsor who signs off the criteria and the paper", "Sponsor yang menyetujui kriteria dan makalah"),
    ],
    assumptions: [
      B("Targets are profiled from public and purchased information only; no target is contacted without your written approval.", "Profil target disusun hanya dari informasi publik dan informasi berbayar; tidak ada target yang dihubungi tanpa persetujuan tertulis Anda."),
      B("The law firm's fees and any purchased company data are agreed and paid separately unless included above.", "Biaya firma hukum dan data perusahaan yang dibeli disepakati dan dibayar terpisah kecuali tercantum di atas."),
    ],
    exclusions: [
      B("Approaching targets and negotiating, which is a separate buy-side engagement.", "Menghubungi target dan bernegosiasi, yang merupakan penugasan sisi pembeli terpisah."),
      B("Legal opinions and due diligence, which come from the law firm and a public accounting firm.", "Pendapat hukum dan uji tuntas, yang diberikan oleh firma hukum dan kantor akuntan publik."),
      B("Valuation reports, and transactions involving listed companies, which need a licensed appraiser and a licensed securities company.", "Laporan penilaian, serta transaksi yang melibatkan perusahaan tercatat, yang memerlukan penilai berizin dan perusahaan efek berizin."),
    ],
    schedule: [{ label: B("On acceptance of this proposal", "Pada saat proposal ini diterima"), pct: 50 }, { label: B("On delivery of the board paper", "Pada saat makalah dewan diserahkan"), pct: 50 }],
  },
  // Mandates (December 2026 M&A assessment: a gated pilot from about month 7, at most two in 2027, only after readiness
  // work has sold). A monthly retainer credited against a success fee with a minimum; the firm acts for one side only.
  // No rates or prices are filled in: the form asks for them, and the letter stays a draft until counsel has reviewed
  // the mandate terms (Settings), and cannot be produced until the conflict, KYC, partner and insurance checks are ticked.
  {
    key: "sellMandate", basis: "mandate", planFee: null, months: 6,
    name: B("Sell-side advisory mandate", "Mandat penasihat sisi penjual"),
    subjectHint: B("the sale of a majority stake in the company", "penjualan saham mayoritas perusahaan"),
    objective: B("To act for the shareholders, and only for them, in {subject}: preparing the company and its documents, approaching a confidential list of buyers the shareholders approve, running the process and supporting the negotiation to signing and completion, with licensed partners for the work that needs a licence.",
      "Bertindak untuk pemegang saham, dan hanya untuk mereka, dalam {subject}: menyiapkan perusahaan dan dokumennya, menghubungi daftar rahasia calon pembeli yang disetujui pemegang saham, menjalankan prosesnya dan mendukung negosiasi hingga penandatanganan dan penyelesaian transaksi, bersama mitra berizin untuk pekerjaan yang memerlukan izin."),
    deliverables: [
      B("Readiness work, where it has not been done: information-quality review, normalised financials and model, an indicative price range for the shareholders' own decision (not a valuation report), equity story, information memorandum and anonymous teaser in Indonesian and English", "Pekerjaan kesiapan, jika belum dilakukan: tinjauan kualitas informasi, laporan keuangan yang dinormalisasi dan model, kisaran harga indikatif untuk keputusan pemegang saham sendiri (bukan laporan penilaian), kisah ekuitas, memorandum informasi dan teaser anonim dalam bahasa Indonesia dan Inggris"),
      B("A buyer list approved by the shareholders, each buyer checked (identity, beneficial owners, ability to pay, references) before it receives the information memorandum", "Daftar calon pembeli yang disetujui pemegang saham, dengan setiap calon pembeli diperiksa (identitas, pemilik manfaat, kemampuan membayar, referensi) sebelum menerima memorandum informasi"),
      B("Process management: approaches, non-disclosure agreements, the data room, management meetings and the timetable", "Pengelolaan proses: pendekatan, perjanjian kerahasiaan, data room, pertemuan manajemen dan jadwal"),
      B("Offers compared on price, structure, conditions and certainty, with a recommendation to the shareholders", "Perbandingan penawaran dari sisi harga, struktur, persyaratan dan kepastian, disertai rekomendasi kepada pemegang saham"),
      B("Support in negotiating the commercial terms to signing, working with your lawyers on the transaction documents", "Dukungan dalam menegosiasikan ketentuan komersial hingga penandatanganan, bersama penasihat hukum Anda untuk dokumen transaksi"),
      B("Coordination of the closing steps with the law firm, the notary and, where needed, the public accounting firm and the KJPP", "Koordinasi langkah penyelesaian transaksi bersama firma hukum, notaris dan, bila diperlukan, kantor akuntan publik dan KJPP"),
    ],
    steps: [
      { title: B("Preparation", "Persiapan"), text: B("Readiness work where needed; the buyer list, the process and the timetable agreed with the shareholders.", "Pekerjaan kesiapan bila diperlukan; daftar calon pembeli, proses dan jadwal disepakati dengan pemegang saham."), when: B("Months 1–2", "Bulan 1–2") },
      { title: B("Approach", "Pendekatan"), text: B("The teaser to the approved buyers; non-disclosure agreements; the information memorandum to those that pass the checks; first indications of interest.", "Teaser kepada calon pembeli yang disetujui; perjanjian kerahasiaan; memorandum informasi kepada yang lolos pemeriksaan; indikasi minat pertama."), when: B("Months 2–4", "Bulan 2–4") },
      { title: B("Due diligence and offers", "Uji tuntas dan penawaran"), text: B("The data room and management meetings; binding offers compared and a recommendation made.", "Data room dan pertemuan manajemen; penawaran mengikat dibandingkan dan rekomendasi disampaikan."), when: B("Months 4–7", "Bulan 4–7") },
      { title: B("Negotiation and completion", "Negosiasi dan penyelesaian"), text: B("Commercial terms agreed; your lawyers draft and negotiate the documents; signing and completion.", "Ketentuan komersial disepakati; penasihat hukum Anda menyusun dan menegosiasikan dokumen; penandatanganan dan penyelesaian transaksi."), when: B("From month 7", "Sejak bulan 7") },
    ],
    inputs: [
      B("The readiness inputs (accounts, ledger, tax returns, corporate documents, licences and major contracts), where the readiness package has not been done", "Bahan kesiapan (laporan keuangan, buku besar, SPT pajak, dokumen perusahaan, perizinan dan kontrak utama), jika paket kesiapan belum dikerjakan"),
      B("The shareholders' objectives: price, timing, the stake to be sold, roles after the sale and any buyers they would not sell to", "Tujuan pemegang saham: harga, waktu, porsi saham yang dijual, peran setelah penjualan dan calon pembeli yang tidak dikehendaki"),
      B("One shareholder representative who approves every buyer before it is contacted and every document before it is sent", "Satu perwakilan pemegang saham yang menyetujui setiap calon pembeli sebelum dihubungi dan setiap dokumen sebelum dikirim"),
      B("Your lawyers for the transaction documents; we can introduce a law firm", "Penasihat hukum Anda untuk dokumen transaksi; kami dapat memperkenalkan firma hukum"),
    ],
    assumptions: [
      B("One transaction for one company or group perimeter agreed at the start.", "Satu transaksi untuk satu perusahaan atau satu batas grup yang disepakati di awal."),
      B("The shareholders do not appoint another adviser for the same sale during the retainer.", "Pemegang saham tidak menunjuk penasihat lain untuk penjualan yang sama selama masa retainer."),
      B("No buyer is contacted and no document is sent without the shareholders' written approval; approaches go only to identified buyers, never by public advertisement.", "Tidak ada calon pembeli yang dihubungi dan tidak ada dokumen yang dikirim tanpa persetujuan tertulis pemegang saham; pendekatan hanya dilakukan kepada calon pembeli yang teridentifikasi, tidak pernah melalui iklan publik."),
      B("The timetable depends on buyers and on the information the company provides; a sale of this kind can take seven to twelve months or longer.", "Jadwal bergantung pada calon pembeli dan informasi yang diberikan perusahaan; penjualan seperti ini dapat memakan waktu tujuh hingga dua belas bulan atau lebih."),
    ],
    exclusions: [
      B("Valuation reports and fairness opinions, which come from a licensed public appraiser (KJPP).", "Laporan penilaian dan pendapat kewajaran, yang dikerjakan oleh penilai publik berizin (KJPP)."),
      B("Legal advice, legal due diligence and the transaction documents, which come from a law firm, and share-transfer deeds, which come from a notary.", "Nasihat hukum, uji tuntas hukum dan dokumen transaksi, yang dikerjakan oleh firma hukum, serta akta pemindahan hak atas saham, yang dibuat oleh notaris."),
      B("Audit or financial due diligence with an assurance opinion, which comes from a public accounting firm.", "Audit atau uji tuntas keuangan dengan opini asurans, yang dikerjakan oleh kantor akuntan publik."),
      B("Transactions involving a listed company or a public offering of securities, which need a licensed securities company; we can work alongside one under a separate agreement.", "Transaksi yang melibatkan perusahaan tercatat atau penawaran umum efek, yang memerlukan perusahaan efek berizin; kami dapat bekerja bersama perusahaan efek tersebut berdasarkan perjanjian terpisah."),
      B("Holding deposits, escrow or any other money of the parties.", "Menyimpan uang muka, escrow atau dana lain milik para pihak."),
      B("Merger notifications and other regulatory filings, which the parties' lawyers make; we coordinate.", "Notifikasi penggabungan usaha dan pelaporan regulasi lainnya, yang dilakukan oleh penasihat hukum para pihak; kami melakukan koordinasi."),
    ],
    schedule: [],
  },
  {
    key: "buyMandate", basis: "mandate", planFee: null, months: 6,
    name: B("Buy-side advisory mandate", "Mandat penasihat sisi pembeli"),
    subjectHint: B("the acquisition of a majority stake in a company in Indonesia", "akuisisi saham mayoritas suatu perusahaan di Indonesia"),
    objective: B("To act for you, and only for you, in {subject}: screening and approaching the targets you approve, assessing each business and its numbers, and supporting the offer and the negotiation to signing and completion, with licensed partners for the work that needs a licence.",
      "Bertindak untuk Anda, dan hanya untuk Anda, dalam {subject}: menyaring dan menghubungi target yang Anda setujui, menilai setiap usaha beserta angkanya, serta mendukung penawaran dan negosiasi hingga penandatanganan dan penyelesaian transaksi, bersama mitra berizin untuk pekerjaan yang memerlukan izin."),
    deliverables: [
      B("Acquisition criteria, and a target longlist and shortlist screened for foreign-ownership limits and sector licences", "Kriteria akuisisi, serta daftar panjang dan daftar pendek target yang disaring berdasarkan batas kepemilikan asing dan izin sektoral"),
      B("Approaches to the targets you approve, in your name or without naming you, under non-disclosure agreements", "Pendekatan kepada target yang Anda setujui, atas nama Anda atau tanpa menyebut nama Anda, berdasarkan perjanjian kerahasiaan"),
      B("For each target that engages: the business and its numbers assessed, normalised financials, an indicative price range for your own decision (not a valuation report) and the questions for due diligence", "Untuk setiap target yang menanggapi: penilaian usaha dan angkanya, laporan keuangan yang dinormalisasi, kisaran harga indikatif untuk keputusan Anda sendiri (bukan laporan penilaian) dan pertanyaan untuk uji tuntas"),
      B("Offer strategy and offer letters on the commercial terms, and support in the negotiation, working with your lawyers", "Strategi penawaran dan surat penawaran atas ketentuan komersial, serta dukungan dalam negosiasi, bersama penasihat hukum Anda"),
      B("Coordination of due diligence by the law firm and the public accounting firm, and of the closing steps", "Koordinasi uji tuntas oleh firma hukum dan kantor akuntan publik, serta langkah penyelesaian transaksi"),
    ],
    steps: [
      { title: B("Criteria and screen", "Kriteria dan penyaringan"), text: B("Criteria and budget agreed; foreign-ownership and licensing screen with the law firm; longlist and shortlist.", "Kriteria dan anggaran disepakati; penyaringan kepemilikan asing dan perizinan bersama firma hukum; daftar panjang dan daftar pendek."), when: B("Months 1–2", "Bulan 1–2") },
      { title: B("Approach", "Pendekatan"), text: B("Approaches to the targets you approve; non-disclosure agreements; first meetings and information.", "Pendekatan kepada target yang Anda setujui; perjanjian kerahasiaan; pertemuan dan informasi awal."), when: B("Months 2–4", "Bulan 2–4") },
      { title: B("Assessment and offer", "Penilaian dan penawaran"), text: B("Each engaged target assessed; an indicative offer; due diligence by the law firm and the public accounting firm.", "Setiap target yang menanggapi dinilai; penawaran indikatif; uji tuntas oleh firma hukum dan kantor akuntan publik."), when: B("Months 4–7", "Bulan 4–7") },
      { title: B("Negotiation and completion", "Negosiasi dan penyelesaian"), text: B("Binding offer and commercial terms; your lawyers draft and negotiate the documents; signing and completion.", "Penawaran mengikat dan ketentuan komersial; penasihat hukum Anda menyusun dan menegosiasikan dokumen; penandatanganan dan penyelesaian transaksi."), when: B("From month 7", "Sejak bulan 7") },
    ],
    inputs: [
      B("Your acquisition criteria: sector, size, capabilities wanted, the stake you want and the budget envelope", "Kriteria akuisisi Anda: sektor, ukuran, kapabilitas yang dicari, porsi saham yang diinginkan dan batas anggaran"),
      B("The documents we need to check your company's identity and beneficial owners before we approach anyone on your behalf", "Dokumen yang kami perlukan untuk memeriksa identitas dan pemilik manfaat perusahaan Anda sebelum kami menghubungi pihak mana pun atas nama Anda"),
      B("One decision-maker who approves every target before it is contacted and every offer before it is made", "Satu pengambil keputusan yang menyetujui setiap target sebelum dihubungi dan setiap penawaran sebelum diajukan"),
      B("Your lawyers and accountants for due diligence and the documents; we can introduce both", "Penasihat hukum dan akuntan Anda untuk uji tuntas dan dokumen; kami dapat memperkenalkan keduanya"),
    ],
    assumptions: [
      B("One acquisition programme for the criteria agreed at the start.", "Satu program akuisisi untuk kriteria yang disepakati di awal."),
      B("No target is contacted and no offer is made without your written approval.", "Tidak ada target yang dihubungi dan tidak ada penawaran yang diajukan tanpa persetujuan tertulis Anda."),
      B("Targets and their shareholders may decline to engage; the timetable depends on them.", "Target dan pemegang sahamnya dapat menolak untuk menanggapi; jadwal bergantung pada mereka."),
    ],
    exclusions: [
      B("Valuation reports and fairness opinions, which come from a licensed public appraiser (KJPP).", "Laporan penilaian dan pendapat kewajaran, yang dikerjakan oleh penilai publik berizin (KJPP)."),
      B("Legal advice, legal due diligence and the transaction documents, which come from a law firm, and share-transfer deeds, which come from a notary.", "Nasihat hukum, uji tuntas hukum dan dokumen transaksi, yang dikerjakan oleh firma hukum, serta akta pemindahan hak atas saham, yang dibuat oleh notaris."),
      B("Audit or financial due diligence with an assurance opinion, which comes from a public accounting firm.", "Audit atau uji tuntas keuangan dengan opini asurans, yang dikerjakan oleh kantor akuntan publik."),
      B("Transactions involving a listed company or a public offering of securities, which need a licensed securities company; we can work alongside one under a separate agreement.", "Transaksi yang melibatkan perusahaan tercatat atau penawaran umum efek, yang memerlukan perusahaan efek berizin; kami dapat bekerja bersama perusahaan efek tersebut berdasarkan perjanjian terpisah."),
      B("Holding deposits, escrow or any other money of the parties.", "Menyimpan uang muka, escrow atau dana lain milik para pihak."),
      B("Merger notifications, investment approvals and other regulatory filings, which the parties' lawyers make; we coordinate.", "Notifikasi penggabungan usaha, persetujuan penanaman modal dan pelaporan regulasi lainnya, yang dilakukan oleh penasihat hukum para pihak; kami melakukan koordinasi."),
    ],
    schedule: [],
  },
  {
    key: "retainer", basis: "monthly", planFee: 35000000, months: 12,
    name: B("Earnings-call retainer", "Retainer paparan kinerja"),
    subjectHint: B("the quarterly results and investor communications", "presentasi hasil triwulanan dan komunikasi investor"),
    objective: B("To produce {subject} for twelve months from a team that knows your numbers, so every results deck is reconciled, on time and in one standard.",
      "Menyiapkan {subject} selama dua belas bulan oleh tim yang memahami angka Anda, agar setiap dek hasil kinerja terekonsiliasi, tepat waktu dan dalam satu standar."),
    deliverables: [
      B("Four quarterly results decks with action titles and reconciled figures", "Empat dek hasil triwulanan dengan judul aksi dan angka terekonsiliasi"),
      B("The annual public-expose deck", "Dek public expose tahunan"),
      B("Investor updates and two ad-hoc decks a year", "Pembaruan investor dan dua dek ad-hoc per tahun"),
      B("A template and chart system your team can use between cycles", "Sistem templat dan grafik yang dapat digunakan tim Anda di antara siklus"),
      B("48-hour turnaround at results, and a disclosure checklist on every release", "Penyelesaian 48 jam saat rilis hasil, dan daftar periksa keterbukaan informasi pada setiap rilis"),
    ],
    steps: [
      { title: B("Set-up", "Persiapan"), text: B("Template and chart system, and the reconciliation routine with your finance team.", "Sistem templat dan grafik, serta rutinitas rekonsiliasi bersama tim keuangan Anda."), when: B("First month", "Bulan pertama") },
      { title: B("Each results cycle", "Setiap siklus hasil"), text: B("Storyboard sign-off before layout, then the deck within 48 hours of final figures.", "Persetujuan storyboard sebelum tata letak, lalu dek dalam 48 jam setelah angka final."), when: B("Each quarter", "Setiap triwulan") },
      { title: B("Review", "Evaluasi"), text: B("A review of the year before renewal.", "Evaluasi tahunan sebelum perpanjangan."), when: B("Month 11", "Bulan ke-11") },
    ],
    inputs: [
      B("The results calendar and final figures on the agreed dates", "Kalender rilis hasil dan angka final pada tanggal yang disepakati"),
      B("One owner in finance or investor relations for each cycle", "Satu penanggung jawab di bagian keuangan atau hubungan investor untuk setiap siklus"),
      B("Sign-off by your corporate secretary or an authorised officer before any release", "Persetujuan sekretaris perusahaan atau pejabat berwenang sebelum setiap rilis"),
    ],
    assumptions: [
      B("Twelve months from the start date, renewed annually.", "Dua belas bulan sejak tanggal mulai, diperpanjang setiap tahun."),
      B("No per-slide pricing. Work beyond the list above is agreed in writing before it starts.", "Tanpa harga per slide. Pekerjaan di luar daftar di atas disepakati secara tertulis sebelum dimulai."),
    ],
    exclusions: [
      B("The annual report, which is a separate engagement.", "Laporan tahunan, yang merupakan penugasan terpisah."),
      B("Legal review of disclosures, which stays with your counsel and corporate secretary.", "Tinjauan hukum atas keterbukaan informasi, yang tetap menjadi tanggung jawab penasihat hukum dan sekretaris perusahaan Anda."),
    ],
    payment: B("Invoiced monthly in advance, on the first working day of each month.", "Ditagihkan bulanan di muka, pada hari kerja pertama setiap bulan."),
  },
  {
    key: "templateSystem", basis: "fixed", planFee: 120000000,
    name: B("Corporate template system", "Sistem templat korporat"),
    subjectHint: B("a PowerPoint template system for the group", "sistem templat PowerPoint untuk grup"),
    objective: B("To build {subject}, with layouts, a chart library and a guide, so every deck in the company looks like it came from the same hand.",
      "Membangun {subject}, dengan tata letak, pustaka grafik dan panduan, agar setiap dek di perusahaan tampak berasal dari tangan yang sama."),
    deliverables: [
      B("Master template with layouts for the deck types you actually produce", "Templat induk dengan tata letak untuk jenis dek yang benar-benar Anda buat"),
      B("Chart library in the firm's standard, linked to Excel where needed", "Pustaka grafik sesuai standar perusahaan, terhubung ke Excel bila diperlukan"),
      B("Icon set, image rules and a short usage guide", "Set ikon, aturan gambar dan panduan penggunaan singkat"),
      B("A 90-minute training for the teams that use it", "Pelatihan 90 menit untuk tim yang menggunakannya"),
    ],
    steps: [
      { title: B("Inventory", "Inventarisasi"), text: B("We collect the decks you produce today and agree the layouts the system must cover.", "Kami mengumpulkan dek yang Anda buat saat ini dan menyepakati tata letak yang harus dicakup sistem."), when: null },
      { title: B("Design", "Desain"), text: B("Master layouts and chart styles, signed off by a named person.", "Tata letak induk dan gaya grafik, disetujui oleh orang yang ditunjuk."), when: null },
      { title: B("Build and test", "Penyusunan dan uji"), text: B("The template, chart library and guide, tested by your team on a live deck.", "Templat, pustaka grafik dan panduan, diuji oleh tim Anda pada dek yang sedang dikerjakan."), when: null },
      { title: B("Training and handover", "Pelatihan dan serah terima"), text: B("The training session and the final files.", "Sesi pelatihan dan berkas final."), when: null },
    ],
    inputs: [
      B("Your brand guidelines, logo files and font licences", "Pedoman merek, berkas logo dan lisensi huruf Anda"),
      B("A representative set of recent decks", "Sekumpulan dek terbaru yang representatif"),
      B("A named person to sign off the design", "Orang yang ditunjuk untuk menyetujui desain"),
    ],
    assumptions: [
      B("PowerPoint unless Google Slides is agreed instead.", "PowerPoint kecuali disepakati Google Slides."),
      B("Fonts and stock images are licensed by you under their own terms.", "Huruf dan gambar stok dilisensikan oleh Anda sesuai ketentuannya masing-masing."),
    ],
    exclusions: [
      B("Converting existing decks into the new template, which can be quoted separately.", "Konversi dek yang sudah ada ke templat baru, yang dapat ditawarkan terpisah."),
      B("A new brand identity.", "Identitas merek baru."),
    ],
    schedule: [{ label: B("On acceptance of this proposal", "Pada saat proposal ini diterima"), pct: 50 }, { label: B("On handover of the final files", "Pada saat serah terima berkas final"), pct: 50 }],
  },
  {
    key: "report", basis: "fixed", planFee: 300000000,
    name: B("Annual and sustainability report", "Laporan tahunan dan keberlanjutan"),
    subjectHint: B("the FY2026 integrated annual and sustainability report", "laporan tahunan dan keberlanjutan terintegrasi FY2026"),
    objective: B("To produce {subject} as one narrative in one voice, with the disclosure checklist applied and filing-ready files.",
      "Menyusun {subject} sebagai satu narasi dengan satu suara, dengan daftar periksa keterbukaan informasi diterapkan dan berkas siap diajukan."),
    deliverables: [
      B("Narrative built from the strategy and the year's results, in one voice", "Narasi yang disusun dari strategi dan hasil tahun berjalan, dengan satu suara"),
      B("Disclosure checklist applied: SEOJK 16/2021, POJK 51/2017, IDX rules, PSPK 1/2", "Daftar periksa keterbukaan informasi diterapkan: SEOJK 16/2021, POJK 51/2017, peraturan BEI, PSPK 1/2"),
      B("Design, data visualisation and bilingual production, filing-ready", "Desain, visualisasi data dan produksi dwibahasa, siap diajukan"),
      B("ARA readiness review against the assessment criteria", "Tinjauan kesiapan ARA terhadap kriteria penilaian"),
      B("Print and web versions through a production partner under our management", "Versi cetak dan web melalui mitra produksi di bawah pengelolaan kami"),
    ],
    steps: [
      { title: B("Kick-off", "Kick-off"), text: B("Storyline, contents and disclosure map agreed before the financial year closes.", "Alur cerita, daftar isi dan peta keterbukaan informasi disepakati sebelum tahun buku ditutup."), when: B("November", "November") },
      { title: B("Drafting", "Penyusunan naskah"), text: B("Narrative and data from your teams; drafts reviewed by section owners.", "Narasi dan data dari tim Anda; draf ditinjau oleh pemilik setiap bagian."), when: B("December to February", "Desember hingga Februari") },
      { title: B("Design and audited figures", "Desain dan angka teraudit"), text: B("Layout, charts and the audited figures once signed.", "Tata letak, grafik dan angka teraudit setelah ditandatangani."), when: B("February to March", "Februari hingga Maret") },
      { title: B("Filing-ready", "Siap diajukan"), text: B("Final checks, sign-off by your corporate secretary, print and web files.", "Pemeriksaan akhir, persetujuan sekretaris perusahaan, berkas cetak dan web."), when: B("April", "April") },
    ],
    inputs: [
      B("A named owner for each section, and the data on the agreed dates", "Penanggung jawab untuk setiap bagian, serta data pada tanggal yang disepakati"),
      B("The audited financial statements once signed", "Laporan keuangan teraudit setelah ditandatangani"),
      B("Sign-off by your corporate secretary or an authorised officer before filing", "Persetujuan sekretaris perusahaan atau pejabat berwenang sebelum pengajuan"),
    ],
    assumptions: [
      B("Fixed fee, billed by milestone.", "Biaya tetap, ditagihkan per tahapan."),
      B("Printing costs are passed through at cost only if agreed in writing.", "Biaya cetak diteruskan sesuai biaya aktual hanya jika disepakati secara tertulis."),
    ],
    exclusions: [
      B("The audit of the financial statements and the assurance of sustainability data.", "Audit laporan keuangan dan asurans data keberlanjutan."),
      B("Legal advice on disclosure obligations.", "Nasihat hukum atas kewajiban keterbukaan informasi."),
    ],
    schedule: [{ label: B("On acceptance of this proposal", "Pada saat proposal ini diterima"), pct: 30 }, { label: B("On sign-off of the design", "Pada saat desain disetujui"), pct: 40 }, { label: B("On delivery of the filing-ready files", "Pada saat berkas siap diajukan diserahkan"), pct: 30 }],
  },
  {
    key: "custom", basis: "fixed", planFee: null,
    name: B("Custom engagement", "Penugasan khusus"),
    subjectHint: B("what the engagement covers", "cakupan penugasan"),
    objective: B("To deliver {subject}.", "Menyelesaikan {subject}."),
    deliverables: [], steps: [], inputs: [], assumptions: [], exclusions: [],
    schedule: [{ label: B("On acceptance of this proposal", "Pada saat proposal ini diterima"), pct: 50 }, { label: B("On delivery", "Pada saat penyerahan"), pct: 50 }],
  },
];

export const offerByKey = (k) => OFFERS.find((o) => o.key === k) || OFFERS[0];
