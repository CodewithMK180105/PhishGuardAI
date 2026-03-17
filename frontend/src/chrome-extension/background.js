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
async function isProtectionEnabled(url = null) {
  return new Promise((resolve) => {
    chrome.storage.local.get({ protectionEnabled: true, whitelistedDomains: [] }, (result) => {
      if (!result.protectionEnabled) return resolve(false);
      
      if (url) {
        try {
          const domain = new URL(url).hostname;
          if (result.whitelistedDomains.includes(domain)) {
            console.log(`[SafeRedirect Guard] Bypassing scan for whitelisted domain: ${domain}`);
            return resolve(false);
          }
        } catch (_e) {}
      }
      
      resolve(true);
    });
  });
}

/**
 * Send a URL to the backend for safety checking.
 * Returns { unsafe: boolean } or null on error.
 */
async function checkUrl(url) {
  // Check whitelist first
  const enabled = await isProtectionEnabled(url);
  if (!enabled) return { unsafe: false };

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

  // Check if protection is enabled (or domain whitelisted)
  const enabled = await isProtectionEnabled(newUrl);
  if (!enabled) return;

  // REDIRECT IMMEDIATELY for address bar entries or direct navigations
  // If the navigation didn't come from a verified link scan (pg_safe=1)
  try {
    const checkingUrl = `${BLOCKED_PAGE}?url=${encodeURIComponent(newUrl)}&mode=checking`;
    await chrome.tabs.update(tabId, { url: checkingUrl });
  } catch (err) {
    console.error("[SafeRedirect Guard] Background redirect failed:", err);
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

  // Handle whitelisting a domain (from "Proceed Anyway")
  if (request.action === "whitelistDomain") {
    try {
      const domain = new URL(request.url).hostname;
      chrome.storage.local.get({ whitelistedDomains: [] }, (result) => {
        const list = result.whitelistedDomains;
        if (!list.includes(domain)) {
          list.push(domain);
          chrome.storage.local.set({ whitelistedDomains: list }, () => {
             console.log(`[SafeRedirect Guard] Whitelisted domain: ${domain}`);
             sendResponse({ success: true });
          });
        } else {
          sendResponse({ success: true });
        }
      });
    } catch (_e) {
      sendResponse({ success: false });
    }
    return true; // Keep channel open
  }
});

/**
 * Clean up tab history when a tab is closed.
 */
chrome.tabs.onRemoved.addListener((tabId) => {
  delete tabHistory[tabId];
});