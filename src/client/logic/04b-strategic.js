    const STRATEGIC_META = {
      obvit: {
        label: "Data Object Vital",
        short: "Object Vital",
        gisId: "gisObv",
        gisKind: "obv",
        icon: "fa-building-shield",
        color: "#ea580c",
        badgeClass: "bg-amber-100 text-amber-800",
        placeholderNama: "Contoh: Gardu Induk PLN / Terminal Terpadu / Bank",
        subCategories: {
          "Simpul Transportasi": ["Bandara", "Pelabuhan", "Stasiun", "Terminal", "Dermaga / Penyeberangan", "Gerbang Tol", "Halte / Shelter BRT"],
          "Energi & Utilitas": ["Gardu Listrik", "SPBU", "SPKLU", "Pembangkit Listrik", "Kilang / Depo Migas", "PDAM / Pengolahan Air"],
          "Pemerintahan & Pertahanan": ["Kantor Pemerintahan", "Gedung Negara / Istana", "Kantor DPRD", "Markas TNI / Polri", "Lembaga Pemasyarakatan", "Kantor Imigrasi / Bea Cukai"],
          "Kesehatan & Darurat": ["Rumah Sakit", "Puskesmas / Klinik", "PMI / Bank Darah", "Pos SAR / Damkar"],
          "Pendidikan & Riset": ["Kampus / Universitas", "Sekolah", "Pesantren / Asrama", "Pusat Riset"],
          "Ekonomi & Perdagangan": ["Bank", "Bursa / Kantor Keuangan", "Pasar", "Mall / Pusat Perbelanjaan", "Sentra Logistik"],
          "Industri & Telekomunikasi": ["Pabrik", "Kawasan Industri", "Menara Telekomunikasi", "Data Center", "Kantor Pos / Hub Kurir"],
          "Infrastruktur Strategis": ["Fasilitas Vital Lainnya"]
        }
      },
      wisata: {
        label: "Data Tempat Wisata",
        short: "Tempat Wisata",
        gisId: "gisWisata",
        gisKind: "wisata",
        icon: "fa-umbrella-beach",
        color: "#0284c7",
        badgeClass: "bg-sky-100 text-sky-800",
        placeholderNama: "Contoh: Situ Pengasinan / Pantai Pangandaran / Museum",
        subCategories: {
          "Wisata Alam & Bahari": ["Pantai", "Danau / Situ", "Taman Wisata Alam", "Gunung / Kawah", "Air Terjun", "Pulau Wisata", "Goa / Geopark"],
          "Wisata Budaya & Sejarah": ["Museum", "Monumen", "Cagar Budaya", "Benteng / Keraton", "Candi / Situs Purba", "Taman Budaya"],
          "Wisata Religi": ["Situs Wisata Religi", "Makam Wali / Ziarah", "Kawasan Ziarah"],
          "Rekreasi & Hiburan": ["Taman Hiburan", "Kebun Binatang", "Waterpark", "Taman Kota / Alun-Alun", "Stadion / Arena Olahraga"],
          "Kuliner & Belanja": ["Pusat Kuliner", "Pasar Seni / Oleh-Oleh", "Kawasan Wisata Kota"],
          "Desa & Agrowisata": ["Desa Wisata", "Agrowisata", "Bumi Perkemahan", "Destinasi Wisata Lainnya"]
        }
      },
      ibadah: {
        label: "Data Tempat Ibadah",
        short: "Tempat Ibadah",
        gisId: "gisIbadah",
        gisKind: "ibadah",
        icon: "fa-mosque",
        color: "#059669",
        badgeClass: "bg-emerald-100 text-emerald-800",
        placeholderNama: "Contoh: Masjid Agung / Gereja Katedral / Pura / Vihara",
        subCategories: {
          "Rumah Ibadah Islam": ["Masjid", "Mushola", "Islamic Center"],
          "Rumah Ibadah Kristen": ["Gereja", "Kapel"],
          "Rumah Ibadah Katolik": ["Gereja Katolik", "Gereja Katedral"],
          "Rumah Ibadah Hindu": ["Pura"],
          "Rumah Ibadah Buddha": ["Vihara", "Pagoda"],
          "Rumah Ibadah Konghucu": ["Klenteng", "Litang"]
        }
      }
    };

    const STRATEGIC_FACILITY_RULES = [
      { test: /bandara/i, key: "bandara", icon: "fa-plane", placeholder: "Contoh: Bandara Internasional Soekarno-Hatta" },
      { test: /pelabuhan|dermaga/i, key: "pelabuhan", icon: "fa-ship", placeholder: "Contoh: Pelabuhan Tanjung Priok" },
      { test: /stasiun/i, key: "stasiun", icon: "fa-train", placeholder: "Contoh: Stasiun Gambir / Stasiun Depok Baru" },
      { test: /terminal|halte|shelter/i, key: "terminal", icon: "fa-bus", placeholder: "Contoh: Terminal Terpadu Depok" },
      { test: /gerbang tol/i, key: "tol", icon: "fa-road", placeholder: "Contoh: Gerbang Tol Margonda" },
      { test: /spbu|spklu|migas|kilang/i, key: "spbu", icon: "fa-gas-pump", placeholder: "Contoh: SPBU Pertamina Jalan Margonda" },
      { test: /listrik|gardu|pembangkit|pltu|plta/i, key: "listrik", icon: "fa-bolt", placeholder: "Contoh: Gardu Induk PLN Depok Baru" },
      { test: /pemerintah|negara|istana|dprd|imigrasi/i, key: "pemerintahan", icon: "fa-landmark", placeholder: "Contoh: Gedung Sate / Kantor Wali Kota" },
      { test: /tni|polri|markas|lapas/i, key: "markas", icon: "fa-shield-halved", placeholder: "Contoh: Mako Polres Metro Depok" },
      { test: /rumah sakit|puskesmas|klinik|pmi|sar|damkar/i, key: "rs", icon: "fa-hospital", placeholder: "Contoh: RSUD Depok / RS Pusat Pertamina" },
      { test: /kampus|universitas|sekolah|pesantren|riset/i, key: "kampus", icon: "fa-graduation-cap", placeholder: "Contoh: Kampus Universitas Indonesia" },
      { test: /bank|bursa|keuangan/i, key: "bank", icon: "fa-building-columns", placeholder: "Contoh: Bank Indonesia / Kantor Cabang Utama" },
      { test: /pasar|mall|perbelanjaan|logistik/i, key: "pasar", icon: "fa-store", placeholder: "Contoh: Pasar Kemiri Muka / Pusat Grosir" },
      { test: /pabrik|industri|telekomunikasi|data center|pos/i, key: "industri", icon: "fa-industry", placeholder: "Contoh: Kawasan Industri Cikarang" },
      { test: /masjid|mushol|islamic center/i, key: "masjid", icon: "fa-mosque", placeholder: "Contoh: Masjid Agung / Masjid Raya" },
      { test: /gereja|katedral|kapel/i, key: "gereja", icon: "fa-church", placeholder: "Contoh: Gereja Katedral / Gereja Paroki" },
      { test: /pura/i, key: "pura", icon: "fa-gopuram", placeholder: "Contoh: Pura Agung Jagatnatha" },
      { test: /vihara|pagoda/i, key: "vihara", icon: "fa-vihara", placeholder: "Contoh: Vihara Dharma Bhakti" },
      { test: /klenteng|litang/i, key: "klenteng", icon: "fa-torii-gate", placeholder: "Contoh: Klenteng Sam Poo Kong" },
      { test: /pantai|pulau/i, key: "pantai", icon: "fa-umbrella-beach", placeholder: "Contoh: Pantai Pandawa / Pantai Ancol" },
      { test: /danau|situ|waduk|air terjun/i, key: "danau", icon: "fa-water", placeholder: "Contoh: Situ Pengasinan Sawangan" },
      { test: /gunung|kawah|taman wisata|goa|geopark/i, key: "alam", icon: "fa-mountain", placeholder: "Contoh: Taman Wisata Alam Puncak" },
      { test: /museum|monumen|cagar|benteng|keraton|candi|budaya/i, key: "budaya", icon: "fa-monument", placeholder: "Contoh: Museum Nasional / Monas" },
      { test: /religi|ziarah|wali/i, key: "religi", icon: "fa-place-of-worship", placeholder: "Contoh: Kawasan Wisata Religi Banten Lama" },
      { test: /hiburan|kebun binatang|waterpark|alun|stadion/i, key: "hiburan", icon: "fa-ticket", placeholder: "Contoh: Taman Mini Indonesia Indah" },
      { test: /kuliner|seni|wisata kota/i, key: "kuliner", icon: "fa-utensils", placeholder: "Contoh: Pusat Kuliner Malioboro" },
      { test: /desa|agro|perkemahan/i, key: "desa", icon: "fa-tree", placeholder: "Contoh: Desa Wisata Penglipuran" }
    ];

    function strategicFacilityMeta(jenisFasilitas, kategori) {
      const text = String(jenisFasilitas || "").trim();
      for (let i = 0; i < STRATEGIC_FACILITY_RULES.length; i += 1) {
        if (STRATEGIC_FACILITY_RULES[i].test.test(text)) return STRATEGIC_FACILITY_RULES[i];
      }
      const meta = STRATEGIC_META[kategori] || STRATEGIC_META.obvit;
      return { key: meta.gisKind, icon: meta.icon, placeholder: meta.placeholderNama };
    }

    function strategicInferSubKategori(kategori, subKategori, jenisFasilitas) {
      const direct = String(subKategori || "").trim();
      const meta = STRATEGIC_META[kategori] || STRATEGIC_META.obvit;
      if (direct) return direct;
      const jf = String(jenisFasilitas || "").trim();
      if (meta && meta.subCategories) {
        const matchSub = Object.keys(meta.subCategories).find((sub) => meta.subCategories[sub].includes(jf));
        if (matchSub) return matchSub;
      }
      const low = jf.toLowerCase();
      if (kategori === "wisata") {
        if (/religi|ziarah/.test(low)) return "Wisata Religi";
        if (/hiburan|taman kota|waterpark|kebun binatang|stadion/.test(low)) return "Rekreasi & Hiburan";
        if (/kuliner|belanja|seni/.test(low)) return "Kuliner & Belanja";
        if (/desa|agro|kemah/.test(low)) return "Desa & Agrowisata";
        if (/museum|monumen|cagar|benteng|keraton|candi|budaya/.test(low)) return "Wisata Budaya & Sejarah";
        return "Wisata Alam & Bahari";
      }
      if (kategori === "ibadah") {
        if (/katedral|katolik/.test(low)) return "Rumah Ibadah Katolik";
        if (/gereja|kapel|kristen/.test(low)) return "Rumah Ibadah Kristen";
        if (/pura/.test(low)) return "Rumah Ibadah Hindu";
        if (/vihara|pagoda/.test(low)) return "Rumah Ibadah Buddha";
        if (/klenteng|litang/.test(low)) return "Rumah Ibadah Konghucu";
        return "Rumah Ibadah Islam";
      }
      if (/bandara|pelabuhan|stasiun|terminal|dermaga|tol|halte/.test(low)) return "Simpul Transportasi";
      if (/listrik|gardu|spbu|spklu|pembangkit|migas|kilang|pdam/.test(low)) return "Energi & Utilitas";
      if (/pemerintah|negara|istana|dprd|tni|polri|lapas|imigrasi/.test(low)) return "Pemerintahan & Pertahanan";
      if (/rumah sakit|puskesmas|klinik|pmi|sar|damkar/.test(low)) return "Kesehatan & Darurat";
      if (/kampus|universitas|sekolah|pesantren|riset/.test(low)) return "Pendidikan & Riset";
      if (/bank|bursa|pasar|mall|logistik/.test(low)) return "Ekonomi & Perdagangan";
      if (/pabrik|industri|telekomunikasi|data center|pos/.test(low)) return "Industri & Telekomunikasi";
      return "Infrastruktur Strategis";
    }

    function strategicAllSubCategories(kategori) {
      if (kategori && STRATEGIC_META[kategori]) return Object.keys(STRATEGIC_META[kategori].subCategories || {});
      return Object.values(STRATEGIC_META).reduce((acc, m) => acc.concat(Object.keys(m.subCategories || {})), []);
    }

    function strategicAllFacilities(kategori, subKategori) {
      const list = [];
      const cats = kategori && STRATEGIC_META[kategori] ? [STRATEGIC_META[kategori]] : Object.values(STRATEGIC_META);
      cats.forEach((meta) => {
        const subs = meta.subCategories || {};
        if (subKategori && subKategori !== "all" && subs[subKategori]) {
          list.push(...subs[subKategori]);
        } else if (!subKategori || subKategori === "all") {
          Object.values(subs).forEach((arr) => list.push(...arr));
        }
      });
      return [...new Set(list)];
    }

    window.STRATEGIC_META = STRATEGIC_META;
    window.strategicFacilityMeta = strategicFacilityMeta;
    window.strategicInferSubKategori = strategicInferSubKategori;

    const STRATEGIC_STATUS_STYLE = {
      "Aktif Normal": "bg-emerald-100 text-emerald-800",
      "Siaga Pengamanan": "bg-amber-100 text-amber-800",
      "Prioritas Pengaturan": "bg-red-100 text-red-800"
    };

    let strategicObjects = [];
    let strategicFilterBound = false;
    let strategicLastUserId = "";
    let strategicPhotoBusy = false;
    let strategicPhotoBusyTimer = 0;
    let strategicKeepUrls = [];
    let strategicDetailActiveId = null;
    let strategicPage = 1;
    let strategicPageSize = 25;
    let strategicFacilityExpanded = false;

    const strategicFilterState = {
      kategori: "all",
      subKategori: "all",
      jenis: "all",
      search: "",
      polda: "all",
      polres: "all",
      status: "all",
      date: ""
    };

    function strategicRowYmd(row) {
      if (row && row.tanggalData) return String(row.tanggalData).slice(0, 10);
      if (row && row.at) {
        const dt = new Date(row.at);
        if (!Number.isNaN(dt.getTime())) {
          return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
        }
      }
      return "";
    }

    function strategicVisible(row) {
      return typeof surveyVisible === "function" ? surveyVisible(row) : false;
    }

    function fillStrategicSession() {
      if (!session) return;
      const level = roleLevel(session);
      const poldaName = (session.polda || poldaKey(session.provinsi)) === "Jakarta Raya"
        ? "Metro Jaya"
        : session.polda
          ? displayPoldaName(session.polda)
          : "Nasional";
      const polresName = level === "kota" && session.kota
        ? (session.polda === "Jakarta Raya" && session.kota === "Depok" ? "Metro Depok" : displayPolresName(session.kota))
        : level === "provinsi"
          ? "Seluruh polres di wilayah ini"
          : "Nasional";
      const poldaEl = document.getElementById("strategicPolda");
      const polresEl = document.getElementById("strategicPolres");
      const officerEl = document.getElementById("strategicOfficer");
      const scopeBadge = document.getElementById("strategicHeroScope");
      if (poldaEl) poldaEl.value = poldaName;
      if (polresEl) polresEl.value = polresName;
      if (officerEl) officerEl.value = session.name + " · " + session.id;
      if (scopeBadge) {
        const label = level === "kota" && polresName ? ("Polres " + polresName + " · " + poldaName) : (level === "provinsi" ? ("Polda " + poldaName) : "Nasional · 34 Polda · 500 Polres");
        scopeBadge.innerHTML = `<span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span> ${esc(label)}`;
      }
    }

    function syncStrategicSubKategoriOptions(selectedSub, selectedJenis) {
      const katEl = document.getElementById("strategicKategori");
      const subEl = document.getElementById("strategicSubKategori");
      if (!katEl || !subEl) return;
      const kat = katEl.value || "obvit";
      const subs = strategicAllSubCategories(kat);
      const inferred = selectedSub || (selectedJenis ? strategicInferSubKategori(kat, "", selectedJenis) : "");
      subEl.innerHTML = `<option value="" disabled>Pilih detail kategori</option>`
        + subs.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join("");
      if (inferred && subs.includes(inferred)) {
        subEl.value = inferred;
      } else if (inferred) {
        subEl.insertAdjacentHTML("beforeend", `<option value="${esc(inferred)}">${esc(inferred)}</option>`);
        subEl.value = inferred;
      } else if (subs.length) {
        subEl.value = subs[0];
      }
      syncStrategicJenisOptions(selectedJenis || "");
    }

    function syncStrategicJenisOptions(selectedJenis) {
      const katEl = document.getElementById("strategicKategori");
      const subEl = document.getElementById("strategicSubKategori");
      const jenisEl = document.getElementById("strategicJenis");
      const namaEl = document.getElementById("strategicNama");
      if (!katEl || !jenisEl) return;
      const kat = katEl.value || "obvit";
      const sub = subEl ? subEl.value : "";
      const meta = STRATEGIC_META[kat] || STRATEGIC_META.obvit;
      const opts = strategicAllFacilities(kat, sub);
      jenisEl.innerHTML = `<option value="" disabled>Pilih jenis fasilitas (satuan)</option>`
        + opts.map((opt) => `<option value="${esc(opt)}">${esc(opt)}</option>`).join("");
      if (selectedJenis && opts.includes(selectedJenis)) {
        jenisEl.value = selectedJenis;
      } else if (selectedJenis) {
        jenisEl.insertAdjacentHTML("beforeend", `<option value="${esc(selectedJenis)}">${esc(selectedJenis)}</option>`);
        jenisEl.value = selectedJenis;
      } else if (opts.length) {
        jenisEl.value = opts[0];
      } else {
        jenisEl.selectedIndex = 0;
      }
      if (namaEl) {
        const fMeta = strategicFacilityMeta(jenisEl.value, kat);
        namaEl.placeholder = fMeta.placeholder || meta.placeholderNama || "";
      }
    }

    function setStrategicFormBusy(on, label) {
      const node = document.getElementById("strategicFormBusy");
      const text = document.getElementById("strategicFormBusyText");
      if (text && label) text.textContent = label;
      if (node) node.classList.toggle("hidden-section", !on);
    }

    function clearStrategicPhotoPreview() {
      const wrap = document.getElementById("strategicPhotoPreview");
      if (!wrap) return;
      wrap.querySelectorAll("img").forEach((img) => {
        if (img.src && img.src.indexOf("blob:") === 0) URL.revokeObjectURL(img.src);
      });
      wrap.innerHTML = "";
      wrap.classList.add("hidden");
    }

    function paintStrategicPhotoPreview(files, existingPhotos) {
      clearStrategicPhotoPreview();
      const wrap = document.getElementById("strategicPhotoPreview");
      if (!wrap) return;
      const kept = Array.isArray(existingPhotos) ? existingPhotos : [];
      const fresh = [...(files || [])].slice(0, Math.max(0, 3 - kept.length));
      if (!kept.length && !fresh.length) return;
      wrap.classList.remove("hidden");
      const html = kept.map((p) => `<div class="relative overflow-hidden rounded-lg ring-1 ring-slate-200"><img src="${esc(p.url)}" alt="" class="h-20 w-full object-cover"><span class="absolute bottom-1 left-1 rounded bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">Tersimpan</span><button type="button" data-st-remove-keep="${esc(p.url)}" class="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-slate-900/75 text-[10px] text-white hover:bg-red-600" title="Hapus foto tersimpan"><i class="fa-solid fa-xmark"></i></button></div>`)
        .concat(fresh.map((file) => `<img src="${URL.createObjectURL(file)}" alt="" class="h-20 w-full rounded-lg object-cover ring-1 ring-slate-200">`));
      wrap.innerHTML = html.join("");
    }

    function resetStrategicForm(presetKategori) {
      const form = document.getElementById("strategicForm");
      if (form) form.reset();
      const editEl = document.getElementById("strategicEditId");
      if (editEl) editEl.value = "";
      strategicKeepUrls = [];
      const heading = document.getElementById("strategicFormHeading");
      if (heading) heading.textContent = "Tambah Objek Strategis";
      const subEl = document.getElementById("strategicFormSub");
      if (subEl) subEl.textContent = "Data wilayah dan petugas otomatis terisi dari akun sesi yang aktif.";
      const submitBtn = document.getElementById("strategicSubmitBtn");
      if (submitBtn) submitBtn.textContent = "Simpan Objek";
      const katEl = document.getElementById("strategicKategori");
      const defaultKat = STRATEGIC_META[presetKategori] ? presetKategori : (STRATEGIC_META[strategicFilterState.kategori] ? strategicFilterState.kategori : "obvit");
      if (katEl) katEl.value = defaultKat;
      syncStrategicSubKategoriOptions("", "");
      const dateEl = document.getElementById("strategicDate");
      if (dateEl && typeof surveyTodayYmd === "function") {
        dateEl.max = surveyTodayYmd();
        dateEl.min = typeof surveyPastYmd === "function" ? surveyPastYmd(5) : "";
        dateEl.value = surveyTodayYmd();
      }
      clearStrategicPhotoPreview();
      setStrategicFormBusy(false);
      const files = document.getElementById("strategicFiles");
      if (files) {
        files.classList.add("hidden");
        files.textContent = "";
      }
      const gps = document.getElementById("strategicGpsMsg");
      if (gps) gps.textContent = "GPS mengisi koordinat perangkat. Pilih di peta untuk menandai titik dan nama jalan.";
      fillStrategicSession();
    }

    function openStrategicForm(row) {
      if (!session || !isOperatorRole(session)) return;
      if (row && row.id && typeof canEditSurveyRow === "function" && !canEditSurveyRow(row)) return;
      const done = document.getElementById("strategicDone");
      if (done) done.classList.add("hidden");
      if (row && row.id) {
        resetStrategicForm(row.kategori);
        document.getElementById("strategicEditId").value = String(row.id);
        document.getElementById("strategicFormHeading").textContent = "Ubah Objek Strategis";
        const subEl = document.getElementById("strategicFormSub");
        if (subEl) subEl.textContent = "Mengedit objek ID #" + row.id + " · Inputer awal: " + (row.officer || "—");
        document.getElementById("strategicSubmitBtn").textContent = "Simpan Perubahan";
        document.getElementById("strategicKategori").value = row.kategori || "obvit";
        syncStrategicSubKategoriOptions(row.subKategori || "", row.jenisFasilitas || "");
        const stDateEl = document.getElementById("strategicDate");
        if (stDateEl) {
          if (row.tanggalData && stDateEl.min && row.tanggalData < stDateEl.min) stDateEl.min = row.tanggalData;
          stDateEl.value = row.tanggalData || (typeof surveyTodayYmd === "function" ? surveyTodayYmd() : "");
        }
        document.getElementById("strategicNama").value = row.namaObjek || "";
        document.getElementById("strategicStatusPantau").value = row.statusPantau || "Aktif Normal";
        document.getElementById("strategicJam").value = row.jamOperasional || "";
        document.getElementById("strategicKapasitasOrang").value = row.kapasitasOrang == null ? "" : String(row.kapasitasOrang);
        document.getElementById("strategicKapasitasParkir").value = row.kapasitasParkir == null ? "" : String(row.kapasitasParkir);
        document.getElementById("strategicPengelola").value = row.pengelola || "";
        document.getElementById("strategicKontak").value = row.kontakPengelola || "";
        document.getElementById("strategicRoad").value = row.road || "";
        document.getElementById("strategicCoord").value = row.coord || "";
        document.getElementById("strategicDetail").value = row.detail || "";
        const existing = Array.isArray(row.photos) ? row.photos : [];
        strategicKeepUrls = existing.map((p) => p.url);
        paintStrategicPhotoPreview(null, existing);
      } else {
        resetStrategicForm();
      }
      document.getElementById("strategicFormModal").classList.remove("hidden-section");
    }

    function closeStrategicForm(force) {
      if (strategicPhotoBusy && !force) return;
      strategicPhotoBusy = false;
      setStrategicFormBusy(false);
      const modal = document.getElementById("strategicFormModal");
      if (modal) modal.classList.add("hidden-section");
    }

    function strategicMatchesFilter(row) {
      if (strategicFilterState.kategori !== "all" && row.kategori !== strategicFilterState.kategori) return false;
      const rowSub = strategicInferSubKategori(row.kategori, row.subKategori, row.jenisFasilitas);
      if (strategicFilterState.subKategori !== "all" && rowSub !== strategicFilterState.subKategori) return false;
      if (strategicFilterState.jenis !== "all" && String(row.jenisFasilitas || "").trim() !== strategicFilterState.jenis) return false;
      if (strategicFilterState.polda !== "all" && surveyRowPoldaName(row) !== strategicFilterState.polda) return false;
      if (strategicFilterState.polres !== "all" && surveyRowPolresName(row) !== strategicFilterState.polres) return false;
      if (strategicFilterState.status !== "all" && (row.statusPantau || "") !== strategicFilterState.status) return false;
      if (strategicFilterState.date && strategicRowYmd(row) !== strategicFilterState.date) return false;
      const q = (strategicFilterState.search || "").trim().toLowerCase();
      if (q) {
        const meta = STRATEGIC_META[row.kategori] || STRATEGIC_META.obvit;
        const hay = [
          meta.label,
          rowSub,
          row.namaObjek,
          row.jenisFasilitas,
          row.road,
          row.pengelola,
          row.officer,
          row.statusPantau,
          row.detail,
          surveyRowPoldaName(row),
          surveyRowPolresName(row)
        ].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }

    function strategicHasActiveFilter() {
      return Boolean(
        strategicFilterState.kategori !== "all"
        || strategicFilterState.subKategori !== "all"
        || strategicFilterState.jenis !== "all"
        || (strategicFilterState.search || "").trim()
        || strategicFilterState.polda !== "all"
        || strategicFilterState.polres !== "all"
        || strategicFilterState.status !== "all"
        || strategicFilterState.date
      );
    }

    function resetStrategicFilters() {
      strategicFilterState.kategori = "all";
      strategicFilterState.subKategori = "all";
      strategicFilterState.jenis = "all";
      strategicFilterState.search = "";
      strategicFilterState.polda = "all";
      strategicFilterState.polres = "all";
      strategicFilterState.status = "all";
      strategicFilterState.date = "";
      strategicPage = 1;
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      setVal("strategicFilterSearch", "");
      setVal("strategicFilterKategori", "all");
      setVal("strategicFilterSubKat", "all");
      setVal("strategicFilterJenis", "all");
      setVal("strategicFilterPolda", "all");
      setVal("strategicFilterPolres", "all");
      setVal("strategicFilterStatus", "all");
      setVal("strategicFilterDate", "");
      syncStrategicTabStyles();
    }

    function syncStrategicTabStyles() {
      const katEl = document.getElementById("strategicFilterKategori");
      if (katEl) katEl.value = strategicFilterState.kategori || "all";
      document.querySelectorAll("#strategicCatTabs [data-st-tab]").forEach((btn) => {
        const active = btn.getAttribute("data-st-tab") === strategicFilterState.kategori;
        btn.classList.toggle("ring-2", active);
        btn.classList.toggle("ring-brand-blue", active);
        btn.classList.toggle("bg-blue-50/40", active);
      });
    }

    function syncStrategicFilterOptions(scopedRows) {
      const mode = surveyRoleMode();
      const poldaWrap = document.getElementById("strategicFilterPoldaWrap");
      const polresWrap = document.getElementById("strategicFilterPolresWrap");
      const poldaSel = document.getElementById("strategicFilterPolda");
      const polresSel = document.getElementById("strategicFilterPolres");
      const subSel = document.getElementById("strategicFilterSubKat");
      const jenisSel = document.getElementById("strategicFilterJenis");
      const showPolda = mode === "exec1";
      const showPolres = mode === "exec1" || mode === "exec2";
      if (poldaWrap) poldaWrap.classList.toggle("hidden", !showPolda);
      if (polresWrap) polresWrap.classList.toggle("hidden", !showPolres);
      if (showPolda && poldaSel) {
        const opts = surveyAllPoldaOptions(scopedRows);
        const cur = strategicFilterState.polda;
        poldaSel.innerHTML = `<option value="all">Semua Polda</option>` + opts.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
        poldaSel.value = opts.includes(cur) ? cur : "all";
        strategicFilterState.polda = poldaSel.value;
      } else {
        strategicFilterState.polda = "all";
      }
      if (showPolres && polresSel) {
        const opts = surveyAllPolresOptions(scopedRows, mode, strategicFilterState.polda);
        const cur = strategicFilterState.polres;
        polresSel.innerHTML = `<option value="all">Semua Polres</option>` + opts.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
        polresSel.value = opts.includes(cur) ? cur : "all";
        strategicFilterState.polres = polresSel.value;
      } else {
        strategicFilterState.polres = "all";
      }
      const katFilter = strategicFilterState.kategori !== "all" ? strategicFilterState.kategori : "";
      if (subSel) {
        const subSet = new Set(strategicAllSubCategories(katFilter));
        (scopedRows || []).forEach((r) => {
          if (katFilter && r.kategori !== katFilter) return;
          const s = strategicInferSubKategori(r.kategori, r.subKategori, r.jenisFasilitas);
          if (s) subSet.add(s);
        });
        const subOpts = [...subSet];
        const curSub = strategicFilterState.subKategori;
        subSel.innerHTML = `<option value="all">Semua Detail Kategori</option>` + subOpts.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join("");
        subSel.value = subOpts.includes(curSub) ? curSub : "all";
        strategicFilterState.subKategori = subSel.value;
      }
      if (jenisSel) {
        const jfSet = new Set(strategicAllFacilities(katFilter, strategicFilterState.subKategori));
        (scopedRows || []).forEach((r) => {
          if (katFilter && r.kategori !== katFilter) return;
          const rSub = strategicInferSubKategori(r.kategori, r.subKategori, r.jenisFasilitas);
          if (strategicFilterState.subKategori !== "all" && rSub !== strategicFilterState.subKategori) return;
          const jf = String(r.jenisFasilitas || "").trim();
          if (jf) jfSet.add(jf);
        });
        const jfOpts = [...jfSet];
        const curJf = strategicFilterState.jenis;
        jenisSel.innerHTML = `<option value="all">Semua Jenis Fasilitas</option>` + jfOpts.map((j) => `<option value="${esc(j)}">${esc(j)}</option>`).join("");
        jenisSel.value = jfOpts.includes(curJf) ? curJf : "all";
        strategicFilterState.jenis = jenisSel.value;
      }
    }

    function bindStrategicFilters() {
      if (strategicFilterBound) return;
      strategicFilterBound = true;
      document.querySelectorAll("#strategicCatTabs [data-st-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          strategicFilterState.kategori = btn.getAttribute("data-st-tab") || "all";
          strategicFilterState.subKategori = "all";
          strategicFilterState.jenis = "all";
          strategicPage = 1;
          syncStrategicTabStyles();
          renderStrategicTable();
        });
      });
      document.getElementById("strategicFacilityStrip")?.addEventListener("click", (event) => {
        const moreBtn = event.target.closest("[data-st-fac-more]");
        if (moreBtn) {
          strategicFacilityExpanded = !strategicFacilityExpanded;
          renderStrategicTable();
          return;
        }
        const pill = event.target.closest("[data-st-fac]");
        if (!pill) return;
        const fac = pill.getAttribute("data-st-fac") || "all";
        strategicFilterState.jenis = (fac === "all" || strategicFilterState.jenis === fac) ? "all" : fac;
        strategicPage = 1;
        renderStrategicTable();
      });
      document.getElementById("strategicPageSize")?.addEventListener("change", (event) => {
        strategicPageSize = Math.max(10, Number(event.target.value) || 25);
        strategicPage = 1;
        renderStrategicTable();
      });
      document.getElementById("strategicPageBtns")?.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-st-page]");
        if (!btn) return;
        const nextP = Number(btn.getAttribute("data-st-page"));
        if (Number.isFinite(nextP) && nextP >= 1) {
          strategicPage = nextP;
          renderStrategicTable();
          document.getElementById("strategicResult")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
      const onChange = (id, key, after) => {
        const el = document.getElementById(id);
        if (!el) return;
        const ev = el.tagName === "INPUT" && el.type === "search" ? "input" : "change";
        el.addEventListener(ev, () => {
          strategicFilterState[key] = el.value;
          strategicPage = 1;
          if (typeof after === "function") after();
          renderStrategicTable();
        });
      };
      onChange("strategicFilterSearch", "search");
      onChange("strategicFilterDate", "date");
      onChange("strategicFilterKategori", "kategori", () => {
        strategicFilterState.subKategori = "all";
        strategicFilterState.jenis = "all";
        const sSel = document.getElementById("strategicFilterSubKat");
        const jSel = document.getElementById("strategicFilterJenis");
        if (sSel) sSel.value = "all";
        if (jSel) jSel.value = "all";
        syncStrategicTabStyles();
      });
      onChange("strategicFilterSubKat", "subKategori", () => {
        strategicFilterState.jenis = "all";
        const jSel = document.getElementById("strategicFilterJenis");
        if (jSel) jSel.value = "all";
      });
      onChange("strategicFilterJenis", "jenis");
      onChange("strategicFilterPolda", "polda", () => {
        strategicFilterState.polres = "all";
        const polresSel = document.getElementById("strategicFilterPolres");
        if (polresSel) polresSel.value = "all";
      });
      onChange("strategicFilterPolres", "polres");
      onChange("strategicFilterStatus", "status");
      const resetBtn = document.getElementById("strategicFilterReset");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          resetStrategicFilters();
          renderStrategicTable();
        });
      }
    }

    function renderStrategicTable() {
      const scopedRows = strategicObjects.filter(strategicVisible);
      syncStrategicFilterOptions(scopedRows);
      const countByCat = {
        all: scopedRows.length,
        obvit: scopedRows.filter((r) => r.kategori === "obvit").length,
        wisata: scopedRows.filter((r) => r.kategori === "wisata").length,
        ibadah: scopedRows.filter((r) => r.kategori === "ibadah").length
      };
      const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
      const fmtNum = (n) => Number(n || 0).toLocaleString("id-ID");
      const pctOf = (n) => countByCat.all ? (Math.round((n / countByCat.all) * 1000) / 10).toFixed(1).replace(".0", "") + "%" : "0%";
      setText("stTabCountAll", fmtNum(countByCat.all));
      setText("stTabCountObvit", fmtNum(countByCat.obvit));
      setText("stTabCountWisata", fmtNum(countByCat.wisata));
      setText("stTabCountIbadah", fmtNum(countByCat.ibadah));
      setText("stTabShareAll", "100% cakupan");
      setText("stTabShareObvit", pctOf(countByCat.obvit));
      setText("stTabShareWisata", pctOf(countByCat.wisata));
      setText("stTabShareIbadah", pctOf(countByCat.ibadah));
      const setBar = (id, n) => {
        const el = document.getElementById(id);
        if (el) el.style.width = (countByCat.all ? Math.round((n / countByCat.all) * 100) : 0) + "%";
      };
      setBar("stTabBarObvit", countByCat.obvit);
      setBar("stTabBarWisata", countByCat.wisata);
      setBar("stTabBarIbadah", countByCat.ibadah);

      const stripEl = document.getElementById("strategicFacilityStrip");
      const baseForStrip = scopedRows.filter((r) => {
        if (strategicFilterState.kategori !== "all" && r.kategori !== strategicFilterState.kategori) return false;
        const rowSub = strategicInferSubKategori(r.kategori, r.subKategori, r.jenisFasilitas);
        if (strategicFilterState.subKategori !== "all" && rowSub !== strategicFilterState.subKategori) return false;
        if (strategicFilterState.polda !== "all" && surveyRowPoldaName(r) !== strategicFilterState.polda) return false;
        if (strategicFilterState.polres !== "all" && surveyRowPolresName(r) !== strategicFilterState.polres) return false;
        return true;
      });
      if (stripEl) {
        const facCounts = new Map();
        baseForStrip.forEach((r) => {
          const jf = String(r.jenisFasilitas || "").trim();
          if (!jf) return;
          if (!facCounts.has(jf)) facCounts.set(jf, { count: 0, kategori: r.kategori || "obvit" });
          facCounts.get(jf).count += 1;
        });
        const sortedFac = [...facCounts.entries()].sort((a, b) => b[1].count - a[1].count);
        if (sortedFac.length) {
          stripEl.classList.remove("hidden");
          const MAX_COLLAPSED = 10;
          let visibleFac = strategicFacilityExpanded ? sortedFac : sortedFac.slice(0, MAX_COLLAPSED);
          if (!strategicFacilityExpanded && strategicFilterState.jenis !== "all" && !visibleFac.some(([jf]) => jf === strategicFilterState.jenis)) {
            const activeEntry = sortedFac.find(([jf]) => jf === strategicFilterState.jenis);
            if (activeEntry) visibleFac = [...visibleFac, activeEntry];
          }
          const hiddenCount = Math.max(0, sortedFac.length - visibleFac.length);
          const allAct = strategicFilterState.jenis === "all";
          stripEl.innerHTML = `<span class="mr-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400"><i class="fa-solid fa-tags text-[9px]"></i> Fasilitas:</span>`
            + `<button type="button" data-st-fac="all" class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${allAct ? "border-[#0b1f4a] bg-[#0b1f4a] text-white shadow-xs" : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"}">Semua <span class="tabular-nums opacity-80">${fmtNum(baseForStrip.length)}</span></button>`
            + visibleFac.map(([jf, info]) => {
              const fm = strategicFacilityMeta(jf, info.kategori);
              const on = strategicFilterState.jenis === jf;
              return `<button type="button" data-st-fac="${esc(jf)}" class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${on ? "border-brand-blue bg-[#eef4ff] text-brand-blue ring-1 ring-brand-blue/30" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"}"><i class="fa-solid ${fm.icon} text-[10px]" style="color:${(STRATEGIC_META[info.kategori] || STRATEGIC_META.obvit).color}"></i>${esc(jf)} <span class="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-slate-600">${fmtNum(info.count)}</span></button>`;
            }).join("")
            + (sortedFac.length > MAX_COLLAPSED
              ? `<button type="button" data-st-fac-more="1" class="inline-flex items-center gap-1 rounded-full border border-dashed border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-brand-blue hover:text-brand-blue">${strategicFacilityExpanded ? `<i class="fa-solid fa-chevron-up text-[9px]"></i> Ringkas` : `<i class="fa-solid fa-plus text-[9px]"></i> ${hiddenCount} lainnya`}</button>`
              : "");
        } else {
          stripEl.classList.add("hidden");
          stripEl.innerHTML = "";
        }
      }

      const rows = scopedRows.filter(strategicMatchesFilter);
      const mode = surveyRoleMode();
      const cols = (mode === "exec1" || mode === "exec2")
        ? ["wilayah", "objek", "lokasi", "status_kapasitas", "petugas", "action"]
        : ["objek", "lokasi", "status_kapasitas", "petugas", "action"];
      const colLabels = {
        wilayah: "Wilayah",
        objek: "Objek & Kategori",
        lokasi: "Lokasi & Koordinat",
        status_kapasitas: "Status & Kapasitas",
        petugas: "Pendataan / Log",
        action: "Aksi"
      };

      const isOperator = isOperatorRole(session);
      const canEdit = isOperator;
      const head = document.getElementById("strategicTableHead");
      const empty = document.getElementById("strategicEmpty");
      const emptyTitle = document.getElementById("strategicEmptyTitle");
      const emptyDesc = document.getElementById("strategicEmptyDesc");
      const addBtn = document.getElementById("strategicAddBtn");
      const addEmpty = document.getElementById("strategicAddEmpty");
      const wrap = document.getElementById("strategicTableWrap");
      const body = document.getElementById("strategicRows");
      const count = document.getElementById("strategicCount");
      const tally = document.getElementById("strategicTally");
      const pagBar = document.getElementById("strategicPaginationBar");
      const pagInfo = document.getElementById("strategicPageInfo");
      const pagBtns = document.getElementById("strategicPageBtns");
      if (!body) return;

      if (addBtn) addBtn.classList.toggle("hidden", !isOperator);
      if (addEmpty) addEmpty.classList.toggle("hidden", !isOperator || strategicHasActiveFilter());

      if (head) {
        head.innerHTML = `<tr class="border-b border-slate-200/80 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">${cols.map((col, idx) => `<th class="py-3 px-3 font-bold${idx === 0 ? " pl-4 sm:pl-5" : ""}${col === "action" ? " pr-4 sm:pr-5 text-right" : ""}">${esc(colLabels[col] || col)}</th>`).join("")}</tr>`;
      }

      const total = rows.length;
      const filtered = strategicHasActiveFilter();
      const scoped = session && roleLevel(session) !== "nasional";
      const totalPages = Math.max(1, Math.ceil(total / strategicPageSize));
      if (strategicPage > totalPages) strategicPage = totalPages;
      if (strategicPage < 1) strategicPage = 1;
      const startIdx = total ? (strategicPage - 1) * strategicPageSize : 0;
      const pageRows = rows.slice(startIdx, startIdx + strategicPageSize);

      count.textContent = total
        ? (filtered
          ? `${fmtNum(total)} dari ${fmtNum(scopedRows.length)} objek sesuai filter`
          : `${fmtNum(total)} objek strategis` + (scoped ? " pada cakupan akun ini" : " seluruh Indonesia"))
        : (filtered
          ? "Tidak ada objek yang cocok dengan filter."
          : "Belum ada objek strategis pada cakupan wilayah ini.");
      tally.innerHTML = total
        ? [
            `<span class="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">Obvit ${fmtNum(rows.filter((r) => r.kategori === "obvit").length)}</span>`,
            `<span class="rounded-full bg-sky-100 px-2.5 py-1 text-sky-800">Wisata ${fmtNum(rows.filter((r) => r.kategori === "wisata").length)}</span>`,
            `<span class="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800">Ibadah ${fmtNum(rows.filter((r) => r.kategori === "ibadah").length)}</span>`
          ].join("")
        : "";

      if (emptyTitle) emptyTitle.textContent = filtered ? "Tidak ada data yang cocok" : "Belum ada data objek strategis";
      if (emptyDesc) {
        emptyDesc.textContent = filtered
          ? "Coba ubah atau reset filter di atas untuk menampilkan seluruh objek strategis."
          : (isOperator ? "Tambahkan Data Object Vital, Tempat Wisata, atau Tempat Ibadah untuk wilayah ini." : "Belum ada data objek strategis pada cakupan wilayah ini.");
      }

      empty.classList.toggle("hidden", total > 0);
      wrap.classList.toggle("hidden", total === 0);
      if (pagBar) pagBar.classList.toggle("hidden", total === 0);

      body.innerHTML = pageRows.map((row) => {
        const meta = STRATEGIC_META[row.kategori] || STRATEGIC_META.obvit;
        const subKat = strategicInferSubKategori(row.kategori, row.subKategori, row.jenisFasilitas);
        const fMeta = strategicFacilityMeta(row.jenisFasilitas, row.kategori);
        const stStyle = STRATEGIC_STATUS_STYLE[row.statusPantau] || "bg-slate-100 text-slate-700";
        const dotColor = row.statusPantau === "Siaga Pengamanan" ? "bg-amber-500" : (row.statusPantau === "Prioritas Pengaturan" ? "bg-orange-500" : "bg-emerald-500");
        const iconTileBg = row.kategori === "ibadah" ? "bg-emerald-50 ring-emerald-200/70" : (row.kategori === "wisata" ? "bg-sky-50 ring-sky-200/70" : "bg-amber-50 ring-amber-200/70");
        const capParts = [];
        if (row.kapasitasOrang != null) capParts.push(Number(row.kapasitasOrang).toLocaleString("id-ID") + " org");
        if (row.kapasitasParkir != null) capParts.push(Number(row.kapasitasParkir).toLocaleString("id-ID") + " parkir");
        const cellHtml = {
          wilayah: `<td class="px-3 py-3 pl-4 sm:pl-5 align-top">
            <p class="font-semibold leading-snug text-[#0b1f4a]">${esc(surveyRowPolresName(row))}</p>
            ${mode === "exec1" ? `<p class="mt-0.5 text-[11px] font-medium leading-tight text-slate-500">${esc(surveyRowPoldaName(row))}</p>` : ""}
          </td>`,
          objek: `<td class="px-3 py-3 align-top${cols[0] === "objek" ? " pl-4 sm:pl-5" : ""}">
            <div class="flex items-start gap-3">
              <span class="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl ring-1 ${iconTileBg}">
                <i class="fa-solid ${fMeta.icon} text-sm" style="color:${meta.color}"></i>
              </span>
              <div class="min-w-0">
                <p class="line-clamp-2 max-w-[18rem] font-bold leading-snug text-[#0b1f4a]">${esc(row.namaObjek || "—")}</p>
                <div class="mt-1 flex flex-wrap items-center gap-1.5">
                  <span class="inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${meta.badgeClass}">${esc(meta.short)}</span>
                  <span class="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-slate-700">${esc(row.jenisFasilitas || "—")}</span>
                  <span class="text-[11px] text-slate-500">${esc(subKat)}</span>
                </div>
              </div>
            </div>
          </td>`,
          lokasi: `<td class="px-3 py-3 align-top">
            <p class="line-clamp-2 max-w-[15rem] font-medium leading-snug text-slate-700">${esc(row.road || "—")}</p>
            ${row.coord ? `<p class="mt-1 inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10.5px] text-slate-600 tabular-nums"><i class="fa-solid fa-location-dot text-[9px] text-slate-400"></i> ${esc(row.coord)}</p>` : ""}
          </td>`,
          status_kapasitas: `<td class="px-3 py-3 align-top">
            <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${stStyle}">
              <span class="h-1.5 w-1.5 rounded-full ${dotColor}"></span>
              ${esc(row.statusPantau || "Aktif Normal")}
            </span>
            <p class="mt-1 text-[11.5px] font-semibold leading-tight text-[#0b1f4a]">${esc(capParts.join(" · ") || "—")}</p>
            ${row.jamOperasional ? `<p class="mt-0.5 text-[11px] text-slate-500"><i class="fa-regular fa-clock mr-1 text-[9.5px] text-slate-400"></i>${esc(row.jamOperasional)}</p>` : ""}
          </td>`,
          petugas: `<td class="px-3 py-3 align-top">
            <p class="font-medium leading-snug text-[#0b1f4a]">${esc(row.officer || "—")}</p>
            <p class="mt-0.5 text-[11px] text-slate-500">${esc(surveyKegiatanShort(row.tanggalData) || surveyWhen(row.at).day)}</p>
            ${row.updatedByName ? `<p class="mt-0.5 text-[10.5px] font-medium leading-tight text-amber-700"><i class="fa-solid fa-pen-nib mr-1 text-[9px]"></i>Update: ${esc(row.updatedByName)}</p>` : ""}
          </td>`,
          action: (() => {
            const canEditRow = typeof canEditSurveyRow === "function" ? canEditSurveyRow(row) : canEdit;
            const canDeleteRow = Boolean(session && (session.role === "Admin" || (isOperator && (!row.userId || row.userId === session.id))));
            return `<td class="whitespace-nowrap px-3 py-3 pr-4 sm:pr-5 text-right align-top">
            <button type="button" data-st-open="${row.id}" class="inline-flex items-center gap-1.5 rounded-xl bg-[#eef4ff] px-3 py-1.5 text-xs font-semibold text-brand-blue transition hover:bg-[#dce8ff]"><i class="fa-regular fa-file-lines text-[11px]"></i> Detail</button>
            ${canEditRow ? `<button type="button" data-st-edit="${row.id}" class="ml-1 rounded-xl bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-100">Ubah</button>` : ""}
            ${canDeleteRow ? `<button type="button" data-st-del="${row.id}" class="ml-1 rounded-xl px-2 py-1.5 text-xs font-semibold text-slate-400 transition hover:bg-red-50 hover:text-red-600">Hapus</button>` : ""}
          </td>`;
          })()
        };
        return `<tr class="border-b border-slate-100 align-top transition-colors hover:bg-[#f6f9ff]">${cols.map((c) => cellHtml[c]).join("")}</tr>`;
      }).join("");

      if (pagInfo && total > 0) {
        const endIdx = Math.min(total, startIdx + pageRows.length);
        pagInfo.textContent = `Menampilkan ${fmtNum(startIdx + 1)}–${fmtNum(endIdx)} dari ${fmtNum(total)} objek (Halaman ${fmtNum(strategicPage)} / ${fmtNum(totalPages)})`;
      }
      if (pagBtns && total > 0) {
        const pages = [];
        const addP = (p) => { if (!pages.includes(p)) pages.push(p); };
        addP(1);
        for (let p = Math.max(1, strategicPage - 1); p <= Math.min(totalPages, strategicPage + 1); p++) addP(p);
        addP(totalPages);
        pages.sort((a, b) => a - b);
        const btnCls = "grid h-8 min-w-[2rem] place-items-center rounded-lg border px-2 text-xs font-semibold transition";
        let html = `<button type="button" data-st-page="${Math.max(1, strategicPage - 1)}" ${strategicPage <= 1 ? "disabled" : ""} class="${btnCls} ${strategicPage <= 1 ? "border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"}"><i class="fa-solid fa-chevron-left text-[10px]"></i></button>`;
        let prev = 0;
        for (const p of pages) {
          if (prev && p - prev > 1) html += `<span class="px-1 text-xs text-slate-400">…</span>`;
          const act = p === strategicPage;
          html += `<button type="button" data-st-page="${p}" class="${btnCls} ${act ? "border-[#0b1f4a] bg-[#0b1f4a] text-white shadow-xs" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"}">${fmtNum(p)}</button>`;
          prev = p;
        }
        html += `<button type="button" data-st-page="${Math.min(totalPages, strategicPage + 1)}" ${strategicPage >= totalPages ? "disabled" : ""} class="${btnCls} ${strategicPage >= totalPages ? "border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"}"><i class="fa-solid fa-chevron-right text-[10px]"></i></button>`;
        pagBtns.innerHTML = html;
      }
    }

    function paintStrategic() {
      if (!session) return;
      bindStrategicFilters();
      if (strategicLastUserId !== session.id) {
        strategicLastUserId = session.id;
        resetStrategicFilters();
      }
      fillStrategicSession();
      renderStrategicTable();
    }

    function openStrategicDetail(id) {
      const row = strategicObjects.find((item) => Number(item.id) === Number(id));
      const modal = document.getElementById("strategicDetailModal");
      if (!row || !modal) return;
      if (typeof closeSurveyDetail === "function") closeSurveyDetail();
      if (typeof closeMapOverlaysForDetail === "function") closeMapOverlaysForDetail();
      strategicDetailActiveId = row.id;
      const meta = STRATEGIC_META[row.kategori] || STRATEGIC_META.obvit;
      const when = surveyWhen(row.at);
      const set = (elId, val) => { const el = document.getElementById(elId); if (el) el.textContent = val || "—"; };

      const subKat = strategicInferSubKategori(row.kategori, row.subKategori, row.jenisFasilitas);
      set("stdKicker", meta.label);
      set("stdHeaderTitle", row.namaObjek || meta.label);
      set("stdHeaderMeta", "ID #" + row.id + " · " + (row.jenisFasilitas || subKat) + " · Diinput " + when.day + " · " + when.time);
      const badge = document.getElementById("stdHeaderBadge");
      if (badge) {
        badge.className = "rounded-full px-2.5 py-1 text-[11px] font-extrabold " + meta.badgeClass;
        badge.textContent = row.jenisFasilitas || meta.short;
      }

      set("stdKategori", meta.label);
      set("stdSubKategori", subKat || "—");
      set("stdJenis", row.jenisFasilitas || "—");
      const stEl = document.getElementById("stdStatusPantau");
      if (stEl) {
        const stCls = STRATEGIC_STATUS_STYLE[row.statusPantau] || "bg-slate-100 text-slate-800";
        stEl.innerHTML = `<span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${stCls}">${esc(row.statusPantau || "Aktif Normal")}</span>`;
      }
      set("stdPolda", surveyRowPoldaName(row));
      set("stdPolres", surveyRowPolresName(row));
      set("stdPetugas", (row.officer || "—") + " · " + when.day + " " + when.time);
      set("stdUpdater", row.updatedByName ? (row.updatedByName + (row.updatedAt && typeof formatAuditStamp === "function" ? " · " + formatAuditStamp(row.updatedAt) : "")) : "Belum pernah diubah");
      set("stdTanggal", surveyKegiatanLabel(row.tanggalData) || (when.day + " · " + when.time));
      set("stdJam", row.jamOperasional || "—");
      set("stdKapasitasOrang", row.kapasitasOrang != null ? Number(row.kapasitasOrang).toLocaleString("id-ID") + " orang" : "—");
      set("stdKapasitasParkir", row.kapasitasParkir != null ? Number(row.kapasitasParkir).toLocaleString("id-ID") + " kendaraan" : "—");
      set("stdPengelola", [row.pengelola, row.kontakPengelola].filter(Boolean).join(" · ") || "—");
      set("stdKoordinat", row.coord || "—");
      set("stdLokasi", row.road || "—");
      set("stdKeterangan", row.detail || "—");

      const photoBox = document.getElementById("stdPhotos");
      if (photoBox) {
        const photos = Array.isArray(row.photos) ? row.photos : [];
        photoBox.innerHTML = photos.length
          ? `<div class="grid grid-cols-2 gap-2 sm:grid-cols-3">${photos.map((p) => surveyPhotoThumb(p, "lg")).join("")}</div><p class="mt-1.5 text-[11px] text-slate-400">Klik foto untuk memperbesar.</p>`
          : `<span class="text-slate-400">Tidak ada foto dokumentasi</span>`;
      }

      const mapBtn = document.getElementById("stdShowOnMapBtn");
      if (mapBtn) mapBtn.classList.toggle("hidden", !parseSurveyCoord(row.coord));
      const auditBox = document.getElementById("stdAuditLogs");
      if (auditBox && typeof renderAuditLogList === "function") auditBox.innerHTML = renderAuditLogList(row);
      const editBtn = document.getElementById("stdEditBtn");
      if (editBtn) editBtn.classList.toggle("hidden", !(typeof canEditSurveyRow === "function" ? canEditSurveyRow(row) : isOperatorRole(session)));

      modal.classList.remove("hidden-section");
    }

    function closeStrategicDetail() {
      const modal = document.getElementById("strategicDetailModal");
      if (modal) modal.classList.add("hidden-section");
      strategicDetailActiveId = null;
    }

    function focusStrategicObjectOnMap(id) {
      const row = strategicObjects.find((item) => Number(item.id) === Number(id));
      if (!row) return;
      const parsed = parseSurveyCoord(row.coord);
      const meta = STRATEGIC_META[row.kategori] || STRATEGIC_META.obvit;
      const switching = typeof activeView !== "undefined" && activeView !== "viewMap";
      closeStrategicDetail();
      if (switching && typeof switchOperatorView === "function") switchOperatorView("viewMap");
      setTimeout(() => {
        const box = document.getElementById(meta.gisId);
        if (box && !box.checked) {
          box.checked = true;
          box.dispatchEvent(new Event("change", { bubbles: true }));
        }
        if (typeof syncGisFromLive === "function") syncGisFromLive(true);
        if (parsed && map && typeof map.flyTo === "function") {
          map.flyTo({ center: [parsed.lng, parsed.lat], zoom: 14, offset: [0, 145], duration: 900, essential: true });
          if (typeof openPoint === "function") {
            setTimeout(() => {
              const subKat = strategicInferSubKategori(row.kategori, row.subKategori, row.jenisFasilitas);
              const fMeta = strategicFacilityMeta(row.jenisFasilitas, row.kategori);
              openPoint({
                id: "ST-" + row.id,
                gisKind: meta.gisKind,
                kota: surveyRowPolresName(row),
                polres: row.polres || row.kota || "",
                mapPolda: row.polda || "",
                lat: parsed.lat,
                lng: parsed.lng,
                title: row.namaObjek || meta.label,
                subKategori: subKat,
                jenisFasilitas: row.jenisFasilitas || "",
                facilityKind: fMeta.key,
                facilityIcon: fMeta.icon,
                desc: [subKat, row.jenisFasilitas, row.road, row.detail].filter(Boolean).join(" — "),
                tanggal: row.tanggalData || "",
                nama_jalan: row.road || "",
                status: row.statusPantau || "Aktif Normal",
                jam: row.jamOperasional || row.statusPantau || "Data Operator",
                photo: (row.photos && row.photos[0] && row.photos[0].url) || undefined
              }, null);
            }, 460);
          }
        }
      }, switching ? 380 : 60);
    }

    window.openStrategicDetail = openStrategicDetail;
    window.closeStrategicDetail = closeStrategicDetail;
    window.focusStrategicObjectOnMap = focusStrategicObjectOnMap;
    window.openStrategicForm = openStrategicForm;
    window.openStrategicCategory = (kat, subKat, jenis) => {
      if (typeof switchOperatorView === "function") switchOperatorView("viewStrategic");
      strategicFilterState.kategori = (kat && STRATEGIC_META[kat]) ? kat : "all";
      strategicFilterState.subKategori = subKat || "all";
      strategicFilterState.jenis = jenis || "all";
      syncStrategicTabStyles();
      renderStrategicTable();
    };

    document.getElementById("strategicKategori")?.addEventListener("change", () => syncStrategicSubKategoriOptions("", ""));
    document.getElementById("strategicSubKategori")?.addEventListener("change", () => syncStrategicJenisOptions(""));
    document.getElementById("strategicJenis")?.addEventListener("change", () => {
      const katEl = document.getElementById("strategicKategori");
      const jenisEl = document.getElementById("strategicJenis");
      const namaEl = document.getElementById("strategicNama");
      if (namaEl && jenisEl) {
        namaEl.placeholder = strategicFacilityMeta(jenisEl.value, katEl ? katEl.value : "obvit").placeholder || "";
      }
    });
    document.getElementById("strategicAddBtn")?.addEventListener("click", () => openStrategicForm());
    document.getElementById("strategicAddEmpty")?.addEventListener("click", () => openStrategicForm());
    document.querySelectorAll("[data-close-strategic-form]").forEach((el) => el.addEventListener("click", () => closeStrategicForm()));
    document.querySelectorAll("[data-close-strategic-detail]").forEach((el) => el.addEventListener("click", closeStrategicDetail));

    const strategicPhotoInput = document.getElementById("strategicPhoto");
    const strategicPhotoDrop = document.getElementById("strategicPhotoDrop");
    if (strategicPhotoInput && strategicPhotoInput.parentElement !== document.body) {
      document.body.appendChild(strategicPhotoInput);
    }
    const markStrategicPhotoBusy = () => {
      strategicPhotoBusy = true;
      window.clearTimeout(strategicPhotoBusyTimer);
    };
    const clearStrategicPhotoBusy = () => {
      window.clearTimeout(strategicPhotoBusyTimer);
      strategicPhotoBusyTimer = window.setTimeout(() => { strategicPhotoBusy = false; }, 600);
    };
    if (strategicPhotoDrop) strategicPhotoDrop.addEventListener("click", markStrategicPhotoBusy);
    if (strategicPhotoInput) {
      strategicPhotoInput.addEventListener("click", markStrategicPhotoBusy);
      strategicPhotoInput.addEventListener("change", () => {
        const note = document.getElementById("strategicFiles");
        note.classList.remove("hidden");
        const maxNew = Math.max(0, 3 - strategicKeepUrls.length);
        if (strategicPhotoInput.files.length > 3) {
          note.className = "mt-3 text-sm text-red-600";
          note.textContent = "Maksimal 3 foto. Pilihan tadi dibatalkan.";
          strategicPhotoInput.value = "";
          paintStrategicPhotoPreview(null, strategicKeepUrls.map((url) => ({ url })));
          return;
        }
        if (strategicPhotoInput.files.length > 0 && strategicKeepUrls.length + strategicPhotoInput.files.length > 3) {
          strategicKeepUrls = [];
        }
        paintStrategicPhotoPreview(strategicPhotoInput.files, strategicKeepUrls.map((url) => ({ url })));
        note.className = "mt-3 text-sm text-emerald-700";
        note.textContent = strategicPhotoInput.files.length ? strategicPhotoInput.files.length + " foto dipilih." : (maxNew < 3 ? "Menggunakan foto tersimpan." : "");
        if (!strategicPhotoInput.files.length) note.classList.add("hidden");
      });
    }
    window.addEventListener("focus", clearStrategicPhotoBusy);

    document.getElementById("strategicGps")?.addEventListener("click", () => {
      const note = document.getElementById("strategicGpsMsg");
      if (!navigator.geolocation) {
        note.textContent = "Perangkat ini tidak bisa mengambil koordinat.";
        return;
      }
      note.textContent = "Mencari koordinat...";
      navigator.geolocation.getCurrentPosition((position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        document.getElementById("strategicCoord").value = formatSurveyCoord(lat, lng);
        note.textContent = "Mencari nama jalan...";
        reverseSurveyRoad(lat, lng, (name) => {
          if (name) document.getElementById("strategicRoad").value = name;
          note.textContent = name ? "Koordinat dan nama jalan terisi dari perangkat." : "Koordinat terisi. Lengkapi nama jalan jika perlu.";
        });
      }, () => {
        note.textContent = "Lokasi tidak bisa diambil. Izinkan akses lokasi, lalu coba lagi.";
      });
    });

    document.getElementById("strategicMapBtn")?.addEventListener("click", () => {
      openSurveyMap({
        coordId: "strategicCoord",
        roadId: "strategicRoad",
        msgId: "strategicGpsMsg",
        hint: "Klik peta untuk menandai titik objek strategis."
      });
    });

    document.getElementById("strategicForm")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const editId = document.getElementById("strategicEditId").value.trim();
      const photos = document.getElementById("strategicPhoto");
      const note = document.getElementById("strategicFiles");
      const totalSelected = strategicKeepUrls.length + (photos && photos.files ? photos.files.length : 0);
      if (totalSelected > 3) {
        note.className = "mt-3 text-sm text-red-600";
        note.classList.remove("hidden");
        note.textContent = "Maksimal 3 foto dokumentasi.";
        return;
      }
      const payload = {
        kategori: document.getElementById("strategicKategori").value,
        subKategori: (document.getElementById("strategicSubKategori") || {}).value || "",
        tanggalData: document.getElementById("strategicDate").value,
        jenisFasilitas: document.getElementById("strategicJenis").value,
        namaObjek: document.getElementById("strategicNama").value.trim(),
        statusPantau: document.getElementById("strategicStatusPantau").value,
        jamOperasional: document.getElementById("strategicJam").value.trim(),
        kapasitasOrang: document.getElementById("strategicKapasitasOrang").value,
        kapasitasParkir: document.getElementById("strategicKapasitasParkir").value,
        pengelola: document.getElementById("strategicPengelola").value.trim(),
        kontakPengelola: document.getElementById("strategicKontak").value.trim(),
        road: document.getElementById("strategicRoad").value.trim(),
        coord: document.getElementById("strategicCoord").value.trim(),
        detail: document.getElementById("strategicDetail").value.trim(),
        polda: document.getElementById("strategicPolda").value,
        polres: document.getElementById("strategicPolres").value,
        poldaKey: session ? (session.polda || poldaKey(session.provinsi) || "") : "",
        kota: session && session.kota ? session.kota : ""
      };
      setStrategicFormBusy(true, photos && photos.files && photos.files.length ? "Menyiapkan foto..." : "Menyimpan data...");
      try {
        if (photos && photos.files && photos.files.length) {
          payload.photos = await Promise.all([...photos.files].map(readPhoto));
        }
        if (editId) payload.keepUrls = strategicKeepUrls;
        setStrategicFormBusy(true, "Menyimpan objek strategis...");
        const response = await fetch(editId ? ("/api/strategic-objects/" + encodeURIComponent(editId)) : "/api/strategic-objects", {
          method: editId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "save");
        if (editId) {
          strategicObjects = strategicObjects.map((item) => Number(item.id) === Number(data.id) ? data : item);
        } else {
          strategicObjects.unshift(data);
        }
      } catch (error) {
        setStrategicFormBusy(false);
        note.className = "mt-3 text-sm text-red-600";
        note.classList.remove("hidden");
        note.textContent = (error && error.message && error.message !== "save") ? error.message : "Data belum tersimpan. Coba lagi.";
        return;
      }
      closeStrategicForm(true);
      resetStrategicForm();
      const done = document.getElementById("strategicDone");
      if (done) {
        done.textContent = editId ? "Perubahan objek strategis disimpan." : "Objek strategis baru berhasil ditambahkan.";
        done.classList.remove("hidden");
      }
      paintStrategic();
      if (typeof refreshStrategicConsumers === "function") refreshStrategicConsumers();
    });

    document.getElementById("strategicRows")?.addEventListener("click", (event) => {
      const openBtn = event.target.closest("[data-st-open]");
      if (openBtn) {
        openStrategicDetail(Number(openBtn.dataset.stOpen));
        return;
      }
      const editBtn = event.target.closest("[data-st-edit]");
      if (editBtn) {
        const row = strategicObjects.find((item) => Number(item.id) === Number(editBtn.dataset.stEdit));
        if (row) openStrategicForm(row);
        return;
      }
      const delBtn = event.target.closest("[data-st-del]");
      if (delBtn) {
        const id = Number(delBtn.dataset.stDel);
        const row = strategicObjects.find((item) => Number(item.id) === id);
        if (session && isOperatorRole(session) && row && row.userId && row.userId !== session.id) return;
        fetch("/api/strategic-objects/" + id, { method: "DELETE" }).then((response) => {
          if (!response.ok) return;
          strategicObjects = strategicObjects.filter((item) => Number(item.id) !== id);
          renderStrategicTable();
          if (typeof refreshStrategicConsumers === "function") refreshStrategicConsumers();
        });
      }
    });

    document.getElementById("strategicPhotoPreview")?.addEventListener("click", (event) => {
      const rmBtn = event.target.closest("[data-st-remove-keep]");
      if (!rmBtn) return;
      const url = rmBtn.getAttribute("data-st-remove-keep");
      strategicKeepUrls = strategicKeepUrls.filter((u) => u !== url);
      const photoInput = document.getElementById("strategicPhoto");
      paintStrategicPhotoPreview(photoInput ? photoInput.files : null, strategicKeepUrls.map((u) => ({ url })));
    });

    document.getElementById("strategicDetailModal")?.addEventListener("click", (event) => {
      const photo = event.target.closest("[data-survey-photo]");
      if (photo) openSurveyPhoto(photo.dataset.surveyPhoto, photo.dataset.surveyPhotoName || "");
    });
    document.getElementById("stdShowOnMapBtn")?.addEventListener("click", () => {
      if (strategicDetailActiveId != null) focusStrategicObjectOnMap(strategicDetailActiveId);
    });
    document.getElementById("stdEditBtn")?.addEventListener("click", () => {
      if (strategicDetailActiveId == null) return;
      const row = strategicObjects.find((item) => Number(item.id) === Number(strategicDetailActiveId));
      if (!row) return;
      closeStrategicDetail();
      openStrategicForm(row);
    });
    document.getElementById("stdPrintBtn")?.addEventListener("click", () => {
      const body = document.getElementById("stdPortraitBody");
      const title = document.getElementById("stdHeaderTitle")?.textContent || "Detail Objek Strategis";
      if (!body) return;
      const win = window.open("", "_blank", "width=740,height=960");
      if (!win) { window.print(); return; }
      win.document.write("<!doctype html><html lang='id'><head><meta charset='utf-8'><title>" + esc(title) + "</title>"
        + "<style>body{font-family:Poppins,Segoe UI,sans-serif;color:#0f172a;padding:28px;max-width:640px;margin:0 auto;}h1{font-size:18px;margin:0 0 4px;color:#071433;}p.sub{margin:0 0 18px;font-size:12px;color:#64748b;}.sd-doc-list{border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;}.sd-row{display:grid;grid-template-columns:165px 14px 1fr;gap:6px;padding:9px 14px;border-bottom:1px solid #e2e8f0;font-size:12.5px;}.sd-row:last-child{border-bottom:0;}.sd-row:nth-child(even){background:#f8fafc;}.sd-lbl{font-weight:700;color:#1e3a8a;}.sd-colon{text-align:center;color:#64748b;}img{max-width:160px;height:110px;object-fit:cover;border-radius:8px;margin:4px 6px 4px 0;}@media print{body{padding:0;}}</style></head><body>"
        + "<h1>OBJEK STRATEGIS — ARSY</h1><p class='sub'>" + esc(document.getElementById("stdHeaderMeta")?.textContent || "") + "</p>"
        + body.innerHTML + "</body></html>");
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 250);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (strategicDetailActiveId != null) { closeStrategicDetail(); return; }
      const modal = document.getElementById("strategicFormModal");
      if (modal && !modal.classList.contains("hidden-section")) closeStrategicForm();
    });
