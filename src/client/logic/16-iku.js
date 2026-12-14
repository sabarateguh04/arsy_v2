    /* ===================== IKU DITKAMSEL (SM-CONNECT LIVE API + DUMMY INTERAKSI) ===================== */
    const IKU_DUMMY_BY_YEAR = {
      2026: {
        rsi: { val: 3.70, valText: "3,70", delta: "+5,7% dari 2025", target: "3,55–4,00", pct: 0.78 },
        edu: { val: 78.40, valText: "78,40%", delta: "+6,2% dari 2025", target: "≥ 79%", pct: 0.784 },
        fb: { val: 72.41, valText: "72,41%", delta: "+10,7% dari 2025", target: "≥ 70%", pct: 0.7241, countText: "12.458" },
        trends: {
          labels: ["2021", "2022", "2023", "2024", "2025", "2026"],
          rsi: [3.27, 3.31, 3.38, 3.45, 3.50, 3.70],
          edu: [63.8, 66.2, 70.3, 73.5, 73.8, 78.40],
          fb: [33.3, 45.2, 52.8, 60.4, 65.4, 72.41]
        },
        rankings: {
          rsi: [],
          edu: [],
          fb: [
            { polda: "POLDA METRO JAYA", val: 12458, text: "12.458", max: 13500 },
            { polda: "POLDA JAWA BARAT", val: 9762, text: "9.762", max: 13500 },
            { polda: "POLDA JAWA TIMUR", val: 8941, text: "8.941", max: 13500 },
            { polda: "POLDA BALI", val: 6874, text: "6.874", max: 13500 },
            { polda: "POLDA DIY", val: 6221, text: "6.221", max: 13500 }
          ]
        }
      },
      2025: {
        rsi: { val: 3.50, valText: "3,50", delta: "+1,4% dari 2024", target: "3,45–3,85", pct: 0.70 },
        edu: { val: 73.80, valText: "73,80%", delta: "+0,4% dari 2024", target: "≥ 75%", pct: 0.738 },
        fb: { val: 65.40, valText: "65,40%", delta: "+8,3% dari 2024", target: "≥ 65%", pct: 0.654, countText: "10.820" },
        trends: {
          labels: ["2020", "2021", "2022", "2023", "2024", "2025"],
          rsi: [3.18, 3.27, 3.31, 3.38, 3.45, 3.50],
          edu: [58.4, 63.8, 66.2, 70.3, 73.5, 73.8],
          fb: [28.1, 33.3, 45.2, 52.8, 60.4, 65.4]
        },
        rankings: {
          rsi: [],
          edu: [],
          fb: [
            { polda: "POLDA METRO JAYA", val: 10820, text: "10.820", max: 13500 },
            { polda: "POLDA JAWA BARAT", val: 8610, text: "8.610", max: 13500 },
            { polda: "POLDA JAWA TIMUR", val: 7920, text: "7.920", max: 13500 },
            { polda: "POLDA BALI", val: 6150, text: "6.150", max: 13500 },
            { polda: "POLDA DIY", val: 5640, text: "5.640", max: 13500 }
          ]
        }
      },
      2024: {
        rsi: { val: 3.45, valText: "3,45", delta: "+2,1% dari 2023", target: "3,40–3,75", pct: 0.66 },
        edu: { val: 73.50, valText: "73,50%", delta: "+4,6% dari 2023", target: "≥ 72%", pct: 0.735 },
        fb: { val: 60.40, valText: "60,40%", delta: "+14,4% dari 2023", target: "≥ 60%", pct: 0.604, countText: "9.410" },
        trends: {
          labels: ["2019", "2020", "2021", "2022", "2023", "2024"],
          rsi: [3.10, 3.18, 3.27, 3.31, 3.38, 3.45],
          edu: [54.0, 58.4, 63.8, 66.2, 70.3, 73.5],
          fb: [24.5, 28.1, 33.3, 45.2, 52.8, 60.4]
        },
        rankings: {
          rsi: [],
          edu: [],
          fb: [
            { polda: "POLDA METRO JAYA", val: 9410, text: "9.410", max: 13500 },
            { polda: "POLDA JAWA BARAT", val: 7680, text: "7.680", max: 13500 },
            { polda: "POLDA JAWA TIMUR", val: 6950, text: "6.950", max: 13500 },
            { polda: "POLDA BALI", val: 5490, text: "5.490", max: 13500 },
            { polda: "POLDA DIY", val: 4980, text: "4.980", max: 13500 }
          ]
        }
      }
    };

    const ikuCharts = { rsi: null, edu: null, fb: null };
    const ikuClientCache = new Map();
    let ikuMapSeq = 0;
    let ikuPageSeq = 0;

    function ikuDatasetFor(year) {
      return IKU_DUMMY_BY_YEAR[Number(year)] || IKU_DUMMY_BY_YEAR[2026];
    }

    function fmtDecimalId(val, digits = 2) {
      return Number(val || 0).toFixed(digits).replace(".", ",");
    }

    function fmtIntId(val) {
      return Math.round(Number(val || 0)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    async function fetchIkuFromApi(year, month, polda) {
      const y = Number(year) || 2026;
      const m = month && month !== "all" ? String(month) : "all";
      const p = polda && polda !== "all" ? String(polda) : "all";
      const key = `${y}|${m}|${p.toLowerCase()}`;
      if (ikuClientCache.has(key)) return ikuClientCache.get(key);

      const qs = new URLSearchParams({ tahun: String(y), bulan: m, polda: p });
      const res = await fetch("/api/iku?" + qs.toString(), { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (data && data.ok) {
        ikuClientCache.set(key, data);
      }
      return data;
    }

    function ikuValueLabelPlugin(formatter, color) {
      return {
        id: "ikuValLabel",
        afterDatasetsDraw(chart) {
          const { ctx } = chart;
          const meta = chart.getDatasetMeta(0);
          if (!meta || !meta.data) return;
          ctx.save();
          ctx.font = "700 10.5px 'Plus Jakarta Sans', system-ui, sans-serif";
          ctx.fillStyle = color || "#1e293b";
          ctx.textAlign = "center";
          ctx.textBaseline = "bottom";
          const data = chart.data.datasets[0].data || [];
          meta.data.forEach((el, idx) => {
            const val = data[idx];
            if (val === undefined || val === null) return;
            ctx.fillText(formatter(val), el.x, el.y - 6);
          });
          ctx.restore();
        }
      };
    }

    function setDeltaHtml(id, deltaText, deltaPct) {
      const el = document.getElementById(id);
      if (!el) return;
      const isDown = Number(deltaPct) < 0;
      const icon = isDown ? "fa-caret-down" : "fa-caret-up";
      el.innerHTML = "<i class=\"fa-solid " + icon + "\"></i> " + esc(deltaText || "0,0%");
    }

    async function paintIkuMapCard() {
      const seq = ++ikuMapSeq;
      const year = Number((document.getElementById("mapYear") || {}).value || 2026);
      const month = (document.getElementById("mapMonth") || {}).value || "all";
      const polda = (document.getElementById("mapPolda") || {}).value || "all";
      const d = ikuDatasetFor(year);
      const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

      // Point 3 (Rasio Interaksi Masyarakat) tetap menggunakan data dummy sesuai arahan
      let adj = 0;
      if (polda && polda !== "all") {
        let h = 0;
        for (let i = 0; i < polda.length; i += 1) h = (h * 31 + polda.charCodeAt(i)) % 997;
        adj = ((h % 19) - 9) / 100;
      }
      const fbNum = Math.max(45, Math.min(96, d.fb.val + adj * 26));
      const fbText = fmtDecimalId(fbNum, 2) + "%";
      setEl("mapIkuFbVal", fbText);
      setEl("mapIkuFbDelta", d.fb.delta);
      setEl("mapIkuTargetFb", fbText);

      const monthNames = ["", "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
      const periodSuffix = month !== "all" ? (" (" + (monthNames[Number(month)] || month) + ")") : "";
      setEl("mapIkuTargetYear", "Target IKU (KAMSEL) " + year + periodSuffix);

      try {
        const live = await fetchIkuFromApi(year, month, polda);
        if (seq !== ikuMapSeq) return;

        const rsiSum = live && live.rsi && live.rsi.summary;
        if (rsiSum) {
          const rsiText = fmtDecimalId(rsiSum.rsi, 2);
          setEl("mapIkuRsiVal", rsiText);
          setEl("mapIkuRsiDelta", rsiSum.delta_text || d.rsi.delta);
          setEl("mapIkuTargetRsi", fmtDecimalId(rsiSum.target_val || d.rsi.val, 2));
        }

        const pubSum = live && live.publikasi && live.publikasi.summary;
        if (pubSum) {
          const eduText = fmtDecimalId(pubSum.persentase, 2) + "%";
          setEl("mapIkuEduVal", eduText);
          setEl("mapIkuEduDelta", pubSum.delta_text || d.edu.delta);
          setEl("mapIkuTargetEdu", fmtDecimalId(pubSum.target_pct || d.edu.val, 0) + "%");
        }
      } catch (_err) {
        if (seq !== ikuMapSeq) return;
        setEl("mapIkuRsiVal", d.rsi.valText);
        setEl("mapIkuRsiDelta", d.rsi.delta);
        setEl("mapIkuEduVal", d.edu.valText);
        setEl("mapIkuEduDelta", d.edu.delta);
        setEl("mapIkuTargetRsi", d.rsi.valText);
        setEl("mapIkuTargetEdu", d.edu.valText);
      }
    }

    function renderIkuRankingList(containerId, rows) {
      const host = document.getElementById(containerId);
      if (!host) return;
      if (!rows || !rows.length) {
        host.innerHTML = "<div class=\"iku-rank-row\"><span class=\"iku-rank-polda\">Belum ada data pada periode ini.</span></div>";
        return;
      }
      host.innerHTML = rows.map((row, i) => {
        const pct = Math.max(18, Math.min(100, Math.round((row.val / (row.max || 1)) * 100)));
        return "<div class=\"iku-rank-row\">"
          + "<span class=\"iku-rank-num\">" + (i + 1) + "</span>"
          + "<span class=\"iku-rank-polda\">" + esc(row.polda) + "</span>"
          + "<span class=\"iku-rank-val\">" + esc(row.text) + "</span>"
          + "<div class=\"iku-rank-bar-track\"><div class=\"iku-rank-bar-fill\" style=\"width:" + pct + "%\"></div></div>"
          + "</div>";
      }).join("");
    }

    async function paintIkuPage() {
      const seq = ++ikuPageSeq;
      const selYear = document.getElementById("ikuYearSelect");
      const selMonth = document.getElementById("ikuMonthSelect");
      const year = Number((selYear && selYear.value) || 2026);
      const month = (selMonth && selMonth.value) || "all";
      const d = ikuDatasetFor(year);
      const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

      // Point 3 (Feedback / Interaksi Masyarakat) tetap memakai data dummy
      setEl("ikuHeroFbVal", d.fb.valText);
      setEl("ikuHeroFbTarget", d.fb.target);
      setEl("ikuTrendFbBadge", d.fb.countText);
      setDeltaHtml("ikuHeroFbDelta", d.fb.delta, 1);
      const fbArc = document.getElementById("ikuFbRingArc");
      if (fbArc) fbArc.setAttribute("stroke-dashoffset", String(Math.round(289 * (1 - d.fb.pct))));
      renderIkuRankingList("ikuRankFb", d.rankings.fb);

      let rsiData = null;
      let pubData = null;
      try {
        const live = await fetchIkuFromApi(year, month, "all");
        if (seq !== ikuPageSeq) return;
        rsiData = live && live.rsi;
        pubData = live && live.publikasi;
      } catch (_err) {
        if (seq !== ikuPageSeq) return;
      }

      // Card 1: RSI (live SM-Connect)
      const rsiSum = rsiData && rsiData.summary;
      const rsiVal = rsiSum ? Number(rsiSum.rsi) : d.rsi.val;
      const rsiValText = fmtDecimalId(rsiVal, 2);
      const rsiPct = rsiSum ? Number(rsiSum.pct_gauge) : d.rsi.pct;
      setEl("ikuHeroRsiVal", rsiValText);
      setEl("ikuHeroRsiTarget", (rsiSum && rsiSum.target_range) || d.rsi.target);
      setEl("ikuTrendRsiBadge", rsiValText);
      setDeltaHtml("ikuHeroRsiDelta", (rsiSum && rsiSum.delta_text) || d.rsi.delta, rsiSum ? rsiSum.delta_pct : 1);
      const needle = document.getElementById("ikuGaugeNeedle");
      if (needle) {
        const deg = Math.round(-78 + Math.max(0, Math.min(1, rsiPct)) * 156);
        needle.setAttribute("transform", "rotate(" + deg + " 90 92)");
      }
      const rsiRankRows = (rsiData && Array.isArray(rsiData.ranking) && rsiData.ranking.length)
        ? rsiData.ranking.map((r) => ({ polda: r.polda, val: Number(r.rsi), text: fmtDecimalId(r.rsi, 2), max: 5.0 }))
        : d.rankings.rsi;
      renderIkuRankingList("ikuRankRsi", rsiRankRows);

      // Card 2: Edukasi Budaya Keselamatan / Publikasi Media (live SM-Connect 5 Smart City DB)
      const pubSum = pubData && pubData.summary;
      const eduVal = pubSum ? Number(pubSum.persentase) : d.edu.val;
      const eduValText = fmtDecimalId(eduVal, 2) + "%";
      const eduPct = Math.max(0, Math.min(1, eduVal / 100));
      setEl("ikuHeroEduVal", eduValText);
      setEl("ikuHeroEduTarget", (pubSum && pubSum.target_label ? pubSum.target_label.replace(">=", "≥") : d.edu.target));
      setEl("ikuTrendEduBadge", eduValText);
      setDeltaHtml("ikuHeroEduDelta", (pubSum && pubSum.delta_text) || d.edu.delta, pubSum ? pubSum.delta_pct : 1);
      const eduArc = document.getElementById("ikuEduRingArc");
      if (eduArc) eduArc.setAttribute("stroke-dashoffset", String(Math.round(289 * (1 - eduPct))));

      const pubRankRaw = (pubData && Array.isArray(pubData.ranking)) ? pubData.ranking : [];
      const maxPub = pubRankRaw.reduce((mx, r) => Math.max(mx, Number(r.total_publikasi || 0)), 1);
      const eduRankRows = pubRankRaw.map((r) => ({
        polda: r.polda,
        val: Number(r.total_publikasi || 0),
        text: fmtIntId(r.total_publikasi || 0),
        max: Math.max(10, Math.ceil(maxPub * 1.1))
      }));
      renderIkuRankingList("ikuRankEdu", eduRankRows);

      if (typeof window.Chart !== "function") return;
      const baseOptions = (minY, maxY, stepSize, tickFmt) => ({
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 22, right: 12, left: 4, bottom: 2 } },
        plugins: { legend: { display: false }, tooltip: { enabled: true } },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#475569", font: { size: 10.5, weight: "700" } }
          },
          y: {
            min: minY,
            max: maxY,
            grid: { color: "rgba(148,163,184,0.22)" },
            ticks: {
              stepSize,
              color: "#64748b",
              font: { size: 10, weight: "600" },
              callback: tickFmt
            }
          }
        }
      });

      // Chart 1: RSI Line (live)
      const rsiTrendLabels = (rsiData && rsiData.trend && rsiData.trend.labels) || d.trends.labels;
      const rsiTrendVals = (rsiData && rsiData.trend && rsiData.trend.values) || d.trends.rsi;
      const validRsi = rsiTrendVals.filter((v) => Number(v) > 0);
      const rsiMinY = validRsi.length ? Math.max(1.0, Math.floor((Math.min(...validRsi) - 0.3) * 2) / 2) : 2.5;
      const rsiMaxY = validRsi.length ? Math.min(5.0, Math.ceil((Math.max(...validRsi) + 0.3) * 2) / 2) : 4.5;
      const cRsi = document.getElementById("ikuChartRsi");
      if (cRsi) {
        if (ikuCharts.rsi) ikuCharts.rsi.destroy();
        ikuCharts.rsi = new window.Chart(cRsi, {
          type: "line",
          data: {
            labels: rsiTrendLabels,
            datasets: [{
              data: rsiTrendVals,
              borderColor: "#1d70f0",
              backgroundColor: "rgba(29,112,240,0.14)",
              fill: true,
              borderWidth: 3,
              pointRadius: 5,
              pointBackgroundColor: "#ffffff",
              pointBorderColor: "#1d70f0",
              pointBorderWidth: 2.5,
              tension: 0.25
            }]
          },
          options: baseOptions(rsiMinY, rsiMaxY, 0.5, (v) => Number(v).toFixed(1).replace(".", ",")),
          plugins: [ikuValueLabelPlugin((v) => Number(v).toFixed(2).replace(".", ","), "#0b2459")]
        });
      }

      // Chart 2: Edukasi Bar (live)
      const eduTrendLabels = (pubData && pubData.trend && pubData.trend.labels) || d.trends.labels;
      const eduTrendVals = (pubData && pubData.trend && pubData.trend.persentase) || d.trends.edu;
      const cEdu = document.getElementById("ikuChartEdu");
      if (cEdu) {
        if (ikuCharts.edu) ikuCharts.edu.destroy();
        ikuCharts.edu = new window.Chart(cEdu, {
          type: "bar",
          data: {
            labels: eduTrendLabels,
            datasets: [{
              data: eduTrendVals,
              backgroundColor: eduTrendVals.map((_, idx) => idx === eduTrendVals.length - 1 ? "#16a34a" : "#2563eb"),
              borderRadius: 6,
              borderSkipped: false,
              maxBarThickness: 32
            }]
          },
          options: baseOptions(0, 100, 25, (v) => v + "%"),
          plugins: [ikuValueLabelPlugin((v) => Number(v).toFixed(1).replace(".", ",") + "%", "#0f172a")]
        });
      }

      // Chart 3: Feedback Line (dummy kept)
      const cFb = document.getElementById("ikuChartFb");
      if (cFb) {
        if (ikuCharts.fb) ikuCharts.fb.destroy();
        ikuCharts.fb = new window.Chart(cFb, {
          type: "line",
          data: {
            labels: d.trends.labels,
            datasets: [{
              data: d.trends.fb,
              borderColor: "#7c3aed",
              backgroundColor: "rgba(124,58,237,0.14)",
              fill: true,
              borderWidth: 3,
              pointRadius: 5,
              pointBackgroundColor: "#ffffff",
              pointBorderColor: "#7c3aed",
              pointBorderWidth: 2.5,
              tension: 0.25
            }]
          },
          options: baseOptions(20, 90, 20, (v) => v + "%"),
          plugins: [ikuValueLabelPlugin((v) => Number(v).toFixed(1).replace(".", ",") + "%", "#4c1d95")]
        });
      }
    }

    function initIkuUi() {
      paintIkuMapCard();
      ["mapYear", "mapMonth", "mapPolda"].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.dataset.ikuBound !== "1") {
          el.dataset.ikuBound = "1";
          el.addEventListener("change", () => { paintIkuMapCard(); });
        }
      });
      const detailBtn = document.getElementById("mapIkuDetailBtn");
      if (detailBtn && detailBtn.dataset.bound !== "1") {
        detailBtn.dataset.bound = "1";
        detailBtn.addEventListener("click", () => {
          const mapYear = (document.getElementById("mapYear") || {}).value;
          const mapMonth = (document.getElementById("mapMonth") || {}).value;
          const ikuYear = document.getElementById("ikuYearSelect");
          const ikuMonth = document.getElementById("ikuMonthSelect");
          if (mapYear && ikuYear && [...ikuYear.options].some((o) => o.value === mapYear)) {
            ikuYear.value = mapYear;
          }
          if (mapMonth && ikuMonth && [...ikuMonth.options].some((o) => o.value === mapMonth)) {
            ikuMonth.value = mapMonth;
          }
          if (typeof switchOperatorView === "function") switchOperatorView("viewIku");
        });
      }
      const toggleBtn = document.getElementById("mapIkuCollapseBtn");
      if (toggleBtn && toggleBtn.dataset.bound !== "1") {
        toggleBtn.dataset.bound = "1";
        toggleBtn.addEventListener("click", () => {
          const card = document.getElementById("mapIkuCard");
          if (!card) return;
          const collapsed = card.classList.toggle("is-collapsed");
          toggleBtn.setAttribute("aria-expanded", collapsed ? "false" : "true");
        });
      }
      const backBtn = document.getElementById("ikuBackMapBtn");
      if (backBtn && backBtn.dataset.bound !== "1") {
        backBtn.dataset.bound = "1";
        backBtn.addEventListener("click", () => {
          if (typeof switchOperatorView === "function") switchOperatorView("viewMap");
        });
      }
      ["ikuYearSelect", "ikuMonthSelect"].forEach((id) => {
        const sel = document.getElementById(id);
        if (sel && sel.dataset.bound !== "1") {
          sel.dataset.bound = "1";
          sel.addEventListener("change", () => { paintIkuPage(); });
        }
      });
    }

    window.paintIkuPage = paintIkuPage;
    window.paintIkuMapCard = paintIkuMapCard;
    initIkuUi();
