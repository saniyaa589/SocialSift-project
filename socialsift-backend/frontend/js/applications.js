/**
 * applications.js — Applications Page Logic
 *
 * Endpoints used:
 *   GET    /api/applications                              — all apps (ADMIN, BRAND_MANAGER)
 *   GET    /api/applications/influencer/{profileId}       — apps by influencer (INFLUENCER)
 *   POST   /api/applications                              — apply (INFLUENCER)
 *   DELETE /api/applications/{id}                         — withdraw (INFLUENCER, ADMIN)
 */

// ── Protect page ───────────────────────────────────────────
requireAuth();

const role = getUserRole();

// ── Show Apply button for INFLUENCERs ─────────────────────
if (role === "INFLUENCER") {
  document.getElementById("applyBtn").classList.remove("d-none");
  document.getElementById("profileNeededInfo").classList.remove("d-none");
}

// ── Bootstrap Modal instances ──────────────────────────────
const applyModal     = new bootstrap.Modal(document.getElementById("applyModal"));
const deleteAppModal = new bootstrap.Modal(document.getElementById("deleteAppModal"));

let appToDelete = null;

// ─────────────────────────────────────────────────────────────
// LOAD APPLICATIONS
// ─────────────────────────────────────────────────────────────
async function loadApplications() {
  document.getElementById("loadingSpinner").classList.remove("d-none");
  document.getElementById("tableContainer").classList.add("d-none");
  document.getElementById("emptyState").classList.add("d-none");

  try {
    let response;

    if (role === "ADMIN" || role === "BRAND_MANAGER") {
      // Fetch ALL applications
      response = await api.get("/api/applications");
    } else if (role === "INFLUENCER") {
      // Influencer needs their profile ID
      // We'll show a note to enter it, or try fetching all profiles and matching
      // For simplicity: show info that they need profile, and list using profile ID from localStorage
      const profileId = localStorage.getItem("influencerProfileId");
      if (!profileId) {
        // Can't load without profile ID
        document.getElementById("emptyState").classList.remove("d-none");
        return;
      }
      response = await api.get(`/api/applications/influencer/${profileId}`);
    } else {
      document.getElementById("emptyState").classList.remove("d-none");
      return;
    }

    const applications = response.data;

    if (applications.length === 0) {
      document.getElementById("emptyState").classList.remove("d-none");
      return;
    }

    // Build table rows
    const tbody = document.getElementById("applicationsBody");
    tbody.innerHTML = "";

    applications.forEach((app, index) => {
      // Show delete only for INFLUENCER and ADMIN
      const canDelete = (role === "INFLUENCER" || role === "ADMIN");
      const deleteBtn = canDelete ? `
        <button class="btn btn-sm btn-outline-danger delete-app-btn" data-id="${app.id}">
          <i class="bi bi-x-circle"></i> Withdraw
        </button>
      ` : "—";

      tbody.insertAdjacentHTML("beforeend", `
        <tr>
          <td>${index + 1}</td>
          <td>
            <strong>${escapeHtml(app.campaignTitle || "—")}</strong>
            <div style="font-size:.78rem;color:var(--text-muted);">ID: ${app.campaignId}</div>
          </td>
          <td>${escapeHtml(app.influencerName || "—")}</td>
          <td><span class="badge bg-info text-dark">${app.status || "PENDING"}</span></td>
          <td>${deleteBtn}</td>
        </tr>
      `);
    });

    document.getElementById("tableContainer").classList.remove("d-none");

    // Attach delete listeners
    document.querySelectorAll(".delete-app-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        appToDelete = btn.dataset.id;
        deleteAppModal.show();
      });
    });

  } catch (error) {
    showAlert("alertBox", "Failed to load applications: " + getErrorMessage(error), "danger");
  } finally {
    document.getElementById("loadingSpinner").classList.add("d-none");
  }
}

// ─────────────────────────────────────────────────────────────
// SUBMIT APPLICATION
// ─────────────────────────────────────────────────────────────
document.getElementById("submitApplyBtn").addEventListener("click", async () => {
  const campaignId         = document.getElementById("applyCampaignId").value;
  const influencerProfileId = document.getElementById("applyInfluencerProfileId").value;

  if (!campaignId || !influencerProfileId) {
    showAlert("applyAlertBox", "Please fill in all fields.", "warning");
    return;
  }

  showSpinner("applySpinner");
  document.getElementById("submitApplyBtn").disabled = true;

  try {
    // POST /api/applications
    // Body matches CampaignApplicationDto: { campaignId, influencerProfileId }
    await api.post("/api/applications", {
      campaignId: parseInt(campaignId),
      influencerProfileId: parseInt(influencerProfileId),
    });

    // Save profile ID for future use
    localStorage.setItem("influencerProfileId", influencerProfileId);

    applyModal.hide();
    showAlert("alertBox", "Application submitted successfully!", "success");
    loadApplications();

    // Clear form
    document.getElementById("applyCampaignId").value          = "";
    document.getElementById("applyInfluencerProfileId").value = "";

  } catch (error) {
    showAlert("applyAlertBox", getErrorMessage(error), "danger");
  } finally {
    hideSpinner("applySpinner");
    document.getElementById("submitApplyBtn").disabled = false;
  }
});

// ─────────────────────────────────────────────────────────────
// CONFIRM DELETE APPLICATION
// ─────────────────────────────────────────────────────────────
document.getElementById("confirmDeleteAppBtn").addEventListener("click", async () => {
  if (!appToDelete) return;

  showSpinner("deleteAppSpinner");
  document.getElementById("confirmDeleteAppBtn").disabled = true;

  try {
    // DELETE /api/applications/{id}
    await api.delete(`/api/applications/${appToDelete}`);
    deleteAppModal.hide();
    showAlert("alertBox", "Application withdrawn.", "success");
    loadApplications();
  } catch (error) {
    showAlert("alertBox", getErrorMessage(error), "danger");
    deleteAppModal.hide();
  } finally {
    hideSpinner("deleteAppSpinner");
    document.getElementById("confirmDeleteAppBtn").disabled = false;
    appToDelete = null;
  }
});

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
loadApplications();
