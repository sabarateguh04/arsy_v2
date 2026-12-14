const path = require("path");
const crypto = require("crypto");
const express = require("express");
const users = require("../users");
const kompulirApi = require("./routes");

const router = express.Router();
const publicDir = path.join(__dirname, "..", "..", "kompulir-public");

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

router.use("/api", async (req, res, next) => {
  const route = req.path;
  if (route !== "/meta" && route !== "/health" && route !== "/kompulir" && !route.startsWith("/kompulir/")) {
    next();
    return;
  }
  if (!hasValidSmConnectKey(req)) {
    try {
      const user = await users.currentPublicUser(req);
      if (!user) {
        res.status(401).json({ error: "Masuk dulu." });
        return;
      }
    } catch (error) {
      res.status(401).json({ error: "Masuk dulu." });
      return;
    }
  }
  kompulirApi(req, res, next);
});

router.get(["/kompulir", "/kompulir/"], (req, res) => {
  res.set("Cache-Control", "no-store");
  res.sendFile(path.join(publicDir, "index.html"));
});

router.get("/kompulir/vendor/chart.umd.js", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "..", "node_modules", "chart.js", "dist", "chart.umd.js"));
});

router.get("/kompulir/vendor/html2canvas.min.js", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "..", "node_modules", "html2canvas", "dist", "html2canvas.min.js"));
});

router.use("/kompulir", express.static(publicDir, { index: false, fallthrough: false }));

module.exports = router;
