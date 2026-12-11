const appState = {
  isLoggedIn: false,
  currentUser: null,
  activePage: "dashboard",
  dataPenyaluran: [],
  dataDokumen: [],
  filters: {
    penyaluran: {
      search: "",
      kecamatan: "Semua",
      batch: "Semua",
      tahun: "2026"
    }
  }
};

function initState() {
  appState.isLoggedIn = typeof window.getLoginStatus === "function" ? window.getLoginStatus() : false;
  appState.currentUser = appState.isLoggedIn ? { name: "Administrator" } : null;
  refreshDataState();
}

function refreshDataState() {
  appState.dataPenyaluran = typeof window.getPenyaluran === "function" ? window.getPenyaluran() : [];
  appState.dataDokumen = typeof window.getDokumen === "function" ? window.getDokumen() : [];
}

function setActivePage(pageName) {
  appState.activePage = pageName || "dashboard";
}

function getActivePage() {
  return appState.activePage;
}

function setLoginState(isLoggedIn) {
  appState.isLoggedIn = Boolean(isLoggedIn);
  appState.currentUser = isLoggedIn ? { name: "Administrator" } : null;
}

function getLoginState() {
  return appState.isLoggedIn;
}

function setFilterPenyaluran(partialFilter) {
  if (!partialFilter || typeof partialFilter !== "object") return;
  appState.filters.penyaluran = Object.assign({}, appState.filters.penyaluran, partialFilter);
}

function getFilterPenyaluran() {
  return Object.assign({}, appState.filters.penyaluran);
}

function resetFilterPenyaluran() {
  appState.filters.penyaluran = {
    search: "",
    kecamatan: "Semua",
    batch: "Semua",
    tahun: "2026"
  };
}

function getFilteredPenyaluran() {
  const filter = appState.filters.penyaluran;
  const search = String(filter.search || "").toLowerCase().trim();
  const kecamatan = filter.kecamatan || "Semua";
  const batch = filter.batch || "Semua";
  const tahun = filter.tahun || "Semua";

  return appState.dataPenyaluran.filter((item) => {
    if (search) {
      const namaDesa = String(item.namaDesa || "").toLowerCase();
      const nomor = String(item.nomorPenyaluran || "").toLowerCase();
      if (!namaDesa.includes(search) && !nomor.includes(search)) {
        return false;
      }
    }

    if (kecamatan !== "Semua" && item.kecamatan !== kecamatan) {
      return false;
    }

    if (batch !== "Semua" && item.batch !== batch) {
      return false;
    }

    if (tahun !== "Semua" && String(item.tahunAnggaran) !== String(tahun)) {
      return false;
    }

    return true;
  });
}

function getStateSnapshot() {
  return {
    isLoggedIn: appState.isLoggedIn,
    currentUser: appState.currentUser,
    activePage: appState.activePage,
    totalPenyaluran: appState.dataPenyaluran.length,
    totalDokumen: appState.dataDokumen.length,
    filters: JSON.parse(JSON.stringify(appState.filters))
  };
}

if (typeof window !== "undefined") {
  window.appState = appState;
  window.initState = initState;
  window.refreshDataState = refreshDataState;
  window.setActivePage = setActivePage;
  window.getActivePage = getActivePage;
  window.setLoginState = setLoginState;
  window.getLoginState = getLoginState;
  window.setFilterPenyaluran = setFilterPenyaluran;
  window.getFilterPenyaluran = getFilterPenyaluran;
  window.resetFilterPenyaluran = resetFilterPenyaluran;
  window.getFilteredPenyaluran = getFilteredPenyaluran;
  window.getStateSnapshot = getStateSnapshot;
}