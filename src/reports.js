const { query } = require("./db");
const store = require("./store");
const auditLogs = require("./auditLogs");

const REPORT_COLS =
  "id, user_id, officer, updated_by_id, updated_by_name, polda, polres, polda_key, kota, giat, " +
  "DATE_FORMAT(kegiatan_date, '%Y-%m-%d') AS kegiatan_date, tingkat, rawan, faktor, penyebab, " +
  "road, coord, detail, created_at, updated_at, legacy_id";

function asIso(value) {
  if (!value) return new Date().toISOString();
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? new Date().toISOString() : value.toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

function publicRow(row, photos, logs) {
  const kegiatan = row.kegiatan_date ? String(row.kegiatan_date).slice(0, 10) : "";
  return {
    id: Number(row.id),
    at: asIso(row.created_at),
    updatedAt: row.updated_at ? asIso(row.updated_at) : "",
    userId: row.user_id || "",
    officer: row.officer || "",
    updatedById: row.updated_by_id || "",
    updatedByName: row.updated_by_name || "",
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
    photos: Array.isArray(photos) ? photos : [],
    auditLogs: Array.isArray(logs) ? logs : []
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
  const ids = rows.map((row) => row.id);
  const [photos, logs] = await Promise.all([
    photosFor(ids),
    auditLogs.logsFor("report", ids)
  ]);
  return rows.map((row) => publicRow(row, photos.get(Number(row.id)) || [], logs.get(Number(row.id)) || []));
}

async function findById(id) {
  const rows = await query("SELECT " + REPORT_COLS + " FROM reports WHERE id = ? LIMIT 1", [id]);
  if (!rows[0]) return null;
  const [photos, logs] = await Promise.all([
    query("SELECT original_name, url FROM report_photos WHERE report_id = ? ORDER BY sort_order ASC, id ASC", [id]),
    auditLogs.logsFor("report", [id])
  ]);
  return publicRow(rows[0], photoRows(photos), logs.get(Number(id)) || []);
}

async function savePhotos(reportId, photos) {
  const listPhotos = Array.isArray(photos) ? photos.slice(0, 3) : [];
  for (let index = 0; index < listPhotos.length; index += 1) {
    await query(
      "INSERT INTO report_photos (report_id, original_name, url, sort_order) VALUES (?, ?, ?, ?)",
      [reportId, String(listPhotos[index].name || "").slice(0, 180), String(listPhotos[index].url || "").slice(0, 220), index]
    );
  }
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
  await savePhotos(id, input.photos);
  if (!input.skipAudit) {
    await auditLogs.record({
      entityType: "report",
      entityId: id,
      action: "create",
      actorUserId: userId || null,
      actorName: input.officer || "",
      actorRole: input.actorRole || "Operator",
      inputerUserId: userId || null,
      inputerName: input.officer || "",
      summary: input.auditSummary || "Input data awal"
    });
  }
  return findById(id);
}

async function update(id, input) {
  const existing = await findById(id);
  if (!existing) return null;
  const updaterId = input.updatedById ? String(input.updatedById).trim() : null;
  const updaterName = String(input.updatedByName || "").trim();
  await query(
    "UPDATE reports SET " +
      "giat = ?, kegiatan_date = ?, tingkat = ?, rawan = ?, faktor = ?, penyebab = ?, " +
      "road = ?, coord = ?, detail = ?, updated_by_id = ?, updated_by_name = ?, updated_at = CURRENT_TIMESTAMP " +
    "WHERE id = ?",
    [
      input.giat || "",
      input.kegiatanDate || null,
      input.tingkat || "",
      input.rawan || "",
      input.faktor || "",
      input.penyebab || "",
      input.road || "",
      input.coord || "",
      input.detail || "",
      updaterId,
      updaterName,
      id
    ]
  );
  if (Array.isArray(input.photos)) {
    await query("DELETE FROM report_photos WHERE report_id = ?", [id]);
    await savePhotos(id, input.photos);
  }
  await auditLogs.record({
    entityType: "report",
    entityId: id,
    action: "update",
    actorUserId: updaterId,
    actorName: updaterName,
    actorRole: input.actorRole || "Operator",
    inputerUserId: existing.userId || null,
    inputerName: existing.officer || "",
    summary: input.auditSummary || "Pembaruan data gangguan"
  });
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

module.exports = { list, findById, create, update, remove, importFromStore, publicRow };
