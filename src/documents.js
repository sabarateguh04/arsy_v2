const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const { query } = require("./db");
const store = require("./store");

const ALLOWED_EXT = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg"
};

const PREVIEW_EXT = { pdf: true, png: true, jpg: true, jpeg: true };

function docsDir() {
  const dir = path.join(store.uploadsDir, "docs");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function extOf(name) {
  return path.extname(String(name || "")).toLowerCase();
}

function allowedExt(name) {
  return ALLOWED_EXT[extOf(name)] || "";
}

function uploadMiddleware() {
  return multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => cb(null, docsDir()),
      filename: (req, file, cb) => {
        const ext = allowedExt(file.originalname) ? extOf(file.originalname) : "";
        cb(null, Date.now().toString(36) + "-" + crypto.randomBytes(4).toString("hex") + ext);
      }
    }),
    limits: { fileSize: 20 * 1024 * 1024, files: 1 },
    fileFilter: (req, file, cb) => {
      if (allowedExt(file.originalname)) cb(null, true);
      else cb(new Error("Jenis berkas tidak didukung. Gunakan PDF, Word, Excel, PowerPoint, atau gambar."));
    }
  }).single("file");
}

function publicRow(row) {
  const ext = extOf(row.original_name || row.stored_name).replace(".", "");
  return {
    id: row.id,
    title: row.title,
    originalName: row.original_name,
    mime: row.mime,
    ext,
    size: Number(row.size_bytes) || 0,
    uploadedBy: row.uploader_name || "",
    uploadedAt: row.created_at,
    preview: !!PREVIEW_EXT[ext]
  };
}

function filePath(row) {
  const name = path.basename(String(row.stored_name || ""));
  if (!name || name === "." || name === "..") return "";
  return path.join(docsDir(), name);
}

async function list() {
  const rows = await query(
    "SELECT d.*, u.name AS uploader_name FROM documents d LEFT JOIN users u ON u.id = d.uploaded_by ORDER BY d.created_at DESC, d.id DESC"
  );
  return rows.map(publicRow);
}

async function findById(id) {
  const rows = await query(
    "SELECT d.*, u.name AS uploader_name FROM documents d LEFT JOIN users u ON u.id = d.uploaded_by WHERE d.id = ? LIMIT 1",
    [id]
  );
  return rows[0] || null;
}

async function create(file, title, uploaderId) {
  const original = path.basename(String((file && file.originalname) || "")).slice(0, 180);
  if (!file || !file.filename || !original) return { error: "Pilih berkas yang akan diunggah." };
  if (!allowedExt(original) && !allowedExt(file.filename)) {
    return { error: "Jenis berkas tidak didukung." };
  }
  const label = String(title || "").trim().slice(0, 180) || original.replace(/\.[^.]+$/, "") || original;
  await query(
    "INSERT INTO documents (title, original_name, stored_name, mime, size_bytes, uploaded_by) VALUES (?, ?, ?, ?, ?, ?)",
    [label, original, file.filename, file.mimetype || allowedExt(original) || "application/octet-stream", Number(file.size) || 0, uploaderId || null]
  );
  const rows = await query("SELECT d.*, u.name AS uploader_name FROM documents d LEFT JOIN users u ON u.id = d.uploaded_by WHERE d.stored_name = ? ORDER BY d.id DESC LIMIT 1", [file.filename]);
  return { row: publicRow(rows[0]) };
}

async function remove(id) {
  const row = await findById(id);
  if (!row) return { error: "Dokumen tidak ditemukan.", status: 404 };
  const stored = filePath(row);
  await query("DELETE FROM documents WHERE id = ?", [id]);
  if (stored && fs.existsSync(stored)) fs.unlinkSync(stored);
  return { ok: true };
}

module.exports = {
  ALLOWED_EXT,
  allowedExt,
  docsDir,
  uploadMiddleware,
  list,
  findById,
  filePath,
  create,
  remove,
  publicRow
};
