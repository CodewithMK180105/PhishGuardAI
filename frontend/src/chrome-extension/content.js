// PhishGuard SafeRedirect — In-Page Scanning Overlay
// Intercepts link clicks and displays a premium scanning animation

(function() {
    // 1. Helper to create the overlay
    function createScannerOverlay() {
        const overlay = document.createElement('div');
        overlay.id = 'phishguard-scanner-overlay';
        overlay.innerHTML = `
            <style>
                #phishguard-scanner-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100vw;
                    height: 100vh;
                    background: rgba(15, 23, 42, 0.7);
                    backdrop-filter: blur(8px);
                    z-index: 2147483647;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-family: 'Inter', -apple-system, sans-serif;
                    color: #f8fafc;
                    animation: ph-fadeIn 0.3s ease-out;
                }

                .ph-container {
                    text-align: center;
                    padding: 2rem;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 24px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
                }

                .ph-ring {
                    width: 60px;
                    height: 60px;
                    border: 4px solid rgba(255, 255, 255, 0.1);
                    border-top: 4px solid #3b82f6;
                    border-radius: 50%;
                    animation: ph-spin 0.8s linear infinite;
                    margin: 0 auto 1.5rem;
                }

                @keyframes ph-spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }

                @keyframes ph-fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                .ph-title {
                    font-size: 1.25rem;
                    font-weight: 700;
                    margin-bottom: 0.5rem;
                }

                .ph-status {
                    font-size: 0.875rem;
                    color: #94a3b8;
                }
            </style>
            <div class="ph-container">
                <div class="ph-ring"></div>
                <div class="ph-title">PhishGuard Scanner</div>
                <div class="ph-status">Analyzing destination for threats...</div>
            </div>
        `;
        return overlay;
    }

    // 2. Intercept Click
    document.addEventListener('click', async (e) => {
        const link = e.target.closest('a');
        if (!link) return;

        const url = link.href;

        // Skip internal/chrome/already marked safe URLs
        if (
            !url || 
            url.startsWith('chrome') || 
            url.startsWith('javascript') ||
            url.includes('pg_safe=1') ||
            url.includes('localhost:3000') ||
            url === window.location.href + '#'
        ) {
            return;
        }

        // Potential navigation detected!
        e.preventDefault();
        e.stopPropagation();

        // Show overlay
        const overlay = createScannerOverlay();
        document.body.appendChild(overlay);

        // Ask background script to check the URL
        try {
            const response = await chrome.runtime.sendMessage({
                action: "checkUrlBackground",
                url: url
            });

            if (response && response.unsafe) {
                // If unsafe, it will be handled by the background script redirecting 
                // OR we can just redirect manually to blocked.html here.
                const blockedPage = chrome.runtime.getURL("blocked.html");
                window.location.href = `${blockedPage}?url=${encodeURIComponent(url)}&mode=blocked`;
            } else {
                // Safe! Remove overlay and navigate
                overlay.style.opacity = '0';
                setTimeout(() => {
                    overlay.remove();
                    // Mark as safe to prevent re-scan in this session
                    const safeUrl = url.includes('?') ? `${url}&pg_safe=1` : `${url}?pg_safe=1`;
                    window.location.href = safeUrl;
                }, 300);
            }
        } catch (err) {
            console.error("[PhishGuard] Extension error during scan:", err);
            overlay.remove();
            window.location.href = url; // Fail open
        }
    }, true); // Use capture phase to intercept early
})();
