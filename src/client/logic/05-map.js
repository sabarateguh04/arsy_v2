    const MAP_HOME = { lat: -6.34, lng: 106.83, zoom: 11 };
    const TYPE_META = {
      AG: { label: "Antrian ringan", badge: "bg-yellow-400 text-slate-900" },
      PG: { label: "Potensi gangguan", badge: "bg-brand-orange text-white" },
      GN: { label: "Gangguan nyata", badge: "bg-red-500 text-white" },
      KA: { label: "Perlintasan kereta", badge: "bg-brand-blue text-white" }
    };
    const MARKER_COLORS = { AG: "#eab308", PG: "#f97316", GN: "#ef4444", KA: "#1e3a8a" };
    const gisGroups = {};
    const gisStatusOn = { aktif: true, liar: true, ditutup: true, flyover: true, lain: true };
    const GIS_IDS = {
      mobilitas: "gisMobilitas",
      cctv: "gisCctv",
      contingency: "gisContingency",
      petugas: "gisPetugas",
      laka: "gisLaka",
      langgar: "gisLanggar",
      jpl: "gisJpl",
      blackspot: "gisBlackspot",
      macet: "gisMacet",
      rawanlaka: "gisRawanLaka",
      rawanlanggar: "gisRawanLanggar",
      rawanlambat: "gisRawanLambat",
      rawanpidana: "gisRawanPidana",
      rawanbencana: "gisRawanBencana",
      obv: "gisObv",
      wisata: "gisWisata",
      ibadah: "gisIbadah",
      kota: "gisKota",
      perangkat: "gisPerangkat",
      rutin: "gisRutin"
    };
    const GIS_KIND = {
      mobilitas: { label: "Mobilitas Pengguna Jalan", color: "#0ea5e9", icon: "fa-route" },
      cctv: { label: "Data Lalu Lintas · CCTV", color: "#2563eb", icon: "fa-video" },
      contingency: { label: "Layanan Kontingensi", color: "#ef4444", icon: "fa-triangle-exclamation" },
      petugas: { label: "Operasional & Pengendalian", color: "#0d9488", icon: "fa-user-shield" },
      laka: { label: "Kecelakaan", color: "#dc2626", icon: "fa-car-burst" },
      langgar: { label: "Penindakan Pelanggaran", color: "#10b981", icon: "fa-gavel" },
      jpl: { label: "Data Jalan · JPL KA", color: "#9333ea", icon: "fa-road" },
      blackspot: { label: "BlackSpot", color: "#e11d48", icon: "fa-burst" },
      macet: { label: "TroubleSpot", color: "#f59e0b", icon: "fa-traffic-light" },
      rawanlaka: { label: "Rawan Laka", color: "#b91c1c", icon: "fa-triangle-exclamation" },
      rawanlanggar: { label: "Rawan Langgar", color: "#f97316", icon: "fa-ban" },
      rawanlambat: { label: "Rawan Perlambatan", color: "#d97706", icon: "fa-hourglass-half" },
      rawanpidana: { label: "Rawan Tindak Pidana", color: "#7e22ce", icon: "fa-user-secret" },
      rawanbencana: { label: "Rawan Bencana", color: "#0369a1", icon: "fa-cloud-showers-heavy" },
      obv: { label: "Data Object Vital", short: "Object Vital", color: "#ea580c", icon: "fa-building-shield" },
      wisata: { label: "Data Tempat Wisata", short: "Tempat Wisata", color: "#0284c7", icon: "fa-umbrella-beach" },
      ibadah: { label: "Data Tempat Ibadah", short: "Tempat Ibadah", color: "#059669", icon: "fa-mosque" },
      kota: { label: "Data Penduduk · Kab/Kota", color: "#4f46e5", icon: "fa-users" },
      perangkat: { label: "Perangkat", color: "#16a34a", icon: "fa-walkie-talkie" },
      rutin: { label: "Lapgiat Rutin", color: "#7c3aed", icon: "fa-clipboard-list" }
    };
    const JPL_STATUS = {
      aktif: { label: "Gerbang aktif (dijaga)", color: "#22c55e" },
      liar: { label: "Tidak dijaga / liar", color: "#ef4444" },
      ditutup: { label: "Ditutup", color: "#14b8a6" },
      flyover: { label: "Tidak sebidang (flyover/underpass)", color: "#38bdf8" },
      lain: { label: "Status lain", color: "#a855f7" }
    };
    let activeMarker = null;
    let pointOpenedAt = 0;
    let mapDesk = "statistik";
    let gisBodyOpen = true;

    function esc(value) {
      return String(value).replace(/[&<>"']/g, (ch) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[ch]));
    }

    const RAIL_ROUTES = [
      {
        id: "bogor",
        name: "Jalur Bogor",
        path: [
          { lat: -6.1376, lng: 106.8148 },
          { lat: -6.1494, lng: 106.8197 },
          { lat: -6.1605, lng: 106.8274 },
          { lat: -6.1670, lng: 106.8307 },
          { lat: -6.1858, lng: 106.8328 },
          { lat: -6.1986, lng: 106.8411 },
          { lat: -6.2101, lng: 106.8503 },
          { lat: -6.2262, lng: 106.8585 },
          { lat: -6.2427, lng: 106.8584 },
          { lat: -6.2845, lng: 106.8444 },
          { lat: -6.307640, lng: 106.838920 },
          { lat: -6.329820, lng: 106.833410 },
          { lat: -6.3606, lng: 106.8317 },
          { lat: -6.369140, lng: 106.831860 },
          { lat: -6.3915, lng: 106.8226 },
          { lat: -6.4052, lng: 106.8175 },
          { lat: -6.449360, lng: 106.807620 },
          { lat: -6.485820, lng: 106.793960 },
          { lat: -6.530780, lng: 106.800460 },
          { lat: -6.5944, lng: 106.7903 }
        ]
      },
      {
        id: "bekasi",
        name: "Jalur Bekasi",
        path: [
          { lat: -6.2101, lng: 106.8503 },
          { lat: -6.2152, lng: 106.8705 },
          { lat: -6.2138, lng: 106.9014 },
          { lat: -6.2165, lng: 106.9218 },
          { lat: -6.220840, lng: 106.948160 },
          { lat: -6.225420, lng: 106.979360 },
          { lat: -6.235620, lng: 106.996840 }
        ]
      },
      {
        id: "tangerang",
        name: "Jalur Tangerang",
        path: [
          { lat: -6.1856, lng: 106.8110 },
          { lat: -6.1552, lng: 106.8016 },
          { lat: -6.160640, lng: 106.769840 },
          { lat: -6.1556, lng: 106.7052 },
          { lat: -6.172180, lng: 106.665720 },
          { lat: -6.1766, lng: 106.6330 }
        ]
      },
      {
        id: "serpong",
        name: "Jalur Serpong",
        path: [
          { lat: -6.1858, lng: 106.8328 },
          { lat: -6.1856, lng: 106.8110 },
          { lat: -6.2078, lng: 106.7976 },
          { lat: -6.2370, lng: 106.7826 },
          { lat: -6.2692, lng: 106.7550 },
          { lat: -6.301820, lng: 106.710420 },
          { lat: -6.3160, lng: 106.6768 },
          { lat: -6.320160, lng: 106.665840 }
        ]
      }
    ];

    function markerIcon(type, on, meta) {
      if (type === "KA" && meta) return palangIcon(meta.kategori, meta.bearing, on);
      return {
        path: google.maps.SymbolPath.CIRCLE,
        scale: on ? 12 : 8,
        fillColor: MARKER_COLORS[type],
        fillOpacity: 1,
        strokeColor: on ? "#0b1f4a" : "#ffffff",
        strokeWeight: on ? 3 : 2
      };
    }

    function palangIcon(kategori, bearing, on) {
      const rotation = bearing - 90;
      if (kategori === "Sebidang tanpa palang") {
        return {
          path: "M -6,-6 L 6,6 M 6,-6 L -6,6",
          scale: on ? 1.5 : 1.2,
          strokeColor: "#ef4444",
          strokeWeight: 2,
          fillOpacity: 0,
          rotation
        };
      }
      return {
        path: "M -14,-2.4 L 14,-2.4 L 14,2.4 L -14,2.4 Z",
        scale: on ? 1.3 : 1,
        fillColor: kategori === "Sebidang berpenjaga" ? "#f97316" : "#dc2626",
        fillOpacity: 1,
        strokeColor: "#ffffff",
        strokeWeight: 1.5,
        rotation
      };
    }

    function gisRand(seed) {
      let x = seed % 2147483647;
      if (x <= 0) x += 2147483646;
      return function () {
        x = (x * 16807) % 2147483647;
        return (x - 1) / 2147483646;
      };
    }

    function jplStatusAt(index) {
      const slot = index % 100;
      if (slot === 0) return "lain";
      if (slot < 43) return "aktif";
      if (slot < 83) return "liar";
      if (slot < 89) return "ditutup";
      return "flyover";
    }

    function buildGisCatalog() {
      const photo = "/img/stock/d82d11e8105e.jpg";
      const points = [];
      const cities = [
        ["Jakarta Pusat", -6.1754, 106.8272], ["Jakarta Utara", -6.1384, 106.8827], ["Jakarta Barat", -6.1683, 106.7588],
        ["Jakarta Selatan", -6.2615, 106.8106], ["Jakarta Timur", -6.2250, 106.9004], ["Kepulauan Seribu", -5.6110, 106.5580],
        ["Depok", -6.4025, 106.7942], ["Tangerang", -6.1783, 106.6300], ["Tangerang Selatan", -6.2889, 106.7180],
        ["Bekasi", -6.2383, 106.9756], ["Bogor", -6.5971, 106.8060], ["Bandung", -6.9175, 107.6191],
        ["Cimahi", -6.8720, 107.5420], ["Cirebon", -6.7320, 108.5523], ["Sukabumi", -6.9277, 106.9300],
        ["Tasikmalaya", -7.3274, 108.2208], ["Banjar", -7.3667, 108.5333], ["Serang", -6.1200, 106.1503],
        ["Cilegon", -6.0182, 106.0558], ["Semarang", -6.9667, 110.4167], ["Surakarta", -7.5755, 110.8243],
        ["Magelang", -7.4797, 110.2177], ["Pekalongan", -6.8888, 109.6753], ["Salatiga", -7.3305, 110.5084],
        ["Tegal", -6.8797, 109.1256], ["Yogyakarta", -7.7956, 110.3695], ["Surabaya", -7.2575, 112.7521],
        ["Malang", -7.9666, 112.6326], ["Kediri", -7.8480, 112.0160], ["Madiun", -7.6298, 111.5239],
        ["Mojokerto", -7.4664, 112.4338], ["Pasuruan", -7.6453, 112.9075], ["Probolinggo", -7.7543, 113.2159],
        ["Blitar", -8.0955, 112.1609]
      ];
      cities.forEach((row, index) => {
        points.push({
          id: "KOTA-" + String(index + 1).padStart(2, "0"),
          kind: "kota",
          kota: row[0],
          lat: row[1],
          lng: row[2],
          title: row[0],
          desc: "Layer administrasi kabupaten/kota untuk pemantauan Satupeta.",
          photo
        });
      });
      [
        ["CCTV-01", "CCTV Bundaran HI", "Jakarta Pusat", -6.1754, 106.8272],
        ["CCTV-02", "CCTV Cawang", "Jakarta Timur", -6.2427, 106.8736],
        ["CCTV-03", "CCTV Margonda", "Depok", -6.3940, 106.8226],
        ["CCTV-04", "CCTV Daan Mogot", "Jakarta Barat", -6.1683, 106.7712],
        ["CCTV-05", "CCTV Juanda Bekasi", "Bekasi", -6.2365, 106.9921],
        ["CCTV-06", "CCTV Serpong", "Tangerang Selatan", -6.3018, 106.7104],
        ["CCTV-07", "ETLE Pasteur", "Bandung", -6.8964, 107.5996],
        ["CCTV-08", "ETLE Simpang Lima", "Semarang", -6.9904, 110.4229],
        ["CCTV-09", "ETLE Tunjungan", "Surabaya", -7.2621, 112.7385],
        ["CCTV-10", "CCTV Simpang Dewa Ruci", "Denpasar", -8.7223, 115.1825],
        ["CCTV-11", "ETLE Lapangan Merdeka", "Medan", 3.5914, 98.6778],
        ["CCTV-12", "ETLE Pettarani", "Makassar", -5.1582, 119.4368]
      ].forEach((row) => {
        points.push({ id: row[0], kind: "cctv", title: row[1], kota: row[2], lat: row[3], lng: row[4], desc: "Kamera pantau arus dan penindakan ETLE koridor prioritas.", photo: "/img/stock/cb9ee2741b7a.jpg", jam: "24 jam" });
      });
      [
        ["PTG-01", "Patroli Sudirman", "Jakarta Pusat", -6.2088, 106.8456, "Unit patroli aktif di koridor Sudirman."],
        ["PTG-02", "PJR Tol Cikampek KM 57", "Karawang", -6.3642, 107.3612, "Posko pengamanan dan rekayasa contraflow tol Trans Jawa."],
        ["PTG-03", "PJR GT Kalikangkung", "Semarang", -6.9982, 110.3054, "Unit siaga gerbang tol utama arus timur–barat."],
        ["PTG-04", "Patroli Bundaran Waru", "Surabaya", -7.3526, 112.7286, "Pengaturan pertemuan arus kota dan akses bandara."],
        ["PTG-05", "Pos Terpadu Bakauheni", "Lampung Selatan", -5.8695, 105.7524, "Pengawalan arus penyeberangan Jawa–Sumatera."],
        ["PTG-06", "Patroli Koridor Pettarani", "Makassar", -5.1462, 119.4388, "Unit reaksi cepat pengurai kepadatan pusat kota."],
        ["PTG-07", "Inspeksi Marka & APILL HI", "Jakarta Pusat", -6.1862, 106.8342, "Pengendalian simpang & pengecekan APILL rutin."],
        ["PTG-08", "Pengamanan Komuter Lenteng Agung", "Jakarta Selatan", -6.3298, 106.8334, "Pengendalian antrean palang KA & arus pagi."],
        ["PTG-09", "Pos Pantau Tol Trans Sumatera", "Palembang", -2.9912, 104.7565, "Unit PJR & pengendalian arus lintas utama."],
        ["PTG-10", "Patroli Terpadu Simpang Kuta", "Badung", -8.7185, 115.1745, "Pengaturan koridor wisata & bandara Bali."]
      ].forEach((row) => {
        points.push({ id: row[0], kind: "petugas", title: row[1], kota: row[2], lat: row[3], lng: row[4], desc: row[5], photo: "/img/stock/242293df78b4.jpg", jam: "Siaga 24 jam" });
      });
      [
        ["MOB-01", "Koridor Komuter Sudirman – Thamrin", "Jakarta Pusat", -6.2015, 106.8226, "Pergerakan 61% sepeda motor & angkutan umum dengan volume puncak pagi-sore."],
        ["MOB-02", "Simpul Penyeberangan Merak", "Cilegon", -5.9312, 105.9985, "Pergerakan logistik & penumpang penyeberangan Jawa–Sumatera."],
        ["MOB-03", "Koridor Pasteur – Dago", "Bandung", -6.8935, 107.6052, "Mobilitas harian & akhir pekan pintu masuk tol Bandung."],
        ["MOB-04", "Koridor Malioboro – Ring Road", "Yogyakarta", -7.7828, 110.3670, "Mobilitas pelajar, komuter, dan wisatawan pusat DIY."],
        ["MOB-05", "Simpul Terminal Purabaya", "Sidoarjo", -7.3518, 112.7248, "Hub angkutan antar kota lintas Jawa Timur."],
        ["MOB-06", "Koridor Bandara Ngurah Rai – Kuta", "Denpasar", -8.7467, 115.1668, "Arus mobilitas internasional & pariwisata Bali."],
        ["MOB-07", "Koridor Medan – Kualanamu", "Deli Serdang", 3.6352, 98.8685, "Mobilitas akses bandara & tol Medan–Tebing Tinggi."],
        ["MOB-08", "Simpul Jembatan Ampera", "Palembang", -2.9916, 104.7635, "Koridor utama penghubung Seberang Ulu & Ilir."],
        ["MOB-09", "Koridor Pettarani – Bandara Hasanuddin", "Makassar", -5.0726, 119.5462, "Pergerakan penumpang & distribusi logistik Sulsel."],
        ["MOB-10", "Koridor Balikpapan – IKN Sepaku", "Balikpapan", -1.0842, 116.8260, "Mobilitas kendaraan konstruksi & angkutan antar wilayah Kaltim."]
      ].forEach((row) => {
        points.push({ id: row[0], kind: "mobilitas", title: row[1], kota: row[2], lat: row[3], lng: row[4], desc: row[5], jam: "Pantauan real-time" });
      });
      [
        ["LKA-01", "Laka Beruntun Tol Dalam Kota Tebet", "Jakarta Selatan", -6.2428, 106.8495, "Kecelakaan beruntun 3 kendaraan, 1 MD · 3 luka dalam investigasi."],
        ["LKA-02", "Laka Tunggal Motor Gambir", "Jakarta Pusat", -6.1765, 106.8305, "Kecelakaan tunggal sepeda motor pada jam dini hari."],
        ["LKA-03", "Laka Truk Rem Blong Cianjur", "Cianjur", -6.7520, 107.0642, "Kendaraan angkutan barang mengalami gangguan rem di jalur menurun."],
        ["LKA-04", "Laka Tabrak Samping Pantura Cirebon", "Cirebon", -6.7155, 108.5582, "Konflik persimpangan antara kendaraan barang & sepeda motor."],
        ["LKA-05", "Laka Tol Trans Jawa KM 375", "Batang", -6.9420, 109.8825, "Diduga pengemudi mengantuk di lajur cepat arah Semarang."],
        ["LKA-06", "Laka Bus Antar Kota Ngawi", "Madiun", -7.4285, 111.4480, "Penanganan tim TAA & evakuasi korban oleh Satlantas setempat."],
        ["LKA-07", "Laka Arteri Gempol – Pasuruan", "Pasuruan", -7.5680, 112.7082, "Tabrakan beruntun kendaraan berat saat hujan deras."],
        ["LKA-08", "Laka Bypass Ida Bagus Mantra", "Denpasar", -8.6425, 115.2740, "Kecelakaan sepeda motor kecepatan tinggi malam hari."],
        ["LKA-09", "Laka Lintas Timur Lampung", "Lampung Selatan", -5.6820, 105.6245, "Tabrak depan-belakang truk logistik di ruas minim penerangan."],
        ["LKA-10", "Laka Poros Tebing Tinggi – Siantar", "Medan", 3.3185, 99.1620, "Kejadian laka pada tikungan tajam jalur lintas Sumatera."],
        ["LKA-11", "Laka Poros Samarinda – Bontang", "Samarinda", -0.3540, 117.2450, "Kontur perbukitan dengan jarak pandang terbatas saat kabut."],
        ["LKA-12", "Laka Trans Sulawesi Pangkep", "Makassar", -4.8380, 119.5520, "Kecelakaan lalu lintas di akses pasar tumpah pagi hari."]
      ].forEach((row) => {
        points.push({ id: row[0], kind: "laka", title: row[1], kota: row[2], lat: row[3], lng: row[4], desc: row[5], jam: "Update IRSMS" });
      });
      [
        ["LNG-01", "ETLE Statis Sudirman – Semanggi", "Jakarta Pusat", -6.2215, 106.8138, "Penindakan kecepatan, sabuk pengaman & ponsel otomatis."],
        ["LNG-02", "ETLE Mobile Grogol – Daan Mogot", "Jakarta Barat", -6.1665, 106.7892, "Dominasi pelanggaran tanpa helm & melawan arus."],
        ["LNG-03", "ETLE Simpang Asia Afrika", "Bandung", -6.9218, 107.6072, "Kamera pengawas pelanggaran marka & lampu APILL."],
        ["LNG-04", "ETLE Simpang Lima – Pandanaran", "Semarang", -6.9885, 110.4192, "Penindakan otomatis 24 jam koridor pusat kota."],
        ["LNG-05", "ETLE Tugu – Malioboro", "Yogyakarta", -7.7829, 110.3671, "Pemantauan ketertiban helm & batas kecepatan."],
        ["LNG-06", "ETLE Darmo – Basuki Rahmat", "Surabaya", -7.2785, 112.7412, "Kamera AI deteksi sabuk pengaman & gawai."],
        ["LNG-07", "ETLE Simpang Teuku Umar", "Denpasar", -8.6745, 115.2065, "Penindakan ketertiban helm pengendara roda dua."],
        ["LNG-08", "ETLE Gatot Subroto Medan", "Medan", 3.5930, 98.6540, "Kamera penindakan pelanggaran marka & lawan arus."],
        ["LNG-09", "ETLE Simpang Charitas", "Palembang", -2.9765, 104.7525, "Deteksi pelanggaran APILL & kelengkapan berkendara."],
        ["LNG-10", "ETLE A. Yani KM 4", "Banjarmasin", -3.3325, 114.6145, "Operasi ketertiban koridor utama Kalsel."],
        ["LNG-11", "ETLE Pettarani – Hertasning", "Makassar", -5.1640, 119.4395, "Penindakan kecepatan & tanpa helm koridor kota."],
        ["LNG-12", "ETLE Boulevard Piere Tendean", "Manado", 1.4820, 124.8355, "Pemantauan ketertiban koridor pesisir Manado."]
      ].forEach((row) => {
        points.push({ id: row[0], kind: "langgar", title: row[1], kota: row[2], lat: row[3], lng: row[4], desc: row[5], jam: "ETLE 24 jam" });
      });
      [
        ["OBV-01", "Istana Negara & Kawasan Monas", "Jakarta Pusat", -6.1702, 106.8242, "Objek vital kenegaraan dengan pengamanan ring berlapis.", "Pemerintahan & Pertahanan", "Gedung Negara / Istana"],
        ["OBV-02", "Bandara Internasional Soekarno-Hatta", "Tangerang", -6.1256, 106.6559, "Gerbang udara utama nasional, radius pengamanan 24 jam.", "Simpul Transportasi", "Bandara"],
        ["OBV-03", "Pelabuhan Tanjung Priok", "Jakarta Utara", -6.1045, 106.8805, "Pelabuhan peti kemas utama distribusi logistik nasional.", "Simpul Transportasi", "Pelabuhan"],
        ["OBV-04", "Stasiun Gambir", "Jakarta Pusat", -6.1767, 106.8306, "Simpul kereta api jarak jauh prioritas pengamanan.", "Simpul Transportasi", "Stasiun"],
        ["OBV-05", "Pelabuhan Penyeberangan Merak", "Cilegon", -5.9304, 105.9958, "Simpul vital penyeberangan Jawa–Sumatera.", "Simpul Transportasi", "Pelabuhan"],
        ["OBV-06", "Pelabuhan Tanjung Perak", "Surabaya", -7.2005, 112.7322, "Hub maritim strategis kawasan Indonesia timur.", "Simpul Transportasi", "Pelabuhan"],
        ["OBV-07", "Bandara Internasional Juanda", "Sidoarjo", -7.3798, 112.7868, "Objek vital penerbangan Jawa Timur.", "Simpul Transportasi", "Bandara"],
        ["OBV-08", "Bandara Internasional I Gusti Ngurah Rai", "Denpasar", -8.7482, 115.1672, "Objek vital pariwisata & penerbangan internasional.", "Simpul Transportasi", "Bandara"],
        ["OBV-09", "Bandara Internasional Kualanamu", "Medan", 3.6422, 98.8853, "Gerbang udara utama Sumatera bagian utara.", "Simpul Transportasi", "Bandara"],
        ["OBV-10", "Kilang Minyak Balikpapan", "Balikpapan", -1.2685, 116.8245, "Objek vital nasional sektor energi & kilang.", "Energi & Utilitas", "Kilang / Depo Migas"],
        ["OBV-11", "Bandara Internasional Sultan Hasanuddin", "Makassar", -5.0616, 119.5540, "Hub transportasi udara utama kawasan timur.", "Simpul Transportasi", "Bandara"],
        ["OBV-12", "Pelabuhan Jayapura", "Jayapura", -2.5440, 140.7135, "Simpul logistik maritim utama wilayah Papua.", "Simpul Transportasi", "Pelabuhan"]
      ].forEach((row) => {
        const fMeta = typeof strategicFacilityMeta === "function" ? strategicFacilityMeta(row[7], "obvit") : { key: "obv", icon: "fa-building-shield" };
        points.push({ id: row[0], kind: "obv", title: row[1], kota: row[2], lat: row[3], lng: row[4], desc: row[5], subKategori: row[6], jenisFasilitas: row[7], facilityKind: fMeta.key, facilityIcon: fMeta.icon, jam: "Pengamanan 24 jam" });
      });
      [
        ["CON-01", "Lapgiat Cawang", "Jakarta Timur", -6.2383, 106.8756, "Pengalihan arus saat laka beruntun."],
        ["CON-02", "Lapgiat Tebet", "Jakarta Selatan", -6.2611, 106.8901, "Penutupan dua lajur setelah tabrakan."],
        ["CON-03", "Lapgiat Priok", "Jakarta Utara", -6.1256, 106.8345, "Truk mogok di akses pelabuhan."],
        ["CON-04", "Lapgiat Margonda", "Depok", -6.3872, 106.8301, "Antrean palang KA menahan simpang."],
        ["CON-05", "Lapgiat Pasteur", "Bandung", -6.8964, 107.5996, "Kontingensi simpang saat volume puncak."],
        ["CON-06", "Lapgiat Gubeng", "Surabaya", -7.2654, 112.7528, "Pengamanan perlintasan saat jam sibuk."],
        ["CON-07", "Lapgiat Solo", "Surakarta", -7.5694, 110.8213, "Rekayasa lalin sementara di ring road."]
      ].forEach((row) => {
        points.push({ id: row[0], kind: "contingency", title: row[1], kota: row[2], lat: row[3], lng: row[4], desc: row[5], photo: "/img/stock/a0c58c277311.jpg" });
      });
      [
        ["RTN-01", "Rutin Bundaran HI", "Jakarta Pusat", -6.1862, 106.8342, "Pemeriksaan rutin marka dan APILL."],
        ["RTN-02", "Rutin Lenteng Agung", "Jakarta Selatan", -6.3298, 106.8334, "Pantau palang dan antrean komuter."],
        ["RTN-03", "Rutin Bekasi", "Bekasi", -6.2356, 106.9968, "Cek perangkat dan lapgiat harian."],
        ["RTN-04", "Rutin Malang", "Malang", -7.9797, 112.6304, "Patroli rutin koridor stasiun."]
      ].forEach((row) => {
        points.push({ id: row[0], kind: "rutin", title: row[1], kota: row[2], lat: row[3], lng: row[4], desc: row[5], photo: "/img/stock/26f6f4e978c6.jpg" });
      });
      [
        ["MCT-01", "Macet Anyaman Cawang", "Jakarta Timur", -6.2450, 106.8584, "Indeks kemacetan tinggi pada pertemuan arus tol dalam kota."],
        ["MCT-02", "Macet Gerbang Cileunyi", "Bandung", -6.9384, 107.7435, "Antrean simpang keluar tol arah Garut & Sumedang."],
        ["MCT-03", "Macet Pantura Kaligawe", "Semarang", -6.9585, 110.4596, "Kepadatan kendaraan logistik & rob pesisir jam sibuk."],
        ["MCT-04", "Macet Medaeng – Waru", "Sidoarjo", -7.3492, 112.7240, "Simpul pertemuan terminal bus & komuter Surabaya."],
        ["MCT-05", "Macet Simpang Mengwi", "Badung", -8.5456, 115.1742, "Antrean logistik koridor Denpasar–Gilimanuk."],
        ["MCT-06", "Macet Akses Pelabuhan Belawan", "Medan", 3.7764, 98.6852, "Kepadatan truk kontainer keluar-masuk pelabuhan."]
      ].forEach((row) => {
        points.push({ id: row[0], kind: "macet", title: row[1], kota: row[2], lat: row[3], lng: row[4], desc: row[5], photo: "/img/stock/ca38b728f438.jpg", jam: "07.00–09.00 · 16.30–19.30" });
      });
      const hubs = [
        { kota: "Jakarta Selatan", lat: -6.26, lng: 106.83, n: 10 },
        { kota: "Jakarta Timur", lat: -6.22, lng: 106.90, n: 8 },
        { kota: "Jakarta Barat", lat: -6.17, lng: 106.76, n: 6 },
        { kota: "Jakarta Utara", lat: -6.13, lng: 106.86, n: 5 },
        { kota: "Jakarta Pusat", lat: -6.18, lng: 106.83, n: 5 },
        { kota: "Depok", lat: -6.39, lng: 106.82, n: 8 },
        { kota: "Tangerang", lat: -6.18, lng: 106.63, n: 6 },
        { kota: "Tangerang Selatan", lat: -6.30, lng: 106.71, n: 6 },
        { kota: "Bekasi", lat: -6.24, lng: 107.00, n: 8 },
        { kota: "Bogor", lat: -6.59, lng: 106.80, n: 6 },
        { kota: "Bandung", lat: -6.92, lng: 107.62, n: 8 },
        { kota: "Cirebon", lat: -6.73, lng: 108.55, n: 4 },
        { kota: "Semarang", lat: -6.97, lng: 110.42, n: 7 },
        { kota: "Yogyakarta", lat: -7.80, lng: 110.37, n: 5 },
        { kota: "Surabaya", lat: -7.26, lng: 112.75, n: 12 },
        { kota: "Malang", lat: -7.97, lng: 112.63, n: 8 },
        { kota: "Kediri", lat: -7.85, lng: 112.02, n: 7 },
        { kota: "Madiun", lat: -7.63, lng: 111.52, n: 4 },
        { kota: "Pasuruan", lat: -7.65, lng: 112.91, n: 5 },
        { kota: "Probolinggo", lat: -7.75, lng: 113.22, n: 4 },
        { kota: "Serang", lat: -6.12, lng: 106.15, n: 4 },
        { kota: "Bandar Lampung", lat: -5.45, lng: 105.27, n: 3 }
      ];
      let serial = 0;
      hubs.forEach((hub, hubIndex) => {
        const rand = gisRand(4100 + hubIndex * 97);
        for (let i = 0; i < hub.n; i += 1) {
          serial += 1;
          const status = jplStatusAt(serial);
          points.push({
            id: "JPL-" + String(serial).padStart(3, "0"),
            kind: "jpl",
            status,
            kota: hub.kota,
            lat: hub.lat + (rand() - 0.5) * 0.18,
            lng: hub.lng + (rand() - 0.5) * 0.22,
            title: "Pintu KA " + hub.kota + " " + String(i + 1).padStart(2, "0"),
            desc: JPL_STATUS[status].label + " di wilayah " + hub.kota + ".",
            photo: "/img/stock/a0c58c277311.jpg",
            ruasNama: "Perlintasan " + hub.kota
          });
        }
      });
      return points;
    }

    const GIS_GLYPHS = {
      kota: '<circle cx="15.2" cy="12.6" r="2.55" fill="#fff"/><path d="M11.2 21.6c.15-3.5 1.85-5.35 4-5.35s3.85 1.85 4 5.35z" fill="#fff"/><circle cx="21.4" cy="13.4" r="2.05" fill="#fff"/><path d="M18.35 21.6c.12-2.7 1.4-4.15 3.05-4.15s2.93 1.45 3.05 4.15z" fill="#fff"/>',
      mobilitas: '<circle cx="18.6" cy="11.6" r="2.15" fill="#fff"/><path d="M15.4 22.2l1.5-4.1-2.3-1.7 1.1-1.5 3.4 1.7 1.6 3.3 2.4 1.2-.7 1.4-2.6-1.1-1.1 2.8z" fill="#fff"/>',
      cctv: '<rect x="10.8" y="13.2" width="9.2" height="6.6" rx="1.5" fill="#fff"/><path d="M20 15l4.2-2v8.2L20 19.4z" fill="#fff"/><circle cx="15.2" cy="16.5" r="1.55" fill="#071433"/>',
      contingency: '<path d="M19.2 10.6L12.8 17.8h4.4l-1.1 5.6 7.2-7.4h-4.6z" fill="#fff"/>',
      petugas: '<circle cx="18" cy="12.4" r="2.3" fill="#fff"/><path d="M12.6 21.8c.2-3.6 2.4-5.5 5.4-5.5s5.2 1.9 5.4 5.5z" fill="#fff"/><path d="M18 8.8l6.2 2.2v3.2c0 .2-.4.4-6.2.4s-6.2-.2-6.2-.4v-3.2z" fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>',
      laka: '<path d="M12.2 18.2h11.6l-.8 3.4H13z" fill="#fff"/><path d="M13.4 18.2l1.5-3.6h6.2l1.6 3.6" fill="#fff"/><circle cx="14.6" cy="21.8" r="1.35" fill="#fff"/><circle cx="21.4" cy="21.8" r="1.35" fill="#fff"/><path d="M16.2 12.2l1.8 3.4 1.8-3.4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
      langgar: '<path d="M13.2 20.8h9.6M14.8 17.4l4.6-4.7 2.5 2.5-4.6 4.7z" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M19.2 11.4l2.8 2.8" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>',
      jpl: '<path d="M11.5 21.6l4.2-11.2h4.6l4.2 11.2" fill="none" stroke="#fff" stroke-width="1.9" stroke-linejoin="round"/><path d="M12.4 17.2h11.2M13.6 14.2h8.8" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
      blackspot: '<circle cx="18" cy="17" r="5.1" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="18" cy="17" r="2.05" fill="#fff"/><path d="M18 9.8v2.4M18 21.8v2.4M10.8 17h2.4M22.8 17h2.4M12.6 11.6l1.7 1.7M21.7 20.7l1.7 1.7M21.7 11.6l-1.7 1.7M12.6 20.7l-1.7 1.7" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
      macet: '<rect x="14.4" y="10.6" width="7.2" height="12.6" rx="2.3" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="18" cy="13.6" r="1.15" fill="#fff"/><circle cx="18" cy="16.9" r="1.15" fill="#fff"/><circle cx="18" cy="20.2" r="1.15" fill="#fff"/>',
      rawanlaka: '<path d="M18 10.8l6.4 11.2H11.6z" fill="none" stroke="#fff" stroke-width="1.9" stroke-linejoin="round"/><path d="M18 14.6v3.6" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/><circle cx="18" cy="20.2" r="1.05" fill="#fff"/>',
      rawanlanggar: '<circle cx="18" cy="17" r="5.7" fill="none" stroke="#fff" stroke-width="2"/><path d="M14 13.1l8 7.8" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
      rawanlambat: '<circle cx="18" cy="16.8" r="5.5" fill="none" stroke="#fff" stroke-width="1.9"/><path d="M18 13.4v3.6l2.4 1.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
      rawanpidana: '<circle cx="18" cy="12.6" r="2.2" fill="#fff"/><path d="M13.4 16.2h9.2c.2 2.6-1.6 5.6-4.6 5.6h0c-3 0-4.8-3-4.6-5.6z" fill="#fff"/><path d="M15.2 16.4c.6 1.4 1.6 2.2 2.8 2.2s2.2-.8 2.8-2.2" fill="none" stroke="#071433" stroke-width="1.2" stroke-linecap="round"/>',
      rawanbencana: '<path d="M13.2 18.2h9.6a2.7 2.7 0 0 0 .2-5.3 3.9 3.9 0 0 0-7.4-1.1 2.9 2.9 0 0 0-2.4 6.4z" fill="#fff"/><path d="M15.4 20.6l-.7 2M18.2 20.6l-.7 2M21 20.6l-.7 2" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>',
      obv: '<path d="M12 15.1L18 11.4l6 3.7v6.6H12z" fill="none" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/><path d="M16.4 21.8v-3.2h3.2v3.2M15.2 16.4h1.4M19.4 16.4h1.4M15.2 18.4h1.4M19.4 18.4h1.4" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>',
      wisata: '<path d="M11.6 21.8l4.4-7.2 3.1 4.8 1.9-2.7 3.4 5.1z" fill="#fff"/><circle cx="21.4" cy="12.6" r="1.8" fill="#fff"/>',
      ibadah: '<path d="M18 9.8v1.6M13.6 15.8c0-2.6 2-4.4 4.4-4.4s4.4 1.8 4.4 4.4v6h-8.8z" fill="#fff"/><path d="M16.5 21.8v-2.6a1.5 1.5 0 0 1 3 0v2.6" fill="#071433"/>',
      perangkat: '<rect x="13.2" y="11.2" width="9.6" height="11.2" rx="2" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M16.2 11.2v-1.6h3.6v1.6M15.4 14.6h5.2M15.4 17.2h5.2M15.4 19.8h3.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
      rutin: '<path d="M13.2 12.2h9.6v10.4H13.2z" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M15.2 10.8h5.6v2.4H15.2z" fill="#fff"/><path d="M15.4 16.2h5.2M15.4 18.8h3.6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>'
    };

    const GIS_FACILITY_GLYPHS = {
      bandara: '<path d="M18 9.8l1.6 4.4 4.8 2.4v1.7l-4.8-1.1v3.2l1.6 1.2v1.3L18 22l-3.2.9v-1.3l1.6-1.2v-3.2l-4.8 1.1v-1.7l4.8-2.4z" fill="#fff"/>',
      pelabuhan: '<path d="M18 10v8M15 13h6M12.2 17.6c.4 3 2.8 4.8 5.8 4.8s5.4-1.8 5.8-4.8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="10.2" r="1.3" fill="#fff"/>',
      stasiun: '<rect x="13" y="10.8" width="10" height="9.4" rx="2.2" fill="#fff"/><rect x="14.5" y="12.3" width="7" height="3.2" rx="0.8" fill="#071433"/><circle cx="15.3" cy="18" r="1" fill="#071433"/><circle cx="20.7" cy="18" r="1" fill="#071433"/><path d="M14.2 21.8l-1.3 1.7M21.8 21.8l1.3 1.7" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
      terminal: '<rect x="12.6" y="11" width="10.8" height="9.2" rx="2" fill="#fff"/><rect x="14" y="12.4" width="8" height="3.4" rx="0.7" fill="#071433"/><circle cx="15" cy="18" r="1" fill="#071433"/><circle cx="21" cy="18" r="1" fill="#071433"/><path d="M14 20.5v1.6M22 20.5v1.6" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>',
      tol: '<path d="M13 22l2.2-11h5.6L23 22M18 12v2M18 16v2M18 20v2" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>',
      spbu: '<rect x="12.4" y="11.2" width="7.2" height="10.8" rx="1.2" fill="#fff"/><rect x="13.8" y="12.8" width="4.4" height="3" fill="#071433"/><path d="M19.6 13.8h1.8a1.2 1.2 0 0 1 1.2 1.2v5a1.2 1.2 0 0 1-2.4 0v-2.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
      listrik: '<path d="M19.4 10.2L13 17.6h4.2l-1.1 5.2 6.8-7.4h-4.4z" fill="#fff"/>',
      pemerintahan: '<path d="M12 14.5L18 11l6 3.5z" fill="#fff"/><path d="M13.6 15.6v5M16.5 15.6v5M19.5 15.6v5M22.4 15.6v5M12 21.4h12" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>',
      markas: '<path d="M18 10.4l5.4 2.2v4.3c0 3.2-2.2 5.4-5.4 6.4-3.2-1-5.4-3.2-5.4-6.4v-4.3z" fill="#fff"/><path d="M18 13.5l1.1 2.2 2.4.3-1.7 1.7.4 2.4-2.2-1.1-2.2 1.1.4-2.4-1.7-1.7 2.4-.3z" fill="#071433"/>',
      rs: '<rect x="12.5" y="11.2" width="11" height="10.8" rx="1.8" fill="#fff"/><path d="M18 13.6v6M15 16.6h6" stroke="#071433" stroke-width="2.1" stroke-linecap="round"/>',
      kampus: '<path d="M11.6 15.2L18 12l6.4 3.2L18 18.4z" fill="#fff"/><path d="M14.2 17.2v3c0 1.2 1.7 2.1 3.8 2.1s3.8-.9 3.8-2.1v-3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
      bank: '<path d="M12 14.4L18 11l6 3.4z" fill="#fff"/><path d="M18 15.6v4.6M16.6 16.6c.4-.4 2.4-.4 2.8 0M16.6 19.2c.4.4 2.4.4 2.8 0M12.2 21.4h11.6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
      pasar: '<path d="M12.4 15.2l1-3.4h9.2l1 3.4z" fill="#fff"/><path d="M13.2 15.6v6h9.6v-6M16.4 21.6v-3.2h3.2v3.2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>',
      industri: '<path d="M12 21.8v-6.2l4 2.4v-2.4l4 2.4v-6.2h3v10z" fill="#fff"/>',
      masjid: '<path d="M18 9.6v1.6M13.4 16c0-2.6 2-4.6 4.6-4.6s4.6 2 4.6 4.6v5.8h-9.2z" fill="#fff"/><path d="M16.4 21.8v-2.8a1.6 1.6 0 0 1 3.2 0v2.8" fill="#071433"/>',
      gereja: '<path d="M18 9.6v4.2M16.2 11.4h3.6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M14 21.8v-5.6L18 13.5l4 2.7v5.6z" fill="#fff"/><rect x="16.8" y="18.2" width="2.4" height="3.6" fill="#071433"/>',
      pura: '<path d="M18 9.8l3.2 3.2h-6.4zM14 14.4h8l-1 2.2h-6zM12.6 18h10.8v3.8H12.6z" fill="#fff"/><rect x="16.6" y="18.8" width="2.8" height="3" fill="#071433"/>',
      vihara: '<path d="M13 14.2c1.8-.4 3.4-1.6 5-3.2 1.6 1.6 3.2 2.8 5 3.2H13zM14.2 15.6h7.6v6.2h-7.6z" fill="#fff"/><rect x="16.7" y="18.2" width="2.6" height="3.6" fill="#071433"/>',
      klenteng: '<path d="M12.2 14.5c2 0 4-1.2 5.8-3 1.8 1.8 3.8 3 5.8 3H12.2zM14 16h8v5.8h-8z" fill="#fff"/><path d="M16.8 18.2h2.4v3.6h-2.4z" fill="#071433"/>',
      pantai: '<circle cx="21" cy="12.4" r="1.9" fill="#fff"/><path d="M11.8 20.6c1.5-1 3-1 4.5 0s3 1 4.5 0 2.5-.8 3.6 0" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M14.2 18.4l1.4-4.2M12.2 14.4c1.6-1.4 4.8-1.4 6.4 0" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
      danau: '<path d="M11.8 15.4c1.5-1 3-1 4.5 0s3 1 4.5 0 2.4-.8 3.4 0M11.8 19.2c1.5-1 3-1 4.5 0s3 1 4.5 0 2.4-.8 3.4 0" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>',
      alam: '<path d="M11.4 21.8l4.5-7.4 3 4.8 2-2.8 3.5 5.4z" fill="#fff"/><circle cx="21.4" cy="12.4" r="1.7" fill="#fff"/>',
      budaya: '<path d="M16.2 21.6l.8-8.2 1-2.4 1 2.4.8 8.2z" fill="#fff"/><rect x="13" y="21" width="10" height="1.4" rx="0.6" fill="#fff"/>',
      religi: '<path d="M18 10.2l4.8 4v7.4h-9.6v-7.4z" fill="#fff"/><circle cx="18" cy="16.4" r="1.8" fill="#071433"/>',
      hiburan: '<circle cx="18" cy="15.4" r="4.6" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="18" cy="15.4" r="1.3" fill="#fff"/><path d="M14.5 22l3.5-6.2L21.5 22" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
      kuliner: '<path d="M14.5 11.2v5.4M13 11.2v2.4a1.5 1.5 0 0 0 3 0v-2.4M14.5 16.6v5.2M21 11.2v10.6M21 11.2c1.6.8 1.6 3.8 0 4.8" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
      desa: '<path d="M18 10.4l-4.2 5.4h2.6l-2 4.2h7.2l-2-4.2h2.6zM18 20v2.2" fill="#fff" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>'
    };

    const gisIconCache = {};

    function gisPinIcon(color, on, kind, facilityKey) {
      const glyphKey = facilityKey && GIS_FACILITY_GLYPHS[facilityKey] ? facilityKey : (kind || "kota");
      const k = glyphKey + "|" + color + "|" + (on ? "1" : "0");
      if (gisIconCache[k]) return gisIconCache[k];
      const glyph = GIS_FACILITY_GLYPHS[facilityKey] || GIS_GLYPHS[kind] || '<circle cx="18" cy="17" r="4.5" fill="#fff"/>';
      const gid = "g" + String(glyphKey).replace(/[^a-z0-9]/gi, "");
      const halo = on ? '<circle cx="18" cy="17" r="16.5" fill="' + color + '" opacity="0.26"/>' : "";
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="44" height="54" viewBox="-4 -2 44 54">'
        + '<defs>'
        + '<linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">'
        + '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.32"/>'
        + '<stop offset="48%" stop-color="#ffffff" stop-opacity="0"/>'
        + '<stop offset="100%" stop-color="#071433" stop-opacity="0.34"/>'
        + '</linearGradient>'
        + '</defs>'
        + '<ellipse cx="18" cy="46.5" rx="' + (on ? 10.5 : 8.5) + '" ry="' + (on ? 3.6 : 2.9) + '" fill="#071433" opacity="' + (on ? 0.34 : 0.24) + '"/>'
        + halo
        + '<path d="M18 2.4c8.1 0 14.6 6.4 14.6 14.4 0 9.6-11.2 21.8-14.6 28.4-3.4-6.6-14.6-18.8-14.6-28.4C3.4 8.8 9.9 2.4 18 2.4z" fill="' + color + '" stroke="' + (on ? "#071433" : "#ffffff") + '" stroke-width="' + (on ? 2.4 : 2.1) + '"/>'
        + '<path d="M18 2.4c8.1 0 14.6 6.4 14.6 14.4 0 9.6-11.2 21.8-14.6 28.4-3.4-6.6-14.6-18.8-14.6-28.4C3.4 8.8 9.9 2.4 18 2.4z" fill="url(#' + gid + ')"/>'
        + '<circle cx="18" cy="17" r="10.8" fill="#071433" opacity="0.16"/>'
        + '<path d="M9.5 11.2a10 10 0 0 1 13.8-3.2" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.5"/>'
        + glyph
        + '</svg>';
      const icon = {
        url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg),
        width: on ? 40 : 32,
        height: on ? 49 : 39
      };
      gisIconCache[k] = icon;
      return icon;
    }

    function gisJplIcon(color, on) {
      const k = "jpl|" + color + "|" + (on ? "1" : "0");
      if (gisIconCache[k]) return gisIconCache[k];
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="32" viewBox="0 0 28 32">'
        + '<ellipse cx="14" cy="28" rx="6.5" ry="2.2" fill="#071433" opacity="0.26"/>'
        + '<rect x="4.5" y="4.5" width="19" height="19" rx="5.5" transform="rotate(45 14 14)" fill="' + color + '" stroke="' + (on ? "#071433" : "#ffffff") + '" stroke-width="' + (on ? 2.4 : 1.9) + '"/>'
        + '<path d="M10.5 10.5l7 7M17.5 10.5l-7 7" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>'
        + '</svg>';
      const icon = {
        url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg),
        width: on ? 26 : 20,
        height: on ? 30 : 23
      };
      gisIconCache[k] = icon;
      return icon;
    }

    function gisMarkerIcon(point, on) {
      const kind = point.kind || point.gisKind;
      const status = point.status || point.gisStatus || "";
      if (kind === "jpl" && status && JPL_STATUS[status]) {
        return gisJplIcon(JPL_STATUS[status].color, on);
      }
      return gisPinIcon((GIS_KIND[kind] || GIS_KIND.kota).color, on, kind, point.facilityKind || "");
    }

    const GIS_PHOTO = {
      mobilitas: "/img/stock/29d1202417fd.jpg",
      cctv: "/img/stock/cb9ee2741b7a.jpg",
      contingency: "/img/stock/a0c58c277311.jpg",
      petugas: "/img/stock/242293df78b4.jpg",
      laka: "/img/stock/laka-crash.jpg",
      langgar: "/img/stock/393710708ace.jpg",
      jpl: "/img/stock/d82d11e8105e.jpg",
      blackspot: "/img/stock/5f1a789f03ab.jpg",
      macet: "/img/stock/ca38b728f438.jpg",
      rawanlaka: "/img/stock/45465fddea18.jpg",
      rawanlanggar: "/img/stock/6f0a34c6712e.jpg",
      rawanlambat: "/img/stock/96f08048776f.jpg",
      rawanpidana: "/img/stock/ba7f9ee8985c.jpg",
      rawanbencana: "/img/stock/e6b81516d953.jpg",
      obv: "/img/stock/26f6f4e978c6.jpg",
      wisata: "/img/stock/e6b81516d953.jpg",
      ibadah: "/img/stock/26f6f4e978c6.jpg",
      kota: "/img/stock/d82d11e8105e.jpg"
    };

    function gisAsPoint(row) {
      const meta = GIS_KIND[row.kind] || GIS_KIND.kota;
      return {
        id: row.id,
        gisKind: row.kind,
        gisStatus: row.status || "",
        kind: row.kind,
        status: row.status,
        type: "GIS",
        title: row.title,
        desc: row.desc,
        kota: row.kota,
        polres: row.polres || row.kota,
        mapPolda: row.mapPolda || "",
        lat: row.lat,
        lng: row.lng,
        photo: row.photo || GIS_PHOTO[row.kind] || "/img/stock/d82d11e8105e.jpg",
        jam: row.jam || "Pantauan 24 jam",
        tanggal: row.tanggal || "",
        nama_jalan: row.nama_jalan || "",
        isCentroid: Boolean(row.isCentroid),
        gisCount: Number(row.count) > 0 ? Number(row.count) : 1,
        metricVal: Number(row.metricVal) || 0,
        waktu: row.waktu || "16 Nov 2026",
        penyebab: row.desc,
        ruas: row.ruas || "Kota",
        ruasNama: row.ruasNama || row.title,
        wilayah: row.kota,
        ka: null,
        gisLabel: meta.label,
        subKategori: row.subKategori || "",
        jenisFasilitas: row.jenisFasilitas || "",
        facilityKind: row.facilityKind || "",
        facilityIcon: row.facilityIcon || meta.icon,
        kapasitasOrang: row.kapasitasOrang != null ? Number(row.kapasitasOrang) : null,
        kapasitasParkir: row.kapasitasParkir != null ? Number(row.kapasitasParkir) : null,
        pengelola: row.pengelola || "",
        opRow: row.opRow || null
      };
    }

    function gisPointHtml(point) {
      const meta = GIS_KIND[point.gisKind] || GIS_KIND.kota;
      const status = point.gisStatus ? (JPL_STATUS[point.gisStatus] || null) : null;
      return `<div class="relative h-32 bg-slate-200">
          <img src="${esc(point.photo)}" alt="Foto ${esc(point.title)}" class="h-full w-full object-cover" onerror="this.remove()">
          <span class="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold text-white" style="background:${meta.color}">${esc(meta.label)}</span>
        </div>
        <div class="p-4">
          <p class="text-[11px] font-semibold uppercase tracking-wide text-violet-600">${esc(point.id)} · ${esc(point.kota || "")}</p>
          <h2 id="pointTitle" class="mt-1 text-lg font-semibold text-slate-900">${esc(point.title)}</h2>
          <p class="mt-1 text-sm leading-relaxed text-slate-500">${esc(point.desc)}</p>
          ${status ? `<p class="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"><span class="h-2 w-2 rounded-full" style="background:${status.color}"></span>${esc(status.label)}</p>` : ""}
          <dl class="mt-3 space-y-2.5">
            ${detailRow("fa-location-crosshairs", "Koordinat", `${esc(formatCoord(point.lat, point.lng))}<span class="mt-0.5 block text-xs text-slate-400">${point.lat.toFixed(6)}, ${point.lng.toFixed(6)}</span>`)}
            ${detailRow(meta.icon, "Layer GIS", esc(meta.label))}
            ${detailRow("fa-city", "Wilayah", esc(point.kota || "-"))}
          </dl>
        </div>`;
    }

    function paintGisCounts(counts, jplCounts) {
      const setText = (id, value) => {
        const node = document.getElementById(id);
        if (node) node.textContent = String(value);
      };
      setText("statCctv", counts.cctv);
      setText("statPerangkat", counts.perangkat);
      setText("statPetugas", counts.petugas);
      setText("statContingency", counts.contingency);
      setText("statRutin", counts.rutin);
      setText("statMacet", counts.macet);
      setText("gisCountMobilitas", counts.mobilitas || 0);
      setText("gisCountBlackspot", counts.blackspot || 0);
      setText("gisCountKota", counts.kota || 0);
      setText("gisCountCctv", counts.cctv || 0);
      setText("gisCountPerangkat", counts.perangkat || 0);
      setText("gisCountPetugas", counts.petugas || 0);
      setText("gisCountContingency", counts.contingency || 0);
      setText("gisCountRutin", counts.rutin || 0);
      setText("gisCountMacet", counts.macet || 0);
      setText("gisCountJpl", counts.jpl || 0);
      setText("gisCountLaka", counts.laka || 0);
      setText("gisCountLanggar", counts.langgar || 0);
      setText("gisCountRawanLaka", counts.rawanlaka || 0);
      setText("gisCountRawanLanggar", counts.rawanlanggar || 0);
      setText("gisCountRawanLambat", counts.rawanlambat || 0);
      setText("gisCountRawanPidana", counts.rawanpidana || 0);
      setText("gisCountRawanBencana", counts.rawanbencana || 0);
      setText("gisCountObv", counts.obv || 0);
      setText("gisCountWisata", counts.wisata || 0);
      setText("gisCountIbadah", counts.ibadah || 0);
      setText("countJplBadge", counts.jpl || 0);
      setText("jplCountAktif", jplCounts.aktif);
      setText("jplCountLiar", jplCounts.liar);
      setText("jplCountDitutup", jplCounts.ditutup);
      setText("jplCountFlyover", jplCounts.flyover);
      setText("jplCountLain", jplCounts.lain);
    }

    function indonesiaHomePadding() {
      const wide = window.innerWidth >= 900;
      const drawer = document.getElementById("mapDrawer");
      const news = document.getElementById("newsFeedPanel");
      const iku = document.getElementById("mapIkuCard");
      const legendWrap = document.getElementById("mapLegendWrap");
      const drawerOpen = !!(drawer && drawer.classList.contains("is-open"));
      const newsOpen = !!(news && news.classList.contains("is-open"));
      const ikuOpen = !!(iku && !iku.classList.contains("is-legend-off") && iku.offsetWidth > 0);
      const legendOpen = !!(legendWrap && !legendWrap.classList.contains("is-folded") && legendWrap.offsetWidth > 0);
      let left = wide ? 24 : 10;
      if (legendOpen) left = Math.max(left, Math.round(legendWrap.offsetWidth + 28));
      const sideGap = window.innerWidth > 1100 ? 44 : 0;
      let right = !wide ? 20 : (drawerOpen ? 428 + sideGap : (newsOpen ? 336 + sideGap : 62));
      if (wide && ikuOpen && !drawerOpen && !newsOpen) {
        right = Math.max(right, Math.round(iku.offsetWidth + 86));
      }
      return {
        top: wide ? 68 : 50,
        bottom: wide ? 148 : 116,
        left,
        right
      };
    }

    function indonesiaHomeBounds() {
      return [[94.85, -11.05], [141.05, 6.15]];
    }

    function indonesiaHomeCamera() {
      return {
        center: [118.0, -2.5],
        zoom: 4.2,
        pitch: map3dOn ? map3dTilt : 0,
        bearing: map3dOn ? map3dRot : 0,
        essential: true
      };
    }

    function fitIndonesiaHome(animate) {
      if (!map) return;
      try { if (typeof map.stop === "function") map.stop(); } catch (err) { /* ignore */ }
      if (typeof map.resize === "function") map.resize();
      if (typeof map.setPadding === "function") {
        map.setPadding({ top: 0, right: 0, bottom: 0, left: 0 });
      }
      if (mapTheme === "atlas" && typeof map.easeTo === "function") {
        const w = window.innerWidth || 1280;
        const wide = w >= 1100;
        const atlasZoom = w >= 3000 ? 4.35 : (w >= 2200 ? 3.9 : (w >= 1800 ? 3.55 : (wide ? 3.25 : 2.85)));
        const globeOpts = {
          center: [117.4, -2.2],
          zoom: atlasZoom,
          pitch: 18,
          bearing: -5,
          padding: { top: 48, bottom: 92, left: wide ? 80 : 16, right: 32 },
          duration: animate ? 750 : 0,
          essential: true
        };
        if (animate) map.easeTo(globeOpts);
        else if (typeof map.jumpTo === "function") map.jumpTo(globeOpts);
        return;
      }
      const pitch = map3dOn ? map3dTilt : 0;
      const bearing = map3dOn ? map3dRot : 0;
      if (typeof map.fitBounds === "function") {
        const w = window.innerWidth || 1280;
        map.fitBounds(indonesiaHomeBounds(), {
          padding: indonesiaHomePadding(),
          pitch,
          bearing,
          duration: animate ? 700 : 0,
          maxZoom: w >= 3000 ? 6.95 : (w >= 2200 ? 6.35 : (w >= 1800 ? 5.95 : 5.65)),
          essential: true
        });
        return;
      }
      const camera = indonesiaHomeCamera();
      if (animate && typeof map.easeTo === "function") {
        map.easeTo(Object.assign({ duration: 700, pitch, bearing }, camera));
        return;
      }
      if (typeof map.jumpTo === "function") map.jumpTo(Object.assign({ pitch, bearing }, camera));
    }

    function restoreIndonesiaHomeLayout() {
      if (typeof closePoint === "function") closePoint();
      if (typeof setMapDrawer === "function") setMapDrawer(false, true);
      map3dOn = false;
      applyMap3d(true);
      if (typeof setIkuCardOpen === "function") setIkuCardOpen(false, true);
      if (typeof setNewsFeedOpen === "function") {
        setNewsFeedOpen(false, true);
      }
    }

    let mapResizeTimer = null;
    window.addEventListener("resize", () => {
      if (!map) return;
      clearTimeout(mapResizeTimer);
      mapResizeTimer = setTimeout(() => {
        const view = document.getElementById("viewMap");
        if (!view || view.classList.contains("hidden-section")) return;
        if (typeof map.resize === "function") map.resize();
        const poldaVal = (document.getElementById("mapPolda") || {}).value || "all";
        const polresVal = (document.getElementById("mapPolres") || {}).value || "all";
        if (poldaVal === "all" && (!session || roleLevel(session) === "nasional")) {
          fitIndonesiaHome(false);
        } else if (poldaVal !== "all" && typeof fitPoldaGeo === "function") {
          fitPoldaGeo(poldaVal, polresVal !== "all" ? polresVal : "");
        }
      }, 220);
    });

    function fitMapToScope() {
      if (!map || !window.maplibregl || !session) return;
      const token = session.id + ":" + roleLevel(session) + ":" + (session.kota || "") + ":" + sessionPoldaKey();
      if (mapFitToken === token) return;
      mapFitToken = token;
      const level = roleLevel(session);
      if (level === "nasional") {
        fitIndonesiaHome(false);
        return;
      }
      if (level === "kota" && session.kota && fitPoldaGeo(sessionPoldaKey(), session.kota)) {
        return;
      }
      if (level === "provinsi" && fitPoldaGeo(sessionPoldaKey(), "")) {
        return;
      }
      const bounds = new window.maplibregl.LngLatBounds();
      let count = 0;
      const take = (item) => {
        if (!item || !item.gisPoint) return;
        if (!kotaAllowed(item.gisPoint.kota)) return;
        bounds.extend([item.gisPoint.lng, item.gisPoint.lat]);
        count += 1;
      };
      Object.values(gisGroups).forEach((items) => items.forEach(take));
      if (!count) {
        map.easeTo({
          center: [MAP_HOME.lng, MAP_HOME.lat],
          zoom: level === "kota" ? 11.5 : 9.2,
          pitch: map3dOn ? map3dTilt : 0,
          bearing: map3dOn ? map3dRot : 0,
          duration: 850
        });
        return;
      }
      if (count === 1) {
        map.easeTo({
          center: bounds.getCenter(),
          zoom: level === "kota" ? 12 : 10,
          pitch: map3dOn ? map3dTilt : 0,
          bearing: map3dOn ? map3dRot : 0,
          duration: 850
        });
        return;
      }
      map.fitBounds(bounds, {
        padding: { top: 90, right: 90, bottom: 130, left: 72 },
        pitch: map3dOn ? map3dTilt : 0,
        bearing: map3dOn ? map3dRot : 0,
        duration: 900,
        maxZoom: 9.5
      });
    }

    function walkMapCoords(coords, bounds) {
      if (!coords || !coords.length) return;
      if (typeof coords[0] === "number") {
        const lng = Number(coords[0]);
        const lat = Number(coords[1]);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
        bounds.extend([lng, lat]);
        return;
      }
      coords.forEach((item) => walkMapCoords(item, bounds));
    }

    function mapFocusRightPad(drawerPad, newsPad, closedPad) {
      if (window.innerWidth < 900) return 36;
      const drawer = document.getElementById("mapDrawer");
      const news = document.getElementById("newsFeedPanel");
      const sideGap = window.innerWidth > 1100 ? 44 : 0;
      if (drawer && drawer.classList.contains("is-open")) return drawerPad + sideGap;
      if (news && news.classList.contains("is-open")) return newsPad + sideGap;
      const iku = document.getElementById("mapIkuCard");
      if (iku && !iku.classList.contains("is-legend-off") && !iku.classList.contains("is-collapsed") && iku.offsetWidth > 0) {
        return Math.max(closedPad, Math.round(iku.offsetWidth + 86));
      }
      return closedPad;
    }

    function mapFocusLeftPad(closedPad) {
      if (window.innerWidth < 900) return 24;
      const legendWrap = document.getElementById("mapLegendWrap");
      if (legendWrap && !legendWrap.classList.contains("is-folded") && legendWrap.offsetWidth > 0) {
        return Math.round(legendWrap.offsetWidth + 28);
      }
      return closedPad;
    }

    function resolveGeoPoldaName(features, poldaName) {
      if (!poldaName || poldaName === "all") return "all";
      const list = Array.isArray(features) ? features : [];
      const has = (name) => list.some((row) => row.properties && (row.properties.polda || row.properties.name) === name);
      if (has(poldaName)) return poldaName;
      const alias = typeof geoPoldaKey === "function" ? geoPoldaKey(poldaName) : poldaName;
      return has(alias) ? alias : poldaName;
    }

    function resolvePolresGeoFeature(features, poldaName, polresName) {
      if (!Array.isArray(features) || !polresName || polresName === "all") return null;
      const pKey = resolveGeoPoldaName(features, poldaName);
      const scoped = pKey && pKey !== "all"
        ? features.filter((row) => row.properties && row.properties.polda === pKey)
        : features;
      let hit = null;
      if (typeof pickPolresCandidate === "function") {
        hit = pickPolresCandidate(scoped, (row) => (row.properties && row.properties.polres) || "", polresName);
      } else {
        hit = scoped.find((row) => row.properties && row.properties.polres === polresName) || null;
      }
      if (hit || !pKey || pKey === "all") return hit;
      if (pKey === "Banten" && /TANGERANG/i.test(polresName)) {
        const kab = features.find((row) => row.properties && (row.properties.code === "36.03" || /Tangerang,\s*Kab/i.test(row.properties.polres || "")));
        if (kab) return kab;
      }
      return typeof pickPolresCandidate === "function"
        ? pickPolresCandidate(features, (row) => (row.properties && row.properties.polres) || "", polresName)
        : (features.find((row) => row.properties && row.properties.polres === polresName) || null);
    }

    function fitPoldaGeo(name, polresName) {
      const pGeo = buildPolresVoronoiGeo();
      if (polresName && typeof polresName === "string" && polresName !== "all" && pGeo && map && window.maplibregl) {
        const pf = resolvePolresGeoFeature(pGeo.features, name, polresName);
        if (pf && pf.geometry) {
          const pBounds = new window.maplibregl.LngLatBounds();
          walkMapCoords(pf.geometry.coordinates, pBounds);
          if (!pBounds.isEmpty()) {
            const isSplit = typeof isPolresSplitActive === "function" && isPolresSplitActive();
            const rightPad = isSplit ? 32 : mapFocusRightPad(420, 428, 88);
            const leftPad = isSplit ? 48 : mapFocusLeftPad(52);
            map.fitBounds(pBounds, {
              padding: isSplit
                ? { top: 52, right: rightPad, bottom: 58, left: leftPad }
                : { top: 108, right: rightPad, bottom: 196, left: leftPad },
              pitch: map3dOn ? Math.max(40, map3dTilt) : 0,
              bearing: map3dOn ? -12 : 0,
              duration: 950,
              maxZoom: 12.6
            });
            return true;
          }
        }
      }
      if (name === "Jakarta Raya" && pGeo && map && window.maplibregl) {
        const metroFeatures = pGeo.features.filter((row) => row.properties && row.properties.polda === "Jakarta Raya" && row.properties.polres !== "Kepulauan Seribu");
        if (metroFeatures.length) {
          const mBounds = new window.maplibregl.LngLatBounds();
          metroFeatures.forEach((mf) => walkMapCoords(mf.geometry.coordinates, mBounds));
          if (!mBounds.isEmpty()) {
            const isSplit = typeof isPolresSplitActive === "function" && isPolresSplitActive();
            const rightPad = isSplit ? 32 : mapFocusRightPad(420, 428, 88);
            const leftPad = isSplit ? 48 : mapFocusLeftPad(52);
            map.fitBounds(mBounds, {
              padding: isSplit
                ? { top: 52, right: rightPad, bottom: 58, left: leftPad }
                : { top: 108, right: rightPad, bottom: 196, left: leftPad },
              pitch: map3dOn ? Math.max(36, map3dTilt) : 0,
              bearing: map3dOn ? map3dRot : 0,
              duration: 950,
              maxZoom: 10.2
            });
            return true;
          }
        }
      }
      const geo = rawPoldaGeo || (typeof safeGeo !== "undefined" ? safeGeo : null);
      if (!geo || !map || !window.maplibregl) return false;
      const pKey = resolveGeoPoldaName(geo.features, name);
      const feature = geo.features.find((row) => row.properties && row.properties.name === pKey);
      if (!feature || !feature.geometry) return false;
      const bounds = new window.maplibregl.LngLatBounds();
      walkMapCoords(feature.geometry.coordinates, bounds);
      if (bounds.isEmpty()) return false;
      const isSplit = typeof isPolresSplitActive === "function" && isPolresSplitActive();
      const rightPad = isSplit ? 32 : mapFocusRightPad(400, 392, 88);
      const leftPad = isSplit ? 48 : mapFocusLeftPad(52);
      const span = Math.max(bounds.getEast() - bounds.getWest(), bounds.getNorth() - bounds.getSouth());
      const targetMaxZoom = polresName ? 11.4 : (span < 0.8 ? 9.6 : (span < 2.0 ? 8.5 : 7.6));
      map.fitBounds(bounds, {
        padding: isSplit
          ? { top: 52, right: rightPad, bottom: 58, left: leftPad }
          : { top: 96, right: rightPad, bottom: 196, left: leftPad },
        pitch: map3dOn ? Math.max(38, map3dTilt) : 0,
        bearing: map3dOn ? map3dRot : 0,
        duration: 950,
        maxZoom: targetMaxZoom
      });
      return true;
    }

    let mapBorderReady = false;
    let mapStyleLoaded = false;
    let map3dOn = false;
    let map3dTilt = 42;
    let map3dRot = -8;

    function applyMap3d(skipCamera) {
      const host = document.getElementById("viewMap");
      const btn = document.getElementById("map3dToggle");
      if (host) host.classList.toggle("is-3d", map3dOn);
      if (btn) {
        btn.classList.toggle("is-on", map3dOn);
        btn.setAttribute("aria-pressed", map3dOn ? "true" : "false");
      }
      if (!skipCamera && map && typeof map.easeTo === "function") {
        map.easeTo({
          pitch: map3dOn ? map3dTilt : 0,
          bearing: map3dOn ? map3dRot : 0,
          duration: 620
        });
      }
      styleMapBorders();
    }

    function mapBorderLabel(name) {
      if (!name) return "";
      return displayPoldaName(name);
    }

    const MAP_PILLAR_META = {
      aman: {
        label: "Keamanan",
        short: "Risiko Laka",
        dot: "#3b82f6",
        low: "Aman",
        high: "Rawan",
        grad: "linear-gradient(90deg, #10b981, #84cc16, #f59e0b, #e11d48)",
        suppDesc: "Zona Keamanan · 38 Polda",
        radarDesc: "4 fokus tertinggi · Keamanan"
      },
      tertib: {
        label: "Ketertiban",
        short: "Pelanggaran (HRVR)",
        dot: "#10b981",
        low: "Tertib",
        high: "Tinggi",
        grad: "linear-gradient(90deg, #10b981, #f59e0b, #f97316, #e11d48)",
        suppDesc: "Rasio Ketertiban · 38 Polda",
        radarDesc: "4 fokus tertinggi · Ketertiban"
      },
      selamat: {
        label: "Keselamatan",
        short: "Fatalitas (CFR)",
        dot: "#f97316",
        low: "Terkendali",
        high: "Kritis",
        grad: "linear-gradient(90deg, #10b981, #f59e0b, #f97316, #e11d48)",
        suppDesc: "Fatalitas Keselamatan · 38 Polda",
        radarDesc: "4 fokus tertinggi · Keselamatan"
      },
      lancar: {
        label: "Kelancaran",
        short: "Arus Jalan (VCR)",
        dot: "#06b6d4",
        low: "Lancar",
        high: "Padat",
        grad: "linear-gradient(90deg, #10b981, #38bdf8, #f59e0b, #e11d48)",
        suppDesc: "Pelayanan Kelancaran · 38 Polda",
        radarDesc: "4 fokus tertinggi · Kelancaran"
      }
    };

    function selamatCfrFor(name, yearFactor) {
      let base = 12.38;
      if (typeof SAFE_POLDA !== "undefined") {
        const row = SAFE_POLDA.find((item) => item.provinces.includes(name));
        if (row && row.laka) base = (row.md / row.laka) * 100;
      }
      const adj = !yearFactor || yearFactor === 1 ? 1 : (yearFactor > 1.15 ? 1.18 : 1.1);
      return Math.round(base * adj * 100) / 100;
    }

    function mapPillarEval(pillar, name, yearFactor) {
      const p = MAP_PILLAR_META[pillar] ? pillar : "aman";
      if (p === "tertib") {
        const v = tertibRatioFor(name, yearFactor);
        const fill = v <= 55 ? "#10b981" : (v < 70 ? "#f59e0b" : (v < 85 ? "#f97316" : "#e11d48"));
        const status = v <= 40 ? "Baik" : (v >= 70 ? "Tinggi" : "Sedang");
        return { value: v, valText: hudDec(v, 1) + "%", status, fill, isHot: v >= 75 };
      }
      if (p === "selamat") {
        const v = selamatCfrFor(name, yearFactor);
        const fill = v < 10 ? "#10b981" : (v < 15 ? "#f59e0b" : (v < 25 ? "#f97316" : "#e11d48"));
        const status = v < 10 ? "Terkendali" : (v >= 15 ? "Kritis" : "Waspada");
        return { value: v, valText: hudDec(v, 1) + "%", status, fill, isHot: v >= 15 };
      }
      if (p === "lancar") {
        const v = lancarVcrFor(name, yearFactor);
        const los = lancarLos(v);
        const fill = v <= 0.12 ? "#10b981" : (v <= 0.2 ? "#38bdf8" : (v <= 0.27 ? "#f59e0b" : "#e11d48"));
        return { value: v, valText: hudDec(v, 3), status: "LOS " + los.code, fill, isHot: v >= 0.22 };
      }
      const v = amanRiskFor(name, yearFactor);
      const fill = v <= 1.5 ? "#10b981" : (v < 3 ? "#84cc16" : (v < 4.5 ? "#f59e0b" : "#e11d48"));
      const status = v <= 1.5 ? "Aman" : (v >= 4.5 ? "Rawan" : "Sedang");
      return { value: v, valText: hudDec(v, 2), status, fill, isHot: v >= 4.5 };
    }

    function placeMapBorderTip(domEvent, name, polresName) {
      const tip = document.getElementById("mapBorderTip");
      const host = document.getElementById("viewMap");
      if (!tip || !host) return;
      const hud = document.getElementById("mapHud");
      if (hud && hud.classList.contains("is-point-focus")) {
        tip.classList.remove("is-on");
        return;
      }
      if (!name || !domEvent) {
        tip.classList.remove("is-on");
        return;
      }
      const scope = mapHudScope();
      const pillar = MAP_PILLAR_META[hudRankPillar] ? hudRankPillar : "aman";
      const meta = MAP_PILLAR_META[pillar];
      const cur = polresName
        ? polresPillarEval(pillar, name, polresName, scope.yearFactor)
        : mapPillarEval(pillar, name, scope.yearFactor);
      const risk = amanRiskFor(name, scope.yearFactor);
      const hrvr = tertibRatioFor(name, scope.yearFactor);
      const cfr = selamatCfrFor(name, scope.yearFactor);
      const vcr = lancarVcrFor(name, scope.yearFactor);
      const others = [];
      if (pillar !== "aman") others.push("Risiko " + hudDec(risk, 2));
      if (pillar !== "tertib") others.push("HRVR " + hudDec(hrvr, 1) + "%");
      if (pillar !== "selamat") others.push("CFR " + hudDec(cfr, 1) + "%");
      if (pillar !== "lancar") others.push("VCR " + hudDec(vcr, 3));
      const head = polresName
        ? esc(displayPolresName(polresName)) + " <small style=\"font-weight:600;opacity:.75\">· " + esc(mapBorderLabel(name)) + "</small>"
        : esc(mapBorderLabel(name));
      let rankText = "";
      if (polresName && typeof buildPolresVoronoiGeo === "function") {
        const geo = buildPolresVoronoiGeo();
        const ranked = (geo && geo.features ? geo.features : [])
          .filter((feature) => feature.properties && feature.properties.polda === name)
          .map((feature) => ({
            polres: feature.properties.polres,
            value: polresPillarEval(pillar, name, feature.properties.polres, scope.yearFactor).value
          }))
          .sort((a, b) => (b.value || 0) - (a.value || 0));
        const rank = ranked.findIndex((row) => row.polres === polresName);
        if (rank >= 0) rankText = " · Peringkat " + (rank + 1) + "/" + ranked.length;
      }
      tip.innerHTML = "<strong>" + head + "</strong>"
        + "<span>" + esc(meta.label) + ": " + esc(cur.valText) + " (" + esc(cur.status) + ")" + rankText + " · " + esc(others.slice(0, 2).join(" · ")) + "</span>";
      tip.classList.add("is-on");
      const box = host.getBoundingClientRect();
      let left = domEvent.clientX - box.left + 14;
      let top = domEvent.clientY - box.top + 14;
      if (left + tip.offsetWidth > box.width - 8) left = domEvent.clientX - box.left - tip.offsetWidth - 14;
      if (top + tip.offsetHeight > box.height - 8) top = domEvent.clientY - box.top - tip.offsetHeight - 14;
      tip.style.left = Math.max(8, left) + "px";
      tip.style.top = Math.max(8, top) + "px";
    }

    let mapTheme = "dark";

    const MAP_STYLES = {
      light: [
        { elementType: "geometry", stylers: [{ color: "#f3f6fa" }] },
        { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
        { elementType: "labels.text.fill", stylers: [{ color: "#334155" }] },
        { elementType: "labels.text.stroke", stylers: [{ color: "#f8fafc" }, { weight: 3 }] },
        { featureType: "administrative.country", elementType: "geometry.stroke", stylers: [{ color: "#94a3b8" }, { weight: 1.1 }] },
        { featureType: "administrative.province", elementType: "geometry.stroke", stylers: [{ color: "#cbd5e1" }, { weight: 0.7 }] },
        { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#1e293b" }] },
        { featureType: "landscape.natural", elementType: "geometry.fill", stylers: [{ color: "#f1f5f9" }] },
        { featureType: "landscape.man_made", elementType: "geometry.fill", stylers: [{ color: "#e9eff6" }] },
        { featureType: "poi", stylers: [{ visibility: "off" }] },
        { featureType: "transit", stylers: [{ visibility: "off" }] },
        { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
        { featureType: "road.highway", elementType: "geometry.fill", stylers: [{ color: "#e2e8f0" }] },
        { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#cbd5e1" }] },
        { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#64748b" }] },
        { featureType: "water", elementType: "geometry", stylers: [{ color: "#d6e5f3" }] },
        { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#6b89a8" }] },
        { featureType: "water", elementType: "labels.text.stroke", stylers: [{ color: "#d6e5f3" }] }
      ],
      dark: [
        { elementType: "geometry", stylers: [{ color: "#13243f" }] },
        { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
        { elementType: "labels.text.fill", stylers: [{ color: "#cbd5e1" }] },
        { elementType: "labels.text.stroke", stylers: [{ color: "#091529" }, { weight: 3 }] },
        { featureType: "administrative.country", elementType: "geometry.stroke", stylers: [{ color: "#3b5984" }, { weight: 1.1 }] },
        { featureType: "administrative.province", elementType: "geometry.stroke", stylers: [{ color: "#274168" }, { weight: 0.7 }] },
        { featureType: "landscape.natural", elementType: "geometry.fill", stylers: [{ color: "#11223b" }] },
        { featureType: "poi", stylers: [{ visibility: "off" }] },
        { featureType: "transit", stylers: [{ visibility: "off" }] },
        { featureType: "road", elementType: "geometry", stylers: [{ color: "#1b3152" }] },
        { featureType: "road.highway", elementType: "geometry.fill", stylers: [{ color: "#24406b" }] },
        { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#162a48" }] },
        { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#7f9bc0" }] },
        { featureType: "water", elementType: "geometry", stylers: [{ color: "#071426" }] },
        { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#4e6d94" }] },
        { featureType: "water", elementType: "labels.text.stroke", stylers: [{ color: "#071426" }] }
      ]
    };

    function mapPillarHeight(pillar, ev) {
      if (!ev) return 14000;
      let norm = 0.35;
      if (pillar === "tertib") norm = Math.min(1, Math.max(0.1, ev.value / 98));
      else if (pillar === "selamat") norm = Math.min(1, Math.max(0.1, ev.value / 32));
      else if (pillar === "lancar") norm = Math.min(1, Math.max(0.1, ev.value / 0.34));
      else norm = Math.min(1, Math.max(0.1, ev.value / 6.5));
      return Math.round(7500 + norm * 30500);
    }

    function buildPro3dStyle() {
      return {
        version: 8,
        glyphs: "https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf",
        light: {
          anchor: "viewport",
          color: "#ffffff",
          intensity: 0.55,
          position: [1.4, 210, 36]
        },
        sources: {
          "base-light": {
            type: "raster",
            tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"],
            tileSize: 256,
            attribution: "&copy; Esri"
          },
          "base-light-ref": {
            type: "raster",
            tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}"],
            tileSize: 256
          },
          "base-dark": {
            type: "raster",
            tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"],
            tileSize: 256,
            attribution: "&copy; Esri"
          },
          "base-dark-ref": {
            type: "raster",
            tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"],
            tileSize: 256
          },
          "base-sat": {
            type: "raster",
            tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
            tileSize: 256,
            attribution: "&copy; Esri World Imagery"
          },
          "base-sat-labels": {
            type: "raster",
            tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"],
            tileSize: 256
          },
          "base-atlas-trans": {
            type: "raster",
            tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}"],
            tileSize: 256
          },
          "base-atlas-dem": {
            type: "raster-dem",
            tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
            tileSize: 256,
            maxzoom: 15,
            encoding: "terrarium"
          },
          "base-route": {
            type: "raster",
            tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"],
            tileSize: 256,
            attribution: "&copy; Esri"
          },
          "openmaptiles": {
            type: "vector",
            url: "https://tiles.openfreemap.org/planet"
          }
        },
        layers: [
          {
            id: "bg-ocean",
            type: "background",
            paint: { "background-color": mapTheme === "dark" ? "#060d1b" : "#d4e4f4" }
          },
          {
            id: "layer-base-light",
            type: "raster",
            source: "base-light",
            layout: { visibility: mapTheme === "light" ? "visible" : "none" }
          },
          {
            id: "layer-base-light-ref",
            type: "raster",
            source: "base-light-ref",
            layout: { visibility: mapTheme === "light" ? "visible" : "none" }
          },
          {
            id: "layer-base-dark",
            type: "raster",
            source: "base-dark",
            layout: { visibility: mapTheme === "dark" ? "visible" : "none" }
          },
          {
            id: "layer-base-dark-ref",
            type: "raster",
            source: "base-dark-ref",
            layout: { visibility: mapTheme === "dark" || mapTheme === "tactical" ? "visible" : "none" }
          },
          {
            id: "layer-tactical-blueprint-tint",
            type: "background",
            layout: { visibility: mapTheme === "tactical" ? "visible" : "none" },
            paint: {
              "background-color": "#05193d",
              "background-opacity": 0.36
            }
          },
          {
            id: "layer-base-sat",
            type: "raster",
            source: "base-sat",
            layout: { visibility: "none" }
          },
          {
            id: "layer-atlas-night-tint",
            type: "background",
            layout: { visibility: "none" },
            paint: {
              "background-color": "#04162c",
              "background-opacity": 0.22
            }
          },
          {
            id: "layer-atlas-hillshade",
            type: "hillshade",
            source: "base-atlas-dem",
            layout: { visibility: "none" },
            paint: {
              "hillshade-exaggeration": 0.62,
              "hillshade-shadow-color": "#020617",
              "hillshade-highlight-color": "#5eead4",
              "hillshade-accent-color": "#0ea5e9"
            }
          },
          {
            id: "layer-tac-buildings-3d",
            type: "fill-extrusion",
            source: "openmaptiles",
            "source-layer": "building",
            minzoom: 12,
            filter: ["!", ["has", "hide_3d"]],
            layout: { visibility: "none" },
            paint: {
              "fill-extrusion-color": "#0c2348",
              "fill-extrusion-height": ["coalesce", ["get", "render_height"], 12],
              "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
              "fill-extrusion-opacity": 0.66
            }
          },
          {
            id: "layer-tac-vec-glow",
            type: "line",
            source: "openmaptiles",
            "source-layer": "transportation",
            minzoom: 5,
            filter: ["match", ["get", "class"], ["motorway", "trunk", "primary", "secondary"], true, false],
            layout: { visibility: "none", "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": [
                "match", ["get", "class"],
                "motorway", "#22d3ee",
                "trunk", "#f59e0b",
                "primary", "#fb7185",
                "#38bdf8"
              ],
              "line-width": ["interpolate", ["linear"], ["zoom"], 5, 1.8, 9, 4.4, 12, 7.6, 15, 13],
              "line-blur": 5.5,
              "line-opacity": 0.34
            }
          },
          {
            id: "layer-tac-vec-core",
            type: "line",
            source: "openmaptiles",
            "source-layer": "transportation",
            minzoom: 5,
            filter: ["match", ["get", "class"], ["motorway", "trunk", "primary", "secondary", "tertiary"], true, false],
            layout: { visibility: "none", "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": [
                "match", ["get", "class"],
                "motorway", "#67e8f9",
                "trunk", "#fbbf24",
                "primary", ["case", ["==", ["get", "ramp"], 1], "#fb7185", "#38bdf8"],
                "secondary", "#0ea5e9",
                "#1e40af"
              ],
              "line-width": [
                "interpolate", ["linear"], ["zoom"],
                5, ["match", ["get", "class"], "motorway", 0.9, "trunk", 0.7, 0.45],
                10, ["match", ["get", "class"], "motorway", 2.0, "trunk", 1.7, "primary", 1.4, 0.95],
                13, ["match", ["get", "class"], "motorway", 3.2, "trunk", 2.6, "primary", 2.1, "secondary", 1.5, 0.9],
                16, ["match", ["get", "class"], "motorway", 5.2, "trunk", 4.2, "primary", 3.4, "secondary", 2.4, 1.5]
              ],
              "line-opacity": ["match", ["get", "class"], "tertiary", 0.42, 0.9]
            }
          },
          {
            id: "layer-tac-vec-flow",
            type: "line",
            source: "openmaptiles",
            "source-layer": "transportation",
            minzoom: 9,
            filter: ["match", ["get", "class"], ["motorway", "trunk", "primary"], true, false],
            layout: { visibility: "none", "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": "#e0f2fe",
              "line-width": ["interpolate", ["linear"], ["zoom"], 9, 0.85, 13, 1.65, 16, 2.8],
              "line-dasharray": [0.02, 1.2, 1.2, 1.2],
              "line-opacity": 0.48
            }
          },
          {
            id: "layer-atlas-trans",
            type: "raster",
            source: "base-atlas-trans",
            layout: { visibility: "none" },
            paint: {
              "raster-opacity": 0.85
            }
          },
          {
            id: "layer-base-sat-labels",
            type: "raster",
            source: "base-sat-labels",
            layout: { visibility: "none" }
          },
          {
            id: "layer-base-route",
            type: "raster",
            source: "base-route",
            layout: { visibility: "none" }
          }
        ]
      };
    }

    function isDarkMapTheme(mode = mapTheme) {
      return mode === "dark" || mode === "satellite" || mode === "tactical" || mode === "atlas";
    }

    let tacticalFlowRaf = 0;
    let tacticalFlowLastDashTs = 0;
    let tacticalFlowLastRadarTs = 0;
    let tacticalFlowStep = 0;
    let tacticalAuto3d = false;
    const TACTICAL_DASH_SEQ = (() => {
      const seq = [];
      const dash = 1.1;
      const gap = 3.4;
      for (let k = 0; k < 6; k += 1) {
        const g1 = Math.max(0.05, (gap * k) / 6);
        const g2 = Math.max(0.05, gap - g1);
        seq.push([0.02, Number(g1.toFixed(2)), dash, Number(g2.toFixed(2))]);
      }
      for (let k = 1; k < 5; k += 1) {
        const d1 = Number(((dash * k) / 5).toFixed(2));
        const d2 = Math.max(0.05, Number((dash - d1).toFixed(2)));
        seq.push([d1, gap, d2, 0.02]);
      }
      return seq;
    })();

    function stopTacticalFlowLoop() {
      if (tacticalFlowRaf) {
        cancelAnimationFrame(tacticalFlowRaf);
        tacticalFlowRaf = 0;
      }
    }

    function startTacticalFlowLoop() {
      if (tacticalFlowRaf) return;
      const tick = (now) => {
        if (!map || !mapStyleLoaded || (mapTheme !== "tactical" && mapTheme !== "atlas")) {
          tacticalFlowRaf = 0;
          return;
        }
        const host = document.getElementById("viewMap");
        if (!host || host.classList.contains("hidden-section")) {
          tacticalFlowRaf = 0;
          return;
        }
        if (now - tacticalFlowLastDashTs >= 85) {
          tacticalFlowLastDashTs = now;
          tacticalFlowStep = (tacticalFlowStep + 1) % TACTICAL_DASH_SEQ.length;
          if (map.getLayer("arsy-routes-flow") && map.getLayoutProperty("arsy-routes-flow", "visibility") === "visible") {
            try {
              map.setPaintProperty("arsy-routes-flow", "line-dasharray", TACTICAL_DASH_SEQ[tacticalFlowStep]);
            } catch (_) {}
          }
        }
        if (now - tacticalFlowLastRadarTs >= 34) {
          tacticalFlowLastRadarTs = now;
          if (map.getLayer("layer-tac-vec-flow") && map.getLayoutProperty("layer-tac-vec-flow", "visibility") === "visible") {
            const flowWave = 0.28 + 0.42 * (0.5 + 0.5 * Math.sin(now * 0.0046));
            try {
              map.setPaintProperty("layer-tac-vec-flow", "line-opacity", flowWave);
            } catch (_) {}
          }
          if (map.getLayer("arsy-routes-bottleneck")) {
            const pulse = 0.42 + 0.36 * (0.5 + 0.5 * Math.sin(now * 0.0042));
            try {
              map.setPaintProperty("arsy-routes-bottleneck", "line-opacity", pulse);
            } catch (_) {}
          }
          if (map.getLayer("arsy-tactical-radar")) {
            const wave = (now * 0.00075) % 1;
            const radarPx = 15 + wave * 24;
            const alpha = Math.max(0.04, 0.72 * (1 - wave));
            try {
              map.setPaintProperty("arsy-tactical-radar", "circle-radius", radarPx);
              map.setPaintProperty("arsy-tactical-radar", "circle-stroke-opacity", alpha);
            } catch (_) {}
          }
        }
        tacticalFlowRaf = requestAnimationFrame(tick);
      };
      tacticalFlowRaf = requestAnimationFrame(tick);
    }

    function mapThemeToken(mode = mapTheme) {
      if (mode === "tactical") return "live-tactical";
      if (mode === "atlas") return "argos-atlas";
      if (mode === "dark") return "gelap";
      if (mode === "satellite") return "satelit";
      if (mode === "route") return "route-maps";
      return "terang";
    }

    const MAP_THEME_LABELS = {
      light: "Standar Terang",
      dark: "Mode Gelap",
      satellite: "Citra Satelit",
      route: "Rute & Tol",
      tactical: "Taktis Lalu Lintas",
      atlas: "Globe 3D Atlas"
    };

    function setMapThemeDropdownOpen(open) {
      const dd = document.getElementById("mapThemeDropdown");
      const btn = document.getElementById("mapThemeBtn");
      if (!dd) return;
      dd.classList.toggle("is-open", !!open);
      if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    }

    function applyMapTheme(mode) {
      const prevTheme = mapTheme;
      mapTheme = (mode === "dark" || mode === "satellite" || mode === "route" || mode === "tactical" || mode === "atlas") ? mode : "light";
      const darkLike = isDarkMapTheme(mapTheme);
      const token = mapThemeToken(mapTheme);
      document.querySelectorAll("[data-map-theme]").forEach((btn) => {
        const active = btn.getAttribute("data-map-theme") === mapTheme;
        btn.classList.toggle("is-on", active);
        if (btn.getAttribute("role") === "option") btn.setAttribute("aria-selected", active ? "true" : "false");
      });
      const dd = document.getElementById("mapThemeDropdown");
      if (dd) dd.setAttribute("data-active-theme", mapTheme);
      const ddLbl = document.getElementById("mapThemeBtnLabel");
      if (ddLbl) ddLbl.textContent = MAP_THEME_LABELS[mapTheme] || "Mode Gelap";
      setMapThemeDropdownOpen(false);
      const host = document.getElementById("viewMap");
      if (host) {
        host.classList.toggle("is-dark", darkLike);
        host.classList.toggle("is-tactical", mapTheme === "tactical");
        host.classList.toggle("is-atlas", mapTheme === "atlas");
        host.setAttribute("data-map-mode", token);
      }
      document.documentElement.setAttribute("data-map-mode", token);
      if (!map || !mapStyleLoaded) return;
      const setVis = (id, on) => {
        if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", on ? "visible" : "none");
      };
      const usesDarkTiles = mapTheme === "dark" || mapTheme === "tactical";
      const isTac = mapTheme === "tactical";
      const isAtlas = mapTheme === "atlas";
      setVis("layer-base-light", mapTheme === "light");
      setVis("layer-base-light-ref", mapTheme === "light");
      setVis("layer-base-dark", usesDarkTiles);
      setVis("layer-base-dark-ref", usesDarkTiles);
      setVis("layer-tactical-blueprint-tint", isTac);
      setVis("layer-base-sat", mapTheme === "satellite" || isAtlas);
      setVis("layer-atlas-night-tint", isAtlas);
      setVis("layer-atlas-hillshade", isAtlas && ((document.getElementById("mapPolda") || {}).value || "all") !== "all");
      setVis("layer-tac-buildings-3d", isTac || isAtlas);
      setVis("layer-tac-vec-glow", isTac || isAtlas);
      setVis("layer-tac-vec-core", isTac || isAtlas);
      setVis("layer-tac-vec-flow", isTac);
      if (map.getLayer("layer-tac-buildings-3d")) {
        map.setPaintProperty("layer-tac-buildings-3d", "fill-extrusion-color", isAtlas ? "#0c2d48" : "#0b2245");
        map.setPaintProperty("layer-tac-buildings-3d", "fill-extrusion-opacity", isAtlas ? 0.62 : 0.72);
      }
      if (map.getLayer("layer-tac-vec-glow")) {
        map.setPaintProperty("layer-tac-vec-glow", "line-opacity", isAtlas ? 0.24 : 0.34);
      }
      if (map.getLayer("layer-tac-vec-core")) {
        map.setPaintProperty("layer-tac-vec-core", "line-opacity", isAtlas
          ? ["match", ["get", "class"], "tertiary", 0.28, 0.72]
          : ["match", ["get", "class"], "tertiary", 0.42, 0.9]);
      }
      setVis("layer-atlas-trans", false);
      setVis("layer-base-sat-labels", mapTheme === "satellite" || (isAtlas && ((document.getElementById("mapPolda") || {}).value || "all") === "all"));
      setVis("layer-base-route", mapTheme === "route");
      if (map.getLayer("layer-base-sat")) {
        const atlasNational = isAtlas && (((document.getElementById("mapPolda") || {}).value || "all") === "all");
        map.setPaintProperty("layer-base-sat", "raster-contrast", atlasNational ? 0.34 : (isAtlas ? 0.24 : 0));
        map.setPaintProperty("layer-base-sat", "raster-saturation", atlasNational ? -0.28 : (isAtlas ? -0.36 : 0));
        map.setPaintProperty("layer-base-sat", "raster-brightness-min", isAtlas ? 0.02 : 0);
        map.setPaintProperty("layer-base-sat", "raster-brightness-max", atlasNational ? 0.62 : (isAtlas ? 0.72 : 1));
      }
      if (map.getLayer("layer-base-dark")) {
        map.setPaintProperty("layer-base-dark", "raster-brightness-min", isTac ? 0.02 : 0);
        map.setPaintProperty("layer-base-dark", "raster-brightness-max", isTac ? 0.56 : 1);
        map.setPaintProperty("layer-base-dark", "raster-contrast", isTac ? 0.58 : 0);
        map.setPaintProperty("layer-base-dark", "raster-saturation", isTac ? -0.35 : 0);
        map.setPaintProperty("layer-base-dark", "raster-opacity", isTac ? 0.94 : 1);
      }
      if (map.getLayer("layer-base-dark-ref")) {
        map.setPaintProperty("layer-base-dark-ref", "raster-contrast", isTac ? 0.48 : 0);
        map.setPaintProperty("layer-base-dark-ref", "raster-opacity", isTac ? 0.84 : 1);
      }
      if (map.getLayer("bg-ocean")) {
        const bgCol = isAtlas
          ? "#02060c"
          : (isTac ? "#030917" : (mapTheme === "dark" ? "#060d1b" : (mapTheme === "satellite" ? "#071326" : (mapTheme === "route" ? "#cfe6f8" : "#d4e4f4"))));
        map.setPaintProperty("bg-ocean", "background-color", bgCol);
      }
      syncAtlasCameraAndTerrain(true);
      if (typeof map.setLight === "function") {
        try {
          map.setLight({
            anchor: "viewport",
            color: isTac ? "#7dd3fc" : (isAtlas ? "#e0f2fe" : (mapTheme === "dark" ? "#bae6fd" : "#ffffff")),
            intensity: isTac ? 0.78 : (isAtlas ? 0.86 : (mapTheme === "dark" ? 0.68 : 0.52)),
            position: [1.4, 210, 36]
          });
        } catch (_) {}
      }
      if (typeof map.setSky === "function") {
        try {
          map.setSky({
            "sky-color": isAtlas ? "#02060d" : (isTac ? "#040d21" : (darkLike ? "#07152e" : "#93c5fd")),
            "sky-horizon-blend": isAtlas ? 0.28 : 0.45,
            "horizon-color": isAtlas ? "#0891b2" : (isTac ? "#0e2b5c" : (darkLike ? "#163561" : "#e2eef9")),
            "horizon-fog-blend": isAtlas ? 0.42 : 0.55,
            "fog-color": isAtlas ? "#04162d" : (isTac ? "#061530" : (darkLike ? "#0a1933" : "#dce8f4")),
            "atmosphere-blend": isAtlas ? 0.88 : (isTac ? 0.65 : 0.5)
          });
        } catch (_) {}
      }
      const wantsAuto3d = isTac || isAtlas;
      const hadAuto3d = prevTheme === "tactical" || prevTheme === "atlas";
      const selPoldaVal = (document.getElementById("mapPolda") || {}).value || "all";
      if (wantsAuto3d) {
        const targetPitch = (isAtlas && selPoldaVal === "all") ? 18 : map3dTilt;
        if (!map3dOn) {
          tacticalAuto3d = true;
          map3dOn = true;
          applyMap3d(true);
        }
        if (isAtlas && prevTheme !== "atlas" && selPoldaVal === "all") {
          fitIndonesiaHome(true);
        } else if (typeof map.easeTo === "function") {
          map.easeTo({ pitch: targetPitch, bearing: isAtlas && selPoldaVal === "all" ? -5 : map3dRot, duration: 700, essential: true });
        }
      } else if (hadAuto3d && tacticalAuto3d) {
        tacticalAuto3d = false;
        map3dOn = false;
        applyMap3d();
        if (prevTheme === "atlas" && selPoldaVal === "all") {
          fitIndonesiaHome(true);
        }
      }
      styleMapBorders();
      if (prevTheme !== mapTheme && (prevTheme === "tactical" || mapTheme === "tactical") && gisInfoWin) {
        closePoint();
      }
      if (typeof applyGisScope === "function") applyGisScope();
      if (typeof paintAtlasConstellation === "function") paintAtlasConstellation();
      if (typeof updateAtlasTelemetryHud === "function") updateAtlasTelemetryHud();
      if (mapTheme === "tactical" || mapTheme === "atlas") startTacticalFlowLoop();
      else stopTacticalFlowLoop();
    }

    function syncAtlasOrbitalState() {
      const host = document.getElementById("viewMap");
      if (!host) return;
      const isAtlas = mapTheme === "atlas";
      const isTac = mapTheme === "tactical";
      const selPoldaVal = (document.getElementById("mapPolda") || {}).value || "all";
      const z = map && typeof map.getZoom === "function" ? map.getZoom() : 4;
      const globeVisible = isAtlas && selPoldaVal === "all" && z < 4.85;
      host.classList.toggle("is-atlas-globe", globeVisible);
    }

    function syncAtlasCameraAndTerrain(skipCamera) {
      if (!map || !mapStyleLoaded) return;
      const isAtlas = mapTheme === "atlas";
      const isTac = mapTheme === "tactical";
      const selPoldaVal = (document.getElementById("mapPolda") || {}).value || "all";
      const national = selPoldaVal === "all";
      const showDetailLayers = isAtlas && !national;
      if (map.getLayer("layer-atlas-hillshade")) {
        map.setLayoutProperty("layer-atlas-hillshade", "visibility", showDetailLayers ? "visible" : "none");
      }
      if (map.getLayer("layer-atlas-trans")) {
        map.setLayoutProperty("layer-atlas-trans", "visibility", "none");
      }
      if (map.getLayer("layer-base-sat-labels")) {
        const showLabels = mapTheme === "satellite" || (isAtlas && national);
        map.setLayoutProperty("layer-base-sat-labels", "visibility", showLabels ? "visible" : "none");
      }
      if (map.getLayer("layer-base-sat")) {
        const nightSat = isAtlas && national;
        map.setPaintProperty("layer-base-sat", "raster-contrast", nightSat ? 0.34 : (isAtlas ? 0.24 : 0));
        map.setPaintProperty("layer-base-sat", "raster-saturation", nightSat ? -0.28 : (isAtlas ? -0.36 : 0));
        map.setPaintProperty("layer-base-sat", "raster-brightness-max", nightSat ? 0.62 : (isAtlas ? 0.72 : 1));
      }
      const wantProj = isAtlas && national ? "globe" : "mercator";
      if (typeof map.setProjection === "function") {
        try {
          const curProj = map.getProjection && map.getProjection();
          if (!curProj || curProj.type !== wantProj) {
            map.setProjection({ type: wantProj });
          }
        } catch (_) {}
      }
      if (typeof map.setTerrain === "function") {
        try {
          const hadTerrain = !!map.getTerrain();
          const wantTerrain = !!(isAtlas && !national && map.getSource("base-atlas-dem"));
          if (wantTerrain) {
            map.setTerrain({ source: "base-atlas-dem", exaggeration: 2.0 });
          } else {
            map.setTerrain(null);
          }
          if (hadTerrain !== wantTerrain) {
            setTimeout(() => {
              if (!map || !mapStyleLoaded) return;
              if (mapTheme === "tactical" && typeof paintTacticalNetwork === "function") paintTacticalNetwork();
              if (mapTheme === "atlas" && typeof paintAtlasConstellation === "function") paintAtlasConstellation();
              if (typeof map.triggerRepaint === "function") map.triggerRepaint();
            }, 160);
          }
        } catch (_) {}
      }
      if (typeof map.setSky === "function") {
        try {
          const atlasNational = isAtlas && national;
          map.setSky({
            "sky-color": isAtlas ? "#02060d" : (isTac ? "#040d21" : (isDarkMapTheme() ? "#07152e" : "#93c5fd")),
            "sky-horizon-blend": atlasNational ? 0.28 : 0.48,
            "horizon-color": atlasNational ? "#0891b2" : (isAtlas ? "#0b2447" : (isTac ? "#0e2b5c" : (isDarkMapTheme() ? "#163561" : "#e2eef9"))),
            "horizon-fog-blend": atlasNational ? 0.42 : (isAtlas ? 0.14 : 0.55),
            "fog-color": atlasNational ? "#04162d" : (isAtlas ? "#020714" : (isTac ? "#061530" : (isDarkMapTheme() ? "#0a1933" : "#dce8f4"))),
            "atmosphere-blend": atlasNational ? 0.88 : (isAtlas ? 0.24 : (isTac ? 0.65 : 0.5))
          });
        } catch (_) {}
      }
      syncAtlasOrbitalState();
      if (!skipCamera && isAtlas && typeof map.easeTo === "function") {
        map.easeTo({
          pitch: national ? 18 : 46,
          bearing: national ? -5 : map3dRot,
          duration: 650,
          essential: true
        });
      }
    }

    function legendColorStops(pillar, polresView) {
      if (pillar === "tertib") {
        return polresView
          ? [["#10b981", "Aman", "≤ 55"], ["#84cc16", "Waspada", "55 – 70"], ["#f59e0b", "Siaga", "70 – 85"], ["#e11d48", "Rawan", "> 85"]]
          : [["#10b981", "Baik", "≤ 55"], ["#f59e0b", "Sedang", "55 – 70"], ["#f97316", "Tinggi", "70 – 85"], ["#e11d48", "Tinggi", "≥ 85"]];
      }
      if (pillar === "selamat") {
        return polresView
          ? [["#10b981", "Aman", "< 10"], ["#84cc16", "Waspada", "10 – 15"], ["#f59e0b", "Siaga", "15 – 24"], ["#e11d48", "Rawan", "≥ 24"]]
          : [["#10b981", "Terkendali", "< 10"], ["#f59e0b", "Waspada", "10 – 15"], ["#f97316", "Kritis", "15 – 25"], ["#e11d48", "Kritis", "≥ 25"]];
      }
      if (pillar === "lancar") {
        return polresView
          ? [["#10b981", "Aman", "≤ 0,120"], ["#84cc16", "Waspada", "0,120 – 0,200"], ["#f59e0b", "Siaga", "0,200 – 0,270"], ["#e11d48", "Rawan", "> 0,270"]]
          : [["#10b981", "Lancar", "≤ 0,120"], ["#38bdf8", "Sedang", "0,120 – 0,200"], ["#f59e0b", "Padat", "0,200 – 0,270"], ["#e11d48", "Padat", "> 0,270"]];
      }
      return polresView
        ? [["#10b981", "Aman", "≤ 1,80"], ["#84cc16", "Waspada", "1,80 – 3,40"], ["#f59e0b", "Siaga", "3,40 – 5,00"], ["#e11d48", "Rawan", "≥ 5,00"]]
        : [["#10b981", "Aman", "≤ 1,50"], ["#84cc16", "Sedang", "1,50 – 3,00"], ["#f59e0b", "Sedang", "3,00 – 4,50"], ["#e11d48", "Rawan", "≥ 4,50"]];
    }

    function syncMapLegendUi() {
      const pillar = MAP_PILLAR_META[hudRankPillar] ? hudRankPillar : "aman";
      const meta = MAP_PILLAR_META[pillar];
      const setText = (id, text) => {
        const node = document.getElementById(id);
        if (node) node.textContent = text;
      };
      setText("mapLegendLabel", meta.label);
      setText("mapLegendLow", meta.low);
      setText("mapLegendHigh", meta.high);
      const curPolda = (document.getElementById("mapPolda") || {}).value || "all";
      const curPolres = (document.getElementById("mapPolres") || {}).value || "all";
      const suppBadge = document.querySelector(".supp-choro-wrap .supp-badge");
      if (curPolres !== "all") {
        setText("suppChoroDesc", "Zona " + meta.label + " · " + shortPolresName(curPolres));
        if (suppBadge) suppBadge.textContent = "1";
      } else if (curPolda !== "all") {
        const pCount = typeof polresNamesFor === "function" ? polresNamesFor(curPolda).length : 0;
        setText("suppChoroDesc", "Zona " + meta.label + " · " + (pCount ? pCount + " Polres" : mapBorderLabel(curPolda)));
        if (suppBadge) suppBadge.textContent = String(pCount || 1);
      } else {
        setText("suppChoroDesc", meta.suppDesc);
        if (suppBadge) suppBadge.textContent = "38";
      }
      setText("suppRadarDesc", meta.radarDesc);
      const choroBox = document.getElementById("suppChoropleth");
      setText("summaryVizState", !choroBox || choroBox.checked ? meta.label : "Nonaktif");
      const dot = document.getElementById("mapLegendDot");
      if (dot) dot.style.background = meta.dot;
      const bar = document.getElementById("mapLegendBar");
      if (bar) bar.style.background = meta.grad;
      const choroDot = document.getElementById("suppChoroDot");
      if (choroDot) choroDot.style.background = meta.dot;

      document.querySelectorAll("[data-hud-pillar]").forEach((btn) => {
        const on = btn.getAttribute("data-hud-pillar") === pillar;
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-selected", on ? "true" : "false");
      });
      document.querySelectorAll("[data-choro-pillar]").forEach((btn) => {
        const on = btn.getAttribute("data-choro-pillar") === pillar;
        btn.classList.toggle("is-on", on);
        if (btn.hasAttribute("aria-checked")) btn.setAttribute("aria-checked", on ? "true" : "false");
      });
      document.querySelectorAll("[data-kpi-pillar]").forEach((card) => {
        card.classList.toggle("is-map-active", card.getAttribute("data-kpi-pillar") === pillar);
      });
      const banner = document.getElementById("mapActivePillarBanner");
      if (banner) {
        const subMap = {
          aman: "Risiko Laka",
          tertib: "Pelanggaran (HRVR)",
          selamat: "Fatalitas (CFR)",
          lancar: "Arus Jalan (VCR)"
        };
        const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
        const selPolres = (document.getElementById("mapPolres") || {}).value || "all";
        const scopeLabel = selPolda === "all"
          ? "Nasional · Per Polda"
          : (selPolres === "all" ? mapBorderLabel(selPolda) + " · Per Polres" : shortPolresName(selPolres));
        banner.style.setProperty("--pillar-color", meta.dot);
        banner.style.setProperty("--pillar-glow", meta.dot + "88");
        setText("mapPillarName", meta.label);
        setText("mapPillarSub", subMap[pillar] || meta.label);
        setText("mapPillarScope", scopeLabel);
        banner.classList.remove("is-flash");
        void banner.offsetWidth;
        banner.classList.add("is-flash");
      }
      syncSlidingPill(document.querySelector(".drawer-rank-pills"));
      const scale = document.getElementById("mapLegendScale");
      if (scale) {
        const stops = legendColorStops(pillar, curPolda !== "all");
        scale.innerHTML = stops.map((row) => "<li><i style=\"background:" + row[0] + "\"></i><b>" + esc(row[1]) + "</b><span>" + esc(row[2]) + "</span></li>").join("");
      }
    }

    function closeLegendMenu() {
      const wrap = document.getElementById("mapLegendWrap");
      const btn = document.getElementById("mapLegendBtn");
      const menu = document.getElementById("mapLegendMenu");
      if (wrap) wrap.classList.remove("is-open");
      if (btn) btn.setAttribute("aria-expanded", "false");
      if (menu) menu.setAttribute("aria-hidden", "true");
    }

    function setMapPillar(pillar, autoEnableChoro) {
      hudRankPillar = MAP_PILLAR_META[pillar] ? pillar : "aman";
      if (autoEnableChoro) {
        const choroBox = document.getElementById("suppChoropleth");
        if (choroBox && !choroBox.checked) choroBox.checked = true;
      }
      syncMapLegendUi();
      styleMapBorders();
      if (typeof safeGeo !== "undefined" && safeGeo) paintRadarHotspots(safeGeo);
      paintMapHud();
      applyGisScope();
      if (typeof refreshKinerjaPanelForPillar === "function") refreshKinerjaPanelForPillar();
    }

    let rawPoldaGeo = null;
    let rawPolresGeo = null;
    let hoveredMapPolres = "";

    function polresHash(str) {
      let h = 2166136261;
      for (let i = 0; i < str.length; i += 1) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return Math.abs(h);
    }

    function polresPillarEval(pillar, poldaName, polresName, yearFactor) {
      const p = MAP_PILLAR_META[pillar] ? pillar : "aman";
      const h = polresHash(poldaName + "|" + polresName + "|" + p);
      // Deterministic demo spread across all 4 risk tiers (Aman / Waspada / Siaga / Rawan) until real DB metrics are connected
      const tier = h % 4;
      const jitter = ((h >> 3) % 100) / 100; // 0.00 .. 0.99
      const yf = !yearFactor || yearFactor === 1 ? 1 : (yearFactor > 1.15 ? 1.14 : 1.07);
      if (p === "tertib") {
        const ranges = [[26, 51], [56, 68], [71, 83], [86, 97]];
        const r = ranges[tier];
        const v = Math.min(98.5, Math.round((r[0] + (r[1] - r[0]) * jitter) * yf * 10) / 10);
        const fill = v <= 55 ? "#10b981" : (v < 70 ? "#84cc16" : (v < 85 ? "#f59e0b" : "#e11d48"));
        const status = v <= 55 ? "Aman" : (v < 70 ? "Waspada" : (v < 85 ? "Siaga" : "Rawan"));
        return { value: v, valText: hudDec(v, 1) + "%", status, fill, isHot: v >= 78 };
      }
      if (p === "selamat") {
        const ranges = [[4.2, 9.2], [10.4, 14.5], [15.8, 22.8], [24.8, 36.5]];
        const r = ranges[tier];
        const v = Math.min(42, Math.round((r[0] + (r[1] - r[0]) * jitter) * yf * 10) / 10);
        const fill = v < 10 ? "#10b981" : (v < 15 ? "#84cc16" : (v < 24 ? "#f59e0b" : "#e11d48"));
        const status = v < 10 ? "Aman" : (v < 15 ? "Waspada" : (v < 24 ? "Siaga" : "Rawan"));
        return { value: v, valText: hudDec(v, 1) + "%", status, fill, isHot: v >= 20 };
      }
      if (p === "lancar") {
        const ranges = [[0.06, 0.115], [0.13, 0.195], [0.21, 0.265], [0.285, 0.42]];
        const r = ranges[tier];
        const v = Math.min(0.48, Math.round((r[0] + (r[1] - r[0]) * jitter) * yf * 1000) / 1000);
        const los = lancarLos(v);
        const fill = v <= 0.12 ? "#10b981" : (v <= 0.2 ? "#84cc16" : (v <= 0.27 ? "#f59e0b" : "#e11d48"));
        return { value: v, valText: hudDec(v, 3), status: "LOS " + los.code, fill, isHot: v >= 0.24 };
      }
      const ranges = [[0.85, 1.65], [1.95, 3.25], [3.55, 4.85], [5.2, 7.65]];
      const r = ranges[tier];
      const v = Math.min(9.5, Math.round((r[0] + (r[1] - r[0]) * jitter) * yf * 100) / 100);
      const fill = v <= 1.8 ? "#10b981" : (v < 3.4 ? "#84cc16" : (v < 5.0 ? "#f59e0b" : "#e11d48"));
      const status = v <= 1.8 ? "Aman" : (v < 3.4 ? "Waspada" : (v < 5.0 ? "Siaga" : "Rawan"));
      return { value: v, valText: hudDec(v, 2), status, fill, isHot: v >= 5.0 };
    }

    function ringAreaAbs(ring) {
      let a = 0;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        a += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]);
      }
      return Math.abs(a) * 0.5;
    }

    function pointInRing(pt, ring) {
      let inside = false;
      const x = pt[0], y = pt[1];
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const xi = ring[i][0], yi = ring[i][1];
        const xj = ring[j][0], yj = ring[j][1];
        const hit = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-12) + xi);
        if (hit) inside = !inside;
      }
      return inside;
    }

    function clipRingHalfPlane(ring, mx, my, dx, dy) {
      const out = [];
      const n = ring.length;
      if (n < 3) return out;
      const evalSide = (p) => (p[0] - mx) * dx + (p[1] - my) * dy;
      for (let i = 0; i < n; i += 1) {
        const a = ring[i];
        const b = ring[(i + 1) % n];
        const da = evalSide(a);
        const db = evalSide(b);
        const inA = da <= 0;
        const inB = db <= 0;
        if (inA && inB) {
          out.push(b);
        } else if (inA && !inB) {
          const t = da / ((da - db) || 1e-12);
          out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
        } else if (!inA && inB) {
          const t = da / ((da - db) || 1e-12);
          out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
          out.push(b);
        }
      }
      return out;
    }

    const POLRES_COORDS = {
      // Polda Metro Jaya / DKI Jakarta + Bodetabek
      "Jakarta Pusat": [106.8272, -6.1754], "Jakarta Utara": [106.8827, -6.1384], "Jakarta Barat": [106.7588, -6.1683],
      "Jakarta Selatan": [106.8106, -6.2615], "Jakarta Timur": [106.9004, -6.2250], "Kepulauan Seribu": [106.5800, -5.8000],
      "Depok": [106.8224, -6.4025], "Tangerang": [106.6300, -6.1783], "Tangerang Selatan": [106.7180, -6.2889], "Bekasi": [106.9924, -6.2383],
      // Aceh
      "Banda Aceh": [95.3238, 5.5483], "Langsa": [97.9683, 4.4683], "Lhokseumawe": [97.1436, 5.1801], "Sabang": [95.3214, 5.8942], "Subulussalam": [98.0056, 2.6419],
      // Sumatera Utara
      "Medan": [98.6722, 3.5952], "Binjai": [98.4854, 3.6001], "Pematangsiantar": [99.0682, 2.9595], "Sibolga": [98.7792, 1.7427], "Tanjungbalai": [99.8006, 2.9667], "Tebing Tinggi": [99.1625, 3.3285],
      // Sumatera Barat
      "Padang": [100.4172, -0.9471], "Bukittinggi": [100.3693, -0.3056], "Padang Panjang": [100.4065, -0.4663], "Pariaman": [100.1200, -0.6267], "Payakumbuh": [100.6333, -0.2289], "Solok": [100.6571, -0.7972],
      // Riau & Kepri
      "Pekanbaru": [101.4478, 0.5071], "Dumai": [101.4475, 1.6671], "Batam": [104.0305, 1.0456], "Tanjungpinang": [104.4583, 0.9186],
      // Jambi, Bengkulu, Sumsel, Babel, Lampung
      "Jambi": [103.6131, -1.6101], "Sungai Penuh": [101.3917, -2.0631], "Bengkulu": [102.2608, -3.7928],
      "Palembang": [104.7754, -2.9761], "Lubuklinggau": [102.8617, -3.2967], "Pagar Alam": [103.2492, -4.0209], "Prabumulih": [104.2306, -3.4328],
      "Pangkalpinang": [106.1167, -2.1316], "Bandar Lampung": [105.2667, -5.4292], "Metro": [105.3067, -5.1131],
      // Banten & Jawa Barat
      "Serang": [106.1503, -6.1200], "Cilegon": [106.0558, -6.0182],
      "Bandung": [107.6191, -6.9175], "Cimahi": [107.5420, -6.8720], "Bogor": [106.8060, -6.5971],
      "Cirebon": [108.5523, -6.7320], "Sukabumi": [106.9300, -6.9277], "Tasikmalaya": [108.2208, -7.3274], "Banjar": [108.5333, -7.3667],
      // Jawa Tengah & DIY
      "Semarang": [110.4167, -6.9667], "Surakarta": [110.8243, -7.5755], "Magelang": [110.2177, -7.4797],
      "Pekalongan": [109.6753, -6.8888], "Salatiga": [110.5084, -7.3305], "Tegal": [109.1256, -6.8797], "Yogyakarta": [110.3695, -7.7956],
      // Jawa Timur
      "Surabaya": [112.7521, -7.2575], "Malang": [112.6326, -7.9666], "Batu": [112.5239, -7.8671], "Blitar": [112.1609, -8.0955],
      "Kediri": [112.0160, -7.8480], "Madiun": [111.5239, -7.6298], "Mojokerto": [112.4338, -7.4664], "Pasuruan": [112.9075, -7.6453], "Probolinggo": [113.2159, -7.7543],
      // Bali, NTB, NTT
      "Denpasar": [115.2126, -8.6705], "Mataram": [116.1165, -8.5833], "Bima": [118.7267, -8.4606], "Kupang": [123.6070, -10.1772],
      // Kalimantan
      "Pontianak": [109.3425, -0.0263], "Singkawang": [108.9872, 0.9093], "Palangka Raya": [113.9213, -2.2161],
      "Banjarmasin": [114.5901, -3.3186], "Banjarbaru": [114.8315, -3.4422],
      "Balikpapan": [116.8529, -1.2379], "Samarinda": [117.1536, -0.5022], "Bontang": [117.4969, 0.1333],
      "Tarakan": [117.6333, 3.3000], "Tanjung Selor": [117.3667, 2.8375],
      // Sulawesi
      "Manado": [124.8421, 1.4748], "Bitung": [125.1895, 1.4451], "Tomohon": [124.8390, 1.3259], "Kotamobagu": [124.3117, 0.7333],
      "Gorontalo": [123.0595, 0.5435], "Palu": [119.8707, -0.8917], "Mamuju": [118.8973, -2.6748],
      "Makassar": [119.4327, -5.1477], "Parepare": [119.6256, -4.0135], "Palopo": [120.1969, -2.9925],
      "Kendari": [122.5151, -3.9985], "Baubau": [122.6064, -5.4633],
      // Maluku & Papua
      "Ambon": [128.1814, -3.6954], "Tual": [132.7500, -5.6333], "Ternate": [127.3845, 0.7893], "Tidore Kepulauan": [127.4000, 0.6833],
      "Jayapura": [140.7181, -2.5916], "Manokwari": [134.0620, -0.8615], "Sorong": [131.2610, -0.8762],
      "Nabire": [135.4950, -3.3667], "Wamena": [138.9436, -4.0981], "Merauke": [140.4018, -8.4932]
    };

    let rawPolresCacheKey = "";
    let realPolresGeoMap = null;
    let realPolresGeoNorm = {};
    let realPolresLoading = false;

    function indexRealPolresGeo(dict) {
      realPolresGeoMap = dict || {};
      const norm = {};
      Object.keys(realPolresGeoMap).forEach((name) => {
        const key = normalizePolresKey(name);
        if (key && !norm[key]) norm[key] = realPolresGeoMap[name];
      });
      realPolresGeoNorm = norm;
    }

    function lookupRealPolresGeom(name) {
      if (!name) return null;
      if (realPolresGeoMap && realPolresGeoMap[name]) return realPolresGeoMap[name];
      const key = normalizePolresKey(name);
      if (!key) return null;
      if (realPolresGeoNorm[key]) return realPolresGeoNorm[key];
      const stripped = key.replace(/^(KAB\.|KOTA)\s+/, "");
      if (stripped !== key && realPolresGeoNorm[stripped]) return realPolresGeoNorm[stripped];
      return null;
    }

    let officialPolresGeo = null;
    let officialPolresLoading = false;

    function loadOfficialWilayahGeo() {
      if (officialPolresGeo || officialPolresLoading) return;
      officialPolresLoading = true;
      fetch("img/wilayah/polres.geojson")
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => {
          officialPolresLoading = false;
          if (!data || !Array.isArray(data.features)) return;
          officialPolresGeo = data;
          rawPolresCacheKey = "";
          rawPolresGeo = null;
          polresCentroidIndex = null;
          if (map && mapStyleLoaded && mapBorderReady) {
            styleMapBorders();
            const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
            const selPolres = (document.getElementById("mapPolres") || {}).value || "all";
            if (selPolda !== "all") fitPoldaGeo(selPolda, selPolres !== "all" ? selPolres : "");
          }
          if (typeof syncGisFromLive === "function") syncGisFromLive(true);
        })
        .catch(() => { officialPolresLoading = false; });
    }

    function buildPolresVoronoiGeo() {
      loadOfficialWilayahGeo();
      const count = officialPolresGeo && officialPolresGeo.features ? officialPolresGeo.features.length : 0;
      const cacheKey = "official:" + count + ":" + liveWilayahStamp();
      if (rawPolresGeo && rawPolresCacheKey === cacheKey) return rawPolresGeo;
      const labels = {};
      if (typeof livePoldaList === "function") {
        livePoldaList().forEach((polda) => {
          (polda.polres || []).forEach((row) => {
            if (row && row.id) labels[polda.key + "|" + row.id] = row.label || row.name;
          });
        });
      }
      const features = count ? officialPolresGeo.features.map((feature) => {
        const props = feature.properties || {};
        const live = labels[props.polda + "|" + props.polresId];
        return {
          type: "Feature",
          properties: {
            polda: props.polda,
            polres: live || props.polres,
            polresId: props.polresId,
            code: props.code || ""
          },
          geometry: feature.geometry
        };
      }) : [];
      rawPolresGeo = { type: "FeatureCollection", features };
      rawPolresCacheKey = cacheKey;
      return rawPolresGeo;
    }



    function ringSignedArea(ring) {
      let s = 0;
      for (let i = 0; i < ring.length - 1; i += 1) {
        s += (ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1]);
      }
      return s * 0.5;
    }

    function ringCentroidLngLat(ring) {
      if (!Array.isArray(ring) || ring.length < 3) return null;
      let a = 0;
      let cx = 0;
      let cy = 0;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const cross = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
        a += cross;
        cx += (ring[j][0] + ring[i][0]) * cross;
        cy += (ring[j][1] + ring[i][1]) * cross;
      }
      if (Math.abs(a) < 1e-12) return [ring[0][0], ring[0][1]];
      return [cx / (3 * a), cy / (3 * a)];
    }

    function geometryCentroidLngLat(geom) {
      if (!geom) return null;
      const rings = [];
      if (geom.type === "Polygon") rings.push(geom.coordinates[0]);
      else if (geom.type === "MultiPolygon") {
        geom.coordinates.forEach((poly) => { if (poly && poly[0]) rings.push(poly[0]); });
      }
      let best = null;
      let bestAbs = -1;
      rings.forEach((ring) => {
        const area = Math.abs(ringSignedArea(ring));
        if (area > bestAbs) {
          bestAbs = area;
          best = ringCentroidLngLat(ring);
        }
      });
      return best;
    }

    function normalizePolresKey(name) {
      return String(name || "")
        .toUpperCase()
        .replace(/^(.*?),\s*KAB\.?$/i, "KAB. $1")
        .replace(/^(POLRESTABES|POLRESTA|POLRES)\s+/, "")
        .replace(/^(METROPOLITAN|METRO)\s+/, "")
        .replace(/^(KOTA ADM\.?|KOTA ADMINISTRASI|KOTA)\s+/, "")
        .replace(/^KABUPATEN\s+/, "KAB. ")
        .replace(/\s+/g, " ")
        .trim();
    }

    function liveWilayahStamp() {
      if (typeof livePoldaList !== "function") return 0;
      return livePoldaList().reduce((sum, row) => sum + 1 + ((row.polres && row.polres.length) || 0), 0);
    }

    function refreshPolresPolygons() {
      rawPolresCacheKey = "";
      rawPolresGeo = null;
      polresCentroidIndex = null;
      if (map && mapStyleLoaded && mapBorderReady) styleMapBorders();
    }

    function mapPoldaFromKompulir(polda) {
      let key = String(polda || "").toUpperCase().replace(/\s+/g, " ").trim();
      key = key.replace(/^POLDA\s+/, "").replace(/\./g, "").trim();
      if (!key) return "";
      if (key === "METRO JAYA" || key === "DKI JAKARTA") return "Jakarta Raya";
      if (key === "DI YOGYAKARTA" || key === "DAERAH ISTIMEWA YOGYAKARTA") return "Yogyakarta";
      if (key === "KEP BABEL" || key === "BABEL" || key === "KEPULAUAN BANGKA BELITUNG") return "Kepulauan Bangka Belitung";
      if (key === "KEP RIAU" || key === "KEPRIAU") return "Kepulauan Riau";
      return key.toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase());
    }

    let polresCentroidIndex = null;

    function barePolresKey(name) {
      return normalizePolresKey(name)
        .replace(/^(KAB\.|KOTA)\s+/, "")
        .replace(/\s+KOTA$/, "")
        .trim();
    }

    function rebuildPolresCentroidIndex() {
      const index = {};
      const remember = (name, center, preferBare) => {
        if (!name || !center) return;
        const key = normalizePolresKey(name);
        const bare = barePolresKey(name);
        if (key && !index[key]) index[key] = center;
        if (bare && (preferBare || !index[bare])) index[bare] = center;
      };
      Object.keys(POLRES_COORDS).forEach((name) => {
        remember(name, POLRES_COORDS[name], true);
      });
      if (realPolresGeoMap) {
        Object.keys(realPolresGeoMap).forEach((name) => {
          const center = geometryCentroidLngLat(realPolresGeoMap[name]);
          remember(name, center, !/\bKOTA\b/.test(normalizePolresKey(name)));
        });
      }
      const official = buildPolresVoronoiGeo();
      if (official && official.features) {
        official.features.forEach((feature) => {
          const props = feature.properties || {};
          const center = geoFeatureCentroid(feature.geometry) || geometryCentroidLngLat(feature.geometry);
          if (!center) return;
          const preferBare = !/\bKOTA\b/.test(normalizePolresKey(props.polres));
          remember(props.polres, center, preferBare);
          if (props.polda && props.polres) remember(props.polda + "|" + props.polres, center, false);
          if (props.code === "36.03") {
            const safeCenter = [106.5278, -6.1926];
            remember("Banten|Tangerang", safeCenter, false);
            remember("Banten|Tangerang Kota", safeCenter, false);
            remember("Banten|Polresta Tangerang", safeCenter, false);
          }
        });
      }
      polresCentroidIndex = index;
    }

    function lookupPolresCentroid(polres, poldaName) {
      if (!polresCentroidIndex) rebuildPolresCentroidIndex();
      const key = normalizePolresKey(polres);
      const bare = barePolresKey(polres);
      const scoped = poldaName ? normalizePolresKey(poldaName) + "|" + key : "";
      return (scoped && polresCentroidIndex[scoped])
        || polresCentroidIndex[key]
        || (bare && polresCentroidIndex[bare])
        || null;
    }

    function lookupPoldaCentroid(poldaName) {
      const geo = rawPoldaGeo || (typeof safeGeo !== "undefined" ? safeGeo : null);
      if (!geo || !geo.features || !poldaName) return null;
      const targetName = typeof resolveGeoPoldaName === "function" ? resolveGeoPoldaName(geo.features, poldaName) : poldaName;
      const feature = geo.features.find((row) => row.properties && (row.properties.name === targetName || row.properties.name === poldaName));
      if (!feature) return null;
      return geoFeatureCentroid(feature.geometry);
    }

    function buildPolresSpotlightMask(feature) {
      if (!feature || !feature.geometry) return { type: "FeatureCollection", features: [] };
      const worldRing = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];
      const holes = [];
      const addRing = (ring) => {
        if (!Array.isArray(ring) || ring.length < 4) return;
        const copy = ring.map((pt) => [pt[0], pt[1]]);
        if (copy[0][0] !== copy[copy.length - 1][0] || copy[0][1] !== copy[copy.length - 1][1]) {
          copy.push(copy[0]);
        }
        // World ring is CCW (+area); holes must be CW (-area)
        if (ringSignedArea(copy) > 0) copy.reverse();
        holes.push(copy);
      };
      if (feature.geometry.type === "Polygon") {
        addRing(feature.geometry.coordinates[0]);
      } else if (feature.geometry.type === "MultiPolygon") {
        feature.geometry.coordinates.forEach((poly) => addRing(poly && poly[0]));
      }
      if (!holes.length) return { type: "FeatureCollection", features: [] };
      return {
        type: "FeatureCollection",
        features: [{
          type: "Feature",
          properties: {},
          geometry: { type: "Polygon", coordinates: [worldRing].concat(holes) }
        }]
      };
    }

    function makeCirclePoly(cx, cy, rx, ry, steps) {
      const ring = [];
      const n = steps || 16;
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2;
        ring.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
      }
      ring.push(ring[0]);
      return ring;
    }



    let scoreBadgeMarkers = [];

    function ringCentroid(ring) {
      if (!ring || !ring.length) return null;
      let area = 0, cx = 0, cy = 0;
      const n = ring.length;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const x0 = ring[j][0], y0 = ring[j][1];
        const x1 = ring[i][0], y1 = ring[i][1];
        const f = x0 * y1 - x1 * y0;
        area += f;
        cx += (x0 + x1) * f;
        cy += (y0 + y1) * f;
      }
      if (Math.abs(area) < 1e-8) {
        let sx = 0, sy = 0;
        ring.forEach((p) => { sx += p[0]; sy += p[1]; });
        return [sx / n, sy / n];
      }
      return [cx / (3 * area), cy / (3 * area)];
    }

    function distPointSeg(px, py, ax, ay, bx, by) {
      const dx = bx - ax;
      const dy = by - ay;
      const len2 = dx * dx + dy * dy || 1e-12;
      let t = ((px - ax) * dx + (py - ay) * dy) / len2;
      if (t < 0) t = 0;
      else if (t > 1) t = 1;
      return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
    }

    function pointInsideRing(ring) {
      if (!ring || ring.length < 3) return null;
      const c = ringCentroid(ring);
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      ring.forEach((p) => {
        if (p[0] < minX) minX = p[0];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[1] > maxY) maxY = p[1];
      });
      const clearance = (pt) => {
        if (!pt || !pointInRing(pt, ring)) return -1;
        let min = Infinity;
        for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          const d = distPointSeg(pt[0], pt[1], ring[j][0], ring[j][1], ring[i][0], ring[i][1]);
          if (d < min) min = d;
        }
        return min;
      };
      let best = c && pointInRing(c, ring) ? c : null;
      let bestD = best ? clearance(best) : -1;
      const steps = 16;
      for (let iy = 1; iy < steps; iy += 1) {
        for (let ix = 1; ix < steps; ix += 1) {
          const p = [
            minX + ((maxX - minX) * ix) / steps,
            minY + ((maxY - minY) * iy) / steps
          ];
          const d = clearance(p);
          if (d > bestD) {
            bestD = d;
            best = p;
          }
        }
      }
      return best || c;
    }

    function geoFeatureCentroid(geom) {
      if (!geom) return null;
      const rings = geom.type === "Polygon"
        ? [geom.coordinates[0]]
        : (geom.type === "MultiPolygon" ? geom.coordinates.map((p) => p[0]) : []);
      if (!rings.length) return null;
      let best = rings[0];
      let bestArea = ringAreaAbs(best);
      for (let i = 1; i < rings.length; i += 1) {
        const a = ringAreaAbs(rings[i]);
        if (a > bestArea) { bestArea = a; best = rings[i]; }
      }
      return pointInsideRing(best);
    }

    function shortPoldaName(name) {
      if (!name) return "";
      if (name === "Jakarta Raya") return "Metro Jaya";
      if (name === "Nusa Tenggara Barat") return "NTB";
      if (name === "Nusa Tenggara Timur") return "NTT";
      if (name === "Daerah Istimewa Yogyakarta" || name === "Yogyakarta") return "DIY";
      if (name === "Kepulauan Bangka Belitung") return "Babel";
      if (name === "Kepulauan Riau") return "Kepri";
      return name
        .replace(/^Kalimantan /, "Kalt")
        .replace(/^KaltBarat$/, "Kalbar").replace(/^KaltTimur$/, "Kaltim").replace(/^KaltSelatan$/, "Kalsel").replace(/^KaltTengah$/, "Kalteng").replace(/^KaltUtara$/, "Kaltara")
        .replace(/^Sulawesi /, "Sul")
        .replace(/^SulSelatan$/, "Sulsel").replace(/^SulUtara$/, "Sulut").replace(/^SulTengah$/, "Sulteng").replace(/^SulTenggara$/, "Sultra").replace(/^SulBarat$/, "Sulbar")
        .replace(/^Sumatera /, "Sum").replace(/^Sumatra /, "Sum")
        .replace(/^SumUtara$/, "Sumut").replace(/^SumBarat$/, "Sumbar").replace(/^SumSelatan$/, "Sumsel")
        .replace(/^Jawa /, "Ja")
        .replace(/^JaBarat$/, "Jabar").replace(/^JaTengah$/, "Jateng").replace(/^JaTimur$/, "Jatim")
        .replace(/^Papua Barat Daya$/, "Papua BD").replace(/^Papua Pegunungan$/, "Papua Peg");
    }

    function shortPolresName(name) {
      if (!name) return "";
      return name
        .replace(/^Polrestabes\s+/i, "")
        .replace(/^Polresta\s+/i, "")
        .replace(/^Polres\s+/i, "")
        .replace(/^Kota\s+/i, "")
        .replace(/^Kabupaten\s+/i, "Kab. ");
    }

    let scoreBadgeNodes = [];
    let scoreBadgeRaf = 0;
    let polresEmblemMarkers = [];

    function legendLayerOn(id) {
      const el = document.getElementById(id);
      return !el || el.checked;
    }

    function applyMapLegendLayers() {
      if (!map || !mapStyleLoaded) return;
      const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
      const selPolres = (document.getElementById("mapPolres") || {}).value || "all";
      const isSinglePolres = selPolda !== "all" && selPolres !== "all";
      const isNationalView = selPolda === "all";
      const choroBox = document.getElementById("suppChoropleth");
      const choroOn = choroBox ? choroBox.checked : true;
      const hideOuterPolda = isSinglePolres || selPolda === "Jakarta Raya";
      const tacOn = mapTheme === "tactical" || mapTheme === "atlas";
      const curZoom = typeof map.getZoom === "function" ? map.getZoom() : 5;
      const useRealVecAtZoom = tacOn && (curZoom >= 8.2 || !isNationalView);
      const routesOk = (!isSinglePolres || tacOn) && !useRealVecAtZoom;
      const setVis = (layerId, on) => {
        if (map.getLayer(layerId)) map.setLayoutProperty(layerId, "visibility", on ? "visible" : "none");
      };
      const tolOn = legendLayerOn("legendLayerTol") || (tacOn && !useRealVecAtZoom);
      const arteriOn = legendLayerOn("legendLayerArteri") || (tacOn && !useRealVecAtZoom);
      const localOn = false;
      const kinds = [];
      if (tolOn) kinds.push("tol");
      if (arteriOn) kinds.push("arteri");
      if (localOn) kinds.push("local");
      if (legendLayerOn("legendLayerRail")) kinds.push("rail");
      const kindFilter = !kinds.length
        ? ["==", ["get", "kind"], "__none__"]
        : (kinds.length === 1 ? ["==", ["get", "kind"], kinds[0]] : ["in", ["get", "kind"], ["literal", kinds]]);
      if (map.getLayer("arsy-routes-glow")) map.setFilter("arsy-routes-glow", kindFilter);
      if (map.getLayer("arsy-routes-casing")) map.setFilter("arsy-routes-casing", kindFilter);
      setVis("arsy-routes-glow", routesOk && kinds.length > 0);
      setVis("arsy-routes-casing", routesOk && kinds.length > 0);
      setVis("arsy-routes-tol", routesOk && tolOn);
      setVis("arsy-routes-arteri", routesOk && arteriOn);
      setVis("arsy-routes-local", routesOk && localOn);
      setVis("arsy-routes-rail", routesOk && legendLayerOn("legendLayerRail"));
      setVis("arsy-routes-hubs", routesOk && !tacOn && legendLayerOn("legendLayerHubs"));
      const flowKinds = [];
      if (tolOn) flowKinds.push("tol");
      if (arteriOn) flowKinds.push("arteri");
      if (localOn) flowKinds.push("local");
      const flowKindFilter = !flowKinds.length
        ? ["==", ["get", "kind"], "__none__"]
        : (flowKinds.length === 1 ? ["==", ["get", "kind"], flowKinds[0]] : ["in", ["get", "kind"], ["literal", flowKinds]]);
      if (map.getLayer("arsy-routes-flow")) map.setFilter("arsy-routes-flow", flowKindFilter);
      if (map.getLayer("arsy-routes-bottleneck")) map.setFilter("arsy-routes-bottleneck", ["all", flowKindFilter, ["==", ["get", "flow"], "macet"]]);
      setVis("arsy-routes-flow", routesOk && tacOn && flowKinds.length > 0);
      setVis("arsy-routes-bottleneck", routesOk && tacOn && flowKinds.length > 0);
      setVis("arsy-routes-hover", routesOk && tacOn && flowKinds.length > 0);
      const boundsOn = choroOn && legendLayerOn("legendLayerPolresBound");
      setVis("arsy-polres-outline", boundsOn && !isNationalView && !isSinglePolres);
      setVis("arsy-poldas-outline", boundsOn && !hideOuterPolda);
      if (typeof paintOperatorReportMarkers === "function") paintOperatorReportMarkers();
    }

    function clearPolresEmblems() {
      polresEmblemMarkers.forEach((m) => { try { m.remove(); } catch (_) {} });
      polresEmblemMarkers = [];
    }

    function paintPolresEmblems() {
      clearPolresEmblems();
      if (!map || !mapStyleLoaded || !window.maplibregl) return;
      if (typeof mapPolresOverviewQuiet === "function" && !mapPolresOverviewQuiet()) return;
      if (typeof dataPrimaryMapLayersOn === "function" && dataPrimaryMapLayersOn()) return;
      const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
      if (selPolda === "all") return;
      const pGeo = buildPolresVoronoiGeo();
      if (!pGeo || !pGeo.features) return;
      const showScore = legendLayerOn("legendLayerKinerja");
      const scope = typeof mapHudScope === "function" ? mapHudScope() : { yearFactor: 1 };
      pGeo.features.forEach((f) => {
        if (!f.properties || f.properties.polda !== selPolda) return;
        const polres = f.properties.polres;
        const pos = geoFeatureCentroid(f.geometry) || lookupPolresCentroid(polres);
        if (!pos) return;
        const name = shortPolresName(polres);
        let label = name;
        let scoreText = "";
        if (showScore && typeof polresPillarEval === "function") {
          const ev = polresPillarEval(hudRankPillar, selPolda, polres, scope.yearFactor);
          scoreText = ev && ev.valText ? ev.valText : "";
          if (scoreText) label = name + "  " + scoreText;
        }
        const el = document.createElement("button");
        el.type = "button";
        el.className = "arsy-polres-emblem" + (scoreText ? " has-score" : "");
        el.title = name + (scoreText ? " · " + scoreText : "");
        el.textContent = label;
        el.addEventListener("click", (ev) => {
          ev.stopPropagation();
          openMapKinerjaPanel({ polda: selPolda, polres, lngLat: pos, isPolres: true });
          const rSel = document.getElementById("mapPolres");
          if (rSel && !rSel.disabled && [...rSel.options].some((o) => o.value === polres)) {
            rSel.value = polres;
            rSel.dispatchEvent(new Event("change", { bubbles: true }));
          }
        });
        const marker = new window.maplibregl.Marker({ element: el, anchor: "center" })
          .setLngLat(Array.isArray(pos) ? pos : [pos.lng, pos.lat])
          .addTo(map);
        polresEmblemMarkers.push(marker);
      });
    }

    function ensureBadgeOverlay() {
      const canvas = document.getElementById("map");
      if (!canvas) return null;
      let overlay = document.getElementById("arsyBadgeOverlay");
      if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "arsyBadgeOverlay";
        overlay.className = "arsy-badge-overlay";
        overlay.innerHTML = "<svg class=\"arsy-badge-svg\" aria-hidden=\"true\"></svg><div class=\"arsy-badge-host\"></div>";
        canvas.appendChild(overlay);
      }
      return {
        overlay,
        svg: overlay.querySelector(".arsy-badge-svg"),
        host: overlay.querySelector(".arsy-badge-host")
      };
    }

    function clearScoreBadges() {
      scoreBadgeMarkers.forEach((m) => {
        try { m.remove(); } catch (_) {}
      });
      scoreBadgeMarkers = [];
      scoreBadgeNodes = [];
      const ov = document.getElementById("arsyBadgeOverlay");
      if (ov) {
        const svg = ov.querySelector(".arsy-badge-svg");
        const host = ov.querySelector(".arsy-badge-host");
        if (svg) svg.innerHTML = "";
        if (host) host.innerHTML = "";
      }
    }

    function geoNorthAnchor(geometry, fallback) {
      if (!geometry || !geometry.coordinates) return fallback;
      let minLng = 180, maxLng = -180, maxLat = -90;
      const scan = (c) => {
        if (!c || !c.length) return;
        if (typeof c[0] === "number") {
          if (c[0] < minLng) minLng = c[0];
          if (c[0] > maxLng) maxLng = c[0];
          if (c[1] > maxLat) maxLat = c[1];
          return;
        }
        c.forEach(scan);
      };
      scan(geometry.coordinates);
      if (maxLat < -89) return fallback;
      return [(minLng + maxLng) * 0.5, maxLat];
    }

    function getMapSafeRect() {
      const canvas = document.getElementById("map");
      const cr = canvas ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
      let top = 16;
      let bottom = cr.height - 16;
      let left = 14;
      let right = cr.width - 64;
      const filters = document.getElementById("mapFilters");
      if (filters) {
        const r = filters.getBoundingClientRect();
        if (r.height > 0) top = Math.max(top, r.bottom - cr.top + 10);
      }
      const legendOpen = document.getElementById("mapLegendWrap");
      if (legendOpen && !legendOpen.classList.contains("is-folded")) {
        const r = legendOpen.getBoundingClientRect();
        if (r.width > 40 && r.height > 40) {
          left = Math.max(left, r.right - cr.left + 12);
        }
      }
      const modeBar = document.querySelector(".map-tools");
      if (modeBar) {
        const r = modeBar.getBoundingClientRect();
        if (r.height > 0) top = Math.max(top, r.bottom - cr.top + 8);
      }
      const kpiDock = document.querySelector(".map-kpi-dock");
      if (kpiDock) {
        const r = kpiDock.getBoundingClientRect();
        if (r.height > 0) bottom = Math.min(bottom, r.top - cr.top - 10);
      }
      const banner = document.getElementById("mapActivePillarBanner");
      if (banner) {
        const r = banner.getBoundingClientRect();
        if (r.height > 0) bottom = Math.min(bottom, r.top - cr.top - 8);
      }
      const drawer = document.getElementById("mapDrawer");
      if (drawer && drawer.classList.contains("is-open")) {
        const r = drawer.getBoundingClientRect();
        if (r.width > 0 && r.left - cr.left > 240) {
          right = Math.min(right, r.left - cr.left - 14);
        }
      }
      const newsPanel = document.getElementById("newsFeedPanel");
      if (newsPanel && newsPanel.classList.contains("is-open")) {
        const r = newsPanel.getBoundingClientRect();
        if (r.width > 0 && r.left - cr.left > 240) {
          right = Math.min(right, r.left - cr.left - 14);
        }
      }
      const zoomStack = document.querySelector(".map-zoom-stack");
      if (zoomStack) {
        const r = zoomStack.getBoundingClientRect();
        if (r.width > 0 && r.left - cr.left > 240) {
          right = Math.min(right, r.left - cr.left - 12);
        }
      }
      const ikuCard = document.getElementById("mapIkuCard");
      const hud = document.getElementById("mapHud");
      const ikuCovered = hud && (hud.classList.contains("has-news-open") || hud.classList.contains("has-drawer-open"));
      if (ikuCard && !ikuCovered && !ikuCard.classList.contains("is-legend-off") && !ikuCard.classList.contains("is-collapsed")) {
        const r = ikuCard.getBoundingClientRect();
        if (r.width > 40 && r.height > 40 && r.left - cr.left > 180) {
          right = Math.min(right, r.left - cr.left - 12);
        }
      }
      let legendBox = null;
      const legend = document.getElementById("mapLegendWrap");
      if (legend) {
        const r = legend.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          legendBox = {
            left: r.left - cr.left - 8,
            top: r.top - cr.top - 8,
            right: r.right - cr.left + 10,
            bottom: r.bottom - cr.top + 8
          };
        }
      }
      return { left, top, right: Math.max(left + 140, right), bottom: Math.max(top + 80, bottom), width: cr.width, height: cr.height, legendBox };
    }

    function layoutScoreBadges() {
      if (!map || !mapStyleLoaded || !scoreBadgeNodes.length) return;
      const ui = ensureBadgeOverlay();
      if (!ui || !ui.svg) return;
      const safe = getMapSafeRect();
      const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
      const selPolres = (document.getElementById("mapPolres") || {}).value || "all";
      const isSinglePolres = selPolda !== "all" && selPolres !== "all";
      const isPoldaView = selPolda !== "all" && selPolres === "all";

      const boxes = scoreBadgeNodes.map((n) => {
        const pt = map.project(n.item.lngLat);
        const w = n.w || n.el.offsetWidth || 118;
        const h = n.h || n.el.offsetHeight || 26;
        n.w = w;
        n.h = h;
        return {
          node: n,
          ax: pt.x,
          ay: pt.y,
          x: pt.x,
          y: isSinglePolres ? pt.y - 22 : pt.y,
          w,
          h,
          visible: true
        };
      });

      const clampBox = (b) => {
        const hw = b.w * 0.5;
        const hh = b.h * 0.5;
        if (b.x < safe.left + hw) b.x = safe.left + hw;
        if (b.x > safe.right - hw) b.x = safe.right - hw;
        if (b.y < safe.top + hh) b.y = safe.top + hh;
        if (b.y > safe.bottom - hh) b.y = safe.bottom - hh;
        // Keep clear of bottom-left Keterangan Peta box: push cleanly right into open map area
        if (safe.legendBox) {
          const lb = safe.legendBox;
          const ox = Math.min(b.x + hw, lb.right) - Math.max(b.x - hw, lb.left);
          const oy = Math.min(b.y + hh, lb.bottom) - Math.max(b.y - hh, lb.top);
          if (ox > 0 && oy > 0) {
            if (lb.right + hw + 6 <= safe.right) {
              b.x = lb.right + hw + 6;
            } else if (lb.top - hh - 4 >= safe.top) {
              b.y = lb.top - hh - 4;
            }
          }
        }
      };

      const hitsLegend = (x, y, w, h) => {
        if (!safe.legendBox) return false;
        const lb = safe.legendBox;
        return x + w * 0.5 > lb.left && x - w * 0.5 < lb.right && y + h * 0.5 > lb.top && y - h * 0.5 < lb.bottom;
      };

      const inSafe = (x, y, w, h) => (
        x - w * 0.5 >= safe.left - 1 && x + w * 0.5 <= safe.right + 1 &&
        y - h * 0.5 >= safe.top - 1 && y + h * 0.5 <= safe.bottom + 1 &&
        !hitsLegend(x, y, w, h)
      );

      if (isSinglePolres) {
        boxes.forEach((b) => {
          b.y = b.ay - 26;
          clampBox(b);
        });
      } else if (isPoldaView) {
        const placed = [];
        const padX = 3;
        const padY = 2;
        boxes.forEach((b) => {
          if (b.ax < -80 || b.ax > safe.width + 80 || b.ay < -80 || b.ay > safe.height + 80) {
            b.visible = false;
            return;
          }
          b.x = b.ax;
          b.y = b.ay;
          clampBox(b);
          for (let n = 0; n < 6; n += 1) {
            const hit = placed.find((p) => Math.abs(p.x - b.x) < (p.w + b.w) * 0.5 + padX && Math.abs(p.y - b.y) < (p.h + b.h) * 0.5 + padY);
            if (!hit) break;
            b.y += b.ay >= hit.y ? hit.h * 0.62 : -hit.h * 0.62;
            clampBox(b);
          }
          placed.push(b);
        });
      } else if (false && isPoldaView) {
        // Pass 1: Pre-spread slightly along compass direction from group center so dense urban clusters (Jabodetabek) fan out naturally
        let gx = 0, gy = 0;
        boxes.forEach((b) => { gx += b.ax; gy += b.ay; });
        gx /= boxes.length;
        gy /= boxes.length;
        boxes.forEach((b, idx) => {
          const ang = Math.atan2(b.ay - gy, b.ax - gx);
          const d = Math.hypot(b.ax - gx, b.ay - gy);
          if (d < 36) {
            const a = d > 1 ? ang : (idx / Math.max(1, boxes.length)) * Math.PI * 2 - Math.PI * 0.5;
            b.x = b.ax + Math.cos(a) * 44;
            b.y = b.ay + Math.sin(a) * 34;
          }
          clampBox(b);
        });

        const padX = 10;
        const padY = 8;
        for (let iter = 0; iter < 64; iter += 1) {
          let moved = false;
          for (let i = 0; i < boxes.length; i += 1) {
            for (let j = i + 1; j < boxes.length; j += 1) {
              const a = boxes[i];
              const b = boxes[j];
              const reqX = (a.w + b.w) * 0.5 + padX;
              const reqY = (a.h + b.h) * 0.5 + padY;
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const ox = reqX - Math.abs(dx);
              const oy = reqY - Math.abs(dy);
              if (ox > 0 && oy > 0) {
                moved = true;
                if (oy <= ox * 0.9) {
                  const s = dy === 0 ? (a.ay <= b.ay ? 1 : -1) : (dy > 0 ? 1 : -1);
                  const push = oy * 0.56;
                  a.y -= s * push;
                  b.y += s * push;
                } else {
                  const s = dx === 0 ? (a.ax <= b.ax ? 1 : -1) : (dx > 0 ? 1 : -1);
                  const push = ox * 0.56;
                  a.x -= s * push;
                  b.x += s * push;
                }
              }
            }
          }
          if (iter < 28) {
            const pull = 0.04;
            boxes.forEach((b) => {
              b.x += (b.ax - b.x) * pull;
              b.y += (b.ay - b.y) * pull;
            });
          }
          boxes.forEach(clampBox);
          if (!moved && iter > 6) break;
        }

        // Pass 2: Mathematical Zero-Overlap Guarantee! Spiral-place any still-colliding pill into nearest open slot
        const placed = [];
        const collides = (x, y, w, h) => placed.some((p) => (
          Math.abs(p.x - x) < (p.w + w) * 0.5 + 8 && Math.abs(p.y - y) < (p.h + h) * 0.5 + 6
        ));
        boxes.forEach((b) => {
          if (inSafe(b.x, b.y, b.w, b.h) && !collides(b.x, b.y, b.w, b.h)) {
            placed.push(b);
            return;
          }
          let found = null;
          let bestDist = Infinity;
          const stepX = 32;
          const stepY = 28;
          const minX = safe.left + b.w * 0.5;
          const maxX = safe.right - b.w * 0.5;
          const minY = safe.top + b.h * 0.5;
          const maxY = safe.bottom - b.h * 0.5;
          for (let cy = minY; cy <= maxY; cy += stepY) {
            for (let cx = minX; cx <= maxX; cx += stepX) {
              if (!inSafe(cx, cy, b.w, b.h)) continue;
              if (collides(cx, cy, b.w, b.h)) continue;
              const d = Math.hypot(cx - b.ax, cy - b.ay);
              if (d < bestDist) {
                bestDist = d;
                found = [cx, cy];
              }
            }
          }
          if (found) {
            b.x = found[0];
            b.y = found[1];
            placed.push(b);
          } else {
            b.visible = false;
          }
        });
      } else {
        // Nasional view: strict greedy non-overlapping placement inside safe HUD bounds
        const placed = [];
        const padX = 8;
        const padY = 6;
        boxes.forEach((b) => {
          const hw = b.w * 0.5;
          const hh = b.h * 0.5;
          if (b.ax - hw < safe.left || b.ax + hw > safe.right || b.ay - hh < safe.top || b.ay + hh > safe.bottom) {
            b.visible = false;
            return;
          }
          if (safe.legendBox) {
            const lb = safe.legendBox;
            if (b.ax + hw > lb.left && b.ax - hw < lb.right && b.ay + hh > lb.top && b.ay - hh < lb.bottom) {
              b.visible = false;
              return;
            }
          }
          const hit = placed.some((p) => Math.abs(p.x - b.ax) < (p.w + b.w) * 0.5 + padX && Math.abs(p.y - b.ay) < (p.h + b.h) * 0.5 + padY);
          if (hit) {
            b.visible = false;
            return;
          }
          b.x = b.ax;
          b.y = b.ay;
          placed.push(b);
        });
      }

      const lines = [];
      boxes.forEach((b) => {
        if (!b.visible) {
          b.node.el.style.display = "none";
          return;
        }
        b.node.el.style.display = "";
        const tx = Math.round(b.x - b.w * 0.5);
        const ty = Math.round(b.y - b.h * 0.5);
        b.node.el.style.transform = "translate3d(" + tx + "px," + ty + "px,0)";
        const dist = Math.hypot(b.x - b.ax, b.y - b.ay);
        const anchorInView = b.ax >= 4 && b.ax <= safe.width - 4 && b.ay >= 4 && b.ay <= safe.height - 4;
        if (false && (isPoldaView || isSinglePolres) && dist > 10 && anchorInView) {
          const hw = b.w * 0.5;
          const hh = b.h * 0.5;
          const ex = Math.max(b.x - hw, Math.min(b.x + hw, b.ax));
          const ey = Math.max(b.y - hh, Math.min(b.y + hh, b.ay));
          lines.push(
            "<line x1=\"" + b.ax.toFixed(1) + "\" y1=\"" + b.ay.toFixed(1) + "\" x2=\"" + ex.toFixed(1) + "\" y2=\"" + ey.toFixed(1) + "\" stroke=\"rgba(7,20,51,0.58)\" stroke-width=\"3\" stroke-linecap=\"round\"/>"
            + "<line x1=\"" + b.ax.toFixed(1) + "\" y1=\"" + b.ay.toFixed(1) + "\" x2=\"" + ex.toFixed(1) + "\" y2=\"" + ey.toFixed(1) + "\" stroke=\"rgba(255,255,255,0.88)\" stroke-width=\"1.4\" stroke-linecap=\"round\"/>"
            + "<circle cx=\"" + b.ax.toFixed(1) + "\" cy=\"" + b.ay.toFixed(1) + "\" r=\"4\" fill=\"" + b.node.item.fill + "\" stroke=\"#ffffff\" stroke-width=\"1.6\"/>"
          );
        }
      });
      ui.svg.innerHTML = lines.join("");
    }

    function scheduleBadgeLayout() {
      if (scoreBadgeRaf) return;
      scoreBadgeRaf = requestAnimationFrame(() => {
        scoreBadgeRaf = 0;
        layoutScoreBadges();
      });
    }

    function setIkuCardOpen(open, silentRefit) {
      const iku = document.getElementById("mapIkuCard");
      const btn = document.getElementById("ikuCardToggle");
      const cb = document.getElementById("legendLayerIku");
      if (iku) iku.classList.toggle("is-legend-off", !open);
      if (cb) cb.checked = !!open;
      if (btn) {
        btn.classList.toggle("is-on", !!open);
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      }
      if (!silentRefit && map && mapStyleLoaded && (!session || roleLevel(session) === "nasional")) {
        const poldaVal = (document.getElementById("mapPolda") || {}).value || "all";
        if (poldaVal === "all") fitIndonesiaHome(true);
      }
      if (typeof scheduleBadgeLayout === "function") {
        scheduleBadgeLayout();
        setTimeout(scheduleBadgeLayout, 220);
      }
    }

    function syncLegendOverlayToggles() {
      const ikuOn = legendLayerOn("legendLayerIku");
      const iku = document.getElementById("mapIkuCard");
      const btn = document.getElementById("ikuCardToggle");
      if (iku) iku.classList.toggle("is-legend-off", !ikuOn);
      if (btn) {
        btn.classList.toggle("is-on", ikuOn);
        btn.setAttribute("aria-expanded", ikuOn ? "true" : "false");
      }
      if (typeof paintScoreBadges === "function") paintScoreBadges();
      if (map && mapStyleLoaded && (!session || roleLevel(session) === "nasional")) {
        const poldaVal = (document.getElementById("mapPolda") || {}).value || "all";
        if (poldaVal === "all") fitIndonesiaHome(true);
      }
    }

    function paintScoreBadges() {
      clearScoreBadges();
      if (!legendLayerOn("legendLayerKinerja")) return;
      const view = document.getElementById("viewMap");
      const hud = document.getElementById("mapHud");
      if ((view && view.classList.contains("is-point-focus")) || (hud && hud.classList.contains("is-point-focus"))) return;
      if (!map || !mapStyleLoaded || !window.maplibregl) return;
      const choroBox = document.getElementById("suppChoropleth");
      if (choroBox && !choroBox.checked) return;
      const ui = ensureBadgeOverlay();
      if (!ui || !ui.host) return;
      const scope = mapHudScope();
      const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
      const selPolres = (document.getElementById("mapPolres") || {}).value || "all";
      const items = [];
      if (selPolda === "all") {
        const geo = rawPoldaGeo;
        if (!geo || !geo.features) return;
        geo.features.forEach((f) => {
          const name = f.properties ? f.properties.name : "";
          if (!name) return;
          const pos = geoFeatureCentroid(f.geometry);
          if (!pos) return;
          const ev = mapPillarEval(hudRankPillar, name, scope.yearFactor);
          items.push({
            lngLat: pos,
            label: shortPoldaName(name),
            valText: ev.valText,
            fill: ev.fill,
            score: ev.value,
            polda: name,
            polres: "",
            isPolres: false,
            isSelected: false
          });
        });
      } else {
        const pGeo = buildPolresVoronoiGeo();
        if (!pGeo || !pGeo.features) return;
        const pKey = resolveGeoPoldaName(pGeo.features, selPolda);
        const matchedPolres = selPolres !== "all" ? resolvePolresGeoFeature(pGeo.features, selPolda, selPolres) : null;
        const targetPolres = matchedPolres && matchedPolres.properties ? matchedPolres.properties.polres : selPolres;
        pGeo.features.forEach((f) => {
          if (!f.properties) return;
          const polres = f.properties.polres;
          if (selPolres !== "all") {
            if (matchedPolres ? f !== matchedPolres : (f.properties.polda !== pKey || polres !== targetPolres)) return;
          } else if (f.properties.polda !== pKey) {
            return;
          }
          const centerPos = geoFeatureCentroid(f.geometry) || POLRES_COORDS[polres];
          if (!centerPos) return;
          // In single-Polres tactical view, anchor pill cleanly at northern border edge so downtown pins stay 100% clear!
          const pos = selPolres !== "all" ? geoNorthAnchor(f.geometry, centerPos) : centerPos;
          const ev = polresPillarEval(hudRankPillar, pKey, polres, scope.yearFactor);
          items.push({
            lngLat: pos,
            label: shortPolresName(polres),
            valText: ev.valText,
            fill: ev.fill,
            score: ev.value,
            polda: pKey,
            polres,
            isPolres: true,
            isSelected: selPolres !== "all" && polres === targetPolres
          });
        });
      }
      items.sort((a, b) => (b.score || 0) - (a.score || 0));
      const frag = document.createDocumentFragment();
      items.forEach((it) => {
        const wrap = document.createElement("div");
        wrap.className = "arsy-score-pos";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "arsy-score-badge" + (it.isPolres ? " is-polres" : "") + (it.isSelected ? " is-selected" : "");
        btn.style.setProperty("--badge-fill", it.fill || "#38bdf8");
        btn.title = (it.isPolres ? displayPolresName(it.polres) + " · " : "") + mapBorderLabel(it.polda) + " (" + MAP_PILLAR_META[hudRankPillar].label + ": " + it.valText + ") · Klik untuk info wilayah";
        btn.innerHTML = "<i style=\"background:" + it.fill + "\"></i><span>" + esc(it.label) + "</span><strong>" + esc(it.valText) + "</strong>";
        btn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          openMapKinerjaPanel({ polda: it.polda, polres: it.isPolres ? it.polres : "", lngLat: it.lngLat, isPolres: it.isPolres });
          const pSel = document.getElementById("mapPolda");
          const rSel = document.getElementById("mapPolres");
          if (!it.isPolres && pSel && !pSel.disabled) {
            pSel.value = it.polda;
            pSel.dispatchEvent(new Event("change", { bubbles: true }));
          } else if (it.isPolres && rSel && !rSel.disabled && [...rSel.options].some((o) => o.value === it.polres)) {
            rSel.value = it.polres;
            rSel.dispatchEvent(new Event("change", { bubbles: true }));
          } else if (it.lngLat && map && typeof map.flyTo === "function") {
            map.flyTo({ center: it.lngLat, zoom: it.isPolres ? 10.4 : 7.4, offset: [-150, 10], duration: 850, essential: true });
          }
        });
        wrap.appendChild(btn);
        frag.appendChild(wrap);
        scoreBadgeNodes.push({ item: it, el: wrap, w: 0, h: 0 });
      });
      ui.host.appendChild(frag);
      layoutScoreBadges();
    }

    function buildEnrichedPolresGeo() {
      const base = buildPolresVoronoiGeo();
      if (!base || !base.features) return null;
      const scope = mapHudScope();
      const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
      const selPolres = (document.getElementById("mapPolres") || {}).value || "all";
      const pKey = resolveGeoPoldaName(base.features, selPolda);
      const matchedPolres = selPolres !== "all" ? resolvePolresGeoFeature(base.features, selPolda, selPolres) : null;
      const targetPolres = matchedPolres && matchedPolres.properties ? matchedPolres.properties.polres : selPolres;
      const filtered = base.features.filter((f) => {
        const polda = f.properties.polda;
        const polres = f.properties.polres;
        if (selPolres !== "all") {
          return matchedPolres ? f === matchedPolres : (polda === pKey && polres === targetPolres);
        }
        if (selPolda !== "all" && polda !== pKey) return false;
        return true;
      });
      return {
        type: "FeatureCollection",
        features: filtered.map((f) => {
          const polda = f.properties.polda;
          const polres = f.properties.polres;
          const key = polda + "::" + polres;
          const poldaOn = selPolda !== "all" && selPolda === polda;
          const polresOn = poldaOn && selPolres !== "all" && selPolres === polres;
          const hover = hoveredMapPolres === key;
          const ev = selPolda === "all"
            ? mapPillarEval(hudRankPillar, polda, scope.yearFactor)
            : polresPillarEval(hudRankPillar, polda, polres, scope.yearFactor);
          const baseH = map3dOn ? mapPillarHeight(hudRankPillar, ev) : 0;
          const stepOffset = selPolda === "all" ? 0 : (((polresHash(key) % 5) - 2) * 1400);
          let hScale = 1;
          if (selPolda !== "all" && rawPoldaGeo && rawPoldaGeo.features) {
            const pf = rawPoldaGeo.features.find((r) => r.properties && r.properties.name === selPolda);
            if (pf && pf.geometry && window.maplibregl) {
              const b = new window.maplibregl.LngLatBounds();
              walkMapCoords(pf.geometry.coordinates, b);
              const sp = Math.max(b.getEast() - b.getWest(), b.getNorth() - b.getSouth());
              hScale = Math.max(0.08, Math.min(1, sp / 3.2));
            }
          }
          const tileH = Math.max(600, (baseH + stepOffset) * hScale);
          const extrudeOn = map3dOn && mapTheme !== "route" && mapTheme !== "atlas";
          const height = !extrudeOn ? 0 : ((polresOn || hover) ? tileH + 9500 * hScale : tileH);
          const plinthH = !extrudeOn ? 0 : Math.min(height, 3800 * hScale);
          const fill = hover ? "#fb923c" : ev.fill;
          return {
            type: "Feature",
            properties: {
              polda,
              polres,
              key,
              fill,
              plinthH,
              height,
              selected: (polresOn || hover) ? 1 : 0,
              dim: 0
            },
            geometry: f.geometry
          };
        })
      };
    }

    function buildEnrichedPoldaGeo() {
      if (!rawPoldaGeo || !rawPoldaGeo.features) return null;
      const scope = mapHudScope();
      const selected = (document.getElementById("mapPolda") || {}).value || "all";
      const selPolres = (document.getElementById("mapPolres") || {}).value || "all";
      const pKey = resolveGeoPoldaName(rawPoldaGeo.features, selected);
      const filtered = rawPoldaGeo.features.filter((f) => {
        const name = f.properties ? f.properties.name : "";
        if (selected !== "all" && name !== pKey) return false;
        return true;
      });
      return {
        type: "FeatureCollection",
        features: filtered.map((f) => {
          const name = f.properties ? f.properties.name : "";
          const on = selected !== "all" && selected === name;
          const hover = hoveredMapPolda && hoveredMapPolda === name;
          const ev = mapPillarEval(hudRankPillar, name, scope.yearFactor);
          const baseH = map3dOn ? mapPillarHeight(hudRankPillar, ev) : 0;
          const hidePlinth = selPolres !== "all";
          let hScale = 1;
          if (selected !== "all" && f.geometry && window.maplibregl) {
            const b = new window.maplibregl.LngLatBounds();
            walkMapCoords(f.geometry.coordinates, b);
            const sp = Math.max(b.getEast() - b.getWest(), b.getNorth() - b.getSouth());
            hScale = Math.max(0.08, Math.min(1, sp / 3.2));
          }
          const extrudeOn = map3dOn && mapTheme !== "route" && mapTheme !== "atlas";
          const height = (!extrudeOn || hidePlinth) ? 0 : ((on || hover) ? (baseH + 9500) * hScale : baseH * hScale);
          const plinthH = (!extrudeOn || hidePlinth) ? 0 : Math.min(height, 3800 * hScale);
          const fill = hover ? "#fb923c" : ev.fill;
          return {
            type: "Feature",
            properties: {
              name,
              fill,
              plinthH,
              height,
              selected: on || hover ? 1 : 0,
              dim: 0
            },
            geometry: f.geometry
          };
        })
      };
    }

    function styleMapBorders() {
      if (!map || !mapStyleLoaded || !mapBorderReady) return;
      syncAtlasCameraAndTerrain(true);
      const choroBox = document.getElementById("suppChoropleth");
      const choroOn = choroBox ? choroBox.checked : true;
      const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
      const selPolres = (document.getElementById("mapPolres") || {}).value || "all";
      const isSinglePolres = selPolda !== "all" && selPolres !== "all";
      const src = map.getSource("arsy-poldas");
      const data = buildEnrichedPoldaGeo();
      if (src && data) src.setData(data);
      const pSrc = map.getSource("arsy-polres");
      const pData = buildEnrichedPolresGeo();
      if (pSrc && pData) pSrc.setData(pData);
      const mSrc = map.getSource("arsy-polres-mask");
      if (mSrc) {
        const polresTarget = isSinglePolres && pData && pData.features && pData.features.length ? pData.features[0] : null;
        const poldaTarget = !isSinglePolres && selPolda !== "all" && data && data.features && data.features.length
          ? (data.features.find((row) => row.properties && row.properties.name === selPolda) || data.features[0])
          : null;
        const target = polresTarget || poldaTarget || null;
        mSrc.setData(target ? buildPolresSpotlightMask(target) : { type: "FeatureCollection", features: [] });
      }
      const vis = choroOn ? "visible" : "none";
      const isNationalView = selPolda === "all";
      const hideOuterPolda = isSinglePolres || selPolda === "Jakarta Raya";

      const isTac = mapTheme === "tactical";
      const isAtlas = mapTheme === "atlas";
      const suppressExtrudeForGrid = (isTac && !isNationalView) || isAtlas;

      if (map.getLayer("arsy-polres-mask")) {
        map.setLayoutProperty("arsy-polres-mask", "visibility", choroOn && selPolda !== "all" ? "visible" : "none");
        map.setPaintProperty("arsy-polres-mask", "fill-color", (isTac || isAtlas) ? "#020714" : (isDarkMapTheme() ? "#020617" : "#0f172a"));
        map.setPaintProperty("arsy-polres-mask", "fill-opacity", isAtlas ? (isSinglePolres ? 0.62 : 0.46) : (isTac ? (isSinglePolres ? 0.64 : 0.48) : (mapTheme === "dark" ? 0.44 : (mapTheme === "satellite" ? 0.36 : 0.2))));
      }
      if (map.getLayer("arsy-polres-tactical-fill")) {
        map.setLayoutProperty("arsy-polres-tactical-fill", "visibility", choroOn && isSinglePolres ? "visible" : "none");
        map.setPaintProperty("arsy-polres-tactical-fill", "fill-color", isTac ? "#0ea5e9" : ["get", "fill"]);
        map.setPaintProperty("arsy-polres-tactical-fill", "fill-opacity", isAtlas ? 0.24 : (isTac ? 0.09 : (mapTheme === "route" ? 0.16 : (mapTheme === "satellite" ? 0.24 : (mapTheme === "dark" ? 0.34 : 0.28)))));
      }
      if (map.getLayer("arsy-polres-glow")) {
        const glowOn = choroOn && !isNationalView;
        map.setLayoutProperty("arsy-polres-glow", "visibility", glowOn ? "visible" : "none");
        if (glowOn) {
          map.setPaintProperty("arsy-polres-glow", "line-color", isAtlas ? ["get", "fill"] : (isTac ? (isSinglePolres ? "#22d3ee" : "#38bdf8") : ["get", "fill"]));
          map.setPaintProperty("arsy-polres-glow", "line-width", isSinglePolres ? ((isTac || isAtlas) ? 14 : 11) : ((isTac || isAtlas) ? 8 : 6));
          map.setPaintProperty("arsy-polres-glow", "line-blur", isSinglePolres ? 7 : 3.6);
          map.setPaintProperty("arsy-polres-glow", "line-opacity", isSinglePolres ? ((isTac || isAtlas) ? 0.84 : 0.72) : ((isTac || isAtlas) ? 0.62 : 0.5));
        }
      }
      if (map.getLayer("arsy-polres-tactical-line")) {
        map.setLayoutProperty("arsy-polres-tactical-line", "visibility", choroOn && isSinglePolres ? "visible" : "none");
        map.setPaintProperty("arsy-polres-tactical-line", "line-color", isAtlas ? "#e2f5ff" : (isTac ? "#7dd3fc" : (isDarkMapTheme() ? "#ffffff" : "#0b1f4a")));
        map.setPaintProperty("arsy-polres-tactical-line", "line-width", (isTac || isAtlas) ? 2.6 : 2.4);
      }
      if (map.getLayer("arsy-poldas-glow")) {
        map.setLayoutProperty("arsy-poldas-glow", "visibility", choroOn && !hideOuterPolda ? "visible" : "none");
        if (isTac) {
          map.setPaintProperty("arsy-poldas-glow", "line-color", "#22d3ee");
        } else {
          map.setPaintProperty("arsy-poldas-glow", "line-color", ["get", "fill"]);
        }
      }
      const showPoldaFill = choroOn && (isNationalView || (!isSinglePolres && selPolda !== "Jakarta Raya"));
      if (map.getLayer("arsy-poldas-fill")) {
        map.setLayoutProperty("arsy-poldas-fill", "visibility", showPoldaFill && (!map3dOn || suppressExtrudeForGrid) ? "visible" : "none");
        map.setPaintProperty("arsy-poldas-fill", "fill-opacity", isAtlas ? (isNationalView ? 0.36 : 0.06) : (isTac ? 0.14 : (mapTheme === "route" ? 0.18 : (isDarkMapTheme() ? 0.48 : 0.42))));
      }
      if (map.getLayer("arsy-poldas-plinth")) {
        map.setLayoutProperty("arsy-poldas-plinth", "visibility", choroOn && map3dOn && !suppressExtrudeForGrid && mapTheme !== "route" && !hideOuterPolda ? "visible" : "none");
        map.setPaintProperty("arsy-poldas-plinth", "fill-extrusion-color", isDarkMapTheme() ? "#0f1e3a" : "#334155");
      }
      if (map.getLayer("arsy-poldas-extrude")) {
        map.setLayoutProperty("arsy-poldas-extrude", "visibility", showPoldaFill && map3dOn && !suppressExtrudeForGrid ? "visible" : "none");
        const pOp = isNationalView
          ? (mapTheme === "route" ? 0.22 : (isTac ? 0.46 : (mapTheme === "dark" ? 0.78 : (mapTheme === "satellite" ? 0.54 : 0.72))))
          : 0.22;
        map.setPaintProperty("arsy-poldas-extrude", "fill-extrusion-opacity", pOp);
      }
      if (map.getLayer("arsy-poldas-outline")) {
        map.setLayoutProperty("arsy-poldas-outline", "visibility", choroOn && !hideOuterPolda ? "visible" : "none");
        const lineCol = isAtlas ? "#e2f5ff" : (isTac ? "#38bdf8" : (mapTheme === "dark" ? "#7dd3fc" : (mapTheme === "route" ? "#1e3a8a" : "#ffffff")));
        map.setPaintProperty("arsy-poldas-outline", "line-color", [
          "case",
          ["==", ["get", "selected"], 1], "#ffffff",
          lineCol
        ]);
      }
      if (map.getLayer("arsy-polres-fill")) {
        map.setLayoutProperty("arsy-polres-fill", "visibility", choroOn && !isNationalView && !isSinglePolres && (!map3dOn || isTac || isAtlas) ? "visible" : "none");
        map.setPaintProperty("arsy-polres-fill", "fill-opacity", isAtlas ? 0.38 : (isTac ? 0.12 : (mapTheme === "route" ? 0.16 : (isDarkMapTheme() ? 0.44 : 0.38))));
      }
      if (map.getLayer("arsy-polres-extrude")) {
        map.setLayoutProperty("arsy-polres-extrude", "visibility", choroOn && !isNationalView && !isSinglePolres && map3dOn && !isTac && !isAtlas ? "visible" : "none");
        const baseOp = mapTheme === "route" ? 0.22 : (mapTheme === "dark" ? 0.8 : (mapTheme === "satellite" ? 0.58 : 0.74));
        map.setPaintProperty("arsy-polres-extrude", "fill-extrusion-opacity", baseOp);
      }
      if (map.getLayer("arsy-polres-outline")) {
        map.setLayoutProperty("arsy-polres-outline", "visibility", choroOn && !isNationalView && !isSinglePolres ? "visible" : "none");
        map.setPaintProperty("arsy-polres-outline", "line-color", isAtlas ? "#e2f5ff" : (isTac ? "#7dd3fc" : "#ffffff"));
        map.setPaintProperty("arsy-polres-outline", "line-width", ["case", ["==", ["get", "selected"], 1], 2.4, 1.4]);
        map.setPaintProperty("arsy-polres-outline", "line-opacity", ["case", ["==", ["get", "dim"], 1], 0.16, 0.92]);
      }
      applyMapLegendLayers();
      if (typeof paintMapCorridors === "function") paintMapCorridors();
      if (typeof paintTacticalNetwork === "function") paintTacticalNetwork();
      if (typeof paintAtlasConstellation === "function") paintAtlasConstellation();
      if (typeof updateAtlasTelemetryHud === "function") updateAtlasTelemetryHud();
      paintScoreBadges();
      paintPolresEmblems();
    }

    function hudCompact(value) {
      const n = Number(value) || 0;
      if (n >= 1e9) return hudDec(n / 1e9, 2) + " M";
      if (n >= 1e6) return hudDec(n / 1e6, n >= 1e8 ? 1 : 2) + " jt";
      if (n >= 1e4) return hudDec(n / 1e3, 1) + " rb";
      return hudNum(n);
    }

    function hudNum(value) {
      const n = Math.round(Number(value) || 0);
      if (typeof idNum === "function") return idNum(n);
      return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    function arsyCurrentMaxYear() {
      return Math.max(2026, new Date().getFullYear());
    }

    function arsyPopulateYearSelects() {
      const startYear = 2020;
      const maxYear = arsyCurrentMaxYear();
      const ids = ["mapYear", "safeYear", "ikuYearSelect"];
      ids.forEach((id) => {
        const sel = document.getElementById(id);
        if (!sel) return;
        const prev = String(sel.value || "");
        const hasValidPrev = prev && Number(prev) >= startYear && Number(prev) <= maxYear && sel.dataset.yearInited === "1";
        const target = hasValidPrev ? prev : String(maxYear);
        let html = "";
        for (let y = startYear; y <= maxYear; y += 1) {
          html += `<option value="${y}">${y}</option>`;
        }
        sel.innerHTML = html;
        sel.value = target;
        sel.dataset.yearInited = "1";
        if (typeof paintMapFilterCombo === "function" && sel.dataset.combo === "1") {
          paintMapFilterCombo(sel);
        }
      });
    }
    window.arsyPopulateYearSelects = arsyPopulateYearSelects;

    function mapYearFactor(year) {
      const y = Number(year) || arsyCurrentMaxYear();
      if (y >= 2026) return 1;
      if (y === 2025) return 1.12;
      if (y === 2024) return 1.2;
      if (y === 2023) return 1.24;
      if (y === 2022) return 1.28;
      if (y === 2021) return 1.32;
      return 1.36;
    }

    function mapDbRowMatchesPeriod(ymd, selYear, selMonth, carryPermanent) {
      if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return true;
      const [ry, rm] = ymd.split("-");
      const ryNum = Number(ry);
      const wantYear = String(selYear || "all");
      const wantMonth = String(selMonth || "all");
      if (wantYear && wantYear !== "all") {
        const wyNum = Number(wantYear);
        if (wyNum >= 2027) {
          if (ryNum === wyNum) {
            if (wantMonth !== "all" && Number(rm) !== Number(wantMonth)) return false;
            return true;
          }
          // Saat memasuki tahun baru (2027+), data dasar aktif 2026+ tetap tampil agar peta tidak kosong
          if (ryNum >= 2026 && ryNum < wyNum && (carryPermanent || wantMonth === "all")) return true;
          return false;
        }
        if (ry !== wantYear) return false;
      }
      if (wantMonth !== "all" && Number(rm) !== Number(wantMonth)) return false;
      return true;
    }

    function mapHudScope() {
      const curDefault = arsyCurrentMaxYear();
      const year = Number((document.getElementById("mapYear") || {}).value || curDefault);
      const month = (document.getElementById("mapMonth") || {}).value || "all";
      const polda = (document.getElementById("mapPolda") || {}).value || "all";
      const polres = (document.getElementById("mapPolres") || {}).value || "all";
      const yearFactor = mapYearFactor(year);
      const monthFactor = month === "all" ? 1 : Number(month) / 12;
      let share = 1;
      if (polda !== "all" && typeof SAFE_POLDA !== "undefined" && typeof SAFE_NATIONAL !== "undefined") {
        const row = SAFE_POLDA.find((item) => item.provinces.includes(polda));
        if (row && SAFE_NATIONAL.people) share = row.people / SAFE_NATIONAL.people;
        else {
          const seed = [...polda].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
          share = 0.025 + (seed % 40) / 1000;
        }
      }
      if (polres !== "all") share *= 0.34;
      return { year, month, polda, polres, yearFactor, monthFactor, share };
    }

    function mapHudSafety(scope) {
      let md = 18036 * scope.yearFactor * scope.monthFactor * scope.share;
      let laka = 145673 * scope.yearFactor * scope.monthFactor * scope.share;
      if (typeof SAFE_NATIONAL !== "undefined") {
        md = SAFE_NATIONAL.deaths * scope.yearFactor * scope.monthFactor * scope.share;
        laka = SAFE_NATIONAL.crashes * scope.yearFactor * scope.monthFactor * scope.share;
      }
      if (scope.polda !== "all" && typeof SAFE_POLDA !== "undefined") {
        const row = SAFE_POLDA.find((item) => item.provinces.includes(scope.polda));
        if (row) {
          md = row.md * scope.yearFactor * scope.monthFactor;
          laka = row.laka * scope.yearFactor * scope.monthFactor;
          if (scope.polres !== "all") {
            md *= 0.34;
            laka *= 0.34;
          }
        }
      }
      return { md, laka, cfr: laka ? (md / laka) * 100 : 0 };
    }

    function mapHudPlace(scope) {
      if (scope.polres && scope.polres !== "all") return displayPolresName(scope.polres);
      if (scope.polda && scope.polda !== "all") return mapBorderLabel(scope.polda);
      return "Nasional";
    }

    const MAP_MONTH_NAMES = ["", "Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

    function mapHudScopeLabel(scope) {
      const parts = [String(scope.year)];
      if (scope.month && scope.month !== "all") parts.push(MAP_MONTH_NAMES[Number(scope.month)] || scope.month);
      else parts.push("Semua bulan");
      parts.push(mapHudPlace(scope));
      return parts.join(" · ");
    }

    function fillKinerjaScope(id) {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = mapHudScopeLabel(mapHudScope());
    }

    function scaleAmanData(values, scope) {
      const loc = scope.polda === "all" ? 1 : amanRiskFor(scope.polda, 1) / 7;
      const polresMul = scope.polres && scope.polres !== "all"
        ? 0.72 + ([...scope.polres].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 28) / 100
        : 1;
      const monthMul = !scope.month || scope.month === "all" ? 1 : 0.62 + Number(scope.month) / 30;
      return values.map((value) => Math.round(value * loc * polresMul * monthMul * 100) / 100);
    }

    const AMAN_RISK_FIXED = {
      Lampung: 1,
      "Sulawesi Utara": 1.5,
      Yogyakarta: 4.5
    };
    const AMAN_YEAR = [96.8, 88.4, 76.2, 64.5, 52.1, 43.8, 36.4, 31.2, 27.6, 22.9, 21.4, 20.31, 25.5, 32, 38.4, 45.2];
    const AMAN_QUARTER = [18.2, 19.4, 20.1, 20.31, 22.4, 24.1, 25.5, 27.8, 29.6, 32, 34.8, 38.4, 40.1, 42.6, 44.1, 45.2];
    const AMAN_MONTH = [28.4, 26.1, 24.8, 27.2, 31.5, 33.8, 36.4, 38.9, 41.2, 43.5, 39.8, 38.4];

    function hudDec(value, digits) {
      const n = Number(value) || 0;
      if (typeof idDec === "function") return idDec(n, digits);
      return n.toFixed(digits).replace(".", ",");
    }

    function amanRiskFor(name, yearFactor) {
      let base;
      if (Object.prototype.hasOwnProperty.call(AMAN_RISK_FIXED, name)) {
        base = AMAN_RISK_FIXED[name];
      } else {
        const raw = typeof safeScore === "function" ? safeScore(name) : 0.18;
        if (Math.abs(raw - 0.18) > 0.015) {
          base = 1.15 + raw * 6.9;
        } else {
          // Varied deterministic demo score across all 4 tiers (Aman / Waspada / Siaga / Rawan) until real DB is connected
          const h = polresHash("polda-aman|" + name);
          const bands = [[0.92, 1.45], [1.78, 2.85], [3.18, 4.35], [4.72, 6.85]];
          const b = bands[h % 4];
          base = b[0] + (b[1] - b[0]) * (((h >> 3) % 100) / 100);
        }
      }
      return Math.round(base * (yearFactor || 1) * 100) / 100;
    }

    function amanNationalRisk(scope) {
      if (scope.polda !== "all") {
        let risk = amanRiskFor(scope.polda, scope.yearFactor);
        if (scope.polres !== "all") {
          const seed = [...scope.polres].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
          risk = Math.round(risk * (0.72 + (seed % 28) / 100) * 100) / 100;
        }
        return risk;
      }
      return Math.round(7 * scope.yearFactor * 100) / 100;
    }

    const TERTIB_NATIONAL = { risk: 723397, total: 999087 };
    const TERTIB_RATIO_FIXED = {
      "Papua Barat": 18.08,
      "Jawa Tengah": 57.07,
      "Nusa Tenggara Timur": 57.24,
      "Kalimantan Timur": 60.27,
      "Kalimantan Barat": 63.27,
      "Jawa Timur": 64.63,
      "Gorontalo": 69.02,
      "Yogyakarta": 71.15,
      "Sulawesi Barat": 74.07,
      "Jawa Barat": 82.76,
      "Sumatera Selatan": 85.73,
      "Kalimantan Utara": 88.45,
      "Kalimantan Tengah": 91.05,
      "Kalimantan Selatan": 93.11
    };
    const TERTIB_YEAR = [34.95, 61.57, 64.8, 66.88, 63.08, 65.4, 72.41];
    const TERTIB_QUARTER = [62.65, 63.22, 65.4, 66.88, 61.36, 62.9, 64.51, 63.08, 64.63, 66.1, 68.4, 70.2, 71.05, 72.41, 73.21, 72.41];
    const TERTIB_MONTH = [66.07, 67.4, 68.9, 70.12, 71.5, 72.8, 73.9, 74.6, 73.4, 72.1, 72.41, 71.8];
    const TERTIB_SEVEN = [
      { label: "Tanpa Helm", share: 0.31 },
      { label: "Tanpa Sabuk", share: 0.17 },
      { label: "Kecepatan", share: 0.16 },
      { label: "Pakai Ponsel", share: 0.12 },
      { label: "Melawan Arus", share: 0.11 },
      { label: "Truk Angkut Orang", share: 0.08 },
      { label: "Berkendara DUI", share: 0.05 }
    ];

    function tertibRatioFor(name, yearFactor) {
      let base;
      if (Object.prototype.hasOwnProperty.call(TERTIB_RATIO_FIXED, name)) {
        base = TERTIB_RATIO_FIXED[name];
      } else {
        const seed = [...String(name || "")].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
        base = 46 + (seed % 50) + ((seed * 7) % 100) / 100;
      }
      const adj = yearFactor === 1 ? 1 : (yearFactor > 1 ? 0.92 : 0.88);
      return Math.max(18.08, Math.min(98.86, Math.round(base * adj * 100) / 100));
    }

    function tertibStats(scope) {
      const factor = scope.yearFactor * scope.monthFactor * scope.share;
      const total = Math.max(1, Math.round(TERTIB_NATIONAL.total * factor));
      let ratio;
      if (scope.polda !== "all") {
        ratio = tertibRatioFor(scope.polda, scope.yearFactor);
        if (scope.polres !== "all") {
          const seed = [...scope.polres].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
          ratio = Math.max(18.08, Math.min(98.86, Math.round(ratio * (0.86 + (seed % 26) / 100) * 100) / 100));
        }
      } else {
        ratio = scope.year >= 2026 ? 72.41 : (scope.year === 2025 ? 65.4 : (scope.year === 2024 ? 63.08 : 58.2));
      }
      const risk = scope.polda === "all" && scope.month === "all" && scope.year >= 2026
        ? TERTIB_NATIONAL.risk
        : Math.max(1, Math.min(total, Math.round(total * (ratio / 100))));
      const exactRatio = scope.polda === "all" && scope.month === "all" && scope.year >= 2026
        ? 72.41
        : Math.round((risk / total) * 10000) / 100;
      return { risk, total, ratio: exactRatio };
    }

    const LANCAR_NATIONAL = { flow: 2020324113, capacity: 1430115412, vcr: 0.094 };
    const LANCAR_VCR_FIXED = {
      "Banten": 0.032,
      "Bali": 0.04,
      "Yogyakarta": 0.09,
      "Sumatera Utara": 0.117,
      "Jakarta Raya": 0.188,
      "Jawa Barat": 0.211,
      "Jawa Timur": 0.213,
      "Lampung": 0.226,
      "Sulawesi Selatan": 0.28,
      "Jawa Tengah": 0.296
    };
    const LANCAR_YEAR = [0.082, 0.086, 0.089, 0.091, 0.093, 0.094];
    const LANCAR_MONTH = [0.097, 0.075, 0.118, 0.114, 0.141, 0.095, 0.106, 0.102, 0.09, 0.073, 0.078, 0.08];
    const LANCAR_DAY = [0.091, 0.094, 0.09, 0.084, 0.089, 0.095, 0.099, 0.086, 0.088, 0.092, 0.094, 0.087, 0.093, 0.098, 0.096, 0.091, 0.094, 0.088, 0.085, 0.09, 0.092, 0.093, 0.091, 0.095, 0.097, 0.094, 0.098, 0.093, 0.091, 0.094, 0.096];
    const LANCAR_LOS_BANDS = [
      { code: "A", range: "≤ 0,20", label: "Sangat Lancar", tone: "emerald" },
      { code: "B", range: "0,21 – 0,44", label: "Lancar", tone: "emerald" },
      { code: "C", range: "0,45 – 0,74", label: "Stabil / Ramai", tone: "amber" },
      { code: "D", range: "0,75 – 0,84", label: "Mendekati Padat", tone: "amber" },
      { code: "E", range: "0,85 – 1,00", label: "Padat", tone: "red" },
      { code: "F", range: "> 1,00", label: "Macet", tone: "red" }
    ];

    function lancarLos(vcr) {
      if (vcr <= 0.2) return { code: "A", label: "Sangat Lancar", tone: "emerald", note: "Arus lalu lintas bebas hambatan dengan kecepatan tinggi; kapasitas jalan masih sangat longgar." };
      if (vcr <= 0.44) return { code: "B", label: "Lancar", tone: "emerald", note: "Arus lalu lintas stabil dengan kecepatan bebas; pengguna jalan masih leluasa memilih jalur." };
      if (vcr <= 0.74) return { code: "C", label: "Stabil / Ramai", tone: "amber", note: "Arus lalu lintas stabil namun volume mulai padat dan kecepatan dipengaruhi kendaraan lain." };
      if (vcr <= 0.84) return { code: "D", label: "Mendekati Padat", tone: "amber", note: "Volume kendaraan mendekati kapasitas jalan; perlambatan kerap terjadi di jam sibuk." };
      if (vcr <= 1) return { code: "E", label: "Padat", tone: "red", note: "Volume lalu lintas berada pada kapasitas maksimum jalan; antrean mudah terbentuk." };
      return { code: "F", label: "Macet", tone: "red", note: "Volume melampaui kapasitas jalan sehingga terjadi kemacetan dan hambatan arus." };
    }

    function lancarVcrFor(name, yearFactor) {
      let base;
      if (Object.prototype.hasOwnProperty.call(LANCAR_VCR_FIXED, name)) {
        base = LANCAR_VCR_FIXED[name];
      } else {
        const seed = [...String(name || "")].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
        base = 0.05 + (seed % 34) / 100 + ((seed * 13) % 10) / 1000;
      }
      const adj = yearFactor === 1 ? 1 : (yearFactor > 1 ? 0.96 : 0.93);
      return Math.max(0.01, Math.min(1, Math.round(base * adj * 1000) / 1000));
    }

    function lancarStats(scope) {
      const factor = scope.yearFactor * scope.monthFactor * scope.share;
      const flow = scope.polda === "all" && scope.month === "all" && scope.year >= 2026
        ? LANCAR_NATIONAL.flow
        : Math.max(1000, Math.round(LANCAR_NATIONAL.flow * factor));
      const capacity = scope.polda === "all" && scope.month === "all" && scope.year >= 2026
        ? LANCAR_NATIONAL.capacity
        : Math.max(1000, Math.round(LANCAR_NATIONAL.capacity * scope.share));
      let vcr;
      if (scope.polda !== "all") {
        vcr = lancarVcrFor(scope.polda, scope.yearFactor);
        if (scope.polres !== "all") {
          const seed = [...scope.polres].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
          vcr = Math.max(0.01, Math.min(1, Math.round(vcr * (0.82 + (seed % 34) / 100) * 1000) / 1000));
        }
      } else {
        vcr = scope.year >= 2026 ? 0.094 : (scope.year === 2025 ? 0.093 : 0.091);
      }
      if (scope.month && scope.month !== "all") {
        const idx = Math.max(0, Math.min(11, Number(scope.month) - 1));
        vcr = Math.max(0.01, Math.min(1, Math.round(vcr * (LANCAR_MONTH[idx] / 0.094) * 1000) / 1000));
      }
      return { flow, capacity, vcr, los: lancarLos(vcr) };
    }

    let hudRegionSort = "high";
    let hudRankPillar = "aman";
    let hudHelpActive = "";
    let hudHelpMap = {};
    const hudAnimVals = {};
    const hudAnimRafs = {};

    function tweenHudNum(id, targetVal, digits, suffix, gentleReveal) {
      const node = document.getElementById(id);
      if (!node) return;
      const suf = suffix || "";
      const target = Number(targetVal) || 0;
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const hasPrev = Object.prototype.hasOwnProperty.call(hudAnimVals, id);
      const prev = hasPrev ? hudAnimVals[id] : (gentleReveal ? target * 0.72 : null);
      if (hudAnimRafs[id]) {
        cancelAnimationFrame(hudAnimRafs[id]);
        delete hudAnimRafs[id];
      }
      if (reduced || prev === null || Math.abs(prev - target) < 0.0005 || hudDec(prev, digits) === hudDec(target, digits)) {
        hudAnimVals[id] = target;
        node.classList.remove("is-tick");
        node.textContent = hudDec(target, digits) + suf;
        return;
      }
      const startVal = prev;
      const startTime = performance.now();
      const duration = gentleReveal ? 480 : 420;
      node.classList.remove("is-tick");
      void node.offsetWidth;
      node.classList.add("is-tick");
      const step = (now) => {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const cur = startVal + (target - startVal) * eased;
        node.textContent = hudDec(cur, digits) + suf;
        if (t < 1) {
          hudAnimRafs[id] = requestAnimationFrame(step);
        } else {
          hudAnimVals[id] = target;
          node.textContent = hudDec(target, digits) + suf;
          node.classList.remove("is-tick");
          delete hudAnimRafs[id];
        }
      };
      hudAnimRafs[id] = requestAnimationFrame(step);
    }

    function setHudDelta(id, pct, prevYear, higherIsWorse) {
      const node = document.getElementById(id);
      if (!node) return;
      const up = pct >= 0;
      const absText = hudDec(Math.abs(pct), 1) + "%";
      const verb = up ? "Meningkat" : "Menurun";
      const arrow = up ? "▲" : "▼";
      const shortYear = String(prevYear || "").slice(-2);
      node.textContent = arrow + " " + absText + (shortYear ? " · '" + shortYear : "");
      node.title = arrow + " " + verb + " " + absText + " dari " + prevYear;
      const bad = higherIsWorse ? up : !up;
      node.className = "map-kpi-delta " + (Math.abs(pct) < 1.5 && higherIsWorse ? "is-warn" : (bad ? "is-bad" : "is-good"));
    }

    function setHudHelpChrome(open) {
      const hud = document.getElementById("mapHud");
      if (hud) hud.classList.toggle("help-open", open);
      if (open && typeof closeLegendMenu === "function") closeLegendMenu();
    }

    function closeHudHelp() {
      hudHelpActive = "";
      const pop = document.getElementById("hudHelpPop");
      if (pop) {
        pop.classList.remove("is-open");
        pop.setAttribute("aria-hidden", "true");
      }
      document.querySelectorAll("[data-hud-help]").forEach((btn) => btn.classList.remove("is-on"));
      setHudHelpChrome(false);
    }

    function openHudHelp(key, trigger) {
      const info = hudHelpMap[key];
      const pop = document.getElementById("hudHelpPop");
      const hud = document.getElementById("mapHud");
      if (!info || !pop || !hud) return;
      if (gisInfoWin && typeof closePoint === "function") closePoint();
      if (typeof closeAtlasClusterPopup === "function") closeAtlasClusterPopup();
      if (typeof closeIrsmmPopover === "function") closeIrsmmPopover();
      hudHelpActive = key;
      const setText = (id, value) => {
        const node = document.getElementById(id);
        if (node) node.textContent = value;
      };
      setText("hudHelpKicker", info.kicker);
      setText("hudHelpTitle", info.title);
      setText("hudHelpValue", info.value);
      const badge = document.getElementById("hudHelpStatus");
      if (badge) {
        badge.textContent = info.status;
        badge.className = "hud-help-badge " + info.tone;
      }
      setText("hudHelpMeaning", info.meaning);
      setText("hudHelpScale", info.scale);
      setText("hudHelpCompare", info.compare);
      const action = document.getElementById("hudHelpAction");
      if (action) {
        action.setAttribute("data-hud-view", info.view);
        const canSee = typeof canOpen === "function" ? canOpen(info.view) : true;
        action.style.display = canSee ? "" : "none";
      }

      document.querySelectorAll("[data-hud-help]").forEach((btn) => {
        btn.classList.toggle("is-on", btn.getAttribute("data-hud-help") === key);
      });

      if (trigger) {
        const hudRect = hud.getBoundingClientRect();
        const drawer = trigger.closest("#mapDrawer");
        const popW = pop.offsetWidth || 355;
        const popH = pop.offsetHeight || 340;
        if (drawer && hudRect.width >= 820) {
          const drawerRect = drawer.getBoundingClientRect();
          const trigRect = trigger.getBoundingClientRect();
          let left = drawerRect.left - hudRect.left - popW - 12;
          left = Math.max(12, Math.min(hudRect.width - popW - 12, left));
          let top = trigRect.top - hudRect.top - 18;
          top = Math.max(16, Math.min(hudRect.height - popH - 16, top));
          pop.style.left = left + "px";
          pop.style.top = top + "px";
          pop.style.bottom = "auto";
        } else {
          const card = trigger.closest(".map-kpi");
          const cardRect = card ? card.getBoundingClientRect() : trigger.getBoundingClientRect();
          let left = cardRect.left - hudRect.left + cardRect.width / 2 - popW / 2;
          left = Math.max(12, Math.min(hudRect.width - popW - 12, left));
          pop.style.left = left + "px";
          pop.style.top = "auto";
          pop.style.bottom = Math.max(12, hudRect.bottom - cardRect.top + 10) + "px";
        }
      }
      pop.classList.add("is-open");
      pop.setAttribute("aria-hidden", "false");
      setHudHelpChrome(true);
    }

    let mapHudLive = null;
    let mapHudLiveKey = "";
    let mapHudLivePending = "";
    let mapHudLiveReq = 0;
    let mapHudPins = null;
    let mapHudPinsKey = "";
    let mapHudLakaPins = null;
    let mapHudLakaPinsKey = "";
    let mapHudLakaPinsPending = "";
    let mapHudLakaPinsReq = 0;
    let coordPinClickBound = false;

    function mapHudFilterKey(scope) {
      return [scope.year, scope.month || "all", scope.polda || "all", scope.polres || "all"].join("|");
    }

    function resetMapHudLive() {
      mapHudLive = null;
      mapHudLiveKey = "";
      mapHudLivePending = "";
      mapHudPins = null;
      mapHudPinsKey = "";
      mapHudLakaPins = null;
      mapHudLakaPinsKey = "";
      mapHudLakaPinsPending = "";
      gisLivePaintKey = "";
    }
    window.resetMapHudLive = resetMapHudLive;

    function ensureMapLakaPins(scope) {
      if (typeof session === "undefined" || !session) return;
      const key = mapHudFilterKey(scope);
      if (key === mapHudLakaPinsKey || key === mapHudLakaPinsPending) return;
      mapHudLakaPinsPending = key;
      const req = ++mapHudLakaPinsReq;
      const params = new URLSearchParams({
        year: String(scope.year),
        month: scope.month || "all",
        polda: scope.polda || "all",
        polres: scope.polres || "all"
      });
      fetch("/api/kompulir/laka-pins?" + params.toString(), { credentials: "same-origin" })
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => {
          if (req !== mapHudLakaPinsReq) return;
          mapHudLakaPinsPending = "";
          if (data && data.ok && Array.isArray(data.points)) {
            mapHudLakaPinsKey = key;
            mapHudLakaPins = data;
          } else {
            mapHudLakaPinsKey = "";
            mapHudLakaPins = null;
          }
          if (typeof applyGisScope === "function") applyGisScope();
        })
        .catch(() => {
          if (req !== mapHudLakaPinsReq) return;
          mapHudLakaPinsPending = "";
          mapHudLakaPinsKey = "";
          mapHudLakaPins = null;
        });
    }

    function ensureMapHudLive(scope) {
      if (typeof session === "undefined" || !session) return;
      const key = mapHudFilterKey(scope);
      if (key === mapHudLiveKey) return;
      if (key === mapHudLivePending) return;
      mapHudLivePending = key;
      const req = ++mapHudLiveReq;
      const params = new URLSearchParams({
        year: String(scope.year),
        month: scope.month || "all",
        polda: scope.polda || "all",
        polres: scope.polres || "all"
      });
      fetch("/api/kompulir/map-summary?" + params.toString(), { credentials: "same-origin" })
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => {
          if (req !== mapHudLiveReq) return;
          mapHudLivePending = "";
          if (data && data.ok) {
            mapHudLiveKey = key;
            mapHudLive = data;
          } else {
            mapHudLiveKey = "";
            mapHudLive = null;
          }
          paintMapHud();
          syncGisFromLive(true);
        })
        .catch(() => {
          if (req !== mapHudLiveReq) return;
          mapHudLivePending = "";
          mapHudLiveKey = "";
          mapHudLive = null;
          paintMapHud();
          syncGisFromLive(true);
        });
      fetch("/api/kompulir/map-pins?" + params.toString(), { credentials: "same-origin" })
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => {
          if (req !== mapHudLiveReq) return;
          if (data && data.ok) {
            mapHudPinsKey = key;
            mapHudPins = data;
          } else {
            mapHudPinsKey = "";
            mapHudPins = null;
          }
          syncGisFromLive(true);
        })
        .catch(() => {
          if (req !== mapHudLiveReq) return;
          mapHudPinsKey = "";
          mapHudPins = null;
          syncGisFromLive(true);
        });
    }

    function spotStatusLine(spot) {
      if (!spot) return "Active 0 · Non Active 0 · Invalid 0";
      return "Active " + hudNum(spot.active) + " · Non Active " + hudNum(spot.non_active) + " · Invalid " + hudNum(spot.invalid);
    }

    function paintMapHud() {
      const host = document.getElementById("mapHud");
      if (!host) return;
      syncMapHomeBtn();
      const scope = mapHudScope();
      ensureMapHudLive(scope);
      const live = mapHudLive && mapHudLive.ok && mapHudLiveKey === mapHudFilterKey(scope) ? mapHudLive : null;
      const safety = mapHudSafety(scope);
      const amanRisk = amanNationalRisk(scope);
      const tertib = tertibStats(scope);
      const lancar = lancarStats(scope);
      const place = mapHudPlace(scope);
      const prevYear = scope.year - 1;
      const setText = (id, value) => {
        const node = document.getElementById(id);
        if (node) node.textContent = value;
      };

      const amanTone = amanRisk <= 1 ? "is-good" : (amanRisk >= 4.5 ? "is-bad" : "is-warn");
      const amanLabel = amanRisk <= 1 ? "Aman" : (amanRisk >= 4.5 ? "Rawan" : "Sedang");
      const amanLong = amanRisk <= 1 ? "Aman · Keamanan meningkat" : (amanRisk >= 4.5 ? "Rawan · Keamanan menurun" : "Risiko sedang");
      const tertibTone = tertib.ratio <= 40 ? "is-good" : (tertib.ratio >= 70 ? "is-bad" : "is-warn");
      const tertibLabel = tertib.ratio <= 40 ? "Baik" : (tertib.ratio >= 70 ? "Tinggi" : "Sedang");
      const cfrTone = safety.cfr < 10 ? "is-good" : (safety.cfr >= 15 ? "is-bad" : "is-warn");
      const cfrLabel = safety.cfr < 10 ? "Terkendali" : (safety.cfr >= 15 ? "Kritis" : "Waspada");
      const lancarTone = lancar.los.tone === "emerald" ? "is-good" : (lancar.los.tone === "red" ? "is-bad" : "is-warn");

      const amanYoy = amanRisk <= 1.5
        ? -4.5
        : (scope.year >= 2026 ? 17.7 : (scope.year === 2025 ? 20.0 : 25.5));
      const tertibYoy = scope.year >= 2026 ? 10.7 : (scope.year === 2025 ? 3.7 : -5.7);
      const cfrYoy = scope.year >= 2026 ? -1.4 : (scope.year === 2025 ? -0.9 : -0.5);
      const lancarYoy = scope.year >= 2026 ? 1.1 : 2.2;

      const kmLow = Math.max(1, Math.round(amanRisk));
      const cfrText = hudDec(safety.cfr, 2) + "%";
      const tertibText = hudDec(tertib.ratio, 2) + "%";
      const lancarText = hudDec(lancar.vcr, 3);

      tweenHudNum("hudKpiAman", amanRisk, 1, "");
      setHudDelta("hudKpiAmanDelta", amanYoy, prevYear, true);

      tweenHudNum("hudKpiTertib", tertib.ratio, 2, "%");
      setHudDelta("hudKpiTertibDelta", tertibYoy, prevYear, true);

      tweenHudNum("hudKpiSelamat", safety.cfr, 2, "%");
      setHudDelta("hudKpiSelamatDelta", cfrYoy, prevYear, true);

      tweenHudNum("hudKpiLancar", lancar.vcr, 3, "");
      setHudDelta("hudKpiLancarDelta", lancarYoy, prevYear, true);

      const cfrLow = Math.floor(safety.cfr);
      const cfrHigh = Math.ceil(safety.cfr);
      const tLow = Math.floor(tertib.ratio);
      const tHigh = Math.ceil(tertib.ratio);
      hudHelpMap = {
        aman: {
          kicker: "Kinerja Keamanan · " + place,
          title: "Skor Risiko Terlibat Kecelakaan",
          value: hudDec(amanRisk, 1) + " / 10",
          status: amanLabel,
          tone: amanTone,
          view: "viewKeamanan",
          meaning: "Skor " + hudDec(amanRisk, 1) + " menunjukkan tingkat risiko pengguna jalan terlibat kecelakaan di " + place + ". Sekitar " + kmLow + "–" + (kmLow + 1) + " km ruas jalan berada di zona rawan kecelakaan.",
          scale: "Skala 0 – 10 (makin kecil makin aman). ≤ 1,0 Aman (keamanan meningkat) · 1,1 – 4,4 Sedang · ≥ 4,5 Rawan (keamanan menurun).",
          compare: "Dibanding " + prevYear + ", nilai risiko " + (amanYoy >= 0 ? "meningkat " : "menurun ") + hudDec(Math.abs(amanYoy), 1) + "%."
        },
        tertib: {
          kicker: "Kinerja Ketertiban · " + place,
          title: "Rasio Pelanggaran Berisiko (HRVR)",
          value: tertibText,
          status: tertibLabel,
          tone: tertibTone,
          view: "viewKetertiban",
          meaning: "Rasio " + tertibText + " berarti sekitar " + (tLow === tHigh ? tLow : tLow + "–" + tHigh) + " dari 100 pelanggaran di " + place + " tergolong berisiko tinggi menyebabkan kecelakaan (" + hudNum(tertib.risk) + " dari " + hudNum(tertib.total) + " pelanggaran).",
          scale: "Rentang 0% – 100% (makin rendah makin tertib). Mencakup 7 pelanggaran berisiko: tanpa helm, tanpa sabuk, kecepatan, ponsel, melawan arus, truk angkut orang, dan DUI.",
          compare: "Dibanding " + prevYear + ", rasio pelanggaran berisiko " + (tertibYoy >= 0 ? "meningkat " : "menurun ") + hudDec(Math.abs(tertibYoy), 1) + "%."
        },
        selamat: {
          kicker: "Kinerja Keselamatan · " + place,
          title: "Case Fatality Rate (CFR)",
          value: cfrText,
          status: cfrLabel,
          tone: cfrTone,
          view: "viewKeselamatan",
          meaning: "CFR " + cfrText + " berarti sekitar " + (cfrLow === cfrHigh ? cfrLow : cfrLow + "–" + cfrHigh) + " dari 100 kecelakaan di " + place + " berakibat meninggal dunia (" + hudNum(safety.md) + " korban meninggal dari " + hudNum(safety.laka) + " kejadian laka).",
          scale: "Persentase korban meninggal dibanding total kecelakaan (makin rendah makin baik). < 10% Terkendali · 10% – 14,9% Waspada · ≥ 15% Kritis.",
          compare: "Dibanding " + prevYear + ", rasio fatalitas menurun " + hudDec(Math.abs(cfrYoy), 1) + "%."
        },
        lancar: {
          kicker: "Kinerja Kelancaran · " + place,
          title: "Tingkat Pelayanan Jalan (VCR)",
          value: lancarText + " · LOS " + lancar.los.code,
          status: lancar.los.label,
          tone: lancarTone,
          view: "viewKelancaran",
          meaning: "VCR " + lancarText + " masuk kelas LOS " + lancar.los.code + " (" + lancar.los.label + ") di " + place + ". " + lancar.los.note,
          scale: "Skala 0,000 – 1,000 (makin kecil makin lancar). LOS A ≤ 0,20 sangat lancar · LOS B 0,21–0,44 lancar · LOS C–D ramai · LOS E–F padat/macet.",
          compare: "Dibanding " + prevYear + ", nilai VCR meningkat " + hudDec(Math.abs(lancarYoy), 1) + "%."
        }
      };

      setText("hudAmanYear", String(scope.year));
      const isKotaScoped = !!(session && roleLevel(session) === "kota" && session.kota);
      setText("hudAmanTitle", isKotaScoped
        ? "Wilayah Tugas · " + shortPolresName(session.kota)
        : (scope.polda !== "all" ? "Top 10 Polres · " + mapBorderLabel(scope.polda) : "Top 10 Peringkat Wilayah"));
      const sortBar = document.querySelector(".map-aman-sort");
      if (sortBar) sortBar.style.display = isKotaScoped ? "none" : "";
      setText("hudAmanScore", hudDec(amanRisk, 1));
      const amanPill = document.getElementById("hudAmanStatus");
      if (amanPill) {
        amanPill.textContent = amanLong;
        amanPill.className = "map-aman-pill " + amanTone;
      }
      setText("hudAmanNote", kmLow + "–" + (kmLow + 1) + " km ruas jalan di zona rawan kecelakaan.");

      const natPeople = typeof SAFE_NATIONAL !== "undefined" ? SAFE_NATIONAL.people : 243951447;
      const natVehicles = typeof SAFE_NATIONAL !== "undefined" ? SAFE_NATIONAL.vehicles : 145001668;
      const natDrivers = typeof SAFE_NATIONAL !== "undefined" ? SAFE_NATIONAL.drivers : 1827932;
      let scopePeople = Math.round(natPeople * scope.share);
      if (scope.polda !== "all" && typeof SAFE_POLDA !== "undefined") {
        const pRow = SAFE_POLDA.find((item) => item.provinces.includes(scope.polda));
        if (pRow && pRow.people) scopePeople = Math.round(pRow.people * (scope.polres !== "all" ? 0.34 : 1));
      }
      const demoRatio = natPeople ? scopePeople / natPeople : scope.share;
      const scopeVehicles = Math.round(natVehicles * demoRatio);
      const scopeDrivers = Math.round(natDrivers * demoRatio);

      const setTitle = (id, text) => {
        const node = document.getElementById(id);
        if (node) node.title = text;
      };
      const people = live ? live.people : null;
      const vehicles = live ? live.vehicles : null;
      const drivers = live ? live.drivers : null;
      const blackspots = live ? live.blackspot.total : null;
      const lakaCount = live ? live.laka : null;
      const mdCount = live ? live.md : null;
      const tilangCount = live ? live.tilang : null;
      const troublespots = live ? live.troublespot.total : null;
      const pending = "…";

      setText("hudSumPeople", people == null ? pending : hudCompact(people));
      setTitle("hudSumPeopleBox", people == null ? "Memuat data penduduk" : ("Penduduk " + place + ": " + hudNum(people) + " jiwa"));
      setText("hudSumVehicles", vehicles == null ? pending : hudCompact(vehicles));
      setTitle("hudSumVehiclesBox", vehicles == null ? "Memuat data kendaraan" : ("Kendaraan terdaftar " + place + ": " + hudNum(vehicles) + " unit"));
      setText("hudSumDrivers", drivers == null ? pending : hudCompact(drivers));
      setTitle("hudSumDriversBox", drivers == null ? "Memuat data pengemudi" : ("Pengemudi (SIM diinput) " + place + ": " + hudNum(drivers)));

      const opRawan = typeof scopedGangguanRawanSummary === "function"
        ? scopedGangguanRawanSummary(scope)
        : { counts: { blackspot: 0, macet: 0, rawanlaka: 0, rawanlanggar: 0, rawanlambat: 0, rawanpidana: 0, rawanbencana: 0 } };
      const opBsCount = opRawan.counts.blackspot || 0;
      const opTsCount = opRawan.counts.macet || 0;

      setText("hudSumBlackspot", hudNum(opBsCount) + " titik");
      setText("hudSumBlackspotSub", "Dari form Data Gangguan");
      setTitle("hudSumBlackspotBox", "Blackspot · " + hudNum(opBsCount) + " titik dari Data Gangguan (" + place + ")");

      setText("hudSumCrash", lakaCount == null ? pending : hudCompact(lakaCount));
      setText("hudSumCrashSub", mdCount == null ? "sesuai filter" : hudNum(mdCount) + " meninggal dunia");
      setTitle("hudSumCrashBox", lakaCount == null ? "Memuat data laka" : ("Keselamatan · " + hudNum(lakaCount) + " kecelakaan, " + hudNum(mdCount) + " korban meninggal dunia"));

      setText("hudSumViol", tilangCount == null ? pending : hudCompact(tilangCount));
      setText("hudSumViolSub", tilangCount == null ? "sesuai filter" : "tilang · sesuai filter");
      setTitle("hudSumViolBox", tilangCount == null ? "Memuat data tilang" : ("Ketertiban · " + hudNum(tilangCount) + " tilang (" + place + ")"));

      setText("hudSumFlow", hudNum(opTsCount) + " titik");
      setText("hudSumFlowSub", "Dari form Data Gangguan");
      setTitle("hudSumFlowBox", "TroubleSpot · " + hudNum(opTsCount) + " titik dari Data Gangguan (" + place + ")");

      setText("dpSumSim", drivers == null ? pending : hudCompact(drivers) + " SIM diinput periode");
      setText("dpSumEri", vehicles == null ? pending : hudCompact(vehicles) + " unit · stok terakhir");
      setText("dpSumLaka", lakaCount == null ? pending : hudCompact(lakaCount) + " kejadian · " + hudNum(mdCount) + " MD");
      setText("dpSumLanggar", tilangCount == null ? pending : hudCompact(tilangCount) + " tilang");
      setText("dpSumBlackspot", hudNum(opBsCount) + " titik · input Data Gangguan");
      setText("dpSumPenduduk", people == null ? pending : hudCompact(people) + " jiwa · sesuai filter");
      setText("dpSumTroublespot", hudNum(opTsCount) + " titik · input Data Gangguan");
      const primary = live && live.primary ? live.primary : null;
      const metricLine = (metric, suffix, extraCount) => {
        const extra = Number(extraCount) || 0;
        if (!primary) return extra > 0 ? (hudCompact(extra) + " " + suffix) : pending;
        const base = metric && typeof metric === "object" ? (Number(metric.total) || 0) : (Number(metric) || 0);
        return hudCompact(base + extra) + " " + suffix;
      };
      const stAllRows = typeof scopedOperatorStrategic === "function" ? scopedOperatorStrategic(null) : [];
      const summarizeStratRows = (rows) => {
        const byFac = new Map();
        const bySub = new Map();
        (rows || []).forEach((r) => {
          const jf = String(r.jenisFasilitas || "").trim();
          const sk = typeof strategicInferSubKategori === "function"
            ? strategicInferSubKategori(r.kategori, r.subKategori, jf)
            : (r.subKategori || "");
          if (jf) {
            if (!byFac.has(jf)) byFac.set(jf, { count: 0, kat: r.kategori || "obvit" });
            byFac.get(jf).count += 1;
          }
          if (sk) bySub.set(sk, (bySub.get(sk) || 0) + 1);
        });
        const sortedFac = [...byFac.entries()].sort((a, b) => b[1].count - a[1].count);
        const sortedSub = [...bySub.entries()].sort((a, b) => b[1] - a[1]);
        const topLine = sortedFac.slice(0, 3).map(([jf, info]) => jf + " " + info.count).join(" · ");
        return { total: (rows || []).length, sortedFac, sortedSub, topLine };
      };
      const stObvitRows = stAllRows.filter((r) => r.kategori === "obvit");
      const stWisataRows = stAllRows.filter((r) => r.kategori === "wisata");
      const stIbadahRows = stAllRows.filter((r) => r.kategori === "ibadah");
      const stAllSum = summarizeStratRows(stAllRows);
      const stObvitSum = summarizeStratRows(stObvitRows);
      const stWisataSum = summarizeStratRows(stWisataRows);
      const stIbadahSum = summarizeStratRows(stIbadahRows);
      const stObvitCount = stObvitRows.length;
      const stWisataCount = stWisataRows.length;
      const stIbadahCount = stIbadahRows.length;
      setText("dpSumMobilitas", metricLine(primary && primary.mobilitas, "perjalanan"));
      setText("dpSumLalulintas", metricLine(primary && primary.lalin, "kendaraan"));
      setText("dpSumKontingensi", metricLine(primary && primary.kontingensi, "layanan"));
      setText("dpSumOperasional", metricLine(primary && primary.operasional, "kegiatan"));
      setText("dpSumJalan", metricLine(primary && primary.jalan, "ruas"));
      setText("dpSumRawanLaka", hudNum(opRawan.counts.rawanlaka || 0) + " titik");
      setText("dpSumRawanLanggar", hudNum(opRawan.counts.rawanlanggar || 0) + " titik");
      setText("dpSumRawanLambat", hudNum(opRawan.counts.rawanlambat || 0) + " titik");
      setText("dpSumRawanPidana", hudNum(opRawan.counts.rawanpidana || 0) + " titik");
      setText("dpSumRawanBencana", hudNum(opRawan.counts.rawanbencana || 0) + " titik");
      setText("dpSumObv", stObvitSum.topLine ? (hudNum(stObvitCount) + " · " + stObvitSum.topLine) : metricLine(primary && primary.obv, "objek", stObvitCount));
      setText("dpSumWisata", stWisataSum.topLine ? (hudNum(stWisataCount) + " · " + stWisataSum.topLine) : metricLine(primary && primary.wisata, "lokasi", stWisataCount));
      setText("dpSumIbadah", stIbadahSum.topLine ? (hudNum(stIbadahCount) + " · " + stIbadahSum.topLine) : metricLine(primary && primary.ibadah, "lokasi", stIbadahCount));
      setText("dpSumAktifitas", metricLine(primary && primary.aktifitas, "aktivitas"));

      const paintDpStratChips = (elId, katKey, sumObj, dotColor) => {
        const el = document.getElementById(elId);
        if (!el) return;
        const list = (sumObj && sumObj.sortedFac) ? sumObj.sortedFac.slice(0, 6) : [];
        if (!list.length) {
          el.classList.add("hidden-section");
          el.innerHTML = "";
          return;
        }
        el.classList.remove("hidden-section");
        el.innerHTML = list.map(([jf, info]) => (
          `<button type="button" class="is-on" data-dp-st-kat="${esc(katKey)}" data-dp-st-fac="${esc(jf)}" title="Lihat tabel ${esc(jf)}"><i style="background:${dotColor}"></i>${esc(jf)} <b>${hudNum(info.count)}</b></button>`
        )).join("");
      };
      paintDpStratChips("dpChipsObv", "obvit", stObvitSum, "#ea580c");
      paintDpStratChips("dpChipsWisata", "wisata", stWisataSum, "#0284c7");
      paintDpStratChips("dpChipsIbadah", "ibadah", stIbadahSum, "#059669");

      const hudStratCard = document.getElementById("hudStrategicCard");
      const hudStratList = document.getElementById("hudStrategicFacList");
      if (hudStratCard && hudStratList) {
        if (!stAllSum.total) {
          hudStratCard.classList.add("hidden-section");
          hudStratList.innerHTML = "";
        } else {
          hudStratCard.classList.remove("hidden-section");
          const catColors = { obvit: "#ea580c", wisata: "#0284c7", ibadah: "#059669" };
          const topPills = stAllSum.sortedFac.slice(0, 10).map(([jf, info]) => {
            const ic = typeof strategicFacilityMeta === "function" ? strategicFacilityMeta(jf, info.kat).icon : "fa-location-dot";
            return `<button type="button" class="hud-strat-chip" data-hud-st-kat="${esc(info.kat)}" data-hud-st-fac="${esc(jf)}" title="Buka tabel ${esc(jf)}"><i class="fa-solid ${ic}" style="color:${catColors[info.kat] || "#2563eb"}"></i><span>${esc(jf)}</span><b>${hudNum(info.count)}</b></button>`;
          }).join("");
          hudStratList.innerHTML = topPills;
        }
      }

      hudHelpMap.sumDemo = {
        kicker: "Profil Demografi & Mobilitas · " + place,
        title: "Penduduk, Kendaraan & Pengemudi",
        value: people == null ? "…" : hudCompact(people),
        status: "Data Kompulir",
        tone: "is-good",
        view: "viewKeselamatan",
        meaning: live
          ? ("Di " + place + " tercatat " + hudNum(people) + " jiwa penduduk (penjumlahan pria + wanita pada periode filter), " + hudNum(vehicles) + " unit kendaraan (stok terakhir" + (live.vehicles_as_of ? " per " + live.vehicles_as_of : "") + "), dan " + hudNum(drivers) + " SIM yang diinput pada periode filter.")
          : "Angka diambil dari Kompulir Data sesuai filter Tahun, Bulan, Polda, dan Polres.",
        scale: "Penduduk dijumlah dari kolom pria dan wanita pada rentang Tahun/Bulan (dan Polda/Polres bila dipilih). Kendaraan tetap memakai stok terakhir tiap Polres. Pengemudi adalah penjumlahan data SIM pada rentang yang sama.",
        compare: "Ganti filter di kiri atas untuk melihat angka wilayah atau periode lain."
      };
      hudHelpMap.sumBlackspot = {
        kicker: "Ringkasan Keamanan · " + place,
        title: "Jumlah Titik Blackspot",
        value: blackspots == null ? "…" : hudNum(blackspots) + " titik",
        status: live ? "Semua status" : amanLabel,
        tone: amanTone,
        view: "viewKeamanan",
        meaning: live
          ? ("Blackspot di " + place + " pada periode filter berjumlah " + hudNum(blackspots) + " titik (semua status).")
          : "Blackspot dihitung dari data Kompulir sesuai filter.",
        scale: live
          ? spotStatusLine(live.blackspot) + ". Kartu menampilkan total semua status; rincian Active / Non Active / Invalid ada di sini."
          : "Total adalah seluruh baris blackspot pada rentang tanggal filter.",
        compare: "Sumber sama dengan Kompulir Data · kategori Blackspot."
      };
      hudHelpMap.sumCrash = {
        kicker: "Ringkasan Keselamatan · " + place,
        title: "Total Kecelakaan & Korban MD",
        value: lakaCount == null ? "…" : hudNum(lakaCount) + " laka",
        status: cfrLabel,
        tone: cfrTone,
        view: "viewKeselamatan",
        meaning: live
          ? ("Tercatat " + hudNum(lakaCount) + " kejadian kecelakaan lalu lintas dengan " + hudNum(mdCount) + " korban meninggal dunia (MD) di " + place + " pada periode filter.")
          : "Data laka dan MD diambil dari Kompulir sesuai filter.",
        scale: "Hitungan kejadian IRSMS yang valid (is_valid = 1) pada tanggal kejadian di rentang Tahun/Bulan, Polda, dan Polres.",
        compare: "Sumber sama dengan Kompulir Data · kategori Accident."
      };
      hudHelpMap.sumViol = {
        kicker: "Ringkasan Ketertiban · " + place,
        title: "Jumlah Tilang",
        value: tilangCount == null ? "…" : hudNum(tilangCount),
        status: "Tilang",
        tone: tertibTone,
        view: "viewKetertiban",
        meaning: live
          ? ("Pada periode filter di " + place + " tercatat " + hudNum(tilangCount) + " pelanggaran dengan sub kategori TILANG.")
          : "Angka tilang diambil dari Kompulir sesuai filter.",
        scale: "Hanya sub kategori TILANG yang dijumlahkan, sama seperti laporan Kompulir Data.",
        compare: "Sumber sama dengan Kompulir Data · kategori Violation (TILANG)."
      };
      hudHelpMap.sumFlow = {
        kicker: "Ringkasan Kelancaran · " + place,
        title: "Jumlah Titik TroubleSpot",
        value: troublespots == null ? "…" : hudNum(troublespots) + " titik",
        status: live ? "Semua status" : lancar.los.label,
        tone: lancarTone,
        view: "viewKelancaran",
        meaning: live
          ? ("TroubleSpot di " + place + " pada periode filter berjumlah " + hudNum(troublespots) + " titik (semua status).")
          : "TroubleSpot dihitung dari data Kompulir sesuai filter.",
        scale: live
          ? spotStatusLine(live.troublespot) + ". Kartu menampilkan total semua status; rincian Active / Non Active / Invalid ada di sini."
          : "Total adalah seluruh baris troublespot pada rentang tanggal filter.",
        compare: "Sumber sama dengan Kompulir Data · kategori Troublespot."
      };

      const months = ["Semua bulan", "Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
      const monthName = !scope.month || scope.month === "all" ? "Semua bulan" : (months[Number(scope.month)] || "Semua bulan");
      setText("hudPlace", place);
      setText("hudPeriod", scope.year + " · " + monthName);

      const briefBadge = document.getElementById("hudBriefBadge");
      const briefNote = document.getElementById("hudBriefNote");
      const badList = [];
      if (amanTone === "is-bad") badList.push("Keamanan (" + hudDec(amanRisk, 1) + ")");
      if (tertibTone === "is-bad") badList.push("Ketertiban (" + tertibText + ")");
      if (cfrTone === "is-bad") badList.push("Keselamatan (" + cfrText + ")");
      if (lancarTone === "is-bad") badList.push("Kelancaran (LOS " + lancar.los.code + ")");
      if (briefBadge) {
        briefBadge.textContent = badList.length ? badList.length + " Fokus Atensi" : "Terkendali";
        briefBadge.className = badList.length >= 2 ? "is-bad" : (badList.length === 1 ? "is-warn" : "is-good");
      }
      if (briefNote) {
        briefNote.textContent = badList.length
          ? badList.join(" & ") + " menjadi prioritas utama di " + place + ", sementara kelancaran tercatat LOS " + lancar.los.code + " (" + lancar.los.label.toLowerCase() + ")."
          : "Seluruh 4 indikator kinerja lalu lintas di " + place + " berada pada kategori terkendali untuk periode " + scope.year + ".";
      }

      const bars = document.getElementById("hudBreakdown");
      if (bars) {
        const items = [
          {
            view: "viewKeamanan",
            name: "Keamanan",
            sub: "Risiko Terlibat Laka",
            icon: "fa-shield-halved",
            accent: "#3b82f6",
            value: hudDec(amanRisk, 1) + " / 10",
            pct: Math.max(8, Math.min(100, Math.round(amanRisk * 10))),
            yoy: (amanYoy >= 0 ? "▲ +" : "▼ ") + hudDec(Math.abs(amanYoy), 1) + "%",
            yoyBad: amanYoy > 0,
            status: amanLabel,
            tone: amanTone
          },
          {
            view: "viewKetertiban",
            name: "Ketertiban",
            sub: "Rasio Pelanggaran Berisiko",
            icon: "fa-scale-balanced",
            accent: "#10b981",
            value: tertibText,
            pct: Math.max(8, Math.min(100, Math.round(tertib.ratio))),
            yoy: (tertibYoy >= 0 ? "▲ +" : "▼ ") + hudDec(Math.abs(tertibYoy), 1) + "%",
            yoyBad: tertibYoy > 0,
            status: tertibLabel,
            tone: tertibTone
          },
          {
            view: "viewKeselamatan",
            name: "Keselamatan",
            sub: "Case Fatality Rate",
            icon: "fa-heart-pulse",
            accent: "#f97316",
            value: cfrText,
            pct: Math.max(8, Math.min(100, Math.round((safety.cfr / 25) * 100))),
            yoy: (cfrYoy >= 0 ? "▲ +" : "▼ -") + hudDec(Math.abs(cfrYoy), 1) + "%",
            yoyBad: cfrYoy > 0,
            status: cfrLabel,
            tone: cfrTone
          },
          {
            view: "viewKelancaran",
            name: "Kelancaran",
            sub: "Tingkat Pelayanan Jalan",
            icon: "fa-gauge-high",
            accent: "#06b6d4",
            value: lancarText + " · LOS " + lancar.los.code,
            pct: Math.max(8, Math.min(100, Math.round(lancar.vcr * 100))),
            yoy: (lancarYoy >= 0 ? "▲ +" : "▼ -") + hudDec(Math.abs(lancarYoy), 1) + "%",
            yoyBad: lancarYoy > 1.5,
            status: lancar.los.label,
            tone: lancarTone
          }
        ];
        bars.innerHTML = items.map((item) => (
          "<li><button type=\"button\" class=\"ringkas-card\" data-hud-view=\"" + item.view + "\">"
          + "<div class=\"ringkas-card-top\">"
            + "<span class=\"ringkas-card-id\"><i class=\"fa-solid " + item.icon + "\" style=\"color:" + item.accent + "\"></i><b>" + item.name + "</b></span>"
            + "<span class=\"ringkas-card-right\"><span class=\"hud-pill " + item.tone + "\">" + item.status + "</span><i class=\"fa-solid fa-chevron-right ringkas-arrow\"></i></span>"
          + "</div>"
          + "<div class=\"ringkas-card-mid\">"
            + "<span class=\"ringkas-card-sub\">" + item.sub + "</span>"
            + "<strong class=\"ringkas-card-val\">" + item.value + "</strong>"
          + "</div>"
          + "<div class=\"ringkas-card-foot\">"
            + "<span class=\"ringkas-meter\"><i style=\"width:" + item.pct + "%;background:" + item.accent + "\"></i></span>"
            + "<em class=\"ringkas-yoy " + (item.yoyBad ? "is-bad" : "is-good") + "\">" + item.yoy + " vs " + prevYear + "</em>"
          + "</div>"
          + "</button></li>"
        )).join("");
      }

      const mix = document.getElementById("hudLanggar");
      if (mix) {
        const colors = ["#f97316", "#fb923c", "#f59e0b", "#0ea5e9", "#10b981"];
        const topShare = TERTIB_SEVEN[0].share || 0.31;
        mix.innerHTML = TERTIB_SEVEN.slice(0, 5).map((item, idx) => {
          const n = Math.round(tertib.risk * item.share);
          const pct = Math.round(item.share * 100);
          const w = Math.max(12, Math.round((item.share / topShare) * 100));
          return "<li>"
            + "<div class=\"ringkas-bar-row\">"
              + "<span>" + esc(item.label) + "</span>"
              + "<b>" + hudNum(n) + " <em>" + pct + "%</em></b>"
            + "</div>"
            + "<div class=\"ringkas-bar-track\"><i style=\"width:" + w + "%;background:" + colors[idx] + "\"></i></div>"
          + "</li>";
        }).join("");
      }

      const spark = document.getElementById("hudSpark");
      if (spark) {
        const jam = [26, 48, 86, 92, 70, 54, 49, 44, 51, 63, 88, 96, 82, 60, 41, 28];
        const scale = Math.max(0.55, Math.min(1.05, 0.72 + lancar.vcr * 0.9));
        spark.innerHTML = jam.map((n, idx) => {
          const h = Math.max(14, Math.min(100, Math.round(n * scale)));
          const peak = idx === 2 || idx === 3 || idx === 10 || idx === 11;
          const hour = String(6 + idx).padStart(2, "0") + ".00";
          return "<i class=\"" + (peak ? "is-peak" : "") + "\" style=\"height:" + h + "%;animation-delay:" + (idx * 22) + "ms\" title=\"Pukul " + hour + " · kepadatan " + h + "%\"></i>";
        }).join("");
      }

      const RANK_META = {
        aman: {
          col: "Skor Laka",
          desc: "Risiko Terlibat Laka",
          helpKey: "aman",
          title: "Arti Kolom: Skor Risiko Laka (Keamanan)",
          kicker: "Peringkat Keamanan · " + place,
          value: hudDec(amanRisk, 1) + " / 10",
          status: amanLabel,
          tone: amanTone,
          view: "viewKeamanan",
          meaning: "Angka ini adalah Skor Risiko Terlibat Kecelakaan (indikator Kinerja Keamanan) di tiap wilayah. Makin tinggi skornya, makin besar peluang pengguna jalan terlibat kecelakaan dan makin tinggi prioritas penanganan.",
          scale: "Skala 0 – 10: ≤ 1,0 Aman (hijau) · 1,1 – 4,4 Sedang (kuning) · ≥ 4,5 Rawan (merah).",
          compare: "Urutkan Tertinggi untuk melihat wilayah paling rawan, atau Terbaik untuk melihat wilayah paling aman."
        },
        tertib: {
          col: "HRVR",
          desc: "Rasio Pelanggaran Berisiko (%)",
          helpKey: "tertib",
          title: "Arti Kolom: HRVR / Pelanggaran Berisiko",
          kicker: "Peringkat Ketertiban · " + place,
          value: tertibText,
          status: tertibLabel,
          tone: tertibTone,
          view: "viewKetertiban",
          meaning: "HRVR (High-Risk Violation Ratio) adalah persentase 7 pelanggaran berisiko fatal (tanpa helm, tanpa sabuk, kecepatan, ponsel, melawan arus, truk angkut orang, DUI) terhadap total pelanggaran di tiap wilayah.",
          scale: "Rentang 0% – 100% (makin rendah makin tertib): ≤ 40% Baik · 40,1% – 69,9% Sedang · ≥ 70% Tinggi.",
          compare: "Urutkan Tertinggi untuk memprioritaskan penegakan ETLE & operasi ketertiban di wilayah terkait."
        },
        selamat: {
          col: "CFR",
          desc: "Case Fatality Rate (%)",
          helpKey: "selamat",
          title: "Arti Kolom: Case Fatality Rate (CFR)",
          kicker: "Peringkat Keselamatan · " + place,
          value: cfrText,
          status: cfrLabel,
          tone: cfrTone,
          view: "viewKeselamatan",
          meaning: "CFR (Case Fatality Rate) menunjukkan berapa persen kejadian kecelakaan lalu lintas yang berakibat korban meninggal dunia di tiap wilayah.",
          scale: "Makin rendah makin selamat: < 10% Terkendali · 10% – 14,9% Waspada · ≥ 15% Kritis.",
          compare: "Wilayah dengan CFR tinggi memerlukan respons medis cepat, rekayasa jalan, dan pengendalian kecepatan."
        },
        lancar: {
          col: "VCR",
          desc: "Tingkat Pelayanan Jalan (VCR)",
          helpKey: "lancar",
          title: "Arti Kolom: VCR / Tingkat Pelayanan Jalan",
          kicker: "Peringkat Kelancaran · " + place,
          value: lancarText + " · LOS " + lancar.los.code,
          status: lancar.los.label,
          tone: lancarTone,
          view: "viewKelancaran",
          meaning: "VCR (Volume-to-Capacity Ratio) membandingkan arus kendaraan terhadap kapasitas jalan di tiap wilayah. Makin kecil nilainya, arus lalu lintas makin lancar.",
          scale: "LOS A ≤ 0,20 sangat lancar · LOS B 0,21–0,44 lancar · LOS C–D ramai · LOS E–F padat hingga macet.",
          compare: "Urutkan Tertinggi untuk melihat wilayah dengan beban lalu lintas terpadat."
        }
      };
      const rankMeta = RANK_META[hudRankPillar] || RANK_META.aman;
      setText("hudWilayahMetric", rankMeta.col);
      setText("hudRankMetricDesc", rankMeta.desc);
      hudHelpMap.rankMetric = {
        kicker: rankMeta.kicker,
        title: rankMeta.title,
        value: rankMeta.value,
        status: rankMeta.status,
        tone: rankMeta.tone,
        view: rankMeta.view,
        meaning: rankMeta.meaning,
        scale: rankMeta.scale,
        compare: rankMeta.compare
      };

      const scopedPolresList = (poldaName) => {
        if (session && roleLevel(session) === "kota" && session.kota) return [session.kota];
        return typeof polresNamesFor === "function" ? polresNamesFor(poldaName) : [];
      };

      const list = document.getElementById("hudWilayah");
      if (list && typeof SAFE_POLDA !== "undefined") {
        const isPolres = scope.polda !== "all" && typeof polresNamesFor === "function";
        setText("hudWilayahUnit", isPolres ? "Polres" : "Polda");
        let rows = [];
        if (isPolres) {
          const names = scopedPolresList(scope.polda);
          const pRisk = amanRiskFor(scope.polda, scope.yearFactor);
          const pHrvr = tertibRatioFor(scope.polda, scope.yearFactor);
          const pRow = SAFE_POLDA.find((item) => item.provinces.includes(scope.polda));
          const pCfr = pRow && pRow.laka ? (pRow.md / pRow.laka) * 100 : safety.cfr;
          const pVcr = lancarVcrFor(scope.polda, scope.yearFactor);
          rows = (names.length ? names : ["Semua"]).map((name) => {
            const seed = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
            const risk = Math.round(pRisk * (0.62 + (seed % 40) / 100) * 100) / 100;
            const hrvr = Math.max(18.08, Math.min(98.86, Math.round(pHrvr * (0.84 + (seed % 28) / 100) * 100) / 100));
            const cfr = Math.max(4, Math.min(35, Math.round(pCfr * (0.78 + (seed % 38) / 100) * 100) / 100));
            const vcr = Math.max(0.015, Math.min(0.98, Math.round(pVcr * (0.78 + (seed % 42) / 100) * 1000) / 1000));
            return { key: name, label: displayPolresName(name), risk, hrvr, cfr, vcr, los: lancarLos(vcr) };
          });
        } else {
          rows = SAFE_POLDA.map((row) => {
            const prov = row.provinces[0];
            const risk = amanRiskFor(prov, scope.yearFactor);
            const hrvr = tertibRatioFor(prov, scope.yearFactor);
            const cfr = selamatCfrFor(prov, scope.yearFactor);
            const vcr = lancarVcrFor(prov, scope.yearFactor);
            return { key: prov, label: displayPoldaName(row.name), risk, hrvr, cfr, vcr, los: lancarLos(vcr) };
          });
        }
        const pickVal = (r) => (hudRankPillar === "tertib" ? r.hrvr : (hudRankPillar === "selamat" ? r.cfr : (hudRankPillar === "lancar" ? r.vcr : r.risk)));
        rows.sort((a, b) => (hudRegionSort === "high" ? pickVal(b) - pickVal(a) : pickVal(a) - pickVal(b)));
        const topRows = rows.slice(0, 10);

        list.innerHTML = topRows.map((row, idx) => {
          const on = (scope.polres !== "all" && row.key === scope.polres) || (scope.polres === "all" && row.key === scope.polda);
          let valText, tone, lbl;
          if (hudRankPillar === "tertib") {
            valText = hudDec(row.hrvr, 1) + "%";
            tone = row.hrvr <= 40 ? "is-good" : (row.hrvr >= 70 ? "is-bad" : "is-warn");
            lbl = row.hrvr <= 40 ? "Baik" : (row.hrvr >= 70 ? "Tinggi" : "Sedang");
          } else if (hudRankPillar === "selamat") {
            valText = hudDec(row.cfr, 1) + "%";
            tone = row.cfr < 10 ? "is-good" : (row.cfr >= 15 ? "is-bad" : "is-warn");
            lbl = row.cfr < 10 ? "Terkendali" : (row.cfr >= 15 ? "Kritis" : "Waspada");
          } else if (hudRankPillar === "lancar") {
            valText = hudDec(row.vcr, 3);
            tone = row.los.tone === "emerald" ? "is-good" : (row.los.tone === "red" ? "is-bad" : "is-warn");
            lbl = "LOS " + row.los.code;
          } else {
            valText = hudDec(row.risk, 2);
            tone = row.risk <= 1 ? "is-good" : (row.risk >= 4.5 ? "is-bad" : "is-warn");
            lbl = row.risk <= 1 ? "Aman" : (row.risk >= 4.5 ? "Rawan" : "Sedang");
          }
          const rankCls = idx < 3 ? "rank-num is-top" : "rank-num";
          const tip = "#" + (idx + 1) + " " + row.label + " · Skor Laka " + hudDec(row.risk, 2) + " · HRVR " + hudDec(row.hrvr, 1) + "% · CFR " + hudDec(row.cfr, 1) + "% · VCR " + hudDec(row.vcr, 3) + " (LOS " + row.los.code + ")";
          return "<tr" + (on ? " class=\"is-on\"" : "") + " data-hud-key=\"" + esc(row.key) + "\" title=\"" + esc(tip) + "\"><td><span class=\"" + rankCls + "\">" + (idx + 1) + "</span>" + esc(row.label) + "</td><td>" + valText + "</td><td><span class=\"map-aman-tag " + tone + "\">" + lbl + "</span></td></tr>";
        }).join("");
      }
      if (hudHelpActive && hudHelpMap[hudHelpActive]) {
        const activeBtn = host.querySelector('[data-hud-help="' + hudHelpActive + '"]');
        openHudHelp(hudHelpActive, activeBtn);
      }
    }

    function syncSlidingPill(group) {
      if (!group) return;
      const active = group.querySelector("button.is-on");
      if (!active) return;
      let pill = group.querySelector(":scope > .slide-pill");
      if (!pill) {
        pill = document.createElement("span");
        pill.className = "slide-pill";
        pill.setAttribute("aria-hidden", "true");
        group.insertBefore(pill, group.firstChild);
      }
      if (!active.offsetWidth) return;
      pill.style.width = active.offsetWidth + "px";
      pill.style.height = active.offsetHeight + "px";
      pill.style.transform = "translate(" + active.offsetLeft + "px, " + active.offsetTop + "px)";
    }

    function syncAllSlidingPills() {
      document.querySelectorAll(".map-theme-switch, .map-drawer-tabs, .map-aman-sort, .drawer-rank-pills").forEach(syncSlidingPill);
    }

    let hoveredMapPolda = "";

    function highlightMapPolda(name) {
      const next = name || "";
      if (hoveredMapPolda === next) return;
      hoveredMapPolda = next;
      styleMapBorders();
    }

    function highlightTablePolda(name) {
      const list = document.getElementById("hudWilayah");
      if (!list) return;
      list.querySelectorAll("tr.is-hover").forEach((tr) => tr.classList.remove("is-hover"));
      if (!name) return;
      const rows = list.querySelectorAll("tr[data-hud-key]");
      for (let i = 0; i < rows.length; i += 1) {
        if (rows[i].getAttribute("data-hud-key") === name) {
          rows[i].classList.add("is-hover");
          const drawer = document.getElementById("mapDrawer");
          if (drawer && drawer.classList.contains("is-open")) {
            rows[i].scrollIntoView({ block: "nearest", behavior: "smooth" });
          }
          break;
        }
      }
    }

    function bindGlassGlow() {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      document.querySelectorAll(".map-kpi-dock, #mapFilters").forEach((el) => {
        if (el.dataset.glowBound === "1") return;
        el.dataset.glowBound = "1";
        el.addEventListener("pointermove", (ev) => {
          const r = el.getBoundingClientRect();
          el.style.setProperty("--mx", Math.round(ev.clientX - r.left) + "px");
          el.style.setProperty("--my", Math.round(ev.clientY - r.top) + "px");
        }, { passive: true });
      });
    }

    function geoMainCentroid(geometry) {
      if (!geometry || !geometry.coordinates) return null;
      let bestRing = null;
      const inspectRing = (ring) => {
        if (!Array.isArray(ring) || !ring.length) return;
        if (!bestRing || ring.length > bestRing.length) bestRing = ring;
      };
      if (geometry.type === "Polygon") {
        inspectRing(geometry.coordinates[0]);
      } else if (geometry.type === "MultiPolygon") {
        geometry.coordinates.forEach((poly) => inspectRing(poly && poly[0]));
      }
      if (!bestRing || !bestRing.length) return null;
      let minLat = 90, maxLat = -90, minLng = 180, maxLng = -180;
      bestRing.forEach((pt) => {
        const lng = Number(pt[0]);
        const lat = Number(pt[1]);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
        if (lng < minLng) minLng = lng;
        if (lng > maxLng) maxLng = lng;
      });
      if (minLat > maxLat) return null;
      return { lat: (minLat + maxLat) / 2, lng: (minLng + maxLng) / 2 };
    }

    let radarOverlay = null;
    let radarHotspots = [];

    function paintRadarHotspots() {
      if (radarOverlay) {
        radarOverlay.setMap(null);
        radarOverlay = null;
      }
      radarHotspots = [];
    }

    function setMapDrawer(open, silentRefit) {
      const drawer = document.getElementById("mapDrawer");
      const toggle = document.getElementById("mapDrawerToggle");
      const hud = document.getElementById("mapHud");
      if (!drawer) return;
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
      if (hud) hud.classList.toggle("has-drawer-open", open);
      if (toggle) {
        toggle.classList.toggle("is-on", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      }
      if (open) {
        if (gisInfoWin && typeof closePoint === "function") closePoint();
        if (typeof closeAtlasClusterPopup === "function") closeAtlasClusterPopup();
        if (typeof closeIrsmmPopover === "function") closeIrsmmPopover();
        if (typeof setNewsFeedOpen === "function") setNewsFeedOpen(false, true);
        closeHudHelp();
        if (typeof setMapThemeDropdownOpen === "function") setMapThemeDropdownOpen(false);
        if (typeof closeAllFilterCombos === "function") closeAllFilterCombos();
        requestAnimationFrame(syncAllSlidingPills);
      } else if (hudHelpActive && (hudHelpActive.startsWith("sum") || hudHelpActive === "rankMetric")) {
        closeHudHelp();
      }
      if (!silentRefit && map && mapStyleLoaded && (!session || roleLevel(session) === "nasional")) {
        const poldaVal = (document.getElementById("mapPolda") || {}).value || "all";
        if (poldaVal === "all") fitIndonesiaHome(true);
      }
      if (typeof scheduleBadgeLayout === "function") {
        scheduleBadgeLayout();
        setTimeout(scheduleBadgeLayout, 280);
      }
    }

    function bindMapHud() {
      const hud = document.getElementById("mapHud");
      if (!hud || hud.dataset.bound === "1") return;
      hud.dataset.bound = "1";
      bindGlassGlow();
      document.querySelectorAll("#mapLegendWrap .map-legend-check input").forEach((input) => {
        input.addEventListener("click", (event) => event.stopPropagation());
        input.addEventListener("change", () => {
          if (input.id === "legendLayerOperator") {
            const gisBox = document.getElementById("gisGangguan");
            if (gisBox && gisBox.checked !== input.checked) gisBox.checked = input.checked;
            if (typeof applyGisScope === "function") applyGisScope();
          }
          applyMapLegendLayers();
          syncLegendOverlayToggles();
          paintPolresEmblems();
        });
      });
      document.querySelectorAll(".map-legend-body, .map-iku-body").forEach((el) => {
        el.addEventListener("wheel", (event) => {
          if (el.scrollHeight <= el.clientHeight + 1) return;
          event.stopPropagation();
        }, { passive: true, capture: true });
      });
      syncLegendOverlayToggles();
      requestAnimationFrame(syncAllSlidingPills);
      window.addEventListener("resize", syncAllSlidingPills, { passive: true });

      const wilBody = document.getElementById("hudWilayah");
      if (wilBody) {
        wilBody.addEventListener("mouseover", (event) => {
          const row = event.target.closest("tr[data-hud-key]");
          if (!row) return;
          if (mapHudScope().polda !== "all") return;
          highlightMapPolda(row.getAttribute("data-hud-key"));
        });
        wilBody.addEventListener("mouseleave", () => {
          highlightMapPolda("");
        });
      }

      hud.addEventListener("click", (event) => {
        const zoomBtn = event.target.closest("[data-map-zoom]");
        if (zoomBtn && map) {
          const act = zoomBtn.getAttribute("data-map-zoom");
          if (act === "in") map.zoomIn({ duration: 300 });
          else if (act === "out") map.zoomOut({ duration: 300 });
          else if (act === "reset") {
            resetMapHomeView();
          }
          return;
        }
        if (event.target.closest("#map3dToggle")) {
          tacticalAuto3d = false;
          map3dOn = !map3dOn;
          applyMap3d();
          return;
        }
        const camBtn = event.target.closest("[data-map-3d]");
        if (camBtn && map) {
          const act = camBtn.getAttribute("data-map-3d");
          tacticalAuto3d = false;
          if (!map3dOn) map3dOn = true;
          const curPitch = typeof map.getPitch === "function" ? map.getPitch() : map3dTilt;
          const curBear = typeof map.getBearing === "function" ? map.getBearing() : map3dRot;
          if (act === "tilt") map3dTilt = curPitch < 32 ? 42 : (curPitch < 54 ? 58 : 26);
          else if (act === "rotLeft") map3dRot = curBear - 28;
          else if (act === "rotRight") map3dRot = curBear + 28;
          applyMap3d();
          return;
        }
        if (event.target.closest("#mapThemeBtn")) {
          const dd = document.getElementById("mapThemeDropdown");
          setMapThemeDropdownOpen(dd ? !dd.classList.contains("is-open") : false);
          return;
        }
        const themeBtn = event.target.closest("[data-map-theme]");
        if (themeBtn) {
          applyMapTheme(themeBtn.getAttribute("data-map-theme"));
          return;
        }
        if (event.target.closest("#mapKpiDockToggle")) {
          const dock = document.getElementById("mapKpiDock");
          const btn = document.getElementById("mapKpiDockToggle");
          if (dock && btn) {
            const min = dock.classList.toggle("is-minimized");
            btn.setAttribute("aria-expanded", min ? "false" : "true");
            btn.title = min ? "Bentangkan bar 4 Pilar" : "Ringkas bar 4 Pilar";
            if (typeof scheduleBadgeLayout === "function") {
              scheduleBadgeLayout();
              setTimeout(scheduleBadgeLayout, 220);
            }
          }
          return;
        }
        if (event.target.closest("#mapDrawerToggle")) {
          const drawer = document.getElementById("mapDrawer");
          setMapDrawer(drawer ? !drawer.classList.contains("is-open") : false);
          return;
        }
        if (event.target.closest("#mapDrawerClose")) {
          setMapDrawer(false);
          return;
        }
        const tabBtn = event.target.closest("[data-drawer-tab]");
        if (tabBtn) {
          const tab = tabBtn.getAttribute("data-drawer-tab");
          hud.querySelectorAll("[data-drawer-tab]").forEach((btn) => {
            btn.classList.toggle("is-on", btn === tabBtn);
          });
          syncSlidingPill(tabBtn.closest(".map-drawer-tabs"));
          const pWil = document.getElementById("drawerTabWilayah");
          const pRing = document.getElementById("drawerTabRingkasan");
          if (pWil) pWil.classList.toggle("hidden-section", tab !== "wilayah");
          if (pRing) pRing.classList.toggle("hidden-section", tab !== "ringkasan");
          if (tab === "wilayah") requestAnimationFrame(syncAllSlidingPills);
          return;
        }
        if (event.target.closest("#hudHelpClose")) {
          closeHudHelp();
          return;
        }
        const helpBtn = event.target.closest("[data-hud-help]");
        if (helpBtn) {
          event.stopPropagation();
          const key = helpBtn.getAttribute("data-hud-help");
          if (hudHelpActive === key) closeHudHelp();
          else openHudHelp(key, helpBtn);
          return;
        }
        if (event.target.closest("#mapActivePillarBanner")) {
          const order = ["aman", "tertib", "selamat", "lancar"];
          const curIdx = Math.max(0, order.indexOf(hudRankPillar));
          const next = order[(curIdx + 1) % order.length];
          setMapPillar(next, true);
          return;
        }
        if (event.target.closest("#mapLegendFold, .map-legend-bar-head")) {
          const wrap = document.getElementById("mapLegendWrap");
          const foldBtn = document.getElementById("mapLegendFold");
          if (wrap) {
            const folded = wrap.classList.toggle("is-folded");
            if (folded) closeLegendMenu();
            if (foldBtn) {
              foldBtn.setAttribute("aria-expanded", folded ? "false" : "true");
              foldBtn.title = folded ? "Tampilkan Keterangan Peta" : "Sembunyikan Keterangan Peta";
            }
            if (map && mapStyleLoaded && (!session || roleLevel(session) === "nasional")) {
              const poldaVal = (document.getElementById("mapPolda") || {}).value || "all";
              if (poldaVal === "all") fitIndonesiaHome(true);
            }
          }
          return;
        }
        if (event.target.closest("#mapLegendBtn")) {
          const wrap = document.getElementById("mapLegendWrap");
          const btn = document.getElementById("mapLegendBtn");
          const menu = document.getElementById("mapLegendMenu");
          if (wrap) {
            const open = !wrap.classList.contains("is-open");
            wrap.classList.toggle("is-open", open);
            if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
            if (menu) menu.setAttribute("aria-hidden", open ? "false" : "true");
          }
          return;
        }
        const choroBtn = event.target.closest("[data-choro-pillar]");
        if (choroBtn) {
          setMapPillar(choroBtn.getAttribute("data-choro-pillar") || "aman", true);
          closeLegendMenu();
          return;
        }
        const pillarBtn = event.target.closest("[data-hud-pillar]");
        if (pillarBtn) {
          setMapPillar(pillarBtn.getAttribute("data-hud-pillar") || "aman", false);
          return;
        }
        const sortBtn = event.target.closest("[data-hud-sort]");
        if (sortBtn) {
          hudRegionSort = sortBtn.getAttribute("data-hud-sort") || "high";
          hud.querySelectorAll("[data-hud-sort]").forEach((btn) => {
            btn.classList.toggle("is-on", btn === sortBtn);
          });
          syncSlidingPill(sortBtn.closest(".map-aman-sort"));
          paintMapHud();
          return;
        }
        if (event.target.closest("#summaryVizToggle")) {
          const btn = document.getElementById("summaryVizToggle");
          const body = document.getElementById("summaryVizBody");
          const card = btn ? btn.closest(".summary-viz-card") : null;
          if (btn && body) {
            const open = body.classList.toggle("hidden-section") === false;
            btn.setAttribute("aria-expanded", open ? "true" : "false");
            if (card) card.classList.toggle("is-collapsed", !open);
          }
          return;
        }
        const dpToggle = event.target.closest("[data-dp-toggle]");
        if (dpToggle) {
          const group = dpToggle.closest(".dp-group");
          if (group) {
            const open = group.classList.toggle("is-open");
            dpToggle.setAttribute("aria-expanded", open ? "true" : "false");
            if (typeof syncDataPrimaryUi === "function") syncDataPrimaryUi();
          }
          return;
        }
        const detailBtn = event.target.closest("[data-primary-detail]");
        if (detailBtn && typeof openLeaf === "function") {
          const leafId = detailBtn.getAttribute("data-primary-detail");
          closeHudHelp();
          if (typeof canOpen === "function" && !canOpen(leafId)) {
            if (typeof switchOperatorView === "function" && canOpen("viewKelancaran")) switchOperatorView("viewKelancaran");
            return;
          }
          openLeaf(leafId, "show");
          return;
        }
        const kpiSelectBtn = event.target.closest("[data-kpi-select]");
        if (kpiSelectBtn) {
          closeHudHelp();
          setMapPillar(kpiSelectBtn.getAttribute("data-kpi-select") || "aman", true);
          return;
        }
        const dpStratBtn = event.target.closest("[data-dp-st-fac]");
        if (dpStratBtn && typeof openStrategicCategory === "function") {
          closeHudHelp();
          openStrategicCategory(dpStratBtn.getAttribute("data-dp-st-kat") || "all", "", dpStratBtn.getAttribute("data-dp-st-fac") || "all");
          return;
        }
        const hudStratBtn = event.target.closest("[data-hud-st-fac], #hudStrategicOpenBtn");
        if (hudStratBtn && typeof openStrategicCategory === "function") {
          closeHudHelp();
          openStrategicCategory(hudStratBtn.getAttribute("data-hud-st-kat") || "all", "", hudStratBtn.getAttribute("data-hud-st-fac") || "all");
          return;
        }
        const viewBtn = event.target.closest("[data-hud-view]");
        if (viewBtn && typeof switchOperatorView === "function") {
          event.stopPropagation();
          closeHudHelp();
          switchOperatorView(viewBtn.getAttribute("data-hud-view"));
          return;
        }
        const item = event.target.closest("[data-hud-key]");
        if (!item) return;
        const key = item.getAttribute("data-hud-key");
        const polda = document.getElementById("mapPolda");
        const polres = document.getElementById("mapPolres");
        const scope = mapHudScope();
        if (scope.polda !== "all" && polres && !polres.disabled) {
          polres.value = key;
          polres.dispatchEvent(new Event("change", { bubbles: true }));
          return;
        }
        if (!polda || polda.disabled) return;
        polda.value = key;
        polda.dispatchEvent(new Event("change", { bubbles: true }));
      });
      document.addEventListener("click", (event) => {
        if (!event.target.closest("#mapLegendWrap")) closeLegendMenu();
        if (!event.target.closest("#mapThemeDropdown")) setMapThemeDropdownOpen(false);
        if (!hudHelpActive) return;
        if (event.target.closest("#hudHelpPop") || event.target.closest("[data-hud-help]")) return;
        closeHudHelp();
      });
      document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        closeLegendMenu();
        setMapThemeDropdownOpen(false);
        if (hudHelpActive) closeHudHelp();
        else setMapDrawer(false);
      });
      syncMapLegendUi();
      applyMap3d();
    }

    function paintMapBorders() {
      if (!map || !mapStyleLoaded) return;
      const draw = (geo) => {
        try {
          if (!geo || !geo.features) return;
          rawPoldaGeo = geo;
          if (!map.getSource("arsy-poldas")) {
            const enriched = buildEnrichedPoldaGeo();
            const polresGeo = buildEnrichedPolresGeo();
            map.addSource("arsy-poldas", {
              type: "geojson",
              data: enriched
            });
            map.addSource("arsy-polres", {
              type: "geojson",
              data: polresGeo || { type: "FeatureCollection", features: [] }
            });
            map.addSource("arsy-polres-mask", {
              type: "geojson",
              data: { type: "FeatureCollection", features: [] }
            });
            map.addLayer({
              id: "arsy-polres-mask",
              type: "fill",
              source: "arsy-polres-mask",
              layout: { visibility: "none" },
              paint: {
                "fill-color": "#020617",
                "fill-opacity": 0.36
              }
            });
            map.addLayer({
              id: "arsy-polres-tactical-fill",
              type: "fill",
              source: "arsy-polres",
              layout: { visibility: "none" },
              paint: {
                "fill-color": ["get", "fill"],
                "fill-opacity": 0.16
              }
            });
            map.addLayer({
              id: "arsy-polres-fill",
              type: "fill",
              source: "arsy-polres",
              layout: { visibility: "none" },
              paint: {
                "fill-color": ["get", "fill"],
                "fill-opacity": 0.4
              }
            });
            map.addLayer({
              id: "arsy-polres-glow",
              type: "line",
              source: "arsy-polres",
              layout: { visibility: "none" },
              paint: {
                "line-color": ["get", "fill"],
                "line-width": 11,
                "line-blur": 6,
                "line-opacity": 0.72
              }
            });
            map.addLayer({
              id: "arsy-polres-tactical-line",
              type: "line",
              source: "arsy-polres",
              layout: { visibility: "none", "line-join": "round", "line-cap": "round" },
              paint: {
                "line-color": "#ffffff",
                "line-width": 2.4,
                "line-opacity": 0.96
              }
            });
            map.addLayer({
              id: "arsy-poldas-fill",
              type: "fill",
              source: "arsy-poldas",
              paint: {
                "fill-color": ["get", "fill"],
                "fill-opacity": 0.46
              }
            });
            map.addLayer({
              id: "arsy-poldas-glow",
              type: "line",
              source: "arsy-poldas",
              paint: {
                "line-color": ["get", "fill"],
                "line-width": ["case", ["==", ["get", "selected"], 1], 8, 3.6],
                "line-blur": 4,
                "line-opacity": ["case", ["==", ["get", "dim"], 1], 0.08, 0.54]
              }
            });
            map.addLayer({
              id: "arsy-poldas-plinth",
              type: "fill-extrusion",
              source: "arsy-poldas",
              paint: {
                "fill-extrusion-color": "#334155",
                "fill-extrusion-height": ["get", "plinthH"],
                "fill-extrusion-base": 0,
                "fill-extrusion-opacity": 0.9,
                "fill-extrusion-vertical-gradient": true
              }
            });
            map.addLayer({
              id: "arsy-poldas-extrude",
              type: "fill-extrusion",
              source: "arsy-poldas",
              paint: {
                "fill-extrusion-color": ["get", "fill"],
                "fill-extrusion-height": ["get", "height"],
                "fill-extrusion-base": ["get", "plinthH"],
                "fill-extrusion-opacity": 0.72,
                "fill-extrusion-vertical-gradient": true
              }
            });
            map.addLayer({
              id: "arsy-polres-extrude",
              type: "fill-extrusion",
              source: "arsy-polres",
              paint: {
                "fill-extrusion-color": ["get", "fill"],
                "fill-extrusion-height": ["get", "height"],
                "fill-extrusion-base": ["get", "plinthH"],
                "fill-extrusion-opacity": 0.74,
                "fill-extrusion-vertical-gradient": true
              }
            });
            map.on("mousemove", "arsy-poldas-extrude", (e) => {
              const selP = (document.getElementById("mapPolda") || {}).value || "all";
              if (selP !== "all" || !e.features || !e.features.length) return;
              const pName = (e.features[0].properties || {}).name;
              if (!pName) return;
              map.getCanvas().style.cursor = "pointer";
              if (hoveredMapPolda !== pName) {
                hoveredMapPolda = pName;
                hoveredMapPolres = "";
                styleMapBorders();
                highlightTablePolda(pName);
              }
              placeMapBorderTip(e.originalEvent, pName, "");
            });
            map.on("mouseleave", "arsy-poldas-extrude", () => {
              const selP = (document.getElementById("mapPolda") || {}).value || "all";
              if (selP !== "all") return;
              map.getCanvas().style.cursor = "";
              if (hoveredMapPolda) {
                hoveredMapPolda = "";
                styleMapBorders();
              }
              highlightTablePolda("");
              placeMapBorderTip(null, "");
            });
            map.on("click", "arsy-poldas-extrude", (e) => {
              const selP = (document.getElementById("mapPolda") || {}).value || "all";
              if (selP !== "all" || !e.features || !e.features.length) return;
              if (e.originalEvent && e.originalEvent.target && e.originalEvent.target.closest && e.originalEvent.target.closest(".arsy-pin-wrap, .arsy-ml-popup")) return;
              const pName = (e.features[0].properties || {}).name;
              const select = document.getElementById("mapPolda");
              if (!pName || !select || select.disabled) return;
              openMapKinerjaPanel({ polda: pName, polres: "" });
              select.value = pName;
              select.dispatchEvent(new Event("change", { bubbles: true }));
            });
            map.addLayer({
              id: "arsy-polres-outline",
              type: "line",
              source: "arsy-polres",
              paint: {
                "line-color": "#ffffff",
                "line-width": ["case", ["==", ["get", "selected"], 1], 1.8, 1],
                "line-opacity": ["case", ["==", ["get", "dim"], 1], 0.16, 0.82]
              }
            });
            map.addLayer({
              id: "arsy-poldas-outline",
              type: "line",
              source: "arsy-poldas",
              paint: {
                "line-color": "#ffffff",
                "line-width": ["case", ["==", ["get", "selected"], 1], 2.6, 1.3],
                "line-opacity": ["case", ["==", ["get", "dim"], 1], 0.25, 0.94]
              }
            });
            map.on("mousemove", "arsy-polres-extrude", (e) => {
              if (!e.features || !e.features.length) return;
              const props = e.features[0].properties || {};
              const pName = props.polda;
              const rName = props.polres;
              const rKey = props.key || "";
              if (!pName) return;
              map.getCanvas().style.cursor = "pointer";
              if (hoveredMapPolda !== pName || hoveredMapPolres !== rKey) {
                hoveredMapPolda = pName;
                hoveredMapPolres = rKey;
                styleMapBorders();
                highlightTablePolda(pName);
              }
              placeMapBorderTip(e.originalEvent, pName, rName);
            });
            map.on("mouseleave", "arsy-polres-extrude", () => {
              map.getCanvas().style.cursor = "";
              if (hoveredMapPolda || hoveredMapPolres) {
                hoveredMapPolda = "";
                hoveredMapPolres = "";
                styleMapBorders();
              }
              highlightTablePolda("");
              placeMapBorderTip(null, "");
            });
            map.on("click", "arsy-polres-extrude", (e) => {
              if (e.originalEvent && e.originalEvent.target && e.originalEvent.target.closest && e.originalEvent.target.closest(".arsy-pin-wrap, .arsy-ml-popup")) return;
              if (!e.features || !e.features.length) return;
              const props = e.features[0].properties || {};
              const name = props.polda;
              const polresName = props.polres;
              const select = document.getElementById("mapPolda");
              const polSel = document.getElementById("mapPolres");
              if (!name || !select) return;
              openMapKinerjaPanel({ polda: name, polres: polresName || "" });
              if (!select.disabled && select.value !== name) {
                select.value = name;
                select.dispatchEvent(new Event("change", { bubbles: true }));
              } else if (select.disabled && select.value !== name) {
                return;
              }
              if (polresName && polSel && !polSel.disabled && [...polSel.options].some((o) => o.value === polresName)) {
                polSel.value = polresName;
                polSel.dispatchEvent(new Event("change", { bubbles: true }));
              }
            });
            const onFillMove = (e) => {
              const layers = ["arsy-polres-fill", "arsy-poldas-fill"].filter((id) => map.getLayer(id) && map.getLayoutProperty(id, "visibility") !== "none");
              if (!layers.length) return;
              const hits = map.queryRenderedFeatures(e.point, { layers });
              if (!hits.length) {
                if (hoveredMapPolda || hoveredMapPolres) {
                  hoveredMapPolda = "";
                  hoveredMapPolres = "";
                  styleMapBorders();
                  highlightTablePolda("");
                }
                placeMapBorderTip(null, "");
                map.getCanvas().style.cursor = "";
                return;
              }
              const props = hits[0].properties || {};
              const pName = props.polda || props.name || "";
              const rName = props.polres || "";
              const rKey = props.key || "";
              if (!pName) return;
              map.getCanvas().style.cursor = "pointer";
              if (hoveredMapPolda !== pName || hoveredMapPolres !== rKey) {
                hoveredMapPolda = pName;
                hoveredMapPolres = rKey;
                styleMapBorders();
                highlightTablePolda(pName);
                if (typeof syncRankHover === "function") syncRankHover();
              }
              placeMapBorderTip(e.originalEvent, pName, rName);
            };
            map.on("mousemove", onFillMove);
            map.on("click", (e) => {
              const layers = ["arsy-polres-fill", "arsy-poldas-fill"].filter((id) => map.getLayer(id) && map.getLayoutProperty(id, "visibility") !== "none");
              if (!layers.length) return;
              if (e.originalEvent && e.originalEvent.target && e.originalEvent.target.closest && e.originalEvent.target.closest(".arsy-pin-wrap, .arsy-ml-popup, .map-filter-menu, .map-rank-row")) return;
              const hits = map.queryRenderedFeatures(e.point, { layers });
              if (!hits.length) return;
              const props = hits[0].properties || {};
              const name = props.polda || props.name || "";
              const polresName = props.polres || "";
              const select = document.getElementById("mapPolda");
              const polSel = document.getElementById("mapPolres");
              if (!name || !select) return;
              if (polresName) {
                openMapKinerjaPanel({ polda: name, polres: polresName });
                if (!select.disabled && select.value !== name) {
                  select.value = name;
                  select.dispatchEvent(new Event("change", { bubbles: true }));
                }
                if (polSel && !polSel.disabled && [...polSel.options].some((option) => option.value === polresName)) {
                  polSel.value = polresName;
                  polSel.dispatchEvent(new Event("change", { bubbles: true }));
                }
                return;
              }
              if ((document.getElementById("mapPolda") || {}).value !== "all") return;
              if (select.disabled) return;
              openMapKinerjaPanel({ polda: name, polres: "" });
              select.value = name;
              select.dispatchEvent(new Event("change", { bubbles: true }));
            });
            mapBorderReady = true;
          }
          styleMapBorders();
          paintMapCorridors();
          paintRadarHotspots();
          if (typeof syncGisFromLive === "function") syncGisFromLive();
        } catch (err) {
          window._arsyBorderErr = String(err && err.stack ? err.stack : err);
          console.error("ARSY 3D borders:", err);
        }
      };
      if (rawPoldaGeo && rawPoldaGeo.features) {
        draw(rawPoldaGeo);
        return;
      }
      if (typeof safeGeo !== "undefined" && safeGeo && safeGeo.features) {
        draw(safeGeo);
        return;
      }
      fetch("img/wilayah/polda.geojson")
        .then((r) => r.json())
        .then((data) => {
          if (data && data.features) draw(data);
        })
        .catch((err) => {
          window._arsyBorderErr = String(err && err.stack ? err.stack : err);
          console.error("ARSY 3D geo fetch:", err);
        });
    }

    const ARSY_CORRIDORS = {
      type: "FeatureCollection",
      features: [
        // 1. Jalan Tol Nasional (tol)
        { type: "Feature", properties: { kind: "tol", flow: "padat", flowLabel: "Padat Merayap · 38 km/j", name: "Tol Trans-Sumatra (JTTS)", desc: "Bakauheni – Terbanggi Besar – Palembang – Pekanbaru – Medan – Binjai – Sigli" }, geometry: { type: "LineString", coordinates: [[105.75, -5.87], [105.26, -5.43], [105.20, -4.85], [104.75, -2.99], [103.61, -1.61], [101.45, 0.51], [100.35, 1.67], [99.16, 2.97], [98.67, 3.59], [97.14, 5.18], [95.96, 5.38]] } },
        { type: "Feature", properties: { kind: "tol", flow: "macet", flowLabel: "Bottleneck / Padat · 22 km/j", name: "Tol Trans-Jawa", desc: "Merak – Tangerang – Jakarta – Cikampek – Cipali – Semarang – Solo – Ngawi – Surabaya – Probolinggo" }, geometry: { type: "LineString", coordinates: [[105.99, -5.93], [106.45, -6.18], [106.85, -6.21], [107.45, -6.41], [108.56, -6.71], [109.67, -6.89], [110.42, -6.99], [110.82, -7.56], [111.45, -7.42], [112.15, -7.55], [112.75, -7.26], [113.22, -7.75], [113.85, -7.86]] } },
        { type: "Feature", properties: { kind: "tol", flow: "macet", flowLabel: "Padat Puncak · 26 km/j", name: "Tol Cipularang & Cisumdawu", desc: "Jakarta – Purwakarta – Bandung – Sumedang – Kertajati" }, geometry: { type: "LineString", coordinates: [[106.85, -6.21], [107.44, -6.55], [107.61, -6.91], [107.92, -6.84], [108.16, -6.66]] } },
        { type: "Feature", properties: { kind: "tol", flow: "lancar", flowLabel: "Arus Lancar · 78 km/j", name: "Tol Balikpapan – IKN – Samarinda", desc: "Balikpapan – Nusantara (IKN) – Samboja – Samarinda" }, geometry: { type: "LineString", coordinates: [[116.83, -1.27], [116.71, -0.97], [116.96, -0.82], [117.15, -0.50]] } },
        { type: "Feature", properties: { kind: "tol", flow: "padat", flowLabel: "Arus Ramai · 44 km/j", name: "Tol Bali Mandara & Mengwi", desc: "Gilimanuk – Mengwi – Denpasar – Nusa Dua" }, geometry: { type: "LineString", coordinates: [[114.44, -8.16], [114.88, -8.44], [115.17, -8.56], [115.22, -8.75]] } },
        { type: "Feature", properties: { kind: "tol", flow: "lancar", flowLabel: "Arus Lancar · 68 km/j", name: "Tol Makassar – Maros & Manado – Bitung", desc: "Akses cepat Makassar – Bandara Hasanuddin – Maros" }, geometry: { type: "LineString", coordinates: [[119.43, -5.14], [119.55, -5.06], [119.57, -5.00]] } },
        { type: "Feature", properties: { kind: "tol", flow: "lancar", flowLabel: "Arus Lancar · 72 km/j", name: "Tol Manado – Bitung", desc: "Manado – Airmadidi – Pelabuhan Bitung" }, geometry: { type: "LineString", coordinates: [[124.84, 1.48], [124.98, 1.43], [125.18, 1.44]] } },
        { type: "Feature", properties: { kind: "tol", flow: "macet", flowLabel: "Bottleneck Simpang · 18 km/j", name: "Tol Dalam Kota & JORR", desc: "Tomang – Semanggi – Cawang – Pondok Indah – Pasar Rebo – Cikunir" }, geometry: { type: "LineString", coordinates: [[106.79, -6.17], [106.82, -6.22], [106.87, -6.25], [106.78, -6.29], [106.85, -6.30], [106.95, -6.26]] } },
        { type: "Feature", properties: { kind: "tol", flow: "padat", flowLabel: "Padat Komuter · 34 km/j", name: "Tol Jagorawi (Jakarta – Bogor)", desc: "Cawang – TMII – Cibubur – Cimanggis – Sentul – Bogor" }, geometry: { type: "LineString", coordinates: [[106.873, -6.249], [106.885, -6.305], [106.892, -6.372], [106.878, -6.445], [106.854, -6.540], [106.818, -6.602]] } },
        { type: "Feature", properties: { kind: "tol", flow: "macet", flowLabel: "Bottleneck Margonda · 21 km/j", name: "Tol Cinere – Jagorawi (Cijago)", desc: "Limo – Cinere – Kukusan – Margonda – Juanda – Cimanggis" }, geometry: { type: "LineString", coordinates: [[106.768, -6.342], [106.795, -6.356], [106.826, -6.364], [106.856, -6.372], [106.889, -6.382]] } },
        { type: "Feature", properties: { kind: "tol", flow: "lancar", flowLabel: "Arus Lancar · 74 km/j", name: "Tol Depok – Antasari (Desari)", desc: "Antasari – Brigif – Krukut – Sawangan – Citayam – Bojonggede" }, geometry: { type: "LineString", coordinates: [[106.809, -6.292], [106.804, -6.338], [106.796, -6.374], [106.784, -6.404], [106.774, -6.448]] } },
        // 2. Jalan Arteri Nasional & Koridor Kota (arteri)
        { type: "Feature", properties: { kind: "arteri", flow: "macet", flowLabel: "Macet Puncak · 19 km/j", name: "Arteri Margonda Raya – Lenteng Agung", desc: "Depok Lama – ITC Margonda – UI – Lenteng Agung – Pasar Minggu" }, geometry: { type: "LineString", coordinates: [[106.821, -6.404], [106.829, -6.386], [106.833, -6.368], [106.832, -6.346], [106.836, -6.318], [106.842, -6.286]] } },
        { type: "Feature", properties: { kind: "arteri", flow: "padat", flowLabel: "Arus Padat · 31 km/j", name: "Arteri Ir. H. Juanda – Siliwangi – Tole Iskandar", desc: "Cipayung – Kemakmuran – Juanda – Sukmajaya – Simpang Depok" }, geometry: { type: "LineString", coordinates: [[106.806, -6.418], [106.826, -6.401], [106.842, -6.382], [106.854, -6.373], [106.868, -6.392]] } },
        { type: "Feature", properties: { kind: "arteri", flow: "padat", flowLabel: "Arus Logistik · 33 km/j", name: "Arteri Raya Bogor (Cijantung – Cibinong)", desc: "Pasar Rebo – Cijantung – Cimanggis – Cilodong – Cibinong" }, geometry: { type: "LineString", coordinates: [[106.860, -6.312], [106.866, -6.348], [106.869, -6.384], [106.862, -6.418], [106.848, -6.462]] } },
        { type: "Feature", properties: { kind: "arteri", flow: "macet", flowLabel: "Bottleneck Sawangan · 22 km/j", name: "Arteri Sawangan – Bojongsari – Parung", desc: "Pancoran Mas – Tugu Sawangan – Cinangka – Bojongsari" }, geometry: { type: "LineString", coordinates: [[106.821, -6.398], [106.794, -6.397], [106.766, -6.403], [106.738, -6.412]] } },
        { type: "Feature", properties: { kind: "arteri", flow: "lancar", flowLabel: "Arus Lancar · 58 km/j", name: "Koridor Sudirman – Thamrin – Gajah Mada", desc: "Blok M – Senayan – Sudirman – Monas – Harmoni" }, geometry: { type: "LineString", coordinates: [[106.800, -6.244], [106.814, -6.220], [106.823, -6.195], [106.822, -6.168]] } },
        { type: "Feature", properties: { kind: "arteri", flow: "padat", flowLabel: "Arus Kota · 34 km/j", name: "Arteri Pasteur – Dago – Asia Afrika Bandung", desc: "Tol Pasteur – Cihampelas – Dago – Gedung Sate – Asia Afrika" }, geometry: { type: "LineString", coordinates: [[107.574, -6.890], [107.604, -6.892], [107.614, -6.902], [107.610, -6.921]] } },
        { type: "Feature", properties: { kind: "arteri", flow: "padat", flowLabel: "Arus Kota · 36 km/j", name: "Arteri Ahmad Yani – Darmo – Tunjungan Surabaya", desc: "Waru – Ahmad Yani – Wonokromo – Darmo – Tunjungan" }, geometry: { type: "LineString", coordinates: [[112.732, -7.350], [112.736, -7.316], [112.738, -7.289], [112.738, -7.262]] } },
        { type: "Feature", properties: { kind: "arteri", flow: "lancar", flowLabel: "Arus Lancar · 54 km/j", name: "Arteri Lintas Barat Sumatra", desc: "Banda Aceh – Meulaboh – Sibolga – Padang – Bengkulu – Bandar Lampung" }, geometry: { type: "LineString", coordinates: [[95.32, 5.55], [96.13, 4.14], [97.82, 2.38], [98.78, 1.74], [100.36, -0.95], [101.12, -2.35], [102.27, -3.79], [103.90, -5.19], [105.26, -5.43]] } },
        { type: "Feature", properties: { kind: "arteri", flow: "padat", flowLabel: "Arus Padat · 35 km/j", name: "Arteri Lintas Tengah Sumatra", desc: "Medan – Pematangsiantar – Bukittinggi – Muaro Bungo – Lubuklinggau – Lahat" }, geometry: { type: "LineString", coordinates: [[98.67, 3.59], [99.06, 2.96], [99.27, 1.38], [100.37, -0.31], [102.11, -1.49], [102.86, -3.29], [103.54, -3.79], [105.26, -5.43]] } },
        { type: "Feature", properties: { kind: "arteri", flow: "macet", flowLabel: "Bottleneck Logistik · 20 km/j", name: "Arteri Pantura Jawa", desc: "Serang – Jakarta – Karawang – Cirebon – Tegal – Semarang – Kudus – Tuban – Surabaya" }, geometry: { type: "LineString", coordinates: [[106.15, -6.12], [106.83, -6.14], [107.30, -6.28], [108.55, -6.70], [109.13, -6.86], [110.42, -6.96], [110.84, -6.80], [112.06, -6.90], [112.74, -7.25]] } },
        { type: "Feature", properties: { kind: "arteri", flow: "padat", flowLabel: "Arus Padat · 36 km/j", name: "Arteri Selatan Jawa (Pansela)", desc: "Sukabumi – Bandung – Tasikmalaya – Purwokerto – Yogyakarta – Pacitan – Malang – Banyuwangi" }, geometry: { type: "LineString", coordinates: [[106.93, -6.92], [107.61, -6.91], [108.22, -7.33], [109.24, -7.42], [110.37, -7.80], [111.10, -8.19], [112.63, -7.98], [113.70, -8.17], [114.37, -8.22]] } },
        { type: "Feature", properties: { kind: "arteri", flow: "lancar", flowLabel: "Arus Lancar · 62 km/j", name: "Arteri Trans-Kalimantan Selatan & Tengah", desc: "Pontianak – Sintang – Palangka Raya – Banjarmasin – Tanah Bumbu – Balikpapan" }, geometry: { type: "LineString", coordinates: [[109.34, -0.03], [111.49, 0.07], [112.95, -1.35], [113.92, -2.21], [114.59, -3.32], [115.98, -3.38], [116.18, -2.18], [116.83, -1.27]] } },
        { type: "Feature", properties: { kind: "arteri", flow: "lancar", flowLabel: "Arus Lancar · 60 km/j", name: "Arteri Trans-Kalimantan Utara", desc: "Samarinda – Bontang – Sangatta – Tanjung Redeb – Tanjung Selor – Tarakan" }, geometry: { type: "LineString", coordinates: [[117.15, -0.50], [117.48, 0.13], [117.53, 0.51], [117.50, 2.15], [117.37, 2.84], [117.63, 3.30]] } },
        { type: "Feature", properties: { kind: "arteri", flow: "padat", flowLabel: "Arus Padat · 41 km/j", name: "Arteri Trans-Sulawesi Barat & Utara", desc: "Makassar – Parepare – Mamuju – Palu – Tolitoli – Gorontalo – Manado" }, geometry: { type: "LineString", coordinates: [[119.43, -5.14], [119.63, -4.01], [118.89, -2.68], [119.87, -0.90], [120.82, 1.04], [123.06, 0.54], [124.84, 1.48]] } },
        { type: "Feature", properties: { kind: "arteri", flow: "lancar", flowLabel: "Arus Lancar · 58 km/j", name: "Arteri Sulawesi Tengah & Tenggara", desc: "Parepare – Palopo – Poso – Kolaka – Kendari" }, geometry: { type: "LineString", coordinates: [[119.63, -4.01], [120.19, -2.99], [120.75, -1.39], [121.60, -4.06], [122.51, -3.99]] } },
        { type: "Feature", properties: { kind: "arteri", flow: "padat", flowLabel: "Arus Wisata · 38 km/j", name: "Arteri Bali – Nusa Tenggara", desc: "Gilimanuk – Denpasar – Mataram – Sumbawa – Bima – Labuan Bajo – Ende – Kupang" }, geometry: { type: "LineString", coordinates: [[114.44, -8.16], [115.22, -8.67], [116.11, -8.58], [117.42, -8.49], [118.73, -8.46], [119.89, -8.49], [121.65, -8.84], [123.61, -10.17]] } },
        { type: "Feature", properties: { kind: "arteri", flow: "lancar", flowLabel: "Arus Lancar · 55 km/j", name: "Arteri Trans-Papua", desc: "Sorong – Manokwari – Nabire – Timika – Wamena – Jayapura – Merauke" }, geometry: { type: "LineString", coordinates: [[131.26, -0.87], [134.06, -0.86], [135.50, -3.37], [136.89, -4.54], [138.94, -4.09], [140.72, -2.53], [140.40, -8.49]] } },
        // 3. Jalur Kereta Api Utama (rail)
        { type: "Feature", properties: { kind: "rail", name: "Jalur KA Lintas Utara Jawa", desc: "Jakarta – Cirebon – Pekalongan – Semarang – Cepu – Surabaya" }, geometry: { type: "LineString", coordinates: [[106.83, -6.18], [107.65, -6.37], [108.55, -6.71], [109.67, -6.88], [110.43, -6.96], [111.58, -7.15], [112.74, -7.25]] } },
        { type: "Feature", properties: { kind: "rail", name: "Jalur KA Lintas Selatan Jawa", desc: "Jakarta – Bandung – Kroya – Yogyakarta – Solo – Madiun – Surabaya – Banyuwangi" }, geometry: { type: "LineString", coordinates: [[106.85, -6.21], [107.60, -6.91], [108.53, -7.37], [109.25, -7.63], [110.36, -7.79], [110.82, -7.56], [111.52, -7.62], [112.74, -7.25], [113.70, -8.17], [114.37, -8.22]] } },
        { type: "Feature", properties: { kind: "rail", name: "Jalur KA Sumatra Selatan & Lampung", desc: "Palembang – Prabumulih – Baturaja – Kotabumi – Bandar Lampung" }, geometry: { type: "LineString", coordinates: [[104.75, -3.02], [104.23, -3.43], [104.17, -4.13], [104.88, -4.83], [105.26, -5.41]] } },
        { type: "Feature", properties: { kind: "rail", name: "Jalur KA Sumatra Utara", desc: "Medan – Tebing Tinggi – Kisaran – Rantau Prapat" }, geometry: { type: "LineString", coordinates: [[98.68, 3.59], [99.16, 3.33], [99.62, 2.98], [99.83, 2.10]] } },
        { type: "Feature", properties: { kind: "rail", name: "Jalur KA Trans-Sulawesi", desc: "Makassar – Maros – Barru – Parepare" }, geometry: { type: "LineString", coordinates: [[119.43, -5.14], [119.57, -5.00], [119.62, -4.41], [119.63, -4.01]] } }
      ]
    };

    const ARSY_CORRIDOR_HUBS = {
      type: "FeatureCollection",
      features: [
        { type: "Feature", properties: { name: "Medan" }, geometry: { type: "Point", coordinates: [98.67, 3.59] } },
        { type: "Feature", properties: { name: "Palembang" }, geometry: { type: "Point", coordinates: [104.75, -2.99] } },
        { type: "Feature", properties: { name: "Jakarta" }, geometry: { type: "Point", coordinates: [106.85, -6.21] } },
        { type: "Feature", properties: { name: "Bandung" }, geometry: { type: "Point", coordinates: [107.61, -6.91] } },
        { type: "Feature", properties: { name: "Semarang" }, geometry: { type: "Point", coordinates: [110.42, -6.99] } },
        { type: "Feature", properties: { name: "Surabaya" }, geometry: { type: "Point", coordinates: [112.75, -7.26] } },
        { type: "Feature", properties: { name: "Denpasar" }, geometry: { type: "Point", coordinates: [115.22, -8.67] } },
        { type: "Feature", properties: { name: "Pontianak" }, geometry: { type: "Point", coordinates: [109.34, -0.03] } },
        { type: "Feature", properties: { name: "Banjarmasin" }, geometry: { type: "Point", coordinates: [114.59, -3.32] } },
        { type: "Feature", properties: { name: "Balikpapan / IKN" }, geometry: { type: "Point", coordinates: [116.83, -1.27] } },
        { type: "Feature", properties: { name: "Makassar" }, geometry: { type: "Point", coordinates: [119.43, -5.14] } },
        { type: "Feature", properties: { name: "Manado" }, geometry: { type: "Point", coordinates: [124.84, 1.48] } },
        { type: "Feature", properties: { name: "Kupang" }, geometry: { type: "Point", coordinates: [123.61, -10.17] } },
        { type: "Feature", properties: { name: "Jayapura" }, geometry: { type: "Point", coordinates: [140.72, -2.53] } }
      ]
    };

    let tacticalHoveredRoute = "";
    let tacticalHoveredHubId = "";
    let tacticalInteractionsBound = false;
    let tacticalHubIndex = new Map();
    let tacticalSatIndex = new Map();
    let tacticalLastHoverTs = 0;

    function tacticalHash(str) {
      let h = 2166136261;
      const s = String(str || "");
      for (let i = 0; i < s.length; i += 1) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return h >>> 0;
    }

    function showTacticalHoverTip(html, domEvent) {
      const tip = document.getElementById("mapBorderTip");
      const host = document.getElementById("viewMap");
      if (!tip || !host) return;
      tip.innerHTML = html;
      tip.classList.add("is-on");
      if (!domEvent) return;
      const box = host.getBoundingClientRect();
      let left = domEvent.clientX - box.left + 14;
      let top = domEvent.clientY - box.top + 14;
      if (left + tip.offsetWidth > box.width - 8) left = domEvent.clientX - box.left - tip.offsetWidth - 14;
      if (top + tip.offsetHeight > box.height - 8) top = domEvent.clientY - box.top - tip.offsetHeight - 14;
      tip.style.left = Math.max(8, left) + "px";
      tip.style.top = Math.max(8, top) + "px";
    }

    function activeTacticalPolygonBounds() {
      const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
      const selPolres = (document.getElementById("mapPolres") || {}).value || "all";
      if (selPolda === "all" || !window.maplibregl) return null;
      const pGeo = buildPolresVoronoiGeo();
      if (selPolres !== "all" && pGeo && pGeo.features) {
        const pf = resolvePolresGeoFeature(pGeo.features, selPolda, selPolres);
        if (pf && pf.geometry) {
          const b = new window.maplibregl.LngLatBounds();
          walkMapCoords(pf.geometry.coordinates, b);
          if (!b.isEmpty()) return { label: shortPolresName(selPolres), bounds: b, polres: selPolres, polda: selPolda };
        }
      }
      if (pGeo && pGeo.features) {
        const pKey = resolveGeoPoldaName(pGeo.features, selPolda);
        const list = pGeo.features.filter((f) => f.properties && f.properties.polda === pKey);
        if (list.length) {
          const b = new window.maplibregl.LngLatBounds();
          list.forEach((f) => walkMapCoords(f.geometry.coordinates, b));
          if (!b.isEmpty()) return { label: mapBorderLabel(selPolda), bounds: b, polres: "", polda: selPolda };
        }
      }
      return null;
    }

    function smoothPolylineChaikin(coords, iterations) {
      if (!Array.isArray(coords) || coords.length < 3) return coords;
      let pts = coords.slice();
      for (let it = 0; it < (iterations || 2); it += 1) {
        const next = [pts[0]];
        for (let i = 0; i < pts.length - 1; i += 1) {
          const p0 = pts[i];
          const p1 = pts[i + 1];
          next.push([0.75 * p0[0] + 0.25 * p1[0], 0.75 * p0[1] + 0.25 * p1[1]]);
          next.push([0.25 * p0[0] + 0.75 * p1[0], 0.25 * p0[1] + 0.75 * p1[1]]);
        }
        next.push(pts[pts.length - 1]);
        pts = next;
      }
      return pts;
    }

    function bezierArcCoords(p0, p1, p2, steps) {
      const n = Math.max(6, steps || 12);
      const out = [];
      for (let i = 0; i <= n; i += 1) {
        const t = i / n;
        const u = 1 - t;
        out.push([
          u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
          u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]
        ]);
      }
      return out;
    }

    function buildTacticalCorridorsGeo() {
      const features = ARSY_CORRIDORS.features.map((f) => ({
        ...f,
        geometry: f.geometry && f.geometry.type === "LineString"
          ? { type: "LineString", coordinates: smoothPolylineChaikin(f.geometry.coordinates, 2) }
          : f.geometry
      }));
      return { type: "FeatureCollection", features };
    }

    function paintMapCorridors() {
      if (!map || !mapStyleLoaded) return;
      const corridorData = buildTacticalCorridorsGeo();
      if (!map.getSource("arsy-corridors")) {
        map.addSource("arsy-corridors", {
          type: "geojson",
          data: corridorData
        });
        map.addSource("arsy-corridor-hubs", {
          type: "geojson",
          data: ARSY_CORRIDOR_HUBS
        });
        map.addLayer({
          id: "arsy-routes-glow",
          type: "line",
          source: "arsy-corridors",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": [
              "match", ["get", "kind"],
              "rail", "#f97316",
              "arteri", "#8b5cf6",
              "#0ea5e9"
            ],
            "line-width": ["interpolate", ["linear"], ["zoom"], 4, 6.2, 8, 9.5, 13, 14],
            "line-blur": 4.2,
            "line-opacity": 0.42
          }
        });
        map.addLayer({
          id: "arsy-routes-casing",
          type: "line",
          source: "arsy-corridors",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "rgba(255,255,255,0.92)",
            "line-width": [
              "interpolate", ["linear"], ["zoom"],
              4, ["match", ["get", "kind"], "tol", 4.6, "arteri", 3.6, "local", 2.8, 3.2],
              11, ["match", ["get", "kind"], "tol", 6.8, "arteri", 5.4, "local", 4.4, 4.8]
            ],
            "line-opacity": 0.86
          }
        });
        map.addLayer({
          id: "arsy-routes-local",
          type: "line",
          source: "arsy-corridors",
          filter: ["==", ["get", "kind"], "local"],
          layout: { "line-cap": "round", "line-join": "round", visibility: "none" },
          paint: {
            "line-color": [
              "match", ["get", "flow"],
              "macet", "#fb7185",
              "padat", "#fbbf24",
              "#22d3ee"
            ],
            "line-width": ["interpolate", ["linear"], ["zoom"], 8, 1.8, 13, 2.9],
            "line-opacity": 0.94
          }
        });
        map.addLayer({
          id: "arsy-routes-arteri",
          type: "line",
          source: "arsy-corridors",
          filter: ["==", ["get", "kind"], "arteri"],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#7c3aed",
            "line-width": ["interpolate", ["linear"], ["zoom"], 4, 2.0, 10, 3.4, 13, 4.0],
            "line-opacity": 0.96
          }
        });
        map.addLayer({
          id: "arsy-routes-tol",
          type: "line",
          source: "arsy-corridors",
          filter: ["==", ["get", "kind"], "tol"],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#0284c7",
            "line-width": ["interpolate", ["linear"], ["zoom"], 4, 2.9, 10, 4.6, 13, 5.2],
            "line-opacity": 0.98
          }
        });
        map.addLayer({
          id: "arsy-routes-rail",
          type: "line",
          source: "arsy-corridors",
          filter: ["==", ["get", "kind"], "rail"],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#ea580c",
            "line-width": ["interpolate", ["linear"], ["zoom"], 4, 2.1, 8, 3.4],
            "line-dasharray": [2.2, 1.4],
            "line-opacity": 0.98
          }
        });
        map.addLayer({
          id: "arsy-routes-bottleneck",
          type: "line",
          source: "arsy-corridors",
          filter: ["all", ["!=", ["get", "kind"], "rail"], ["==", ["get", "flow"], "macet"]],
          layout: { "line-cap": "round", "line-join": "round", visibility: "none" },
          paint: {
            "line-color": "#fb7185",
            "line-width": ["interpolate", ["linear"], ["zoom"], 4, 8.5, 11, 14],
            "line-blur": 4.8,
            "line-opacity": 0.65
          }
        });
        map.addLayer({
          id: "arsy-routes-flow",
          type: "line",
          source: "arsy-corridors",
          filter: ["!=", ["get", "kind"], "rail"],
          layout: { "line-cap": "round", "line-join": "round", visibility: "none" },
          paint: {
            "line-color": [
              "match", ["get", "flow"],
              "macet", "#ffe4e6",
              "padat", "#fef08a",
              "#e0f2fe"
            ],
            "line-width": ["interpolate", ["linear"], ["zoom"], 4, 2.0, 11, 3.4],
            "line-dasharray": [0.02, 1.2, 2.0, 1.2],
            "line-opacity": 0.92
          }
        });
        map.addLayer({
          id: "arsy-routes-hover",
          type: "line",
          source: "arsy-corridors",
          filter: ["==", ["get", "name"], "__none__"],
          layout: { "line-cap": "round", "line-join": "round", visibility: "none" },
          paint: {
            "line-color": "#ffffff",
            "line-width": ["interpolate", ["linear"], ["zoom"], 4, 4.4, 12, 6.2],
            "line-opacity": 0.95
          }
        });
        map.addLayer({
          id: "arsy-routes-hubs",
          type: "circle",
          source: "arsy-corridor-hubs",
          paint: {
            "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 3.5, 8, 5.6],
            "circle-color": "#ffffff",
            "circle-stroke-color": "#0284c7",
            "circle-stroke-width": 2.2,
            "circle-opacity": 0.98
          }
        });
        bindTacticalInteractions();
      } else {
        const src = map.getSource("arsy-corridors");
        if (src) src.setData(corridorData);
      }
      const isLightLike = mapTheme === "light" || mapTheme === "route";
      const isTac = mapTheme === "tactical" || mapTheme === "atlas";
      if (map.getLayer("arsy-routes-glow")) {
        map.setPaintProperty("arsy-routes-glow", "line-color", isTac ? [
          "match", ["get", "flow"],
          "macet", "#f43f5e",
          "padat", "#f59e0b",
          "#06b6d4"
        ] : [
          "match", ["get", "kind"],
          "rail", "#f97316",
          "arteri", "#8b5cf6",
          "#0ea5e9"
        ]);
        map.setPaintProperty("arsy-routes-glow", "line-opacity", mapTheme === "atlas" ? 0.52 : (isTac ? 0.64 : (mapTheme === "route" ? 0.62 : 0.42)));
      }
      if (map.getLayer("arsy-routes-tol")) {
        map.setPaintProperty("arsy-routes-tol", "line-color", isTac ? [
          "match", ["get", "flow"],
          "macet", "#f43f5e",
          "padat", "#f59e0b",
          "#22d3ee"
        ] : (mapTheme === "route" ? "#0284c7" : (isLightLike ? "#0369a1" : "#38bdf8")));
      }
      if (map.getLayer("arsy-routes-arteri")) {
        map.setPaintProperty("arsy-routes-arteri", "line-color", isTac ? [
          "match", ["get", "flow"],
          "macet", "#fb7185",
          "padat", "#fbbf24",
          "#34d399"
        ] : (isLightLike ? "#7c3aed" : "#c084fc"));
      }
      if (map.getLayer("arsy-routes-rail")) {
        map.setPaintProperty("arsy-routes-rail", "line-color", isLightLike ? "#ea580c" : "#fb923c");
      }
      if (map.getLayer("arsy-routes-casing")) {
        map.setPaintProperty("arsy-routes-casing", "line-color", isLightLike ? "rgba(255,255,255,0.96)" : (mapTheme === "atlas" ? "rgba(4,12,28,0.45)" : "rgba(4,12,28,0.9)"));
      }
      const curZoom = typeof map.getZoom === "function" ? map.getZoom() : 5;
      const selPoldaVal = (document.getElementById("mapPolda") || {}).value || "all";
      const useRealVec = isTac && (curZoom >= 8.2 || selPoldaVal !== "all");
      if (map.getLayer("arsy-routes-local")) {
        map.setLayoutProperty("arsy-routes-local", "visibility", "none");
      }
      if (map.getLayer("arsy-routes-bottleneck")) {
        map.setLayoutProperty("arsy-routes-bottleneck", "visibility", isTac && !useRealVec ? "visible" : "none");
      }
      if (map.getLayer("arsy-routes-flow")) {
        map.setLayoutProperty("arsy-routes-flow", "visibility", isTac && !useRealVec ? "visible" : "none");
      }
      if (map.getLayer("arsy-routes-hover")) {
        map.setLayoutProperty("arsy-routes-hover", "visibility", isTac && !useRealVec ? "visible" : "none");
      }
      if (map.getLayer("arsy-routes-hubs")) {
        map.setPaintProperty("arsy-routes-hubs", "circle-stroke-color", isTac ? "#22d3ee" : (isLightLike ? "#0284c7" : "#38bdf8"));
      }
      ["arsy-routes-bottleneck", "arsy-routes-glow", "arsy-routes-casing", "arsy-routes-local", "arsy-routes-arteri", "arsy-routes-tol", "arsy-routes-flow", "arsy-routes-hover", "arsy-routes-rail", "arsy-routes-hubs"].forEach((id) => {
        if (map.getLayer(id)) map.moveLayer(id);
      });
    }

    function clearTacticalNetwork() {
      tacticalHubIndex.clear();
      tacticalSatIndex.clear();
      tacticalHoveredHubId = "";
      tacticalHoveredRoute = "";
      if (!map) return;
      ["arsy-tactical-links", "arsy-tactical-satellites", "arsy-tactical-hubs"].forEach((srcId) => {
        const src = map.getSource(srcId);
        if (src) src.setData({ type: "FeatureCollection", features: [] });
      });
      [
        "arsy-tactical-links-glow", "arsy-tactical-links", "arsy-tactical-links-hover",
        "arsy-tactical-radar", "arsy-tactical-satellites-glow", "arsy-tactical-satellites",
        "arsy-tactical-hubs-halo", "arsy-tactical-hubs", "arsy-tactical-hubs-hover", "arsy-tactical-hub-label"
      ].forEach((layerId) => {
        if (map.getLayer(layerId)) map.setLayoutProperty(layerId, "visibility", "none");
      });
    }

    function ensureTacticalNetworkLayers() {
      if (!map || !mapStyleLoaded) return;
      const empty = { type: "FeatureCollection", features: [] };
      if (!map.getSource("arsy-tactical-links")) map.addSource("arsy-tactical-links", { type: "geojson", data: empty });
      if (!map.getSource("arsy-tactical-satellites")) map.addSource("arsy-tactical-satellites", { type: "geojson", data: empty });
      if (!map.getSource("arsy-tactical-hubs")) map.addSource("arsy-tactical-hubs", { type: "geojson", data: empty });

      if (!map.getLayer("arsy-tactical-links-glow")) {
        map.addLayer({
          id: "arsy-tactical-links-glow",
          type: "line",
          source: "arsy-tactical-links",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": ["match", ["get", "tone"], "crimson", "#f43f5e", "cyan", "#22d3ee", "#fbbf24"],
            "line-width": 4.2,
            "line-blur": 3.2,
            "line-opacity": 0.34
          }
        });
      }
      if (!map.getLayer("arsy-tactical-links")) {
        map.addLayer({
          id: "arsy-tactical-links",
          type: "line",
          source: "arsy-tactical-links",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": ["match", ["get", "tone"], "crimson", "#fda4af", "cyan", "#67e8f9", "#fde68a"],
            "line-width": 1.35,
            "line-opacity": 0.88
          }
        });
      }
      if (!map.getLayer("arsy-tactical-links-hover")) {
        map.addLayer({
          id: "arsy-tactical-links-hover",
          type: "line",
          source: "arsy-tactical-links",
          filter: ["==", ["get", "hubId"], "__none__"],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#ffffff",
            "line-width": 2.4,
            "line-opacity": 0.96
          }
        });
      }
      if (!map.getLayer("arsy-tactical-radar")) {
        map.addLayer({
          id: "arsy-tactical-radar",
          type: "circle",
          source: "arsy-tactical-hubs",
          filter: ["==", ["get", "pulse"], 1],
          paint: {
            "circle-radius": 18,
            "circle-color": "transparent",
            "circle-stroke-color": ["get", "ringColor"],
            "circle-stroke-width": 1.8,
            "circle-stroke-opacity": 0.65
          }
        });
      }
      if (!map.getLayer("arsy-tactical-satellites-glow")) {
        map.addLayer({
          id: "arsy-tactical-satellites-glow",
          type: "circle",
          source: "arsy-tactical-satellites",
          paint: {
            "circle-radius": 8.5,
            "circle-color": ["get", "dotColor"],
            "circle-blur": 0.8,
            "circle-opacity": 0.45
          }
        });
      }
      if (!map.getLayer("arsy-tactical-satellites")) {
        map.addLayer({
          id: "arsy-tactical-satellites",
          type: "circle",
          source: "arsy-tactical-satellites",
          paint: {
            "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 3.6, 11, 5.2],
            "circle-color": ["get", "dotColor"],
            "circle-stroke-color": "#051026",
            "circle-stroke-width": 1.4,
            "circle-opacity": 0.98
          }
        });
      }
      if (!map.getLayer("arsy-tactical-hubs-halo")) {
        map.addLayer({
          id: "arsy-tactical-hubs-halo",
          type: "circle",
          source: "arsy-tactical-hubs",
          paint: {
            "circle-radius": ["+", ["coalesce", ["get", "radius"], 19], 8],
            "circle-color": ["get", "ringColor"],
            "circle-blur": 0.85,
            "circle-opacity": 0.36
          }
        });
      }
      if (!map.getLayer("arsy-tactical-hubs")) {
        map.addLayer({
          id: "arsy-tactical-hubs",
          type: "circle",
          source: "arsy-tactical-hubs",
          paint: {
            "circle-radius": ["coalesce", ["get", "radius"], 19],
            "circle-color": "rgba(5, 16, 40, 0.94)",
            "circle-stroke-color": ["get", "ringColor"],
            "circle-stroke-width": 2.2
          }
        });
      }
      if (!map.getLayer("arsy-tactical-hubs-hover")) {
        map.addLayer({
          id: "arsy-tactical-hubs-hover",
          type: "circle",
          source: "arsy-tactical-hubs",
          filter: ["==", ["get", "hubId"], "__none__"],
          paint: {
            "circle-radius": ["+", ["coalesce", ["get", "radius"], 19], 4],
            "circle-color": "transparent",
            "circle-stroke-color": "#ffffff",
            "circle-stroke-width": 2.4
          }
        });
      }
      if (!map.getLayer("arsy-tactical-hub-label")) {
        map.addLayer({
          id: "arsy-tactical-hub-label",
          type: "symbol",
          source: "arsy-tactical-hubs",
          layout: {
            "text-field": ["get", "label"],
            "text-size": ["interpolate", ["linear"], ["zoom"], 4, 8.8, 11, 9.6],
            "text-font": ["Open Sans Semibold"],
            "text-justify": "center",
            "text-line-height": 1.1,
            "text-allow-overlap": true,
            "text-ignore-placement": true
          },
          paint: {
            "text-color": "#f8fafc",
            "text-halo-color": "rgba(3, 10, 26, 0.92)",
            "text-halo-width": 1.1
          }
        });
      }
      [
        "arsy-tactical-links-glow", "arsy-tactical-links", "arsy-tactical-links-hover",
        "arsy-tactical-radar", "arsy-tactical-satellites-glow", "arsy-tactical-satellites",
        "arsy-tactical-hubs-halo", "arsy-tactical-hubs", "arsy-tactical-hubs-hover", "arsy-tactical-hub-label"
      ].forEach((layerId) => {
        if (map.getLayer(layerId)) {
          map.setLayoutProperty(layerId, "visibility", "visible");
          map.moveLayer(layerId);
        }
      });
    }

    function collectTacticalRawPoints() {
      const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
      const selPolres = (document.getElementById("mapPolres") || {}).value || "all";
      const selYear = (document.getElementById("mapYear") || {}).value || "all";
      const selMonth = (document.getElementById("mapMonth") || {}).value || "all";
      const scope = typeof mapHudScope === "function" ? mapHudScope() : null;
      const scopeKey = scope ? mapHudFilterKey(scope) : "";
      const pts = [];

      const matchScopeRegion = (kota, polres, poldaKey) => {
        if (selPolres !== "all") {
          const want = normalizePolresKey(selPolres);
          const wantBare = typeof barePolresKey === "function" ? barePolresKey(selPolres) : want;
          const matchAny = (v) => {
            if (!v) return false;
            const k = normalizePolresKey(v);
            const b = typeof barePolresKey === "function" ? barePolresKey(v) : k;
            return k === want || b === wantBare;
          };
          if (!matchAny(kota) && !matchAny(polres)) return false;
        }
        if (selPolda !== "all") {
          const mappedPolda = poldaKey ? mapPoldaFromKompulir(poldaKey) : "";
          if (mappedPolda) {
            if (mappedPolda !== selPolda) return false;
          } else if (selPolda === "Jakarta Raya") {
            const wantBare = typeof barePolresKey === "function" ? barePolresKey(kota || polres) : normalizePolresKey(kota || polres);
            const isMetro = typeof METRO_KOTA !== "undefined" && METRO_KOTA.some((m) => (typeof barePolresKey === "function" ? barePolresKey(m) : normalizePolresKey(m)) === wantBare);
            if (!isMetro && kota && kotaPolda(kota) !== selPolda) return false;
          } else if (kota && kotaPolda(kota) !== selPolda) {
            return false;
          }
        }
        return true;
      };

      // 1. Operator Data Gangguan (scoped real coordinates — respects #gisGangguan & PG/AG/GN toggles)
      const activeTacticalRawanIds = new Set();
      Object.entries(gisGroups).forEach(([kind, items]) => {
        if (!GANGGUAN_RAWAN_SET.has(kind)) return;
        const box = document.getElementById(GIS_IDS[kind]);
        const rawLayerOn = !!(box && box.checked);
        const layerOn = typeof polresSplitEffectiveOn === "function"
          ? polresSplitEffectiveOn(kind, rawLayerOn)
          : rawLayerOn;
        if (!layerOn) return;
        items.forEach((item) => {
          if (item && item.gisPoint && item.gisPoint.opRow && matchScopeRegion(item.kota, item.polres, item.mapPolda)) {
            activeTacticalRawanIds.add(Number(item.gisPoint.opRow.id));
          }
        });
      });
      const gangguanBox = document.getElementById("gisGangguan");
      const rawGangguanOn = gangguanBox ? gangguanBox.checked : legendLayerOn("legendLayerOperator");
      const gangguanOn = typeof polresSplitEffectiveOn === "function"
        ? polresSplitEffectiveOn("operator", rawGangguanOn)
        : rawGangguanOn;
      if (gangguanOn && typeof surveyReports !== "undefined" && Array.isArray(surveyReports)) {
        surveyReports.forEach((row) => {
          if (activeTacticalRawanIds.has(Number(row.id))) return;
          if (typeof surveyVisible === "function" && !surveyVisible(row)) return;
          const tk = row.tingkat === "GN" ? "GN" : row.tingkat === "AG" ? "AG" : "PG";
          if (typeof opTingkatOn !== "undefined" && opTingkatOn[tk] === false) return;
          if (typeof polresSplitAllowsTingkat === "function" && !polresSplitAllowsTingkat(tk)) return;
          const parsed = typeof parseSurveyCoord === "function" ? parseSurveyCoord(row.coord) : null;
          if (!parsed) return;
          const rPolda = row.poldaKey || (row.kota ? kotaPolda(row.kota) : "");
          if (!matchScopeRegion(row.kota, row.polres, rPolda)) return;
          const ymd = typeof surveyRowYmd === "function" ? surveyRowYmd(row) : (row.kegiatanDate || "");
          if (!mapDbRowMatchesPeriod(ymd, selYear, selMonth, true)) return;
          pts.push({
            uid: "OP-" + row.id,
            rawId: row.id,
            bucket: "primary",
            priority: 100,
            kind: "operator",
            catLabel: "Data Gangguan (" + tk + ")",
            title: row.road || "Laporan Operator",
            desc: [row.rawan, row.penyebab || row.faktor, row.detail].filter(Boolean).join(" · "),
            kota: typeof surveyRowPolresName === "function" ? surveyRowPolresName(row) : (row.polres || row.kota || ""),
            tanggal: ymd || (row.at ? new Date(row.at).toISOString().slice(0, 10) : ""),
            nama_jalan: row.road || "",
            isCentroid: false,
            lng: parsed.lng,
            lat: parsed.lat,
            count: 1,
            tone: tk === "GN" ? "crimson" : "gold",
            dotColor: typeof operatorPinColor === "function" ? operatorPinColor(tk) : "#f97316",
            opRow: row
          });
        });
      }

      // 2. Strategic objects & all Data Primary GIS layers (respects exact checkboxes & JPL status toggles)
      Object.entries(gisGroups).forEach(([kind, items]) => {
        const box = document.getElementById(GIS_IDS[kind]);
        const rawLayerOn = !!(box && box.checked);
        const layerOn = typeof polresSplitEffectiveOn === "function"
          ? polresSplitEffectiveOn(kind, rawLayerOn)
          : rawLayerOn;
        if (!layerOn) return;
        const meta = GIS_KIND[kind] || GIS_KIND.kota;
        const isHigh = kind === "obv" || kind === "wisata" || kind === "ibadah" || kind === "blackspot" || kind === "macet";
        const isAlert = kind === "blackspot" || kind === "laka" || kind === "rawanlaka" || kind === "macet" || kind === "contingency";
        items.forEach((item, idx) => {
          if (!item || !item.gisPoint) return;
          if (kind === "jpl" && item.gisStatus && typeof gisStatusOn !== "undefined" && gisStatusOn[item.gisStatus] === false) return;
          if (!matchScopeRegion(item.kota, item.polres, item.mapPolda)) return;
          const p = item.gisPoint;
          if (typeof polresSplitAllowsStrategicPoint === "function" && !polresSplitAllowsStrategicPoint(kind, p)) return;
          const valCount = Number(p.metricVal) > 0 ? Number(p.metricVal) : (Number(item.gisCount) > 0 ? Number(item.gisCount) : 1);
          const labelClean = kind === "langgar" ? "Langgar" : (meta.label || kind);
          const titleClean = kind === "langgar" ? String(p.title || "Langgar").replace(/^Penindakan Pelanggaran/i, "Langgar") : (p.title || labelClean);
          pts.push({
            uid: "GIS-" + kind + "-" + idx,
            rawId: p.id || "",
            bucket: "primary",
            priority: isHigh ? 80 : 60,
            kind,
            catLabel: p.jenisFasilitas ? ((meta.short || meta.label) + " · " + p.jenisFasilitas) : labelClean,
            title: titleClean,
            desc: p.desc || "",
            subKategori: p.subKategori || "",
            jenisFasilitas: p.jenisFasilitas || "",
            kota: p.kota || "",
            tanggal: p.tanggal || "",
            nama_jalan: p.nama_jalan || "",
            isCentroid: Boolean(p.isCentroid || GIS_CENTROID_LAYERS[kind]),
            lng: p.lng,
            lat: p.lat,
            count: valCount,
            tone: isAlert ? "crimson" : (kind === "obv" || kind === "wisata" || kind === "ibadah" ? "cyan" : "gold"),
            dotColor: meta.color || "#38bdf8",
            gisPoint: p
          });
        });
      });

      // 3. Real IRSMS Laka coordinates (ONLY when #gisLaka is checked; grouped cleanly so other Primary layers stay visible)
      const lakaBox = document.getElementById("gisLaka");
      const rawLakaOn = !!(lakaBox && lakaBox.checked);
      const lakaOn = typeof polresSplitEffectiveOn === "function"
        ? polresSplitEffectiveOn("laka", rawLakaOn)
        : rawLakaOn;
      if (lakaOn && mapHudLakaPins && mapHudLakaPins.ok && mapHudLakaPinsKey === scopeKey && Array.isArray(mapHudLakaPins.points) && mapHudLakaPins.points.length) {
        const srcPts = mapHudLakaPins.points;
        const step = srcPts.length <= 1200 ? 1 : Math.ceil(srcPts.length / 1200);
        for (let i = 0; i < srcPts.length; i += step) {
          const pt = srcPts[i];
          if (!pt || pt.length < 3) continue;
          pts.push({
            uid: "LAKA-" + pt[0],
            rawId: String(pt[0]),
            bucket: "laka",
            priority: 20,
            kind: "laka",
            catLabel: "Laka",
            title: "Titik Laka #" + pt[0],
            desc: (Number(pt[3]) || 0) > 0 ? (pt[3] + " Korban Meninggal Dunia") : "Data GPS IRSMS Korlantas",
            kota: scope ? mapHudPlace(scope) : "Indonesia",
            lng: Number(pt[1]),
            lat: Number(pt[2]),
            count: 1,
            tone: "crimson",
            dotColor: "#ef4444"
          });
        }
      }
      return pts;
    }

    function clusterTacticalPoints(list, clusterPx) {
      const projected = list
        .filter((p) => Number.isFinite(p.lng) && Number.isFinite(p.lat))
        .map((p) => {
          const sp = map.project([p.lng, p.lat]);
          return { p, x: sp.x, y: sp.y, used: false };
        });
      const clusters = [];
      for (let i = 0; i < projected.length; i += 1) {
        const seed = projected[i];
        if (seed.used) continue;
        seed.used = true;
        const grp = [seed];
        let sx = seed.x;
        let sy = seed.y;
        for (let j = i + 1; j < projected.length; j += 1) {
          const cand = projected[j];
          if (cand.used) continue;
          const cx = sx / grp.length;
          const cy = sy / grp.length;
          if (Math.hypot(cand.x - cx, cand.y - cy) <= clusterPx) {
            cand.used = true;
            grp.push(cand);
            sx += cand.x;
            sy += cand.y;
          }
        }
        clusters.push(grp.map((g) => g.p));
      }
      return clusters;
    }

    function pickDiverseTacticalMembers(members, limit) {
      const sorted = members.slice().sort((a, b) => (b.priority || 0) - (a.priority || 0));
      const picked = [];
      const seen = new Set();
      sorted.forEach((m) => {
        if (picked.length >= limit) return;
        const key = m.kind || m.catLabel;
        if (!seen.has(key)) {
          seen.add(key);
          picked.push(m);
        }
      });
      sorted.forEach((m) => {
        if (picked.length >= limit) return;
        if (!picked.includes(m)) picked.push(m);
      });
      return picked;
    }

    function paintTacticalNetwork() {
      if (!map || !mapStyleLoaded) return;
      if (mapTheme !== "tactical") {
        clearTacticalNetwork();
        return;
      }
      ensureTacticalNetworkLayers();
      tacticalHubIndex.clear();
      tacticalSatIndex.clear();

      const rawPts = collectTacticalRawPoints();
      if (!rawPts.length) {
        map.getSource("arsy-tactical-links").setData({ type: "FeatureCollection", features: [] });
        map.getSource("arsy-tactical-satellites").setData({ type: "FeatureCollection", features: [] });
        map.getSource("arsy-tactical-hubs").setData({ type: "FeatureCollection", features: [] });
        return;
      }
      const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
      const selPolres = (document.getElementById("mapPolres") || {}).value || "all";
      const zoom = typeof map.getZoom === "function" ? map.getZoom() : 5;
      const isSinglePolres = selPolda !== "all" && selPolres !== "all";
      const primaryPx = isSinglePolres ? (zoom >= 13 ? 22 : 30) : (selPolda !== "all" ? 42 : 66);
      const lakaPx = isSinglePolres ? (zoom >= 13 ? 52 : 70) : (selPolda !== "all" ? 78 : 96);

      const primaryPts = rawPts.filter((p) => p.bucket !== "laka");
      const lakaPts = rawPts.filter((p) => p.bucket === "laka");
      const primaryClusters = clusterTacticalPoints(primaryPts, primaryPx)
        .sort((a, b) => (b[0].priority || 0) - (a[0].priority || 0) || b.length - a.length);
      const lakaClusters = clusterTacticalPoints(lakaPts, lakaPx)
        .sort((a, b) => b.length - a.length);

      const maxPrimaryHubs = selPolda === "all" ? 12 : 16;
      const maxLakaHubs = primaryClusters.length ? (selPolda === "all" ? 4 : 5) : 10;
      const keptLaka = lakaClusters.slice(0, maxLakaHubs);
      if (keptLaka.length && lakaClusters.length > maxLakaHubs) {
        const keptCenters = keptLaka.map((cl) => ({
          lng: cl.reduce((s, m) => s + m.lng, 0) / cl.length,
          lat: cl.reduce((s, m) => s + m.lat, 0) / cl.length
        }));
        lakaClusters.slice(maxLakaHubs).forEach((extra) => {
          const exLng = extra.reduce((s, m) => s + m.lng, 0) / extra.length;
          const exLat = extra.reduce((s, m) => s + m.lat, 0) / extra.length;
          let bestIdx = 0;
          let bestDist = Infinity;
          keptCenters.forEach((kc, ki) => {
            const d = Math.hypot(exLng - kc.lng, exLat - kc.lat);
            if (d < bestDist) { bestDist = d; bestIdx = ki; }
          });
          extra.forEach((m) => keptLaka[bestIdx].push(m));
        });
      }
      const scopeObj = typeof mapHudScope === "function" ? mapHudScope() : null;
      const scopeKeyNow = scopeObj ? mapHudFilterKey(scopeObj) : "";
      const lakaLiveOk = !!(mapHudLive && mapHudLive.ok && mapHudLiveKey === scopeKeyNow);
      const sampledLakaSum = keptLaka.reduce((s, cl) => s + cl.reduce((cs, m) => cs + (Number(m.count) || 1), 0), 0);
      const lakaTargetTotal = (lakaLiveOk && Number(mapHudLive.laka) > 0)
        ? Number(mapHudLive.laka)
        : (mapHudLakaPins && mapHudLakaPins.ok && mapHudLakaPinsKey === scopeKeyNow && Array.isArray(mapHudLakaPins.points) ? mapHudLakaPins.points.length : sampledLakaSum);
      if (keptLaka.length && sampledLakaSum > 0 && lakaTargetTotal > 0) {
        const weights = keptLaka.map((cl) => cl.reduce((cs, m) => cs + (Number(m.count) || 1), 0));
        const exacts = weights.map((w) => (w / sampledLakaSum) * lakaTargetTotal);
        const floors = exacts.map((v) => Math.floor(v));
        let rem = Math.max(0, Math.round(lakaTargetTotal) - floors.reduce((a, b) => a + b, 0));
        const order = exacts.map((v, i) => ({ i, frac: v - floors[i] })).sort((a, b) => b.frac - a.frac);
        for (let k = 0; k < order.length && rem > 0; k += 1) {
          floors[order[k].i] += 1;
          rem -= 1;
        }
        keptLaka.forEach((cl, i) => { cl._exactHubTotal = floors[i]; });
      }
      const activeClusters = primaryClusters.slice(0, maxPrimaryHubs).concat(keptLaka);

      const hubFeatures = [];
      const linkFeatures = [];
      const satFeatures = [];

      const TACTICAL_SHORT_MAP = {
        operator: "Gangguan",
        obv: "Obvit",
        wisata: "Wisata",
        ibadah: "Ibadah",
        mobilitas: "Mobilitas",
        cctv: "Lalu Lintas",
        contingency: "Kontingensi",
        petugas: "Operasional",
        laka: "Laka",
        langgar: "Langgar",
        jpl: "Data Jalan",
        blackspot: "Blackspot",
        macet: "Troublespot",
        rawanlaka: "Rawan Laka",
        rawanlanggar: "Rwn Langgar",
        rawanlambat: "Rwn Macet",
        rawanpidana: "Rwn Pidana",
        rawanbencana: "Rwn Bencana",
        kota: "Penduduk",
        perangkat: "Perangkat",
        rutin: "Giat Rutin"
      };

      const rawHubs = activeClusters.map((members, idx) => {
        const avgLng = members.reduce((s, m) => s + m.lng, 0) / members.length;
        const avgLat = members.reduce((s, m) => s + m.lat, 0) / members.length;
        const sp = map.project([avgLng, avgLat]);
        return { members, avgLng, avgLat, x: sp.x, y: sp.y, idx };
      });
      // Repel nearby hubs slightly in screen space so no two Hub circles collide or overlap text
      for (let pass = 0; pass < 3; pass += 1) {
        for (let a = 0; a < rawHubs.length; a += 1) {
          for (let b = a + 1; b < rawHubs.length; b += 1) {
            const dx = rawHubs[b].x - rawHubs[a].x;
            const dy = rawHubs[b].y - rawHubs[a].y;
            const dist = Math.hypot(dx, dy) || 0.1;
            const minGap = isSinglePolres ? 54 : 46;
            if (dist < minGap) {
              const push = (minGap - dist) * 0.55;
              const ux = dist > 0.2 ? dx / dist : Math.cos((a + b) * 1.1);
              const uy = dist > 0.2 ? dy / dist : Math.sin((a + b) * 1.1);
              rawHubs[a].x -= ux * push;
              rawHubs[a].y -= uy * push;
              rawHubs[b].x += ux * push;
              rawHubs[b].y += uy * push;
            }
          }
        }
      }

      rawHubs.forEach((hubPos, idx) => {
        const members = hubPos.members;
        const hubId = "HUB-" + (idx + 1);
        const llHub = map.unproject([hubPos.x, hubPos.y]);
        const avgLng = llHub.lng;
        const avgLat = llHub.lat;
        const catStats = new Map();
        let totalEvents = 0;
        let crimsonCount = 0;
        let minLng = avgLng, maxLng = avgLng, minLat = avgLat, maxLat = avgLat;
        members.forEach((m) => {
          const val = Number(m.count) || 1;
          totalEvents += val;
          if (m.tone === "crimson") crimsonCount += 1;
          const prev = catStats.get(m.catLabel) || { kind: m.kind, val: 0, pins: 0, prio: 0, color: m.dotColor || "#38bdf8" };
          prev.val += val;
          prev.pins += 1;
          prev.prio = Math.max(prev.prio, m.priority || 0);
          catStats.set(m.catLabel, prev);
          if (m.lng < minLng) minLng = m.lng;
          if (m.lng > maxLng) maxLng = m.lng;
          if (m.lat < minLat) minLat = m.lat;
          if (m.lat > maxLat) maxLat = m.lat;
        });
        const sortedCats = [...catStats.entries()].sort((a, b) => (b[1].prio - a[1].prio) || (b[1].pins - a[1].pins));
        const topCat = sortedCats[0];
        const domLabel = topCat ? topCat[0] : "Sektor";
        const domKind = topCat ? topCat[1].kind : "";
        const domColor = topCat ? topCat[1].color : "#38bdf8";
        const shortCat = sortedCats.length > 2
          ? ("Primary (" + sortedCats.length + ")")
          : (TACTICAL_SHORT_MAP[domKind] || domLabel.replace(/^Data\s+/i, "").slice(0, 12));
        const isHot = crimsonCount >= Math.max(1, Math.floor(members.length * 0.35));
        const ringColor = domColor || (isHot ? "#fb7185" : "#38bdf8");
        const baseRadius = members.length >= 10 ? 21 : (members.length >= 4 ? 18 : 16);
        const radius = selPolda === "all" && zoom < 7 ? Math.max(13, baseRadius - 4) : baseRadius;
        const displayTotalEvents = Number.isFinite(members._exactHubTotal) ? members._exactHubTotal : totalEvents;
        const hubLabel = (selPolda === "all" && zoom < 7)
          ? hudCompact(displayTotalEvents)
          : (shortCat + "\n" + (sortedCats.length > 1 ? (members.length + " ttk") : hudCompact(displayTotalEvents)));
        const diverseMembers = pickDiverseTacticalMembers(members, 8);
        const realMembers = members.filter((m) => !m.isCentroid && !GIS_CENTROID_LAYERS[m.kind]);
        const primaryDateMember = members.find((m) => m.tanggal);
        const primaryRoadMember = realMembers.find((m) => cleanMapRoadText(m.nama_jalan, m.catLabel));
        const hubObj = {
          hubId,
          title: (sortedCats.length > 1 ? ("Klaster " + (TACTICAL_SHORT_MAP[domKind] || domLabel) + " · " + sortedCats.length + " Kategori") : domLabel),
          category: domLabel,
          ringColor,
          totalEvents: displayTotalEvents,
          pointCount: members.length,
          hubSpan: Math.hypot(maxLng - minLng, maxLat - minLat),
          lng: avgLng,
          lat: avgLat,
          hasRealCoord: realMembers.length > 0,
          tanggal: primaryDateMember ? primaryDateMember.tanggal : "",
          nama_jalan: primaryRoadMember ? cleanMapRoadText(primaryRoadMember.nama_jalan, primaryRoadMember.catLabel) : "",
          breakdownList: sortedCats.slice(0, 4).map(([k, info]) => ({
            label: k,
            val: hudCompact(info.val),
            color: info.color || "#38bdf8"
          })),
          breakdown: sortedCats.slice(0, 5).map(([k, info]) => k + ": " + hudCompact(info.val)),
          members: diverseMembers
        };
        tacticalHubIndex.set(hubId, hubObj);

        hubFeatures.push({
          type: "Feature",
          geometry: { type: "Point", coordinates: [avgLng, avgLat] },
          properties: {
            hubId,
            title: hubObj.title,
            category: domLabel,
            totalEvents: displayTotalEvents,
            pointCount: members.length,
            ringColor,
            radius,
            radarR: radius + 2,
            pulse: isHot ? 1 : 0,
            label: hubLabel
          }
        });

        const sats = diverseMembers;
        const hubPx = map.project([avgLng, avgLat]);
        sats.forEach((sat, sIdx) => {
          const satId = hubId + "-S" + (sIdx + 1);
          const satPx = map.project([sat.lng, sat.lat]);
          let targetLng = sat.lng;
          let targetLat = sat.lat;
          if (Math.hypot(satPx.x - hubPx.x, satPx.y - hubPx.y) < radius + 18) {
            const ang = -Math.PI / 2 + (sIdx * Math.PI * 2) / Math.max(3, sats.length) + idx * 0.35;
            const armPx = radius + 26 + (sIdx % 2) * 12;
            const un = map.unproject([hubPx.x + Math.cos(ang) * armPx, hubPx.y + Math.sin(ang) * armPx]);
            targetLng = un.lng;
            targetLat = un.lat;
          }
          const midLng = (avgLng + targetLng) * 0.5 + (targetLat - avgLat) * 0.08;
          const midLat = (avgLat + targetLat) * 0.5 - (targetLng - avgLng) * 0.08;
          const tone = sat.tone || "gold";
          const dotColor = sat.dotColor || (tone === "crimson" ? "#fb7185" : (tone === "cyan" ? "#22d3ee" : "#fbbf24"));

          tacticalSatIndex.set(satId, { ...sat, satId, hubId, displayLng: targetLng, displayLat: targetLat });

          linkFeatures.push({
            type: "Feature",
            geometry: { type: "LineString", coordinates: bezierArcCoords([avgLng, avgLat], [midLng, midLat], [targetLng, targetLat], 12) },
            properties: { hubId, satId, tone }
          });
          satFeatures.push({
            type: "Feature",
            geometry: { type: "Point", coordinates: [targetLng, targetLat] },
            properties: {
              satId,
              hubId,
              title: sat.title,
              catLabel: sat.catLabel,
              kota: sat.kota,
              count: sat.count,
              dotColor
            }
          });
        });
      });

      map.getSource("arsy-tactical-links").setData({ type: "FeatureCollection", features: linkFeatures });
      map.getSource("arsy-tactical-satellites").setData({ type: "FeatureCollection", features: satFeatures });
      map.getSource("arsy-tactical-hubs").setData({ type: "FeatureCollection", features: hubFeatures });
    }

    let atlasConstellationIndex = new Map();
    let atlasInteractionsBound = false;
    let atlasClusterPopup = null;
    let atlasHudBound = false;
    let atlasCorridorIdx = 0;
    const ATLAS_CORRIDOR_FEEDS = [
      { title: "TOL JAKARTA · CIKAMPEK", meta: "ARUS PADAT · 42 KM/J · TRANS-JAWA", center: [107.15, -6.32], zoom: 10.6 },
      { title: "TOL CIPULARANG · BANDUNG", meta: "KORIDOR PEGUNUNGAN · 58 KM/J", center: [107.57, -6.86], zoom: 10.8 },
      { title: "ARTERI MARGONDA · DEPOK", meta: "PADAT KOMUTER · 24 KM/J", center: [106.83, -6.37], zoom: 12.2 },
      { title: "TOL TRANS-JAWA · SEMARANG", meta: "SIMPANG KALIKANGKUNG · 46 KM/J", center: [110.36, -6.99], zoom: 10.8 },
      { title: "TOL BALIKPAPAN · IKN", meta: "ARUS LANCAR · 78 KM/J · KALTIM", center: [116.76, -1.05], zoom: 10.4 }
    ];
    const ATLAS_LAYER_IDS = [
      "arsy-atlas-nodes-glow",
      "arsy-atlas-nodes",
      "arsy-atlas-clusters-halo",
      "arsy-atlas-clusters",
      "arsy-atlas-clusters-count"
    ];

    function closeAtlasClusterPopup() {
      if (atlasClusterPopup) {
        try { atlasClusterPopup.remove(); } catch (_) {}
        atlasClusterPopup = null;
      }
    }

    function clearAtlasConstellation() {
      atlasConstellationIndex.clear();
      closeAtlasClusterPopup();
      if (!map) return;
      const src = map.getSource("arsy-atlas-constellation");
      if (src) src.setData({ type: "FeatureCollection", features: [] });
      ATLAS_LAYER_IDS.forEach((id) => {
        if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", "none");
      });
    }

    function ensureAtlasConstellationLayers() {
      if (!map || !mapStyleLoaded) return;
      if (!map.getSource("arsy-atlas-constellation")) {
        map.addSource("arsy-atlas-constellation", {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
          cluster: true,
          clusterRadius: 46,
          clusterMaxZoom: 12.6
        });
      }
      if (!map.getLayer("arsy-atlas-nodes-glow")) {
        map.addLayer({
          id: "arsy-atlas-nodes-glow",
          type: "circle",
          source: "arsy-atlas-constellation",
          filter: ["!", ["has", "point_count"]],
          paint: {
            "circle-radius": ["interpolate", ["linear"], ["zoom"], 3, 7, 7, 10, 12, 13.5],
            "circle-color": ["coalesce", ["get", "dotColor"], "#22d3ee"],
            "circle-blur": 0.85,
            "circle-opacity": 0.42
          }
        });
      }
      if (!map.getLayer("arsy-atlas-nodes")) {
        map.addLayer({
          id: "arsy-atlas-nodes",
          type: "circle",
          source: "arsy-atlas-constellation",
          filter: ["!", ["has", "point_count"]],
          paint: {
            "circle-radius": ["interpolate", ["linear"], ["zoom"], 3, 3.2, 7, 4.6, 12, 6.2],
            "circle-color": ["coalesce", ["get", "dotColor"], "#22d3ee"],
            "circle-stroke-color": "#02060c",
            "circle-stroke-width": 1.25,
            "circle-opacity": 0.96
          }
        });
      }
      if (!map.getLayer("arsy-atlas-clusters-halo")) {
        map.addLayer({
          id: "arsy-atlas-clusters-halo",
          type: "circle",
          source: "arsy-atlas-constellation",
          filter: ["has", "point_count"],
          paint: {
            "circle-radius": ["step", ["get", "point_count"], 15, 20, 18, 100, 22],
            "circle-color": ["step", ["get", "point_count"], "#22d3ee", 20, "#f59e0b", 100, "#fb7185"],
            "circle-blur": 0.68,
            "circle-opacity": 0.34
          }
        });
      }
      if (!map.getLayer("arsy-atlas-clusters")) {
        map.addLayer({
          id: "arsy-atlas-clusters",
          type: "circle",
          source: "arsy-atlas-constellation",
          filter: ["has", "point_count"],
          paint: {
            "circle-radius": ["step", ["get", "point_count"], 10.5, 20, 12.5, 100, 15],
            "circle-color": "rgba(5, 16, 40, 0.92)",
            "circle-stroke-color": ["step", ["get", "point_count"], "#2dd4bf", 20, "#fbbf24", 100, "#fb7185"],
            "circle-stroke-width": 2.1
          }
        });
      }
      if (!map.getLayer("arsy-atlas-clusters-count")) {
        map.addLayer({
          id: "arsy-atlas-clusters-count",
          type: "symbol",
          source: "arsy-atlas-constellation",
          filter: ["has", "point_count"],
          layout: {
            "text-field": ["get", "point_count_abbreviated"],
            "text-size": ["step", ["get", "point_count"], 10, 100, 10.5],
            "text-font": ["Open Sans Semibold"],
            "text-allow-overlap": true,
            "text-ignore-placement": true
          },
          paint: {
            "text-color": "#f8fafc",
            "text-halo-color": "rgba(2, 6, 23, 0.72)",
            "text-halo-width": 0.8
          }
        });
      }
      if (!atlasInteractionsBound) {
        atlasInteractionsBound = true;
        map.on("mousemove", "arsy-atlas-nodes", (e) => {
          const feat = e.features && e.features[0];
          if (!feat || !feat.properties) return;
          map.getCanvas().style.cursor = "pointer";
          const p = feat.properties;
          showTacticalHoverTip(
            "<strong>" + esc(p.title || "Telemetry Node") + "</strong><span>" + esc((p.catLabel || "Node") + (p.kota ? " · " + p.kota : "")) + "</span>",
            e.originalEvent
          );
        });
        map.on("mouseleave", "arsy-atlas-nodes", () => {
          map.getCanvas().style.cursor = "";
          placeMapBorderTip(null, "");
        });
        map.on("click", "arsy-atlas-nodes", (e) => {
          const feat = e.features && e.features[0];
          if (!feat || !feat.properties) return;
          if (e.originalEvent) { e.originalEvent.stopPropagation(); e.originalEvent.preventDefault(); }
          placeMapBorderTip(null, "");
          closeAtlasClusterPopup();
          const entry = atlasConstellationIndex.get(String(feat.properties.aid || ""));
          if (!entry) return;
          if (entry.opRow && typeof openOperatorReportPopup === "function") {
            openOperatorReportPopup(entry.opRow);
          } else if (entry.gisPoint && typeof openPoint === "function") {
            openPoint(entry.gisPoint, null);
          }
        });
        ["arsy-atlas-clusters", "arsy-atlas-clusters-halo", "arsy-atlas-clusters-count"].forEach((cid) => {
          map.on("mousemove", cid, (e) => {
            const feat = e.features && e.features[0];
            if (!feat || !feat.properties) return;
            map.getCanvas().style.cursor = "pointer";
            const cnt = Number(feat.properties.point_count) || 0;
            showTacticalHoverTip(
              "<strong>" + cnt.toLocaleString("id-ID") + " Titik Telemetry</strong><span>Klik untuk zoom atau lihat daftar lokasi</span>",
              e.originalEvent
            );
          });
          map.on("mouseleave", cid, () => {
            map.getCanvas().style.cursor = "";
            placeMapBorderTip(null, "");
          });
          map.on("click", cid, (e) => {
            const feat = e.features && e.features[0];
            if (!feat || !feat.properties) return;
            if (e.originalEvent) { e.originalEvent.stopPropagation(); e.originalEvent.preventDefault(); }
            placeMapBorderTip(null, "");
            const src = map.getSource("arsy-atlas-constellation");
            if (!src || typeof src.getClusterExpansionZoom !== "function") return;
            const clusterId = Number(feat.properties.cluster_id);
            const totalCount = Number(feat.properties.point_count) || 0;
            const center = feat.geometry && feat.geometry.coordinates;
            if (!Number.isFinite(clusterId) || !center) return;

            const showClusterList = (leaves) => {
              if (gisInfoWin && typeof closePoint === "function") closePoint();
              if (typeof closeIrsmmPopover === "function") closeIrsmmPopover();
              if (typeof closeHudHelp === "function") closeHudHelp();
              closeAtlasClusterPopup();
              if (!Array.isArray(leaves) || !leaves.length || !window.maplibregl) return;
              const box = document.createElement("div");
              box.className = "atlas-cluster-pop";
              box.innerHTML = "<div class=\"atlas-cluster-pop-head\">"
                + "<strong>" + totalCount.toLocaleString("id-ID") + " Lokasi di Titik Ini</strong>"
                + (totalCount > leaves.length ? "<span>Menampilkan " + leaves.length + " teratas</span>" : "<span>Klik item untuk detail</span>")
                + "</div>"
                + "<div class=\"atlas-cluster-pop-list\"></div>";
              const listEl = box.querySelector(".atlas-cluster-pop-list");
              leaves.forEach((leaf) => {
                const props = leaf.properties || {};
                const rowBtn = document.createElement("button");
                rowBtn.type = "button";
                rowBtn.className = "atlas-cluster-pop-item";
                rowBtn.innerHTML = "<i style=\"background:" + esc(props.dotColor || "#22d3ee") + "\"></i>"
                  + "<span><b>" + esc(props.title || "Telemetry Node") + "</b>"
                  + "<small>" + esc((props.catLabel || "Node") + (props.kota ? " · " + props.kota : "")) + "</small></span>";
                rowBtn.addEventListener("click", (ev) => {
                  ev.stopPropagation();
                  closeAtlasClusterPopup();
                  const entry = atlasConstellationIndex.get(String(props.aid || ""));
                  if (!entry) return;
                  if (entry.opRow && typeof openOperatorReportPopup === "function") {
                    openOperatorReportPopup(entry.opRow);
                  } else if (entry.gisPoint && typeof openPoint === "function") {
                    openPoint(entry.gisPoint, null);
                  }
                });
                listEl.appendChild(rowBtn);
              });
              atlasClusterPopup = new window.maplibregl.Popup({
                closeButton: true,
                closeOnClick: true,
                maxWidth: "300px",
                offset: 12,
                className: "arsy-ml-popup is-atlas-cluster-pop"
              })
                .setLngLat(center)
                .setDOMContent(box)
                .addTo(map);
            };

            const leavesFn = src.getClusterLeaves || src.getLeaves;
            Promise.all([
              Promise.resolve(src.getClusterExpansionZoom(clusterId)).catch(() => (map.getZoom() || 5) + 2.2),
              typeof leavesFn === "function" ? Promise.resolve(leavesFn.call(src, clusterId, 24, 0)).catch(() => []) : Promise.resolve([])
            ]).then(([expZoom, leaves]) => {
              let minLng = 180, maxLng = -180, minLat = 90, maxLat = -90;
              (leaves || []).forEach((lf) => {
                const c = lf.geometry && lf.geometry.coordinates;
                if (!c) return;
                if (c[0] < minLng) minLng = c[0];
                if (c[0] > maxLng) maxLng = c[0];
                if (c[1] < minLat) minLat = c[1];
                if (c[1] > maxLat) maxLat = c[1];
              });
              const span = Math.hypot(maxLng - minLng, maxLat - minLat);
              const curZ = map.getZoom() || 4;
              if (leaves && leaves.length && (span < 0.0015 || curZ >= 12.6)) {
                showClusterList(leaves);
                return;
              }
              closeAtlasClusterPopup();
              const targetZ = Math.min(Math.max(Number(expZoom) || curZ + 2, curZ + 1.6), 14.2);
              map.easeTo({ center, zoom: targetZ, duration: 520, essential: true });
            });
          });
        });
      }
    }

    function paintAtlasConstellation() {
      if (!map || !mapStyleLoaded) return;
      const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
      const selPolres = (document.getElementById("mapPolres") || {}).value || "all";
      if (mapTheme !== "atlas") {
        clearAtlasConstellation();
        return;
      }
      const selYear = (document.getElementById("mapYear") || {}).value || "all";
      const selMonth = (document.getElementById("mapMonth") || {}).value || "all";
      const scope = typeof mapHudScope === "function" ? mapHudScope() : null;
      const scopeKey = scope ? mapHudFilterKey(scope) : "";

      const matchAtlasRegion = (kota, polres, mapPolda) => {
        if (selPolres !== "all") {
          const pName = polres || kota;
          if (typeof matchPolresRowScope === "function") {
            return matchPolresRowScope(kota, pName, mapPolda, { polda: selPolda, polres: selPolres });
          }
          return normalizePolresKey(kota) === normalizePolresKey(selPolres)
            || normalizePolresKey(pName) === normalizePolresKey(selPolres);
        }
        if (selPolda !== "all") {
          if (mapPolda) return mapPolda === selPolda;
          if (selPolda === "Jakarta Raya") {
            return (typeof METRO_KOTA !== "undefined" && METRO_KOTA.includes(kota)) || kotaPolda(kota) === selPolda;
          }
          return kotaPolda(kota) === selPolda;
        }
        if (mapPolda && typeof sessionPoldaKey === "function" && session && roleLevel(session) === "provinsi") {
          return mapPolda === sessionPoldaKey();
        }
        if (kota && typeof markerAllowed === "function") return markerAllowed(kota);
        return true;
      };

      const atlasConstellationFeatures = [];
      const ATLAS_COLOR_BY_KIND = {
        obv: "#22d3ee",
        wisata: "#34d399",
        ibadah: "#2dd4bf",
        blackspot: "#fb7185",
        macet: "#fbbf24",
        laka: "#f43f5e",
        rawanlaka: "#fb7185",
        jpl: "#38bdf8",
        contingency: "#f97316",
        operator: "#fb923c"
      };
      const pendingNodes = [];
      const activeAtlasOpIds = new Set();

      Object.entries(gisGroups).forEach(([kind, items]) => {
        if (GIS_CENTROID_LAYERS[kind]) return;
        const box = document.getElementById(GIS_IDS[kind]);
        const rawLayerOn = !!(box && box.checked);
        const layerOn = typeof polresSplitEffectiveOn === "function"
          ? polresSplitEffectiveOn(kind, rawLayerOn)
          : rawLayerOn;
        if (!layerOn) return;
        const meta = GIS_KIND[kind] || GIS_KIND.kota;
        items.forEach((item) => {
          const p = item && item.gisPoint;
          if (!p || p.isCentroid) return;
          if (kind === "jpl" && item.gisStatus && typeof gisStatusOn !== "undefined" && gisStatusOn[item.gisStatus] === false) return;
          if (p.opRow) {
            const tk = p.opRow.tingkat === "GN" ? "GN" : p.opRow.tingkat === "AG" ? "AG" : "PG";
            if (typeof opTingkatOn !== "undefined" && opTingkatOn[tk] === false) return;
            if (typeof polresSplitAllowsTingkat === "function" && !polresSplitAllowsTingkat(tk)) return;
          }
          if (!matchAtlasRegion(item.kota, item.polres, item.mapPolda)) return;
          if (typeof polresSplitAllowsStrategicPoint === "function" && !polresSplitAllowsStrategicPoint(kind, p)) return;
          if (p.opRow && GANGGUAN_RAWAN_SET.has(kind)) activeAtlasOpIds.add(Number(p.opRow.id));
          pendingNodes.push({
            lng: Number(p.lng),
            lat: Number(p.lat),
            kind,
            title: p.title,
            catLabel: p.jenisFasilitas ? ((meta.short || meta.label) + " · " + p.jenisFasilitas) : (meta.label || kind),
            kota: p.kota,
            payload: { gisPoint: p }
          });
        });
      });

      const gangguanBox = document.getElementById("gisGangguan");
      const rawGangguanOn = gangguanBox ? gangguanBox.checked : legendLayerOn("legendLayerOperator");
      const gangguanOn = typeof polresSplitEffectiveOn === "function"
        ? polresSplitEffectiveOn("operator", rawGangguanOn)
        : rawGangguanOn;
      if (gangguanOn && typeof surveyReports !== "undefined" && Array.isArray(surveyReports)) {
        surveyReports.forEach((row) => {
          if (activeAtlasOpIds.has(Number(row.id))) return;
          if (typeof surveyVisible === "function" && !surveyVisible(row)) return;
          const tk = row.tingkat === "GN" ? "GN" : row.tingkat === "AG" ? "AG" : "PG";
          if (typeof opTingkatOn !== "undefined" && opTingkatOn[tk] === false) return;
          if (typeof polresSplitAllowsTingkat === "function" && !polresSplitAllowsTingkat(tk)) return;
          const parsed = typeof parseSurveyCoord === "function" ? parseSurveyCoord(row.coord) : null;
          if (!parsed) return;
          const rowKota = row.kota || "";
          const rowPoldaKey = row.poldaKey || (rowKota ? kotaPolda(rowKota) : "");
          if (selPolda === "Jakarta Raya") {
            const isMetro = rowPoldaKey === "Jakarta Raya"
              || (typeof METRO_KOTA !== "undefined" && METRO_KOTA.includes(rowKota))
              || normalizePolresKey(row.polda || "") === "METRO JAYA";
            if (!isMetro) return;
          } else if (!matchAtlasRegion(rowKota, row.polres, rowPoldaKey)) {
            return;
          }
          const ymd = typeof surveyRowYmd === "function" ? surveyRowYmd(row) : (row.kegiatanDate || "");
          if (!mapDbRowMatchesPeriod(ymd, selYear, selMonth, true)) return;
          pendingNodes.push({
            lng: parsed.lng,
            lat: parsed.lat,
            kind: "operator",
            title: row.road || "Data Gangguan",
            catLabel: "Data Gangguan",
            kota: row.polres || row.kota || "",
            payload: { opRow: row }
          });
        });
      }

      const lakaBox = document.getElementById("gisLaka");
      const rawLakaOn = !!(lakaBox && lakaBox.checked);
      const lakaOn = typeof polresSplitEffectiveOn === "function"
        ? polresSplitEffectiveOn("laka", rawLakaOn)
        : rawLakaOn;
      if (lakaOn && mapHudLakaPins && mapHudLakaPins.ok && mapHudLakaPinsKey === scopeKey && Array.isArray(mapHudLakaPins.points)) {
        const srcPts = mapHudLakaPins.points;
        const step = Math.max(1, Math.floor(srcPts.length / 2500));
        for (let i = 0; i < srcPts.length; i += step) {
          const pt = srcPts[i];
          if (!pt || pt.length < 3) continue;
          const md = Number(pt[3]) || 0;
          pendingNodes.push({
            lng: Number(pt[1]),
            lat: Number(pt[2]),
            kind: "laka",
            title: "Kejadian Kecelakaan IRSMS #" + pt[0],
            catLabel: md > 0 ? ("Laka IRSMS · " + md + " MD") : "Laka IRSMS",
            kota: scope ? mapHudPlace(scope) : "Indonesia",
            payload: {
              gisPoint: {
                id: String(pt[0]),
                gisKind: "laka",
                title: "Kejadian Kecelakaan IRSMS",
                desc: md > 0 ? ("Korban meninggal dunia: " + md) : "Memuat rincian kejadian…",
                kota: scope ? mapHudPlace(scope) : "Indonesia",
                jam: md > 0 ? (md + " MD") : "Koordinat GPS IRSMS",
                lng: Number(pt[1]),
                lat: Number(pt[2]),
                photo: GIS_PHOTO.laka
              }
            }
          });
        }
      }

      if (!pendingNodes.length) {
        clearAtlasConstellation();
        return;
      }

      ensureAtlasConstellationLayers();
      closeAtlasClusterPopup();
      atlasConstellationIndex.clear();
      let seq = 0;
      pendingNodes.forEach((n) => {
        if (!Number.isFinite(n.lng) || !Number.isFinite(n.lat)) return;
        seq += 1;
        const aid = "AT-" + seq;
        atlasConstellationIndex.set(aid, n.payload);
        atlasConstellationFeatures.push({
          type: "Feature",
          geometry: { type: "Point", coordinates: [n.lng, n.lat] },
          properties: {
            aid,
            kind: n.kind,
            title: n.title || "Telemetry Node",
            catLabel: n.catLabel || n.kind,
            kota: n.kota || "",
            dotColor: ATLAS_COLOR_BY_KIND[n.kind] || "#38bdf8"
          }
        });
      });

      const src = map.getSource("arsy-atlas-constellation");
      if (src) src.setData({ type: "FeatureCollection", features: atlasConstellationFeatures });
      ATLAS_LAYER_IDS.forEach((id) => {
        if (map.getLayer(id)) {
          map.setLayoutProperty(id, "visibility", "visible");
          map.moveLayer(id);
        }
      });
    }

    function bindAtlasHudControls() {
      if (atlasHudBound) return;
      atlasHudBound = true;
      const hud = document.getElementById("atlasTelemetryHud");
      const minBtn = document.getElementById("atlasHudMinBtn");
      const camBtn = document.getElementById("atlasCamCycleBtn");
      if (minBtn && hud) {
        minBtn.addEventListener("click", () => {
          const min = hud.classList.toggle("is-min");
          minBtn.innerHTML = min ? "<i class=\"fa-solid fa-plus\"></i>" : "<i class=\"fa-solid fa-minus\"></i>";
        });
      }
      if (camBtn) {
        camBtn.addEventListener("click", () => {
          atlasCorridorIdx = (atlasCorridorIdx + 1) % ATLAS_CORRIDOR_FEEDS.length;
          updateAtlasTelemetryHud();
        });
      }
    }

    function updateAtlasTelemetryHud() {
      bindAtlasHudControls();
      const hud = document.getElementById("atlasTelemetryHud");
      if (!hud) return;
      const isAtlas = mapTheme === "atlas";
      const isTac = mapTheme === "tactical";
      hud.setAttribute("aria-hidden", isAtlas ? "false" : "true");
      if (!isAtlas) return;
      const feed = ATLAS_CORRIDOR_FEEDS[atlasCorridorIdx % ATLAS_CORRIDOR_FEEDS.length];
      setText("atlasCamTitle", feed.title);
      setText("atlasCamMeta", feed.meta);

      const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
      const selPolres = (document.getElementById("mapPolres") || {}).value || "all";
      const scope = typeof mapHudScope === "function" ? mapHudScope() : null;
      const scopeKey = scope ? mapHudFilterKey(scope) : "";

      const matchItemScope = (item) => {
        const kota = item && item.kota ? item.kota : "";
        const polres = (item && item.polres) || kota;
        if (selPolres !== "all") {
          return normalizePolresKey(kota) === normalizePolresKey(selPolres) || normalizePolresKey(polres) === normalizePolresKey(selPolres);
        }
        if (selPolda !== "all") {
          if (item && item.mapPolda) return item.mapPolda === selPolda;
          if (selPolda === "Jakarta Raya") return typeof METRO_KOTA !== "undefined" ? METRO_KOTA.includes(kota) : kotaPolda(kota) === selPolda;
          return kotaPolda(kota) === selPolda;
        }
        return true;
      };

      const stratKinds = ["obv", "wisata", "ibadah", "jpl"];
      const rawanKinds = ["blackspot", "macet", "rawanlaka", "rawanlanggar", "rawanlambat", "rawanpidana", "rawanbencana", "contingency"];
      let stratCount = 0;
      let rawanCount = 0;
      stratKinds.forEach((k) => { (gisGroups[k] || []).forEach((it) => { if (matchItemScope(it)) stratCount += 1; }); });
      rawanKinds.forEach((k) => { (gisGroups[k] || []).forEach((it) => { if (matchItemScope(it)) rawanCount += 1; }); });
      if (typeof surveyReports !== "undefined" && Array.isArray(surveyReports)) {
        surveyReports.forEach((row) => {
          if (typeof surveyVisible === "function" && !surveyVisible(row)) return;
          const rp = row.poldaKey || (row.kota ? kotaPolda(row.kota) : "");
          if (selPolres !== "all" && normalizePolresKey(row.polres || row.kota) !== normalizePolresKey(selPolres)) return;
          if (selPolda !== "all" && rp && rp !== selPolda) return;
          rawanCount += 1;
        });
      }
      let lakaCount = 0;
      const lakaLive = mapHudLive && mapHudLive.ok && mapHudLiveKey === scopeKey && mapHudLive.primary && mapHudLive.primary.laka;
      if (mapHudLakaPins && mapHudLakaPins.ok && mapHudLakaPinsKey === scopeKey && Array.isArray(mapHudLakaPins.points)) {
        lakaCount = mapHudLakaPins.points.length;
      } else if (lakaLive) {
        lakaCount = Number(lakaLive.total) || 0;
      } else {
        (gisGroups.laka || []).forEach((it) => { if (matchItemScope(it)) lakaCount += Math.max(1, Number(it.gisCount) || 1); });
      }
      const total = stratCount + rawanCount + lakaCount;
      setText("atlasNodeTotal", hudNum(total));
      setText("atlasCntLaka", hudCompact(lakaCount));
      setText("atlasCntStrat", hudCompact(stratCount));
      setText("atlasCntRawan", hudCompact(rawanCount));
    }

    function openTacticalHubPopup(hub) {
      if (!hub || !map || !window.maplibregl) return;
      enterMapPointFocus();
      panMapForPopup(hub.lng, hub.lat);
      const bList = Array.isArray(hub.breakdownList) && hub.breakdownList.length
        ? hub.breakdownList
        : (hub.breakdown || []).map((t) => ({ label: t, val: "", color: hub.ringColor || "#38bdf8" }));
      const chips = bList.map((b) =>
        "<span class=\"arsy-laka-chip\"><i style=\"background:" + esc(b.color) + "\"></i><b>" + esc(b.label) + "</b>" + (b.val ? "<em>" + esc(b.val) + "</em>" : "") + "</span>"
      ).join("");
      const subItems = (hub.members || []).slice(0, 5);
      const subRows = subItems.map((m, idx) => {
        const dotCol = m.dotColor || hub.ringColor || "#38bdf8";
        return "<button type=\"button\" class=\"arsy-tac-sub\" data-tac-idx=\"" + idx + "\">"
          + "<i class=\"arsy-tac-dot\" style=\"background:" + esc(dotCol) + "\"></i>"
          + "<span class=\"arsy-tac-txt\"><b>" + esc(m.title) + "</b><small>" + esc(m.catLabel + (m.kota ? " · " + m.kota : "")) + "</small></span>"
          + "<em>" + esc(hudCompact(m.count)) + "</em>"
          + "</button>";
      }).join("");
      const hubDateText = formatMapDateShort(hub.tanggal);
      const hubInitialRoad = hub.hasRealCoord ? (hub.nama_jalan || "Mencari nama jalan...") : "";
      const hubMetaStrip = "<div class=\"arsy-point-meta-cards is-compact\">"
        + "<div class=\"arsy-laka-road is-date\"><i class=\"fa-regular fa-calendar\"></i><span>" + esc(hubDateText) + "</span></div>"
        + (hub.hasRealCoord
          ? ("<div class=\"arsy-laka-road is-road\"><i class=\"fa-solid fa-road\"></i><span class=\"arsy-point-road-txt\">" + esc(hubInitialRoad) + "</span><em class=\"arsy-laka-road-src" + (hub.nama_jalan ? "" : " hidden-section") + "\"></em></div>")
          : "")
        + "</div>";
      const html = "<div class=\"arsy-iw is-tactical-hub-iw\">"
        + "<div class=\"arsy-tac-head\">"
        +   "<div class=\"arsy-tac-head-left\">"
        +     "<div class=\"arsy-iw-meta\"><i style=\"background:" + esc(hub.ringColor || "#38bdf8") + "\"></i>" + esc((hub.category || "Sektor").toUpperCase() + " · TACTICAL NODE") + "</div>"
        +     "<h4>" + esc(hub.title) + "</h4>"
        +   "</div>"
        +   "<div class=\"arsy-tac-kpi\"><strong>" + esc(hudCompact(hub.totalEvents)) + "</strong><span>" + esc(hub.pointCount + " titik") + "</span></div>"
        + "</div>"
        + "<div class=\"arsy-iw-body\">"
        +   hubMetaStrip
        +   (chips ? "<div class=\"arsy-tac-chips\">" + chips + "</div>" : "")
        +   (subRows ? "<div class=\"arsy-tac-list\">" + subRows + "</div>" : "")
        +   "<div class=\"arsy-iw-foot\"><span><i class=\"fa-solid fa-location-crosshairs\"></i> " + hub.lat.toFixed(4) + ", " + hub.lng.toFixed(4) + "</span><span>Klik item untuk detail</span></div>"
        + "</div></div>";
      if (gisInfoWin) {
        const prev = gisInfoWin;
        gisInfoWin = null;
        prev.remove();
      }
      const popup = new window.maplibregl.Popup({
        anchor: "bottom",
        offset: [0, -18],
        closeButton: true,
        closeOnClick: true,
        maxWidth: "352px",
        className: "arsy-ml-popup"
      }).setLngLat([hub.lng, hub.lat]).setHTML(html).addTo(map);
      gisInfoWin = popup;
      const popEl = popup.getElement && popup.getElement();
      if (hub.hasRealCoord && !hub.nama_jalan && popEl) {
        resolvePopupRoadEl(popEl, hub.lat, hub.lng, hub);
      }
      if (popEl) {
        popEl.querySelectorAll("[data-tac-idx]").forEach((btn) => {
          btn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            const m = subItems[Number(btn.getAttribute("data-tac-idx"))];
            if (!m) return;
            if (m.kind === "operator" && m.opRow && typeof openOperatorReportPopup === "function") {
              openOperatorReportPopup(m.opRow);
              return;
            }
            if (m.gisPoint && typeof openPoint === "function") {
              openPoint(m.gisPoint, null);
              return;
            }
            if (typeof openPoint === "function") {
              openPoint({
                id: m.rawId || m.uid,
                gisKind: m.kind === "laka" && /^\d+$/.test(String(m.rawId || "")) ? "laka" : (GIS_KIND[m.kind] ? m.kind : "blackspot"),
                title: m.title,
                desc: m.desc,
                kota: m.kota,
                lat: m.lat,
                lng: m.lng,
                jam: m.catLabel,
                photo: GIS_PHOTO[m.kind] || GIS_PHOTO.blackspot
              }, null);
            }
          });
        });
      }
      popup.on("close", () => {
        if (gisInfoWin === popup) {
          gisInfoWin = null;
          exitMapPointFocus();
        }
      });
    }

    function bindTacticalInteractions() {
      if (!map || tacticalInteractionsBound) return;
      tacticalInteractionsBound = true;
      const clearHoverHighlight = () => {
        if (tacticalHoveredHubId) {
          tacticalHoveredHubId = "";
          if (map.getLayer("arsy-tactical-links-hover")) map.setFilter("arsy-tactical-links-hover", ["==", ["get", "hubId"], "__none__"]);
          if (map.getLayer("arsy-tactical-hubs-hover")) map.setFilter("arsy-tactical-hubs-hover", ["==", ["get", "hubId"], "__none__"]);
        }
        if (tacticalHoveredRoute) {
          tacticalHoveredRoute = "";
          if (map.getLayer("arsy-routes-hover")) map.setFilter("arsy-routes-hover", ["==", ["get", "name"], "__none__"]);
        }
      };

      map.on("mousemove", (e) => {
        const now = performance.now();
        if (now - tacticalLastHoverTs < 35) return;
        tacticalLastHoverTs = now;
        const queryLayers = [
          "arsy-tactical-hubs", "arsy-tactical-satellites",
          "arsy-routes-tol", "arsy-routes-arteri", "arsy-routes-local", "arsy-routes-rail"
        ].filter((id) => map.getLayer(id) && map.getLayoutProperty(id, "visibility") !== "none");
        if (!queryLayers.length) return;
        const feats = map.queryRenderedFeatures(e.point, { layers: queryLayers });
        if (!feats || !feats.length) {
          if (tacticalHoveredHubId || tacticalHoveredRoute) {
            clearHoverHighlight();
            map.getCanvas().style.cursor = "";
            placeMapBorderTip(null, "");
          }
          return;
        }
        const top = feats[0];
        const lid = top.layer && top.layer.id;
        const props = top.properties || {};
        map.getCanvas().style.cursor = "pointer";
        if (lid === "arsy-tactical-hubs" || lid === "arsy-tactical-satellites") {
          const hid = String(props.hubId || "");
          if (hid && hid !== tacticalHoveredHubId) {
            tacticalHoveredHubId = hid;
            if (map.getLayer("arsy-tactical-links-hover")) map.setFilter("arsy-tactical-links-hover", ["==", ["get", "hubId"], hid]);
            if (map.getLayer("arsy-tactical-hubs-hover")) map.setFilter("arsy-tactical-hubs-hover", ["==", ["get", "hubId"], hid]);
          }
          if (tacticalHoveredRoute) {
            tacticalHoveredRoute = "";
            if (map.getLayer("arsy-routes-hover")) map.setFilter("arsy-routes-hover", ["==", ["get", "name"], "__none__"]);
          }
          if (lid === "arsy-tactical-hubs") {
            showTacticalHoverTip(
              "<strong>" + esc(props.title || "Tactical Hub") + "</strong><span>" + esc((props.category || "Sektor") + " · " + hudCompact(props.totalEvents) + " kejadian (" + (props.pointCount || 1) + " titik)") + "</span>",
              e.originalEvent
            );
          } else {
            showTacticalHoverTip(
              "<strong>" + esc(props.title || "Titik Taktis") + "</strong><span>" + esc((props.catLabel || "Hotspot") + " · " + (props.kota || "Wilayah") + " (" + hudCompact(props.count || 1) + ")") + "</span>",
              e.originalEvent
            );
          }
          return;
        }
        clearHoverHighlight();
        const rName = String(props.name || "");
        if (rName && rName !== tacticalHoveredRoute) {
          tacticalHoveredRoute = rName;
          if (map.getLayer("arsy-routes-hover")) map.setFilter("arsy-routes-hover", ["==", ["get", "name"], rName]);
        }
        const badge = props.kind === "rail" ? "Jalur Kereta Api" : (props.kind === "local" ? "Koridor Taktis Kota" : (props.kind === "arteri" ? "Jalan Arteri" : "Jalan Tol"));
        const flowNote = mapTheme === "tactical" && props.flowLabel ? (" · " + props.flowLabel) : "";
        showTacticalHoverTip("<strong>" + esc(rName) + "</strong><span>" + esc(badge + flowNote) + (props.desc ? " · " + esc(props.desc) : "") + "</span>", e.originalEvent);
      });

      map.on("click", "arsy-tactical-satellites", (e) => {
        const feat = e.features && e.features[0];
        if (!feat || !feat.properties) return;
        if (e.originalEvent) { e.originalEvent.stopPropagation(); e.originalEvent.preventDefault(); }
        placeMapBorderTip(null, "");
        const sat = tacticalSatIndex.get(String(feat.properties.satId || ""));
        if (!sat) return;
        requestAnimationFrame(() => {
          if (sat.kind === "operator" && sat.opRow && typeof openOperatorReportPopup === "function") {
            openOperatorReportPopup(sat.opRow);
            return;
          }
          if (sat.gisPoint && typeof openPoint === "function") {
            openPoint(sat.gisPoint, null);
            return;
          }
          openPoint({
            id: sat.rawId || sat.uid,
            gisKind: sat.kind === "laka" && /^\d+$/.test(String(sat.rawId || "")) ? "laka" : (GIS_KIND[sat.kind] ? sat.kind : "blackspot"),
            title: sat.title,
            desc: sat.desc,
            kota: sat.kota,
            lat: sat.lat,
            lng: sat.lng,
            jam: sat.catLabel,
            photo: GIS_PHOTO[sat.kind] || GIS_PHOTO.blackspot
          }, null);
        });
      });

      map.on("click", "arsy-tactical-hubs", (e) => {
        const feat = e.features && e.features[0];
        if (!feat || !feat.properties) return;
        if (e.originalEvent) { e.originalEvent.stopPropagation(); e.originalEvent.preventDefault(); }
        placeMapBorderTip(null, "");
        const hub = tacticalHubIndex.get(String(feat.properties.hubId || ""));
        if (!hub) return;
        const selPolres = (document.getElementById("mapPolres") || {}).value || "all";
        const curZ = typeof map.getZoom === "function" ? map.getZoom() : 5;
        if (selPolres === "all" && curZ < 11.5 && hub.hubSpan > 0.02 && hub.pointCount > 2) {
          map.flyTo({ center: [hub.lng, hub.lat], zoom: Math.min(13.2, curZ + 2.2), pitch: map3dOn ? 42 : 0, duration: 700, essential: true });
          return;
        }
        requestAnimationFrame(() => openTacticalHubPopup(hub));
      });
    }

    function syncMapHomeBtn() {
      const btn = document.getElementById("mapHomeBtn");
      if (!btn) return;
      const isEn = typeof window.arsyIsEn === "function" && window.arsyIsEn();
      const level = session ? roleLevel(session) : "nasional";
      const polda = (document.getElementById("mapPolda") || {}).value || "all";
      const polres = (document.getElementById("mapPolres") || {}).value || "all";
      let show = false;
      let label = isEn ? "Indonesia" : "Indonesia";
      let title = isEn ? "Back to Indonesia view" : "Kembali ke Indonesia";
      const zoomedIn = map && typeof map.getZoom === "function" && map.getZoom() > 5.2;
      if (polda !== "all" && polres !== "all") {
        show = true;
        label = isEn ? "Polda" : "Polda";
        title = isEn ? "Back to Polda view" : "Kembali ke Polda";
      } else if (level === "nasional" && (polda !== "all" || zoomedIn)) {
        show = true;
      } else if (level === "provinsi" && polres !== "all") {
        show = true;
        label = isEn ? "Polda" : "Polda";
        title = isEn ? "Back to Polda view" : "Kembali ke Polda";
      }
      const span = btn.querySelector("span");
      if (span) span.textContent = label;
      btn.title = title;
      btn.hidden = !show;
      btn.setAttribute("aria-hidden", show ? "false" : "true");
      btn.classList.toggle("is-on", show);
    }

    function resetMapHomeView() {
      if (resetMapHomeView.busy) return;
      resetMapHomeView.busy = true;
      setTimeout(() => { resetMapHomeView.busy = false; }, 400);
      const polda = document.getElementById("mapPolda");
      const polres = document.getElementById("mapPolres");
      const level = session ? roleLevel(session) : "nasional";
      const poldaVal = (polda && polda.value) || "all";
      const polresVal = (polres && polres.value) || "all";
      if (poldaVal !== "all" && polresVal !== "all") {
        if (typeof closePoint === "function") closePoint();
        if (typeof fillMapPolres === "function") fillMapPolres();
        else if (polres && !polres.disabled) polres.value = "all";
        if (polda && typeof paintMapFilterCombo === "function") paintMapFilterCombo(polda);
        if (polres && typeof paintMapFilterCombo === "function") paintMapFilterCombo(polres);
        if (typeof paintMapHud === "function") paintMapHud();
        if (typeof syncMapLegendUi === "function") syncMapLegendUi();
        if (typeof syncKinerjaPanelToFilter === "function") syncKinerjaPanelToFilter("mapPolres");
        if (typeof syncLseNewsToFilter === "function") syncLseNewsToFilter("mapPolres");
        if (typeof syncSafeFiltersFromMap === "function") syncSafeFiltersFromMap();
        if (typeof flyMapToFilter === "function") flyMapToFilter();
        requestAnimationFrame(() => {
          if (typeof flyMapToFilter === "function") flyMapToFilter();
        });
        syncMapHomeBtn();
        return;
      }
      restoreIndonesiaHomeLayout();
      if (level === "nasional" && polda && !polda.disabled) polda.value = "all";
      if (typeof fillMapPolres === "function") fillMapPolres();
      if ((level === "nasional" || level === "provinsi") && polres && !polres.disabled) polres.value = "all";
      if (polda && typeof paintMapFilterCombo === "function") paintMapFilterCombo(polda);
      if (polres && typeof paintMapFilterCombo === "function") paintMapFilterCombo(polres);
      if (typeof paintMapHud === "function") paintMapHud();
      if (typeof syncMapLegendUi === "function") syncMapLegendUi();
      if (typeof paintMapBorders === "function") paintMapBorders();
      if (typeof applyGisScope === "function") applyGisScope();
      if (typeof syncKinerjaPanelToFilter === "function") syncKinerjaPanelToFilter("mapPolda");
      if (typeof syncLseNewsToFilter === "function") syncLseNewsToFilter("mapPolda");
      if (typeof syncSafeFiltersFromMap === "function") syncSafeFiltersFromMap();
      const goHome = () => {
        if (level === "nasional") fitIndonesiaHome(false);
        else if (typeof flyMapToFilter === "function") flyMapToFilter();
      };
      goHome();
      requestAnimationFrame(goHome);
      setTimeout(goHome, 160);
      setTimeout(goHome, 480);
      syncMapHomeBtn();
    }
    window.resetMapHomeView = resetMapHomeView;

    function flyMapToFilter() {
      const polresNow = (document.getElementById("mapPolres") || {}).value || "all";
      if (polresNow === "all" && typeof closePoint === "function") closePoint();
      if (typeof syncPolresSplitMode === "function") syncPolresSplitMode();
      if (typeof paintMapHud === "function") paintMapHud();
      if (typeof syncMapLegendUi === "function") syncMapLegendUi();
      syncMapHomeBtn();
      if (!map) return;
      paintMapBorders();
      applyGisScope();
      const polda = (document.getElementById("mapPolda") || {}).value || "all";
      const polres = (document.getElementById("mapPolres") || {}).value || "all";
      if (polda === "all") {
        fitIndonesiaHome(true);
        return;
      }
      if (!fitPoldaGeo(polda, polres && polres !== "all" ? polres : "")) {
        fitIndonesiaHome(true);
      }
    }

    function placeFilterMenu(wrap) {
      const btn = wrap.querySelector(".map-filter-btn");
      const menu = wrap._filterMenu;
      if (!btn || !menu) return;
      const rect = btn.getBoundingClientRect();
      const searchable = menu.classList.contains("has-search");
      const width = Math.max(rect.width, searchable ? 240 : 216);
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      let left = rect.left;
      if (left + width > window.innerWidth - 8) left = window.innerWidth - width - 8;
      menu.style.position = "fixed";
      menu.style.zIndex = "80";
      menu.style.left = Math.max(8, left) + "px";
      menu.style.width = width + "px";
      if (spaceBelow < 200 && spaceAbove > spaceBelow) {
        menu.style.top = "auto";
        menu.style.bottom = (window.innerHeight - rect.top + 6) + "px";
        menu.style.maxHeight = Math.max(150, Math.min(320, spaceAbove - 16)) + "px";
      } else {
        menu.style.bottom = "auto";
        menu.style.top = (rect.bottom + 6) + "px";
        menu.style.maxHeight = Math.max(150, Math.min(320, spaceBelow - 16)) + "px";
      }
    }

    function closeMapFilterMenus(except) {
      document.querySelectorAll(".map-filter-combo.is-open").forEach((node) => {
        if (node !== except) {
          node.classList.remove("is-open");
          if (node._filterMenu) node._filterMenu.classList.remove("is-open");
        }
      });
    }

    function mapFilterDisplayText(select, rawText) {
      let text = String(rawText || "");
      if (!select) return text;
      if (select.id === "mapPolda") {
        text = text.replace(/^Polda\s+/i, "");
      } else if (select.id === "mapPolres") {
        text = text.replace(/^(Polrestabes|Polresta|Polres)\s+/i, "");
      }
      return text;
    }

    function filterMapComboOptions(wrap, rawQuery) {
      const menu = wrap && wrap._filterMenu;
      const list = wrap && wrap._filterList;
      if (!menu || !list) return 0;
      const q = String(rawQuery || "").trim().toLowerCase().replace(/\s+/g, " ");
      const clearBtn = wrap._filterSearchClear;
      if (clearBtn) clearBtn.classList.toggle("hidden-section", !q);
      let shown = 0;
      list.querySelectorAll("button[data-value]").forEach((optBtn) => {
        const hay = String(optBtn.dataset.search || optBtn.textContent || "").toLowerCase();
        const match = !q || hay.includes(q);
        optBtn.classList.toggle("hidden-section", !match);
        if (match) shown += 1;
      });
      if (wrap._filterEmpty) {
        wrap._filterEmpty.classList.toggle("hidden-section", shown > 0);
      }
      return shown;
    }

    function paintMapFilterCombo(select) {
      const wrap = select.closest(".map-filter-combo");
      if (!wrap) return;
      const btn = wrap.querySelector(".map-filter-btn span");
      const menu = wrap._filterMenu || wrap.querySelector(".map-filter-menu");
      const list = wrap._filterList || menu;
      if (!btn || !menu || !list) return;
      const current = select.selectedOptions[0];
      const text = mapFilterDisplayText(select, current ? current.textContent : "Semua");
      btn.textContent = text;
      wrap.querySelector(".map-filter-btn").title = text;
      wrap.classList.toggle("is-disabled", !!select.disabled);
      wrap.querySelector(".map-filter-btn").disabled = !!select.disabled;
      list.innerHTML = [...select.options].map((option) => {
        const on = option.value === select.value ? " class=\"is-on\"" : "";
        const raw = String(option.textContent || "");
        const label = mapFilterDisplayText(select, raw);
        const searchHay = (label + " " + raw + " " + option.value).replace(/\s+/g, " ").trim().toLowerCase();
        return `<button type="button"${on} data-value="${esc(option.value)}" data-search="${esc(searchHay)}">${esc(label)}</button>`;
      }).join("");
      if (wrap._filterSearchInput) {
        filterMapComboOptions(wrap, wrap._filterSearchInput.value);
      }
    }

    function bindMapFilterCombos() {
      arsyPopulateYearSelects();
      const homeBtn = document.getElementById("mapHomeBtn");
      if (homeBtn && homeBtn.dataset.bound !== "1") {
        homeBtn.dataset.bound = "1";
        homeBtn.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          resetMapHomeView();
        });
      }
      document.querySelectorAll("#mapFilters select").forEach((select) => {
        if (select.dataset.combo === "1") return;
        select.dataset.combo = "1";
        const wrap = document.createElement("div");
        wrap.className = "map-filter-combo";
        select.parentNode.insertBefore(wrap, select);
        wrap.appendChild(select);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "map-filter-btn";
        btn.innerHTML = "<span></span>";
        const menu = document.createElement("div");
        const isSearchable = select.id === "mapPolda" || select.id === "mapPolres";
        menu.className = "map-filter-menu" + (isSearchable ? " has-search" : "");
        const list = document.createElement("div");
        list.className = "map-filter-options";
        if (isSearchable) {
          const searchWrap = document.createElement("div");
          searchWrap.className = "map-filter-search-wrap";
          const ph = select.id === "mapPolda" ? "Cari Polda..." : "Cari Polres / Kota...";
          searchWrap.innerHTML = `<i class="fa-solid fa-magnifying-glass"></i><input type="search" class="map-filter-search" placeholder="${esc(ph)}" aria-label="${esc(ph)}" autocomplete="off" spellcheck="false"><button type="button" class="map-filter-search-clear hidden-section" aria-label="Hapus pencarian" title="Hapus pencarian"><i class="fa-solid fa-xmark"></i></button>`;
          const emptyEl = document.createElement("div");
          emptyEl.className = "map-filter-empty hidden-section";
          emptyEl.textContent = "Wilayah tidak ditemukan";
          menu.append(searchWrap, list, emptyEl);
          const input = searchWrap.querySelector(".map-filter-search");
          const clearBtn = searchWrap.querySelector(".map-filter-search-clear");
          wrap._filterSearchInput = input;
          wrap._filterSearchClear = clearBtn;
          wrap._filterEmpty = emptyEl;
          input.addEventListener("input", () => {
            filterMapComboOptions(wrap, input.value);
            list.scrollTop = 0;
          });
          input.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              closeMapFilterMenus();
              btn.focus({ preventScroll: true });
            } else if (event.key === "Enter") {
              event.preventDefault();
              const firstVisible = list.querySelector("button[data-value]:not(.hidden-section)");
              if (firstVisible) firstVisible.click();
            }
          });
          clearBtn.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            input.value = "";
            filterMapComboOptions(wrap, "");
            input.focus({ preventScroll: true });
          });
        } else {
          menu.appendChild(list);
        }
        wrap._filterMenu = menu;
        wrap._filterList = list;
        document.body.appendChild(menu);
        wrap.append(btn);
        btn.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          if (select.disabled) return;
          const open = !wrap.classList.contains("is-open");
          closeMapFilterMenus(wrap);
          wrap.classList.toggle("is-open", open);
          menu.classList.toggle("is-open", open);
          if (open) {
            if (wrap._filterSearchInput) {
              wrap._filterSearchInput.value = "";
              filterMapComboOptions(wrap, "");
            }
            placeFilterMenu(wrap);
            requestAnimationFrame(() => {
              const activeOpt = list.querySelector("button.is-on:not(.hidden-section)");
              if (activeOpt) activeOpt.scrollIntoView({ block: "nearest" });
              if (wrap._filterSearchInput) {
                wrap._filterSearchInput.focus({ preventScroll: true });
              }
            });
          }
        });
        list.addEventListener("click", (event) => {
          const item = event.target.closest("[data-value]");
          if (!item) return;
          select.value = item.getAttribute("data-value");
          select.dispatchEvent(new Event("change", { bubbles: true }));
          wrap.classList.remove("is-open");
          menu.classList.remove("is-open");
          paintMapFilterCombo(select);
        });
        new MutationObserver(() => paintMapFilterCombo(select)).observe(select, {
          childList: true,
          attributes: true,
          attributeFilter: ["disabled"]
        });
        paintMapFilterCombo(select);
      });
      document.addEventListener("click", (event) => {
        if (event.target.closest(".map-filter-combo") || event.target.closest(".map-filter-menu")) return;
        closeMapFilterMenus();
      });
      window.addEventListener("resize", () => {
        document.querySelectorAll(".map-filter-combo.is-open").forEach(placeFilterMenu);
      });
      window.addEventListener("scroll", (event) => {
        const target = event.target;
        if (target && target instanceof Element && target.closest(".map-filter-menu, .map-filter-combo")) return;
        const filters = document.getElementById("mapFilters");
        if (target === document || target === document.documentElement || target === document.body || (target instanceof Node && filters && target.contains(filters))) {
          closeMapFilterMenus();
        }
      }, true);
    }

    function mapPolresOverviewQuiet() {
      return false;
    }

    function dataPrimaryMapLayersOn() {
      return Object.keys(GIS_IDS).some((kind) => {
        const box = document.getElementById(GIS_IDS[kind]);
        return !!(box && box.checked);
      }) || !!(document.getElementById("gisGangguan") && document.getElementById("gisGangguan").checked);
    }

    function applyGisScope() {
      if (!map) return;
      const counts = {
        mobilitas: 0, cctv: 0, contingency: 0, petugas: 0,
        laka: 0, langgar: 0, jpl: 0, blackspot: 0, macet: 0,
        rawanlaka: 0, rawanlanggar: 0, rawanlambat: 0, rawanpidana: 0, rawanbencana: 0,
        obv: 0, wisata: 0, ibadah: 0, kota: 0, perangkat: 0, rutin: 0
      };
      const jplCounts = { aktif: 0, liar: 0, ditutup: 0, flyover: 0, lain: 0 };
      const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
      const selPolres = (document.getElementById("mapPolres") || {}).value || "all";
      const markerMatchesFilter = (kota, item) => {
        const polresName = (item && item.polres) || kota;
        if (selPolres !== "all") {
          if (typeof matchPolresRowScope === "function") {
            return matchPolresRowScope(kota, polresName, item && item.mapPolda, { polda: selPolda, polres: selPolres });
          }
          return normalizePolresKey(kota) === normalizePolresKey(selPolres)
            || normalizePolresKey(polresName) === normalizePolresKey(selPolres);
        }
        if (selPolda !== "all") {
          if (item && item.mapPolda) return item.mapPolda === selPolda;
          if (selPolda === "Jakarta Raya") return typeof METRO_KOTA !== "undefined" ? METRO_KOTA.includes(kota) : kotaPolda(kota) === selPolda;
          return kotaPolda(kota) === selPolda;
        }
        if (item && item.mapPolda && typeof sessionPoldaKey === "function" && session && roleLevel(session) === "provinsi") {
          return item.mapPolda === sessionPoldaKey();
        }
        if (kota && typeof markerAllowed === "function" && !item) return markerAllowed(kota);
        return !kota || markerAllowed(kota);
      };
      activeGisEntries = [];
      Object.entries(gisGroups).forEach(([kind, items]) => {
        const box = document.getElementById(GIS_IDS[kind]);
        const rawLayerOn = box ? box.checked : false;
        const layerOn = typeof polresSplitEffectiveOn === "function"
          ? polresSplitEffectiveOn(kind, rawLayerOn)
          : rawLayerOn;
        const meta = GIS_KIND[kind] || GIS_KIND.kota;
        items.forEach((item) => {
          const allowed = markerMatchesFilter(item.kota, item);
          if (allowed) {
            counts[kind] = (counts[kind] || 0) + (Number(item.gisCount) > 0 ? Number(item.gisCount) : 1);
            if (kind === "jpl") {
              const status = item.gisStatus;
              if (jplCounts[status] != null) jplCounts[status] += 1;
            }
          }
          const statusOn = kind !== "jpl" || !item.gisStatus || gisStatusOn[item.gisStatus] !== false;
          const opRowOk = !(typeof isPolresSplitActive === "function" && isPolresSplitActive()
            && item.gisPoint && item.gisPoint.opRow && typeof polresSplitAllowsTingkat === "function")
            || polresSplitAllowsTingkat(item.gisPoint.opRow.tingkat === "GN" ? "GN" : item.gisPoint.opRow.tingkat === "AG" ? "AG" : "PG");
          const stratFacOk = typeof polresSplitAllowsStrategicPoint !== "function"
            || polresSplitAllowsStrategicPoint(kind, item.gisPoint);
          const show = !!(map && allowed && layerOn && statusOn && opRowOk && stratFacOk && mapTheme !== "tactical" && mapTheme !== "atlas");
          item.visible = show;
          if (show) {
            activeGisEntries.push({
              isOperator: false,
              entry: item,
              marker: item.marker,
              lng: item.gisPoint.lng,
              lat: item.gisPoint.lat,
              color: meta.color || "#2563eb",
              label: meta.label || kind
            });
          } else if (item.onMap) {
            item.marker.remove();
            item.onMap = false;
          }
        });
      });
      const scope = typeof mapHudScope === "function" ? mapHudScope() : null;
      const scopeKey = scope ? mapHudFilterKey(scope) : "";
      const lakaBox = document.getElementById("gisLaka");
      const lakaWant = typeof polresSplitEffectiveOn === "function"
        ? polresSplitEffectiveOn("laka", !!(lakaBox && lakaBox.checked))
        : !!(lakaBox && lakaBox.checked);
      if ((lakaWant || (typeof isPolresSplitActive === "function" && isPolresSplitActive())) && scope) ensureMapLakaPins(scope);
      const lakaLive = mapHudLive && mapHudLive.ok && mapHudLiveKey === scopeKey && mapHudLive.primary && mapHudLive.primary.laka;
      if (mapHudLakaPins && mapHudLakaPins.ok && mapHudLakaPinsKey === scopeKey && Array.isArray(mapHudLakaPins.points)) {
        counts.laka = mapHudLakaPins.points.length;
      } else if (lakaLive) {
        counts.laka = Number(lakaLive.total) || 0;
      }
      if (typeof paintTacticalNetwork === "function") paintTacticalNetwork();
      if (typeof paintAtlasConstellation === "function") paintAtlasConstellation();
      if (typeof updateAtlasTelemetryHud === "function") updateAtlasTelemetryHud();
      paintGisCounts(counts, jplCounts);

      const jplBox = document.getElementById("gisJpl");
      const jplChips = document.getElementById("suppJplChips");
      if (jplChips) jplChips.classList.toggle("hidden-section", !(jplBox && jplBox.checked));

      const radarBox = document.getElementById("suppRadar");
      const radarOn = radarBox ? radarBox.checked : true;
      if (radarOverlay && radarOverlay.div) radarOverlay.div.style.display = radarOn ? "" : "none";

      const choroBox = document.getElementById("suppChoropleth");
      const choroOn = !choroBox || choroBox.checked;
      const choroChips = document.getElementById("suppChoroChips");
      if (choroChips) choroChips.classList.toggle("hidden-section", !choroOn);
      const legend = document.getElementById("mapLegendBtn");
      if (legend) legend.style.opacity = choroOn ? "" : "0.4";
      const vizState = document.getElementById("summaryVizState");
      if (vizState) {
        const meta = MAP_PILLAR_META[hudRankPillar] || MAP_PILLAR_META.aman;
        vizState.textContent = choroOn ? meta.label : "Nonaktif";
      }

      const activeBoxes = document.querySelectorAll("#drawerTabRingkasan input[type=\"checkbox\"]:checked").length;
      const activeEl = document.getElementById("hudSuppActiveCount");
      if (activeEl) activeEl.textContent = activeBoxes + " aktif";
      if (typeof syncDataPrimaryUi === "function") syncDataPrimaryUi();
      paintOperatorReportMarkers();
      paintCoordPinLayer();
      if (typeof paintPolresEmblems === "function") paintPolresEmblems();
      if (typeof isPolresSplitActive === "function" && isPolresSplitActive() !== polresSplitLastWasActive && typeof syncPolresSplitMode === "function") {
        syncPolresSplitMode();
      }
      if (typeof syncPolresMapCounter === "function") syncPolresMapCounter();
      if (typeof isPolresSplitActive === "function" && isPolresSplitActive() && typeof renderPolresSplitPanel === "function") {
        renderPolresSplitPanel(true);
      }
    }

    let operatorReportMarkers = [];
    let activeGisEntries = [];
    let activeOperatorEntries = [];
    let clusterMarkers = [];
    let clusterRaf = 0;
    let coordSpiderMarkers = [];

    function clearCoordSpiderMarkers() {
      coordSpiderMarkers.forEach((m) => { try { m.remove(); } catch (_) {} });
      coordSpiderMarkers = [];
    }
    const opTingkatOn = { PG: true, AG: true, GN: true };

    function operatorPinColor(tingkat) {
      if (tingkat === "GN") return "#e11d48";
      if (tingkat === "AG") return "#f59e0b";
      return "#f97316";
    }

    let pointFocusSaved = null;
    let activeOperatorPopupId = null;

    function setKinerjaLabelsHidden(hidden) {
      const view = document.getElementById("viewMap");
      const hud = document.getElementById("mapHud");
      const overlay = document.getElementById("arsyBadgeOverlay");
      if (view) view.classList.toggle("is-point-focus", hidden);
      if (hud) hud.classList.toggle("is-point-focus", hidden);
      if (overlay) overlay.classList.toggle("is-point-hidden", hidden);
      if (typeof placeMapBorderTip === "function") placeMapBorderTip(null, "");
      if (hidden) {
        const ov = document.getElementById("arsyBadgeOverlay");
        if (ov) ov.style.display = "none";
      } else {
        const ov = document.getElementById("arsyBadgeOverlay");
        if (ov) ov.style.display = "";
        if (typeof paintScoreBadges === "function") paintScoreBadges();
      }
    }

    function enterMapPointFocus() {
      const hud = document.getElementById("mapHud");
      const drawer = document.getElementById("mapDrawer");
      const news = document.getElementById("newsFeedPanel");
      const legendWrap = document.getElementById("mapLegendWrap");
      const legendFold = document.getElementById("mapLegendFold");
      setKinerjaLabelsHidden(true);
      if (!pointFocusSaved) {
        pointFocusSaved = {
          drawer: Boolean(drawer && drawer.classList.contains("is-open")),
          news: Boolean(news && news.classList.contains("is-open")),
          kinerja: (typeof nfKinerja !== "undefined" && nfKinerja) ? { ...nfKinerja } : null,
          legendFolded: Boolean(legendWrap && legendWrap.classList.contains("is-folded"))
        };
      }
      if (drawer && drawer.classList.contains("is-open") && typeof setMapDrawer === "function") {
        setMapDrawer(false, true);
      }
      if (news && news.classList.contains("is-open") && typeof setNewsFeedOpen === "function") {
        setNewsFeedOpen(false, true, true);
      }
      if (legendWrap && !legendWrap.classList.contains("is-folded")) {
        legendWrap.classList.add("is-folded");
        if (legendFold) legendFold.setAttribute("aria-expanded", "false");
      }
      if (typeof closeAtlasClusterPopup === "function") closeAtlasClusterPopup();
      if (typeof closeCoordClusterPopup === "function") closeCoordClusterPopup();
      if (typeof closeIrsmmPopover === "function") closeIrsmmPopover();
      if (typeof closeLegendMenu === "function") closeLegendMenu();
      if (typeof closeHudHelp === "function") closeHudHelp();
      if (typeof placeMapBorderTip === "function") placeMapBorderTip(null, "");
    }

    window.closeMapOverlaysForDetail = () => {
      pointFocusSaved = null;
      if (typeof closePoint === "function") closePoint();
      if (typeof closeAtlasClusterPopup === "function") closeAtlasClusterPopup();
      if (typeof closeCoordClusterPopup === "function") closeCoordClusterPopup();
      if (typeof closeIrsmmPopover === "function") closeIrsmmPopover();
      if (typeof closeHudHelp === "function") closeHudHelp();
      if (typeof placeMapBorderTip === "function") placeMapBorderTip(null, "");
      if (typeof setMapThemeDropdownOpen === "function") setMapThemeDropdownOpen(false);
      if (typeof closeAllFilterCombos === "function") closeAllFilterCombos();
      const drawer = document.getElementById("mapDrawer");
      if (drawer && drawer.classList.contains("is-open") && typeof setMapDrawer === "function") {
        setMapDrawer(false, true);
      }
      const news = document.getElementById("newsFeedPanel");
      if (news && news.classList.contains("is-open") && typeof setNewsFeedOpen === "function") {
        setNewsFeedOpen(false, true, true);
      }
    };

    function exitMapPointFocus() {
      setKinerjaLabelsHidden(false);
      if (!pointFocusSaved) return;
      const saved = pointFocusSaved;
      pointFocusSaved = null;
      const legendWrap = document.getElementById("mapLegendWrap");
      const legendFold = document.getElementById("mapLegendFold");
      if (legendWrap) {
        legendWrap.classList.toggle("is-folded", saved.legendFolded);
        if (legendFold) legendFold.setAttribute("aria-expanded", saved.legendFolded ? "false" : "true");
      }
      if (saved.drawer && typeof setMapDrawer === "function") {
        setMapDrawer(true, true);
      } else {
        const polda = (document.getElementById("mapPolda") || {}).value || "all";
        const polres = (document.getElementById("mapPolres") || {}).value || "all";
        const kinerjaTarget = saved.kinerja || (polda !== "all" ? { polda, polres: polres !== "all" ? polres : "" } : null);
        if (kinerjaTarget && typeof openMapKinerjaPanel === "function") {
          openMapKinerjaPanel(kinerjaTarget);
        } else if (saved.news && typeof setNewsFeedOpen === "function") {
          setNewsFeedOpen(true, true);
        }
      }
    }

    function panMapForPopup(lng, lat, offsetY) {
      if (!map || typeof map.easeTo !== "function") return;
      const mapEl = map.getContainer ? map.getContainer() : null;
      const h = mapEl ? mapEl.clientHeight : 0;
      let yOff = offsetY || 145;
      if (offsetY === "laka" && h > 0) {
        yOff = Math.max(175, Math.min(Math.round(h * 0.34), h - Math.round(h / 2) - 38));
      }
      map.easeTo({
        center: [lng, lat],
        offset: [0, yOff],
        duration: 360,
        essential: true
      });
    }

    function nudgePopupBelowTopBar(popup) {
      if (!map || !popup || !popup.getElement) return;
      const el = popup.getElement();
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const mapEl = map.getContainer ? map.getContainer() : null;
      const mapRect = mapEl ? mapEl.getBoundingClientRect() : null;
      if (!mapRect) return;
      let safeTop = mapRect.top + 66;
      const tools = document.querySelector("#mapHud .map-tools");
      const filter = document.querySelector("#mapHud .map-filter-bar");
      [tools, filter].forEach((bar) => {
        if (!bar) return;
        const br = bar.getBoundingClientRect();
        if (br.width > 0 && br.height > 0 && rect.left < br.right + 8 && rect.right > br.left - 8) {
          safeTop = Math.max(safeTop, br.bottom + 12);
        }
      });
      if (rect.top < safeTop) {
        const deltaY = Math.ceil(safeTop - rect.top);
        const ll = popup.getLngLat();
        if (ll && typeof map.panBy === "function") {
          map.panBy([0, -deltaY], { duration: 240, essential: true });
        }
      }
    }

    const clientRoadGeoCache = new Map();
    const ROAD_PLACEHOLDER_CLIENT_RE = /^(?:-|–|—|null|undefined|n\/?a|none|tidak diketahui|unknown|unnamed road|jalan tidak bernama|blackspot|troublespot|rawan laka|rawan langgar|rawan perlambatan|rawan tindak pidana|rawan bencana|objek vital|tempat wisata|tempat ibadah)$/i;

    function cleanMapRoadText(val, skipTitle) {
      const s = String(val || "").replace(/\s+/g, " ").trim();
      if (!s || s.length < 3 || ROAD_PLACEHOLDER_CLIENT_RE.test(s)) return "";
      if (skipTitle && s.toLowerCase() === String(skipTitle || "").trim().toLowerCase() && !/\b(jalan|jl\.?|gang|gg\.?|tol|raya|bypass|lintas|arteri)\b/i.test(s)) {
        return "";
      }
      if (!/[a-zA-Z]{2,}/.test(s)) return "";
      return s;
    }

    function activeMapPeriodLabel() {
      const y = (document.getElementById("mapYear") || {}).value || String(arsyCurrentMaxYear());
      const m = (document.getElementById("mapMonth") || {}).value || "all";
      if (m && m !== "all") {
        const mNames = ["", "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
        return (mNames[Number(m)] || m) + " " + y;
      }
      return "Tahun " + y + " · Semua Bulan";
    }

    function formatMapDateShort(val) {
      const raw = String(val || "").trim();
      if (!raw) return activeMapPeriodLabel();
      const iso = raw.slice(0, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
        const dt = new Date(iso + "T00:00:00");
        if (!Number.isNaN(dt.getTime())) {
          return dt.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
        }
      }
      const dt2 = new Date(raw);
      if (!Number.isNaN(dt2.getTime())) {
        return dt2.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
      }
      return raw;
    }

    function fetchRoadNameFromCoords(lat, lng) {
      const nLat = Number(lat);
      const nLng = Number(lng);
      if (!Number.isFinite(nLat) || !Number.isFinite(nLng) || Math.abs(nLat) < 0.000001 || Math.abs(nLng) < 0.000001) {
        return Promise.resolve({ road: "", source: "" });
      }
      const key = nLat.toFixed(5) + "," + nLng.toFixed(5);
      if (clientRoadGeoCache.has(key)) return Promise.resolve(clientRoadGeoCache.get(key));
      return fetch("/api/kompulir/road-name?lat=" + encodeURIComponent(nLat) + "&lng=" + encodeURIComponent(nLng), { credentials: "same-origin" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          const road = cleanMapRoadText(data && data.road);
          const out = { road, source: (data && data.source) || "" };
          if (road) clientRoadGeoCache.set(key, out);
          return out;
        })
        .catch(() => ({ road: "", source: "" }));
    }

    function resolvePopupRoadEl(popEl, lat, lng, targetObj) {
      if (!popEl) return;
      const txtEl = popEl.querySelector(".arsy-point-road-txt");
      const srcEl = popEl.querySelector(".arsy-laka-road-src");
      if (!txtEl) return;
      fetchRoadNameFromCoords(lat, lng).then((res) => {
        if (!document.body.contains(popEl)) return;
        if (res && res.road) {
          txtEl.textContent = res.road;
          if (targetObj) targetObj.nama_jalan = res.road;
          if (srcEl) {
            srcEl.textContent = res.source === "koordinat_area" ? "Area GPS" : "Koordinat";
            srcEl.classList.remove("hidden-section");
          }
        } else {
          txtEl.textContent = "Koordinat " + Number(lat).toFixed(5) + ", " + Number(lng).toFixed(5);
        }
      });
    }

    function openOperatorReportPopup(row) {
      if (!row || !map || !window.maplibregl) return;
      const parsed = typeof parseSurveyCoord === "function" ? parseSurveyCoord(row.coord) : null;
      if (!parsed) return;
      enterMapPointFocus();
      panMapForPopup(parsed.lng, parsed.lat);
      const color = operatorPinColor(row.tingkat);
      const levelName = (typeof SURVEY_LEVEL !== "undefined" && SURVEY_LEVEL[row.tingkat]) ? SURVEY_LEVEL[row.tingkat] : (row.tingkat || "Gangguan");
      const rKind = typeof gangguanRawanKind === "function" ? gangguanRawanKind(row.rawan) : "";
      const photo = Array.isArray(row.photos) && row.photos[0] && row.photos[0].url
        ? row.photos[0].url
        : ((rKind && GIS_PHOTO[rKind]) || "/img/stock/a0c58c277311.jpg");
      const poldaLabel = typeof surveyRowPoldaName === "function" ? surveyRowPoldaName(row) : (row.polda || "—");
      const polresLabel = typeof surveyRowPolresName === "function" ? surveyRowPolresName(row) : (row.polres || row.kota || "—");
      const dateText = typeof surveyKegiatanShort === "function" && row.kegiatanDate
        ? surveyKegiatanShort(row.kegiatanDate)
        : formatMapDateShort(row.at || "");
      const validRoad = cleanMapRoadText(row.road);
      const metaStrip = "<div class=\"arsy-point-meta-cards\">"
        + "<div class=\"arsy-laka-road is-date\"><i class=\"fa-regular fa-calendar\"></i><span>Tanggal: " + esc(dateText) + "</span></div>"
        + "<div class=\"arsy-laka-road is-road\"><i class=\"fa-solid fa-road\"></i><span class=\"arsy-point-road-txt\">" + esc(validRoad || "Mencari nama jalan...") + "</span><em class=\"arsy-laka-road-src" + (validRoad ? " hidden-section" : " hidden-section") + "\"></em></div>"
        + "</div>";
      const html = "<div class=\"arsy-iw\">"
        + "<div class=\"arsy-iw-media\">"
        + "<img src=\"" + esc(photo) + "\" alt=\"Foto " + esc(row.road || "Laporan") + "\" onerror=\"this.parentNode.style.height='2.6rem';this.remove()\">"
        + "<span class=\"arsy-iw-tag\" style=\"background:" + color + "\">" + esc(row.tingkat || "PG") + " · " + esc(row.rawan || levelName) + "</span>"
        + "</div>"
        + "<div class=\"arsy-iw-body\">"
        + "<h4>" + esc(row.road || "Lokasi Gangguan") + "</h4>"
        + "<div class=\"arsy-iw-meta\">" + esc(polresLabel) + " · " + esc(poldaLabel) + " · " + esc(dateText) + "</div>"
        + metaStrip
        + "<p><b>" + esc(row.penyebab || row.faktor || "Gangguan Lapangan") + "</b>" + (row.detail ? " — " + esc(row.detail) : "") + "</p>"
        + "<div class=\"arsy-iw-foot\"><span><i class=\"fa-solid fa-user-shield\"></i> " + esc(row.officer || "Operator") + (row.updatedByName ? " · Edit: " + esc(row.updatedByName) : "") + "</span><span>" + parsed.lat.toFixed(4) + ", " + parsed.lng.toFixed(4) + "</span></div>"
        + "<button type=\"button\" class=\"arsy-op-popup-btn\" onclick=\"window.openSurveyDetail && window.openSurveyDetail(" + Number(row.id) + ")\"><i class=\"fa-regular fa-file-lines\"></i> Lihat Detail Portrait</button>"
        + "</div>"
        + "</div>";
      if (gisInfoWin) {
        const prev = gisInfoWin;
        gisInfoWin = null;
        prev.remove();
      }
      activeOperatorPopupId = Number(row.id);
      const popup = new window.maplibregl.Popup({
        anchor: "bottom",
        offset: [0, -34],
        closeButton: true,
        closeOnClick: true,
        maxWidth: "306px",
        className: "arsy-ml-popup"
      })
        .setLngLat([parsed.lng, parsed.lat])
        .setHTML(html)
        .addTo(map);
      gisInfoWin = popup;
      const popEl = popup.getElement && popup.getElement();
      if (!validRoad && popEl) {
        resolvePopupRoadEl(popEl, parsed.lat, parsed.lng, row);
      }
      popup.on("close", () => {
        if (gisInfoWin === popup) {
          gisInfoWin = null;
          activeOperatorPopupId = null;
          exitMapPointFocus();
        }
      });
    }

    function paintOperatorReportMarkers() {
      operatorReportMarkers.forEach((m) => { try { m.remove(); } catch (_) {} });
      operatorReportMarkers = [];
      activeOperatorEntries = [];
      const countEl = document.getElementById("legendOpCount");
      const gisCountEl = document.getElementById("gisCountGangguan");
      const sumEl = document.getElementById("dpSumGangguan");
      const chipsEl = document.getElementById("suppGangguanChips");
      const box = document.getElementById("gisGangguan");
      const legendOp = document.getElementById("legendLayerOperator");
      if (legendOp && box && legendOp.checked !== box.checked) {
        legendOp.checked = box.checked;
      }
      const rawEnabled = box ? box.checked : legendLayerOn("legendLayerOperator");
      const enabled = typeof polresSplitEffectiveOn === "function"
        ? polresSplitEffectiveOn("operator", rawEnabled)
        : rawEnabled;

      if (!map || !window.maplibregl || typeof surveyReports === "undefined" || !Array.isArray(surveyReports)) {
        if (countEl) countEl.textContent = "0";
        if (gisCountEl) gisCountEl.textContent = "0";
        if (chipsEl) chipsEl.classList.toggle("hidden-section", !enabled);
        renderMapClusters();
        return;
      }
      const selYear = (document.getElementById("mapYear") || {}).value || "all";
      const selMonth = (document.getElementById("mapMonth") || {}).value || "all";
      const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
      const selPolres = (document.getElementById("mapPolres") || {}).value || "all";

      const scoped = surveyReports.filter((row) => {
        if (typeof surveyVisible === "function" && !surveyVisible(row)) return false;
        const parsed = typeof parseSurveyCoord === "function" ? parseSurveyCoord(row.coord) : null;
        if (!parsed) return false;
        const rowKota = row.kota || "";
        const rowPolres = row.polres || "";
        const rowPoldaKey = row.poldaKey || (rowKota ? kotaPolda(rowKota) : "");
        if (selPolres !== "all" && (rowKota || rowPolres)) {
          const wantKey = normalizePolresKey(selPolres);
          const matchKota = rowKota && (rowKota === selPolres || normalizePolresKey(rowKota) === wantKey);
          const matchPolres = rowPolres && (rowPolres === selPolres || normalizePolresKey(rowPolres) === wantKey);
          if (!matchKota && !matchPolres) return false;
        }
        if (selPolda !== "all") {
          if (selPolda === "Jakarta Raya") {
            const isMetro = rowPoldaKey === "Jakarta Raya"
              || (typeof METRO_KOTA !== "undefined" && METRO_KOTA.includes(rowKota))
              || normalizePolresKey(row.polda || "") === "METRO JAYA";
            if (!isMetro) return false;
          } else if (rowPoldaKey && rowPoldaKey !== selPolda) {
            return false;
          }
        }
        const ymd = typeof surveyRowYmd === "function" ? surveyRowYmd(row) : (row.kegiatanDate || "");
        if (!mapDbRowMatchesPeriod(ymd, selYear, selMonth, true)) return false;
        return true;
      });

      const counts = { PG: 0, AG: 0, GN: 0 };
      scoped.forEach((row) => {
        const key = row.tingkat === "GN" ? "GN" : row.tingkat === "AG" ? "AG" : "PG";
        counts[key] += 1;
      });
      if (gisCountEl) gisCountEl.textContent = String(scoped.length);
      const elPG = document.getElementById("opCountPG");
      const elAG = document.getElementById("opCountAG");
      const elGN = document.getElementById("opCountGN");
      if (elPG) elPG.textContent = String(counts.PG);
      if (elAG) elAG.textContent = String(counts.AG);
      if (elGN) elGN.textContent = String(counts.GN);
      if (sumEl) {
        sumEl.textContent = scoped.length + " laporan real · " + counts.PG + " PG · " + counts.AG + " AG · " + counts.GN + " GN";
      }
      if (chipsEl) chipsEl.classList.toggle("hidden-section", !enabled);

      if (!enabled || mapTheme === "tactical" || mapTheme === "atlas") {
        if (countEl) countEl.textContent = enabled ? String(scoped.length) : "0";
        if (!enabled && activeOperatorPopupId != null && gisInfoWin) {
          const prev = gisInfoWin;
          gisInfoWin = null;
          activeOperatorPopupId = null;
          prev.remove();
          exitMapPointFocus();
        }
        renderMapClusters();
        paintCoordPinLayer();
        if (mapTheme === "tactical" && typeof paintTacticalNetwork === "function") paintTacticalNetwork();
        if (mapTheme === "atlas" && typeof paintAtlasConstellation === "function") paintAtlasConstellation();
        return;
      }

      const activeGisOpIds = new Set();
      activeGisEntries.forEach((g) => {
        if (g && g.entry && g.entry.gisPoint && g.entry.gisPoint.opRow) {
          activeGisOpIds.add(Number(g.entry.gisPoint.opRow.id));
        }
      });

      const visible = scoped.filter((row) => {
        if (activeGisOpIds.has(Number(row.id))) return false;
        const key = row.tingkat === "GN" ? "GN" : row.tingkat === "AG" ? "AG" : "PG";
        if (opTingkatOn[key] === false) return false;
        if (typeof polresSplitAllowsTingkat === "function" && !polresSplitAllowsTingkat(key)) return false;
        return true;
      });

      if (activeOperatorPopupId != null && !visible.some((r) => Number(r.id) === activeOperatorPopupId)) {
        if (gisInfoWin) {
          const prev = gisInfoWin;
          gisInfoWin = null;
          activeOperatorPopupId = null;
          prev.remove();
          exitMapPointFocus();
        }
      }

      if (countEl) countEl.textContent = String(visible.length);

      visible.forEach((row) => {
        const parsed = parseSurveyCoord(row.coord);
        if (!parsed) return;
        const color = operatorPinColor(row.tingkat);
        const wrap = document.createElement("div");
        wrap.className = "arsy-op-pin-wrap";
        wrap.innerHTML = "<button type=\"button\" class=\"arsy-op-pin\" title=\"" + esc((row.tingkat || "PG") + " · " + (row.road || "Laporan Operator")) + "\" aria-label=\"" + esc(row.road || "Laporan Operator") + "\">"
          + "<span class=\"arsy-op-pulse\" style=\"background:" + color + "\"></span>"
          + "<span class=\"arsy-op-head\" style=\"background:" + color + "\">" + esc(row.tingkat || "PG") + "</span>"
          + "<span class=\"arsy-op-tail\"></span>"
          + "</button>";
        wrap.addEventListener("click", (e) => {
          e.stopPropagation();
          e.preventDefault();
          openOperatorReportPopup(row);
        });
        wrap.addEventListener("mouseenter", () => {
          placeMapBorderTip(null, "");
        });
        const marker = new window.maplibregl.Marker({ element: wrap, anchor: "bottom" })
          .setLngLat([parsed.lng, parsed.lat]);
        operatorReportMarkers.push(marker);
        activeOperatorEntries.push({
          isOperator: true,
          row,
          marker,
          onMap: false,
          lng: parsed.lng,
          lat: parsed.lat,
          color,
          label: "Data Gangguan (" + (row.tingkat || "PG") + ")"
        });
      });

      renderMapClusters();
      paintCoordPinLayer();
    }

    function clearClusterMarkers() {
      clusterMarkers.forEach((m) => { try { m.remove(); } catch (_) {} });
      clusterMarkers = [];
    }

    function buildClusterRingStyle(members) {
      const colorCounts = new Map();
      members.forEach((m) => {
        colorCounts.set(m.color, (colorCounts.get(m.color) || 0) + 1);
      });
      const entries = [...colorCounts.entries()].sort((a, b) => b[1] - a[1]);
      const dominant = entries[0] ? entries[0][0] : "#2563eb";
      if (entries.length === 1) {
        return { dominant, bg: dominant };
      }
      const total = members.length;
      let acc = 0;
      const stops = entries.map(([col, cnt]) => {
        const start = (acc / total) * 360;
        acc += cnt;
        const end = (acc / total) * 360;
        return col + " " + start.toFixed(1) + "deg " + end.toFixed(1) + "deg";
      });
      return { dominant, bg: "conic-gradient(" + stops.join(", ") + ")" };
    }

    function renderMapClusters() {
      if (clusterRaf) {
        cancelAnimationFrame(clusterRaf);
        clusterRaf = 0;
      }
      clearClusterMarkers();
      if (!map || !window.maplibregl) return;
      const sweepStrayMarkers = () => {
        Object.values(gisGroups).forEach((items) => {
          items.forEach((item) => {
            if (item && item.onMap && item.marker) {
              try { item.marker.remove(); } catch (_) {}
              item.onMap = false;
            }
          });
        });
        operatorReportMarkers.forEach((m) => { try { m.remove(); } catch (_) {} });
        activeOperatorEntries.forEach((entry) => { entry.onMap = false; });
      };
      if (mapTheme === "tactical" || mapTheme === "atlas") {
        sweepStrayMarkers();
        return;
      }

      // Unified WebGL cluster source (arsy-coord-pins) renders all active points across Light/Dark/Satellite/Route
      sweepStrayMarkers();
      return;

      const all = activeGisEntries.concat(activeOperatorEntries);
      if (!all.length) {
        sweepStrayMarkers();
        return;
      }

      const zoom = map.getZoom();
      const declusterZoom = 13.2;
      const showMember = (item, lng, lat) => {
        if (lng != null && lat != null && item.marker && typeof item.marker.setLngLat === "function") {
          item.marker.setLngLat([lng, lat]);
        }
        if (item.isOperator) {
          if (!item.onMap) { item.marker.addTo(map); item.onMap = true; }
        } else if (item.entry && !item.entry.onMap) {
          item.marker.addTo(map);
          item.entry.onMap = true;
        }
      };

      const spiderfyMembers = (members, avgLng, avgLat) => {
        const origin = map.project([avgLng, avgLat]);
        const n = members.length;
        const spread = 24 + Math.min(20, n * 3);
        members.forEach((item, i) => {
          const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
          const ll = map.unproject([origin.x + Math.cos(ang) * spread, origin.y + Math.sin(ang) * spread]);
          showMember(item, ll.lng, ll.lat);
        });
      };

      const renderClusterBadge = (members) => {
        let sumLng = 0;
        let sumLat = 0;
        let opCount = 0;
        const labelCounts = new Map();
        members.forEach((m) => {
          sumLng += m.lng;
          sumLat += m.lat;
          if (m.isOperator) opCount += 1;
          labelCounts.set(m.label, (labelCounts.get(m.label) || 0) + 1);
          if (m.isOperator) {
            if (m.onMap) { m.marker.remove(); m.onMap = false; }
          } else if (m.entry && m.entry.onMap) {
            m.marker.remove();
            m.entry.onMap = false;
          }
        });
        const avgLng = sumLng / members.length;
        const avgLat = sumLat / members.length;
        const sizeCls = members.length >= 50 ? "is-lg" : members.length >= 10 ? "is-md" : "is-sm";
        const { dominant, bg } = buildClusterRingStyle(members);
        const breakdown = [...labelCounts.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4)
          .map(([lbl, cnt]) => cnt + " " + lbl)
          .join(", ");
        const tip = members.length + " titik (" + breakdown + ") · Klik untuk memperbesar";

        const wrap = document.createElement("div");
        wrap.className = "arsy-cluster-wrap";
        wrap.innerHTML = "<button type=\"button\" class=\"arsy-cluster-btn " + sizeCls + "\" title=\"" + esc(tip) + "\" aria-label=\"" + esc(tip) + "\">"
          + "<span class=\"arsy-cluster-halo\" style=\"background:" + dominant + "\"></span>"
          + "<span class=\"arsy-cluster-ring\" style=\"background:" + bg + "\">"
          + "<span class=\"arsy-cluster-core\">" + members.length + "</span>"
          + "</span>"
          + (opCount > 0 ? "<span class=\"arsy-cluster-badge\" title=\"Termasuk " + opCount + " laporan real operator\">" + opCount + "</span>" : "")
          + "</button>";

        wrap.addEventListener("click", (e) => {
          e.stopPropagation();
          e.preventDefault();
          const bounds = new window.maplibregl.LngLatBounds();
          members.forEach((m) => bounds.extend([m.lng, m.lat]));
          const sw = bounds.getSouthWest();
          const ne = bounds.getNorthEast();
          const span = Math.hypot(ne.lng - sw.lng, ne.lat - sw.lat);
          if (span < 0.002 && (map.getZoom() || 4) >= declusterZoom) {
            const first = members[0];
            if (first && first.isOperator && typeof openOperatorReportPopup === "function") {
              openOperatorReportPopup(first.row);
            } else if (first && first.entry && first.entry.gisPoint && typeof openPoint === "function") {
              openPoint(first.entry.gisPoint, null);
            }
          } else if (span < 0.002) {
            map.flyTo({ center: [avgLng, avgLat], zoom: Math.max(declusterZoom + 0.8, map.getZoom() + 2.8), duration: 600, essential: true });
          } else {
            map.fitBounds(bounds, { padding: 95, maxZoom: Math.min(14.5, Math.max(map.getZoom() + 2.8, 10.5)), duration: 650, essential: true });
          }
        });
        wrap.addEventListener("mouseenter", () => {
          placeMapBorderTip(null, "");
        });

        const cMarker = new window.maplibregl.Marker({ element: wrap, anchor: "center" })
          .setLngLat([avgLng, avgLat])
          .addTo(map);
        clusterMarkers.push(cMarker);
      };

      if (zoom >= declusterZoom) {
        const pts = all.map((item) => ({ item, pt: map.project([item.lng, item.lat]), used: false }));
        pts.forEach((seed, i) => {
          if (seed.used) return;
          seed.used = true;
          const grp = [seed.item];
          for (let j = i + 1; j < pts.length; j += 1) {
            if (pts[j].used) continue;
            if (Math.hypot(pts[j].pt.x - seed.pt.x, pts[j].pt.y - seed.pt.y) <= 18) {
              pts[j].used = true;
              grp.push(pts[j].item);
            }
          }
          if (grp.length === 1) {
            showMember(grp[0], grp[0].lng, grp[0].lat);
          } else if (grp.length <= 8) {
            const avgLng = grp.reduce((s, m) => s + m.lng, 0) / grp.length;
            const avgLat = grp.reduce((s, m) => s + m.lat, 0) / grp.length;
            spiderfyMembers(grp, avgLng, avgLat);
          } else {
            renderClusterBadge(grp);
          }
        });
        return;
      }

      const quietOverview = mapPolresOverviewQuiet();
      const radius = quietOverview ? 76 : (zoom < 6 ? 56 : zoom < 9 ? 50 : 44);
      const radiusSq = radius * radius;
      const projected = all.map((item) => {
        const pt = map.project([item.lng, item.lat]);
        return { item, x: pt.x, y: pt.y, used: false };
      });

      const clusters = [];
      for (let i = 0; i < projected.length; i += 1) {
        const seed = projected[i];
        if (seed.used) continue;
        seed.used = true;
        const group = [seed];
        let sumX = seed.x;
        let sumY = seed.y;
        for (let j = i + 1; j < projected.length; j += 1) {
          const cand = projected[j];
          if (cand.used) continue;
          const cx = sumX / group.length;
          const cy = sumY / group.length;
          const dx = cand.x - cx;
          const dy = cand.y - cy;
          if (dx * dx + dy * dy <= radiusSq) {
            cand.used = true;
            group.push(cand);
            sumX += cand.x;
            sumY += cand.y;
          }
        }
        clusters.push(group.map((g) => g.item));
      }

      clusters.forEach((members) => {
        if (members.length === 1) {
          const single = members[0];
          showMember(single, single.lng, single.lat);
          return;
        }

        let minLng = 180, maxLng = -180, minLat = 90, maxLat = -90;
        members.forEach((m) => {
          if (m.lng < minLng) minLng = m.lng;
          if (m.lng > maxLng) maxLng = m.lng;
          if (m.lat < minLat) minLat = m.lat;
          if (m.lat > maxLat) maxLat = m.lat;
        });
        const a = map.project([minLng, minLat]);
        const b = map.project([maxLng, maxLat]);
        const spanPx = Math.hypot(b.x - a.x, b.y - a.y);
        if (zoom >= 10.5 && members.length <= 6 && spanPx < 24) {
          const avgLng = members.reduce((s, m) => s + m.lng, 0) / members.length;
          const avgLat = members.reduce((s, m) => s + m.lat, 0) / members.length;
          spiderfyMembers(members, avgLng, avgLat);
          return;
        }

        renderClusterBadge(members);
      });
    }

    function scheduleClusterRender() {
      if (clusterRaf) cancelAnimationFrame(clusterRaf);
      clusterRaf = requestAnimationFrame(() => {
        clusterRaf = 0;
        renderMapClusters();
      });
    }

    window.renderMapClusters = renderMapClusters;

    window.paintOperatorReportMarkers = paintOperatorReportMarkers;
    window.openOperatorReportPopup = openOperatorReportPopup;

    const PULSE_KINDS = { blackspot: 1, laka: 1, rawanlaka: 1, rawanbencana: 1, contingency: 1, macet: 1 };
    const GIS_CENTROID_LAYERS = {
      mobilitas: { metric: "mobilitas", unit: "perjalanan" },
      cctv: { metric: "lalin", unit: "kendaraan" },
      contingency: { metric: "kontingensi", unit: "layanan" },
      petugas: { metric: "operasional", unit: "kegiatan" },
      langgar: { metric: "langgar", unit: "tilang" },
      jpl: { metric: "jalan", unit: "ruas" },
      kota: { metric: "penduduk", unit: "jiwa" }
    };
    const GIS_COORD_LAYERS = {
      obv: "obv",
      wisata: "wisata",
      ibadah: "ibadah"
    };
    const GANGGUAN_RAWAN_KINDS = [
      { key: "blackspot", label: "Black Spot", short: "BS", color: "#e11d48" },
      { key: "macet", label: "Trouble Spot", short: "TS", color: "#f59e0b" },
      { key: "rawanlaka", label: "Rawan Laka", short: "R.Laka", color: "#b91c1c" },
      { key: "rawanlambat", label: "Rawan Perlambatan", short: "R.Macet", color: "#d97706" },
      { key: "rawanlanggar", label: "Rawan Langgar", short: "R.Langgar", color: "#f97316" },
      { key: "rawanpidana", label: "Rawan T. Pidana", short: "R.Pidana", color: "#7e22ce" },
      { key: "rawanbencana", label: "Rawan Bencana", short: "R.Bencana", color: "#0369a1" }
    ];
    const GANGGUAN_RAWAN_SET = new Set(GANGGUAN_RAWAN_KINDS.map((r) => r.key));

    function gangguanRawanKind(rawan) {
      const s = String(rawan || "").trim().toLowerCase();
      if (!s) return "";
      if (/black\s*spot/.test(s)) return "blackspot";
      if (/trouble\s*spot/.test(s)) return "macet";
      if (/rawan\s*laka/.test(s)) return "rawanlaka";
      if (/rawan\s*langgar/.test(s)) return "rawanlanggar";
      if (/rawan\s*perlambatan/.test(s)) return "rawanlambat";
      if (/tindak\s*pidana|t\.?\s*pidana/.test(s)) return "rawanpidana";
      if (/rawan\s*bencana/.test(s)) return "rawanbencana";
      return "";
    }

    function scopedGangguanRawanSummary(filterOverride) {
      const counts = {
        blackspot: 0, macet: 0, rawanlaka: 0, rawanlanggar: 0,
        rawanlambat: 0, rawanpidana: 0, rawanbencana: 0
      };
      const rows = [];
      if (typeof surveyReports === "undefined" || !Array.isArray(surveyReports)) {
        return { counts, total: 0, rawanOnly: 0, rows };
      }
      const selYear = filterOverride && filterOverride.year != null ? String(filterOverride.year) : ((document.getElementById("mapYear") || {}).value || "all");
      const selMonth = filterOverride && filterOverride.month != null ? String(filterOverride.month) : ((document.getElementById("mapMonth") || {}).value || "all");
      const selPolda = filterOverride && filterOverride.polda != null ? filterOverride.polda : ((document.getElementById("mapPolda") || {}).value || "all");
      const selPolres = filterOverride && filterOverride.polres != null ? filterOverride.polres : ((document.getElementById("mapPolres") || {}).value || "all");
      surveyReports.forEach((row) => {
        if (typeof surveyVisible === "function" && !surveyVisible(row)) return;
        const kind = gangguanRawanKind(row.rawan);
        if (!kind) return;
        const rPolda = row.poldaKey || (row.kota ? kotaPolda(row.kota) : "");
        if (typeof matchPolresRowScope === "function") {
          if (!matchPolresRowScope(row.kota, row.polres, rPolda, { polda: selPolda, polres: selPolres })) return;
        }
        const ymd = typeof surveyRowYmd === "function" ? surveyRowYmd(row) : (row.kegiatanDate || "");
        if (!mapDbRowMatchesPeriod(ymd, selYear, selMonth, true)) return;
        counts[kind] = (counts[kind] || 0) + 1;
        rows.push({ row, kind, ymd });
      });
      const total = Object.values(counts).reduce((sum, v) => sum + v, 0);
      const rawanOnly = total - (counts.blackspot || 0) - (counts.macet || 0);
      return { counts, total, rawanOnly, rows };
    }
    let gisLivePaintKey = "";

    function prettyPolresLabel(name) {
      const short = shortPolresName(name);
      if (!short) return name || "Polres";
      if (short === short.toUpperCase()) {
        return short.toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase());
      }
      return short;
    }

    function spreadAroundCentroid(center, kind) {
      const names = Object.keys(GIS_CENTROID_LAYERS).concat(Object.keys(GIS_COORD_LAYERS));
      const kindIdx = Math.max(0, names.indexOf(kind));
      const ring = 0.022;
      const ang = -Math.PI / 2 + (2 * Math.PI * kindIdx) / Math.max(1, names.length);
      const latRad = center[1] * Math.PI / 180;
      return {
        lat: center[1] + Math.sin(ang) * ring,
        lng: center[0] + (Math.cos(ang) * ring) / Math.max(0.35, Math.cos(latRad))
      };
    }

    function buildLiveGisCatalog() {
      const live = mapHudLive && mapHudLive.ok ? mapHudLive : null;
      const primary = live && live.primary ? live.primary : null;
      const points = [];
      if (!primary) return points;
      const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
      const national = selPolda === "all";
      Object.entries(GIS_CENTROID_LAYERS).forEach(([kind, spec]) => {
        const metric = primary[spec.metric];
        const pins = metric && Array.isArray(metric.pins) ? metric.pins : [];
        const meta = GIS_KIND[kind] || GIS_KIND.kota;
        const pushPoint = (row) => {
          const spot = spreadAroundCentroid(row.center, kind);
          const note = row.level === "polda"
            ? "titik di centroid wilayah Polda, bukan koordinat kejadian"
            : "titik di centroid wilayah Polres, bukan koordinat kejadian";
          points.push({
            id: row.id,
            kind,
            kota: row.kota,
            polres: row.polres || "",
            mapPolda: row.mapPolda,
            lat: spot.lat,
            lng: spot.lng,
            title: meta.label + " · " + row.kota,
            desc: hudCompact(row.value) + " " + spec.unit + " di " + row.kota + " (" + note + ").",
            metricVal: Number(row.value) || 0,
            tanggal: "",
            nama_jalan: "",
            isCentroid: true,
            jam: "Sesuai filter peta"
          });
        };
        if (national) {
          const buckets = new Map();
          pins.forEach((pin) => {
            const poldaName = mapPoldaFromKompulir(pin.polda);
            if (!poldaName) return;
            const bucket = buckets.get(poldaName) || { value: 0, fallback: [] };
            bucket.value += Number(pin.value) || 0;
            const polresCenter = lookupPolresCentroid(pin.polres);
            if (polresCenter) bucket.fallback.push(polresCenter);
            buckets.set(poldaName, bucket);
          });
          buckets.forEach((bucket, poldaName) => {
            let center = lookupPoldaCentroid(poldaName);
            if (!center && bucket.fallback.length) {
              let lng = 0;
              let lat = 0;
              bucket.fallback.forEach((item) => { lng += item[0]; lat += item[1]; });
              center = [lng / bucket.fallback.length, lat / bucket.fallback.length];
            }
            if (!center || !(bucket.value > 0)) return;
            pushPoint({
              id: kind.toUpperCase() + "-POLDA-" + poldaName.replace(/\s+/g, "-"),
              center,
              kota: poldaName,
              polres: "",
              mapPolda: poldaName,
              value: bucket.value,
              level: "polda"
            });
          });
          return;
        }
        pins.forEach((pin, index) => {
          const poldaName = mapPoldaFromKompulir(pin.polda) || selPolda;
          const polresCenter = lookupPolresCentroid(pin.polres, poldaName);
          const center = polresCenter || lookupPoldaCentroid(poldaName);
          if (!center) return;
          const kota = prettyPolresLabel(pin.polres) || poldaName;
          pushPoint({
            id: kind.toUpperCase() + "-" + String(index + 1).padStart(3, "0"),
            center,
            kota,
            polres: pin.polres,
            mapPolda: poldaName,
            value: pin.value,
            level: polresCenter ? "polres" : "polda"
          });
        });
      });
      return points;
    }

    function coordPinHasLocation(pin) {
      const lat = Number(pin && pin.lat);
      const lng = Number(pin && pin.lng);
      return Number.isFinite(lat) && Number.isFinite(lng)
        && Math.abs(lat) > 0.000001 && Math.abs(lng) > 0.000001;
    }

    function scopedOperatorStrategic(kategori, filterOverride) {
      if (typeof strategicObjects === "undefined" || !Array.isArray(strategicObjects)) return [];
      const selYear = filterOverride && filterOverride.year != null ? String(filterOverride.year) : ((document.getElementById("mapYear") || {}).value || "all");
      const selMonth = filterOverride && filterOverride.month != null ? String(filterOverride.month) : ((document.getElementById("mapMonth") || {}).value || "all");
      const selPolda = filterOverride && filterOverride.polda != null ? filterOverride.polda : ((document.getElementById("mapPolda") || {}).value || "all");
      const selPolres = filterOverride && filterOverride.polres != null ? filterOverride.polres : ((document.getElementById("mapPolres") || {}).value || "all");
      return strategicObjects.filter((row) => {
        if (kategori && row.kategori !== kategori) return false;
        if (typeof strategicVisible === "function" && !strategicVisible(row)) return false;
        const rowKota = row.kota || "";
        const rowPolres = row.polres || "";
        const rowPoldaKey = row.poldaKey || (rowKota ? kotaPolda(rowKota) : "");
        if (selPolres && selPolres !== "all" && (rowKota || rowPolres)) {
          const wantKey = normalizePolresKey(selPolres);
          const mKota = rowKota && (rowKota === selPolres || normalizePolresKey(rowKota) === wantKey);
          const mPolres = rowPolres && (rowPolres === selPolres || normalizePolresKey(rowPolres) === wantKey);
          if (!mKota && !mPolres) return false;
        } else if (selPolda && selPolda !== "all") {
          if (selPolda === "Jakarta Raya") {
            const isMetro = rowPoldaKey === "Jakarta Raya"
              || (typeof METRO_KOTA !== "undefined" && METRO_KOTA.includes(rowKota))
              || normalizePolresKey(row.polda || "") === "METRO JAYA";
            if (!isMetro) return false;
          } else if (rowPoldaKey && rowPoldaKey !== selPolda) {
            return false;
          }
        }
        const ymd = row.tanggalData || "";
        if (!mapDbRowMatchesPeriod(ymd, selYear, selMonth, true)) return false;
        return true;
      });
    }

    function refreshStrategicConsumers() {
      if (typeof syncGisFromLive === "function") syncGisFromLive(true);
      if (typeof paintHudOverview === "function") paintHudOverview();
      if (typeof nfKinerja !== "undefined" && nfKinerja && typeof paintKinerjaBrief === "function") paintKinerjaBrief();
    }
    window.refreshStrategicConsumers = refreshStrategicConsumers;

    function refreshGangguanMapConsumers() {
      if (typeof syncGisFromLive === "function") syncGisFromLive(true);
      if (typeof paintMapHud === "function") paintMapHud();
      if (typeof nfKinerja !== "undefined" && nfKinerja && typeof paintKinerjaBrief === "function") paintKinerjaBrief();
      if (typeof isPolresSplitActive === "function" && isPolresSplitActive() && typeof renderPolresSplitPanel === "function") {
        renderPolresSplitPanel(true);
      }
    }
    window.refreshGangguanMapConsumers = refreshGangguanMapConsumers;

    function buildCoordGisCatalog() {
      const pinsReady = mapHudPins && mapHudPins.ok;
      const points = [];
      const selPolda = (document.getElementById("mapPolda") || {}).value || "all";
      const selYear = (document.getElementById("mapYear") || {}).value || "all";
      const selMonth = (document.getElementById("mapMonth") || {}).value || "all";
      const national = selPolda === "all";
      // Blackspot, TroubleSpot, dan Rawan* diambil dari Form Input Data Gangguan (surveyReports)
      if (typeof surveyReports !== "undefined" && Array.isArray(surveyReports)) {
        surveyReports.forEach((row) => {
          if (typeof surveyVisible === "function" && !surveyVisible(row)) return;
          const kind = gangguanRawanKind(row.rawan);
          if (!kind) return;
          const parsed = typeof parseSurveyCoord === "function" ? parseSurveyCoord(row.coord) : null;
          if (!parsed) return;
          const ymd = typeof surveyRowYmd === "function" ? surveyRowYmd(row) : (row.kegiatanDate || "");
          if (!mapDbRowMatchesPeriod(ymd, selYear, selMonth, true)) return;
          const meta = GIS_KIND[kind] || GIS_KIND.blackspot;
          points.push({
            id: "OP-" + row.id,
            kind,
            kota: typeof surveyRowPolresName === "function" ? surveyRowPolresName(row) : (row.kota || meta.label),
            polres: row.polres || row.kota || "",
            mapPolda: row.poldaKey || (row.polda ? mapPoldaFromKompulir(row.polda) : "") || (row.kota ? kotaPolda(row.kota) : ""),
            lat: parsed.lat,
            lng: parsed.lng,
            title: cleanMapRoadText(row.road) || row.rawan || meta.label,
            desc: [row.rawan, row.penyebab || row.faktor, row.detail].filter(Boolean).join(" · "),
            tanggal: ymd || (row.at ? new Date(row.at).toISOString().slice(0, 10) : ""),
            nama_jalan: row.road || "",
            isCentroid: false,
            status: (row.tingkat || "PG") + " · " + (row.rawan || meta.label),
            jam: "Input Data Gangguan",
            photo: (row.photos && row.photos[0] && row.photos[0].url) || undefined,
            count: 1,
            opRow: row
          });
        });
      }
      const strategicByKind = { obv: "obvit", wisata: "wisata", ibadah: "ibadah" };
      Object.entries(strategicByKind).forEach(([kind, kat]) => {
        const meta = GIS_KIND[kind] || GIS_KIND.kota;
        scopedOperatorStrategic(kat).forEach((row) => {
          const parsed = typeof parseSurveyCoord === "function" ? parseSurveyCoord(row.coord) : null;
          if (!parsed) return;
          const subKat = typeof strategicInferSubKategori === "function"
            ? strategicInferSubKategori(row.kategori, row.subKategori, row.jenisFasilitas)
            : (row.subKategori || "");
          const fMeta = typeof strategicFacilityMeta === "function"
            ? strategicFacilityMeta(row.jenisFasilitas, row.kategori)
            : { key: kind, icon: meta.icon };
          points.push({
            id: "ST-" + row.id,
            kind,
            kota: typeof surveyRowPolresName === "function" ? surveyRowPolresName(row) : (row.kota || meta.label),
            polres: row.polres || row.kota || "",
            mapPolda: row.polda || "",
            lat: parsed.lat,
            lng: parsed.lng,
            title: row.namaObjek || meta.label,
            subKategori: subKat,
            jenisFasilitas: row.jenisFasilitas || "",
            facilityKind: fMeta.key || "",
            facilityIcon: fMeta.icon || meta.icon,
            kapasitasOrang: row.kapasitasOrang != null ? Number(row.kapasitasOrang) : null,
            kapasitasParkir: row.kapasitasParkir != null ? Number(row.kapasitasParkir) : null,
            pengelola: row.pengelola || "",
            desc: [subKat, row.jenisFasilitas, row.road, row.detail].filter(Boolean).join(" — "),
            tanggal: row.tanggalData || (row.at ? new Date(row.at).toISOString().slice(0, 10) : ""),
            nama_jalan: row.road || "",
            isCentroid: false,
            status: row.statusPantau || "",
            jam: row.jamOperasional || row.statusPantau || "Input Operator",
            photo: (row.photos && row.photos[0] && row.photos[0].url) || undefined,
            count: 1
          });
        });
      });
      if (!pinsReady) return points;
      Object.entries(GIS_COORD_LAYERS).forEach(([kind, key]) => {
        const pins = Array.isArray(mapHudPins[key]) ? mapHudPins[key] : [];
        const meta = GIS_KIND[kind] || GIS_KIND.kota;
        const missing = [];
        pins.forEach((pin, index) => {
          if (!coordPinHasLocation(pin)) {
            missing.push(pin);
            return;
          }
          points.push({
            id: pin.id || (kind.toUpperCase() + "-LOC-" + index),
            kind,
            kota: prettyPolresLabel(pin.polres) || meta.label,
            polres: pin.polres || "",
            mapPolda: mapPoldaFromKompulir(pin.polda),
            lat: Number(pin.lat),
            lng: Number(pin.lng),
            title: pin.title || meta.label,
            desc: pin.desc || "",
            tanggal: pin.tanggal || "",
            nama_jalan: pin.nama_jalan || "",
            isCentroid: false,
            status: pin.status || "",
            jam: "Koordinat lokasi",
            count: 1
          });
        });
        const pushCentroid = (row) => {
          const spot = spreadAroundCentroid(row.center, kind);
          const where = row.level === "polda" ? "Polda" : "Polres";
          points.push({
            id: row.id,
            kind,
            kota: row.kota,
            polres: row.polres || "",
            mapPolda: row.mapPolda,
            lat: spot.lat,
            lng: spot.lng,
            title: meta.label + " · " + row.kota,
            desc: hudCompact(row.value) + " data di " + row.kota + " (titik di centroid wilayah " + where + ", koordinat lokasi tidak ada).",
            tanggal: "",
            nama_jalan: "",
            isCentroid: true,
            status: "",
            jam: "Centroid wilayah",
            count: row.value
          });
        };
        if (national) {
          const buckets = new Map();
          missing.forEach((pin) => {
            const poldaName = mapPoldaFromKompulir(pin.polda);
            if (!poldaName) return;
            const bucket = buckets.get(poldaName) || { value: 0 };
            bucket.value += Number(pin.value) || 1;
            buckets.set(poldaName, bucket);
          });
          buckets.forEach((bucket, poldaName) => {
            const center = lookupPoldaCentroid(poldaName);
            if (!center || !(bucket.value > 0)) return;
            pushCentroid({
              id: kind.toUpperCase() + "-POLDA-" + poldaName.replace(/\s+/g, "-"),
              center,
              kota: poldaName,
              polres: "",
              mapPolda: poldaName,
              value: bucket.value,
              level: "polda"
            });
          });
          return;
        }
        missing.forEach((pin, index) => {
          const poldaName = mapPoldaFromKompulir(pin.polda) || selPolda;
          const polresCenter = lookupPolresCentroid(pin.polres, poldaName);
          const center = polresCenter || lookupPoldaCentroid(poldaName);
          if (!center) return;
          pushCentroid({
            id: kind.toUpperCase() + "-CEN-" + String(index + 1).padStart(3, "0"),
            center,
            kota: prettyPolresLabel(pin.polres) || poldaName,
            polres: pin.polres || "",
            mapPolda: poldaName,
            value: Number(pin.value) || 1,
            level: polresCenter ? "polres" : "polda"
          });
        });
      });
      return points;
    }

    function syncGisFromLive(force) {
      if (!map || !window.maplibregl) return;
      const poldaGeoReady = rawPoldaGeo && rawPoldaGeo.features && rawPoldaGeo.features.length ? "polda" : "nopolda";
      const polresGeoCount = officialPolresGeo && officialPolresGeo.features ? officialPolresGeo.features.length : 0;
      const stCount = typeof strategicObjects !== "undefined" && Array.isArray(strategicObjects) ? strategicObjects.length : 0;
      const srCount = typeof surveyReports !== "undefined" && Array.isArray(surveyReports) ? surveyReports.length : 0;
      const selY = (document.getElementById("mapYear") || {}).value || "";
      const selM = (document.getElementById("mapMonth") || {}).value || "";
      const key = (mapHudLiveKey || "") + "|" + (mapHudPinsKey || "") + "|" + (realPolresGeoMap ? "geo" : "nogeo") + "|" + poldaGeoReady + "|" + polresGeoCount + "|st:" + stCount + "|sr:" + srCount + "|ym:" + selY + "-" + selM;
      if (!force && key === gisLivePaintKey) return;
      gisLivePaintKey = key;
      paintGisMarkers();
      applyGisScope();
    }

    let coordPinPayloadIndex = new Map();
    let coordClusterPopup = null;
    let coordLayerHasData = false;

    function closeCoordClusterPopup() {
      if (coordClusterPopup) {
        try { coordClusterPopup.remove(); } catch (_) {}
        coordClusterPopup = null;
      }
    }

    function loadCoordPinImages() {
      if (!map) return Promise.resolve();
      const kinds = [...new Set(Object.keys(GIS_KIND).concat(Object.keys(GIS_COORD_LAYERS), ["laka", "operator-PG", "operator-AG", "operator-GN"]))];
      const spriteSpecs = kinds.map((kind) => {
        let iconColor = (GIS_KIND[kind] || GIS_KIND.kota).color;
        let glyphKind = kind;
        if (kind === "operator-PG") { iconColor = "#f97316"; glyphKind = "blackspot"; }
        else if (kind === "operator-AG") { iconColor = "#f59e0b"; glyphKind = "macet"; }
        else if (kind === "operator-GN") { iconColor = "#e11d48"; glyphKind = "rawanlaka"; }
        return { id: "gis-pin-" + kind, iconColor, glyphKind, facKey: "" };
      });
      ["obv", "wisata", "ibadah"].forEach((sKind) => {
        const sColor = (GIS_KIND[sKind] || GIS_KIND.kota).color;
        Object.keys(GIS_FACILITY_GLYPHS || {}).forEach((facKey) => {
          spriteSpecs.push({ id: "gis-pin-" + sKind + "-" + facKey, iconColor: sColor, glyphKind: sKind, facKey });
        });
      });
      return Promise.all(spriteSpecs.map((spec) => new Promise((resolve) => {
        if (map.hasImage(spec.id)) {
          resolve();
          return;
        }
        const icon = gisPinIcon(spec.iconColor, false, spec.glyphKind, spec.facKey);
        const img = new Image(44, 54);
        img.onload = () => {
          try {
            if (map && !map.hasImage(spec.id)) map.addImage(spec.id, img, { pixelRatio: 1 });
          } catch (err) { /* style may have reset */ }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = icon.url;
      })));
    }

    function ensureCoordPinLayers() {
      if (!map || !mapStyleLoaded || !map.getStyle || !map.getStyle()) return;
      if (map.getSource("arsy-coord-pins") && !map.getLayer("arsy-coord-pins-count")) {
        ["arsy-coord-pins-point", "arsy-coord-pins-cluster", "arsy-coord-pins-halo"].forEach((id) => {
          if (map.getLayer(id)) map.removeLayer(id);
        });
        map.removeSource("arsy-coord-pins");
      }
      if (!map.getSource("arsy-coord-pins")) {
        map.addSource("arsy-coord-pins", {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
          cluster: true,
          clusterMaxZoom: 13,
          clusterRadius: 46,
          clusterProperties: {
            md: ["+", ["get", "md"]]
          }
        });
      }
      const clusterColor = ["step", ["get", "point_count"], "#2563eb", 20, "#ea580c", 120, "#dc2626"];
      if (!map.getLayer("arsy-coord-pins-halo")) {
        map.addLayer({
          id: "arsy-coord-pins-halo",
          type: "circle",
          source: "arsy-coord-pins",
          filter: ["has", "point_count"],
          paint: {
            "circle-color": clusterColor,
            "circle-opacity": 0.22,
            "circle-radius": ["step", ["get", "point_count"], 17, 20, 20, 120, 23]
          }
        });
      }
      if (!map.getLayer("arsy-coord-pins-cluster")) {
        map.addLayer({
          id: "arsy-coord-pins-cluster",
          type: "circle",
          source: "arsy-coord-pins",
          filter: ["has", "point_count"],
          paint: {
            "circle-color": clusterColor,
            "circle-stroke-color": "#ffffff",
            "circle-stroke-width": 2.3,
            "circle-radius": ["step", ["get", "point_count"], 11.5, 20, 13.5, 120, 15.5]
          }
        });
      }
      if (!map.getLayer("arsy-coord-pins-count")) {
        map.addLayer({
          id: "arsy-coord-pins-count",
          type: "symbol",
          source: "arsy-coord-pins",
          filter: ["has", "point_count"],
          layout: {
            "text-field": ["get", "point_count_abbreviated"],
            "text-size": 10.5,
            "text-font": ["Open Sans Semibold"],
            "text-allow-overlap": true,
            "text-ignore-placement": true
          },
          paint: {
            "text-color": "#ffffff",
            "text-halo-color": "rgba(7,20,51,0.45)",
            "text-halo-width": 0.6
          }
        });
      }
      loadCoordPinImages().then(() => {
        if (!map || !map.getStyle || !map.getStyle() || !map.getSource("arsy-coord-pins")) return;
        const stillShow = Boolean(coordLayerHasData && mapTheme !== "tactical" && mapTheme !== "atlas");
        if (map.getLayer("arsy-coord-pins-point")) {
          map.setLayoutProperty("arsy-coord-pins-point", "visibility", stillShow ? "visible" : "none");
          return;
        }
        const spec = {
          id: "arsy-coord-pins-point",
          type: "symbol",
          source: "arsy-coord-pins",
          filter: ["!", ["has", "point_count"]],
          layout: {
            "visibility": stillShow ? "visible" : "none",
            "icon-image": ["coalesce", ["get", "pinIcon"], ["concat", "gis-pin-", ["get", "kind"]]],
            "icon-size": 0.72,
            "icon-anchor": "bottom",
            "icon-allow-overlap": true,
            "icon-ignore-placement": true
          }
        };
        if (map.getLayer("arsy-coord-pins-halo")) map.addLayer(spec, "arsy-coord-pins-halo");
        else map.addLayer(spec);
      });
      if (coordPinClickBound) return;
      coordPinClickBound = true;
      const openCoordPayload = (props, coords) => {
        const entry = props && props.uid ? coordPinPayloadIndex.get(String(props.uid)) : null;
        if (entry && entry.opRow && typeof openOperatorReportPopup === "function") {
          openOperatorReportPopup(entry.opRow);
          return;
        }
        if (entry && entry.gisPoint && typeof openPoint === "function") {
          openPoint(entry.gisPoint, null);
          return;
        }
        if (typeof openPoint === "function") {
          openPoint({
            id: props.id || "",
            gisKind: props.kind || "laka",
            title: props.title || (GIS_KIND[props.kind] || {}).label || "Titik",
            desc: props.desc || "",
            kota: props.kota || "",
            lat: coords ? coords[1] : 0,
            lng: coords ? coords[0] : 0,
            jam: props.status || "Koordinat real",
            photo: GIS_PHOTO[props.kind]
          }, null);
        }
      };
      const zoomCoordCluster = (event) => {
        const feature = event.features && event.features[0];
        if (!feature || !feature.properties) return;
        if (event.originalEvent) {
          event.originalEvent.stopPropagation();
          event.originalEvent.preventDefault();
        }
        const source = map.getSource("arsy-coord-pins");
        if (!source || typeof source.getClusterExpansionZoom !== "function") return;
        const clusterId = Number(feature.properties.cluster_id);
        const totalCount = Number(feature.properties.point_count) || 0;
        const center = feature.geometry && feature.geometry.coordinates;
        if (!Number.isFinite(clusterId) || !center) return;
        const showCoordClusterList = (leaves) => {
          closeCoordClusterPopup();
          if (gisInfoWin && typeof closePoint === "function") closePoint();
          if (!Array.isArray(leaves) || !leaves.length || !window.maplibregl) return;
          const box = document.createElement("div");
          box.className = "atlas-cluster-pop";
          box.innerHTML = "<div class=\"atlas-cluster-pop-head\">"
            + "<strong>" + totalCount.toLocaleString("id-ID") + " Lokasi di Titik Ini</strong>"
            + (totalCount > leaves.length ? "<span>Menampilkan " + leaves.length + " teratas</span>" : "<span>Klik item untuk detail</span>")
            + "</div><div class=\"atlas-cluster-pop-list\"></div>";
          const listEl = box.querySelector(".atlas-cluster-pop-list");
          leaves.forEach((leaf) => {
            const p = leaf.properties || {};
            const rowBtn = document.createElement("button");
            rowBtn.type = "button";
            rowBtn.className = "atlas-cluster-pop-item";
            rowBtn.innerHTML = "<i style=\"background:" + esc(p.dotColor || "#2563eb") + "\"></i>"
              + "<span><b>" + esc(p.title || "Lokasi Peta") + "</b>"
              + "<small>" + esc((p.catLabel || (GIS_KIND[p.kind] || {}).label || "Titik") + (p.kota ? " · " + p.kota : "")) + "</small></span>";
            rowBtn.addEventListener("click", (ev) => {
              ev.stopPropagation();
              closeCoordClusterPopup();
              openCoordPayload(p, leaf.geometry && leaf.geometry.coordinates);
            });
            listEl.appendChild(rowBtn);
          });
          coordClusterPopup = new window.maplibregl.Popup({
            closeButton: true,
            closeOnClick: true,
            maxWidth: "300px",
            offset: 12,
            className: "arsy-ml-popup"
          })
            .setLngLat(center)
            .setDOMContent(box)
            .addTo(map);
        };
        const spiderfyLeaves = (leaves) => {
          if (!Array.isArray(leaves) || leaves.length < 2) return false;
          let minLng = 180, maxLng = -180, minLat = 90, maxLat = -90;
          leaves.forEach((leaf) => {
            const c = leaf.geometry && leaf.geometry.coordinates;
            if (!c) return;
            if (c[0] < minLng) minLng = c[0];
            if (c[0] > maxLng) maxLng = c[0];
            if (c[1] < minLat) minLat = c[1];
            if (c[1] > maxLat) maxLat = c[1];
          });
          const a = map.project([minLng, minLat]);
          const b = map.project([maxLng, maxLat]);
          const spanPx = Math.hypot(b.x - a.x, b.y - a.y);
          const spanDeg = Math.hypot(maxLng - minLng, maxLat - minLat);
          const curZ = map.getZoom() || 4;
          if (spanDeg >= 0.0015 && curZ < 12.6) return false;
          if (leaves.length > 6) {
            showCoordClusterList(leaves);
            return true;
          }
          if (spanPx >= 28 && curZ < 12.6) return false;
          clearCoordSpiderMarkers();
          const origin = map.project(center);
          const n = leaves.length;
          const radius = 32 + Math.min(20, n * 3);
          leaves.forEach((leaf, i) => {
            const props = leaf.properties || {};
            const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
            const ll = map.unproject([origin.x + Math.cos(ang) * radius, origin.y + Math.sin(ang) * radius]);
            const el = document.createElement("button");
            el.type = "button";
            el.className = "arsy-spider-pin";
            el.title = props.title || props.kind || "Titik";
            const kColor = props.dotColor || (GIS_KIND[props.kind] || GIS_KIND.kota).color;
            const kGlyph = String(props.kind || "").startsWith("operator") ? "blackspot" : props.kind;
            el.innerHTML = "<img alt=\"\" src=\"" + esc((gisPinIcon(kColor, false, kGlyph, props.facKind || "") || {}).url || "") + "\">";
            el.addEventListener("click", (ev) => {
              ev.stopPropagation();
              openCoordPayload(props, [ll.lng, ll.lat]);
            });
            const marker = new window.maplibregl.Marker({ element: el, anchor: "bottom" })
              .setLngLat(ll)
              .addTo(map);
            coordSpiderMarkers.push(marker);
          });
          return true;
        };
        const leavesFn = source.getClusterLeaves || source.getLeaves;
        Promise.all([
          Promise.resolve(source.getClusterExpansionZoom(clusterId)).catch(() => (map.getZoom() || 4) + 2.2),
          typeof leavesFn === "function" ? Promise.resolve(leavesFn.call(source, clusterId, 24, 0)).catch(() => []) : Promise.resolve([])
        ]).then(([zoom, leaves]) => {
          if (spiderfyLeaves(leaves)) return;
          closeCoordClusterPopup();
          const current = map.getZoom() || 4;
          const target = Math.max(Number(zoom) || current + 1.8, current + 1.4);
          map.easeTo({ center, zoom: Math.min(target, 15.5), duration: 480, essential: true });
        });
      };
      map.on("click", "arsy-coord-pins-cluster", zoomCoordCluster);
      map.on("click", "arsy-coord-pins-halo", zoomCoordCluster);
      map.on("click", "arsy-coord-pins-count", zoomCoordCluster);
      map.on("click", "arsy-coord-pins-point", (event) => {
        const feature = event.features && event.features[0];
        if (!feature) return;
        closeCoordClusterPopup();
        openCoordPayload(feature.properties || {}, feature.geometry && feature.geometry.coordinates);
      });
      ["arsy-coord-pins-point", "arsy-coord-pins-cluster", "arsy-coord-pins-halo", "arsy-coord-pins-count"].forEach((layerId) => {
        map.on("mouseenter", layerId, () => { map.getCanvas().style.cursor = "pointer"; });
        map.on("mouseleave", layerId, () => { map.getCanvas().style.cursor = ""; });
      });
    }

    function paintCoordPinLayer() {
      clearCoordSpiderMarkers();
      closeCoordClusterPopup();
      if (!map || !mapStyleLoaded || !map.getStyle || !map.getStyle()) return;
      const unifiedAllowed = (mapTheme !== "tactical" && mapTheme !== "atlas");
      const coordLayerIds = ["arsy-coord-pins-point", "arsy-coord-pins-halo", "arsy-coord-pins-cluster", "arsy-coord-pins-count"];
      if (!unifiedAllowed) {
        coordLayerHasData = false;
        coordPinPayloadIndex.clear();
        const src = map.getSource("arsy-coord-pins");
        if (src) src.setData({ type: "FeatureCollection", features: [] });
        coordLayerIds.forEach((lid) => {
          if (map.getLayer(lid)) map.setLayoutProperty(lid, "visibility", "none");
        });
        return;
      }

      const lakaBox = document.getElementById("gisLaka");
      const rawLakaOn = !!(lakaBox && lakaBox.checked);
      const lakaWant = typeof polresSplitEffectiveOn === "function"
        ? polresSplitEffectiveOn("laka", rawLakaOn)
        : rawLakaOn;
      const scope = typeof mapHudScope === "function" ? mapHudScope() : null;
      const scopeKey = scope ? mapHudFilterKey(scope) : "";

      coordPinPayloadIndex.clear();
      const features = [];
      let seq = 0;

      if (typeof activeGisEntries !== "undefined" && Array.isArray(activeGisEntries)) {
        activeGisEntries.forEach((item) => {
          const p = item && item.entry && item.entry.gisPoint;
          if (!p || !Number.isFinite(Number(p.lng)) || !Number.isFinite(Number(p.lat))) return;
          seq += 1;
          const uid = "CP-" + seq;
          const gKind = p.gisKind && GIS_KIND[p.gisKind] ? p.gisKind : "kota";
          const hasFacSprite = Boolean(p.facilityKind && GIS_FACILITY_GLYPHS[p.facilityKind] && (gKind === "obv" || gKind === "wisata" || gKind === "ibadah"));
          coordPinPayloadIndex.set(uid, { gisPoint: p, entry: item.entry });
          features.push({
            type: "Feature",
            geometry: { type: "Point", coordinates: [Number(p.lng), Number(p.lat)] },
            properties: {
              uid,
              id: String(p.id || uid),
              kind: gKind,
              facKind: p.facilityKind || "",
              pinIcon: hasFacSprite ? ("gis-pin-" + gKind + "-" + p.facilityKind) : ("gis-pin-" + gKind),
              dotColor: (GIS_KIND[gKind] || GIS_KIND.kota).color,
              catLabel: p.jenisFasilitas ? (((GIS_KIND[gKind] || GIS_KIND.kota).short || (GIS_KIND[gKind] || GIS_KIND.kota).label) + " · " + p.jenisFasilitas) : (GIS_KIND[gKind] || GIS_KIND.kota).label,
              md: 0,
              title: p.title || "Lokasi Peta",
              desc: p.desc || "",
              kota: p.kota || "",
              status: p.jam || "Data Peta"
            }
          });
        });
      }

      if (typeof activeOperatorEntries !== "undefined" && Array.isArray(activeOperatorEntries)) {
        activeOperatorEntries.forEach((item) => {
          if (!item || !item.row || !Number.isFinite(Number(item.lng)) || !Number.isFinite(Number(item.lat))) return;
          const r = item.row;
          seq += 1;
          const uid = "CP-" + seq;
          const tk = r.tingkat === "GN" ? "GN" : r.tingkat === "AG" ? "AG" : "PG";
          coordPinPayloadIndex.set(uid, { opRow: r });
          features.push({
            type: "Feature",
            geometry: { type: "Point", coordinates: [Number(item.lng), Number(item.lat)] },
            properties: {
              uid,
              id: "OP-" + r.id,
              kind: "operator-" + tk,
              pinIcon: "gis-pin-operator-" + tk,
              dotColor: item.color || operatorPinColor(tk),
              catLabel: item.label || ("Data Gangguan (" + tk + ")"),
              md: 0,
              title: r.road || "Lokasi Gangguan",
              desc: r.detail || r.penyebab || "",
              kota: r.polres || r.kota || "",
              status: tk + " · " + (r.rawan || "Laporan Operator")
            }
          });
        });
      }

      if (lakaWant && mapHudLakaPins && mapHudLakaPins.ok && mapHudLakaPinsKey === scopeKey && Array.isArray(mapHudLakaPins.points)) {
        mapHudLakaPins.points.forEach((pt) => {
          if (!pt || pt.length < 3 || !Number.isFinite(Number(pt[1])) || !Number.isFinite(Number(pt[2]))) return;
          seq += 1;
          const uid = "CP-" + seq;
          const md = Number(pt[3]) || 0;
          const gisPoint = {
            id: String(pt[0]),
            gisKind: "laka",
            title: "Kejadian Kecelakaan IRSMS",
            desc: md > 0 ? ("Korban meninggal dunia: " + md) : "Memuat rincian kejadian…",
            kota: scope ? mapHudPlace(scope) : "Indonesia",
            lat: Number(pt[2]),
            lng: Number(pt[1]),
            jam: md > 0 ? (md + " MD") : "Koordinat GPS IRSMS",
            photo: GIS_PHOTO.laka
          };
          coordPinPayloadIndex.set(uid, { gisPoint });
          features.push({
            type: "Feature",
            geometry: { type: "Point", coordinates: [Number(pt[1]), Number(pt[2])] },
            properties: {
              uid,
              id: String(pt[0]),
              kind: "laka",
              pinIcon: "gis-pin-laka",
              dotColor: "#dc2626",
              catLabel: "Laka IRSMS",
              md,
              title: gisPoint.title,
              desc: gisPoint.desc,
              kota: gisPoint.kota,
              status: gisPoint.jam
            }
          });
        });
      }

      if (!features.length) {
        coordLayerHasData = false;
        const src = map.getSource("arsy-coord-pins");
        if (src) src.setData({ type: "FeatureCollection", features: [] });
        coordLayerIds.forEach((lid) => {
          if (map.getLayer(lid)) map.setLayoutProperty(lid, "visibility", "none");
        });
        return;
      }

      coordLayerHasData = true;
      ensureCoordPinLayers();
      coordLayerIds.forEach((lid) => {
        if (map.getLayer(lid)) {
          map.setLayoutProperty(lid, "visibility", "visible");
          map.moveLayer(lid);
        }
      });
      const src = map.getSource("arsy-coord-pins");
      if (src) src.setData({ type: "FeatureCollection", features });
    }

    function paintGisMarkers() {
      if (!map || !window.maplibregl) return;
      Object.values(gisGroups).forEach((items) => {
        items.forEach((item) => { if (item && item.marker) item.marker.remove(); });
      });
      Object.keys(GIS_IDS).forEach((kind) => { gisGroups[kind] = []; });
      buildLiveGisCatalog().concat(buildCoordGisCatalog()).forEach((row) => {
        const point = gisAsPoint(row);
        const icon = gisMarkerIcon(point, false);
        const meta = GIS_KIND[point.gisKind] || GIS_KIND.kota;
        const wrap = document.createElement("div");
        wrap.className = "arsy-pin-wrap" + (point.gisKind === "jpl" ? " is-jpl" : "");
        const el = document.createElement("button");
        el.type = "button";
        el.className = "arsy-pin-inner";
        el.title = point.title + " · " + (point.kota || "Nasional");
        el.setAttribute("aria-label", point.title);
        let inner = "";
        if (PULSE_KINDS[point.gisKind]) {
          inner += '<span class="arsy-pin-pulse" style="background:' + meta.color + '"></span>';
        }
        inner += '<img src="' + icon.url + '" alt="">';
        el.innerHTML = inner;
        wrap.appendChild(el);
        const marker = new window.maplibregl.Marker({ element: wrap, anchor: "bottom" })
          .setLngLat([point.lng, point.lat]);
        const entry = {
          marker,
          el: wrap,
          onMap: false,
          kota: point.kota,
          polres: point.polres || point.kota,
          mapPolda: point.mapPolda || "",
          gisKind: point.gisKind,
          gisStatus: point.gisStatus || "",
          gisCount: point.gisCount || 1,
          gisPoint: point
        };
        wrap.addEventListener("click", (e) => {
          e.stopPropagation();
          e.preventDefault();
          if (point.opRow) {
            openOperatorReportPopup(point.opRow);
          } else {
            openPoint(point, entry);
          }
        });
        wrap.addEventListener("mouseenter", () => {
          placeMapBorderTip(null, "");
        });
        gisGroups[point.gisKind].push(entry);
      });
    }

    function showMapGisDock(on) {
      const dock = document.getElementById("mapGisDock");
      if (dock) dock.classList.toggle("hidden-section", !on);
    }

    function setMapDesk(mode) {
      mapDesk = mode;
      const infoBtn = document.getElementById("mapDeskInfo");
      const statBtn = document.getElementById("mapDeskStat");
      if (infoBtn) {
        infoBtn.classList.toggle("is-on", mode === "info");
        infoBtn.setAttribute("aria-pressed", mode === "info" ? "true" : "false");
      }
      if (statBtn) {
        statBtn.classList.toggle("is-on", mode === "statistik");
        statBtn.setAttribute("aria-pressed", mode === "statistik" ? "true" : "false");
      }
      const infoPanel = document.getElementById("mapInfoPanel");
      const statPanel = document.getElementById("mapStatPanel");
      if (infoPanel) infoPanel.classList.toggle("hidden-section", mode !== "info");
      if (statPanel) statPanel.classList.toggle("hidden-section", mode !== "statistik");
    }

    function bindMapGis() {
      Object.entries(GIS_IDS).forEach(([kind, id]) => {
        const node = document.getElementById(id);
        if (!node) return;
        node.addEventListener("change", () => {
          applyGisScope();
          if (!node.checked && (activePointKind === kind || (activeMarker && activeMarker.gisKind === kind))) closePoint();
        });
      });
      const gangguanBox = document.getElementById("gisGangguan");
      if (gangguanBox) {
        gangguanBox.addEventListener("change", () => {
          const legendOp = document.getElementById("legendLayerOperator");
          if (legendOp) legendOp.checked = gangguanBox.checked;
          if (!gangguanBox.checked && gisInfoWin) gisInfoWin.remove();
          applyGisScope();
          paintOperatorReportMarkers();
        });
      }
      document.querySelectorAll("[data-op-tingkat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.dataset.opTingkat;
          opTingkatOn[key] = !opTingkatOn[key];
          btn.classList.toggle("is-on", opTingkatOn[key]);
          paintOperatorReportMarkers();
        });
      });
      document.querySelectorAll("[data-jpl-status]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.dataset.jplStatus;
          gisStatusOn[key] = !gisStatusOn[key];
          btn.classList.toggle("is-on", gisStatusOn[key]);
          applyGisScope();
        });
      });
      const choroBox = document.getElementById("suppChoropleth");
      if (choroBox) {
        choroBox.addEventListener("change", () => {
          styleMapBorders();
          applyGisScope();
        });
      }
      const radarBox = document.getElementById("suppRadar");
      if (radarBox) {
        radarBox.addEventListener("change", () => applyGisScope());
      }
      const checkAll = document.getElementById("suppCheckAll");
      if (checkAll) {
        checkAll.addEventListener("click", () => {
          if (typeof setPolresSplitPinsCleared === "function") setPolresSplitPinsCleared(false);
          document.querySelectorAll("#drawerTabRingkasan input[type=\"checkbox\"]").forEach((box) => { box.checked = true; });
          const gBox = document.getElementById("gisGangguan");
          const legOp = document.getElementById("legendLayerOperator");
          if (legOp && gBox) legOp.checked = gBox.checked;
          if (typeof styleMapBorders === "function") styleMapBorders();
          applyGisScope();
        });
      }
      const clearAll = document.getElementById("suppClearAll");
      if (clearAll) {
        clearAll.addEventListener("click", () => {
          if (typeof setPolresSplitPinsCleared === "function") setPolresSplitPinsCleared(true);
          document.querySelectorAll("#drawerTabRingkasan input[type=\"checkbox\"], #gangguanRawanToggleStore input[type=\"checkbox\"]").forEach((box) => { box.checked = false; });
          const legOp = document.getElementById("legendLayerOperator");
          if (legOp) legOp.checked = false;
          closePoint();
          if (typeof styleMapBorders === "function") styleMapBorders();
          applyGisScope();
        });
      }
      const dpSearch = document.getElementById("dpSearch");
      const dpSearchClear = document.getElementById("dpSearchClear");
      const dpCat = document.getElementById("dpCategoryFilter");
      const dpToggleAll = document.getElementById("dpToggleAllGroups");
      let dpFilterMode = "all";

      function syncDataPrimaryGroupState() {
        document.querySelectorAll("#drawerTabRingkasan .dp-group").forEach((grp) => {
          const checkedCount = grp.querySelectorAll(":scope > .dp-group-body input[type=\"checkbox\"]:checked").length;
          grp.classList.toggle("has-active", checkedCount > 0);
          const activePill = grp.querySelector("[data-dp-group-active]");
          if (activePill) {
            activePill.textContent = checkedCount > 0 ? checkedCount + " aktif" : "";
            activePill.classList.toggle("hidden-section", checkedCount === 0);
          }
          grp.querySelectorAll(":scope > .dp-group-body .dp-row").forEach((row) => {
            const box = row.querySelector("input[type=\"checkbox\"]");
            row.classList.toggle("is-checked", !!(box && box.checked));
          });
        });
        if (dpToggleAll) {
          const groups = Array.from(document.querySelectorAll("#drawerTabRingkasan .dp-group:not(.hidden-section)"));
          const anyClosed = groups.some((g) => !g.classList.contains("is-open"));
          dpToggleAll.textContent = anyClosed ? "Buka Semua" : "Tutup Semua";
          dpToggleAll.setAttribute("data-dp-expand-action", anyClosed ? "open" : "close");
        }
      }

      window.syncDataPrimaryUi = () => {
        syncDataPrimaryGroupState();
        if (dpFilterMode === "active") applyDataPrimaryFilter();
        if (typeof syncInfoWilayahToggles === "function") syncInfoWilayahToggles();
      };

      function applyDataPrimaryFilter() {
        const q = dpSearch ? dpSearch.value.trim().toLowerCase() : "";
        const cat = dpCat ? dpCat.value : "all";
        if (dpSearchClear) dpSearchClear.classList.toggle("hidden-section", !q);
        let visibleGroups = 0;
        document.querySelectorAll("#drawerTabRingkasan .dp-group").forEach((grp) => {
          const grpKey = grp.getAttribute("data-dp-group") || "";
          const headText = (grp.querySelector(".dp-group-label") ? grp.querySelector(".dp-group-label").textContent : "").toLowerCase();
          const catMatch = cat === "all" || grpKey === cat;
          const headMatch = !q || headText.includes(q);
          let visibleRows = 0;
          grp.querySelectorAll(":scope > .dp-group-body > [data-dp-has-map]").forEach((row) => {
            const hasMap = row.getAttribute("data-dp-has-map") === "1";
            const box = row.querySelector("input[type=\"checkbox\"]");
            const isActive = !!(box && box.checked);
            const modeMatch = dpFilterMode === "all" || (dpFilterMode === "map" && hasMap) || (dpFilterMode === "active" && isActive);
            const rowText = (row.textContent || "").toLowerCase();
            const show = catMatch && modeMatch && (headMatch || rowText.includes(q));
            row.classList.toggle("hidden-section", !show);
            if (show) visibleRows += 1;
          });
          const showGrp = catMatch && visibleRows > 0;
          grp.classList.toggle("hidden-section", !showGrp);
          if (showGrp) {
            visibleGroups += 1;
            if (q || cat !== "all" || dpFilterMode !== "all") {
              grp.classList.add("is-open");
              const headBtn = grp.querySelector("[data-dp-toggle]");
              if (headBtn) headBtn.setAttribute("aria-expanded", "true");
            }
          }
        });
        const empty = document.getElementById("dpEmptyState");
        if (empty) empty.classList.toggle("hidden-section", visibleGroups > 0);
        syncDataPrimaryGroupState();
      }
      if (dpSearch) dpSearch.addEventListener("input", applyDataPrimaryFilter);
      if (dpSearchClear) {
        dpSearchClear.addEventListener("click", () => {
          if (dpSearch) { dpSearch.value = ""; dpSearch.focus(); }
          applyDataPrimaryFilter();
        });
      }
      if (dpCat) dpCat.addEventListener("change", applyDataPrimaryFilter);
      document.querySelectorAll("[data-dp-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          dpFilterMode = btn.getAttribute("data-dp-mode") || "all";
          document.querySelectorAll("[data-dp-mode]").forEach((b) => b.classList.toggle("is-on", b === btn));
          applyDataPrimaryFilter();
        });
      });
      if (dpToggleAll) {
        dpToggleAll.addEventListener("click", () => {
          const openAll = dpToggleAll.getAttribute("data-dp-expand-action") !== "close";
          document.querySelectorAll("#drawerTabRingkasan .dp-group:not(.hidden-section)").forEach((grp) => {
            grp.classList.toggle("is-open", openAll);
            const headBtn = grp.querySelector("[data-dp-toggle]");
            if (headBtn) headBtn.setAttribute("aria-expanded", openAll ? "true" : "false");
          });
          syncDataPrimaryGroupState();
        });
      }
      syncDataPrimaryGroupState();
      const infoBtn = document.getElementById("mapDeskInfo");
      const statBtn = document.getElementById("mapDeskStat");
      if (infoBtn) infoBtn.addEventListener("click", () => setMapDesk("info"));
      if (statBtn) statBtn.addEventListener("click", () => setMapDesk("statistik"));
      document.querySelectorAll("[data-map-desk-close]").forEach((btn) => {
        btn.addEventListener("click", () => setMapDesk(""));
      });
      const toggle = document.getElementById("mapGisToggle");
      if (toggle) {
        toggle.addEventListener("click", () => {
          gisBodyOpen = !gisBodyOpen;
          const body = document.getElementById("mapGisBody");
          const chevron = document.querySelector("[data-gis-chevron]");
          if (body) body.classList.toggle("hidden-section", !gisBodyOpen);
          toggle.setAttribute("aria-expanded", gisBodyOpen ? "true" : "false");
          if (chevron) {
            chevron.classList.toggle("fa-chevron-up", gisBodyOpen);
            chevron.classList.toggle("fa-chevron-down", !gisBodyOpen);
          }
        });
      }
      const badge = document.getElementById("mapJplBadge");
      if (badge) {
        badge.addEventListener("click", () => {
          closePoint();
          const panel = document.getElementById("mapGisPanel");
          if (panel) panel.classList.add("is-open");
          const box = document.getElementById("gisJpl");
          if (box && !box.checked) {
            box.checked = true;
            applyGisScope();
          }
          if (!gisBodyOpen && toggle) toggle.click();
          if (map) {
            map.panTo({ lat: -7.35, lng: 110.2 });
            if (map.getZoom() > 8) map.setZoom(7);
          }
        });
      }
    }

    function nearestRail(lat, lng) {
      let best = null;
      RAIL_ROUTES.forEach((route) => {
        for (let i = 0; i < route.path.length - 1; i += 1) {
          const a = route.path[i];
          const b = route.path[i + 1];
          const abLat = b.lat - a.lat;
          const abLng = b.lng - a.lng;
          const len2 = abLat * abLat + abLng * abLng;
          let t = len2 === 0 ? 0 : ((lat - a.lat) * abLat + (lng - a.lng) * abLng) / len2;
          t = Math.max(0, Math.min(1, t));
          const latMid = (a.lat + b.lat) / 2;
          const dLat = (lat - (a.lat + t * abLat)) * 111320;
          const dLng = (lng - (a.lng + t * abLng)) * 111320 * Math.cos(latMid * Math.PI / 180);
          const d = Math.hypot(dLat, dLng);
          const north = abLat * 111320;
          const east = abLng * 111320 * Math.cos(latMid * Math.PI / 180);
          const bearing = (Math.atan2(east, north) * 180 / Math.PI + 360) % 360;
          if (!best || d < best.d) best = { d, bearing, id: route.id, name: route.name };
        }
      });
      return best;
    }

    function paintRoutes(activeId) {
      Object.entries(routeLines).forEach(([id, pair]) => {
        const on = id === activeId;
        pair.casing.setOptions({ strokeWeight: on ? 11 : 8 });
        pair.line.setOptions({ strokeWeight: on ? 6 : 4 });
      });
    }

    function formatCoord(lat, lng) {
      const latHem = lat < 0 ? "LS" : "LU";
      const lngHem = lng < 0 ? "BB" : "BT";
      return `${Math.abs(lat).toFixed(6)}° ${latHem}, ${Math.abs(lng).toFixed(6)}° ${lngHem}`;
    }

    function kaTone(kategori) {
      if (kategori === "Sebidang tanpa palang") return "bg-red-50 text-red-700";
      if (kategori === "Tidak sebidang") return "bg-slate-100 text-slate-700";
      if (kategori === "Bukan perlintasan") return "bg-slate-100 text-slate-600";
      return "bg-blue-50 text-brand-blue";
    }

    function detailRow(icon, label, value) {
      return `<div class="flex gap-3">
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-brand-blue"><i class="fa-solid ${icon}"></i></span>
        <div class="min-w-0">
          <dt class="text-[11px] font-medium uppercase tracking-wide text-slate-400">${label}</dt>
          <dd class="mt-0.5 text-sm leading-snug text-slate-800">${value}</dd>
        </div>
      </div>`;
    }

    function pointHtml(point) {
      if (point.gisKind) return gisPointHtml(point);
      const meta = TYPE_META[point.type];
      const ka = point.ka || { kategori: "Bukan perlintasan", nama: "Ruas ini tidak memotong jalur kereta.", km: "" };
      const kaNote = point.ka ? `${esc(ka.wilayah)} · ${esc(ka.nama)} · ${esc(ka.km)}` : esc(ka.nama);
      const kicker = `${esc(point.id)} · ${esc(point.ruas)}${point.wilayah ? " · " + esc(point.wilayah) : ""}`;
      return `<div class="relative h-36 bg-slate-200">
          <img src="${esc(point.photo)}" alt="Foto lokasi ${esc(point.title)}" class="h-full w-full object-cover" onerror="this.remove()">
          <span class="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${meta.badge}">${esc(point.type)} · ${esc(meta.label)}</span>
        </div>
        <div class="p-4">
          <p class="text-[11px] font-semibold uppercase tracking-wide text-brand-orange">${kicker}</p>
          <h2 id="pointTitle" class="mt-1 text-lg font-semibold text-slate-900">${esc(point.title)}</h2>
          <p class="mt-1 text-sm leading-relaxed text-slate-500">${esc(point.desc)}</p>
          <dl class="mt-3 space-y-2.5">
            ${detailRow("fa-location-crosshairs", "Koordinat presisi", `${esc(formatCoord(point.lat, point.lng))}<span class="mt-0.5 block text-xs text-slate-400">${point.lat.toFixed(6)}, ${point.lng.toFixed(6)}</span>`)}
            ${detailRow("fa-clock", "Waktu / jam rawan", `${esc(point.jam)}<span class="mt-0.5 block text-xs text-slate-400">Dipantau ${esc(point.waktu)}</span>`)}
            ${detailRow("fa-triangle-exclamation", "Penyebab masalah", esc(point.penyebab))}
            ${detailRow("fa-road", "Kategori ruas jalan", `<span class="font-medium">${esc(point.ruas)}</span><span class="mt-0.5 block text-xs text-slate-500">${esc(point.ruasNama)}</span>`)}
            ${detailRow("fa-train", "Perlintasan kereta api", `<span class="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${kaTone(ka.kategori)}">${esc(ka.kategori)}</span>${point.jalur ? `<span class="mt-1 block text-xs font-medium text-brand-blue">${esc(point.jalur)}</span>` : ""}<span class="mt-0.5 block text-xs text-slate-500">${kaNote}</span>`)}
          </dl>
        </div>`;
    }

    let gisInfoWin = null;
    let activePointKind = "";

    function closePoint() {
      if (gisInfoWin) {
        const prev = gisInfoWin;
        gisInfoWin = null;
        activeOperatorPopupId = null;
        prev.remove();
      }
      activePointKind = "";
      exitMapPointFocus();
      const panel = document.getElementById("pointPanel");
      const hint = document.getElementById("mapHint");
      if (panel) panel.classList.add("hidden-section");
      if (hint) hint.classList.add("hidden-section");
      showMapGisDock(true);
      if (activeMarker) {
        if (activeMarker.el) {
          activeMarker.el.classList.remove("is-active");
          const img = activeMarker.el.querySelector("img");
          if (img && activeMarker.gisPoint) img.src = gisMarkerIcon(activeMarker.gisPoint, false).url;
        }
        activeMarker = null;
      }
      paintRoutes("");
    }

    function openPoint(point, entry) {
      pointOpenedAt = Date.now();
      const isLakaPin = point.gisKind === "laka" && /^\d+$/.test(String(point.id || ""));
      enterMapPointFocus();
      panMapForPopup(point.lng, point.lat, isLakaPin ? "laka" : 145);
      if (activeMarker && activeMarker !== entry && activeMarker.el) {
        activeMarker.el.classList.remove("is-active");
        const prevImg = activeMarker.el.querySelector("img");
        if (prevImg && activeMarker.gisPoint) prevImg.src = gisMarkerIcon(activeMarker.gisPoint, false).url;
      }
      activeMarker = entry;
      activePointKind = point && point.gisKind ? String(point.gisKind) : "";
      if (entry && entry.el) {
        entry.el.classList.add("is-active");
        const curImg = entry.el.querySelector("img");
        if (curImg) curImg.src = gisMarkerIcon(point, true).url;
      }
      if (!map || !window.maplibregl) return;
      const meta = GIS_KIND[point.gisKind] || GIS_KIND.kota;
      const st = point.gisStatus ? (JPL_STATUS[point.gisStatus] || null) : null;
      const photo = point.photo || GIS_PHOTO[point.gisKind] || "/img/stock/d82d11e8105e.jpg";
      const isCentroidPoint = Boolean(point.isCentroid || GIS_CENTROID_LAYERS[point.gisKind]);
      const ptDateText = formatMapDateShort(point.tanggal);
      const validPtRoad = !isCentroidPoint ? cleanMapRoadText(point.nama_jalan, point.title) : "";
      const nonLakaMetaStrip = !isLakaPin
        ? ("<div class=\"arsy-point-meta-cards\">"
          + "<div class=\"arsy-laka-road is-date\"><i class=\"fa-regular fa-calendar\"></i><span>Tanggal: " + esc(ptDateText) + "</span></div>"
          + (!isCentroidPoint
            ? ("<div class=\"arsy-laka-road is-road\"><i class=\"fa-solid fa-road\"></i><span class=\"arsy-point-road-txt\">" + esc(validPtRoad || "Mencari nama jalan...") + "</span><em class=\"arsy-laka-road-src hidden-section\"></em></div>")
            : "")
          + "</div>")
        : "";
      const stratBadges = point.jenisFasilitas
        ? "<div class=\"arsy-iw-badges\"><span class=\"arsy-iw-tag\" style=\"background:" + meta.color + "\">" + esc(meta.short || meta.label) + "</span>"
          + "<span class=\"arsy-iw-tag\" style=\"background:#0f172a\">" + (point.facilityIcon ? ("<i class=\"fa-solid " + esc(point.facilityIcon) + "\" style=\"margin-right:4px\"></i>") : "") + esc(point.jenisFasilitas) + "</span></div>"
        : "<span class=\"arsy-iw-tag\" style=\"background:" + meta.color + "\">" + esc(meta.label) + "</span>";
      const stCapBits = [];
      if (point.kapasitasOrang) stCapBits.push("Kap. " + Number(point.kapasitasOrang).toLocaleString("id-ID") + " org");
      if (point.kapasitasParkir) stCapBits.push("Parkir " + Number(point.kapasitasParkir).toLocaleString("id-ID"));
      const html = "<div class=\"arsy-iw" + (isLakaPin ? " is-laka-iw" : "") + "\">"
        + "<div class=\"arsy-iw-media\">"
        + "<img src=\"" + esc(photo) + "\" alt=\"Foto " + esc(point.title) + "\" onerror=\"this.parentNode.style.height='2.6rem';this.remove()\">"
        + (isLakaPin
          ? "<div class=\"arsy-iw-badges\"><span class=\"arsy-iw-tag\" style=\"background:" + meta.color + "\">" + esc(meta.label) + "</span></div>"
          : stratBadges)
        + "</div>"
        + "<div class=\"arsy-iw-body\">"
        + "<h4>" + esc(point.title) + "</h4>"
        + "<div class=\"arsy-iw-meta\">" + (isLakaPin ? ("Memuat rincian IRSMS · " + esc(point.kota || "")) : (esc(point.id) + (point.subKategori ? (" · " + esc(point.subKategori)) : "") + " · " + esc(point.kota || "Nasional") + (st ? " · " + esc(st.label) : ""))) + "</div>"
        + (isLakaPin
          ? "<div class=\"arsy-laka-dynamic\"><p>" + esc(point.desc || "") + "</p></div>"
          : (nonLakaMetaStrip + (stCapBits.length ? ("<div class=\"arsy-laka-road is-stat\" style=\"margin-bottom:6px\"><i class=\"fa-solid fa-users\"></i><span>" + esc(stCapBits.join(" · ")) + "</span></div>") : "") + "<p>" + esc(point.desc || "") + "</p>"))
        + "<div class=\"arsy-iw-foot\"><span>" + point.lat.toFixed(5) + ", " + point.lng.toFixed(5) + "</span><span>" + esc(isLakaPin ? "IRSMS Korlantas" : (point.jam || "24 jam")) + "</span></div>"
        + "</div>"
        + "</div>";
      if (gisInfoWin) {
        const prev = gisInfoWin;
        gisInfoWin = null;
        activeOperatorPopupId = null;
        prev.remove();
      }
      const popup = new window.maplibregl.Popup({
        anchor: "bottom",
        offset: [0, isLakaPin ? -22 : -30],
        closeButton: true,
        closeOnClick: true,
        maxWidth: isLakaPin ? "350px" : "306px",
        className: "arsy-ml-popup"
      })
        .setLngLat([point.lng, point.lat])
        .setHTML(html)
        .addTo(map);
      gisInfoWin = popup;
      setTimeout(() => { if (gisInfoWin === popup) nudgePopupBelowTopBar(popup); }, 400);
      if (!isLakaPin && !isCentroidPoint && !validPtRoad) {
        const popEl = popup.getElement && popup.getElement();
        if (popEl) resolvePopupRoadEl(popEl, point.lat, point.lng, point);
      }
      if (isLakaPin) {
        const popupEl = popup.getElement && popup.getElement();
        const shortJalanCode = (val) => {
          const s = String(val || "").trim();
          const m = s.match(/^([^(]+)/);
          return (m ? m[1] : s).trim();
        };
        const formatLakaWhen = (tgl, wkt) => {
          if (!tgl) return wkt ? (wkt + " WIB") : "—";
          const dt = new Date(tgl + "T00:00:00");
          const dStr = Number.isNaN(dt.getTime()) ? tgl : dt.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
          return wkt ? (dStr + " · " + wkt.replace(":", ".") + " WIB") : dStr;
        };
        const formatRpCompact = (n) => {
          const val = Number(n) || 0;
          if (val <= 0) return "Rp 0";
          if (val >= 1000000) return "Rp " + (val / 1000000).toFixed(val % 1000000 === 0 ? 0 : 1).replace(".", ",") + " jt";
          if (val >= 1000) return "Rp " + Math.round(val / 1000).toLocaleString("id-ID") + " rb";
          return "Rp " + val.toLocaleString("id-ID");
        };
        fetch("/api/kompulir/laka-pin/" + encodeURIComponent(point.id), { credentials: "same-origin" })
          .then((res) => (res.ok ? res.json() : null))
          .then((payload) => {
            const d = payload && payload.detail;
            if (!d || gisInfoWin !== popup || !popupEl) return;
            const badgesEl = popupEl.querySelector(".arsy-iw-badges");
            const titleEl = popupEl.querySelector("h4");
            const metaEl = popupEl.querySelector(".arsy-iw-meta");
            const dynEl = popupEl.querySelector(".arsy-laka-dynamic");
            const footEl = popupEl.querySelector(".arsy-iw-foot");

            const tk = String(d.tingkat || "").toLowerCase();
            const tkLabel = tk === "berat" ? "Laka Berat" : tk === "sedang" ? "Laka Sedang" : tk === "ringan" ? "Laka Ringan" : "Kecelakaan";
            const tkColor = tk === "berat" ? "#dc2626" : tk === "sedang" ? "#ea580c" : "#d97706";
            if (badgesEl) {
              let bHtml = "<span class=\"arsy-iw-tag\" style=\"background:" + tkColor + "\">" + esc(tkLabel) + "</span>";
              if (String(d.menonjol || "").toLowerCase() === "ya") {
                bHtml += "<span class=\"arsy-iw-tag\" style=\"background:#7c2d12\">Menonjol</span>";
              }
              if (d.info_khusus) {
                bHtml += "<span class=\"arsy-iw-tag\" style=\"background:#be123c\">" + esc(d.info_khusus) + "</span>";
              }
              badgesEl.innerHTML = bHtml;
            }

            const polresClean = prettyPolresLabel(d.polres);
            const poldaClean = mapBorderLabel(mapPoldaFromKompulir(d.polda));
            const regionText = [polresClean, poldaClean].filter(Boolean).join(" · ");
            const whenText = formatLakaWhen(d.tanggal, d.waktu);
            if (titleEl) titleEl.textContent = d.tipe || "Kecelakaan Lalu Lintas";
            if (metaEl) metaEl.textContent = [regionText, whenText].filter(Boolean).join(" · ");

            if (dynEl) {
              const roadName = String(d.nama_jalan || "").trim() || "Nama jalan belum terdata";
              const roadTag = d.nama_jalan_sumber === "koordinat"
                ? "<em class=\"arsy-laka-road-src\" title=\"Diambil dari koordinat GPS\">Koordinat</em>"
                : d.nama_jalan_sumber === "koordinat_area"
                  ? "<em class=\"arsy-laka-road-src\" title=\"Area terdekat dari koordinat GPS\">Area GPS</em>"
                  : "";
              const roadHtml = "<div class=\"arsy-laka-road\" title=\"" + esc(d.no_laka || roadName) + "\">"
                + "<i class=\"fa-solid fa-road\"></i>"
                + "<span>" + esc(roadName) + "</span>"
                + roadTag
                + "</div>";
              const statsHtml = "<div class=\"arsy-laka-stats\">"
                + "<div class=\"arsy-laka-stat" + (d.md > 0 ? " is-md" : "") + "\"><b>" + (d.md || 0) + "</b><span>Meninggal</span></div>"
                + "<div class=\"arsy-laka-stat" + (d.lb > 0 ? " is-lb" : "") + "\"><b>" + (d.lb || 0) + "</b><span>Luka Berat</span></div>"
                + "<div class=\"arsy-laka-stat" + (d.lr > 0 ? " is-lr" : "") + "\"><b>" + (d.lr || 0) + "</b><span>Luka Ringan</span></div>"
                + "<div class=\"arsy-laka-stat\"><b>" + esc(formatRpCompact(d.kerugian_rp)) + "</b><span>Kerugian</span></div>"
                + "</div>";

              const lingkungan = [d.titik_acuan, d.arah ? ("Arah " + d.arah) : ""].filter(Boolean).join(" · ") || "—";
              const jalan = [d.status_jalan, d.fungsi_jalan].filter(Boolean).join(" · ") || "—";
              const kondisiJalan = [shortJalanCode(d.tipe_jalan), d.geometri, d.kemiringan, d.permukaan ? ("Permukaan " + d.permukaan) : ""].filter(Boolean).join(" · ") || "—";
              const cuacaBatas = [d.cuaca || "—", d.batas_kecepatan > 0 ? ("Batas " + d.batas_kecepatan + " km/j") : ""].filter(Boolean).join(" · ");

              const gridHtml = "<div class=\"arsy-laka-grid\">"
                + "<div class=\"arsy-laka-kv\"><span>Lokasi Acuan</span><b>" + esc(lingkungan) + "</b></div>"
                + "<div class=\"arsy-laka-kv\"><span>Kelas &amp; Fungsi Jalan</span><b>" + esc(jalan) + "</b></div>"
                + "<div class=\"arsy-laka-kv\"><span>Kondisi Jalan</span><b>" + esc(kondisiJalan) + "</b></div>"
                + "<div class=\"arsy-laka-kv\"><span>Cuaca &amp; Kecepatan</span><b>" + esc(cuacaBatas) + "</b></div>"
                + "</div>";

              const noteHtml = d.keterangan
                ? ("<div class=\"arsy-laka-note\"><div class=\"arsy-laka-note-head\"><span>Kronologi Singkat</span></div><p>" + esc(d.keterangan) + "</p></div>")
                : "";

              dynEl.innerHTML = roadHtml + statsHtml + gridHtml + noteHtml;
            }
            if (footEl) {
              footEl.innerHTML = "<span><i class=\"fa-solid fa-location-crosshairs\"></i> " + Number(point.lat).toFixed(5) + ", " + Number(point.lng).toFixed(5) + "</span><span>IRSMS Korlantas</span>";
            }
            requestAnimationFrame(() => { if (gisInfoWin === popup) nudgePopupBelowTopBar(popup); });
          })
          .catch(() => {});
      }
      popup.on("close", () => {
        if (activeMarker === entry && entry && entry.el) {
          entry.el.classList.remove("is-active");
          const img = entry.el.querySelector("img");
          if (img) img.src = gisMarkerIcon(point, false).url;
          activeMarker = null;
        }
        if (gisInfoWin === popup) {
          gisInfoWin = null;
          exitMapPointFocus();
        }
      });
    }

    function initMap() {
      if (map) return;
      if (!window.maplibregl) {
        const err = document.getElementById("mapError");
        if (err) err.classList.remove("hidden-section");
        return;
      }
      const libreHost = document.getElementById("mapLibreHost") || "map";
      map = new window.maplibregl.Map({
        container: libreHost,
        style: buildPro3dStyle(),
        center: [118.0, -2.5],
        zoom: 4.2,
        pitch: map3dOn ? map3dTilt : 0,
        bearing: map3dOn ? map3dRot : 0,
        minZoom: 3,
        maxZoom: 18,
        maxPitch: 75,
        antialias: true,
        attributionControl: true
      });
      window._arsyMap = map;
      const kickResize = () => {
        try {
          if (map && typeof map.resize === "function") map.resize();
        } catch (_) {}
      };
      requestAnimationFrame(kickResize);
      setTimeout(kickResize, 80);
      setTimeout(kickResize, 400);
      const error = document.getElementById("mapError");
      if (error) error.classList.add("hidden-section");
      const onStyleReady = () => {
        if (mapStyleLoaded) return;
        mapStyleLoaded = true;
        applyMapTheme(mapTheme);
        applyMap3d(true);
        paintMapBorders();
        paintGisMarkers();
        if (typeof initLseNewsClusterLayer === "function") initLseNewsClusterLayer();
        applyMapScope();
        applyGisScope();
        if (!session || roleLevel(session) === "nasional") {
          restoreIndonesiaHomeLayout();
          fitIndonesiaHome(false);
          setTimeout(() => fitIndonesiaHome(false), 280);
          setTimeout(() => fitIndonesiaHome(false), 700);
        }
      };
      map.on("style.load", onStyleReady);
      map.on("load", onStyleReady);
      map.on("move", () => {
        if (mapBorderReady) scheduleBadgeLayout();
      });
      map.on("moveend", () => {
        if (mapBorderReady) {
          const pVal = (document.getElementById("mapPolda") || {}).value || "all";
          if (pVal !== "all" && !scoreBadgeNodes.length) paintScoreBadges();
          else layoutScoreBadges();
        }
        scheduleClusterRender();
        syncMapHomeBtn();
      });
      let lastOverviewQuiet = null;
      let lastLabelMode = "";
      map.on("zoomend", () => {
        clearCoordSpiderMarkers();
        scheduleClusterRender();
        const quiet = mapPolresOverviewQuiet();
        const pVal = (document.getElementById("mapPolda") || {}).value || "all";
        const rVal = (document.getElementById("mapPolres") || {}).value || "all";
        const labelMode = pVal + ":" + rVal;
        if (quiet !== lastOverviewQuiet || labelMode !== lastLabelMode) {
          lastOverviewQuiet = quiet;
          lastLabelMode = labelMode;
          paintScoreBadges();
          paintPolresEmblems();
          applyGisScope();
        }
        if ((mapTheme === "tactical" || mapTheme === "atlas") && typeof paintTacticalNetwork === "function") {
          paintTacticalNetwork();
        }
        if (mapTheme === "tactical" || mapTheme === "atlas") applyMapLegendLayers();
        if (typeof syncAtlasOrbitalState === "function") syncAtlasOrbitalState();
        if (mapTheme === "atlas" && typeof paintAtlasConstellation === "function") {
          paintAtlasConstellation();
        }
      });
      map.on("resize", () => {
        if (mapBorderReady) scheduleBadgeLayout();
        scheduleClusterRender();
      });
      if (map.isStyleLoaded()) onStyleReady();
    }

    window.gm_authFailure = function () {
      const error = document.getElementById("mapError");
      if (error) error.classList.remove("hidden-section");
    };

    function setLayerVisibility(type) {
      if (!map || !layerGroups[type]) return;
      applyMapScope();
      const visible = document.getElementById("layer" + type).checked;
      if (!visible && activeMarker && activeMarker.pointType === type) closePoint();
    }

    function scaleDefaults() {
      return {
        x: {
          grid: { display: false },
          ticks: { color: "#64748b" }
        },
        y: {
          beginAtZero: true,
          grid: { color: "#e2e8f0" },
          ticks: { color: "#64748b" }
        }
      };
    }

    const keamananConfig = {
      type: "bar",
      data: {
        labels: ["Jakpus", "Jaksel", "Jakbar", "Jakut", "Jaktim", "Tangerang", "Bekasi"],
        datasets: [{
          label: "Kasus",
          data: [48, 42, 36, 29, 33, 31, 29],
          backgroundColor: "#1e3a8a",
          hoverBackgroundColor: "#1d4ed8",
          borderRadius: 10,
          borderSkipped: false,
          maxBarThickness: 42
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: scaleDefaults()
      }
    };

    const keselamatanConfig = {
      type: "line",
      data: {
        labels: ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8"],
        datasets: [
          {
            label: "2026",
            data: [41, 38, 44, 36, 33, 35, 29, 32],
            borderColor: "#f97316",
            backgroundColor: "rgba(249, 115, 22, 0.1)",
            pointBackgroundColor: "#ffffff",
            pointBorderColor: "#f97316",
            pointRadius: 4,
            pointHoverRadius: 6,
            borderWidth: 2.5,
            tension: 0.4,
            fill: true
          },
          {
            label: "2025",
            data: [52, 49, 55, 47, 46, 43, 40, 39],
            borderColor: "#ef4444",
            backgroundColor: "transparent",
            pointRadius: 0,
            borderWidth: 2,
            borderDash: [5, 5],
            tension: 0.4,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { usePointStyle: true, pointStyle: "circle", boxWidth: 8 }
          }
        },
        scales: scaleDefaults()
      }
    };

    const ketertibanConfig = {
      type: "doughnut",
      data: {
        labels: ["Tanpa helm", "Kecepatan", "Lawan arus", "Parkir liar", "Lampu mati"],
        datasets: [{
          data: [420, 260, 180, 140, 90],
          backgroundColor: ["#065f46", "#059669", "#10b981", "#6ee7b7", "#bef264"],
          borderWidth: 0,
          spacing: 4,
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "70%",
        plugins: {
          legend: { display: false }
        }
      }
    };

    const kelancaranConfig = {
      type: "line",
      data: {
        labels: ["06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21"],
        datasets: [{
          label: "Indeks kemacetan",
          data: [22, 48, 86, 91, 70, 54, 49, 44, 51, 63, 88, 95, 82, 60, 41, 28],
          borderColor: "#06b6d4",
          backgroundColor: "rgba(6, 182, 212, 0.18)",
          pointBackgroundColor: "#ffffff",
          pointBorderColor: "#06b6d4",
          pointRadius: 3,
          borderWidth: 2.5,
          tension: 0.45,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: scaleDefaults().x,
          y: Object.assign({}, scaleDefaults().y, { suggestedMax: 100 })
        }
      }
    };

    function mountChart(key, canvasId, config) {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return;
      if (charts[key]) {
        charts[key].destroy();
        charts[key] = null;
      }
      charts[key] = new Chart(canvas, config);
    }

    function amanChartOptions() {
      return {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 18, right: 4 } },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: { label: (ctx) => hudDec(ctx.parsed.y, 2) + "%" }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#94a3b8", maxRotation: 0, autoSkip: true, font: { size: 9 } }
          },
          y: {
            beginAtZero: true,
            suggestedMax: 100,
            grid: { color: "rgba(255,255,255,0.08)" },
            ticks: { color: "#94a3b8", callback: (value) => value + "%" }
          }
        }
      };
    }

    function amanBarColors(count, redFrom) {
      const colors = [];
      for (let index = 0; index < count; index += 1) colors.push(index >= redFrom ? "#ef4444" : "#22c55e");
      return colors;
    }

    function paintKeamanan() {
      const scope = mapHudScope();
      const setText = (id, value) => {
        const node = document.getElementById(id);
        if (node) node.textContent = value;
      };
      const place = mapHudPlace(scope);
      setText("amanPageYear", String(scope.year));
      setText("amanPageScope", mapHudScopeLabel(scope));
      setText("amanMonthYear", String(scope.year));
      setText("amanHeroPlace", place);
      const risk = amanNationalRisk(scope);
      const riskText = hudDec(risk, 1);
      setText("amanPageRisk", riskText);
      tweenHudNum("amanPageRiskHero", risk, 1, "", true);
      const kmLow = Math.max(1, Math.round(risk));
      setText("amanKmZone", kmLow + " – " + (kmLow + 1) + " km");
      setText("amanHeroNote", "Sebanyak " + kmLow + " – " + (kmLow + 1) + " km ruas jalan berada dalam zona berisiko tinggi karena berada di sekitar titik rawan kecelakaan.");
      const status = document.getElementById("amanPageStatus");
      if (status) {
        if (risk <= 1) {
          status.textContent = "Keamanan meningkat";
          status.className = "rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300";
        } else if (risk >= 4.5) {
          status.textContent = "Keamanan menurun";
          status.className = "rounded-full bg-red-500/20 px-3 py-1 text-xs font-bold text-red-300";
        } else {
          status.textContent = "Risiko sedang";
          status.className = "rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200";
        }
      }
      const riskBadge = document.getElementById("amanPageRisk");
      if (riskBadge) {
        riskBadge.className = risk <= 1
          ? "text-base text-emerald-600"
          : (risk >= 4.5 ? "text-base text-[#b91c1c]" : "text-base text-amber-600");
      }
      const mark = document.getElementById("amanRiskMark");
      if (mark) mark.style.left = (Math.max(0, Math.min(10, risk)) / 10 * 100) + "%";

      if (typeof SAFE_POLDA !== "undefined") {
        let rows = [];
        const isPolres = scope.polda !== "all" && typeof polresNamesFor === "function";
        if (isPolres) {
          const names = (session && roleLevel(session) === "kota" && session.kota) ? [session.kota] : polresNamesFor(scope.polda);
          const parent = amanRiskFor(scope.polda, scope.yearFactor);
          rows = (names.length ? names : ["Semua"]).map((name) => {
            const seed = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
            return { key: name, label: displayPolresName(name), risk: Math.round(parent * (0.62 + (seed % 40) / 100) * 100) / 100 };
          });
        } else {
          rows = SAFE_POLDA.map((row) => ({
            key: row.provinces[0],
            label: displayPoldaName(row.name),
            risk: amanRiskFor(row.provinces[0], scope.yearFactor)
          }));
        }
        rows.sort((a, b) => b.risk - a.risk);
        const rawanCount = rows.filter((row) => row.risk >= 4.5).length;
        setText("amanRawanCount", rawanCount + " / " + rows.length);
        setText("amanRawanSub", (isPolres ? "Polres" : "Polda") + " dengan skor risiko ≥ 4,5");
        setText("amanWilayahUnit", isPolres ? "Polres" : "Polda");
        setText("amanWilayahTitle", isPolres ? "Peringkat Risiko Polres · " + place : "Peringkat Risiko Polda");
        const tbody = document.getElementById("amanWilayahBody");
        if (tbody) {
          tbody.innerHTML = rows.map((row) => {
            const on = (scope.polres !== "all" && row.key === scope.polres) || (scope.polres === "all" && row.key === scope.polda);
            const tag = row.risk <= 1
              ? "<span class=\"inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700\">Aman</span>"
              : (row.risk >= 4.5
                ? "<span class=\"inline-block rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700\">Rawan</span>"
                : "<span class=\"inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700\">Sedang</span>");
            return "<tr class=\"border-b border-slate-100 " + (on ? "bg-orange-50/80 font-semibold" : "hover:bg-slate-50") + "\">"
              + "<td class=\"px-4 py-2 text-slate-800\">" + esc(row.label) + "</td>"
              + "<td class=\"px-2 py-2 text-right font-semibold tabular-nums text-slate-900\">" + hudDec(row.risk, 2) + "</td>"
              + "<td class=\"px-4 py-2 text-right\">" + tag + "</td>"
              + "</tr>";
          }).join("");
        }
      }

      const yearData = scaleAmanData(AMAN_YEAR, scope);
      const quarterData = scaleAmanData(AMAN_QUARTER, scope);
      const monthData = scaleAmanData(AMAN_MONTH, scope);
      const labelPlugin = (id) => ({
        id,
        afterDatasetsDraw(chart) {
          const ctx = chart.ctx;
          ctx.save();
          ctx.fillStyle = "#e2e8f0";
          ctx.textAlign = "center";
          const bars = chart.getDatasetMeta(0).data;
          const cramped = bars.length > 12;
          ctx.font = cramped ? "600 9px Poppins, sans-serif" : "600 10px Poppins, sans-serif";
          bars.forEach((bar, index) => {
            if (bar.width < 10) return;
            ctx.fillText(hudDec(chart.data.datasets[0].data[index], cramped ? 1 : 2) + "%", bar.x, bar.y - 5);
          });
          ctx.restore();
        }
      });
      const years = [];
      const curChartMaxYear = arsyCurrentMaxYear();
      for (let item = 2011; item <= curChartMaxYear; item += 1) years.push(String(item));
      const quarters = [];
      for (let item = 2023; item <= curChartMaxYear; item += 1) ["Q1", "Q2", "Q3", "Q4"].forEach((q) => quarters.push(q + " " + String(item).slice(2)));
      mountChart("amanTahun", "chartAmanTahun", {
        type: "bar",
        data: {
          labels: years,
          datasets: [{ data: yearData, backgroundColor: amanBarColors(16, 12), borderRadius: 4, borderSkipped: false, maxBarThickness: 24 }]
        },
        options: amanChartOptions(),
        plugins: [labelPlugin("amanLblTahun")]
      });
      mountChart("amanKuartal", "chartAmanKuartal", {
        type: "bar",
        data: {
          labels: quarters,
          datasets: [{ data: quarterData, backgroundColor: amanBarColors(16, 4), borderRadius: 4, borderSkipped: false, maxBarThickness: 26 }]
        },
        options: amanChartOptions(),
        plugins: [labelPlugin("amanLblKuartal")]
      });
      mountChart("amanBulan", "chartAmanBulan", {
        type: "bar",
        data: {
          labels: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
          datasets: [{ data: monthData, backgroundColor: amanBarColors(12, 6), borderRadius: 4, borderSkipped: false, maxBarThickness: 32 }]
        },
        options: amanChartOptions(),
        plugins: [labelPlugin("amanLblBulan")]
      });
    }

    function tertibBarColors(values) {
      return values.map((v) => (v <= 40 ? "#22c55e" : (v >= 70 ? "#ef4444" : "#f97316")));
    }

    function scaleTertibSeries(values, ratio) {
      const mul = ratio / 72.41;
      return values.map((value) => Math.max(10, Math.min(99, Math.round(value * mul * 100) / 100)));
    }

    function paintKetertiban() {
      const scope = mapHudScope();
      const setText = (id, value) => {
        const node = document.getElementById(id);
        if (node) node.textContent = value;
      };
      const place = mapHudPlace(scope);
      const data = tertibStats(scope);
      const ratioText = hudDec(data.ratio, 2) + "%";
      setText("tertibPageScope", mapHudScopeLabel(scope));
      setText("tertibPageYear", String(scope.year));
      setText("tertibMonthYear", String(scope.year));
      setText("tertibHeroPlace", place);
      tweenHudNum("tertibHeroValue", data.ratio, 2, "%", true);
      setText("tertibAdviceValue", ratioText);
      setText("tertibRiskCount", hudNum(data.risk));
      setText("tertibTotalCount", hudNum(data.total));
      const low = Math.floor(data.ratio);
      const high = Math.ceil(data.ratio);
      setText("tertibHeroNote", low === high
        ? "Sekitar " + low + " dari 100 pelanggaran yang terjadi berpotensi tinggi menyebabkan kecelakaan atau bahaya serius."
        : "Sekitar " + low + "–" + high + " dari 100 pelanggaran yang terjadi berpotensi tinggi menyebabkan kecelakaan atau bahaya serius.");
      const status = document.getElementById("tertibHeroStatus");
      if (status) {
        if (data.ratio <= 40) {
          status.textContent = "Ketertiban baik";
          status.className = "rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300";
        } else if (data.ratio >= 70) {
          status.textContent = "Ketertiban menurun";
          status.className = "rounded-full bg-red-500/20 px-3 py-1 text-xs font-bold text-red-300";
        } else {
          status.textContent = "Perlu perhatian";
          status.className = "rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200";
        }
      }
      const advice = document.getElementById("tertibAdviceValue");
      if (advice) {
        advice.className = data.ratio <= 40
          ? "text-base text-emerald-600"
          : (data.ratio >= 70 ? "text-base text-[#b91c1c]" : "text-base text-amber-600");
      }
      const mark = document.getElementById("tertibScaleMark");
      if (mark) mark.style.left = Math.max(0, Math.min(100, data.ratio)) + "%";

      const strip = document.getElementById("tertibSevenStrip");
      if (strip) {
        let used = 0;
        strip.innerHTML = TERTIB_SEVEN.map((item, idx) => {
          const count = idx === TERTIB_SEVEN.length - 1
            ? Math.max(0, data.risk - used)
            : Math.round(data.risk * item.share);
          used += count;
          return "<div class=\"border-b border-r border-slate-100 px-3 py-2.5 lg:border-b-0 last:border-r-0\">"
            + "<p class=\"text-[10px] font-bold uppercase tracking-wide text-slate-500\">" + esc(item.label) + "</p>"
            + "<p class=\"mt-1 text-[13px] font-extrabold tabular-nums text-[#0b1f4a]\">" + hudNum(count) + "</p>"
            + "</div>";
        }).join("");
      }

      if (typeof SAFE_POLDA !== "undefined") {
        let rows = [];
        const isPolres = scope.polda !== "all" && typeof polresNamesFor === "function";
        if (isPolres) {
          const names = (session && roleLevel(session) === "kota" && session.kota) ? [session.kota] : polresNamesFor(scope.polda);
          const parent = tertibRatioFor(scope.polda, scope.yearFactor);
          rows = (names.length ? names : ["Semua"]).map((name) => {
            const seed = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
            const r = Math.max(18.08, Math.min(98.86, Math.round(parent * (0.84 + (seed % 28) / 100) * 100) / 100));
            return { key: name, label: displayPolresName(name), ratio: r };
          });
        } else {
          rows = SAFE_POLDA.map((row) => ({
            key: row.provinces[0],
            label: displayPoldaName(row.name),
            ratio: tertibRatioFor(row.provinces[0], scope.yearFactor)
          }));
        }
        rows.sort((a, b) => a.ratio - b.ratio);
        setText("tertibWilayahUnit", isPolres ? "Polres" : "Polda");
        setText("tertibWilayahTitle", isPolres ? "Peringkat Rasio Polres · " + place : "Peringkat Rasio Pelanggaran Polda");
        const tbody = document.getElementById("tertibWilayahBody");
        if (tbody) {
          tbody.innerHTML = rows.map((row, idx) => {
            const on = (scope.polres !== "all" && row.key === scope.polres) || (scope.polres === "all" && row.key === scope.polda);
            const tag = row.ratio <= 40
              ? "<span class=\"inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700\">Baik</span>"
              : (row.ratio >= 70
                ? "<span class=\"inline-block rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700\">Tinggi</span>"
                : "<span class=\"inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700\">Sedang</span>");
            return "<tr class=\"border-b border-slate-100 " + (on ? "bg-orange-50/80 font-semibold" : "hover:bg-slate-50") + "\">"
              + "<td class=\"px-3 py-2 font-semibold tabular-nums text-slate-400\">#" + (idx + 1) + "</td>"
              + "<td class=\"px-2 py-2 text-slate-800\">" + esc(row.label) + "</td>"
              + "<td class=\"px-2 py-2 text-right font-semibold tabular-nums text-slate-900\">" + hudDec(row.ratio, 2) + "%</td>"
              + "<td class=\"px-3 py-2 text-right\">" + tag + "</td>"
              + "</tr>";
          }).join("");
        }
      }

      const yearVals = scaleTertibSeries(TERTIB_YEAR, data.ratio);
      const quarterVals = scaleTertibSeries(TERTIB_QUARTER, data.ratio);
      const monthVals = scaleTertibSeries(TERTIB_MONTH, data.ratio);
      const labelPlugin = (id) => ({
        id,
        afterDatasetsDraw(chart) {
          const ctx = chart.ctx;
          ctx.save();
          ctx.fillStyle = "#e2e8f0";
          ctx.textAlign = "center";
          const bars = chart.getDatasetMeta(0).data;
          const cramped = bars.length > 12;
          ctx.font = cramped ? "600 9px Poppins, sans-serif" : "600 10px Poppins, sans-serif";
          bars.forEach((bar, index) => {
            if (bar.width < 10) return;
            ctx.fillText(hudDec(chart.data.datasets[0].data[index], cramped ? 1 : 2) + "%", bar.x, bar.y - 6);
          });
          ctx.restore();
        }
      });
      const quarters = [];
      const tertibMaxY = arsyCurrentMaxYear();
      for (let item = 2023; item <= tertibMaxY; item += 1) ["K1", "K2", "K3", "K4"].forEach((q) => quarters.push(q + " " + String(item).slice(2)));
      const tertibYears = [];
      for (let item = 2020; item <= tertibMaxY; item += 1) tertibYears.push(String(item));
      mountChart("tertibTahun", "chartTertibTahun", {
        type: "bar",
        data: {
          labels: tertibYears,
          datasets: [
            { type: "bar", data: yearVals, backgroundColor: tertibBarColors(yearVals), borderRadius: 5, borderSkipped: false, maxBarThickness: 48, order: 2 },
            { type: "line", data: yearVals, borderColor: "#facc15", backgroundColor: "#facc15", borderWidth: 2, pointRadius: 3.5, tension: 0.25, order: 1 }
          ]
        },
        options: amanChartOptions(),
        plugins: [labelPlugin("tertibLblTahun")]
      });
      mountChart("tertibKuartal", "chartTertibKuartal", {
        type: "bar",
        data: {
          labels: quarters,
          datasets: [{ data: quarterVals, backgroundColor: tertibBarColors(quarterVals), borderRadius: 4, borderSkipped: false, maxBarThickness: 26 }]
        },
        options: amanChartOptions(),
        plugins: [labelPlugin("tertibLblKuartal")]
      });
      mountChart("tertibBulan", "chartTertibBulan", {
        type: "bar",
        data: {
          labels: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
          datasets: [{ data: monthVals, backgroundColor: tertibBarColors(monthVals), borderRadius: 4, borderSkipped: false, maxBarThickness: 32 }]
        },
        options: amanChartOptions(),
        plugins: [labelPlugin("tertibLblBulan")]
      });
    }

    function lancarChartOptions(maxVal) {
      return {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 20, right: 4 } },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: { label: (ctx) => "VCR " + hudDec(ctx.parsed.y, 3) }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#94a3b8", maxRotation: 0, autoSkip: true, font: { size: 9 } }
          },
          y: {
            beginAtZero: true,
            suggestedMax: maxVal,
            grid: { color: "rgba(255,255,255,0.08)" },
            ticks: { color: "#94a3b8", callback: (value) => hudDec(value, 3) }
          }
        }
      };
    }

    function lancarBarColors(values, baseline) {
      const avg = baseline || 0.094;
      return values.map((v) => {
        if (v >= avg * 1.18) return "#ef4444";
        if (v >= avg * 0.98) return "#f97316";
        return "#22c55e";
      });
    }

    function scaleLancarSeries(values, vcr) {
      const mul = vcr / 0.094;
      return values.map((value) => Math.max(0.01, Math.min(1, Math.round(value * mul * 1000) / 1000)));
    }

    function paintKelancaran() {
      const scope = mapHudScope();
      const setText = (id, value) => {
        const node = document.getElementById(id);
        if (node) node.textContent = value;
      };
      const place = mapHudPlace(scope);
      const data = lancarStats(scope);
      const vcrText = hudDec(data.vcr, 3);
      setText("lancarPageScope", mapHudScopeLabel(scope));
      setText("lancarPageYear", String(scope.year));
      setText("lancarMonthYear", String(scope.year));
      setText("lancarHeroPlace", place);
      tweenHudNum("lancarHeroValue", data.vcr, 3, "", true);
      setText("lancarHeroNote", data.los.note);
      setText("lancarFlowCount", hudNum(data.flow));
      setText("lancarCapacityCount", hudNum(data.capacity));
      setText("lancarAdviceValue", vcrText + " (LOS " + data.los.code + ")");

      const status = document.getElementById("lancarHeroStatus");
      if (status) {
        status.textContent = "LOS " + data.los.code + " · " + data.los.label;
        status.className = data.los.tone === "emerald"
          ? "rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300"
          : (data.los.tone === "red"
            ? "rounded-full bg-red-500/20 px-3 py-1 text-xs font-bold text-red-300"
            : "rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200");
      }
      const advice = document.getElementById("lancarAdviceValue");
      if (advice) {
        advice.className = data.los.tone === "emerald"
          ? "text-base text-emerald-700"
          : (data.los.tone === "red" ? "text-base text-[#b91c1c]" : "text-base text-amber-600");
      }
      const mark = document.getElementById("lancarScaleMark");
      if (mark) mark.style.left = Math.max(0, Math.min(100, data.vcr * 100)) + "%";

      const strip = document.getElementById("lancarLosStrip");
      if (strip) {
        strip.innerHTML = LANCAR_LOS_BANDS.map((band) => {
          const active = band.code === data.los.code;
          const dot = band.tone === "emerald" ? "bg-emerald-500" : (band.tone === "red" ? "bg-red-500" : "bg-amber-400");
          return "<div class=\"border-b border-r border-slate-100 px-3 py-2.5 lg:border-b-0 last:border-r-0 " + (active ? "bg-sky-50/80" : "") + "\">"
            + "<p class=\"flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wide " + (active ? "text-[#0c2348]" : "text-slate-500") + "\"><span class=\"h-2 w-2 rounded-full " + dot + "\"></span>LOS " + band.code + " <span class=\"font-semibold text-slate-400\">" + band.range + "</span></p>"
            + "<p class=\"mt-1 text-[12px] font-bold " + (active ? "text-[#0c2348]" : "text-slate-700") + "\">" + esc(band.label) + (active ? " · aktif" : "") + "</p>"
            + "</div>";
        }).join("");
      }

      if (typeof SAFE_POLDA !== "undefined") {
        let rows = [];
        const isPolres = scope.polda !== "all" && typeof polresNamesFor === "function";
        if (isPolres) {
          const names = (session && roleLevel(session) === "kota" && session.kota) ? [session.kota] : polresNamesFor(scope.polda);
          const parent = lancarVcrFor(scope.polda, scope.yearFactor);
          rows = (names.length ? names : ["Semua"]).map((name) => {
            const seed = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
            const v = Math.max(0.01, Math.min(1, Math.round(parent * (0.8 + (seed % 38) / 100) * 1000) / 1000));
            return { key: name, label: displayPolresName(name), vcr: v, los: lancarLos(v) };
          });
        } else {
          rows = SAFE_POLDA.map((row) => {
            const v = lancarVcrFor(row.provinces[0], scope.yearFactor);
            return { key: row.provinces[0], label: displayPoldaName(row.name), vcr: v, los: lancarLos(v) };
          });
        }
        rows.sort((a, b) => a.vcr - b.vcr);
        setText("lancarWilayahUnit", isPolres ? "Polres" : "Polda");
        setText("lancarWilayahTitle", isPolres ? "Peringkat Tingkat Pelayanan Polres · " + place : "Peringkat Tingkat Pelayanan Polda");
        const tbody = document.getElementById("lancarWilayahBody");
        if (tbody) {
          tbody.innerHTML = rows.map((row, idx) => {
            const on = (scope.polres !== "all" && row.key === scope.polres) || (scope.polres === "all" && row.key === scope.polda);
            const cls = row.los.tone === "emerald"
              ? "bg-emerald-50 text-emerald-700"
              : (row.los.tone === "red" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700");
            return "<tr class=\"border-b border-slate-100 " + (on ? "bg-orange-50/80 font-semibold" : "hover:bg-slate-50") + "\">"
              + "<td class=\"px-3 py-2 font-semibold tabular-nums text-slate-400\">#" + (idx + 1) + "</td>"
              + "<td class=\"px-2 py-2 text-slate-800\">" + esc(row.label) + "</td>"
              + "<td class=\"px-2 py-2 text-right font-semibold tabular-nums text-slate-900\">" + hudDec(row.vcr, 3) + "</td>"
              + "<td class=\"px-3 py-2 text-right\"><span class=\"inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold " + cls + "\">LOS " + row.los.code + "</span></td>"
              + "</tr>";
          }).join("");
        }
      }

      const yearVals = scaleLancarSeries(LANCAR_YEAR, data.vcr);
      const monthVals = scaleLancarSeries(LANCAR_MONTH, data.vcr);
      const dayVals = scaleLancarSeries(LANCAR_DAY, data.vcr);
      const maxYear = Math.ceil(Math.max.apply(null, yearVals) * 1.25 * 20) / 20;
      const maxMonth = Math.ceil(Math.max.apply(null, monthVals) * 1.2 * 20) / 20;
      const maxDay = Math.ceil(Math.max.apply(null, dayVals) * 1.25 * 20) / 20;
      const vcrLabelPlugin = (id, showAll) => ({
        id,
        afterDatasetsDraw(chart) {
          const ctx = chart.ctx;
          ctx.save();
          ctx.fillStyle = "#e2e8f0";
          ctx.textAlign = "center";
          ctx.font = "600 9px Poppins, sans-serif";
          const bars = chart.getDatasetMeta(0).data;
          bars.forEach((bar, index) => {
            if (!showAll && index % 3 !== 0) return;
            if (bar.width < 8) return;
            ctx.fillText(hudDec(chart.data.datasets[0].data[index], 3), bar.x, bar.y - 6);
          });
          ctx.restore();
        }
      });
      const lancarYears = [];
      const lancarMaxY = arsyCurrentMaxYear();
      for (let item = 2021; item <= lancarMaxY; item += 1) lancarYears.push(String(item));
      mountChart("lancarTahun", "chartLancarTahun", {
        type: "bar",
        data: {
          labels: lancarYears,
          datasets: [
            { type: "bar", data: yearVals, backgroundColor: lancarBarColors(yearVals, data.vcr), borderRadius: 5, borderSkipped: false, maxBarThickness: 54, order: 2 },
            { type: "line", data: yearVals, borderColor: "#38bdf8", backgroundColor: "#38bdf8", borderWidth: 2, pointRadius: 3.5, tension: 0.2, order: 1 }
          ]
        },
        options: lancarChartOptions(maxYear),
        plugins: [vcrLabelPlugin("lancarLblTahun", true)]
      });
      mountChart("lancarBulan", "chartLancarBulan", {
        type: "bar",
        data: {
          labels: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
          datasets: [
            { type: "bar", data: monthVals, backgroundColor: lancarBarColors(monthVals, data.vcr), borderRadius: 4, borderSkipped: false, maxBarThickness: 32, order: 2 },
            { type: "line", data: monthVals, borderColor: "#38bdf8", backgroundColor: "#38bdf8", borderWidth: 2, pointRadius: 3, tension: 0.25, order: 1 }
          ]
        },
        options: lancarChartOptions(maxMonth),
        plugins: [vcrLabelPlugin("lancarLblBulan", true)]
      });
      const days = [];
      for (let d = 1; d <= 31; d += 1) days.push(String(d));
      mountChart("lancarHarian", "chartLancarHarian", {
        type: "bar",
        data: {
          labels: days,
          datasets: [
            { type: "bar", data: dayVals, backgroundColor: lancarBarColors(dayVals, data.vcr), borderRadius: 3, borderSkipped: false, maxBarThickness: 16, order: 2 },
            { type: "line", data: dayVals, borderColor: "#38bdf8", backgroundColor: "#38bdf8", borderWidth: 1.8, pointRadius: 0, tension: 0.3, order: 1 }
          ]
        },
        options: lancarChartOptions(maxDay),
        plugins: [vcrLabelPlugin("lancarLblHarian", false)]
      });
    }

    const IRSMM_INSIGHTS = [
      {
        id: "irsmm-1",
        cat: "kampanye",
        catLabel: "Kampanye Musiman",
        chip: "Kampanye Musiman",
        badgeLabel: "Operasi",
        badgeTone: "kampanye",
        date: "09 Des 2026",
        photo: "/img/stock/242293df78b4.jpg",
        isVideo: false,
        icon: "fa-traffic-light",
        format: "Agenda Nasional",
        fmtIcon: "fa-shield-halved",
        tag: "Operasi Zebra & Patuh",
        title: "Operasi Zebra 2026, Korlantas Tingkatkan Disiplin Berlalu Lintas",
        summary: "Korlantas Polri kembali menggelar Operasi Zebra 2026 secara nasional untuk menekan angka pelanggaran dan fatalitas melalui ETLE, disiplin helm SNI, sabuk pengaman, serta penindakan Zero ODOL.",
        ref: "IRSMM · Sorotan Operasi Zebra & Patuh",
        en: {
          catLabel: "Seasonal Campaigns",
          chip: "Seasonal Campaigns",
          badgeLabel: "Operations",
          date: "09 Dec 2026",
          format: "National Operation",
          tag: "Operation Zebra & Patuh",
          title: "Operation Zebra 2026: National Traffic Corps Intensifies Road Compliance Enforcement",
          summary: "Korlantas Polri launches Operation Zebra 2026 nationwide to curb high-risk violations and fatalities through ETLE automated enforcement, certified helmet and seatbelt compliance, and Zero ODOL inspections.",
          ref: "IRSMM · National Traffic Operations Spotlight"
        }
      },
      {
        id: "irsmm-2",
        cat: "edukasi",
        catLabel: "Edukasi Visual",
        chip: "Edukasi Visual",
        badgeLabel: "Edukasi",
        badgeTone: "edukasi",
        date: "08 Des 2026",
        photo: "/img/stock/5f1a789f03ab.jpg",
        isVideo: true,
        icon: "fa-clapperboard",
        format: "Reels · Safety Riding",
        fmtIcon: "fa-clapperboard",
        tag: "Blind Spot & Prioritas",
        title: "Waspada Blind Spot! Kenali Area Tidak Terlihat di Sekitar Kendaraan",
        summary: "Materi infografis dan video singkat (reels) untuk pengendara motor, mobil, angkutan barang/ODOL, dan pejalan kaki: hindari titik buta kendaraan besar, taati prioritas simpang, dan patuhi kelengkapan berkendara.",
        ref: "IRSMM Insight · Edukasi Visual & Aturan Lalu Lintas",
        en: {
          catLabel: "Visual Guides",
          chip: "Visual Guides",
          badgeLabel: "Education",
          date: "08 Dec 2026",
          format: "Reels · Safe Riding",
          tag: "Blind Spots & Right-of-Way",
          title: "Mind the Blind Spot: Navigating No-Visibility Zones Around Heavy Vehicles",
          summary: "Visual guides and short reels tailored for motorcyclists, motorists, commercial freight operators, and pedestrians—highlighting heavy-vehicle blind spots, intersection right-of-way, and mandatory safety gear.",
          ref: "IRSMM Insight · Visual Road Safety Education"
        }
      },
      {
        id: "irsmm-3",
        cat: "edukasi",
        catLabel: "Edukasi Visual",
        chip: "Edukasi Visual",
        badgeLabel: "Info Lalu Lintas",
        badgeTone: "info",
        date: "08 Des 2026",
        photo: "/img/stock/ca38b728f438.jpg",
        isVideo: false,
        icon: "fa-triangle-exclamation",
        format: "Peta Black Spot",
        fmtIcon: "fa-map-location-dot",
        tag: "Titik Rawan Laka",
        title: "Update Kondisi & Titik Rawan (Black Spot) Nasional: Tips Kewaspadaan Dini",
        summary: "Kenali koridor dan simpang rawan kecelakaan (Black Spot) berbasis pemetaan IRSMS sebelum berangkat. Kurangi kecepatan di segmen padat, jaga jarak aman, dan pastikan kondisi pengemudi serta kendaraan prima.",
        ref: "IRSMM · Peta Informasi Black Spot IRSMS",
        en: {
          catLabel: "Visual Guides",
          chip: "Visual Guides",
          badgeLabel: "Traffic Advisory",
          date: "08 Dec 2026",
          format: "Black Spot Map",
          tag: "High-Risk Corridors",
          title: "National Traffic & Black Spot Advisory: Pre-Trip Hazard Awareness",
          summary: "Review IRSMS-mapped crash-prone corridors and intersections before traveling. Moderate speed through dense segments, maintain safe following distances, and ensure vehicle readiness.",
          ref: "IRSMM · IRSMS Black Spot Intelligence"
        }
      },
      {
        id: "irsmm-4",
        cat: "zero",
        catLabel: "Zero Accident",
        chip: "Zero Accident",
        badgeLabel: "Zero Accident",
        badgeTone: "zero",
        date: "07 Des 2026",
        photo: "/img/stock/6f0a34c6712e.jpg",
        isZeroGraphic: true,
        isVideo: false,
        icon: "fa-shield-heart",
        format: "Visi Utama",
        fmtIcon: "fa-bullseye",
        tag: "Ajakan Keselamatan",
        title: "Bersama Wujudkan Zero Accident, Utamakan Keselamatan di Jalan",
        summary: "Mewujudkan keselamatan berlalu lintas melalui edukasi dan informasi berbasis data IRSMS Korlantas Polri. Mari bangun budaya berkendara yang aman, tertib, dan saling menghormati menuju Zero Accident.",
        ref: "IRSMM Korlantas Polri · Identitas & Ajakan Keselamatan",
        en: {
          catLabel: "Zero Accident",
          chip: "Zero Accident",
          badgeLabel: "Zero Accident",
          date: "07 Dec 2026",
          format: "Core Vision",
          tag: "Safety Pledge",
          title: "Advancing Toward Zero Accident: Putting Road Safety First Nationwide",
          summary: "Building safer roads through data-driven education and public intelligence powered by IRSMS Korlantas Polri. Together, we cultivate a disciplined and courteous driving culture toward Zero Accident.",
          ref: "IRSMM Korlantas Polri · Road Safety Vision"
        }
      },
      {
        id: "irsmm-5",
        cat: "kampanye",
        catLabel: "Kampanye Musiman",
        chip: "Kampanye Musiman",
        badgeLabel: "Operasi Lilin",
        badgeTone: "kampanye",
        date: "07 Des 2026",
        photo: "/img/stock/96f08048776f.jpg",
        isVideo: false,
        icon: "fa-bullhorn",
        format: "Live Update Operasi",
        fmtIcon: "fa-tower-broadcast",
        tag: "Operasi Ketupat & Lilin",
        title: "Pantauan Arus Operasi Ketupat & Operasi Lilin (Nataru): Jadwal One Way & Posko",
        summary: "Dapatkan pembaruan dinamis agenda nasional Operasi Ketupat dan Operasi Lilin langsung dari Korlantas Polri, termasuk jadwal rekayasa lalu lintas one way, contraflow, dan titik posko istirahat aman.",
        ref: "IRSMM · Kampanye Musiman & Live Update Operasi",
        en: {
          catLabel: "Seasonal Campaigns",
          chip: "Seasonal Campaigns",
          badgeLabel: "Op. Lilin",
          date: "07 Dec 2026",
          format: "Live Operation Feed",
          tag: "Ketupat & Year-End Ops",
          title: "Operation Ketupat & Lilin Live Traffic Brief: One-Way Schemes & Rest Posts",
          summary: "Follow real-time operational updates during national holiday travel surges—including one-way schedules, contraflow corridors, and designated emergency rest posts coordinated by Korlantas Polri.",
          ref: "IRSMM · Seasonal Operations Live Feed"
        }
      },
      {
        id: "irsmm-6",
        cat: "edukasi",
        catLabel: "Edukasi Visual",
        chip: "Edukasi Visual",
        badgeLabel: "Infografis IRSMS",
        badgeTone: "edukasi",
        date: "06 Des 2026",
        photo: "/img/stock/cb9ee2741b7a.jpg",
        isVideo: false,
        icon: "fa-chart-pie",
        format: "Infografis Data IRSMS",
        fmtIcon: "fa-chart-column",
        tag: "Statistik Keselamatan",
        title: "Infografis Data IRSMS: Tren Kecelakaan, Faktor Dominan & Usia Rentan",
        summary: "Data sistem IRSMS Korlantas Polri dirangkum menjadi infografis visual ringkas agar masyarakat mudah memahami pola kecelakaan, faktor human error yang dominan, serta perlindungan kelompok usia produktif.",
        ref: "IRSMM · Infografis Data Keselamatan Jalan (IRSMS)",
        en: {
          catLabel: "Visual Guides",
          chip: "Visual Guides",
          badgeLabel: "IRSMS Data",
          date: "06 Dec 2026",
          format: "IRSMS Infographic",
          tag: "Safety Analytics",
          title: "IRSMS Safety Insights: Crash Trends, Key Risk Factors & Vulnerable Age Groups",
          summary: "Complex IRSMS datasets distilled into clear visual briefs highlighting national crash trends, primary human-factor causes, and targeted protection for high-exposure age groups.",
          ref: "IRSMM · Data-Driven Road Safety Infographics"
        }
      },
      {
        id: "irsmm-7",
        cat: "zero",
        catLabel: "Zero Accident",
        chip: "Zero Accident",
        badgeLabel: "IRSMS Mobile",
        badgeTone: "zero",
        date: "05 Des 2026",
        photo: "/img/stock/d82d11e8105e.jpg",
        isVideo: false,
        icon: "fa-mobile-screen-button",
        format: "Akses Cepat",
        fmtIcon: "fa-bolt",
        tag: "IRSMS Mobile Presisi",
        title: "Akses Cepat Pelaporan & Informasi Kecelakaan via IRSMS Mobile Presisi",
        summary: "Manfaatkan tombol pintas menuju konten edukasi terbaru, panduan aturan berkendara, serta layanan pelaporan dan informasi terintegrasi pada aplikasi IRSMS Mobile Presisi untuk penanganan cepat.",
        ref: "IRSMM · Quick Action IRSMS Mobile Presisi",
        en: {
          catLabel: "Zero Accident",
          chip: "Zero Accident",
          badgeLabel: "IRSMS Mobile",
          date: "05 Dec 2026",
          format: "Quick Action",
          tag: "IRSMS Mobile Presisi",
          title: "Rapid Incident Reporting & Road Safety Guidance via IRSMS Mobile Presisi",
          summary: "Access real-time safety advisories, regulatory guides, and integrated crash reporting directly through the IRSMS Mobile Presisi platform for faster emergency response.",
          ref: "IRSMM · IRSMS Mobile Presisi Quick Access"
        }
      },
      {
        id: "irsmm-8",
        cat: "kampanye",
        catLabel: "Kampanye Musiman",
        chip: "Kampanye Musiman",
        badgeLabel: "Media Sosial",
        badgeTone: "info",
        date: "04 Des 2026",
        photo: "/img/stock/45465fddea18.jpg",
        isVideo: true,
        icon: "fa-share-nodes",
        format: "Instagram & YouTube",
        fmtIcon: "fa-hashtag",
        tag: "Media Sosial IRSMM",
        title: "Kanal Resmi Instagram & YouTube IRSMM: Ikuti & Repost Kampanye Keselamatan",
        summary: "Terhubung langsung dengan kanal Instagram dan YouTube IRSMM Korlantas Polri untuk menonton reels edukasi terbaru, berinteraksi dalam diskusi keselamatan, serta ikut menyebarkan kampanye tertib lalu lintas.",
        ref: "IRSMM · Integrasi Media Sosial Korlantas Polri",
        en: {
          catLabel: "Seasonal Campaigns",
          chip: "Seasonal Campaigns",
          badgeLabel: "Social Feed",
          date: "04 Dec 2026",
          format: "Instagram & YouTube",
          tag: "Official IRSMM Channels",
          title: "Official IRSMM Instagram & YouTube: Engage & Amplify Road Safety Campaigns",
          summary: "Connect with official Korlantas Polri IRSMM channels for daily safety reels, live discussions, and shareable public awareness campaigns.",
          ref: "IRSMM · Official Social Media Integration"
        }
      },
      {
        id: "irsmm-9",
        cat: "zero",
        catLabel: "Zero Accident",
        chip: "Zero Accident",
        badgeLabel: "Keselamatan",
        badgeTone: "zero",
        date: "03 Des 2026",
        photo: "/img/stock/a0c58c277311.jpg",
        isVideo: false,
        icon: "fa-heart-pulse",
        format: "Panduan Berkendara",
        fmtIcon: "fa-book-open",
        tag: "Budaya Selamat",
        title: "Komitmen Zero Accident: Cek Kendaraan & Istirahat Setiap 2–3 Jam Perjalanan",
        summary: "Kelelahan (microsleep) dan kelalaian persiapan kendaraan menjadi pemicu utama fatalitas di jalan tol maupun arteri. Pastikan istirahat cukup, periksa rem, ban, lampu, dan utamakan selamat sampai tujuan.",
        ref: "IRSMM · Panduan Keselamatan Menuju Zero Accident",
        en: {
          catLabel: "Zero Accident",
          chip: "Zero Accident",
          badgeLabel: "Road Safety",
          date: "03 Dec 2026",
          format: "Driver Guide",
          tag: "Safety Culture",
          title: "Zero Accident Commitment: Pre-Drive Checks & Mandatory Rest Every 2–3 Hours",
          summary: "Driver fatigue (microsleep) and skipped vehicle inspections remain leading contributors to highway fatalities. Take scheduled breaks, inspect brakes, tires, and lighting, and prioritize arriving safely.",
          ref: "IRSMM · Safe Driving Guidelines"
        }
      }
    ];

    const ARSY_NEWS_FALLBACK_IMG = "/img/brand/arsy-news-fallback.svg";
    let irsmmCat = "all";
    let irsmmPaused = false;
    let nfCat = "all";
    let nfHeroIdx = 0;
    let nfExpanded = false;
    let irsmmActivePopId = null;
    let nfKinerja = null;
    let newsFeedItems = IRSMM_INSIGHTS.slice();
    let newsFeedTabs = [
      { key: "all", label: "Terbaru", labelEn: "Latest", tickerLabel: "Semua", tickerLabelEn: "All", count: IRSMM_INSIGHTS.length, tone: "info" },
      { key: "zero", label: "Zero Accident", tickerLabel: "Zero Accident", count: IRSMM_INSIGHTS.filter((r) => r.cat === "zero").length, tone: "zero" },
      { key: "edukasi", label: "Edukasi Visual", tickerLabel: "Edukasi Visual", count: IRSMM_INSIGHTS.filter((r) => r.cat === "edukasi").length, tone: "edukasi" },
      { key: "kampanye", label: "Kampanye", tickerLabel: "Kampanye Musiman", count: IRSMM_INSIGHTS.filter((r) => r.cat === "kampanye").length, tone: "kampanye" }
    ];
    let lseRefreshTimer = null;
    let lseClusterReady = false;
    let lseActiveNewsId = "";
    let tickerCatsExpanded = false;

    function faIconClass(icon) {
      const raw = String(icon || "fa-newspaper").trim();
      if (/^fa-(solid|regular|brands)\s+/i.test(raw)) return raw;
      return "fa-solid " + raw;
    }

    function normGeoKey(value) {
      return String(value || "")
        .toLowerCase()
        .replace(/^(polda|polres|polresta|polrestabes|kota|kabupaten|kab\.?)\s+/i, "")
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
    }

    function getLseMapFilterScope() {
      const yearRaw = Number((document.getElementById("mapYear") || {}).value || 0);
      const monthRaw = (document.getElementById("mapMonth") || {}).value || "all";
      const poldaRaw = (document.getElementById("mapPolda") || {}).value || "all";
      const polresRaw = (document.getElementById("mapPolres") || {}).value || "all";
      return {
        year: Number.isFinite(yearRaw) && yearRaw > 0 ? yearRaw : 0,
        month: monthRaw !== "all" ? Number(monthRaw) || 0 : 0,
        polda: poldaRaw && poldaRaw !== "all" ? poldaRaw : "all",
        polres: polresRaw && polresRaw !== "all" ? polresRaw : "all"
      };
    }

    function newsMatchesMapFilter(item, scope) {
      if (!item) return false;
      if (scope.year && item.year && Number(item.year) !== scope.year) return false;
      if (scope.month && item.month && Number(item.month) !== scope.month) return false;
      if (scope.polda !== "all") {
        if (!item.polda || normGeoKey(item.polda) !== normGeoKey(scope.polda)) return false;
      }
      if (scope.polres !== "all") {
        if (!item.polres || normGeoKey(item.polres) !== normGeoKey(scope.polres)) return false;
      }
      return true;
    }

    function getScopedNewsItems(catKey, ignoreKeyword) {
      const scope = getLseMapFilterScope();
      const base = newsFeedItems.filter((item) => newsMatchesMapFilter(item, scope));
      if (ignoreKeyword || !catKey || catKey === "all") return base;
      return base.filter((item) => newsMatchesCat(item, catKey));
    }

    function newsMatchesCat(item, catKey) {
      if (!catKey || catKey === "all") return true;
      if (!item) return false;
      if (item.cat === catKey) return true;
      return Array.isArray(item.cats) && item.cats.includes(catKey);
    }

    function initLseNewsClusterLayer() {
      if (!map || !mapStyleLoaded) return;
      if (map.getSource("lse-news-source")) {
        lseClusterReady = true;
        updateLseNewsMapCluster();
        return;
      }
      map.addSource("lse-news-source", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
        cluster: true,
        clusterMaxZoom: 12,
        clusterRadius: 44
      });

      map.addLayer({
        id: "lse-news-cluster-halo",
        type: "circle",
        source: "lse-news-source",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": "rgba(249, 115, 22, 0.28)",
          "circle-radius": ["step", ["get", "point_count"], 21, 5, 26, 20, 32],
          "circle-blur": 0.4
        }
      });

      map.addLayer({
        id: "lse-news-clusters",
        type: "circle",
        source: "lse-news-source",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": ["step", ["get", "point_count"], "#f97316", 10, "#ea580c", 30, "#dc2626"],
          "circle-radius": ["step", ["get", "point_count"], 14, 5, 18, 20, 22],
          "circle-stroke-width": 2.2,
          "circle-stroke-color": "#ffffff"
        }
      });

      map.addLayer({
        id: "lse-news-cluster-count",
        type: "symbol",
        source: "lse-news-source",
        filter: ["has", "point_count"],
        layout: {
          "text-field": ["get", "point_count_abbreviated"],
          "text-font": ["Open Sans Bold", "Arial Unicode MS Bold"],
          "text-size": 11.5
        },
        paint: {
          "text-color": "#ffffff"
        }
      });

      map.addLayer({
        id: "lse-news-point-ring",
        type: "circle",
        source: "lse-news-source",
        filter: ["all", ["!", ["has", "point_count"]], ["==", ["get", "id"], ""]],
        paint: {
          "circle-color": "rgba(56, 189, 248, 0.25)",
          "circle-radius": 18,
          "circle-stroke-width": 2.5,
          "circle-stroke-color": "#38bdf8"
        }
      });

      map.addLayer({
        id: "lse-news-points",
        type: "circle",
        source: "lse-news-source",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": "#fb923c",
          "circle-radius": 7.5,
          "circle-stroke-width": 2.2,
          "circle-stroke-color": "#ffffff"
        }
      });

      map.on("click", "lse-news-clusters", (e) => {
        const features = map.queryRenderedFeatures(e.point, { layers: ["lse-news-clusters"] });
        if (!features || !features.length) return;
        const clusterId = features[0].properties.cluster_id;
        const coords = features[0].geometry.coordinates;
        const src = map.getSource("lse-news-source");
        if (!src || typeof src.getClusterExpansionZoom !== "function") return;
        const onZoom = (err, zoom) => {
          if (err) return;
          map.easeTo({
            center: coords,
            zoom: Math.min((Number(zoom) || 8) + 0.8, 14),
            duration: 650
          });
        };
        try {
          const maybePromise = src.getClusterExpansionZoom(clusterId, onZoom);
          if (maybePromise && typeof maybePromise.then === "function") {
            maybePromise.then((zoom) => onZoom(null, zoom)).catch(() => {});
          }
        } catch (_) {
          /* ignore */
        }
      });

      map.on("click", "lse-news-points", (e) => {
        const feat = e.features && e.features[0];
        const id = feat && feat.properties && feat.properties.id;
        if (id) {
          if (e.originalEvent) e.originalEvent.stopPropagation();
          openIrsmmPopover(String(id));
        }
      });

      ["lse-news-clusters", "lse-news-points"].forEach((layerId) => {
        map.on("mouseenter", layerId, () => {
          map.getCanvas().style.cursor = "pointer";
        });
        map.on("mouseleave", layerId, () => {
          map.getCanvas().style.cursor = "";
        });
      });

      lseClusterReady = true;
      updateLseNewsMapCluster();
    }

    function updateLseNewsMapCluster() {
      if (!map || !mapStyleLoaded) return;
      if (!lseClusterReady || !map.getSource("lse-news-source")) {
        initLseNewsClusterLayer();
        return;
      }
      // Keep default map clean: ONLY display a news pin when the user clicks a news item from the Berita card/ticker
      const features = [];
      if (lseActiveNewsId) {
        const activeItem = newsFeedItems.find((row) => String(row && row.id) === String(lseActiveNewsId));
        if (activeItem && Number.isFinite(Number(activeItem.lat)) && Number.isFinite(Number(activeItem.lng))) {
          features.push({
            type: "Feature",
            geometry: {
              type: "Point",
              coordinates: [Number(activeItem.lng), Number(activeItem.lat)]
            },
            properties: {
              id: String(activeItem.id),
              title: String(activeItem.title || ""),
              cat: String(activeItem.cat || ""),
              polda: String(activeItem.polda || ""),
              polres: String(activeItem.polres || ""),
              location: String(activeItem.locationLabel || "")
            }
          });
        }
      }
      const src = map.getSource("lse-news-source");
      if (src && typeof src.setData === "function") {
        src.setData({ type: "FeatureCollection", features });
      }
      if (map.getLayer("lse-news-point-ring")) {
        map.setFilter("lse-news-point-ring", ["all", ["!", ["has", "point_count"]], ["==", ["get", "id"], lseActiveNewsId || ""]]);
      }
    }

    function focusMapOnNewsItem(item) {
      if (!item) return;
      lseActiveNewsId = String(item.id || "");
      updateLseNewsMapCluster();
      const lat = Number(item.lat);
      const lng = Number(item.lng);
      if (map && Number.isFinite(lat) && Number.isFinite(lng)) {
        const targetZoom = item.polres ? 11.4 : 8.2;
        map.flyTo({
          center: [lng, lat],
          zoom: Math.max(map.getZoom(), targetZoom),
          duration: 950,
          essential: true
        });
      }
    }

    async function openLseViaSso() {
      const btn = document.getElementById("nfToggleAll");
      const isEn = typeof window.arsyIsEn === "function" && window.arsyIsEn();
      if (btn && btn.dataset.ssoLoading === "1") return;
      if (btn) {
        btn.dataset.ssoLoading = "1";
        btn.innerHTML = (isEn ? "Opening LSE..." : "Membuka LSE...") + " <i class=\"fa-solid fa-spinner fa-spin\"></i>";
      }
      const popup = window.open("about:blank", "_blank");
      try {
        const headers = { "Content-Type": "application/json" };
        if (typeof sessionToken === "string" && sessionToken) {
          headers.Authorization = "Bearer " + sessionToken;
        }
        const res = await fetch("/api/lse/sso", {
          method: "POST",
          credentials: "same-origin",
          headers,
          body: JSON.stringify({ return_url: window.location.origin })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok || !data.handoff_url) {
          if (popup && !popup.closed) popup.close();
          window.alert(data.error || (isEn ? "Failed to open LSE via SSO." : "Gagal membuka LSE melalui SSO."));
          return;
        }
        if (popup && !popup.closed) {
          popup.location.href = data.handoff_url;
        } else {
          window.location.href = data.handoff_url;
        }
      } catch (err) {
        if (popup && !popup.closed) popup.close();
        window.alert(isEn ? "Unable to reach LSE SSO service." : "Tidak dapat terhubung ke layanan SSO LSE.");
      } finally {
        if (btn) {
          delete btn.dataset.ssoLoading;
          btn.innerHTML = (isEn ? "View All" : "Lihat Semua") + " <i class=\"fa-solid fa-arrow-right\"></i>";
        }
      }
    }

    function syncLseNewsToFilter() {
      nfHeroIdx = 0;
      renderNewsKeywordTabs();
      renderNewsFeedPanel();
      renderIrsmmTicker();
      updateLseNewsMapCluster();
    }
    window.syncLseNewsToFilter = syncLseNewsToFilter;

    function renderNewsKeywordTabs() {
      const isEn = typeof window.arsyIsEn === "function" && window.arsyIsEn();
      const scopedAll = getScopedNewsItems("all", true);
      const nfTabsEl = document.getElementById("nfTabs");
      if (nfTabsEl) {
        nfTabsEl.innerHTML = newsFeedTabs.map((tab) => {
          const on = nfCat === tab.key;
          const label = isEn && tab.labelEn ? tab.labelEn : tab.label;
          const count = tab.key === "all"
            ? scopedAll.length
            : scopedAll.filter((row) => newsMatchesCat(row, tab.key)).length;
          const countHtml = tab.key !== "all"
            ? "<span class=\"nf-tab-count\">" + esc(String(count)) + "</span>"
            : "";
          return "<button type=\"button\" data-nf-cat=\"" + esc(tab.key) + "\" class=\"" + (on ? "is-on" : "") + "\" role=\"tab\" aria-selected=\"" + (on ? "true" : "false") + "\">"
            + esc(label) + countHtml
            + "</button>";
        }).join("");
      }
      const tickerCatsEl = document.getElementById("irsmmTickerCats");
      const tickerWrapEl = tickerCatsEl ? tickerCatsEl.closest(".irsmm-ticker-cats-wrap") : null;
      if (tickerWrapEl) {
        tickerWrapEl.classList.toggle("is-expanded", tickerCatsExpanded);
      }
      if (tickerCatsEl) {
        let tabsToShow = newsFeedTabs;
        if (!tickerCatsExpanded) {
          const allTab = newsFeedTabs.find((t) => t.key === "all") || newsFeedTabs[0];
          const newestItem = scopedAll[0] || newsFeedItems[0];
          const newestKey = newestItem && newestItem.cat;
          const activeOrLatestKey = irsmmCat !== "all" ? irsmmCat : newestKey;
          const singleKwTab = newsFeedTabs.find((t) => t.key !== "all" && t.key === activeOrLatestKey)
            || newsFeedTabs.find((t) => t.key !== "all");
          tabsToShow = [allTab, singleKwTab].filter(Boolean);
        }
        tickerCatsEl.innerHTML = tabsToShow.map((tab) => {
          const on = irsmmCat === tab.key;
          const label = isEn && tab.tickerLabelEn ? tab.tickerLabelEn : (tab.tickerLabel || tab.label);
          return "<button type=\"button\" data-irsmm-cat=\"" + esc(tab.key) + "\" class=\"" + (on ? "is-on" : "") + "\">"
            + esc(label)
            + "</button>";
        }).join("");
        updateTickerCatsNavState();
      }
    }

    function updateTickerCatsNavState() {
      const catsEl = document.getElementById("irsmmTickerCats");
      const prevBtn = document.getElementById("irsmmCatsPrev");
      const nextBtn = document.getElementById("irsmmCatsNext");
      if (!catsEl) return;
      const maxScroll = Math.max(0, catsEl.scrollWidth - catsEl.clientWidth);
      if (prevBtn) prevBtn.classList.toggle("is-edge", catsEl.scrollLeft <= 2);
      if (nextBtn) nextBtn.classList.toggle("is-edge", catsEl.scrollLeft >= maxScroll - 2);
    }

    function selectNewsKeywordTab(catKey, opts) {
      const nextCat = catKey || "all";
      const fromFooter = Boolean(opts && opts.fromFooter);
      nfCat = nextCat;
      irsmmCat = nextCat;
      nfHeroIdx = 0;

      if (fromFooter && nfKinerja) {
        nfKinerja = null;
      }

      const newsPanel = document.getElementById("newsFeedPanel");
      if (newsPanel) {
        let activeNfBtn = null;
        newsPanel.querySelectorAll("[data-nf-cat]").forEach((b) => {
          const on = b.getAttribute("data-nf-cat") === nextCat;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
          if (on) activeNfBtn = b;
        });
        if (activeNfBtn && typeof activeNfBtn.scrollIntoView === "function") {
          activeNfBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        }
      }

      const ticker = document.getElementById("irsmmTicker");
      if (ticker) {
        let activeTickBtn = null;
        ticker.querySelectorAll("[data-irsmm-cat]").forEach((b) => {
          const on = b.getAttribute("data-irsmm-cat") === nextCat;
          b.classList.toggle("is-on", on);
          if (on) activeTickBtn = b;
        });
        if (activeTickBtn && typeof activeTickBtn.scrollIntoView === "function") {
          activeTickBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        }
      }

      renderNewsFeedPanel();
      renderIrsmmTicker();
      updateLseNewsMapCluster();

      if (fromFooter && newsPanel && !newsPanel.classList.contains("is-open")) {
        setNewsFeedOpen(true, true);
      }
    }

    async function loadLseNewsFeed(forceRefresh) {
      try {
        const res = await fetch("/api/lse/berita" + (forceRefresh ? "?refresh=1" : ""), { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!data || !data.ok || !Array.isArray(data.items) || !data.items.length) return;
        newsFeedItems = data.items;
        if (Array.isArray(data.tabs) && data.tabs.length) {
          newsFeedTabs = data.tabs;
        }
        const validKeys = new Set(newsFeedTabs.map((t) => t.key));
        if (!validKeys.has(nfCat)) nfCat = "all";
        if (!validKeys.has(irsmmCat)) irsmmCat = "all";
        renderNewsKeywordTabs();
        renderNewsFeedPanel();
        renderIrsmmTicker();
        updateLseNewsMapCluster();
      } catch (error) {
        /* keep existing seed or previously loaded feed */
      }
    }

    const KINERJA_COPY = {
      aman: {
        about: "Risiko kecelakaan di wilayah ini. Angka lebih rendah berarti kondisi lebih aman.",
        aboutEn: "Crash-risk score for this area. A lower figure means a safer condition."
      },
      tertib: {
        about: "Rasio pelanggaran berisiko (HRVR). Angka lebih rendah berarti lalu lintas lebih tertib.",
        aboutEn: "High-risk violation ratio (HRVR). A lower figure means more orderly traffic."
      },
      selamat: {
        about: "Fatalitas kecelakaan (CFR). Angka lebih rendah berarti korban fatal lebih terkendali.",
        aboutEn: "Crash fatality ratio (CFR). A lower figure means fatalities are better contained."
      },
      lancar: {
        about: "Rasio arus jalan (VCR). Angka lebih rendah berarti pelayanan jalan lebih lancar.",
        aboutEn: "Road volume-capacity ratio (VCR). A lower figure means smoother traffic flow."
      }
    };

    function openMapKinerjaPanel(target) {
      if (!target || !target.polda) return;
      nfKinerja = {
        polda: target.polda,
        polres: target.polres || "",
        pillar: MAP_PILLAR_META[hudRankPillar] ? hudRankPillar : "aman"
      };
      if (target.polda && typeof isPolresSplitActive === "function" && isPolresSplitActive()) {
        if (typeof setNewsFeedOpen === "function") setNewsFeedOpen(false, true, true);
        if (typeof syncPolresSplitMode === "function") syncPolresSplitMode();
        return;
      }
      renderNewsFeedPanel();
      if (typeof setNewsFeedOpen === "function") setNewsFeedOpen(true, true);
    }

    function syncKinerjaPanelToFilter(sourceId) {
      const polda = (document.getElementById("mapPolda") || {}).value || "all";
      const polres = (document.getElementById("mapPolres") || {}).value || "all";
      if (sourceId === "mapYear" || sourceId === "mapMonth") {
        if (typeof syncPolresSplitMode === "function") syncPolresSplitMode();
        if (nfKinerja) renderNewsFeedPanel();
        return;
      }
      if (sourceId !== "mapPolda" && sourceId !== "mapPolres") return;
      if (polda === "all") {
        if (typeof syncPolresSplitMode === "function") syncPolresSplitMode();
        if (!nfKinerja) return;
        nfKinerja = null;
        renderNewsFeedPanel();
        return;
      }
      if (polda !== "all" && typeof handlePolresSelectionSplitReset === "function") {
        handlePolresSelectionSplitReset(polda, polres);
      }
      openMapKinerjaPanel({ polda, polres: polres !== "all" ? polres : "" });
      if (typeof syncPolresSplitMode === "function") syncPolresSplitMode();
    }
    function refreshKinerjaPanelForPillar() {
      const polda = (document.getElementById("mapPolda") || {}).value || "all";
      const polres = (document.getElementById("mapPolres") || {}).value || "all";
      if (polda === "all") return;
      openMapKinerjaPanel({ polda, polres: polres !== "all" ? polres : "" });
    }

    window.syncKinerjaPanelToFilter = syncKinerjaPanelToFilter;
    window.refreshKinerjaPanelForPillar = refreshKinerjaPanelForPillar;

    let nfRankQuery = "";

    function syncRankHover() {
      const key = hoveredMapPolres || "";
      document.querySelectorAll("[data-rank-polres]").forEach((row) => {
        row.classList.toggle("is-hot", key && key.endsWith("::" + row.getAttribute("data-rank-polres")));
      });
    }

    function paintPolresRank() {
      const host = document.getElementById("nfKinerja");
      const panel = document.getElementById("newsFeedPanel");
      if (!host || !nfKinerja || nfKinerja.polres) return;
      if (panel) {
        panel.classList.add("is-kinerja");
        panel.classList.add("is-rank");
      }
      const isEn = typeof window.arsyIsEn === "function" && window.arsyIsEn();
      const titleEl = panel ? panel.querySelector(".nf-head-title h3") : null;
      const iconEl = panel ? panel.querySelector(".nf-head-title i") : null;
      if (titleEl) titleEl.textContent = isEn ? "Polres Ranking" : "Peringkat Polres";
      if (iconEl) iconEl.className = "fa-solid fa-ranking-star";
      const allBtn = document.getElementById("nfToggleAll");
      if (allBtn) {
        allBtn.classList.remove("is-expanded");
        allBtn.title = isEn ? "Back to news" : "Kembali ke Berita";
        allBtn.innerHTML = (isEn ? "News" : "Berita") + " <i class=\"fa-solid fa-arrow-left\"></i>";
      }
      const scope = mapHudScope();
      const pillar = MAP_PILLAR_META[nfKinerja.pillar] ? nfKinerja.pillar : "aman";
      const meta = MAP_PILLAR_META[pillar];
      const geo = buildPolresVoronoiGeo();
      const rows = (geo && geo.features ? geo.features : [])
        .filter((feature) => feature.properties && feature.properties.polda === nfKinerja.polda)
        .map((feature, index) => {
          const ev = polresPillarEval(pillar, nfKinerja.polda, feature.properties.polres, scope.yearFactor);
          return { name: feature.properties.polres, ev, index };
        })
        .sort((a, b) => (b.ev.value || 0) - (a.ev.value || 0));
      const query = nfRankQuery.trim().toLowerCase();
      const shown = rows.filter((row) => !query || row.name.toLowerCase().indexOf(query) >= 0);
      const monthSel = document.getElementById("mapMonth");
      const monthText = monthSel && monthSel.selectedOptions[0] ? monthSel.selectedOptions[0].textContent : (isEn ? "All months" : "Semua bulan");
      const worst = rows[0];
      const best = rows.length ? rows[rows.length - 1] : null;
      const peak = rows.reduce((max, row) => Math.max(max, Number(row.ev.value) || 0), 0) || 1;
      const pair = worst && best
        ? "<div class=\"nf-rank-pair\">"
          + "<div><small>" + (isEn ? "Highest" : "Terburuk") + "</small><strong>" + esc(worst.name) + "</strong><em style=\"color:" + worst.ev.fill + "\">" + esc(worst.ev.valText) + "</em></div>"
          + "<div><small>" + (isEn ? "Lowest" : "Terbaik") + "</small><strong>" + esc(best.name) + "</strong><em style=\"color:" + best.ev.fill + "\">" + esc(best.ev.valText) + "</em></div>"
          + "</div>"
        : "";
      const list = shown.length
        ? "<ol class=\"nf-rank-list\">"
          + shown.map((row) => {
            const rank = rows.findIndex((item) => item.name === row.name) + 1;
            const hot = hoveredMapPolres === nfKinerja.polda + "::" + row.name ? " is-hot" : "";
            const medal = rank <= 3 ? " is-top-" + rank : "";
            const pct = Math.max(6, Math.min(100, ((Number(row.ev.value) || 0) / peak) * 100));
            return "<li><button type=\"button\" class=\"nf-rank-row" + hot + medal + "\" data-rank-polres=\"" + esc(row.name) + "\" style=\"--rank-fill:" + row.ev.fill + "\" title=\"" + esc(row.ev.status + " · " + row.ev.valText) + "\">"
              + "<b>" + rank + "</b>"
              + "<span class=\"nf-rank-main\"><em>" + esc(displayPolresName(row.name)) + "</em><s><i style=\"width:" + pct.toFixed(0) + "%\"></i></s></span>"
              + "<strong>" + esc(row.ev.valText) + "</strong>"
              + "</button></li>";
          }).join("")
          + "</ol>"
        : "<p class=\"nf-rank-empty\">" + esc(isEn ? "No Polres matches that search." : "Tidak ada Polres yang cocok.") + "</p>";
      const otherActiveCount = otherMaster.filter((m) => m.gis && gisOn(m.gis)).length;
      const otherPillText = otherActiveCount > 0
        ? (otherActiveCount + " aktif · " + otherMaster.length)
        : (otherMaster.length + " layer");

      host.innerHTML = ""
        + "<section class=\"nf-rank-hero\">"
        +   "<div class=\"nf-rank-hero-top\"><span>" + esc(meta.label) + " · " + esc(meta.short) + "</span><b>" + rows.length + (isEn ? " units" : " Polres") + "</b></div>"
        +   "<p>" + esc(mapBorderLabel(nfKinerja.polda)) + " · " + esc(String(scope.year)) + " · " + esc(monthText) + "</p>"
        +   pair
        +   "<i class=\"nf-rank-scale\" style=\"background:" + meta.grad + "\"></i>"
        +   "<div class=\"nf-rank-scale-labels\"><span>" + esc(meta.low) + "</span><span>" + esc(isEn ? "Worst first" : "Terburuk di atas") + "</span><span>" + esc(meta.high) + "</span></div>"
        + "</section>"
        + "<label class=\"nf-rank-search\"><i class=\"fa-solid fa-magnifying-glass\" aria-hidden=\"true\"></i><input id=\"nfRankSearch\" type=\"search\" placeholder=\"" + (isEn ? "Search Polres" : "Cari Polres") + "\" value=\"" + esc(nfRankQuery) + "\"></label>"
        + list;
      const input = document.getElementById("nfRankSearch");
      if (input) {
        input.addEventListener("input", () => {
          nfRankQuery = input.value;
          const caret = input.selectionStart;
          paintPolresRank();
          const next = document.getElementById("nfRankSearch");
          if (next) {
            next.focus();
            if (typeof caret === "number") next.setSelectionRange(caret, caret);
          }
        });
      }
      host.querySelectorAll("[data-rank-polres]").forEach((btn) => {
        const name = btn.getAttribute("data-rank-polres");
        btn.addEventListener("mouseenter", () => {
          hoveredMapPolres = nfKinerja.polda + "::" + name;
          if (!polSel || polSel.disabled) return;
          if (![...polSel.options].some((option) => option.value === name)) return;
          polSel.value = name;
          polSel.dispatchEvent(new Event("change", { bubbles: true }));
        });
      });
    }

    const wilayahBriefCache = new Map();
    const wilayahBriefPending = new Map();

    function fetchWilayahBriefLive(scope, polda, polres) {
      if (typeof session === "undefined" || !session) return null;
      const targetScope = {
        year: scope.year,
        month: scope.month || "all",
        polda: polda || "all",
        polres: polres || "all"
      };
      const key = mapHudFilterKey(targetScope);
      if (mapHudLive && mapHudLive.ok && mapHudLiveKey === key) return mapHudLive;
      if (wilayahBriefCache.has(key)) return wilayahBriefCache.get(key);
      if (!wilayahBriefPending.has(key)) {
        wilayahBriefPending.set(key, true);
        const params = new URLSearchParams({
          year: String(targetScope.year),
          month: targetScope.month,
          polda: targetScope.polda,
          polres: targetScope.polres
        });
        fetch("/api/kompulir/map-summary?" + params.toString(), { credentials: "same-origin" })
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            wilayahBriefPending.delete(key);
            if (data && data.ok) wilayahBriefCache.set(key, data);
            if (nfKinerja) paintKinerjaBrief();
            if (typeof isPolresSplitActive === "function" && isPolresSplitActive() && typeof renderPolresSplitPanel === "function") {
              renderPolresSplitPanel(true);
            }
          })
          .catch(() => {
            wilayahBriefPending.delete(key);
          });
      }
      return null;
    }

    function scopedGangguanSummary(poldaName, polresName, scope) {
      const out = { total: 0, PG: 0, AG: 0, GN: 0 };
      if (typeof surveyReports === "undefined" || !Array.isArray(surveyReports)) return out;
      const wantPolres = polresName ? normalizePolresKey(polresName) : "";
      const wantPolda = poldaName || "";
      surveyReports.forEach((row) => {
        if (typeof surveyVisible === "function" && !surveyVisible(row)) return;
        const rowKota = row.kota || "";
        const rowPolres = row.polres || "";
        const rowPoldaKey = row.poldaKey || (rowKota ? kotaPolda(rowKota) : "");
        if (wantPolres) {
          const mKota = rowKota && normalizePolresKey(rowKota) === wantPolres;
          const mPolres = rowPolres && normalizePolresKey(rowPolres) === wantPolres;
          if (!mKota && !mPolres) return;
        } else if (wantPolda && wantPolda !== "all") {
          if (wantPolda === "Jakarta Raya") {
            const isMetro = rowPoldaKey === "Jakarta Raya"
              || (typeof METRO_KOTA !== "undefined" && METRO_KOTA.includes(rowKota))
              || normalizePolresKey(row.polda || "") === "METRO JAYA";
            if (!isMetro) return;
          } else if (rowPoldaKey && rowPoldaKey !== wantPolda) {
            return;
          }
        }
        const ymd = typeof surveyRowYmd === "function" ? surveyRowYmd(row) : (row.kegiatanDate || "");
        if (ymd && /^\d{4}-\d{2}-\d{2}$/.test(ymd)) {
          const [ry, rm] = ymd.split("-");
          if (scope.year && ry !== String(scope.year)) return;
          if (scope.month && scope.month !== "all" && Number(rm) !== Number(scope.month)) return;
        }
        out.total += 1;
        const tk = row.tingkat === "GN" ? "GN" : row.tingkat === "AG" ? "AG" : "PG";
        out[tk] += 1;
      });
      return out;
    }

    let nfOtherOpen = false;

    function paintKinerjaBrief() {
      const host = document.getElementById("nfKinerja");
      const panel = document.getElementById("newsFeedPanel");
      if (!host || !nfKinerja) return;
      if (panel) {
        panel.classList.add("is-kinerja");
        panel.classList.remove("is-rank");
      }
      const isEn = typeof window.arsyIsEn === "function" && window.arsyIsEn();
      const scope = mapHudScope();
      const place = nfKinerja.polres
        ? displayPolresName(nfKinerja.polres)
        : mapBorderLabel(nfKinerja.polda);
      const parent = nfKinerja.polres ? mapBorderLabel(nfKinerja.polda) : (isEn ? "National scope" : "Cakupan Nasional");
      const monthSel = document.getElementById("mapMonth");
      const monthText = monthSel && monthSel.selectedOptions[0] ? monthSel.selectedOptions[0].textContent : (isEn ? "All months" : "Semua bulan");
      const titleEl = panel ? panel.querySelector(".nf-head-title h3") : null;
      const iconEl = panel ? panel.querySelector(".nf-head-title i") : null;
      if (titleEl) titleEl.textContent = isEn ? "Region Info" : "Info Wilayah";
      if (iconEl) iconEl.className = "fa-solid fa-map-location-dot";
      const allBtn = document.getElementById("nfToggleAll");
      if (allBtn) {
        allBtn.classList.remove("is-expanded");
        allBtn.title = nfKinerja.polres
          ? (isEn ? "Back to Polda info" : "Kembali ke Info Polda")
          : (isEn ? "Back to news" : "Kembali ke Berita");
        allBtn.innerHTML = nfKinerja.polres
          ? ((isEn ? "Polda" : "Polda") + " <i class=\"fa-solid fa-arrow-left\"></i>")
          : ((isEn ? "News" : "Berita") + " <i class=\"fa-solid fa-arrow-left\"></i>");
      }

      const live = fetchWilayahBriefLive(scope, nfKinerja.polda, nfKinerja.polres);
      const primary = live && live.primary ? live.primary : null;
      const gangguan = scopedGangguanSummary(nfKinerja.polda, nfKinerja.polres, scope);
      const pendingVal = "Memuat…";
      const metricTotal = (v) => (v && typeof v === "object" ? (Number(v.total) || 0) : (Number(v) || 0));
      const valOrDash = (n) => (live ? hudCompact(n || 0) : pendingVal);

      const stFilter = {
        year: scope.year,
        month: scope.month,
        polda: nfKinerja.polda || "all",
        polres: nfKinerja.polres || "all"
      };
      const stAllWilayah = scopedOperatorStrategic(null, stFilter);
      const stObvitRows = stAllWilayah.filter((r) => r.kategori === "obvit");
      const stWisataRows = stAllWilayah.filter((r) => r.kategori === "wisata");
      const stIbadahRows = stAllWilayah.filter((r) => r.kategori === "ibadah");
      const stObvit = stObvitRows.length;
      const stWisata = stWisataRows.length;
      const stIbadah = stIbadahRows.length;
      const totalObv = (primary ? (primary.obv || 0) : 0) + stObvit;
      const totalWisata = (primary ? (primary.wisata || 0) : 0) + stWisata;
      const totalIbadah = (primary ? (primary.ibadah || 0) : 0) + stIbadah;
      const totalStrategis = stAllWilayah.length;
      const buildTopFacText = (rows, fallback) => {
        const m = new Map();
        rows.forEach((r) => {
          const jf = String(r.jenisFasilitas || "").trim();
          if (jf) m.set(jf, (m.get(jf) || 0) + 1);
        });
        const top = [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([jf, cnt]) => jf + " " + cnt).join(" · ");
        return top || fallback;
      };
      const stAllFacCounts = new Map();
      stAllWilayah.forEach((r) => {
        const jf = String(r.jenisFasilitas || "").trim();
        if (!jf) return;
        if (!stAllFacCounts.has(jf)) stAllFacCounts.set(jf, { count: 0, kat: r.kategori || "obvit" });
        stAllFacCounts.get(jf).count += 1;
      });
      const stStratStripHtml = [...stAllFacCounts.entries()]
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, 9)
        .map(([jf, info]) => {
          const catColors = { obvit: "#ea580c", wisata: "#0284c7", ibadah: "#059669" };
          const ic = typeof strategicFacilityMeta === "function" ? strategicFacilityMeta(jf, info.kat).icon : "fa-location-dot";
          return "<button type=\"button\" class=\"nf-w-strat-chip\" data-nf-st-kat=\"" + esc(info.kat) + "\" data-nf-st-fac=\"" + esc(jf) + "\" title=\"Buka tabel " + esc(jf) + "\"><i class=\"fa-solid " + ic + "\" style=\"color:" + (catColors[info.kat] || "#2563eb") + "\"></i><span>" + esc(jf) + "</span><b>" + hudNum(info.count) + "</b></button>";
        }).join("");

      const gangguanCards = [
        {
          id: "gangguan",
          label: "Data Gangguan",
          val: hudNum(gangguan.total),
          sub: gangguan.PG + " PG · " + gangguan.AG + " AG · " + gangguan.GN + " GN",
          icon: "fa-tower-broadcast",
          bg: "#fff7ed",
          col: "#ea580c",
          gis: "gisGangguan",
          populated: gangguan.total > 0
        },
        {
          id: "obv",
          label: "Data Object Vital",
          val: (primary || stObvit > 0) ? hudNum(totalObv) : pendingVal,
          sub: buildTopFacText(stObvitRows, "Bandara, pelabuhan, terminal & gardu"),
          icon: "fa-building-shield",
          bg: "#fff7ed",
          col: "#d97706",
          gis: "gisObv",
          populated: totalObv > 0
        },
        {
          id: "wisata",
          label: "Data Tempat Wisata",
          val: (primary || stWisata > 0) ? hudNum(totalWisata) : pendingVal,
          sub: buildTopFacText(stWisataRows, "Pantai, danau, museum & taman wisata"),
          icon: "fa-umbrella-beach",
          bg: "#f0f9ff",
          col: "#0284c7",
          gis: "gisWisata",
          populated: totalWisata > 0
        },
        {
          id: "ibadah",
          label: "Data Tempat Ibadah",
          val: (primary || stIbadah > 0) ? hudNum(totalIbadah) : pendingVal,
          sub: buildTopFacText(stIbadahRows, "Masjid, gereja, pura, vihara & klenteng"),
          icon: "fa-mosque",
          bg: "#ecfdf5",
          col: "#059669",
          gis: "gisIbadah",
          populated: totalIbadah > 0
        }
      ];

      const opRawanInfo = scopedGangguanRawanSummary({
        year: scope.year,
        month: scope.month,
        polda: nfKinerja.polda || "all",
        polres: nfKinerja.polres || "all"
      });
      const otherMaster = [
        { label: "Rawan Laka", gis: "gisRawanLaka", val: opRawanInfo.counts.rawanlaka, unit: "titik", col: "#b91c1c" },
        { label: "Rawan Langgar", gis: "gisRawanLanggar", val: opRawanInfo.counts.rawanlanggar, unit: "titik", col: "#f97316" },
        { label: "Rawan Perlambatan", gis: "gisRawanLambat", val: opRawanInfo.counts.rawanlambat, unit: "titik", col: "#d97706" },
        { label: "Rawan Tindak Pidana", gis: "gisRawanPidana", val: opRawanInfo.counts.rawanpidana, unit: "titik", col: "#7e22ce" },
        { label: "Rawan Bencana", gis: "gisRawanBencana", val: opRawanInfo.counts.rawanbencana, unit: "titik", col: "#0369a1" },
        { label: "Data Jalan", gis: "gisJpl", val: primary ? metricTotal(primary.jalan) : null, unit: "ruas", col: "#9333ea" },
        { label: "Mobilitas Pengguna Jalan", gis: "gisMobilitas", val: primary ? metricTotal(primary.mobilitas) : null, unit: "perjalanan", col: "#0ea5e9" },
        { label: "Data Lalu Lintas", gis: "gisCctv", val: primary ? metricTotal(primary.lalin) : null, unit: "kendaraan", col: "#2563eb" },
        { label: "Layanan Kontingensi", gis: "gisContingency", val: primary ? metricTotal(primary.kontingensi) : null, unit: "layanan", col: "#ef4444" },
        { label: "Operasional & Kendali", gis: "gisPetugas", val: primary ? metricTotal(primary.operasional) : null, unit: "kegiatan", col: "#0d9488" },
        { label: "Aktifitas Media", gis: "", val: primary ? primary.aktifitas : null, unit: "aktivitas", col: "#7c3aed" }
      ];
      const gisOn = (id) => {
        const el = id ? document.getElementById(id) : null;
        return Boolean(el && el.checked);
      };
      const activePrimaryCount = document.querySelectorAll("#drawerTabRingkasan input[type=\"checkbox\"]:checked, #gangguanRawanToggleStore input[type=\"checkbox\"]:checked").length;

      const otherActiveCount = otherMaster.filter((m) => m.gis && gisOn(m.gis)).length;
      const otherPillText = otherActiveCount > 0
        ? (otherActiveCount + " aktif · " + otherMaster.length)
        : (otherMaster.length + " layer");

      host.innerHTML = ""
        + "<section class=\"nf-w-hero\" style=\"--w-accent:#2563eb\">"
        +   "<div class=\"nf-w-hero-top\">"
        +     "<div class=\"nf-w-title-wrap\">"
        +       "<span class=\"nf-w-dot\" style=\"background:#2563eb\"></span>"
        +       "<div>"
        +         "<h4>" + esc(place) + "</h4>"
        +         "<p>" + esc(parent) + " · " + esc(String(scope.year)) + " · " + esc(monthText) + "</p>"
        +       "</div>"
        +     "</div>"
        +     "<span class=\"nf-w-rank\"><i class=\"fa-solid fa-database\"></i> Master Data</span>"
        +   "</div>"
        + "</section>"

        + "<div class=\"dp-toolbar nf-w-toolbar\">"
        +   "<span class=\"dp-active-pill\"><i class=\"fa-solid fa-layer-group\"></i> <span id=\"nfSuppActiveCount\">" + esc(activePrimaryCount + (isEn ? " active" : " aktif")) + "</span></span>"
        +   "<div class=\"dp-actions\">"
        +     "<button type=\"button\" data-w-act=\"all\" title=\"" + esc(isEn ? "Show all Data Primary pins" : "Tampilkan semua titik Data Primary") + "\"><i class=\"fa-regular fa-eye\"></i> " + esc(isEn ? "All" : "Semua") + "</button>"
        +     "<button type=\"button\" data-w-act=\"clear\" title=\"" + esc(isEn ? "Hide all pins" : "Bersihkan semua titik peta") + "\"><i class=\"fa-regular fa-eye-slash\"></i> " + esc(isEn ? "Clear" : "Bersihkan") + "</button>"
        +   "</div>"
        + "</div>"

        + "<div class=\"nf-w-block is-featured\">"
        +   "<div class=\"nf-w-block-head\"><span><i class=\"fa-solid fa-triangle-exclamation\" style=\"color:#ea580c\"></i> " + esc(isEn ? "Incident & Strategic Objects" : "Data Gangguan & Objek Strategis") + "</span><em>" + esc(String(scope.year)) + "</em></div>"
        +   "<div class=\"nf-w-gangguan-grid\">"
        +     gangguanCards.map((c) => {
                const isOn = gisOn(c.gis);
                return "<button type=\"button\" class=\"nf-w-gcard" + (c.populated ? " is-populated" : "") + (isOn ? " is-on" : "") + "\" data-w-gis=\"" + esc(c.gis) + "\" title=\"Klik untuk tampilkan/sembunyikan pin di peta\">"
                + "<div class=\"nf-w-gcard-head\">"
                +   "<span class=\"nf-w-gcard-ic\" style=\"background:" + c.bg + ";color:" + c.col + "\"><i class=\"fa-solid " + c.icon + "\"></i></span>"
                +   "<strong>" + esc(c.val) + "</strong>"
                + "</div>"
                + "<b>" + esc(c.label) + "</b>"
                + "<small>" + esc(c.sub) + "</small>"
                + "</button>";
              }).join("")
        +   "</div>"
        +   (stStratStripHtml ? ("<div class=\"nf-w-strat-strip\" aria-label=\"Satuan fasilitas objek strategis\">" + stStratStripHtml + "</div>") : "")
        + "</div>"

        + "<div class=\"nf-w-block\">"
        +   "<div class=\"nf-w-block-head\"><span>" + esc(isEn ? "Demographics & Main Master Data" : "Ringkasan Master Data Wilayah") + "</span></div>"
        +   "<div class=\"nf-w-demo\">"
        +     "<button type=\"button\" class=\"nf-w-demo-btn" + (gisOn("gisKota") ? " is-on" : "") + "\" data-w-gis=\"gisKota\" title=\"Klik untuk tampilkan/sembunyikan pin Penduduk\"><span><i class=\"fa-solid fa-users\" style=\"color:#4f46e5\"></i> Penduduk</span><b>" + esc(valOrDash(live && live.people)) + "</b></button>"
        +     "<div><span><i class=\"fa-solid fa-car\" style=\"color:#0284c7\"></i> Kendaraan</span><b>" + esc(valOrDash(live && live.vehicles)) + "</b></div>"
        +     "<div><span><i class=\"fa-solid fa-id-card\" style=\"color:#0d9488\"></i> SIM / Pengemudi</span><b>" + esc(valOrDash(live && live.drivers)) + "</b></div>"
        +   "</div>"
        +   "<div class=\"nf-w-metrics\">"
        +     "<button type=\"button\" class=\"nf-w-metric is-laka" + (gisOn("gisLaka") ? " is-on" : "") + "\" data-w-gis=\"gisLaka\" title=\"Klik untuk tampilkan/sembunyikan titik Laka\"><span>Kecelakaan &amp; MD</span><b>" + (live ? (hudNum(live.laka) + " laka") : pendingVal) + "</b><small>" + (live ? (hudNum(live.md) + " meninggal dunia") : "—") + "</small></button>"
        +     "<button type=\"button\" class=\"nf-w-metric is-tilang" + (gisOn("gisLanggar") ? " is-on" : "") + "\" data-w-gis=\"gisLanggar\" title=\"Klik untuk tampilkan/sembunyikan titik Pelanggaran\"><span>Penindakan Tilang</span><b>" + (live ? (hudCompact(live.tilang) + " tilang") : pendingVal) + "</b><small>Sesuai filter periode</small></button>"
        +     "<button type=\"button\" class=\"nf-w-metric is-bs" + (gisOn("gisBlackspot") ? " is-on" : "") + "\" data-w-gis=\"gisBlackspot\" title=\"Klik untuk tampilkan/sembunyikan titik BlackSpot\"><span>BlackSpot</span><b>" + hudNum(opRawanInfo.counts.blackspot || 0) + " titik</b><small>Dari form Data Gangguan</small></button>"
        +     "<button type=\"button\" class=\"nf-w-metric is-ts" + (gisOn("gisMacet") ? " is-on" : "") + "\" data-w-gis=\"gisMacet\" title=\"Klik untuk tampilkan/sembunyikan titik TroubleSpot\"><span>TroubleSpot</span><b>" + hudNum(opRawanInfo.counts.macet || 0) + " titik</b><small>Dari form Data Gangguan</small></button>"
        +   "</div>"
        + "</div>"

        + "<div class=\"nf-w-block is-collapsible" + (nfOtherOpen ? "" : " is-collapsed") + "\" id=\"nfOtherBlock\">"
        +   "<button type=\"button\" class=\"nf-w-block-toggle\" data-w-act=\"toggle-other\" aria-expanded=\"" + (nfOtherOpen ? "true" : "false") + "\">"
        +     "<span>" + esc(isEn ? "Master Data Catalog" : "Cakupan Data Primary Lainnya") + "</span>"
        +     "<span class=\"nf-w-toggle-right\"><em id=\"nfOtherPill\">" + esc(otherPillText) + "</em><i class=\"fa-solid fa-chevron-down\" aria-hidden=\"true\"></i></span>"
        +   "</button>"
        +   "<div class=\"nf-w-master-list\">"
        +     otherMaster.map((m) => {
                const isOn = gisOn(m.gis);
                if (m.gis) {
                  return "<button type=\"button\" class=\"nf-w-mrow is-toggle" + (m.val > 0 ? " is-populated" : "") + (isOn ? " is-on" : "") + "\" data-w-gis=\"" + esc(m.gis) + "\" title=\"Klik untuk tampilkan/sembunyikan titik " + esc(m.label) + "\">"
                    + "<i style=\"background:" + m.col + "\"></i>"
                    + "<span>" + esc(m.label) + "</span>"
                    + "<b>" + (m.val == null ? "…" : (hudCompact(m.val) + " " + m.unit)) + "</b>"
                    + "<em class=\"nf-w-eye\"><i class=\"fa-regular " + (isOn ? "fa-eye" : "fa-eye-slash") + "\"></i></em>"
                    + "</button>";
                }
                return "<div class=\"nf-w-mrow" + (m.val > 0 ? " is-populated" : "") + "\">"
                  + "<i style=\"background:" + m.col + "\"></i>"
                  + "<span>" + esc(m.label) + "</span>"
                  + "<b>" + (m.val == null ? "…" : (hudCompact(m.val) + " " + m.unit)) + "</b>"
                  + "</div>";
              }).join("")
        +   "</div>"
        + "</div>"

        + "<div class=\"nf-w-actions\">"
        +   "<button type=\"button\" data-w-act=\"drawer\"><i class=\"fa-solid fa-layer-group\"></i> " + esc(isEn ? "Open Master Data" : "Master Data") + "</button>"
        +   "<button type=\"button\" data-w-act=\"gangguan\"><i class=\"fa-solid fa-triangle-exclamation\"></i> " + esc(isEn ? "Incident Reports" : "Gangguan (" + gangguan.total + ")") + "</button>"
        +   "<button type=\"button\" data-w-act=\"strategis\"><i class=\"fa-solid fa-building-shield\"></i> " + esc(isEn ? "Strategic Objects" : "Objek Strategis (" + totalStrategis + ")") + "</button>"
        + "</div>";
    }

    function syncInfoWilayahToggles() {
      const panel = document.getElementById("newsFeedPanel");
      if (!panel) return;
      const isEn = typeof window.arsyIsEn === "function" && window.arsyIsEn();
      const activePrimaryCount = document.querySelectorAll("#drawerTabRingkasan input[type=\"checkbox\"]:checked, #gangguanRawanToggleStore input[type=\"checkbox\"]:checked").length;
      const countEl = document.getElementById("nfSuppActiveCount");
      if (countEl) countEl.textContent = activePrimaryCount + (isEn ? " active" : " aktif");
      const otherPill = document.getElementById("nfOtherPill");
      const otherBlock = document.getElementById("nfOtherBlock");
      if (otherPill && otherBlock) {
        const allOtherRows = otherBlock.querySelectorAll(".nf-w-mrow").length;
        const onOtherRows = otherBlock.querySelectorAll(".nf-w-mrow.is-toggle").length
          ? [...otherBlock.querySelectorAll(".nf-w-mrow[data-w-gis]")].filter((b) => {
              const box = document.getElementById(b.getAttribute("data-w-gis"));
              return Boolean(box && box.checked);
            }).length
          : 0;
        otherPill.textContent = onOtherRows > 0 ? (onOtherRows + " aktif · " + allOtherRows) : (allOtherRows + " layer");
      }
      panel.querySelectorAll("[data-w-gis]").forEach((btn) => {
        const gid = btn.getAttribute("data-w-gis");
        const box = gid ? document.getElementById(gid) : null;
        const on = Boolean(box && box.checked);
        btn.classList.toggle("is-on", on);
        const eyeIcon = btn.querySelector(".nf-w-eye i");
        if (eyeIcon) {
          eyeIcon.classList.toggle("fa-eye", on);
          eyeIcon.classList.toggle("fa-eye-slash", !on);
        }
      });
    }

    function irsmmLoc(item) {
      if (!item) return item;
      const isEn = typeof window.arsyIsEn === "function" && window.arsyIsEn();
      return isEn && item.en ? Object.assign({}, item, item.en) : item;
    }

    function renderNewsFeedPanel() {
      const heroEl = document.getElementById("nfHero");
      const listEl = document.getElementById("nfList");
      if (!heroEl || !listEl) return;
      if (nfKinerja) {
        paintKinerjaBrief();
        return;
      }
      const panel = document.getElementById("newsFeedPanel");
      const topBtn = document.getElementById("newsFeedToggle");
      if (panel) {
        panel.classList.remove("is-kinerja");
        panel.classList.remove("is-rank");
      }
      if (topBtn) topBtn.classList.toggle("is-on", panel ? panel.classList.contains("is-open") : false);
      const titleEl = panel ? panel.querySelector(".nf-head-title h3") : null;
      const iconEl = panel ? panel.querySelector(".nf-head-title i") : null;
      const isEnHead = typeof window.arsyIsEn === "function" && window.arsyIsEn();
      if (titleEl) titleEl.textContent = isEnHead ? "News & Campaigns" : "Berita & Kampanye";
      if (iconEl) iconEl.className = "fa-regular fa-newspaper";
      const allBtnEarly = document.getElementById("nfToggleAll");
      if (allBtnEarly && allBtnEarly.dataset.ssoLoading !== "1") {
        allBtnEarly.classList.remove("is-expanded");
        allBtnEarly.title = isEnHead ? "Open all Arsy mentions in LSE via SSO" : "Buka semua berita proyek Arsy di LSE (SSO)";
        allBtnEarly.innerHTML = (isEnHead ? "View All" : "Lihat Semua") + " <i class=\"fa-solid fa-arrow-right\"></i>";
      }
      const isEn = isEnHead;
      const items = getScopedNewsItems(nfCat, false);
      if (!items.length) {
        heroEl.innerHTML = "";
        delete heroEl.dataset.irsmmId;
        listEl.innerHTML = "<div class=\"nf-empty\"><i class=\"fa-regular fa-newspaper\"></i>"
          + esc(isEn ? "No news found for the selected region or period filter." : "Belum ada berita LSE untuk filter wilayah atau periode yang dipilih.")
          + "</div>";
        return;
      }
      const safeIdx = ((nfHeroIdx % items.length) + items.length) % items.length;
      const hero = irsmmLoc(items[safeIdx]);
      const heroPhoto = hero.photo || ARSY_NEWS_FALLBACK_IMG;
      const others = items.filter((row) => row.id !== hero.id).map(irsmmLoc);
      const shown = others.slice(0, 12);

      heroEl.dataset.irsmmId = hero.id;
      heroEl.innerHTML = ""
        + "<img class=\"nf-hero-img\" src=\"" + esc(heroPhoto) + "\" alt=\"" + esc(hero.title) + "\" loading=\"lazy\" referrerpolicy=\"no-referrer\" onerror=\"this.onerror=null;this.src='" + ARSY_NEWS_FALLBACK_IMG + "';\">"
        + "<div class=\"nf-hero-scrim\">"
        +   "<div class=\"nf-hero-meta\">"
        +     "<span class=\"nf-badge is-" + esc(hero.badgeTone || "info") + "\">" + esc(hero.badgeLabel || hero.chip) + "</span>"
        +     "<span class=\"nf-date\"><i class=\"fa-regular fa-calendar\"></i> " + esc(hero.date) + "</span>"
        +   "</div>"
        +   "<h4 class=\"nf-hero-title\">" + esc(hero.title) + "</h4>"
        +   "<p class=\"nf-hero-excerpt\">" + esc(hero.summary) + "</p>"
        +   (hero.locationLabel ? "<span class=\"nf-loc\"><i class=\"fa-solid fa-location-dot\"></i> " + esc(hero.locationLabel) + "</span>" : "")
        + "</div>"
        + "<button type=\"button\" class=\"nf-hero-next\" id=\"nfHeroNext\" aria-label=\"" + (isEn ? "Next featured story" : "Berita utama berikutnya") + "\" title=\"" + (isEn ? "Next story" : "Berita berikutnya") + "\">"
        +   "<i class=\"fa-solid fa-chevron-right\"></i>"
        + "</button>";

      listEl.innerHTML = shown.map((item) => {
        const itemPhoto = item.photo || ARSY_NEWS_FALLBACK_IMG;
        const thumbHtml = item.isZeroGraphic
          ? "<div class=\"nf-thumb-zero\"><i class=\"fa-solid fa-helmet-safety\"></i><span>ZERO<br>ACCIDENT</span></div>"
          : "<img src=\"" + esc(itemPhoto) + "\" alt=\"" + esc(item.title) + "\" loading=\"lazy\" referrerpolicy=\"no-referrer\" onerror=\"this.onerror=null;this.src='" + ARSY_NEWS_FALLBACK_IMG + "';\">"
            + (item.isVideo ? "<span class=\"nf-play\" aria-hidden=\"true\"><i class=\"fa-solid fa-play\"></i></span>" : "");
        return "<button type=\"button\" class=\"nf-item\" data-irsmm-id=\"" + esc(item.id) + "\">"
          + "<div class=\"nf-thumb\">" + thumbHtml + "</div>"
          + "<div class=\"nf-item-body\">"
          +   "<div class=\"nf-item-top\">"
          +     "<span class=\"nf-badge is-" + esc(item.badgeTone || "info") + "\">" + esc(item.badgeLabel || item.chip) + "</span>"
          +     "<span class=\"nf-item-date\"><i class=\"fa-regular fa-calendar\"></i> " + esc(item.date) + "</span>"
          +   "</div>"
          +   "<h5 class=\"nf-item-title\">" + esc(item.title) + "</h5>"
          +   (item.locationLabel ? "<span class=\"nf-loc\"><i class=\"fa-solid fa-location-dot\"></i> " + esc(item.locationLabel) + "</span>" : "")
          + "</div>"
          + "</button>";
      }).join("");

      const allBtn = document.getElementById("nfToggleAll");
      if (allBtn && allBtn.dataset.ssoLoading !== "1") {
        allBtn.classList.remove("is-expanded");
        allBtn.title = isEn ? "Open all Arsy mentions in LSE via SSO" : "Buka semua berita proyek Arsy di LSE (SSO)";
        allBtn.innerHTML = (isEn ? "View All" : "Lihat Semua") + " <i class=\"fa-solid fa-arrow-right\"></i>";
      }
    }

    function setNewsFeedOpen(open, silentRefit, preserveKinerja) {
      const panel = document.getElementById("newsFeedPanel");
      const hud = document.getElementById("mapHud");
      const brandBtn = document.getElementById("irsmmBrandBtn");
      const topBtn = document.getElementById("newsFeedToggle");
      if (!panel) return;
      if (open) {
        if (gisInfoWin && typeof closePoint === "function") closePoint();
        if (typeof closeAtlasClusterPopup === "function") closeAtlasClusterPopup();
        if (typeof closeIrsmmPopover === "function") closeIrsmmPopover();
        if (typeof closeHudHelp === "function") closeHudHelp();
        const drawer = document.getElementById("mapDrawer");
        if (drawer && drawer.classList.contains("is-open") && typeof setMapDrawer === "function") {
          setMapDrawer(false, !!silentRefit);
        }
      }
      if (!open && nfKinerja && !preserveKinerja) {
        nfKinerja = null;
        const panelEl = document.getElementById("newsFeedPanel");
        if (panelEl) {
          panelEl.classList.remove("is-kinerja");
          panelEl.classList.remove("is-rank");
        }
        renderNewsFeedPanel();
      }
      panel.classList.toggle("is-open", open);
      panel.setAttribute("aria-hidden", open ? "false" : "true");
      if (open && !nfKinerja) {
        renderNewsFeedPanel();
      }
      if (hud) hud.classList.toggle("has-news-open", open);
      if (brandBtn) brandBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (topBtn) {
        const isNewsModeOpen = Boolean(open && !nfKinerja);
        topBtn.classList.toggle("is-on", isNewsModeOpen);
        topBtn.setAttribute("aria-expanded", isNewsModeOpen ? "true" : "false");
      }
      if (!silentRefit && map && mapStyleLoaded && (!session || roleLevel(session) === "nasional")) {
        const poldaVal = (document.getElementById("mapPolda") || {}).value || "all";
        if (poldaVal === "all") fitIndonesiaHome(true);
      }
      if (typeof scheduleBadgeLayout === "function") {
        scheduleBadgeLayout();
        setTimeout(scheduleBadgeLayout, 280);
      }
    }

    function renderIrsmmTicker() {
      const track = document.getElementById("irsmmTrack");
      if (!track) return;
      const isEn = typeof window.arsyIsEn === "function" && window.arsyIsEn();
      const list = getScopedNewsItems(irsmmCat, false);
      if (!list.length) {
        track.innerHTML = "<span class=\"irsmm-item\" style=\"opacity:.7;cursor:default\"><i class=\"fa-regular fa-newspaper\"></i> "
          + esc(isEn ? "No mentions for this filter" : "Belum ada berita untuk filter wilayah/periode ini")
          + "</span>";
        track.style.setProperty("--irsmm-dur", "999s");
        return;
      }
      const items = list.slice(0, 25).map(irsmmLoc);
      const buildChunk = () => items.map((item) => {
        const chipTone = item.badgeTone || "info";
        const dateHtml = item.date
          ? "<span class=\"irsmm-date\"><i class=\"fa-regular fa-calendar\"></i>" + esc(item.date) + "</span>"
          : "";
        return "<button type=\"button\" class=\"irsmm-item\" data-irsmm-id=\"" + esc(item.id) + "\" title=\"" + (isEn ? "Click to read brief" : "Klik untuk baca ringkasan berita") + "\">"
          + "<span class=\"irsmm-chip is-" + esc(chipTone) + "\"><i class=\"" + esc(faIconClass(item.icon)) + "\"></i>" + esc(item.chip) + "</span>"
          + dateHtml
          + "<span class=\"irsmm-fmt\"><i class=\"" + esc(faIconClass(item.fmtIcon)) + "\"></i>" + esc(item.format) + "</span>"
          + "<span class=\"irsmm-headline\">" + esc(item.title) + "</span>"
          + "</button><span class=\"irsmm-sep\" aria-hidden=\"true\"></span>";
      }).join("");
      // Duplicate chunk for seamless infinite loop without any jump
      const chunk = buildChunk();
      const repeat = items.length <= 2 ? chunk + chunk : chunk;
      track.innerHTML = repeat + repeat;
      // Measure actual rendered half-track width so reading speed stays calm & constant (~46 px/s) across all filters
      const applySpeed = () => {
        const halfPx = track.scrollWidth / 2;
        const speedPxPerSec = 46;
        const dur = halfPx > 0
          ? Math.max(48, Math.round(halfPx / speedPxPerSec))
          : Math.max(60, items.length * 18);
        track.style.setProperty("--irsmm-dur", dur + "s");
      };
      applySpeed();
      requestAnimationFrame(applySpeed);
    }

    function openIrsmmPopover(id) {
      const raw = newsFeedItems.find((row) => row.id === id);
      const pop = document.getElementById("irsmmPopover");
      if (!raw || !pop) return;
      if (gisInfoWin && typeof closePoint === "function") closePoint();
      if (typeof closeAtlasClusterPopup === "function") closeAtlasClusterPopup();
      if (typeof closeHudHelp === "function") closeHudHelp();
      if (typeof closeSurveyDetail === "function") closeSurveyDetail();
      if (typeof closeStrategicDetail === "function") closeStrategicDetail();
      irsmmActivePopId = id;
      const item = irsmmLoc(raw);
      const chipTone = item.badgeTone || "info";
      const catEl = document.getElementById("irsmmPopCat");
      if (catEl) {
        catEl.className = "irsmm-chip is-" + chipTone;
        catEl.innerHTML = "<i class=\"" + esc(faIconClass(item.icon)) + "\"></i>" + esc(item.catLabel);
      }
      const fmtEl = document.getElementById("irsmmPopFmt");
      if (fmtEl) fmtEl.innerHTML = "<i class=\"fa-regular fa-calendar\"></i> " + esc(item.date) + " · " + esc(item.format);
      const imgEl = document.getElementById("irsmmPopImg");
      if (imgEl) {
        imgEl.onerror = function () {
          this.onerror = null;
          this.src = ARSY_NEWS_FALLBACK_IMG;
        };
        imgEl.src = item.photo || ARSY_NEWS_FALLBACK_IMG;
        imgEl.alt = item.title || "ARSY Berita";
      }
      const titleEl = document.getElementById("irsmmPopTitle");
      if (titleEl) titleEl.textContent = item.title;
      const sumEl = document.getElementById("irsmmPopSummary");
      if (sumEl) sumEl.textContent = item.summary;
      const refEl = document.getElementById("irsmmPopRef");
      if (refEl) {
        const locPart = item.locationLabel ? " · <i class=\"fa-solid fa-location-dot\"></i> " + esc(item.locationLabel) : "";
        refEl.innerHTML = "<i class=\"fa-solid fa-scale-balanced\"></i> " + esc(item.ref) + locPart;
      }
      const tagEl = document.getElementById("irsmmPopTag");
      if (tagEl) tagEl.textContent = item.tag;
      const linkEl = document.getElementById("irsmmPopLink");
      if (linkEl) {
        if (item.url && /^https?:\/\//i.test(item.url)) {
          linkEl.href = item.url;
          linkEl.classList.remove("hidden-section");
        } else {
          linkEl.removeAttribute("href");
          linkEl.classList.add("hidden-section");
        }
      }
      pop.classList.remove("hidden-section");
      focusMapOnNewsItem(raw);
    }

    function refreshIrsmmPopover() {
      const pop = document.getElementById("irsmmPopover");
      if (irsmmActivePopId && pop && !pop.classList.contains("hidden-section")) {
        openIrsmmPopover(irsmmActivePopId);
      }
    }

    function closeIrsmmPopover() {
      const pop = document.getElementById("irsmmPopover");
      if (pop) pop.classList.add("hidden-section");
      irsmmActivePopId = null;
      if (lseActiveNewsId) {
        lseActiveNewsId = "";
        updateLseNewsMapCluster();
      }
    }

    function initIrsmmTicker() {
      const ticker = document.getElementById("irsmmTicker");
      if (!ticker || ticker.dataset.bound === "1") return;
      ticker.dataset.bound = "1";
      renderNewsKeywordTabs();
      renderIrsmmTicker();
      renderNewsFeedPanel();
      loadLseNewsFeed(false);
      if (!lseRefreshTimer) {
        lseRefreshTimer = setInterval(() => loadLseNewsFeed(false), 300000);
      }
      // Default clean map: keep IKU & Berita cards hidden on initial load
      setIkuCardOpen(false, true);
      setNewsFeedOpen(false, true);

      const topIkuBtn = document.getElementById("ikuCardToggle");
      if (topIkuBtn) {
        topIkuBtn.addEventListener("click", () => {
          const iku = document.getElementById("mapIkuCard");
          const hud = document.getElementById("mapHud");
          const covered = Boolean(hud && (hud.classList.contains("has-news-open") || hud.classList.contains("has-drawer-open")));
          if (covered) {
            if (typeof setNewsFeedOpen === "function") setNewsFeedOpen(false, true);
            if (typeof setMapDrawer === "function") setMapDrawer(false, true);
            setIkuCardOpen(true);
            return;
          }
          const isCurrentlyOpen = Boolean(iku && !iku.classList.contains("is-legend-off"));
          setIkuCardOpen(!isCurrentlyOpen);
        });
      }

      const topNewsBtn = document.getElementById("newsFeedToggle");
      if (topNewsBtn) {
        topNewsBtn.addEventListener("click", () => {
          const panel = document.getElementById("newsFeedPanel");
          const isOpen = Boolean(panel && panel.classList.contains("is-open"));
          if (isOpen && nfKinerja) {
            nfKinerja = null;
            renderNewsFeedPanel();
            setNewsFeedOpen(true, true);
            return;
          }
          if (!isOpen) nfKinerja = null;
          setNewsFeedOpen(!isOpen);
        });
      }

      ticker.addEventListener("click", (event) => {
        if (event.target.closest("#irsmmBrandBtn")) {
          const panel = document.getElementById("newsFeedPanel");
          setNewsFeedOpen(!(panel && panel.classList.contains("is-open")));
          return;
        }
        const catBtn = event.target.closest("[data-irsmm-cat]");
        if (catBtn) {
          const clickedCat = catBtn.getAttribute("data-irsmm-cat") || "all";
          if (clickedCat === "all") {
            tickerCatsExpanded = !tickerCatsExpanded;
            renderNewsKeywordTabs();
          }
          selectNewsKeywordTab(clickedCat, { fromFooter: true });
          return;
        }
        if (event.target.closest("#irsmmCatsPrev")) {
          const catsEl = document.getElementById("irsmmTickerCats");
          if (catsEl) catsEl.scrollBy({ left: -180, behavior: "smooth" });
          return;
        }
        if (event.target.closest("#irsmmCatsNext")) {
          const catsEl = document.getElementById("irsmmTickerCats");
          if (catsEl) catsEl.scrollBy({ left: 180, behavior: "smooth" });
          return;
        }
        const pauseBtn = event.target.closest("#irsmmPauseBtn");
        if (pauseBtn) {
          irsmmPaused = !irsmmPaused;
          ticker.classList.toggle("is-paused", irsmmPaused);
          pauseBtn.innerHTML = irsmmPaused ? "<i class=\"fa-solid fa-play\"></i>" : "<i class=\"fa-solid fa-pause\"></i>";
          pauseBtn.title = irsmmPaused ? "Lanjutkan running text" : "Jeda running text";
          return;
        }
        const itemBtn = event.target.closest("[data-irsmm-id]");
        if (itemBtn) {
          event.stopPropagation();
          openIrsmmPopover(itemBtn.getAttribute("data-irsmm-id"));
        }
      });

      const newsPanel = document.getElementById("newsFeedPanel");
      if (newsPanel) {
        newsPanel.addEventListener("click", (event) => {
          const nfFacBtn = event.target.closest("[data-nf-st-fac]");
          if (nfFacBtn && typeof openStrategicCategory === "function") {
            openStrategicCategory(nfFacBtn.getAttribute("data-nf-st-kat") || "all", "", nfFacBtn.getAttribute("data-nf-st-fac") || "all");
            return;
          }
          const wGis = event.target.closest("[data-w-gis]");
          if (wGis) {
            const box = document.getElementById(wGis.getAttribute("data-w-gis"));
            if (box) {
              box.checked = !box.checked;
              box.dispatchEvent(new Event("change", { bubbles: true }));
              syncInfoWilayahToggles();
            }
            return;
          }
          const wAct = event.target.closest("[data-w-act]");
          if (wAct) {
            const act = wAct.getAttribute("data-w-act");
            if (act === "toggle-other") {
              nfOtherOpen = !nfOtherOpen;
              const blk = document.getElementById("nfOtherBlock");
              if (blk) blk.classList.toggle("is-collapsed", !nfOtherOpen);
              wAct.setAttribute("aria-expanded", nfOtherOpen ? "true" : "false");
            } else if (act === "all") {
              document.getElementById("suppCheckAll")?.click();
              document.querySelectorAll("#gangguanRawanToggleStore input[type=\"checkbox\"]").forEach((box) => { box.checked = true; });
              if (typeof applyGisScope === "function") applyGisScope();
              syncInfoWilayahToggles();
            } else if (act === "clear") {
              document.getElementById("suppClearAll")?.click();
              syncInfoWilayahToggles();
            } else if (act === "drawer") {
              setNewsFeedOpen(false, true);
              if (typeof setMapDrawer === "function") setMapDrawer(true);
            } else if (act === "gangguan" && typeof openLeaf === "function") {
              openLeaf("mobile", "show");
            } else if (act === "strategis" && typeof openLeaf === "function") {
              openLeaf("strategis", "show");
            }
            return;
          }
          const kPillar = event.target.closest("[data-k-pillar]");
          if (kPillar && typeof setMapPillar === "function") {
            setMapPillar(kPillar.getAttribute("data-k-pillar") || "aman", true);
            return;
          }
          if (event.target.closest("#nfCloseBtn")) {
            nfKinerja = null;
            setNewsFeedOpen(false);
            renderNewsFeedPanel();
            return;
          }
          if (event.target.closest("#nfToggleAll")) {
            if (nfKinerja && nfKinerja.polres) {
              const polSel = document.getElementById("mapPolres");
              if (polSel && !polSel.disabled) {
                polSel.value = "all";
                polSel.dispatchEvent(new Event("change", { bubbles: true }));
              }
              return;
            }
            if (nfKinerja) {
              nfKinerja = null;
              renderNewsFeedPanel();
              return;
            }
            openLseViaSso();
            return;
          }
          if (event.target.closest("#nfHeroNext")) {
            event.stopPropagation();
            nfHeroIdx += 1;
            renderNewsFeedPanel();
            return;
          }
          const tabBtn = event.target.closest("[data-nf-cat]");
          if (tabBtn) {
            selectNewsKeywordTab(tabBtn.getAttribute("data-nf-cat") || "all", { fromFooter: false });
            return;
          }
          const itemEl = event.target.closest("[data-irsmm-id]");
          if (itemEl) {
            event.stopPropagation();
            openIrsmmPopover(itemEl.getAttribute("data-irsmm-id"));
          }
        });
      }

      const closeBtn = document.getElementById("irsmmPopClose");
      if (closeBtn) closeBtn.addEventListener("click", closeIrsmmPopover);

      const tickerCatsEl = document.getElementById("irsmmTickerCats");
      if (tickerCatsEl) {
        tickerCatsEl.addEventListener("scroll", updateTickerCatsNavState, { passive: true });
        tickerCatsEl.addEventListener("wheel", (event) => {
          if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
            event.preventDefault();
            tickerCatsEl.scrollLeft += event.deltaY;
          }
        }, { passive: false });
        window.addEventListener("resize", updateTickerCatsNavState);
      }
      const nfTabsEl = document.getElementById("nfTabs");
      if (nfTabsEl) {
        nfTabsEl.addEventListener("wheel", (event) => {
          if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
            event.preventDefault();
            nfTabsEl.scrollLeft += event.deltaY;
          }
        }, { passive: false });
      }
      document.addEventListener("click", (event) => {
        if (!event.target.closest("#irsmmPopover") && !event.target.closest("[data-irsmm-id]")) {
          closeIrsmmPopover();
        }
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeIrsmmPopover();
      });
    }
    initIrsmmTicker();

    /* ============================================================
       PER-POLRES FOCUSED SPLIT VIEW
       Left: focused Polres map | Right: Donut + Breakdown + List
       ============================================================ */
    let polresSplitSuppressed = false;
    let polresSplitCats = new Set();
    let polresSplitGangguanSub = new Set(["PG", "AG", "GN"]);
    const POLRES_SPLIT_ALL_RAWAN_KEYS = GANGGUAN_RAWAN_KINDS.map((r) => r.key);
    let polresSplitRawanSub = new Set(POLRES_SPLIT_ALL_RAWAN_KEYS);
    let polresSplitStratFac = { obvit: null, wisata: null, ibadah: null };
    let polresSplitMenuOpen = false;
    let polresSplitSkipDocClose = false;
    let polresSplitPinsCleared = false;
    let polresSplitSelectedUid = "";
    let polresSplitLastScopeKey = "";
    let polresSplitLastWasActive = false;
    let polresSplitCached = null;
    let polresSplitSearch = "";

    const POLRES_SPLIT_GANGGUAN_TIERS = [
      { key: "PG", label: "PG · Potensi Gangguan", short: "PG", color: "#f97316" },
      { key: "AG", label: "AG · Ambang Gangguan", short: "AG", color: "#f59e0b" },
      { key: "GN", label: "GN · Gangguan Nyata", short: "GN", color: "#e11d48" }
    ];

    const POLRES_SPLIT_CATS = [
      { key: "gangguan", label: "Data Gangguan", badge: "Gangguan", color: "#f97316", icon: "fa-triangle-exclamation", kinds: ["operator", ...POLRES_SPLIT_ALL_RAWAN_KEYS] },
      { key: "obvit", label: "Objek Vital", badge: "Objek Vital", color: "#3b82f6", icon: "fa-shield-halved", kinds: ["obv"] },
      { key: "wisata", label: "Tempat Wisata", badge: "Wisata", color: "#0ea5e9", icon: "fa-umbrella-beach", kinds: ["wisata"] },
      { key: "ibadah", label: "Tempat Ibadah", badge: "Ibadah", color: "#10b981", icon: "fa-mosque", kinds: ["ibadah"] },
      { key: "laka", label: "Kecelakaan", badge: "Laka", color: "#ef4444", icon: "fa-car-burst", kinds: ["laka"] }
    ];
    const POLRES_SPLIT_ALL_KEYS = POLRES_SPLIT_CATS.map((c) => c.key);
    const POLRES_SPLIT_ALL_KINDS = new Set(POLRES_SPLIT_CATS.reduce((acc, c) => acc.concat(c.kinds), []));

    polresSplitCats = new Set(POLRES_SPLIT_ALL_KEYS);

    function polresSplitResetAllCats() {
      polresSplitCats = new Set(POLRES_SPLIT_ALL_KEYS);
      polresSplitGangguanSub = new Set(["PG", "AG", "GN"]);
      polresSplitRawanSub = new Set(POLRES_SPLIT_ALL_RAWAN_KEYS);
      polresSplitStratFac = { obvit: null, wisata: null, ibadah: null };
    }

    function polresSplitIsAll() {
      const noFacSub = !polresSplitStratFac.obvit && !polresSplitStratFac.wisata && !polresSplitStratFac.ibadah;
      return POLRES_SPLIT_ALL_KEYS.every((k) => polresSplitCats.has(k))
        && polresSplitGangguanSub.size === 3
        && polresSplitRawanSub.size === POLRES_SPLIT_ALL_RAWAN_KEYS.length
        && noFacSub;
    }

    function polresSplitAllowsStrategicPoint(kind, pt) {
      if (!isPolresSplitActive()) return true;
      if (polresSplitPinsCleared) return false;
      const catKey = kind === "obv" ? "obvit" : (kind === "wisata" || kind === "ibadah" ? kind : "");
      if (!catKey) return true;
      if (!polresSplitCats.has(catKey)) return false;
      const facSet = polresSplitStratFac[catKey];
      if (!facSet) return true;
      const jf = String((pt && pt.jenisFasilitas) || "").trim();
      return jf ? facSet.has(jf) : true;
    }

    function polresSplitToggleStratFac(catKey, facName, fromCheckbox) {
      if (!catKey || !facName || !["obvit", "wisata", "ibadah"].includes(catKey)) return;
      const cachedMap = polresSplitCached && polresSplitCached.stratFacCounts && polresSplitCached.stratFacCounts[catKey];
      const allFacs = cachedMap ? [...cachedMap.keys()] : [facName];
      if (!fromCheckbox) {
        if (polresSplitIsAll() || !polresSplitCats.has(catKey)) {
          polresSplitCats = new Set([catKey]);
          polresSplitGangguanSub = new Set();
          polresSplitRawanSub = new Set();
          polresSplitStratFac = { obvit: null, wisata: null, ibadah: null };
          polresSplitStratFac[catKey] = new Set([facName]);
          return;
        }
        if (!polresSplitStratFac[catKey]) {
          polresSplitCats.add(catKey);
          polresSplitStratFac[catKey] = new Set([facName]);
          return;
        }
      }
      if (!polresSplitStratFac[catKey]) {
        if (!polresSplitCats.has(catKey)) {
          polresSplitCats.add(catKey);
          polresSplitStratFac[catKey] = new Set([facName]);
          return;
        }
        polresSplitStratFac[catKey] = new Set(allFacs);
      }
      const curSet = polresSplitStratFac[catKey];
      if (polresSplitCats.has(catKey) && curSet.has(facName)) {
        curSet.delete(facName);
        if (curSet.size === 0) {
          polresSplitCats.delete(catKey);
          polresSplitStratFac[catKey] = null;
        }
      } else {
        polresSplitCats.add(catKey);
        curSet.add(facName);
        if (allFacs.length && allFacs.every((f) => curSet.has(f))) {
          polresSplitStratFac[catKey] = null;
        }
      }
    }

    function polresSplitAllowsTingkat(tk) {
      if (!isPolresSplitActive()) return true;
      if (polresSplitPinsCleared) return false;
      if (!polresSplitCats.has("gangguan")) return false;
      return polresSplitGangguanSub.has(tk);
    }

    function polresSplitHasCat(key) {
      return polresSplitCats.has(key);
    }

    function polresSplitToggleCat(key, fromCheckbox) {
      if (!key || key === "all") {
        if (polresSplitIsAll()) {
          polresSplitCats.clear();
          polresSplitGangguanSub.clear();
          polresSplitRawanSub.clear();
        } else {
          polresSplitResetAllCats();
        }
        return;
      }
      if (!fromCheckbox && polresSplitIsAll()) {
        polresSplitCats = new Set([key]);
        polresSplitGangguanSub = key === "gangguan" ? new Set(["PG", "AG", "GN"]) : new Set();
        polresSplitRawanSub = key === "gangguan" ? new Set(POLRES_SPLIT_ALL_RAWAN_KEYS) : new Set();
        polresSplitStratFac = { obvit: null, wisata: null, ibadah: null };
        return;
      }
      if (key === "gangguan") {
        const isFullGangguan = polresSplitCats.has("gangguan")
          && polresSplitGangguanSub.size === 3
          && polresSplitRawanSub.size === POLRES_SPLIT_ALL_RAWAN_KEYS.length;
        if (isFullGangguan) {
          polresSplitCats.delete("gangguan");
          polresSplitGangguanSub.clear();
          polresSplitRawanSub.clear();
        } else {
          polresSplitCats.add("gangguan");
          polresSplitGangguanSub = new Set(["PG", "AG", "GN"]);
          polresSplitRawanSub = new Set(POLRES_SPLIT_ALL_RAWAN_KEYS);
        }
      } else if (polresSplitCats.has(key)) {
        if (polresSplitStratFac[key]) {
          polresSplitStratFac[key] = null;
        } else {
          polresSplitCats.delete(key);
        }
      } else {
        polresSplitStratFac[key] = null;
        polresSplitCats.add(key);
      }
    }

    function polresSplitToggleGangguanSub(tier, fromCheckbox) {
      if (!tier) return;
      if (!fromCheckbox) {
        if (polresSplitIsAll()) {
          polresSplitCats = new Set(["gangguan"]);
          polresSplitGangguanSub = new Set([tier]);
          polresSplitRawanSub = new Set(POLRES_SPLIT_ALL_RAWAN_KEYS);
          return;
        }
        if (!polresSplitCats.has("gangguan") || polresSplitGangguanSub.size === 3) {
          polresSplitCats.add("gangguan");
          polresSplitGangguanSub = new Set([tier]);
          if (polresSplitRawanSub.size === 0) polresSplitRawanSub = new Set(POLRES_SPLIT_ALL_RAWAN_KEYS);
          return;
        }
      }
      if (polresSplitCats.has("gangguan") && polresSplitGangguanSub.has(tier)) {
        polresSplitGangguanSub.delete(tier);
        if (polresSplitGangguanSub.size === 0) {
          polresSplitCats.delete("gangguan");
          polresSplitRawanSub.clear();
        }
      } else {
        polresSplitCats.add("gangguan");
        polresSplitGangguanSub.add(tier);
        if (polresSplitRawanSub.size === 0) polresSplitRawanSub = new Set(POLRES_SPLIT_ALL_RAWAN_KEYS);
      }
    }

    function polresSplitToggleRawanSub(rKey, fromCheckbox) {
      if (!rKey) return;
      const groupKeys = rKey === "_rawanOther"
        ? ["rawanlaka", "rawanlambat", "rawanlanggar", "rawanpidana", "rawanbencana"]
        : [rKey];
      if (!fromCheckbox) {
        if (polresSplitIsAll()) {
          polresSplitCats = new Set(["gangguan"]);
          polresSplitGangguanSub = new Set(["PG", "AG", "GN"]);
          polresSplitRawanSub = new Set(groupKeys);
          return;
        }
        if (!polresSplitCats.has("gangguan") || polresSplitRawanSub.size === POLRES_SPLIT_ALL_RAWAN_KEYS.length) {
          polresSplitCats.add("gangguan");
          polresSplitRawanSub = new Set(groupKeys);
          if (polresSplitGangguanSub.size === 0) polresSplitGangguanSub = new Set(["PG", "AG", "GN"]);
          return;
        }
      }
      const allIn = groupKeys.every((k) => polresSplitCats.has("gangguan") && polresSplitRawanSub.has(k));
      if (allIn) {
        groupKeys.forEach((k) => polresSplitRawanSub.delete(k));
        if (polresSplitRawanSub.size === 0) {
          polresSplitCats.delete("gangguan");
          polresSplitGangguanSub.clear();
        }
      } else {
        polresSplitCats.add("gangguan");
        groupKeys.forEach((k) => polresSplitRawanSub.add(k));
        if (polresSplitGangguanSub.size === 0) polresSplitGangguanSub = new Set(["PG", "AG", "GN"]);
      }
    }

    function setPolresSplitPinsCleared(flag) {
      polresSplitPinsCleared = Boolean(flag);
    }

    function handlePolresSelectionSplitReset(polda, polres) {
      const nextKey = String(polda || "") + "::" + String(polres || "");
      if (nextKey !== polresSplitLastScopeKey) {
        polresSplitLastScopeKey = nextKey;
        polresSplitSuppressed = false;
        polresSplitResetAllCats();
        polresSplitMenuOpen = false;
        polresSplitPinsCleared = false;
        polresSplitSelectedUid = "";
        polresSplitSearch = "";
      }
    }

    function isPolresSplitActive() {
      const polda = (document.getElementById("mapPolda") || {}).value || "all";
      return polda !== "all" && !polresSplitSuppressed;
    }

    function polresSplitEffectiveOn(kind, defaultChecked) {
      if (!isPolresSplitActive()) return Boolean(defaultChecked);
      if (polresSplitPinsCleared) return false;
      if (GANGGUAN_RAWAN_SET.has(kind)) {
        return polresSplitCats.has("gangguan") && polresSplitGangguanSub.size > 0 && polresSplitRawanSub.has(kind);
      }
      if (kind === "operator") {
        return polresSplitCats.has("gangguan") && polresSplitGangguanSub.size > 0 && polresSplitRawanSub.size > 0;
      }
      if (!polresSplitIsAll()) {
        return POLRES_SPLIT_CATS.some((c) => c.key !== "gangguan" && polresSplitCats.has(c.key) && c.kinds.includes(kind));
      }
      if (POLRES_SPLIT_ALL_KINDS.has(kind)) return true;
      return Boolean(defaultChecked);
    }

    function matchPolresRowScope(kota, polres, poldaKey, scope) {
      const selPolres = scope && scope.polres ? scope.polres : "all";
      const selPolda = scope && scope.polda ? scope.polda : "all";
      if (selPolres !== "all") {
        const want = normalizePolresKey(selPolres);
        const wantBare = typeof barePolresKey === "function" ? barePolresKey(selPolres) : want;
        const matchVal = (val) => {
          if (!val) return false;
          const k = normalizePolresKey(val);
          const b = typeof barePolresKey === "function" ? barePolresKey(val) : k;
          return k === want || b === wantBare;
        };
        if (!matchVal(kota) && !matchVal(polres)) return false;
      }
      if (selPolda !== "all") {
        const mappedPolda = poldaKey ? mapPoldaFromKompulir(poldaKey) : "";
        if (mappedPolda) {
          if (mappedPolda !== selPolda) return false;
        } else if (selPolda === "Jakarta Raya") {
          const wantBare = typeof barePolresKey === "function" ? barePolresKey(kota || polres) : normalizePolresKey(kota || polres);
          const isMetro = typeof METRO_KOTA !== "undefined" && METRO_KOTA.some((m) => (typeof barePolresKey === "function" ? barePolresKey(m) : normalizePolresKey(m)) === wantBare);
          if (!isMetro && kota && kotaPolda(kota) !== selPolda) return false;
        } else if (kota && kotaPolda(kota) !== selPolda) {
          return false;
        }
      }
      return true;
    }

    function collectPolresSplitItems(scope) {
      const items = [];
      const counts = { gangguan: 0, obvit: 0, wisata: 0, ibadah: 0, laka: 0, rawan: 0 };
      const gangguanTiers = { PG: 0, AG: 0, GN: 0 };
      const rawanCounts = {
        blackspot: 0, macet: 0, rawanlaka: 0, rawanlanggar: 0,
        rawanlambat: 0, rawanpidana: 0, rawanbencana: 0
      };
      const selYear = String((scope && scope.year) || arsyCurrentMaxYear());
      const selMonth = String((scope && scope.month) || "all");
      const scopeKey = scope ? mapHudFilterKey(scope) : "";

      if (typeof surveyReports !== "undefined" && Array.isArray(surveyReports)) {
        surveyReports.forEach((row) => {
          if (typeof surveyVisible === "function" && !surveyVisible(row)) return;
          const parsed = typeof parseSurveyCoord === "function" ? parseSurveyCoord(row.coord) : null;
          if (!parsed) return;
          const rPolda = row.poldaKey || (row.kota ? kotaPolda(row.kota) : "");
          if (!matchPolresRowScope(row.kota, row.polres, rPolda, scope)) return;
          const ymd = typeof surveyRowYmd === "function" ? surveyRowYmd(row) : (row.kegiatanDate || "");
          if (!mapDbRowMatchesPeriod(ymd, selYear, selMonth, true)) return;
          const tk = row.tingkat === "GN" ? "GN" : row.tingkat === "AG" ? "AG" : "PG";
          const rKind = gangguanRawanKind(row.rawan);
          const ymdStr = ymd || (row.at ? new Date(row.at).toISOString().slice(0, 10) : "");
          const dt = formatMapDateShort(ymdStr);
          const roadTitle = cleanMapRoadText(row.road) || row.rawan || ("Laporan Gangguan #" + row.id);
          const detailStr = [row.penyebab || row.faktor, row.detail].filter(Boolean).join(" · ");
          const chips = [];
          if (row.rawan) chips.push({ text: row.rawan, tone: rKind === "blackspot" ? "is-md" : "is-lb" });
          if (row.jenis) chips.push({ text: row.jenis, tone: "" });
          if (row.officer) chips.push({ text: row.officer, tone: "is-ok" });
          counts.gangguan += 1;
          gangguanTiers[tk] = (gangguanTiers[tk] || 0) + 1;
          if (rKind) {
            counts.rawan += 1;
            rawanCounts[rKind] = (rawanCounts[rKind] || 0) + 1;
          }
          const polName = typeof surveyRowPolresName === "function" ? surveyRowPolresName(row) : (row.polres || row.kota || "");
          items.push({
            uid: "OP-" + row.id,
            rawId: row.id,
            cat: "gangguan",
            tingkat: tk,
            rawanKind: rKind,
            rawanLabel: row.rawan || "",
            badge: "Gangguan · " + tk,
            color: rKind === "blackspot" ? "#e11d48" : (rKind === "macet" ? "#f59e0b" : "#f97316"),
            icon: "fa-triangle-exclamation",
            title: roadTitle,
            subLoc: (polName ? polName + " · " : "") + "#" + row.id + " · " + parsed.lat.toFixed(4) + ", " + parsed.lng.toFixed(4),
            sub: [polName, row.rawan || row.jenis || "Survei", row.penyebab || row.faktor, dt].filter(Boolean).join(" · "),
            detailMain: detailStr || (row.rawan || "Laporan gangguan lapangan"),
            chips,
            dateText: dt || "—",
            searchBlob: [roadTitle, polName, row.rawan, row.penyebab, row.faktor, row.detail, row.officer, tk, dt, row.id].filter(Boolean).join(" ").toLowerCase(),
            lng: parsed.lng,
            lat: parsed.lat,
            rawRow: row
          });
        });
      }

      const stRowLookup = new Map();
      if (typeof strategicObjects !== "undefined" && Array.isArray(strategicObjects)) {
        strategicObjects.forEach((sRow) => {
          if (sRow && sRow.id != null) stRowLookup.set("ST-" + sRow.id, sRow);
        });
      }

      const stratFacCounts = { obvit: new Map(), wisata: new Map(), ibadah: new Map() };
      const gisCatLookup = { obv: "obvit", wisata: "wisata", ibadah: "ibadah" };
      Object.entries(gisCatLookup).forEach(([kind, catKey]) => {
        const list = Array.isArray(gisGroups[kind]) ? gisGroups[kind] : [];
        const metaCat = POLRES_SPLIT_CATS.find((c) => c.key === catKey) || POLRES_SPLIT_CATS[1];
        const kindMeta = GIS_KIND[kind] || GIS_KIND.kota;
        list.forEach((entry, idx) => {
          if (!entry || !entry.gisPoint) return;
          if (!matchPolresRowScope(entry.kota, entry.polres, entry.mapPolda, scope)) return;
          const pt = entry.gisPoint;
          if (!Number.isFinite(Number(pt.lng)) || !Number.isFinite(Number(pt.lat))) return;
          const isCent = Boolean(pt.isCentroid || GIS_CENTROID_LAYERS[kind]);
          const roadTxt = !isCent ? (cleanMapRoadText(pt.nama_jalan) || pt.kota || "") : "Centroid wilayah";
          const dtTxt = pt.tanggal ? formatMapDateShort(pt.tanggal) : "—";
          const stRow = stRowLookup.get(String(pt.id || ""));
          const jf = String((stRow && stRow.jenisFasilitas) || pt.jenisFasilitas || "").trim();
          const subKat = String((stRow && stRow.subKategori) || pt.subKategori || (typeof strategicInferSubKategori === "function" ? strategicInferSubKategori(catKey, "", jf) : "")).trim();
          const fMeta = typeof strategicFacilityMeta === "function" ? strategicFacilityMeta(jf, catKey) : { icon: metaCat.icon };
          const chips = [];
          if (pt.status) chips.push({ text: pt.status, tone: /siaga|rawan/i.test(pt.status) ? "is-lb" : "is-ok" });
          if (stRow && stRow.jamOperasional) chips.push({ text: stRow.jamOperasional, tone: "" });
          if (stRow && stRow.kapasitasOrang) chips.push({ text: "Kap. " + hudNum(stRow.kapasitasOrang), tone: "" });
          const titleStr = pt.title || (kindMeta.label || "Lokasi");
          const detailStr = stRow
            ? [subKat, stRow.pengelola, stRow.detail].filter(Boolean).join(" · ")
            : (pt.desc || roadTxt || kindMeta.label);
          counts[catKey] += 1;
          if (jf) stratFacCounts[catKey].set(jf, (stratFacCounts[catKey].get(jf) || 0) + 1);
          const stPolName = entry.kota || entry.polres || "";
          items.push({
            uid: "GIS-" + kind + "-" + (pt.id || idx),
            rawId: pt.id || "",
            cat: catKey,
            subKategori: subKat,
            jenisFasilitas: jf,
            badge: jf ? (metaCat.badge + " · " + jf) : (kindMeta.label || metaCat.badge),
            color: metaCat.color,
            icon: fMeta.icon || metaCat.icon,
            title: titleStr,
            subLoc: (stPolName && scope && (!scope.polres || scope.polres === "all") ? stPolName + " · " : "") + (roadTxt ? roadTxt + " · " : "") + Number(pt.lat).toFixed(4) + ", " + Number(pt.lng).toFixed(4),
            sub: [stPolName, roadTxt, pt.status || (dtTxt !== "—" ? dtTxt : "") || pt.desc].filter(Boolean).join(" · "),
            detailMain: detailStr || "Titik terpetakan",
            chips,
            dateText: dtTxt,
            searchBlob: [titleStr, stPolName, roadTxt, subKat, jf, detailStr, pt.status, kindMeta.label, dtTxt, pt.id].filter(Boolean).join(" ").toLowerCase(),
            lng: Number(pt.lng),
            lat: Number(pt.lat),
            entry
          });
        });
      });

      if (mapHudLakaPins && mapHudLakaPins.ok && mapHudLakaPinsKey === scopeKey && Array.isArray(mapHudLakaPins.points)) {
        const placeName = (!scope || !scope.polres || scope.polres === "all")
          ? mapBorderLabel((scope && scope.polda) || "Wilayah")
          : displayPolresName(scope.polres);
        mapHudLakaPins.points.forEach((pt) => {
          if (!pt || pt.length < 3) return;
          const lng = Number(pt[1]);
          const lat = Number(pt[2]);
          if (!Number.isFinite(lng) || !Number.isFinite(lat)) return;
          const md = Number(pt[3]) || 0;
          const rawDate = pt[4] || "";
          const rawRoad = cleanMapRoadText(pt[5] || "");
          const rawTingkat = String(pt[6] || "").trim();
          const lb = Number(pt[7]) || 0;
          const lr = Number(pt[8]) || 0;
          const dtTxt = rawDate ? formatMapDateShort(rawDate) : "—";
          const titleStr = rawRoad || ("Titik Kecelakaan #" + pt[0]);
          const chips = [];
          if (md > 0) chips.push({ text: md + " MD", tone: "is-md" });
          if (lb > 0) chips.push({ text: lb + " LB", tone: "is-lb" });
          if (lr > 0) chips.push({ text: lr + " LR", tone: "" });
          if (!md && !lb && !lr) chips.push({ text: "Nihil Korban Berat", tone: "is-ok" });
          const detailStr = [rawTingkat ? ("Tingkat: " + rawTingkat) : "Kejadian Laka IRSMS", "ID #" + pt[0]].join(" · ");
          counts.laka += 1;
          items.push({
            uid: "LAKA-" + pt[0],
            rawId: String(pt[0]),
            cat: "laka",
            badge: md > 0 ? ("Laka · " + md + " MD") : "Laka IRSMS",
            color: "#ef4444",
            icon: "fa-car-burst",
            title: titleStr,
            subLoc: "#" + pt[0] + " · " + placeName + " · " + lat.toFixed(4) + ", " + lng.toFixed(4),
            sub: placeName + (md > 0 ? (" · " + md + " MD") : "") + " · " + lat.toFixed(4) + ", " + lng.toFixed(4),
            detailMain: detailStr,
            chips,
            dateText: dtTxt,
            searchBlob: [titleStr, placeName, rawTingkat, detailStr, dtTxt, pt[0], md + " md"].filter(Boolean).join(" ").toLowerCase(),
            lng,
            lat,
            md
          });
        });
      }

      const total = counts.gangguan + counts.obvit + counts.wisata + counts.ibadah + counts.laka;
      return { items, counts, gangguanTiers, rawanCounts, stratFacCounts, total };
    }

    function polresSplitRowMatches(item) {
      if (!item) return false;
      if (polresSplitIsAll()) return true;
      if (item.cat === "gangguan") {
        if (!polresSplitCats.has("gangguan")) return false;
        const matchTier = polresSplitGangguanSub.has(item.tingkat);
        const matchRawan = !item.rawanKind || polresSplitRawanSub.has(item.rawanKind);
        return matchTier && matchRawan;
      }
      if (!polresSplitCats.has(item.cat)) return false;
      if (polresSplitStratFac[item.cat]) {
        const jf = String(item.jenisFasilitas || "").trim();
        return jf ? polresSplitStratFac[item.cat].has(jf) : true;
      }
      return true;
    }

    function countDisplayedPolresMapPoints(data) {
      if (!data || !Array.isArray(data.items)) return 0;
      if (polresSplitPinsCleared) return 0;
      if (polresSplitIsAll()) return data.total;
      let sum = 0;
      data.items.forEach((it) => { if (polresSplitRowMatches(it)) sum += 1; });
      return sum;
    }

    function polresSplitGangguanFilterSuffix() {
      const parts = [];
      if (polresSplitGangguanSub.size > 0 && polresSplitGangguanSub.size < 3) {
        parts.push([...polresSplitGangguanSub].join("/"));
      }
      if (polresSplitRawanSub.size > 0 && polresSplitRawanSub.size < POLRES_SPLIT_ALL_RAWAN_KEYS.length) {
        parts.push(
          polresSplitRawanSub.size <= 2
            ? [...polresSplitRawanSub].map((rk) => (GANGGUAN_RAWAN_KINDS.find((r) => r.key === rk) || {}).short || rk).join("/")
            : (polresSplitRawanSub.size + " Status")
        );
      }
      return parts.length ? (" (" + parts.join(" · ") + ")") : "";
    }

    function polresSplitStratFilterSuffix(catKey) {
      const fSet = polresSplitStratFac[catKey];
      if (!fSet || !fSet.size) return "";
      const list = [...fSet];
      return " (" + (list.length <= 2 ? list.join("/") : (list.length + " Fasilitas")) + ")";
    }

    function polresSplitFilterSummaryText(data) {
      if (!data) return "Semua (0)";
      const totalShown = countDisplayedPolresMapPoints(data);
      if (polresSplitIsAll()) return "Semua (" + hudNum(data.total) + ")";
      if (polresSplitCats.size === 0) return "Pilih Kategori (0)";
      if (polresSplitCats.size === 1) {
        const only = [...polresSplitCats][0];
        if (only === "gangguan") {
          const suf = polresSplitGangguanFilterSuffix();
          return "Gangguan" + (suf ? suf : "") + " (" + hudNum(totalShown) + ")";
        }
        const meta = POLRES_SPLIT_CATS.find((c) => c.key === only);
        const fSuf = polresSplitStratFilterSuffix(only);
        return (meta ? meta.label : "1 Kategori") + fSuf + " (" + hudNum(totalShown) + ")";
      }
      return polresSplitCats.size + " Kategori (" + hudNum(totalShown) + ")";
    }

    function syncPolresMapCounter(cachedData) {
      const counterEl = document.getElementById("polresMapCounter");
      if (!counterEl) return;
      const active = isPolresSplitActive();
      counterEl.classList.toggle("hidden-section", !active);
      if (!active) return;
      const data = cachedData || polresSplitCached || collectPolresSplitItems(mapHudScope());
      const shown = countDisplayedPolresMapPoints(data);
      const catLabel = polresSplitIsAll()
        ? ""
        : polresSplitCats.size === 0
          ? " · Tidak ada kategori dipilih"
          : (" · " + [...polresSplitCats].map((k) => {
            if (k === "gangguan") {
              return "Gangguan" + polresSplitGangguanFilterSuffix();
            }
            const base = (POLRES_SPLIT_CATS.find((c) => c.key === k) || {}).badge || k;
            return base + polresSplitStratFilterSuffix(k);
          }).join(" + "));
      counterEl.textContent = hudNum(shown) + " titik tampil di peta" + catLabel;
    }

    function buildPolresDonutSvg(counts, total, dataRef) {
      const radius = 32;
      const circ = 2 * Math.PI * radius;
      let offset = 0;
      const segs = [];
      const isAll = polresSplitIsAll();
      if (total > 0) {
        POLRES_SPLIT_CATS.forEach((cat) => {
          const val = counts[cat.key] || 0;
          if (!val) return;
          const len = (val / total) * circ;
          const active = isAll || polresSplitCats.has(cat.key);
          segs.push(
            '<circle cx="42" cy="42" r="' + radius + '" fill="none" stroke="' + cat.color + '" stroke-width="10" '
            + 'stroke-dasharray="' + len.toFixed(2) + ' ' + circ.toFixed(2) + '" '
            + 'stroke-dashoffset="' + (-offset).toFixed(2) + '" '
            + 'stroke-linecap="butt" opacity="' + (active ? "1" : "0.2") + '"/>'
          );
          offset += len;
        });
      }
      const trackColor = document.getElementById("viewMap")?.classList.contains("is-dark")
        ? "rgba(56, 189, 248, 0.12)"
        : "rgba(148, 163, 184, 0.22)";
      const shownTotal = dataRef ? countDisplayedPolresMapPoints(dataRef) : total;
      return '<div class="psp-donut-wrap">'
        + '<svg class="psp-donut-svg" viewBox="0 0 84 84" aria-hidden="true">'
        + '<circle cx="42" cy="42" r="' + radius + '" fill="none" stroke="' + trackColor + '" stroke-width="10" />'
        + segs.join("")
        + '</svg>'
        + '<div class="psp-donut-center"><b>' + hudNum(shownTotal) + '</b><span>' + (isAll ? "TOTAL" : "FILTER") + '</span></div>'
        + '</div>';
    }

    function filterPolresSplitRows(items) {
      const catRows = polresSplitIsAll() ? items : items.filter(polresSplitRowMatches);
      const q = String(polresSplitSearch || "").trim().toLowerCase();
      if (!q) return catRows;
      return catRows.filter((it) => it.searchBlob && it.searchBlob.includes(q));
    }

    function buildPolresTableBodyHtml(filtered, place) {
      const maxDom = 200;
      const shownRows = filtered.slice(0, maxDom);
      if (!shownRows.length) {
        const emptyMsg = polresSplitSearch
          ? ('Tidak ada data yang cocok dengan pencarian "' + esc(polresSplitSearch) + '".')
          : polresSplitCats.size === 0
            ? 'Belum ada kategori yang dipilih. Pilih kategori di atas atau klik "Semua" untuk menampilkan titik.'
            : ('Belum ada titik koordinat untuk kategori ini di ' + esc(place) + '.');
        return '<tr><td colspan="5" class="psp-empty">'
          + '<i class="fa-regular fa-map" style="display:block;font-size:1.3rem;margin-bottom:0.35rem;opacity:.6"></i>'
          + emptyMsg
          + '</td></tr>';
      }
      const rowsHtml = shownRows.map((it, idx) => {
        const isAct = polresSplitSelectedUid && polresSplitSelectedUid === it.uid;
        const chipsHtml = Array.isArray(it.chips) && it.chips.length
          ? '<div class="psp-detail-chips">' + it.chips.map((c) => '<span class="psp-vchip ' + esc(c.tone || "") + '">' + esc(c.text) + '</span>').join("") + '</div>'
          : "";
        return '<tr class="psp-tr' + (isAct ? " is-active" : "") + '" data-psp-uid="' + esc(it.uid) + '" style="--psp-c:' + it.color + '" tabindex="0" title="Klik untuk fokus di peta">'
          + '<td class="psp-td-no">' + (idx + 1) + '</td>'
          + '<td class="psp-td-loc">'
          + '  <div class="psp-cell-main">' + esc(it.title) + '</div>'
          + '  <div class="psp-cell-sub">' + esc(it.subLoc || "Koordinat peta") + '</div>'
          + '</td>'
          + '<td class="psp-td-cat"><span class="psp-item-tag"><i class="fa-solid ' + it.icon + '"></i>' + esc(it.badge) + '</span></td>'
          + '<td class="psp-td-detail"><div class="psp-detail-main">' + esc(it.detailMain || "—") + '</div>' + chipsHtml + '</td>'
          + '<td class="psp-td-date">' + esc(it.dateText || "—") + '</td>'
          + '</tr>';
      }).join("");
      const footNote = filtered.length > maxDom
        ? '<tr><td colspan="5" class="psp-table-foot-note">Menampilkan ' + maxDom + ' dari ' + hudNum(filtered.length) + ' data. Gunakan kolom pencarian atau filter kategori untuk mempersempit.</td></tr>'
        : "";
      return rowsHtml + footNote;
    }

    function updatePolresTableBodyOnly() {
      const panel = document.getElementById("polresSplitPanel");
      if (!panel || !polresSplitCached) return;
      const scope = mapHudScope();
      const place = (!scope || !scope.polres || scope.polres === "all")
        ? mapBorderLabel((scope && scope.polda) || "Wilayah")
        : displayPolresName(scope.polres);
      const filtered = filterPolresSplitRows(polresSplitCached.items);
      const tbody = document.getElementById("pspTableBody");
      const cntEl = document.getElementById("pspListCount");
      const clrBtn = document.getElementById("pspSearchClear");
      if (tbody) tbody.innerHTML = buildPolresTableBodyHtml(filtered, place);
      if (cntEl) cntEl.textContent = hudNum(filtered.length) + " data";
      if (clrBtn) clrBtn.classList.toggle("hidden-section", !polresSplitSearch);
    }

    function renderPolresSplitPanel(preserveScroll) {
      const panel = document.getElementById("polresSplitPanel");
      if (!panel || !isPolresSplitActive()) return;
      const prevWrap = panel.querySelector(".psp-table-wrap");
      const savedScroll = preserveScroll && prevWrap ? prevWrap.scrollTop : 0;

      const scope = mapHudScope();
      const data = collectPolresSplitItems(scope);
      polresSplitCached = data;
      syncPolresMapCounter(data);

      const live = fetchWilayahBriefLive(scope, scope.polda, scope.polres);
      const primary = live && live.primary ? live.primary : null;
      const isPoldaWide = !scope.polres || scope.polres === "all";
      const poldaLabel = mapBorderLabel(scope.polda);
      const place = isPoldaWide ? poldaLabel : displayPolresName(scope.polres);
      const scopeSubtitlePrefix = isPoldaWide ? "Semua Polres" : poldaLabel;
      const monthSel = document.getElementById("mapMonth");
      const monthText = monthSel && monthSel.selectedOptions[0] ? monthSel.selectedOptions[0].textContent : "Semua";
      const valCompact = (n) => (live ? hudCompact(n || 0) : "—");
      const lakaCount = live ? (Number(live.laka) || (primary && primary.laka ? Number(primary.laka.total) || 0 : 0)) : 0;
      const mdCount = live ? (Number(live.md) || (primary && primary.laka ? Number(primary.laka.md) || 0 : 0)) : 0;
      const tilangCount = live ? (Number(live.tilang) || (primary && primary.langgar ? Number(primary.langgar.total) || 0 : 0)) : 0;

      const isAll = polresSplitIsAll();
      const tiers = data.gangguanTiers || { PG: 0, AG: 0, GN: 0 };
      const rCounts = data.rawanCounts || {};
      const gangguanParentChk = polresSplitCats.has("gangguan")
        && polresSplitGangguanSub.size === 3
        && polresSplitRawanSub.size === POLRES_SPLIT_ALL_RAWAN_KEYS.length;
      const sFacCounts = data.stratFacCounts || {};
      const multiMenuOpts = ''
        + '<label class="psp-multi-opt" data-psp-mopt="all">'
        + '  <span class="psp-multi-opt-l"><input type="checkbox" data-psp-mchk="all"' + (isAll ? " checked" : "") + '><span>Semua Kategori</span></span>'
        + '  <b>' + hudNum(data.total) + '</b>'
        + '</label>'
        + '<div class="psp-multi-sep"></div>'
        + POLRES_SPLIT_CATS.map((c) => {
          const chk = c.key === "gangguan"
            ? gangguanParentChk
            : (polresSplitCats.has(c.key) && !polresSplitStratFac[c.key]);
          let subRows = "";
          if (c.key === "gangguan") {
            const tierRows = POLRES_SPLIT_GANGGUAN_TIERS.map((tr) => {
              const sChk = polresSplitCats.has("gangguan") && polresSplitGangguanSub.has(tr.key);
              return '<label class="psp-multi-opt is-sub" data-psp-mopt="gsub:' + tr.key + '">'
                + '<span class="psp-multi-opt-l"><input type="checkbox" data-psp-gsubchk="' + tr.key + '"' + (sChk ? " checked" : "") + '><i class="psp-multi-dot" style="background:' + tr.color + '"></i><span>' + esc(tr.label) + '</span></span>'
                + '<b>' + hudNum(tiers[tr.key] || 0) + '</b>'
                + '</label>';
            }).join("");
            const rawanRows = GANGGUAN_RAWAN_KINDS.map((rk) => {
              const rChk = polresSplitCats.has("gangguan") && polresSplitRawanSub.has(rk.key);
              return '<label class="psp-multi-opt is-sub" data-psp-mopt="rsub:' + rk.key + '">'
                + '<span class="psp-multi-opt-l"><input type="checkbox" data-psp-rsubchk="' + rk.key + '"' + (rChk ? " checked" : "") + '><i class="psp-multi-dot" style="background:' + rk.color + '"></i><span>' + esc(rk.label) + '</span></span>'
                + '<b>' + hudNum(rCounts[rk.key] || 0) + '</b>'
                + '</label>';
            }).join("");
            subRows = '<div class="psp-multi-subhead">Tingkat Gangguan</div>' + tierRows
              + '<div class="psp-multi-subhead">Status Gangguan</div>' + rawanRows;
          } else if (sFacCounts[c.key] && sFacCounts[c.key].size > 0) {
            const facList = [...sFacCounts[c.key].entries()].sort((a, b) => b[1] - a[1]);
            const curSet = polresSplitStratFac[c.key];
            subRows = '<div class="psp-multi-subhead">Satuan Fasilitas</div>'
              + facList.map(([jf, cnt]) => {
                const fChk = polresSplitCats.has(c.key) && (!curSet || curSet.has(jf));
                return '<label class="psp-multi-opt is-sub" data-psp-mopt="fsub:' + esc(c.key) + ':' + esc(jf) + '">'
                  + '<span class="psp-multi-opt-l"><input type="checkbox" data-psp-fchk="' + esc(c.key) + '::' + esc(jf) + '"' + (fChk ? " checked" : "") + '><i class="psp-multi-dot" style="background:' + c.color + '"></i><span>' + esc(jf) + '</span></span>'
                  + '<b>' + hudNum(cnt) + '</b>'
                  + '</label>';
              }).join("");
          }
          return '<label class="psp-multi-opt" data-psp-mopt="' + c.key + '">'
            + '<span class="psp-multi-opt-l"><input type="checkbox" data-psp-mchk="' + c.key + '"' + (chk ? " checked" : "") + '><i class="psp-multi-dot" style="background:' + c.color + '"></i><span>' + esc(c.label) + '</span></span>'
            + '<b>' + hudNum(data.counts[c.key] || 0) + '</b>'
            + '</label>'
            + subRows;
        }).join("");

      const maxBar = Math.max(1, ...POLRES_SPLIT_CATS.map((c) => data.counts[c.key] || 0));
      const barsHtml = POLRES_SPLIT_CATS.map((c) => {
        const val = data.counts[c.key] || 0;
        const pct = val > 0 ? Math.max(6, Math.round((val / maxBar) * 100)) : 0;
        const isActive = !isAll && polresSplitCats.has(c.key);
        if (c.key === "gangguan") {
          const bsCnt = rCounts.blackspot || 0;
          const tsCnt = rCounts.macet || 0;
          const rwCnt = Math.max(0, val - bsCnt - tsCnt);
          const bsOn = !isAll && polresSplitCats.has("gangguan") && polresSplitRawanSub.size < POLRES_SPLIT_ALL_RAWAN_KEYS.length && polresSplitRawanSub.has("blackspot");
          const tsOn = !isAll && polresSplitCats.has("gangguan") && polresSplitRawanSub.size < POLRES_SPLIT_ALL_RAWAN_KEYS.length && polresSplitRawanSub.has("macet");
          const rwOn = !isAll && polresSplitCats.has("gangguan") && polresSplitRawanSub.size < POLRES_SPLIT_ALL_RAWAN_KEYS.length && ["rawanlaka", "rawanlambat", "rawanlanggar", "rawanpidana", "rawanbencana"].some((k) => polresSplitRawanSub.has(k));
          const tierPills = POLRES_SPLIT_GANGGUAN_TIERS.map((tr) => {
            const tierOn = !isAll && polresSplitCats.has("gangguan") && polresSplitGangguanSub.size < 3 && polresSplitGangguanSub.has(tr.key);
            return '<em class="psp-pill is-tier' + (tierOn ? " is-on" : "") + '" style="--pill-c:' + tr.color + '" data-psp-gsub="' + tr.key + '" title="Filter ' + esc(tr.label) + '">' + tr.short + " " + hudNum(tiers[tr.key] || 0) + '</em>';
          }).join("");
          const statusPills = ''
            + '<em class="psp-pill is-status' + (bsOn ? " is-on" : "") + '" style="--pill-c:#e11d48" data-psp-rsub="blackspot" title="Filter Black Spot">BS ' + hudNum(bsCnt) + '</em>'
            + '<em class="psp-pill is-status' + (tsOn ? " is-on" : "") + '" style="--pill-c:#f59e0b" data-psp-rsub="macet" title="Filter Trouble Spot">TS ' + hudNum(tsCnt) + '</em>'
            + '<em class="psp-pill is-status' + (rwOn ? " is-on" : "") + '" style="--pill-c:#38bdf8" data-psp-rsub="_rawanOther" title="Filter Zona Rawan">Rawan ' + hudNum(rwCnt) + '</em>';
          return '<button type="button" class="psp-bar-btn is-gangguan-hero' + (isActive ? " is-active" : "") + '" data-psp-cat="gangguan" style="--psp-c:' + c.color + '" title="Klik untuk filter semua Data Gangguan">'
            + '<div class="psp-bar-top">'
            + '  <span><i class="fa-solid ' + c.icon + '" style="color:' + c.color + ';margin-right:5px"></i>Data Gangguan <small class="psp-bar-tag">BS · TS · Rawan</small></span>'
            + '  <b>' + hudNum(val) + '</b>'
            + '</div>'
            + '<div class="psp-bar-track"><div class="psp-bar-fill" style="width:' + pct + '%"></div></div>'
            + '<div class="psp-bar-sub is-unified">'
            + '  <span class="psp-sub-grp"><label>Tingkat</label>' + tierPills + '</span>'
            + '  <span class="psp-sub-sep" aria-hidden="true"></span>'
            + '  <span class="psp-sub-grp"><label>Status</label>' + statusPills + '</span>'
            + '</div>'
            + '</button>';
        }
        const facMap = sFacCounts[c.key];
        const topFacs = facMap ? [...facMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4) : [];
        const curFacSet = polresSplitStratFac[c.key];
        const facPillsHtml = topFacs.length
          ? '<div class="psp-bar-sub is-strat-fac">'
            + topFacs.map(([jf, fCnt]) => {
              const facOn = !isAll && polresSplitCats.has(c.key) && Boolean(curFacSet && curFacSet.has(jf));
              return '<em class="psp-pill is-fac' + (facOn ? " is-on" : "") + '" style="--pill-c:' + c.color + '" data-psp-fac="' + esc(c.key) + '::' + esc(jf) + '" title="Filter ' + esc(jf) + '">' + esc(jf) + ' ' + hudNum(fCnt) + '</em>';
            }).join("")
            + '</div>'
          : "";
        return '<button type="button" class="psp-bar-btn' + (isActive ? " is-active" : "") + '" data-psp-cat="' + c.key + '" style="--psp-c:' + c.color + '" title="Klik untuk filter ' + esc(c.label) + '">'
          + '<div class="psp-bar-top"><span><i class="fa-solid ' + c.icon + '" style="color:' + c.color + ';margin-right:4px"></i>' + esc(c.label) + '</span><b>' + hudNum(val) + '</b></div>'
          + '<div class="psp-bar-track"><div class="psp-bar-fill" style="width:' + pct + '%"></div></div>'
          + facPillsHtml
          + '</button>';
      }).join("");

      const filtered = filterPolresSplitRows(data.items);
      const tbodyHtml = buildPolresTableBodyHtml(filtered, place);

      panel.innerHTML = ''
        + '<div class="psp-head">'
        + '  <div class="psp-head-left">'
        + '    <div class="psp-head-ic"><i class="fa-solid fa-location-crosshairs"></i></div>'
        + '    <div class="psp-head-title">'
        + '      <h3 title="' + esc(place) + '">' + esc(place) + '</h3>'
        + '      <p>' + esc(scopeSubtitlePrefix) + ' · ' + esc(scope.year) + ' · ' + esc(monthText) + ' · ' + hudNum(data.total) + ' titik</p>'
        + '    </div>'
        + '  </div>'
        + '  <div class="psp-head-actions">'
        + '    <div class="psp-multi-wrap" id="pspCatMultiWrap">'
        + '      <button type="button" id="pspCatMultiBtn" class="psp-multi-btn" aria-haspopup="true" aria-expanded="' + (polresSplitMenuOpen ? "true" : "false") + '" title="Pilih satu atau beberapa kategori">'
        + '        <i class="fa-solid fa-sliders"></i><span>' + esc(polresSplitFilterSummaryText(data)) + '</span><i class="fa-solid fa-chevron-down" style="font-size:9px;opacity:.7"></i>'
        + '      </button>'
        + '      <div id="pspCatMultiMenu" class="psp-multi-menu' + (polresSplitMenuOpen ? "" : " hidden-section") + '" role="group" aria-label="Filter multi-kategori">' + multiMenuOpts + '</div>'
        + '    </div>'
        + '    <button type="button" id="pspFullMapBtn" class="psp-full-btn" title="Tampilkan peta layar penuh"><i class="fa-solid fa-expand"></i><span>Peta Penuh</span></button>'
        + '  </div>'
        + '</div>'
        + '<div class="psp-metrics">'
        + '  <div class="psp-metric-pill"><span>Penduduk</span><strong>' + esc(valCompact(live && live.people)) + '</strong></div>'
        + '  <div class="psp-metric-pill"><span>Kendaraan</span><strong>' + esc(valCompact(live && live.vehicles)) + '</strong></div>'
        + '  <div class="psp-metric-pill"><span>Laka &amp; MD</span><strong>' + esc(live ? (hudCompact(lakaCount) + " (" + hudNum(mdCount) + " MD)") : "—") + '</strong></div>'
        + '  <div class="psp-metric-pill"><span>Pelanggaran</span><strong>' + esc(valCompact(tilangCount)) + '</strong></div>'
        + '</div>'
        + '<div class="psp-visual-row">'
        + '  <div class="psp-donut-card">' + buildPolresDonutSvg(data.counts, data.total, data) + '</div>'
        + '  <div class="psp-bars-card">' + barsHtml + '</div>'
        + '</div>'
        + '<div class="psp-list-head">'
        + '  <div class="psp-list-head-l"><h4>Daftar Lokasi</h4><span id="pspListCount" class="psp-list-count">' + hudNum(filtered.length) + ' data</span></div>'
        + '  <div class="psp-search-box">'
        + '    <i class="fa-solid fa-magnifying-glass"></i>'
        + '    <input type="search" id="pspTableSearch" class="psp-search-input" value="' + esc(polresSplitSearch) + '" placeholder="Cari jalan, objek, petugas..." aria-label="Cari data lokasi">'
        + '    <button type="button" id="pspSearchClear" class="psp-search-clear' + (polresSplitSearch ? "" : " hidden-section") + '" title="Hapus pencarian" aria-label="Hapus pencarian"><i class="fa-solid fa-xmark"></i></button>'
        + '  </div>'
        + '  <div class="psp-list-tools">'
        + '    <button type="button" class="psp-tool-btn" data-psp-act="all" title="Tampilkan semua pin"><i class="fa-regular fa-eye"></i> Semua</button>'
        + '    <button type="button" class="psp-tool-btn" data-psp-act="clear" title="Bersihkan pin sementara"><i class="fa-regular fa-eye-slash"></i> Bersihkan</button>'
        + '    <button type="button" class="psp-tool-btn" data-psp-act="drawer" title="Buka Master Data lengkap"><i class="fa-solid fa-layer-group"></i> Master</button>'
        + '  </div>'
        + '</div>'
        + '<div class="psp-table-wrap">'
        + '  <table class="psp-table">'
        + '    <thead><tr><th>#</th><th>Lokasi / Nama Jalan</th><th>Kategori</th><th>Rincian &amp; Keterangan</th><th>Tanggal</th></tr></thead>'
        + '    <tbody id="pspTableBody">' + tbodyHtml + '</tbody>'
        + '  </table>'
        + '</div>';

      if (savedScroll > 0) {
        const nextWrap = panel.querySelector(".psp-table-wrap");
        if (nextWrap) nextWrap.scrollTop = savedScroll;
      }
    }

    function syncPolresSplitMode() {
      const view = document.getElementById("viewMap");
      const panel = document.getElementById("polresSplitPanel");
      const reopenBtn = document.getElementById("polresSplitReopenBtn");
      const polda = (document.getElementById("mapPolda") || {}).value || "all";
      const polres = (document.getElementById("mapPolres") || {}).value || "all";
      const inRegion = polda !== "all";
      const active = inRegion && !polresSplitSuppressed;

      if (inRegion) {
        handlePolresSelectionSplitReset(polda, polres);
      } else {
        polresSplitSuppressed = false;
        polresSplitResetAllCats();
        polresSplitMenuOpen = false;
        polresSplitPinsCleared = false;
        polresSplitLastScopeKey = "";
      }

      if (view) view.classList.toggle("is-polres-split", active);
      if (panel) panel.setAttribute("aria-hidden", active ? "false" : "true");
      if (reopenBtn) {
        reopenBtn.classList.toggle("hidden-section", !(inRegion && polresSplitSuppressed));
      }

      const changed = active !== polresSplitLastWasActive;
      polresSplitLastWasActive = active;

      if (active) {
        ensureMapLakaPins(mapHudScope());
        renderPolresSplitPanel(false);
        if (changed) {
          const fitTargetPolres = polres !== "all" ? polres : "";
          if (typeof setNewsFeedOpen === "function") setNewsFeedOpen(false, true, true);
          if (map && typeof map.resize === "function") {
            requestAnimationFrame(() => {
              map.resize();
              fitPoldaGeo(polda, fitTargetPolres);
            });
            setTimeout(() => {
              if (map && isPolresSplitActive()) {
                map.resize();
                fitPoldaGeo(polda, fitTargetPolres);
              }
            }, 220);
          }
        }
      } else {
        syncPolresMapCounter(null);
        if (changed && map && typeof map.resize === "function") {
          requestAnimationFrame(() => map.resize());
          setTimeout(() => { if (map) map.resize(); }, 200);
        }
      }
    }

    function openPolresSplitItem(uid) {
      if (!uid || !polresSplitCached) return;
      const item = polresSplitCached.items.find((it) => it.uid === uid);
      if (!item || !map) return;
      polresSplitSelectedUid = uid;
      renderPolresSplitPanel(true);

      const zoomTarget = Math.max(map.getZoom ? map.getZoom() : 12, 13.8);
      if (typeof map.jumpTo === "function") {
        map.jumpTo({ center: [item.lng, item.lat], zoom: zoomTarget });
      }
      if (item.cat === "gangguan" && item.rawRow) {
        openOperatorReportPopup(item.rawRow);
      } else if (item.cat === "laka") {
        const sc = mapHudScope() || {};
        openPoint({
          id: String(item.rawId),
          gisKind: "laka",
          title: item.title,
          desc: item.sub,
          kota: (!sc.polres || sc.polres === "all") ? mapBorderLabel(sc.polda || "") : displayPolresName(sc.polres),
          lng: item.lng,
          lat: item.lat,
          photo: GIS_PHOTO.laka
        }, null);
      } else if (item.entry && item.entry.gisPoint) {
        openPoint(item.entry.gisPoint, item.entry);
      }
    }

    function initPolresSplitView() {
      const panel = document.getElementById("polresSplitPanel");
      const reopenBtn = document.getElementById("polresSplitReopenBtn");
      if (panel && panel.dataset.bound !== "1") {
        panel.dataset.bound = "1";
        panel.addEventListener("input", (event) => {
          const inp = event.target.closest("#pspTableSearch");
          if (!inp) return;
          polresSplitSearch = inp.value || "";
          updatePolresTableBodyOnly();
        });
        panel.addEventListener("change", (event) => {
          const rsub = event.target.closest("[data-psp-rsubchk]");
          if (rsub) {
            polresSplitSkipDocClose = true;
            setTimeout(() => { polresSplitSkipDocClose = false; }, 0);
            polresSplitToggleRawanSub(rsub.getAttribute("data-psp-rsubchk") || "", true);
            polresSplitPinsCleared = false;
            polresSplitMenuOpen = true;
            applyGisScope();
            renderPolresSplitPanel(false);
            return;
          }
          const gsub = event.target.closest("[data-psp-gsubchk]");
          if (gsub) {
            polresSplitSkipDocClose = true;
            setTimeout(() => { polresSplitSkipDocClose = false; }, 0);
            polresSplitToggleGangguanSub(gsub.getAttribute("data-psp-gsubchk") || "", true);
            polresSplitPinsCleared = false;
            polresSplitMenuOpen = true;
            applyGisScope();
            renderPolresSplitPanel(false);
            return;
          }
          const fsub = event.target.closest("[data-psp-fchk]");
          if (fsub) {
            polresSplitSkipDocClose = true;
            setTimeout(() => { polresSplitSkipDocClose = false; }, 0);
            const parts = String(fsub.getAttribute("data-psp-fchk") || "").split("::");
            polresSplitToggleStratFac(parts[0] || "", parts.slice(1).join("::"), true);
            polresSplitPinsCleared = false;
            polresSplitMenuOpen = true;
            applyGisScope();
            renderPolresSplitPanel(false);
            return;
          }
          const mchk = event.target.closest("[data-psp-mchk]");
          if (!mchk) return;
          polresSplitSkipDocClose = true;
          setTimeout(() => { polresSplitSkipDocClose = false; }, 0);
          const catKey = mchk.getAttribute("data-psp-mchk") || "all";
          polresSplitToggleCat(catKey, true);
          polresSplitPinsCleared = false;
          polresSplitMenuOpen = true;
          applyGisScope();
          renderPolresSplitPanel(false);
        });
        panel.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            const tr = event.target.closest("tr[data-psp-uid]");
            if (tr) {
              event.preventDefault();
              openPolresSplitItem(tr.getAttribute("data-psp-uid"));
            }
          }
        });
        panel.addEventListener("click", (event) => {
          if (event.target.closest("#pspCatMultiMenu")) {
            event.stopPropagation();
            return;
          }
          if (event.target.closest("#pspCatMultiBtn")) {
            event.stopPropagation();
            polresSplitMenuOpen = !polresSplitMenuOpen;
            const menu = document.getElementById("pspCatMultiMenu");
            const btn = document.getElementById("pspCatMultiBtn");
            if (menu) menu.classList.toggle("hidden-section", !polresSplitMenuOpen);
            if (btn) btn.setAttribute("aria-expanded", polresSplitMenuOpen ? "true" : "false");
            return;
          }
          if (event.target.closest("#pspSearchClear")) {
            polresSplitSearch = "";
            const inp = document.getElementById("pspTableSearch");
            if (inp) { inp.value = ""; inp.focus(); }
            updatePolresTableBodyOnly();
            return;
          }
          if (event.target.closest("#pspFullMapBtn")) {
            polresSplitSuppressed = true;
            polresSplitMenuOpen = false;
            syncPolresSplitMode();
            const polda = (document.getElementById("mapPolda") || {}).value || "all";
            const polres = (document.getElementById("mapPolres") || {}).value || "all";
            if (polda !== "all") fitPoldaGeo(polda, polres !== "all" ? polres : "");
            return;
          }
          const rsubBtn = event.target.closest("[data-psp-rsub]");
          if (rsubBtn) {
            event.stopPropagation();
            polresSplitToggleRawanSub(rsubBtn.getAttribute("data-psp-rsub") || "", false);
            polresSplitPinsCleared = false;
            applyGisScope();
            renderPolresSplitPanel(false);
            return;
          }
          const gsubBtn = event.target.closest("[data-psp-gsub]");
          if (gsubBtn) {
            event.stopPropagation();
            polresSplitToggleGangguanSub(gsubBtn.getAttribute("data-psp-gsub") || "", false);
            polresSplitPinsCleared = false;
            applyGisScope();
            renderPolresSplitPanel(false);
            return;
          }
          const facBtn = event.target.closest("[data-psp-fac]");
          if (facBtn) {
            event.stopPropagation();
            const parts = String(facBtn.getAttribute("data-psp-fac") || "").split("::");
            polresSplitToggleStratFac(parts[0] || "", parts.slice(1).join("::"), false);
            polresSplitPinsCleared = false;
            applyGisScope();
            renderPolresSplitPanel(false);
            return;
          }
          const barBtn = event.target.closest("[data-psp-cat]");
          if (barBtn) {
            const cat = barBtn.getAttribute("data-psp-cat") || "all";
            polresSplitToggleCat(cat, false);
            polresSplitPinsCleared = false;
            applyGisScope();
            renderPolresSplitPanel(false);
            return;
          }
          const actBtn = event.target.closest("[data-psp-act]");
          if (actBtn) {
            const act = actBtn.getAttribute("data-psp-act");
            if (act === "all") {
              polresSplitPinsCleared = false;
              polresSplitResetAllCats();
              polresSplitMenuOpen = false;
              applyGisScope();
              renderPolresSplitPanel(false);
            } else if (act === "clear") {
              polresSplitPinsCleared = true;
              polresSplitMenuOpen = false;
              closePoint();
              applyGisScope();
              renderPolresSplitPanel(true);
            } else if (act === "drawer") {
              polresSplitMenuOpen = false;
              if (typeof setMapDrawer === "function") setMapDrawer(true);
            }
            return;
          }
          const itemBtn = event.target.closest("[data-psp-uid]");
          if (itemBtn) {
            polresSplitMenuOpen = false;
            openPolresSplitItem(itemBtn.getAttribute("data-psp-uid"));
          }
        });
        document.addEventListener("click", (event) => {
          if (polresSplitSkipDocClose) return;
          if (polresSplitMenuOpen && !event.target.closest("#pspCatMultiWrap")) {
            polresSplitMenuOpen = false;
            const menu = document.getElementById("pspCatMultiMenu");
            const btn = document.getElementById("pspCatMultiBtn");
            if (menu) menu.classList.add("hidden-section");
            if (btn) btn.setAttribute("aria-expanded", "false");
          }
        });
      }
      if (reopenBtn && reopenBtn.dataset.bound !== "1") {
        reopenBtn.dataset.bound = "1";
        reopenBtn.addEventListener("click", () => {
          polresSplitSuppressed = false;
          syncPolresSplitMode();
        });
      }
      const newsBtn = document.getElementById("newsFeedToggle");
      if (newsBtn && newsBtn.dataset.splitHook !== "1") {
        newsBtn.dataset.splitHook = "1";
        newsBtn.addEventListener("click", () => {
          const nPanel = document.getElementById("newsFeedPanel");
          if (nPanel) nPanel.classList.add("is-user-news");
        });
      }
      syncPolresSplitMode();
    }
    initPolresSplitView();

