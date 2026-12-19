ALTER TABLE reports
  ADD COLUMN updated_by_id VARCHAR(20) NULL AFTER officer,
  ADD COLUMN updated_by_name VARCHAR(160) NOT NULL DEFAULT '' AFTER updated_by_id,
  ADD COLUMN updated_at TIMESTAMP NULL DEFAULT NULL AFTER created_at;

ALTER TABLE strategic_objects
  ADD COLUMN updated_by_id VARCHAR(20) NULL AFTER officer,
  ADD COLUMN updated_by_name VARCHAR(160) NOT NULL DEFAULT '' AFTER updated_by_id;

CREATE TABLE IF NOT EXISTS data_audit_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  entity_type ENUM('report', 'strategic_object') NOT NULL,
  entity_id INT UNSIGNED NOT NULL,
  action ENUM('create', 'update') NOT NULL DEFAULT 'update',
  actor_user_id VARCHAR(20) NULL,
  actor_name VARCHAR(160) NOT NULL DEFAULT '',
  actor_role VARCHAR(60) NOT NULL DEFAULT '',
  inputer_user_id VARCHAR(20) NULL,
  inputer_name VARCHAR(160) NOT NULL DEFAULT '',
  summary VARCHAR(255) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY data_audit_entity (entity_type, entity_id, created_at),
  KEY data_audit_actor (actor_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
