function getJsPDF() {
  if (typeof window !== "undefined" && window.jspdf && window.jspdf.jsPDF) {
    return window.jspdf.jsPDF;
  }
  if (typeof window !== "undefined" && typeof window.jsPDF === "function") {
    return window.jsPDF;
  }
  return null;
}

function formatRupiahPdf(value) {
  if (typeof window !== "undefined" && typeof window.formatRupiah === "function") {
    return window.formatRupiah(value);
  }
  return "Rp " + new Intl.NumberFormat("id-ID").format(value || 0);
}

function formatTanggalPdf(value) {
  if (typeof window !== "undefined" && typeof window.formatTanggal === "function") {
    return window.formatTanggal(value);
  }
  return value || "-";
}

function drawKopLaporan(pdf, judul, subJudul, periodeText, margin, pageWidth) {
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.setTextColor(15, 23, 42);
  pdf.text(judul, pageWidth / 2, 20, { align: "center" });

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(12);
  pdf.text(subJudul, pageWidth / 2, 27, { align: "center" });

  pdf.setFontSize(10);
  pdf.setTextColor(71, 85, 105);
  pdf.text(periodeText, pageWidth / 2, 33, { align: "center" });

  pdf.setDrawColor(15, 23, 42);
  pdf.setLineWidth(0.6);
  pdf.line(margin, 37, pageWidth - margin, 37);
  pdf.setLineWidth(0.2);
  pdf.line(margin, 38.2, pageWidth - margin, 38.2);
}

function drawRingkasan(pdf, ringkasan, margin, pageWidth) {
  const boxY = 44;
  const boxHeight = 18;
  const gap = 4;
  const boxWidth = (pageWidth - margin * 2 - gap * 2) / 3;
  const items = [
    { label: "Total Desa", value: String(ringkasan.totalDesa || 0) },
    { label: "Total Transaksi", value: String(ringkasan.totalTransaksi || 0) },
    { label: "Total Nominal", value: formatRupiahPdf(ringkasan.totalNominal || 0) }
  ];

  items.forEach((item, index) => {
    const x = margin + index * (boxWidth + gap);
    pdf.setDrawColor(226, 232, 240);
    pdf.setFillColor(248, 250, 252);
    pdf.roundedRect(x, boxY, boxWidth, boxHeight, 2, 2, "FD");

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    pdf.text(item.label.toUpperCase(), x + 4, boxY + 6);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(15, 23, 42);
    pdf.text(item.value, x + 4, boxY + 13);
  });
}

function drawFooterHalaman(pdf, margin, pageWidth, pageHeight, currentPage, totalPages) {
  const footerY = pageHeight - 12;

  pdf.setFont("helvetica", "italic");
  pdf.setFontSize(8);
  pdf.setTextColor(120, 120, 120);
  const disclaimer =
    "Laporan ini dihasilkan secara otomatis oleh sistem prototipe. Seluruh data yang disajikan adalah data simulasi (dummy) dan bukan merupakan data resmi pemerintah.";
  const wrapped = pdf.splitTextToSize(disclaimer, pageWidth - margin * 2 - 30);
  pdf.text(wrapped, margin, footerY);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(80, 80, 80);
  pdf.text(`Halaman ${currentPage} dari ${totalPages}`, pageWidth - margin, footerY, { align: "right" });
}

function generateLaporanPDF(dataPenyaluran, ringkasan, filterInfo) {
  const JsPDF = getJsPDF();
  if (!JsPDF) {
    return { success: false, message: "Library jsPDF tidak tersedia." };
  }

  const pdf = new JsPDF("p", "mm", "a4");
  const margin = 15;
  const pageWidth = 210;
  const pageHeight = 297;

  const dataArr = Array.isArray(dataPenyaluran) ? dataPenyaluran : [];
  const ringkasanObj = ringkasan || { totalDesa: 0, totalTransaksi: 0, totalNominal: 0 };
  const filterObj = filterInfo || { periode: "-", tahunAnggaran: "-" };

  const judul = "LAPORAN REALISASI PENYALURAN DANA DESA";
  const subJudul = "Kabupaten Deli Serdang";
  const periodeText = `Periode: ${filterObj.periode || "-"} Tahun ${filterObj.tahunAnggaran || "-"}`;

  drawKopLaporan(pdf, judul, subJudul, periodeText, margin, pageWidth);
  drawRingkasan(pdf, ringkasanObj, margin, pageWidth);

  const rows = dataArr.map((item, index) => [
    index + 1,
    item.namaDesa || "-",
    item.kecamatan || "-",
    formatRupiahPdf(item.nominal || 0),
    formatTanggalPdf(item.tanggal),
    item.batch || "-",
    item.nomorPenyaluran || "-"
  ]);

  const head = [["No.", "Nama Desa", "Kecamatan", "Nominal (Rp)", "Tanggal", "Batch", "No. Penyaluran"]];

  pdf.autoTable({
    head: head,
    body: rows,
    startY: 68,
    theme: "grid",
    margin: { left: margin, right: margin, bottom: 25 },
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 2,
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
      lineWidth: 0.1,
      valign: "middle"
    },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center",
      fontSize: 9
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 12 },
      1: { halign: "left" },
      2: { halign: "left" },
      3: { halign: "right" },
      4: { halign: "center", cellWidth: 22 },
      5: { halign: "center", cellWidth: 16 },
      6: { halign: "center", cellWidth: 28 }
    },
    didDrawPage: () => {
      const totalPages = pdf.internal.getNumberOfPages();
      const currentPage = pdf.internal.getCurrentPageInfo().pageNumber;
      drawFooterHalaman(pdf, margin, pageWidth, pageHeight, currentPage, totalPages);
    }
  });

  const totalPages = pdf.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);
    if (i > 1) {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      pdf.setTextColor(15, 23, 42);
      pdf.text(judul, pageWidth / 2, 12, { align: "center" });
      pdf.setDrawColor(203, 213, 225);
      pdf.setLineWidth(0.2);
      pdf.line(margin, 14, pageWidth - margin, 14);
    }
  }

  const bulanNama = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  const now = new Date();
  const bulanStr = bulanNama[now.getMonth()];
  const tahunStr = now.getFullYear();
  const filename = `Laporan_Penyaluran_${bulanStr}_${tahunStr}.pdf`;

  pdf.save(filename);
  return { success: true, message: "Laporan berhasil dibuat.", filename };
}

function generateRekapKecamatanPDF(dataRekap, filterInfo) {
  const JsPDF = getJsPDF();
  if (!JsPDF) {
    return { success: false, message: "Library jsPDF tidak tersedia." };
  }

  const pdf = new JsPDF("p", "mm", "a4");
  const margin = 15;
  const pageWidth = 210;
  const pageHeight = 297;

  const dataArr = Array.isArray(dataRekap) ? dataRekap : [];
  const filterObj = filterInfo || { periode: "-", tahunAnggaran: "-" };

  const judul = "REKAPITULASI PENYALURAN DANA DESA PER KECAMATAN";
  const subJudul = "Kabupaten Deli Serdang";
  const periodeText = `Periode: ${filterObj.periode || "-"} Tahun ${filterObj.tahunAnggaran || "-"}`;

  drawKopLaporan(pdf, judul, subJudul, periodeText, margin, pageWidth);

  const totalNominal = dataArr.reduce((sum, item) => sum + (Number(item.totalNominal) || 0), 0);
  const totalDesa = dataArr.reduce((sum, item) => sum + (Number(item.jumlahDesa) || 0), 0);

  drawRingkasan(
    pdf,
    {
      totalDesa,
      totalTransaksi: dataArr.length,
      totalNominal
    },
    margin,
    pageWidth
  );

  const rows = dataArr.map((item, index) => [
    index + 1,
    item.kecamatan || item.namaKecamatan || "-",
    item.jumlahDesa || 0,
    formatRupiahPdf(item.totalNominal || 0)
  ]);

  const head = [["No.", "Kecamatan", "Jumlah Desa", "Total Nominal (Rp)"]];

  pdf.autoTable({
    head: head,
    body: rows,
    startY: 68,
    theme: "grid",
    margin: { left: margin, right: margin, bottom: 25 },
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 2,
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
      lineWidth: 0.1,
      valign: "middle"
    },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center",
      fontSize: 9
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 14 },
      1: { halign: "left" },
      2: { halign: "center", cellWidth: 30 },
      3: { halign: "right", cellWidth: 48 }
    },
    didDrawPage: () => {
      const totalPages = pdf.internal.getNumberOfPages();
      const currentPage = pdf.internal.getCurrentPageInfo().pageNumber;
      drawFooterHalaman(pdf, margin, pageWidth, pageHeight, currentPage, totalPages);
    }
  });

  const bulanNama = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  const now = new Date();
  const bulanStr = bulanNama[now.getMonth()];
  const tahunStr = now.getFullYear();
  const filename = `Rekap_Kecamatan_${bulanStr}_${tahunStr}.pdf`;

  pdf.save(filename);
  return { success: true, message: "Rekap kecamatan berhasil dibuat.", filename };
}

if (typeof window !== "undefined") {
  window.pdfService = {
    generateLaporanPDF: generateLaporanPDF,
    generateRekapKecamatanPDF: generateRekapKecamatanPDF
  };
}