const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { query } = require("./db");
const master = require("./master");
const mail = require("./mail");

const sessions = new Map();

function poldaKey(provinsi) {
  const raw = String(provinsi || "").replace(/^Polda(?:\s+Daerah)?\s+/i, "").trim();
  if (!raw) return "";
  if (/^(DKI Jakarta|Jakarta Raya|Metro Jaya)$/i.test(raw)) return "Jakarta Raya";
  if (/^(DI Yogyakarta|Yogyakarta|DIY)$/i.test(raw)) return "Yogyakarta";
  return raw;
}

const METRO_KOTA = ["Jakarta Pusat", "Jakarta Utara", "Jakarta Barat", "Jakarta Selatan", "Jakarta Timur", "Kepulauan Seribu", "Depok", "Tangerang", "Tangerang Selatan", "Bekasi"];

function isOperator(user) {
  return Boolean(user && String(user.role || "").trim().toLowerCase().includes("operator"));
}

function normPolres(name) {
  return String(name || "")
    .toUpperCase()
    .replace(/^(.*?),\s*KAB\.?$/i, "KAB. $1")
    .replace(/^(POLRESTABES|POLRESTA|POLRES)\s+/, "")
    .replace(/^(METROPOLITAN|METRO)\s+/, "")
    .replace(/^(KOTA ADM\.?|KOTA ADMINISTRASI|KOTA)\s+/, "")
    .replace(/^KABUPATEN\s+/, "KAB. ")
    .replace(/\s+/g, " ")
    .trim();
}

function isMetroCity(name) {
  const n = normPolres(name);
  if (!n) return false;
  return METRO_KOTA.some((c) => normPolres(c) === n) || n === "KAB. TANGERANG" || n === "TANGERANG" || n === "BEKASI" || n === "KAB. BEKASI";
}

function reportVisible(user, row) {
  if (!user || !row) return false;
  if (user.role === "Admin" || user.cakupan === "nasional") return true;
  if (user.cakupan === "provinsi") {
    const key = poldaKey(user.polda || user.provinsi);
    if (!key) return false;
    const rowPolda = poldaKey(row.poldaKey || row.polda);
    if (key === "Jakarta Raya") return rowPolda === "Jakarta Raya" || isMetroCity(row.kota || row.polres);
    return rowPolda === key;
  }
  if (!user.kota) return false;
  const want = normPolres(user.kota);
  const rowCityMatch = (row.kota && (row.kota === user.kota || normPolres(row.kota) === want))
    || (row.polres && normPolres(row.polres) === want);
  if (!rowCityMatch) return false;
  const uPolda = poldaKey(user.polda || user.provinsi);
  const rPolda = poldaKey(row.poldaKey || row.polda);
  if (uPolda && rPolda && uPolda !== rPolda) {
    if ((uPolda === "Jakarta Raya" || rPolda === "Jakarta Raya") && isMetroCity(user.kota)) return true;
    return false;
  }
  return true;
}

function canEditReport(user, row) {
  return Boolean(isOperator(user) && row && reportVisible(user, row));
}

function publicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    jabatan: row.jabatan || "",
    provinsi: row.provinsi || "",
    kota: row.kota || "",
    polda: poldaKey(row.provinsi),
    status: row.status,
    cakupan: row.cakupan || (row.role === "Admin" || row.role === "Eksekutif 1" ? "nasional" : row.role === "Eksekutif 2" ? "provinsi" : "kota")
  };
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const out = {};
  header.split(";").forEach((part) => {
    const index = part.indexOf("=");
    if (index < 1) return;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    try {
      out[key] = decodeURIComponent(value);
    } catch (error) {
      out[key] = value;
    }
  });
  return out;
}

function cookieFlags(req) {
  const proto = String((req && req.headers && req.headers["x-forwarded-proto"]) || "").split(",")[0].trim().toLowerCase();
  const secure = proto === "https" || !!(req && req.secure);
  return "Path=/; SameSite=Lax; Max-Age=86400" + (secure ? "; Secure" : "");
}

function sessionTokenFromReq(req) {
  const cookie = parseCookies(req).arsy_sid;
  if (cookie) return String(cookie).trim();
  const header = req.headers["x-arsy-sid"];
  if (header) return String(header).trim();
  const auth = String(req.headers.authorization || "");
  if (/^bearer\s+/i.test(auth)) return auth.replace(/^bearer\s+/i, "").trim();
  return "";
}

function setSessionCookie(res, token, req) {
  const flags = cookieFlags(req);
  res.setHeader("Set-Cookie", [
    "arsy_sid=" + token + "; HttpOnly; " + flags,
    "arsy_on=1; " + flags
  ]);
}

function clearSessionCookie(res, req) {
  const proto = String((req && req.headers && req.headers["x-forwarded-proto"]) || "").split(",")[0].trim().toLowerCase();
  const secure = proto === "https" || !!(req && req.secure);
  const flags = "Path=/; SameSite=Lax; Max-Age=0" + (secure ? "; Secure" : "");
  res.setHeader("Set-Cookie", [
    "arsy_sid=; HttpOnly; " + flags,
    "arsy_on=; " + flags
  ]);
}

async function createSession(user) {
  const token = crypto.randomBytes(24).toString("hex");
  sessions.set(token, { id: user.id, role: user.role, at: Date.now() });
  try {
    await query("INSERT INTO sessions (token, user_id) VALUES (?, ?)", [token, user.id]);
  } catch (error) {
    /* keep in-memory session if table is not ready */
  }
  return token;
}

function readSession(req) {
  const token = sessionTokenFromReq(req);
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  session.token = token;
  return session;
}

async function loadSessionByToken(token) {
  const key = String(token || "").trim();
  if (!key) return null;
  if (sessions.has(key)) return sessions.get(key);
  try {
    const rows = await query(
      "SELECT TRIM(s.token) AS token, s.user_id, u.role, UNIX_TIMESTAMP(s.created_at) * 1000 AS at FROM sessions s JOIN users u ON u.id = s.user_id WHERE TRIM(s.token) = ? AND u.status = 'Aktif' AND s.created_at > DATE_SUB(NOW(), INTERVAL 1 DAY) LIMIT 1",
      [key]
    );
    const row = rows[0];
    if (!row) return null;
    const session = { id: row.user_id, role: row.role, at: Number(row.at) || Date.now() };
    sessions.set(key, session);
    return session;
  } catch (error) {
    return null;
  }
}

async function hydrateRequest(req) {
  const token = sessionTokenFromReq(req);
  if (!token || sessions.has(token)) return;
  await loadSessionByToken(token);
}

function destroySession(req) {
  const token = sessionTokenFromReq(req);
  if (!token) return;
  sessions.delete(token);
  query("DELETE FROM sessions WHERE token = ? OR TRIM(token) = ?", [token, token]).catch(() => undefined);
}

async function loadSessions() {
  try {
    await query("DELETE FROM sessions WHERE created_at < DATE_SUB(NOW(), INTERVAL 1 DAY)");
    const rows = await query(
      "SELECT TRIM(s.token) AS token, s.user_id, u.role, UNIX_TIMESTAMP(s.created_at) * 1000 AS at FROM sessions s JOIN users u ON u.id = s.user_id WHERE u.status = 'Aktif' AND s.created_at > DATE_SUB(NOW(), INTERVAL 1 DAY)"
    );
    rows.forEach((row) => {
      sessions.set(String(row.token).trim(), { id: row.user_id, role: row.role, at: Number(row.at) || Date.now() });
    });
  } catch (error) {
    /* keep empty in-memory sessions if table is not ready */
  }
}

const USER_SELECT = "SELECT u.*, r.cakupan FROM users u LEFT JOIN roles r ON r.name = u.role ";

async function findByEmail(email) {
  const rows = await query(USER_SELECT + "WHERE u.email = ? LIMIT 1", [String(email || "").trim().toLowerCase()]);
  return rows[0] || null;
}

async function findById(id) {
  const rows = await query(USER_SELECT + "WHERE u.id = ? LIMIT 1", [id]);
  return rows[0] || null;
}

async function listUsers() {
  const rows = await query(USER_SELECT + "ORDER BY FIELD(u.status, 'Menunggu', 'Aktif', 'Nonaktif'), u.id ASC");
  return rows.map(publicUser);
}

async function nextUserId() {
  const rows = await query("SELECT id FROM users WHERE id LIKE 'USR-%'");
  const max = rows.reduce((highest, row) => {
    const num = parseInt(String(row.id).replace("USR-", ""), 10);
    return Number.isFinite(num) ? Math.max(highest, num) : highest;
  }, 2400);
  return "USR-" + (max + 1);
}

async function cleanUser(body, existing) {
  const role = String((body && body.role) || "").trim();
  const roleRow = await master.findRole(role);
  if (!roleRow || roleRow.status !== "Aktif") return { error: "Peran tidak valid." };
  const name = String((body && body.name) || "").trim().slice(0, 160);
  const email = String((body && body.email) || "").trim().toLowerCase().slice(0, 190);
  const status = String((body && body.status) || "Aktif").trim();
  if (!name) return { error: "Nama wajib diisi." };
  if (!email || !email.includes("@")) return { error: "Email tidak valid." };
  if (status !== "Aktif" && status !== "Nonaktif" && status !== "Menunggu") return { error: "Status tidak valid." };
  let provinsi = String((body && body.provinsi) || "").trim().slice(0, 120);
  let kota = String((body && body.kota) || "").trim().slice(0, 120);
  if (roleRow.cakupan === "nasional") {
    provinsi = "";
    kota = "";
  } else if (roleRow.cakupan === "provinsi") {
    kota = "";
    if (!provinsi) return { error: "Provinsi wajib diisi." };
  } else if (!provinsi || !kota) {
    return { error: "Provinsi dan kota wajib diisi." };
  }
  const jabatan = String((body && body.jabatan) || (existing && existing.jabatan) || role).trim().slice(0, 160);
  const password = String((body && body.password) || "").trim();
  return { name, email, role, jabatan, provinsi, kota, status, password };
}

async function createUser(body) {
  const data = await cleanUser(body, null);
  if (data.error) return data;
  const password = data.password || "arsy1234";
  if (password.length < 4) return { error: "Kata sandi terlalu pendek." };
  const id = await nextUserId();
  try {
    await query(
      "INSERT INTO users (id, name, email, password_hash, role, jabatan, provinsi, kota, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [id, data.name, data.email, bcrypt.hashSync(password, 10), data.role, data.jabatan, data.provinsi, data.kota, data.status]
    );
  } catch (error) {
    if (error && error.code === "ER_DUP_ENTRY") return { error: "Email ini sudah dipakai.", status: 409 };
    throw error;
  }
  return { user: publicUser(await findById(id)) };
}

async function updateUser(id, body) {
  const existing = await findById(id);
  if (!existing) return { error: "Pengguna tidak ditemukan.", status: 404 };
  const data = await cleanUser(body, existing);
  if (data.error) return data;
  const fields = [data.name, data.email, data.role, data.jabatan, data.provinsi, data.kota, data.status];
  let sql = "UPDATE users SET name = ?, email = ?, role = ?, jabatan = ?, provinsi = ?, kota = ?, status = ?";
  if (data.password) {
    if (data.password.length < 4) return { error: "Kata sandi terlalu pendek." };
    sql += ", password_hash = ?";
    fields.push(bcrypt.hashSync(data.password, 10));
  }
  fields.push(id);
  try {
    await query(sql + " WHERE id = ?", fields);
  } catch (error) {
    if (error && error.code === "ER_DUP_ENTRY") return { error: "Email ini sudah dipakai.", status: 409 };
    throw error;
  }
  return { user: publicUser(await findById(id)) };
}

async function deleteUser(id, actorId) {
  const existing = await findById(id);
  if (!existing) return { error: "Pengguna tidak ditemukan.", status: 404 };
  if (existing.id === actorId) return { error: "Akun yang sedang masuk tidak bisa dihapus." };
  if (existing.role === "Admin") {
    const rows = await query("SELECT COUNT(*) AS total FROM users WHERE role = 'Admin'");
    if (Number(rows[0].total) <= 1) return { error: "Admin terakhir tidak bisa dihapus." };
  }
  await query("DELETE FROM users WHERE id = ?", [id]);
  return { ok: true };
}

async function currentPublicUser(req) {
  await hydrateRequest(req);
  const session = readSession(req);
  if (!session) return null;
  const row = await findById(session.id);
  if (!row || row.status !== "Aktif") return null;
  return publicUser(row);
}

async function login(email, password) {
  const user = await findByEmail(email);
  if (!user || !bcrypt.compareSync(String(password || ""), user.password_hash)) {
    return { error: "Email atau kata sandi tidak cocok.", status: 401 };
  }
  if (user.status === "Menunggu") {
    return { error: "Akun menunggu persetujuan admin.", status: 403 };
  }
  if (user.status !== "Aktif") {
    return { error: "Akun sedang nonaktif.", status: 403 };
  }
  return { user: publicUser(user) };
}

async function registerAreas() {
  const [provinsiRows, kotaRows] = await Promise.all([
    query("SELECT name FROM provinsi WHERE status = 'Aktif' ORDER BY name"),
    query("SELECT name, provinsi FROM kota WHERE status = 'Aktif' ORDER BY provinsi, name")
  ]);
  const areas = {};
  provinsiRows.forEach((row) => {
    areas[row.name] = [];
  });
  kotaRows.forEach((row) => {
    if (!areas[row.provinsi]) areas[row.provinsi] = [];
    areas[row.provinsi].push(row.name);
  });
  return areas;
}

const RESET_TTL_MS = 15 * 60 * 1000;

function sha256(value) {
  return crypto.createHash("sha256").update(String(value)).digest("hex");
}

function randomResetCode() {
  return String(crypto.randomInt(100000, 1000000));
}

async function requestPasswordReset(email) {
  const normalized = String(email || "").trim().toLowerCase().slice(0, 190);
  const mailedCopy = "Jika email terdaftar dan aktif, kode verifikasi dikirim ke email itu. Kode berlaku 15 menit.";
  const localCopy = "Jika email terdaftar dan aktif, kode verifikasi akan tampil. Kode berlaku 15 menit.";
  if (!normalized || !normalized.includes("@")) return { error: "Email tidak valid." };
  const user = await findByEmail(normalized);
  if (!user || user.status !== "Aktif") {
    return { ok: true, message: mail.mailEnabled() ? mailedCopy : localCopy };
  }
  await query("UPDATE password_resets SET used_at = NOW() WHERE user_id = ? AND used_at IS NULL", [user.id]);
  const code = randomResetCode();
  const token = crypto.randomBytes(24).toString("hex");
  await query(
    "INSERT INTO password_resets (user_id, email, token_hash, code_hash, expires_at) VALUES (?, ?, ?, ?, ?)",
    [user.id, user.email, sha256(token), bcrypt.hashSync(code, 10), new Date(Date.now() + RESET_TTL_MS)]
  );
  if (mail.mailEnabled()) {
    try {
      await mail.sendResetCode(user.email, code);
    } catch (error) {
      return { error: "Email belum bisa dikirim. Coba lagi beberapa saat.", status: 503 };
    }
    return { ok: true, mailed: true, message: mailedCopy };
  }
  return { ok: true, code, message: localCopy };
}

async function changePassword(session, body) {
  if (!session || !session.id) return { error: "Masuk dulu.", status: 401 };
  const current = String((body && body.current) || "");
  const password = String((body && body.password) || "").trim();
  const confirm = String((body && body.confirm) || "").trim();
  if (!current) return { error: "Kata sandi saat ini wajib diisi." };
  if (password.length < 4) return { error: "Kata sandi baru minimal 4 karakter." };
  if (password.length > 80) return { error: "Kata sandi baru terlalu panjang." };
  if (password !== confirm) return { error: "Konfirmasi kata sandi tidak sama." };
  const user = await findById(session.id);
  if (!user || user.status !== "Aktif") return { error: "Akun tidak bisa mengubah kata sandi.", status: 403 };
  if (!user.password_hash || !bcrypt.compareSync(current, user.password_hash)) {
    return { error: "Kata sandi saat ini tidak cocok.", status: 401 };
  }
  if (bcrypt.compareSync(password, user.password_hash)) {
    return { error: "Kata sandi baru harus berbeda dari kata sandi saat ini." };
  }
  await query("UPDATE users SET password_hash = ? WHERE id = ?", [bcrypt.hashSync(password, 10), user.id]);
  return { ok: true, message: "Kata sandi berhasil diubah." };
}

async function resetPassword(body) {
  const email = String((body && body.email) || "").trim().toLowerCase().slice(0, 190);
  const code = String((body && body.code) || "").trim();
  const password = String((body && body.password) || "").trim();
  const confirm = String((body && body.confirm) || "").trim();
  if (!email || !email.includes("@")) return { error: "Email tidak valid." };
  if (!/^\d{6}$/.test(code)) return { error: "Kode verifikasi tidak valid." };
  if (password.length < 4) return { error: "Kata sandi terlalu pendek." };
  if (confirm && confirm !== password) return { error: "Konfirmasi kata sandi tidak sama." };
  const rows = await query(
    "SELECT * FROM password_resets WHERE email = ? AND used_at IS NULL AND expires_at > NOW() ORDER BY id DESC LIMIT 1",
    [email]
  );
  const row = rows[0];
  if (!row || !bcrypt.compareSync(code, row.code_hash)) {
    return { error: "Kode verifikasi salah atau sudah kedaluwarsa." };
  }
  const user = await findById(row.user_id);
  if (!user || user.status !== "Aktif") return { error: "Akun tidak bisa mengatur ulang kata sandi." };
  await query("UPDATE users SET password_hash = ? WHERE id = ?", [bcrypt.hashSync(password, 10), row.user_id]);
  await query("UPDATE password_resets SET used_at = NOW() WHERE user_id = ? AND used_at IS NULL", [row.user_id]);
  sessions.forEach((session, token) => {
    if (session.id === row.user_id) sessions.delete(token);
  });
  return { ok: true, message: "Kata sandi berhasil diubah. Silakan masuk." };
}

async function register(body) {
  const name = String((body && body.name) || "").trim().slice(0, 160);
  const email = String((body && body.email) || "").trim().toLowerCase().slice(0, 190);
  const password = String((body && body.password) || "").trim();
  const confirm = String((body && body.confirm) || "").trim();
  const provinsi = String((body && body.provinsi) || "").trim().slice(0, 120);
  const kota = String((body && body.kota) || "").trim().slice(0, 120);
  if (!name) return { error: "Nama wajib diisi." };
  if (!email || !email.includes("@")) return { error: "Email tidak valid." };
  if (password.length < 4) return { error: "Kata sandi terlalu pendek." };
  if (confirm && confirm !== password) return { error: "Konfirmasi kata sandi tidak sama." };
  if (!provinsi || !kota) return { error: "Provinsi dan kota wajib diisi." };
  const match = await query(
    "SELECT name FROM kota WHERE name = ? AND provinsi = ? AND status = 'Aktif' LIMIT 1",
    [kota, provinsi]
  );
  if (!match.length) return { error: "Provinsi atau kota tidak valid." };
  return createUser({
    name,
    email,
    password,
    role: "Operator",
    jabatan: "Operator",
    provinsi,
    kota,
    status: "Menunggu"
  });
}

module.exports = {
  publicUser,
  createSession,
  readSession,
  hydrateRequest,
  destroySession,
  loadSessions,
  setSessionCookie,
  clearSessionCookie,
  listUsers,
  currentPublicUser,
  createUser,
  updateUser,
  deleteUser,
  login,
  register,
  registerAreas,
  requestPasswordReset,
  changePassword,
  resetPassword,
  isOperator,
  canEditReport,
  reportVisible
};
