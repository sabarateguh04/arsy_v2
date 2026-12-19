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
        facilities: [
          "Pemerintahan / Kantor Negara",
          "Transportasi (Bandara / Pelabuhan / Stasiun / Terminal)",
          "Energi / Listrik / SPBU / Migas",
          "Perbankan / Keuangan",
          "Kawasan Industri / Pabrik",
          "Kesehatan / Rumah Sakit",
          "Pendidikan / Kampus",
          "Pusat Perbelanjaan / Pasar",
          "Telekomunikasi / Infrastruktur Strategis",
          "Lainnya"
        ]
      },
      wisata: {
        label: "Data Tempat Wisata",
        short: "Tempat Wisata",
        gisId: "gisWisata",
        gisKind: "wisata",
        icon: "fa-umbrella-beach",
        color: "#0284c7",
        badgeClass: "bg-sky-100 text-sky-800",
        placeholderNama: "Contoh: Situ Pengasinan / Taman Wisata Alam",
        facilities: [
          "Wisata Alam / Pantai / Pegunungan",
          "Wisata Budaya / Sejarah / Museum",
          "Wisata Religi",
          "Taman Hiburan / Rekreasi Keluarga",
          "Wisata Belanja / Pusat Kuliner",
          "Desa Wisata",
          "Lainnya"
        ]
      },
      ibadah: {
        label: "Data Tempat Ibadah",
        short: "Tempat Ibadah",
        gisId: "gisIbadah",
        gisKind: "ibadah",
        icon: "fa-mosque",
        color: "#059669",
        badgeClass: "bg-emerald-100 text-emerald-800",
        placeholderNama: "Contoh: Masjid Agung / Gereja Paroki / Pura / Vihara",
        facilities: [
          "Masjid / Musholla",
          "Gereja Kristen",
          "Gereja Katolik",
          "Pura",
          "Vihara",
          "Klenteng",
          "Lainnya"
        ]
      }
    };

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

    const strategicFilterState = {
      kategori: "all",
      search: "",
      polda: "all",
      polres: "all",
      status: "all"
    };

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
      if (poldaEl) poldaEl.value = poldaName;
      if (polresEl) polresEl.value = polresName;
      if (officerEl) officerEl.value = session.name + " · " + session.id;
    }

    function syncStrategicJenisOptions(selectedJenis) {
      const katEl = document.getElementById("strategicKategori");
      const jenisEl = document.getElementById("strategicJenis");
      const namaEl = document.getElementById("strategicNama");
      if (!katEl || !jenisEl) return;
      const meta = STRATEGIC_META[katEl.value] || STRATEGIC_META.obvit;
      if (namaEl && meta.placeholderNama) namaEl.placeholder = meta.placeholderNama;
      const opts = meta.facilities || [];
      jenisEl.innerHTML = `<option value="" disabled>Pilih jenis fasilitas</option>`
        + opts.map((opt) => `<option value="${esc(opt)}">${esc(opt)}</option>`).join("");
      if (selectedJenis && opts.includes(selectedJenis)) {
        jenisEl.value = selectedJenis;
      } else if (selectedJenis) {
        jenisEl.insertAdjacentHTML("beforeend", `<option value="${esc(selectedJenis)}">${esc(selectedJenis)}</option>`);
        jenisEl.value = selectedJenis;
      } else {
        jenisEl.selectedIndex = 0;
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
      const html = kept.map((p) => `<div class="relative overflow-hidden rounded-lg ring-1 ring-slate-200"><img src="${esc(p.url)}" alt="" class="h-20 w-full object-cover"><span class="absolute bottom-1 left-1 rounded bg-slate-900/70 px-1.5 py-0.5 text-[10px] font-semibold text-white">Tersimpan</span></div>`)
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
      const submitBtn = document.getElementById("strategicSubmitBtn");
      if (submitBtn) submitBtn.textContent = "Simpan Objek";
      const katEl = document.getElementById("strategicKategori");
      const defaultKat = STRATEGIC_META[presetKategori] ? presetKategori : (STRATEGIC_META[strategicFilterState.kategori] ? strategicFilterState.kategori : "obvit");
      if (katEl) katEl.value = defaultKat;
      syncStrategicJenisOptions("");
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
      if (!session || session.role !== "Operator") return;
      const done = document.getElementById("strategicDone");
      if (done) done.classList.add("hidden");
      if (row && row.id) {
        resetStrategicForm(row.kategori);
        document.getElementById("strategicEditId").value = String(row.id);
        document.getElementById("strategicFormHeading").textContent = "Ubah Objek Strategis";
        document.getElementById("strategicSubmitBtn").textContent = "Simpan Perubahan";
        document.getElementById("strategicKategori").value = row.kategori || "obvit";
        syncStrategicJenisOptions(row.jenisFasilitas || "");
        document.getElementById("strategicDate").value = row.tanggalData || (typeof surveyTodayYmd === "function" ? surveyTodayYmd() : "");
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
      if (strategicFilterState.polda !== "all" && surveyRowPoldaName(row) !== strategicFilterState.polda) return false;
      if (strategicFilterState.polres !== "all" && surveyRowPolresName(row) !== strategicFilterState.polres) return false;
      if (strategicFilterState.status !== "all" && (row.statusPantau || "") !== strategicFilterState.status) return false;
      const q = (strategicFilterState.search || "").trim().toLowerCase();
      if (q) {
        const meta = STRATEGIC_META[row.kategori] || STRATEGIC_META.obvit;
        const hay = [
          meta.label,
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
        || (strategicFilterState.search || "").trim()
        || strategicFilterState.polda !== "all"
        || strategicFilterState.polres !== "all"
        || strategicFilterState.status !== "all"
      );
    }

    function resetStrategicFilters() {
      strategicFilterState.kategori = "all";
      strategicFilterState.search = "";
      strategicFilterState.polda = "all";
      strategicFilterState.polres = "all";
      strategicFilterState.status = "all";
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      setVal("strategicFilterSearch", "");
      setVal("strategicFilterPolda", "all");
      setVal("strategicFilterPolres", "all");
      setVal("strategicFilterStatus", "all");
      syncStrategicTabStyles();
    }

    function syncStrategicTabStyles() {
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
    }

    function bindStrategicFilters() {
      if (strategicFilterBound) return;
      strategicFilterBound = true;
      document.querySelectorAll("#strategicCatTabs [data-st-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          strategicFilterState.kategori = btn.getAttribute("data-st-tab") || "all";
          syncStrategicTabStyles();
          renderStrategicTable();
        });
      });
      const onChange = (id, key, after) => {
        const el = document.getElementById(id);
        if (!el) return;
        const ev = el.tagName === "INPUT" && el.type === "search" ? "input" : "change";
        el.addEventListener(ev, () => {
          strategicFilterState[key] = el.value;
          if (typeof after === "function") after();
          renderStrategicTable();
        });
      };
      onChange("strategicFilterSearch", "search");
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
      const setCount = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
      setCount("stTabCountAll", countByCat.all);
      setCount("stTabCountObvit", countByCat.obvit);
      setCount("stTabCountWisata", countByCat.wisata);
      setCount("stTabCountIbadah", countByCat.ibadah);

      const rows = scopedRows.filter(strategicMatchesFilter);
      const mode = surveyRoleMode();
      const cols = mode === "exec1"
        ? ["polda", "polres", "kategori", "nama", "lokasi", "kapasitas", "status", "action"]
        : mode === "exec2"
          ? ["polres", "kategori", "nama", "lokasi", "kapasitas", "status", "action"]
          : ["kategori", "nama", "lokasi", "kapasitas", "status", "petugas", "action"];
      const colLabels = {
        polda: "Polda",
        polres: "Polres",
        kategori: "Kategori",
        nama: "Objek & Fasilitas",
        lokasi: "Lokasi / Jalan",
        kapasitas: "Kapasitas & Jam",
        status: "Status Pantau",
        petugas: "Petugas",
        action: "Action"
      };

      const isOperator = !!(session && session.role === "Operator");
      const canDelete = !!(session && (session.role === "Operator" || session.role === "Admin"));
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
      if (!body) return;

      if (addBtn) addBtn.classList.toggle("hidden", !isOperator);
      if (addEmpty) addEmpty.classList.toggle("hidden", !isOperator || strategicHasActiveFilter());

      if (head) {
        head.innerHTML = `<tr class="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">${cols.map((col) => `<th class="px-4 py-3 font-semibold${col === "action" ? " text-right" : ""}">${esc(colLabels[col] || col)}</th>`).join("")}</tr>`;
      }

      const total = rows.length;
      const filtered = strategicHasActiveFilter();
      const scoped = session && roleLevel(session) !== "nasional";
      count.textContent = total
        ? (filtered
          ? total + " dari " + scopedRows.length + " objek sesuai filter"
          : total + " objek strategis" + (isOperator ? " Anda" : scoped ? " pada cakupan akun ini" : ""))
        : (filtered
          ? "Tidak ada objek yang cocok dengan filter."
          : (isOperator ? "Belum ada objek strategis yang Anda input." : "Belum ada objek strategis pada cakupan wilayah ini."));
      tally.innerHTML = total
        ? [
            `<span class="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">Obvit ${rows.filter((r) => r.kategori === "obvit").length}</span>`,
            `<span class="rounded-full bg-sky-100 px-2.5 py-1 text-sky-800">Wisata ${rows.filter((r) => r.kategori === "wisata").length}</span>`,
            `<span class="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800">Ibadah ${rows.filter((r) => r.kategori === "ibadah").length}</span>`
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

      body.innerHTML = rows.map((row) => {
        const meta = STRATEGIC_META[row.kategori] || STRATEGIC_META.obvit;
        const stStyle = STRATEGIC_STATUS_STYLE[row.statusPantau] || "bg-slate-100 text-slate-700";
        const capParts = [];
        if (row.kapasitasOrang != null) capParts.push(Number(row.kapasitasOrang).toLocaleString("id-ID") + " org");
        if (row.kapasitasParkir != null) capParts.push(Number(row.kapasitasParkir).toLocaleString("id-ID") + " parkir");
        const cellHtml = {
          polda: `<td class="whitespace-nowrap px-4 py-3 font-medium text-[#0b1f4a]">${esc(surveyRowPoldaName(row))}</td>`,
          polres: `<td class="whitespace-nowrap px-4 py-3 font-medium text-[#0b1f4a]">${esc(surveyRowPolresName(row))}</td>`,
          kategori: `<td class="whitespace-nowrap px-4 py-3"><span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${meta.badgeClass}"><i class="fa-solid ${meta.icon} text-[10px]"></i> ${esc(meta.short)}</span></td>`,
          nama: `<td class="px-4 py-3">
            <p class="font-semibold text-[#0b1f4a]">${esc(row.namaObjek || "—")}</p>
            <p class="text-xs text-slate-500">${esc(row.jenisFasilitas || "—")}</p>
          </td>`,
          lokasi: `<td class="px-4 py-3">
            <p class="max-w-[14rem] font-medium text-[#0b1f4a]">${esc(row.road || "—")}</p>
            ${row.coord ? `<p class="text-[11px] text-slate-400 tabular-nums">${esc(row.coord)}</p>` : ""}
          </td>`,
          kapasitas: `<td class="px-4 py-3">
            <p class="text-xs font-semibold text-[#0b1f4a]">${esc(capParts.join(" · ") || "—")}</p>
            ${row.jamOperasional ? `<p class="text-xs text-slate-500">${esc(row.jamOperasional)}</p>` : ""}
          </td>`,
          status: `<td class="whitespace-nowrap px-4 py-3">
            <span class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${stStyle}">${esc(row.statusPantau || "Aktif Normal")}</span>
          </td>`,
          petugas: `<td class="px-4 py-3">
            <p class="font-medium text-[#0b1f4a]">${esc(row.officer || "—")}</p>
            <p class="text-xs text-slate-500">${esc(surveyKegiatanShort(row.tanggalData) || surveyWhen(row.at).day)}</p>
          </td>`,
          action: `<td class="whitespace-nowrap px-4 py-3 text-right">
            <button type="button" data-st-open="${row.id}" class="inline-flex items-center gap-1 rounded-lg bg-[#eef4ff] px-2.5 py-1 text-xs font-semibold text-brand-blue transition hover:bg-[#dce8ff]"><i class="fa-regular fa-file-lines text-[11px]"></i> Detail</button>
            ${isOperator ? `<button type="button" data-st-edit="${row.id}" class="ml-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100">Ubah</button>` : ""}
            ${canDelete ? `<button type="button" data-st-del="${row.id}" class="ml-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-400 transition hover:bg-red-50 hover:text-red-600">Hapus</button>` : ""}
          </td>`
        };
        return `<tr class="border-b border-[#eef3f8] align-top hover:bg-slate-50/80">${cols.map((c) => cellHtml[c]).join("")}</tr>`;
      }).join("");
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

      set("stdKicker", meta.label);
      set("stdHeaderTitle", row.namaObjek || meta.label);
      set("stdHeaderMeta", "ID #" + row.id + " · Diinput " + when.day + " · " + when.time);
      const badge = document.getElementById("stdHeaderBadge");
      if (badge) {
        badge.className = "rounded-full px-2.5 py-1 text-[11px] font-extrabold " + meta.badgeClass;
        badge.textContent = meta.short;
      }

      set("stdKategori", meta.label);
      set("stdJenis", row.jenisFasilitas || "—");
      const stEl = document.getElementById("stdStatusPantau");
      if (stEl) {
        const stCls = STRATEGIC_STATUS_STYLE[row.statusPantau] || "bg-slate-100 text-slate-800";
        stEl.innerHTML = `<span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${stCls}">${esc(row.statusPantau || "Aktif Normal")}</span>`;
      }
      set("stdPolda", surveyRowPoldaName(row));
      set("stdPolres", surveyRowPolresName(row));
      set("stdPetugas", row.officer || "—");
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
              openPoint({
                id: "ST-" + row.id,
                gisKind: meta.gisKind,
                kota: surveyRowPolresName(row),
                polres: row.polres || row.kota || "",
                mapPolda: row.polda || "",
                lat: parsed.lat,
                lng: parsed.lng,
                title: row.namaObjek || meta.label,
                desc: [row.jenisFasilitas, row.road, row.detail].filter(Boolean).join(" — "),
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

    document.getElementById("strategicKategori")?.addEventListener("change", () => syncStrategicJenisOptions(""));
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
        if (session && session.role === "Operator" && row && row.userId && row.userId !== session.id) return;
        fetch("/api/strategic-objects/" + id, { method: "DELETE" }).then((response) => {
          if (!response.ok) return;
          strategicObjects = strategicObjects.filter((item) => Number(item.id) !== id);
          renderStrategicTable();
          if (typeof refreshStrategicConsumers === "function") refreshStrategicConsumers();
        });
      }
    });

    document.getElementById("strategicDetailModal")?.addEventListener("click", (event) => {
      const photo = event.target.closest("[data-survey-photo]");
      if (photo) openSurveyPhoto(photo.dataset.surveyPhoto, photo.dataset.surveyPhotoName || "");
    });
    document.getElementById("stdShowOnMapBtn")?.addEventListener("click", () => {
      if (strategicDetailActiveId != null) focusStrategicObjectOnMap(strategicDetailActiveId);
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
