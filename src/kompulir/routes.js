const express = require('express');
const users = require('../users');
const { query, ensureInfo, mapDbError } = require('./db');
const { CATEGORIES, LEVELS, isVisibleCategory, kompulirScopeSql } = require('./categories');
const { loadSourceSummary, loadSourceDetail, loadPeriodRows, loadMapHudSummary, loadMapHudPins, loadMapLakaPins, loadMapLakaPinDetail, loadIrsmsAccidentDetails, loadIrsmsAccidentCrosstab, loadIrsmsPolaOptions, loadIrsmsAnatomyOptions, ANATOMY_FILTER_FIELDS, loadWilayahCatalog, resolveRoadNameFromCoords, SOURCES } = require('./sources');
const { PERIODS, periodOf, filtersFor } = require('./periode');

const router = express.Router();

const cache = new Map();
const inflight = new Map();
const CACHE_MS = 20000;

function asyncRoute(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function summarize(rows, level, fillCategories = false) {
  let totalRows = 0;
  let sudah = 0;
  let belum = 0;
  const wilayah = new Set();
  const byKategori = new Map();
  const byWilayah = new Map();

  for (const row of rows) {
    const count = Number.isFinite(row.total_rows) ? row.total_rows : 0;
    totalRows += count;

    const status = String(row.status_kompulir || '').toLowerCase();
    if (status === 'sudah') sudah += 1;
    else if (status === 'belum') belum += 1;

    const wilayahKey = level === 'polda'
      ? (row.polda || '—')
      : `${row.polda || '—'}||${row.polres || '—'}`;
    const namaWilayah = level === 'polda'
      ? (row.polda || '—')
      : (row.polres ? `${row.polres} · ${row.polda}` : (row.polda || '—'));
    wilayah.add(wilayahKey);

    const kategori = row.kategori || '—';
    const kat = byKategori.get(kategori) || {
      kategori,
      total_rows: 0,
      sudah: 0,
      belum: 0,
    };
    kat.total_rows += count;
    if (status === 'sudah') kat.sudah += 1;
    else if (status === 'belum') kat.belum += 1;
    byKategori.set(kategori, kat);

    const wilayahRow = byWilayah.get(wilayahKey) || {
      nama: namaWilayah,
      total_rows: 0,
      sudah: 0,
      belum: 0,
    };
    wilayahRow.total_rows += count;
    if (status === 'sudah') wilayahRow.sudah += 1;
    else if (status === 'belum') wilayahRow.belum += 1;
    byWilayah.set(wilayahKey, wilayahRow);
  }

  if (fillCategories) {
    for (const name of CATEGORIES) {
      if (!byKategori.has(name)) {
        byKategori.set(name, { kategori: name, total_rows: 0, sudah: 0, belum: 0 });
      }
    }
  }

  const byKategoriList = [...byKategori.values()].sort((a, b) => b.total_rows - a.total_rows || a.kategori.localeCompare(b.kategori, 'id'));
  const byWilayahList = [...byWilayah.values()].sort((a, b) => b.total_rows - a.total_rows || a.nama.localeCompare(b.nama, 'id'));

  return {
    summary: {
      total_rows: totalRows,
      sudah,
      belum,
      entitas: rows.length,
      wilayah: wilayah.size,
    },
    by_kategori: byKategoriList,
    by_wilayah: byWilayahList,
    chart_mode: byKategoriList.length > 1 ? 'kategori' : 'wilayah',
  };
}

async function loadKompulir(tanggal, kategori, level, force = false) {
  const key = `${tanggal}|${kategori ?? ''}|${level}`;
  if (force) cache.delete(key);
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  if (inflight.has(key)) return inflight.get(key);

  const pending = (async () => {
    const started = Date.now();
    const result = await query(
      `SELECT year_month,
              to_char(tanggal, 'YYYY-MM-DD') AS tanggal,
              polda,
              polres,
              tabel_name,
              kategori,
              total_rows,
              status_kompulir
         FROM get_daily_kompulir($1::date, $2::text, $3::text)
        WHERE ${kompulirScopeSql()}`,
      [tanggal, kategori, level]
    );

    const rows = result.rows.map((row) => {
      const total = Number(row.total_rows);
      return {
        year_month: row.year_month,
        tanggal: row.tanggal,
        polda: row.polda,
        polres: row.polres,
        tabel_name: row.tabel_name,
        kategori: row.kategori,
        total_rows: Number.isFinite(total) ? total : 0,
        status_kompulir: row.status_kompulir,
      };
    });

    const info = await ensureInfo();
    const aggregated = summarize(rows, level, !kategori);
    const value = {
      filters: filtersFor(periodOf('harian', tanggal), {
        tanggal,
        kategori: kategori ?? 'ALL',
        level,
      }),
      source: {
        database: info.database,
        schema_requested: info.schemaRequested,
        schema_active: info.schemaActive,
        function: info.functionName,
        note: info.note,
      },
      ...aggregated,
      rows,
      elapsed_ms: Date.now() - started,
      generated_at: new Date().toISOString(),
    };

    cache.set(key, { expires: Date.now() + CACHE_MS, value });
    console.log(
      `[kompulir] ${tanggal} kategori=${kategori ?? 'ALL'} level=${level} ` +
        `rows=${rows.length} ${value.elapsed_ms}ms`
    );
    return value;
  })().finally(() => {
    inflight.delete(key);
  });

  inflight.set(key, pending);
  return pending;
}

function entityKey(row, level) {
  const polres = level === 'polda' ? '' : String(row.polres || '').replace(/\s+/g, ' ').trim().toUpperCase();
  const polda = String(row.polda || '').replace(/\s+/g, ' ').trim().toUpperCase();
  const kategori = String(row.kategori || '').trim().toUpperCase();
  return `${polda}|${polres}|${kategori}`;
}

function mergePeriodRows(skeleton, periodRows, level, endDate) {
  const map = new Map();
  skeleton.forEach((row) => {
    map.set(entityKey(row, level), {
      tanggal: endDate,
      polda: row.polda || '—',
      polres: level === 'polda' ? '' : (row.polres || ''),
      tabel_name: row.tabel_name || '',
      kategori: row.kategori,
      total_rows: 0,
      status_kompulir: 'belum',
    });
  });
  periodRows.forEach((row) => {
    const key = entityKey(row, level);
    const existing = map.get(key);
    if (existing) {
      existing.total_rows += row.total_rows;
      existing.status_kompulir = existing.total_rows > 0 ? 'sudah' : 'belum';
      return;
    }
    map.set(key, {
      tanggal: endDate,
      polda: row.polda || '—',
      polres: level === 'polda' ? '' : (row.polres || ''),
      tabel_name: '',
      kategori: row.kategori,
      total_rows: row.total_rows,
      status_kompulir: row.total_rows > 0 ? 'sudah' : 'belum',
    });
  });
  return [...map.values()];
}

async function loadSkeleton(tanggal, kategori, level) {
  const result = await query(
    `SELECT polda, polres, tabel_name, kategori
       FROM get_daily_kompulir($1::date, $2::text, $3::text)
      WHERE ${kompulirScopeSql()}`,
    [tanggal, kategori, level]
  );
  return result.rows;
}

async function loadPeriod(tanggal, kategori, level, periode, force = false) {
  const span = periodOf(periode, tanggal);
  const key = `periode|${span.periode}|${span.start}|${span.end}|${kategori ?? ''}|${level}`;
  if (force) cache.delete(key);
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  if (inflight.has(key)) return inflight.get(key);

  const pending = (async () => {
    const started = Date.now();
    const [rowsAll, previousRows, skeleton] = await Promise.all([
      loadPeriodRows(span.start, span.end, level),
      loadPeriodRows(span.previousStart, span.previousEnd, level),
      loadSkeleton(tanggal, kategori, level),
    ]);
    const match = (row) => !kategori || String(row.kategori).toUpperCase() === kategori.toUpperCase();
    const periodRows = rowsAll.filter(match);
    const scope = skeleton.filter(match);
    const rows = mergePeriodRows(scope, periodRows, level, span.end);
    const previousMerged = mergePeriodRows(scope, previousRows.filter(match), level, span.previousEnd);
    const previousSummary = summarize(previousMerged, level, false);
    const info = await ensureInfo();
    const aggregated = summarize(rows, level, !kategori);
    const value = {
      filters: filtersFor(span, {
        tanggal,
        kategori: kategori ?? 'ALL',
        level,
      }),
      comparison: {
        total: aggregated.summary.total_rows,
        previous: previousSummary.summary.total_rows,
        sudah: aggregated.summary.sudah,
        previousSudah: previousSummary.summary.sudah,
        belum: aggregated.summary.belum,
        previousBelum: previousSummary.summary.belum,
      },
      source: {
        database: info.database,
        schema_requested: info.schemaRequested,
        schema_active: info.schemaActive,
        function: info.functionName,
        note: 'Agregat rentang tanggal dari tabel sumber.',
      },
      ...aggregated,
      rows,
      elapsed_ms: Date.now() - started,
      generated_at: new Date().toISOString(),
    };
    cache.set(key, { expires: Date.now() + CACHE_MS * 6, value });
    console.log(
      `[periode] ${span.periode} ${span.start}..${span.end} vs ${span.previousStart}..${span.previousEnd} ` +
        `kategori=${kategori ?? 'ALL'} level=${level} rows=${rows.length} ${value.elapsed_ms}ms`
    );
    return value;
  })().finally(() => {
    inflight.delete(key);
  });

  inflight.set(key, pending);
  return pending;
}

function readRange(req, fallback) {
  const mulai = String(req.query.mulai || req.query.tanggal || fallback).trim();
  const sampai = String(req.query.sampai || req.query.tanggal || mulai).trim();
  if (!isValidDate(mulai) || !isValidDate(sampai) || mulai > sampai) return null;
  return { mulai, sampai };
}

router.get('/health', asyncRoute(async (req, res) => {
  const info = await ensureInfo();
  await query('SELECT 1 AS ok');
  res.json({
    ok: true,
    database: info.database,
    schema_requested: info.schemaRequested,
    schema_active: info.schemaActive,
    function: info.functionName,
    note: info.note,
    today: info.today,
  });
}));

router.get('/meta', asyncRoute(async (req, res) => {
  const info = await ensureInfo();
  res.json({
    today: info.today,
    categories: CATEGORIES,
    levels: LEVELS,
    database: info.database,
    schema_requested: info.schemaRequested,
    schema_active: info.schemaActive,
    function: info.functionName,
    note: info.note,
  });
}));

function sourceLevel(value) {
  const level = String(value || 'polres').trim().toLowerCase();
  return LEVELS.includes(level) ? level : null;
}

async function cachedSource(key, loader) {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  if (inflight.has(key)) return inflight.get(key);
  const job = Promise.resolve()
    .then(loader)
    .then((value) => {
      cache.set(key, { value, expires: Date.now() + CACHE_MS });
      inflight.delete(key);
      return value;
    })
    .catch((err) => {
      inflight.delete(key);
      throw err;
    });
  inflight.set(key, job);
  return job;
}

router.get('/kompulir/sumber/detail', asyncRoute(async (req, res) => {
  const info = await ensureInfo();
  const range = readRange(req, info.today);
  const level = sourceLevel(req.query.level);
  const key = String(req.query.kategori || '').trim().toUpperCase();
  if (!range) {
    return res.status(400).json({
      error: 'Parameter tanggal tidak valid',
      detail: 'Gunakan format YYYY-MM-DD, contoh 2026-11-25.',
    });
  }
  if (!level) {
    return res.status(400).json({
      error: 'Parameter level tidak valid',
      detail: 'Gunakan polres atau polda.',
    });
  }
  if (!isVisibleCategory(key) || !SOURCES.some((item) => item.key === key)) {
    return res.status(400).json({
      error: 'Parameter kategori tidak dikenal',
      detail: 'Pilih salah satu kategori sumber.',
    });
  }
  const category = await cachedSource(
    `sumber-detail|${range.mulai}|${range.sampai}|${level}|${key}`,
    () => loadSourceDetail(range.mulai, range.sampai, level, key)
  );
  res.json({ tanggal: range.sampai, mulai: range.mulai, sampai: range.sampai, level, category });
}));

function mapFilterRange(year, month) {
  const y = Number(year);
  if (!Number.isInteger(y) || y < 2000 || y > 2100) return null;
  if (!month || month === 'all' || month === 'Semua') {
    return { start: `${y}-01-01`, end: `${y}-12-31` };
  }
  const m = Number(month);
  if (!Number.isInteger(m) || m < 1 || m > 12) return null;
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const mm = String(m).padStart(2, '0');
  return { start: `${y}-${mm}-01`, end: `${y}-${mm}-${String(last).padStart(2, '0')}` };
}

router.get('/kompulir/wilayah', asyncRoute(async (req, res) => {
  const payload = await cachedSource('wilayah-polda-polres', loadWilayahCatalog);
  res.json(payload);
}));

router.get('/kompulir/map-summary', asyncRoute(async (req, res) => {
  const year = String(req.query.year || '').trim();
  const month = String(req.query.month || 'all').trim() || 'all';
  const polda = String(req.query.polda || 'all').trim() || 'all';
  const polres = String(req.query.polres || 'all').trim() || 'all';
  const range = mapFilterRange(year, month);
  if (!range) {
    return res.status(400).json({
      error: 'Parameter tahun/bulan tidak valid',
      detail: 'Gunakan year=YYYY dan month=all atau 1–12.',
    });
  }
  const payload = await cachedSource(
    `map-hud|${range.start}|${range.end}|${polda}|${polres}`,
    () => loadMapHudSummary({
      start: range.start,
      end: range.end,
      polda,
      polres,
    })
  );
  res.json({
    ...payload,
    year: Number(year),
    month,
    polda,
    polres,
  });
}));

router.get('/kompulir/laka-pins', asyncRoute(async (req, res) => {
  const year = String(req.query.year || '').trim();
  const month = String(req.query.month || 'all').trim() || 'all';
  const polda = String(req.query.polda || 'all').trim() || 'all';
  const polres = String(req.query.polres || 'all').trim() || 'all';
  const range = mapFilterRange(year, month);
  if (!range) {
    return res.status(400).json({
      error: 'Parameter tahun/bulan tidak valid',
      detail: 'Gunakan year=YYYY dan month=all atau 1–12.',
    });
  }
  const payload = await cachedSource(
    `laka-pins|${range.start}|${range.end}|${polda}|${polres}`,
    () => loadMapLakaPins({
      start: range.start,
      end: range.end,
      polda,
      polres,
    })
  );
  res.json({
    ...payload,
    year: Number(year),
    month,
    polda,
    polres,
  });
}));

router.get('/kompulir/road-name', asyncRoute(async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) < 0.000001 || Math.abs(lng) < 0.000001) {
    return res.status(400).json({ error: 'Koordinat tidak valid' });
  }
  const result = await resolveRoadNameFromCoords(lat, lng);
  res.json({ ok: true, road: result.road || '', source: result.source || '' });
}));

router.get('/kompulir/laka-pin/:id', asyncRoute(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id) || id <= 0) {
    return res.status(400).json({ error: 'ID titik laka tidak valid' });
  }
  const detail = await cachedSource(`laka-pin|${id}`, () => loadMapLakaPinDetail(id));
  if (!detail) {
    return res.status(404).json({ error: 'Titik kecelakaan tidak ditemukan' });
  }
  res.json({ ok: true, detail });
}));

async function resolveAccidentScope(req) {
  let polda = String(req.query.polda || 'all').trim() || 'all';
  let polres = String(req.query.polres || 'all').trim() || 'all';
  const user = await users.currentPublicUser(req).catch(() => null);
  let scopeLevel = 'nasional';
  if (user && user.role !== 'Admin' && user.cakupan !== 'nasional') {
    if (user.cakupan === 'provinsi') {
      scopeLevel = 'provinsi';
      polda = user.polda || user.provinsi || polda;
    } else {
      scopeLevel = 'kota';
      polda = user.polda || user.provinsi || polda;
      polres = user.kota || polres;
    }
  }
  return { polda, polres, scopeLevel };
}

router.get('/kompulir/laka-details', asyncRoute(async (req, res) => {
  const nowYear = String(new Date().getFullYear());
  const year = String(req.query.year || nowYear).trim();
  const month = String(req.query.month || 'all').trim() || 'all';
  const tingkat = String(req.query.tingkat || 'all').trim().toLowerCase() || 'all';
  const search = String(req.query.search || '').trim();
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(100, Math.max(5, Number(req.query.pageSize) || 5));

  const range = mapFilterRange(year, month);
  if (!range) {
    return res.status(400).json({
      error: 'Parameter tahun/bulan tidak valid',
      detail: 'Gunakan year=YYYY dan month=all atau 1–12.',
    });
  }

  const { polda, polres, scopeLevel } = await resolveAccidentScope(req);

  const cacheKey = `laka-details|${range.start}|${range.end}|${polda}|${polres}|${tingkat}|${search}|${page}|${pageSize}`;
  const payload = await cachedSource(cacheKey, () => loadIrsmsAccidentDetails({
    start: range.start,
    end: range.end,
    polda,
    polres,
    tingkat,
    search,
    page,
    pageSize,
  }));

  res.json({
    ...payload,
    year: Number(year),
    month,
    polda,
    polres,
    tingkat,
    search,
    scope: {
      level: scopeLevel,
      polda,
      polres,
    },
  });
}));

router.get('/kompulir/laka-crosstab', asyncRoute(async (req, res) => {
  const nowYear = String(new Date().getFullYear());
  const year = String(req.query.year || nowYear).trim();
  const month = String(req.query.month || 'all').trim() || 'all';
  const rawStart = String(req.query.startDate || '').trim();
  const rawEnd = String(req.query.endDate || '').trim();
  const tingkat = String(req.query.tingkat || 'all').trim().toLowerCase() || 'all';
  const rowDim = String(req.query.rowDim || 'usia').trim();
  const colDim = String(req.query.colDim || 'jenis_kelamin').trim();
  const ageMin = String(req.query.ageMin || '').trim();
  const ageMax = String(req.query.ageMax || '').trim();
  const gender = String(req.query.gender || 'all').trim() || 'all';
  const vehicle = String(req.query.vehicle || 'all').trim() || 'all';
  const sim = String(req.query.sim || 'all').trim() || 'all';
  const pola = String(req.query.pola || '').trim();

  let range = null;
  if (rawStart || rawEnd) {
    const s = rawStart || rawEnd;
    const e = rawEnd || rawStart;
    if (!isValidDate(s) || !isValidDate(e)) {
      return res.status(400).json({
        error: 'Range tanggal tidak valid',
        detail: 'Gunakan format YYYY-MM-DD pada startDate dan endDate.',
      });
    }
    range = s <= e ? { start: s, end: e } : { start: e, end: s };
  } else {
    range = mapFilterRange(year, month);
    if (!range) {
      return res.status(400).json({
        error: 'Parameter tahun/bulan tidak valid',
        detail: 'Gunakan year=YYYY dan month=all atau 1–12.',
      });
    }
  }

  const anatomyKeys = Object.keys(ANATOMY_FILTER_FIELDS);
  const anatomy = {};
  anatomyKeys.forEach((key) => {
    const raw = req.query[key];
    const val = raw !== undefined && raw !== null ? String(raw) : 'all';
    anatomy[key] = val.trim() ? val : 'all';
  });
  const anatomyCacheKey = anatomyKeys.map((k) => `${k}=${anatomy[k]}`).join('&');

  const { polda, polres, scopeLevel } = await resolveAccidentScope(req);
  const cacheKey = `laka-crosstab|${range.start}|${range.end}|${polda}|${polres}|${tingkat}|${rowDim}|${colDim}|${ageMin}|${ageMax}|${gender}|${vehicle}|${sim}|${pola}|${anatomyCacheKey}`;
  const payload = await cachedSource(cacheKey, () => loadIrsmsAccidentCrosstab({
    start: range.start,
    end: range.end,
    polda,
    polres,
    tingkat,
    rowDim,
    colDim,
    ageMin,
    ageMax,
    gender,
    vehicle,
    sim,
    pola,
    anatomy,
  }));

  res.json({
    ...payload,
    year: Number(year),
    month,
    startDate: range.start,
    endDate: range.end,
    polda,
    polres,
    tingkat,
    scope: {
      level: scopeLevel,
      polda,
      polres,
    },
  });
}));

router.get('/kompulir/laka-pola', asyncRoute(async (_req, res) => {
  const payload = await cachedSource('laka-pola-options', loadIrsmsPolaOptions);
  res.json(payload);
}));

router.get('/kompulir/laka-anatomy-options', asyncRoute(async (_req, res) => {
  const payload = await loadIrsmsAnatomyOptions();
  res.json(payload);
}));

router.get('/kompulir/map-pins', asyncRoute(async (req, res) => {
  const year = String(req.query.year || '').trim();
  const month = String(req.query.month || 'all').trim() || 'all';
  const polda = String(req.query.polda || 'all').trim() || 'all';
  const polres = String(req.query.polres || 'all').trim() || 'all';
  const range = mapFilterRange(year, month);
  if (!range) {
    return res.status(400).json({
      error: 'Parameter tahun/bulan tidak valid',
      detail: 'Gunakan year=YYYY dan month=all atau 1–12.',
    });
  }
  const payload = await cachedSource(
    `map-pins|${range.start}|${range.end}|${polda}|${polres}`,
    () => loadMapHudPins({
      start: range.start,
      end: range.end,
      polda,
      polres,
    })
  );
  res.json({
    ...payload,
    year: Number(year),
    month,
    polda,
    polres,
  });
}));

router.get('/kompulir/sumber', asyncRoute(async (req, res) => {
  const info = await ensureInfo();
  const range = readRange(req, info.today);
  if (!range) {
    return res.status(400).json({
      error: 'Parameter tanggal tidak valid',
      detail: 'Gunakan format YYYY-MM-DD, contoh 2026-11-25.',
    });
  }

  const categories = await cachedSource(
    `sumber|${range.mulai}|${range.sampai}`,
    () => loadSourceSummary(range.mulai, range.sampai)
  );
  res.json({ tanggal: range.sampai, mulai: range.mulai, sampai: range.sampai, categories });
}));

router.get('/kompulir', asyncRoute(async (req, res) => {
  const info = await ensureInfo();
  const tanggal = String(req.query.tanggal || info.today).trim();

  if (!isValidDate(tanggal)) {
    return res.status(400).json({
      error: 'Parameter tanggal tidak valid',
      detail: 'Gunakan format YYYY-MM-DD, contoh 2026-11-25.',
    });
  }

  const rawLevel = String(req.query.level || 'polres').trim().toLowerCase();
  if (!LEVELS.includes(rawLevel)) {
    return res.status(400).json({
      error: 'Parameter level tidak valid',
      detail: 'Gunakan polres atau polda.',
    });
  }

  const rawKategori = String(req.query.kategori || '').trim();
  let kategori = null;
  if (rawKategori && !['ALL', 'SEMUA', 'SEMUA KATEGORI'].includes(rawKategori.toUpperCase())) {
    const match = CATEGORIES.find((item) => item.toUpperCase() === rawKategori.toUpperCase());
    if (!match) {
      return res.status(400).json({
        error: 'Parameter kategori tidak dikenal',
        detail: 'Pilih ALL atau salah satu kategori yang tersedia.',
      });
    }
    kategori = match;
  }

  const rawPeriode = String(req.query.periode || 'harian').trim().toLowerCase();
  if (!PERIODS.includes(rawPeriode)) {
    return res.status(400).json({
      error: 'Parameter periode tidak valid',
      detail: 'Gunakan harian, bulanan, semester, atau tahunan.',
    });
  }

  const refresh = req.query.refresh === '1';
  const payload = rawPeriode === 'harian'
    ? await loadKompulir(tanggal, kategori, rawLevel, refresh)
    : await loadPeriod(tanggal, kategori, rawLevel, rawPeriode, refresh);
  res.json(payload);
}));

router.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  console.error('[api]', err.message);
  const mapped = mapDbError(err);
  res.status(mapped.status).json(mapped.body);
});

module.exports = router;
