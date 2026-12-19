-- Detail kategori objek (sub_kategori) dan pemecahan jenis_fasilitas menjadi satuan spesifik
ALTER TABLE strategic_objects
  ADD COLUMN sub_kategori VARCHAR(100) NOT NULL DEFAULT '' AFTER kategori,
  ADD KEY strategic_objects_subkat (sub_kategori),
  ADD KEY strategic_objects_fasilitas (jenis_fasilitas);

-- Normalisasi kategori obvit
UPDATE strategic_objects
SET
  sub_kategori = CASE
    WHEN LOWER(nama_objek) REGEXP 'bandara|pelabuhan|stasiun|terminal|dermaga|halte|gerbang tol'
      OR LOWER(jenis_fasilitas) LIKE '%transportasi%' THEN 'Simpul Transportasi'
    WHEN LOWER(nama_objek) REGEXP 'gardu|pln|spbu|spklu|migas|kilang|pltu|plta|pdam'
      OR LOWER(jenis_fasilitas) LIKE '%energi%' THEN 'Energi & Utilitas'
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP 'kantor|gubernur|pemerintah|gedung sate|istana|kp3b|dprd|polres|polda|tni' OR LOWER(COALESCE(nama_objek, '')) REGEXP '(^|[^a-z])lapas([^a-z]|$)'
      OR LOWER(COALESCE(jenis_fasilitas, '')) LIKE '%pemerintahan%' THEN 'Pemerintahan & Pertahanan'
    WHEN LOWER(nama_objek) REGEXP 'rumah sakit|rsud|rsup|puskesmas|klinik|pmi'
      OR LOWER(jenis_fasilitas) LIKE '%kesehatan%' THEN 'Kesehatan & Darurat'
    WHEN LOWER(nama_objek) REGEXP 'universitas|kampus|institut|politeknik|sekolah|sman|pesantren'
      OR LOWER(jenis_fasilitas) LIKE '%pendidikan%' THEN 'Pendidikan & Riset'
    WHEN LOWER(nama_objek) REGEXP 'bank|pasar|mall|plaza|logistik|pergudangan'
      OR LOWER(jenis_fasilitas) LIKE '%perbankan%'
      OR LOWER(jenis_fasilitas) LIKE '%perbelanjaan%' THEN 'Ekonomi & Perdagangan'
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP 'pabrik|industri|telkom|data center|kantor pos'
      OR LOWER(COALESCE(jenis_fasilitas, '')) LIKE '%industri%'
      OR LOWER(COALESCE(jenis_fasilitas, '')) LIKE '%telekomunikasi%' THEN 'Industri & Telekomunikasi'
    ELSE 'Infrastruktur Strategis'
  END,
  jenis_fasilitas = CASE
    WHEN LOWER(nama_objek) LIKE '%bandara%' THEN 'Bandara'
    WHEN LOWER(nama_objek) LIKE '%pelabuhan%' THEN 'Pelabuhan'
    WHEN LOWER(nama_objek) LIKE '%stasiun%' THEN 'Stasiun'
    WHEN LOWER(nama_objek) LIKE '%terminal%' THEN 'Terminal'
    WHEN LOWER(nama_objek) LIKE '%dermaga%' THEN 'Dermaga / Penyeberangan'
    WHEN LOWER(nama_objek) LIKE '%gerbang tol%' THEN 'Gerbang Tol'
    WHEN LOWER(nama_objek) LIKE '%gardu%' OR LOWER(nama_objek) LIKE '%pln%' THEN 'Gardu Listrik'
    WHEN LOWER(nama_objek) LIKE '%spbu%' THEN 'SPBU'
    WHEN LOWER(nama_objek) LIKE '%spklu%' THEN 'SPKLU'
    WHEN LOWER(nama_objek) LIKE '%kilang%' OR LOWER(nama_objek) LIKE '%migas%' THEN 'Kilang / Depo Migas'
    WHEN LOWER(nama_objek) LIKE '%rumah sakit%' OR LOWER(nama_objek) LIKE 'rs%' THEN 'Rumah Sakit'
    WHEN LOWER(nama_objek) LIKE '%kampus%' OR LOWER(nama_objek) LIKE '%universitas%' THEN 'Kampus / Universitas'
    WHEN LOWER(nama_objek) LIKE '%sekolah%' THEN 'Sekolah'
    WHEN LOWER(nama_objek) LIKE '%bank%' THEN 'Bank'
    WHEN LOWER(nama_objek) LIKE '%mall%' OR LOWER(nama_objek) LIKE '%plaza%' THEN 'Mall / Pusat Perbelanjaan'
    WHEN LOWER(nama_objek) LIKE '%pasar%' THEN 'Pasar'
    WHEN LOWER(nama_objek) LIKE '%pabrik%' THEN 'Pabrik'
    WHEN LOWER(nama_objek) LIKE '%industri%' THEN 'Kawasan Industri'
    WHEN LOWER(jenis_fasilitas) LIKE '%transportasi%' THEN 'Terminal'
    WHEN LOWER(jenis_fasilitas) LIKE '%energi%' THEN 'Gardu Listrik'
    WHEN LOWER(jenis_fasilitas) LIKE '%pemerintahan%' THEN 'Kantor Pemerintahan'
    WHEN LOWER(jenis_fasilitas) LIKE '%perbankan%' THEN 'Bank'
    WHEN LOWER(jenis_fasilitas) LIKE '%industri%' THEN 'Kawasan Industri'
    WHEN LOWER(jenis_fasilitas) LIKE '%kesehatan%' THEN 'Rumah Sakit'
    WHEN LOWER(jenis_fasilitas) LIKE '%pendidikan%' THEN 'Kampus / Universitas'
    WHEN LOWER(jenis_fasilitas) LIKE '%perbelanjaan%' THEN 'Pasar'
    WHEN LOWER(jenis_fasilitas) LIKE '%telekomunikasi%' THEN 'Menara Telekomunikasi'
    WHEN jenis_fasilitas = 'Lainnya' THEN 'Fasilitas Vital Lainnya'
    ELSE jenis_fasilitas
  END
WHERE kategori = 'obvit';

-- Normalisasi kategori wisata
UPDATE strategic_objects
SET
  sub_kategori = CASE
    WHEN jenis_fasilitas = 'Wisata Religi' THEN 'Wisata Religi'
    WHEN LOWER(jenis_fasilitas) LIKE '%hiburan%' THEN 'Rekreasi & Hiburan'
    WHEN LOWER(jenis_fasilitas) LIKE '%belanja%' OR LOWER(jenis_fasilitas) LIKE '%kuliner%' THEN 'Kuliner & Belanja'
    WHEN jenis_fasilitas = 'Desa Wisata' THEN 'Desa & Agrowisata'
    WHEN LOWER(COALESCE(nama_objek, '')) REGEXP 'pantai|beach|gunung|kawah|air terjun|mangrove' OR LOWER(COALESCE(nama_objek, '')) REGEXP '(^|[^a-z])(situ|danau|waduk)([^a-z]|$)'
      OR LOWER(COALESCE(jenis_fasilitas, '')) LIKE '%wisata alam%' THEN 'Wisata Alam & Bahari'
    WHEN LOWER(nama_objek) REGEXP 'museum|monumen|tugu|menara pandang|benteng|istana|keraton|lawang sewu|candi|mayura|garuda wisnu|jembatan|lembah baliem'
      OR LOWER(jenis_fasilitas) LIKE '%wisata budaya%' THEN 'Wisata Budaya & Sejarah'
    ELSE 'Wisata Alam & Bahari'
  END,
  jenis_fasilitas = CASE
    WHEN jenis_fasilitas = 'Wisata Religi' THEN 'Situs Wisata Religi'
    WHEN LOWER(jenis_fasilitas) LIKE '%hiburan%' THEN 'Taman Hiburan'
    WHEN LOWER(jenis_fasilitas) LIKE '%belanja%' OR LOWER(jenis_fasilitas) LIKE '%kuliner%' THEN 'Pusat Kuliner'
    WHEN jenis_fasilitas = 'Desa Wisata' THEN 'Desa Wisata'
    WHEN LOWER(nama_objek) REGEXP 'pantai|beach' THEN 'Pantai'
    WHEN LOWER(nama_objek) REGEXP 'situ|danau|waduk' THEN 'Danau / Situ'
    WHEN LOWER(nama_objek) LIKE '%air terjun%' THEN 'Air Terjun'
    WHEN LOWER(nama_objek) REGEXP 'gunung|kawah' THEN 'Gunung / Kawah'
    WHEN LOWER(nama_objek) LIKE '%mangrove%' THEN 'Taman Wisata Alam'
    WHEN LOWER(nama_objek) LIKE '%museum%' THEN 'Museum'
    WHEN LOWER(nama_objek) REGEXP 'monumen|tugu|menara pandang' THEN 'Monumen'
    WHEN LOWER(nama_objek) REGEXP 'benteng|istana|keraton' THEN 'Benteng / Keraton'
    WHEN LOWER(nama_objek) LIKE '%candi%' THEN 'Candi / Situs Purba'
    WHEN LOWER(jenis_fasilitas) LIKE '%wisata budaya%' THEN 'Cagar Budaya'
    WHEN LOWER(jenis_fasilitas) LIKE '%wisata alam%' THEN 'Taman Wisata Alam'
    WHEN jenis_fasilitas = 'Lainnya' THEN 'Destinasi Wisata Lainnya'
    ELSE jenis_fasilitas
  END
WHERE kategori = 'wisata';

-- Normalisasi kategori ibadah
UPDATE strategic_objects
SET
  sub_kategori = CASE
    WHEN LOWER(nama_objek) LIKE '%katedral%' OR jenis_fasilitas = 'Gereja Katolik' THEN 'Rumah Ibadah Katolik'
    WHEN LOWER(jenis_fasilitas) LIKE '%gereja kristen%' OR LOWER(nama_objek) REGEXP '(^|[^a-z])(gereja|gmim|gkj|hkbp|gpib)([^a-z]|$)' THEN 'Rumah Ibadah Kristen'
    WHEN jenis_fasilitas = 'Pura' OR LOWER(nama_objek) REGEXP '(^|[^a-z])pura([^a-z]|$)' THEN 'Rumah Ibadah Hindu'
    WHEN jenis_fasilitas = 'Vihara' OR LOWER(nama_objek) REGEXP '(^|[^a-z])vihara([^a-z]|$)' THEN 'Rumah Ibadah Buddha'
    WHEN jenis_fasilitas = 'Klenteng' OR LOWER(nama_objek) REGEXP '(^|[^a-z])klenteng([^a-z]|$)' THEN 'Rumah Ibadah Konghucu'
    ELSE 'Rumah Ibadah Islam'
  END,
  jenis_fasilitas = CASE
    WHEN LOWER(nama_objek) LIKE '%katedral%' THEN 'Gereja Katedral'
    WHEN jenis_fasilitas = 'Gereja Katolik' THEN 'Gereja Katolik'
    WHEN LOWER(jenis_fasilitas) LIKE '%gereja kristen%' OR LOWER(jenis_fasilitas) LIKE '%gereja protestan%' THEN 'Gereja'
    WHEN jenis_fasilitas = 'Masjid / Musholla' AND LOWER(nama_objek) REGEXP 'mushol+a|musal+a|surau|langgar' THEN 'Mushola'
    WHEN jenis_fasilitas = 'Masjid / Musholla' THEN 'Masjid'
    WHEN jenis_fasilitas = 'Lainnya' THEN 'Rumah Ibadah Lainnya'
    ELSE jenis_fasilitas
  END
WHERE kategori = 'ibadah';
