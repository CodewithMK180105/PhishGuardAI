const API_BASE = "http://127.0.0.1:5000"; // Primary address
const CHECK_URL_ENDPOINT = `${API_BASE}/api/v1/public-predict`;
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
            console.log(`[PhishGuard AI] Bypassing scan for whitelisted domain: ${domain}`);
            return resolve(false);
          }
        } catch { }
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
      console.error(`[PhishGuard AI] API returned status ${response.status}`);
      return null;
    }

    const data = await response.json();
    // Map backend 'is_phishing' to extension 'unsafe' property
    return { unsafe: !!data.is_phishing };
  } catch (error) {
    console.error("[PhishGuard AI] Failed to reach backend:", error);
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
    newUrl.includes("localhost:3001") ||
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
    console.error("[PhishGuard AI] Background redirect failed:", err);
  }
});

/**
 * Listener for notifications and other messages.
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "notifyUnsafe") {
    try {
      chrome.notifications.create("", {
        type: "basic",
        iconUrl: "icons/icon-128.png",
        title: "Phishing Threat Blocked",
        message: `SafeRedirect Guard blocked an unsafe website:\n${request.url}`,
        priority: 2,
      }, () => {
        if (chrome.runtime.lastError) {
          console.error("[PhishGuard AI] Notification failed:", chrome.runtime.lastError);
        }
      });
      sendResponse({ success: true });
    } catch (err) {
      console.error("[PhishGuard AI] Notification error:", err);
      sendResponse({ success: false, error: err.message });
    }
  }

  // Handle check request from content script
  if (request.action === "checkUrlBackground") {
    checkUrl(request.url).then(result => {
      try {
        sendResponse(result || { unsafe: false });
      } catch {
        // Port might be closed, ignore
      }
    }).catch((err) => {
      try {
        sendResponse({ unsafe: false, error: err.message });
      } catch {}
    });
    return true; // Keep channel open for async response
  }

  // Handle whitelisting a domain (from "Proceed Anyway")
  if (request.action === "whitelistDomain") {
    try {
      if (!request.url) throw new Error("No URL provided");
      const domain = new URL(request.url).hostname;
      chrome.storage.local.get({ whitelistedDomains: [] }, (result) => {
        const list = result.whitelistedDomains;
        if (!list.includes(domain)) {
          list.push(domain);
          chrome.storage.local.set({ whitelistedDomains: list }, () => {
             console.log(`[PhishGuard AI] Whitelisted domain: ${domain}`);
             try { sendResponse({ success: true }); } catch {}
          });
        } else {
          try { sendResponse({ success: true }); } catch {}
        }
      });
    } catch (err) {
      console.error("[SafeRedirect Guard] Whitelist error:", err);
      try { sendResponse({ success: false, error: err.message }); } catch {}
    }
    return true; // Keep channel open
  }

  // If action was not recognized, we still need to potentially close the channel if it was opened
  // but here we just return false (default) if no return true was hit.
  return false;
});

/**
 * Clean up tab history when a tab is closed.
 */
chrome.tabs.onRemoved.addListener((tabId) => {
  delete tabHistory[tabId];
});