const DB_NAME = "MonitoringDanaDesaDB";
const DB_VERSION = 1;
const DB_STORE = "files";

function initDB() {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB tidak didukung oleh browser ini."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(DB_STORE)) {
        db.createObjectStore(DB_STORE, { keyPath: "id" });
      }
    };

    request.onsuccess = (event) => {
      resolve(event.target.result);
    };

    request.onerror = (event) => {
      reject(event.target.error || new Error("Gagal membuka database."));
    };

    request.onblocked = () => {
      reject(new Error("Database diblokir oleh tab lain. Tutup tab lain dan coba lagi."));
    };
  });
}

async function dbSaveFile(id, fileBlob) {
  if (!id) {
    throw new Error("ID dokumen wajib diisi.");
  }
  if (!fileBlob) {
    throw new Error("File wajib diisi.");
  }

  const db = await initDB();

  return new Promise((resolve, reject) => {
    let tx;
    try {
      tx = db.transaction(DB_STORE, "readwrite");
    } catch (err) {
      reject(err);
      return;
    }

    const store = tx.objectStore(DB_STORE);
    const record = { id: String(id), file: fileBlob };
    const request = store.put(record);

    request.onsuccess = () => {
      resolve(true);
    };

    request.onerror = (event) => {
      reject(event.target.error || new Error("Gagal menyimpan file."));
    };

    tx.onabort = () => {
      reject(tx.error || new Error("Transaksi penyimpanan dibatalkan."));
    };
  });
}

async function dbGetFile(id) {
  if (!id) return null;

  const db = await initDB();

  return new Promise((resolve, reject) => {
    let tx;
    try {
      tx = db.transaction(DB_STORE, "readonly");
    } catch (err) {
      reject(err);
      return;
    }

    const store = tx.objectStore(DB_STORE);
    const request = store.get(String(id));

    request.onsuccess = (event) => {
      const result = event.target.result;
      if (result && result.file) {
        resolve(result.file);
      } else {
        resolve(null);
      }
    };

    request.onerror = (event) => {
      reject(event.target.error || new Error("Gagal mengambil file."));
    };
  });
}

async function dbDeleteFile(id) {
  if (!id) return false;

  const db = await initDB();

  return new Promise((resolve, reject) => {
    let tx;
    try {
      tx = db.transaction(DB_STORE, "readwrite");
    } catch (err) {
      reject(err);
      return;
    }

    const store = tx.objectStore(DB_STORE);
    const request = store.delete(String(id));

    request.onsuccess = () => {
      resolve(true);
    };

    request.onerror = (event) => {
      reject(event.target.error || new Error("Gagal menghapus file."));
    };

    tx.onabort = () => {
      reject(tx.error || new Error("Transaksi penghapusan dibatalkan."));
    };
  });
}

if (typeof window !== "undefined") {
  window.initDB = initDB;
  window.dbSaveFile = dbSaveFile;
  window.dbGetFile = dbGetFile;
  window.dbDeleteFile = dbDeleteFile;
}