    /* ===== ARSY Executive Bilingual Engine (ID / EN) ===== */
    const ARSY_LANG_KEY = "arsy_lang";
    let arsyLang = (localStorage.getItem(ARSY_LANG_KEY) === "en") ? "en" : "id";

    const FLAG_SVG = {
      id: "<svg viewBox=\"0 0 24 16\" class=\"lang-flag-svg\" aria-hidden=\"true\"><rect width=\"24\" height=\"8\" fill=\"#e11d48\"/><rect y=\"8\" width=\"24\" height=\"8\" fill=\"#ffffff\"/></svg>",
      en: "<svg viewBox=\"0 0 24 16\" class=\"lang-flag-svg\" aria-hidden=\"true\"><rect width=\"24\" height=\"16\" fill=\"#012169\"/><path d=\"M0 0L24 16M24 0L0 16\" stroke=\"#ffffff\" stroke-width=\"3.2\"/><path d=\"M0 0L24 16M24 0L0 16\" stroke=\"#c8102e\" stroke-width=\"1.6\"/><path d=\"M12 0V16M0 8H24\" stroke=\"#ffffff\" stroke-width=\"4.8\"/><path d=\"M12 0V16M0 8H24\" stroke=\"#c8102e\" stroke-width=\"2.6\"/></svg>"
    };

    /* Natural, domain-accurate executive English dictionary (Traffic & Road Safety Command Center) */
    const EN_EXACT = {
      /* Header & Account */
      "Online": "Online",
      "Kembali ke Beranda": "Back to Home",
      "Kembali ke beranda": "Back to Home",
      "Command Center": "Command Center",
      "Algoritma Road Safety": "Algoritma Road Safety",
      "Dashboard Monitoring Keselamatan Jalan": "Road Safety Monitoring Dashboard",
      "Berdasarkan Rencana Umum Keselamatan (RUNK) Jalan 2011–2035": "Based on the National Road Safety Master Plan (RUNK) 2011–2035",
      "Profil": "Profile",
      "Identitas akun yang sedang masuk dan pengaturan kata sandi tersimpan langsung di basis data pengguna.": "The signed-in account identity and password settings are stored in the user database.",
      "Identitas": "Identity",
      "Ubah kata sandi": "Change password",
      "Kata sandi saat ini dicek, lalu sandi baru disimpan ke akun Anda.": "Your current password is verified, then the new one is saved to your account.",
      "Kata sandi saat ini": "Current password",
      "Kata sandi baru": "New password",
      "Ulangi kata sandi baru": "Confirm new password",
      "Simpan kata sandi": "Save password",
      "Cakupan data": "Data scope",
      "Identitas, peran, dan cakupan": "Identity, role & jurisdiction",
      "Data Gangguan": "Incident Data",
      "Tabel & form laporan gangguan": "Field incident log & submission form",
      "User Management": "User Management",
      "Kelola akun dan peran": "Manage user accounts & permissions",
      "Keluar": "Sign Out",
      "Nasional": "National",
      "Akun": "Account",
      "Aktif": "Active",
      "Identitas": "Identity",
      "ID pengguna": "User ID",
      "Peran": "Role",
      "Jabatan": "Title / Position",
      "Cakupan data": "Data Jurisdiction",

      /* Sidebar Navigation */
      "Peta Utama": "Command Map",
      "Keamanan": "Security",
      "Keselamatan": "Safety",
      "Ketertiban": "Compliance",
      "Kelancaran": "Traffic Flow",
      "Data Primer": "Primary Data",
      "Data Sekunder": "Secondary Data",
      "Data Master": "Master Data",
      "Administrasi": "Administration",
      "Surat Izin Mengemudi (SIM)": "Driver's Licensing (SIM)",
      "Mobilitas Pengguna Jalan": "Road-User Mobility",
      "Data Lalu Lintas": "Traffic Volume Data",
      "Layanan Kontingensi": "Contingency Operations",
      "Operasional & Pengendalian": "Operations & Traffic Control",
      "Kecelakaan": "Crash Records",
      "Penindakan Pelanggaran": "Violation Enforcement",
      "Data Jalan": "Road Network Inventory",
      "Rawan Laka": "Crash-Prone Zones",
      "Rawan Langgar": "High-Violation Zones",
      "Rawan Perlambatan": "Congestion Hotspots",
      "Rawan Tindak Pidana": "Road Crime Risk Zones",
      "Rawan Bencana": "Hazard & Weather Zones",
      "Manajemen Media": "Media Management",
      "Aktifitas": "Field Activities",
      "Objek Vital": "Vital Infrastructure",
      "Data Obvit": "Vital Infrastructure",
      "Data Tempat Wisata": "Tourist Destinations",
      "Data Tempat Ibadah": "Places of Worship",
      "Tempat Wisata": "Tourist Destinations",
      "Tempat Ibadah": "Places of Worship",
      "Semua Kategori": "All Categories",
      "Layer Aktif": "Active Layers",
      "Ada Pin Peta": "Map Layers",
      "Monitoring Data": "Data Monitoring",
      "Info Visual": "Visual Intelligence",
      "Anatomi Kecelakaan": "Crash Anatomy",
      "Data Populasi": "Population Statistics",
      "Laporan Harian": "Daily Operational Reports",
      "Data IRSMS": "IRSMS Crash Records",
      "Data Langgar": "Violation Records",
      "Data Kendaraan": "Vehicle Registry",
      "Import Data": "Import Data",
      "Edit Data": "Edit Records",
      "Log Import": "Import History",
      "Kompulir Data": "Data Compilation",
      "Dokumen manajemen": "Document Management",
      "Manajemen Menu": "Menu Configuration",
      "Manajemen Public": "Public Portal CMS",
      "Provinsi": "Provinces",
      "Kota": "Cities / Regencies",

      /* Map Filter Bar & Months */
      "Tahun": "Year",
      "TAHUN": "YEAR",
      "Bulan": "Month",
      "BULAN": "MONTH",
      "Polda": "Regional Police",
      "POLDA": "REGIONAL POLICE",
      "Polres": "District Police",
      "POLRES": "DISTRICT POLICE",
      "Semua": "All",
      "Januari": "January",
      "Februari": "February",
      "Maret": "March",
      "April": "April",
      "Mei": "May",
      "Juni": "June",
      "Juli": "July",
      "Agustus": "August",
      "September": "September",
      "Oktober": "October",
      "November": "November",
      "Desember": "December",

      /* Map Tools, Legend & Controls */
      "Terang": "Light",
      "Gelap": "Dark",
      "Satelit": "Satellite",
      "Route Maps": "Route Map",
      "Berita": "News",
      "Master Data": "Master Data",
      "Kembali ke Indonesia": "Back to Indonesia",
      "Kembali ke Polda": "Back to regional view",
      "Kembali ke tampilan awal": "Back to home view",
      "Indonesia": "Indonesia",
      "Kembali ke tampilan Indonesia": "Back to Indonesia view",
      "Reset tampilan Indonesia": "Reset to Indonesia view",
      "Keterangan Peta": "Map Legend",
      "KETERANGAN PETA": "MAP LEGEND",
      "Jalur Peta": "Network Layers",
      "JALUR PETA": "NETWORK LAYERS",
      "Jalan Tol Nasional": "National Toll Roads",
      "Jalan Arteri Nasional": "National Arterial Roads",
      "Jalur Kereta Api": "Railway Corridors",
      "Batas Wilayah Polres/Kota": "District Police Boundaries",
      "Simpul Kota Utama": "Major Urban Hubs",
      "Aman": "Safe",
      "Waspada": "Guarded",
      "Siaga": "Elevated",
      "Rawan": "Critical",

      /* 4K KPI Dock & Banner */
      "KEAMANAN": "SECURITY",
      "KETERTIBAN": "COMPLIANCE",
      "KESELAMATAN": "SAFETY",
      "KELANCARAN": "TRAFFIC FLOW",
      "AKTIF": "ACTIVE",
      "Risiko Laka": "Crash Risk",
      "· Risiko Laka": "· Crash Risk",
      "Pelanggaran": "Violations",
      "· Pelanggaran": "· Violations",
      "Fatalitas": "Fatalities",
      "· Fatalitas": "· Fatalities",
      "Pelayanan Jalan": "Road Service",
      "· Pelayanan Jalan": "· Road Service",
      "Pelanggaran (HRVR)": "Violations (HRVR)",
      "Fatalitas (CFR)": "Fatalities (CFR)",
      "Arus Jalan (VCR)": "Traffic Flow (VCR)",
      "Warna Peta:": "Map Layer:",
      "Nasional · Per Polda": "National · By Regional Police",
      "Penjelasan Indikator": "Indicator Overview",
      "Buka detail lengkap": "Open Full Analysis",

      /* Data Wilayah Drawer */
      "Data Summary": "Executive Summary",
      "Data Primary": "Primary Layers",
      "Penduduk": "Population",
      "Kendaraan": "Vehicles",
      "Pengemudi": "Drivers",
      "Blackspot": "Black Spots",
      "Laka & MD": "Crashes & Fatalities",
      "Arus Jalan": "Traffic Volume",
      "TroubleSpot": "TroubleSpot",
      "Jumlah Titik TroubleSpot": "TroubleSpot Locations",
      "Jumlah Tilang": "Ticket Count",
      "Data Kompulir": "Compiled Data",
      "Semua status": "All statuses",
      "Penjelasan TroubleSpot": "TroubleSpot Overview",
      "Buka detail TroubleSpot": "Open TroubleSpot detail",
      "Visualisasi Peta": "Map Visualization",
      "Batas & Warna Wilayah": "Regional Choropleth Layer",
      "Peringkat Wilayah": "Regional Ranking",
      "Tertinggi": "Highest Risk",
      "Terbaik": "Best Performing",
      "Risiko Terlibat Laka": "Crash Involvement Risk",
      "Rasio Pelanggaran Berisiko": "High-Risk Violation Ratio",
      "Tingkat Fatalitas (CFR)": "Case Fatality Rate (CFR)",
      "Rasio Volume–Kapasitas (VCR)": "Volume-to-Capacity Ratio (VCR)",
      "Cari data primary...": "Search primary layers...",
      "Reset": "Reset",
      "Detail": "Inspect",
      "Tidak ada data primary yang cocok dengan pencarian Anda.": "No primary layers match your search.",
      "Tampilkan semua titik aktif": "Show all active markers",
      "Objek Vital Nasional": "National Vital Infrastructure",
      "Kamera Pantau & ETLE": "CCTV & Automated Enforcement",
      "Pos & Petugas Lapangan": "Field Posts & Patrol Units",
      "Perlintasan Sebidang KA": "Railway Level Crossings",
      "Data Penduduk": "Population Distribution",

      /* News & Campaigns Card + Ticker */
      "Berita & Kampanye": "News & Campaigns",
      "Lihat Semua": "View All",
      "Ringkas": "Collapse",
      "Terbaru": "Latest",
      "Zero Accident": "Zero Accident",
      "Edukasi Visual": "Visual Guides",
      "Kampanye": "Campaigns",
      "Kampanye Musiman": "Seasonal Campaigns",
      "Operasi": "Operations",
      "Edukasi": "Education",
      "Info Lalu Lintas": "Traffic Advisory",

      /* 4K Detail Views & Help Popovers */
      "Total Kecelakaan & Korban MD": "Total Crashes & Fatalities",
      "Total Pelanggaran Berisiko": "High-Risk Traffic Violations",
      "Volume Arus & Kapasitas Jalan": "Traffic Volume & Road Capacity",
      "Profil Demografi & Mobilitas": "Demographic & Mobility Profile",
      "Titik Blackspot & Risiko Laka": "Black Spots & Crash Risk",
      "Terkendali": "Under Control",
      "KINERJA KEAMANAN": "SECURITY PERFORMANCE",
      "KINERJA KETERTIBAN": "COMPLIANCE PERFORMANCE",
      "KINERJA KESELAMATAN": "SAFETY PERFORMANCE",
      "KINERJA KELANCARAN": "TRAFFIC FLOW PERFORMANCE",
      "Keamanan menurun": "Elevated Risk",
      "Keamanan meningkat": "Improving Security",
      "Batas aman (keamanan meningkat)": "Safe threshold (improving security)",
      "Batas rawan (keamanan menurun)": "Critical threshold (elevated risk)",

      /* Field Incident Reporting (Survey / Data Gangguan) */
      "Cari": "Search",
      "Cari lokasi, petugas, penyebab...": "Search location, officer, cause...",
      "Semua Polda": "All Regional Police",
      "Semua Polres": "All District Police",
      "Semua Status": "All Statuses",
      "Semua Tingkat": "All Severity Levels",
      "Reset Filter": "Reset Filters",
      "Tidak ada laporan yang cocok dengan filter.": "No incident reports match the current filters.",
      "Belum ada laporan pada cakupan wilayah ini.": "No incident reports recorded in this jurisdiction yet.",
      "Tanggal": "Date",
      "Status": "Status",
      "Action": "Action",
      "Tutup": "Close",
      "Hapus": "Delete",
      "Data Lapangan": "Field Data",
      "Laporan Data Gangguan": "Field Incident Report",
      "Detail Laporan Lapangan": "Incident Report Detail",
      "Tanggal Giat": "Activity Date",
      "Jenis Giat": "Activity Type",
      "Koordinat": "Coordinates",
      "Lokasi Giat": "Incident Location",
      "Lokasi Giat / Jalan": "Activity Location / Road",
      "Status Kerawanan": "Hazard Classification",
      "Status Gangguan": "Incident Status",
      "Tingkat Gangguan": "Severity Level",
      "Identifikasi Faktor": "Contributing Factor",
      "Identifikasi Penyebab": "Root Cause",
      "Keterangan": "Remarks",
      "Keterangan Lokasi": "Location Remarks",
      "Koordinat Penggal": "Segment Coordinates",
      "Foto Doc": "Photo Documentation",
      "Foto/Doc": "Photo/Doc",
      "Lihat di Peta": "Locate on Map",
      "Cetak": "Print",
      "Laporan Operator": "Operator Reports",
      "Lihat Detail Portrait": "View Full Report",
      "Semua Kategori (9)": "All Categories (9)",
      "Data Gangguan (Operator)": "Incident Data (Operator)",
      "Laporan real lapangan operator (PG · AG · GN)": "Live operator field reports (PG · AG · GN)",
      "Laporan PG, AG, dan GN dari petugas di lapangan. Data mengikuti akun yang sedang masuk.": "Live PG, AG, and GN field reports scoped to the active account's jurisdiction.",
      "Tambah laporan": "New Report",
      "Hasil laporan": "Submitted Reports",
      "Belum ada laporan di sesi ini.": "No reports logged in this session yet.",
      "Belum ada laporan": "No Reports Yet",
      "Tambah laporan baru untuk mengisi form.": "Create a new report to submit field incident data.",
      "Laporan masuk ke tabel.": "Incident report added to the log.",
      "Kegiatan": "Activity",
      "Tingkat": "Severity",
      "Lokasi": "Location",
      "Penyebab": "Root Cause",
      "Petugas": "Officer",
      "Foto": "Photo",
      "Aksi": "Action",

      /* Login & Public Portal */
      "Masuk": "Sign In",
      "Beranda": "Home",
      "Tentang ARSY": "About ARSY",
      "Program": "Programs",
      "Kontak": "Contact"
    };

    const EN_PATTERNS = [
      [/^([▲▼•·\s]*)Meningkat\s+([0-9.,]+%)\s+dari\s+(\d{4})$/, (_, pre, pct, yr) => (pre || "") + "Up " + pct.replace(",", ".") + " vs. " + yr],
      [/^([▲▼•·\s]*)Menurun\s+([0-9.,]+%)\s+dari\s+(\d{4})$/, (_, pre, pct, yr) => (pre || "") + "Down " + pct.replace(",", ".") + " vs. " + yr],
      [/^([▲▼•·\s]*)Stabil\s+dari\s+(\d{4})$/, (_, pre, yr) => (pre || "") + "Unchanged vs. " + yr],
      [/^Eksekutif\s+(\d+)\s*·\s*(.+)$/, (_, n, scope) => "Executive " + n + " · " + (scope.trim() === "Nasional" ? "National" : scope)],
      [/^Eksekutif\s+(\d+)$/, (_, n) => "Executive " + n],
      [/^(\d{4})\s*·\s*Semua bulan$/, (_, yr) => yr + " · Full Year"],
      [/^(\d{4})\s*·\s*Nasional$/, (_, yr) => yr + " · National"],
      [/^Zona\s+Keamanan\s*·\s*(\d+)\s*Polda$/, (_, n) => "Security Zones · " + n + " Regional Commands"],
      [/^Zona\s+Ketertiban\s*·\s*(\d+)\s*Polda$/, (_, n) => "Compliance Zones · " + n + " Regional Commands"],
      [/^Zona\s+Keselamatan\s*·\s*(\d+)\s*Polda$/, (_, n) => "Safety Zones · " + n + " Regional Commands"],
      [/^Zona\s+Kelancaran\s*·\s*(\d+)\s*Polda$/, (_, n) => "Traffic Flow Zones · " + n + " Regional Commands"],
      [/^([0-9.,]+)\s+titik$/, (_, n) => n.replace(/\./g, ",") + " sites"],
      [/^([0-9.,]+)\s+jiwa/, (m, n) => m.replace("jiwa", "residents").replace("sebaran kab/kota", "district distribution")],
      [/^([0-9.,]+)\s+meninggal dunia/, (_, n) => n.replace(/\./g, ",") + " fatalities"],
      [/^dari\s+([0-9.,]+)\s+pelanggaran/, (_, n) => "of " + n.replace(/\./g, ",") + " total violations"],
      [/^kap\.\s*([0-9.,]+\s*[A-Za-z]*)\s*·\s*(LOS\s+[A-F])$/, (_, cap, los) => "cap. " + cap + " · " + los],
      [/^([0-9–-]+)\s*km\s+zona\s+rawan\s*·\s*(.+)$/, (_, km, st) => km + " km high-risk corridor · " + (EN_EXACT[st.trim()] || st)],
      [/^(.+)\s*·\s*Nasional$/, (_, role) => role + " · National"],
      [/^Risiko Terlibat Kecelakaan\s*·\s*$/, () => "Crash Involvement Risk · "],
      [/^Tahun\s*$/, () => "Year "],
      [/^(\d+)\s+Fokus\s+Atensi$/, (_, n) => n + " Priority Alert" + (Number(n) > 1 ? "s" : "")],
      [/^Ringkasan\s+Keamanan\s*·\s*(.+)$/, (_, p) => "Security Brief · " + (p === "Nasional" ? "National" : p)],
      [/^Ringkasan\s+Ketertiban\s*·\s*(.+)$/, (_, p) => "Compliance Brief · " + (p === "Nasional" ? "National" : p)],
      [/^Ringkasan\s+Keselamatan\s*·\s*(.+)$/, (_, p) => "Safety Brief · " + (p === "Nasional" ? "National" : p)],
      [/^Ringkasan\s+Kelancaran\s*·\s*(.+)$/, (_, p) => "Traffic Flow Brief · " + (p === "Nasional" ? "National" : p)],
      [/^Indikator\s+Keamanan\s*·\s*(.+)$/, (_, p) => "Security Indicator · " + (p === "Nasional" ? "National" : p)],
      [/^Indikator\s+Ketertiban\s*·\s*(.+)$/, (_, p) => "Compliance Indicator · " + (p === "Nasional" ? "National" : p)],
      [/^Indikator\s+Keselamatan\s*·\s*(.+)$/, (_, p) => "Safety Indicator · " + (p === "Nasional" ? "National" : p)],
      [/^Indikator\s+Kelancaran\s*·\s*(.+)$/, (_, p) => "Traffic Flow Indicator · " + (p === "Nasional" ? "National" : p)],
      [/^Semua bulan$/, () => "Full Year"]
    ];

    const origTextMap = new WeakMap();
    const origPlaceholderMap = new WeakMap();
    const origTitleMap = new WeakMap();
    let i18nObserver = null;
    let i18nApplying = false;
    let i18nTimer = null;

    function translatePhrase(raw) {
      if (!raw || typeof raw !== "string") return raw;
      const trimmed = raw.trim();
      if (!trimmed) return raw;
      let out = null;
      if (Object.prototype.hasOwnProperty.call(EN_EXACT, trimmed)) {
        out = EN_EXACT[trimmed];
      } else {
        for (let i = 0; i < EN_PATTERNS.length; i += 1) {
          const [rx, fn] = EN_PATTERNS[i];
          if (rx.test(trimmed)) {
            out = trimmed.replace(rx, fn);
            break;
          }
        }
      }
      if (out === null) return raw;
      const lead = raw.match(/^\s*/)[0];
      const trail = raw.match(/\s*$/)[0];
      return lead + out + trail;
    }

    function shouldSkipNode(el) {
      if (!el) return true;
      const tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "SVG" || tag === "PATH" || tag === "CANVAS" || tag === "CODE" || tag === "PRE") return true;
      if (el.closest && (el.closest("#langMenu") || el.closest("#langBtn") || el.closest("#irsmmTrack") || el.closest("#newsFeedPanel .nf-body") || el.closest("#irsmmPopover") || el.closest("#arsyBadgeOverlay"))) {
        return true;
      }
      return false;
    }

    function applyDomLanguage(root) {
      const target = root || document.body;
      if (!target) return;
      i18nApplying = true;
      try {
        const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          const parent = node.parentElement;
          if (!parent || shouldSkipNode(parent)) continue;
          if (arsyLang === "en") {
            const current = node.nodeValue || "";
            if (!origTextMap.has(node)) {
              const translated = translatePhrase(current);
              if (translated !== current) {
                origTextMap.set(node, current);
                node.nodeValue = translated;
              }
            } else {
              const orig = origTextMap.get(node);
              const expected = translatePhrase(orig);
              if (current !== expected) {
                // Dynamic JS overwrote the node with fresh Indonesian text
                origTextMap.set(node, current);
                const fresh = translatePhrase(current);
                if (fresh !== current) node.nodeValue = fresh;
              }
            }
          } else if (origTextMap.has(node)) {
            node.nodeValue = origTextMap.get(node);
            origTextMap.delete(node);
          }
        }

        // Translate input placeholders & key button titles
        const els = target.querySelectorAll("input[placeholder], textarea[placeholder], [title]");
        els.forEach((el) => {
          if (shouldSkipNode(el)) return;
          if (el.hasAttribute("placeholder")) {
            if (arsyLang === "en") {
              if (!origPlaceholderMap.has(el)) origPlaceholderMap.set(el, el.getAttribute("placeholder") || "");
              el.setAttribute("placeholder", translatePhrase(origPlaceholderMap.get(el)));
            } else if (origPlaceholderMap.has(el)) {
              el.setAttribute("placeholder", origPlaceholderMap.get(el));
              origPlaceholderMap.delete(el);
            }
          }
          if (el.hasAttribute("title")) {
            if (arsyLang === "en") {
              if (!origTitleMap.has(el)) origTitleMap.set(el, el.getAttribute("title") || "");
              el.setAttribute("title", translatePhrase(origTitleMap.get(el)));
            } else if (origTitleMap.has(el)) {
              el.setAttribute("title", origTitleMap.get(el));
              origTitleMap.delete(el);
            }
          }
        });
      } finally {
        i18nApplying = false;
      }
    }

    function updateLangButtonUi() {
      const flagEl = document.getElementById("langBtnFlag");
      const codeEl = document.getElementById("langBtnCode");
      if (flagEl) flagEl.innerHTML = FLAG_SVG[arsyLang] || FLAG_SVG.id;
      if (codeEl) codeEl.textContent = arsyLang.toUpperCase();
      document.querySelectorAll("[data-lang-opt]").forEach((btn) => {
        const active = btn.getAttribute("data-lang-opt") === arsyLang;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-checked", active ? "true" : "false");
      });
    }

    function setArsyLang(nextLang) {
      arsyLang = nextLang === "en" ? "en" : "id";
      try { localStorage.setItem(ARSY_LANG_KEY, arsyLang); } catch (_) {}
      document.documentElement.lang = arsyLang;
      updateLangButtonUi();
      if (typeof tickClock === "function") tickClock();
      if (typeof renderNewsKeywordTabs === "function") renderNewsKeywordTabs();
      if (typeof renderIrsmmTicker === "function") renderIrsmmTicker();
      if (typeof renderNewsFeedPanel === "function") renderNewsFeedPanel();
      if (typeof refreshIrsmmPopover === "function") refreshIrsmmPopover();
      applyDomLanguage(document.body);
      document.dispatchEvent(new CustomEvent("arsy:langchange", { detail: { lang: arsyLang } }));
    }

    window.arsyGetLang = () => arsyLang;
    window.arsyIsEn = () => arsyLang === "en";
    window.arsySetLang = setArsyLang;

    function initLanguageSwitcher() {
      const btn = document.getElementById("langBtn");
      const menu = document.getElementById("langMenu");
      if (!btn || !menu || btn.dataset.bound === "1") return;
      btn.dataset.bound = "1";

      // Populate crisp SVG flags inside dropdown options
      menu.querySelectorAll("[data-lang-flag]").forEach((holder) => {
        const code = holder.getAttribute("data-lang-flag");
        holder.innerHTML = FLAG_SVG[code] || FLAG_SVG.id;
      });
      updateLangButtonUi();

      const positionMenu = () => {
        const rect = btn.getBoundingClientRect();
        menu.style.position = "fixed";
        menu.style.top = (rect.bottom + 10) + "px";
        menu.style.right = Math.max(12, window.innerWidth - rect.right) + "px";
        menu.style.left = "auto";
        menu.style.zIndex = "125";
      };

      const setOpen = (open) => {
        if (open) {
          if (menu.parentElement !== document.body) document.body.appendChild(menu);
          positionMenu();
          menu.classList.remove("hidden");
          btn.setAttribute("aria-expanded", "true");
        } else {
          menu.classList.add("hidden");
          btn.setAttribute("aria-expanded", "false");
        }
      };

      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        setOpen(menu.classList.contains("hidden"));
      });

      menu.addEventListener("click", (event) => {
        const opt = event.target.closest("[data-lang-opt]");
        if (!opt) return;
        const chosen = opt.getAttribute("data-lang-opt");
        setArsyLang(chosen);
        setOpen(false);
      });

      document.addEventListener("click", (event) => {
        if (menu.classList.contains("hidden")) return;
        if (menu.contains(event.target) || btn.contains(event.target)) return;
        setOpen(false);
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") setOpen(false);
      });
      window.addEventListener("resize", () => {
        if (!menu.classList.contains("hidden")) positionMenu();
      });

      // Keep dynamically updated DOM nodes translated when English is active
      if (!i18nObserver && typeof MutationObserver !== "undefined") {
        i18nObserver = new MutationObserver(() => {
          if (i18nApplying || arsyLang !== "en") return;
          clearTimeout(i18nTimer);
          i18nTimer = setTimeout(() => applyDomLanguage(document.body), 40);
        });
        i18nObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
      }

      if (arsyLang === "en") {
        setTimeout(() => setArsyLang("en"), 60);
      }
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initLanguageSwitcher);
    } else {
      initLanguageSwitcher();
    }
