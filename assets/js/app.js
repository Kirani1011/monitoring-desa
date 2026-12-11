function bootstrapApp() {
  try {
    if (typeof window.initLocalStorage !== "function") {
      throw new Error("initLocalStorage tidak tersedia.");
    }
    if (typeof window.initState !== "function") {
      throw new Error("initState tidak tersedia.");
    }
    if (typeof window.initAuth !== "function") {
      throw new Error("initAuth tidak tersedia.");
    }
    if (typeof window.initNavigation !== "function") {
      throw new Error("initNavigation tidak tersedia.");
    }

    window.initLocalStorage();
    window.initState();
    window.initAuth();
    window.initNavigation();
  } catch (error) {
    console.error("Gagal menginisialisasi aplikasi:", error);
  }
}

document.addEventListener("DOMContentLoaded", bootstrapApp);

if (typeof window !== "undefined") {
  window.bootstrapApp = bootstrapApp;
}