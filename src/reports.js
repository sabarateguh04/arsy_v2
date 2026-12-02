const { query } = require("./db");
const store = require("./store");

const REPORT_COLS =
  "id, user_id, officer, polda, polres, polda_key, kota, giat, " +
  "DATE_FORMAT(kegiatan_date, '%Y-%m-%d') AS kegiatan_date, tingkat, rawan, faktor, penyebab, " +
  "road, coord, detail, created_at, legacy_id";

function asIso(value) {
  if (!value) return new Date().toISOString();
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? new Date().toISOString() : value.toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

function publicRow(row, photos) {
  const kegiatan = row.kegiatan_date ? String(row.kegiatan_date).slice(0, 10) : "";
  return {
    id: Number(row.id),
    at: asIso(row.created_at),
    userId: row.user_id || "",
    officer: row.officer || "",
    polda: row.polda || "",
    polres: row.polres || "",
    poldaKey: row.polda_key || "",
    kota: row.kota || "",
    giat: row.giat || "",
    kegiatanDate: kegiatan === "null" ? "" : kegiatan,
    tingkat: row.tingkat || "",
    rawan: row.rawan || "",
    faktor: row.faktor || "",
    penyebab: row.penyebab || "",
    road: row.road || "",
    coord: row.coord || "",
    detail: row.detail || "",
    photos: Array.isArray(photos) ? photos : []
  };
}

function photoRows(rows) {
  return (rows || []).map((row) => ({ name: row.original_name || "", url: row.url || "" }));
}

async function photosFor(ids) {
  if (!ids.length) return new Map();
  const rows = await query(
    "SELECT report_id, original_name, url FROM report_photos WHERE report_id IN (?) ORDER BY sort_order ASC, id ASC",
    [ids]
  );
  const map = new Map();
  for (const row of rows) {
    const id = Number(row.report_id);
    if (!map.has(id)) map.set(id, []);
    map.get(id).push({ name: row.original_name || "", url: row.url || "" });
  }
  return map;
}

async function list() {
  const rows = await query("SELECT " + REPORT_COLS + " FROM reports ORDER BY created_at DESC, id DESC");
  const photos = await photosFor(rows.map((row) => row.id));
  return rows.map((row) => publicRow(row, photos.get(Number(row.id)) || []));
}

async function findById(id) {
  const rows = await query("SELECT " + REPORT_COLS + " FROM reports WHERE id = ? LIMIT 1", [id]);
  if (!rows[0]) return null;
  const photos = await query(
    "SELECT original_name, url FROM report_photos WHERE report_id = ? ORDER BY sort_order ASC, id ASC",
    [id]
  );
  return publicRow(rows[0], photoRows(photos));
}

async function create(input) {
  const userId = input.userId ? String(input.userId).trim() : "";
  const cols = [
    "user_id", "officer", "polda", "polres", "polda_key", "kota", "giat", "kegiatan_date",
    "tingkat", "rawan", "faktor", "penyebab", "road", "coord", "detail", "legacy_id"
  ];
  const values = [
    userId || null,
    input.officer || "",
    input.polda || "",
    input.polres || "",
    input.poldaKey || "",
    input.kota || "",
    input.giat || "",
    input.kegiatanDate || null,
    input.tingkat || "",
    input.rawan || "",
    input.faktor || "",
    input.penyebab || "",
    input.road || "",
    input.coord || "",
    input.detail || "",
    input.legacyId || null
  ];
  if (input.at) {
    const at = new Date(input.at);
    if (!Number.isNaN(at.getTime())) {
      cols.push("created_at");
      values.push(at);
    }
  }
  const result = await query(
    "INSERT INTO reports (" + cols.join(", ") + ") VALUES (" + cols.map(() => "?").join(", ") + ")",
    values
  );
  const id = result.insertId;
  const photos = Array.isArray(input.photos) ? input.photos.slice(0, 3) : [];
  for (let index = 0; index < photos.length; index += 1) {
    await query(
      "INSERT INTO report_photos (report_id, original_name, url, sort_order) VALUES (?, ?, ?, ?)",
      [id, String(photos[index].name || "").slice(0, 180), String(photos[index].url || "").slice(0, 220), index]
    );
  }
  return findById(id);
}

async function remove(id) {
  const row = await findById(id);
  if (!row) return null;
  await query("DELETE FROM reports WHERE id = ?", [id]);
  return row;
}

async function importFromStore() {
  let data;
  try {
    data = store.read();
  } catch (error) {
    return 0;
  }
  const incoming = Array.isArray(data.reports) ? data.reports : [];
  if (!incoming.length) return 0;
  let imported = 0;
  for (const row of incoming) {
    const legacyId = Number(row.id) || null;
    if (legacyId) {
      const found = await query("SELECT id FROM reports WHERE legacy_id = ? LIMIT 1", [legacyId]);
      if (found.length) continue;
    }
    let userId = row.userId ? String(row.userId).trim() : "";
    if (userId) {
      const exists = await query("SELECT id FROM users WHERE id = ? LIMIT 1", [userId]);
      if (!exists.length) userId = "";
    }
    const photos = Array.isArray(row.photos)
      ? row.photos.slice(0, 3).map((photo) => ({
        name: String((photo && photo.name) || "").slice(0, 180),
        url: String((photo && photo.url) || "").slice(0, 220)
      })).filter((photo) => photo.url)
      : [];
    await create({
      userId,
      officer: row.officer,
      polda: row.polda,
      polres: row.polres,
      poldaKey: row.poldaKey,
      kota: row.kota,
      giat: row.giat,
      kegiatanDate: row.kegiatanDate || "",
      tingkat: row.tingkat,
      rawan: row.rawan,
      faktor: row.faktor,
      penyebab: row.penyebab,
      road: row.road,
      coord: row.coord,
      detail: row.detail,
      photos,
      at: row.at,
      legacyId
    });
    imported += 1;
  }
  await store.update((next) => {
    next.reports = [];
  });
  return imported;
}

module.exports = { list, findById, create, remove, importFromStore, publicRow };
