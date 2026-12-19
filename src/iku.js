/**
 * IKU (Indikator Kinerja Utama) DITKAMSEL — SM-Connect API Client & Cache.
 *
 * Sumber data:
 *   1. Road Safety Index (RSI) -> GET /api/gateway/open/iku-rsi
 *   2. Publikasi Media / Edukasi -> GET /api/gateway/open/iku-publikasi-media
 *   3. Rasio Interaksi / Feedback Masyarakat -> sementara tetap memakai data dummy.
 */

const DEFAULT_BASE_URL = "http://127.0.0.1:8200";
const DEFAULT_API_KEY = "";
const DEFAULT_LSE_BASE_URL = "https://lse.djalu.co.id/api/v1";
const DEFAULT_TTL_MS = 300000; // 5 menit
const REQUEST_TIMEOUT_MS = 70000;
const LSE_TIMEOUT_MS = 15000;

const cache = new Map();
const inflight = new Map();

function baseUrl() {
  return String(process.env.SM_CONNECT_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
}

function apiKey() {
  return String(process.env.SM_CONNECT_API_KEY || DEFAULT_API_KEY).trim();
}

function ttlMs() {
  const n = Number(process.env.IKU_CACHE_TTL_MS || DEFAULT_TTL_MS);
  return Number.isFinite(n) && n >= 5000 ? n : DEFAULT_TTL_MS;
}

function normalizeYear(raw) {
  const n = Number(raw);
  if (Number.isInteger(n) && n >= 2020 && n <= 2035) return n;
  return new Date().getFullYear();
}

function normalizeMonth(raw) {
  const text = String(raw || "all").trim().toLowerCase();
  if (!text || text === "all" || text === "semua" || text === "0") return "all";
  const n = Number(text);
  if (Number.isInteger(n) && n >= 1 && n <= 12) return String(n);
  return "all";
}

function normalizePolda(raw) {
  const text = String(raw || "all").trim();
  if (!text || text.toLowerCase() === "all" || text.toLowerCase() === "semua") return "all";
  return text;
}

function normalizePolres(raw) {
  const text = String(raw || "all").trim();
  if (!text || text.toLowerCase() === "all" || text.toLowerCase() === "semua") return "all";
  return text;
}

async function fetchGateway(slug, params) {
  const url = new URL(baseUrl() + "/api/gateway/open/" + slug);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v) !== "") {
      url.searchParams.set(k, String(v));
    }
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
        "X-API-Key": apiKey(),
      },
      signal: controller.signal,
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
    if (!res.ok) {
      const msg = (json && (json.detail || json.message || json.error)) || ("HTTP " + res.status);
      throw new Error(`SM-Connect ${slug} gagal: ${msg}`);
    }
    return json;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchLseInteractions(params) {
  const lseKey = String(process.env.LSE_API_KEY || "").trim();
  if (!lseKey) return null;
  const lseBase = String(process.env.LSE_API_BASE_URL || DEFAULT_LSE_BASE_URL).replace(/\/+$/, "");
  const url = new URL(lseBase + "/iku-interactions");
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v) !== "") {
      url.searchParams.set(k, String(v));
    }
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), LSE_TIMEOUT_MS);
  try {
    const res = await fetch(url.toString(), {
      method: "GET",
      headers: { Accept: "application/json", "X-API-Key": lseKey },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    return json && json.success ? json : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function getIkuData(rawParams = {}) {
  const tahun = normalizeYear(rawParams.tahun || rawParams.year);
  const bulan = normalizeMonth(rawParams.bulan || rawParams.month);
  const polda = normalizePolda(rawParams.polda);
  const polres = normalizePolres(rawParams.polres);
  const key = `${tahun}|${bulan}|${polda.toLowerCase()}|${polres.toLowerCase()}`;

  const now = Date.now();
  const hit = cache.get(key);
  if (hit && hit.expiresAt > now) {
    return Object.assign({}, hit.data, { cached: true });
  }

  if (inflight.has(key)) {
    return inflight.get(key);
  }

  const job = (async () => {
    const queryParams = { tahun, bulan, polda, polres };
    const [rsiResult, pubResult, intResult] = await Promise.allSettled([
      fetchGateway("iku-rsi", queryParams),
      fetchGateway("iku-publikasi-media", queryParams),
      fetchLseInteractions(queryParams),
    ]);

    const rsi = rsiResult.status === "fulfilled" ? rsiResult.value : null;
    const publikasi = pubResult.status === "fulfilled" ? pubResult.value : null;
    const interaksi = intResult.status === "fulfilled" ? intResult.value : null;
    const errors = {};
    if (rsiResult.status === "rejected") errors.rsi = rsiResult.reason.message;
    if (pubResult.status === "rejected") errors.publikasi = pubResult.reason.message;

    const payload = {
      ok: Boolean(rsi || publikasi),
      filters: { tahun, bulan, polda, polres },
      rsi,
      publikasi,
      interaksi,
      errors: Object.keys(errors).length ? errors : null,
      fetched_at: new Date().toISOString(),
    };

    if (rsi && publikasi) {
      cache.set(key, { data: payload, expiresAt: Date.now() + ttlMs() });
    }
    return payload;
  })();

  inflight.set(key, job);
  try {
    return await job;
  } finally {
    inflight.delete(key);
  }
}

module.exports = { getIkuData };
