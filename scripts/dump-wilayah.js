const fs = require("fs");
require("../src/env").loadEnv();
const { query } = require("../src/kompulir/db");

function titleCaseWilayah(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function poldaMapKey(name) {
  let key = String(name || "").toUpperCase().replace(/\s+/g, " ").trim();
  key = key.replace(/^POLDA\s+/, "").replace(/\./g, "").trim();
  if (!key) return "";
  if (key === "METRO JAYA" || key === "DKI JAKARTA") return "Jakarta Raya";
  if (key === "DI YOGYAKARTA" || key === "DAERAH ISTIMEWA YOGYAKARTA") return "Yogyakarta";
  if (key === "KEP BABEL" || key === "BABEL" || key === "KEPULAUAN BANGKA BELITUNG") {
    return "Kepulauan Bangka Belitung";
  }
  if (key === "KEP RIAU" || key === "KEPRIAU") return "Kepulauan Riau";
  return titleCaseWilayah(key);
}

function polresMapLabel(name) {
  const raw = String(name || "").replace(/\s+/g, " ").trim();
  if (!raw) return "";
  let kind = "";
  let rest = raw;
  if (/^POLRESTABES\s+/i.test(raw)) {
    kind = "kota";
    rest = raw.replace(/^POLRESTABES\s+/i, "").trim();
  } else if (/^POLRESTA\s+/i.test(raw)) {
    kind = "kota";
    rest = raw.replace(/^POLRESTA\s+/i, "").trim();
  } else if (/^POLRES\s+/i.test(raw)) {
    kind = "kab";
    rest = raw.replace(/^POLRES\s+/i, "").trim();
  }
  const label = titleCaseWilayah(rest || raw);
  if (kind === "kota" && !/\bKota\b/i.test(label)) return label + " Kota";
  return label;
}

async function main() {
  const result = await query(
    `SELECT DISTINCT ON (btrim(p.polda_id), lower(regexp_replace(btrim(r.polres), '\\s+', ' ', 'g')))
            btrim(p.polda_id) AS polda_id,
            btrim(p.polda) AS polda,
            btrim(r.polres_id) AS polres_id,
            btrim(r.polres) AS polres
       FROM tbl_polda p
       INNER JOIN tbl_polres r
         ON btrim(r.polda_id) = btrim(p.polda_id)
      WHERE coalesce(p.is_active, true) = true
        AND nullif(btrim(p.polda), '') IS NOT NULL
        AND nullif(btrim(r.polres), '') IS NOT NULL
        AND btrim(p.polda_id) NOT IN ('90', '99')
        AND p.polda ILIKE 'Polda %'
      ORDER BY btrim(p.polda_id),
               lower(regexp_replace(btrim(r.polres), '\\s+', ' ', 'g')),
               r.polres_id`
  );
  const rows = [];
  result.rows.forEach((row) => {
    const name = String(row.polres || "");
    if (/^(DITLANTAS|PJR|PUSDIK)/i.test(name)) return;
    rows.push({
      poldaId: String(row.polda_id || ""),
      polda: String(row.polda || ""),
      poldaKey: poldaMapKey(row.polda),
      polresId: String(row.polres_id || ""),
      polres: name,
      label: polresMapLabel(name)
    });
  });
  fs.mkdirSync("tmp-geo", { recursive: true });
  fs.writeFileSync("tmp-geo/polres-catalog.json", JSON.stringify(rows, null, 2));
  console.log("rows", rows.length, "polda", new Set(rows.map((r) => r.poldaKey)).size);
  process.exit(0);
}

main().catch((err) => {
  console.error(err.code || err.message);
  process.exit(1);
});
