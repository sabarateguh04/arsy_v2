INSERT IGNORE INTO menus (menu_key, label, grup, status) VALUES
('kompulir', 'Kompulir Data', 'Data Master', 'Aktif');

INSERT IGNORE INTO role_menu (role_name, menu_key, allowed)
SELECT r.name, 'kompulir', 0
FROM roles r
WHERE r.name <> 'Admin';
