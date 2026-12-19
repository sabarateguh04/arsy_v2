    const SURVEY_CAUSES = {
      Alam: ["Banjir", "Tanah Longsor", "Pohon Tumbang", "Hujan", "Berkabut"],
      Jalan: ["Jalan Berlubang", "Jalan Bergelombang", "Jalan Berkerikil", "Jalan Licin", "Jalan Menyempit", "Ada Pembangunan", "Ada Pedestrian", "Tidak Ada Pedestrian", "Kegiatan di Badan Jalan", "Kontur Jalan Miring", "Tanjakan atau Turunan Curam", "Tikungan Terlalu Tajam", "Akses Jalan Bersinggungan", "Lonjakan Volume Kendaraan"],
      "Giat Masyarakat": ["Unras", "Konser", "Pameran", "Festival", "Olahraga", "Keagamaan"],
      "Prasarana Jalan": ["APILL", "Perlintasan KA tanpa Palang", "Lampu Lalu Lintas", "Penerangan", "Rambu Jalan", "Marka Jalan", "Separator", "Tidak Ada Rambu", "Tidak Ada Marka", "Lainnya"],
      Kendaraan: ["Mogok", "Parkir Liar", "Muatan Berlebih", "Melebihi Batas Kecepatan", "Emisi dan Gas Buang", "Konsleting", "Pecah Ban", "Rem Blong", "Sistem Kemudi", "Gangguan Mesin", "Lampu Isyarat", "Sistem Transmisi", "Lainnya"],
      Peraturan: ["Andalalin", "Angkutan Online", "Regulasi Alat Berat", "Jasa Derek", "Rental Kendaraan", "Ambulans"],
      Pengemudi: ["Mengantuk", "Sikap Mental", "Minim Pengetahuan Rambu", "Lalai Merawat Kendaraan"],
      Infrastruktur: ["Pasar Tumpah", "Antrean Gerbang Tol", "Pusat Perbelanjaan", "Tempat Wisata", "Objek Vital", "Perkantoran", "Jembatan", "Stasiun", "Terminal Bus", "Bandara"],
      "Giat Kenegaraan": ["Rute VIP dan VVIP", "Upacara Kenegaraan", "Sidang Kenegaraan", "Tamu Negara"]
    };

    function surveyStamp() {
      return new Date().toLocaleString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
    }

    function fillSurveySession() {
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
      const dateEl = document.getElementById("surveyDate");
      const officerEl = document.getElementById("surveyOfficer");
      const poldaEl = document.getElementById("surveyPolda");
      const polresEl = document.getElementById("surveyPolres");
      const scopeBadge = document.getElementById("surveyHeroScope");
      if (dateEl) dateEl.value = surveyStamp();
      if (officerEl) officerEl.value = session.name + " · " + session.id;
      if (poldaEl) poldaEl.value = poldaName;
      if (polresEl) polresEl.value = polresName;
      if (scopeBadge) {
        const label = level === "kota" && polresName ? ("Polres " + polresName + " · " + poldaName) : (level === "provinsi" ? ("Polda " + poldaName) : "Nasional · 34 Polda · 500 Polres");
        scopeBadge.innerHTML = `<span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span> ${esc(label)}`;
      }
    }

    function surveyTodayYmd() {
      const now = new Date();
      const pad = (value) => String(value).padStart(2, "0");
      return now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
    }

    function surveyPastYmd(years) {
      const now = new Date();
      now.setFullYear(now.getFullYear() - (years || 2));
      const pad = (value) => String(value).padStart(2, "0");
      return now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
    }

    function syncSurveyGiatDate() {
      const input = document.getElementById("surveyGiatDate");
      if (!input) return;
      input.min = surveyPastYmd(2);
      input.max = surveyTodayYmd();
      input.disabled = false;
      input.required = true;
      if (!input.value) input.value = surveyTodayYmd();
    }

    function surveyKegiatanLabel(ymd) {
      const match = String(ymd || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!match) return "";
      const value = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
      if (Number.isNaN(value.getTime())) return "";
      return value.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    }

    function surveyKegiatanShort(ymd) {
      const match = String(ymd || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!match) return "";
      const value = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
      if (Number.isNaN(value.getTime())) return "";
      return value.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
    }

    let surveyPhotoBusy = false;
    let surveyPhotoBusyTimer = 0;
    let surveyKeepUrls = [];

    function markSurveyPhotoBusy() {
      surveyPhotoBusy = true;
      window.clearTimeout(surveyPhotoBusyTimer);
    }

    function clearSurveyPhotoBusy() {
      window.clearTimeout(surveyPhotoBusyTimer);
      surveyPhotoBusyTimer = window.setTimeout(() => {
        surveyPhotoBusy = false;
      }, 600);
    }

    function setSurveyFormBusy(on, label) {
      const node = document.getElementById("surveyFormBusy");
      const text = document.getElementById("surveyFormBusyText");
      if (text && label) text.textContent = label;
      if (node) node.classList.toggle("hidden-section", !on);
    }

    function clearSurveyPhotoPreview() {
      const wrap = document.getElementById("surveyPhotoPreview");
      if (!wrap) return;
      wrap.querySelectorAll("img").forEach((img) => {
        if (img.src && img.src.indexOf("blob:") === 0) URL.revokeObjectURL(img.src);
      });
      wrap.innerHTML = "";
      wrap.classList.add("hidden");
    }

    function paintSurveyPhotoPreview(files, existingPhotos) {
      clearSurveyPhotoPreview();
      const wrap = document.getElementById("surveyPhotoPreview");
      if (!wrap) return;
      const kept = Array.isArray(existingPhotos) ? existingPhotos : [];
      const fresh = [...(files || [])].slice(0, Math.max(0, 3 - kept.length));
      if (!kept.length && !fresh.length) return;
      wrap.classList.remove("hidden");
      const keptHtml = kept.map((p) => `<div class="relative overflow-hidden rounded-lg ring-1 ring-slate-200"><img src="${esc(p.url)}" alt="" class="h-20 w-full object-cover"><span class="absolute bottom-1 left-1 rounded bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">Tersimpan</span><button type="button" data-survey-remove-keep="${esc(p.url)}" class="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-slate-900/75 text-[10px] text-white hover:bg-red-600" title="Hapus foto tersimpan"><i class="fa-solid fa-xmark"></i></button></div>`);
      const freshHtml = fresh.map((file) => `<img src="${URL.createObjectURL(file)}" alt="" class="h-20 w-full rounded-lg object-cover ring-1 ring-slate-200">`);
      wrap.innerHTML = keptHtml.concat(freshHtml).join("");
    }

    function refreshSurveyFormPaint() {
      const form = document.getElementById("surveyForm");
      if (!form) return;
      void form.offsetWidth;
      form.style.transform = "translateZ(0)";
      window.requestAnimationFrame(() => {
        form.style.transform = "";
      });
    }

    function resetSurveyForm() {
      const form = document.getElementById("surveyForm");
      if (form) form.reset();
      const editEl = document.getElementById("surveyEditId");
      if (editEl) editEl.value = "";
      surveyKeepUrls = [];
      const heading = document.getElementById("surveyFormHeading");
      if (heading) heading.textContent = "Tambah laporan";
      const subEl = document.getElementById("surveyFormSub");
      if (subEl) subEl.textContent = "Data sesi terisi dari akun yang sedang masuk.";
      const submitBtn = document.getElementById("surveySubmitBtn");
      if (submitBtn) submitBtn.textContent = "Simpan laporan";
      fillSurveyCause();
      syncSurveyGiatDate();
      clearSurveyPhotoPreview();
      setSurveyFormBusy(false);
      const files = document.getElementById("surveyFiles");
      if (files) {
        files.classList.add("hidden");
        files.textContent = "";
      }
      const gps = document.getElementById("surveyGpsMsg");
      if (gps) gps.textContent = "GPS mengisi koordinat perangkat. Pilih di peta untuk menandai titik, lat/lng, dan nama jalan.";
      fillSurveySession();
    }

    function openSurveyForm(row) {
      if (!session || !isOperatorRole(session)) return;
      if (row && row.id && !canEditSurveyRow(row)) return;
      const done = document.getElementById("surveyDone");
      if (done) done.classList.add("hidden");
      resetSurveyForm();
      if (row && row.id) {
        const editEl = document.getElementById("surveyEditId");
        if (editEl) editEl.value = String(row.id);
        const heading = document.getElementById("surveyFormHeading");
        if (heading) heading.textContent = "Ubah Data Gangguan";
        const subEl = document.getElementById("surveyFormSub");
        if (subEl) subEl.textContent = "Mengedit laporan ID #" + row.id + " · Inputer awal: " + (row.officer || "—");
        const submitBtn = document.getElementById("surveySubmitBtn");
        if (submitBtn) submitBtn.textContent = "Simpan Perubahan";

        const giatDateEl = document.getElementById("surveyGiatDate");
        if (giatDateEl && row.kegiatanDate) {
          if (!giatDateEl.min || row.kegiatanDate < giatDateEl.min) giatDateEl.min = row.kegiatanDate;
          giatDateEl.value = row.kegiatanDate;
        }
        const setSelectVal = (id, val) => {
          const el = document.getElementById(id);
          if (!el || !val) return;
          if (![...el.options].some((o) => o.value === val || o.text === val)) {
            el.insertAdjacentHTML("beforeend", `<option value="${esc(val)}">${esc(val)}</option>`);
          }
          el.value = val;
        };
        setSelectVal("surveyGiat", row.giat || "");
        const roadEl = document.getElementById("surveyRoad");
        if (roadEl) roadEl.value = row.road || "";
        setSelectVal("surveyRawan", row.rawan || "");
        setSelectVal("surveyFaktor", row.faktor || "");
        fillSurveyCause();
        const causeEl = document.getElementById("surveyCause");
        const otherWrap = document.getElementById("surveyOtherWrap");
        const otherEl = document.getElementById("surveyOther");
        if (causeEl && row.penyebab) {
          if ([...causeEl.options].some((o) => o.value === row.penyebab || o.text === row.penyebab)) {
            causeEl.value = row.penyebab;
          } else if ([...causeEl.options].some((o) => o.value === "Lainnya" || o.text === "Lainnya")) {
            causeEl.value = "Lainnya";
            if (otherWrap) otherWrap.classList.remove("hidden");
            if (otherEl) { otherEl.required = true; otherEl.value = row.penyebab; }
          } else {
            causeEl.disabled = false;
            causeEl.insertAdjacentHTML("beforeend", `<option value="${esc(row.penyebab)}">${esc(row.penyebab)}</option>`);
            causeEl.value = row.penyebab;
          }
        }
        setSelectVal("surveyTingkat", row.tingkat || "");
        const detailEl = document.getElementById("surveyDetail");
        if (detailEl) detailEl.value = row.detail || "";
        const coordEl = document.getElementById("surveyCoord");
        if (coordEl) coordEl.value = row.coord || "";
        const existing = Array.isArray(row.photos) ? row.photos : [];
        surveyKeepUrls = existing.map((p) => p.url);
        paintSurveyPhotoPreview(null, existing);
      }
      document.getElementById("surveyFormModal").classList.remove("hidden-section");
    }
    window.openSurveyForm = openSurveyForm;

    function closeSurveyForm(force) {
      if (surveyPhotoBusy && !force) return;
      surveyPhotoBusy = false;
      setSurveyFormBusy(false);
      const modal = document.getElementById("surveyFormModal");
      if (modal) modal.classList.add("hidden-section");
    }

    let surveyFilterBound = false;
    let surveyLastUserId = "";
    let surveyPage = 1;
    let surveyPageSize = 25;
    const surveyFilterState = {
      search: "",
      polda: "all",
      polres: "all",
      giat: "all",
      status: "all",
      faktor: "all",
      penyebab: "all",
      tingkat: "all",
      date: ""
    };

    function surveyRoleMode() {
      if (!session) return "operator";
      if (session.role === "Admin" || roleLevel(session) === "nasional") return "exec1";
      if (roleLevel(session) === "provinsi") return "exec2";
      return "exec3";
    }

    function surveyColumnsForMode(mode) {
      if (mode === "exec1" || mode === "exec2") {
        return ["wilayah", "waktu_petugas", "lokasi", "penyebab", "status_tingkat", "action"];
      }
      return ["waktu_petugas", "lokasi", "penyebab", "status_tingkat", "action"];
    }

    const SURVEY_COL_LABEL = {
      wilayah: "Wilayah",
      waktu_petugas: "Waktu & Petugas",
      lokasi: "Lokasi & Koordinat",
      penyebab: "Faktor & Penyebab",
      status_tingkat: "Status & Tingkat",
      action: "Aksi"
    };

    function surveyRowPoldaName(row) {
      if (row.polda) return displayPoldaName(row.polda);
      if (row.poldaKey) return row.poldaKey === "Jakarta Raya" ? "Metro Jaya" : displayPoldaName(row.poldaKey);
      return "—";
    }

    function surveyRowPolresName(row) {
      if (row.polres) return displayPolresName(row.polres);
      if (row.kota) return (row.poldaKey === "Jakarta Raya" && row.kota === "Depok") ? "Metro Depok" : displayPolresName(row.kota);
      return "—";
    }

    function surveyRowYmd(row) {
      if (row.kegiatanDate && /^\d{4}-\d{2}-\d{2}$/.test(row.kegiatanDate)) return row.kegiatanDate;
      if (!row.at) return "";
      const d = new Date(row.at);
      if (Number.isNaN(d.getTime())) return "";
      const pad = (n) => String(n).padStart(2, "0");
      return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    }

    function surveyAllPoldaOptions(scopedRows) {
      const set = new Set();
      (scopedRows || []).forEach((r) => {
        const name = surveyRowPoldaName(r);
        if (name && name !== "—") set.add(name);
      });
      if (typeof masterCatalog !== "undefined" && Array.isArray(masterCatalog.provinsi)) {
        masterCatalog.provinsi.forEach((p) => {
          const k = poldaKey(p.name);
          if (k) set.add(k === "Jakarta Raya" ? "Metro Jaya" : displayPoldaName(k));
        });
      }
      return Array.from(set).sort((a, b) => a.localeCompare(b, "id"));
    }

    function surveyAllPolresOptions(scopedRows, mode, selectedPolda) {
      const set = new Set();
      (scopedRows || []).forEach((r) => {
        if (selectedPolda && selectedPolda !== "all" && surveyRowPoldaName(r) !== selectedPolda) return;
        const name = surveyRowPolresName(r);
        if (name && name !== "—") set.add(name);
      });
      const targetPoldaKey = mode === "exec2"
        ? sessionPoldaKey()
        : (selectedPolda && selectedPolda !== "all"
          ? (selectedPolda === "Metro Jaya" || selectedPolda === "Polda Metro Jaya" ? "Jakarta Raya" : displayPoldaName(selectedPolda))
          : "");
      if (typeof masterCatalog !== "undefined" && Array.isArray(masterCatalog.kota)) {
        masterCatalog.kota.forEach((k) => {
          const kp = k.provinsi ? poldaKey(k.provinsi) : "";
          const isMetro = METRO_KOTA.includes(k.name);
          if (targetPoldaKey) {
            if (targetPoldaKey === "Jakarta Raya") {
              if (!isMetro && kp !== "Jakarta Raya") return;
            } else if (kp !== targetPoldaKey) {
              return;
            }
          }
          const label = (targetPoldaKey === "Jakarta Raya" && k.name === "Depok") ? "Metro Depok" : displayPolresName(k.name);
          set.add(label);
        });
      }
      return Array.from(set).sort((a, b) => a.localeCompare(b, "id"));
    }

    function resetSurveyFilters() {
      surveyFilterState.search = "";
      surveyFilterState.polda = "all";
      surveyFilterState.polres = "all";
      surveyFilterState.giat = "all";
      surveyFilterState.status = "all";
      surveyFilterState.faktor = "all";
      surveyFilterState.penyebab = "all";
      surveyFilterState.tingkat = "all";
      surveyFilterState.date = "";
      surveyPage = 1;
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      setVal("surveyFilterSearch", "");
      setVal("surveyFilterPolda", "all");
      setVal("surveyFilterPolres", "all");
      setVal("surveyFilterGiat", "all");
      setVal("surveyFilterStatus", "all");
      setVal("surveyFilterFaktor", "all");
      setVal("surveyFilterPenyebab", "all");
      setVal("surveyFilterTingkat", "all");
      setVal("surveyFilterDate", "");
      syncSurveyTabStyles();
    }

    function syncSurveyTabStyles() {
      const sel = document.getElementById("surveyFilterTingkat");
      if (sel) sel.value = surveyFilterState.tingkat || "all";
      document.querySelectorAll("#surveyLevelTabs [data-sv-tab]").forEach((btn) => {
        const active = btn.getAttribute("data-sv-tab") === (surveyFilterState.tingkat || "all");
        btn.classList.toggle("ring-2", active);
        btn.classList.toggle("ring-brand-blue", active);
        btn.classList.toggle("bg-blue-50/40", active);
      });
    }

    function syncSurveyFilterOptions(scopedRows) {
      const mode = surveyRoleMode();
      const poldaWrap = document.getElementById("surveyFilterPoldaWrap");
      const polresWrap = document.getElementById("surveyFilterPolresWrap");
      const poldaSel = document.getElementById("surveyFilterPolda");
      const polresSel = document.getElementById("surveyFilterPolres");

      const showPolda = mode === "exec1";
      const showPolres = mode === "exec1" || mode === "exec2";
      if (poldaWrap) poldaWrap.classList.toggle("hidden", !showPolda);
      if (polresWrap) polresWrap.classList.toggle("hidden", !showPolres);

      if (showPolda && poldaSel) {
        const opts = surveyAllPoldaOptions(scopedRows);
        const cur = surveyFilterState.polda;
        poldaSel.innerHTML = `<option value="all">Semua Polda</option>` + opts.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
        poldaSel.value = opts.includes(cur) ? cur : "all";
        surveyFilterState.polda = poldaSel.value;
      } else {
        surveyFilterState.polda = "all";
      }

      if (showPolres && polresSel) {
        const opts = surveyAllPolresOptions(scopedRows, mode, surveyFilterState.polda);
        const cur = surveyFilterState.polres;
        polresSel.innerHTML = `<option value="all">Semua Polres</option>` + opts.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
        polresSel.value = opts.includes(cur) ? cur : "all";
        surveyFilterState.polres = polresSel.value;
      } else {
        surveyFilterState.polres = "all";
      }

      const giatSel = document.getElementById("surveyFilterGiat");
      if (giatSel) {
        const giatSet = new Set(["Survei", "Inspeksi", "Supervisi"]);
        (scopedRows || []).forEach((r) => { const g = String(r && r.giat || "").trim(); if (g) giatSet.add(g); });
        const opts = Array.from(giatSet);
        const cur = surveyFilterState.giat;
        giatSel.innerHTML = `<option value="all">Semua Jenis Giat</option>` + opts.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
        giatSel.value = opts.includes(cur) ? cur : "all";
        surveyFilterState.giat = giatSel.value;
      }

      const statusSel = document.getElementById("surveyFilterStatus");
      if (statusSel) {
        const statusSet = new Set(["Rawan Laka", "Rawan Perlambatan", "Rawan Langgar", "Rawan Tindak Pidana", "Rawan Bencana", "Black Spot", "Trouble Spot"]);
        (scopedRows || []).forEach((r) => { const st = String(r && r.rawan || "").trim(); if (st) statusSet.add(st); });
        const opts = Array.from(statusSet);
        const cur = surveyFilterState.status;
        statusSel.innerHTML = `<option value="all">Semua Status</option>` + opts.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
        statusSel.value = opts.includes(cur) ? cur : "all";
        surveyFilterState.status = statusSel.value;
      }

      const faktorSel = document.getElementById("surveyFilterFaktor");
      if (faktorSel) {
        const faktorSet = new Set(Object.keys(SURVEY_CAUSES));
        (scopedRows || []).forEach((r) => { const f = String(r && r.faktor || "").trim(); if (f) faktorSet.add(f); });
        const opts = Array.from(faktorSet);
        const cur = surveyFilterState.faktor;
        faktorSel.innerHTML = `<option value="all">Semua Faktor</option>` + opts.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
        faktorSel.value = opts.includes(cur) ? cur : "all";
        surveyFilterState.faktor = faktorSel.value;
      }

      const penyebabSel = document.getElementById("surveyFilterPenyebab");
      if (penyebabSel) {
        const activeFaktor = surveyFilterState.faktor;
        const penyebabSet = new Set();
        if (activeFaktor !== "all" && Array.isArray(SURVEY_CAUSES[activeFaktor])) {
          SURVEY_CAUSES[activeFaktor].forEach((c) => { if (c && c !== "Lainnya") penyebabSet.add(c); });
        } else if (activeFaktor === "all") {
          Object.values(SURVEY_CAUSES).forEach((arr) => arr.forEach((c) => { if (c && c !== "Lainnya") penyebabSet.add(c); }));
        }
        (scopedRows || []).forEach((r) => {
          if (activeFaktor !== "all" && String(r && r.faktor || "").trim() !== activeFaktor) return;
          const p = String(r && r.penyebab || "").trim();
          if (p) penyebabSet.add(p);
        });
        const opts = Array.from(penyebabSet).sort((a, b) => a.localeCompare(b, "id"));
        const cur = surveyFilterState.penyebab;
        penyebabSel.innerHTML = `<option value="all">Semua Penyebab</option>` + opts.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
        penyebabSel.value = opts.includes(cur) ? cur : "all";
        surveyFilterState.penyebab = penyebabSel.value;
      }
    }

    function bindSurveyFilters() {
      if (surveyFilterBound) return;
      surveyFilterBound = true;
      document.querySelectorAll("#surveyLevelTabs [data-sv-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          surveyFilterState.tingkat = btn.getAttribute("data-sv-tab") || "all";
          surveyPage = 1;
          syncSurveyTabStyles();
          renderSurveyTable();
        });
      });
      document.getElementById("surveyStatusStrip")?.addEventListener("click", (event) => {
        const pill = event.target.closest("[data-sv-status]");
        if (!pill) return;
        const st = pill.getAttribute("data-sv-status") || "all";
        surveyFilterState.status = (st === "all" || surveyFilterState.status === st) ? "all" : st;
        surveyPage = 1;
        const sel = document.getElementById("surveyFilterStatus");
        if (sel) sel.value = surveyFilterState.status;
        renderSurveyTable();
      });
      document.getElementById("surveyPageSize")?.addEventListener("change", (event) => {
        surveyPageSize = Math.max(10, Number(event.target.value) || 25);
        surveyPage = 1;
        renderSurveyTable();
      });
      document.getElementById("surveyPageBtns")?.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-sv-page]");
        if (!btn) return;
        const nextP = Number(btn.getAttribute("data-sv-page"));
        if (Number.isFinite(nextP) && nextP >= 1) {
          surveyPage = nextP;
          renderSurveyTable();
          document.getElementById("surveyResult")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
      const onChange = (id, key, after) => {
        const el = document.getElementById(id);
        if (!el) return;
        const ev = el.tagName === "INPUT" && el.type === "search" ? "input" : "change";
        el.addEventListener(ev, () => {
          surveyFilterState[key] = el.value;
          surveyPage = 1;
          if (typeof after === "function") after();
          renderSurveyTable();
        });
      };
      onChange("surveyFilterSearch", "search");
      onChange("surveyFilterPolda", "polda", () => {
        surveyFilterState.polres = "all";
        const polresSel = document.getElementById("surveyFilterPolres");
        if (polresSel) polresSel.value = "all";
      });
      onChange("surveyFilterPolres", "polres");
      onChange("surveyFilterGiat", "giat");
      onChange("surveyFilterStatus", "status");
      onChange("surveyFilterFaktor", "faktor", () => {
        surveyFilterState.penyebab = "all";
        const penyebabSel = document.getElementById("surveyFilterPenyebab");
        if (penyebabSel) penyebabSel.value = "all";
      });
      onChange("surveyFilterPenyebab", "penyebab");
      onChange("surveyFilterTingkat", "tingkat", () => { syncSurveyTabStyles(); });
      onChange("surveyFilterDate", "date");
      const resetBtn = document.getElementById("surveyFilterReset");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          resetSurveyFilters();
          renderSurveyTable();
        });
      }
    }

    function paintSurvey() {
      if (!session) return;
      bindSurveyFilters();
      if (surveyLastUserId !== session.id) {
        surveyLastUserId = session.id;
        resetSurveyFilters();
      }
      const isOperator = isOperatorRole(session);
      const addBtn = document.getElementById("surveyAddBtn");
      const addEmpty = document.getElementById("surveyAddEmpty");
      if (addBtn) addBtn.classList.toggle("hidden", !isOperator);
      if (addEmpty) addEmpty.classList.toggle("hidden", !isOperator);
      fillSurveySession();
      renderSurveyTable();
    }

    let surveyReports = [];
    const surveyOpen = new Set();
    const SURVEY_BADGE = { PG: "survey-pg", AG: "survey-ag", GN: "survey-gn" };
    const SURVEY_LEVEL = { PG: "Potensi Gangguan", AG: "Ambang Gangguan", GN: "Gangguan Nyata" };

    function formatAuditStamp(iso) {
      if (!iso) return "";
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return "";
      return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) + " · "
        + d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    }

    function renderAuditLogList(row) {
      const logs = Array.isArray(row && row.auditLogs) && row.auditLogs.length
        ? row.auditLogs
        : [
            ...(row && row.updatedByName ? [{
              action: "update",
              actorName: row.updatedByName,
              actorRole: "",
              summary: "Pembaruan data terakhir",
              at: row.updatedAt || row.at
            }] : []),
            {
              action: "create",
              actorName: (row && row.officer) || "Inputer Awal",
              actorRole: "",
              summary: "Input data awal",
              at: row && row.at
            }
          ];
      const createLog = logs.find((l) => l.action === "create");
      const updateLogs = logs.filter((l) => l.action === "update");
      const latestUpdater = updateLogs[0] || (row && row.updatedByName ? { actorName: row.updatedByName, at: row.updatedAt } : null);
      const inputerName = (createLog && createLog.actorName) || (row && row.officer) || "—";
      const inputerTime = formatAuditStamp((createLog && createLog.at) || (row && row.at));
      const updaterTime = latestUpdater ? formatAuditStamp(latestUpdater.at) : "";
      const summaryCards = `<div class="mb-2 grid gap-2 sm:grid-cols-2">
        <div class="sd-audit-summary-card rounded-lg border border-sky-200/80 bg-sky-50/75 px-2.5 py-2">
          <p class="text-[10px] font-bold uppercase tracking-wide text-sky-700">Inputer Awal</p>
          <p class="sd-audit-actor mt-0.5 truncate text-xs font-bold text-[#0b1f4a]">${esc(inputerName)}</p>
          <p class="sd-audit-time text-[10px] tabular-nums text-slate-500">${esc(inputerTime || "—")}</p>
        </div>
        <div class="sd-audit-summary-card rounded-lg border border-amber-200/80 bg-amber-50/75 px-2.5 py-2">
          <p class="text-[10px] font-bold uppercase tracking-wide text-amber-700">Updater Berikutnya</p>
          <p class="sd-audit-actor mt-0.5 truncate text-xs font-bold text-[#0b1f4a]">${esc(latestUpdater && latestUpdater.actorName ? latestUpdater.actorName : "Belum pernah diubah")}</p>
          <p class="sd-audit-time text-[10px] tabular-nums text-slate-500">${esc(latestUpdater ? ((updaterTime || "—") + (updateLogs.length > 1 ? " · " + updateLogs.length + "x update" : "")) : "Data masih orisinal")}</p>
        </div>
      </div>`;
      const listHtml = logs.map((log, idx) => {
        const isCreate = log.action === "create";
        const badgeCls = isCreate ? "bg-sky-100 text-sky-800" : "bg-amber-100 text-amber-800";
        const updNum = updateLogs.length - idx;
        const badgeTxt = isCreate ? "Inputer Awal" : ("Updater" + (updateLogs.length > 1 ? " #" + updNum : ""));
        const stamp = formatAuditStamp(log.at);
        const detailLine = log.summary || (isCreate ? "Input data awal" : ("Diperbarui atas input dari " + inputerName));
        return `<div class="sd-audit-item flex items-start justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-2 text-xs">
          <div class="min-w-0">
            <p class="sd-audit-actor font-semibold text-[#0b1f4a]">
              <span class="mr-1.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${badgeCls}">${badgeTxt}</span>
              ${esc(log.actorName || "—")}${log.actorRole ? ` <span class="sd-audit-role font-normal text-slate-500">(${esc(log.actorRole)})</span>` : ""}
            </p>
            <p class="sd-audit-summary mt-0.5 text-[11px] text-slate-600">${esc(detailLine)}</p>
          </div>
          <span class="sd-audit-time shrink-0 text-[10px] tabular-nums text-slate-400">${esc(stamp)}</span>
        </div>`;
      }).join("");
      return summaryCards + `<div class="space-y-1.5">${listHtml}</div>`;
    }
    window.renderAuditLogList = renderAuditLogList;
    window.formatAuditStamp = formatAuditStamp;

    function surveyField(label, value) {
      return `<div class="border-b border-[#eef3f8] px-4 py-3 sm:border-r"><p class="text-[11px] font-semibold uppercase tracking-wide text-slate-400">${label}</p><p class="mt-1 text-sm font-medium text-[#0b1f4a]">${esc(value || "—")}</p></div>`;
    }

    function surveyPhotoThumb(photo, size) {
      const box = size === "lg"
        ? "h-28 w-full sm:h-36"
        : "h-10 w-10";
      return `<button type="button" data-survey-photo="${esc(photo.url)}" data-survey-photo-name="${esc(photo.name || "Foto laporan")}" class="group relative overflow-hidden rounded-xl ring-1 ring-slate-200 transition hover:ring-brand-blue" aria-label="Perbesar ${esc(photo.name || "foto")}">
        <img src="${esc(photo.url)}" alt="${esc(photo.name || "")}" class="${box} object-cover">
        <span class="pointer-events-none absolute inset-0 grid place-items-center bg-slate-950/0 text-white opacity-0 transition group-hover:bg-slate-950/35 group-hover:opacity-100"><i class="fa-solid fa-magnifying-glass-plus text-xs"></i></span>
      </button>`;
    }

    function surveyIsMetroCity(name) {
      const n = typeof normPolresShared === "function" ? normPolresShared(name) : String(name || "").toUpperCase();
      if (!n) return false;
      return METRO_KOTA.some((c) => (typeof normPolresShared === "function" ? normPolresShared(c) : c.toUpperCase()) === n)
        || n === "KAB. TANGERANG" || n === "TANGERANG" || n === "BEKASI" || n === "KAB. BEKASI";
    }

    function surveyVisible(row) {
      if (!session || !row) return false;
      if (session.role === "Admin" || roleLevel(session) === "nasional") return true;
      const key = poldaKey(sessionPoldaKey());
      const rPolda = poldaKey(row.poldaKey || row.polda);
      if (roleLevel(session) === "provinsi") {
        if (!key) return false;
        if (key === "Jakarta Raya") return rPolda === "Jakarta Raya" || surveyIsMetroCity(row.kota || row.polres);
        return rPolda === key;
      }
      if (!session.kota) return false;
      const normFn = typeof normPolresShared === "function" ? normPolresShared : normalizePolresKey;
      const want = normFn(session.kota);
      const cityMatch = (row.kota && (row.kota === session.kota || normFn(row.kota) === want))
        || (row.polres && normFn(row.polres) === want);
      if (!cityMatch) return false;
      if (key && rPolda && key !== rPolda) {
        if ((key === "Jakarta Raya" || rPolda === "Jakarta Raya") && surveyIsMetroCity(session.kota)) return true;
        return false;
      }
      return true;
    }

    function canEditSurveyRow(row) {
      return Boolean(session && isOperatorRole(session) && row && surveyVisible(row));
    }
    window.canEditSurveyRow = canEditSurveyRow;

    function surveyWhen(date) {
      const value = date instanceof Date ? date : new Date(date);
      return {
        day: value.toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
        time: value.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
      };
    }

    function readPhotoRaw(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve({ name: file.name, data: reader.result });
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
    }

    function loadSurveyImage(file) {
      return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const image = new Image();
        image.onload = () => {
          URL.revokeObjectURL(url);
          resolve(image);
        };
        image.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error("photo"));
        };
        image.src = url;
      });
    }

    function canvasToBlob(canvas, type, quality) {
      return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error("blob"));
        }, type, quality);
      });
    }

    function blobToDataUrl(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
    }

    async function readPhoto(file) {
      try {
        const image = await loadSurveyImage(file);
        const max = 1600;
        let width = image.naturalWidth || image.width;
        let height = image.naturalHeight || image.height;
        if (!width || !height) throw new Error("size");
        const scale = Math.min(1, max / Math.max(width, height));
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(image, 0, 0, width, height);
        const blob = await canvasToBlob(canvas, "image/jpeg", 0.82);
        const data = await blobToDataUrl(blob);
        const base = String(file.name || "foto").replace(/\.[^.]+$/, "");
        return { name: base + ".jpg", data };
      } catch (error) {
        return readPhotoRaw(file);
      }
    }

    async function persistGrants() {
      try {
        const response = await fetch("/api/grants", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(menuGrants)
        });
        return response.ok;
      } catch (error) {
        return false;
      }
    }

    function surveyMatchesFilter(row) {
      if (surveyFilterState.polda !== "all" && surveyRowPoldaName(row) !== surveyFilterState.polda) return false;
      if (surveyFilterState.polres !== "all" && surveyRowPolresName(row) !== surveyFilterState.polres) return false;
      if (surveyFilterState.giat !== "all" && String(row.giat || "").trim() !== surveyFilterState.giat) return false;
      if (surveyFilterState.status !== "all" && (row.rawan || "") !== surveyFilterState.status) return false;
      if (surveyFilterState.faktor !== "all" && String(row.faktor || "").trim() !== surveyFilterState.faktor) return false;
      if (surveyFilterState.penyebab !== "all" && String(row.penyebab || "").trim() !== surveyFilterState.penyebab) return false;
      if (surveyFilterState.tingkat !== "all" && (row.tingkat || "") !== surveyFilterState.tingkat) return false;
      if (surveyFilterState.date && surveyRowYmd(row) !== surveyFilterState.date) return false;
      const q = (surveyFilterState.search || "").trim().toLowerCase();
      if (q) {
        const hay = [
          surveyRowPoldaName(row),
          surveyRowPolresName(row),
          row.officer,
          row.updatedByName,
          row.road,
          row.penyebab,
          row.faktor,
          row.rawan,
          row.tingkat,
          row.giat,
          row.detail
        ].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }

    function surveyHasActiveFilter() {
      return Boolean(
        (surveyFilterState.search || "").trim()
        || surveyFilterState.polda !== "all"
        || surveyFilterState.polres !== "all"
        || surveyFilterState.giat !== "all"
        || surveyFilterState.status !== "all"
        || surveyFilterState.faktor !== "all"
        || surveyFilterState.penyebab !== "all"
        || surveyFilterState.tingkat !== "all"
        || surveyFilterState.date
      );
    }

    function renderSurveyTable() {
      const scopedRows = surveyReports.filter(surveyVisible);
      syncSurveyFilterOptions(scopedRows);
      syncSurveyTabStyles();

      const fmtNum = (n) => Number(n || 0).toLocaleString("id-ID");
      const allCnt = scopedRows.length;
      const pgCnt = scopedRows.filter((r) => r.tingkat === "PG").length;
      const agCnt = scopedRows.filter((r) => r.tingkat === "AG").length;
      const gnCnt = scopedRows.filter((r) => r.tingkat === "GN").length;
      const setSvText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = String(v); };
      const pctOf = (n) => allCnt ? (Math.round((n / allCnt) * 1000) / 10).toFixed(1).replace(".0", "") + "%" : "0%";
      setSvText("svTabCountAll", fmtNum(allCnt));
      setSvText("svTabCountPG", fmtNum(pgCnt));
      setSvText("svTabCountAG", fmtNum(agCnt));
      setSvText("svTabCountGN", fmtNum(gnCnt));
      setSvText("svTabShareAll", "100% cakupan");
      setSvText("svTabSharePG", pctOf(pgCnt));
      setSvText("svTabShareAG", pctOf(agCnt));
      setSvText("svTabShareGN", pctOf(gnCnt));
      const setSvBar = (id, n) => { const el = document.getElementById(id); if (el) el.style.width = (allCnt ? Math.round((n / allCnt) * 100) : 0) + "%"; };
      setSvBar("svTabBarPG", pgCnt);
      setSvBar("svTabBarAG", agCnt);
      setSvBar("svTabBarGN", gnCnt);

      const stripEl = document.getElementById("surveyStatusStrip");
      const baseForStrip = scopedRows.filter((r) => {
        if (surveyFilterState.tingkat !== "all" && r.tingkat !== surveyFilterState.tingkat) return false;
        if (surveyFilterState.polda !== "all" && surveyRowPoldaName(r) !== surveyFilterState.polda) return false;
        if (surveyFilterState.polres !== "all" && surveyRowPolresName(r) !== surveyFilterState.polres) return false;
        return true;
      });
      if (stripEl) {
        const stCounts = new Map();
        baseForStrip.forEach((r) => {
          const st = String(r.rawan || "").trim();
          if (!st) return;
          stCounts.set(st, (stCounts.get(st) || 0) + 1);
        });
        const sortedSt = [...stCounts.entries()].sort((a, b) => b[1] - a[1]);
        if (sortedSt.length) {
          stripEl.classList.remove("hidden");
          const allOn = surveyFilterState.status === "all";
          const stIcon = (st) => {
            if (/black spot/i.test(st)) return { icon: "fa-skull-crossbones", color: "#dc2626" };
            if (/trouble spot/i.test(st)) return { icon: "fa-traffic-light", color: "#d97706" };
            if (/bencana/i.test(st)) return { icon: "fa-cloud-showers-heavy", color: "#0284c7" };
            if (/pidana/i.test(st)) return { icon: "fa-handcuffs", color: "#7c3aed" };
            if (/perlambatan/i.test(st)) return { icon: "fa-car-burst", color: "#ea580c" };
            if (/langgar/i.test(st)) return { icon: "fa-ban", color: "#e11d48" };
            return { icon: "fa-triangle-exclamation", color: "#f59e0b" };
          };
          stripEl.innerHTML = `<span class="mr-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400"><i class="fa-solid fa-tags text-[9px]"></i> Status:</span>`
            + `<button type="button" data-sv-status="all" class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${allOn ? "border-[#0b1f4a] bg-[#0b1f4a] text-white shadow-xs" : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"}">Semua <span class="tabular-nums opacity-80">${fmtNum(baseForStrip.length)}</span></button>`
            + sortedSt.map(([st, cnt]) => {
              const m = stIcon(st);
              const on = surveyFilterState.status === st;
              return `<button type="button" data-sv-status="${esc(st)}" class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${on ? "border-brand-blue bg-[#eef4ff] text-brand-blue ring-1 ring-brand-blue/30" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"}"><i class="fa-solid ${m.icon} text-[10px]" style="color:${m.color}"></i>${esc(st)} <span class="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-slate-600">${fmtNum(cnt)}</span></button>`;
            }).join("");
        } else {
          stripEl.classList.add("hidden");
          stripEl.innerHTML = "";
        }
      }

      const rows = scopedRows.filter(surveyMatchesFilter);
      const mode = surveyRoleMode();
      const cols = surveyColumnsForMode(mode);
      const isOperator = isOperatorRole(session);

      const head = document.getElementById("surveyTableHead");
      const empty = document.getElementById("surveyEmpty");
      const emptyTitle = document.getElementById("surveyEmptyTitle");
      const emptyDesc = document.getElementById("surveyEmptyDesc");
      const addBtn = document.getElementById("surveyAddBtn");
      const addEmpty = document.getElementById("surveyAddEmpty");
      const wrap = document.getElementById("surveyTableWrap");
      const body = document.getElementById("surveyRows");
      const count = document.getElementById("surveyCount");
      const tally = document.getElementById("surveyTally");
      const pagBar = document.getElementById("surveyPaginationBar");
      const pagInfo = document.getElementById("surveyPageInfo");
      const pagBtns = document.getElementById("surveyPageBtns");
      if (!body) return;

      if (addBtn) addBtn.classList.toggle("hidden", !isOperator);
      if (addEmpty) addEmpty.classList.toggle("hidden", !isOperator || surveyHasActiveFilter());

      if (head) {
        head.innerHTML = `<tr class="border-b border-slate-200/80 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">${cols.map((col, idx) => `<th class="py-3 px-3 font-bold${idx === 0 ? " pl-4 sm:pl-5" : ""}${col === "action" ? " pr-4 sm:pr-5 text-right" : ""}">${esc(SURVEY_COL_LABEL[col] || col)}</th>`).join("")}</tr>`;
      }

      const total = rows.length;
      const filtered = surveyHasActiveFilter();
      const scoped = session && roleLevel(session) !== "nasional";
      const totalPages = Math.max(1, Math.ceil(total / surveyPageSize));
      if (surveyPage > totalPages) surveyPage = totalPages;
      if (surveyPage < 1) surveyPage = 1;
      const startIdx = total ? (surveyPage - 1) * surveyPageSize : 0;
      const pageRows = rows.slice(startIdx, startIdx + surveyPageSize);

      count.textContent = total
        ? (filtered
          ? `${fmtNum(total)} dari ${fmtNum(scopedRows.length)} laporan sesuai filter`
          : `${fmtNum(total)} laporan` + (scoped ? " pada cakupan akun ini" : " seluruh Indonesia"))
        : (filtered
          ? "Tidak ada laporan yang cocok dengan filter."
          : "Belum ada laporan pada cakupan wilayah ini.");
      tally.innerHTML = total
        ? ["PG", "AG", "GN"].map((level) => `<span class="${SURVEY_BADGE[level]} rounded-full px-2.5 py-1">${level} ${fmtNum(rows.filter((row) => row.tingkat === level).length)}</span>`).join("")
        : "";

      if (emptyTitle) emptyTitle.textContent = filtered ? "Tidak ada data yang cocok" : "Belum ada laporan";
      if (emptyDesc) {
        emptyDesc.textContent = filtered
          ? "Coba ubah atau reset filter di atas untuk menampilkan seluruh laporan."
          : (isOperator ? "Tambah laporan baru untuk mengisi form." : "Belum ada laporan pada cakupan wilayah ini.");
      }

      empty.classList.toggle("hidden", total > 0);
      wrap.classList.toggle("hidden", total === 0);
      if (pagBar) pagBar.classList.toggle("hidden", total === 0);

      body.innerHTML = pageRows.map((row) => {
        const when = surveyWhen(row.at);
        const poldaLabel = surveyRowPoldaName(row);
        const polresLabel = surveyRowPolresName(row);
        const iconTile = row.tingkat === "GN"
          ? { bg: "bg-rose-50 ring-rose-200/70", icon: "fa-burst", color: "#e11d48" }
          : (row.tingkat === "AG"
            ? { bg: "bg-amber-50 ring-amber-200/70", icon: "fa-triangle-exclamation", color: "#d97706" }
            : { bg: "bg-sky-50 ring-sky-200/70", icon: "fa-eye", color: "#0284c7" });
        const cellHtml = {
          wilayah: `<td class="px-3 py-3 pl-4 sm:pl-5 align-top">
            <p class="font-semibold leading-snug text-[#0b1f4a]">${esc(polresLabel)}</p>
            ${mode === "exec1" ? `<p class="mt-0.5 text-[11px] font-medium leading-tight text-slate-500">${esc(poldaLabel)}</p>` : ""}
          </td>`,
          waktu_petugas: `<td class="px-3 py-3 align-top${cols[0] === "waktu_petugas" ? " pl-4 sm:pl-5" : ""}">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="whitespace-nowrap font-bold text-[#0b1f4a]">${esc(surveyKegiatanShort(row.kegiatanDate) || when.day)}</span>
              <span class="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">${esc(row.giat || "Lapor")}</span>
            </div>
            <p class="mt-1 text-xs font-medium text-slate-700">${esc(row.officer || "—")}</p>
            ${row.updatedByName ? `<p class="mt-0.5 text-[10.5px] font-medium leading-tight text-amber-700"><i class="fa-solid fa-pen-nib mr-1 text-[9px]"></i>Update: ${esc(row.updatedByName)}</p>` : `<p class="mt-0.5 text-[10.5px] text-slate-400">${esc(when.time)}</p>`}
          </td>`,
          lokasi: `<td class="px-3 py-3 align-top">
            <p class="line-clamp-2 max-w-[15rem] font-medium leading-snug text-slate-700">${esc(row.road || "—")}</p>
            ${row.coord ? `<p class="mt-1 inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10.5px] text-slate-600 tabular-nums"><i class="fa-solid fa-location-dot text-[9px] text-slate-400"></i> ${esc(row.coord)}</p>` : ""}
          </td>`,
          penyebab: `<td class="px-3 py-3 align-top">
            <p class="line-clamp-2 max-w-[14rem] font-semibold leading-snug text-[#0b1f4a]">${esc(row.penyebab || "—")}</p>
            ${row.faktor ? `<span class="mt-1 inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-600">${esc(row.faktor)}</span>` : ""}
          </td>`,
          status_tingkat: `<td class="px-3 py-3 align-top">
            <div class="flex items-start gap-2.5">
              <span class="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl ring-1 ${iconTile.bg}">
                <i class="fa-solid ${iconTile.icon} text-xs" style="color:${iconTile.color}"></i>
              </span>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-1">
                  <span class="${SURVEY_BADGE[row.tingkat] || "survey-pg"} rounded-full px-2 py-0.5 text-[10.5px] font-bold" title="${esc(SURVEY_LEVEL[row.tingkat] || row.tingkat)}">${esc(row.tingkat || "—")}</span>
                  <span class="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">${esc(row.rawan || "—")}</span>
                </div>
                <p class="mt-1 text-[10.5px] text-slate-500">${esc(SURVEY_LEVEL[row.tingkat] || row.tingkat || "")}</p>
              </div>
            </div>
          </td>`,
          action: (() => {
            const canEditRow = canEditSurveyRow(row);
            const canDeleteRow = Boolean(session && (session.role === "Admin" || (isOperator && (!row.userId || row.userId === session.id))));
            return `<td class="whitespace-nowrap px-3 py-3 pr-4 sm:pr-5 text-right align-top">
            <button type="button" data-survey-open="${row.id}" class="inline-flex items-center gap-1.5 rounded-xl bg-[#eef4ff] px-3 py-1.5 text-xs font-semibold text-brand-blue transition hover:bg-[#dce8ff]"><i class="fa-regular fa-file-lines text-[11px]"></i> Detail</button>
            ${canEditRow ? `<button type="button" data-survey-edit="${row.id}" class="ml-1 rounded-xl bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-100">Ubah</button>` : ""}
            ${canDeleteRow ? `<button type="button" data-survey-del="${row.id}" class="ml-1 rounded-xl px-2 py-1.5 text-xs font-semibold text-slate-400 transition hover:bg-red-50 hover:text-red-600">Hapus</button>` : ""}
          </td>`;
          })()
        };

        return `<tr class="border-b border-slate-100 align-top transition-colors hover:bg-[#f6f9ff]">${cols.map((c) => cellHtml[c]).join("")}</tr>`;
      }).join("");

      if (pagInfo && total > 0) {
        const endIdx = Math.min(total, startIdx + pageRows.length);
        pagInfo.textContent = `Menampilkan ${fmtNum(startIdx + 1)}–${fmtNum(endIdx)} dari ${fmtNum(total)} laporan (Halaman ${fmtNum(surveyPage)} / ${fmtNum(totalPages)})`;
      }
      if (pagBtns && total > 0) {
        const pages = [];
        const addP = (p) => { if (!pages.includes(p)) pages.push(p); };
        addP(1);
        for (let p = Math.max(1, surveyPage - 1); p <= Math.min(totalPages, surveyPage + 1); p++) addP(p);
        addP(totalPages);
        pages.sort((a, b) => a - b);
        const btnCls = "grid h-8 min-w-[2rem] place-items-center rounded-lg border px-2 text-xs font-semibold transition";
        let html = `<button type="button" data-sv-page="${Math.max(1, surveyPage - 1)}" ${surveyPage <= 1 ? "disabled" : ""} class="${btnCls} ${surveyPage <= 1 ? "border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"}"><i class="fa-solid fa-chevron-left text-[10px]"></i></button>`;
        let prev = 0;
        for (const p of pages) {
          if (prev && p - prev > 1) html += `<span class="px-1 text-xs text-slate-400">…</span>`;
          const act = p === surveyPage;
          html += `<button type="button" data-sv-page="${p}" class="${btnCls} ${act ? "border-[#0b1f4a] bg-[#0b1f4a] text-white shadow-xs" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"}">${fmtNum(p)}</button>`;
          prev = p;
        }
        html += `<button type="button" data-sv-page="${Math.min(totalPages, surveyPage + 1)}" ${surveyPage >= totalPages ? "disabled" : ""} class="${btnCls} ${surveyPage >= totalPages ? "border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"}"><i class="fa-solid fa-chevron-right text-[10px]"></i></button>`;
        pagBtns.innerHTML = html;
      }
    }

    let surveyDetailActiveId = null;

    function openSurveyDetail(id) {
      const row = surveyReports.find((item) => Number(item.id) === Number(id));
      const modal = document.getElementById("surveyDetailModal");
      if (!row || !modal) return;
      if (typeof closeStrategicDetail === "function") closeStrategicDetail();
      if (typeof closeMapOverlaysForDetail === "function") closeMapOverlaysForDetail();
      surveyDetailActiveId = row.id;
      const when = surveyWhen(row.at);
      const poldaLabel = surveyRowPoldaName(row);
      const polresLabel = surveyRowPolresName(row);
      const tingkatFull = (row.tingkat || "—") + (SURVEY_LEVEL[row.tingkat] ? " · " + SURVEY_LEVEL[row.tingkat] : "");
      const set = (elId, val) => { const el = document.getElementById(elId); if (el) el.textContent = val || "—"; };

      set("sdHeaderTitle", row.road || "Detail Laporan Lapangan");
      set("sdHeaderMeta", "ID #" + row.id + " · Dilaporkan " + when.day + " · " + when.time);
      const hBadge = document.getElementById("sdHeaderBadge");
      if (hBadge) {
        hBadge.className = (SURVEY_BADGE[row.tingkat] || "survey-pg") + " rounded-full px-2.5 py-1 text-[11px] font-extrabold";
        hBadge.textContent = row.tingkat || "—";
      }

      set("sdPolda", poldaLabel);
      set("sdPolres", polresLabel);
      set("sdPetugas", (row.officer || "—") + " · " + when.day + " " + when.time);
      set("sdUpdater", row.updatedByName ? (row.updatedByName + (row.updatedAt ? " · " + formatAuditStamp(row.updatedAt) : "")) : "Belum pernah diubah");
      set("sdTanggal", surveyKegiatanLabel(row.kegiatanDate) || (when.day + " · " + when.time));
      set("sdJenis", row.giat || "—");
      set("sdKoordinat", row.coord || "—");
      set("sdLokasi", row.road || "—");

      const stEl = document.getElementById("sdStatus");
      if (stEl) {
        stEl.innerHTML = row.rawan
          ? `<span class="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">${esc(row.rawan)}</span>`
          : "—";
      }
      const tkEl = document.getElementById("sdTingkat");
      if (tkEl) {
        tkEl.innerHTML = `<span class="${SURVEY_BADGE[row.tingkat] || "survey-pg"} inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold">${esc(tingkatFull)}</span>`;
      }
      set("sdFaktor", row.faktor || "—");
      set("sdPenyebab", row.penyebab || "—");
      set("sdKeterangan", row.detail || "—");

      const photoBox = document.getElementById("sdPhotos");
      if (photoBox) {
        const photos = Array.isArray(row.photos) ? row.photos : [];
        photoBox.innerHTML = photos.length
          ? `<div class="grid grid-cols-2 gap-2 sm:grid-cols-3">${photos.map((photo) => surveyPhotoThumb(photo, "lg")).join("")}</div><p class="mt-1.5 text-[11px] text-slate-400">Klik foto untuk memperbesar.</p>`
          : `<span class="text-slate-400">Tidak ada foto dokumentasi</span>`;
      }

      const mapBtn = document.getElementById("sdShowOnMapBtn");
      if (mapBtn) {
        const hasCoord = Boolean(parseSurveyCoord(row.coord));
        mapBtn.classList.toggle("hidden", !hasCoord);
      }
      const auditBox = document.getElementById("sdAuditLogs");
      if (auditBox) auditBox.innerHTML = renderAuditLogList(row);
      const editBtn = document.getElementById("sdEditBtn");
      if (editBtn) editBtn.classList.toggle("hidden", !canEditSurveyRow(row));

      modal.classList.remove("hidden-section");
    }

    function closeSurveyDetail() {
      const modal = document.getElementById("surveyDetailModal");
      if (modal) modal.classList.add("hidden-section");
      surveyDetailActiveId = null;
    }

    function focusSurveyReportOnMap(id) {
      const row = surveyReports.find((item) => Number(item.id) === Number(id));
      if (!row) return;
      const parsed = parseSurveyCoord(row.coord);
      const switching = typeof activeView !== "undefined" && activeView !== "viewMap";
      closeSurveyDetail();
      if (switching && typeof switchOperatorView === "function") switchOperatorView("viewMap");
      const delay = switching ? 380 : 60;
      setTimeout(() => {
        const gBox = document.getElementById("gisGangguan");
        const lOp = document.getElementById("legendLayerOperator");
        if (lOp) lOp.checked = true;
        if (gBox && !gBox.checked) {
          gBox.checked = true;
          gBox.dispatchEvent(new Event("change", { bubbles: true }));
        }
        const tKey = row.tingkat === "GN" ? "GN" : row.tingkat === "AG" ? "AG" : "PG";
        const tBtn = document.querySelector("[data-op-tingkat=\"" + tKey + "\"]");
        if (tBtn && !tBtn.classList.contains("is-on")) tBtn.click();
        if (typeof paintOperatorReportMarkers === "function") paintOperatorReportMarkers();
        if (parsed && map && typeof map.flyTo === "function") {
          map.flyTo({ center: [parsed.lng, parsed.lat], zoom: 14, offset: [0, 145], duration: 900, essential: true });
          if (typeof openOperatorReportPopup === "function") {
            setTimeout(() => openOperatorReportPopup(row), 460);
          }
        }
      }, delay);
    }

    window.openSurveyDetail = openSurveyDetail;
    window.closeSurveyDetail = closeSurveyDetail;
    window.focusSurveyReportOnMap = focusSurveyReportOnMap;

    function fillSurveyCause() {
      const factor = document.getElementById("surveyFaktor").value;
      const wrap = document.getElementById("surveyCauseWrap");
      const select = document.getElementById("surveyCause");
      const otherWrap = document.getElementById("surveyOtherWrap");
      const other = document.getElementById("surveyOther");
      otherWrap.classList.add("hidden");
      other.required = false;
      other.value = "";
      if (wrap) wrap.classList.remove("hidden");
      const list = SURVEY_CAUSES[factor];
      if (!list) {
        select.disabled = true;
        select.required = false;
        select.innerHTML = `<option value="" disabled selected>Pilih faktor terlebih dahulu</option>`;
        return;
      }
      select.disabled = false;
      select.innerHTML = `<option value="" disabled selected>Pilih penyebab</option>` + list.map((item) => `<option>${esc(item)}</option>`).join("");
      select.required = true;
    }

    let surveyPickMap = null;
    let surveyPickMarker = null;
    let surveyPickDraft = { lat: null, lng: null, road: "" };
    let surveyGeoSeq = 0;
    let surveyMapTarget = null;

    function activeSurveyMapTarget() {
      return surveyMapTarget || { coordId: "surveyCoord", roadId: "surveyRoad", msgId: "surveyGpsMsg" };
    }

    function parseSurveyCoord(value) {
      const match = String(value || "").match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
      if (!match) return null;
      const lat = Number(match[1]);
      const lng = Number(match[2]);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
      return { lat, lng };
    }

    function reverseSurveyRoad(lat, lng, done) {
      const seq = ++surveyGeoSeq;
      fetch("/api/geo/reverse?lat=" + encodeURIComponent(lat) + "&lng=" + encodeURIComponent(lng))
        .then((response) => response.ok ? response.json() : {})
        .then((data) => {
          if (seq !== surveyGeoSeq) return;
          done((data && (data.road || data.display)) ? String(data.road || data.display.split(",")[0] || "") : "");
        })
        .catch(() => {
          if (seq !== surveyGeoSeq) return;
          done("");
        });
    }

    function formatSurveyCoord(lat, lng) {
      return Number(lat).toFixed(6) + ", " + Number(lng).toFixed(6);
    }

    function surveyPickCenter() {
      const target = activeSurveyMapTarget();
      const coordEl = document.getElementById(target.coordId);
      const parsed = parseSurveyCoord(coordEl ? coordEl.value : "");
      if (parsed) return parsed;
      return { lat: MAP_HOME.lat, lng: MAP_HOME.lng };
    }

    function paintSurveyPickDraft() {
      const road = document.getElementById("surveyMapRoadPreview");
      const coord = document.getElementById("surveyMapCoordPreview");
      if (surveyPickDraft.lat == null) {
        road.textContent = "Belum ada titik";
        coord.textContent = "—";
        return;
      }
      road.textContent = surveyPickDraft.road || "Nama jalan belum terdeteksi";
      coord.textContent = formatSurveyCoord(surveyPickDraft.lat, surveyPickDraft.lng);
    }

    function placeSurveyPickMarker(lat, lng) {
      const position = { lat, lng };
      if (!surveyPickMarker) {
        surveyPickMarker = new google.maps.Marker({
          map: surveyPickMap,
          position,
          draggable: true,
          title: "Lokasi gangguan"
        });
        surveyPickMarker.addListener("dragend", () => {
          const at = surveyPickMarker.getPosition();
          pickSurveyPoint(at.lat(), at.lng());
        });
      } else {
        surveyPickMarker.setPosition(position);
      }
      surveyPickMap.panTo(position);
    }

    function pickSurveyPoint(lat, lng, keepRoad) {
      surveyPickDraft = { lat, lng, road: keepRoad || "" };
      paintSurveyPickDraft();
      if (surveyPickMap) placeSurveyPickMarker(lat, lng);
      const hint = document.getElementById("surveyMapHint");
      hint.textContent = "Mencari nama jalan...";
      reverseSurveyRoad(lat, lng, (name) => {
        if (surveyPickDraft.lat !== lat || surveyPickDraft.lng !== lng) return;
        if (name) surveyPickDraft.road = name;
        else if (!surveyPickDraft.road) surveyPickDraft.road = "";
        paintSurveyPickDraft();
        hint.textContent = name
          ? "Titik siap dipakai. Geser penanda jika perlu menyesuaikan."
          : "Koordinat siap. Nama jalan bisa dilengkapi manual setelah dipakai.";
      });
    }

    function ensureSurveyPickMap() {
      if (surveyPickMap) return true;
      if (!window.google || !google.maps) return false;
      surveyPickMap = new google.maps.Map(document.getElementById("surveyPickMap"), {
        center: surveyPickCenter(),
        zoom: 16,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        gestureHandling: "greedy",
        styles: [{ featureType: "poi", stylers: [{ visibility: "off" }] }]
      });
      surveyPickMap.addListener("click", (event) => {
        pickSurveyPoint(event.latLng.lat(), event.latLng.lng());
      });
      return true;
    }

    function openSurveyMap(target) {
      surveyMapTarget = (target && target.coordId) ? target : null;
      const resolved = activeSurveyMapTarget();
      const modal = document.getElementById("surveyMapModal");
      const hint = document.getElementById("surveyMapHint");
      modal.classList.remove("hidden-section");
      if (!ensureSurveyPickMap()) {
        hint.textContent = "Peta belum siap. Tunggu sebentar, lalu buka lagi.";
        return;
      }
      hint.textContent = resolved.hint || "Klik peta untuk menandai titik lokasi.";
      const center = surveyPickCenter();
      const roadEl = document.getElementById(resolved.roadId);
      const existingRoad = roadEl ? roadEl.value.trim() : "";
      setTimeout(() => {
        google.maps.event.trigger(surveyPickMap, "resize");
        surveyPickMap.setCenter(center);
        if (surveyPickMap.getZoom() < 15) surveyPickMap.setZoom(16);
        pickSurveyPoint(center.lat, center.lng, existingRoad);
      }, 80);
    }

    function closeSurveyMap() {
      surveyMapTarget = null;
      document.getElementById("surveyMapModal").classList.add("hidden-section");
    }

    function applySurveyMap() {
      if (surveyPickDraft.lat == null) {
        document.getElementById("surveyMapHint").textContent = "Pilih titik di peta dulu.";
        return;
      }
      const target = activeSurveyMapTarget();
      const coordEl = document.getElementById(target.coordId);
      const roadEl = document.getElementById(target.roadId);
      const msgEl = document.getElementById(target.msgId);
      if (coordEl) coordEl.value = formatSurveyCoord(surveyPickDraft.lat, surveyPickDraft.lng);
      if (surveyPickDraft.road && roadEl) roadEl.value = surveyPickDraft.road;
      if (msgEl) {
        msgEl.textContent = surveyPickDraft.road
          ? "Koordinat dan nama jalan terisi dari peta."
          : "Koordinat terisi dari peta. Lengkapi nama jalan jika perlu.";
      }
      closeSurveyMap();
    }

    function fillSurveyFromGps(lat, lng) {
      document.getElementById("surveyCoord").value = formatSurveyCoord(lat, lng);
      const note = document.getElementById("surveyGpsMsg");
      note.textContent = "Mencari nama jalan...";
      reverseSurveyRoad(lat, lng, (name) => {
        if (name) document.getElementById("surveyRoad").value = name;
        note.textContent = name
          ? "Koordinat dan nama jalan terisi dari perangkat."
          : "Koordinat terisi dari perangkat. Nama jalan bisa dilengkapi manual.";
      });
    }

    function openSurveyPhoto(url, name) {
      const modal = document.getElementById("surveyPhotoModal");
      const image = document.getElementById("surveyPhotoFull");
      const caption = document.getElementById("surveyPhotoCaption");
      image.src = url;
      image.alt = name || "Foto laporan";
      caption.textContent = name || "";
      modal.classList.remove("hidden-section");
    }

    function closeSurveyPhoto() {
      const modal = document.getElementById("surveyPhotoModal");
      modal.classList.add("hidden-section");
      document.getElementById("surveyPhotoFull").src = "";
    }

    document.getElementById("surveyAddBtn").addEventListener("click", () => openSurveyForm());
    document.getElementById("surveyAddEmpty").addEventListener("click", () => openSurveyForm());
    document.getElementById("surveyPhotoPreview")?.addEventListener("click", (event) => {
      const rmBtn = event.target.closest("[data-survey-remove-keep]");
      if (!rmBtn) return;
      const url = rmBtn.getAttribute("data-survey-remove-keep");
      surveyKeepUrls = surveyKeepUrls.filter((u) => u !== url);
      const photoInput = document.getElementById("surveyPhoto");
      paintSurveyPhotoPreview(photoInput ? photoInput.files : null, surveyKeepUrls.map((u) => ({ url })));
    });
    document.querySelectorAll("[data-close-survey-form]").forEach((el) => {
      el.addEventListener("click", closeSurveyForm);
    });
    document.getElementById("surveyGiat").addEventListener("change", syncSurveyGiatDate);
    const surveyPhotoInput = document.getElementById("surveyPhoto");
    const surveyPhotoDrop = document.getElementById("surveyPhotoDrop");
    if (surveyPhotoInput && surveyPhotoInput.parentElement !== document.body) {
      document.body.appendChild(surveyPhotoInput);
    }
    if (surveyPhotoDrop) surveyPhotoDrop.addEventListener("click", markSurveyPhotoBusy);
    if (surveyPhotoInput) surveyPhotoInput.addEventListener("click", markSurveyPhotoBusy);
    window.addEventListener("focus", clearSurveyPhotoBusy);
    document.getElementById("surveyMapBtn").addEventListener("click", openSurveyMap);
    document.getElementById("surveyMapApply").addEventListener("click", applySurveyMap);
    document.querySelectorAll("[data-close-survey-map]").forEach((el) => {
      el.addEventListener("click", closeSurveyMap);
    });
    document.getElementById("surveyMapSearchForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const query = document.getElementById("surveyMapSearch").value.trim();
      const hint = document.getElementById("surveyMapHint");
      if (!query) {
        hint.textContent = "Tulis nama jalan atau tempat yang dicari.";
        return;
      }
      hint.textContent = "Mencari lokasi...";
      fetch("/api/geo/search?q=" + encodeURIComponent(query))
        .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
        .then(({ ok, data }) => {
          if (!ok || data.lat == null) {
            hint.textContent = (data && data.error) || "Lokasi tidak ditemukan. Coba nama jalan yang lebih lengkap.";
            return;
          }
          if (surveyPickMap && surveyPickMap.getZoom() < 16) surveyPickMap.setZoom(17);
          pickSurveyPoint(Number(data.lat), Number(data.lng), data.road || "");
        })
        .catch(() => {
          hint.textContent = "Pencarian lokasi belum siap. Coba lagi.";
        });
    });
    document.querySelectorAll("[data-close-survey-photo]").forEach((el) => {
      el.addEventListener("click", closeSurveyPhoto);
    });
    document.querySelectorAll("[data-close-survey-detail]").forEach((el) => {
      el.addEventListener("click", closeSurveyDetail);
    });
    const sdModalEl = document.getElementById("surveyDetailModal");
    if (sdModalEl) {
      sdModalEl.addEventListener("click", (event) => {
        const photo = event.target.closest("[data-survey-photo]");
        if (photo) {
          openSurveyPhoto(photo.dataset.surveyPhoto, photo.dataset.surveyPhotoName || "");
        }
      });
    }
    const sdMapBtnEl = document.getElementById("sdShowOnMapBtn");
    if (sdMapBtnEl) {
      sdMapBtnEl.addEventListener("click", () => {
        if (surveyDetailActiveId != null) focusSurveyReportOnMap(surveyDetailActiveId);
      });
    }
    const sdEditBtnEl = document.getElementById("sdEditBtn");
    if (sdEditBtnEl) {
      sdEditBtnEl.addEventListener("click", () => {
        if (surveyDetailActiveId == null) return;
        const row = surveyReports.find((item) => Number(item.id) === Number(surveyDetailActiveId));
        if (!row) return;
        closeSurveyDetail();
        openSurveyForm(row);
      });
    }
    const sdPrintBtnEl = document.getElementById("sdPrintBtn");
    if (sdPrintBtnEl) {
      sdPrintBtnEl.addEventListener("click", () => {
        const body = document.getElementById("sdPortraitBody");
        const title = document.getElementById("sdHeaderTitle")?.textContent || "Laporan Data Gangguan";
        if (!body) return;
        const win = window.open("", "_blank", "width=740,height=960");
        if (!win) { window.print(); return; }
        win.document.write("<!doctype html><html lang='id'><head><meta charset='utf-8'><title>" + esc(title) + "</title>"
          + "<style>body{font-family:Poppins,Segoe UI,sans-serif;color:#0f172a;padding:28px;max-width:640px;margin:0 auto;}h1{font-size:18px;margin:0 0 4px;color:#071433;}p.sub{margin:0 0 18px;font-size:12px;color:#64748b;}.sd-doc-list{border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;}.sd-row{display:grid;grid-template-columns:165px 14px 1fr;gap:6px;padding:9px 14px;border-bottom:1px solid #e2e8f0;font-size:12.5px;}.sd-row:last-child{border-bottom:0;}.sd-row:nth-child(even){background:#f8fafc;}.sd-lbl{font-weight:700;color:#1e3a8a;}.sd-colon{text-align:center;color:#64748b;}img{max-width:160px;height:110px;object-fit:cover;border-radius:8px;margin:4px 6px 4px 0;}@media print{body{padding:0;}}</style></head><body>"
          + "<h1>LAPORAN DATA GANGGUAN — ARSY</h1><p class='sub'>" + esc(document.getElementById("sdHeaderMeta")?.textContent || "") + "</p>"
          + body.innerHTML + "</body></html>");
        win.document.close();
        win.focus();
        setTimeout(() => win.print(), 250);
      });
    }
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && surveyDetailActiveId != null) closeSurveyDetail();
    });
