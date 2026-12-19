const { query } = require("./db");

const COLS =
  "id, user_id, officer, polda, polres, polda_key, kota, kategori, nama_objek, jenis_fasilitas, " +
  "status_pantau, DATE_FORMAT(tanggal_data, '%Y-%m-%d') AS tanggal_data, jam_operasional, " +
  "kapasitas_orang, kapasitas_parkir, pengelola, kontak_pengelola, road, coord, detail, created_at, updated_at";

const VALID_CATEGORIES = new Set(["obvit", "wisata", "ibadah"]);

function normalizeCategory(value) {
  const key = String(value || "").trim().toLowerCase();
  return VALID_CATEGORIES.has(key) ? key : "";
}

function asIso(value) {
  if (!value) return new Date().toISOString();
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? new Date().toISOString() : value.toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

function nullableInt(value) {
  if (value === "" || value == null) return null;
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function publicRow(row, photos) {
  const tanggal = row.tanggal_data ? String(row.tanggal_data).slice(0, 10) : "";
  return {
    id: Number(row.id),
    at: asIso(row.created_at),
    updatedAt: asIso(row.updated_at || row.created_at),
    userId: row.user_id || "",
    officer: row.officer || "",
    polda: row.polda || "",
    polres: row.polres || "",
    poldaKey: row.polda_key || "",
    kota: row.kota || "",
    kategori: normalizeCategory(row.kategori) || "obvit",
    namaObjek: row.nama_objek || "",
    jenisFasilitas: row.jenis_fasilitas || "",
    statusPantau: row.status_pantau || "Aktif Normal",
    tanggalData: tanggal === "null" ? "" : tanggal,
    jamOperasional: row.jam_operasional || "",
    kapasitasOrang: row.kapasitas_orang == null ? null : Number(row.kapasitas_orang),
    kapasitasParkir: row.kapasitas_parkir == null ? null : Number(row.kapasitas_parkir),
    pengelola: row.pengelola || "",
    kontakPengelola: row.kontak_pengelola || "",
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
    "SELECT object_id, original_name, url FROM strategic_object_photos WHERE object_id IN (?) ORDER BY sort_order ASC, id ASC",
    [ids]
  );
  const map = new Map();
  for (const row of rows) {
    const id = Number(row.object_id);
    if (!map.has(id)) map.set(id, []);
    map.get(id).push({ name: row.original_name || "", url: row.url || "" });
  }
  return map;
}

async function list() {
  const rows = await query("SELECT " + COLS + " FROM strategic_objects ORDER BY created_at DESC, id DESC");
  const photos = await photosFor(rows.map((row) => row.id));
  return rows.map((row) => publicRow(row, photos.get(Number(row.id)) || []));
}

async function findById(id) {
  const rows = await query("SELECT " + COLS + " FROM strategic_objects WHERE id = ? LIMIT 1", [id]);
  if (!rows[0]) return null;
  const photos = await query(
    "SELECT original_name, url FROM strategic_object_photos WHERE object_id = ? ORDER BY sort_order ASC, id ASC",
    [id]
  );
  return publicRow(rows[0], photoRows(photos));
}

async function savePhotos(objectId, photos) {
  const listPhotos = Array.isArray(photos) ? photos.slice(0, 3) : [];
  for (let index = 0; index < listPhotos.length; index += 1) {
    await query(
      "INSERT INTO strategic_object_photos (object_id, original_name, url, sort_order) VALUES (?, ?, ?, ?)",
      [objectId, String(listPhotos[index].name || "").slice(0, 180), String(listPhotos[index].url || "").slice(0, 220), index]
    );
  }
}

async function create(input) {
  const kategori = normalizeCategory(input.kategori);
  if (!kategori) throw new Error("Kategori objek tidak valid.");
  const userId = input.userId ? String(input.userId).trim() : "";
  const cols = [
    "user_id", "officer", "polda", "polres", "polda_key", "kota",
    "kategori", "nama_objek", "jenis_fasilitas", "status_pantau",
    "tanggal_data", "jam_operasional", "kapasitas_orang", "kapasitas_parkir",
    "pengelola", "kontak_pengelola", "road", "coord", "detail"
  ];
  const values = [
    userId || null,
    input.officer || "",
    input.polda || "",
    input.polres || "",
    input.poldaKey || "",
    input.kota || "",
    kategori,
    input.namaObjek || "",
    input.jenisFasilitas || "",
    input.statusPantau || "Aktif Normal",
    input.tanggalData || null,
    input.jamOperasional || "",
    nullableInt(input.kapasitasOrang),
    nullableInt(input.kapasitasParkir),
    input.pengelola || "",
    input.kontakPengelola || "",
    input.road || "",
    input.coord || "",
    input.detail || ""
  ];
  const result = await query(
    "INSERT INTO strategic_objects (" + cols.join(", ") + ") VALUES (" + cols.map(() => "?").join(", ") + ")",
    values
  );
  const id = result.insertId;
  await savePhotos(id, input.photos);
  return findById(id);
}

async function update(id, input) {
  const kategori = normalizeCategory(input.kategori);
  if (!kategori) throw new Error("Kategori objek tidak valid.");
  await query(
    "UPDATE strategic_objects SET " +
      "kategori = ?, nama_objek = ?, jenis_fasilitas = ?, status_pantau = ?, " +
      "tanggal_data = ?, jam_operasional = ?, kapasitas_orang = ?, kapasitas_parkir = ?, " +
      "pengelola = ?, kontak_pengelola = ?, road = ?, coord = ?, detail = ? " +
    "WHERE id = ?",
    [
      kategori,
      input.namaObjek || "",
      input.jenisFasilitas || "",
      input.statusPantau || "Aktif Normal",
      input.tanggalData || null,
      input.jamOperasional || "",
      nullableInt(input.kapasitasOrang),
      nullableInt(input.kapasitasParkir),
      input.pengelola || "",
      input.kontakPengelola || "",
      input.road || "",
      input.coord || "",
      input.detail || "",
      id
    ]
  );
  if (Array.isArray(input.photos)) {
    await query("DELETE FROM strategic_object_photos WHERE object_id = ?", [id]);
    await savePhotos(id, input.photos);
  }
  return findById(id);
}

async function remove(id) {
  const row = await findById(id);
  if (!row) return null;
  await query("DELETE FROM strategic_objects WHERE id = ?", [id]);
  return row;
}

module.exports = { normalizeCategory, list, findById, create, update, remove };
