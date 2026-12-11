function hideAllPageSections() {
  const sections = document.querySelectorAll(".page-section");
  sections.forEach((section) => {
    section.classList.add("hidden");
    section.style.display = "none";
  });
}

function showPageSection(sectionId) {
  const section = document.getElementById(sectionId);
  if (section) {
    section.classList.remove("hidden");
    section.style.display = "";
  }
}

function updateActiveMenu(pageName) {
  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach((link) => {
    link.classList.remove("active");
    const href = link.getAttribute("href") || "";
    if (href === `#${pageName}`) {
      link.classList.add("active");
    }
  });
}

function renderPage(pageName) {
  const targetPage = pageName || "dashboard";

  if (typeof window.setActivePage === "function") {
    window.setActivePage(targetPage);
  }

  updateActiveMenu(targetPage);
  hideAllPageSections();

  switch (targetPage) {
    case "dashboard":
      showPageSection("page-dashboard");
      if (typeof window.renderDashboard === "function") {
        window.renderDashboard();
      }
      break;
    case "penyaluran":
      showPageSection("page-penyaluran");
      if (typeof window.renderPenyaluran === "function") {
        window.renderPenyaluran();
      }
      break;
    case "arsip":
      showPageSection("page-arsip");
      if (typeof window.renderArsip === "function") {
        window.renderArsip();
      }
      break;
    case "laporan":
      showPageSection("page-laporan");
      if (typeof window.renderLaporan === "function") {
        window.renderLaporan();
      }
      break;
    default:
      showPageSection("page-dashboard");
      if (typeof window.renderDashboard === "function") {
        window.renderDashboard();
      }
      break;
  }
}

function handleHashChange() {
  const rawHash = (window.location.hash || "").replace("#", "").trim();
  const pageName = rawHash === "" ? "dashboard" : rawHash;
  renderPage(pageName);
}

function initNavigation() {
  window.addEventListener("hashchange", handleHashChange);
  handleHashChange();
}

if (typeof window !== "undefined") {
  window.renderPage = renderPage;
  window.initNavigation = initNavigation;
}