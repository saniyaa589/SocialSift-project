/**
 * profile.js — Influencer Profile Page Logic
 *
 * Endpoints used:
 *   GET    /api/influencer-profiles          — all profiles
 *   GET    /api/influencer-profiles/{id}     — single profile
 *   POST   /api/influencer-profiles          — create (INFLUENCER, ADMIN)
 *   PUT    /api/influencer-profiles/{id}     — update (INFLUENCER, ADMIN)
 *   DELETE /api/influencer-profiles/{id}     — delete (INFLUENCER, ADMIN)
 */

// ── Protect page ───────────────────────────────────────────
requireAuth();

const role = getUserRole();

// Bootstrap modal
const deleteProfileModal = new bootstrap.Modal(document.getElementById("deleteProfileModal"));

// ── Track user's own profile ───────────────────────────────
let myProfile = null; // Will hold user's profile object if they have one
let isEditing = false;

// ─────────────────────────────────────────────────────────────
// LOAD PAGE DATA
// ─────────────────────────────────────────────────────────────
async function loadProfilePage() {
  document.getElementById("loadingSpinner").classList.remove("d-none");

  try {
    // Fetch all profiles
    const response = await api.get("/api/influencer-profiles");
    const allProfiles = response.data;

    // Show page content
    document.getElementById("profileContent").style.display = "";
    document.getElementById("loadingSpinner").classList.add("d-none");

    // Populate the "All Profiles" table
    renderAllProfilesTable(allProfiles);

    // Find user's own profile (match by userName which backend sets from User.name)
    const userName = getUserName();
    myProfile = allProfiles.find(p => p.userName === userName) || null;

    if (myProfile) {
      // Show existing profile
      renderMyProfile(myProfile);
      localStorage.setItem("influencerProfileId", myProfile.id);
    } else {
      // Show "no profile" state
      document.getElementById("profileViewCard").classList.add("d-none");
      document.getElementById("noProfileCard").classList.remove("d-none");
    }

    // Show form only for INFLUENCER and ADMIN
    if (role === "INFLUENCER" || role === "ADMIN") {
      document.getElementById("profileForm").closest(".card").style.display = "";
    } else {
      document.getElementById("profileForm").closest(".card").style.display = "none";
    }

  } catch (error) {
    document.getElementById("loadingSpinner").classList.add("d-none");
    document.getElementById("profileContent").style.display = "";
    showAlert("alertBox", "Failed to load profiles: " + getErrorMessage(error), "danger");
  }
}

// ─────────────────────────────────────────────────────────────
// RENDER MY PROFILE CARD
// ─────────────────────────────────────────────────────────────
function renderMyProfile(profile) {
  document.getElementById("profileViewCard").classList.remove("d-none");
  document.getElementById("noProfileCard").classList.add("d-none");

  // Avatar: first letter of name
  const letter = (profile.userName || "?").charAt(0).toUpperCase();
  document.getElementById("profileAvatar").textContent    = letter;
  document.getElementById("profileName").textContent      = profile.userName || "—";
  document.getElementById("profileEmail").textContent     = getUserEmail();
  document.getElementById("profileCategory").textContent  = profile.category || "Uncategorized";
  document.getElementById("profileFollowers").textContent = profile.followersCount !== null
    ? Number(profile.followersCount).toLocaleString()
    : "—";
  document.getElementById("profileId").textContent = profile.id;

  // Show edit/delete buttons
  document.getElementById("profileActions").classList.remove("d-none");
}

// ─────────────────────────────────────────────────────────────
// RENDER ALL PROFILES TABLE
// ─────────────────────────────────────────────────────────────
function renderAllProfilesTable(profiles) {
  const tbody = document.getElementById("allProfilesBody");
  if (profiles.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-3">No profiles found.</td></tr>`;
    return;
  }

  tbody.innerHTML = "";
  profiles.forEach(p => {
    tbody.insertAdjacentHTML("beforeend", `
      <tr>
        <td><span class="badge bg-secondary">${p.id}</span></td>
        <td>${escapeHtml(p.userName || "—")}</td>
        <td>${escapeHtml(p.category || "—")}</td>
        <td>${p.followersCount !== null ? Number(p.followersCount).toLocaleString() : "—"}</td>
      </tr>
    `);
  });
}

// ─────────────────────────────────────────────────────────────
// EDIT PROFILE BUTTON
// ─────────────────────────────────────────────────────────────
document.getElementById("editProfileBtn").addEventListener("click", () => {
  if (!myProfile) return;
  isEditing = true;

  // Pre-fill the form
  document.getElementById("profileIdHidden").value          = myProfile.id;
  document.getElementById("profileBio").value               = myProfile.bio || "";
  document.getElementById("profileCategoryInput").value     = myProfile.category || "";
  document.getElementById("profileFollowersInput").value    = myProfile.followersCount || "";
  document.getElementById("formTitle").textContent          = "Edit Your Profile";
  document.getElementById("cancelEditBtn").classList.remove("d-none");
});

// Cancel edit
document.getElementById("cancelEditBtn").addEventListener("click", () => {
  isEditing = false;
  document.getElementById("profileIdHidden").value       = "";
  document.getElementById("profileBio").value            = "";
  document.getElementById("profileCategoryInput").value  = "";
  document.getElementById("profileFollowersInput").value = "";
  document.getElementById("formTitle").textContent       = "Create Influencer Profile";
  document.getElementById("cancelEditBtn").classList.add("d-none");
});

// ─────────────────────────────────────────────────────────────
// SAVE PROFILE (Create or Update)
// ─────────────────────────────────────────────────────────────
document.getElementById("profileForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const id        = document.getElementById("profileIdHidden").value;
  const bio       = document.getElementById("profileBio").value.trim();
  const category  = document.getElementById("profileCategoryInput").value;
  const followers = document.getElementById("profileFollowersInput").value;

  // Build request body to match InfluencerProfileDto
  const body = {
    bio,
    category,
    followersCount: followers ? parseInt(followers) : null,
  };

  showSpinner("saveProfileSpinner");
  document.getElementById("saveProfileBtn").disabled = true;

  try {
    let savedProfile;

    if (id) {
      // Update: PUT /api/influencer-profiles/{id}
      const response = await api.put(`/api/influencer-profiles/${id}`, body);
      savedProfile = response.data;
      showAlert("alertBox", "Profile updated successfully!", "success");
    } else {
      // Create: POST /api/influencer-profiles
      const response = await api.post("/api/influencer-profiles", body);
      savedProfile = response.data;
      showAlert("alertBox", "Profile created successfully!", "success");
    }

    // Update localStorage profile ID
    localStorage.setItem("influencerProfileId", savedProfile.id);

    // Reset form & reload page data
    document.getElementById("cancelEditBtn").click();
    await loadProfilePage();

  } catch (error) {
    showAlert("formAlertBox", getErrorMessage(error), "danger");
  } finally {
    hideSpinner("saveProfileSpinner");
    document.getElementById("saveProfileBtn").disabled = false;
  }
});

// ─────────────────────────────────────────────────────────────
// DELETE PROFILE
// ─────────────────────────────────────────────────────────────
document.getElementById("deleteProfileBtn").addEventListener("click", () => {
  deleteProfileModal.show();
});

document.getElementById("confirmDeleteProfileBtn").addEventListener("click", async () => {
  if (!myProfile) return;

  showSpinner("delProfileSpinner");
  document.getElementById("confirmDeleteProfileBtn").disabled = true;

  try {
    // DELETE /api/influencer-profiles/{id}
    await api.delete(`/api/influencer-profiles/${myProfile.id}`);
    localStorage.removeItem("influencerProfileId");
    deleteProfileModal.hide();
    showAlert("alertBox", "Profile deleted.", "success");
    myProfile = null;
    await loadProfilePage();
  } catch (error) {
    showAlert("alertBox", getErrorMessage(error), "danger");
    deleteProfileModal.hide();
  } finally {
    hideSpinner("delProfileSpinner");
    document.getElementById("confirmDeleteProfileBtn").disabled = false;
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
loadProfilePage();
