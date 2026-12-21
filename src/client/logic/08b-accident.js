    const accidentState = {
      year: "2026",
      month: "all",
      polda: "all",
      polres: "all",
      tingkat: "all",
      search: "",
      page: 1,
      pageSize: 5,
      loading: false,
      wilayahCatalog: null,
      lastPayload: null,
      activeItem: null,
      abortCtrl: null
    };

    const ACC_MONTH_NAMES = [
      "", "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];

    function accFormatNum(n) {
      return (Number(n) || 0).toLocaleString("id-ID");
    }

    function accFormatRp(n) {
      const val = Number(n) || 0;
      return "Rp " + val.toLocaleString("id-ID");
    }

    function accFormatDate(ymd) {
      if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(String(ymd))) return ymd || "—";
      const [y, m, d] = String(ymd).split("-").map(Number);
      const shortMonths = ["", "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
      return `${d} ${shortMonths[m] || m} ${y}`;
    }

    function accTingkatBadge(tingkat) {
      const v = String(tingkat || "").trim().toLowerCase();
      if (v === "berat") {
        return `<span class="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-700">Berat</span>`;
      }
      if (v === "sedang") {
        return `<span class="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-bold text-orange-700">Sedang</span>`;
      }
      if (v === "ringan") {
        return `<span class="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">Ringan</span>`;
      }
      return `<span class="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">${esc(tingkat || "—")}</span>`;
    }

    async function ensureAccidentWilayahCatalog() {
      if (accidentState.wilayahCatalog && accidentState.wilayahCatalog.length) {
        return accidentState.wilayahCatalog;
      }
      try {
        const res = await fetch("/api/kompulir/wilayah", { credentials: "same-origin" });
        const data = await res.json();
        if (data && Array.isArray(data.polda)) {
          accidentState.wilayahCatalog = data.polda;
          return data.polda;
        }
      } catch (_err) {
        /* abaikan */
      }
      return [];
    }

    function accRebuildPolresSelect(selectedPolres) {
      const poldaSel = document.getElementById("accidentPolda");
      const polresSel = document.getElementById("accidentPolres");
      if (!polresSel) return;

      const poldaVal = (poldaSel && poldaSel.value) || accidentState.polda || "all";
      const list = Array.isArray(accidentState.wilayahCatalog) ? accidentState.wilayahCatalog : [];
      const found = list.find((p) => String(p.name || "").toLowerCase() === String(poldaVal || "").toLowerCase()
        || String(p.key || "").toLowerCase() === String(poldaVal || "").toLowerCase());

      let opts = `<option value="all">Semua Polres</option>`;
      if (found && Array.isArray(found.polres)) {
        opts += found.polres.map((r) => `<option value="${esc(r.raw || r.label)}">${esc(r.label || r.raw)}</option>`).join("");
        polresSel.disabled = false;
      } else {
        const mapPolresEl = document.getElementById("mapPolres");
        if (mapPolresEl && mapPolresEl.options.length > 1 && String(mapPolresEl.value || "") !== "" && ((document.getElementById("mapPolda") || {}).value || "all") === poldaVal) {
          opts = Array.from(mapPolresEl.options).map((o) => `<option value="${esc(o.value)}">${esc(o.textContent)}</option>`).join("");
          polresSel.disabled = false;
        } else {
          polresSel.disabled = poldaVal === "all";
        }
      }
      polresSel.innerHTML = opts;
      if (selectedPolres && Array.from(polresSel.options).some((o) => o.value === selectedPolres)) {
        polresSel.value = selectedPolres;
      } else if (selectedPolres && selectedPolres !== "all") {
        polresSel.insertAdjacentHTML("beforeend", `<option value="${esc(selectedPolres)}">${esc(selectedPolres)}</option>`);
        polresSel.value = selectedPolres;
      } else {
        polresSel.value = "all";
      }
    }

    async function syncAccidentFilterOptions(syncFromMap) {
      const yearEl = document.getElementById("accidentYear");
      const monthEl = document.getElementById("accidentMonth");
      const poldaEl = document.getElementById("accidentPolda");
      const polresEl = document.getElementById("accidentPolres");
      const poldaWrap = document.getElementById("accidentPoldaWrap");
      const polresWrap = document.getElementById("accidentPolresWrap");

      if (syncFromMap) {
        const mYear = document.getElementById("mapYear");
        const mMonth = document.getElementById("mapMonth");
        const mPolda = document.getElementById("mapPolda");
        const mPolres = document.getElementById("mapPolres");
        if (mYear && mYear.value) accidentState.year = mYear.value;
        if (mMonth && mMonth.value) accidentState.month = mMonth.value;
        if (mPolda && mPolda.value) accidentState.polda = mPolda.value;
        if (mPolres && mPolres.value) accidentState.polres = mPolres.value;
      }

      const list = await ensureAccidentWilayahCatalog();
      if (poldaEl) {
        const mapPoldaEl = document.getElementById("mapPolda");
        if (mapPoldaEl && mapPoldaEl.options.length > 1) {
          poldaEl.innerHTML = Array.from(mapPoldaEl.options)
            .map((o) => `<option value="${esc(o.value)}">${esc(o.textContent)}</option>`)
            .join("");
        } else if (list.length) {
          poldaEl.innerHTML = `<option value="all">Semua Polda</option>`
            + list.map((p) => `<option value="${esc(p.name)}">${esc(p.label || p.name)}</option>`).join("");
        }
        if (accidentState.polda && Array.from(poldaEl.options).some((o) => o.value === accidentState.polda)) {
          poldaEl.value = accidentState.polda;
        } else if (accidentState.polda && accidentState.polda !== "all") {
          poldaEl.insertAdjacentHTML("beforeend", `<option value="${esc(accidentState.polda)}">${esc(accidentState.polda)}</option>`);
          poldaEl.value = accidentState.polda;
        } else {
          poldaEl.value = "all";
        }
      }

      accRebuildPolresSelect(accidentState.polres);

      const level = typeof roleLevel === "function" && session ? roleLevel(session) : "nasional";
      if (level === "kota" && session) {
        if (poldaEl) poldaEl.disabled = true;
        if (polresEl) polresEl.disabled = true;
        if (poldaWrap) poldaWrap.classList.add("opacity-75");
        if (polresWrap) polresWrap.classList.add("opacity-75");
      } else if (level === "provinsi" && session) {
        if (poldaEl) poldaEl.disabled = true;
        if (poldaWrap) poldaWrap.classList.add("opacity-75");
        if (polresEl) polresEl.disabled = false;
        if (polresWrap) polresWrap.classList.remove("opacity-75");
      } else {
        if (poldaEl) poldaEl.disabled = false;
        if (poldaWrap) poldaWrap.classList.remove("opacity-75");
        if (polresWrap) polresWrap.classList.remove("opacity-75");
      }

      if (yearEl) yearEl.value = accidentState.year;
      if (monthEl) monthEl.value = accidentState.month;
      const tingkatEl = document.getElementById("accidentTingkat");
      if (tingkatEl) tingkatEl.value = accidentState.tingkat;
      const searchEl = document.getElementById("accidentSearch");
      if (searchEl) searchEl.value = accidentState.search;
      const sizeEl = document.getElementById("accidentPageSize");
      if (sizeEl) sizeEl.value = String(accidentState.pageSize);
    }

    function openAccidentView(syncFromMap) {
      if (typeof switchOperatorView === "function") switchOperatorView("viewAccident");
      if (typeof paintMenu === "function") paintMenu("laka", "show");
      accidentState.page = 1;
      syncAccidentFilterOptions(syncFromMap !== false).then(() => {
        paintAccident();
        syncCrosstabWilayahOptions();
        ensureCrosstabPolaOptions();
        resetCrosstabToIdle();
      });
    }

    function updateAccidentHeroScope(data) {
      const el = document.getElementById("accidentHeroScope");
      if (!el) return;
      const poldaTxt = (!data.polda || data.polda === "all") ? "Semua Polda" : data.polda;
      const polresTxt = (!data.polres || data.polres === "all") ? "" : data.polres;
      const monthNum = Number(data.month);
      const periodTxt = monthNum >= 1 && monthNum <= 12 ? `${ACC_MONTH_NAMES[monthNum]} ${data.year}` : `Tahun ${data.year}`;
      const label = polresTxt ? `${polresTxt} · ${periodTxt}` : `${poldaTxt} · ${periodTxt}`;
      el.innerHTML = `<span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span> ${esc(label)}`;
    }

    function renderAccidentKorbanPreview(korbanList) {
      if (!Array.isArray(korbanList) || !korbanList.length) {
        return `<span class="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-400">Tidak ada baris korban</span>`;
      }
      const preview = korbanList.slice(0, 2).map((k) => {
        const metaParts = [];
        if (k.jenis_korban) metaParts.push(k.jenis_korban);
        if (k.jenis_kelamin && k.jenis_kelamin !== "Tidak Diketahui") metaParts.push(k.jenis_kelamin);
        if (k.usia !== null && k.usia !== undefined) metaParts.push(`${k.usia} th`);
        if (k.jenis_kendaraan) metaParts.push(k.jenis_kendaraan);
        return `<div class="rounded-lg border border-slate-100 bg-slate-50/80 px-2 py-1 text-[11px] leading-tight">
          <div class="font-semibold text-[#0b1f4a] truncate max-w-[230px]" title="${esc(k.nama)}">${esc(k.nama)}</div>
          ${metaParts.length ? `<div class="text-[10.5px] text-slate-500 truncate max-w-[230px]">${esc(metaParts.join(" · "))}</div>` : ""}
        </div>`;
      }).join("");
      const extra = korbanList.length > 2
        ? `<span class="inline-block text-[10.5px] font-semibold text-brand-blue">+${korbanList.length - 2} korban lainnya</span>`
        : "";
      return `<div class="space-y-1">
        <span class="inline-flex items-center gap-1 rounded-full bg-[#eef3ff] px-2 py-0.5 text-[10.5px] font-bold text-[#0b1f4a]">${korbanList.length} korban</span>
        ${preview}
        ${extra}
      </div>`;
    }

    function renderAccidentPagination(data) {
      const bar = document.getElementById("accidentPaginationBar");
      const info = document.getElementById("accidentPageInfo");
      const btns = document.getElementById("accidentPageBtns");
      if (!bar || !info || !btns) return;

      const total = Number(data.total) || 0;
      const page = Number(data.page) || 1;
      const totalPages = Number(data.totalPages) || 1;
      const pageSize = Number(data.pageSize) || 25;

      if (!total) {
        bar.classList.add("hidden");
        return;
      }
      bar.classList.remove("hidden");
      const startIdx = (page - 1) * pageSize + 1;
      const endIdx = Math.min(total, page * pageSize);
      info.textContent = `Menampilkan ${accFormatNum(startIdx)}–${accFormatNum(endIdx)} dari ${accFormatNum(total)} kejadian · Halaman ${accFormatNum(page)} / ${accFormatNum(totalPages)}`;

      const pages = new Set([1, totalPages, page, page - 1, page + 1]);
      const sorted = Array.from(pages).filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
      let html = `<button type="button" data-acc-page="${page - 1}" ${page <= 1 ? "disabled" : ""} class="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40">Sebelumnya</button>`;
      let prev = 0;
      sorted.forEach((p) => {
        if (prev && p - prev > 1) {
          html += `<span class="px-1.5 text-xs text-slate-400">…</span>`;
        }
        const active = p === page;
        html += `<button type="button" data-acc-page="${p}" class="min-w-[2rem] rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${active ? "bg-[#0b1f4a] text-white shadow-xs" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"}">${p}</button>`;
        prev = p;
      });
      html += `<button type="button" data-acc-page="${page + 1}" ${page >= totalPages ? "disabled" : ""} class="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40">Berikutnya</button>`;
      btns.innerHTML = html;
    }

    async function paintAccident() {
      const loadingEl = document.getElementById("accidentLoading");
      const emptyEl = document.getElementById("accidentEmpty");
      const tableWrap = document.getElementById("accidentTableWrap");
      const rowsEl = document.getElementById("accidentRows");
      const pageBar = document.getElementById("accidentPaginationBar");

      if (accidentState.abortCtrl) {
        try { accidentState.abortCtrl.abort(); } catch (_e) {}
      }
      const ctrl = new AbortController();
      accidentState.abortCtrl = ctrl;

      if (loadingEl) loadingEl.classList.remove("hidden");
      if (emptyEl) emptyEl.classList.add("hidden");
      if (tableWrap) tableWrap.classList.add("hidden");
      if (pageBar) pageBar.classList.add("hidden");

      const params = new URLSearchParams({
        year: accidentState.year,
        month: accidentState.month,
        polda: accidentState.polda,
        polres: accidentState.polres,
        tingkat: accidentState.tingkat,
        search: accidentState.search,
        page: String(accidentState.page),
        pageSize: String(accidentState.pageSize)
      });

      try {
        const res = await fetch(`/api/kompulir/laka-details?${params.toString()}`, {
          credentials: "same-origin",
          signal: ctrl.signal
        });
        const data = await res.json();
        if (!res.ok || !data || !data.ok) {
          throw new Error((data && (data.detail || data.error)) || "Gagal memuat detail kecelakaan IRSMS.");
        }
        accidentState.lastPayload = data;

        const sum = data.summary || {};
        document.getElementById("accKpiTotal").textContent = accFormatNum(sum.total);
        document.getElementById("accKpiMd").textContent = accFormatNum(sum.md);
        document.getElementById("accKpiLb").textContent = accFormatNum(sum.lb);
        document.getElementById("accKpiLr").textContent = accFormatNum(sum.lr);
        document.getElementById("accidentKermatPill").textContent = "Kerugian Material: " + accFormatRp(sum.kermat);
        document.getElementById("accidentCount").textContent = `${accFormatNum(data.total)} kejadian valid ditemukan (IRSMS + Detail Korban)`;
        updateAccidentHeroScope(data);

        const items = Array.isArray(data.items) ? data.items : [];
        if (loadingEl) loadingEl.classList.add("hidden");
        if (!items.length) {
          document.getElementById("accidentEmptyTitle").textContent = "Tidak ada kejadian kecelakaan pada filter ini";
          document.getElementById("accidentEmptyDesc").textContent = "Coba ubah periode tahun/bulan, tingkat laka, atau kata kunci pencarian.";
          if (emptyEl) emptyEl.classList.remove("hidden");
          return;
        }

        if (rowsEl) {
          rowsEl.innerHTML = items.map((item) => {
            const kermat = (Number(item.kermat_kendaraan) || 0) + (Number(item.kermat_non_kendaraan) || 0);
            const road = item.nama_jalan || item.titik_acuan || "Jalan belum tercatat";
            const roadSub = [item.tipe_kecelakaan, item.cuaca, item.fungsi_jalan].filter(Boolean).join(" · ") || "—";
            const menonjolBadge = /^ya$/i.test(String(item.kecelakaan_menonjol || "").trim())
              ? `<span class="mt-1 inline-block rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">Menonjol</span>`
              : "";
            return `<tr class="align-top hover:bg-slate-50/80 transition">
              <td class="px-4 py-3">
                <div class="font-bold text-[#0b1f4a] max-w-[230px] break-all">${esc(item.no_laka)}</div>
                <div class="mt-0.5 text-xs text-slate-500 tabular-nums">${esc(accFormatDate(item.tanggal_kejadian))}${item.waktu_kejadian ? ` · ${esc(item.waktu_kejadian)} WIB` : ""}</div>
                ${menonjolBadge}
              </td>
              <td class="px-4 py-3">
                <div class="font-semibold text-slate-800">${esc(item.polres)}</div>
                <div class="text-xs text-slate-500">${esc(item.polda)}</div>
              </td>
              <td class="px-4 py-3 max-w-[260px]">
                <div class="font-semibold text-slate-800">${esc(road)}</div>
                <div class="mt-0.5 text-xs text-slate-500 line-clamp-2">${esc(roadSub)}</div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="flex flex-wrap gap-1 text-[11px] font-bold tabular-nums">
                  <span class="rounded-md bg-red-50 px-2 py-0.5 text-red-700">MD ${accFormatNum(item.jumlah_md)}</span>
                  <span class="rounded-md bg-orange-50 px-2 py-0.5 text-orange-700">LB ${accFormatNum(item.jumlah_lb)}</span>
                  <span class="rounded-md bg-amber-50 px-2 py-0.5 text-amber-800">LR ${accFormatNum(item.jumlah_lr)}</span>
                </div>
                <div class="mt-1 text-[11px] font-medium text-slate-500 tabular-nums">${esc(accFormatRp(kermat))}</div>
              </td>
              <td class="px-4 py-3 min-w-[210px]">
                ${renderAccidentKorbanPreview(item.korban)}
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                ${accTingkatBadge(item.tingkat_kecelakaan)}
              </td>
              <td class="px-4 py-3 text-right whitespace-nowrap">
                <button type="button" data-acc-detail="${item.id}" class="inline-flex items-center gap-1.5 rounded-xl border border-[#dbe5f1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0b1f4a] shadow-2xs transition hover:border-brand-blue hover:bg-[#eef3ff]">
                  <i class="fa-solid fa-eye text-[11px] text-brand-blue"></i> Detail
                </button>
              </td>
            </tr>`;
          }).join("");
        }

        if (tableWrap) tableWrap.classList.remove("hidden");
        renderAccidentPagination(data);
      } catch (err) {
        if (err && err.name === "AbortError") return;
        if (loadingEl) loadingEl.classList.add("hidden");
        document.getElementById("accidentEmptyTitle").textContent = "Gagal memuat data IRSMS";
        document.getElementById("accidentEmptyDesc").textContent = (err && err.message) || "Terjadi kendala saat mengambil data kecelakaan.";
        if (emptyEl) emptyEl.classList.remove("hidden");
      }
    }

    function openAccidentDetailModal(id) {
      const payload = accidentState.lastPayload;
      const items = (payload && payload.items) || [];
      const item = items.find((r) => Number(r.id) === Number(id));
      if (!item) return;
      accidentState.activeItem = item;

      const modal = document.getElementById("accidentDetailModal");
      if (!modal) return;

      document.getElementById("accModalTitle").textContent = item.no_laka || "Detail Kecelakaan";
      document.getElementById("accModalSubtitle").textContent = `${item.polres} · ${item.polda} · ${accFormatDate(item.tanggal_kejadian)}${item.waktu_kejadian ? ` ${item.waktu_kejadian} WIB` : ""}`;
      document.getElementById("accModalTingkatBadge").outerHTML = `<span id="accModalTingkatBadge" class="rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase ${
        String(item.tingkat_kecelakaan || "").toLowerCase() === "berat"
          ? "bg-red-500 text-white"
          : String(item.tingkat_kecelakaan || "").toLowerCase() === "sedang"
            ? "bg-orange-500 text-white"
            : "bg-amber-400 text-slate-950"
      }">${esc(item.tingkat_kecelakaan || "—")}</span>`;

      document.getElementById("accModalMd").textContent = accFormatNum(item.jumlah_md);
      document.getElementById("accModalLb").textContent = accFormatNum(item.jumlah_lb);
      document.getElementById("accModalLr").textContent = accFormatNum(item.jumlah_lr);
      const totalKermat = (Number(item.kermat_kendaraan) || 0) + (Number(item.kermat_non_kendaraan) || 0);
      document.getElementById("accModalKermat").textContent = accFormatRp(totalKermat);

      const coordText = (item.lat !== null && item.lng !== null && Math.abs(item.lat) > 0.0001)
        ? `${Number(item.lat).toFixed(6)}, ${Number(item.lng).toFixed(6)}`
        : "Tidak tercatat";

      const fields = [
        ["Nama Jalan", item.nama_jalan || "—"],
        ["Titik Acuan", item.titik_acuan || "—"],
        ["Tipe Kecelakaan", item.tipe_kecelakaan || "—"],
        ["Kecelakaan Menonjol", item.kecelakaan_menonjol || "—"],
        ["Cuaca / Cahaya", [item.cuaca, item.kondisi_cahaya].filter(Boolean).join(" / ") || "—"],
        ["Koordinat GPS", coordText],
        ["Fungsi & Kelas Jalan", [item.fungsi_jalan, item.kelas_jalan].filter(Boolean).join(" · ") || "—"],
        ["Tipe & Status Jalan", [item.tipe_jalan, item.status_jalan].filter(Boolean).join(" · ") || "—"],
        ["Permukaan & Geometri", [item.kondisi_permukaan_jalan, item.bentuk_geometri, item.kemiringan_jalan].filter(Boolean).join(" · ") || "—"],
        ["Batas Kecepatan", item.batas_kecepatan ? `${item.batas_kecepatan} km/jam` : "—"],
        ["Kermat Kendaraan", accFormatRp(item.kermat_kendaraan)],
        ["Kermat Non-Kendaraan", accFormatRp(item.kermat_non_kendaraan)],
        ["Keterangan Kerugian", item.keterangan_kerugian || "—"]
      ];
      document.getElementById("accModalInfoGrid").innerHTML = fields.map(([k, v]) => `
        <div class="rounded-xl bg-white px-3 py-2 border border-slate-200/70">
          <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">${esc(k)}</div>
          <div class="mt-0.5 font-semibold text-slate-800 break-words">${esc(v)}</div>
        </div>
      `).join("");

      const korban = Array.isArray(item.korban) ? item.korban : [];
      document.getElementById("accModalKorbanCount").textContent = `${korban.length} data korban`;
      const korbanWrap = document.getElementById("accModalKorbanWrap");
      if (!korban.length) {
        korbanWrap.innerHTML = `<div class="px-4 py-8 text-center text-xs text-slate-500">Tidak ada baris korban terkait untuk nomor laka <strong class="text-slate-700">${esc(item.no_laka)}</strong> pada <code class="text-[11px]">tbl_import_data_detail_korban_kecelakaan_irsms</code>.</div>`;
      } else {
        korbanWrap.innerHTML = `
          <table class="min-w-[780px] w-full border-collapse text-left text-xs">
            <thead>
              <tr class="border-b border-slate-100 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <th class="px-3.5 py-2.5">#</th>
                <th class="px-3.5 py-2.5">Nama Korban</th>
                <th class="px-3.5 py-2.5">Jenis Korban</th>
                <th class="px-3.5 py-2.5">JK / Usia</th>
                <th class="px-3.5 py-2.5">Kendaraan</th>
                <th class="px-3.5 py-2.5">SIM</th>
                <th class="px-3.5 py-2.5">Pekerjaan / Alamat</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${korban.map((k, idx) => `<tr class="hover:bg-slate-50/70">
                <td class="px-3.5 py-2.5 font-bold text-slate-400">${idx + 1}</td>
                <td class="px-3.5 py-2.5 font-bold text-[#0b1f4a]">${esc(k.nama)}</td>
                <td class="px-3.5 py-2.5">${k.jenis_korban ? `<span class="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">${esc(k.jenis_korban)}</span>` : "—"}</td>
                <td class="px-3.5 py-2.5 whitespace-nowrap">${esc(k.jenis_kelamin || "—")}${k.usia !== null && k.usia !== undefined ? ` · ${k.usia} th` : ""}</td>
                <td class="px-3.5 py-2.5">
                  <div class="font-semibold text-slate-700">${esc(k.jenis_kendaraan || "—")}</div>
                  ${k.tipe_kendaraan ? `<div class="text-[11px] text-slate-400">${esc(k.tipe_kendaraan)}</div>` : ""}
                </td>
                <td class="px-3.5 py-2.5">${esc(k.jenis_sim || "—")}</td>
                <td class="px-3.5 py-2.5 max-w-[240px]">
                  <div class="font-medium text-slate-700">${esc(k.pekerjaan || "—")}${k.pendidikan ? ` (${esc(k.pendidikan)})` : ""}</div>
                  ${k.alamat ? `<div class="text-[11px] text-slate-400 break-words">${esc(k.alamat)}</div>` : ""}
                </td>
              </tr>`).join("")}
            </tbody>
          </table>`;
      }

      const mapBtn = document.getElementById("accModalMapBtn");
      const hasValidCoord = item.lat !== null && item.lng !== null
        && Math.abs(item.lat) > 0.0001 && Math.abs(item.lng) > 0.0001
        && item.lat >= -11.5 && item.lat <= 6.5 && item.lng >= 94.5 && item.lng <= 141.5;
      if (mapBtn) mapBtn.classList.toggle("hidden", !hasValidCoord);

      modal.classList.remove("hidden-section");
    }

    function closeAccidentDetailModal() {
      const modal = document.getElementById("accidentDetailModal");
      if (modal) modal.classList.add("hidden-section");
      accidentState.activeItem = null;
    }

    function exportAccidentCsv() {
      const items = (accidentState.lastPayload && accidentState.lastPayload.items) || [];
      if (!items.length) return;
      const headers = [
        "No Laka", "Tanggal", "Waktu", "Polda", "Polres", "Tingkat",
        "Nama Jalan", "Tipe Kecelakaan", "Cuaca", "MD", "LB", "LR",
        "Kerugian Material", "Jumlah Korban Join", "Rincian Korban"
      ];
      const escapeCsv = (val) => `"${String(val == null ? "" : val).replace(/"/g, '""')}"`;
      const lines = [headers.map(escapeCsv).join(",")];
      items.forEach((item) => {
        const kermat = (Number(item.kermat_kendaraan) || 0) + (Number(item.kermat_non_kendaraan) || 0);
        const victims = (item.korban || []).map((k) =>
          [k.nama, k.jenis_korban, k.jenis_kelamin, k.usia != null ? k.usia + "th" : "", k.jenis_kendaraan, k.jenis_sim]
            .filter(Boolean).join(" / ")
        ).join(" | ");
        lines.push([
          item.no_laka,
          item.tanggal_kejadian,
          item.waktu_kejadian,
          item.polda,
          item.polres,
          item.tingkat_kecelakaan,
          item.nama_jalan || item.titik_acuan || "",
          item.tipe_kecelakaan,
          item.cuaca,
          item.jumlah_md,
          item.jumlah_lb,
          item.jumlah_lr,
          kermat,
          (item.korban || []).length,
          victims
        ].map(escapeCsv).join(","));
      });
      const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `detail-kecelakaan-irsms-${accidentState.year}-hal${accidentState.page}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    (function bindAccidentEvents() {
      let searchTimer = null;
      document.getElementById("accidentSearch")?.addEventListener("input", (e) => {
        accidentState.search = e.target.value || "";
        accidentState.page = 1;
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => paintAccident(), 320);
      });
      document.getElementById("accidentYear")?.addEventListener("change", (e) => {
        accidentState.year = e.target.value || "2026";
        accidentState.page = 1;
        paintAccident();
      });
      document.getElementById("accidentMonth")?.addEventListener("change", (e) => {
        accidentState.month = e.target.value || "all";
        accidentState.page = 1;
        paintAccident();
      });
      document.getElementById("accidentTingkat")?.addEventListener("change", (e) => {
        accidentState.tingkat = e.target.value || "all";
        accidentState.page = 1;
        paintAccident();
      });
      document.getElementById("accidentPolda")?.addEventListener("change", (e) => {
        accidentState.polda = e.target.value || "all";
        accidentState.polres = "all";
        accidentState.page = 1;
        accRebuildPolresSelect("all");
        paintAccident();
      });
      document.getElementById("accidentPolres")?.addEventListener("change", (e) => {
        accidentState.polres = e.target.value || "all";
        accidentState.page = 1;
        paintAccident();
      });
      document.getElementById("accidentPageSize")?.addEventListener("change", (e) => {
        accidentState.pageSize = Number(e.target.value) || 25;
        accidentState.page = 1;
        paintAccident();
      });
      document.getElementById("accidentReset")?.addEventListener("click", () => {
        const level = typeof roleLevel === "function" && session ? roleLevel(session) : "nasional";
        accidentState.year = (document.getElementById("mapYear") || {}).value || "2026";
        accidentState.month = "all";
        accidentState.tingkat = "all";
        accidentState.search = "";
        accidentState.page = 1;
        if (level === "nasional") {
          accidentState.polda = "all";
          accidentState.polres = "all";
        } else if (level === "provinsi") {
          accidentState.polres = "all";
        }
        syncAccidentFilterOptions(false).then(() => {
          paintAccident();
        });
      });
      document.getElementById("accidentExportCsv")?.addEventListener("click", exportAccidentCsv);
      document.getElementById("accidentPaginationBar")?.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-acc-page]");
        if (!btn || btn.disabled) return;
        const nextPage = Number(btn.dataset.accPage);
        if (!Number.isFinite(nextPage) || nextPage < 1) return;
        accidentState.page = nextPage;
        paintAccident();
      });
      document.getElementById("accidentRows")?.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-acc-detail]");
        if (!btn) return;
        openAccidentDetailModal(Number(btn.dataset.accDetail));
      });
      document.addEventListener("click", (e) => {
        if (e.target.closest("[data-close-accident-detail]")) closeAccidentDetailModal();
      });
      document.getElementById("accModalMapBtn")?.addEventListener("click", () => {
        const item = accidentState.activeItem;
        if (!item || item.lat === null || item.lng === null) return;
        const lng = Number(item.lng);
        const lat = Number(item.lat);
        closeAccidentDetailModal();
        if (typeof switchOperatorView === "function") switchOperatorView("viewMap");
        setTimeout(() => {
          const box = document.getElementById("gisLaka");
          if (box && !box.checked) {
            box.checked = true;
            box.dispatchEvent(new Event("change", { bubbles: true }));
          }
          if (typeof map !== "undefined" && map && typeof map.flyTo === "function") {
            map.flyTo({ center: [lng, lat], zoom: 15, offset: [0, 80], duration: 900, essential: true });
          }
        }, 320);
      });
    })();

    const CT_ANATOMY_META = [
      { key: "pendidikan", label: "Pendidikan", defaultLabel: "Semua Pendidikan", icon: "fa-graduation-cap", toneClass: "border-purple-200 bg-purple-50/80 text-purple-900" },
      { key: "pekerjaan", label: "Pekerjaan", defaultLabel: "Semua Pekerjaan", icon: "fa-briefcase", toneClass: "border-fuchsia-200 bg-fuchsia-50/80 text-fuchsia-900" },
      { key: "fungsi_jalan", label: "Fungsi Jalan", defaultLabel: "Semua Fungsi Jalan", icon: "fa-road", toneClass: "border-emerald-200 bg-emerald-50/80 text-emerald-900" },
      { key: "kelas_jalan", label: "Kelas Jalan", defaultLabel: "Semua Kelas Jalan", icon: "fa-layer-group", toneClass: "border-emerald-200 bg-emerald-50/80 text-emerald-900" },
      { key: "tipe_jalan", label: "Tipe Jalan", defaultLabel: "Semua Tipe Jalan", icon: "fa-arrows-left-right", toneClass: "border-teal-200 bg-teal-50/80 text-teal-900" },
      { key: "kemiringan_jalan", label: "Kemiringan", defaultLabel: "Semua Kemiringan", icon: "fa-mountain", toneClass: "border-cyan-200 bg-cyan-50/80 text-cyan-900" },
      { key: "status_jalan", label: "Status Jalan", defaultLabel: "Semua Status Jalan", icon: "fa-landmark", toneClass: "border-sky-200 bg-sky-50/80 text-sky-900" },
      { key: "bentuk_geometri", label: "Geometri", defaultLabel: "Semua Geometri", icon: "fa-draw-polygon", toneClass: "border-blue-200 bg-blue-50/80 text-blue-900" },
      { key: "kondisi_permukaan_jalan", label: "Permukaan", defaultLabel: "Semua Permukaan", icon: "fa-grip-lines", toneClass: "border-slate-300 bg-slate-100/80 text-slate-800" },
      { key: "cuaca", label: "Cuaca", defaultLabel: "Semua Cuaca", icon: "fa-cloud-rain", toneClass: "border-sky-200 bg-sky-50/80 text-sky-900" },
      { key: "kecelakaan_menonjol", label: "Menonjol", defaultLabel: "Semua", icon: "fa-star", toneClass: "border-amber-200 bg-amber-50/80 text-amber-900" },
      { key: "kondisi_cahaya", label: "Cahaya", defaultLabel: "Semua Cahaya", icon: "fa-sun", toneClass: "border-yellow-200 bg-yellow-50/80 text-yellow-900" },
      { key: "titik_acuan", label: "Titik Acuan", defaultLabel: "Semua Titik Acuan", icon: "fa-map-pin", toneClass: "border-rose-200 bg-rose-50/80 text-rose-900" },
      { key: "arah_lokasi_kecelakaan", label: "Arah Lokasi", defaultLabel: "Semua Arah", icon: "fa-compass", toneClass: "border-indigo-200 bg-indigo-50/80 text-indigo-900" }
    ];

    function ctEmptyAnatomyState() {
      const state = {};
      CT_ANATOMY_META.forEach((m) => { state[m.key] = "all"; });
      return state;
    }

    const crosstabState = {
      hasActivated: false,
      dateStart: "",
      dateEnd: "",
      polda: "all",
      polres: "all",
      tingkat: "all",
      rowDim: "usia",
      colDim: "jenis_kelamin",
      metric: "both",
      agePreset: "all",
      ageMin: "",
      ageMax: "",
      gender: "all",
      vehicle: "all",
      sim: "all",
      pola: "all",
      polaLoaded: false,
      anatomy: ctEmptyAnatomyState(),
      anatomyOptionsLoaded: false,
      anatomyOptionsPromise: null,
      lastPayload: null,
      abortCtrl: null
    };

    function updateCrosstabAnatomyBadge() {
      const badge = document.getElementById("ctAnatomyActiveBadge");
      if (!badge) return;
      const count = CT_ANATOMY_META.reduce((acc, m) => {
        const val = crosstabState.anatomy && crosstabState.anatomy[m.key];
        return acc + (val && val !== "all" ? 1 : 0);
      }, 0);
      badge.textContent = String(count);
      badge.classList.toggle("hidden", count === 0);
    }

    async function ensureCrosstabPolaOptions() {
      if (crosstabState.anatomyOptionsLoaded) return;
      if (crosstabState.anatomyOptionsPromise) return crosstabState.anatomyOptionsPromise;
      crosstabState.anatomyOptionsPromise = (async () => {
        try {
          const res = await fetch("/api/kompulir/laka-anatomy-options", { credentials: "same-origin" });
          const data = await res.json();
          if (!data || !data.ok || !data.options) return;
          const opts = data.options;

          const polaSel = document.getElementById("ctPola");
          const polaItems = Array.isArray(opts.tipe_kecelakaan) ? opts.tipe_kecelakaan : [];
          if (polaSel && polaItems.length) {
            const prev = crosstabState.pola || "all";
            polaSel.innerHTML = `<option value="all">Semua Pola</option>`
              + polaItems.map((p) => `<option value="${esc(p.value)}">${esc(p.value)}</option>`).join("");
            polaSel.value = Array.from(polaSel.options).some((o) => o.value === prev) ? prev : "all";
            crosstabState.polaLoaded = true;
          }

          CT_ANATOMY_META.forEach((meta) => {
            const sel = document.querySelector(`[data-ct-anatomy="${meta.key}"]`);
            if (!sel) return;
            const prev = (crosstabState.anatomy && crosstabState.anatomy[meta.key]) || "all";
            const items = Array.isArray(opts[meta.key]) ? opts[meta.key] : [];
            sel.innerHTML = `<option value="all">${esc(meta.defaultLabel)}</option>`
              + items.map((item) => `<option value="${esc(item.value)}">${esc(item.value)}</option>`).join("")
              + `<option value="__null__">Tidak Diketahui / Kosong</option>`;
            sel.value = Array.from(sel.options).some((o) => o.value === prev) ? prev : "all";
          });

          crosstabState.anatomyOptionsLoaded = true;
        } catch (_err) {
          /* abaikan, gunakan daftar fallback bawaan HTML */
        } finally {
          crosstabState.anatomyOptionsPromise = null;
        }
      })();
      return crosstabState.anatomyOptionsPromise;
    }

    function ctDefaultPresetDates() {
      const now = new Date();
      const y = String(now.getFullYear());
      const m = String(now.getMonth() + 1).padStart(2, "0");
      const d = String(now.getDate()).padStart(2, "0");
      return { start: `${y}-${m}-01`, end: `${y}-${m}-${d}` };
    }

    function ctRebuildPolresSelect(selectedPolres) {
      const poldaSel = document.getElementById("ctPolda");
      const polresSel = document.getElementById("ctPolres");
      if (!polresSel) return;
      const poldaVal = (poldaSel && poldaSel.value) || crosstabState.polda || "all";
      const list = Array.isArray(accidentState.wilayahCatalog) ? accidentState.wilayahCatalog : [];
      const found = list.find((p) => String(p.name || "").toLowerCase() === String(poldaVal || "").toLowerCase()
        || String(p.key || "").toLowerCase() === String(poldaVal || "").toLowerCase());
      let opts = `<option value="all">Semua Polres</option>`;
      if (found && Array.isArray(found.polres)) {
        opts += found.polres.map((r) => `<option value="${esc(r.raw || r.label)}">${esc(r.label || r.raw)}</option>`).join("");
        polresSel.disabled = false;
      } else {
        polresSel.disabled = poldaVal === "all";
      }
      polresSel.innerHTML = opts;
      if (selectedPolres && Array.from(polresSel.options).some((o) => o.value === selectedPolres)) {
        polresSel.value = selectedPolres;
      } else if (selectedPolres && selectedPolres !== "all") {
        polresSel.insertAdjacentHTML("beforeend", `<option value="${esc(selectedPolres)}">${esc(selectedPolres)}</option>`);
        polresSel.value = selectedPolres;
      } else {
        polresSel.value = "all";
      }
    }

    function syncCrosstabWilayahOptions() {
      const poldaEl = document.getElementById("ctPolda");
      const polresEl = document.getElementById("ctPolres");
      const poldaWrap = document.getElementById("ctPoldaWrap");
      const polresWrap = document.getElementById("ctPolresWrap");
      const list = Array.isArray(accidentState.wilayahCatalog) ? accidentState.wilayahCatalog : [];
      const level = typeof roleLevel === "function" && session ? roleLevel(session) : "nasional";

      if (level === "kota" && session) {
        crosstabState.polda = (document.getElementById("accidentPolda") || {}).value || session.polda || "all";
        crosstabState.polres = (document.getElementById("accidentPolres") || {}).value || session.kota || "all";
      } else if (level === "provinsi" && session) {
        crosstabState.polda = (document.getElementById("accidentPolda") || {}).value || session.polda || "all";
      }

      if (poldaEl) {
        const srcOpts = document.getElementById("accidentPolda");
        if (srcOpts && srcOpts.options.length > 1) {
          poldaEl.innerHTML = Array.from(srcOpts.options)
            .map((o) => `<option value="${esc(o.value)}">${esc(o.textContent)}</option>`)
            .join("");
        } else if (list.length) {
          poldaEl.innerHTML = `<option value="all">Semua Polda</option>`
            + list.map((p) => `<option value="${esc(p.name)}">${esc(p.label || p.name)}</option>`).join("");
        }
        poldaEl.value = Array.from(poldaEl.options).some((o) => o.value === crosstabState.polda)
          ? crosstabState.polda
          : "all";
      }

      ctRebuildPolresSelect(crosstabState.polres);

      if (level === "kota" && session) {
        if (poldaEl) poldaEl.disabled = true;
        if (polresEl) polresEl.disabled = true;
        if (poldaWrap) poldaWrap.classList.add("opacity-75");
        if (polresWrap) polresWrap.classList.add("opacity-75");
      } else if (level === "provinsi" && session) {
        if (poldaEl) poldaEl.disabled = true;
        if (poldaWrap) poldaWrap.classList.add("opacity-75");
        if (polresWrap) polresWrap.classList.remove("opacity-75");
      } else {
        if (poldaEl) poldaEl.disabled = false;
        if (poldaWrap) poldaWrap.classList.remove("opacity-75");
        if (polresWrap) polresWrap.classList.remove("opacity-75");
      }
    }

    function resetCrosstabToIdle() {
      const level = typeof roleLevel === "function" && session ? roleLevel(session) : "nasional";
      if (crosstabState.abortCtrl) {
        try { crosstabState.abortCtrl.abort(); } catch (_e) {}
      }
      crosstabState.hasActivated = false;
      crosstabState.lastPayload = null;
      crosstabState.dateStart = "";
      crosstabState.dateEnd = "";
      crosstabState.tingkat = "all";
      crosstabState.agePreset = "all";
      crosstabState.ageMin = "";
      crosstabState.ageMax = "";
      crosstabState.gender = "all";
      crosstabState.vehicle = "all";
      crosstabState.sim = "all";
      crosstabState.pola = "all";
      crosstabState.anatomy = ctEmptyAnatomyState();
      if (level === "nasional") {
        crosstabState.polda = "all";
        crosstabState.polres = "all";
      } else if (level === "provinsi") {
        crosstabState.polres = "all";
      }
      syncCrosstabWilayahOptions();
      syncCrosstabControlInputs();

      const loadingEl = document.getElementById("ctLoading");
      const wrapEl = document.getElementById("ctTableWrap");
      const emptyEl = document.getElementById("ctEmpty");
      const titleEl = document.getElementById("ctEmptyTitle");
      const descEl = document.getElementById("ctEmptyDesc");
      const sumText = document.getElementById("ctSummaryText");
      const scopePill = document.getElementById("ctScopePill");

      if (loadingEl) loadingEl.classList.add("hidden");
      if (wrapEl) {
        wrapEl.innerHTML = "";
        wrapEl.classList.add("hidden");
      }
      if (sumText) sumText.textContent = "0 Kejadian Laka · 0 Korban";
      if (scopePill) {
        scopePill.innerHTML = `<span class="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800">
          <i class="fa-solid fa-circle-pause text-amber-500"></i>
          <span><strong>Default 0 Data</strong> — Pilih Periode Tanggal atau Wilayah lalu klik Tampilkan</span>
        </span>`;
      }
      if (titleEl) titleEl.textContent = "Belum ada filter tabulasi yang dijalankan (Default 0 Data)";
      if (descEl) descEl.innerHTML = "Pilih <strong>Range Tanggal</strong> atau <strong>Wilayah Polda / Polres</strong> lalu klik <strong>Tampilkan</strong> agar pemrosesan tetap ringan.";
      if (emptyEl) emptyEl.classList.remove("hidden");
    }

    function ctAgeRangeFromPreset(preset) {
      if (preset === "lt20") return { min: "", max: "19" };
      if (preset === "lt17") return { min: "", max: "16" };
      if (preset === "17-19") return { min: "17", max: "19" };
      if (preset === "20-25") return { min: "20", max: "25" };
      if (preset === "26-35") return { min: "26", max: "35" };
      if (preset === "36-50") return { min: "36", max: "50" };
      if (preset === "gt50") return { min: "51", max: "" };
      if (preset === "custom") return { min: crosstabState.ageMin, max: crosstabState.ageMax };
      return { min: "", max: "" };
    }

    function syncCrosstabControlInputs() {
      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
      };
      setVal("ctDateStart", crosstabState.dateStart);
      setVal("ctDateEnd", crosstabState.dateEnd);
      setVal("ctPolda", crosstabState.polda);
      setVal("ctPolres", crosstabState.polres);
      setVal("ctTingkat", crosstabState.tingkat);
      setVal("ctRowDim", crosstabState.rowDim);
      setVal("ctColDim", crosstabState.colDim);
      setVal("ctMetric", crosstabState.metric);
      setVal("ctAgePreset", crosstabState.agePreset);
      setVal("ctAgeMin", crosstabState.ageMin);
      setVal("ctAgeMax", crosstabState.ageMax);
      setVal("ctGender", crosstabState.gender);
      setVal("ctVehicle", crosstabState.vehicle);
      setVal("ctSim", crosstabState.sim);
      setVal("ctPola", crosstabState.pola);
      CT_ANATOMY_META.forEach((meta) => {
        const sel = document.querySelector(`[data-ct-anatomy="${meta.key}"]`);
        if (sel) {
          const nextVal = (crosstabState.anatomy && crosstabState.anatomy[meta.key]) || "all";
          sel.value = Array.from(sel.options).some((o) => o.value === nextVal) ? nextVal : "all";
        }
      });
      updateCrosstabAnatomyBadge();
      const customWrap = document.getElementById("ctCustomAgeWrap");
      if (customWrap) customWrap.classList.toggle("hidden", crosstabState.agePreset !== "custom");
    }

    function ctTitleCase(text) {
      const s = String(text || "").trim();
      if (!s) return "";
      if (s === s.toUpperCase()) {
        return s.toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase());
      }
      return s.charAt(0).toUpperCase() + s.slice(1);
    }

    function ctFilterChip(icon, label, value, toneClass) {
      return `<span class="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] leading-tight ${toneClass}" title="${esc(label)}: ${esc(value)}">
        <i class="fa-solid ${icon} text-[10px] opacity-80"></i>
        <span class="text-slate-500 font-medium">${esc(label)}:</span>
        <strong class="font-semibold">${esc(value)}</strong>
      </span>`;
    }

    function ctBuildActiveFilterChips(data) {
      const chips = [];
      let periodTxt = "";
      if (data.startDate && data.endDate) {
        periodTxt = data.startDate === data.endDate ? accFormatDate(data.startDate) : `${accFormatDate(data.startDate)} – ${accFormatDate(data.endDate)}`;
      } else {
        const monthNum = Number(data.month);
        periodTxt = monthNum >= 1 && monthNum <= 12 ? `${ACC_MONTH_NAMES[monthNum]} ${data.year}` : `Tahun ${data.year}`;
      }
      chips.push(ctFilterChip("fa-calendar-days", "Periode", periodTxt, "border-sky-200 bg-sky-50/70 text-[#0b1f4a]"));

      const wilayahTxt = (data.polres && data.polres !== "all")
        ? data.polres
        : (data.polda && data.polda !== "all")
          ? data.polda
          : "Semua Polda";
      chips.push(ctFilterChip("fa-location-dot", "Wilayah", wilayahTxt, "border-slate-200 bg-slate-50 text-slate-800"));

      if (crosstabState.tingkat && crosstabState.tingkat !== "all") {
        chips.push(ctFilterChip("fa-triangle-exclamation", "Tingkat", ctTitleCase(crosstabState.tingkat), "border-rose-200 bg-rose-50/80 text-rose-800"));
      }
      if (crosstabState.ageMin || crosstabState.ageMax) {
        let ageTxt = "";
        if (!crosstabState.ageMin && crosstabState.ageMax === "19") ageTxt = "< 20 Tahun";
        else if (!crosstabState.ageMin && crosstabState.ageMax === "16") ageTxt = "< 17 Tahun";
        else if (crosstabState.ageMin && !crosstabState.ageMax) ageTxt = `>= ${crosstabState.ageMin} Tahun`;
        else if (!crosstabState.ageMin && crosstabState.ageMax) ageTxt = `<= ${crosstabState.ageMax} Tahun`;
        else ageTxt = `${crosstabState.ageMin}–${crosstabState.ageMax} Tahun`;
        chips.push(ctFilterChip("fa-cake-candles", "Usia", ageTxt, "border-indigo-200 bg-indigo-50/80 text-indigo-900"));
      }
      if (crosstabState.gender !== "all") {
        chips.push(ctFilterChip("fa-user", "Kelamin", crosstabState.gender, "border-blue-200 bg-blue-50/70 text-blue-900"));
      }
      if (crosstabState.vehicle !== "all") {
        const vSel = document.getElementById("ctVehicle");
        const optTxt = vSel && vSel.selectedOptions && vSel.selectedOptions[0] ? vSel.selectedOptions[0].textContent : ctTitleCase(crosstabState.vehicle);
        chips.push(ctFilterChip("fa-car", "Kendaraan", optTxt, "border-teal-200 bg-teal-50/80 text-teal-900"));
      }
      if (crosstabState.sim !== "all") {
        chips.push(ctFilterChip("fa-id-card", "SIM", crosstabState.sim, "border-violet-200 bg-violet-50/80 text-violet-900"));
      }
      if (crosstabState.pola && crosstabState.pola !== "all") {
        chips.push(ctFilterChip("fa-road-circle-exclamation", "Pola", crosstabState.pola, "border-orange-200 bg-orange-50/80 text-orange-900"));
      }
      CT_ANATOMY_META.forEach((meta) => {
        const val = crosstabState.anatomy && crosstabState.anatomy[meta.key];
        if (val && val !== "all") {
          const displayVal = val === "__null__" ? "Tidak Diketahui" : val;
          chips.push(ctFilterChip(meta.icon, meta.label, displayVal, meta.toneClass));
        }
      });
      return chips.join("");
    }

    function ctMetricHtml(laka, korban, grandLaka, tone, colDims) {
      const metric = crosstabState.metric || "both";
      const isDark = tone === "dark" || tone === "grand";
      const isZero = tone === "zero";
      const lakaIconCls = isZero ? "text-slate-300" : tone === "grand" ? "text-white" : isDark ? "text-orange-400" : "text-rose-500";
      const korbanIconCls = isZero ? "text-slate-300" : tone === "grand" ? "text-orange-100" : isDark ? "text-sky-300" : "text-sky-600";
      const numCls = isZero ? "font-semibold text-slate-400" : isDark ? "font-extrabold text-white" : "font-extrabold text-[#0b1f4a]";
      const subCls = isZero ? "text-slate-400" : isDark ? "text-white/90" : "text-slate-700";
      const lblCls = isZero ? "text-slate-300" : tone === "grand" ? "text-orange-100/90" : isDark ? "text-slate-300" : "text-slate-400";
      const lakaCh = (colDims && colDims.lakaCh) || 3.5;
      const korbanCh = (colDims && colDims.korbanCh) || 4;

      if (metric === "laka") {
        return `<span class="inline-grid items-center gap-x-1 whitespace-nowrap tabular-nums" style="grid-template-columns:12px ${lakaCh}ch auto">
          <i class="fa-solid fa-car-burst text-center text-[10px] ${lakaIconCls}" aria-hidden="true"></i>
          <span class="text-right ${numCls}">${accFormatNum(laka)}</span>
          <span class="text-[10px] font-semibold ${lblCls}">laka</span>
        </span>`;
      }
      if (metric === "korban") {
        return `<span class="inline-grid items-center gap-x-1 whitespace-nowrap tabular-nums" style="grid-template-columns:12px ${korbanCh}ch auto">
          <i class="fa-solid fa-user-injured text-center text-[10px] ${korbanIconCls}" aria-hidden="true"></i>
          <span class="text-right ${numCls}">${accFormatNum(korban)}</span>
          <span class="text-[10px] font-semibold ${lblCls}">korban</span>
        </span>`;
      }
      if (metric === "pct") {
        const pct = grandLaka > 0 ? ((laka / grandLaka) * 100).toFixed(1).replace(".", ",") : "0,0";
        return `<span class="inline-grid items-center gap-x-1.5 whitespace-nowrap tabular-nums" style="grid-template-columns:5.2ch ${lakaCh + 1.5}ch">
          <span class="text-right ${numCls}">${pct}%</span>
          <span class="text-right text-[10px] ${lblCls}">(${accFormatNum(laka)})</span>
        </span>`;
      }
      return `<div class="inline-grid items-center gap-x-1 whitespace-nowrap tabular-nums" style="grid-template-columns:12px ${lakaCh}ch 21px 10px 12px ${korbanCh}ch 33px">
        <i class="fa-solid fa-car-burst text-center text-[10px] ${lakaIconCls}" aria-hidden="true"></i>
        <span class="text-right ${numCls}">${accFormatNum(laka)}</span>
        <span class="text-left text-[10px] font-semibold ${lblCls}">laka</span>
        <span class="text-center text-[10px] ${isDark ? "text-white/30" : "text-slate-300"}">·</span>
        <i class="fa-solid fa-user-injured text-center text-[9.5px] ${korbanIconCls}" aria-hidden="true"></i>
        <span class="text-right text-[11px] font-semibold ${subCls}">${accFormatNum(korban)}</span>
        <span class="text-left text-[10px] ${lblCls}">korban</span>
      </div>`;
    }

    function ctRenderCellHtml(cell, maxCellLaka, grandLaka, colDims) {
      const laka = Number(cell && cell.laka) || 0;
      const korban = Number(cell && cell.korban) || 0;
      if (!laka && !korban) {
        return `<td class="px-3 py-2 text-right tabular-nums" title="0 kejadian kecelakaan · 0 korban">${ctMetricHtml(0, 0, grandLaka, "zero", colDims)}</td>`;
      }
      const ratio = maxCellLaka > 0 ? Math.min(1, laka / maxCellLaka) : 0;
      const alpha = (0.035 + ratio * 0.145).toFixed(3);
      return `<td class="px-3 py-2 text-right tabular-nums" style="background-color:rgba(37,99,235,${alpha})" title="${accFormatNum(laka)} kejadian kecelakaan · ${accFormatNum(korban)} korban">${ctMetricHtml(laka, korban, grandLaka, "cell", colDims)}</td>`;
    }

    function renderCrosstabMatrix() {
      const data = crosstabState.lastPayload;
      const wrap = document.getElementById("ctTableWrap");
      const emptyEl = document.getElementById("ctEmpty");
      if (!wrap || !data) return;

      const cols = Array.isArray(data.cols) ? data.cols : [];
      const rows = Array.isArray(data.rows) ? data.rows : [];
      const grand = data.grandTotal || { laka: 0, korban: 0 };

      const sumText = document.getElementById("ctSummaryText");
      if (sumText) {
        sumText.textContent = `${accFormatNum(grand.laka)} Kejadian Laka · ${accFormatNum(grand.korban)} Korban`;
      }
      const scopePill = document.getElementById("ctScopePill");
      if (scopePill) {
        scopePill.innerHTML = ctBuildActiveFilterChips(data);
      }

      if (!rows.length || !cols.length) {
        wrap.classList.add("hidden");
        if (emptyEl) emptyEl.classList.remove("hidden");
        return;
      }
      if (emptyEl) emptyEl.classList.add("hidden");

      let maxCellLaka = 0;
      const colDimsByKey = {};
      cols.forEach((c) => {
        let maxL = Number(c.laka) || 0;
        let maxK = Number(c.korban) || 0;
        rows.forEach((r) => {
          const cell = r.cells && r.cells[c.key];
          const l = Number(cell && cell.laka) || 0;
          const k = Number(cell && cell.korban) || 0;
          if (l > maxCellLaka) maxCellLaka = l;
          if (l > maxL) maxL = l;
          if (k > maxK) maxK = k;
        });
        colDimsByKey[c.key] = {
          lakaCh: Math.max(1.8, accFormatNum(maxL).length * 1.08),
          korbanCh: Math.max(1.8, accFormatNum(maxK).length * 1.08),
        };
      });
      const totalColDims = {
        lakaCh: Math.max(1.8, accFormatNum(grand.laka).length * 1.08),
        korbanCh: Math.max(1.8, accFormatNum(grand.korban).length * 1.08),
      };

      wrap.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-sky-50/50 px-4 py-1.5 text-[11px] text-slate-600">
          <div class="flex flex-wrap items-center gap-x-4 gap-y-0.5">
            <span class="inline-flex items-center gap-1.5 font-medium">
              <i class="fa-solid fa-car-burst text-rose-500"></i>
              <strong class="text-[#0b1f4a]">Laka</strong> = Kejadian laka unik
            </span>
            <span class="inline-flex items-center gap-1.5 font-medium">
              <i class="fa-solid fa-user-injured text-sky-600"></i>
              <strong class="text-[#0b1f4a]">Korban</strong> = Jumlah orang terdampak
            </span>
          </div>
          <span class="inline-flex items-center gap-1 text-[10.5px] text-slate-500">
            <i class="fa-solid fa-circle-info text-amber-500"></i>
            Total Baris &amp; Keseluruhan menghitung kejadian unik (tanpa dobel bila 1 laka &gt;1 korban berbeda kolom).
          </span>
        </div>
        <table class="min-w-[740px] w-full border-collapse text-left text-[12px] arsy-data-table">
          <thead>
            <tr class="border-b border-slate-200 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-600">
              <th class="sticky left-0 z-10 bg-slate-100 px-3.5 py-2.5 text-[#0b1f4a] border-r border-slate-200">${esc(data.rowLabel)} <span class="font-normal text-slate-400">×</span> ${esc(data.colLabel)}</th>
              ${cols.map((c) => `<th class="px-3 py-2.5 text-right">${esc(c.key)}</th>`).join("")}
              <th class="bg-[#eef3ff] px-3.5 py-2.5 text-right text-[#0b1f4a] border-l border-slate-200" title="Jumlah kejadian laka unik (no_laka berbeda) & total korban di baris ini">
                <span>Total Baris</span>
                <i class="fa-solid fa-circle-info ml-1 text-[9.5px] text-sky-600"></i>
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${rows.map((r) => `
              <tr class="hover:bg-slate-50/70 transition">
                <th class="sticky left-0 z-10 bg-white px-3.5 py-2 font-bold text-[#0b1f4a] border-r border-slate-200">${esc(r.key)}</th>
                ${cols.map((c) => ctRenderCellHtml(r.cells && r.cells[c.key], maxCellLaka, grand.laka, colDimsByKey[c.key])).join("")}
                <td class="bg-[#f4f7ff] px-3.5 py-2 text-right tabular-nums border-l border-slate-200" title="${accFormatNum(r.totalLaka)} kejadian kecelakaan · ${accFormatNum(r.totalKorban)} korban">${ctMetricHtml(r.totalLaka, r.totalKorban, grand.laka, "rowTotal", totalColDims)}</td>
              </tr>
            `).join("")}
          </tbody>
          <tfoot>
            <tr class="bg-[#0b1f4a] text-white">
              <th class="sticky left-0 z-10 bg-[#0b1f4a] px-3.5 py-2.5 text-[11px] font-extrabold uppercase tracking-wider border-r border-white/15">
                <span>Total Keseluruhan</span>
                <i class="fa-solid fa-circle-info ml-1 text-[9.5px] text-sky-300"></i>
              </th>
              ${cols.map((c) => `<td class="px-3 py-2.5 text-right tabular-nums text-[11.5px]">${ctMetricHtml(c.laka, c.korban, grand.laka, "dark", colDimsByKey[c.key])}</td>`).join("")}
              <td class="bg-[#f97316] px-3.5 py-2.5 text-right tabular-nums text-[11.5px] text-white border-l border-white/20">${ctMetricHtml(grand.laka, grand.korban, grand.laka, "grand", totalColDims)}</td>
            </tr>
          </tfoot>
        </table>
      `;
      wrap.classList.remove("hidden");
    }

    async function paintAccidentCrosstab() {
      const loadingEl = document.getElementById("ctLoading");
      const emptyEl = document.getElementById("ctEmpty");
      const wrapEl = document.getElementById("ctTableWrap");

      if (!crosstabState.hasActivated) {
        return;
      }

      if (crosstabState.abortCtrl) {
        try { crosstabState.abortCtrl.abort(); } catch (_e) {}
      }
      const ctrl = new AbortController();
      crosstabState.abortCtrl = ctrl;

      if (loadingEl) loadingEl.classList.remove("hidden");
      if (emptyEl) emptyEl.classList.add("hidden");
      if (wrapEl) wrapEl.classList.add("hidden");

      const rangeAge = ctAgeRangeFromPreset(crosstabState.agePreset);
      crosstabState.ageMin = rangeAge.min;
      crosstabState.ageMax = rangeAge.max;

      const params = new URLSearchParams({
        year: accidentState.year,
        month: accidentState.month,
        startDate: crosstabState.dateStart,
        endDate: crosstabState.dateEnd,
        polda: crosstabState.polda,
        polres: crosstabState.polres,
        tingkat: crosstabState.tingkat,
        rowDim: crosstabState.rowDim,
        colDim: crosstabState.colDim,
        ageMin: crosstabState.ageMin,
        ageMax: crosstabState.ageMax,
        gender: crosstabState.gender,
        vehicle: crosstabState.vehicle,
        sim: crosstabState.sim,
        pola: crosstabState.pola
      });
      CT_ANATOMY_META.forEach((meta) => {
        const val = crosstabState.anatomy && crosstabState.anatomy[meta.key];
        if (val && val !== "all") {
          params.set(meta.key, val);
        }
      });

      try {
        const res = await fetch(`/api/kompulir/laka-crosstab?${params.toString()}`, {
          credentials: "same-origin",
          signal: ctrl.signal
        });
        const data = await res.json();
        if (!res.ok || !data || !data.ok) {
          throw new Error((data && (data.detail || data.error)) || "Gagal menghitung tabulasi silang.");
        }
        crosstabState.lastPayload = data;
        if (loadingEl) loadingEl.classList.add("hidden");
        renderCrosstabMatrix();
      } catch (err) {
        if (err && err.name === "AbortError") return;
        if (loadingEl) loadingEl.classList.add("hidden");
        const titleEl = document.getElementById("ctEmptyTitle");
        const descEl = document.getElementById("ctEmptyDesc");
        if (titleEl) titleEl.textContent = "Gagal memuat tabulasi silang IRSMS";
        if (descEl) descEl.textContent = (err && err.message) || "Terjadi kendala saat menghitung tabulasi silang.";
        if (emptyEl) emptyEl.classList.remove("hidden");
      }
    }

    function exportCrosstabCsv() {
      const data = crosstabState.lastPayload;
      if (!data || !Array.isArray(data.rows) || !data.rows.length) return;
      const cols = Array.isArray(data.cols) ? data.cols : [];
      const escapeCsv = (val) => `"${String(val == null ? "" : val).replace(/"/g, '""')}"`;
      const header = [`${data.rowLabel} x ${data.colLabel}`];
      cols.forEach((c) => {
        header.push(`${c.key} (Laka)`);
        header.push(`${c.key} (Korban)`);
      });
      header.push("Total Unik Baris (Laka)", "Total Baris (Korban)");
      const lines = [header.map(escapeCsv).join(",")];
      data.rows.forEach((r) => {
        const line = [r.key];
        cols.forEach((c) => {
          const cell = (r.cells && r.cells[c.key]) || { laka: 0, korban: 0 };
          line.push(cell.laka, cell.korban);
        });
        line.push(r.totalLaka, r.totalKorban);
        lines.push(line.map(escapeCsv).join(","));
      });
      const foot = ["Grand Total Unik"];
      cols.forEach((c) => { foot.push(c.laka, c.korban); });
      foot.push(data.grandTotal?.laka || 0, data.grandTotal?.korban || 0);
      lines.push(foot.map(escapeCsv).join(","));

      const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const tag = (crosstabState.dateStart && crosstabState.dateEnd) ? `${crosstabState.dateStart}_sd_${crosstabState.dateEnd}` : accidentState.year;
      a.download = `tabulasi-silang-laka-${crosstabState.rowDim}-x-${crosstabState.colDim}-${tag}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    (function bindAccidentCrosstabEvents() {
      let polaTimer = null;
      let ageTimer = null;
      document.getElementById("ctApplyBtn")?.addEventListener("click", () => {
        crosstabState.dateStart = (document.getElementById("ctDateStart") || {}).value || "";
        crosstabState.dateEnd = (document.getElementById("ctDateEnd") || {}).value || "";
        if (!crosstabState.dateStart && !crosstabState.dateEnd && crosstabState.polda === "all" && crosstabState.polres === "all") {
          const defRange = ctDefaultPresetDates();
          crosstabState.dateStart = defRange.start;
          crosstabState.dateEnd = defRange.end;
          syncCrosstabControlInputs();
        }
        crosstabState.hasActivated = true;
        paintAccidentCrosstab();
      });
      const handleDateInput = () => {
        crosstabState.dateStart = (document.getElementById("ctDateStart") || {}).value || "";
        crosstabState.dateEnd = (document.getElementById("ctDateEnd") || {}).value || "";
        if (crosstabState.dateStart && crosstabState.dateEnd) {
          crosstabState.hasActivated = true;
          paintAccidentCrosstab();
        }
      };
      document.getElementById("ctDateStart")?.addEventListener("change", handleDateInput);
      document.getElementById("ctDateEnd")?.addEventListener("change", handleDateInput);
      document.getElementById("ctPolda")?.addEventListener("change", (e) => {
        crosstabState.polda = e.target.value || "all";
        crosstabState.polres = "all";
        ctRebuildPolresSelect("all");
        if (crosstabState.polda !== "all") {
          crosstabState.hasActivated = true;
        }
        if (crosstabState.hasActivated) paintAccidentCrosstab();
      });
      document.getElementById("ctPolres")?.addEventListener("change", (e) => {
        crosstabState.polres = e.target.value || "all";
        if (crosstabState.polres !== "all") {
          crosstabState.hasActivated = true;
        }
        if (crosstabState.hasActivated) paintAccidentCrosstab();
      });
      document.getElementById("ctTingkat")?.addEventListener("change", (e) => {
        crosstabState.tingkat = e.target.value || "all";
        if (crosstabState.hasActivated) paintAccidentCrosstab();
      });
      document.getElementById("ctRowDim")?.addEventListener("change", (e) => {
        crosstabState.rowDim = e.target.value || "usia";
        if (crosstabState.hasActivated) paintAccidentCrosstab();
      });
      document.getElementById("ctColDim")?.addEventListener("change", (e) => {
        crosstabState.colDim = e.target.value || "jenis_kelamin";
        if (crosstabState.hasActivated) paintAccidentCrosstab();
      });
      document.getElementById("ctMetric")?.addEventListener("change", (e) => {
        crosstabState.metric = e.target.value || "both";
        if (crosstabState.lastPayload) renderCrosstabMatrix();
      });
      document.getElementById("ctAgePreset")?.addEventListener("change", (e) => {
        crosstabState.agePreset = e.target.value || "all";
        const range = ctAgeRangeFromPreset(crosstabState.agePreset);
        crosstabState.ageMin = range.min;
        crosstabState.ageMax = range.max;
        syncCrosstabControlInputs();
        if (crosstabState.hasActivated) paintAccidentCrosstab();
      });
      ["ctAgeMin", "ctAgeMax"].forEach((id) => {
        document.getElementById(id)?.addEventListener("input", () => {
          crosstabState.agePreset = "custom";
          crosstabState.ageMin = (document.getElementById("ctAgeMin") || {}).value || "";
          crosstabState.ageMax = (document.getElementById("ctAgeMax") || {}).value || "";
          clearTimeout(ageTimer);
          if (crosstabState.hasActivated) ageTimer = setTimeout(() => paintAccidentCrosstab(), 380);
        });
      });
      document.getElementById("ctGender")?.addEventListener("change", (e) => {
        crosstabState.gender = e.target.value || "all";
        if (crosstabState.hasActivated) paintAccidentCrosstab();
      });
      document.getElementById("ctVehicle")?.addEventListener("change", (e) => {
        crosstabState.vehicle = e.target.value || "all";
        if (crosstabState.hasActivated) paintAccidentCrosstab();
      });
      document.getElementById("ctSim")?.addEventListener("change", (e) => {
        crosstabState.sim = e.target.value || "all";
        if (crosstabState.hasActivated) paintAccidentCrosstab();
      });
      document.getElementById("ctPola")?.addEventListener("change", (e) => {
        crosstabState.pola = e.target.value || "all";
        if (crosstabState.hasActivated) paintAccidentCrosstab();
      });
      document.getElementById("ctAnatomyToggle")?.addEventListener("click", () => {
        const panel = document.getElementById("ctAnatomyPanel");
        const btn = document.getElementById("ctAnatomyToggle");
        const chev = document.getElementById("ctAnatomyChevron");
        if (!panel) return;
        const willOpen = panel.classList.contains("hidden");
        panel.classList.toggle("hidden", !willOpen);
        if (btn) btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
        if (chev) chev.classList.toggle("rotate-180", willOpen);
        if (willOpen && !crosstabState.anatomyOptionsLoaded) {
          ensureCrosstabPolaOptions();
        }
      });
      document.getElementById("ctAnatomyPanel")?.addEventListener("change", (e) => {
        const target = e.target;
        if (!target || !target.matches || !target.matches("[data-ct-anatomy]")) return;
        const key = target.getAttribute("data-ct-anatomy");
        if (!key) return;
        if (!crosstabState.anatomy) crosstabState.anatomy = ctEmptyAnatomyState();
        crosstabState.anatomy[key] = target.value || "all";
        updateCrosstabAnatomyBadge();
        if (crosstabState.hasActivated) paintAccidentCrosstab();
      });
      document.getElementById("ctResetBtn")?.addEventListener("click", () => {
        crosstabState.rowDim = "usia";
        crosstabState.colDim = "jenis_kelamin";
        crosstabState.metric = "both";
        resetCrosstabToIdle();
      });
      document.getElementById("ctExportCsv")?.addEventListener("click", exportCrosstabCsv);
    })();
