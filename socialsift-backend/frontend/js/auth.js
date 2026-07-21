/**
 * auth.js - Authentication & Session Helpers
 * 
 * Reusable functions for managing user sessions, page protection,
 * showing UI feedback alerts, and extracting readable error messages.
 */

// Saves credentials and role information returned by the backend
function saveSession(data) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("name", data.name);
  localStorage.setItem("email", data.email);
  localStorage.setItem("role", data.role);
}

// Clears user details to terminate the session on logout
function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("name");
  localStorage.removeItem("email");
  localStorage.removeItem("role");
}

// Checks if a token exists in local storage
function isLoggedIn() {
  return localStorage.getItem("token") !== null;
}

// Helper methods to read stored user information
function getUserName()  { return localStorage.getItem("name")  || ""; }
function getUserEmail() { return localStorage.getItem("email") || ""; }
function getUserRole()  { return localStorage.getItem("role")  || ""; }

// Page protection: Redirects to login page if user is not authenticated
function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = "login.html";
  }
}

// Redirects already-logged-in users trying to access login/register pages
function redirectIfLoggedIn() {
  if (isLoggedIn()) {
    window.location.href = "dashboard.html";
  }
}

/**
 * Displays a dismissible Bootstrap alert banner inside the specified container.
 * Automatically clears the alert after 5 seconds.
 */
function showAlert(containerId, message, type = "danger") {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
  `;

  setTimeout(() => {
    container.innerHTML = "";
  }, 5000);
}

// Toggle functions for the submit button loading spinners
function showSpinner(spinnerId) {
  const element = document.getElementById(spinnerId);
  if (element) element.classList.remove("d-none");
}

function hideSpinner(spinnerId) {
  const element = document.getElementById(spinnerId);
  if (element) element.classList.add("d-none");
}

/**
 * Parses Axios/network response errors into friendly, human-readable sentences.
 */
function getErrorMessage(error) {
  if (error.response) {
    const data = error.response.data;
    if (data) {
      if (typeof data === "string") return data;
      if (data.message) return data.message;
      if (data.error) return data.error;
    }
    return `Server returned an error (status: ${error.response.status}). Please try again.`;
  } else if (error.request) {
    // Request made but no response received (e.g. server offline or blocked port)
    return "Cannot connect to the server. Please verify that the Spring Boot backend is running.";
  }
  return error.message || "An unexpected network error occurred. Please try again.";
}

// Initialize common page listeners and forms when the DOM is fully loaded
document.addEventListener("DOMContentLoaded", () => {
  // 1. Navbar initialization
  const navUserName = document.getElementById("navUserName");
  if (navUserName) {
    navUserName.textContent = getUserName();
  }

  // Only display admin link for authorized admin roles
  const adminNavItem = document.getElementById("adminNavItem");
  if (adminNavItem && getUserRole() === "ADMIN") {
    adminNavItem.classList.remove("d-none");
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      clearSession();
      window.location.href = "login.html";
    });
  }

  // 2. Handle Login Form interaction
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    // Password visibility toggle
    const togglePassword = document.getElementById("togglePassword");
    if (togglePassword) {
      togglePassword.addEventListener("click", () => {
        const passwordInput = document.getElementById("password");
        const eyeIcon = document.getElementById("eyeIcon");
        if (passwordInput.type === "password") {
          passwordInput.type = "text";
          eyeIcon.classList.replace("bi-eye", "bi-eye-slash");
        } else {
          passwordInput.type = "password";
          eyeIcon.classList.replace("bi-eye-slash", "bi-eye");
        }
      });
    }

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value.trim();

      if (!email || !password) {
        showAlert("alertBox", "Please fill in all fields.", "warning");
        return;
      }
      if (password.length < 6) {
        showAlert("alertBox", "Password must be at least 6 characters.", "warning");
        return;
      }

      showSpinner("loginSpinner");
      const loginBtn = document.getElementById("loginBtn");
      if (loginBtn) loginBtn.disabled = true;

      try {
        const response = await api.post("/api/auth/login", { email, password });
        saveSession(response.data);
        showAlert("alertBox", "Login successful! Redirecting...", "success");
        setTimeout(() => {
          window.location.href = "dashboard.html";
        }, 800);
      } catch (error) {
        showAlert("alertBox", getErrorMessage(error), "danger");
      } finally {
        hideSpinner("loginSpinner");
        if (loginBtn) loginBtn.disabled = false;
      }
    });
  }

  // 3. Handle Registration Form interaction
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    // Password visibility toggle
    const togglePassword = document.getElementById("togglePassword");
    if (togglePassword) {
      togglePassword.addEventListener("click", () => {
        const passwordInput = document.getElementById("password");
        const eyeIcon = document.getElementById("eyeIcon");
        if (passwordInput.type === "password") {
          passwordInput.type = "text";
          eyeIcon.classList.replace("bi-eye", "bi-eye-slash");
        } else {
          passwordInput.type = "password";
          eyeIcon.classList.replace("bi-eye-slash", "bi-eye");
        }
      });
    }

    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value.trim();
      const role = document.getElementById("role").value;

      if (!name || !email || !password || !role) {
        showAlert("alertBox", "Please fill in all fields.", "warning");
        return;
      }
      if (password.length < 6) {
        showAlert("alertBox", "Password must be at least 6 characters.", "warning");
        return;
      }

      showSpinner("registerSpinner");
      const registerBtn = document.getElementById("registerBtn");
      if (registerBtn) registerBtn.disabled = true;

      try {
        const response = await api.post("/api/auth/register", { name, email, password, role });
        saveSession(response.data);
        showAlert("alertBox", "Account created successfully! Redirecting...", "success");
        setTimeout(() => {
          window.location.href = "dashboard.html";
        }, 1000);
      } catch (error) {
        showAlert("alertBox", getErrorMessage(error), "danger");
      } finally {
        hideSpinner("registerSpinner");
        if (registerBtn) registerBtn.disabled = false;
      }
    });
  }
});

