const accountBtn = document.getElementById("accountBtn");
const accountMenu = document.getElementById("accountMenu");
function placeAccountMenu() {
  const rect = accountBtn.getBoundingClientRect();
  accountMenu.style.position = "fixed";
  accountMenu.style.top = (rect.bottom + 10) + "px";
  accountMenu.style.right = Math.max(12, window.innerWidth - rect.right) + "px";
  accountMenu.style.left = "auto";
  accountMenu.style.zIndex = "120";
}
function setAccountMenu(open) {
  if (open) {
    document.body.appendChild(accountMenu);
    placeAccountMenu();
    accountMenu.classList.remove("hidden");
  } else {
    accountMenu.classList.add("hidden");
  }
  accountBtn.setAttribute("aria-expanded", open ? "true" : "false");
}
accountBtn.addEventListener("click", (event) => {
  event.stopPropagation();
  setAccountMenu(accountMenu.classList.contains("hidden"));
});
document.querySelectorAll("[data-account]").forEach((button) => {
  button.addEventListener("click", () => {
    if (document.getElementById("viewKeselamatan").classList.contains("is-full")) setSafeFull(false);
    if (document.getElementById("safeTableCard") && document.getElementById("safeTableCard").classList.contains("is-table-full")) setSafeTableFull(false);
    openLeaf(button.dataset.account);
    setAccountMenu(false);
  });
});
function rememberSession(user, token) {
  try {
    if (token) localStorage.setItem("arsy_sid", token);
    if (user && user.id) localStorage.setItem("arsy_user", JSON.stringify(user));
    if (token || (user && user.id)) document.documentElement.classList.add("arsy-in");
  } catch (error) {
    /* ignore storage access */
  }
}

function forgetSession() {
  try {
    localStorage.removeItem("arsy_sid");
    localStorage.removeItem("arsy_user");
    document.documentElement.classList.remove("arsy-in");
  } catch (error) {
    /* ignore storage access */
  }
}

function cachedSessionUser() {
  try {
    const row = JSON.parse(localStorage.getItem("arsy_user") || "null");
    if (row && row.id && localStorage.getItem("arsy_sid")) return row;
  } catch (error) {
    return null;
  }
  return null;
}

function stripAuthToken(found) {
  if (!found || typeof found !== "object") return found;
  if (!Object.prototype.hasOwnProperty.call(found, "token")) return found;
  const copy = Object.assign({}, found);
  delete copy.token;
  return copy;
}

document.getElementById("accountLogout").addEventListener("click", () => {
  session = null;
  users = [];
  mapFitToken = "";
  surveyReports = [];
  if (typeof strategicObjects !== "undefined") strategicObjects = [];
  forgetSession();
  fetch("/api/logout", { method: "POST" }).catch(() => undefined);
  setAccountMenu(false);
  showPage("publicPortal");
});

async function enterSession(found) {
  const token = found && found.token;
  found = stripAuthToken(found);
  rememberSession(found, token);
  if (!menuGrants) menuGrants = buildDefaultGrants();
  session = found;
  mapFitToken = "";
  if (typeof resetMapHudLive === "function") resetMapHudLive();
  document.querySelectorAll("#drawerTabRingkasan input[type=\"checkbox\"]").forEach((box) => { box.checked = false; });
  const legendOpBox = document.getElementById("legendLayerOperator");
  if (legendOpBox) legendOpBox.checked = false;
  if (typeof closePoint === "function") closePoint();
  await loadCatalog();
  try {
    const response = await fetch("/api/state");
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data.reports)) {
        surveyReports = data.reports;
        if (typeof paintOperatorReportMarkers === "function") paintOperatorReportMarkers();
      }
      if (Array.isArray(data.strategicObjects) && typeof strategicObjects !== "undefined") {
        strategicObjects = data.strategicObjects;
        if (typeof refreshStrategicConsumers === "function") refreshStrategicConsumers();
      }
      if (data.grants && typeof data.grants === "object") applySavedGrants(data.grants);
    }
  } catch (error) {
    /* keep reports from boot */
  }
  if (session.role === "Admin") await loadUsers();
  activeView = canOpen("viewMap") ? "viewMap" : "viewKeselamatan";
  showPage("operatorDashboard");
}

async function attemptLogin(email, password) {
  await stateReady;
  const error = document.getElementById("loginError");
  const note = document.getElementById("loginNote");
  if (note) note.classList.add("hidden");
  let found = null;
  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok) found = data;
    else {
      error.textContent = data.error || (response.status >= 500 ? "Layanan akun belum siap. Coba lagi." : "Email atau kata sandi tidak cocok, atau akun sedang nonaktif.");
      error.classList.remove("hidden");
      return;
    }
  } catch (err) {
    error.textContent = "Layanan akun belum siap. Coba lagi.";
    error.classList.remove("hidden");
    return;
  }
  if (!found) {
    error.textContent = "Email atau kata sandi tidak cocok, atau akun sedang nonaktif.";
    error.classList.remove("hidden");
    return;
  }
  error.classList.add("hidden");
  await enterSession(found);
}

let registerAreas = null;
function fillRegisterKota() {
  const provinsi = document.getElementById("registerProvinsi").value;
  const kotaSelect = document.getElementById("registerKota");
  const cities = (registerAreas && registerAreas[provinsi]) || [];
  kotaSelect.innerHTML = '<option value="">Pilih kota</option>' + cities.map((name) => '<option>' + name.replace(/</g, "") + "</option>").join("");
}
async function fillRegisterAreas() {
  if (!registerAreas) {
    try {
      const response = await fetch("/api/register/areas");
      const data = response.ok ? await response.json() : {};
      registerAreas = data.areas || {};
    } catch (error) {
      registerAreas = {};
    }
  }
  const provinsiSelect = document.getElementById("registerProvinsi");
  const names = Object.keys(registerAreas);
  const current = provinsiSelect.value;
  provinsiSelect.innerHTML = '<option value="">Pilih provinsi</option>' + names.map((name) => '<option>' + name.replace(/</g, "") + "</option>").join("");
  if (names.includes(current)) provinsiSelect.value = current;
  fillRegisterKota();
}
function showAuth(mode) {
  if (mode !== "register" && mode !== "forgot" && mode !== "reset") mode = "login";
  showPage("loginPage");
  const panels = { login: "loginPanel", register: "registerPanel", forgot: "forgotPanel", reset: "resetPanel" };
  Object.keys(panels).forEach((key) => {
    const panel = document.getElementById(panels[key]);
    if (panel) panel.classList.toggle("hidden-section", key !== mode);
  });
  const titles = { register: "Daftar · ARSY", forgot: "Lupa kata sandi · ARSY", reset: "Atur kata sandi · ARSY", login: "Masuk · ARSY" };
  document.title = titles[mode] || titles.login;
  if (mode === "register") {
    const note = document.getElementById("loginNote");
    if (note) note.classList.add("hidden");
    fillRegisterAreas();
  }
  if (mode === "forgot") {
    const fromLogin = document.getElementById("loginEmail").value;
    const forgotEmail = document.getElementById("forgotEmail");
    if (fromLogin && forgotEmail && !forgotEmail.value) forgotEmail.value = fromLogin;
    const err = document.getElementById("forgotError");
    if (err) err.classList.add("hidden");
  }
}

async function loadCatalog() {
  try {
    const response = await fetch("/api/master/catalog");
    if (!response.ok) return false;
    const data = await response.json();
    masterCatalog = Object.assign({ roles: [], jabatan: [], provinsi: [], kota: [], menus: [], areas: {}, grants: null }, data);
    applySavedGrants(data.grants || menuGrants);
    return true;
  } catch (error) {
    return false;
  }
}

async function renderMenuAdmin() {
  if (!menuGrants) menuGrants = buildDefaultGrants();
  await loadCatalog();
  paintAccessMatrix("menuGrantHead", "menuGrantBody");
}

menuGrants = buildDefaultGrants();
let bootUser = cachedSessionUser();
if (bootUser) {
  session = bootUser;
  showPage("operatorDashboard");
}
const stateReady = fetch("/api/state", { credentials: "same-origin" }).then(async (response) => {
  if (!response.ok) return;
  const data = await response.json();
  if (Array.isArray(data.reports)) {
    surveyReports = data.reports;
    if (typeof paintOperatorReportMarkers === "function") paintOperatorReportMarkers();
  }
  if (Array.isArray(data.strategicObjects) && typeof strategicObjects !== "undefined") {
    strategicObjects = data.strategicObjects;
    if (typeof refreshStrategicConsumers === "function") refreshStrategicConsumers();
  }
  if (data.grants && typeof data.grants === "object") applySavedGrants(data.grants);
  if (data.user && data.user.id) bootUser = data.user;
  else bootUser = null;
}).catch(() => undefined);
document.getElementById("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  attemptLogin(document.getElementById("loginEmail").value, document.getElementById("passwordInput").value);
});
document.getElementById("registerProvinsi").addEventListener("change", fillRegisterKota);
document.getElementById("registerForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const error = document.getElementById("registerError");
  const password = document.getElementById("registerPassword").value;
  const confirm = document.getElementById("registerConfirm").value;
  if (password !== confirm) {
    error.textContent = "Konfirmasi kata sandi tidak sama.";
    error.classList.remove("hidden");
    return;
  }
  error.classList.add("hidden");
  try {
    const response = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: document.getElementById("registerName").value,
        email: document.getElementById("registerEmail").value,
        password,
        confirm,
        provinsi: document.getElementById("registerProvinsi").value,
        kota: document.getElementById("registerKota").value
      })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      error.textContent = data.error || "Pendaftaran belum berhasil.";
      error.classList.remove("hidden");
      return;
    }
    document.getElementById("registerForm").reset();
    fillRegisterKota();
    showAuth("login");
    const note = document.getElementById("loginNote");
    if (note) {
      note.textContent = data.message || "Pendaftaran diterima. Tunggu persetujuan admin sebelum masuk.";
      note.classList.remove("hidden");
    }
    document.getElementById("loginError").classList.add("hidden");
  } catch (err) {
    error.textContent = "Layanan akun belum siap. Coba lagi.";
    error.classList.remove("hidden");
  }
});
document.getElementById("forgotForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const error = document.getElementById("forgotError");
  error.classList.add("hidden", "bg-red-50", "text-red-700");
  error.classList.remove("bg-emerald-50", "text-emerald-800");
  try {
    const response = await fetch("/api/password/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: document.getElementById("forgotEmail").value })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      error.textContent = data.error || "Kode verifikasi belum bisa dikirim.";
      error.classList.remove("hidden");
      return;
    }
    document.getElementById("resetEmail").value = document.getElementById("forgotEmail").value.trim();
    document.getElementById("resetCode").value = "";
    document.getElementById("resetPassword").value = "";
    document.getElementById("resetConfirm").value = "";
    const box = document.getElementById("resetCodeBox");
    const value = document.getElementById("resetCodeValue");
    const mailed = document.getElementById("resetMailNote");
    if (data.code) {
      value.textContent = data.code;
      box.classList.remove("hidden");
      if (mailed) mailed.classList.add("hidden");
    } else if (data.mailed) {
      value.textContent = "";
      box.classList.add("hidden");
      if (mailed) mailed.classList.remove("hidden");
    } else {
      value.textContent = "";
      box.classList.add("hidden");
      if (mailed) mailed.classList.add("hidden");
      error.textContent = data.message || "Jika email terdaftar dan aktif, kode verifikasi dikirim ke email itu.";
      error.classList.remove("hidden");
      error.classList.remove("bg-red-50", "text-red-700");
      error.classList.add("bg-emerald-50", "text-emerald-800");
      return;
    }
    document.getElementById("resetError").classList.add("hidden");
    showAuth("reset");
  } catch (err) {
    error.textContent = "Layanan akun belum siap. Coba lagi.";
    error.classList.remove("hidden");
    error.classList.add("bg-red-50", "text-red-700");
    error.classList.remove("bg-emerald-50", "text-emerald-800");
  }
});
document.getElementById("resetForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const error = document.getElementById("resetError");
  const password = document.getElementById("resetPassword").value;
  const confirm = document.getElementById("resetConfirm").value;
  if (password !== confirm) {
    error.textContent = "Konfirmasi kata sandi tidak sama.";
    error.classList.remove("hidden");
    return;
  }
  error.classList.add("hidden");
  try {
    const response = await fetch("/api/password/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: document.getElementById("resetEmail").value,
        code: document.getElementById("resetCode").value,
        password,
        confirm
      })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      error.textContent = data.error || "Kata sandi belum bisa diubah.";
      error.classList.remove("hidden");
      return;
    }
    document.getElementById("resetForm").reset();
    document.getElementById("resetCodeBox").classList.add("hidden");
    const mailedNote = document.getElementById("resetMailNote");
    if (mailedNote) mailedNote.classList.add("hidden");
    showAuth("login");
    const note = document.getElementById("loginNote");
    if (note) {
      note.textContent = data.message || "Kata sandi berhasil diubah. Silakan masuk.";
      note.classList.remove("hidden");
    }
    document.getElementById("loginError").classList.add("hidden");
  } catch (err) {
    error.textContent = "Layanan akun belum siap. Coba lagi.";
    error.classList.remove("hidden");
  }
});
document.getElementById("menuGrantBody").addEventListener("change", (event) => {
  const box = event.target.closest("[data-grant-key]");
  if (!box) return;
  if (!menuGrants[box.dataset.grantRole]) menuGrants[box.dataset.grantRole] = {};
  menuGrants[box.dataset.grantRole][box.dataset.grantKey] = box.checked;
  applyMenuAccess();
  persistGrants();
  document.getElementById("menuGrantNote").textContent = "Akses diperbarui. Masuk dengan peran itu untuk melihat menunya.";
});
document.getElementById("menuGrantSave").addEventListener("click", async () => {
  const note = document.getElementById("menuGrantNote");
  const saved = await persistGrants();
  note.textContent = saved
    ? "Tersimpan. Menu tiap peran langsung mengikuti pengaturan ini."
    : "Belum tersimpan. Coba lagi.";
});
document.getElementById("userRole").addEventListener("change", () => {
  syncUserScopeFields({
    jabatan: document.getElementById("userJabatan").value,
    provinsi: document.getElementById("userProvinsi").value,
    kota: document.getElementById("userKota").value
  }, userMode === "view");
});
document.addEventListener("click", (event) => {
  if (accountMenu.classList.contains("hidden")) return;
  if (accountMenu.contains(event.target) || accountBtn.contains(event.target)) return;
  setAccountMenu(false);
});

["AG", "PG", "GN", "KA"].forEach((type) => {
  const node = document.getElementById("layer" + type);
  if (node) node.addEventListener("change", () => setLayerVisibility(type));
});
if (typeof bindMapGis === "function") bindMapGis();
const closePointPanel = document.getElementById("closePointPanel");
if (closePointPanel) closePointPanel.addEventListener("click", closePoint);
const recenterMap = document.getElementById("recenterMap");
if (recenterMap) {
  recenterMap.addEventListener("click", () => {
    closePoint();
    if (map) {
      map.panTo({ lat: MAP_HOME.lat, lng: MAP_HOME.lng });
      map.setZoom(MAP_HOME.zoom);
    }
  });
}
const mapFilters = document.getElementById("mapFilters");
if (mapFilters) {
  if (typeof arsyPopulateYearSelects === "function") arsyPopulateYearSelects();
  if (typeof bindMapFilterCombos === "function") bindMapFilterCombos();
  if (typeof bindMapHud === "function") bindMapHud();
  if (typeof paintMapHud === "function") paintMapHud();
  mapFilters.addEventListener("change", (event) => {
    if (event.target && event.target.id === "mapPolda") fillMapPolres();
    if (typeof syncKinerjaPanelToFilter === "function") syncKinerjaPanelToFilter(event.target && event.target.id);
    if (typeof syncLseNewsToFilter === "function") syncLseNewsToFilter(event.target && event.target.id);
    if (typeof paintIkuMapCard === "function") paintIkuMapCard();
    if (typeof flyMapToFilter === "function") flyMapToFilter();
    if (event.target && typeof paintMapFilterCombo === "function") paintMapFilterCombo(event.target);
    if (typeof syncSafeFiltersFromMap === "function") syncSafeFiltersFromMap();
    if (activeView === "viewKeselamatan" && typeof renderSafeMap === "function") renderSafeMap();
    if (activeView === "viewKeamanan" && typeof paintKeamanan === "function") paintKeamanan();
    if (activeView === "viewKetertiban" && typeof paintKetertiban === "function") paintKetertiban();
    if (activeView === "viewKelancaran" && typeof paintKelancaran === "function") paintKelancaran();
    if (typeof fillKinerjaScope === "function") {
      fillKinerjaScope("tertibPageScope");
      fillKinerjaScope("lancarPageScope");
    }
  });
}
const profilePassForm = document.getElementById("profilePassForm");
if (profilePassForm) {
  profilePassForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const note = document.getElementById("profilePassNote");
    const current = document.getElementById("profilePassCurrent").value;
    const password = document.getElementById("profilePassNew").value;
    const confirm = document.getElementById("profilePassConfirm").value;
    const showNote = (message, ok) => {
      note.textContent = message;
      note.className = "mt-3 rounded-xl px-4 py-3 text-sm " + (ok ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-700");
    };
    if (password.length < 4) {
      showNote("Kata sandi baru minimal 4 karakter.", false);
      return;
    }
    if (password !== confirm) {
      showNote("Konfirmasi kata sandi tidak sama.", false);
      return;
    }
    const submit = profilePassForm.querySelector("button[type=\"submit\"]");
    if (submit) submit.disabled = true;
    try {
      const response = await fetch("/api/password/change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current, password, confirm })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        showNote(data.error || "Kata sandi belum bisa diubah.", false);
        return;
      }
      profilePassForm.reset();
      showNote(data.message || "Kata sandi berhasil diubah.", true);
    } catch (error) {
      showNote("Koneksi gagal. Coba lagi.", false);
    } finally {
      if (submit) submit.disabled = false;
    }
  });
}
document.querySelectorAll("[data-kinerja-print]").forEach((btn) => {
  btn.addEventListener("click", () => window.print());
});
document.querySelectorAll("[data-back-map]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (typeof switchOperatorView === "function") switchOperatorView("viewMap");
  });
});

document.getElementById("userProvinsi").addEventListener("change", () => {
  const cakupan = roleCakupan(document.getElementById("userRole").value);
  if (cakupan === "nasional") return;
  fillUserAreas(document.getElementById("userProvinsi").value, "");
  if (cakupan === "provinsi") {
    const kotaSelect = document.getElementById("userKota");
    kotaSelect.innerHTML = "<option>—</option>";
    kotaSelect.disabled = true;
  }
});
document.getElementById("userSearch").addEventListener("input", renderUsers);
document.getElementById("filterBtn").addEventListener("click", (event) => {
  event.stopPropagation();
  document.getElementById("filterMenu").classList.toggle("hidden-section");
});
document.querySelectorAll("#filterMenu [data-status]").forEach((button) => {
  button.addEventListener("click", () => {
    statusFilter = button.dataset.status;
    document.getElementById("filterLabel").textContent = statusFilter;
    document.getElementById("filterMenu").classList.add("hidden-section");
    renderUsers();
  });
});
document.getElementById("addUserBtn").addEventListener("click", () => openUserModal("create", -1));
document.getElementById("userTableBody").addEventListener("click", async (event) => {
  const button = event.target.closest("[data-user-action]");
  if (!button) return;
  const action = button.dataset.userAction;
  const index = Number(button.dataset.userIndex);
  const current = users[index];
  if ((action === "approve" || action === "reject") && current) {
    const response = await fetch("/api/users/" + encodeURIComponent(current.id), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: current.name,
        email: current.email,
        role: current.role,
        jabatan: current.jabatan,
        provinsi: current.provinsi,
        kota: current.kota,
        status: action === "approve" ? "Aktif" : "Nonaktif"
      })
    });
    if (response.ok) await loadUsers();
    return;
  }
  openUserModal(action, index);
});
document.getElementById("userForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (userMode !== "create" && userMode !== "edit") return;
  const draft = readUserForm();
  showUserError("");
  const current = userIndex >= 0 ? users[userIndex] : null;
  const response = userMode === "create"
    ? await fetch("/api/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft) })
    : await fetch("/api/users/" + encodeURIComponent(current.id), { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft) });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    showUserError(data.error || "Pengguna belum tersimpan.");
    return;
  }
  closeUserModal();
  await loadUsers();
});
document.getElementById("userDeleteBtn").addEventListener("click", async () => {
  if (userIndex < 0) return;
  const current = users[userIndex];
  const response = await fetch("/api/users/" + encodeURIComponent(current.id), { method: "DELETE" });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    showUserError(data.error || "Pengguna belum terhapus.");
    return;
  }
  closeUserModal();
  await loadUsers();
});
document.querySelectorAll("[data-close-user]").forEach((el) => {
  el.addEventListener("click", closeUserModal);
});

document.addEventListener("click", (event) => {
  const menu = document.getElementById("filterMenu");
  const button = document.getElementById("filterBtn");
  if (!menu || menu.classList.contains("hidden-section")) return;
  if (menu.contains(event.target) || button.contains(event.target)) return;
  menu.classList.add("hidden-section");
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!document.getElementById("surveyPhotoModal").classList.contains("hidden-section")) {
    closeSurveyPhoto();
    return;
  }
  if (!document.getElementById("surveyMapModal").classList.contains("hidden-section")) {
    closeSurveyMap();
    return;
  }
  if (!document.getElementById("surveyFormModal").classList.contains("hidden-section")) {
    closeSurveyForm();
    return;
  }
  if (document.getElementById("safeTableCard") && document.getElementById("safeTableCard").classList.contains("is-table-full")) {
    setSafeTableFull(false);
    return;
  }
  if (document.getElementById("viewKeselamatan").classList.contains("is-full")) {
    setSafeFull(false);
    return;
  }
  if (!document.getElementById("aiMenu").hidden) {
    setAleshaMenu(false);
    return;
  }
  if (!document.getElementById("aiChatModal").hidden) {
    setAleshaChat(false);
    return;
  }
  if (!document.getElementById("aiKioskModal").hidden) {
    setAleshaKiosk(false);
    return;
  }
  closeUserModal();
  closeMasterModal();
  closePoint();
  document.getElementById("newsModal").classList.add("hidden-section");
  document.getElementById("filterMenu").classList.add("hidden-section");
  document.getElementById("accountMenu").classList.add("hidden");
  document.getElementById("accountBtn").setAttribute("aria-expanded", "false");
  closeSidebar();
});

renderSidebar();

window.addEventListener("resize", () => {
  renderSidebar();
  if (map && window.google && activeView === "viewMap" && !document.getElementById("operatorDashboard").classList.contains("hidden-section")) {
    if (map) {
      if (typeof map.resize === "function") map.resize();
      else if (window.google && google.maps) google.maps.event.trigger(map, "resize");
    }
  }
  if (activeView === "viewKeselamatan") renderSafeMap();
});

renderUsers();
paintSafePanel();
tickClock();
setInterval(tickClock, 1000);
stateReady.then(async () => {
  if (bootUser) {
    try {
      await enterSession(bootUser);
      return;
    } catch (error) {
      /* fall through to public portal */
    }
  }
  forgetSession();
  session = null;
  showPage("publicPortal");
});
