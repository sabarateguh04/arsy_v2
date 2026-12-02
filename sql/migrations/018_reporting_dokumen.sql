INSERT IGNORE INTO menus (menu_key, label, grup, status) VALUES
('dokumen', 'Dokumen manajemen', 'Data Master', 'Aktif');

INSERT IGNORE INTO role_menu (role_name, menu_key, allowed)
SELECT r.name, 'dokumen', 0
FROM roles r
WHERE r.name <> 'Admin';
