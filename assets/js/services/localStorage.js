const STORAGE_KEYS = {
  PENYALURAN: "DB_PENYALURAN",
  DOKUMEN: "DB_DOKUMEN",
  AUTH: "DB_AUTH"
};

function safeParse(jsonString, fallback) {
  if (!jsonString) return fallback;
  try {
    const parsed = JSON.parse(jsonString);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch (e) {
    return fallback;
  }
}

function initLocalStorage() {
  if (typeof window === "undefined" || typeof localStorage === "undefined") return;

  if (localStorage.getItem(STORAGE_KEYS.PENYALURAN) === null) {
    const seedPenyaluran = Array.isArray(window.dataPenyaluran) ? window.dataPenyaluran : [];
    localStorage.setItem(STORAGE_KEYS.PENYALURAN, JSON.stringify(seedPenyaluran));
  }

  if (localStorage.getItem(STORAGE_KEYS.DOKUMEN) === null) {
    const seedDokumen = Array.isArray(window.dummyDokumen) ? window.dummyDokumen : [];
    localStorage.setItem(STORAGE_KEYS.DOKUMEN, JSON.stringify(seedDokumen));
  }
}

function getPenyaluran() {
  if (typeof localStorage === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEYS.PENYALURAN);
  const data = safeParse(raw, []);
  return Array.isArray(data) ? data : [];
}

function savePenyaluran(arrayData) {
  if (typeof localStorage === "undefined") return;
  const safeArray = Array.isArray(arrayData) ? arrayData : [];
  localStorage.setItem(STORAGE_KEYS.PENYALURAN, JSON.stringify(safeArray));
}

function addPenyaluran(dataBaru) {
  if (!dataBaru || typeof dataBaru !== "object") return;
  const list = getPenyaluran();
  const item = Object.assign({}, dataBaru);
  if (item.id === undefined || item.id === null || item.id === "") {
    item.id = typeof window.generateId === "function" ? window.generateId() : Date.now();
  }
  list.push(item);
  savePenyaluran(list);
}

function updatePenyaluran(id, dataUpdate) {
  if (id === undefined || id === null || !dataUpdate || typeof dataUpdate !== "object") return;
  const list = getPenyaluran();
  const index = list.findIndex((item) => String(item.id) === String(id));
  if (index === -1) return;
  list[index] = Object.assign({}, list[index], dataUpdate);
  savePenyaluran(list);
}

function deletePenyaluran(id) {
  if (id === undefined || id === null) return;
  const list = getPenyaluran();
  const filtered = list.filter((item) => String(item.id) !== String(id));
  savePenyaluran(filtered);
}

function getDokumen() {
  if (typeof localStorage === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEYS.DOKUMEN);
  const data = safeParse(raw, []);
  return Array.isArray(data) ? data : [];
}

function saveDokumen(arrayData) {
  if (typeof localStorage === "undefined") return;
  const safeArray = Array.isArray(arrayData) ? arrayData : [];
  localStorage.setItem(STORAGE_KEYS.DOKUMEN, JSON.stringify(safeArray));
}

function addDokumen(dataBaru) {
  if (!dataBaru || typeof dataBaru !== "object") return;
  const list = getDokumen();
  const item = Object.assign({}, dataBaru);
  if (!item.idDokumen) {
    item.idDokumen = typeof window.generateId === "function" ? window.generateId("DOC") : `DOC-${Date.now()}`;
  }
  list.push(item);
  saveDokumen(list);
}

function deleteDokumen(idDokumen) {
  if (idDokumen === undefined || idDokumen === null) return;
  const list = getDokumen();
  const filtered = list.filter((item) => String(item.idDokumen) !== String(idDokumen));
  saveDokumen(filtered);
}

function resetData() {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(STORAGE_KEYS.PENYALURAN);
  localStorage.removeItem(STORAGE_KEYS.DOKUMEN);
  initLocalStorage();
}

function setLoginStatus(isLoggedIn) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.AUTH, isLoggedIn ? "true" : "false");
}

function getLoginStatus() {
  if (typeof localStorage === "undefined") return false;
  return localStorage.getItem(STORAGE_KEYS.AUTH) === "true";
}

if (typeof window !== "undefined") {
  window.initLocalStorage = initLocalStorage;
  window.getPenyaluran = getPenyaluran;
  window.savePenyaluran = savePenyaluran;
  window.addPenyaluran = addPenyaluran;
  window.updatePenyaluran = updatePenyaluran;
  window.deletePenyaluran = deletePenyaluran;
  window.getDokumen = getDokumen;
  window.saveDokumen = saveDokumen;
  window.addDokumen = addDokumen;
  window.deleteDokumen = deleteDokumen;
  window.resetData = resetData;
  window.setLoginStatus = setLoginStatus;
  window.getLoginStatus = getLoginStatus;
}