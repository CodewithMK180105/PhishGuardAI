async function checkUrl(url) {
    try {
        const response = await fetch("http://localhost:3000/api/check-url", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ url }),
        });

        if (!response.ok) return { unsafe: false }; // Fail open if API is down
        return await response.json();
    } catch (error) {
        console.error("Check failed:", error);
        return { unsafe: false };
    }
}

function getParams() {
    const params = new URLSearchParams(window.location.search);
    let unsafeUrl = params.get('url');
    let referrer = params.get('ref');
    let mode = params.get('mode');

    // Fallback for unsafeUrl
    if (!unsafeUrl && window.location.href.includes('url=')) {
        const parts = window.location.href.split('url=')[1].split('&');
        unsafeUrl = parts[0];
    }

    return {
        unsafeUrl: unsafeUrl ? decodeURIComponent(unsafeUrl) : null,
        referrer: referrer ? decodeURIComponent(referrer) : null,
        mode: mode || 'blocked'
    };
}

function typeUrl(element, text) {
    let i = 0;
    element.textContent = '';
    const speed = 15;

    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    type();
}

async function init() {
    const { unsafeUrl, mode } = getParams();
    const scanningView = document.getElementById('scanning-view');
    const blockedView = document.getElementById('blocked-view');
    const urlDisplay = document.getElementById('url-display');

    if (!unsafeUrl) {
        scanningView.style.display = 'none';
        blockedView.style.display = 'block';
        urlDisplay.textContent = 'No URL provided';
        return;
    }

    if (mode === 'checking') {
        const result = await checkUrl(unsafeUrl);
        
        if (result.unsafe) {
            // Show blocked UI
            scanningView.style.display = 'none';
            blockedView.style.display = 'block';
            setTimeout(() => typeUrl(urlDisplay, unsafeUrl), 100);

            // Trigger notification via background script (optional but good)
            chrome.runtime.sendMessage({
                action: "notifyUnsafe",
                url: unsafeUrl
            });
        } else {
            // Safe! Redirect back with a "safe" flag
            const safeUrl = unsafeUrl.includes('?') 
                ? `${unsafeUrl}&pg_safe=1` 
                : `${unsafeUrl}?pg_safe=1`;
            window.location.href = safeUrl;
        }
    } else {
        // Normal blocked mode (already checked)
        scanningView.style.display = 'none';
        blockedView.style.display = 'block';
        setTimeout(() => typeUrl(urlDisplay, unsafeUrl), 100);
    }

    // Button Listeners
    document.getElementById('proceed-btn').addEventListener('click', (e) => {
        e.preventDefault();
        if (confirm("WARNING: Proceeding is highly dangerous. Are you absolutely sure?")) {
            // Whitelist this domain so they aren't blocked again in the future
            chrome.runtime.sendMessage({
                action: "whitelistDomain",
                url: unsafeUrl
            });

            // Immediately redirect with the 'pg_safe' flag to bypass the 2-click issue
            const separator = unsafeUrl.includes('?') ? '&' : '?';
            const safeUrl = `${unsafeUrl}${separator}pg_safe=1`;
            window.open(safeUrl, '_blank');
        }
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
