let laporanInitBound = false;

function escapeHtmlL(value) {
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

function laporanRupiah(value) {
  if (typeof window.formatRupiah === "function") return window.formatRupiah(value);
  const num = Number(value) || 0;
  return "Rp " + num.toLocaleString("id-ID");
}

function laporanTanggal(value) {
  if (typeof window.formatTanggal === "function") return window.formatTanggal(value);
  return value || "-";
}

function laporanTanggalPanjang(value) {
  if (typeof window.formatTanggalPanjang === "function") return window.formatTanggalPanjang(value);
  return value || "-";
}

function getLaporanFilterValues() {
  const kecamatan = document.getElementById("filterLapKecamatan");
  const batch = document.getElementById("filterLapBatch");
  const startDate = document.getElementById("filterLapStartDate");
  const endDate = document.getElementById("filterLapEndDate");

  return {
    kecamatan: kecamatan ? kecamatan.value || "Semua" : "Semua",
    batch: batch ? batch.value || "Semua" : "Semua",
    startDate: startDate ? startDate.value : "",
    endDate: endDate ? endDate.value : ""
  };
}

function filterLaporanData(sourceData, filter) {
  return sourceData.filter((item) => {
    if (!item) return false;

    if (filter.kecamatan !== "Semua" && item.kecamatan !== filter.kecamatan) {
      return false;
    }

    if (filter.batch !== "Semua" && item.batch !== filter.batch) {
      return false;
    }

    const tanggalItem = item.tanggal || "";
    if (filter.startDate && tanggalItem < filter.startDate) {
      return false;
    }
    if (filter.endDate && tanggalItem > filter.endDate) {
      return false;
    }

    return true;
  });
}

function buildPeriodeText(filter) {
  if (filter.startDate && filter.endDate) {
    return `${laporanTanggal(filter.startDate)} s.d ${laporanTanggal(filter.endDate)}`;
  }
  if (filter.startDate) {
    return `Sejak ${laporanTanggal(filter.startDate)}`;
  }
  if (filter.endDate) {
    return `Hingga ${laporanTanggal(filter.endDate)}`;
  }
  return "Seluruh Periode";
}

function updateReportMetadata(periodeText, tahun) {
  const periodeEl = document.getElementById("laporanPeriodeText");
  if (periodeEl) {
    periodeEl.textContent = `Periode: ${periodeText}`;
  }

  const tahunEl = document.getElementById("laporanTahunText");
  if (tahunEl) {
    tahunEl.textContent = `Tahun Anggaran: ${tahun}`;
  }

  const printPeriode = document.getElementById("printPeriode");
  if (printPeriode) {
    printPeriode.textContent = `Periode: ${periodeText} \u2014 Tahun Anggaran: ${tahun}`;
  }
}

function updateLaporanSummary(ringkasan) {
  const totalDesaEl = document.getElementById("laporanTotalDesa");
  const totalTrxEl = document.getElementById("laporanTotalTransaksi");
  const totalNominalEl = document.getElementById("laporanTotalNominal");

  if (totalDesaEl) totalDesaEl.textContent = String(ringkasan.totalDesa);
  if (totalTrxEl) totalTrxEl.textContent = String(ringkasan.totalTransaksi);
  if (totalNominalEl) totalNominalEl.textContent = laporanRupiah(ringkasan.totalNominal);
}

function renderLaporanTable(data) {
  const tbody = document.getElementById("laporanTableBody");
  if (!tbody) return;

  if (!data || data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="table-empty">Data tidak ditemukan.</td></tr>`;
    return;
  }

  tbody.innerHTML = data.map((item, index) => `
    <tr>
      <td class="cell-center">${index + 1}</td>
      <td class="cell-desa">${escapeHtmlL(item.namaDesa)}</td>
      <td>${escapeHtmlL(item.kecamatan)}</td>
      <td class="cell-nominal">${laporanRupiah(item.nominal)}</td>
      <td class="cell-center">${laporanTanggal(item.tanggal)}</td>
      <td class="cell-center">${escapeHtmlL(item.batch)}</td>
      <td class="cell-mono">${escapeHtmlL(item.nomorPenyaluran)}</td>
    </tr>
  `).join("");
}

function updateLaporanPreview() {
  const filter = getLaporanFilterValues();

  const source = window.appState && Array.isArray(window.appState.dataPenyaluran)
    ? window.appState.dataPenyaluran
    : [];

  const cloned = typeof window.deepClone === "function"
    ? window.deepClone(source)
    : JSON.parse(JSON.stringify(source));

  const filtered = filterLaporanData(cloned, filter);

  filtered.sort((a, b) => {
    const tA = new Date(a && a.tanggal ? a.tanggal : 0).getTime() || 0;
    const tB = new Date(b && b.tanggal ? b.tanggal : 0).getTime() || 0;
    return tB - tA;
  });

  const desaSet = new Set();
  let totalNominal = 0;
  filtered.forEach((item) => {
    if (item.namaDesa) desaSet.add(item.namaDesa);
    const n = Number(item.nominal);
    if (!isNaN(n)) totalNominal += n;
  });

  const ringkasan = {
    totalDesa: desaSet.size,
    totalTransaksi: filtered.length,
    totalNominal
  };

  const tahun = filter.startDate
    ? filter.startDate.slice(0, 4)
    : (filter.endDate ? filter.endDate.slice(0, 4) : String(new Date().getFullYear()));

  const periodeText = buildPeriodeText(filter);

  updateReportMetadata(periodeText, tahun);
  updateLaporanSummary(ringkasan);
  renderLaporanTable(filtered);

  window.filteredLaporanData = filtered;
  window.filteredLaporanRingkasan = ringkasan;
  window.filteredLaporanInfo = {
    periode: periodeText,
    tahunAnggaran: tahun,
    kecamatan: filter.kecamatan,
    batch: filter.batch,
    startDate: filter.startDate,
    endDate: filter.endDate
  };
}

function handleCetakLaporan() {
  window.print();
}

function handlePdfLaporan() {
  const data = Array.isArray(window.filteredLaporanData) ? window.filteredLaporanData : [];
  if (data.length === 0) {
    const container = document.getElementById("toastContainer");
    if (container) {
      const toast = document.createElement("div");
      toast.className = "toast toast-warning";
      toast.textContent = "Tidak ada data untuk diekspor.";
      container.appendChild(toast);
      setTimeout(() => toast.parentNode && toast.parentNode.removeChild(toast), 3000);
    }
    return;
  }

  if (window.pdfService && typeof window.pdfService.generateLaporanPDF === "function") {
    window.pdfService.generateLaporanPDF(
      data,
      window.filteredLaporanRingkasan || { totalDesa: 0, totalTransaksi: 0, totalNominal: 0 },
      window.filteredLaporanInfo || { periode: "-", tahunAnggaran: "-" }
    );
  }
}

function handleCsvLaporan() {
  const data = Array.isArray(window.filteredLaporanData) ? window.filteredLaporanData : [];
  if (data.length === 0) return;

  if (window.exportService && typeof window.exportService.exportToCSV === "function") {
    const info = window.filteredLaporanInfo || {};
    const tahun = info.tahunAnggaran || new Date().getFullYear();
    window.exportService.exportToCSV(data, `Laporan_Penyaluran_${tahun}.csv`);
  }
}

function populateLaporanFilterOptions() {
  const kecamatanSelect = document.getElementById("filterLapKecamatan");
  if (kecamatanSelect && kecamatanSelect.options.length <= 1) {
    const daftar = Array.isArray(window.dataKecamatan) ? window.dataKecamatan : [];
    const opts = ['<option value="Semua">Semua Kecamatan</option>'];
    daftar.forEach((k) => {
      opts.push(`<option value="${escapeHtmlL(k)}">${escapeHtmlL(k)}</option>`);
    });
    kecamatanSelect.innerHTML = opts.join("");
  }
}

function bindLaporanEvents() {
  const ids = [
    "filterLapKecamatan",
    "filterLapBatch",
    "filterLapStartDate",
    "filterLapEndDate"
  ];

  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (el && !el.dataset.laporanBound) {
      el.addEventListener("change", updateLaporanPreview);
      el.dataset.laporanBound = "true";
    }
  });

  const btnPrint = document.getElementById("btnPrintLaporan");
  if (btnPrint && !btnPrint.dataset.laporanBound) {
    btnPrint.addEventListener("click", handleCetakLaporan);
    btnPrint.dataset.laporanBound = "true";
  }

  const btnPdf = document.getElementById("btnPdfLaporan");
  if (btnPdf && !btnPdf.dataset.laporanBound) {
    btnPdf.addEventListener("click", handlePdfLaporan);
    btnPdf.dataset.laporanBound = "true";
  }

  const btnCsv = document.getElementById("btnCsvLaporan");
  if (btnCsv && !btnCsv.dataset.laporanBound) {
    btnCsv.addEventListener("click", handleCsvLaporan);
    btnCsv.dataset.laporanBound = "true";
  }
}

function renderLaporan() {
  const container = document.getElementById("laporanContent");
  if (!container) return;

  if (!laporanInitBound || !container.innerHTML.trim()) {
    container.innerHTML = `
      <div class="page-header mb-6 no-print">
        <div>
          <h2>Laporan Penyaluran</h2>
          <p>Susun, tinjau, dan cetak laporan realisasi penyaluran Dana Desa.</p>
        </div>
      </div>

      <div class="filter-bar mb-4 no-print">
        <div class="filter-item">
          <select id="filterLapKecamatan" class="form-select">
            <option value="Semua">Semua Kecamatan</option>
          </select>
        </div>
        <div class="filter-item">
          <select id="filterLapBatch" class="form-select">
            <option value="Semua">Semua Batch</option>
            <option value="I">Batch I</option>
            <option value="II">Batch II</option>
            <option value="III">Batch III</option>
            <option value="IV">Batch IV</option>
          </select>
        </div>
        <div class="filter-item">
          <input type="date" id="filterLapStartDate" class="form-input" aria-label="Tanggal mulai">
        </div>
        <div class="filter-item">
          <input type="date" id="filterLapEndDate" class="form-input" aria-label="Tanggal akhir">
        </div>
        <div class="filter-actions">
          <button type="button" id="btnPrintLaporan" class="btn btn-outline">Cetak</button>
          <button type="button" id="btnPdfLaporan" class="btn btn-primary">Ekspor PDF</button>
          <button type="button" id="btnCsvLaporan" class="btn btn-secondary">Ekspor CSV</button>
        </div>
      </div>

      <div class="report-paper card">
        <div class="print-header print-only">
          <h1>LAPORAN REALISASI PENYALURAN DANA DESA</h1>
          <p>Kabupaten Deli Serdang</p>
          <p id="printPeriode">Periode: -</p>
        </div>

        <div class="report-header no-print">
          <h2>LAPORAN REALISASI PENYALURAN DANA DESA</h2>
          <p class="report-subtitle">Kabupaten Deli Serdang</p>
          <p id="laporanPeriodeText" class="report-periode">Periode: -</p>
          <p id="laporanTahunText" class="report-periode">Tahun Anggaran: -</p>
        </div>

        <div class="grid grid-stats mt-4 mb-4 report-summary">
          <div class="stat-card stat-card--primary">
            <div class="stat-label">Total Desa</div>
            <div class="stat-value display" id="laporanTotalDesa">0</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Total Transaksi</div>
            <div class="stat-value display" id="laporanTotalTransaksi">0</div>
          </div>
          <div class="stat-card stat-card--accent">
            <div class="stat-label">Total Nominal</div>
            <div class="stat-value" id="laporanTotalNominal">Rp 0</div>
          </div>
        </div>

        <div class="table-wrapper mt-4">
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
                </tr>
              </thead>
              <tbody id="laporanTableBody"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    populateLaporanFilterOptions();
    bindLaporanEvents();
    laporanInitBound = true;
  } else {
    bindLaporanEvents();
  }

  updateLaporanPreview();
}

if (typeof window !== "undefined") {
  window.renderLaporan = renderLaporan;
}