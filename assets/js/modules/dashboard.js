function escapeHtml(value) {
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

function dashboardRupiah(value) {
  if (typeof window.formatRupiah === "function") {
    return window.formatRupiah(value);
  }
  const num = Number(value) || 0;
  return "Rp " + num.toLocaleString("id-ID");
}

function dashboardTanggal(value) {
  if (typeof window.formatTanggal === "function") {
    return window.formatTanggal(value);
  }
  return value || "-";
}

function calculateDashboardStats() {
  const dataPenyaluran = window.appState && Array.isArray(window.appState.dataPenyaluran)
    ? window.appState.dataPenyaluran
    : [];
  const dataDokumen = window.appState && Array.isArray(window.appState.dataDokumen)
    ? window.appState.dataDokumen
    : [];

  const desaSet = new Set();
  let totalNominal = 0;

  dataPenyaluran.forEach((item) => {
    if (!item) return;
    if (item.namaDesa) desaSet.add(item.namaDesa);
    const n = Number(item.nominal);
    if (!isNaN(n)) totalNominal += n;
  });

  const batchKeys = ["I", "II", "III", "IV"];
  const ringkasanBatch = {};
  const batchTransaksi = {};

  batchKeys.forEach((b) => {
    ringkasanBatch[b] = 0;
    batchTransaksi[b] = 0;
  });

  dataPenyaluran.forEach((item) => {
    if (!item) return;
    const batch = item.batch;
    if (!batchKeys.includes(batch)) return;
    const n = Number(item.nominal);
    if (!isNaN(n)) ringkasanBatch[batch] += n;
    batchTransaksi[batch] += 1;
  });

  const totalDokumen = dataDokumen.filter((doc) => doc && doc.status === "Tersedia").length;

  return {
    totalDesa: desaSet.size,
    totalTransaksi: dataPenyaluran.length,
    totalNominal,
    totalDokumen,
    totalDokumenAll: dataDokumen.length,
    ringkasanBatch,
    batchTransaksi,
    batchKeys
  };
}

function renderRecentTransactions() {
  const data = window.appState && Array.isArray(window.appState.dataPenyaluran)
    ? window.appState.dataPenyaluran
    : [];

  if (data.length === 0) {
    return `<tr><td colspan="4" class="table-empty">Belum ada transaksi penyaluran.</td></tr>`;
  }

  const sorted = data.slice().sort((a, b) => {
    const timeA = new Date(a && a.tanggal ? a.tanggal : 0).getTime() || 0;
    const timeB = new Date(b && b.tanggal ? b.tanggal : 0).getTime() || 0;
    return timeB - timeA;
  });

  const top = sorted.slice(0, 5);

  return top.map((item) => {
    const namaDesa = escapeHtml(item.namaDesa || "-");
    const kecamatan = escapeHtml(item.kecamatan || "-");
    const nominal = dashboardRupiah(item.nominal);
    const tanggal = dashboardTanggal(item.tanggal);
    return `
      <tr>
        <td class="cell-desa">${namaDesa}</td>
        <td>${kecamatan}</td>
        <td class="cell-nominal">${nominal}</td>
        <td class="cell-center">${tanggal}</td>
      </tr>
    `;
  }).join("");
}

function destroyDashboardChart(canvasId) {
  if (typeof Chart === "undefined") return;
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const existing = Chart.getChart(canvas);
  if (existing) existing.destroy();
}

function renderDashboardCharts(stats) {
  if (!stats) return;

  destroyDashboardChart("chartBatch");
  destroyDashboardChart("chartDokumen");

  const labels = stats.batchKeys.map((b) => `Batch ${b}`);
  const datasetTotal = stats.batchKeys.map((b) => stats.ringkasanBatch[b]);
  const datasetRataRata = stats.batchKeys.map((b) => {
    const count = stats.batchTransaksi[b];
    if (!count) return 0;
    return Math.round(stats.ringkasanBatch[b] / count);
  });

  if (window.chartService && typeof window.chartService.renderComparisonChart === "function") {
    window.chartService.renderComparisonChart(
      "chartBatch",
      labels,
      datasetTotal,
      datasetRataRata,
      "Total Nominal",
      "Rata-rata per Transaksi"
    );
  }

  const dokumenTersedia = stats.totalDokumen;
  const dokumenBelum = Math.max(0, stats.totalDokumenAll - dokumenTersedia);
  const doughnutLabels = ["Dokumen Tersedia", "Belum Tersedia"];
  const doughnutData = [dokumenTersedia, dokumenBelum];

  if (window.chartService && typeof window.chartService.renderDoughnutChart === "function") {
    window.chartService.renderDoughnutChart(
      "chartDokumen",
      doughnutLabels,
      doughnutData,
      ""
    );
  }
}

function renderDashboard() {
  const container = document.getElementById("dashboardContent");
  if (!container) return;

  const stats = calculateDashboardStats();
  const recentRows = renderRecentTransactions();

  const nominalDisplayClass = "stat-value";
  const countDisplayClass = "stat-value display";

  container.innerHTML = `
    <div class="page-header mb-6">
      <div>
        <h2>Dashboard</h2>
        <p>Ringkasan realisasi penyaluran Dana Desa Kabupaten Deli Serdang.</p>
      </div>
    </div>

    <div class="grid grid-stats mb-6">
      <div class="stat-card">
        <div class="stat-label">Total Desa</div>
        <div class="${countDisplayClass}">${stats.totalDesa}</div>
        <div class="stat-sub">Desa penerima penyaluran</div>
      </div>
      <div class="stat-card stat-card--primary">
        <div class="stat-label">Total Transaksi</div>
        <div class="${countDisplayClass}">${stats.totalTransaksi}</div>
        <div class="stat-sub">Penyaluran tercatat</div>
      </div>
      <div class="stat-card stat-card--accent">
        <div class="stat-label">Total Nominal</div>
        <div class="${nominalDisplayClass}">${dashboardRupiah(stats.totalNominal)}</div>
        <div class="stat-sub">Realisasi dana tersalurkan</div>
      </div>
      <div class="stat-card stat-card--success">
        <div class="stat-label">Dokumen Tersedia</div>
        <div class="${countDisplayClass}">${stats.totalDokumen}</div>
        <div class="stat-sub">Dari ${stats.totalDokumenAll} dokumen</div>
      </div>
    </div>

    <div class="grid grid-2 mb-6">
      <div class="chart-container">
        <h3>Rekap Penyaluran per Batch</h3>
        <div class="chart-canvas-wrap">
          <canvas id="chartBatch"></canvas>
        </div>
      </div>
      <div class="chart-container">
        <h3>Status Arsip Dokumen</h3>
        <div class="chart-canvas-wrap">
          <canvas id="chartDokumen"></canvas>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>Penyaluran Terbaru</h3>
      </div>
      <div class="table-wrapper">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nama Desa</th>
                <th>Kecamatan</th>
                <th class="cell-nominal">Nominal</th>
                <th class="cell-center">Tanggal</th>
              </tr>
            </thead>
            <tbody>
              ${recentRows}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  renderDashboardCharts(stats);
}

if (typeof window !== "undefined") {
  window.renderDashboard = renderDashboard;
}