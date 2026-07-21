/**
 * dashboard.js — Dashboard Page Logic
 *
 * Endpoint used:
 *   GET /api/dashboard/stats
 *   Response: { totalUsers, totalCampaigns, totalInfluencers, totalApplications }
 */

// ── Step 1: Protect this page — redirect if not logged in ──
requireAuth();

// ── Step 2: Personalize welcome heading ──────────────────
document.getElementById("welcomeHeading").textContent =
  "Welcome back, " + getUserName() + "! 👋";
document.getElementById("welcomeSubtext").textContent =
  "You are logged in as " + getUserRole().replace("_", " ") + ". Here's the platform overview.";

// ── Step 3: Fetch dashboard stats from backend ────────────
async function loadStats() {
  try {
    // Show spinner, hide stats
    document.getElementById("loadingSpinner").classList.remove("d-none");
    document.getElementById("statsContainer").classList.add("d-none");

    // API call: GET /api/dashboard/stats
    const response = await api.get("/api/dashboard/stats");
    const stats = response.data;

    // Populate stat cards
    document.getElementById("statUsers").textContent        = stats.totalUsers        || 0;
    document.getElementById("statCampaigns").textContent    = stats.totalCampaigns    || 0;
    document.getElementById("statInfluencers").textContent  = stats.totalInfluencers  || 0;
    document.getElementById("statApplications").textContent = stats.totalApplications || 0;

    // Show stats, hide spinner
    document.getElementById("statsContainer").classList.remove("d-none");

  } catch (error) {
    showAlert("alertBox", "Failed to load dashboard stats: " + getErrorMessage(error), "danger");
  } finally {
    document.getElementById("loadingSpinner").classList.add("d-none");
  }
}

// Run on page load
loadStats();
