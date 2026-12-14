const FALLBACK_IMAGE = "/img/brand/arsy-news-fallback.svg";
const DEFAULT_BASE_URL = "https://lse.djalu.co.id/api/v1";
const DEFAULT_PROJECT_ID = "fc873a1e-5307-47fd-9967-1094d92cbde0";
const DEFAULT_TTL_MS = 180000;
const REQUEST_TIMEOUT_MS = 12000;
const MAX_FETCH_PAGES = 2;
const PAGE_LIMIT = 100;

const MONTHS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const PLATFORM_META = {
  WEBSITE: { label: "Berita Online", short: "Web", icon: "fa-newspaper", fmtIcon: "fa-globe", isVideo: false },
  YOUTUBE: { label: "YouTube", short: "YouTube", icon: "fa-brands fa-youtube", fmtIcon: "fa-clapperboard", isVideo: true },
  TIKTOK: { label: "TikTok", short: "TikTok", icon: "fa-brands fa-tiktok", fmtIcon: "fa-clapperboard", isVideo: true },
  INSTAGRAM: { label: "Instagram", short: "Instagram", icon: "fa-brands fa-instagram", fmtIcon: "fa-camera", isVideo: false },
  X: { label: "X (Twitter)", short: "X", icon: "fa-brands fa-x-twitter", fmtIcon: "fa-hashtag", isVideo: false },
  TWITTER: { label: "X (Twitter)", short: "X", icon: "fa-brands fa-x-twitter", fmtIcon: "fa-hashtag", isVideo: false },
  FACEBOOK: { label: "Facebook", short: "Facebook", icon: "fa-brands fa-facebook", fmtIcon: "fa-share-nodes", isVideo: false },
  THREADS: { label: "Threads", short: "Threads", icon: "fa-at", fmtIcon: "fa-hashtag", isVideo: false }
};

const TONE_CYCLE = ["kampanye", "edukasi", "zero", "info"];

let cache = {
  payload: null,
  expiresAt: 0,
  inFlight: null
};

function getConfig() {
  const baseUrl = String(process.env.LSE_API_BASE_URL || DEFAULT_BASE_URL).trim().replace(/\/+$/, "");
  const apiKey = String(process.env.LSE_API_KEY || "").trim();
  const projectId = String(process.env.LSE_PROJECT_ID || DEFAULT_PROJECT_ID).trim();
  const ttlMs = Math.max(15000, Number(process.env.LSE_CACHE_TTL_MS || DEFAULT_TTL_MS) || DEFAULT_TTL_MS);
  return { baseUrl, apiKey, projectId, ttlMs };
}

function slugifyKeyword(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "lainnya";
}

function titleCaseKeyword(value) {
  const raw = String(value || "").trim();
  if (!raw) return "Lainnya";
  return raw
    .split(/\s+/)
    .map((word) => {
      const lower = word.toLowerCase();
      if (lower === "polcil" || lower === "etle" || lower === "odol" || lower === "irsms") {
        return lower.toUpperCase();
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function toneForKeyword(keywordSlug, idx) {
  if (keywordSlug === "kecelakaan" || keywordSlug === "kerusuhan" || keywordSlug === "kemacetan") return "kampanye";
  if (keywordSlug.includes("school") || keywordSlug.includes("edukasi") || keywordSlug.includes("sahabat-anak") || keywordSlug.includes("polcil") || keywordSlug.includes("penerangan") || keywordSlug.includes("dikmaslantas")) return "edukasi";
  if (keywordSlug.includes("safety") || keywordSlug.includes("tertib") || keywordSlug.includes("polantas")) return "zero";
  return TONE_CYCLE[idx % TONE_CYCLE.length];
}

function formatDate(isoString, lang) {
  if (!isoString) return "";
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return "";
  const months = lang === "en" ? MONTHS_EN : MONTHS_ID;
  const day = String(dt.getDate()).padStart(2, "0");
  return day + " " + months[dt.getMonth()] + " " + dt.getFullYear();
}

function cleanText(value, maxLen) {
  const normalized = String(value || "")
    .replace(/\s+/g, " ")
    .trim();
  if (!maxLen || normalized.length <= maxLen) return normalized;
  return normalized.slice(0, maxLen - 1).trimEnd() + "…";
}

function sentimentCopy(sentiment) {
  const upper = String(sentiment || "NEUTRAL").toUpperCase();
  if (upper === "POSITIVE") return { id: "Positif", en: "Positive" };
  if (upper === "NEGATIVE") return { id: "Negatif", en: "Negative" };
  return { id: "Netral", en: "Neutral" };
}

function sanitizeImageUrl(url) {
  const raw = String(url || "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw) || raw.startsWith("/")) return raw;
  return "";
}

async function fetchJson(url, apiKey) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "X-API-Key": apiKey
      },
      signal: controller.signal
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error("LSE HTTP " + res.status + (body ? ": " + body.slice(0, 160) : ""));
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function extractMatchedKeywords(mention, projectId) {
  const matches = Array.isArray(mention && mention.project_matches) ? mention.project_matches : [];
  const exact = matches.find((pm) => pm && pm.project_id === projectId);
  const chosen = exact || matches[0];
  const list = chosen && Array.isArray(chosen.matched_keywords) ? chosen.matched_keywords : [];
  const seen = new Set();
  const out = [];
  list.forEach((kw) => {
    const clean = String(kw || "").trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(clean);
  });
  return out;
}

function mapMentionToItem(mention, projectId, keywordToneMap) {
  const platformKey = String(mention && mention.source_platform || "WEBSITE").toUpperCase();
  const platform = PLATFORM_META[platformKey] || PLATFORM_META.WEBSITE;
  const matchedKeywords = extractMatchedKeywords(mention, projectId);
  const primaryKeyword = matchedKeywords[0] || "umum";
  const primarySlug = slugifyKeyword(primaryKeyword);
  const primaryLabel = titleCaseKeyword(primaryKeyword);
  const catSlugs = matchedKeywords.length ? matchedKeywords.map(slugifyKeyword) : [primarySlug];
  const tone = keywordToneMap.get(primarySlug) || toneForKeyword(primarySlug, 0);

  const sourceImage = sanitizeImageUrl(mention && mention.image_url)
    || (Array.isArray(mention && mention.media_urls) ? sanitizeImageUrl(mention.media_urls[0]) : "");
  const photo = sourceImage || FALLBACK_IMAGE;

  const sourceName = cleanText(mention && (mention.source_name || mention.author_name || platform.label), 64) || platform.label;
  const rawTitle = cleanText(mention && mention.title, 220);
  const rawExcerpt = cleanText(mention && (mention.content_excerpt || mention.content_text), 380);
  const title = rawTitle || cleanText(rawExcerpt, 120) || "Update Berita ARSY";
  const summary = rawExcerpt || rawTitle || "Informasi pemantauan media dari sistem Social Listening Engine (LSE).";
  const publishedAt = (mention && (mention.published_at || mention.collected_at)) || "";
  const dateId = formatDate(publishedAt, "id") || "Terbaru";
  const dateEn = formatDate(publishedAt, "en") || "Latest";
  const sentiment = String((mention && (mention.effective_sentiment || mention.sentiment_label)) || "NEUTRAL").toUpperCase();
  const sentCopy = sentimentCopy(sentiment);
  const url = String((mention && mention.canonical_url) || "").trim();

  return {
    id: String(mention.id),
    cat: primarySlug,
    cats: catSlugs,
    keywords: matchedKeywords.map(titleCaseKeyword),
    catLabel: primaryLabel,
    chip: primaryLabel,
    badgeLabel: platform.short,
    badgeTone: tone,
    date: dateId,
    publishedAt,
    photo,
    hasSourceImage: Boolean(sourceImage),
    fallbackPhoto: FALLBACK_IMAGE,
    isVideo: platform.isVideo,
    icon: platform.icon,
    format: sourceName,
    fmtIcon: platform.fmtIcon,
    tag: sentCopy.id,
    sentiment,
    title,
    summary,
    ref: "LSE · " + sourceName,
    url,
    platform: platformKey,
    en: {
      catLabel: primaryLabel,
      chip: primaryLabel,
      badgeLabel: platform.short,
      date: dateEn,
      format: sourceName,
      tag: sentCopy.en,
      title,
      summary,
      ref: "LSE · " + sourceName
    }
  };
}

async function fetchLiveLseFeed() {
  const cfg = getConfig();
  if (!cfg.apiKey) {
    throw new Error("LSE_API_KEY belum dikonfigurasi di environment.");
  }

  let project = null;
  try {
    const projectsRes = await fetchJson(cfg.baseUrl + "/projects", cfg.apiKey);
    const projectList = Array.isArray(projectsRes && projectsRes.items) ? projectsRes.items : [];
    project = projectList.find((p) => p && p.id === cfg.projectId) || projectList[0] || null;
  } catch (err) {
    project = null;
  }

  const activeProjectId = (project && project.id) || cfg.projectId;
  const configuredKeywords = Array.isArray(project && project.include_keywords)
    ? project.include_keywords.map((k) => String(k || "").trim()).filter(Boolean)
    : [];

  const rawMentions = [];
  let totalReported = 0;
  for (let page = 0; page < MAX_FETCH_PAGES; page += 1) {
    const offset = page * PAGE_LIMIT;
    const url = cfg.baseUrl
      + "/mentions?project_id=" + encodeURIComponent(activeProjectId)
      + "&limit=" + PAGE_LIMIT
      + "&offset=" + offset;
    const pageData = await fetchJson(url, cfg.apiKey);
    if (page === 0) totalReported = Number(pageData && pageData.total) || 0;
    const rows = Array.isArray(pageData && pageData.items) ? pageData.items : [];
    rawMentions.push(...rows);
    if (rows.length < PAGE_LIMIT || rawMentions.length >= totalReported) break;
  }

  const seenIds = new Set();
  const deduped = [];
  rawMentions.forEach((m) => {
    if (!m || !m.id || seenIds.has(m.id)) return;
    seenIds.add(m.id);
    deduped.push(m);
  });

  // Sort newest first by published_at
  deduped.sort((a, b) => {
    const ta = new Date(a.published_at || a.collected_at || 0).getTime() || 0;
    const tb = new Date(b.published_at || b.collected_at || 0).getTime() || 0;
    return tb - ta;
  });

  // Build keyword stats & tone mapping
  const keywordCounts = new Map();
  const keywordLabels = new Map();
  configuredKeywords.forEach((kw) => {
    const slug = slugifyKeyword(kw);
    if (!keywordLabels.has(slug)) keywordLabels.set(slug, titleCaseKeyword(kw));
    if (!keywordCounts.has(slug)) keywordCounts.set(slug, 0);
  });

  deduped.forEach((m) => {
    const kws = extractMatchedKeywords(m, activeProjectId);
    kws.forEach((kw) => {
      const slug = slugifyKeyword(kw);
      if (!keywordLabels.has(slug)) keywordLabels.set(slug, titleCaseKeyword(kw));
      keywordCounts.set(slug, (keywordCounts.get(slug) || 0) + 1);
    });
  });

  // Order keyword tabs: keywords with mentions first (descending count), then remaining configured keywords
  const sortedKeywordSlugs = Array.from(keywordCounts.keys()).sort((a, b) => {
    const diff = (keywordCounts.get(b) || 0) - (keywordCounts.get(a) || 0);
    if (diff !== 0) return diff;
    return (keywordLabels.get(a) || a).localeCompare(keywordLabels.get(b) || b);
  });

  const keywordToneMap = new Map();
  sortedKeywordSlugs.forEach((slug, idx) => {
    keywordToneMap.set(slug, toneForKeyword(slug, idx));
  });

  const items = deduped.map((m) => mapMentionToItem(m, activeProjectId, keywordToneMap));

  // Only include tabs that have at least 1 mention (so user never clicks an empty tab),
  // plus "all" first.
  const activeKeywordTabs = sortedKeywordSlugs
    .filter((slug) => (keywordCounts.get(slug) || 0) > 0)
    .map((slug) => ({
      key: slug,
      label: keywordLabels.get(slug) || titleCaseKeyword(slug),
      tickerLabel: keywordLabels.get(slug) || titleCaseKeyword(slug),
      count: keywordCounts.get(slug) || 0,
      tone: keywordToneMap.get(slug) || "info"
    }));

  const tabs = [
    {
      key: "all",
      label: "Terbaru",
      labelEn: "Latest",
      tickerLabel: "Semua",
      tickerLabelEn: "All",
      count: items.length,
      tone: "info"
    },
    ...activeKeywordTabs
  ];

  return {
    ok: true,
    source: "lse",
    synced_at: new Date().toISOString(),
    project: {
      id: activeProjectId,
      name: (project && project.name) || "Arsy",
      keywords: configuredKeywords
    },
    fallback_image: FALLBACK_IMAGE,
    total_remote: totalReported || items.length,
    total: items.length,
    tabs,
    items
  };
}

async function getLseBerita(options) {
  const opts = options || {};
  const cfg = getConfig();
  const now = Date.now();
  const forceRefresh = Boolean(opts.refresh);

  if (!forceRefresh && cache.payload && cache.expiresAt > now) {
    return filterPayload(cache.payload, opts);
  }

  if (!cache.inFlight) {
    cache.inFlight = fetchLiveLseFeed()
      .then((payload) => {
        cache.payload = payload;
        cache.expiresAt = Date.now() + cfg.ttlMs;
        return payload;
      })
      .finally(() => {
        cache.inFlight = null;
      });
  }

  try {
    const fresh = await cache.inFlight;
    return filterPayload(fresh, opts);
  } catch (err) {
    if (cache.payload) {
      return filterPayload(Object.assign({}, cache.payload, { stale: true }), opts);
    }
    throw err;
  }
}

function filterPayload(payload, opts) {
  const keyword = String((opts && opts.keyword) || "").trim().toLowerCase();
  const limit = Number(opts && opts.limit) || 0;
  let items = payload.items || [];
  if (keyword && keyword !== "all") {
    const slug = slugifyKeyword(keyword);
    items = items.filter((row) => row.cat === slug || (Array.isArray(row.cats) && row.cats.includes(slug)));
  }
  if (limit > 0) {
    items = items.slice(0, limit);
  }
  return Object.assign({}, payload, {
    active_keyword: keyword || "all",
    count: items.length,
    items
  });
}

module.exports = {
  FALLBACK_IMAGE,
  getLseBerita
};
