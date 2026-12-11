function isRequired(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return true;
}

function isPositiveNumber(value) {
  if (value === null || value === undefined || value === "") return false;
  const num = Number(value);
  if (isNaN(num)) return false;
  return num > 0;
}

function isValidDate(dateString) {
  if (typeof dateString !== "string") return false;
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;
  const [tahun, bulan, hari] = dateString.split("-").map(Number);
  const date = new Date(tahun, bulan - 1, hari);
  return (
    date.getFullYear() === tahun &&
    date.getMonth() === bulan - 1 &&
    date.getDate() === hari
  );
}

function isValidYear(year) {
  if (year === null || year === undefined) return false;
  const str = String(year).trim();
  if (!/^\d{4}$/.test(str)) return false;
  const num = Number(str);
  return num >= 1900 && num <= 2100;
}

function isValidNomorPenyaluran(nomor) {
  if (typeof nomor !== "string") return false;
  return nomor.trim().length > 0;
}

function validatePenyaluranForm(dataObj) {
  const errors = {};
  const data = dataObj || {};

  if (!isRequired(data.namaDesa)) {
    errors.namaDesa = "Nama desa wajib diisi";
  }

  if (!isRequired(data.kecamatan)) {
    errors.kecamatan = "Kecamatan wajib diisi";
  }

  if (!isRequired(data.nominal)) {
    errors.nominal = "Nominal penyaluran wajib diisi";
  } else if (!isPositiveNumber(data.nominal)) {
    errors.nominal = "Nominal penyaluran harus berupa angka lebih dari 0";
  }

  if (!isRequired(data.tanggal)) {
    errors.tanggal = "Tanggal penyaluran wajib diisi";
  } else if (!isValidDate(data.tanggal)) {
    errors.tanggal = "Format tanggal tidak valid (YYYY-MM-DD)";
  }

  if (!isRequired(data.batch)) {
    errors.batch = "Batch wajib diisi";
  } else if (!["I", "II", "III", "IV"].includes(data.batch)) {
    errors.batch = "Batch harus I, II, III, atau IV";
  }

  if (!isRequired(data.nomorPenyaluran)) {
    errors.nomorPenyaluran = "Nomor penyaluran wajib diisi";
  } else if (!isValidNomorPenyaluran(data.nomorPenyaluran)) {
    errors.nomorPenyaluran = "Nomor penyaluran tidak valid";
  }

  if (!isRequired(data.tahunAnggaran)) {
    errors.tahunAnggaran = "Tahun anggaran wajib diisi";
  } else if (!isValidYear(data.tahunAnggaran)) {
    errors.tahunAnggaran = "Tahun anggaran harus 4 digit angka";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

function isValidPDFFile(fileObj) {
  if (!fileObj) return false;
  if (fileObj.type === "application/pdf") return true;
  if (typeof fileObj.name === "string") {
    return fileObj.name.toLowerCase().endsWith(".pdf");
  }
  return false;
}

function isValidFileSize(fileObj, maxSizeMB = 5) {
  if (!fileObj || typeof fileObj.size !== "number") return false;
  const maxBytes = maxSizeMB * 1024 * 1024;
  return fileObj.size <= maxBytes;
}

function validateImportRow(rowObj) {
  if (!rowObj || typeof rowObj !== "object") return false;

  if (!isRequired(rowObj.namaDesa)) return false;
  if (!isRequired(rowObj.kecamatan)) return false;
  if (!isPositiveNumber(rowObj.nominal)) return false;
  if (!isValidDate(rowObj.tanggal)) return false;
  if (!["I", "II", "III", "IV"].includes(rowObj.batch)) return false;
  if (!isValidNomorPenyaluran(rowObj.nomorPenyaluran)) return false;
  if (!isValidYear(rowObj.tahunAnggaran)) return false;

  return true;
}

if (typeof window !== "undefined") {
  window.isRequired = isRequired;
  window.isPositiveNumber = isPositiveNumber;
  window.isValidDate = isValidDate;
  window.isValidYear = isValidYear;
  window.isValidNomorPenyaluran = isValidNomorPenyaluran;
  window.validatePenyaluranForm = validatePenyaluranForm;
  window.isValidPDFFile = isValidPDFFile;
  window.isValidFileSize = isValidFileSize;
  window.validateImportRow = validateImportRow;
}