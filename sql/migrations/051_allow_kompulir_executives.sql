-- Ensure Eksekutif 1, Eksekutif 2, and Eksekutif 3 have access to Monitoring Data -> Kompulir Data
INSERT IGNORE INTO menus (menu_key, label, grup, status) VALUES
('kompulir', 'Kompulir Data', 'Data Master', 'Aktif');

INSERT INTO role_menu (role_name, menu_key, allowed) VALUES
('Eksekutif 1', 'kompulir', 1),
('Eksekutif 2', 'kompulir', 1),
('Eksekutif 3', 'kompulir', 1)
ON DUPLICATE KEY UPDATE allowed = 1;
