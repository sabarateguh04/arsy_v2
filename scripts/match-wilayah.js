const fs = require("fs");

const catalog = JSON.parse(fs.readFileSync("tmp-geo/polres-catalog.json", "utf8"));
const cities = JSON.parse(fs.readFileSync("tmp-geo/indonesia_city.geojson", "utf8")).features;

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
  let s = norm(value);
  s = s.replace(/^(POLRESTABES|POLRESTA|POLRES|METROPOLITAN|METRO)\s+/, "");
  let type = "kab";
  if (/^(KAB ADM|KOTA ADM|KAB|KOTA)\s+/.test(s)) {
    type = /^KOTA/.test(s) ? "kota" : "kab";
    s = s.replace(/^(KAB ADM|KOTA ADM|KAB|KOTA)\s+/, "");
  } else if (/\sKOTA$/.test(s)) {
    type = "kota";
    s = s.replace(/\sKOTA$/, "");
  }
  s = s.replace(/\s+/g, " ").trim();
  return type + "|" + s;
}

const byKey = new Map();
cities.forEach((feature) => {
  const p = feature.properties || {};
  if (p.id == null) return;
  const keys = [canonical(p.kemdagri_name), canonical(p.city_name)];
  keys.forEach((key) => {
    if (!byKey.has(key)) byKey.set(key, []);
    const list = byKey.get(key);
    if (!list.some((item) => item.id === p.id)) list.push(p);
  });
});

const unmatched = [];
const ambiguous = [];
const matched = [];
catalog.forEach((row) => {
  const key = canonical(row.label);
  const hits = byKey.get(key) || [];
  if (hits.length === 1) matched.push({ ...row, code: hits[0].kemdagri_code, id: hits[0].id, wilayah: hits[0].kemdagri_name });
  else if (hits.length > 1) ambiguous.push({ label: row.label, polda: row.poldaKey, polresId: row.polresId, hits: hits.map((h) => h.kemdagri_code + " " + h.kemdagri_name) });
  else unmatched.push({ label: row.label, raw: row.polres, polda: row.poldaKey, polresId: row.polresId, key });
});

console.log("matched", matched.length, "ambiguous", ambiguous.length, "unmatched", unmatched.length);
console.log("--- AMBIGUOUS ---");
ambiguous.forEach((row) => console.log(row.polda, row.polresId, row.label, "=>", row.hits.join(" | ")));
console.log("--- UNMATCHED ---");
unmatched.forEach((row) => console.log(row.polda + "\t" + row.polresId + "\t" + row.label + "\t" + row.raw));
