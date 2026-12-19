CREATE TABLE IF NOT EXISTS strategic_objects (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id VARCHAR(20) NULL,
  officer VARCHAR(160) NOT NULL DEFAULT '',
  polda VARCHAR(120) NOT NULL DEFAULT '',
  polres VARCHAR(120) NOT NULL DEFAULT '',
  polda_key VARCHAR(80) NOT NULL DEFAULT '',
  kota VARCHAR(120) NOT NULL DEFAULT '',
  kategori ENUM('obvit', 'wisata', 'ibadah') NOT NULL DEFAULT 'obvit',
  nama_objek VARCHAR(180) NOT NULL DEFAULT '',
  jenis_fasilitas VARCHAR(120) NOT NULL DEFAULT '',
  status_pantau VARCHAR(60) NOT NULL DEFAULT 'Aktif Normal',
  tanggal_data DATE NULL,
  jam_operasional VARCHAR(80) NOT NULL DEFAULT '',
  kapasitas_orang INT UNSIGNED NULL,
  kapasitas_parkir INT UNSIGNED NULL,
  pengelola VARCHAR(140) NOT NULL DEFAULT '',
  kontak_pengelola VARCHAR(60) NOT NULL DEFAULT '',
  road VARCHAR(220) NOT NULL DEFAULT '',
  coord VARCHAR(80) NOT NULL DEFAULT '',
  detail TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY strategic_objects_kategori (kategori),
  KEY strategic_objects_user (user_id),
  KEY strategic_objects_kota (kota),
  KEY strategic_objects_polda (polda_key),
  KEY strategic_objects_tanggal (tanggal_data),
  KEY strategic_objects_created (created_at),
  CONSTRAINT strategic_objects_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS strategic_object_photos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  object_id INT UNSIGNED NOT NULL,
  original_name VARCHAR(180) NOT NULL DEFAULT '',
  url VARCHAR(220) NOT NULL,
  sort_order TINYINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY strategic_object_photos_obj (object_id),
  CONSTRAINT strategic_object_photos_obj_fk FOREIGN KEY (object_id) REFERENCES strategic_objects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO menus (menu_key, label, grup, status) VALUES
('strategis', 'Objek Strategis', 'Data Master', 'Aktif');

INSERT IGNORE INTO role_menu (role_name, menu_key, allowed)
SELECT r.name, 'strategis', 1
FROM roles r
WHERE r.name <> 'Admin';
