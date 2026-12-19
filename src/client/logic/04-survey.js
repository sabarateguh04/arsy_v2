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
      if (dateEl) dateEl.value = surveyStamp();
      if (officerEl) officerEl.value = session.name + " · " + session.id;
      if (poldaEl) poldaEl.value = poldaName;
      if (polresEl) polresEl.value = polresName;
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

    function paintSurveyPhotoPreview(files) {
      clearSurveyPhotoPreview();
      const wrap = document.getElementById("surveyPhotoPreview");
      if (!wrap) return;
      const list = [...(files || [])].slice(0, 3);
      if (!list.length) return;
      wrap.classList.remove("hidden");
      wrap.innerHTML = list.map((file) => {
        const url = URL.createObjectURL(file);
        return `<img src="${url}" alt="" class="h-20 w-full rounded-lg object-cover">`;
      }).join("");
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

    function openSurveyForm() {
      if (!session) return;
      const done = document.getElementById("surveyDone");
      if (done) done.classList.add("hidden");
      resetSurveyForm();
      document.getElementById("surveyFormModal").classList.remove("hidden-section");
    }

    function closeSurveyForm(force) {
      if (surveyPhotoBusy && !force) return;
      surveyPhotoBusy = false;
      setSurveyFormBusy(false);
      const modal = document.getElementById("surveyFormModal");
      if (modal) modal.classList.add("hidden-section");
    }

    let surveyFilterBound = false;
    let surveyLastUserId = "";
    const surveyFilterState = {
      search: "",
      polda: "all",
      polres: "all",
      status: "all",
      tingkat: "all",
      date: ""
    };

    function surveyRoleMode() {
      if (!session) return "operator";
      if (session.role === "Operator") return "operator";
      if (session.role === "Admin" || roleLevel(session) === "nasional") return "exec1";
      if (roleLevel(session) === "provinsi") return "exec2";
      return "exec3";
    }

    function surveyColumnsForMode(mode) {
      if (mode === "exec1") {
        return ["polda", "polres", "tanggal", "petugas", "lokasi", "penyebab", "status", "tingkat", "action"];
      }
      if (mode === "exec2") {
        return ["polres", "tanggal", "petugas", "lokasi", "penyebab", "status", "tingkat", "action"];
      }
      return ["tanggal", "petugas", "lokasi", "penyebab", "status", "tingkat", "action"];
    }

    const SURVEY_COL_LABEL = {
      polda: "Polda",
      polres: "Polres",
      tanggal: "Tanggal",
      petugas: "Petugas",
      lokasi: "Lokasi",
      penyebab: "Penyebab",
      status: "Status",
      tingkat: "Tingkat",
      action: "Action"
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
      surveyFilterState.status = "all";
      surveyFilterState.tingkat = "all";
      surveyFilterState.date = "";
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      setVal("surveyFilterSearch", "");
      setVal("surveyFilterPolda", "all");
      setVal("surveyFilterPolres", "all");
      setVal("surveyFilterStatus", "all");
      setVal("surveyFilterTingkat", "all");
      setVal("surveyFilterDate", "");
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
    }

    function bindSurveyFilters() {
      if (surveyFilterBound) return;
      surveyFilterBound = true;
      const onChange = (id, key, after) => {
        const el = document.getElementById(id);
        if (!el) return;
        const ev = el.tagName === "INPUT" && el.type === "search" ? "input" : "change";
        el.addEventListener(ev, () => {
          surveyFilterState[key] = el.value;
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
      onChange("surveyFilterStatus", "status");
      onChange("surveyFilterTingkat", "tingkat");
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
      const isOperator = session.role === "Operator";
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

    function surveyVisible(row) {
      if (!session) return false;
      if (session.role === "Admin" || roleLevel(session) === "nasional") return true;
      if (session.role === "Operator") {
        if (row.userId) return row.userId === session.id;
        return row.officer === session.name && (!row.kota || row.kota === session.kota);
      }
      const key = sessionPoldaKey();
      if (roleLevel(session) === "provinsi") {
        if (key === "Jakarta Raya") return row.poldaKey === "Jakarta Raya" || METRO_KOTA.includes(row.kota);
        return row.poldaKey === key;
      }
      if (row.kota === session.kota) return true;
      return typeof normalizePolresKey === "function" && normalizePolresKey(row.kota) === normalizePolresKey(session.kota);
    }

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
      if (surveyFilterState.status !== "all" && (row.rawan || "") !== surveyFilterState.status) return false;
      if (surveyFilterState.tingkat !== "all" && (row.tingkat || "") !== surveyFilterState.tingkat) return false;
      if (surveyFilterState.date && surveyRowYmd(row) !== surveyFilterState.date) return false;
      const q = (surveyFilterState.search || "").trim().toLowerCase();
      if (q) {
        const hay = [
          surveyRowPoldaName(row),
          surveyRowPolresName(row),
          row.officer,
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
        || surveyFilterState.status !== "all"
        || surveyFilterState.tingkat !== "all"
        || surveyFilterState.date
      );
    }

    function renderSurveyTable() {
      const scopedRows = surveyReports.filter(surveyVisible);
      syncSurveyFilterOptions(scopedRows);
      const rows = scopedRows.filter(surveyMatchesFilter);
      const mode = surveyRoleMode();
      const cols = surveyColumnsForMode(mode);
      const isOperator = !!(session && session.role === "Operator");
      const canDelete = !!(session && (session.role === "Operator" || session.role === "Admin"));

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
      if (!body) return;

      if (addBtn) addBtn.classList.toggle("hidden", !isOperator);
      if (addEmpty) addEmpty.classList.toggle("hidden", !isOperator || surveyHasActiveFilter());

      if (head) {
        head.innerHTML = `<tr class="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">${cols.map((col) => `<th class="px-4 py-3 font-semibold${col === "action" ? " text-right" : ""}">${esc(SURVEY_COL_LABEL[col] || col)}</th>`).join("")}</tr>`;
      }

      const total = rows.length;
      const filtered = surveyHasActiveFilter();
      const scoped = session && roleLevel(session) !== "nasional";
      count.textContent = total
        ? (filtered
          ? total + " dari " + scopedRows.length + " laporan sesuai filter"
          : total + " laporan" + (isOperator ? " Anda" : scoped ? " pada cakupan akun ini" : ""))
        : (filtered
          ? "Tidak ada laporan yang cocok dengan filter."
          : (isOperator ? "Belum ada laporan yang Anda kirim." : "Belum ada laporan pada cakupan wilayah ini."));
      tally.innerHTML = total
        ? ["PG", "AG", "GN"].map((level) => `<span class="${SURVEY_BADGE[level]} rounded-full px-2.5 py-1">${level} ${rows.filter((row) => row.tingkat === level).length}</span>`).join("")
        : "";

      if (emptyTitle) emptyTitle.textContent = filtered ? "Tidak ada data yang cocok" : "Belum ada laporan";
      if (emptyDesc) {
        emptyDesc.textContent = filtered
          ? "Coba ubah atau reset filter di atas untuk menampilkan seluruh laporan."
          : (isOperator ? "Tambah laporan baru untuk mengisi form." : "Belum ada laporan pada cakupan wilayah ini.");
      }

      empty.classList.toggle("hidden", total > 0);
      wrap.classList.toggle("hidden", total === 0);

      body.innerHTML = rows.map((row) => {
        const when = surveyWhen(row.at);
        const poldaLabel = surveyRowPoldaName(row);
        const polresLabel = surveyRowPolresName(row);
        const cellHtml = {
          polda: `<td class="whitespace-nowrap px-4 py-3 font-medium text-[#0b1f4a]">${esc(poldaLabel)}</td>`,
          polres: `<td class="whitespace-nowrap px-4 py-3 font-medium text-[#0b1f4a]">${esc(polresLabel)}</td>`,
          tanggal: `<td class="whitespace-nowrap px-4 py-3">
            <p class="font-semibold text-[#0b1f4a]">${esc(surveyKegiatanShort(row.kegiatanDate) || when.day)}</p>
            <p class="text-xs text-slate-500">${esc(row.giat || "Lapor")} · ${esc(when.time)}</p>
          </td>`,
          petugas: `<td class="px-4 py-3">
            <p class="font-medium text-[#0b1f4a]">${esc(row.officer || "—")}</p>
          </td>`,
          lokasi: `<td class="px-4 py-3">
            <p class="max-w-[14rem] font-medium text-[#0b1f4a]">${esc(row.road || "—")}</p>
            ${row.coord ? `<p class="text-[11px] text-slate-400 tabular-nums">${esc(row.coord)}</p>` : ""}
          </td>`,
          penyebab: `<td class="px-4 py-3">
            <p class="max-w-[12rem] text-[#0b1f4a]">${esc(row.penyebab || "—")}</p>
            ${row.faktor ? `<p class="text-xs text-slate-500">${esc(row.faktor)}</p>` : ""}
          </td>`,
          status: `<td class="whitespace-nowrap px-4 py-3">
            <span class="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">${esc(row.rawan || "—")}</span>
          </td>`,
          tingkat: `<td class="whitespace-nowrap px-4 py-3">
            <span class="${SURVEY_BADGE[row.tingkat] || "survey-pg"} rounded-full px-2.5 py-1 text-xs font-semibold" title="${esc(SURVEY_LEVEL[row.tingkat] || row.tingkat)}">${esc(row.tingkat || "—")}</span>
          </td>`,
          action: `<td class="whitespace-nowrap px-4 py-3 text-right">
            <button type="button" data-survey-open="${row.id}" class="inline-flex items-center gap-1 rounded-lg bg-[#eef4ff] px-2.5 py-1 text-xs font-semibold text-brand-blue transition hover:bg-[#dce8ff]"><i class="fa-regular fa-file-lines text-[11px]"></i> Detail</button>
            ${canDelete ? `<button type="button" data-survey-del="${row.id}" class="ml-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-400 transition hover:bg-red-50 hover:text-red-600">Hapus</button>` : ""}
          </td>`
        };

        return `<tr class="border-b border-[#eef3f8] align-top hover:bg-slate-50/80">${cols.map((c) => cellHtml[c]).join("")}</tr>`;
      }).join("");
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
      set("sdPetugas", row.officer || "—");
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

    document.getElementById("surveyAddBtn").addEventListener("click", openSurveyForm);
    document.getElementById("surveyAddEmpty").addEventListener("click", openSurveyForm);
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
