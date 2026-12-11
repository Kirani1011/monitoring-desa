function showElement(el) {
  if (el) el.classList.remove("hidden");
}

function hideElement(el) {
  if (el) el.classList.add("hidden");
}

function handleLogin(event) {
  if (event && typeof event.preventDefault === "function") {
    event.preventDefault();
  }

  const usernameInput = document.getElementById("inputUsername");
  const passwordInput = document.getElementById("inputPassword");
  const errorEl = document.getElementById("loginError");
  const loginScreen = document.getElementById("loginScreen");
  const appLayout = document.getElementById("appLayout");

  const username = usernameInput ? usernameInput.value.trim() : "";
  const password = passwordInput ? passwordInput.value : "";

  if (username === "admin" && password === "admin123") {
    if (errorEl) {
      errorEl.textContent = "";
      errorEl.classList.add("hidden");
    }

    if (typeof window.setLoginStatus === "function") {
      window.setLoginStatus(true);
    }
    if (typeof window.initState === "function") {
      window.initState();
    }
    if (typeof window.setActivePage === "function") {
      window.setActivePage("dashboard");
    }

    hideElement(loginScreen);
    showElement(appLayout);

    if (typeof window.renderPage === "function") {
      window.renderPage("dashboard");
    }
  } else {
    if (errorEl) {
      errorEl.textContent = "Username atau password salah!";
      errorEl.classList.remove("hidden");
    }
    if (passwordInput) {
      passwordInput.value = "";
      passwordInput.focus();
    }
  }
}

function handleTogglePassword() {
  const passwordInput = document.getElementById("inputPassword");
  const toggleBtn = document.getElementById("btnTogglePassword");
  if (!passwordInput) return;

  const isPassword = passwordInput.type === "password";
  passwordInput.type = isPassword ? "text" : "password";

  if (toggleBtn) {
    toggleBtn.setAttribute("aria-pressed", isPassword ? "true" : "false");
    toggleBtn.classList.toggle("is-visible", isPassword);
  }
}

function handleLogout() {
  const konfirmasi = window.confirm("Apakah Anda yakin ingin keluar?");
  if (!konfirmasi) return;

  if (typeof window.setLoginStatus === "function") {
    window.setLoginStatus(false);
  }

  const loginScreen = document.getElementById("loginScreen");
  const appLayout = document.getElementById("appLayout");
  const loginForm = document.getElementById("loginForm");
  const passwordInput = document.getElementById("inputPassword");
  const errorEl = document.getElementById("loginError");

  hideElement(appLayout);
  showElement(loginScreen);

  if (loginForm) {
    loginForm.reset();
  } else {
    if (passwordInput) passwordInput.value = "";
    const usernameInput = document.getElementById("inputUsername");
    if (usernameInput) usernameInput.value = "";
  }

  if (errorEl) {
    errorEl.textContent = "";
    errorEl.classList.add("hidden");
  }

  if (passwordInput) {
    passwordInput.type = "password";
  }
}

function checkAuth() {
  const loginScreen = document.getElementById("loginScreen");
  const appLayout = document.getElementById("appLayout");
  const isLoggedIn =
    typeof window.getLoginStatus === "function" ? window.getLoginStatus() : false;

  if (isLoggedIn) {
    if (typeof window.initState === "function") {
      window.initState();
    }
    hideElement(loginScreen);
    showElement(appLayout);

    if (typeof window.setActivePage === "function") {
      window.setActivePage("dashboard");
    }
    if (typeof window.renderPage === "function") {
      window.renderPage("dashboard");
    }
  } else {
    showElement(loginScreen);
    hideElement(appLayout);
  }
}

function initAuth() {
  const loginForm = document.getElementById("loginForm");
  const toggleBtn = document.getElementById("btnTogglePassword");
  const logoutBtn = document.getElementById("btnLogout");

  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);
  }
  if (toggleBtn) {
    toggleBtn.addEventListener("click", handleTogglePassword);
  }
  if (logoutBtn) {
    logoutBtn.addEventListener("click", handleLogout);
  }

  checkAuth();
}

if (typeof window !== "undefined") {
  window.handleLogin = handleLogin;
  window.handleTogglePassword = handleTogglePassword;
  window.handleLogout = handleLogout;
  window.checkAuth = checkAuth;
  window.initAuth = initAuth;
}