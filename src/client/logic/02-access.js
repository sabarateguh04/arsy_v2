    function isOperatorRole(user) {
      return Boolean(user && String(user.role || "").trim().toLowerCase().includes("operator"));
    }

    function isExecutiveRole(user) {
      const target = user || session;
      return Boolean(target && ["Eksekutif 1", "Eksekutif 2", "Eksekutif 3"].includes(String(target.role || "").trim()));
    }

    function roleLevel(user) {
      if (!user) return "nasional";
      if (user.cakupan) return user.cakupan;
      return roleCakupan(user.role);
    }

    function poldaKey(provinsi) {
      const raw = String(provinsi || "").replace(/^Polda(?:\s+Daerah)?\s+/i, "").trim();
      if (!raw) return "";
      if (/^(DKI Jakarta|Jakarta Raya|Metro Jaya)$/i.test(raw)) return "Jakarta Raya";
      if (/^(DI Yogyakarta|Yogyakarta|DIY)$/i.test(raw)) return "Yogyakarta";
      return raw;
    }

    function personInitials(name) {
      const words = String(name || "").split(/\s+/).filter((word) => word && !word.endsWith("."));
      const pick = words.length > 2 ? words.slice(-2) : words;
      return pick.map((word) => word[0]).join("").toUpperCase().slice(0, 2) || "AR";
    }

    function scopeLabel(user) {
      if (!user) return "Nasional";
      const level = roleLevel(user);
      if (level === "nasional") return "Nasional";
      if (level === "provinsi") return user.jabatan || user.provinsi || "Provinsi";
      return user.kota || "Kota";
    }

    function menuCatalog() {
      const names = { dashboard: "Dashboard", primer: "Data Primer", sdc: "Data Primer", tmc: "Data Primer", ssc: "Data Primer", media: "Data Primer", sekunder: "Data Sekunder", master: "Data Master", mimport: "Data Master", minput: "Data Master", mreport: "Data Master" };
      const items = [];
      document.querySelectorAll("#sidebar [data-side], #sidebar [data-leaf]").forEach((button) => {
        const key = button.dataset.side || button.dataset.leaf;
        if (key === "viewUsers" || key === "viewMenuAdmin" || key === "viewPublicAdmin" || key === "mrole" || key === "mjabatan" || key === "mprovinsi" || key === "mkota") return;
        const host = button.closest("ul[id^='sub-']");
        const groupId = host ? host.id.replace("sub-", "") : "menu";
        items.push({
          key,
          label: (button.querySelector("span") || button).textContent.trim(),
          group: names[groupId] || "Menu"
        });
      });
      return items;
    }

    function buildDefaultGrants() {
      const grants = {};
      accessRoles().forEach((role) => { grants[role] = {}; });
      menuCatalog().forEach((item) => {
        accessRoles().forEach((role) => {
          if (item.key === "mobile" || item.key === "strategis") {
            grants[role][item.key] = true;
          } else if (role === "Eksekutif 1") grants[role][item.key] = (item.group !== "Data Master" && item.key !== "aktifitas") || item.key === "dokumen" || item.key === "kompulir";
          else if (role === "Eksekutif 2") grants[role][item.key] = ["viewMap", "viewIku", "viewKeselamatan", "viewKetertiban", "viewKelancaran", "dokumen", "kompulir"].includes(item.key) || item.group === "Data Sekunder";
          else if (role === "Eksekutif 3") grants[role][item.key] = ["viewMap", "viewIku", "viewKeselamatan", "viewKeamanan", "dokumen", "kompulir"].includes(item.key);
          else if (role === "Operator" || String(role || "").toLowerCase().includes("operator")) grants[role][item.key] = item.key === "viewMap" || item.key === "viewIku" || item.key === "viewKeselamatan" || item.key === "dokumen";
          else grants[role][item.key] = false;
        });
      });
      return grants;
    }

    function applySavedGrants(saved) {
      const defaults = buildDefaultGrants();
      Object.keys(defaults).forEach((role) => {
        defaults[role] = Object.assign(defaults[role], (saved && saved[role]) || {});
      });
      Object.keys(saved || {}).forEach((role) => {
        if (role === "Admin") return;
        defaults[role] = Object.assign(defaults[role] || {}, saved[role] || {});
      });
      // Data Gangguan & Objek Strategis accessible by all roles (Operator inputs; Exec 1/2/3 monitor scoped list)
      Object.keys(defaults).forEach((role) => {
        if (defaults[role]) {
          defaults[role].mobile = true;
          defaults[role].strategis = true;
          if (defaults[role].viewIku === undefined) defaults[role].viewIku = true;
        }
      });
      menuGrants = defaults;
    }

    function canOpen(key) {
      if (!session) return false;
      if (key === "profile") return true;
      if (key === "viewSurvey" || key === "mobile" || key === "viewStrategic" || key === "strategis" || key === "viewAccident" || key === "laka") return true;
      if (key === "viewUsers" || key === "viewMenuAdmin" || key === "viewPublicAdmin" || key === "users" || key === "mrole" || key === "mjabatan" || key === "mprovinsi" || key === "mkota") return session.role === "Admin";
      if (key === "viewKompulir" || key === "kompulir") {
        return session.role === "Admin" || isExecutiveRole(session) || !!(menuGrants && menuGrants[session.role] && menuGrants[session.role].kompulir);
      }
      if (key === "viewDokumen") key = "dokumen";
      if (key === "wisata" || key === "ibadah") key = "obv";
      if (session.role === "Admin") return true;
      return !!(menuGrants && menuGrants[session.role] && menuGrants[session.role][key]);
    }

    function setShown(element, on) {
      if (element) element.style.display = on ? "" : "none";
    }

    function isAdminUser() {
      return !!(session && session.role === "Admin");
    }

    function canUseSidebar() {
      return isAdminUser() || isExecutiveRole(session);
    }

    function applyMenuAccess() {
      const admin = isAdminUser();
      const allowSidebar = canUseSidebar();
      setShown(document.getElementById("toggleSidebar"), allowSidebar);
      const sidebar = document.getElementById("sidebar");
      const backdrop = document.getElementById("sidebarBackdrop");
      if (!allowSidebar) {
        if (typeof sidebarOpen !== "undefined") sidebarOpen = false;
        if (sidebar) sidebar.style.display = "none";
        if (backdrop) backdrop.classList.add("hidden");
      } else if (sidebar) {
        sidebar.style.display = "";
      }
      document.querySelectorAll("#sidebar [data-side], #sidebar [data-leaf]").forEach((button) => {
        const key = button.dataset.side || button.dataset.leaf;
        const on = canOpen(key);
        setShown(button, on);
        const li = button.parentElement;
        if (li && li.tagName === "LI" && !li.querySelector("ul")) setShown(li, on);
      });
      document.querySelectorAll("#sidebar [data-toggle]").forEach((toggle) => {
        const panel = document.getElementById("sub-" + toggle.dataset.toggle);
        if (!panel) return;
        const visible = [...panel.querySelectorAll("[data-side], [data-leaf]")].some((button) => button.style.display !== "none");
        setShown(toggle, visible);
        setShown(panel, visible);
        if (toggle.parentElement && toggle.parentElement.tagName === "LI") setShown(toggle.parentElement, visible);
      });
      document.querySelectorAll("[data-primary-detail]").forEach((btn) => {
        if (btn.classList.contains("drawer-kpi-tile")) return;
        const key = btn.getAttribute("data-primary-detail");
        setShown(btn, canOpen(key));
      });
      setShown(document.getElementById("accountSurvey"), !!session);
      setShown(document.getElementById("accountStrategic"), !!session);
      setShown(document.getElementById("accountKompulir"), canOpen("kompulir"));
      setShown(document.getElementById("accountUsers"), admin);
    }

    function paintSession() {
      if (!session) return;
      const initials = personInitials(session.name);
      const meta = session.role + " · " + scopeLabel(session);
      document.getElementById("accountInitial").textContent = initials;
      document.getElementById("accountName").textContent = session.name;
      document.getElementById("accountMeta").textContent = meta;
      const levelName = roleLevel(session) === "nasional" ? "Nasional" : roleLevel(session) === "provinsi" ? "Provinsi" : "Kota";
      const wilayah = roleLevel(session) === "nasional"
        ? "Seluruh Indonesia"
        : roleLevel(session) === "provinsi"
          ? (session.jabatan || session.provinsi || "Provinsi")
          : (session.kota || "Kota");
      const notes = {
        Admin: "Semua menu dan data nasional bisa dibuka, termasuk pengaturan pengguna dan menu.",
        "Eksekutif 1": "Data nasional seluruh polda. Menu yang tampil mengikuti pengaturan admin.",
        "Eksekutif 2": "Hanya data " + wilayah + ". Angka nasional dan polda lain tidak ditampilkan.",
        "Eksekutif 3": "Hanya data polres " + (session.kota || wilayah) + ". Data di luar polres ini tidak ditampilkan.",
        Operator: "Data wilayah " + (roleLevel(session) === "nasional" ? "Nasional" : wilayah) + ". Dapat melihat dan mengedit data gangguan & objek strategis walaupun bukan inputer awal."
      };
      const baseNote = isOperatorRole(session)
        ? notes.Operator
        : (notes[session.role] || "Data yang tampil mengikuti peran dan wilayah akun ini.");
      document.getElementById("menuAccountInitial").textContent = initials;
      document.getElementById("menuAccountName").textContent = session.name;
      document.getElementById("menuAccountJabatan").textContent = session.jabatan || session.role;
      document.getElementById("menuAccountEmail").textContent = session.email;
      document.getElementById("menuAccountScope").textContent = levelName + " · " + wilayah;
      document.getElementById("profileInitial").textContent = initials;
      document.getElementById("profileName").textContent = session.name;
      document.getElementById("profileJabatan").textContent = session.jabatan || session.role;
      document.getElementById("profileRoleName").textContent = session.role;
      const profileStatus = document.getElementById("profileStatus");
      const statusOn = (session.status || "Aktif") === "Aktif";
      profileStatus.textContent = session.status || "Aktif";
      profileStatus.className = "mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold " + (statusOn ? "text-emerald-700" : "text-amber-700");
      document.getElementById("profileId").textContent = session.id;
      document.getElementById("profileEmail").textContent = session.email;
      document.getElementById("profileRoleDetail").textContent = session.role;
      document.getElementById("profileJabatanDetail").textContent = session.jabatan || session.role;
      document.getElementById("profileLevel").textContent = levelName;
      document.getElementById("profileArea").textContent = wilayah;
      document.getElementById("profileNote").textContent = baseNote;
    }

    function sessionPoldaKey(user) {
      const row = user || session;
      if (!row) return "";
      return row.polda || poldaKey(row.provinsi) || "";
    }

    function kotaPolda(kota) {
      if (!kota) return "";
      if (METRO_KOTA.includes(kota)) return "Jakarta Raya";
      const row = (masterCatalog.kota || []).find((item) => item.name === kota);
      if (row && row.provinsi) return poldaKey(row.provinsi);
      return poldaKey(kota);
    }

    function kotaAllowed(kota) {
      if (!session) return true;
      const level = roleLevel(session);
      if (session.role === "Admin" || level === "nasional") return true;
      const key = sessionPoldaKey();
      if (level === "provinsi") {
        if (key === "Jakarta Raya") return METRO_KOTA.includes(kota);
        return kotaPolda(kota) === key;
      }
      return kota === session.kota;
    }

    function markerAllowed(kota) {
      return kotaAllowed(kota);
    }

    function applyMapScope() {
      if (typeof flyMapToFilter === "function") flyMapToFilter();
    }
