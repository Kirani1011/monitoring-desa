let penyaluranInitBound = false;
let penyaluranModalBound = false;

function escapeHtmlP(value) {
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

function refreshPenyaluranState() {
  if (typeof window.refreshDataPenyaluran === "function") {
    window.refreshDataPenyaluran();
  }
  if (typeof window.refreshDataState === "function") {
    window.refreshDataState();
  }
}

function showPenyaluranToast(message, type = "success") {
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

function getFilterState() {
  const filters = window.appState && window.appState.filters && window.appState.filters.penyaluran;
  return filters || { search: "", kecamatan: "Semua", batch: "Semua" };
}

function syncFilterStateFromDOM() {
  const search = document.getElementById("searchPenyaluran");
  const kecamatan = document.getElementById("filterKecamatan");
  const batch = document.getElementById("filterBatch");
  if (typeof window.setFilterPenyaluran === "function") {
    window.setFilterPenyaluran({
      search: search ? search.value : "",
      kecamatan: kecamatan ? kecamatan.value : "Semua",
      batch: batch ? batch.value : "Semua"
    });
  }
}

function applyPenyaluranFilters(data) {
  const filter = getFilterState();
  const search = String(filter.search || "").toLowerCase().trim();
  const kecamatan = filter.kecamatan || "Semua";
  const batch = filter.batch || "Semua";

  return data.filter((item) => {
    if (search) {
      const nama = String(item.namaDesa || "").toLowerCase();
      const nomor = String(item.nomorPenyaluran || "").toLowerCase();
      if (!nama.includes(search) && !nomor.includes(search)) return false;
    }
    if (kecamatan !== "Semua" && item.kecamatan !== kecamatan) return false;
    if (batch !== "Semua" && item.batch !== batch) return false;
    return true;
  });
}

function sortPenyaluranByTanggalDesc(data) {
  return data.slice().sort((a, b) => {
    const tA = new Date(a && a.tanggal ? a.tanggal : 0).getTime() || 0;
    const tB = new Date(b && b.tanggal ? b.tanggal : 0).getTime() || 0;
    return tB - tA;
  });
}

function renderTable() {
  const tbody = document.getElementById("penyaluranTableBody");
  if (!tbody) return;

  const data = window.appState && Array.isArray(window.appState.dataPenyaluran)
    ? window.appState.dataPenyaluran
    : [];
  const filtered = applyPenyaluranFilters(data);
  const sorted = sortPenyaluranByTanggalDesc(filtered);

  if (sorted.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="table-empty">Data tidak ditemukan.</td></tr>`;
    return;
  }

  tbody.innerHTML = sorted.map((item, index) => {
    const nominal = typeof window.formatRupiah === "function"
      ? window.formatRupiah(item.nominal)
      : String(item.nominal);
    const tanggal = typeof window.formatTanggal === "function"
      ? window.formatTanggal(item.tanggal)
      : (item.tanggal || "-");

    return `
      <tr>
        <td class="cell-center">${index + 1}</td>
        <td class="cell-desa">${escapeHtmlP(item.namaDesa)}</td>
        <td>${escapeHtmlP(item.kecamatan)}</td>
        <td class="cell-nominal">${nominal}</td>
        <td class="cell-center">${tanggal}</td>
        <td class="cell-center"><span class="badge badge-batch">${escapeHtmlP(item.batch)}</span></td>
        <td class="cell-mono">${escapeHtmlP(item.nomorPenyaluran)}</td>
        <td class="cell-actions">
          <button type="button" class="btn-icon btn-edit" data-id="${escapeHtmlP(item.id)}" aria-label="Edit data">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          </button>
          <button type="button" class="btn-icon btn-icon-danger btn-delete" data-id="${escapeHtmlP(item.id)}" aria-label="Hapus data">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>
          </button>
        </td>
      </tr>
    `;
  }).join("");
}

function bindFilterEvents() {
  const search = document.getElementById("searchPenyaluran");
  const kecamatan = document.getElementById("filterKecamatan");
  const batch = document.getElementById("filterBatch");

  const filter = getFilterState();
  if (search) search.value = filter.search || "";
  if (kecamatan) kecamatan.value = filter.kecamatan || "Semua";
  if (batch) batch.value = filter.batch || "Semua";

  const applyChange = () => {
    syncFilterStateFromDOM();
    renderTable();
  };

  if (search) {
    const handler = typeof window.debounce === "function"
      ? window.debounce(applyChange, 250)
      : applyChange;
    search.addEventListener("input", handler);
  }
  if (kecamatan) {
    kecamatan.addEventListener("change", applyChange);
  }
  if (batch) {
    batch.addEventListener("change", applyChange);
  }
}

function handleTableClick(event) {
  const target = event.target.closest("button");
  if (!target) return;

  const id = target.getAttribute("data-id");
  if (!id) return;

  if (target.classList.contains("btn-edit")) {
    openModal("edit", id);
    return;
  }

  if (target.classList.contains("btn-delete")) {
    const konfirmasi = window.confirm("Hapus data ini?");
    if (!konfirmasi) return;

    if (typeof window.deletePenyaluran === "function") {
      window.deletePenyaluran(id);
    }
    refreshPenyaluranState();
    renderTable();
    showPenyaluranToast("Data penyaluran berhasil dihapus.", "success");
  }
}

function populateKecamatanForFilter() {
  const filterSelect = document.getElementById("filterKecamatan");
  if (!filterSelect) return;
  if (filterSelect.options.length > 1) return;

  const daftar = Array.isArray(window.dataKecamatan) ? window.dataKecamatan : [];
  const opts = ['<option value="Semua">Semua Kecamatan</option>'];
  daftar.forEach((k) => {
    opts.push(`<option value="${escapeHtmlP(k)}">${escapeHtmlP(k)}</option>`);
  });
  filterSelect.innerHTML = opts.join("");
}

function populateKecamatanForForm() {
  const select = document.getElementById("inputKecamatan");
  if (!select) return;

  const current = select.value;
  const daftar = Array.isArray(window.dataKecamatan) ? window.dataKecamatan : [];
  const opts = ['<option value="">Pilih Kecamatan</option>'];
  daftar.forEach((k) => {
    opts.push(`<option value="${escapeHtmlP(k)}">${escapeHtmlP(k)}</option>`);
  });
  select.innerHTML = opts.join("");
  if (current) select.value = current;
}

function setFieldValue(id, value) {
  const el = document.getElementById(id);
  if (el) el.value = value === null || value === undefined ? "" : value;
}

function getFieldValue(id) {
  const el = document.getElementById(id);
  return el ? el.value : "";
}

function clearFormErrors(form) {
  if (!form) return;
  form.querySelectorAll(".form-error").forEach((el) => el.classList.remove("form-error"));
  form.querySelectorAll(".field-error-text").forEach((el) => el.remove());
}

function openModal(mode, id = null) {
  const modal = document.getElementById("modalPenyaluran");
  const title = document.getElementById("modalPenyaluranTitle");
  const form = document.getElementById("formPenyaluran");
  if (!modal || !form) return;

  populateKecamatanForForm();
  clearFormErrors(form);

  if (mode === "edit" && id) {
    const data = (window.appState.dataPenyaluran || []).find(
      (item) => String(item.id) === String(id)
    );
    if (!data) return;

    if (title) title.textContent = "Edit Data Penyaluran";
    form.setAttribute("data-id", data.id);

    setFieldValue("inputNamaDesa", data.namaDesa);
    setFieldValue("inputKecamatan", data.kecamatan);
    setFieldValue("inputNominal", data.nominal);
    setFieldValue("inputTanggal", data.tanggal);
    setFieldValue("inputBatch", data.batch);
    setFieldValue("inputNomorPenyaluran", data.nomorPenyaluran);
    setFieldValue("inputTahunAnggaran", data.tahunAnggaran);
  } else {
    if (title) title.textContent = "Tambah Data Penyaluran";
    form.removeAttribute("data-id");
    form.reset();
    setFieldValue("inputTahunAnggaran", new Date().getFullYear());
    if (typeof window.getCurrentDate === "function") {
      setFieldValue("inputTanggal", window.getCurrentDate());
    }
  }

  modal.classList.remove("hidden");
}

function closeModal() {
  const modal = document.getElementById("modalPenyaluran");
  const form = document.getElementById("formPenyaluran");
  if (modal) modal.classList.add("hidden");
  if (form) {
    form.reset();
    form.removeAttribute("data-id");
    clearFormErrors(form);
  }
}

function showFieldErrors(errors) {
  const mapFieldToInput = {
    namaDesa: "inputNamaDesa",
    kecamatan: "inputKecamatan",
    nominal: "inputNominal",
    tanggal: "inputTanggal",
    batch: "inputBatch",
    nomorPenyaluran: "inputNomorPenyaluran",
    tahunAnggaran: "inputTahunAnggaran"
  };

  let firstInvalid = null;

  Object.keys(errors).forEach((field) => {
    const inputId = mapFieldToInput[field];
    if (!inputId) return;
    const input = document.getElementById(inputId);
    if (!input) return;

    input.classList.add("form-error");

    const msg = document.createElement("div");
    msg.className = "field-error-text form-error";
    msg.textContent = errors[field];
    input.insertAdjacentElement("afterend", msg);

    if (!firstInvalid) firstInvalid = input;
  });

  if (firstInvalid && typeof firstInvalid.focus === "function") {
    firstInvalid.focus();
  }
}

function handleFormSubmit(event) {
  event.preventDefault();

  const form = event.target;
  clearFormErrors(form);

  const formData = {
    namaDesa: String(getFieldValue("inputNamaDesa")).trim(),
    kecamatan: String(getFieldValue("inputKecamatan")).trim(),
    nominal: Number(getFieldValue("inputNominal")),
    tanggal: String(getFieldValue("inputTanggal")).trim(),
    batch: String(getFieldValue("inputBatch")).trim(),
    nomorPenyaluran: String(getFieldValue("inputNomorPenyaluran")).trim(),
    tahunAnggaran: Number(getFieldValue("inputTahunAnggaran"))
  };

  const result = typeof window.validatePenyaluranForm === "function"
    ? window.validatePenyaluranForm(formData)
    : { isValid: true, errors: {} };

  if (!result.isValid) {
    showFieldErrors(result.errors);
    showPenyaluranToast("Periksa kembali data yang diisi.", "danger");
    return;
  }

  const editId = form.getAttribute("data-id");

  if (editId) {
    formData.id = editId;
    if (typeof window.updatePenyaluran === "function") {
      window.updatePenyaluran(editId, formData);
    }
    showPenyaluranToast("Data penyaluran berhasil diperbarui.", "success");
  } else {
    if (typeof window.generateId === "function") {
      formData.id = window.generateId("DSP");
    }
    if (typeof window.addPenyaluran === "function") {
      window.addPenyaluran(formData);
    }
    showPenyaluranToast("Data penyaluran berhasil ditambahkan.", "success");
  }

  refreshPenyaluranState();
  closeModal();
  renderTable();
}

function bindModalOnce() {
  if (penyaluranModalBound) return;

  const modal = document.getElementById("modalPenyaluran");
  const form = document.getElementById("formPenyaluran");
  if (!modal || !form) return;

  form.addEventListener("submit", handleFormSubmit);

  modal.querySelectorAll(".modal-close, .btn-cancel, [data-action='cancel']").forEach((btn) => {
    btn.addEventListener("click", closeModal);
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  penyaluranModalBound = true;
}

function renderPenyaluran() {
  const container = document.getElementById("penyaluranContent");
  if (!container) return;

  if (!penyaluranInitBound || !container.innerHTML.trim()) {
    container.innerHTML = `
      <div class="page-header mb-6">
        <div>
          <h2>Data Penyaluran</h2>
          <p>Daftar realisasi penyaluran Dana Desa per desa.</p>
        </div>
        <button type="button" id="btnAddPenyaluran" class="btn btn-primary">Tambah Data</button>
      </div>

      <div class="filter-bar mb-4">
        <div class="filter-item grow search-wrap">
          <input type="text" id="searchPenyaluran" class="form-input" placeholder="Cari desa atau nomor penyaluran...">
        </div>
        <div class="filter-item">
          <select id="filterKecamatan" class="form-select">
            <option value="Semua">Semua Kecamatan</option>
          </select>
        </div>
        <div class="filter-item">
          <select id="filterBatch" class="form-select">
            <option value="Semua">Semua Batch</option>
            <option value="I">Batch I</option>
            <option value="II">Batch II</option>
            <option value="III">Batch III</option>
            <option value="IV">Batch IV</option>
          </select>
        </div>
      </div>

      <div class="table-wrapper">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th class="cell-center">No</th>
                <th>Nama Desa</th>
                <th>Kecamatan</th>
                <th class="cell-nominal">Nominal</th>
                <th class="cell-center">Tanggal</th>
                <th class="cell-center">Batch</th>
                <th>No. Penyaluran</th>
                <th class="cell-actions">Aksi</th>
              </tr>
            </thead>
            <tbody id="penyaluranTableBody"></tbody>
          </table>
        </div>
      </div>
    `;

    populateKecamatanForFilter();
    bindFilterEvents();

    const btnAdd = document.getElementById("btnAddPenyaluran");
    if (btnAdd) {
      btnAdd.addEventListener("click", () => openModal("add"));
    }

    const tbody = document.getElementById("penyaluranTableBody");
    if (tbody) {
      tbody.addEventListener("click", handleTableClick);
    }

    bindModalOnce();
    penyaluranInitBound = true;
  } else {
    bindFilterEvents();
  }

  renderTable();
}

if (typeof window !== "undefined") {
  window.renderPenyaluran = renderPenyaluran;
}