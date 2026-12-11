function mapDataForExport(dataArray) {
  if (!Array.isArray(dataArray)) return [];

  return dataArray.map((item) => {
    const nominalValue = item.nominal === null || item.nominal === undefined ? 0 : item.nominal;
    let nominalFormatted;
    if (typeof window.formatRupiah === "function") {
      nominalFormatted = String(window.formatRupiah(nominalValue))
        .replace(/Rp/g, "")
        .replace(/\s/g, "")
        .replace(/\u00A0/g, "");
    } else {
      nominalFormatted = String(nominalValue);
    }

    const tanggalFormatted =
      typeof window.formatTanggal === "function"
        ? window.formatTanggal(item.tanggal)
        : item.tanggal || "-";

    return {
      "Nama Desa": item.namaDesa || "-",
      Kecamatan: item.kecamatan || "-",
      "Nominal Penyaluran": nominalFormatted,
      "Tanggal Penyaluran": tanggalFormatted,
      Batch: item.batch || "-",
      "No. Penyaluran": item.nomorPenyaluran || "-"
    };
  });
}

function triggerDownloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

function exportToCSV(dataArray, filename = "Data_Penyaluran.csv") {
  if (typeof window.XLSX === "undefined") {
    return { success: false, message: "Library SheetJS tidak tersedia." };
  }

  const mappedData = mapDataForExport(dataArray);
  if (mappedData.length === 0) {
    return { success: false, message: "Tidak ada data untuk diekspor." };
  }

  const worksheet = window.XLSX.utils.json_to_sheet(mappedData);
  const csvString = window.XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob(["\uFEFF" + csvString], { type: "text/csv;charset=utf-8;" });

  triggerDownloadBlob(blob, filename);
  return { success: true, message: "File CSV berhasil diunduh.", filename };
}

function exportToExcel(dataArray, filename = "Data_Penyaluran.xlsx") {
  if (typeof window.XLSX === "undefined") {
    return { success: false, message: "Library SheetJS tidak tersedia." };
  }

  const mappedData = mapDataForExport(dataArray);
  if (mappedData.length === 0) {
    return { success: false, message: "Tidak ada data untuk diekspor." };
  }

  const worksheet = window.XLSX.utils.json_to_sheet(mappedData);
  const workbook = window.XLSX.utils.book_new();
  window.XLSX.utils.book_append_sheet(workbook, worksheet, "Data Penyaluran");
  window.XLSX.writeFile(workbook, filename);

  return { success: true, message: "File Excel berhasil diunduh.", filename };
}

function exportTableToPDF(dataArray, filename = "Data_Penyaluran.pdf") {
  if (!window.jspdf || typeof window.jspdf.jsPDF !== "function") {
    return { success: false, message: "Library jsPDF tidak tersedia." };
  }

  const mappedData = mapDataForExport(dataArray);
  if (mappedData.length === 0) {
    return { success: false, message: "Tidak ada data untuk diekspor." };
  }

  const pdf = new window.jspdf.jsPDF("l", "mm", "a4");
  const head = [Object.keys(mappedData[0])];
  const body = mappedData.map((row) => Object.values(row));

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(12);
  pdf.setTextColor(15, 23, 42);
  pdf.text("Data Penyaluran Dana Desa", 14, 14);

  pdf.autoTable({
    head: head,
    body: body,
    startY: 20,
    theme: "grid",
    margin: { left: 14, right: 14, top: 18, bottom: 14 },
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 2,
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
      lineWidth: 0.1
    },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center"
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: {
      0: { halign: "left" },
      1: { halign: "left" },
      2: { halign: "right" },
      3: { halign: "center" },
      4: { halign: "center" },
      5: { halign: "center" }
    }
  });

  pdf.save(filename);
  return { success: true, message: "File PDF berhasil diunduh.", filename };
}

if (typeof window !== "undefined") {
  window.exportService = {
    exportToCSV: exportToCSV,
    exportToExcel: exportToExcel,
    exportTableToPDF: exportTableToPDF
  };
}