    const SAFE_NATIONAL = { deaths: 18036, crashes: 145673, people: 243951447, vehicles: 145001668, drivers: 1827932 };
    const SAFE_HOT = {
      "Papua": 0.86, "Papua Barat": 0.72, "Papua Pegunungan": 0.9, "Papua Selatan": 0.76,
      "Papua Tengah": 0.8, "Papua Barat Daya": 0.68, "Maluku": 0.58, "Maluku Utara": 0.5,
      "Nusa Tenggara Timur": 0.64, "Kalimantan Timur": 0.46, "Kalimantan Utara": 0.52,
      "Kalimantan Tengah": 0.4, "Sulawesi Tengah": 0.44, "Sulawesi Tenggara": 0.36
    };
    const SAFE_TREND = [
      { year: 2021, laka: 43750, md: 11163 },
      { year: 2022, laka: 127019, md: 25794 },
      { year: 2023, laka: 136801, md: 25483 },
      { year: 2024, laka: 146146, md: 26363 },
      { year: 2025, laka: 157602, md: 24396 },
      { year: 2026, laka: 145673, md: 18036 }
    ];
    const SAFE_TABS = {
      reduction: {
        kicker: "2026 Fatality Reduction",
        title: "Penurunan Fatalitas",
        note: "Korban meninggal lebih rendah dibanding periode yang sama tahun lalu pada koridor yang sama.",
        short: "Fatality Reduction",
        ask: "Fatality Reduction?",
        chart: "CAPAIAN FATALITY REDUCTION Terhadap Target RUNK LLAJ",
        lead: "Fatality Reduction mengukur penurunan jumlah korban meninggal dibanding periode yang sama pada tahun sebelumnya.",
        more: "Manfaat dari pengukuran ini sebagai data untuk menentukan program - program preemtif, preventif, dan represif lalu lintas dalam menurunkan fatalitas kecelakaan."
      },
      cfr: {
        kicker: "2026 Case Fatality Rate (CFR)",
        title: "Case Fatality Rate",
        note: "Dari setiap 100 kecelakaan, sekitar 12–13 diantaranya mengakibatkan korban meninggal dunia.",
        short: "Case Fatality Rate",
        ask: "Case Fatality Rate?",
        chart: "CAPAIAN CASE FATALITY RATE Terhadap Target RUNK LLAJ",
        lead: "Case Fatality Rate (CFR) merupakan pengukuran tingkat fatalitas kecelakaan dengan menggunakan jumlah korban meninggal dunia dibandingkan dengan jumlah kejadian kecelakaan.",
        more: "Manfaat dari pengukuran ini sebagai data untuk menentukan program - program preemtif, preventif, dan represif lalu lintas dalam menurunkan fatalitas kecelakaan."
      },
      populasi: {
        kicker: "2026 Indeks Fatalitas Berbasis Populasi",
        title: "Per 100.000 penduduk",
        note: "Jumlah korban meninggal dibagi penduduk, lalu dikali 100.000.",
        short: "Indeks Fatalitas Berbasis Populasi",
        ask: "Indeks Fatalitas Berbasis Populasi?",
        chart: "CAPAIAN INDEKS FATALITAS BERBASIS POPULASI Terhadap Target RUNK LLAJ",
        lead: "Indeks fatalitas berbasis populasi membandingkan jumlah korban meninggal dunia dengan jumlah penduduk, dinyatakan per 100.000 jiwa.",
        more: "Manfaat dari pengukuran ini sebagai data untuk membandingkan wilayah yang jumlah penduduknya berbeda, lalu menentukan program preemtif, preventif, dan represif."
      },
      kendaraan: {
        kicker: "2026 Indeks Fatalitas Berbasis Kendaraan",
        title: "Per 10.000 kendaraan",
        note: "Jumlah korban meninggal dibagi kendaraan bermotor, lalu dikali 10.000.",
        short: "Indeks Fatalitas Berbasis Kendaraan",
        ask: "Indeks Fatalitas Berbasis Kendaraan?",
        chart: "CAPAIAN INDEKS FATALITAS BERBASIS KENDARAAN Terhadap Target RUNK LLAJ",
        lead: "Indeks fatalitas berbasis kendaraan membandingkan jumlah korban meninggal dunia dengan jumlah kendaraan bermotor, dinyatakan per 10.000 unit.",
        more: "Manfaat dari pengukuran ini sebagai data untuk membaca risiko pada armada yang beroperasi, lalu menentukan program preemtif, preventif, dan represif."
      }
    };
    const SAFE_YEAR_CFR = [
      { year: 2021, fi: 25.52, cut: null },
      { year: 2022, fi: 20.31, cut: 20.41 },
      { year: 2023, fi: 18.63, cut: 8.27 },
      { year: 2024, fi: 18.04, cut: 3.16 },
      { year: 2025, fi: 15.48, cut: 14.19 },
      { year: 2026, fi: 12.38, cut: 20.02 }
    ];
    const SAFE_POLDA = [
      { name: "Polda Aceh", provinces: ["Aceh"], md: 508, laka: 2766, people: 5533739 },
      { name: "Polda Sumatera Utara", provinces: ["Sumatera Utara"], md: 1149, laka: 5291, people: 15588525 },
      { name: "Polda Sumatera Barat", provinces: ["Sumatera Barat"], md: 323, laka: 3147, people: 5757210 },
      { name: "Polda Riau", provinces: ["Riau"], md: 544, laka: 2711, people: 6836627 },
      { name: "Polda Kepulauan Riau", provinces: ["Kepulauan Riau"], md: 54, laka: 1874, people: 2183236 },
      { name: "Polda Jambi", provinces: ["Jambi"], md: 316, laka: 1926, people: 3758970 },
      { name: "Polda Sumatera Selatan", provinces: ["Sumatera Selatan"], md: 677, laka: 3489, people: 8856804 },
      { name: "Polda Babel", provinces: ["Kepulauan Bangka Belitung"], md: 70, laka: 1400, people: 1517157 },
      { name: "Polda Bengkulu", provinces: ["Bengkulu"], md: 180, laka: 1314, people: 2086006 },
      { name: "Polda Lampung", provinces: ["Lampung"], md: 509, laka: 3981, people: 9313990 },
      { name: "Polda Metro Jaya", provinces: ["Jakarta Raya"], md: 596, laka: 10550, people: 10672100 },
      { name: "Polda Banten", provinces: ["Banten"], md: 186, laka: 1399, people: 12431409 },
      { name: "Polda Jawa Barat", provinces: ["Jawa Barat"], md: 1329, laka: 8935, people: 49860330 },
      { name: "Polda Jawa Tengah", provinces: ["Jawa Tengah"], md: 3182, laka: 31086, people: 37032410 },
      { name: "Polda DI Yogyakarta", provinces: ["Yogyakarta"], md: 318, laka: 6929, people: 3759500 },
      { name: "Polda Jawa Timur", provinces: ["Jawa Timur"], md: 4162, laka: 27760, people: 41240072 },
      { name: "Polda Bali", provinces: ["Bali"], md: 452, laka: 8104, people: 4404498 },
      { name: "Polda Nusa Tenggara Barat", provinces: ["Nusa Tenggara Barat"], md: 273, laka: 2831, people: 5646092 },
      { name: "Polda Nusa Tenggara Timur", provinces: ["Nusa Tenggara Timur"], md: 271, laka: 1322, people: 5656195 },
      { name: "Polda Kalimantan Barat", provinces: ["Kalimantan Barat"], md: 120, laka: 900, people: 5623328 },
      { name: "Polda Kalimantan Tengah", provinces: ["Kalimantan Tengah"], md: 180, laka: 700, people: 2809651 },
      { name: "Polda Kalimantan Selatan", provinces: ["Kalimantan Selatan"], md: 193, laka: 747, people: 4222440 },
      { name: "Polda Kalimantan Timur", provinces: ["Kalimantan Timur"], md: 280, laka: 800, people: 3936588 },
      { name: "Polda Kalimantan Utara", provinces: ["Kalimantan Utara"], md: 45, laka: 272, people: 746211 },
      { name: "Polda Sulawesi Utara", provinces: ["Sulawesi Utara"], md: 217, laka: 2053, people: 2685639 },
      { name: "Polda Gorontalo", provinces: ["Gorontalo"], md: 92, laka: 391, people: 1213178 },
      { name: "Polda Sulawesi Tengah", provinces: ["Sulawesi Tengah"], md: 280, laka: 600, people: 3154383 },
      { name: "Polda Sulawesi Selatan", provinces: ["Sulawesi Selatan"], md: 545, laka: 6519, people: 9400974 },
      { name: "Polda Sulawesi Tenggara", provinces: ["Sulawesi Tenggara"], md: 243, laka: 1627, people: 2759220 },
      { name: "Polda Sulawesi Barat", provinces: ["Sulawesi Barat"], md: 84, laka: 765, people: 1481077 },
      { name: "Polda Maluku", provinces: ["Maluku"], md: 100, laka: 391, people: 1945283 },
      { name: "Polda Maluku Utara", provinces: ["Maluku Utara"], md: 364, laka: 535, people: 1355640 },
      { name: "Polda Papua Barat", provinces: ["Papua Barat"], md: 30, laka: 200, people: 561403 },
      { name: "Polda Papua Barat Daya", provinces: ["Papua Barat Daya"], md: 22, laka: 148, people: 623192 },
      { name: "Polda Papua", provinces: ["Papua"], md: 42, laka: 680, people: 1073334 },
      { name: "Polda Papua Tengah", provinces: ["Papua Tengah"], md: 38, laka: 560, people: 1430970 },
      { name: "Polda Papua Pegunungan", provinces: ["Papua Pegunungan"], md: 36, laka: 520, people: 1430517 },
      { name: "Polda Papua Selatan", provinces: ["Papua Selatan"], md: 26, laka: 450, people: 533731 }
    ];
    const SAFE_MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    let safeTab = "cfr";
    let safeGeo = null;
    let safeView = { x: 0, y: 0, k: 1, w: 0, h: 0 };
    let safeDragged = false;
    let safeMapMode = "warna";
    let safeGoogle = null;
    let safeGoogleData = null;
    let safeGoogleReady = false;

    function idNum(value) {
      return Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    function safeScore(name) {
      return Object.prototype.hasOwnProperty.call(SAFE_HOT, name) ? SAFE_HOT[name] : 0.18;
    }

    function safeColor(score) {
      const stops = [[0, [34, 139, 63]], [0.35, [132, 196, 62]], [0.55, [236, 206, 62]], [0.78, [232, 138, 48]], [1, [210, 52, 42]]];
      let index = 0;
      while (index < stops.length - 1 && score > stops[index + 1][0]) index += 1;
      const left = stops[index];
      const right = stops[Math.min(index + 1, stops.length - 1)];
      const span = right[0] - left[0] || 1;
      const t = (score - left[0]) / span;
      const rgb = left[1].map((channel, i) => Math.round(channel + (right[1][i] - channel) * t));
      return "rgb(" + rgb.join(",") + ")";
    }

    function copySelectValue(fromId, toId) {
      const from = document.getElementById(fromId);
      const to = document.getElementById(toId);
      if (!from || !to) return;
      const value = from.value;
      if (![...to.options].some((option) => option.value === value)) return;
      to.value = value;
    }

    function syncSafeFiltersFromMap() {
      if (typeof arsyPopulateYearSelects === "function") arsyPopulateYearSelects();
      ensurePoldaOptions();
      copySelectValue("mapYear", "safeYear");
      copySelectValue("mapMonth", "safeMonth");
      copySelectValue("mapPolda", "safePolda");
      fillSafePolres();
      copySelectValue("mapPolres", "safePolres");
    }

    function safeYearMul(year) {
      const y = Number(year) || Math.max(2026, new Date().getFullYear());
      if (y >= 2026) return 1;
      if (y === 2025) return 1.12;
      if (y === 2024) return 1.2;
      return 1.24 + Math.max(0, 2023 - y) * 0.04;
    }

    function safeScope() {
      const hud = typeof mapHudScope === "function" ? mapHudScope() : null;
      const defY = Math.max(2026, new Date().getFullYear());
      const year = hud ? hud.year : Number((document.getElementById("mapYear") || document.getElementById("safeYear") || {}).value || defY);
      const month = hud ? hud.month : ((document.getElementById("mapMonth") || document.getElementById("safeMonth") || {}).value || "all");
      const polda = hud ? hud.polda : ((document.getElementById("mapPolda") || document.getElementById("safePolda") || {}).value || "all");
      const polres = hud ? hud.polres : ((document.getElementById("mapPolres") || document.getElementById("safePolres") || {}).value || "all");
      const yearFactor = hud ? hud.yearFactor : safeYearMul(year);
      const monthFactor = hud ? hud.monthFactor : (month === "all" ? 1 : Number(month) / 12);
      let share = hud ? hud.share : 1;
      if (!hud) {
        if (polda !== "all") {
          const row = SAFE_POLDA.find((item) => item.provinces.includes(polda));
          share = row && SAFE_NATIONAL.people ? row.people / SAFE_NATIONAL.people : 0.025;
        }
        if (polres !== "all") share *= 0.34;
      }
      const safety = typeof mapHudSafety === "function" ? mapHudSafety({ year, month, polda, polres, yearFactor, monthFactor, share }) : null;
      return {
        year,
        month,
        polda,
        polres,
        share,
        yearFactor,
        monthFactor,
        deaths: safety ? safety.md : SAFE_NATIONAL.deaths * yearFactor * monthFactor * share,
        crashes: safety ? safety.laka : SAFE_NATIONAL.crashes * yearFactor * monthFactor * share
      };
    }

    function paintSafeChartTip(hit) {
      const label = hit.getAttribute("data-safe-label") || "";
      const cfr = hit.getAttribute("data-safe-cfr");
      const md = hit.getAttribute("data-safe-md");
      const laka = hit.getAttribute("data-safe-laka");
      const more = hit.getAttribute("data-safe-more");
      let html = `<p class="font-semibold">${esc(label)}</p>`;
      if (cfr) html += `<p>CFR ${esc(cfr)}</p>`;
      if (md) html += `<p>MD ${esc(md)}</p>`;
      if (laka) html += `<p>Laka ${esc(laka)}</p>`;
      if (more) html += `<p>${esc(more)}</p>`;
      html += `<p class="mt-1 text-[10px] text-sky-200">Klik untuk menampilkan data ini</p>`;
      return html;
    }

    function bindSafeChartHost(host) {
      if (!host || host.dataset.chartBound === "1") return;
      host.dataset.chartBound = "1";
      const ensureTip = () => {
        let tip = host.querySelector(".safe-chart-tip");
        if (!tip) {
          tip = document.createElement("div");
          tip.className = "safe-chart-tip hidden";
          host.appendChild(tip);
        }
        return tip;
      };
      host.addEventListener("pointermove", (event) => {
        const hit = event.target.closest("[data-safe-pick]");
        const tip = ensureTip();
        host.querySelectorAll(".safe-chart-hit.is-hot").forEach((node) => node.classList.remove("is-hot"));
        if (!hit || !host.contains(hit)) {
          tip.classList.add("hidden");
          return;
        }
        hit.classList.add("is-hot");
        tip.innerHTML = paintSafeChartTip(hit);
        tip.classList.remove("hidden");
        const rect = host.getBoundingClientRect();
        let x = event.clientX - rect.left + 14;
        let y = event.clientY - rect.top - 10;
        if (x + 168 > rect.width) x = event.clientX - rect.left - 160;
        if (y < 6) y = event.clientY - rect.top + 18;
        tip.style.left = x + "px";
        tip.style.top = y + "px";
      });
      host.addEventListener("pointerleave", () => {
        const tip = host.querySelector(".safe-chart-tip");
        if (tip) tip.classList.add("hidden");
        host.querySelectorAll(".safe-chart-hit.is-hot").forEach((node) => node.classList.remove("is-hot"));
      });
      host.addEventListener("click", (event) => {
        const hit = event.target.closest("[data-safe-pick]");
        if (!hit || !host.contains(hit)) return;
        const year = hit.getAttribute("data-safe-year");
        const month = hit.getAttribute("data-safe-month");
        const yearSelect = document.getElementById("mapYear") || document.getElementById("safeYear");
        const monthSelect = document.getElementById("mapMonth") || document.getElementById("safeMonth");
        if (!yearSelect || !monthSelect) return;
        let changed = false;
        if (year && yearSelect.value !== year) {
          yearSelect.value = year;
          changed = true;
        }
        if (month && monthSelect.value !== month) {
          monthSelect.value = month;
          changed = true;
        }
        if (changed) yearSelect.dispatchEvent(new Event("change", { bubbles: true }));
      });
    }

    function paintSafeTrend(scope) {
      const host = document.getElementById("safeTrend");
      if (!host) return;
      const rows = SAFE_TREND.map((row) => ({
        year: row.year,
        laka: row.laka * scope.share,
        md: row.md * scope.share
      }));
      const peak = Math.max.apply(null, rows.map((row) => Math.max(row.laka, row.md)));
      let yMax = 175000;
      let ticks = [0, 50000, 100000, 150000];
      if (scope.share !== 1) {
        const rough = Math.max(peak * 1.22, 4);
        const step = Math.pow(10, Math.floor(Math.log10(rough / 3)));
        yMax = Math.ceil(rough / step) * step;
        ticks = [0, yMax / 4, yMax / 2, (yMax * 3) / 4, yMax].map((value) => Math.round(value));
      }
      const width = 760;
      const height = 320;
      const left = 58;
      const right = 28;
      const top = 28;
      const bottom = 36;
      const plotW = width - left - right;
      const plotH = height - top - bottom;
      const xAt = (index) => left + (plotW * index) / (rows.length - 1);
      const yAt = (value) => top + plotH - (value / yMax) * plotH;
      const tickLabel = (value) => {
        if (!value) return "0";
        if (value >= 1000 && value % 1000 === 0) return value / 1000 + "K";
        if (value >= 1000) return (value / 1000).toFixed(1).replace(".", ",") + "K";
        return idNum(value);
      };
      const series = (key, color) => {
        const line = rows.map((row, index) => (index ? "L" : "M") + xAt(index).toFixed(1) + " " + yAt(row[key]).toFixed(1)).join(" ");
        const marks = rows.map((row, index) => {
          const x = xAt(index);
          const y = yAt(row[key]);
          const anchor = index === 0 ? "start" : index === rows.length - 1 ? "end" : "middle";
          const dx = index === 0 ? 8 : index === rows.length - 1 ? -8 : 0;
          const label = idNum(row[key]);
          const labelY = y - 12;
          const ring = row.year === scope.year ? `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#ffffff" stroke-width="1.5"/>` : "";
          const pill = key === "laka" && index === 0
            ? `<rect x="${(x + dx - 4).toFixed(1)}" y="${(labelY - 11).toFixed(1)}" width="${(label.length * 6.8 + 8).toFixed(1)}" height="15" rx="3" fill="#071433"/>`
            : "";
          return `${ring}<circle cx="${x}" cy="${y}" r="4" fill="${color}"/>${pill}<text x="${(x + dx).toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="${anchor}" fill="#ffffff" font-size="12" font-weight="600">${label}</text>`;
        }).join("");
        return `<path d="${line}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${marks}`;
      };
      const grid = ticks.map((tick) => {
        const y = yAt(tick);
        return `<line x1="${left}" y1="${y.toFixed(1)}" x2="${width - right}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.14)"/><text x="${left - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#ffffff" font-size="12">${tickLabel(tick)}</text>`;
      }).join("");
      const years = rows.map((row, index) => `<text x="${xAt(index)}" y="${height - 12}" text-anchor="middle" fill="${row.year === scope.year ? "#ffffff" : "rgba(255,255,255,0.8)"}" font-size="13" font-weight="${row.year === scope.year ? "700" : "500"}">${row.year}</text>`).join("");
      const colW = plotW / Math.max(rows.length - 1, 1);
      const hits = rows.map((row, index) => {
        const x = xAt(index);
        const on = row.year === scope.year;
        return `<g class="safe-chart-hit${on ? " is-on" : ""}" data-safe-pick="1" data-safe-year="${row.year}" data-safe-label="${row.year}" data-safe-md="${idNum(row.md)}" data-safe-laka="${idNum(row.laka)}">
          <rect x="${(x - colW / 2).toFixed(1)}" y="${top}" width="${colW.toFixed(1)}" height="${plotH.toFixed(1)}" fill="${on ? "rgba(255,255,255,0.08)" : "transparent"}"/>
        </g>`;
      }).join("");
      host.innerHTML = `<svg viewBox="0 0 ${width} ${height}" class="h-auto w-full" role="img" aria-label="Grafik korban meninggal dan kecelakaan 2021 sampai 2026">
        ${grid}
        <text x="${xAt(1.55)}" y="${(top + 18).toFixed(1)}" text-anchor="middle" fill="rgba(255,255,255,0.75)" font-size="12">Tahun</text>
        ${series("laka", "#22c55e")}
        ${series("md", "#ef4444")}
        ${years}
        ${hits}
      </svg>`;
    }

    function idDec(value, digits) {
      return value.toFixed(digits).replace(".", ",");
    }

    function waveAround(base, count, seed) {
      const raw = [];
      for (let index = 0; index < count; index += 1) {
        const swing = Math.sin((index + 1) * seed) * 0.16 + Math.cos((index + seed) * 0.8) * 0.08;
        raw.push(Math.max(0.4, 1 + swing));
      }
      const mean = raw.reduce((sum, value) => sum + value, 0) / raw.length;
      return raw.map((value) => base * value / mean);
    }

    function safePoldaInScope(row) {
      const level = roleLevel(session);
      if (level === "nasional") return true;
      if (!session) return false;
      const key = session.polda || poldaKey(session.provinsi);
      return row.provinces.includes(key);
    }

    function safeTableMonth(scope) {
      if (scope.month && scope.month !== "all") return Number(scope.month);
      const nowY = new Date().getFullYear();
      if (scope.year === nowY) return Math.max(1, Math.min(12, new Date().getMonth() + 1));
      return 12;
    }

    function safePrevMonth(year, month) {
      if (month <= 1) return { year: year - 1, month: 12 };
      return { year, month: month - 1 };
    }

    function polresOfficialName(kota) {
      if (!kota) return "—";
      const clean = displayPolresName(kota);
      if (METRO_KOTA.includes(kota) || sessionPoldaKey() === "Jakarta Raya") {
        return /^Metro\s+/i.test(clean) ? clean : (clean === "Depok" ? "Metro Depok" : clean);
      }
      return clean;
    }

    function polresMix(kota) {
      const seed = [...String(kota || "")].reduce((sum, char) => sum + char.charCodeAt(0), 0);
      return {
        share: 0.14 + (seed % 20) / 100,
        mdTilt: 0.78 + (seed % 36) / 100
      };
    }

    function applyPolresMix(slice, kota) {
      if (!kota || kota === "all") return slice;
      const mix = polresMix(kota);
      return { md: slice.md * mix.share * mix.mdTilt, laka: slice.laka * mix.share };
    }

    function safeKickerPlace(scope) {
      const level = roleLevel(session);
      if (level === "kota" && session && session.kota) return session.kota;
      if (scope.polres && scope.polres !== "all") return scope.polres;
      if (level === "provinsi") {
        const key = sessionPoldaKey();
        return key === "Jakarta Raya" ? "Metro Jaya" : (key || "Polda");
      }
      if (scope.polda && scope.polda !== "all") return scope.polda === "Jakarta Raya" ? "Metro Jaya" : scope.polda;
      return String(scope.year);
    }

    function safePoldaYearSlice(row, year) {
      const yearFactor = safeYearMul(year);
      return { md: row.md * yearFactor, laka: row.laka * yearFactor };
    }

    function safePoldaSlice(row, year, month, ignorePolres) {
      if (!safePoldaInScope(row)) return { md: 0, laka: 0 };
      const yearFactor = safeYearMul(year);
      const seed = row.name.length;
      const waveMd = 0.74 + 0.42 * (0.5 + 0.5 * Math.sin((month + seed) * 0.62));
      const waveLaka = 0.8 + 0.34 * (0.5 + 0.5 * Math.sin((month + seed) * 0.47 + 1.1));
      const scopeNow = typeof mapHudScope === "function" ? mapHudScope() : safeScope();
      const polda = scopeNow.polda;
      const polres = scopeNow.polres;
      const polresFactor = !ignorePolres && polres !== "all" && polda !== "all" && row.provinces.includes(polda) ? 0.34 : 1;
      return {
        md: row.md * yearFactor * (waveMd / 12) * polresFactor,
        laka: row.laka * yearFactor * (waveLaka / 12) * polresFactor
      };
    }

    function safePlaceKota(scope) {
      const level = roleLevel(session);
      if (level === "kota" && session && session.kota) return session.kota;
      if (scope.polres && scope.polres !== "all") return scope.polres;
      return "";
    }

    function safePlaceStats(scope) {
      const kota = safePlaceKota(scope);
      const national = roleLevel(session) === "nasional" && scope.polda === "all" && !kota;
      if (national) {
        return {
          deaths: scope.deaths,
          crashes: scope.crashes,
          people: Math.round(SAFE_NATIONAL.people * scope.share),
          vehicles: Math.round(SAFE_NATIONAL.vehicles * scope.share),
          drivers: Math.round(SAFE_NATIONAL.drivers * scope.share),
          area: "1.890.179",
          cfr: scope.crashes ? (scope.deaths / scope.crashes) * 100 : 0
        };
      }
      const rows = SAFE_POLDA.filter(safePoldaInScope).filter((row) => scope.polda === "all" || row.provinces.includes(scope.polda));
      let people = 0;
      rows.forEach((row) => {
        people += row.people;
      });
      if (kota) {
        const mix = polresMix(kota);
        people = Math.round(people * mix.share);
      }
      const share = SAFE_NATIONAL.people ? people / SAFE_NATIONAL.people : scope.share;
      const md = scope.deaths;
      const laka = scope.crashes;
      return {
        deaths: md,
        crashes: laka,
        people,
        vehicles: Math.round(SAFE_NATIONAL.vehicles * share),
        drivers: Math.round(SAFE_NATIONAL.drivers * share),
        area: idNum(Math.max(1, Math.round(1890179 * share))),
        cfr: laka ? (md / laka) * 100 : 0
      };
    }

    function safeRates(md, laka, people) {
      const cfr = laka ? (md / laka) * 100 : 0;
      const mr = people ? (md / people) * 100000 : 0;
      return { md, laka, cfr, mr };
    }

    function safeChangeLabel(now, prev) {
      if (!now && !prev) return { text: "0%", dir: "flat" };
      if (!prev) return { text: "", dir: "up" };
      const pct = ((now - prev) / prev) * 100;
      if (pct > 0.5) return { text: Math.abs(pct).toFixed(0) + "%", dir: "up" };
      if (pct < -0.5) return { text: Math.abs(pct).toFixed(0) + "%", dir: "down" };
      return { text: "0%", dir: "flat" };
    }

    function safeChangeMarkup(change) {
      const up = change.dir === "up";
      const down = change.dir === "down";
      const icon = up ? "fa-caret-up" : down ? "fa-caret-down" : "fa-minus";
      const tone = up ? "bg-red-50 text-red-600" : down ? "bg-emerald-50 text-emerald-700" : "bg-slate-50 text-slate-500";
      const label = up ? "naik" : down ? "turun" : "tetap";
      return `<span class="inline-flex min-w-[3.4rem] items-center justify-center gap-0.5 rounded-full ${tone} px-1.5 py-0.5 text-[10px] font-semibold" title="Perubahan ${label}"><i class="fa-solid ${icon} text-[11px] leading-none" aria-hidden="true"></i>${esc(change.text)}</span>`;
    }

    function paintMonthCfrChart(host, points, selectedMonth) {
      if (!host) return;
      const width = 720;
      const height = 210;
      const left = 44;
      const right = 16;
      const top = 16;
      const bottom = 28;
      const plotW = width - left - right;
      const plotH = height - top - bottom;
      const peak = Math.max.apply(null, points.map((point) => point.cfr).concat([0]));
      const yMax = peak > 16 ? Math.ceil(peak / 4) * 4 : 16;
      const ticks = [0, yMax / 2, yMax];
      const xAt = (index) => left + (plotW * index) / Math.max(points.length - 1, 1);
      const yAt = (value) => top + plotH - (value / yMax) * plotH;
      const colW = plotW / Math.max(points.length - 1, 1);
      const grid = ticks.map((tick) => {
        const y = yAt(tick);
        return `<line x1="${left}" y1="${y.toFixed(1)}" x2="${width - right}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.14)"/><text x="${left - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="rgba(255,255,255,0.82)" font-size="10">${idDec(tick, 0)}%</text>`;
      }).join("");
      const line = points.map((point, index) => (index ? "L" : "M") + xAt(index).toFixed(1) + " " + yAt(point.cfr).toFixed(1)).join(" ");
      const area = line + ` L ${xAt(points.length - 1).toFixed(1)} ${yAt(0).toFixed(1)} L ${xAt(0).toFixed(1)} ${yAt(0).toFixed(1)} Z`;
      const hits = points.map((point, index) => {
        const x = xAt(index);
        const y = yAt(point.cfr);
        const on = selectedMonth === index + 1;
        const r = on ? 6.2 : 4;
        return `<g class="safe-chart-hit${on ? " is-on" : ""}" data-safe-pick="1" data-safe-month="${index + 1}" data-safe-label="${esc(point.label)}" data-safe-cfr="${idDec(point.cfr, 2)}%" data-safe-md="${idNum(point.md)}" data-safe-laka="${idNum(point.laka)}">
          <rect x="${(x - colW / 2).toFixed(1)}" y="${top}" width="${colW.toFixed(1)}" height="${plotH.toFixed(1)}" fill="${on ? "rgba(249,115,22,0.16)" : "transparent"}"/>
          ${on ? `<line x1="${x.toFixed(1)}" y1="${top}" x2="${x.toFixed(1)}" y2="${(top + plotH).toFixed(1)}" stroke="#fb923c" stroke-dasharray="3 3" stroke-width="1"/>` : ""}
          <circle class="safe-chart-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${on ? "#f97316" : "#38bdf8"}" stroke="#ffffff" stroke-width="1.4"/>
        </g>`;
      }).join("");
      const names = points.map((point, index) => {
        const on = selectedMonth === index + 1;
        return `<text x="${xAt(index).toFixed(1)}" y="${height - 8}" text-anchor="middle" fill="${on ? "#fdba74" : "#ffffff"}" font-size="10" font-weight="${on ? "700" : "400"}">${esc(point.label)}</text>`;
      }).join("");
      host.innerHTML = `<svg viewBox="0 0 ${width} ${height}" class="h-auto w-full" role="img" aria-label="Trend CFR bulanan">${grid}<path d="${area}" fill="rgba(125,211,252,0.16)" pointer-events="none"/><path d="${line}" fill="none" stroke="#7dd3fc" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" pointer-events="none"/>${hits}${names}</svg>`;
    }

    function paintRateChart(host, groups, yMax, axisText, compact, ticks) {
      if (!host) return;
      const width = 720;
      const height = compact ? 200 : 228;
      const left = 44;
      const right = 8;
      const top = 18;
      const bottom = compact ? 28 : 34;
      const plotW = width - left - right;
      const plotH = height - top - bottom;
      const groupGap = groups.length > 1 ? 8 : 0;
      const inner = plotW - groupGap * (groups.length - 1);
      const total = groups.reduce((sum, group) => sum + group.bars.length, 0);
      const slot = inner / total;
      const bars = [];
      const captions = [];
      let cursor = left;
      groups.forEach((group, groupIndex) => {
        const start = cursor;
        group.bars.forEach((bar) => {
          const x = cursor + slot * 0.14;
          const w = Math.max(slot * 0.72, 1.2);
          const h = Math.min(Math.max((bar.value / yMax) * plotH, 0), plotH);
          bars.push({
            ...bar,
            x,
            y: top + plotH - h,
            w,
            h,
            cx: x + w / 2
          });
          cursor += slot;
        });
        captions.push({ text: group.label, x: (start + cursor) / 2 });
        if (groupIndex < groups.length - 1) cursor += groupGap;
      });
      const marks = ticks || [0, 0.25, 0.5, 0.75, 1].map((step) => yMax * step);
      const grid = marks.map((tick) => {
        const y = top + plotH - (tick / yMax) * plotH;
        return `<line x1="${left}" y1="${y.toFixed(1)}" x2="${width - right}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.14)"/><text x="${left - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="rgba(255,255,255,0.82)" font-size="10">${axisText(tick)}</text>`;
      }).join("");
      const line = bars.map((bar, index) => (index ? "L" : "M") + bar.cx.toFixed(1) + " " + bar.y.toFixed(1)).join(" ");
      const dots = bars.map((bar) => `<circle cx="${bar.cx.toFixed(1)}" cy="${bar.y.toFixed(1)}" r="${compact ? 1.7 : 2.6}" fill="#ef4444" stroke="#fb923c" stroke-width="1" pointer-events="none"/>`).join("");
      const names = captions.map((caption) => `<text x="${caption.x.toFixed(1)}" y="${height - (groups[0].bars[0].foot ? 16 : 8)}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">${esc(caption.text)}</text>`).join("");
      const rects = bars.map((bar) => {
        const fill = bar.on ? "#4ade80" : "#15803d";
        const stroke = bar.on ? ' stroke="#ffffff" stroke-width="1.4"' : "";
        const yearAttr = bar.year ? ` data-safe-year="${bar.year}"` : "";
        return `<g class="safe-chart-hit${bar.on ? " is-on" : ""}" data-safe-pick="1"${yearAttr} data-safe-label="${esc(bar.tip || "")}">
          <rect x="${bar.x.toFixed(1)}" y="${top}" width="${bar.w.toFixed(1)}" height="${plotH.toFixed(1)}" fill="${bar.on ? "rgba(255,255,255,0.06)" : "transparent"}"/>
          <rect x="${bar.x.toFixed(1)}" y="${bar.y.toFixed(1)}" width="${bar.w.toFixed(1)}" height="${Math.max(bar.h, 1).toFixed(1)}" rx="1.5" fill="${fill}"${stroke}/>
        </g>`;
      }).join("");
      const notes = bars.map((bar) => {
        let text = "";
        if (bar.inside && bar.h > 26) text += `<text x="${bar.cx.toFixed(1)}" y="${(bar.y + 13).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="700">${esc(bar.inside)}</text>`;
        if (bar.above) text += `<text x="${bar.cx.toFixed(1)}" y="${(bar.y - 5).toFixed(1)}" text-anchor="middle" fill="#fdba74" font-size="10" font-weight="700">${esc(bar.above)}</text>`;
        if (bar.foot) text += `<text x="${bar.cx.toFixed(1)}" y="${height - 6}" text-anchor="middle" fill="rgba(255,255,255,0.75)" font-size="8">${esc(bar.foot)}</text>`;
        return text;
      }).join("");
      host.innerHTML = `<svg viewBox="0 0 ${width} ${height}" class="h-auto w-full" role="img" aria-label="${esc(host.getAttribute("aria-label") || "Grafik fatalitas")}">${grid}${rects}<path d="${line}" fill="none" stroke="#fb923c" stroke-width="1.6" pointer-events="none"/>${dots}${notes}${names}</svg>`;
    }

    function paintSafeDetail(scope) {
      const tab = SAFE_TABS.cfr;
      document.querySelectorAll(".safe-metric-name").forEach((node) => {
        node.textContent = tab.short;
      });
      const yearGroups = SAFE_YEAR_CFR.map((row) => ({
        label: String(row.year),
        bars: [{
          value: row.fi,
          year: row.year,
          on: row.year === scope.year,
          inside: "FI: " + idDec(row.fi, 2) + "%",
          above: row.cut == null ? "" : idDec(row.cut, 2) + "%",
          tip: row.year + " · FI " + idDec(row.fi, 2) + "%" + (row.cut == null ? "" : " · turun " + idDec(row.cut, 2) + "%")
        }]
      }));
      const quarterGroups = SAFE_YEAR_CFR.map((row) => ({
        label: String(row.year),
        bars: waveAround(row.fi / 100, 4, (row.year % 5) + 1.4).map((value, index) => ({
          value,
          year: row.year,
          on: row.year === scope.year,
          foot: "K" + (index + 1),
          tip: row.year + " kuartal " + (index + 1) + " · FI " + idDec(value * 100, 2) + "%"
        }))
      }));
      const yearHost = document.getElementById("safeYearChart");
      const quarterHost = document.getElementById("safeQuarterChart");
      const monthHost = document.getElementById("safeMonthChart");
      if (yearHost) yearHost.setAttribute("aria-label", "Tren tahunan " + tab.short);
      if (quarterHost) quarterHost.setAttribute("aria-label", "Tren kuartal " + tab.short);
      if (monthHost) monthHost.setAttribute("aria-label", "Trend CFR bulanan tahun " + scope.year);
      paintRateChart(yearHost, yearGroups, 30, (tick) => idDec(tick, 0) + "%", false, [0, 10, 20, 30]);
      paintRateChart(quarterHost, quarterGroups, 0.3, (tick) => idDec(tick, 2), false, [0, 0.1, 0.2, 0.3]);
      const chartRows = SAFE_POLDA.filter(safePoldaInScope).filter((row) => scope.polda === "all" || row.provinces.includes(scope.polda));
      const monthPoints = SAFE_MONTH_LABELS.map((label, index) => {
        let md = 0;
        let laka = 0;
        chartRows.forEach((row) => {
          const slice = safePoldaSlice(row, scope.year, index + 1);
          md += slice.md;
          laka += slice.laka;
        });
        return { label, md, laka, cfr: laka ? (md / laka) * 100 : 0 };
      });
      paintMonthCfrChart(monthHost, monthPoints, safeTableMonth(scope));

      const stats = safePlaceStats(scope);
      const picked = SAFE_POLDA.find((row) => row.provinces.includes(scope.polda));
      const yearRow = SAFE_YEAR_CFR.find((row) => row.year === scope.year) || SAFE_YEAR_CFR[SAFE_YEAR_CFR.length - 1];
      const advice = stats.cfr || (picked ? (picked.md / picked.laka) * 100 : yearRow.fi);
      document.getElementById("safeAdviceValue").textContent = idDec(advice, 2) + "%";
      const monthNo = safeTableMonth(scope);
      const monthName = ["", "Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"][monthNo];
      document.getElementById("safeTableTitle").textContent = "Tabel Kinerja Keselamatan " + monthName + " " + scope.year;
      const level = roleLevel(session);
      const kota = safePlaceKota(scope);
      const usePolres = level === "kota" || !!kota;
      const place = usePolres
        ? polresOfficialName(kota || (session && session.kota))
        : level === "provinsi"
          ? (session.jabatan || "Polda")
          : "Aceh sampai Papua";
      document.getElementById("safeTableScope").textContent = "CFR = MD / Laka · MR per 100.000 penduduk (BPS) · " + place + " · perubahan vs bulan lalu";
      const unitHead = document.getElementById("safeTableUnit");
      if (unitHead) unitHead.textContent = usePolres ? "Polres" : "Polda";

      const prev = safePrevMonth(scope.year, monthNo);
      let rows;
      if (usePolres) {
        const names = level === "kota" && session && session.kota
          ? [session.kota]
          : [kota];
        const poldaRow = SAFE_POLDA.find((row) => row.provinces.includes(scope.polda)) || SAFE_POLDA.filter(safePoldaInScope)[0];
        rows = (poldaRow ? names.filter(Boolean) : []).map((name) => {
          const nowSlice = applyPolresMix(safePoldaSlice(poldaRow, scope.year, monthNo, true), name);
          const beforeSlice = applyPolresMix(safePoldaSlice(poldaRow, prev.year, prev.month, true), name);
          const people = Math.round((poldaRow.people || 0) * polresMix(name).share);
          const now = safeRates(nowSlice.md, nowSlice.laka, people);
          const before = safeRates(beforeSlice.md, beforeSlice.laka, people);
          return {
            name: polresOfficialName(name),
            hit: true,
            cfr: now.cfr,
            mr: now.mr,
            cfrChange: safeChangeLabel(now.cfr, before.cfr),
            mrChange: safeChangeLabel(now.mr, before.mr)
          };
        });
      } else {
        rows = SAFE_POLDA.filter(safePoldaInScope).map((row) => {
          const now = safeRates(safePoldaSlice(row, scope.year, monthNo).md, safePoldaSlice(row, scope.year, monthNo).laka, row.people);
          const before = safeRates(safePoldaSlice(row, prev.year, prev.month).md, safePoldaSlice(row, prev.year, prev.month).laka, row.people);
          return {
            name: displayPoldaName(row.name),
            hit: row.provinces.includes(scope.polda),
            cfr: now.cfr,
            mr: now.mr,
            cfrChange: safeChangeLabel(now.cfr, before.cfr),
            mrChange: safeChangeLabel(now.mr, before.mr)
          };
        });
      }
      const body = document.getElementById("safePoldaBody");
      body.innerHTML = rows.map((row) => {
        const on = row.hit;
        return `<tr data-hit="${on ? "1" : "0"}" class="border-b border-slate-100 ${on ? "bg-sky-100 font-semibold text-slate-900" : "text-slate-700"}">
          <td class="px-3 py-1.5">${esc(row.name)}</td>
          <td class="px-2 py-1.5 text-right tabular-nums">${idDec(row.cfr, 1)}%</td>
          <td class="px-2 py-1.5 text-right">${safeChangeMarkup(row.cfrChange)}</td>
          <td class="px-2 py-1.5 text-right tabular-nums">${idDec(row.mr, 2)}</td>
          <td class="px-3 py-1.5 text-right">${safeChangeMarkup(row.mrChange)}</td>
        </tr>`;
      }).join("");
      const hit = body.querySelector("[data-hit='1']");
      const scroller = document.getElementById("safePoldaScroll");
      if (hit && scroller) scroller.scrollTop = Math.max(hit.offsetTop - scroller.clientHeight / 3, 0);
    }

    function paintSafePanel() {
      const scope = safeScope();
      const stats = safePlaceStats(scope);
      const tab = SAFE_TABS.cfr;
      const perPeople = stats.people ? stats.deaths / stats.people * 100000 : 0;
      const perVehicles = stats.vehicles ? stats.deaths / stats.vehicles * 10000 : 0;
      const reduction = scope.year >= 2026 ? 18 : scope.year === 2025 ? 9 : 4;
      const setText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
      };
      const updated = document.getElementById("safeUpdated");
      if (updated) {
        const end = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
        updated.textContent = "1 Januari – " + end;
      }
      const scopeLabelEl = document.getElementById("safePageScope");
      if (scopeLabelEl) {
        scopeLabelEl.textContent = typeof mapHudScopeLabel === "function" ? mapHudScopeLabel(scope) : [scope.year, scope.polda === "all" ? "Nasional" : scope.polda].join(" · ");
      }
      setText("safeIdxReduction", "−" + reduction + "%");
      setText("safePanelKicker", "Case Fatality Rate");
      setText("safePanelTitle", tab.title);
      if (typeof tweenHudNum === "function") tweenHudNum("safePanelValue", stats.cfr, 2, "%", true);
      else setText("safePanelValue", stats.cfr.toFixed(2).replace(".", ",") + "%");
      const low = Math.floor(stats.cfr);
      const high = Math.ceil(stats.cfr);
      setText("safePanelNote", low === high
        ? "Dari 100 kecelakaan, sekitar " + low + " berakibat meninggal dunia."
        : "Dari 100 kecelakaan, sekitar " + low + "–" + high + " berakibat meninggal dunia.");
      setText("safeIdxPopulasi", perPeople.toFixed(2).replace(".", ","));
      setText("safeIdxKendaraan", perVehicles.toFixed(2).replace(".", ","));
      setText("safeDeathLine", idNum(stats.deaths) + " jiwa");
      setText("safeCrashLine", idNum(stats.crashes) + " kasus");
      const coverage = typeof mapHudPlace === "function"
        ? mapHudPlace(scope)
        : (scope.polres && scope.polres !== "all"
          ? scope.polres
          : (scope.polda && scope.polda !== "all" ? scope.polda : "Nasional"));
      setText("safeHeroPlace", coverage);
      document.getElementById("safePanelFacts").innerHTML = `
        <p><span>Cakupan</span><strong>${esc(coverage)}</strong></p>
        <p><span>Luas wilayah</span><strong>${stats.area} km²</strong></p>
        <p><span>Penduduk</span><strong>${idNum(stats.people)} jiwa</strong></p>
        <p><span>Kendaraan</span><strong>${idNum(stats.vehicles)} unit</strong></p>
        <p><span>Pengemudi</span><strong>${idNum(stats.drivers)} jiwa</strong></p>`;
      document.getElementById("safeDefTitle").textContent = tab.ask;
      document.getElementById("safeDefLead").textContent = tab.lead;
      document.getElementById("safeDefNote").textContent = tab.more;
      document.getElementById("safeChartTitle").textContent = tab.chart;
      paintSafeTrend(scope);
      paintSafeDetail(scope);
    }

    function ensurePoldaOptions() {
      const select = document.getElementById("safePolda");
      if (!select) return;
      const live = livePoldaList();
      if (select.dataset.ready === "1" && !live.length) return;
      if (!live.length && !safeGeo) return;
      const current = select.value || "all";
      const names = live.length
        ? live.map((row) => ({ value: row.key, label: row.name }))
        : safeGeo.features.map((feature) => feature.properties.name).sort((a, b) => a.localeCompare(b, "id")).map((name) => ({
          value: name,
          label: name === "Jakarta Raya" ? "Polda Metro Jaya" : "Polda " + name
        }));
      [...select.options].forEach((option) => {
        if (option.value !== "all") option.remove();
      });
      names.forEach((row) => {
        if ([...select.options].some((option) => option.value === row.value)) return;
        const option = document.createElement("option");
        option.value = row.value;
        option.textContent = displayPoldaName(row.label);
        select.appendChild(option);
      });
      if ([...select.options].some((option) => option.value === current)) select.value = current;
      if (names.length) select.dataset.ready = "1";
    }

    function fillSafePolda() {
      ensurePoldaOptions();
      applyDataScope();
    }

    let liveWilayah = { polda: [] };

    function livePoldaList() {
      return Array.isArray(liveWilayah.polda) ? liveWilayah.polda : [];
    }

    function livePoldaRow(polda) {
      return livePoldaList().find((row) => row.key === polda || row.name === polda) || null;
    }

    function loadLiveWilayah() {
      if (loadLiveWilayah.pending) return loadLiveWilayah.pending;
      loadLiveWilayah.pending = fetch("/api/kompulir/wilayah", { credentials: "same-origin" })
        .then((response) => response.json())
        .then((data) => {
          if (data && Array.isArray(data.polda) && data.polda.length) {
            liveWilayah = data;
            fillMapPoldaOptions(true);
            fillMapPolres();
            fillSafePolda();
            const mapPolda = document.getElementById("mapPolda");
            const mapPolres = document.getElementById("mapPolres");
            if (mapPolda && typeof paintMapFilterCombo === "function") paintMapFilterCombo(mapPolda);
            if (mapPolres && typeof paintMapFilterCombo === "function") paintMapFilterCombo(mapPolres);
            if (typeof refreshPolresPolygons === "function") refreshPolresPolygons();
            if (typeof paintMapHud === "function") paintMapHud();
          }
          return data;
        })
        .catch(() => {
          loadLiveWilayah.pending = null;
        });
      return loadLiveWilayah.pending;
    }

    function polresNamesFor(polda) {
      if (!polda || polda === "all") return [];
      const live = livePoldaRow(polda);
      if (live && live.polres && live.polres.length) {
        const names = [];
        const seen = new Set();
        live.polres.forEach((row) => {
          const name = row.label || row.name;
          if (!name) return;
          const key = String(name).toLowerCase();
          if (seen.has(key)) return;
          seen.add(key);
          names.push(name);
        });
        return names;
      }
      if (typeof realPoldaAreaMap === "function") {
        const real = realPoldaAreaMap();
        const pk = typeof realPoldaKeyShared === "function" ? realPoldaKeyShared(polda) : polda;
        if (real && Array.isArray(real[pk]) && real[pk].length) return real[pk].slice();
      }
      if (polda === "Jakarta Raya") return METRO_KOTA.slice();
      const fromMaster = (masterCatalog.kota || [])
        .filter((row) => row.status !== "Nonaktif" && poldaKey(row.provinsi) === polda)
        .map((row) => row.name);
      if (fromMaster.length) return fromMaster;
      return POLRES_BY_POLDA[polda] || [];
    }

    function fillMapPoldaOptions(force) {
      const select = document.getElementById("mapPolda");
      if (!select) return;
      const live = livePoldaList();
      if (!force && select.dataset.ready === "1" && !live.length) return;
      const current = select.value || "all";
      const realMap = typeof realPoldaAreaMap === "function" ? realPoldaAreaMap() : {};
      const realKeys = Object.keys(realMap);
      const names = live.length
        ? live.map((row) => ({ value: row.key, label: row.name }))
        : (safeGeo
          ? safeGeo.features.map((feature) => feature.properties.name).sort((a, b) => a.localeCompare(b, "id")).map((name) => ({
            value: name,
            label: name === "Jakarta Raya" ? "Polda Metro Jaya" : "Polda " + name
          }))
          : (realKeys.length
            ? realKeys.map((key) => ({ value: key, label: displayPoldaName(key) }))
            : SAFE_POLDA.map((row) => ({
              value: row.provinces[0],
              label: row.name
            }))));
      if (!names.length) return;
      [...select.options].forEach((option) => {
        if (option.value !== "all") option.remove();
      });
      names.forEach((row) => {
        if ([...select.options].some((option) => option.value === row.value)) return;
        const option = document.createElement("option");
        option.value = row.value;
        option.textContent = String(row.label || "").replace(/^Polda\s+/i, "");
        select.appendChild(option);
      });
      if ([...select.options].some((option) => option.value === current)) select.value = current;
      if (names.length) select.dataset.ready = "1";
    }

    function stripPolresPrefix(name) {
      return String(name || "").replace(/^(Polrestabes|Polresta|Polres)\s+/i, "");
    }

    function fillMapPolres() {
      const polda = document.getElementById("mapPolda");
      const select = document.getElementById("mapPolres");
      if (!polda || !select) return;
      const value = polda.value;
      const level = roleLevel(session);
      const rawNames = value === "all" ? ["Semua"] : ["Semua"].concat(polresNamesFor(value));
      const names = [];
      const seen = new Set();
      rawNames.forEach((name) => {
        const key = String(name).toLowerCase();
        if (seen.has(key)) return;
        seen.add(key);
        names.push(name);
      });
      select.innerHTML = names.map((name) => `<option value="${name === "Semua" ? "all" : esc(name)}">${esc(stripPolresPrefix(name))}</option>`).join("");
      if (level === "kota" && session && session.kota) {
        const matched = typeof pickPolresCandidate === "function"
          ? pickPolresCandidate([...select.options].filter((o) => o.value !== "all"), (o) => o.value, session.kota)
          : [...select.options].find((o) => o.value === session.kota);
        if (matched) {
          select.value = matched.value;
        } else {
          select.insertAdjacentHTML("beforeend", `<option value="${esc(session.kota)}">${esc(stripPolresPrefix(session.kota))}</option>`);
          select.value = session.kota;
        }
        select.disabled = true;
        if (typeof paintMapFilterCombo === "function") paintMapFilterCombo(select);
        return;
      }
      select.value = "all";
      select.disabled = value === "all";
      if (typeof paintMapFilterCombo === "function") paintMapFilterCombo(select);
    }

    function fillMapFilters() {
      const select = document.getElementById("mapPolda");
      if (!select) return;
      loadSafeGeo();
      loadLiveWilayah();
      fillMapPoldaOptions();
      const level = roleLevel(session);
      const allOption = [...select.options].find((option) => option.value === "all");
      if (level === "nasional") {
        if (!allOption) {
          const option = document.createElement("option");
          option.value = "all";
          option.textContent = "Semua";
          select.insertBefore(option, select.firstChild);
        }
        select.disabled = false;
        select.value = "all";
        if (typeof paintMapFilterCombo === "function") paintMapFilterCombo(select);
        fillMapPolres();
        return;
      }
      if (session) {
        if (allOption) allOption.remove();
        const key = session.polda || poldaKey(session.provinsi) || "Jakarta Raya";
        const effectiveKey = [...select.options].some((option) => option.value === key)
          ? key
          : (typeof geoPoldaKey === "function" ? geoPoldaKey(key) : key);
        if ([...select.options].some((option) => option.value === effectiveKey)) select.value = effectiveKey;
        select.disabled = true;
        if (typeof paintMapFilterCombo === "function") paintMapFilterCombo(select);
        fillMapPolres();
      }
    }

    function fillSafePolres() {
      const poldaEl = document.getElementById("safePolda");
      const select = document.getElementById("safePolres");
      if (!poldaEl || !select) return;
      const polda = poldaEl.value;
      const level = roleLevel(session);
      const names = polda === "all" ? ["Semua"] : ["Semua"].concat(polresNamesFor(polda));
      select.innerHTML = names.map((name) => `<option value="${name === "Semua" ? "all" : esc(name)}">${esc(stripPolresPrefix(name))}</option>`).join("");
      if (level === "kota" && session && session.kota) {
        const matched = typeof pickPolresCandidate === "function"
          ? pickPolresCandidate([...select.options].filter((o) => o.value !== "all"), (o) => o.value, session.kota)
          : [...select.options].find((o) => o.value === session.kota);
        if (matched) {
          select.value = matched.value;
        } else {
          select.insertAdjacentHTML("beforeend", `<option value="${esc(session.kota)}">${esc(stripPolresPrefix(session.kota))}</option>`);
          select.value = session.kota;
        }
        select.disabled = true;
        return;
      }
      select.value = "all";
      select.disabled = polda === "all";
    }

    function applyDataScope() {
      const select = document.getElementById("safePolda");
      if (!select) return;
      ensurePoldaOptions();
      const level = roleLevel(session);
      const allOption = [...select.options].find((option) => option.value === "all");
      if (level === "nasional") {
        if (!allOption) {
          const option = document.createElement("option");
          option.value = "all";
          option.textContent = "Semua";
          select.insertBefore(option, select.firstChild);
        }
        select.disabled = false;
        select.value = "all";
        fillSafePolres();
      } else if (session) {
        if (allOption) allOption.remove();
        const key = session.polda || poldaKey(session.provinsi) || "Jakarta Raya";
        if ([...select.options].some((option) => option.value === key)) select.value = key;
        select.disabled = true;
        fillSafePolres();
      }
      fillMapFilters();
      applyMapScope();
    }

    function ensureSafeGoogle() {
      const host = document.getElementById("safeGoogle");
      if (!host) return;
      if (!window.google || !google.maps) {
        setTimeout(() => {
          if (safeMapMode === "gmaps") ensureSafeGoogle();
        }, 300);
        return;
      }
      if (!safeGoogle) {
        safeGoogle = new google.maps.Map(host, {
          center: { lat: -2.4, lng: 118 },
          zoom: 5,
          mapTypeControl: true,
          mapTypeControlOptions: { mapTypeIds: ["roadmap", "terrain", "satellite", "hybrid"] },
          streetViewControl: false,
          fullscreenControl: false,
          gestureHandling: "greedy"
        });
        safeGoogleData = new google.maps.Data({ map: safeGoogle });
        safeGoogleData.addListener("click", (event) => {
          const name = event.feature.getProperty("name");
          if (!name) return;
          if (document.getElementById("safePolda").disabled) return;
          document.getElementById("safePolda").value = name;
          fillSafePolres();
          renderSafeMap();
        });
        safeGoogleData.addListener("mouseover", (event) => {
          if (event.domEvent) placeSafeTip(event.domEvent, event.feature.getProperty("name"));
        });
        safeGoogleData.addListener("mouseout", () => placeSafeTip(null, ""));
        safeGoogle.addListener("idle", () => {
          if (safeMapMode !== "gmaps") return;
          const label = document.getElementById("safeZoomLabel");
          if (label) label.textContent = String(safeGoogle.getZoom());
        });
      }
      if (safeGeo && !safeGoogleReady) {
        safeGoogleData.addGeoJson(safeGeo);
        safeGoogle.fitBounds({ north: 6.2, south: -11.2, west: 94.8, east: 141.2 });
        safeGoogleReady = true;
      } else if (!safeGeo) {
        loadSafeGeo().then(() => {
          if (safeMapMode === "gmaps") ensureSafeGoogle();
        });
      }
      safeGoogleData.setStyle((feature) => {
        const name = feature.getProperty("name");
        const selected = document.getElementById("safePolda").value;
        const on = selected === name;
        const outside = roleLevel(session) !== "nasional" && selected !== "all" && !on;
        return {
          fillColor: outside ? "#d5dee6" : safeColor(safeScore(name)),
          fillOpacity: outside ? 0.25 : 0.55,
          strokeColor: on ? "#0b1f4a" : "#ffffff",
          strokeWeight: on ? 2.4 : 0.8,
          clickable: !outside
        };
      });
      google.maps.event.trigger(safeGoogle, "resize");
    }

    function renderSafeMap() {
      syncSafeFiltersFromMap();
      paintSafePanel();
      const svg = document.getElementById("safeMap");
      const wrap = document.getElementById("safeMapWrap");
      const host = document.getElementById("safeGoogle");
      if (!svg || (wrap && wrap.classList.contains("hidden-section"))) return;
      if (safeMapMode === "gmaps") {
        svg.classList.add("hidden");
        if (host) host.classList.remove("hidden");
        ensureSafeGoogle();
        paintSafePanel();
        return;
      }
      svg.classList.remove("hidden");
      if (host) host.classList.add("hidden");
      if (!safeGeo) {
        loadSafeGeo().then(() => {
          if (activeView === "viewKeselamatan") renderSafeMap();
        });
        paintSafePanel();
        return;
      }
      const width = Math.max(svg.clientWidth, 320);
      const height = Math.max(svg.clientHeight, 280);
      let minLng = 180;
      let maxLng = -180;
      let minLat = 90;
      let maxLat = -90;
      const visit = (lng, lat) => {
        minLng = Math.min(minLng, lng);
        maxLng = Math.max(maxLng, lng);
        minLat = Math.min(minLat, lat);
        maxLat = Math.max(maxLat, lat);
      };
      safeGeo.features.forEach((feature) => {
        const polygons = feature.geometry.type === "Polygon" ? [feature.geometry.coordinates] : feature.geometry.coordinates;
        polygons.forEach((rings) => rings.forEach((ring) => ring.forEach((point) => visit(point[0], point[1]))));
      });
      const padX = (maxLng - minLng) * 0.03;
      const padY = (maxLat - minLat) * 0.04;
      minLng -= padX;
      maxLng += padX;
      minLat -= padY;
      maxLat += padY;
      const inset = 16;
      const project = (lng, lat) => [
        inset + ((lng - minLng) / (maxLng - minLng)) * (width - inset * 2),
        inset + ((maxLat - lat) / (maxLat - minLat)) * (height - inset * 2)
      ];
      if (safeView.w !== width || safeView.h !== height) {
        safeView.x = 0;
        safeView.y = 0;
        safeView.k = 1;
      }
      safeView.w = width;
      safeView.h = height;
      const selected = document.getElementById("safePolda").value;
      const paths = safeGeo.features.map((feature) => {
        const name = feature.properties.name;
        const score = safeScore(name);
        const color = safeColor(score);
        const polygons = feature.geometry.type === "Polygon" ? [feature.geometry.coordinates] : feature.geometry.coordinates;
        let sumX = 0;
        let sumY = 0;
        let count = 0;
        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        const d = polygons.map((rings) => rings.map((ring) => ring.map((point, index) => {
          const [x, y] = project(point[0], point[1]);
          if (index === 0 || rings[0] === ring) {
            sumX += x;
            sumY += y;
            count += 1;
            minX = Math.min(minX, x);
            maxX = Math.max(maxX, x);
            minY = Math.min(minY, y);
            maxY = Math.max(maxY, y);
          }
          return (index === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1);
        }).join(" ") + " Z").join(" ")).join(" ");
        const on = selected !== "all" && selected === name;
        const outside = roleLevel(session) !== "nasional" && selected !== "all" && !on;
        const pale = outside || safeMapMode === "garis" || safeMapMode === "titik";
        const fill = pale ? "#e7eef2" : color;
        const stroke = on ? "#0b1f4a" : (safeMapMode === "garis" ? color : "#ffffff");
        const strokeWidth = on ? 2.6 : (safeMapMode === "garis" ? 2.2 : 0.8);
        const cx = count ? sumX / count : 0;
        const cy = count ? sumY / count : 0;
        const wide = maxX - minX > 46 && maxY - minY > 26;
        let extra = "";
        if (!outside && safeMapMode === "titik") {
          const radius = (3.5 + score * 11).toFixed(1);
          extra = `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${radius}" fill="${color}" stroke="#ffffff" stroke-width="1.2"/>`;
        } else if (!outside && safeMapMode === "angka" && wide) {
          extra = `<text x="${cx.toFixed(1)}" y="${(cy + 4).toFixed(1)}" text-anchor="middle" fill="#ffffff" stroke="#0b1f4a" stroke-width="3" paint-order="stroke" font-size="11" font-weight="700">${idDec(score, 2)}</text>`;
        }
        return `<g data-province="${esc(name)}" class="${outside ? "pointer-events-none" : "cursor-pointer"}" opacity="${outside ? "0.4" : "1"}"><path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"><title>${esc(name)}</title></path>${extra}</g>`;
      }).join("");
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      svg.innerHTML = `<g id="safeMapShapes">${paths}</g>`;
      applySafeView();
      paintSafePanel();
    }

    function applySafeView() {
      const shapes = document.getElementById("safeMapShapes");
      if (shapes) shapes.setAttribute("transform", `translate(${safeView.x.toFixed(2)} ${safeView.y.toFixed(2)}) scale(${safeView.k.toFixed(4)})`);
      const label = document.getElementById("safeZoomLabel");
      if (label) label.textContent = Math.round(safeView.k * 100) + "%";
    }

    function clampSafeView() {
      const minX = safeView.w * (1 - safeView.k);
      const minY = safeView.h * (1 - safeView.k);
      safeView.x = Math.min(0, Math.max(minX, safeView.x));
      safeView.y = Math.min(0, Math.max(minY, safeView.y));
    }

    function zoomSafeMap(factor, cx, cy) {
      if (safeMapMode === "gmaps") {
        if (!safeGoogle) return;
        const next = Math.min(18, Math.max(4, safeGoogle.getZoom() + (factor > 1 ? 1 : -1)));
        safeGoogle.setZoom(next);
        const label = document.getElementById("safeZoomLabel");
        if (label) label.textContent = String(next);
        return;
      }
      if (!safeView.w) return;
      const next = Math.min(8, Math.max(1, safeView.k * factor));
      const ratio = next / safeView.k;
      safeView.x = cx - (cx - safeView.x) * ratio;
      safeView.y = cy - (cy - safeView.y) * ratio;
      safeView.k = next;
      if (next === 1) {
        safeView.x = 0;
        safeView.y = 0;
      }
      clampSafeView();
      applySafeView();
    }

    function safeMapPoint(event) {
      const svg = document.getElementById("safeMap");
      const rect = svg.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * safeView.w,
        y: ((event.clientY - rect.top) / rect.height) * safeView.h
      };
    }

    function safeProvinceStat(name) {
      const row = SAFE_POLDA.find((item) => item.provinces.indexOf(name) !== -1);
      if (!row) return null;
      const scope = safeScope();
      const md = row.md * scope.yearFactor * scope.monthFactor;
      const laka = row.laka * scope.yearFactor * scope.monthFactor;
      return { polda: displayPoldaName(row.name), md, laka, cfr: laka ? (md / laka) * 100 : 0 };
    }

    function placeSafeTip(event, name) {
      const tip = document.getElementById("safeMapTip");
      const wrap = document.getElementById("safeMapWrap");
      if (!tip || !wrap) return;
      if (!name) {
        tip.classList.add("hidden");
        return;
      }
      const stat = safeProvinceStat(name);
      const label = name === "Jakarta Raya" ? "DKI Jakarta" : name;
      tip.innerHTML = stat
        ? `<p class="font-bold">${esc(label)}</p><p class="text-white/80">${esc(stat.polda)}</p><p class="mt-0.5">CFR ${esc(idDec(stat.cfr, 2))}%</p><p>MD ${esc(idNum(stat.md))} · Laka ${esc(idNum(stat.laka))}</p>`
        : `<p class="font-bold">${esc(label)}</p>`;
      tip.classList.remove("hidden");
      const bounds = wrap.getBoundingClientRect();
      let left = event.clientX - bounds.left + 14;
      let top = event.clientY - bounds.top + 14;
      if (left + tip.offsetWidth > bounds.width - 8) left = event.clientX - bounds.left - tip.offsetWidth - 12;
      if (top + tip.offsetHeight > bounds.height - 8) top = event.clientY - bounds.top - tip.offsetHeight - 12;
      tip.style.left = Math.max(8, left) + "px";
      tip.style.top = Math.max(8, top) + "px";
    }

    function loadSafeGeo() {
      if (safeGeo) return Promise.resolve(safeGeo);
      if (!loadSafeGeo.pending) {
        loadSafeGeo.pending = fetch("img/sample/indonesia-simplified.json")
          .then((response) => response.json())
          .then((data) => {
            safeGeo = data;
            fillSafePolda();
            return data;
          })
          .catch(() => {
            const svg = document.getElementById("safeMap");
            if (svg) svg.innerHTML = "<text x='24' y='36' fill='#64748b' font-size='14'>Peta provinsi belum bisa dimuat.</text>";
          });
      }
      return loadSafeGeo.pending;
    }

    document.getElementById("safeMapModeSelect").addEventListener("change", (event) => {
      safeMapMode = event.target.value;
      renderSafeMap();
    });
    document.querySelectorAll("[data-safe-tab]").forEach((button) => {
      button.addEventListener("click", () => {
        safeTab = button.dataset.safeTab;
        paintSafePanel();
      });
    });
    document.getElementById("safeFilters").addEventListener("change", (event) => {
      if (event.target.id === "safePolda") fillSafePolres();
      renderSafeMap();
    });
    ["safeTrend", "safeYearChart", "safeQuarterChart", "safeMonthChart"].forEach((id) => {
      bindSafeChartHost(document.getElementById(id));
    });
    document.getElementById("safeMap").addEventListener("click", (event) => {
      if (safeDragged) {
        safeDragged = false;
        return;
      }
      const path = event.target.closest("[data-province]");
      if (!path || document.getElementById("safePolda").disabled) return;
      document.getElementById("safePolda").value = path.dataset.province;
      fillSafePolres();
      renderSafeMap();
    });
    const safeMapWrap = document.getElementById("safeMapWrap");
    safeMapWrap.addEventListener("wheel", (event) => {
      if (safeMapMode === "gmaps" || !safeView.w) return;
      event.preventDefault();
      const point = safeMapPoint(event);
      zoomSafeMap(event.deltaY < 0 ? 1.15 : 1 / 1.15, point.x, point.y);
    }, { passive: false });
    safeMapWrap.addEventListener("dblclick", (event) => {
      if (safeMapMode === "gmaps" || !safeView.w) return;
      const point = safeMapPoint(event);
      zoomSafeMap(1.7, point.x, point.y);
    });
    let safePointer = null;
    safeMapWrap.addEventListener("pointerdown", (event) => {
      if (safeMapMode === "gmaps" || event.button !== 0 || !safeView.w) return;
      safePointer = { id: event.pointerId, x: event.clientX, y: event.clientY, ox: safeView.x, oy: safeView.y };
      safeDragged = false;
    });
    safeMapWrap.addEventListener("pointermove", (event) => {
      if (safePointer && safePointer.id === event.pointerId) {
        const dx = event.clientX - safePointer.x;
        const dy = event.clientY - safePointer.y;
        if (Math.hypot(dx, dy) > 4) {
          safeDragged = true;
          safeMapWrap.classList.add("is-panning");
          placeSafeTip(event, "");
        }
        if (safeDragged && safeView.k > 1) {
          const rect = document.getElementById("safeMap").getBoundingClientRect();
          safeView.x = safePointer.ox + dx * (safeView.w / rect.width);
          safeView.y = safePointer.oy + dy * (safeView.h / rect.height);
          clampSafeView();
          applySafeView();
        }
        return;
      }
      const path = event.target.closest ? event.target.closest("[data-province]") : null;
      placeSafeTip(event, path ? path.dataset.province : "");
    });
    document.addEventListener("pointerup", (event) => {
      if (!safePointer || safePointer.id !== event.pointerId) return;
      safePointer = null;
      safeMapWrap.classList.remove("is-panning");
    });
    safeMapWrap.addEventListener("pointerleave", () => placeSafeTip(null, ""));
    document.getElementById("safeZoomIn").addEventListener("click", () => zoomSafeMap(1.25, safeView.w / 2, safeView.h / 2));
    document.getElementById("safeZoomOut").addEventListener("click", () => zoomSafeMap(1 / 1.25, safeView.w / 2, safeView.h / 2));
    document.getElementById("safeZoomReset").addEventListener("click", () => {
      if (safeMapMode === "gmaps" && safeGoogle) {
        safeGoogle.fitBounds({ north: 6.2, south: -11.2, west: 94.8, east: 141.2 });
        return;
      }
      safeView.x = 0;
      safeView.y = 0;
      safeView.k = 1;
      applySafeView();
    });
    function setSafeTableFull(on) {
      const card = document.getElementById("safeTableCard");
      const button = document.getElementById("safeTableFull");
      const scrim = document.getElementById("safeTableScrim");
      if (!card || !button) return;
      card.classList.toggle("is-table-full", on);
      if (scrim) scrim.classList.toggle("hidden-section", !on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
      button.setAttribute("aria-label", on ? "Kembalikan ukuran tabel" : "Perbesar tabel");
      button.setAttribute("title", on ? "Kembalikan ukuran tabel" : "Perbesar tabel");
      const icon = button.querySelector("i");
      if (icon) icon.className = on ? "fa-solid fa-compress text-sm" : "fa-solid fa-expand text-sm";
    }

    function setSafeFull(on) {
      const view = document.getElementById("viewKeselamatan");
      view.classList.toggle("is-full", on);
      document.getElementById("safeFull").setAttribute("aria-pressed", on ? "true" : "false");
      document.querySelector("#safeFull span").textContent = on ? "Keluar" : "Layar penuh";
      document.querySelector("#safeFull i").className = on ? "fa-solid fa-compress" : "fa-solid fa-expand";
      requestAnimationFrame(() => {
        renderSafeMap();
        if (safeGoogle && window.google) google.maps.event.trigger(safeGoogle, "resize");
      });
    }
    document.getElementById("safeFull").addEventListener("click", () => {
      setSafeFull(!document.getElementById("viewKeselamatan").classList.contains("is-full"));
    });
    document.getElementById("safeTableFull").addEventListener("click", () => {
      setSafeTableFull(!document.getElementById("safeTableCard").classList.contains("is-table-full"));
    });
    document.getElementById("safeTableScrim").addEventListener("click", () => setSafeTableFull(false));
    document.getElementById("safePdf").addEventListener("click", () => window.print());
    function loadHtml2Canvas() {
      if (window.html2canvas) return Promise.resolve(window.html2canvas);
      return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js";
        script.onload = () => resolve(window.html2canvas);
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }

    function saveJpeg(canvas, name) {
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/jpeg", 0.9);
      link.download = name;
      link.click();
    }

    function paintCaptureMap(root) {
      const svg = root.querySelector('svg[aria-label="Peta fatalitas provinsi Indonesia"]');
      if (!svg || svg.classList.contains("hidden")) return Promise.resolve();
      const wrap = svg.parentElement;
      let width = Math.round(wrap.clientWidth);
      const height = Math.round(wrap.clientHeight);
      if (width < 20 || height < 20) return Promise.resolve();
      const column = wrap.parentElement;
      const row = column && column.parentElement;
      if (row && column) {
        const aside = row.querySelector("aside");
        const asideWidth = aside ? Math.round(aside.getBoundingClientRect().width) : 0;
        const rowWidth = Math.round(row.clientWidth);
        const colWidth = Math.max(width, rowWidth - asideWidth);
        row.style.width = "100%";
        column.style.flex = "none";
        column.style.width = colWidth + "px";
        column.style.minWidth = colWidth + "px";
        wrap.style.width = colWidth + "px";
        wrap.style.height = height + "px";
        width = colWidth;
      }
      svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      svg.setAttribute("width", String(width));
      svg.setAttribute("height", String(height));
      svg.setAttribute("preserveAspectRatio", "none");
      const xml = new XMLSerializer().serializeToString(svg);
      const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
      return new Promise((resolve) => {
        const source = new Image();
        source.onload = () => {
          const canvas = document.createElement("canvas");
          const sharp = 2;
          canvas.width = width * sharp;
          canvas.height = height * sharp;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#e7eef2";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);
          const shot = new Image();
          shot.alt = "";
          shot.width = width;
          shot.height = height;
          shot.style.position = "absolute";
          shot.style.left = "0";
          shot.style.top = "0";
          shot.style.width = width + "px";
          shot.style.height = height + "px";
          shot.style.objectFit = "fill";
          shot.onload = () => resolve();
          shot.onerror = () => resolve();
          shot.src = canvas.toDataURL("image/png");
          svg.replaceWith(shot);
        };
        source.onerror = () => {
          URL.revokeObjectURL(url);
          resolve();
        };
        source.src = url;
      });
    }

    function captureSafePage() {
      const view = document.getElementById("viewKeselamatan");
      const button = document.getElementById("safeJpg");
      const icon = button.querySelector("i");
      const iconClass = icon.className;
      const width = view.clientWidth;
      const toolbar = document.getElementById("safeToolbar");
      const toolbarHeight = toolbar ? Math.round(toolbar.getBoundingClientRect().height) : 0;
      const stageHeight = Math.max(280, Math.round(document.getElementById("safeStage").getBoundingClientRect().height) - toolbarHeight);
      const clone = view.cloneNode(true);
      clone.id = "safeCaptureSheet";
      clone.classList.remove("is-full", "hidden-section");
      const cloneTable = clone.querySelector("#safeTableCard");
      if (cloneTable) cloneTable.classList.remove("is-table-full");
      const cloneScrim = clone.querySelector("#safeTableScrim");
      if (cloneScrim) cloneScrim.remove();
      const cloneToolbar = clone.querySelector("#safeToolbar");
      if (cloneToolbar) cloneToolbar.remove();
      clone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
      const cloneStage = clone.querySelector('[class*="min-h-[28rem]"]');
      if (cloneStage) {
        cloneStage.style.height = stageHeight + "px";
        cloneStage.style.minHeight = stageHeight + "px";
        cloneStage.style.flex = "none";
      }
      clone.querySelectorAll(".sticky").forEach((el) => { el.style.position = "relative"; });
      clone.style.position = "absolute";
      clone.style.left = "-10000px";
      clone.style.top = "0";
      clone.style.right = "auto";
      clone.style.bottom = "auto";
      clone.style.width = width + "px";
      clone.style.height = "auto";
      clone.style.maxHeight = "none";
      clone.style.overflow = "visible";
      clone.style.background = "#ffffff";
      const full = view.classList.contains("is-full");
      let sheet = clone;
      if (!full) {
        const dash = document.getElementById("operatorDashboard");
        const header = dash.querySelector(":scope > header");
        const sidebar = document.getElementById("sidebar");
        const sideW = Math.max(280, Math.round(sidebar.getBoundingClientRect().width));
        const shell = document.createElement("div");
        shell.id = "safeCaptureShell";
        shell.style.position = "absolute";
        shell.style.left = "-10000px";
        shell.style.top = "0";
        shell.style.width = (sideW + width) + "px";
        shell.style.display = "flex";
        shell.style.flexDirection = "column";
        shell.style.background = "#f4f7fb";
        const headerClone = header.cloneNode(true);
        headerClone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
        headerClone.style.position = "relative";
        headerClone.style.flex = "none";
        headerClone.style.zIndex = "auto";
        const row = document.createElement("div");
        row.style.display = "flex";
        row.style.alignItems = "stretch";
        row.style.background = "#f4f7fb";
        const sideClone = sidebar.cloneNode(true);
        sideClone.style.position = "relative";
        sideClone.style.inset = "auto";
        sideClone.style.transform = "none";
        sideClone.style.width = sideW + "px";
        sideClone.style.maxHeight = "none";
        sideClone.style.flex = "0 0 " + sideW + "px";
        sideClone.style.overflow = "visible";
        sideClone.style.zIndex = "auto";
        const sideNav = sideClone.querySelector("nav");
        if (sideNav) {
          sideNav.style.overflow = "visible";
          sideNav.style.flex = "none";
        }
        clone.style.position = "relative";
        clone.style.left = "auto";
        clone.style.top = "auto";
        clone.style.flex = "none";
        row.appendChild(sideClone);
        row.appendChild(clone);
        shell.appendChild(headerClone);
        shell.appendChild(row);
        sheet = shell;
      }
      document.body.appendChild(sheet);
      button.disabled = true;
      icon.className = "fa-solid fa-spinner fa-spin text-lg";
      const restore = () => {
        sheet.remove();
        icon.className = iconClass;
        button.disabled = false;
      };
      return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        .then(() => paintCaptureMap(sheet))
        .then(() => loadHtml2Canvas())
        .then((shoot) => {
          const sheetWidth = sheet.scrollWidth;
          const sheetHeight = sheet.scrollHeight;
          let scale = 2;
          if (sheetWidth * scale > 3600 || sheetHeight * scale > 9000) scale = 1;
          return shoot(sheet, { backgroundColor: "#ffffff", scale, useCORS: true, logging: false });
        })
        .then((canvas) => saveJpeg(canvas, "kinerja-keselamatan.jpg"))
        .catch(() => {})
        .finally(restore);
    }

    document.getElementById("safeJpg").addEventListener("click", () => captureSafePage());

    document.querySelectorAll("[data-pill], [data-side]").forEach((button) => {
      button.addEventListener("click", () => {
        switchOperatorView(button.dataset.pill || button.dataset.side);
      });
    });
    document.querySelectorAll("[data-toggle]").forEach((button) => {
      button.addEventListener("click", () => toggleMenu(button.dataset.toggle));
    });
    document.querySelectorAll("[data-leaf]").forEach((button) => {
      button.addEventListener("click", () => openLeaf(button.dataset.leaf, button.hasAttribute("data-crud") ? "crud" : "show"));
    });
    document.getElementById("surveyFaktor").addEventListener("change", fillSurveyCause);
    document.getElementById("surveyCause").addEventListener("change", () => {
      const otherWrap = document.getElementById("surveyOtherWrap");
      const other = document.getElementById("surveyOther");
      const show = document.getElementById("surveyCause").value === "Lainnya";
      otherWrap.classList.toggle("hidden", !show);
      other.required = show;
      if (!show) other.value = "";
      if (show) other.focus();
    });
    document.getElementById("surveyPhoto").addEventListener("change", () => {
      const input = document.getElementById("surveyPhoto");
      const note = document.getElementById("surveyFiles");
      const keptCount = Array.isArray(typeof surveyKeepUrls !== "undefined" ? surveyKeepUrls : null) ? surveyKeepUrls.length : 0;
      note.classList.remove("hidden");
      if (keptCount + input.files.length > 3) {
        note.className = "mt-3 text-sm text-red-600";
        note.textContent = "Maksimal 3 foto dokumentasi. Pilihan baru dibatalkan.";
        input.value = "";
        paintSurveyPhotoPreview(null, keptCount ? surveyKeepUrls.map((u) => ({ url: u })) : null);
        refreshSurveyFormPaint();
        return;
      }
      paintSurveyPhotoPreview(input.files, keptCount ? surveyKeepUrls.map((u) => ({ url: u })) : null);
      note.className = "mt-3 text-sm text-emerald-700";
      note.textContent = input.files.length ? input.files.length + " foto baru dipilih." : "";
      if (!input.files.length) note.classList.add("hidden");
      refreshSurveyFormPaint();
    });
    document.getElementById("surveyGps").addEventListener("click", () => {
      const note = document.getElementById("surveyGpsMsg");
      if (!navigator.geolocation) {
        note.textContent = "Perangkat ini tidak bisa mengambil koordinat.";
        return;
      }
      note.textContent = "Mencari koordinat...";
      navigator.geolocation.getCurrentPosition((position) => {
        fillSurveyFromGps(position.coords.latitude, position.coords.longitude);
      }, () => {
        note.textContent = "Lokasi tidak bisa diambil. Izinkan akses lokasi, lalu coba lagi.";
      });
    });
    document.getElementById("surveyForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      const editId = (document.getElementById("surveyEditId")?.value || "").trim();
      const photos = document.getElementById("surveyPhoto");
      const note = document.getElementById("surveyFiles");
      const kept = Array.isArray(typeof surveyKeepUrls !== "undefined" ? surveyKeepUrls : null) ? surveyKeepUrls : [];
      const newCount = photos && photos.files ? photos.files.length : 0;
      const totalSelected = (editId ? kept.length : 0) + newCount;
      if (totalSelected < 1 || totalSelected > 3) {
        note.className = "mt-3 text-sm text-red-600";
        note.classList.remove("hidden");
        note.textContent = "Lampirkan 1 sampai 3 foto.";
        return;
      }
      if (!document.getElementById("surveyGiat").value || !document.getElementById("surveyGiatDate").value) {
        note.className = "mt-3 text-sm text-red-600";
        note.classList.remove("hidden");
        note.textContent = "Pilih jenis giat dan tanggal kegiatan.";
        return;
      }
      const cause = document.getElementById("surveyCause").value;
      const other = document.getElementById("surveyOther").value.trim();
      let saved;
      setSurveyFormBusy(true, newCount ? "Menyiapkan foto..." : "Menyimpan perubahan...");
      try {
        const encoded = newCount ? await Promise.all([...photos.files].map(readPhoto)) : [];
        setSurveyFormBusy(true, editId ? "Menyimpan perubahan laporan..." : "Menyimpan laporan...");
        const bodyObj = {
          officer: session ? session.name : "",
          userId: session ? session.id : "",
          polda: document.getElementById("surveyPolda").value,
          polres: document.getElementById("surveyPolres").value,
          poldaKey: session ? (session.polda || poldaKey(session.provinsi) || "") : "",
          kota: session && session.kota ? session.kota : "",
          giat: document.getElementById("surveyGiat").value,
          kegiatanDate: document.getElementById("surveyGiatDate").value,
          tingkat: document.getElementById("surveyTingkat").value,
          rawan: document.getElementById("surveyRawan").value,
          faktor: document.getElementById("surveyFaktor").value,
          penyebab: cause === "Lainnya" ? other : cause,
          road: document.getElementById("surveyRoad").value.trim(),
          coord: document.getElementById("surveyCoord").value.trim(),
          detail: document.getElementById("surveyDetail").value.trim(),
          photos: encoded
        };
        if (editId) bodyObj.keepUrls = kept;
        const response = await fetch(editId ? ("/api/reports/" + encodeURIComponent(editId)) : "/api/reports", {
          method: editId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bodyObj)
        });
        const respJson = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(respJson.error || "save");
        saved = respJson;
      } catch (error) {
        setSurveyFormBusy(false);
        note.className = "mt-3 text-sm text-red-600";
        note.classList.remove("hidden");
        note.textContent = (error && error.message && error.message !== "save") ? error.message : "Laporan belum tersimpan. Coba lagi.";
        return;
      }
      if (editId) {
        surveyReports = surveyReports.map((item) => Number(item.id) === Number(saved.id) ? saved : item);
      } else {
        surveyReports.unshift(saved);
      }
      closeSurveyForm(true);
      resetSurveyForm();
      const done = document.getElementById("surveyDone");
      done.textContent = editId ? "Perubahan data gangguan tersimpan." : "Laporan masuk ke tabel.";
      done.classList.remove("hidden");
      note.classList.add("hidden");
      paintSurvey();
      if (typeof paintOperatorReportMarkers === "function") paintOperatorReportMarkers();
      if (typeof refreshGangguanMapConsumers === "function") refreshGangguanMapConsumers();
    });
    document.getElementById("surveyRows").addEventListener("click", (event) => {
      const photo = event.target.closest("[data-survey-photo]");
      if (photo) {
        openSurveyPhoto(photo.dataset.surveyPhoto, photo.dataset.surveyPhotoName || "");
        return;
      }
      const open = event.target.closest("[data-survey-open]");
      const edit = event.target.closest("[data-survey-edit]");
      const del = event.target.closest("[data-survey-del]");
      if (open) {
        const id = Number(open.dataset.surveyOpen);
        if (typeof openSurveyDetail === "function") openSurveyDetail(id);
      }
      if (edit) {
        const id = Number(edit.dataset.surveyEdit);
        const row = surveyReports.find((item) => Number(item.id) === id);
        if (row && typeof openSurveyForm === "function") openSurveyForm(row);
      }
      if (del) {
        const id = Number(del.dataset.surveyDel);
        const row = surveyReports.find((item) => item.id === id);
        if (session && isOperatorRole(session) && row && row.userId && row.userId !== session.id) return;
        fetch("/api/reports/" + id, { method: "DELETE" }).then((response) => {
          if (!response.ok) return;
          surveyReports = surveyReports.filter((item) => item.id !== id);
          surveyOpen.delete(id);
          renderSurveyTable();
          if (typeof paintOperatorReportMarkers === "function") paintOperatorReportMarkers();
          if (typeof refreshGangguanMapConsumers === "function") refreshGangguanMapConsumers();
        });
      }
    });
    document.getElementById("primerAdd").addEventListener("click", () => showLeafForm(-1));
    document.getElementById("primerCancel").addEventListener("click", hideLeafForm);
    document.getElementById("primerForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const item = LEAVES[leafKey];
      if (!item) return;
      const next = item.columns.map((_, field) => document.querySelector(`#primerFields [data-field="${field}"]`).value.trim());
      const rows = leafRows(leafKey);
      if (leafEdit >= 0) rows[leafEdit] = next;
      else rows.unshift(next);
      hideLeafForm();
      renderLeaf();
    });
    document.getElementById("primerTable").addEventListener("click", (event) => {
      const edit = event.target.closest("[data-row-edit]");
      const del = event.target.closest("[data-row-del]");
      if (edit) showLeafForm(Number(edit.dataset.rowEdit));
      if (del) {
        leafRows(leafKey).splice(Number(del.dataset.rowDel), 1);
        hideLeafForm();
        renderLeaf();
      }
    });

    document.getElementById("toggleSidebar").addEventListener("click", toggleSidebar);
    document.getElementById("closeSidebar").addEventListener("click", closeSidebar);
    document.getElementById("sidebarBackdrop").addEventListener("click", closeSidebar);
