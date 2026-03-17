// SafeRedirect Guard — Background Service Worker
// Intercepts navigations and checks URLs against the backend API

const API_BASE = "http://localhost:3000";
const CHECK_URL_ENDPOINT = `${API_BASE}/api/check-url`;
const BLOCKED_PAGE = chrome.runtime.getURL("blocked.html");

// In-memory history of the last known safe URL per tab
const tabHistory = {};

/**
 * Check if protection is enabled via chrome.storage.local.
 * Defaults to true if not set.
 */
async function isProtectionEnabled() {
  return new Promise((resolve) => {
    chrome.storage.local.get({ protectionEnabled: true }, (result) => {
      resolve(result.protectionEnabled);
    });
  });
}

/**
 * Send a URL to the backend for safety checking.
 * Returns { unsafe: boolean } or null on error.
 */
async function checkUrl(url) {
  try {
    const response = await fetch(CHECK_URL_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url }),
    });

    if (!response.ok) {
      console.error(`[SafeRedirect Guard] API returned status ${response.status}`);
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error("[SafeRedirect Guard] Failed to reach backend:", error);
    return null;
  }
}

/**
 * Intercept all main-frame navigations.
 */
chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
  // Only intercept main frame navigations
  if (details.frameId !== 0) return;

  const tabId = details.tabId;
  const newUrl = details.url;

  // Skip chrome://, extension internal URLs, and our dashboard
  if (
    newUrl.startsWith("chrome://") || 
    newUrl.startsWith("chrome-extension://") ||
    newUrl.includes("localhost:3000") ||
    newUrl.includes("pg_safe=1") // Skip if already marked safe
  ) {
    return;
  }

  // Check if protection is enabled
  const enabled = await isProtectionEnabled();
  if (!enabled) return;

  // REDIRECT IMMEDIATELY to the checking page to stop the original navigation
  // This prevents the flickering or partial loading of the phishing site.
  try {
    const checkingUrl = `${BLOCKED_PAGE}?url=${encodeURIComponent(newUrl)}&mode=checking`;
    await chrome.tabs.update(tabId, { url: checkingUrl });
  } catch (err) {
    console.error("[SafeRedirect Guard] Failed to redirect to check page:", err);
  }
});

/**
 * Listener for notifications and other messages.
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "notifyUnsafe") {
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icons/icon-128.png",
      title: "Phishing Threat Blocked",
      message: `SafeRedirect Guard blocked an unsafe website:\n${request.url}`,
      priority: 2,
    });
  }

  // Handle check request from content script
  if (request.action === "checkUrlBackground") {
    checkUrl(request.url).then(result => {
      sendResponse(result);
    }).catch(() => {
      sendResponse({ unsafe: false });
    });
    return true; // Keep channel open for async response
  }
});

/**
 * Clean up tab history when a tab is closed.
 */
chrome.tabs.onRemoved.addListener((tabId) => {
  delete tabHistory[tabId];
});