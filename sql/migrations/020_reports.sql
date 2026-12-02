CREATE TABLE IF NOT EXISTS reports (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  legacy_id BIGINT NULL,
  user_id VARCHAR(20) NULL,
  officer VARCHAR(160) NOT NULL DEFAULT '',
  polda VARCHAR(120) NOT NULL DEFAULT '',
  polres VARCHAR(120) NOT NULL DEFAULT '',
  polda_key VARCHAR(80) NOT NULL DEFAULT '',
  kota VARCHAR(120) NOT NULL DEFAULT '',
  giat VARCHAR(80) NOT NULL DEFAULT '',
  kegiatan_date DATE NULL,
  tingkat VARCHAR(8) NOT NULL DEFAULT '',
  rawan VARCHAR(80) NOT NULL DEFAULT '',
  faktor VARCHAR(80) NOT NULL DEFAULT '',
  penyebab VARCHAR(160) NOT NULL DEFAULT '',
  road VARCHAR(180) NOT NULL DEFAULT '',
  coord VARCHAR(80) NOT NULL DEFAULT '',
  detail TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY reports_legacy (legacy_id),
  KEY reports_user (user_id),
  KEY reports_kota (kota),
  KEY reports_polda (polda_key),
  KEY reports_kegiatan (kegiatan_date),
  KEY reports_created (created_at),
  CONSTRAINT reports_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS report_photos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  report_id INT UNSIGNED NOT NULL,
  original_name VARCHAR(180) NOT NULL DEFAULT '',
  url VARCHAR(220) NOT NULL,
  sort_order TINYINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY report_photos_report (report_id),
  CONSTRAINT report_photos_report_fk FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
