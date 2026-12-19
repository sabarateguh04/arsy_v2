-- Pastikan kolom sub_kategori & jenis_fasilitas pada seluruh data existing production tidak NULL/kosong dan sesuai format satuan terbaru (tanpa menghapus data)
SET @has_subkat := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'strategic_objects'
    AND COLUMN_NAME = 'sub_kategori'
);
SET @ddl_subkat := IF(
  @has_subkat > 0,
  'SELECT 1',
  'ALTER TABLE strategic_objects ADD COLUMN sub_kategori VARCHAR(100) NOT NULL DEFAULT '''' AFTER kategori, ADD KEY strategic_objects_subkat (sub_kategori)'
);
PREPARE stmt_subkat FROM @ddl_subkat;
EXECUTE stmt_subkat;
DEALLOCATE PREPARE stmt_subkat;

-- Amankan nilai NULL agar tidak pernah gagal di UI / JSON API
UPDATE strategic_objects
SET
  sub_kategori = COALESCE(sub_kategori, ''),
  jenis_fasilitas = COALESCE(jenis_fasilitas, ''),
  status_pantau = COALESCE(NULLIF(TRIM(status_pantau), ''), 'Aktif Normal')
WHERE sub_kategori IS NULL OR jenis_fasilitas IS NULL OR status_pantau IS NULL OR TRIM(status_pantau) = '';

-- Normalisasi ulang baris yang sub_kategori masih kosong ATAU masih memakai format lama (slash/grouped/Lainnya/kosong)
UPDATE strategic_objects
SET
  sub_kategori = CASE
    WHEN TRIM(sub_kategori) <> '' AND jenis_fasilitas NOT LIKE '%/%' AND jenis_fasilitas NOT LIKE '%(%' AND jenis_fasilitas NOT IN ('Lainnya', 'Gereja Kristen', 'Wisata Religi', '') THEN sub_kategori
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP 'bandara|pelabuhan|stasiun|terminal|dermaga|halte|gerbang tol'
      OR LOWER(jenis_fasilitas) LIKE '%transportasi%' THEN 'Simpul Transportasi'
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP 'gardu|pln|spbu|spklu|migas|kilang|pltu|plta|pdam'
      OR LOWER(jenis_fasilitas) LIKE '%energi%' THEN 'Energi & Utilitas'
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP 'kantor|gubernur|pemerintah|gedung sate|istana|kp3b|dprd|polres|polda|tni'
      OR LOWER(jenis_fasilitas) LIKE '%pemerintahan%' THEN 'Pemerintahan & Pertahanan'
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP 'rumah sakit|rsud|rsup|puskesmas|klinik|pmi'
      OR LOWER(jenis_fasilitas) LIKE '%kesehatan%' THEN 'Kesehatan & Darurat'
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP 'universitas|kampus|institut|politeknik|sekolah|sman|pesantren'
      OR LOWER(jenis_fasilitas) LIKE '%pendidikan%' THEN 'Pendidikan & Riset'
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP 'bank|pasar|mall|plaza|logistik|pergudangan'
      OR LOWER(jenis_fasilitas) LIKE '%perbankan%'
      OR LOWER(jenis_fasilitas) LIKE '%perbelanjaan%' THEN 'Ekonomi & Perdagangan'
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP 'pabrik|industri|telkom|data center|kantor pos'
      OR LOWER(jenis_fasilitas) LIKE '%industri%'
      OR LOWER(jenis_fasilitas) LIKE '%telekomunikasi%' THEN 'Industri & Telekomunikasi'
    ELSE 'Infrastruktur Strategis'
  END,
  jenis_fasilitas = CASE
    WHEN TRIM(jenis_fasilitas) <> ''
      AND jenis_fasilitas NOT LIKE '%Transportasi (%'
      AND jenis_fasilitas NOT LIKE 'Energi /%'
      AND jenis_fasilitas NOT LIKE 'Pemerintahan /%'
      AND jenis_fasilitas NOT LIKE 'Perbankan /%'
      AND jenis_fasilitas NOT LIKE 'Kawasan Industri /%'
      AND jenis_fasilitas NOT LIKE 'Kesehatan /%'
      AND jenis_fasilitas NOT LIKE 'Pendidikan /%'
      AND jenis_fasilitas NOT LIKE 'Pusat Perbelanjaan /%'
      AND jenis_fasilitas NOT LIKE 'Telekomunikasi /%'
      AND jenis_fasilitas <> 'Lainnya' THEN TRIM(jenis_fasilitas)
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%bandara%' THEN 'Bandara'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%pelabuhan%' THEN 'Pelabuhan'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%stasiun%' THEN 'Stasiun'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%terminal%' THEN 'Terminal'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%gardu%' OR LOWER(COALESCE(nama_objek, '')) LIKE '%pln%' THEN 'Gardu Listrik'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%spbu%' THEN 'SPBU'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%rumah sakit%' OR LOWER(COALESCE(nama_objek, '')) LIKE 'rs%' THEN 'Rumah Sakit'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%kampus%' OR LOWER(COALESCE(nama_objek, '')) LIKE '%universitas%' THEN 'Kampus / Universitas'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%sekolah%' THEN 'Sekolah'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%bank%' THEN 'Bank'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%mall%' OR LOWER(COALESCE(nama_objek, '')) LIKE '%plaza%' THEN 'Mall / Pusat Perbelanjaan'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%pasar%' THEN 'Pasar'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%pabrik%' THEN 'Pabrik'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%industri%' THEN 'Kawasan Industri'
    WHEN LOWER(jenis_fasilitas) LIKE '%transportasi%' THEN 'Terminal'
    WHEN LOWER(jenis_fasilitas) LIKE '%energi%' THEN 'Gardu Listrik'
    WHEN LOWER(jenis_fasilitas) LIKE '%pemerintahan%' THEN 'Kantor Pemerintahan'
    WHEN LOWER(jenis_fasilitas) LIKE '%perbankan%' THEN 'Bank'
    WHEN LOWER(jenis_fasilitas) LIKE '%industri%' THEN 'Kawasan Industri'
    WHEN LOWER(jenis_fasilitas) LIKE '%kesehatan%' THEN 'Rumah Sakit'
    WHEN LOWER(jenis_fasilitas) LIKE '%pendidikan%' THEN 'Kampus / Universitas'
    WHEN LOWER(jenis_fasilitas) LIKE '%perbelanjaan%' THEN 'Pasar'
    WHEN LOWER(jenis_fasilitas) LIKE '%telekomunikasi%' THEN 'Menara Telekomunikasi'
    ELSE 'Fasilitas Vital Lainnya'
  END
WHERE kategori = 'obvit'
  AND (
    TRIM(sub_kategori) = ''
    OR TRIM(jenis_fasilitas) = ''
    OR jenis_fasilitas LIKE '%Transportasi (%'
    OR jenis_fasilitas LIKE 'Energi /%'
    OR jenis_fasilitas LIKE 'Pemerintahan /%'
    OR jenis_fasilitas LIKE 'Perbankan /%'
    OR jenis_fasilitas LIKE 'Kawasan Industri /%'
    OR jenis_fasilitas LIKE 'Kesehatan /%'
    OR jenis_fasilitas LIKE 'Pendidikan /%'
    OR jenis_fasilitas LIKE 'Pusat Perbelanjaan /%'
    OR jenis_fasilitas LIKE 'Telekomunikasi /%'
    OR jenis_fasilitas = 'Lainnya'
  );

UPDATE strategic_objects
SET
  sub_kategori = CASE
    WHEN TRIM(sub_kategori) <> '' AND jenis_fasilitas NOT LIKE 'Wisata %/%' AND jenis_fasilitas NOT LIKE 'Taman Hiburan /%' AND jenis_fasilitas NOT IN ('Wisata Religi', 'Lainnya', '') THEN sub_kategori
    WHEN jenis_fasilitas = 'Wisata Religi' THEN 'Wisata Religi'
    WHEN LOWER(jenis_fasilitas) LIKE '%hiburan%' THEN 'Rekreasi & Hiburan'
    WHEN LOWER(jenis_fasilitas) LIKE '%belanja%' OR LOWER(jenis_fasilitas) LIKE '%kuliner%' THEN 'Kuliner & Belanja'
    WHEN jenis_fasilitas = 'Desa Wisata' THEN 'Desa & Agrowisata'
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP 'pantai|beach|gunung|kawah|air terjun|mangrove'
      OR LOWER(COALESCE(nama_objek, '')) REGEXP '(^|[^a-z])(situ|danau|waduk)([^a-z]|$)'
      OR LOWER(jenis_fasilitas) LIKE '%wisata alam%' THEN 'Wisata Alam & Bahari'
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP 'museum|monumen|tugu|menara pandang|benteng|istana|keraton|lawang sewu|candi|mayura|garuda wisnu|jembatan|lembah baliem'
      OR LOWER(jenis_fasilitas) LIKE '%wisata budaya%' THEN 'Wisata Budaya & Sejarah'
    ELSE 'Wisata Alam & Bahari'
  END,
  jenis_fasilitas = CASE
    WHEN TRIM(jenis_fasilitas) <> ''
      AND jenis_fasilitas NOT LIKE 'Wisata Alam /%'
      AND jenis_fasilitas NOT LIKE 'Wisata Budaya /%'
      AND jenis_fasilitas NOT LIKE 'Taman Hiburan /%'
      AND jenis_fasilitas NOT LIKE 'Wisata Belanja /%'
      AND jenis_fasilitas NOT IN ('Wisata Religi', 'Lainnya') THEN TRIM(jenis_fasilitas)
    WHEN jenis_fasilitas = 'Wisata Religi' THEN 'Situs Wisata Religi'
    WHEN LOWER(jenis_fasilitas) LIKE '%hiburan%' THEN 'Taman Hiburan'
    WHEN LOWER(jenis_fasilitas) LIKE '%belanja%' OR LOWER(jenis_fasilitas) LIKE '%kuliner%' THEN 'Pusat Kuliner'
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP 'pantai|beach' THEN 'Pantai'
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP '(^|[^a-z])(situ|danau|waduk)([^a-z]|$)' THEN 'Danau / Situ'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%air terjun%' THEN 'Air Terjun'
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP 'gunung|kawah' THEN 'Gunung / Kawah'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%mangrove%' THEN 'Taman Wisata Alam'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%museum%' THEN 'Museum'
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP 'monumen|tugu|menara pandang' THEN 'Monumen'
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP 'benteng|istana|keraton' THEN 'Benteng / Keraton'
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%candi%' THEN 'Candi / Situs Purba'
    WHEN LOWER(jenis_fasilitas) LIKE '%wisata budaya%' THEN 'Cagar Budaya'
    WHEN LOWER(jenis_fasilitas) LIKE '%wisata alam%' THEN 'Taman Wisata Alam'
    ELSE 'Destinasi Wisata Lainnya'
  END
WHERE kategori = 'wisata'
  AND (
    TRIM(sub_kategori) = ''
    OR TRIM(jenis_fasilitas) = ''
    OR jenis_fasilitas LIKE 'Wisata Alam /%'
    OR jenis_fasilitas LIKE 'Wisata Budaya /%'
    OR jenis_fasilitas LIKE 'Taman Hiburan /%'
    OR jenis_fasilitas LIKE 'Wisata Belanja /%'
    OR jenis_fasilitas IN ('Wisata Religi', 'Lainnya')
  );

UPDATE strategic_objects
SET
  sub_kategori = CASE
    WHEN TRIM(sub_kategori) <> '' AND sub_kategori NOT LIKE '%Hindu%' THEN sub_kategori
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%katedral%' OR jenis_fasilitas = 'Gereja Katolik' THEN 'Rumah Ibadah Katolik'
    WHEN LOWER(jenis_fasilitas) LIKE '%gereja kristen%' OR LOWER(COALESCE(nama_objek, '')) REGEXP '(^|[^a-z])(gereja|gmim|gkj|hkbp|gpib)([^a-z]|$)' THEN 'Rumah Ibadah Kristen'
    WHEN jenis_fasilitas = 'Pura' OR LOWER(COALESCE(nama_objek, '')) REGEXP '(^|[^a-z])pura([^a-z]|$)' THEN 'Rumah Ibadah Hindu'
    WHEN jenis_fasilitas = 'Vihara' OR LOWER(COALESCE(nama_objek, '')) REGEXP '(^|[^a-z])vihara([^a-z]|$)' THEN 'Rumah Ibadah Buddha'
    WHEN jenis_fasilitas = 'Klenteng' OR LOWER(COALESCE(nama_objek, '')) REGEXP '(^|[^a-z])klenteng([^a-z]|$)' THEN 'Rumah Ibadah Konghucu'
    ELSE 'Rumah Ibadah Islam'
  END,
  jenis_fasilitas = CASE
    WHEN TRIM(jenis_fasilitas) <> ''
      AND jenis_fasilitas NOT IN ('Masjid / Musholla', 'Gereja Kristen', 'Gereja Protestan', 'Lainnya') THEN TRIM(jenis_fasilitas)
    WHEN LOWER(COALESCE(nama_objek, '')) LIKE '%katedral%' THEN 'Gereja Katedral'
    WHEN jenis_fasilitas = 'Gereja Katolik' THEN 'Gereja Katolik'
    WHEN LOWER(jenis_fasilitas) LIKE '%gereja kristen%' OR LOWER(jenis_fasilitas) LIKE '%gereja protestan%' THEN 'Gereja'
    WHEN jenis_fasilitas = 'Masjid / Musholla' AND LOWER(COALESCE(nama_objek, '')) REGEXP 'mushol+a|musal+a|surau|langgar' THEN 'Mushola'
    WHEN jenis_fasilitas = 'Masjid / Musholla' THEN 'Masjid'
    ELSE 'Rumah Ibadah Lainnya'
  END
WHERE kategori = 'ibadah'
  AND (
    TRIM(sub_kategori) = ''
    OR TRIM(jenis_fasilitas) = ''
    OR (sub_kategori = 'Rumah Ibadah Hindu' AND jenis_fasilitas <> 'Pura')
    OR jenis_fasilitas IN ('Masjid / Musholla', 'Gereja Kristen', 'Gereja Protestan', 'Lainnya')
  );
