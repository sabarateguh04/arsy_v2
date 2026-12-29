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
    let lastMapIkuLive = null;
    let lastPageIkuLive = null;

    function ikuDatasetFor(year) {
      return IKU_DUMMY_BY_YEAR[Number(year)] || IKU_DUMMY_BY_YEAR[2026];
    }

    function fmtDecimalId(val, digits = 2) {
      return Number(val || 0).toFixed(digits).replace(".", ",");
    }

    function fmtIntId(val) {
      return Math.round(Number(val || 0)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    function ikuCacheKey(year, month, polda, polres) {
      const y = Number(year) || Math.max(2026, new Date().getFullYear());
      const m = month && month !== "all" ? String(month) : "all";
      const p = polda && polda !== "all" ? String(polda) : "all";
      const r = polres && polres !== "all" ? String(polres) : "all";
      return `${y}|${m}|${p.toLowerCase()}|${r.toLowerCase()}`;
    }

    async function fetchIkuFromApi(year, month, polda, polres) {
      const y = Number(year) || Math.max(2026, new Date().getFullYear());
      const m = month && month !== "all" ? String(month) : "all";
      const p = polda && polda !== "all" ? String(polda) : "all";
      const r = polres && polres !== "all" ? String(polres) : "all";
      const key = ikuCacheKey(y, m, p, r);
      if (ikuClientCache.has(key)) return ikuClientCache.get(key);

      const qs = new URLSearchParams({ tahun: String(y), bulan: m, polda: p, polres: r });
      const res = await fetch("/api/iku?" + qs.toString(), { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (data && data.ok) {
        ikuClientCache.set(key, data);
      }
      return data;
    }

    function renderIkuRankingSkeleton(containerId) {
      const host = document.getElementById(containerId);
      if (!host) return;
      host.innerHTML = [1, 2, 3, 4, 5].map(() => (
        "<div class=\"iku-skel-row\">"
        + "<span class=\"iku-skel-bar is-circle\"></span>"
        + "<span class=\"iku-skel-bar\"></span>"
        + "<span class=\"iku-skel-bar\"></span>"
        + "<span class=\"iku-skel-bar\"></span>"
        + "</div>"
      )).join("");
    }

    function setIkuMapLoading(isLoading) {
      const card = document.getElementById("mapIkuCard");
      if (card) card.classList.toggle("is-iku-loading", Boolean(isLoading));
      if (!isLoading) return;
      const spinHtml = "<i class=\"fa-solid fa-circle-notch fa-spin\" style=\"font-size:0.85em\"></i>";
      ["mapIkuRsiVal", "mapIkuEduVal", "mapIkuFbVal"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = spinHtml;
      });
      ["mapIkuRsiDelta", "mapIkuEduDelta", "mapIkuFbDelta"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.textContent = "Memuat data...";
      });
    }

    function setIkuPageLoading(isLoading) {
      const view = document.getElementById("viewIku");
      if (view) view.classList.toggle("is-iku-loading", Boolean(isLoading));
      ["ikuLoadingPill", "ikuChartRsiLoader", "ikuChartEduLoader", "ikuChartFbLoader"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.toggle("hidden-section", !isLoading);
      });
      if (!isLoading) return;
      const spinVal = "<i class=\"fa-solid fa-circle-notch fa-spin\" style=\"font-size:0.55em;margin-right:0.25rem\"></i>";
      ["ikuHeroRsiVal", "ikuHeroEduVal", "ikuHeroFbVal"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = spinVal;
      });
      const rsiD = document.getElementById("ikuHeroRsiDelta");
      const eduD = document.getElementById("ikuHeroEduDelta");
      const fbD = document.getElementById("ikuHeroFbDelta");
      if (rsiD) rsiD.innerHTML = "<i class=\"fa-solid fa-circle-notch fa-spin\"></i> Memuat dari SM-Connect...";
      if (eduD) eduD.innerHTML = "<i class=\"fa-solid fa-circle-notch fa-spin\"></i> Memuat dari SM-Connect...";
      if (fbD) fbD.innerHTML = "<i class=\"fa-solid fa-circle-notch fa-spin\"></i> Memuat dari LSE...";
      renderIkuRankingSkeleton("ikuRankRsi");
      renderIkuRankingSkeleton("ikuRankEdu");
      renderIkuRankingSkeleton("ikuRankFb");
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
      const polres = (document.getElementById("mapPolres") || {}).value || "all";
      const d = ikuDatasetFor(year);
      const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

      const monthNames = ["", "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
      const scopeParts = [];
      if (month !== "all") scopeParts.push(monthNames[Number(month)] || month);
      if (polres !== "all") scopeParts.push(displayPolresName(polres));
      else if (polda !== "all") scopeParts.push(displayPoldaName(polda));
      const periodSuffix = scopeParts.length ? (" (" + scopeParts.join(" · ") + ")") : "";
      setEl("mapIkuTargetYear", "Target IKU (KAMSEL) " + year + periodSuffix);

      const needLoad = !ikuClientCache.has(ikuCacheKey(year, month, polda, polres));
      if (needLoad) setIkuMapLoading(true);
      try {
        const live = await fetchIkuFromApi(year, month, polda, polres);
        if (seq !== ikuMapSeq) return;
        lastMapIkuLive = live;
        setIkuMapLoading(false);

        const rsiSum = live && live.rsi && live.rsi.summary;
        if (rsiSum) {
          const rsiText = fmtDecimalId(rsiSum.rsi, 2);
          setEl("mapIkuRsiVal", rsiText);
          setEl("mapIkuRsiDelta", rsiSum.delta_text || d.rsi.delta);
          setEl("mapIkuTargetRsi", fmtDecimalId(rsiSum.target_val || d.rsi.val, 2));
        } else {
          setEl("mapIkuRsiVal", "-");
          setEl("mapIkuRsiDelta", (live && live.errors && live.errors.rsi) ? "Gagal memuat RSI" : "Data RSI belum tersedia");
          setEl("mapIkuTargetRsi", d.rsi.valText);
        }

        const pubSum = live && live.publikasi && live.publikasi.summary;
        if (pubSum) {
          const eduText = fmtDecimalId(pubSum.persentase, 2) + "%";
          setEl("mapIkuEduVal", eduText);
          setEl("mapIkuEduDelta", pubSum.delta_text || d.edu.delta);
          setEl("mapIkuTargetEdu", fmtDecimalId(pubSum.target_pct || d.edu.val, 0) + "%");
        } else {
          setEl("mapIkuEduVal", "-");
          setEl("mapIkuEduDelta", (live && live.errors && live.errors.publikasi) ? "Gagal memuat Publikasi" : "Data Publikasi belum tersedia");
          setEl("mapIkuTargetEdu", d.edu.valText);
        }

        const intData = live && live.interaksi;
        if (intData && intData.summary) {
          const hasData = Boolean(intData.has_real_data);
          const realFbText = hasData ? (fmtDecimalId(intData.summary.persentase, 2) + "%") : "0,00%";
          const noDataLabel = (polres !== "all" || polda !== "all")
            ? "Belum ada data wilayah ini"
            : "Belum ada data periode ini";
          setEl("mapIkuFbVal", realFbText);
          setEl("mapIkuFbDelta", hasData ? (intData.summary.delta_text || "0,0%") : noDataLabel);
          setEl("mapIkuTargetFb", fmtDecimalId(intData.summary.target_pct || 70, 0) + "%");
        } else {
          setEl("mapIkuFbVal", "0,00%");
          setEl("mapIkuFbDelta", "Belum ada data LSE");
          setEl("mapIkuTargetFb", "70%");
        }
      } catch (_err) {
        if (seq !== ikuMapSeq) return;
        setIkuMapLoading(false);
        setEl("mapIkuRsiVal", d.rsi.valText);
        setEl("mapIkuRsiDelta", d.rsi.delta);
        setEl("mapIkuEduVal", d.edu.valText);
        setEl("mapIkuEduDelta", d.edu.delta);
        setEl("mapIkuFbVal", "0,00%");
        setEl("mapIkuFbDelta", "LSE belum terhubung");
        setEl("mapIkuTargetRsi", d.rsi.valText);
        setEl("mapIkuTargetEdu", d.edu.valText);
        setEl("mapIkuTargetFb", "70%");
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
          + "<span class=\"iku-rank-polda\">" + esc(displayPoldaName(row.polda)) + "</span>"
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
      const polda = (document.getElementById("mapPolda") || {}).value || "all";
      const polres = (document.getElementById("mapPolres") || {}).value || "all";
      const d = ikuDatasetFor(year);
      const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

      const fbArc = document.getElementById("ikuFbRingArc");

      let rsiData = null;
      let pubData = null;
      let intData = null;
      const needLoad = !ikuClientCache.has(ikuCacheKey(year, month, polda, polres));
      if (needLoad) setIkuPageLoading(true);
      try {
        const live = await fetchIkuFromApi(year, month, polda, polres);
        if (seq !== ikuPageSeq) return;
        lastPageIkuLive = live;
        rsiData = live && live.rsi;
        pubData = live && live.publikasi;
        intData = live && live.interaksi && live.interaksi.summary ? live.interaksi : null;
      } catch (_err) {
        if (seq !== ikuPageSeq) return;
      } finally {
        if (seq === ikuPageSeq) setIkuPageLoading(false);
      }

      // Card 3: Render real LSE interaction data (0,00% jika belum ada data pada periode terpilih)
      if (intData && intData.summary) {
        const hasInt = Boolean(intData.has_real_data);
        const fbVal = hasInt ? Number(intData.summary.persentase || 0) : 0;
        const fbValText = fmtDecimalId(fbVal, 2) + "%";
        const fbPct = Math.max(0, Math.min(1, fbVal / 100));
        setEl("ikuHeroFbVal", fbValText);
        setEl("ikuHeroFbTarget", (intData.summary.target_label || d.fb.target).replace(">=", "≥"));
        setEl("ikuTrendFbBadge", fmtIntId(intData.summary.total_interactions || 0));
        setDeltaHtml("ikuHeroFbDelta", hasInt ? (intData.summary.delta_text || "0,0%") : "Belum ada data periode ini", hasInt ? intData.summary.delta_pct : 0);
        if (fbArc) fbArc.setAttribute("stroke-dashoffset", String(Math.round(289 * (1 - fbPct))));
        const intRankRaw = Array.isArray(intData.ranking) ? intData.ranking : [];
        const maxInt = intRankRaw.reduce((mx, r) => Math.max(mx, Number(r.total_interactions || 0)), 1);
        renderIkuRankingList("ikuRankFb", intRankRaw.map((r) => ({
          polda: r.polda,
          val: Number(r.total_interactions || 0),
          text: fmtIntId(r.total_interactions || 0),
          max: Math.max(10, Math.ceil(maxInt * 1.1))
        })));
      } else {
        setEl("ikuHeroFbVal", "0,00%");
        setEl("ikuHeroFbTarget", d.fb.target);
        setEl("ikuTrendFbBadge", "0");
        setDeltaHtml("ikuHeroFbDelta", "Belum ada data LSE", 0);
        if (fbArc) fbArc.setAttribute("stroke-dashoffset", "289");
        renderIkuRankingList("ikuRankFb", []);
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
      const rsiRankSource = (rsiData && Array.isArray(rsiData.ranking) && rsiData.ranking.length)
        ? rsiData.ranking
        : ((rsiData && Array.isArray(rsiData.all_polda_ranking) && rsiData.all_polda_ranking.length) ? rsiData.all_polda_ranking : []);
      const rsiRankRows = rsiRankSource.length
        ? rsiRankSource.slice(0, 5).map((r) => ({ polda: r.polda, val: Number(r.rsi), text: fmtDecimalId(r.rsi, 2), max: 5.0 }))
        : d.rankings.rsi;
      renderIkuRankingList("ikuRankRsi", rsiRankRows);
      if (polres !== "all") {
        setEl("ikuRankRsiSub", "Filter Peta: " + displayPolresName(polres));
      } else if (polda !== "all") {
        setEl("ikuRankRsiSub", "Filter Peta: " + displayPoldaName(polda));
      } else {
        setEl("ikuRankRsiSub", "Top 5 (Nilai Tertinggi)");
      }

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

      // Chart 3: Feedback Line (real LSE if available, else dummy)
      const fbTrendLabels = (intData && intData.trend && intData.trend.labels) || d.trends.labels;
      const fbTrendVals = (intData && intData.trend && intData.trend.persentase) || d.trends.fb;
      const cFb = document.getElementById("ikuChartFb");
      if (cFb) {
        if (ikuCharts.fb) ikuCharts.fb.destroy();
        ikuCharts.fb = new window.Chart(cFb, {
          type: "line",
          data: {
            labels: fbTrendLabels,
            datasets: [{
              data: fbTrendVals,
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
          options: baseOptions(0, 100, 25, (v) => v + "%"),
          plugins: [ikuValueLabelPlugin((v) => Number(v).toFixed(1).replace(".", ",") + "%", "#4c1d95")]
        });
      }
    }

    function ensureIkuHelpModal() {
      let modal = document.getElementById("ikuHelpModal");
      if (modal) return modal;
      modal = document.createElement("div");
      modal.id = "ikuHelpModal";
      modal.className = "iku-help-backdrop hidden-section";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.innerHTML = "<div class=\"iku-help-dialog\">"
        + "<div class=\"iku-help-head\">"
        + "<div><p id=\"ikuHelpKicker\" class=\"iku-help-kicker\">Informasi &amp; Rumus Data</p>"
        + "<h4 id=\"ikuHelpTitle\" class=\"iku-help-title\">—</h4></div>"
        + "<button type=\"button\" id=\"ikuHelpCloseBtn\" class=\"iku-help-close\" aria-label=\"Tutup bantuan\"><i class=\"fa-solid fa-xmark\"></i></button>"
        + "</div>"
        + "<div id=\"ikuHelpBody\" class=\"iku-help-body\"></div>"
        + "</div>";
      document.body.appendChild(modal);
      const close = () => modal.classList.add("hidden-section");
      modal.addEventListener("click", (ev) => { if (ev.target === modal) close(); });
      const closeBtn = modal.querySelector("#ikuHelpCloseBtn");
      if (closeBtn) closeBtn.addEventListener("click", close);
      document.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape" && !modal.classList.contains("hidden-section")) close();
      });
      return modal;
    }

    function kvGridHtml(pairs) {
      return "<div class=\"iku-help-kv\">" + pairs.map(([k, v]) => (
        "<div class=\"iku-help-kv-item\"><span>" + esc(k) + "</span><strong>" + esc(v) + "</strong></div>"
      )).join("") + "</div>";
    }

    function openIkuHelp(topic) {
      const modal = ensureIkuHelpModal();
      const isMap = topic === "map-iku" || topic === "news-feed";
      const live = isMap ? (lastMapIkuLive || lastPageIkuLive) : (lastPageIkuLive || lastMapIkuLive);
      const rsiSum = live && live.rsi && live.rsi.summary;
      const pubSum = live && live.publikasi && live.publikasi.summary;
      const intData = live && live.interaksi && live.interaksi.has_real_data ? live.interaksi : null;
      const intSum = intData && intData.summary;
      const filters = (live && live.filters) || {};
      const periodText = (filters.bulan && filters.bulan !== "all" ? ("Bulan " + filters.bulan + " ") : "")
        + (filters.tahun || "2026")
        + (filters.polres && filters.polres !== "all" ? (" · " + displayPolresName(filters.polres)) : (filters.polda && filters.polda !== "all" ? (" · " + displayPoldaName(filters.polda)) : " · Nasional"));

      let kicker = "Informasi & Rumus IKU";
      let title = "Penjelasan Data";
      let html = "";

      const isMonthly = Boolean(filters.bulan && filters.bulan !== "all");
      const multNote = isMonthly ? " × 12 (disetahunkan)" : "";
      const rsiStepsText = rsiSum
        ? (
          "1) X = (" + fmtIntId(rsiSum.jumlah_md) + multNote + " × 100.000) / " + fmtIntId(rsiSum.jumlah_penduduk) + " = " + fmtDecimalId(rsiSum.x, 2)
          + "  →  Xi = " + fmtDecimalId(rsiSum.xi, 2) + "\n"
          + "2) Y = (" + fmtIntId(rsiSum.jumlah_md) + multNote + " × 10.000)  / " + fmtIntId(rsiSum.jumlah_ranmor) + " = " + fmtDecimalId(rsiSum.y, 2)
          + "  →  Yi = " + fmtDecimalId(rsiSum.yi, 2) + "\n"
          + "3) Z = (" + fmtIntId(rsiSum.jumlah_lb) + multNote + " × 1.000.000) / " + fmtIntId(rsiSum.jumlah_penduduk) + " = " + fmtDecimalId(rsiSum.z, 2)
          + "  →  Zi = " + fmtDecimalId(rsiSum.zi, 2) + "\n"
          + "4) RSI = (" + fmtDecimalId(rsiSum.xi, 2) + " + " + fmtDecimalId(rsiSum.yi, 2) + " + " + fmtDecimalId(rsiSum.zi, 2) + ") / 3 = " + fmtDecimalId(rsiSum.rsi, 2)
        )
        : "Data sedang dimuat dari SM-Connect...";
      const eduStepsText = pubSum
        ? (
          "Total Publikasi = " + fmtIntId(pubSum.total_publikasi) + " baris tbl_activity (5 DB Smart City)\n"
          + "Target Periode  = " + fmtIntId(pubSum.target_publikasi) + " konten\n"
          + "Realisasi (%)   = MIN(100%, " + fmtIntId(pubSum.total_publikasi) + " / " + fmtIntId(pubSum.target_publikasi) + " × 100%) = " + fmtDecimalId(pubSum.persentase, 2) + "%"
        )
        : "Data sedang dimuat dari SM-Connect...";
      const fbStepsText = intSum
        ? (
          "Total Interaksi     = " + fmtIntId(intSum.total_likes) + " likes + " + fmtIntId(intSum.total_comments) + " comments + " + fmtIntId(intSum.total_shares) + " shares = " + fmtIntId(intSum.total_interactions) + "\n"
          + "Konten Terpantau    = " + fmtIntId(intSum.scraped_links) + " link (dari total " + fmtIntId(intSum.total_links) + " link)\n"
          + "Konten Berinteraksi = " + fmtIntId(intSum.engaged_links) + " link (interaksi > 0)\n"
          + "Rasio Interaksi (%) = (" + fmtIntId(intSum.engaged_links) + " / " + fmtIntId(intSum.scraped_links) + ") × 100% = " + fmtDecimalId(intSum.persentase, 2) + "%"
        )
        : "Menampilkan estimasi sementara saat worker LSE belum menyelesaikan crawl pada periode/wilayah ini.";

      const rsiTrend = live && live.rsi && live.rsi.trend;
      const rsiRank = (live && live.rsi && Array.isArray(live.rsi.all_polda_ranking) && live.rsi.all_polda_ranking.length)
        ? live.rsi.all_polda_ranking
        : ((live && live.rsi && Array.isArray(live.rsi.ranking)) ? live.rsi.ranking : []);
      const pubTrend = live && live.publikasi && live.publikasi.trend;
      const pubRank = (live && live.publikasi && Array.isArray(live.publikasi.ranking)) ? live.publikasi.ranking : [];
      const intTrend = intData && intData.trend;
      const intRank = (intData && Array.isArray(intData.ranking)) ? intData.ranking : [];

      if (topic === "rsi-hero") {
        kicker = "IKU 1 · Kartu Utama Road Safety Index (RSI)";
        title = "Cara Hitung Road Safety Index (RSI)";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Apa Data Ini?</p>"
          + "<p><strong>Road Safety Index (RSI)</strong> mengukur tingkat keselamatan lalu lintas (skala <strong>1,00 – 5,00</strong>) sesuai Renstra Polri 2025–2029. Makin kecil angka fatalitas &amp; luka berat terhadap populasi dan kendaraan, makin tinggi skor RSI (mendekati 5,00).</p></div>";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Rumus Resmi &amp; Konversi Indeks (Skala 1–5)</p>"
          + "<pre class=\"iku-help-formula\">X = (M × 100.000) / P    (Fatalitas per 100rb penduduk)\n"
          + "Y = (M × 10.000)  / K    (Fatalitas per 10rb kendaraan)\n"
          + "Z = (L × 1.000.000) / P  (Luka berat per 1jt penduduk)\n\n"
          + "Konversi ke Indeks Skala 1,00–5,00 (makin kecil makin baik):\n"
          + "Xi = clamp(1..5, 5 - ((X - 2,0)  / 20,0)  × 4)\n"
          + "Yi = clamp(1..5, 5 - ((Y - 0,4)  / 4,0)   × 4)\n"
          + "Zi = clamp(1..5, 5 - ((Z - 10,0) / 160,0) × 4)\n"
          + "RSI = (Xi + Yi + Zi) / 3</pre>"
          + (isMonthly
            ? "<p style=\"margin-top:0.4rem;font-size:0.73rem;color:#93c5fd\">Mode bulanan: M &amp; L disetahunkan (×12) agar skala indeks tetap sebanding dengan target tahunan Renstra.</p>"
            : "")
          + "</div>";
        if (rsiSum) {
          html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Simulasi Perhitungan Riil (" + esc(periodText) + ")</p>"
            + "<pre class=\"iku-help-formula\">" + esc(rsiStepsText) + "</pre>"
            + kvGridHtml([
              ["M (Meninggal Dunia / MD)", fmtIntId(rsiSum.jumlah_md)],
              ["L (Luka Berat / LB)", fmtIntId(rsiSum.jumlah_lb)],
              ["P (Populasi Penduduk)", fmtIntId(rsiSum.jumlah_penduduk)],
              ["K (Populasi Ranmor ERI)", fmtIntId(rsiSum.jumlah_ranmor)]
            ]) + "</div>";
        }
        html += "<div class=\"iku-help-source\"><i class=\"fa-solid fa-database\"></i><span><strong>Sumber Data:</strong> SM-Connect (<code>iku-rsi</code>) → DB Algoritma (IRSMS valid, Penduduk, dan Ranmor ERI tanggal terbaru).</span></div>";
      } else if (topic === "rsi-trend") {
        kicker = "IKU 1 · Grafik Tren RSI";
        title = "Cara Membaca Grafik Tren RSI";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Apa yang Ditampilkan Grafik Ini?</p>"
          + "<p>Menunjukkan pergerakan skor <strong>Road Safety Index (RSI)</strong> antar periode "
          + (isMonthly ? "<strong>bulanan (Jan–Des)</strong> pada tahun terpilih" : "<strong>tahunan (2021–" + esc(filters.tahun || "2026") + ")</strong>")
          + " untuk memantau apakah tingkat keselamatan lalu lintas membaik (kurva naik) atau memburuk (kurva turun).</p></div>";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Aturan Titik Kosong &amp; Validitas Data</p>"
          + "<p>Jika suatu tahun/bulan belum memiliki data lengkap (misalnya <strong>2021–2023</strong> belum memiliki data populasi Ranmor ERI di DB Algoritma), titik grafik dibiarkan <strong>kosong (0)</strong> apa adanya tanpa meminjam data dari tahun lain.</p></div>";
        if (rsiTrend && Array.isArray(rsiTrend.labels) && Array.isArray(rsiTrend.values)) {
          const pairs = rsiTrend.labels.map((lbl, idx) => {
            const v = Number(rsiTrend.values[idx] || 0);
            return [String(lbl), v > 0 ? fmtDecimalId(v, 2) : "Kosong (belum ada data lengkap)"];
          });
          html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Nilai Titik Grafik Saat Ini (" + esc(periodText) + ")</p>"
            + kvGridHtml(pairs) + "</div>";
        }
        html += "<div class=\"iku-help-source\"><i class=\"fa-solid fa-chart-line\"></i><span><strong>Sumber Grafik:</strong> Seri historis <code>trend</code> dari SM-Connect (<code>iku-rsi</code>) — DB Algoritma.</span></div>";
      } else if (topic === "rsi-rank") {
        kicker = "IKU 1 · Peringkat Wilayah";
        title = "Cara Pemeringkatan Top 5 RSI per Polda";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Apa yang Ditampilkan Tabel Ini?</p>"
          + "<p>Grafik/daftar peringkat menampilkan <strong>Top 5 Polda dengan skor RSI tertinggi</strong>, sementara nilai keseluruhan kartu RSI dihitung dari <strong>seluruh Polda</strong> sesuai filter Peta ARSY.</p></div>";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Kriteria Pengurutan</p>"
          + "<pre class=\"iku-help-formula\">Urutan = DESC(RSI Polda) → RSI tertinggi di peringkat #1 (tampil Top 5)\n"
          + "Filter = Mengikuti filter Tahun, Bulan, Polda, dan Polres di Peta ARSY</pre></div>";
        if (rsiRank.length) {
          const pairs = rsiRank.slice(0, 5).map((r, i) => [
            "#" + (i + 1) + " " + String(r.polda || "-"),
            "RSI " + fmtDecimalId(r.rsi, 2) + " (MD: " + fmtIntId(r.jumlah_md) + ")"
          ]);
          html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Rincian Top 5 Polda (" + esc(periodText) + ")</p>"
            + kvGridHtml(pairs) + "</div>";
        }
        html += "<div class=\"iku-help-source\"><i class=\"fa-solid fa-ranking-star\"></i><span><strong>Sumber Peringkat:</strong> Agregasi per Polda dari SM-Connect (<code>iku-rsi</code>) — DB Algoritma.</span></div>";
      } else if (topic === "edu-hero") {
        kicker = "IKU 2 · Kartu Utama Edukasi Budaya Keselamatan";
        title = "Cara Hitung Persentase Edukasi Budaya Keselamatan";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Apa Data Ini?</p>"
          + "<p>Mengukur realisasi penyampaian informasi dan publikasi kampanye budaya tertib berlalu lintas yang dihimpun dari <strong>5 Database Smart City Wilayah</strong> (Bali, Medan, Bandung, Solo, Jogja).</p></div>";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Rumus Perhitungan</p>"
          + "<pre class=\"iku-help-formula\">Total Publikasi = COUNT(*) baris tbl_activity (5 DB Smart City)\n"
          + "Target Standar  = 1.600 publikasi/wilayah/tahun (8.000 nasional/tahun; ÷12 jika bulanan)\n"
          + "Realisasi (%)   = MIN(100%, Total Publikasi / Target × 100%)</pre></div>";
        if (pubSum) {
          html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Simulasi Perhitungan Riil (" + esc(periodText) + ")</p>"
            + "<pre class=\"iku-help-formula\">" + esc(eduStepsText) + "</pre>"
            + kvGridHtml([
              ["Total Publikasi Riil", fmtIntId(pubSum.total_publikasi) + " konten"],
              ["Target Periode", fmtIntId(pubSum.target_publikasi) + " konten"],
              ["Persentase Realisasi", fmtDecimalId(pubSum.persentase, 2) + "%"],
              ["Perbandingan Periode", pubSum.delta_text || "-"]
            ]) + "</div>";
        }
        html += "<div class=\"iku-help-source\"><i class=\"fa-solid fa-database\"></i><span><strong>Sumber Data:</strong> SM-Connect (<code>iku-publikasi-media</code>) → 5 DB Smart City Wilayah (Bali, Medan, Bandung, Solo, Jogja).</span></div>";
      } else if (topic === "edu-trend") {
        kicker = "IKU 2 · Grafik Tren Edukasi";
        title = "Cara Membaca Grafik Tren Edukasi Budaya Keselamatan";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Apa yang Ditampilkan Grafik Ini?</p>"
          + "<p>Grafik batang ini memperlihatkan perkembangan <strong>persentase realisasi publikasi edukasi</strong> dari periode ke periode. Batang berwarna <strong>hijau</strong> menandai periode aktif/tertinggi, sedangkan periode tanpa aktivitas publikasi tampil <strong>0,0%</strong> sesuai kondisi riil DB.</p></div>";
        if (pubTrend && Array.isArray(pubTrend.labels) && Array.isArray(pubTrend.persentase)) {
          const counts = Array.isArray(pubTrend.counts) ? pubTrend.counts : [];
          const pairs = pubTrend.labels.map((lbl, idx) => {
            const pct = Number(pubTrend.persentase[idx] || 0);
            const cnt = counts[idx];
            return [
              String(lbl),
              fmtDecimalId(pct, 1) + "%" + (cnt !== undefined ? (" (" + fmtIntId(cnt) + " post)") : "")
            ];
          });
          html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Capaian per Periode pada Grafik (" + esc(periodText) + ")</p>"
            + kvGridHtml(pairs) + "</div>";
        }
        html += "<div class=\"iku-help-source\"><i class=\"fa-solid fa-chart-column\"></i><span><strong>Sumber Grafik:</strong> Agregasi historis <code>tbl_activity</code> dari 5 DB Smart City via SM-Connect (<code>iku-publikasi-media</code>).</span></div>";
      } else if (topic === "edu-rank") {
        kicker = "IKU 2 · Peringkat Publikasi Wilayah";
        title = "Cara Pemeringkatan Total Posting Edukasi";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Apa yang Ditampilkan Tabel Ini?</p>"
          + "<p>Mengurutkan <strong>5 Polda Smart City</strong> berdasarkan total konten publikasi edukasi terbanyak yang tercatat di tabel <code>tbl_activity</code> pada periode terpilih.</p></div>";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Pemetaan 5 DB Smart City ke Polda</p>"
          + "<p>SM Bali → <strong>Polda Bali</strong> · SM Medan → <strong>Polda Sumatera Utara</strong> · SM Bandung → <strong>Polda Jawa Barat</strong> · SM Solo → <strong>Polda Jawa Tengah</strong> · SM Jogja → <strong>Polda DI Yogyakarta</strong>.</p></div>";
        if (pubRank.length) {
          const pairs = pubRank.slice(0, 5).map((r, i) => [
            "#" + (i + 1) + " " + String(r.polda || "-"),
            fmtIntId(r.total_publikasi) + " post (" + fmtDecimalId(r.persentase, 1) + "%)"
          ]);
          html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Rincian Top 5 Wilayah (" + esc(periodText) + ")</p>"
            + kvGridHtml(pairs) + "</div>";
        }
        html += "<div class=\"iku-help-source\"><i class=\"fa-solid fa-ranking-star\"></i><span><strong>Sumber Peringkat:</strong> Count baris <code>tbl_activity</code> per DB Smart City via SM-Connect (<code>iku-publikasi-media</code>).</span></div>";
      } else if (topic === "fb-hero") {
        kicker = "IKU 3 · Kartu Utama Interaksi Masyarakat (LSE)";
        title = "Cara Hitung Rasio Interaksi Masyarakat";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Apa Data Ini?</p>"
          + "<p>Mengukur respon &amp; interaksi nyata masyarakat (<strong>likes, komentar, share</strong>) terhadap konten edukasi media sosial yang dipublikasikan di <code>tbl_activity</code> dan di-crawl langsung oleh <strong>Social Listening Engine (LSE)</strong>.</p></div>";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Rumus Perhitungan</p>"
          + "<pre class=\"iku-help-formula\">Total Interaksi     = Likes + Comments + Shares\n"
          + "Rasio Interaksi (%) = (Konten Berinteraksi / Total Konten Terpantau LSE) × 100%</pre></div>";
        if (intSum) {
          html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Simulasi Perhitungan Riil (" + esc(periodText) + ")</p>"
            + "<pre class=\"iku-help-formula\">" + esc(fbStepsText) + "</pre>"
            + kvGridHtml([
              ["Total Interaksi Riil", fmtIntId(intSum.total_interactions)],
              ["Rincian (Likes / Komentar)", fmtIntId(intSum.total_likes) + " / " + fmtIntId(intSum.total_comments)],
              ["Konten Terpantau LSE", fmtIntId(intSum.scraped_links) + " dari " + fmtIntId(intSum.total_links) + " link"],
              ["Konten Berinteraksi", fmtIntId(intSum.engaged_links) + " (" + fmtDecimalId(intSum.persentase, 2) + "%)"]
            ]) + "</div>";
        } else {
          html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Status Data</p>"
            + "<p>Belum ada data interaksi ter-crawl LSE pada periode/wilayah terpilih (ditampilkan <strong>0,00%</strong> apa adanya).</p></div>";
        }
        html += "<div class=\"iku-help-source\"><i class=\"fa-solid fa-satellite-dish\"></i><span><strong>Sumber Data:</strong> Social Listening Engine / LSE (<code>/api/v1/iku-interactions</code>) dari daftar tautan SM-Connect (<code>iku-publikasi-links</code>).</span></div>";
      } else if (topic === "fb-trend") {
        kicker = "IKU 3 · Grafik Tren Feedback Masyarakat";
        title = "Cara Membaca Grafik Tren Feedback Masyarakat";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Apa yang Ditampilkan Grafik Ini?</p>"
          + "<p>Menunjukkan tren <strong>Rasio Interaksi Masyarakat (%)</strong> lintas periode terhadap konten edukasi yang sudah di-crawl LSE, sedangkan badge angka di kanan atas ("
          + "<strong>" + esc(intSum ? fmtIntId(intSum.total_interactions) : "0") + "</strong>) menunjukkan <strong>total volume interaksi</strong> (Likes + Comments + Shares) pada periode terpilih.</p></div>";
        if (intTrend && Array.isArray(intTrend.labels) && Array.isArray(intTrend.persentase)) {
          const counts = Array.isArray(intTrend.interactions) ? intTrend.interactions : [];
          const pairs = intTrend.labels.map((lbl, idx) => {
            const pct = Number(intTrend.persentase[idx] || 0);
            const cnt = counts[idx];
            return [
              String(lbl),
              fmtDecimalId(pct, 1) + "%" + (cnt !== undefined ? (" (" + fmtIntId(cnt) + " interaksi)") : "")
            ];
          });
          html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Nilai Titik Grafik Saat Ini (" + esc(periodText) + ")</p>"
            + kvGridHtml(pairs) + "</div>";
        }
        html += "<div class=\"iku-help-source\"><i class=\"fa-solid fa-chart-area\"></i><span><strong>Sumber Grafik:</strong> Seri historis crawl riil LSE (<code>/api/v1/iku-interactions</code>).</span></div>";
      } else if (topic === "fb-rank") {
        kicker = "IKU 3 · Peringkat Feedback Wilayah";
        title = "Cara Pemeringkatan Feedback Terbanyak per Polda";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Apa yang Ditampilkan Tabel Ini?</p>"
          + "<p>Mengurutkan <strong>Top 5 Polda</strong> berdasarkan <strong>total akumulasi interaksi riil</strong> (Likes + Comments + Shares) yang berhasil di-crawl LSE dari tautan media sosial milik masing-masing wilayah Smart City.</p></div>";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Kriteria Pengurutan</p>"
          + "<pre class=\"iku-help-formula\">Urutan = DESC(Total Likes + Comments + Shares) per Polda pada periode terpilih</pre></div>";
        if (intRank.length) {
          const pairs = intRank.slice(0, 5).map((r, i) => [
            "#" + (i + 1) + " " + String(r.polda || "-"),
            fmtIntId(r.total_interactions) + " interaksi (" + fmtDecimalId(r.persentase, 1) + "%)"
          ]);
          html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Rincian Top 5 Wilayah (" + esc(periodText) + ")</p>"
            + kvGridHtml(pairs) + "</div>";
        } else {
          html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Status Peringkat</p>"
            + "<p>Belum ada interaksi ter-crawl pada periode ini.</p></div>";
        }
        html += "<div class=\"iku-help-source\"><i class=\"fa-solid fa-ranking-star\"></i><span><strong>Sumber Peringkat:</strong> Agregasi per Polda dari tabel terisolasi LSE (<code>si_iku_publication_links</code>).</span></div>";
      } else if (topic === "map-iku") {
        kicker = "Ringkasan IKU (KAMSEL) · Dashboard Peta";
        title = "Rumus & Perhitungan Valid IKU (" + periodText + ")";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Cakupan Filter Aktif</p>"
          + "<p>Seluruh angka pada kartu IKU di peta dihitung otomatis mengikuti filter <strong>Tahun, Bulan, Polda, dan Polres</strong> di bar atas peta (<code>" + esc(periodText) + "</code>).</p></div>";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">1. Road Safety Index (RSI) — DB Algoritma (SM-Connect)</p>"
          + "<p>Skala indeks <strong>1,00–5,00</strong> (makin kecil fatalitas/luka berat, makin tinggi skor). Sumber: <code>tbl_import_data_kecelakaan_irsms</code> (MD &amp; LB), <code>tbl_import_penduduk</code> (P), <code>tbl_import_ranmor_eri</code> (K).</p>"
          + "<pre class=\"iku-help-formula\">Rumus:\n"
          + "X = (M × 100.000) / P   → Xi = clamp(1..5, 5 - ((X - 2,0)/20,0) × 4)\n"
          + "Y = (M × 10.000)  / K   → Yi = clamp(1..5, 5 - ((Y - 0,4)/4,0)  × 4)\n"
          + "Z = (L × 1.000.000) / P → Zi = clamp(1..5, 5 - ((Z - 10,0)/160,0) × 4)\n"
          + "RSI = (Xi + Yi + Zi) / 3\n\n"
          + "Hitungan Riil Saat Ini:\n" + esc(rsiStepsText) + "</pre></div>";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">2. Realisasi Informasi Budaya Tertib Lalu Lintas — 5 DB Smart City (SM-Connect)</p>"
          + "<p>Menghitung total baris <code>tbl_activity</code> dari 5 DB Smart City (Bali, Medan, Bandung, Solo, Jogja) dibandingkan target (1.600/wilayah/tahun atau 8.000 nasional/tahun; ÷12 jika bulanan).</p>"
          + "<pre class=\"iku-help-formula\">" + esc(eduStepsText) + "</pre></div>";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">3. Rasio Interaksi Masyarakat — Social Listening Engine (LSE)</p>"
          + "<p>Mengukur respon riil masyarakat (<code>Likes + Comments + Shares</code>) dari crawl langsung LSE pada URL <code>link_publikasi</code> (tabel terisolasi <code>si_iku_publication_links</code>).</p>"
          + "<pre class=\"iku-help-formula\">" + esc(fbStepsText) + "</pre></div>";
        html += "<div class=\"iku-help-source\"><i class=\"fa-solid fa-shield-halved\"></i><span>Seluruh akses API tercatat otomatis di Audit Trail Log SM-Connect. Klik <strong>Lihat Detail IKU</strong> untuk grafik tren &amp; ranking Top 5 Polda.</span></div>";
      } else if (topic === "news-feed") {
        kicker = "Pemantauan Media · Social Listening Engine (LSE)";
        title = "Penjelasan Panel Berita & Kampanye";
        const heroCards = document.querySelectorAll("#nfHero .nf-card, #nfList .nf-item").length;
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Apa Data Ini?</p>"
          + "<p>Menampilkan berita online &amp; unggahan media sosial terkait lalu lintas, kecelakaan, kemacetan, edukasi keselamatan, dan kampanye Korlantas secara <strong>real-time</strong> dari sistem <strong>Social Listening Engine (LSE)</strong>.</p></div>";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Cara Pemetaan Wilayah &amp; Sentimen</p>"
          + "<p>• <strong>Geo-Mapping Otomatis:</strong> Sistem mencocokkan lokasi kejadian pada judul/isi berita ke <strong>Polda &amp; Polres</strong> sehingga titik berita langsung terhubung ke wilayah di peta.<br>"
          + "• <strong>Analisis Sentimen:</strong> Setiap konten diklasifikasikan otomatis sebagai <strong>Positif</strong>, <strong>Netral</strong>, atau <strong>Negatif</strong> berdasarkan konteks kalimat.<br>"
          + "• <strong>Filter Aktif:</strong> Tab kategori &amp; filter peta (Tahun, Bulan, Polda, Polres) menyaring berita sesuai wilayah/periode yang dipilih.</p></div>";
        html += "<div class=\"iku-help-sec\"><p class=\"iku-help-sec-title\">Status Tampilan Saat Ini</p>"
          + kvGridHtml([
            ["Sumber Feed", "LSE Live API (/api/v1/mentions)"],
            ["Item Tampil di Panel", heroCards > 0 ? (heroCards + " konten") : "Sinkronisasi LSE aktif"]
          ]) + "</div>";
        html += "<div class=\"iku-help-source\"><i class=\"fa-solid fa-newspaper\"></i><span><strong>Sumber Data:</strong> Social Listening Engine (LSE) — terpisah dari data IKU Card 3 sehingga tidak saling memengaruhi.</span></div>";
      }

      const kEl = modal.querySelector("#ikuHelpKicker");
      const tEl = modal.querySelector("#ikuHelpTitle");
      const bEl = modal.querySelector("#ikuHelpBody");
      if (kEl) kEl.textContent = kicker;
      if (tEl) tEl.textContent = title;
      if (bEl) bEl.innerHTML = html;
      modal.classList.remove("hidden-section");
    }

    function initIkuUi() {
      if (typeof arsyPopulateYearSelects === "function") arsyPopulateYearSelects();
      paintIkuMapCard();
      if (document.body && document.body.dataset.ikuHelpBound !== "1") {
        document.body.dataset.ikuHelpBound = "1";
        document.body.addEventListener("click", (ev) => {
          const btn = ev.target && ev.target.closest ? ev.target.closest("[data-iku-help]") : null;
          if (!btn) return;
          ev.preventDefault();
          ev.stopPropagation();
          openIkuHelp(btn.getAttribute("data-iku-help") || "map-iku");
        });
      }
      ["mapYear", "mapMonth", "mapPolda", "mapPolres"].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.dataset.ikuBound !== "1") {
          el.dataset.ikuBound = "1";
          el.addEventListener("change", () => {
            paintIkuMapCard();
            const viewIku = document.getElementById("viewIku");
            if (viewIku && !viewIku.classList.contains("hidden-section")) {
              paintIkuPage();
            }
          });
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
