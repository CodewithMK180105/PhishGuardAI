// SafeRedirect Guard — Popup Script
// Manages the protection toggle and persists state via chrome.storage.local

const toggle = document.getElementById("protectionToggle");
const statusText = document.getElementById("statusText");
const shieldIcon = document.getElementById("shieldIcon");

/**
 * Update the UI to reflect the current protection state.
 */
function updateUI(enabled) {
  if (enabled) {
    statusText.textContent = "Protection Active";
    statusText.className = "status-text active";
    shieldIcon.className = "shield-icon active";
  } else {
    statusText.textContent = "Protection Disabled";
    statusText.className = "status-text inactive";
    shieldIcon.className = "shield-icon inactive";
  }
}

// Load the saved state on popup open
chrome.storage.local.get({ protectionEnabled: true }, (result) => {
  toggle.checked = result.protectionEnabled;
  updateUI(result.protectionEnabled);
});

// Handle toggle changes
toggle.addEventListener("change", () => {
  const enabled = toggle.checked;
  chrome.storage.local.set({ protectionEnabled: enabled });
  updateUI(enabled);
});