/**
 * campaigns.js — Campaigns Page Logic
 *
 * Endpoints used:
 *   GET    /api/campaigns          — list all campaigns
 *   GET    /api/campaigns/{id}     — get one campaign
 *   POST   /api/campaigns          — create campaign (BRAND_MANAGER, ADMIN)
 *   PUT    /api/campaigns/{id}     — update campaign (BRAND_MANAGER, ADMIN)
 *   DELETE /api/campaigns/{id}     — delete campaign (BRAND_MANAGER, ADMIN)
 */

// ── Protect page ───────────────────────────────────────────
requireAuth();

// ── Show "New Campaign" button only for allowed roles ──────
const canManage = ["ADMIN", "BRAND_MANAGER"].includes(getUserRole());
if (canManage) {
  document.getElementById("createCampaignBtn").classList.remove("d-none");
}

// ── Bootstrap Modal instances ──────────────────────────────
const campaignModalEl = document.getElementById("campaignModal");
const campaignModal   = new bootstrap.Modal(campaignModalEl);
const viewModal       = new bootstrap.Modal(document.getElementById("viewCampaignModal"));
const deleteModal     = new bootstrap.Modal(document.getElementById("deleteModal"));

// ── Track which campaign is being deleted ──────────────────
let campaignToDelete = null;

// ─────────────────────────────────────────────────────────────
// LOAD ALL CAMPAIGNS
// ─────────────────────────────────────────────────────────────
async function loadCampaigns() {
  document.getElementById("loadingSpinner").classList.remove("d-none");
  document.getElementById("campaignsGrid").innerHTML = "";
  document.getElementById("emptyState").classList.add("d-none");

  try {
    const response = await api.get("/api/campaigns");
    const campaigns = response.data;

    if (campaigns.length === 0) {
      document.getElementById("emptyState").classList.remove("d-none");
      return;
    }

    // Render each campaign as a card
    const grid = document.getElementById("campaignsGrid");
    campaigns.forEach(campaign => {
      grid.insertAdjacentHTML("beforeend", buildCampaignCard(campaign));
    });

    // Attach event listeners to card buttons
    attachCardListeners();

  } catch (error) {
    showAlert("alertBox", "Failed to load campaigns: " + getErrorMessage(error), "danger");
  } finally {
    document.getElementById("loadingSpinner").classList.add("d-none");
  }
}

// ─────────────────────────────────────────────────────────────
// BUILD CAMPAIGN CARD HTML
// ─────────────────────────────────────────────────────────────
function buildCampaignCard(campaign) {
  // Choose badge color based on status
  const statusColors = {
    ACTIVE:    "success",
    INACTIVE:  "secondary",
    COMPLETED: "primary",
  };
  const badgeColor = statusColors[campaign.status] || "secondary";

  // Only show edit/delete buttons if allowed
  const manageButtons = canManage ? `
    <button class="btn btn-sm btn-outline-primary edit-btn" data-id="${campaign.id}">
      <i class="bi bi-pencil"></i> Edit
    </button>
    <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${campaign.id}">
      <i class="bi bi-trash"></i>
    </button>
  ` : "";

  return `
    <div class="col-12 col-md-6 col-lg-4">
      <div class="campaign-card">
        <div class="campaign-title">${escapeHtml(campaign.title)}</div>
        <div class="campaign-desc">${escapeHtml(campaign.description || "No description provided.")}</div>
        <div class="campaign-meta">
          <span class="badge bg-${badgeColor}">${campaign.status || "N/A"}</span>
          ${campaign.budget ? `<span class="badge bg-light text-dark border">$${campaign.budget.toLocaleString()}</span>` : ""}
        </div>
        <div style="font-size:.8rem; color:var(--text-muted); margin-bottom:.75rem;">
          <i class="bi bi-person me-1"></i>By: ${escapeHtml(campaign.createdByName || "Unknown")}
        </div>
        <div class="campaign-footer">
          <button class="btn btn-sm btn-primary view-btn" data-id="${campaign.id}">
            <i class="bi bi-eye"></i> View
          </button>
          ${manageButtons}
        </div>
      </div>
    </div>
  `;
}

// ─────────────────────────────────────────────────────────────
// ATTACH BUTTON LISTENERS (View / Edit / Delete)
// ─────────────────────────────────────────────────────────────
function attachCardListeners() {
  // View buttons
  document.querySelectorAll(".view-btn").forEach(btn => {
    btn.addEventListener("click", () => viewCampaign(btn.dataset.id));
  });

  // Edit buttons
  document.querySelectorAll(".edit-btn").forEach(btn => {
    btn.addEventListener("click", () => openEditModal(btn.dataset.id));
  });

  // Delete buttons
  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      campaignToDelete = btn.dataset.id;
      deleteModal.show();
    });
  });
}

// ─────────────────────────────────────────────────────────────
// VIEW SINGLE CAMPAIGN
// ─────────────────────────────────────────────────────────────
async function viewCampaign(id) {
  try {
    const response = await api.get(`/api/campaigns/${id}`);
    const c = response.data;

    document.getElementById("viewCampaignBody").innerHTML = `
      <table class="table table-borderless">
        <tbody>
          <tr><th style="width:35%">Title</th><td>${escapeHtml(c.title)}</td></tr>
          <tr><th>Description</th><td>${escapeHtml(c.description || "—")}</td></tr>
          <tr><th>Budget</th><td>${c.budget ? "$" + c.budget.toLocaleString() : "—"}</td></tr>
          <tr><th>Status</th><td><span class="badge bg-success">${c.status || "—"}</span></td></tr>
          <tr><th>Created By</th><td>${escapeHtml(c.createdByName || "Unknown")}</td></tr>
        </tbody>
      </table>
    `;

    viewModal.show();
  } catch (error) {
    showAlert("alertBox", "Failed to load campaign details.", "danger");
  }
}

// ─────────────────────────────────────────────────────────────
// OPEN CREATE MODAL (clear the form)
// ─────────────────────────────────────────────────────────────
document.getElementById("createCampaignBtn").addEventListener("click", () => {
  // Reset form for a new campaign
  document.getElementById("campaignId").value   = "";
  document.getElementById("campTitle").value    = "";
  document.getElementById("campDesc").value     = "";
  document.getElementById("campBudget").value   = "";
  document.getElementById("campStatus").value   = "ACTIVE";
  document.getElementById("campaignModalTitle").textContent = "New Campaign";
  document.getElementById("modalAlertBox").innerHTML = "";
});

// ─────────────────────────────────────────────────────────────
// OPEN EDIT MODAL (pre-fill form with campaign data)
// ─────────────────────────────────────────────────────────────
async function openEditModal(id) {
  try {
    const response = await api.get(`/api/campaigns/${id}`);
    const c = response.data;

    document.getElementById("campaignId").value   = c.id;
    document.getElementById("campTitle").value    = c.title;
    document.getElementById("campDesc").value     = c.description || "";
    document.getElementById("campBudget").value   = c.budget || "";
    document.getElementById("campStatus").value   = c.status || "ACTIVE";
    document.getElementById("campaignModalTitle").textContent = "Edit Campaign";
    document.getElementById("modalAlertBox").innerHTML = "";

    campaignModal.show();
  } catch (error) {
    showAlert("alertBox", "Failed to load campaign for editing.", "danger");
  }
}

// ─────────────────────────────────────────────────────────────
// SAVE CAMPAIGN (Create or Update)
// ─────────────────────────────────────────────────────────────
document.getElementById("saveCampaignBtn").addEventListener("click", async () => {
  const id     = document.getElementById("campaignId").value;
  const title  = document.getElementById("campTitle").value.trim();
  const desc   = document.getElementById("campDesc").value.trim();
  const budget = document.getElementById("campBudget").value;
  const status = document.getElementById("campStatus").value;

  if (!title) {
    showAlert("modalAlertBox", "Campaign title is required.", "warning");
    return;
  }

  // Build the request body to match CampaignDto
  const body = { title, description: desc, budget: budget ? parseFloat(budget) : null, status };

  showSpinner("saveCampaignSpinner");
  document.getElementById("saveCampaignBtn").disabled = true;

  try {
    if (id) {
      // Update existing: PUT /api/campaigns/{id}
      await api.put(`/api/campaigns/${id}`, body);
      showAlert("alertBox", "Campaign updated successfully!", "success");
    } else {
      // Create new: POST /api/campaigns
      await api.post("/api/campaigns", body);
      showAlert("alertBox", "Campaign created successfully!", "success");
    }

    campaignModal.hide();
    loadCampaigns(); // Refresh the list

  } catch (error) {
    showAlert("modalAlertBox", getErrorMessage(error), "danger");
  } finally {
    hideSpinner("saveCampaignSpinner");
    document.getElementById("saveCampaignBtn").disabled = false;
  }
});

// ─────────────────────────────────────────────────────────────
// CONFIRM DELETE
// ─────────────────────────────────────────────────────────────
document.getElementById("confirmDeleteBtn").addEventListener("click", async () => {
  if (!campaignToDelete) return;

  showSpinner("deleteSpinner");
  document.getElementById("confirmDeleteBtn").disabled = true;

  try {
    // DELETE /api/campaigns/{id}
    await api.delete(`/api/campaigns/${campaignToDelete}`);
    deleteModal.hide();
    showAlert("alertBox", "Campaign deleted successfully.", "success");
    loadCampaigns(); // Refresh
  } catch (error) {
    showAlert("alertBox", getErrorMessage(error), "danger");
    deleteModal.hide();
  } finally {
    hideSpinner("deleteSpinner");
    document.getElementById("confirmDeleteBtn").disabled = false;
    campaignToDelete = null;
  }
});

// ─────────────────────────────────────────────────────────────
// UTILITY: Escape HTML to prevent XSS
// ─────────────────────────────────────────────────────────────
function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── Load on page start ─────────────────────────────────────
loadCampaigns();
