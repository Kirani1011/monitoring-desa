function normalizeHeaderKey(key) {
  return String(key || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

const IMPORT_COLUMN_MAP = {
  namadesa: "namaDesa",
  desa: "namaDesa",
  namadesadesa: "namaDesa",
  kecamatan: "kecamatan",
  namakecamatan: "kecamatan",
  nominal: "nominal",
  nominalrp: "nominal",
  nominalpenyaluran: "nominal",
  jumlahpenyaluran: "nominal",
  tanggal: "tanggal",
  tanggalpenyaluran: "tanggal",
  batch: "batch",
  nomorpenyaluran: "nomorPenyaluran",
  nopenyaluran: "nomorPenyaluran",
  nomor: "nomorPenyaluran",
  tahunanggaran: "tahunAnggaran",
  tahun: "tahunAnggaran"
};

function buildHeaderLookup(sampleRow) {
  const lookup = {};
  if (!sampleRow || typeof sampleRow !== "object") return lookup;
  Object.keys(sampleRow).forEach((key) => {
    const normalized = normalizeHeaderKey(key);
    const field = IMPORT_COLUMN_MAP[normalized];
    if (field) lookup[key] = field;
  });
  return lookup;
}

function parseNominal(value) {
  if (typeof value === "number") {
    return isFinite(value) ? value : NaN;
  }
  if (value === null || value === undefined) return NaN;
  let str = String(value).trim();
  if (str === "") return NaN;

  str = str.replace(/[^0-9.,\-]/g, "");

  const isNegative = str.startsWith("-");
  str = str.replace(/-/g, "");
  if (str === "") return NaN;

  const hasDot = str.includes(".");
  const hasComma = str.includes(",");

  if (hasDot && hasComma) {
    if (str.lastIndexOf(".") > str.lastIndexOf(",")) {
      str = str.replace(/,/g, "");
    } else {
      str = str.replace(/\./g, "").replace(",", ".");
    }
  } else if (hasComma) {
    const parts = str.split(",");
    if (parts.length === 2 && parts[1].length > 0 && parts[1].length <= 2) {
      str = str.replace(",", ".");
    } else {
      str = str.replace(/,/g, "");
    }
  } else if (hasDot) {
    const parts = str.split(".");
    if (!(parts.length === 2 && parts[1].length > 0 && parts[1].length <= 2)) {
      str = str.replace(/\./g, "");
    }
  }

  const num = parseFloat(str);
  if (isNaN(num)) return NaN;
  return isNegative ? -num : num;
}

function parseYear(value) {
  if (typeof value === "number") {
    return isFinite(value) ? value : NaN;
  }
  if (value === null || value === undefined || value === "") return NaN;
  const digits = String(value).replace(/[^\d]/g, "");
  if (digits === "") return NaN;
  const num = parseInt(digits, 10);
  return isNaN(num) ? NaN : num;
}

function excelSerialToDate(serial) {
  const utcDays = Math.floor(serial - 25569);
  const msPerDay = 86400 * 1000;
  const date = new Date(utcDays * msPerDay);
  if (isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function normalizeTanggal(value) {
  if (value === null || value === undefined || value === "") return "";
  if (value instanceof Date && !isNaN(value.getTime())) {
    const tahun = value.getFullYear();
    const bulan = String(value.getMonth() + 1).padStart(2, "0");
    const hari = String(value.getDate()).padStart(2, "0");
    return `${tahun}-${bulan}-${hari}`;
  }
  if (typeof value === "number" && value > 1000) {
    return excelSerialToDate(value);
  }
  const str = String(value).trim();
  if (str === "") return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const match = str.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
  if (match) {
    const hari = match[1].padStart(2, "0");
    const bulan = match[2].padStart(2, "0");
    const tahun = match[3];
    return `${tahun}-${bulan}-${hari}`;
  }
  return str;
}

function mapRawRow(rawRow, headerLookup) {
  const mapped = {
    namaDesa: "",
    kecamatan: "",
    nominal: NaN,
    tanggal: "",
    batch: "",
    nomorPenyaluran: "",
    tahunAnggaran: NaN
  };

  if (!rawRow || typeof rawRow !== "object") return mapped;

  Object.keys(rawRow).forEach((rawKey) => {
    const field = headerLookup[rawKey];
    if (field) mapped[field] = rawRow[rawKey];
  });

  mapped.namaDesa = String(mapped.namaDesa === null || mapped.namaDesa === undefined ? "" : mapped.namaDesa).trim();
  mapped.kecamatan = String(mapped.kecamatan === null || mapped.kecamatan === undefined ? "" : mapped.kecamatan).trim();
  mapped.nominal = parseNominal(mapped.nominal);
  mapped.tanggal = normalizeTanggal(mapped.tanggal);
  mapped.batch = String(mapped.batch === null || mapped.batch === undefined ? "" : mapped.batch).trim().toUpperCase();
  mapped.nomorPenyaluran = String(mapped.nomorPenyaluran === null || mapped.nomorPenyaluran === undefined ? "" : mapped.nomorPenyaluran).trim();
  mapped.tahunAnggaran = parseYear(mapped.tahunAnggaran);

  return mapped;
}

async function readSpreadsheetFile(file) {
  if (!file) {
    throw new Error("File tidak ditemukan.");
  }
  if (typeof window.XLSX === "undefined") {
    throw new Error("Library SheetJS tidak tersedia.");
  }

  const buffer = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve(event.target.result);
    reader.onerror = () => reject(new Error("Gagal membaca file."));
    reader.readAsArrayBuffer(file);
  });

  const workbook = window.XLSX.read(buffer, { type: "array" });
  const sheetName = workbook.SheetNames && workbook.SheetNames[0];
  if (!sheetName) {
    throw new Error("File tidak memiliki sheet data.");
  }

  const sheet = workbook.Sheets[sheetName];
  const json = window.XLSX.utils.sheet_to_json(sheet, {
    raw: false,
    dateNF: "yyyy-mm-dd",
    defval: ""
  });

  return Array.isArray(json) ? json : [];
}

function validateImportData(rawDataArray) {
  const validRows = [];
  const invalidRows = [];

  if (!Array.isArray(rawDataArray) || rawDataArray.length === 0) {
    return { validRows, invalidRows };
  }

  const headerLookup = buildHeaderLookup(rawDataArray[0]);

  rawDataArray.forEach((rawRow, index) => {
    const mapped = mapRawRow(rawRow, headerLookup);
    const result = window.validatePenyaluranForm(mapped);

    if (result.isValid) {
      validRows.push(mapped);
    } else {
      invalidRows.push({
        rowNumber: index + 2,
        data: mapped,
        original: rawRow,
        errors: result.errors
      });
    }
  });

  return { validRows, invalidRows };
}

function processImport(validRows) {
  if (!Array.isArray(validRows) || validRows.length === 0) return 0;

  let berhasil = 0;
  validRows.forEach((row) => {
    const item = Object.assign({}, row, {
      id: window.generateId("DSP")
    });
    window.addPenyaluran(item);
    berhasil += 1;
  });

  return berhasil;
}

function exportToCSV(dataArray, filename) {
  if (typeof window.XLSX === "undefined") return false;

  const arr = Array.isArray(dataArray) ? dataArray : [];
  const worksheet = window.XLSX.utils.json_to_sheet(arr);
  const csv = window.XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename || "export.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 0);

  return true;
}

if (typeof window !== "undefined") {
  window.importService = {
    readSpreadsheetFile: readSpreadsheetFile,
    validateImportData: validateImportData,
    processImport: processImport,
    exportToCSV: exportToCSV
  };
}