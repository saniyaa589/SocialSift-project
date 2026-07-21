/**
 * admin.js — Admin Panel Page Logic
 *
 * Endpoints used:
 *   GET /api/admin/users               — list all users
 *   PUT /api/admin/users/{id}/role     — change user role
 *   Body: { role: "INFLUENCER" }
 */

// ── Protect page: only ADMIN can access ───────────────────
requireAuth();

if (getUserRole() !== "ADMIN") {
  // Non-admins are redirected away
  alert("Access denied. Admins only.");
  window.location.href = "dashboard.html";
}

// ─────────────────────────────────────────────────────────────
// LOAD ALL USERS
// ─────────────────────────────────────────────────────────────
async function loadUsers() {
  document.getElementById("loadingSpinner").classList.remove("d-none");
  document.getElementById("tableContainer").classList.add("d-none");
  document.getElementById("emptyState").classList.add("d-none");

  try {
    // GET /api/admin/users
    const response = await api.get("/api/admin/users");
    const users = response.data;

    if (users.length === 0) {
      document.getElementById("emptyState").classList.remove("d-none");
      return;
    }

    document.getElementById("userCount").textContent = users.length;

    const tbody = document.getElementById("usersTableBody");
    tbody.innerHTML = "";

    users.forEach((user, index) => {
      // Determine badge color for current role
      const roleColors = {
        ADMIN:         "danger",
        BRAND_MANAGER: "primary",
        INFLUENCER:    "success",
      };
      const badgeColor = roleColors[user.role] || "secondary";

      tbody.insertAdjacentHTML("beforeend", `
        <tr id="row-${user.id}">
          <td>${index + 1}</td>
          <td>
            <div style="font-weight:500;">${escapeHtml(user.name || "—")}</div>
          </td>
          <td style="font-size:.875rem;color:var(--text-muted);">${escapeHtml(user.email || "—")}</td>
          <td>
            <span class="badge bg-${badgeColor}" id="roleBadge-${user.id}">
              ${user.role || "—"}
            </span>
          </td>
          <td>
            <!-- Role dropdown for changing the role -->
            <select class="form-select form-select-sm" id="roleSelect-${user.id}" style="min-width:150px;">
              <option value="INFLUENCER"    ${user.role === "INFLUENCER"    ? "selected" : ""}>Influencer</option>
              <option value="BRAND_MANAGER" ${user.role === "BRAND_MANAGER" ? "selected" : ""}>Brand Manager</option>
              <option value="ADMIN"         ${user.role === "ADMIN"         ? "selected" : ""}>Admin</option>
            </select>
          </td>
          <td>
            <button
              class="btn btn-sm btn-primary change-role-btn"
              data-id="${user.id}"
            >
              <span class="spinner-border spinner-border-sm me-1 d-none" id="roleSpinner-${user.id}"></span>
              <i class="bi bi-check-lg"></i> Apply
            </button>
          </td>
        </tr>
      `);
    });

    document.getElementById("tableContainer").classList.remove("d-none");

    // Attach "Apply" button listeners
    document.querySelectorAll(".change-role-btn").forEach(btn => {
      btn.addEventListener("click", () => changeRole(btn.dataset.id));
    });

  } catch (error) {
    showAlert("alertBox", "Failed to load users: " + getErrorMessage(error), "danger");
  } finally {
    document.getElementById("loadingSpinner").classList.add("d-none");
  }
}

// ─────────────────────────────────────────────────────────────
// CHANGE USER ROLE
// ─────────────────────────────────────────────────────────────
async function changeRole(userId) {
  const select = document.getElementById(`roleSelect-${userId}`);
  const newRole = select.value;

  const spinner = document.getElementById(`roleSpinner-${userId}`);
  const btn = document.querySelector(`.change-role-btn[data-id="${userId}"]`);

  spinner.classList.remove("d-none");
  btn.disabled = true;

  try {
    // PUT /api/admin/users/{id}/role
    // Body: { role: "ROLE_NAME" }
    await api.put(`/api/admin/users/${userId}/role`, { role: newRole });

    // Update the badge without reloading
    const badge = document.getElementById(`roleBadge-${userId}`);
    const roleColors = {
      ADMIN:         "danger",
      BRAND_MANAGER: "primary",
      INFLUENCER:    "success",
    };
    badge.className = `badge bg-${roleColors[newRole] || "secondary"}`;
    badge.textContent = newRole;

    showAlert("alertBox", `Role updated to ${newRole.replace("_", " ")} successfully!`, "success");

  } catch (error) {
    showAlert("alertBox", "Failed to change role: " + getErrorMessage(error), "danger");
  } finally {
    spinner.classList.add("d-none");
    btn.disabled = false;
  }
}

// ── Utility ───────────────────────────────────────────────
function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── Run on page load ───────────────────────────────────────
loadUsers();
