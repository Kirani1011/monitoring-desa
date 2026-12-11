let arsipInitBound = false;
let arsipModalBound = false;

function escapeHtmlA(value) {
  return String(value === null || value === undefined ? "" : value).replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case '"': return "&quot;";
      case "'": return "&#39;";
      default: return char;
    }
  });
}

function showArsipToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  }, 3200);
}

function refreshArsipState() {
  if (typeof window.refreshDataDokumen === "function") {
    window.refreshDataDokumen();
  }
  if (typeof window.refreshDataState === "function") {
    window.refreshDataState();
  }
}

function renderArsipTable() {
  const tbody = document.getElementById("arsipTableBody");
  if (!tbody) return;

  const data = window.appState && Array.isArray(window.appState.dataDokumen)
    ? window.appState.dataDokumen
    : [];

  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" class="table-empty">Belum ada dokumen yang diarsipkan.</td></tr>`;
    return;
  }

  tbody.innerHTML = data.map((doc, index) => {
    const tanggal = typeof window.formatTanggal === "function"
      ? window.formatTanggal(doc.tanggalUpload)
      : (doc.tanggalUpload || "-");

    const ukuran = doc.ukuranFile && typeof window.formatUkuranFile === "function"
      ? window.formatUkuranFile(doc.ukuranFile)
      : "-";

    const isTersedia = doc.status === "Tersedia";
    const badgeClass = isTersedia ? "badge-success" : "badge-warning";
    const namaFile = doc.namaFile ? escapeHtmlA(doc.namaFile) : "-";

    const previewDisabled = isTersedia ? "" : "disabled";
    const downloadDisabled = isTersedia ? "" : "disabled";

    return `
      <tr>
        <td class="cell-center">${index + 1}</td>
        <td class="cell-desa">${escapeHtmlA(doc.namaDesa)}</td>
        <td>${escapeHtmlA(doc.jenisDokumen)}</td>
        <td class="cell-center">${escapeHtmlA(doc.tahunAnggaran)}</td>
        <td class="cell-center">${escapeHtmlA(doc.tahap)}</td>
        <td class="cell-mono" title="${namaFile}">${namaFile}</td>
        <td class="cell-center">${ukuran}</td>
        <td class="cell-center">${tanggal}</td>
        <td class="cell-actions">
          <span class="badge ${badgeClass}">${escapeHtmlA(doc.status || "-")}</span>
          <button type="button" class="btn-icon btn-preview" data-id="${escapeHtmlA(doc.idDokumen)}" aria-label="Pratinjau dokumen" ${previewDisabled}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
          </button>
          <button type="button" class="btn-icon btn-download" data-id="${escapeHtmlA(doc.idDokumen)}" aria-label="Unduh dokumen" ${downloadDisabled}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          </button>
          <button type="button" class="btn-icon btn-icon-danger btn-delete" data-id="${escapeHtmlA(doc.idDokumen)}" aria-label="Hapus dokumen">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>
          </button>
        </td>
      </tr>
    `;
  }).join("");
}

async function handleTableAction(event) {
  const target = event.target.closest("button");
  if (!target || target.disabled) return;

  const id = target.getAttribute("data-id");
  if (!id) return;

  if (target.classList.contains("btn-preview")) {
    try {
      const ok = await window.previewDokumenFile(id);
      if (!ok) showArsipToast("Dokumen tidak ditemukan.", "danger");
    } catch (err) {
      console.error(err);
      showArsipToast("Gagal membuka pratinjau dokumen.", "danger");
    }
    return;
  }

  if (target.classList.contains("btn-download")) {
    try {
      const ok = await window.downloadDokumenFile(id);
      if (!ok) showArsipToast("Dokumen tidak ditemukan.", "danger");
      else showArsipToast("Dokumen berhasil diunduh.", "success");
    } catch (err) {
      console.error(err);
      showArsipToast("Gagal mengunduh dokumen.", "danger");
    }
    return;
  }

  if (target.classList.contains("btn-delete")) {
    const konfirmasi = window.confirm("Hapus dokumen ini secara permanen?");
    if (!konfirmasi) return;

    try {
      await window.hapusDokumenFile(id);
      refreshArsipState();
      renderArsipTable();
      showArsipToast("Dokumen berhasil dihapus.", "success");
    } catch (err) {
      console.error(err);
      showArsipToast("Gagal menghapus dokumen.", "danger");
    }
  }
}

function populateArsipFormDropdowns() {
  const desaSelect = document.getElementById("arsipNamaDesa");
  if (desaSelect) {
    const current = desaSelect.value;
    const setNama = new Set();

    const penyaluran = window.appState && Array.isArray(window.appState.dataPenyaluran)
      ? window.appState.dataPenyaluran
      : [];
    penyaluran.forEach((item) => {
      if (item && item.namaDesa) setNama.add(item.namaDesa);
    });

    if (setNama.size === 0 && Array.isArray(window.dataKecamatan)) {
      window.dataKecamatan.forEach(() => {});
    }

    const opts = ['<option value="">Pilih Desa</option>'];
    Array.from(setNama).sort().forEach((nama) => {
      opts.push(`<option value="${escapeHtmlA(nama)}">${escapeHtmlA(nama)}</option>`);
    });
    desaSelect.innerHTML = opts.join("");
    if (current) desaSelect.value = current;
  }

  const tahunInput = document.getElementById("arsipTahun");
  if (tahunInput && !tahunInput.value) {
    tahunInput.value = new Date().getFullYear();
  }
}

function openModalArsip() {
  const modal = document.getElementById("modalArsip");
  const form = document.getElementById("formArsip");
  if (!modal) return;

  if (form) form.reset();
  populateArsipFormDropdowns();
  modal.classList.remove("hidden");
}

function closeModalArsip() {
  const modal = document.getElementById("modalArsip");
  const form = document.getElementById("formArsip");
  if (modal) modal.classList.add("hidden");
  if (form) form.reset();
}

function getArsipFieldValue(id) {
  const el = document.getElementById(id);
  return el ? el.value : "";
}

async function handleUploadSubmit(event) {
  event.preventDefault();

  const fileInput = document.getElementById("arsipFile");
  const file = fileInput && fileInput.files ? fileInput.files[0] : null;

  if (!file) {
    showArsipToast("Pilih file PDF terlebih dahulu.", "danger");
    return;
  }

  const namaDesa = String(getArsipFieldValue("arsipNamaDesa")).trim();
  const jenisDokumen = String(getArsipFieldValue("arsipJenisDokumen")).trim();
  const tahunAnggaran = Number(getArsipFieldValue("arsipTahun"));
  const tahap = String(getArsipFieldValue("arsipTahap")).trim();

  if (!namaDesa || !jenisDokumen || !tahap || !tahunAnggaran) {
    showArsipToast("Lengkapi seluruh data dokumen.", "danger");
    return;
  }

  const kecamatanMatch = (window.appState.dataPenyaluran || []).find(
    (item) => item.namaDesa === namaDesa
  );
  const kecamatan = kecamatanMatch ? kecamatanMatch.kecamatan : "";

  const metadata = {
    namaDesa,
    kecamatan,
    jenisDokumen,
    tahunAnggaran,
    tahap
  };

  const submitBtn = event.target.querySelector("button[type='submit']");
  if (submitBtn) submitBtn.disabled = true;

  try {
    const result = await window.uploadDokumen(file, metadata);
    if (result && result.success) {
      refreshArsipState();
      renderArsipTable();
      closeModalArsip();
      showArsipToast(result.message || "Dokumen berhasil diarsipkan.", "success");
    } else {
      const msg = result && result.message ? result.message : "Gagal mengunggah dokumen.";
      showArsipToast(msg, "danger");
    }
  } catch (err) {
    console.error(err);
    showArsipToast("Terjadi kesalahan saat mengunggah dokumen.", "danger");
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

function bindArsipModalOnce() {
  if (arsipModalBound) return;

  const modal = document.getElementById("modalArsip");
  const form = document.getElementById("formArsip");
  if (!modal || !form) return;

  form.addEventListener("submit", handleUploadSubmit);

  modal.querySelectorAll(".modal-close, .btn-cancel, [data-action='cancel']").forEach((btn) => {
    btn.addEventListener("click", closeModalArsip);
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModalArsip();
  });

  arsipModalBound = true;
}

function renderArsip() {
  const container = document.getElementById("arsipContent");
  if (!container) return;

  if (!arsipInitBound || !container.innerHTML.trim()) {
    container.innerHTML = `
      <div class="page-header mb-6">
        <div>
          <h2>Arsip Dokumen</h2>
          <p>Kelola dokumen APBDes dan Laporan Realisasi dalam format PDF.</p>
        </div>
        <button type="button" id="btnUploadArsip" class="btn btn-primary">Unggah Dokumen PDF</button>
      </div>

      <div class="table-wrapper">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th class="cell-center">No</th>
                <th>Nama Desa</th>
                <th>Jenis Dokumen</th>
                <th class="cell-center">Tahun</th>
                <th class="cell-center">Tahap</th>
                <th>Nama File</th>
                <th class="cell-center">Ukuran</th>
                <th class="cell-center">Tanggal Upload</th>
                <th class="cell-actions">Aksi</th>
              </tr>
            </thead>
            <tbody id="arsipTableBody"></tbody>
          </table>
        </div>
      </div>
    `;

    const btnUpload = document.getElementById("btnUploadArsip");
    if (btnUpload) {
      btnUpload.addEventListener("click", openModalArsip);
    }

    const tbody = document.getElementById("arsipTableBody");
    if (tbody) {
      tbody.addEventListener("click", handleTableAction);
    }

    bindArsipModalOnce();
    arsipInitBound = true;
  }

  renderArsipTable();
}

if (typeof window !== "undefined") {
  window.renderArsip = renderArsip;
}