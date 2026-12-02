    let dokumenRows = [];
    let dokumenDeleteId = 0;

    function dokumenIsAdmin() {
      return session && session.role === "Admin";
    }

    function dokumenSizeLabel(bytes) {
      const size = Number(bytes) || 0;
      if (size < 1024) return size + " B";
      if (size < 1024 * 1024) return (size / 1024).toFixed(size < 10 * 1024 ? 1 : 0) + " KB";
      return (size / (1024 * 1024)).toFixed(1) + " MB";
    }

    function dokumenDateLabel(value) {
      const date = value ? new Date(value) : null;
      if (!date || Number.isNaN(date.getTime())) return "—";
      return date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) +
        " · " + date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    }

    function dokumenKind(ext) {
      if (ext === "pdf") return { icon: "fa-file-pdf", tone: "text-red-600", label: "PDF" };
      if (ext === "doc" || ext === "docx") return { icon: "fa-file-word", tone: "text-blue-700", label: "Word" };
      if (ext === "xls" || ext === "xlsx") return { icon: "fa-file-excel", tone: "text-emerald-700", label: "Excel" };
      if (ext === "ppt" || ext === "pptx") return { icon: "fa-file-powerpoint", tone: "text-orange-600", label: "PowerPoint" };
      if (ext === "png" || ext === "jpg" || ext === "jpeg") return { icon: "fa-file-image", tone: "text-slate-600", label: "Gambar" };
      return { icon: "fa-file-lines", tone: "text-slate-500", label: (ext || "Berkas").toUpperCase() };
    }

    function filteredDokumen() {
      const query = (document.getElementById("dokumenSearch").value || "").trim().toLowerCase();
      return dokumenRows.filter((row) => {
        if (!query) return true;
        return `${row.title} ${row.originalName} ${row.ext} ${row.uploadedBy}`.toLowerCase().indexOf(query) >= 0;
      });
    }

    function closeDokumenModal() {
      document.getElementById("dokumenModal").classList.add("hidden-section");
      dokumenDeleteId = 0;
    }

    function showDokumenError(id, message) {
      const node = document.getElementById(id);
      if (!node) return;
      if (!message) {
        node.classList.add("hidden-section");
        node.textContent = "";
        return;
      }
      node.textContent = message;
      node.classList.remove("hidden-section");
    }

    function openDokumenUpload() {
      dokumenDeleteId = 0;
      document.getElementById("dokumenModalTitle").textContent = "Unggah dokumen";
      document.getElementById("dokumenDeleteHint").classList.add("hidden-section");
      document.getElementById("dokumenUploadFields").classList.remove("hidden-section");
      document.getElementById("dokumenSaveBtn").classList.remove("hidden-section");
      document.getElementById("dokumenDeleteBtn").classList.add("hidden-section");
      document.getElementById("dokumenTitle").value = "";
      document.getElementById("dokumenFile").value = "";
      const name = document.getElementById("dokumenFileName");
      name.textContent = "";
      name.classList.add("hidden");
      showDokumenError("dokumenFormError", "");
      document.getElementById("dokumenModal").classList.remove("hidden-section");
    }

    function openDokumenDelete(id) {
      const row = dokumenRows.find((item) => item.id === id);
      if (!row) return;
      dokumenDeleteId = id;
      document.getElementById("dokumenModalTitle").textContent = "Hapus dokumen";
      document.getElementById("dokumenDeleteHint").classList.remove("hidden-section");
      document.getElementById("dokumenDeleteHint").textContent = "Hapus “" + row.title + "”? Berkas ini tidak bisa diunduh lagi.";
      document.getElementById("dokumenUploadFields").classList.add("hidden-section");
      document.getElementById("dokumenSaveBtn").classList.add("hidden-section");
      document.getElementById("dokumenDeleteBtn").classList.remove("hidden-section");
      showDokumenError("dokumenFormError", "");
      document.getElementById("dokumenModal").classList.remove("hidden-section");
    }

    function renderDokumen() {
      const admin = dokumenIsAdmin();
      const rows = filteredDokumen();
      const tbody = document.getElementById("dokumenBody");
      document.getElementById("dokumenCount").textContent = rows.length + " dokumen" + (rows.length !== dokumenRows.length ? " · " + dokumenRows.length + " total" : "");
      if (!rows.length) {
        tbody.innerHTML = `<tr><td colspan="6" class="px-4 py-10 text-center text-sm text-slate-500">${dokumenRows.length ? "Tidak ada dokumen yang cocok." : (admin ? "Belum ada dokumen. Unggah undang-undang atau peraturan agar bisa dibuka petugas." : "Belum ada dokumen yang diunggah.")}</td></tr>`;
        return;
      }
      tbody.innerHTML = rows.map((row) => {
        const kind = dokumenKind(row.ext);
        const subtitle = row.originalName && row.originalName !== row.title
          ? `<p class="text-xs text-slate-500">${esc(row.originalName)}</p>`
          : "";
        const preview = row.preview
          ? `<button type="button" data-doc-action="view" data-doc-id="${row.id}" class="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-brand-blue" aria-label="Lihat ${esc(row.title)}"><i class="fa-solid fa-eye"></i></button>`
          : "";
        const trash = admin
          ? `<button type="button" data-doc-action="delete" data-doc-id="${row.id}" class="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Hapus ${esc(row.title)}"><i class="fa-solid fa-trash"></i></button>`
          : "";
        return `<tr class="border-b border-slate-100 hover:bg-slate-50">
          <td class="px-4 py-3">
            <div class="flex items-start gap-3">
              <span class="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 ${kind.tone}"><i class="fa-solid ${kind.icon}"></i></span>
              <div class="min-w-0">
                <p class="font-medium text-slate-900">${esc(row.title)}</p>
                ${subtitle}
              </div>
            </div>
          </td>
          <td class="px-4 py-3 text-slate-600">${esc(kind.label)}</td>
          <td class="px-4 py-3 text-slate-600">${esc(dokumenSizeLabel(row.size))}</td>
          <td class="px-4 py-3 text-slate-600">${esc(dokumenDateLabel(row.uploadedAt))}</td>
          <td class="px-4 py-3 text-slate-600">${esc(row.uploadedBy || "—")}</td>
          <td class="px-4 py-3">
            <div class="flex items-center gap-1">
              ${preview}
              <button type="button" data-doc-action="download" data-doc-id="${row.id}" class="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-brand-blue" aria-label="Unduh ${esc(row.title)}"><i class="fa-solid fa-download"></i></button>
              ${trash}
            </div>
          </td>
        </tr>`;
      }).join("");
    }

    async function loadDokumen() {
      showDokumenError("dokumenNote", "");
      try {
        const response = await fetch("/api/documents");
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          dokumenRows = [];
          showDokumenError("dokumenNote", data.error || "Daftar dokumen belum bisa dibuka.");
        } else {
          dokumenRows = Array.isArray(data) ? data : [];
        }
      } catch (error) {
        dokumenRows = [];
        showDokumenError("dokumenNote", "Daftar dokumen belum bisa dibuka.");
      }
      renderDokumen();
    }

    async function paintDokumen() {
      const admin = dokumenIsAdmin();
      const uploadBtn = document.getElementById("dokumenUploadBtn");
      if (uploadBtn) uploadBtn.classList.toggle("hidden", !admin);
      const lead = document.getElementById("dokumenLead");
      if (lead) {
        lead.textContent = admin
          ? "Unggah undang-undang, peraturan, dan dokumen kerja. Petugas yang punya akses menu ini bisa membuka dan mengunduh berkas."
          : "Undang-undang, peraturan, dan dokumen kerja yang diunggah admin.";
      }
      await loadDokumen();
    }

    async function openDokumenFile(id, download) {
      const row = dokumenRows.find((item) => item.id === id);
      showDokumenError("dokumenNote", "");
      try {
        const response = await fetch("/api/documents/" + id + "/file" + (download ? "?download=1" : ""));
        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          showDokumenError("dokumenNote", data.error || "Berkas belum bisa dibuka.");
          return;
        }
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        if (download) {
          const link = document.createElement("a");
          link.href = url;
          link.download = (row && (row.originalName || row.title)) || "dokumen";
          document.body.appendChild(link);
          link.click();
          link.remove();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          return;
        }
        window.open(url, "_blank", "noopener");
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      } catch (error) {
        showDokumenError("dokumenNote", "Berkas belum bisa dibuka.");
      }
    }

    function setDokumenFileLabel() {
      const input = document.getElementById("dokumenFile");
      const name = document.getElementById("dokumenFileName");
      const file = input && input.files && input.files[0];
      if (!file) {
        name.textContent = "";
        name.classList.add("hidden");
        return;
      }
      name.textContent = file.name + " · " + dokumenSizeLabel(file.size);
      name.classList.remove("hidden");
    }

    document.getElementById("dokumenUploadBtn").addEventListener("click", () => openDokumenUpload());
    document.getElementById("dokumenSearch").addEventListener("input", () => renderDokumen());
    document.querySelectorAll("[data-close-dokumen]").forEach((node) => {
      node.addEventListener("click", () => closeDokumenModal());
    });
    document.getElementById("dokumenFile").addEventListener("change", () => setDokumenFileLabel());
    document.getElementById("dokumenDrop").addEventListener("dragover", (event) => {
      event.preventDefault();
    });
    document.getElementById("dokumenDrop").addEventListener("drop", (event) => {
      event.preventDefault();
      const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
      if (!file) return;
      const input = document.getElementById("dokumenFile");
      const transfer = new DataTransfer();
      transfer.items.add(file);
      input.files = transfer.files;
      setDokumenFileLabel();
    });
    document.getElementById("dokumenBody").addEventListener("click", (event) => {
      const button = event.target.closest("[data-doc-action]");
      if (!button) return;
      const id = Number(button.dataset.docId);
      if (button.dataset.docAction === "view") openDokumenFile(id, false);
      if (button.dataset.docAction === "download") openDokumenFile(id, true);
      if (button.dataset.docAction === "delete") openDokumenDelete(id);
    });
    document.getElementById("dokumenForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!dokumenIsAdmin()) return;
      const input = document.getElementById("dokumenFile");
      const file = input && input.files && input.files[0];
      if (!file) {
        showDokumenError("dokumenFormError", "Pilih berkas yang akan diunggah.");
        return;
      }
      if (file.size > 20 * 1024 * 1024) {
        showDokumenError("dokumenFormError", "Berkas paling besar 20 MB.");
        return;
      }
      const body = new FormData();
      const title = document.getElementById("dokumenTitle").value.trim();
      if (title) body.append("title", title);
      body.append("file", file);
      showDokumenError("dokumenFormError", "");
      try {
        const response = await fetch("/api/documents", { method: "POST", body });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          showDokumenError("dokumenFormError", data.error || "Dokumen belum tersimpan.");
          return;
        }
        closeDokumenModal();
        await loadDokumen();
      } catch (error) {
        showDokumenError("dokumenFormError", "Dokumen belum tersimpan.");
      }
    });
    document.getElementById("dokumenDeleteBtn").addEventListener("click", async () => {
      if (!dokumenIsAdmin() || !dokumenDeleteId) return;
      showDokumenError("dokumenFormError", "");
      try {
        const response = await fetch("/api/documents/" + dokumenDeleteId, { method: "DELETE" });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          showDokumenError("dokumenFormError", data.error || "Dokumen belum terhapus.");
          return;
        }
        closeDokumenModal();
        await loadDokumen();
      } catch (error) {
        showDokumenError("dokumenFormError", "Dokumen belum terhapus.");
      }
    });
