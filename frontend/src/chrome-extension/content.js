// PhishGuard SafeRedirect — Robust In-Page Scanning overlay
// Uses Shadow DOM and Capture-phase listeners for maximum reliability

(function () {
    if (window.hasPhishGuardInit) return;
    window.hasPhishGuardInit = true;

    console.log("[PhishGuard] Content Script Loaded — Monitoring Links");

    let scannerOverlay = null;

    function showOverlay(url) {
        if (scannerOverlay) return;

        // Create container
        const container = document.createElement('div');
        container.id = 'phishguard-scanner-root';
        container.style.cssText = 'all: initial; position: fixed; top: 0; left: 0; z-index: 2147483647; width: 0; height: 0;';
        document.documentElement.appendChild(container);

        // Attach Shadow DOM to isolate styles
        const shadow = container.attachShadow({ mode: 'closed' });

        // Dynamic Styles for the Overlay
        const style = document.createElement('style');
        style.textContent = `
            :host {
                all: initial;
            }
            .overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100vw;
                height: 100vh;
                background: rgba(8, 10, 15, 0.9);
                backdrop-filter: blur(16px);
                -webkit-backdrop-filter: blur(16px);
                display: flex;
                align-items: center;
                justify-content: center;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                color: #ffffff;
                z-index: 2147483647;
                opacity: 0;
                transition: opacity 0.3s ease-out;
                pointer-events: all;
            }
            .container {
                text-align: center;
                padding: 3.5rem;
                background: rgba(255, 255, 255, 0.03);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 40px;
                box-shadow: 0 40px 100px -20px rgba(0, 0, 0, 0.8);
                max-width: 480px;
                width: 90%;
            }
            .ring {
                width: 72px;
                height: 72px;
                border: 5px solid rgba(255, 255, 255, 0.1);
                border-top: 5px solid #3b82f6;
                border-radius: 50%;
                animation: spin 0.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
                margin: 0 auto 2.5rem;
            }
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
            .title {
                font-size: 1.75rem;
                font-weight: 700;
                margin-bottom: 1rem;
                letter-spacing: -0.04em;
            }
            .status {
                font-size: 1.125rem;
                color: #94a3b8;
                line-height: 1.6;
            }
            .url-box {
                margin-top: 2rem;
                padding: 0.75rem 1rem;
                background: rgba(0,0,0,0.3);
                border-radius: 12px;
                font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
                font-size: 0.825rem;
                color: #64748b;
                word-break: break-all;
                border: 1px solid rgba(255,255,255,0.05);
            }
        `;

        const overlayDiv = document.createElement('div');
        overlayDiv.className = 'overlay';
        overlayDiv.innerHTML = `
            <div class="container">
                <div class="ring"></div>
                <div class="title">PhishGuard Intelligence</div>
                <div class="status">Performing neural real-time link analysis...</div>
                <div class="url-box">${url}</div>
            </div>
        `;

        shadow.appendChild(style);
        shadow.appendChild(overlayDiv);

        // Force reflow and fade in
        requestAnimationFrame(() => {
            overlayDiv.style.opacity = '1';
        });

        scannerOverlay = container;
    }

    function removeOverlay() {
        if (!scannerOverlay) return;
        scannerOverlay.remove();
        scannerOverlay = null;
    }

    // Capture all clicks on the document
    document.addEventListener('click', async (e) => {
        // Defensive check for extension context
        if (!chrome.runtime?.id) return;

        // Use composedPath to find the link (handles Shadow DOM elements)
        const path = e.composedPath();
        const link = path.find(el => el && el.tagName === 'A');

        if (!link || !link.href) return;

        const url = link.href;
        const targetAttr = link.getAttribute('target');

        // Internal filters
        if (
            url.startsWith('chrome') ||
            url.startsWith('javascript') ||
            url.startsWith('mailto:') ||
            url.startsWith('tel:') ||
            url.includes('pg_safe=1') ||
            url.includes('localhost:3001') ||
            url === window.location.href + '#' ||
            url === window.location.href
        ) {
            return;
        }

        // Intercept it!
        e.preventDefault();
        e.stopPropagation();

        showOverlay(url);

        try {
            const response = await chrome.runtime.sendMessage({
                action: "checkUrlBackground",
                url: url
            }).catch(err => {
                // If the background script is not ready or context is invalidated
                console.warn("[PhishGuard] Background check failed or context invalidated:", err.message);
                return { unsafe: false }; 
            });

            if (response && response.unsafe) {
                // REDIRECT TO WARNING
                const blockedPage = chrome.runtime.getURL("blocked.html");
                window.location.href = `${blockedPage}?url=${encodeURIComponent(url)}&mode=blocked`;
            } else {
                // SAFE - FADE OUT AND NAVIGATE
                setTimeout(() => {
                    try {
                        removeOverlay();
                        
                        const urlObj = new URL(url);
                        urlObj.searchParams.set('pg_safe', '1');
                        const finalUrl = urlObj.toString();

                        if (targetAttr === '_blank') {
                            window.open(finalUrl, '_blank');
                        } else {
                            window.location.href = finalUrl;
                        }
                    } catch (innerErr) {
                        console.error("[PhishGuard] Navigation failed:", innerErr);
                        window.location.href = url; // Hard fallback
                    }
                }, 800);
            }
        } catch (err) {
            console.error("[PhishGuard] Extension failed during link scan:", err);
            removeOverlay();
            // Final fallback to ensure the user isn't stuck
            if (url) window.location.href = url;
        }
    }, true); // Capture phase is critical
})();
