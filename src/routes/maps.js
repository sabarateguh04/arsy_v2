const express = require("express");

const router = express.Router();
const HOST = /^(?:maps\.googleapis\.com|maps\.gstatic\.com|maps\.google\.com|www\.google\.com|www\.gstatic\.com|khms\d*\.(?:googleapis\.com|google\.com)|mts\d*\.googleapis\.com|cbks?\d*\.googleapis\.com|streetviewpixels-pa\.googleapis\.com|earthbuilder\.googleapis\.com|geo\d+\.ggpht\.com|lh\d+\.(?:ggpht|googleusercontent)\.com)$/;
const TEXT = /javascript|ecmascript|text\/css|svg|html|text\/plain|\/json(?!\+)/;

let scriptCache = { at: 0, body: "" };
let routeSession = { at: 0, token: "", failed: false };

async function getGoogleRouteSession(key) {
  if (!key) return "";
  const now = Date.now();
  if (routeSession.token && now - routeSession.at < 60 * 60 * 1000) return routeSession.token;
  if (routeSession.failed && now - routeSession.at < 10 * 60 * 1000) return "";
  try {
    const res = await fetch("https://tile.googleapis.com/v1/createSession?key=" + encodeURIComponent(key), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mapType: "roadmap", language: "id", region: "ID" })
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.session) {
        routeSession = { at: now, token: data.session, failed: false };
        return data.session;
      }
    }
  } catch (_) {}
  routeSession = { at: now, token: "", failed: true };
  return "";
}

function mapKey() {
  return process.env.GOOGLE_MAPS_API_KEY || "";
}

function allowed(host) {
  return HOST.test(host);
}

function rewrite(text) {
  return text.replace(/https?:\/\/([a-z0-9.-]+)/gi, (full, host) => {
    return allowed(host) ? "/maps/p/" + host : full;
  });
}

async function forward(req, res, host, pathAndQuery) {
  const key = mapKey();
  if (!allowed(host) || !key) {
    res.status(404).end();
    return;
  }
  let target = "https://" + host + pathAndQuery;
  if (host === "maps.googleapis.com" && !/[?&]key=/.test(pathAndQuery)) {
    target += (pathAndQuery.includes("?") ? "&" : "?") + "key=" + encodeURIComponent(key);
  }
  const headers = {
    "user-agent": req.get("user-agent") || "Mozilla/5.0",
    accept: req.get("accept") || "*/*",
    "accept-language": req.get("accept-language") || "id"
  };
  if (req.get("referer")) headers.referer = req.get("referer");
  if (req.get("origin")) headers.origin = req.get("origin");
  for (const [name, value] of Object.entries(req.headers)) {
    if (name.startsWith("x-")) headers[name] = value;
  }
  const init = { method: req.method === "HEAD" ? "GET" : req.method, headers, redirect: "follow" };
  if (req.method === "POST") {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    init.body = Buffer.concat(chunks);
    const type = req.get("content-type");
    if (type) headers["content-type"] = type;
  }
  let upstream;
  try {
    upstream = await fetch(target, init);
  } catch (error) {
    res.status(502).end();
    return;
  }
  const type = upstream.headers.get("content-type") || "application/octet-stream";
  const body = Buffer.from(await upstream.arrayBuffer());
  res.status(upstream.status);
  res.set("X-Content-Type-Options", "nosniff");
  res.set("Cache-Control", type.includes("javascript") ? "no-store" : "public, max-age=300");
  if (TEXT.test(type)) {
    res.type(type).send(rewrite(body.toString("utf8")));
    return;
  }
  res.set("Content-Type", type);
  res.send(body);
}

router.get("/js", async (req, res) => {
  const key = mapKey();
  if (!key) {
    res.status(204).end();
    return;
  }
  try {
    if (!scriptCache.body || Date.now() - scriptCache.at > 10 * 60 * 1000) {
      const upstream = await fetch("https://maps.googleapis.com/maps/api/js?v=weekly&loading=async&key=" + encodeURIComponent(key), {
        headers: {
          "user-agent": req.get("user-agent") || "Mozilla/5.0",
          referer: req.get("referer") || ""
        }
      });
      if (!upstream.ok) {
        res.status(502).type("js").send("/* maps unavailable */");
        return;
      }
      scriptCache = { at: Date.now(), body: await upstream.text() };
    }
  } catch (error) {
    res.status(502).type("js").send("/* maps unavailable */");
    return;
  }
  res.set("Cache-Control", "private, no-store");
  res.set("X-Content-Type-Options", "nosniff");
  res.type("js").send(rewrite(scriptCache.body));
});

router.get("/route-tile/:z/:x/:y", async (req, res) => {
  const z = Number(req.params.z);
  const x = Number(req.params.x);
  const y = Number(req.params.y);
  if (!Number.isInteger(z) || !Number.isInteger(x) || !Number.isInteger(y)) {
    res.status(400).end();
    return;
  }
  const key = mapKey();
  const session = await getGoogleRouteSession(key);
  const url = session
    ? `https://tile.googleapis.com/v1/2dtiles/${z}/${x}/${y}?session=${encodeURIComponent(session)}&key=${encodeURIComponent(key)}`
    : `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${z}/${y}/${x}`;
  try {
    const upstream = await fetch(url, { headers: { "user-agent": "ARSY-CommandCenter/2.0" } });
    if (!upstream.ok) {
      if (session) {
        routeSession = { at: Date.now(), token: "", failed: true };
        const fb = await fetch(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${z}/${y}/${x}`);
        const fbBuf = Buffer.from(await fb.arrayBuffer());
        res.status(fb.status).type(fb.headers.get("content-type") || "image/jpeg").set("Cache-Control", "public, max-age=3600").send(fbBuf);
        return;
      }
      res.status(upstream.status).end();
      return;
    }
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.status(200)
      .type(upstream.headers.get("content-type") || "image/png")
      .set("Cache-Control", "public, max-age=3600")
      .send(buf);
  } catch (_) {
    res.status(502).end();
  }
});

router.use("/p/:host", (req, res) => {
  const host = req.params.host;
  const prefix = "/maps/p/" + host;
  const rest = req.originalUrl.startsWith(prefix) ? req.originalUrl.slice(prefix.length) : req.url;
  forward(req, res, host, rest.startsWith("/") ? rest : "/" + rest);
});

router.use((req, res) => {
  forward(req, res, "maps.googleapis.com", req.originalUrl);
});

module.exports = router;
