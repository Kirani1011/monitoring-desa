async function uploadDokumen(fileObj, metadataDokumen) {
  if (!window.isValidPDFFile(fileObj)) {
    return { success: false, message: "Format harus PDF / Ukuran maksimal 5MB" };
  }
  if (!window.isValidFileSize(fileObj)) {
    return { success: false, message: "Format harus PDF / Ukuran maksimal 5MB" };
  }

  const idDokumen = window.generateId("DOC");

  try {
    await window.dbSaveFile(idDokumen, fileObj);
  } catch (e) {
    return { success: false, message: "Gagal menyimpan file ke penyimpanan lokal." };
  }

  const metadataBaru = Object.assign({}, metadataDokumen, {
    idDokumen,
    namaFile: fileObj.name,
    ukuranFile: fileObj.size,
    tanggalUpload: window.getCurrentDate(),
    status: "Tersedia"
  });

  window.addDokumen(metadataBaru);

  return { success: true, message: "Dokumen berhasil diarsipkan." };
}

async function downloadDokumenFile(idDokumen) {
  const metadata = window.getDokumen().find((item) => String(item.idDokumen) === String(idDokumen));
  if (!metadata) return false;

  const fileBlob = await window.dbGetFile(idDokumen);
  if (!fileBlob) return false;

  window.downloadBlob(fileBlob, metadata.namaFile);
  return true;
}

async function previewDokumenFile(idDokumen) {
  const fileBlob = await window.dbGetFile(idDokumen);
  if (!fileBlob) return false;

  const url = URL.createObjectURL(fileBlob);
  window.open(url, "_blank");
  return true;
}

async function hapusDokumenFile(idDokumen) {
  if (!idDokumen) return false;

  await window.dbDeleteFile(idDokumen);
  window.deleteDokumen(idDokumen);
  return true;
}

async function gantiDokumenFile(idDokumenLama, fileObjBaru) {
  if (!window.isValidPDFFile(fileObjBaru)) {
    return { success: false, message: "Format harus PDF / Ukuran maksimal 5MB" };
  }
  if (!window.isValidFileSize(fileObjBaru)) {
    return { success: false, message: "Format harus PDF / Ukuran maksimal 5MB" };
  }

  const daftarDokumen = window.getDokumen();
  const index = daftarDokumen.findIndex((item) => String(item.idDokumen) === String(idDokumenLama));
  if (index === -1) {
    return { success: false, message: "Dokumen tidak ditemukan." };
  }

  try {
    await window.dbDeleteFile(idDokumenLama);
    await window.dbSaveFile(idDokumenLama, fileObjBaru);
  } catch (e) {
    return { success: false, message: "Gagal mengganti file di penyimpanan lokal." };
  }

  daftarDokumen[index] = Object.assign({}, daftarDokumen[index], {
    namaFile: fileObjBaru.name,
    ukuranFile: fileObjBaru.size,
    tanggalUpload: window.getCurrentDate(),
    status: "Tersedia"
  });

  window.saveDokumen(daftarDokumen);
  return { success: true, message: "Dokumen berhasil diperbarui." };
}

if (typeof window !== "undefined") {
  window.uploadDokumen = uploadDokumen;
  window.downloadDokumenFile = downloadDokumenFile;
  window.previewDokumenFile = previewDokumenFile;
  window.hapusDokumenFile = hapusDokumenFile;
  window.gantiDokumenFile = gantiDokumenFile;
}