const { query } = require("./db");
const auditLogs = require("./auditLogs");

const COLS =
  "id, user_id, officer, updated_by_id, updated_by_name, polda, polres, polda_key, kota, kategori, sub_kategori, nama_objek, jenis_fasilitas, " +
  "status_pantau, DATE_FORMAT(tanggal_data, '%Y-%m-%d') AS tanggal_data, jam_operasional, " +
  "kapasitas_orang, kapasitas_parkir, pengelola, kontak_pengelola, road, coord, detail, created_at, updated_at";

const VALID_CATEGORIES = new Set(["obvit", "wisata", "ibadah"]);

function normalizeCategory(value) {
  const key = String(value || "").trim().toLowerCase();
  return VALID_CATEGORIES.has(key) ? key : "";
}

function inferSubCategory(kategori, subKategori, jenisFasilitas) {
  const direct = String(subKategori || "").trim();
  if (direct) return direct;
  const jf = String(jenisFasilitas || "").trim().toLowerCase();
  if (kategori === "wisata") {
    if (/religi|ziarah|wali/.test(jf)) return "Wisata Religi";
    if (/hiburan|kebun binatang|waterpark|taman kota|alun|stadion/.test(jf)) return "Rekreasi & Hiburan";
    if (/kuliner|belanja|pasar seni/.test(jf)) return "Kuliner & Belanja";
    if (/desa|agro|kemah|camping/.test(jf)) return "Desa & Agrowisata";
    if (/museum|candi|benteng|keraton|monumen|sejarah|cagar|budaya/.test(jf)) return "Wisata Budaya & Sejarah";
    return "Wisata Alam & Bahari";
  }
  if (kategori === "ibadah") {
    if (/katedral|katolik/.test(jf)) return "Rumah Ibadah Katolik";
    if (/gereja|kapel|kristen/.test(jf)) return "Rumah Ibadah Kristen";
    if (/pura/.test(jf)) return "Rumah Ibadah Hindu";
    if (/vihara|pagoda/.test(jf)) return "Rumah Ibadah Buddha";
    if (/klenteng|litang/.test(jf)) return "Rumah Ibadah Konghucu";
    return "Rumah Ibadah Islam";
  }
  if (/bandara|pelabuhan|stasiun|terminal|dermaga|tol|halte/.test(jf)) return "Simpul Transportasi";
  if (/listrik|gardu|spbu|spklu|pembangkit|kilang|migas|pdam/.test(jf)) return "Energi & Utilitas";
  if (/pemerintah|negara|istana|dprd|tni|polri|lapas|imigrasi/.test(jf)) return "Pemerintahan & Pertahanan";
  if (/rumah sakit|puskesmas|klinik|pmi|sar|damkar/.test(jf)) return "Kesehatan & Darurat";
  if (/kampus|universitas|sekolah|pesantren|riset/.test(jf)) return "Pendidikan & Riset";
  if (/bank|bursa|pasar|mall|logistik/.test(jf)) return "Ekonomi & Perdagangan";
  if (/pabrik|industri|telekomunikasi|data center|pos/.test(jf)) return "Industri & Telekomunikasi";
  return "Infrastruktur Strategis";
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

function publicRow(row, photos, logs) {
  const tanggal = row.tanggal_data ? String(row.tanggal_data).slice(0, 10) : "";
  return {
    id: Number(row.id),
    at: asIso(row.created_at),
    updatedAt: row.updated_by_name ? asIso(row.updated_at || row.created_at) : "",
    userId: row.user_id || "",
    officer: row.officer || "",
    updatedById: row.updated_by_id || "",
    updatedByName: row.updated_by_name || "",
    polda: row.polda || "",
    polres: row.polres || "",
    poldaKey: row.polda_key || "",
    kota: row.kota || "",
    kategori: normalizeCategory(row.kategori) || "obvit",
    subKategori: inferSubCategory(normalizeCategory(row.kategori) || "obvit", row.sub_kategori, row.jenis_fasilitas),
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
  const ids = rows.map((row) => row.id);
  const [photos, logs] = await Promise.all([
    photosFor(ids),
    auditLogs.logsFor("strategic_object", ids)
  ]);
  return rows.map((row) => publicRow(row, photos.get(Number(row.id)) || [], logs.get(Number(row.id)) || []));
}

async function findById(id) {
  const rows = await query("SELECT " + COLS + " FROM strategic_objects WHERE id = ? LIMIT 1", [id]);
  if (!rows[0]) return null;
  const [photos, logs] = await Promise.all([
    query("SELECT original_name, url FROM strategic_object_photos WHERE object_id = ? ORDER BY sort_order ASC, id ASC", [id]),
    auditLogs.logsFor("strategic_object", [id])
  ]);
  return publicRow(rows[0], photoRows(photos), logs.get(Number(id)) || []);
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
  const subKategori = inferSubCategory(kategori, input.subKategori, input.jenisFasilitas);
  const userId = input.userId ? String(input.userId).trim() : "";
  const cols = [
    "user_id", "officer", "polda", "polres", "polda_key", "kota",
    "kategori", "sub_kategori", "nama_objek", "jenis_fasilitas", "status_pantau",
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
    subKategori,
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
  await auditLogs.record({
    entityType: "strategic_object",
    entityId: id,
    action: "create",
    actorUserId: userId || null,
    actorName: input.officer || "",
    actorRole: input.actorRole || "Operator",
    inputerUserId: userId || null,
    inputerName: input.officer || "",
    summary: input.auditSummary || "Input data awal"
  });
  return findById(id);
}

async function update(id, input) {
  const existing = await findById(id);
  if (!existing) return null;
  const kategori = normalizeCategory(input.kategori);
  if (!kategori) throw new Error("Kategori objek tidak valid.");
  const subKategori = inferSubCategory(kategori, input.subKategori, input.jenisFasilitas);
  const updaterId = input.updatedById ? String(input.updatedById).trim() : null;
  const updaterName = String(input.updatedByName || "").trim();
  await query(
    "UPDATE strategic_objects SET " +
      "kategori = ?, sub_kategori = ?, nama_objek = ?, jenis_fasilitas = ?, status_pantau = ?, " +
      "tanggal_data = ?, jam_operasional = ?, kapasitas_orang = ?, kapasitas_parkir = ?, " +
      "pengelola = ?, kontak_pengelola = ?, road = ?, coord = ?, detail = ?, " +
      "updated_by_id = ?, updated_by_name = ?, updated_at = CURRENT_TIMESTAMP " +
    "WHERE id = ?",
    [
      kategori,
      subKategori,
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
      updaterId,
      updaterName,
      id
    ]
  );
  if (Array.isArray(input.photos)) {
    await query("DELETE FROM strategic_object_photos WHERE object_id = ?", [id]);
    await savePhotos(id, input.photos);
  }
  await auditLogs.record({
    entityType: "strategic_object",
    entityId: id,
    action: "update",
    actorUserId: updaterId,
    actorName: updaterName,
    actorRole: input.actorRole || "Operator",
    inputerUserId: existing.userId || null,
    inputerName: existing.officer || "",
    summary: input.auditSummary || "Pembaruan objek strategis"
  });
  return findById(id);
}

async function remove(id) {
  const row = await findById(id);
  if (!row) return null;
  await query("DELETE FROM strategic_objects WHERE id = ?", [id]);
  return row;
}

module.exports = { normalizeCategory, inferSubCategory, list, findById, create, update, remove };
