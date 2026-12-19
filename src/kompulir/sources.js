const { query, importQuery } = require('./db');
const { POLDA_SCOPE_SQL, isVisibleCategory } = require('./categories');

const textFilter = `is_deleted = '0' AND is_valid = 0 AND tanggal BETWEEN $1::date AND $2::date`;

function column(key, label, sql, numeric = false) {
  return { key, label, sql, numeric };
}

function dateColumn(key, label) {
  return column(key, label, `to_char(${key}, 'YYYY-MM-DD') AS ${key}`);
}

const SOURCES = [
  {
    key: 'DRIVING LICENSE',
    label: 'Driving License',
    table: 'tbl_import_driving_license',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres', 'jenis_sim'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jenis_sim', 'Jenis SIM', 'jenis_sim'),
      column('jumlah_data', 'Jumlah', 'sum(jumlah)::float8 AS jumlah_data', true),
    ],
  },
  {
    key: 'RAWAN TINDAK PIDANA',
    label: 'Rawan Tindak Pidana',
    table: 'tbl_import_rawan_tindak_pidana',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'RAWAN LANGGAR',
    label: 'Rawan Langgar',
    table: 'tbl_import_rawan_langgar',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'PENDUDUK',
    label: 'Penduduk',
    table: 'tbl_import_penduduk',
    where: `is_deleted = '0' AND is_valid::text = '0' AND tanggal BETWEEN $1::date AND $2::date`,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jumlah_data', 'Jumlah', 'sum(coalesce(pria, 0) + coalesce(wanita, 0))::float8 AS jumlah_data', true),
    ],
  },
  {
    key: 'PANJANG JALAN',
    label: 'Data Jalan',
    table: 'tbl_import_data_jalan',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'BLACKSPOT',
    label: 'Blackspot',
    table: 'tbl_import_blackspot',
    // is_deleted varchar, is_valid integer. Nilai tersimpan '0' dan '1'.
    where: `is_deleted = '0' AND is_valid = 0 AND tanggal BETWEEN $1::date AND $2::date`,
    statusColumn: 'status_blackspot',
    group: ['tanggal', 'polda', 'polres', 'status_blackspot'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('status_blackspot', 'Status blackspot', 'status_blackspot'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'TROUBLESPOT',
    label: 'Troublespot',
    table: 'tbl_import_troublespot',
    // is_deleted varchar, is_valid integer. Nilai tersimpan '0' dan '1'.
    where: `is_deleted = '0' AND is_valid = 0 AND tanggal BETWEEN $1::date AND $2::date`,
    statusColumn: 'status_troublespot',
    group: ['tanggal', 'polda', 'polres', 'status_troublespot'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('status_troublespot', 'Status troublespot', 'status_troublespot'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'PEOPLE MOBILITY',
    label: 'People Mobility',
    table: 'tbl_import_people_mobility',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jumlah_data_in', 'Jumlah masuk', 'sum(pengunjung_lk_datang + pengunjung_pr_datang)::float8 AS jumlah_data_in', true),
      column('jumlah_out', 'Jumlah keluar', 'sum(pengunjung_lk_berangkat + pengunjung_pr_berangkat)::float8 AS jumlah_out', true),
    ],
  },
  {
    key: 'RAWAN MACET / PERLAMBATAN',
    label: 'Rawan Macet / Perlambatan',
    table: 'tbl_import_rawan_macet',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'VEHICLE',
    label: 'Vehicle',
    // Nama pendek di import (JAWA TIMUR / JOMBANG) dihubungkan ke nama resmi satker.
    table: `(SELECT r.tanggal,
                    r.jenis_kendaraan,
                    r.jumlah,
                    r.is_deleted,
                    btrim(s.polda) AS polda,
                    btrim(s.polres) AS polres
               FROM tbl_import_ranmor_eri r
               JOIN mstr_satker_eri s
                 ON upper(btrim(s.nama_polda)) = upper(btrim(r.polda))
                AND upper(btrim(s.nama_polres)) = upper(btrim(r.polres))
              WHERE r.is_deleted = 0
                AND r.tanggal BETWEEN $1::date AND $2::date) tbl_import_ranmor_eri`,
    where: 'is_deleted = 0 AND tanggal BETWEEN $1::date AND $2::date',
    snapshot: {
      value: 'jumlah',
      grain: ['jenis_kendaraan'],
      satker: true,
      from: `SELECT btrim(polda) AS polda,
                    btrim(polres) AS polres,
                    tanggal,
                    btrim(jenis_kendaraan::text) AS jenis_kendaraan,
                    jumlah::float8 AS jumlah,
                    ctddate, ctdtime, ctdupd, rowid
               FROM tbl_import_ranmor_eri
              WHERE is_deleted = 0
                AND tanggal >= $1::date
                AND tanggal <= $2::date
                AND nullif(btrim(polres), '') IS NOT NULL`,
    },
    group: ['tanggal', 'polda', 'polres', 'jenis_kendaraan'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jenis_kendaraan', 'Jenis kendaraan', 'jenis_kendaraan'),
      column('jumlah_data', 'Jumlah', 'sum(jumlah)::float8 AS jumlah_data', true),
    ],
  },
  {
    key: 'TRAFFIC',
    label: 'Traffic',
    table: 'tbl_import_traffic_data',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('bus', 'Bus', 'sum(bus)::float8 AS bus', true),
      column('minibus', 'Minibus', 'sum(minibus)::float8 AS minibus', true),
      column('truck', 'Truck', 'sum(truck)::float8 AS truck', true),
      column('motor', 'Motor', 'sum(motor)::float8 AS motor', true),
      column('ransus', 'Ransus', 'sum(ransus)::float8 AS ransus', true),
      column('jumlah_data', 'Jumlah', 'sum(jumlah)::float8 AS jumlah_data', true),
    ],
  },
  {
    key: 'RAWAN LAKA',
    label: 'Rawan Laka',
    table: 'tbl_import_rawan_laka',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'ACCIDENT',
    label: 'Accident',
    table: 'tbl_import_data_kecelakaan_irsms',
    where: `is_delete::text = '0' AND is_valid = 1 AND tanggal_kejadian BETWEEN $1::date AND $2::date`,
    reportAggregate: 'count(*)',
    group: ['tanggal_kejadian', 'polda', 'polres', 'tingkat_kecelakaan'],
    columns: [
      dateColumn('tanggal_kejadian', 'Tanggal kejadian'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('tingkat_kecelakaan', 'Tingkat kecelakaan', 'tingkat_kecelakaan'),
      column('jumlah_laka', 'Jumlah laka', 'count(*)::int AS jumlah_laka', true),
      column('meninggal', 'Meninggal', 'sum(jumlah_md)::float8 AS meninggal', true),
      column('luka_berat', 'Luka berat', 'sum(jumlah_lb)::float8 AS luka_berat', true),
      column('luka_ringan', 'Luka ringan', 'sum(jumlah_lr)::float8 AS luka_ringan', true),
    ],
  },
  {
    key: 'RAWAN BENCANA',
    label: 'Rawan Bencana',
    table: 'tbl_import_rawan_bencana',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'OBJECT VITAL',
    label: 'Object Vital',
    table: 'tbl_import_object_vital',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres', 'jenis_fasilitas'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jenis_fasilitas', 'Jenis fasilitas', 'jenis_fasilitas'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'OPERATION CONTROL',
    label: 'Operation Control',
    table: 'tbl_import_operation_control',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres', 'jenis_giat'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jenis_giat', 'Jenis giat', 'jenis_giat'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'CONTIGENCY SERVICE',
    label: 'Contingency Service',
    table: 'tbl_import_contigency_service',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres', 'jenis_contigency'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jenis_contigency', 'Jenis contigency', 'jenis_contigency'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'MEDIA ACTIVITY',
    label: 'Media Activity',
    table: 'tbl_import_media_activity',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres', 'media_sosial'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('media_sosial', 'Media sosial', 'media_sosial'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'VIOLATION',
    label: 'Violation',
    table: 'tbl_summary_dakgar_polres',
    where: 'tanggal BETWEEN $1::date AND $2::date',
    reportAggregate: `sum(jumlah) FILTER (WHERE upper(btrim(sub_kategori::text)) = 'TILANG')`,
    group: ['tanggal', 'polda', 'polres', 'kategori', 'sub_kategori'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('kategori', 'Kategori', 'kategori'),
      column('sub_kategori', 'Sub kategori', 'sub_kategori'),
      column('jumlah_data', 'Jumlah', 'sum(jumlah)::float8 AS jumlah_data', true),
    ],
  },
];

function listedSources() {
  return SOURCES.filter((source) => isVisibleCategory(source.key));
}

function whereSql(source) {
  const scope = source.poldaScope || POLDA_SCOPE_SQL;
  return `(${source.where}) AND (${scope})`;
}

function measureExpr(column) {
  return column.sql.replace(/\s*::\w+\s+AS\s+\w+\s*$/i, '');
}

function totalExpr(source) {
  const jumlah = source.columns.find((item) => item.key === 'jumlah_data' || item.key === 'jumlah_laka');
  if (jumlah) return measureExpr(jumlah);
  return source.columns.filter((item) => item.numeric).map(measureExpr).join(' + ');
}

function snapshotRowsSql(source) {
  const grain = source.snapshot.grain;
  const grainCols = grain.length ? `, ${grain.join(', ')}` : '';
  const grainOrder = grain.length ? `, ${grain.map((column) => `upper(${column})`).join(', ')}` : '';
  const names = source.snapshot.satker
    ? `btrim(s.polda) AS polda, btrim(s.polres) AS polres, snap.tanggal, snap.jumlah${grain.map((column) => `, snap.${column}`).join('')}`
    : `snap.polda, snap.polres, snap.tanggal, snap.jumlah${grain.map((column) => `, snap.${column}`).join('')}`;
  const satkerJoin = source.snapshot.satker
    ? `JOIN mstr_satker_eri s
         ON upper(btrim(s.nama_polda)) = upper(snap.polda)
        AND upper(btrim(s.nama_polres)) = upper(snap.polres)
      WHERE upper(btrim(s.polda)) LIKE 'POLDA %'`
    : '';
  // Satu pembacaan tabel. Revisi = input terbaru; rincian grain tetap dijumlahkan di luar.
  return `WITH raw AS MATERIALIZED (
            ${source.snapshot.from}
          ),
          revised AS (
            SELECT DISTINCT ON (upper(polda), upper(polres), tanggal${grainOrder})
                   polda, polres, tanggal, jumlah${grainCols}
              FROM raw
             ORDER BY upper(polda), upper(polres), tanggal${grainOrder},
                      ctddate DESC NULLS LAST,
                      ctdtime DESC NULLS LAST,
                      ctdupd DESC NULLS LAST,
                      rowid DESC
          ),
          latest AS (
            SELECT upper(polda) AS polda_key,
                   upper(polres) AS polres_key,
                   max(tanggal) AS tanggal
              FROM revised
             GROUP BY 1, 2
          )
          SELECT ${names}
            FROM revised snap
            JOIN latest
              ON latest.polda_key = upper(snap.polda)
             AND latest.polres_key = upper(snap.polres)
             AND latest.tanggal = snap.tanggal
            ${satkerJoin}`;
}

function snapshotSummarySql(source) {
  return `SELECT '${source.key}'::text AS kategori,
            polda,
            coalesce(sum(jumlah), 0)::float8 AS jumlah,
            coalesce(sum(jumlah), 0)::float8 AS laporan,
            to_char(min(tanggal), 'YYYY-MM-DD') AS tanggal_min,
            to_char(max(tanggal), 'YYYY-MM-DD') AS tanggal_max
       FROM (${snapshotRowsSql(source)}) snap
      GROUP BY polda`;
}

function dateSpanSelect(source) {
  const column = source.columns[0].key;
  if (source.key === 'VIOLATION') {
    const tilang = `FILTER (WHERE upper(btrim(sub_kategori::text)) = 'TILANG')`;
    return `to_char(min(tanggal) ${tilang}, 'YYYY-MM-DD') AS tanggal_min,
            to_char(max(tanggal) ${tilang}, 'YYYY-MM-DD') AS tanggal_max`;
  }
  return `to_char(min(${column}), 'YYYY-MM-DD') AS tanggal_min,
          to_char(max(${column}), 'YYYY-MM-DD') AS tanggal_max`;
}

function standardSummarySql(source) {
  const jumlahExpr = `coalesce(${totalExpr(source)}, 0)::float8`;
  const laporanExpr = source.reportAggregate
    ? `coalesce(${source.reportAggregate}, 0)::float8`
    : jumlahExpr;
  return `SELECT '${source.key}'::text AS kategori,
            coalesce(nullif(btrim(polda::text), ''), '—') AS polda,
            ${jumlahExpr} AS jumlah,
            ${laporanExpr} AS laporan,
            ${dateSpanSelect(source)}
       FROM ${source.table}
      WHERE ${whereSql(source)}
      GROUP BY 2`;
}

function statusSummarySql(source) {
  const norm = `upper(btrim(${source.statusColumn}::text))`;
  return `SELECT '${source.key}'::text AS kategori,
            count(*) FILTER (WHERE ${norm} = 'ACTIVE')::int AS active,
            count(*) FILTER (WHERE ${norm} = 'NON ACTIVE')::int AS non_active,
            count(*) FILTER (
              WHERE coalesce(${norm}, '') <> 'ACTIVE'
                AND coalesce(${norm}, '') <> 'NON ACTIVE'
            )::int AS invalid
       FROM ${source.table}
      WHERE ${whereSql(source)}`;
}

function shapeSource(source, level) {
  if (level !== 'polda') return source;
  return {
    ...source,
    columns: source.columns.filter((item) => item.key !== 'polres'),
    group: source.group.filter((item) => item !== 'polres'),
  };
}

function snapshotDetailSql(source) {
  const grain = source.snapshot.grain.filter((column) => source.group.includes(column));
  const polres = source.group.includes('polres');
  const select = [
    `to_char(tanggal, 'YYYY-MM-DD') AS tanggal`,
    'polda',
    polres ? 'polres' : null,
    ...grain,
    'sum(jumlah)::float8 AS jumlah_data',
  ].filter(Boolean);
  const group = ['tanggal', 'polda', polres ? 'polres' : null, ...grain].filter(Boolean);
  return `SELECT ${select.join(', ')}
            FROM (${snapshotRowsSql(source)}) snap
           GROUP BY ${group.join(', ')}
           ORDER BY ${group.join(', ')}`;
}

function sourceSql(source) {
  if (source.snapshot) return snapshotDetailSql(source);
  const selectList = source.columns.map((item) => item.sql).join(', ');
  const groupList = source.group.join(', ');
  return `SELECT ${selectList}
            FROM ${source.table}
           WHERE ${whereSql(source)}
           GROUP BY ${groupList}
           ORDER BY ${groupList}`;
}

function normalize(value, numeric) {
  if (value == null || value === '') return null;
  if (!numeric) return String(value);
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function present(source, rows) {
  return {
    key: source.key,
    label: source.label,
    columns: source.columns.map(({ key, label, numeric }) => ({ key, label, numeric })),
    rows: rows.map((row) => {
      const record = {};
      source.columns.forEach((item) => {
        record[item.key] = normalize(row[item.key], item.numeric);
      });
      return record;
    }),
  };
}

function earlierDate(current, next) {
  if (!next) return current || null;
  if (!current || next < current) return next;
  return current;
}

function laterDate(current, next) {
  if (!next) return current || null;
  if (!current || next > current) return next;
  return current;
}

function yearStart(end) {
  return `${String(end).slice(0, 4)}-01-01`;
}

async function vehicleSnapshotLines(end) {
  const params = [yearStart(end), end];
  const [reduced, satkerResult] = await Promise.all([
    importQuery(
      `WITH latest AS (
         SELECT btrim(polda) AS polda, btrim(polres) AS polres, max(tanggal) AS tanggal
           FROM tbl_import_ranmor_eri
          WHERE is_deleted = 0
            AND tanggal >= $1::date
            AND tanggal <= $2::date
            AND nullif(btrim(polres), '') IS NOT NULL
          GROUP BY 1, 2
       ),
       revised AS (
         SELECT DISTINCT ON (upper(l.polda), upper(l.polres), upper(btrim(r.jenis_kendaraan::text)))
                l.polda, l.polres,
                to_char(l.tanggal, 'YYYY-MM-DD') AS tanggal,
                btrim(r.jenis_kendaraan::text) AS jenis_kendaraan,
                r.jumlah::float8 AS jumlah
           FROM latest l
           JOIN tbl_import_ranmor_eri r
             ON btrim(r.polda) = l.polda
            AND btrim(r.polres) = l.polres
            AND r.tanggal = l.tanggal
            AND r.is_deleted = 0
          ORDER BY upper(l.polda), upper(l.polres), upper(btrim(r.jenis_kendaraan::text)),
                   r.ctddate DESC NULLS LAST, r.ctdtime DESC NULLS LAST,
                   r.ctdupd DESC NULLS LAST, r.rowid DESC
       )
       SELECT polda, polres, tanggal, jenis_kendaraan, jumlah FROM revised`,
      params,
    ),
    query(
      `SELECT upper(btrim(nama_polda)) AS nama_polda,
              upper(btrim(nama_polres)) AS nama_polres,
              btrim(polda) AS polda,
              btrim(polres) AS polres
         FROM mstr_satker_eri
        WHERE upper(btrim(polda)) LIKE 'POLDA %'`,
    ),
  ]);
  const names = new Map();
  satkerResult.rows.forEach((row) => {
    const key = `${row.nama_polda}|${row.nama_polres}`;
    const list = names.get(key) || [];
    list.push(row);
    names.set(key, list);
  });
  const lines = [];
  reduced.rows.forEach((row) => {
    const key = `${String(row.polda ?? '').trim().toUpperCase()}|${String(row.polres ?? '').trim().toUpperCase()}`;
    (names.get(key) || []).forEach((name) => {
      lines.push({
        tanggal: row.tanggal,
        polda: name.polda || '—',
        polres: name.polres || '—',
        jenis_kendaraan: row.jenis_kendaraan,
        jumlah: Number(row.jumlah) || 0,
      });
    });
  });
  return lines;
}

function vehicleSummaryRows(lines) {
  const byPolda = new Map();
  lines.forEach((line) => {
    const item = byPolda.get(line.polda) || {
      kategori: 'VEHICLE',
      polda: line.polda,
      jumlah: 0,
      laporan: 0,
      tanggal_min: line.tanggal,
      tanggal_max: line.tanggal,
    };
    item.jumlah += line.jumlah;
    item.laporan += line.jumlah;
    if (line.tanggal < item.tanggal_min) item.tanggal_min = line.tanggal;
    if (line.tanggal > item.tanggal_max) item.tanggal_max = line.tanggal;
    byPolda.set(line.polda, item);
  });
  return [...byPolda.values()];
}

function vehicleDetailRows(lines, withPolres) {
  const grouped = new Map();
  lines.forEach((line) => {
    const key = [line.tanggal, line.polda, withPolres ? line.polres : '', line.jenis_kendaraan].join('|');
    const item = grouped.get(key) || {
      tanggal: line.tanggal,
      polda: line.polda,
      polres: line.polres,
      jenis_kendaraan: line.jenis_kendaraan,
      jumlah_data: 0,
    };
    item.jumlah_data += line.jumlah;
    grouped.set(key, item);
  });
  return [...grouped.values()];
}

async function loadSourceSummary(start, end) {
  const endDate = end || start;
  const params = [start, endDate];
  const snapshotParams = [yearStart(endDate), endDate];
  const sources = listedSources();
  const standard = sources.filter((source) => !source.snapshot);
  const snapshots = sources.filter((source) => source.snapshot && source.key !== 'VEHICLE');
  const statuses = sources.filter((source) => source.statusColumn);
  const results = await Promise.all([
    standard.length
      ? query(standard.map(standardSummarySql).join('\nUNION ALL\n'), params)
      : Promise.resolve({ rows: [] }),
    ...snapshots.map((source) => query(snapshotSummarySql(source), snapshotParams)),
    vehicleSnapshotLines(endDate).then((lines) => ({ rows: vehicleSummaryRows(lines) })),
    statuses.length
      ? query(statuses.map(statusSummarySql).join('\nUNION ALL\n'), params)
      : Promise.resolve({ rows: [] }),
  ]);
  const statusRows = results.pop().rows;
  const result = { rows: results.flatMap((item) => item.rows) };
  const byKey = new Map(listedSources().map((source) => [source.key, {
    key: source.key,
    label: source.label,
    jumlah: 0,
    laporan: 0,
    polda: [],
    last_update: { min: null, max: null },
    status: null,
  }]));
  result.rows.forEach((row) => {
    const item = byKey.get(row.kategori);
    if (!item) return;
    const jumlah = Number(row.jumlah);
    const laporan = Number(row.laporan);
    const value = Number.isFinite(jumlah) ? jumlah : 0;
    const reportValue = Number.isFinite(laporan) ? laporan : value;
    item.jumlah += value;
    item.laporan += reportValue;
    item.last_update.min = earlierDate(item.last_update.min, row.tanggal_min);
    item.last_update.max = laterDate(item.last_update.max, row.tanggal_max);
    if (reportValue) item.polda.push({ polda: row.polda || '—', jumlah: reportValue });
  });
  statusRows.forEach((row) => {
    const item = byKey.get(row.kategori);
    if (!item) return;
    item.status = {
      active: Number(row.active) || 0,
      non_active: Number(row.non_active) || 0,
      invalid: Number(row.invalid) || 0,
    };
  });
  return [...byKey.values()];
}

async function loadSourceDetail(start, end, level, key) {
  const source = listedSources().find((item) => item.key === key);
  if (!source) return null;
  const shaped = shapeSource(source, level === 'polda' ? 'polda' : 'polres');
  const endDate = end || start;
  if (source.key === 'VEHICLE') {
    const lines = await vehicleSnapshotLines(endDate);
    return present(shaped, vehicleDetailRows(lines, shaped.group.includes('polres')));
  }
  const snapshotParams = source.snapshot ? [yearStart(endDate), endDate] : [start, endDate];
  const result = await query(sourceSql(shaped), snapshotParams);
  return present(shaped, result.rows);
}

function periodSelect(level) {
  const polresSelect = level === 'polres'
    ? `coalesce(nullif(btrim(polres::text), ''), '—') AS polres,`
    : `'—'::text AS polres,`;
  const groupBy = level === 'polres' ? '2, 3' : '2';
  return { polresSelect, groupBy };
}

function vehiclePeriodSql(level) {
  const polresSelect = level === 'polres'
    ? `coalesce(nullif(btrim(s.polres), ''), '—') AS polres,`
    : `'—'::text AS polres,`;
  const groupBy = level === 'polres' ? '2, 3' : '2';
  // Hitung dulu di tabel sumber. Join satker pada setiap baris impor menarik
  // seluruh tahun ke server ini dan melewati batas 120 detik.
  return `SELECT 'VEHICLE'::text AS kategori,
            coalesce(nullif(btrim(s.polda), ''), '—') AS polda,
            ${polresSelect}
            sum(r.baris)::float8 AS jumlah
       FROM (SELECT btrim(polda) AS polda,
                    btrim(polres) AS polres,
                    count(*)::float8 AS baris
               FROM tbl_import_ranmor_eri
              WHERE is_deleted = 0
                AND tanggal BETWEEN $1::date AND $2::date
              GROUP BY 1, 2) r
       JOIN mstr_satker_eri s
         ON upper(btrim(s.nama_polda)) = upper(r.polda)
        AND upper(btrim(s.nama_polres)) = upper(r.polres)
      WHERE upper(btrim(s.polda)) LIKE 'POLDA %'
      GROUP BY ${groupBy}`;
}

function periodSql(level) {
  const { polresSelect, groupBy } = periodSelect(level);
  // Banyak baris sumber, sama seperti total_rows harian. Nilai laporan tetap di summarySql.
  return listedSources().map((source) => {
    if (source.key === 'VEHICLE') return vehiclePeriodSql(level);
    return `SELECT '${source.key}'::text AS kategori,
            coalesce(nullif(btrim(polda::text), ''), '—') AS polda,
            ${polresSelect}
            count(*)::float8 AS jumlah
       FROM ${source.table}
      WHERE ${whereSql(source)}
      GROUP BY ${groupBy}`;
  }).join('\nUNION ALL\n');
}

async function loadPeriodRows(start, end, level) {
  const result = await query(periodSql(level === 'polda' ? 'polda' : 'polres'), [start, end || start]);
  return result.rows.map((row) => {
    const jumlah = Number(row.jumlah);
    const total = Number.isFinite(jumlah) ? jumlah : 0;
    return {
      tanggal: end || start,
      polda: row.polda || '—',
      polres: level === 'polda' ? '' : (row.polres || '—'),
      tabel_name: '',
      kategori: row.kategori,
      total_rows: total,
      status_kompulir: total > 0 ? 'sudah' : 'belum',
    };
  }).filter((row) => row.total_rows > 0);
}

const POLDA_NAME_ALIASES = {
  "JAKARTA RAYA": ["POLDA METRO JAYA"],
  "METRO JAYA": ["POLDA METRO JAYA"],
  "YOGYAKARTA": ["POLDA DI YOGYAKARTA"],
  "DI YOGYAKARTA": ["POLDA DI YOGYAKARTA"],
  "KEPULAUAN BANGKA BELITUNG": [
    "POLDA KEPULAUAN BANGKA BELITUNG",
    "POLDA KEP. BABEL",
    "POLDA BABEL",
  ],
  BABEL: ["POLDA BABEL", "POLDA KEP. BABEL", "POLDA KEPULAUAN BANGKA BELITUNG"],
};

function officialPoldaNames(mapPolda) {
  const raw = String(mapPolda || "").trim();
  if (!raw || raw === "all") return null;
  let key = raw.toUpperCase().replace(/\s+/g, " ");
  key = key.replace(/^POLDA\s+/, "");
  if (POLDA_NAME_ALIASES[key]) return POLDA_NAME_ALIASES[key];
  return ["POLDA " + key];
}

function normalizePolresName(value) {
  return String(value || "")
    .toUpperCase()
    .replace(/^(POLRESTABES|POLRESTA|POLRES)\s+/, "")
    .replace(/^(METROPOLITAN|METRO)\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function hudScopeSql(poldaNames, polres, startIndex) {
  const params = [];
  const parts = [];
  let i = startIndex;
  if (poldaNames && poldaNames.length) {
    const keys = [...new Set(poldaNames.map((name) => String(name).replace(/^POLDA\s+/i, "").replace(/\./g, "").replace(/\s+/g, " ").trim().toUpperCase()).filter(Boolean))];
    params.push(poldaNames);
    params.push(keys);
    parts.push(`(
      upper(btrim(polda::text)) = ANY($${i}::text[])
      OR regexp_replace(regexp_replace(upper(btrim(polda::text)), '^POLDA\\s+', ''), '\\.', '', 'g') = ANY($${i + 1}::text[])
    )`);
    i += 2;
  } else {
    parts.push(`(${POLDA_SCOPE_SQL})`);
  }
  if (polres) {
    const normPolres = normalizePolresName(polres);
    const noKota = /\s+KOTA$/.test(normPolres) ? normPolres.replace(/\s+KOTA$/, "").trim() : "";
    params.push(normPolres);
    if (noKota) {
      params.push(noKota);
      parts.push(`(
      upper(regexp_replace(btrim(polres::text), '^(POLRESTABES|POLRESTA|POLRES)\\s+(METROPOLITAN\\s+|METRO\\s+)?', '', 'i')) = $${i}
      OR upper(regexp_replace(btrim(polres::text), '^(POLRESTABES|POLRESTA|POLRES)\\s+', '', 'i')) = $${i}
      OR upper(btrim(polres::text)) = $${i}
      OR upper(regexp_replace(btrim(polres::text), '^(POLRESTABES|POLRESTA)\\s+(METROPOLITAN\\s+|METRO\\s+)?', '', 'i')) = $${i + 1}
    )`);
      i += 2;
    } else {
      parts.push(`(
      upper(regexp_replace(btrim(polres::text), '^(POLRESTABES|POLRESTA|POLRES)\\s+(METROPOLITAN\\s+|METRO\\s+)?', '', 'i')) = $${i}
      OR upper(regexp_replace(btrim(polres::text), '^(POLRESTABES|POLRESTA|POLRES)\\s+', '', 'i')) = $${i}
      OR upper(btrim(polres::text)) = $${i}
    )`);
      i += 1;
    }
  }
  return { sql: parts.join(" AND "), params };
}

function numRow(row, key) {
  const value = Number(row && row[key]);
  return Number.isFinite(value) ? value : 0;
}

const RAWN_JALAN_SQL = `nullif(btrim(nama_jalan), '') IS NOT NULL AND btrim(nama_jalan) <> '-'`;

function coordExpr(alias, column) {
  return `CASE WHEN replace(btrim(${alias}.${column}::text), ',', '.') ~ '^-?[0-9]+(\\.[0-9]+)?$'
               THEN replace(btrim(${alias}.${column}::text), ',', '.')::float8 END`;
}

const COORD_OK_SQL = `lat IS NOT NULL AND lng IS NOT NULL
          AND abs(lat) > 0.000001 AND abs(lng) > 0.000001
          AND lat BETWEEN -11.5 AND 6.5
          AND lng BETWEEN 94.5 AND 141.5`;

function rawCoordOkSql(alias) {
  const lat = coordExpr(alias, "lat");
  const lng = coordExpr(alias, "lng");
  return `${lat} IS NOT NULL AND ${lng} IS NOT NULL
          AND abs(${lat}) > 0.000001 AND abs(${lng}) > 0.000001
          AND ${lat} BETWEEN -11.5 AND 6.5
          AND ${lng} BETWEEN 94.5 AND 141.5`;
}

function mapCoordPin(row) {
  const lat = Number(row.lat);
  const lng = Number(row.lng);
  const coordOk = Number.isFinite(lat) && Number.isFinite(lng)
    && Math.abs(lat) > 0.000001 && Math.abs(lng) > 0.000001;
  const value = Number(row.value);
  return {
    id: String(row.id || ""),
    lat: coordOk ? lat : null,
    lng: coordOk ? lng : null,
    value: Number.isFinite(value) && value > 0 ? value : 1,
    polda: String(row.polda || "").trim(),
    polres: String(row.polres || "").trim(),
    tanggal: String(row.tanggal || "").trim(),
    nama_jalan: cleanRoadText(row.nama_jalan),
    title: String(row.title || "").trim(),
    desc: String(row.desc || "").trim(),
    status: String(row.status || "").trim(),
  };
}

function packPins(rows) {
  const pins = (rows || [])
    .map((row) => ({
      polda: String(row.polda || "").trim(),
      polres: String(row.polres || "").trim(),
      value: numRow(row, "jumlah"),
    }))
    .filter((row) => row.value > 0 && row.polres);
  return {
    total: pins.reduce((sum, row) => sum + row.value, 0),
    points: pins.length,
    pins,
  };
}

function hudGroupSql(valueExpr) {
  return `SELECT coalesce(nullif(btrim(polda::text), ''), '') AS polda,
                 coalesce(nullif(btrim(polres::text), ''), '') AS polres,
                 ${valueExpr} AS jumlah`;
}

async function safeQuery(sql, params) {
  try {
    return await query(sql, params);
  } catch (err) {
    console.error("map-summary query", err && err.message);
    return { rows: [] };
  }
}

function lineMatchesScope(line, poldaNames, polres) {
  if (poldaNames && poldaNames.length) {
    const name = String(line.polda || "").trim().toUpperCase();
    if (!poldaNames.includes(name)) return false;
  }
  if (polres) {
    const want = normalizePolresName(polres);
    const noKota = /\s+KOTA$/.test(want) ? want.replace(/\s+KOTA$/, "").trim() : "";
    const got = normalizePolresName(line.polres);
    const raw = String(line.polres || "").trim().toUpperCase();
    const isPolresta = /^POLRESTA(BES)?\s+/i.test(raw);
    if (got !== want && raw !== want && !(noKota && isPolresta && got === noKota)) return false;
  }
  return true;
}

function obvitCategoryPredicates(alias = "") {
  const jf = alias ? `${alias}.jenis_fasilitas` : "jenis_fasilitas";
  const wisata = `coalesce(${jf}, '') ~* '(WISATA|PARIWISATA|PARIWISTA)'`;
  const ibadah = `NOT (${wisata}) AND coalesce(${jf}, '') ~* '(IBADAH|MASJID|MESJID|GEREJA|PURA|VIHARA|KLENTENG|KELENTENG|MUSHOLA|MUSHOLLA|SURAU|KAPEL)'`;
  const obv = `NOT (${wisata}) AND NOT (coalesce(${jf}, '') ~* '(IBADAH|MASJID|MESJID|GEREJA|PURA|VIHARA|KLENTENG|KELENTENG|MUSHOLA|MUSHOLLA|SURAU|KAPEL)')`;
  return { obv, wisata, ibadah };
}

async function loadMapHudSummary({ start, end, polda, polres }) {
  const obvit = obvitCategoryPredicates();
  const poldaNames = officialPoldaNames(polda);
  const polresName = !polres || polres === "all" ? "" : String(polres).trim();
  const snapshotParams = [yearStart(end), end];
  const rangeParams = [start, end];
  const rangeScope = hudScopeSql(poldaNames, polresName, rangeParams.length + 1);
  const accidentScope = hudScopeSql(poldaNames, polresName, rangeParams.length + 1);

  const scoped = rangeParams.concat(rangeScope.params);
  const accidentParams = rangeParams.concat(accidentScope.params);
  const importWhere = `is_deleted = '0' AND is_valid = 0 AND tanggal BETWEEN $1::date AND $2::date AND ${rangeScope.sql}`;

  const [pendudukResult, vehicleLines, licenseResult, blackspotResult, accidentResult, violationResult, troublespotResult, extraRows] = await Promise.all([
    query(
      `SELECT coalesce(sum(coalesce(pria, 0) + coalesce(wanita, 0)), 0)::float8 AS jumlah,
              to_char(min(tanggal), 'YYYY-MM-DD') AS tanggal_min,
              to_char(max(tanggal), 'YYYY-MM-DD') AS tanggal_max
         FROM tbl_import_penduduk
        WHERE is_deleted = '0'
          AND is_valid::text = '0'
          AND tanggal BETWEEN $1::date AND $2::date
          AND ${rangeScope.sql}`,
      scoped
    ),
    vehicleSnapshotLines(end),
    query(
      `SELECT coalesce(sum(jumlah), 0)::float8 AS jumlah
         FROM tbl_import_driving_license
        WHERE is_deleted = '0'
          AND is_valid = 0
          AND tanggal BETWEEN $1::date AND $2::date
          AND ${rangeScope.sql}`,
      scoped
    ),
    query(
      `SELECT count(*)::int AS total,
              count(*) FILTER (WHERE upper(btrim(status_blackspot::text)) = 'ACTIVE')::int AS active,
              count(*) FILTER (WHERE upper(btrim(status_blackspot::text)) = 'NON ACTIVE')::int AS non_active,
              count(*) FILTER (
                WHERE coalesce(upper(btrim(status_blackspot::text)), '') <> 'ACTIVE'
                  AND coalesce(upper(btrim(status_blackspot::text)), '') <> 'NON ACTIVE'
              )::int AS invalid
         FROM tbl_import_blackspot
        WHERE is_deleted = '0'
          AND is_valid = 0
          AND tanggal BETWEEN $1::date AND $2::date
          AND ${rangeScope.sql}`,
      scoped
    ),
    query(
      `SELECT count(*)::int AS laka,
              coalesce(sum(jumlah_md), 0)::float8 AS md
         FROM tbl_import_data_kecelakaan_irsms
        WHERE is_delete::text = '0'
          AND is_valid = 1
          AND tanggal_kejadian BETWEEN $1::date AND $2::date
          AND ${accidentScope.sql}`,
      accidentParams
    ),
    query(
      `SELECT coalesce(sum(jumlah) FILTER (WHERE upper(btrim(sub_kategori::text)) = 'TILANG'), 0)::float8 AS tilang
         FROM tbl_summary_dakgar_polres
        WHERE tanggal BETWEEN $1::date AND $2::date
          AND ${rangeScope.sql}`,
      scoped
    ),
    query(
      `SELECT count(*)::int AS total,
              count(*) FILTER (WHERE upper(btrim(status_troublespot::text)) = 'ACTIVE')::int AS active,
              count(*) FILTER (WHERE upper(btrim(status_troublespot::text)) = 'NON ACTIVE')::int AS non_active,
              count(*) FILTER (
                WHERE coalesce(upper(btrim(status_troublespot::text)), '') <> 'ACTIVE'
                  AND coalesce(upper(btrim(status_troublespot::text)), '') <> 'NON ACTIVE'
              )::int AS invalid
         FROM tbl_import_troublespot
        WHERE is_deleted = '0'
          AND is_valid = 0
          AND tanggal BETWEEN $1::date AND $2::date
          AND ${rangeScope.sql}`,
      scoped
    ),
    Promise.all([
      safeQuery(`${hudGroupSql("sum(coalesce(pria, 0) + coalesce(wanita, 0))::float8")} FROM tbl_import_penduduk WHERE is_deleted = '0' AND is_valid::text = '0' AND tanggal BETWEEN $1::date AND $2::date AND ${rangeScope.sql} GROUP BY 1, 2`, scoped),
      safeQuery(`${hudGroupSql("sum(coalesce(pengunjung_lk_datang, 0) + coalesce(pengunjung_pr_datang, 0) + coalesce(pengunjung_lk_berangkat, 0) + coalesce(pengunjung_pr_berangkat, 0))::float8")} FROM tbl_import_people_mobility WHERE ${importWhere} GROUP BY 1, 2`, scoped),
      safeQuery(`${hudGroupSql("sum(coalesce(jumlah, 0))::float8")} FROM tbl_import_traffic_data WHERE ${importWhere} GROUP BY 1, 2`, scoped),
      safeQuery(`${hudGroupSql("count(*)::int")} FROM tbl_import_contigency_service WHERE ${importWhere} GROUP BY 1, 2`, scoped),
      safeQuery(`${hudGroupSql("count(*)::int")} FROM tbl_import_operation_control WHERE ${importWhere} GROUP BY 1, 2`, scoped),
      safeQuery(`${hudGroupSql("count(*)::int")} FROM tbl_import_data_jalan WHERE ${importWhere} GROUP BY 1, 2`, scoped),
      safeQuery(`${hudGroupSql("count(*)::int")} FROM tbl_import_data_kecelakaan_irsms WHERE is_delete::text = '0' AND is_valid = 1 AND tanggal_kejadian BETWEEN $1::date AND $2::date AND ${accidentScope.sql} GROUP BY 1, 2`, accidentParams),
      safeQuery(`${hudGroupSql("coalesce(sum(jumlah) FILTER (WHERE upper(btrim(sub_kategori::text)) = 'TILANG'), 0)::float8")} FROM tbl_summary_dakgar_polres WHERE tanggal BETWEEN $1::date AND $2::date AND ${rangeScope.sql} GROUP BY 1, 2`, scoped),
      safeQuery(`SELECT count(*)::int AS jumlah FROM tbl_import_rawan_laka WHERE ${importWhere} AND ${RAWN_JALAN_SQL}`, scoped),
      safeQuery(`SELECT count(*)::int AS jumlah FROM tbl_import_rawan_langgar WHERE ${importWhere} AND ${RAWN_JALAN_SQL} AND tanggal <= CURRENT_DATE`, scoped),
      safeQuery(`SELECT count(*)::int AS jumlah FROM tbl_import_rawan_macet WHERE ${importWhere} AND ${RAWN_JALAN_SQL} AND tanggal <= CURRENT_DATE`, scoped),
      safeQuery(`SELECT count(*)::int AS jumlah FROM tbl_import_rawan_tindak_pidana WHERE ${importWhere} AND ${RAWN_JALAN_SQL}`, scoped),
      safeQuery(`SELECT count(*)::int AS jumlah FROM tbl_import_rawan_bencana WHERE ${importWhere} AND ${RAWN_JALAN_SQL}`, scoped),
      safeQuery(`SELECT count(*) FILTER (WHERE ${obvit.obv})::int AS obv,
              count(*) FILTER (WHERE ${obvit.wisata})::int AS wisata,
              count(*) FILTER (WHERE ${obvit.ibadah})::int AS ibadah
         FROM tbl_import_object_vital WHERE ${importWhere}`, scoped),
      safeQuery(`SELECT count(*)::int AS jumlah FROM tbl_import_media_activity WHERE ${importWhere}`, scoped),
    ]),
  ]);

  const vehicleMatched = vehicleLines.filter((line) => lineMatchesScope(line, poldaNames, polresName));
  const vehicles = vehicleMatched.reduce((sum, line) => sum + (Number(line.jumlah) || 0), 0);
  const vehicleDates = vehicleMatched.map((line) => line.tanggal).filter(Boolean).sort();

  const peopleRow = pendudukResult.rows[0] || {};
  const blackRow = blackspotResult.rows[0] || {};
  const crashRow = accidentResult.rows[0] || {};
  const troubleRow = troublespotResult.rows[0] || {};
  const emptyResult = { rows: [] };
  const [
    pendudukPins,
    mobilityPins,
    trafficPins,
    contingencyPins,
    operasiPins,
    jalanPins,
    lakaPins,
    tilangPins,
    rawanLakaResult,
    rawanLanggarResult,
    rawanMacetResult,
    rawanPidanaResult,
    rawanBencanaResult,
    obvResult,
    mediaResult,
  ] = extraRows || Array.from({ length: 15 }, () => emptyResult);

  const pendudukMetric = packPins(pendudukPins.rows);
  const mobilityMetric = packPins(mobilityPins.rows);
  const trafficMetric = packPins(trafficPins.rows);
  const contingencyMetric = packPins(contingencyPins.rows);
  const operasiMetric = packPins(operasiPins.rows);
  const jalanMetric = packPins(jalanPins.rows);
  const lakaMetric = packPins(lakaPins.rows);
  const tilangMetric = packPins(tilangPins.rows);

  return {
    ok: true,
    start,
    end,
    people: numRow(peopleRow, "jumlah"),
    people_as_of: peopleRow.tanggal_max || null,
    vehicles,
    vehicles_as_of: vehicleDates.length ? vehicleDates[vehicleDates.length - 1] : null,
    drivers: numRow(licenseResult.rows[0], "jumlah"),
    blackspot: {
      total: numRow(blackRow, "total"),
      active: numRow(blackRow, "active"),
      non_active: numRow(blackRow, "non_active"),
      invalid: numRow(blackRow, "invalid"),
    },
    laka: numRow(crashRow, "laka"),
    md: numRow(crashRow, "md"),
    tilang: numRow(violationResult.rows[0], "tilang"),
    troublespot: {
      total: numRow(troubleRow, "total"),
      active: numRow(troubleRow, "active"),
      non_active: numRow(troubleRow, "non_active"),
      invalid: numRow(troubleRow, "invalid"),
    },
    primary: {
      mobilitas: mobilityMetric,
      lalin: trafficMetric,
      kontingensi: contingencyMetric,
      operasional: operasiMetric,
      jalan: jalanMetric,
      laka: lakaMetric,
      langgar: tilangMetric,
      penduduk: pendudukMetric,
      rawanlaka: numRow(rawanLakaResult.rows[0], "jumlah"),
      rawanlanggar: numRow(rawanLanggarResult.rows[0], "jumlah"),
      rawanlambat: numRow(rawanMacetResult.rows[0], "jumlah"),
      rawanpidana: numRow(rawanPidanaResult.rows[0], "jumlah"),
      rawanbencana: numRow(rawanBencanaResult.rows[0], "jumlah"),
      obv: numRow(obvResult.rows[0], "obv"),
      wisata: numRow(obvResult.rows[0], "wisata"),
      ibadah: numRow(obvResult.rows[0], "ibadah"),
      aktifitas: numRow(mediaResult.rows[0], "jumlah"),
    },
  };
}

async function loadMapHudPins({ start, end, polda, polres }) {
  const poldaNames = officialPoldaNames(polda);
  const polresName = !polres || polres === "all" ? "" : String(polres).trim();
  const rangeParams = [start, end];
  const rangeScope = hudScopeSql(poldaNames, polresName, rangeParams.length + 1);
  const scoped = rangeParams.concat(rangeScope.params);
  const baseWhere = `x.is_deleted = '0' AND x.is_valid = 0 AND x.tanggal BETWEEN $1::date AND $2::date AND ${rangeScope.sql}`;
  const latSql = coordExpr("x", "lat");
  const lngSql = coordExpr("x", "lng");
  const coreCols = `x.rowid::text AS id,
            ${latSql} AS lat,
            ${lngSql} AS lng,
            coalesce(nullif(btrim(x.polda::text), ''), '') AS polda,
            coalesce(nullif(btrim(x.polres::text), ''), '') AS polres,
            to_char(x.tanggal, 'YYYY-MM-DD') AS tanggal,
            coalesce(nullif(btrim(x.nama_jalan), ''), '') AS nama_jalan`;

  const rawCoordOk = rawCoordOkSql("x");
  const pinQuery = (fromWhere, titleExpr, descExpr, statusExpr, fallbackTitle) => {
    const located = `SELECT ${coreCols},
              ${titleExpr} AS title,
              ${descExpr} AS desc,
              ${statusExpr} AS status,
              1::int AS value
         ${fromWhere}`;
    const missing = `SELECT ''::text AS id,
              NULL::float8 AS lat,
              NULL::float8 AS lng,
              coalesce(nullif(btrim(x.polda::text), ''), '') AS polda,
              coalesce(nullif(btrim(x.polres::text), ''), '') AS polres,
              ''::text AS tanggal,
              ''::text AS nama_jalan,
              '${fallbackTitle}' AS title,
              ''::text AS desc,
              ''::text AS status,
              count(DISTINCT x.rowid)::int AS value
         ${fromWhere}
           AND NOT (${rawCoordOk})
         GROUP BY 4, 5`;
    return `SELECT * FROM (${located}) pin WHERE ${COORD_OK_SQL} UNION ALL ${missing}`;
  };

  const xObvit = obvitCategoryPredicates("x");
  const vitalPinQuery = (filterSql, fallbackTitle) => safeQuery(pinQuery(
    `FROM tbl_import_object_vital x
       LEFT JOIN mstr_fasilitas y
         ON upper(btrim(y.fasilitas)) = upper(btrim(x.jenis_fasilitas))
      WHERE ${baseWhere} AND (${filterSql})`,
    `coalesce(nullif(btrim(x.nama_fasilitas), ''), nullif(btrim(y.fasilitas), ''), nullif(btrim(x.jenis_fasilitas), ''), '${fallbackTitle}')`,
    "coalesce(nullif(btrim(x.keterangan_fasilitas), ''), nullif(btrim(x.jenis_fasilitas), ''), '')",
    "coalesce(nullif(btrim(x.kategori_fasilitas), ''), '')",
    fallbackTitle
  ), scoped);

  const [
    blackspot,
    troublespot,
    rawanlaka,
    rawanlanggar,
    rawanmacet,
    rawanpidana,
    rawanbencana,
    obv,
    wisata,
    ibadah,
  ] = await Promise.all([
    safeQuery(pinQuery(
      `FROM tbl_import_blackspot x WHERE ${baseWhere}`,
      "coalesce(nullif(btrim(x.nama_jalan), ''), 'BlackSpot')",
      "coalesce(nullif(btrim(x.penyebab), ''), nullif(btrim(x.keterangan), ''), '')",
      "coalesce(nullif(btrim(x.status_blackspot::text), ''), '')",
      "BlackSpot"
    ), scoped),
    safeQuery(pinQuery(
      `FROM tbl_import_troublespot x WHERE ${baseWhere}`,
      "coalesce(nullif(btrim(x.nama_jalan), ''), 'TroubleSpot')",
      "coalesce(nullif(btrim(x.penyebab), ''), nullif(btrim(x.keterangan), ''), '')",
      "coalesce(nullif(btrim(x.status_troublespot::text), ''), '')",
      "TroubleSpot"
    ), scoped),
    safeQuery(pinQuery(
      `FROM tbl_import_rawan_laka x WHERE ${baseWhere} AND ${RAWN_JALAN_SQL}`,
      "coalesce(nullif(btrim(x.nama_jalan), ''), 'Rawan Laka')",
      "coalesce(nullif(btrim(x.penyebab), ''), nullif(btrim(x.keterangan), ''), '')",
      "''",
      "Rawan Laka"
    ), scoped),
    safeQuery(pinQuery(
      `FROM tbl_import_rawan_langgar x WHERE ${baseWhere} AND ${RAWN_JALAN_SQL} AND x.tanggal <= CURRENT_DATE`,
      "coalesce(nullif(btrim(x.nama_jalan), ''), 'Rawan Langgar')",
      "coalesce(nullif(btrim(x.penyebab), ''), nullif(btrim(x.keterangan), ''), '')",
      "''",
      "Rawan Langgar"
    ), scoped),
    safeQuery(pinQuery(
      `FROM tbl_import_rawan_macet x WHERE ${baseWhere} AND ${RAWN_JALAN_SQL} AND x.tanggal <= CURRENT_DATE`,
      "coalesce(nullif(btrim(x.nama_jalan), ''), 'Rawan Perlambatan')",
      "coalesce(nullif(btrim(x.penyebab), ''), nullif(btrim(x.keterangan), ''), '')",
      "''",
      "Rawan Perlambatan"
    ), scoped),
    safeQuery(pinQuery(
      `FROM tbl_import_rawan_tindak_pidana x WHERE ${baseWhere} AND ${RAWN_JALAN_SQL}`,
      "coalesce(nullif(btrim(x.nama_jalan), ''), 'Rawan Tindak Pidana')",
      "coalesce(nullif(btrim(x.penyebab), ''), nullif(btrim(x.keterangan), ''), '')",
      "''",
      "Rawan Tindak Pidana"
    ), scoped),
    safeQuery(pinQuery(
      `FROM tbl_import_rawan_bencana x WHERE ${baseWhere} AND ${RAWN_JALAN_SQL}`,
      "coalesce(nullif(btrim(x.nama_jalan), ''), 'Rawan Bencana')",
      "coalesce(nullif(btrim(x.jenis_bencana::text), ''), nullif(btrim(x.penyebab), ''), '')",
      "''",
      "Rawan Bencana"
    ), scoped),
    vitalPinQuery(xObvit.obv, "Objek Vital"),
    vitalPinQuery(xObvit.wisata, "Tempat Wisata"),
    vitalPinQuery(xObvit.ibadah, "Tempat Ibadah"),
  ]);

  return {
    ok: true,
    start,
    end,
    blackspot: blackspot.rows.map(mapCoordPin),
    troublespot: troublespot.rows.map(mapCoordPin),
    rawanlaka: rawanlaka.rows.map(mapCoordPin),
    rawanlanggar: rawanlanggar.rows.map(mapCoordPin),
    rawanlambat: rawanmacet.rows.map(mapCoordPin),
    rawanpidana: rawanpidana.rows.map(mapCoordPin),
    rawanbencana: rawanbencana.rows.map(mapCoordPin),
    obv: obv.rows.map(mapCoordPin),
    wisata: wisata.rows.map(mapCoordPin),
    ibadah: ibadah.rows.map(mapCoordPin),
  };
}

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

async function loadWilayahCatalog() {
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
  const byPolda = new Map();
  result.rows.forEach((row) => {
    const poldaId = String(row.polda_id || "");
    const poldaName = String(row.polda || "");
    const key = poldaMapKey(poldaName);
    if (!key) return;
    if (!byPolda.has(poldaId)) {
      byPolda.set(poldaId, {
        id: poldaId,
        name: poldaName,
        key,
        polres: []
      });
    }
    const polresName = String(row.polres || "");
    if (/^(DITLANTAS|PJR|PUSDIK)/i.test(polresName)) return;
    const group = byPolda.get(poldaId);
    const label = polresMapLabel(polresName);
    const polresId = String(row.polres_id || "");
    if (group.polres.some((item) => item.id === polresId || String(item.label).toLowerCase() === label.toLowerCase())) return;
    group.polres.push({
      id: polresId,
      name: polresName,
      label
    });
  });
  const polda = [...byPolda.values()].sort((a, b) => a.name.localeCompare(b.name, "id"));
  polda.forEach((item) => {
    item.polres.sort((a, b) => a.label.localeCompare(b.label, "id"));
  });
  return { ok: true, polda };
}

async function loadMapLakaPins({ start, end, polda, polres }) {
  const poldaNames = officialPoldaNames(polda);
  const polresName = !polres || polres === "all" ? "" : String(polres).trim();
  const rangeParams = [start, end];
  const rangeScope = hudScopeSql(poldaNames, polresName, rangeParams.length + 1);
  const scoped = rangeParams.concat(rangeScope.params);
  const baseWhere = `x.is_delete::text = '0' AND x.is_valid = 1 AND x.tanggal_kejadian BETWEEN $1::date AND $2::date AND ${rangeScope.sql}`;
  const latSql = coordExpr("x", "koordinat_gps_lintang");
  const lngSql = coordExpr("x", "koordinat_gps_bujur");
  const validCoordWhere = `${latSql} IS NOT NULL AND ${lngSql} IS NOT NULL
    AND abs(${latSql}) > 0.000001 AND abs(${lngSql}) > 0.000001
    AND ${latSql} BETWEEN -11.5 AND 6.5
    AND ${lngSql} BETWEEN 94.5 AND 141.5`;

  const extraCols = polresName
    ? `,
            to_char(x.tanggal_kejadian, 'YYYY-MM-DD') AS tgl,
            coalesce(nullif(btrim(x.nama_jalan), ''), '') AS nama_jalan,
            coalesce(nullif(btrim(x.tingkat_kecelakaan), ''), '') AS tingkat,
            coalesce(x.jumlah_lb, 0)::int AS lb,
            coalesce(x.jumlah_lr, 0)::int AS lr`
    : '';
  const res = await safeQuery(
    `SELECT x.rowid::bigint AS id,
            round(${lngSql}::numeric, 6)::float8 AS lng,
            round(${latSql}::numeric, 6)::float8 AS lat,
            coalesce(x.jumlah_md, 0)::int AS md${extraCols}
       FROM tbl_import_data_kecelakaan_irsms x
      WHERE ${baseWhere}
        AND ${validCoordWhere}
      ORDER BY x.tanggal_kejadian DESC, x.rowid DESC`,
    scoped
  );

  return {
    ok: true,
    start,
    end,
    points: res.rows.map((r) => (polresName
      ? [
          Number(r.id),
          Number(r.lng),
          Number(r.lat),
          Number(r.md) || 0,
          r.tgl || '',
          cleanRoadText(r.nama_jalan) || '',
          r.tingkat || '',
          Number(r.lb) || 0,
          Number(r.lr) || 0,
        ]
      : [Number(r.id), Number(r.lng), Number(r.lat), Number(r.md) || 0])),
  };
}

const roadGeoCache = new Map();
const roadGeoInflight = new Map();
const ROAD_PLACEHOLDER_RE = /^(?:-|–|—|null|undefined|n\/?a|none|tidak diketahui|unknown|unnamed road|jalan tidak bernama)$/i;
const ROAD_STREET_KEYWORD_RE = /\b(jalan|jl\.?|gang|gg\.?|tol|bypass|by\s*pass|boulevard|bulevar|simpang|lintas|arteri|jembatan|flyover|underpass|street|st\.?|road|rd\.?|avenue|ave\.?|raya)\b/i;

function cleanRoadText(value) {
  const s = String(value || '').replace(/\s+/g, ' ').trim();
  if (!s || s.length < 3 || ROAD_PLACEHOLDER_RE.test(s)) return '';
  if (!/[a-zA-Z]{2,}/.test(s)) return '';
  return s;
}

async function resolveRoadNameFromCoords(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) < 0.000001 || Math.abs(lng) < 0.000001) {
    return { road: '', source: '' };
  }
  if (lat < -12 || lat > 7 || lng < 94 || lng > 142) {
    return { road: '', source: '' };
  }
  const cacheKey = `${lat.toFixed(5)},${lng.toFixed(5)}`;
  if (roadGeoCache.has(cacheKey)) return roadGeoCache.get(cacheKey);
  if (roadGeoInflight.has(cacheKey)) return roadGeoInflight.get(cacheKey);

  const task = (async () => {
    const [arcRes, nomRes] = await Promise.all([
      fetch(
        `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?f=json&location=${encodeURIComponent(lng)},${encodeURIComponent(lat)}&langCode=ID`,
        { signal: AbortSignal.timeout(2200) }
      ).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&zoom=17&accept-language=id`,
        { headers: { 'User-Agent': 'ARSY/1.0 (halo@arsy.id)', Accept: 'application/json' }, signal: AbortSignal.timeout(2200) }
      ).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]);

    const aAddr = (arcRes && arcRes.address) || {};
    const nAddr = (nomRes && nomRes.address) || {};

    let arcRoad = aAddr.Addr_type === 'Locality' ? '' : cleanRoadText(aAddr.Address);
    const arcAdminNames = new Set(
      [aAddr.City, aAddr.Subregion, aAddr.Region, aAddr.Neighborhood]
        .map((v) => String(v || '').trim().toLowerCase())
        .filter(Boolean)
    );
    if (arcRoad && arcAdminNames.has(arcRoad.toLowerCase())) arcRoad = '';

    const nomRoad = cleanRoadText(
      nAddr.road || nAddr.pedestrian || nAddr.highway || nAddr.residential || nAddr.footway || nAddr.path
    );

    const arcStreet = Boolean(arcRoad && ROAD_STREET_KEYWORD_RE.test(arcRoad));
    const nomStreet = Boolean(nomRoad && ROAD_STREET_KEYWORD_RE.test(nomRoad));

    let chosen = '';
    let source = '';
    if (arcStreet && nomStreet) {
      chosen = arcRoad.toLowerCase().includes(nomRoad.toLowerCase()) ? arcRoad : nomRoad;
      source = 'koordinat';
    } else if (arcStreet) {
      chosen = arcRoad;
      source = 'koordinat';
    } else if (nomStreet) {
      chosen = nomRoad;
      source = 'koordinat';
    } else if (arcRoad) {
      chosen = arcRoad;
      source = 'koordinat';
    } else if (nomRoad) {
      chosen = nomRoad;
      source = 'koordinat';
    } else {
      const areaParts = [];
      const localName = cleanRoadText(aAddr.Neighborhood || nAddr.village || nAddr.suburb || nAddr.hamlet);
      const cityName = cleanRoadText(aAddr.City || nAddr.town || nAddr.county || aAddr.Subregion);
      if (localName) areaParts.push(localName);
      if (cityName && cityName.toLowerCase() !== localName.toLowerCase()) areaParts.push(cityName);
      if (areaParts.length) {
        chosen = areaParts.join(', ');
        source = 'koordinat_area';
      }
    }

    const result = { road: chosen, source };
    if (chosen) {
      if (roadGeoCache.size >= 5000) {
        const oldestKey = roadGeoCache.keys().next().value;
        if (oldestKey) roadGeoCache.delete(oldestKey);
      }
      roadGeoCache.set(cacheKey, result);
    }
    return result;
  })().finally(() => {
    roadGeoInflight.delete(cacheKey);
  });

  roadGeoInflight.set(cacheKey, task);
  return task;
}

async function loadMapLakaPinDetail(rowid) {
  const id = Number(rowid);
  if (!Number.isFinite(id) || id <= 0) return null;
  const latSql = coordExpr("x", "koordinat_gps_lintang");
  const lngSql = coordExpr("x", "koordinat_gps_bujur");
  const res = await safeQuery(
    `SELECT x.rowid::bigint AS id,
            coalesce(nullif(btrim(x.no_laka), ''), '') AS no_laka,
            coalesce(nullif(btrim(x.nama_jalan), ''), '') AS nama_jalan,
            coalesce(nullif(btrim(x.polda::text), ''), '') AS polda,
            coalesce(nullif(btrim(x.polres::text), ''), '') AS polres,
            to_char(x.tanggal_kejadian, 'YYYY-MM-DD') AS tanggal,
            coalesce(to_char(x.waktu_kejadian, 'HH24:MI'), '') AS waktu,
            coalesce(nullif(btrim(x.tingkat_kecelakaan), ''), '') AS tingkat,
            coalesce(nullif(btrim(x.kecelakaan_menonjol), ''), '') AS menonjol,
            coalesce(nullif(btrim(x.informasi_khusus), ''), '') AS info_khusus,
            coalesce(x.jumlah_md, 0)::int AS md,
            coalesce(x.jumlah_lb, 0)::int AS lb,
            coalesce(x.jumlah_lr, 0)::int AS lr,
            coalesce(nullif(btrim(x.titik_acuan), ''), '') AS titik_acuan,
            coalesce(nullif(btrim(x.arah_lokasi_kecelakaan), ''), '') AS arah,
            coalesce(nullif(btrim(x.tipe_kecelakaan), ''), '') AS tipe,
            coalesce(nullif(btrim(x.cuaca), ''), '') AS cuaca,
            coalesce(nullif(btrim(x.status_jalan), ''), '') AS status_jalan,
            coalesce(nullif(btrim(x.fungsi_jalan), ''), '') AS fungsi_jalan,
            coalesce(nullif(btrim(x.tipe_jalan), ''), '') AS tipe_jalan,
            coalesce(nullif(btrim(x.bentuk_geometri), ''), '') AS geometri,
            coalesce(nullif(btrim(x.kemiringan_jalan), ''), '') AS kemiringan,
            coalesce(nullif(btrim(x.kondisi_permukaan_jalan), ''), '') AS permukaan,
            coalesce(x.batas_kecepatan_lokasi, 0)::int AS batas_kecepatan,
            (coalesce(x.kerugian_material_kendaraan, 0) + coalesce(x.kerugian_material_non_kendaraan, 0))::bigint AS kerugian_rp,
            coalesce(nullif(btrim(x.keterangan_kerugian), ''), '') AS keterangan,
            ${latSql} AS lat,
            ${lngSql} AS lng
       FROM tbl_import_data_kecelakaan_irsms x
      WHERE x.rowid = $1::bigint
      LIMIT 1`,
    [id]
  );
  const row = res.rows[0];
  if (!row) return null;
  const dbRoad = cleanRoadText(row.nama_jalan);
  if (dbRoad) {
    return { ...row, nama_jalan: dbRoad, nama_jalan_sumber: 'irsms' };
  }
  const geo = await resolveRoadNameFromCoords(Number(row.lat), Number(row.lng));
  return {
    ...row,
    nama_jalan: geo.road || '',
    nama_jalan_sumber: geo.source || '',
  };
}

module.exports = {
  loadSourceSummary,
  loadSourceDetail,
  loadPeriodRows,
  loadMapHudSummary,
  loadMapHudPins,
  loadMapLakaPins,
  loadMapLakaPinDetail,
  loadWilayahCatalog,
  resolveRoadNameFromCoords,
  cleanRoadText,
  SOURCES
};
