/**
 * Bangun geometri Polda/Polres dari batas kab/kota resmi (WGS84, [lng, lat]).
 * Pemetaan memakai polres_id -> kode Kemendagri. Nama hanya dipakai sekali
 * saat menyusun tabel, dan hanya jika tepat satu wilayah yang cocok.
 * Satuan tanpa batas administrasi tidak diberi polygon.
 */
const fs = require("fs");
const path = require("path");
const polygonClipping = require("polygon-clipping");

const catalog = JSON.parse(fs.readFileSync("tmp-geo/polres-catalog.json", "utf8"));
const cities = JSON.parse(fs.readFileSync("tmp-geo/indonesia_city.geojson", "utf8")).features;

const EPS = 0.0022;

/** Kunci poldaKey|polresId -> kode Kemendagri. Id Polres tidak unik antar Polda. */
const CODE_BY_KEY = {
  "Sumatera Utara|31": "12.10",
  "Sumatera Utara|625": "12.22",
  "Sumatera Utara|40": "12.77",
  "Sumatera Utara|30": "12.72",
  "Sumatera Utara|37": "12.07",
  "Sumatera Utara|34": "12.06",
  "Sumatera Utara|32": "12.12",
  "Kepulauan Riau|62": "21.71",
  "Kepulauan Riau|63": "21.72",
  "Sumatera Selatan|112": "16.73",
  "Bengkulu|121": "17.06",
  "Kepulauan Bangka Belitung|134": "19.71",
  "Banten|145": "36.72",
  "Jakarta Raya|157": "32.76",
  "Jakarta Raya|817": "36.03",
  "Jawa Barat|174": "32.77",
  "Jawa Tengah|197": "33.73",
  "Jawa Tengah|184": "33.02",
  "Jawa Tengah|201": "33.01",
  "Jawa Tengah|214": "33.18",
  "Yogyakarta|221": "34.01",
  "Yogyakarta|222": "34.04",
  "Jawa Timur|506": "35.79",
  "Jawa Timur|244": "35.10",
  "Jawa Timur|260": "35.15",
  "Jawa Timur|231": "35.04",
  "Kalimantan Barat|305": "61.72",
  "Sulawesi Selatan|363": "73.10",
  "Sulawesi Tengah|389": "72.04",
  "Sulawesi Utara|537": "71.09",
  "Maluku|424": "81.03",
  "Maluku|423": "81.04",
  "Maluku|427": "81.07",
  "Maluku|420": "81.71",
  "Maluku Utara|695": "82.08",
  "Maluku Utara|564": "82.72",
  "Sulawesi Barat|355": "76.01",
  "Sulawesi Barat|371": "76.02",
  "Kalimantan Utara|578": "65.01",
  "Papua Barat|456": "92.02"
};

const POLDA_PROVINCES = {
  Aceh: [11],
  Bali: [51],
  Banten: [36],
  Bengkulu: [17],
  Gorontalo: [75],
  "Jakarta Raya": [31],
  Jambi: [15],
  "Jawa Barat": [32],
  "Jawa Tengah": [33],
  "Jawa Timur": [35],
  "Kalimantan Barat": [61],
  "Kalimantan Selatan": [63],
  "Kalimantan Tengah": [62],
  "Kalimantan Timur": [64],
  "Kalimantan Utara": [65],
  "Kepulauan Bangka Belitung": [19],
  "Kepulauan Riau": [21],
  Lampung: [18],
  Maluku: [81],
  "Maluku Utara": [82],
  "Nusa Tenggara Barat": [52],
  "Nusa Tenggara Timur": [53],
  Papua: [94, 95, 96, 97],
  "Papua Barat": [91, 98],
  Riau: [14],
  "Sulawesi Barat": [76],
  "Sulawesi Selatan": [73],
  "Sulawesi Tengah": [72],
  "Sulawesi Tenggara": [74],
  "Sulawesi Utara": [71],
  "Sumatera Barat": [13],
  "Sumatera Selatan": [16],
  "Sumatera Utara": [12],
  Yogyakarta: [34]
};

/** Kab/kota di luar DKI yang di katalog masuk Polda Metro Jaya, bukan Polda provinsinya. */
const JAKARTA_EXTRA = new Set(["32.16", "32.75", "32.76", "36.03", "36.74"]);

/** Satuan fungsional, bukan wilayah kab/kota. Sengaja tanpa polygon. */
const NO_GEOMETRY = {
  "Sumatera Utara|35": "Polres pelabuhan, tidak ada batas kab/kota",
  "Jakarta Raya|159": "Polres pelabuhan, tidak ada batas kab/kota",
  "Jakarta Raya|158": "Polres bandara, tidak ada batas kab/kota",
  "Jakarta Raya|153": "POLRES METRO TANGERANG bentrok dengan POLRES TANGERANG, KAB (36.03) dan POLRESTA TANGERANG (36.71); tidak digandakan",
  "Jawa Timur|237": "Polres pelabuhan, tidak ada batas kab/kota",
  "Bali|820": "Polres bandara, tidak ada batas kab/kota",
  "Sulawesi Selatan|352": "Polres pelabuhan, tidak ada batas kab/kota"
};

const NOTES = {
  "Kepulauan Riau|62": "Polresta Barelang = Kota Batam (Batam, Rempang, Galang), kode 21.71",
  "Maluku|420": "Geometri yang dipakai hanya Kota Ambon (81.71). Pulau-pulau Lease tidak digabung karena daftar kecamatan resmi tidak tersedia",
  "Maluku|424": "Nama lama Maluku Tenggara Barat memakai kode yang sama dengan Kabupaten Kepulauan Tanimbar (81.03); polygon tidak digandakan",
  "Sumatera Utara|32": "Nama lama Toba Samosir; batas resmi sekarang Kabupaten Toba (12.12)"
};

function norm(value) {
  return String(value || "")
    .toUpperCase()
    .replace(/\./g, " ")
    .replace(/[^A-Z0-9 ]/g, " ")
    .replace(/\bKABUPATEN\b/g, "KAB")
    .replace(/\bADMINISTRASI\b/g, "ADM")
    .replace(/\s+/g, " ")
    .trim();
}

function canonical(value) {
  let s = norm(value).replace(/^(POLRESTABES|POLRESTA|POLRES|METROPOLITAN|METRO)\s+/, "");
  let type = "kab";
  if (/^(KAB ADM|KOTA ADM|KAB|KOTA)\s+/.test(s)) {
    type = /^KOTA/.test(s) ? "kota" : "kab";
    s = s.replace(/^(KAB ADM|KOTA ADM|KAB|KOTA)\s+/, "");
  } else if (/\sKOTA$/.test(s)) {
    type = "kota";
    s = s.replace(/\sKOTA$/, "");
  }
  return type + "|" + s.replace(/\s+/g, " ").trim();
}

function distToSeg(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy || 1e-18;
  let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function simplifyRing(ring, eps) {
  if (!ring || ring.length < 4) return null;
  const open = ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]
    ? ring.slice(0, -1)
    : ring.slice();
  if (open.length < 3) return null;
  function dp(pts) {
    if (pts.length < 3) return pts;
    let max = 0;
    let idx = 0;
    for (let i = 1; i < pts.length - 1; i += 1) {
      const d = distToSeg(pts[i], pts[0], pts[pts.length - 1]);
      if (d > max) {
        max = d;
        idx = i;
      }
    }
    if (max > eps) {
      const left = dp(pts.slice(0, idx + 1));
      const right = dp(pts.slice(idx));
      return left.slice(0, -1).concat(right);
    }
    return [pts[0], pts[pts.length - 1]];
  }
  const simplified = dp(open.concat([open[0]])).slice(0, -1);
  const quant = [];
  simplified.forEach((pt) => {
    const q = [Math.round(pt[0] * 10000) / 10000, Math.round(pt[1] * 10000) / 10000];
    const prev = quant[quant.length - 1];
    if (!prev || prev[0] !== q[0] || prev[1] !== q[1]) quant.push(q);
  });
  if (quant.length < 3) return null;
  quant.push([quant[0][0], quant[0][1]]);
  return quant;
}

function ringArea(ring) {
  let s = 0;
  for (let i = 0; i < ring.length - 1; i += 1) {
    s += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return s * 0.5;
}

function simplifyGeometry(geometry) {
  const polys = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  const out = [];
  polys.forEach((poly) => {
    const rings = [];
    poly.forEach((ring) => {
      const next = simplifyRing(ring, EPS);
      if (next && Math.abs(ringArea(next)) > 1e-6) rings.push(next);
    });
    if (rings.length) out.push(rings);
  });
  if (!out.length) return null;
  return { type: "MultiPolygon", coordinates: out };
}

function pointInRing(pt, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    const intersect = ((yi > pt[1]) !== (yj > pt[1])) &&
      (pt[0] < ((xj - xi) * (pt[1] - yi)) / ((yj - yi) || 1e-12) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function interiorPoint(geometry) {
  const polys = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  let best = null;
  let bestArea = -1;
  polys.forEach((poly) => {
    const ring = poly[0];
    if (!ring) return;
    const area = Math.abs(ringArea(ring));
    if (area <= bestArea) return;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    ring.forEach((p) => {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    });
    const steps = 12;
    let chosen = null;
    for (let iy = 1; iy < steps && !chosen; iy += 1) {
      for (let ix = 1; ix < steps; ix += 1) {
        const p = [minX + ((maxX - minX) * ix) / steps, minY + ((maxY - minY) * iy) / steps];
        if (pointInRing(p, ring)) {
          chosen = p;
          break;
        }
      }
    }
    if (chosen) {
      best = chosen;
      bestArea = area;
    }
  });
  return best;
}

function bboxOf(geometry) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const walk = (coords) => {
    if (typeof coords[0] === "number") {
      if (coords[0] < minX) minX = coords[0];
      if (coords[0] > maxX) maxX = coords[0];
      if (coords[1] < minY) minY = coords[1];
      if (coords[1] > maxY) maxY = coords[1];
      return;
    }
    coords.forEach(walk);
  };
  walk(geometry.coordinates);
  return [minX, minY, maxX, maxY];
}

function geomParts(geometry) {
  if (!geometry) return [];
  if (geometry.type === "Polygon") return [geometry.coordinates];
  if (geometry.type === "MultiPolygon") return geometry.coordinates;
  return [];
}

const byCode = new Map();
const byKey = new Map();
cities.forEach((feature) => {
  const props = feature.properties || {};
  if (!props.kemdagri_code || !feature.geometry) return;
  const simple = simplifyGeometry(feature.geometry);
  if (!simple) return;
  byCode.set(props.kemdagri_code, {
    code: props.kemdagri_code,
    bps: props.id,
    name: props.kemdagri_name,
    provinceId: props.province_id,
    geometry: simple
  });
  [canonical(props.kemdagri_name), canonical(props.city_name)].forEach((key) => {
    if (!byKey.has(key)) byKey.set(key, []);
    const list = byKey.get(key);
    if (!list.some((item) => item.code === props.kemdagri_code)) {
      list.push({ code: props.kemdagri_code, name: props.kemdagri_name });
    }
  });
});

function allowedArea(row, area) {
  if (row.poldaKey === "Jakarta Raya") {
    return Number(area.provinceId) === 31 || JAKARTA_EXTRA.has(area.code);
  }
  const provinces = POLDA_PROVINCES[row.poldaKey] || [];
  if (!provinces.includes(Number(area.provinceId))) return false;
  if (JAKARTA_EXTRA.has(area.code)) return false;
  return true;
}

function lookupName(row) {
  const key = canonical(row.label);
  const pick = (hits) => hits.filter((hit) => allowedArea(row, byCode.get(hit.code)));
  let hits = pick(byKey.get(key) || []);
  if (hits.length !== 1) {
    const other = key.indexOf("kota|") === 0 ? "kab|" + key.slice(5) : "kota|" + key.slice(4);
    const alt = pick(byKey.get(other) || []);
    if (alt.length === 1) hits = alt;
  }
  return hits;
}

const assigned = [];
const missing = [];
catalog.forEach((row) => {
  const mapKey = row.poldaKey + "|" + row.polresId;
  if (NO_GEOMETRY[mapKey]) {
    missing.push({ ...row, reason: NO_GEOMETRY[mapKey] });
    return;
  }
  let code = CODE_BY_KEY[mapKey] || "";
  let how = code ? "tabel-kode" : "";
  if (!code) {
    const hits = lookupName(row);
    if (hits.length === 1) {
      code = hits[0].code;
      how = "kode-tunggal";
    }
  }
  if (!code || !byCode.has(code)) {
    missing.push({ ...row, reason: code ? "kode " + code + " tidak ada di batas resmi" : "tidak ada kode wilayah tunggal" });
    return;
  }
  assigned.push({ ...row, code, how, note: NOTES[mapKey] || "" });
});

const byCodeOwners = new Map();
assigned.forEach((row) => {
  if (!byCodeOwners.has(row.code)) byCodeOwners.set(row.code, []);
  byCodeOwners.get(row.code).push(row);
});

const kept = [];
const overlaps = [];
byCodeOwners.forEach((rows, code) => {
  if (rows.length === 1) {
    kept.push(rows[0]);
    return;
  }
  const preferred = rows.find((row) => row.how === "kode-tunggal") ||
    rows.find((row) => /,?\s*KAB\b/i.test(row.polres)) ||
    rows.find((row) => /\bKOTA\b/i.test(row.polres)) ||
    rows[0];
  kept.push(preferred);
  rows.forEach((row) => {
    if (row === preferred) return;
    overlaps.push({
      polresId: row.polresId,
      polda: row.poldaKey,
      label: row.label,
      code,
      other: preferred.polresId + " " + preferred.label,
      reason: "kode wilayah yang sama dipakai satuan lain; polygon tidak digandakan"
    });
    missing.push({
      ...row,
      reason: "kode " + code + " sudah dipakai " + preferred.label + "; polygon tidak digandakan"
    });
  });
});

const polresFeatures = [];
const invalid = [];
kept.forEach((row) => {
  const area = byCode.get(row.code);
  const geometry = area.geometry;
  const box = bboxOf(geometry);
  const outsideId = box[0] < 94 || box[2] > 142 || box[1] < -12 || box[3] > 8;
  let badRing = false;
  geomParts(geometry).forEach((poly) => {
    poly.forEach((ring) => {
      if (ring.length < 4) badRing = true;
      const a = ring[0];
      const b = ring[ring.length - 1];
      if (a[0] !== b[0] || a[1] !== b[1]) badRing = true;
      ring.forEach((pt) => {
        if (!Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) badRing = true;
      });
    });
  });
  if (badRing || outsideId) {
    invalid.push({ polresId: row.polresId, label: row.label, polda: row.poldaKey, code: row.code, outsideId, badRing });
  }
  polresFeatures.push({
    type: "Feature",
    properties: {
      polresId: row.polresId,
      polda: row.poldaKey,
      polres: row.label,
      code: row.code,
      wilayah: area.name,
      bps: area.bps
    },
    geometry
  });
});

const poldaGroups = new Map();
polresFeatures.forEach((feature) => {
  const key = feature.properties.polda;
  if (!poldaGroups.has(key)) poldaGroups.set(key, []);
  poldaGroups.get(key).push(feature);
});

const poldaFeatures = [];
const unionNotes = [];
poldaGroups.forEach((features, polda) => {
  let acc = null;
  let failed = false;
  features.forEach((feature) => {
    const parts = geomParts(feature.geometry);
    try {
      acc = acc ? polygonClipping.union(acc, parts) : parts;
    } catch (err) {
      failed = true;
      unionNotes.push(polda + ": union gagal (" + err.message + ")");
    }
  });
  let geometry = null;
  if (!failed && acc && acc.length) {
    geometry = { type: "MultiPolygon", coordinates: acc };
  } else {
    geometry = {
      type: "MultiPolygon",
      coordinates: features.flatMap((feature) => geomParts(feature.geometry))
    };
    unionNotes.push(polda + ": polda memakai kumpulan kab/kota tanpa dissolve");
  }
  poldaFeatures.push({
    type: "Feature",
    properties: { name: polda, members: features.length },
    geometry
  });
});

const outside = [];
const poldaGeom = new Map(poldaFeatures.map((feature) => [feature.properties.name, feature.geometry]));
polresFeatures.forEach((feature) => {
  const parent = poldaGeom.get(feature.properties.polda);
  const pt = interiorPoint(feature.geometry);
  if (!pt || !parent) {
    outside.push({ polresId: feature.properties.polresId, label: feature.properties.polres, polda: feature.properties.polda, reason: "tidak ada titik uji" });
    return;
  }
  const hit = geomParts(parent).some((poly) => pointInRing(pt, poly[0]));
  if (!hit) {
    outside.push({
      polresId: feature.properties.polresId,
      label: feature.properties.polres,
      polda: feature.properties.polda,
      code: feature.properties.code,
      reason: "titik dalam polygon berada di luar batas Polda"
    });
  }
});

const geometricOverlaps = [];
for (let i = 0; i < polresFeatures.length; i += 1) {
  const a = polresFeatures[i];
  const ba = bboxOf(a.geometry);
  for (let j = i + 1; j < polresFeatures.length; j += 1) {
    const b = polresFeatures[j];
    const bb = bboxOf(b.geometry);
    if (ba[2] < bb[0] || bb[2] < ba[0] || ba[3] < bb[1] || bb[3] < ba[1]) continue;
    let inter = [];
    try {
      inter = polygonClipping.intersection(geomParts(a.geometry), geomParts(b.geometry));
    } catch (err) {
      geometricOverlaps.push({ a: a.properties.polres, b: b.properties.polres, reason: "uji tumpang tindih gagal" });
      continue;
    }
    let area = 0;
    inter.forEach((poly) => poly.forEach((ring, idx) => {
      const signed = ringArea(ring);
      area += idx === 0 ? Math.abs(signed) : -Math.abs(signed);
    }));
    if (area > 0.0008) {
      geometricOverlaps.push({
        a: a.properties.polda + " / " + a.properties.polres + " (" + a.properties.code + ")",
        b: b.properties.polda + " / " + b.properties.polres + " (" + b.properties.code + ")",
        area: area.toFixed(5)
      });
    }
  }
}

const bogor = polresFeatures.find((feature) => feature.properties.polda === "Jawa Barat" && feature.properties.polres === "Bogor Kota");
const bogorPoint = bogor ? interiorPoint(bogor.geometry) : null;

const outDir = path.join("public", "data", "wilayah");
fs.mkdirSync(outDir, { recursive: true });
const mapRows = kept.map((row) => ({
  polresId: row.polresId,
  poldaKey: row.poldaKey,
  label: row.label,
  codes: [row.code],
  wilayah: byCode.get(row.code).name,
  how: row.how,
  note: row.note
}));
fs.writeFileSync(path.join(outDir, "polres-wilayah.json"), JSON.stringify({
  crs: "WGS84",
  order: "[lng, lat]",
  source: "Batas kabupaten/kota Indonesia (38 provinsi, kode Kemendagri), disederhanakan untuk peta. Bukan Voronoi dan bukan lingkaran.",
  rows: mapRows
}, null, 2));
fs.writeFileSync(path.join(outDir, "polres.geojson"), JSON.stringify({ type: "FeatureCollection", features: polresFeatures }));
fs.writeFileSync(path.join(outDir, "polda.geojson"), JSON.stringify({ type: "FeatureCollection", features: poldaFeatures }));

const lines = [];
lines.push("# Validasi geometri wilayah Polres");
lines.push("");
lines.push("Sumber batas: kabupaten/kota resmi berkode Kemendagri, WGS84, urutan koordinat [lng, lat].");
lines.push("Pemetaan di `public/data/wilayah/polres-wilayah.json` memakai `polresId`, bukan pencocokan nama saat peta digambar.");
lines.push("Satuan tanpa kode tidak digambar.");
lines.push("");
lines.push("- Polres di katalog: " + catalog.length);
lines.push("- Polres punya geometri: " + polresFeatures.length);
lines.push("- Polda punya geometri: " + poldaFeatures.length);
lines.push("- Tanpa geometri: " + missing.length);
lines.push("- Geometri tidak valid: " + invalid.length);
lines.push("- Titik uji di luar Polda: " + outside.length);
lines.push("- Polygon tumpang tindih: " + geometricOverlaps.length);
if (bogorPoint) {
  const box = bboxOf(bogor.geometry);
  lines.push("- Uji Bogor Kota: kode " + bogor.properties.code + " " + bogor.properties.wilayah + ". Bbox " + box[1].toFixed(3) + ".." + box[3].toFixed(3) + " lintang, " + box[0].toFixed(3) + ".." + box[2].toFixed(3) + " bujur. Titik uji " + bogorPoint[1].toFixed(3) + ", " + bogorPoint[0].toFixed(3) + ". Target pusat kota sekitar -6.595, 106.816.");
} else {
  lines.push("- Uji Bogor Kota: geometri tidak ditemukan");
}
lines.push("");
lines.push("## Tanpa geometri");
lines.push("");
if (!missing.length) lines.push("Tidak ada.");
missing.forEach((row) => {
  lines.push("- " + row.poldaKey + " / " + row.label + " (id " + row.polresId + "): " + row.reason);
});
lines.push("");
lines.push("## Geometri tidak valid");
lines.push("");
if (!invalid.length) lines.push("Tidak ada.");
invalid.forEach((row) => lines.push("- " + row.polda + " / " + row.label + " (" + row.code + ")"));
lines.push("");
lines.push("## Di luar wilayah Polda");
lines.push("");
if (!outside.length) lines.push("Tidak ada.");
outside.forEach((row) => lines.push("- " + row.polda + " / " + row.label + ": " + row.reason));
lines.push("");
lines.push("## Tumpang tindih");
lines.push("");
if (!geometricOverlaps.length) lines.push("Tidak ada tumpang tindih di atas ambang 0.0008 derajat persegi.");
geometricOverlaps.forEach((row) => lines.push("- " + row.a + " beririsan " + row.b + " (luas " + row.area + ")"));
lines.push("");
lines.push("## Catatan pemetaan");
lines.push("");
Object.keys(NOTES).forEach((id) => {
  const row = kept.find((item) => item.poldaKey + "|" + item.polresId === id);
  lines.push("- " + id + (row ? " " + row.label : "") + ": " + NOTES[id]);
});
if (unionNotes.length) {
  lines.push("");
  unionNotes.forEach((note) => lines.push("- " + note));
}
const reportDir = path.join("reports");
fs.mkdirSync(reportDir, { recursive: true });
fs.writeFileSync(path.join(reportDir, "validasi-geometri-wilayah.md"), lines.join("\n") + "\n");

const polresStat = fs.statSync(path.join(outDir, "polres.geojson"));
const poldaStat = fs.statSync(path.join(outDir, "polda.geojson"));
console.log(JSON.stringify({
  polres: polresFeatures.length,
  polda: poldaFeatures.length,
  missing: missing.length,
  invalid: invalid.length,
  outside: outside.length,
  overlap: geometricOverlaps.length,
  bogor: bogorPoint,
  bogorCode: bogor && bogor.properties.code,
  polresBytes: polresStat.size,
  poldaBytes: poldaStat.size
}, null, 2));
