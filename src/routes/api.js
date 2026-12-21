const express = require("express");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const store = require("../store");
const users = require("../users");
const master = require("../master");
const publicContent = require("../publicContent");
const documents = require("../documents");
const reportStore = require("../reports");
const strategicStore = require("../strategicObjects");
const lse = require("../lse");
const iku = require("../iku");

const router = express.Router();
const TYPES = { "image/png": "png", "image/jpeg": "jpg", "image/jpg": "jpg", "image/webp": "webp", "image/gif": "gif" };

router.use(async (req, res, next) => {
  try {
    await users.hydrateRequest(req);
  } catch (error) {
    /* continue without a hydrated session */
  }
  next();
});

function text(value, max) {
  return String(value || "").trim().slice(0, max);
}

function todayYmd() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  return now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
}

function dateYmd(value) {
  const raw = String(value || "").trim();
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return "";
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);
  if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) return "";
  if (raw > todayYmd()) return "";
  return raw;
}

function savePhoto(photo) {
  const match = String(photo && photo.data || "").match(/^data:(image\/[a-z0-9.+-]+);base64,([a-z0-9+/=\s]+)$/i);
  if (!match || !TYPES[match[1].toLowerCase()]) return null;
  const buffer = Buffer.from(match[2].replace(/\s/g, ""), "base64");
  if (!buffer.length || buffer.length > 8 * 1024 * 1024) return null;
  const ext = TYPES[match[1].toLowerCase()];
  const filename = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
  fs.writeFileSync(path.join(store.uploadsDir, filename), buffer);
  return { name: text(photo.name, 180) || filename, url: "/uploads/" + filename };
}

function removePhoto(url) {
  const filename = path.basename(String(url || ""));
  if (!filename || filename === "." || filename === "..") return;
  const file = path.join(store.uploadsDir, filename);
  if (fs.existsSync(file)) fs.unlinkSync(file);
}

function requireAdmin(req, res) {
  const session = users.readSession(req);
  if (!session) {
    res.status(401).json({ error: "Masuk dulu sebagai admin." });
    return null;
  }
  if (session.role !== "Admin") {
    res.status(403).json({ error: "Hanya admin yang bisa mengelola pengguna." });
    return null;
  }
  return session;
}

function hasValidSmConnectKey(req) {
  const expected = String(process.env.SM_CONNECT_API_KEY || "").trim();
  const provided = String(req.get("x-sm-connect-key") || req.get("x-api-key") || "").trim();
  if (!expected || !provided || expected.length !== provided.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
  } catch (_e) {
    return false;
  }
}

function requireUser(req, res) {
  const session = users.readSession(req);
  if (!session) {
    res.status(401).json({ error: "Masuk dulu." });
    return null;
  }
  return session;
}

function contentDisposition(kind, name) {
  const safe = String(name || "dokumen").replace(/[\r\n"]/g, "_");
  return kind + "; filename=\"" + safe + "\"; filename*=UTF-8''" + encodeURIComponent(safe);
}

router.post("/login", async (req, res) => {
  const email = text(req.body && req.body.email, 190);
  const password = String((req.body && req.body.password) || "");
  try {
    const result = await users.login(email, password);
    if (result.error) {
      res.status(result.status || 401).json({ error: result.error });
      return;
    }
    const token = await users.createSession(result.user);
    users.setSessionCookie(res, token, req);
    res.json(Object.assign({}, result.user, { token }));
  } catch (error) {
    res.status(503).json({ error: "Layanan akun belum siap. Coba lagi." });
  }
});

router.post("/logout", (req, res) => {
  users.destroySession(req);
  users.clearSessionCookie(res, req);
  res.json({ ok: true });
});

function nominatimHeaders() {
  return { "User-Agent": "ARSY/1.0 (halo@arsy.id)", Accept: "application/json" };
}

function roadFromNominatim(data) {
  const addr = (data && data.address) || {};
  return addr.road || addr.pedestrian || addr.residential || addr.highway || data.name || "";
}

router.get("/geo/reverse", async (req, res) => {
  if (!users.readSession(req)) {
    res.status(401).json({ error: "Masuk dulu." });
    return;
  }
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    res.status(400).json({ error: "Koordinat tidak valid." });
    return;
  }
  try {
    const upstream = await fetch(
      "https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=" + encodeURIComponent(lat) + "&lon=" + encodeURIComponent(lng) + "&accept-language=id",
      { headers: nominatimHeaders() }
    );
    const data = await upstream.json();
    const road = roadFromNominatim(data);
    const display = String((data && data.display_name) || "");
    res.json({ road: road || display.split(",")[0] || "", display });
  } catch (error) {
    res.status(502).json({ error: "Nama jalan belum bisa dicari." });
  }
});

router.get("/geo/search", async (req, res) => {
  if (!users.readSession(req)) {
    res.status(401).json({ error: "Masuk dulu." });
    return;
  }
  const query = text(req.query.q, 180);
  if (!query) {
    res.status(400).json({ error: "Tulis nama jalan atau tempat." });
    return;
  }
  try {
    const upstream = await fetch(
      "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=id&q=" + encodeURIComponent(query) + "&accept-language=id",
      { headers: nominatimHeaders() }
    );
    const rows = await upstream.json();
    const hit = Array.isArray(rows) && rows[0];
    if (!hit) {
      res.status(404).json({ error: "Lokasi tidak ditemukan." });
      return;
    }
    const lat = Number(hit.lat);
    const lng = Number(hit.lon);
    const display = String(hit.display_name || "");
    res.json({
      lat,
      lng,
      road: roadFromNominatim(hit) || hit.name || display.split(",")[0] || query,
      display
    });
  } catch (error) {
    res.status(502).json({ error: "Pencarian lokasi belum siap." });
  }
});

router.get("/register/areas", async (req, res) => {
  try {
    res.json({ areas: await users.registerAreas() });
  } catch (error) {
    res.status(503).json({ error: "Wilayah belum siap. Coba lagi." });
  }
});

router.post("/register", async (req, res) => {
  try {
    const result = await users.register(req.body || {});
    if (result.error) {
      res.status(result.status || 400).json({ error: result.error });
      return;
    }
    res.status(201).json({
      pending: true,
      message: "Pendaftaran diterima. Tunggu persetujuan admin sebelum masuk."
    });
  } catch (error) {
    res.status(500).json({ error: "Pendaftaran belum bisa disimpan." });
  }
});

router.post("/password/forgot", async (req, res) => {
  try {
    const result = await users.requestPasswordReset(text(req.body && req.body.email, 190));
    if (result.error) {
      res.status(result.status || 400).json({ error: result.error });
      return;
    }
    res.json(result);
  } catch (error) {
    res.status(503).json({ error: "Layanan akun belum siap. Coba lagi." });
  }
});

router.post("/password/change", async (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  try {
    const result = await users.changePassword(session, req.body || {});
    if (result.error) {
      res.status(result.status || 400).json({ error: result.error });
      return;
    }
    res.json(result);
  } catch (error) {
    res.status(503).json({ error: "Kata sandi belum bisa diubah. Coba lagi." });
  }
});

router.post("/password/reset", async (req, res) => {
  try {
    const result = await users.resetPassword(req.body || {});
    if (result.error) {
      res.status(result.status || 400).json({ error: result.error });
      return;
    }
    res.json(result);
  } catch (error) {
    res.status(503).json({ error: "Kata sandi belum bisa diubah. Coba lagi." });
  }
});

router.get("/users", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  try {
    res.json(await users.listUsers());
  } catch (error) {
    res.status(500).json({ error: "Daftar pengguna belum bisa dibuka." });
  }
});

router.post("/users", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  try {
    const result = await users.createUser(req.body || {});
    if (result.error) {
      res.status(result.status || 400).json({ error: result.error });
      return;
    }
    res.status(201).json(result.user);
  } catch (error) {
    res.status(500).json({ error: "Pengguna belum tersimpan." });
  }
});

router.put("/users/:id", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  try {
    const result = await users.updateUser(req.params.id, req.body || {});
    if (result.error) {
      res.status(result.status || 400).json({ error: result.error });
      return;
    }
    res.json(result.user);
  } catch (error) {
    res.status(500).json({ error: "Pengguna belum tersimpan." });
  }
});

router.delete("/users/:id", async (req, res) => {
  const session = requireAdmin(req, res);
  if (!session) return;
  try {
    const result = await users.deleteUser(req.params.id, session.id);
    if (result.error) {
      res.status(result.status || 400).json({ error: result.error });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: "Pengguna belum terhapus." });
  }
});

router.get("/master/catalog", async (req, res) => {
  if (!users.readSession(req)) {
    res.status(401).json({ error: "Masuk dulu." });
    return;
  }
  try {
    res.json(await master.catalog());
  } catch (error) {
    res.status(500).json({ error: "Data master belum bisa dibuka." });
  }
});

["roles", "jabatan", "provinsi", "kota", "menus"].forEach((type) => {
  router.get("/master/" + type, async (req, res) => {
    if (!requireAdmin(req, res)) return;
    try {
      res.json(await master.list(type));
    } catch (error) {
      res.status(500).json({ error: "Data belum bisa dibuka." });
    }
  });
  router.post("/master/" + type, async (req, res) => {
    if (!requireAdmin(req, res)) return;
    try {
      const result = await master.create(type, req.body || {});
      if (result.error) {
        res.status(result.status || 400).json({ error: result.error });
        return;
      }
      res.status(201).json(result.row);
    } catch (error) {
      res.status(500).json({ error: "Data belum tersimpan." });
    }
  });
  router.put("/master/" + type + "/:id", async (req, res) => {
    if (!requireAdmin(req, res)) return;
    try {
      const result = await master.update(type, req.params.id, req.body || {});
      if (result.error) {
        res.status(result.status || 400).json({ error: result.error });
        return;
      }
      res.json(result.row);
    } catch (error) {
      res.status(500).json({ error: "Data belum tersimpan." });
    }
  });
  router.delete("/master/" + type + "/:id", async (req, res) => {
    if (!requireAdmin(req, res)) return;
    try {
      const result = await master.remove(type, req.params.id);
      if (result.error) {
        res.status(result.status || 400).json({ error: result.error });
        return;
      }
      res.json({ ok: true });
    } catch (error) {
      res.status(500).json({ error: "Data belum terhapus." });
    }
  });
});

router.get("/public", async (req, res) => {
  try {
    res.json(await publicContent.getPublic());
  } catch (error) {
    res.json(publicContent.defaultPublic());
  }
});

async function handleLseBerita(req, res) {
  try {
    const payload = await lse.getLseBerita({
      keyword: text(req.query && req.query.keyword, 120),
      polda: text(req.query && req.query.polda, 120),
      polres: text(req.query && req.query.polres, 120),
      year: Number(req.query && req.query.year) || 0,
      month: Number(req.query && req.query.month) || 0,
      limit: Number(req.query && req.query.limit) || 0,
      refresh: String((req.query && req.query.refresh) || "") === "1"
    });
    res.json(payload);
  } catch (error) {
    res.status(502).json({
      ok: false,
      source: "lse",
      fallback_image: lse.FALLBACK_IMAGE,
      error: (error && error.message) || "Gagal mengambil data berita dari LSE.",
      tabs: [],
      items: []
    });
  }
}

router.get("/lse/berita", handleLseBerita);
router.get("/lse/mentions", handleLseBerita);

router.post("/lse/sso", async (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  try {
    let fullUser = null;
    try {
      fullUser = await users.currentPublicUser(req);
    } catch (_) {
      fullUser = null;
    }
    const ssoUser = {
      id: (fullUser && fullUser.id) || session.id,
      email: (fullUser && fullUser.email) || (String(session.id || "arsy_user").replace(/[^a-z0-9._-]+/gi, "_") + "@arsy.id"),
      name: (fullUser && fullUser.name) || session.role || "Pengguna ARSY",
      role: (fullUser && fullUser.role) || session.role || "Eksekutif 1"
    };
    const originHeader = req.get("origin") || (req.protocol + "://" + req.get("host"));
    const returnUrl = text((req.body && req.body.return_url) || originHeader, 500);
    const result = await lse.createLseSsoHandoff(ssoUser, returnUrl);
    res.json(result);
  } catch (error) {
    res.status((error && error.status) || 502).json({
      ok: false,
      error: (error && error.message) || "Gagal membuka sesi SSO ke LSE."
    });
  }
});

router.put("/public", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  try {
    res.json(await publicContent.savePublic(req.body || {}));
  } catch (error) {
    res.status(500).json({ error: "Konten publik belum tersimpan." });
  }
});

router.post("/public/photo", (req, res) => {
  if (!requireAdmin(req, res)) return;
  const saved = savePhoto(req.body || {});
  if (!saved) {
    res.status(400).json({ error: "Foto tidak bisa disimpan." });
    return;
  }
  res.json(saved);
});

router.get("/state", async (req, res) => {
  const data = store.read();
  let grants = data.grants;
  try {
    const fromDb = await master.getGrants();
    if (fromDb) grants = fromDb;
  } catch (error) {
    grants = data.grants;
  }
  let reports = [];
  let strategicObjects = [];
  let user = null;
  try {
    user = await users.currentPublicUser(req);
    const [reportRows, strategicRows] = await Promise.all([
      reportStore.list(),
      strategicStore.list().catch(() => [])
    ]);
    reports = user ? reportRows.filter((row) => users.reportVisible(user, row)) : [];
    strategicObjects = user ? strategicRows.filter((row) => users.reportVisible(user, row)) : [];
  } catch (error) {
    reports = [];
    strategicObjects = [];
  }
  res.json({ reports, strategicObjects, grants, user });
});

router.put("/grants", async (req, res) => {
  const grants = req.body;
  if (!grants || typeof grants !== "object" || Array.isArray(grants)) {
    res.status(400).json({ error: "Pengaturan menu tidak valid." });
    return;
  }
  try {
    await master.saveGrants(grants);
  } catch (error) {
    res.status(500).json({ error: "Pengaturan menu belum tersimpan." });
    return;
  }
  res.json({ ok: true });
});

function changedSummary(pairs, fallback) {
  const changed = [];
  for (const [label, before, after] of pairs) {
    const a = before == null ? "" : String(before).trim();
    const b = after == null ? "" : String(after).trim();
    if (a !== b) changed.push(label);
  }
  if (!changed.length) return fallback;
  return "Ubah: " + changed.slice(0, 5).join(", ") + (changed.length > 5 ? " (+" + (changed.length - 5) + ")" : "");
}

router.post("/reports", async (req, res) => {
  const user = await users.currentPublicUser(req);
  if (!user) {
    res.status(401).json({ error: "Masuk dulu." });
    return;
  }
  if (!users.isOperator(user)) {
    res.status(403).json({ error: "Input gangguan hanya untuk akun Operator." });
    return;
  }
  const body = req.body || {};
  if (!text(body.giat, 80) || !dateYmd(body.kegiatanDate)) {
    res.status(400).json({ error: "Pilih jenis giat dan tanggal kegiatan." });
    return;
  }
  const photos = Array.isArray(body.photos) ? body.photos.slice(0, 3) : [];
  if (!photos.length) {
    res.status(400).json({ error: "Lampirkan 1 sampai 3 foto." });
    return;
  }
  const saved = photos.map(savePhoto);
  if (saved.some((photo) => !photo)) {
    saved.forEach((photo) => photo && removePhoto(photo.url));
    res.status(400).json({ error: "Foto tidak bisa disimpan." });
    return;
  }
  let report;
  try {
    report = await reportStore.create({
      userId: user.id,
      officer: user.name,
      actorRole: user.role,
      polda: text(body.polda, 120),
      polres: text(body.polres, 120),
      poldaKey: user.polda || text(body.poldaKey, 80),
      kota: user.kota || text(body.kota, 80),
      giat: text(body.giat, 80),
      kegiatanDate: dateYmd(body.kegiatanDate),
      tingkat: text(body.tingkat, 8),
      rawan: text(body.rawan, 80),
      faktor: text(body.faktor, 80),
      penyebab: text(body.penyebab, 160),
      road: text(body.road, 180),
      coord: text(body.coord, 80),
      detail: text(body.detail, 2000),
      photos: saved
    });
  } catch (error) {
    saved.forEach((photo) => photo && removePhoto(photo.url));
    res.status(500).json({ error: "Laporan belum tersimpan." });
    return;
  }
  res.status(201).json(report);
});

router.put("/reports/:id", async (req, res) => {
  const user = await users.currentPublicUser(req);
  if (!user) {
    res.status(401).json({ error: "Masuk dulu." });
    return;
  }
  if (!users.isOperator(user)) {
    res.status(403).json({ error: "Edit data gangguan hanya untuk akun Operator." });
    return;
  }
  const id = Number(req.params.id);
  const found = await reportStore.findById(id);
  if (!found) {
    res.status(404).json({ error: "Laporan tidak ditemukan." });
    return;
  }
  if (!users.canEditReport(user, found)) {
    res.status(403).json({ error: "Data ini berada di luar wilayah penempatan Anda." });
    return;
  }
  const body = req.body || {};
  const nextPayload = {
    giat: text(body.giat, 80),
    kegiatanDate: dateYmd(body.kegiatanDate) || found.kegiatanDate,
    tingkat: text(body.tingkat, 8),
    rawan: text(body.rawan, 80),
    faktor: text(body.faktor, 80),
    penyebab: text(body.penyebab, 160),
    road: text(body.road, 180),
    coord: text(body.coord, 80),
    detail: text(body.detail, 2000)
  };
  if (!nextPayload.giat || !nextPayload.kegiatanDate) {
    res.status(400).json({ error: "Pilih jenis giat dan tanggal kegiatan." });
    return;
  }
  let nextPhotos;
  let newlySaved = [];
  if (Array.isArray(body.photos) || Array.isArray(body.keepUrls)) {
    const keepSet = new Set(Array.isArray(body.keepUrls) ? body.keepUrls.map((u) => String(u || "")) : []);
    const kept = (found.photos || []).filter((p) => keepSet.has(p.url));
    const slots = Math.max(0, 3 - kept.length);
    const incoming = Array.isArray(body.photos) ? body.photos.slice(0, slots) : [];
    newlySaved = incoming.map(savePhoto);
    if (newlySaved.some((photo) => !photo)) {
      newlySaved.forEach((photo) => photo && removePhoto(photo.url));
      res.status(400).json({ error: "Foto tidak bisa disimpan." });
      return;
    }
    nextPhotos = kept.concat(newlySaved);
    if (!nextPhotos.length && (found.photos || []).length) {
      newlySaved.forEach((photo) => photo && removePhoto(photo.url));
      res.status(400).json({ error: "Minimal 1 foto dokumentasi harus tetap ada." });
      return;
    }
  }
  const summary = changedSummary([
    ["Jenis Giat", found.giat, nextPayload.giat],
    ["Tanggal", found.kegiatanDate, nextPayload.kegiatanDate],
    ["Lokasi", found.road, nextPayload.road],
    ["Status Gangguan", found.rawan, nextPayload.rawan],
    ["Faktor", found.faktor, nextPayload.faktor],
    ["Penyebab", found.penyebab, nextPayload.penyebab],
    ["Tingkat", found.tingkat, nextPayload.tingkat],
    ["Koordinat", found.coord, nextPayload.coord],
    ["Keterangan", found.detail, nextPayload.detail]
  ], newlySaved.length ? "Pembaruan foto dokumentasi" : "Pembaruan data gangguan");
  try {
    const updated = await reportStore.update(id, Object.assign({}, nextPayload, nextPhotos ? { photos: nextPhotos } : {}, {
      updatedById: user.id,
      updatedByName: user.name,
      actorRole: user.role,
      auditSummary: summary
    }));
    if (nextPhotos) {
      const nextSet = new Set(nextPhotos.map((p) => p.url));
      (found.photos || []).forEach((p) => { if (!nextSet.has(p.url)) removePhoto(p.url); });
    }
    res.json(updated);
  } catch (error) {
    newlySaved.forEach((photo) => photo && removePhoto(photo.url));
    res.status(500).json({ error: "Perubahan laporan belum tersimpan." });
  }
});

router.delete("/reports/:id", async (req, res) => {
  const user = await users.currentPublicUser(req);
  if (!user) {
    res.status(401).json({ error: "Masuk dulu." });
    return;
  }
  if (!users.isOperator(user) && user.role !== "Admin") {
    res.status(403).json({ error: "Hapus laporan hanya untuk Operator atau Admin." });
    return;
  }
  const id = Number(req.params.id);
  let removed = null;
  try {
    const found = await reportStore.findById(id);
    if (found && users.reportVisible(user, found)) {
      removed = await reportStore.remove(id);
    }
  } catch (error) {
    res.status(500).json({ error: "Laporan belum terhapus." });
    return;
  }
  if (!removed) {
    res.status(404).json({ error: "Laporan tidak ditemukan." });
    return;
  }
  (removed.photos || []).forEach((photo) => removePhoto(photo.url));
  res.json({ ok: true });
});

router.get("/strategic-objects", async (req, res) => {
  const user = await users.currentPublicUser(req);
  if (!user) {
    res.status(401).json({ error: "Masuk dulu." });
    return;
  }
  try {
    const rows = await strategicStore.list();
    res.json({ items: rows.filter((row) => users.reportVisible(user, row)) });
  } catch (error) {
    res.status(500).json({ error: "Data objek strategis belum bisa dimuat." });
  }
});

function parseStrategicPayload(body) {
  const kategori = strategicStore.normalizeCategory(body && body.kategori);
  const namaObjek = text(body && body.namaObjek, 180);
  const jenisFasilitas = text(body && body.jenisFasilitas, 120);
  const subKategori = strategicStore.inferSubCategory(kategori || "obvit", text(body && body.subKategori, 100), jenisFasilitas);
  const road = text(body && body.road, 220);
  const coord = text(body && body.coord, 80);
  const tanggalData = dateYmd(body && body.tanggalData) || todayYmd();
  return {
    kategori,
    subKategori,
    namaObjek,
    jenisFasilitas,
    statusPantau: text(body && body.statusPantau, 60) || "Aktif Normal",
    tanggalData,
    jamOperasional: text(body && body.jamOperasional, 80),
    kapasitasOrang: body && body.kapasitasOrang,
    kapasitasParkir: body && body.kapasitasParkir,
    pengelola: text(body && body.pengelola, 140),
    kontakPengelola: text(body && body.kontakPengelola, 60),
    road,
    coord,
    detail: text(body && body.detail, 2000)
  };
}

router.post("/strategic-objects", async (req, res) => {
  const user = await users.currentPublicUser(req);
  if (!user) {
    res.status(401).json({ error: "Masuk dulu." });
    return;
  }
  if (!users.isOperator(user)) {
    res.status(403).json({ error: "Input objek strategis hanya untuk akun Operator." });
    return;
  }
  const body = req.body || {};
  const parsed = parseStrategicPayload(body);
  if (!parsed.kategori || !parsed.namaObjek || !parsed.jenisFasilitas || !parsed.road || !parsed.coord) {
    res.status(400).json({ error: "Lengkapi kategori, nama objek, jenis fasilitas, alamat jalan, dan koordinat." });
    return;
  }
  const rawPhotos = Array.isArray(body.photos) ? body.photos.slice(0, 3) : [];
  const saved = rawPhotos.map(savePhoto);
  if (saved.some((photo) => !photo)) {
    saved.forEach((photo) => photo && removePhoto(photo.url));
    res.status(400).json({ error: "Foto dokumentasi tidak bisa disimpan." });
    return;
  }
  try {
    const created = await strategicStore.create(Object.assign({}, parsed, {
      userId: user.id,
      officer: user.name,
      actorRole: user.role,
      polda: text(body.polda, 120),
      polres: text(body.polres, 120),
      poldaKey: user.polda || text(body.poldaKey, 80),
      kota: user.kota || text(body.kota, 120),
      photos: saved
    }));
    res.status(201).json(created);
  } catch (error) {
    saved.forEach((photo) => photo && removePhoto(photo.url));
    res.status(500).json({ error: "Data objek strategis belum tersimpan." });
  }
});

router.put("/strategic-objects/:id", async (req, res) => {
  const user = await users.currentPublicUser(req);
  if (!user) {
    res.status(401).json({ error: "Masuk dulu." });
    return;
  }
  if (!users.isOperator(user)) {
    res.status(403).json({ error: "Perubahan objek strategis hanya untuk akun Operator." });
    return;
  }
  const id = Number(req.params.id);
  const found = await strategicStore.findById(id);
  if (!found) {
    res.status(404).json({ error: "Data objek strategis tidak ditemukan." });
    return;
  }
  if (!users.canEditReport(user, found)) {
    res.status(403).json({ error: "Data ini berada di luar wilayah penempatan Anda." });
    return;
  }
  const body = req.body || {};
  const parsed = parseStrategicPayload(body);
  if (!parsed.kategori || !parsed.namaObjek || !parsed.jenisFasilitas || !parsed.road || !parsed.coord) {
    res.status(400).json({ error: "Lengkapi kategori, nama objek, jenis fasilitas, alamat jalan, dan koordinat." });
    return;
  }
  let nextPhotos;
  let newlySaved = [];
  if (Array.isArray(body.photos) || Array.isArray(body.keepUrls)) {
    const keepSet = new Set(Array.isArray(body.keepUrls) ? body.keepUrls.map((u) => String(u || "")) : []);
    const kept = (found.photos || []).filter((p) => keepSet.has(p.url));
    const slots = Math.max(0, 3 - kept.length);
    const incoming = Array.isArray(body.photos) ? body.photos.slice(0, slots) : [];
    newlySaved = incoming.map(savePhoto);
    if (newlySaved.some((photo) => !photo)) {
      newlySaved.forEach((photo) => photo && removePhoto(photo.url));
      res.status(400).json({ error: "Foto dokumentasi tidak bisa disimpan." });
      return;
    }
    nextPhotos = kept.concat(newlySaved);
  }
  const summary = changedSummary([
    ["Kategori", found.kategori, parsed.kategori],
    ["Detail Kategori", found.subKategori, parsed.subKategori],
    ["Nama Objek", found.namaObjek, parsed.namaObjek],
    ["Jenis Fasilitas", found.jenisFasilitas, parsed.jenisFasilitas],
    ["Status Pantau", found.statusPantau, parsed.statusPantau],
    ["Tanggal", found.tanggalData, parsed.tanggalData],
    ["Jam Operasional", found.jamOperasional, parsed.jamOperasional],
    ["Kapasitas Orang", found.kapasitasOrang == null ? "" : found.kapasitasOrang, parsed.kapasitasOrang == null ? "" : parsed.kapasitasOrang],
    ["Kapasitas Parkir", found.kapasitasParkir == null ? "" : found.kapasitasParkir, parsed.kapasitasParkir == null ? "" : parsed.kapasitasParkir],
    ["Pengelola", found.pengelola, parsed.pengelola],
    ["Kontak", found.kontakPengelola, parsed.kontakPengelola],
    ["Alamat", found.road, parsed.road],
    ["Koordinat", found.coord, parsed.coord],
    ["Keterangan", found.detail, parsed.detail]
  ], newlySaved.length ? "Pembaruan foto dokumentasi" : "Pembaruan objek strategis");
  try {
    const updated = await strategicStore.update(id, Object.assign({}, parsed, nextPhotos ? { photos: nextPhotos } : {}, {
      updatedById: user.id,
      updatedByName: user.name,
      actorRole: user.role,
      auditSummary: summary
    }));
    if (nextPhotos) {
      const nextSet = new Set(nextPhotos.map((p) => p.url));
      (found.photos || []).forEach((p) => { if (!nextSet.has(p.url)) removePhoto(p.url); });
    }
    res.json(updated);
  } catch (error) {
    newlySaved.forEach((photo) => photo && removePhoto(photo.url));
    res.status(500).json({ error: "Data objek strategis belum tersimpan." });
  }
});

router.delete("/strategic-objects/:id", async (req, res) => {
  const user = await users.currentPublicUser(req);
  if (!user) {
    res.status(401).json({ error: "Masuk dulu." });
    return;
  }
  if (!users.isOperator(user) && user.role !== "Admin") {
    res.status(403).json({ error: "Hapus objek strategis hanya untuk Operator atau Admin." });
    return;
  }
  const id = Number(req.params.id);
  let removed = null;
  try {
    const found = await strategicStore.findById(id);
    if (found && users.reportVisible(user, found)) {
      removed = await strategicStore.remove(id);
    }
  } catch (error) {
    res.status(500).json({ error: "Data objek strategis belum terhapus." });
    return;
  }
  if (!removed) {
    res.status(404).json({ error: "Data objek strategis tidak ditemukan." });
    return;
  }
  (removed.photos || []).forEach((photo) => removePhoto(photo.url));
  res.json({ ok: true });
});

router.post("/ai-chat/send", async (req, res) => {
  const ALESHA_TIMEOUT_MS = 300000; // 5 menit
  if (typeof req.setTimeout === "function") req.setTimeout(ALESHA_TIMEOUT_MS + 10000);
  if (typeof res.setTimeout === "function") res.setTimeout(ALESHA_TIMEOUT_MS + 10000);
  try {
    const user = await users.currentPublicUser(req);
    if (!user) {
      res.status(401).json({ error: "Masuk dulu." });
      return;
    }
    const message = text(req.body && req.body.message, 4000);
    const files = Array.isArray(req.body && req.body.files) ? req.body.files.slice(0, 4).map((item) => ({
      name: text(item && item.name, 180) || "berkas",
      type: text(item && item.type, 120),
      size: Number(item && item.size) || 0,
      base64: String(item && item.base64 || "").slice(0, 12000000)
    })).filter((item) => item.base64) : [];
    const audioRaw = req.body && req.body.audio;
    const audio = audioRaw && audioRaw.base64 ? {
      name: text(audioRaw.name, 80) || "voicenote.webm",
      base64: String(audioRaw.base64).slice(0, 12000000),
      duration: Number(audioRaw.duration) || 0
    } : null;
    if (!message && !files.length && !audio) {
      res.status(400).json({ error: "Pesan, rekaman suara, atau berkas tidak boleh kosong." });
      return;
    }
    let sessionId = text(req.body && req.body.sessionId, 80);
    if (sessionId && !sessionId.startsWith("arsy-")) sessionId = "";
    const nasional = user.cakupan === "nasional";
    const provinsi = nasional ? "" : (user.provinsi || "");
    const kota = user.cakupan === "kota" ? (user.kota || "") : "";
    const payload = {
      message,
      session_id: sessionId,
      files,
      audio,
      context_app: "sm-arsy",
      user_category: "sm-arsy",
      user_role: user.role,
      user_fullname: user.name,
      login_user_id: user.id,
      organization_level: user.cakupan,
      executive_level: user.cakupan,
      user_polda: provinsi,
      user_polres: kota,
      provinsi,
      kota,
      client_ip: req.ip || ""
    };
    const base = String(process.env.ALESHA_API_URL || "https://alesha-be.djalu.co.id").replace(/\/+$/, "");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ALESHA_TIMEOUT_MS);
    let response;
    try {
      response = await fetch(base + "/api/chat/arsy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success === false) {
      res.status(response.status === 504 ? 504 : 502).json({ error: data.message || "Alesha belum bisa menjawab." });
      return;
    }
    res.json({
      reply: data.reply || data.response || "",
      sessionId: data.session_id || sessionId,
      source: data.source || null
    });
  } catch (error) {
    if (error && error.name === "AbortError") {
      res.status(504).json({ error: "Waktu tunggu respons Alesha habis (5 menit). Silakan coba lagi." });
      return;
    }
    res.status(502).json({ error: "Alesha belum terhubung." });
  }
});

router.get("/documents", async (req, res) => {
  if (!hasValidSmConnectKey(req) && !requireUser(req, res)) return;
  try {
    res.json(await documents.list());
  } catch (error) {
    res.status(500).json({ error: "Daftar dokumen belum bisa dibuka." });
  }
});

router.post("/documents", (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  if (session.role !== "Admin") {
    res.status(403).json({ error: "Hanya admin yang bisa mengunggah dokumen." });
    return;
  }
  documents.uploadMiddleware()(req, res, async (err) => {
    if (err) {
      const tooBig = err.code === "LIMIT_FILE_SIZE";
      res.status(400).json({ error: tooBig ? "Berkas paling besar 20 MB." : (err.message || "Berkas tidak bisa diunggah.") });
      return;
    }
    try {
      const result = await documents.create(req.file, text(req.body && req.body.title, 180), session.id);
      if (result.error) {
        if (req.file && req.file.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        res.status(400).json({ error: result.error });
        return;
      }
      res.json(result.row);
    } catch (error) {
      if (req.file && req.file.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      res.status(500).json({ error: "Dokumen belum tersimpan." });
    }
  });
});

router.get("/documents/:id/file", async (req, res) => {
  if (!requireUser(req, res)) return;
  try {
    const row = await documents.findById(Number(req.params.id));
    if (!row) {
      res.status(404).json({ error: "Dokumen tidak ditemukan." });
      return;
    }
    const file = documents.filePath(row);
    if (!file || !fs.existsSync(file)) {
      res.status(404).json({ error: "Berkas tidak ada di server." });
      return;
    }
    const download = String(req.query.download || "") === "1";
    res.setHeader("Content-Type", row.mime || "application/octet-stream");
    res.setHeader("Content-Disposition", contentDisposition(download ? "attachment" : "inline", row.original_name || row.title || "dokumen"));
    res.sendFile(path.resolve(file));
  } catch (error) {
    res.status(500).json({ error: "Berkas belum bisa dibuka." });
  }
});

router.delete("/documents/:id", async (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  if (session.role !== "Admin") {
    res.status(403).json({ error: "Hanya admin yang bisa menghapus dokumen." });
    return;
  }
  try {
    const result = await documents.remove(Number(req.params.id));
    if (result.error) {
      res.status(result.status || 400).json({ error: result.error });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: "Dokumen belum terhapus." });
  }
});

router.get("/iku", async (req, res) => {
  try {
    const data = await iku.getIkuData({
      tahun: req.query.tahun || req.query.year,
      bulan: req.query.bulan || req.query.month,
      polda: req.query.polda,
      polres: req.query.polres,
    });
    res.json(data);
  } catch (error) {
    res.status(502).json({ ok: false, error: error.message || "Gagal memuat data IKU dari SM-Connect." });
  }
});

module.exports = router;
