// =========================================
// PORTFOLIO INTERACTIVE SCRIPT WITH BUTTON HANDLERS
// =========================================

document.addEventListener('DOMContentLoaded', function() {
    // Initialize Lucide icons safely (don't break buttons if CDN is unavailable)
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Track GitHub profile links (not specific project repo links) so Quick Admin updates work safely
    document.querySelectorAll('a[href="https://github.com/MrRDJ3110"], a[href="https://github.com/MrRDJ3110/"]').forEach(link => {
        link.dataset.githubLink = 'true';
    });

    const STORAGE_KEY = 'portfolioAdminConfig';
    const DEFAULT_SUBTITLE = 'Computer Science Student | AI Enthusiast | Developer';
    const DEFAULT_GITHUB_URL = 'https://github.com/MrRDJ3110';

    function loadSavedConfig() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (err) {
            return {};
        }
    }

    function saveConfig(partial) {
        try {
            const merged = Object.assign({}, loadSavedConfig(), partial);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch (err) {
            // Ignore storage errors (e.g., restricted browser contexts)
        }
    }

    function applySubtitle(subtitle) {
        const heroSubtitle = document.querySelector('.hero-subtitle');
        if (!heroSubtitle) return;
        const tagline = document.createElement('span');
        tagline.className = 'tagline';
        tagline.textContent = subtitle;
        heroSubtitle.replaceChildren(tagline);
    }

    function applyGitHubUrl(url) {
        document.querySelectorAll('a[data-github-link="true"]').forEach(link => {
            link.href = url;
        });
    }

    // Apply previously saved admin settings on page load
    const initialConfig = loadSavedConfig();
    if (initialConfig.heroSubtitle) {
        applySubtitle(initialConfig.heroSubtitle);
    }
    if (initialConfig.githubUrl) {
        applyGitHubUrl(initialConfig.githubUrl);
    }

    // =========================================
    // SMOOTH SCROLL FUNCTION
    // =========================================

    // Smooth scroll to section
    function smoothScrollToSection(sectionId) {
        const element = document.querySelector(sectionId);
        if (element) {
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    }

    // =========================================
    // BUTTON HANDLERS
    // =========================================

    let activeEscapeHandler = null;

    function closeQuickAdminPanel() {
        const currentPanel = document.getElementById('quickAdminPanel');
        if (currentPanel) {
            currentPanel.remove();
        }
        const currentLogin = document.getElementById('adminLoginPanel');
        if (currentLogin) {
            currentLogin.remove();
        }
        if (activeEscapeHandler) {
            document.removeEventListener('keydown', activeEscapeHandler);
            activeEscapeHandler = null;
        }
    }

    function bindEscapeClose() {
        if (activeEscapeHandler) {
            document.removeEventListener('keydown', activeEscapeHandler);
        }
        activeEscapeHandler = function(e) {
            if (e.key === 'Escape') {
                closeQuickAdminPanel();
            }
        };
        document.addEventListener('keydown', activeEscapeHandler);
    }

    // Initialize button click handlers
    function initButtonHandlers() {
        // "Explore My Projects" button
        const exploreBtn = document.querySelector('.hero-buttons .btn-primary');
        if (exploreBtn) {
            exploreBtn.addEventListener('click', function(e) {
                e.preventDefault();
                smoothScrollToSection('#projects');
            });
        }

        // "Contact Me" button
        const contactBtn = document.querySelector('.hero-buttons .btn-secondary');
        if (contactBtn) {
            contactBtn.addEventListener('click', function(e) {
                e.preventDefault();
                smoothScrollToSection('#contact');
            });
        }

        // Admin panel button (single click toggles login/panel)
        const adminButton = document.getElementById('adminButton');
        if (adminButton) {
            adminButton.addEventListener('click', function() {
                if (document.getElementById('quickAdminPanel') || document.getElementById('adminLoginPanel')) {
                    closeQuickAdminPanel();
                } else if (window.AdminAuth && window.AdminAuth.isUnlocked()) {
                    showAdminPanel();
                } else {
                    showAdminLogin();
                }
            });
        }
    }

    // Escape HTML attribute value for safe insertion
    function escapeAttr(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    // =========================================
    // ADMIN LOGIN MODAL
    // =========================================

    function showAdminLogin() {
        closeQuickAdminPanel();

        const loginHTML = `
            <div id="adminLoginPanel" style="
                position: fixed;
                top: 20px;
                right: 20px;
                background: var(--bg-secondary);
                border: 1px solid var(--border-color);
                border-radius: 12px;
                padding: 1.5rem;
                z-index: 9999;
                width: 310px;
                font-family: 'Inter', sans-serif;
                box-shadow: 0 10px 40px rgba(0,0,0,0.6);
            ">
                <button id="closeAdminLogin" type="button" aria-label="Close login dialog" style="
                    position: absolute;
                    top: 12px;
                    right: 12px;
                    background: transparent;
                    border: none;
                    color: var(--text-secondary);
                    font-size: 1.25rem;
                    cursor: pointer;
                    width: 28px;
                    height: 28px;
                ">✕</button>

                <div style="text-align: center; margin-bottom: 1.25rem;">
                    <img src="profile.jpg" alt="Rushikesh Jadhav" class="admin-avatar-lg">
                    <h3 style="
                        margin: 0 0 0.25rem;
                        font-size: 1.15rem;
                        color: var(--text-primary);
                        font-family: 'Orbitron', sans-serif;
                    ">🔒 Admin Login</h3>
                    <p style="margin: 0; font-size: 0.8rem; color: var(--text-secondary);">Rushikesh Jadhav</p>
                </div>

                <form id="adminLoginForm" autocomplete="off">
                    <div style="margin-bottom: 0.75rem;">
                        <label for="adminPasswordInput" style="display: block; margin-bottom: 0.4rem; color: var(--text-secondary); font-size: 0.8rem;">Password</label>
                        <div style="position: relative; display: flex; align-items: center;">
                            <input type="password" id="adminPasswordInput" placeholder="Enter admin password" required style="
                                width: 100%;
                                padding: 0.55rem 2.25rem 0.55rem 0.65rem;
                                background: var(--bg-tertiary);
                                border: 1px solid var(--border-color);
                                border-radius: 6px;
                                color: var(--text-primary);
                                font-size: 0.875rem;
                            ">
                            <button id="toggleAdminPassword" type="button" aria-label="Show password" style="
                                position: absolute;
                                right: 6px;
                                background: transparent;
                                border: none;
                                color: var(--text-secondary);
                                cursor: pointer;
                                font-size: 0.9rem;
                                padding: 0.2rem;
                            ">👁</button>
                        </div>
                    </div>

                    <p id="adminLoginError" style="
                        display: none;
                        margin: 0 0 0.75rem;
                        font-size: 0.78rem;
                        color: var(--accent-bright);
                    ">Incorrect password. Please try again.</p>

                    <div style="display: flex; gap: 0.75rem;">
                        <button type="submit" style="
                            flex: 1;
                            background: var(--accent-primary);
                            color: white;
                            border: none;
                            padding: 0.55rem;
                            border-radius: 6px;
                            font-size: 0.82rem;
                            font-weight: 500;
                            cursor: pointer;
                        ">Unlock</button>
                        <button id="cancelAdminLogin" type="button" style="
                            flex: 1;
                            background: transparent;
                            color: var(--text-secondary);
                            border: 1px solid var(--border-color);
                            padding: 0.55rem;
                            border-radius: 6px;
                            font-size: 0.82rem;
                            cursor: pointer;
                        ">Cancel</button>
                    </div>
                </form>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', loginHTML);
        bindEscapeClose();

        const form = document.getElementById('adminLoginForm');
        const passwordInput = document.getElementById('adminPasswordInput');
        const toggleBtn = document.getElementById('toggleAdminPassword');
        const errorEl = document.getElementById('adminLoginError');
        const closeBtn = document.getElementById('closeAdminLogin');
        const cancelBtn = document.getElementById('cancelAdminLogin');

        passwordInput.focus();

        toggleBtn.addEventListener('click', function() {
            const isPassword = passwordInput.type === 'password';
            passwordInput.type = isPassword ? 'text' : 'password';
            toggleBtn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
        });

        closeBtn.addEventListener('click', closeQuickAdminPanel);
        cancelBtn.addEventListener('click', closeQuickAdminPanel);

        form.addEventListener('submit', function(e) {
            e.preventDefault();
            if (window.AdminAuth && window.AdminAuth.verify(passwordInput.value)) {
                window.AdminAuth.setUnlocked(true);
                showAdminPanel();
            } else {
                errorEl.style.display = 'block';
                passwordInput.value = '';
                passwordInput.focus();
            }
        });
    }

    // =========================================
    // ADMIN PANEL FUNCTIONALITY
    // =========================================

    // Show admin panel function
    function showAdminPanel() {
        const saved = loadSavedConfig();
        const taglineEl = document.querySelector('.hero-subtitle .tagline');
        const currentSubtitle = saved.heroSubtitle ||
            (taglineEl ? taglineEl.textContent.replace(/\s+/g, ' ').trim() : DEFAULT_SUBTITLE);
        const firstGitHubLink = document.querySelector('a[data-github-link="true"]');
        const currentGitHub = saved.githubUrl ||
            (firstGitHubLink ? firstGitHubLink.href : DEFAULT_GITHUB_URL);

        const panelHTML = `
            <div id="quickAdminPanel" style="
                position: fixed;
                top: 20px;
                right: 20px;
                background: var(--bg-secondary);
                border: 1px solid var(--border-color);
                border-radius: 12px;
                padding: 1.5rem;
                z-index: 9999;
                width: 320px;
                max-height: 90vh;
                overflow-y: auto;
                font-family: 'Inter', sans-serif;
                box-shadow: 0 10px 40px rgba(0,0,0,0.6);
            ">
                <div style="
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 0.75rem;
                    margin-bottom: 1.25rem;
                    padding-bottom: 1rem;
                    border-bottom: 1px solid var(--border-color);
                ">
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                        <img src="profile.jpg" alt="Rushikesh Jadhav" class="admin-avatar">
                        <div>
                            <h3 style="
                                margin: 0;
                                font-size: 1.05rem;
                                color: var(--text-primary);
                                font-family: 'Orbitron', sans-serif;
                            ">Quick Admin</h3>
                            <div style="font-size: 0.72rem; color: var(--text-secondary);">Rushikesh Jadhav</div>
                        </div>
                    </div>
                    <button id="closeQuickAdmin" type="button" aria-label="Close admin panel" style="
                        background: transparent;
                        border: none;
                        color: var(--text-secondary);
                        font-size: 1.25rem;
                        cursor: pointer;
                        padding: 0;
                        width: 28px;
                        height: 28px;
                    ">✕</button>
                </div>

                <div style="margin-bottom: 1rem;">
                    <label for="quickSubtitle" style="display: block; margin-bottom: 0.4rem; color: var(--text-secondary); font-size: 0.8rem;">Hero Subtitle</label>
                    <input type="text" id="quickSubtitle" style="
                        width: 100%;
                        padding: 0.5rem;
                        background: var(--bg-tertiary);
                        border: 1px solid var(--border-color);
                        border-radius: 6px;
                        color: var(--text-primary);
                        font-size: 0.85rem;
                    " value="${escapeAttr(currentSubtitle)}">
                </div>

                <div style="margin-bottom: 1rem;">
                    <label for="quickGitHub" style="display: block; margin-bottom: 0.4rem; color: var(--text-secondary); font-size: 0.8rem;">GitHub URL</label>
                    <input type="url" id="quickGitHub" style="
                        width: 100%;
                        padding: 0.5rem;
                        background: var(--bg-tertiary);
                        border: 1px solid var(--border-color);
                        border-radius: 6px;
                        color: var(--text-primary);
                        font-size: 0.85rem;
                    " value="${escapeAttr(currentGitHub)}">
                </div>

                <div style="margin-bottom: 1rem;">
                    <label for="quickNewPassword" style="display: block; margin-bottom: 0.4rem; color: var(--text-secondary); font-size: 0.8rem;">New Password (optional, min 4 chars)</label>
                    <input type="password" id="quickNewPassword" autocomplete="new-password" placeholder="Leave blank to keep current" style="
                        width: 100%;
                        padding: 0.5rem;
                        background: var(--bg-tertiary);
                        border: 1px solid var(--border-color);
                        border-radius: 6px;
                        color: var(--text-primary);
                        font-size: 0.85rem;
                    ">
                    <p id="quickPasswordError" style="display: none; margin: 0.35rem 0 0; font-size: 0.75rem; color: var(--accent-bright);">Password must be at least 4 characters.</p>
                </div>

                <div style="margin-bottom: 0.75rem; display: flex; gap: 0.6rem;">
                    <button id="quickSave" type="button" style="
                        flex: 1;
                        background: var(--accent-primary);
                        color: white;
                        border: none;
                        padding: 0.5rem;
                        border-radius: 6px;
                        font-size: 0.8rem;
                        font-weight: 500;
                        cursor: pointer;
                    ">Save</button>
                    <button id="quickLock" type="button" style="
                        background: transparent;
                        color: var(--warning);
                        border: 1px solid var(--border-color);
                        padding: 0.5rem 0.75rem;
                        border-radius: 6px;
                        font-size: 0.8rem;
                        cursor: pointer;
                    ">🔒 Lock</button>
                    <button id="quickCancel" type="button" style="
                        background: transparent;
                        color: var(--text-secondary);
                        border: 1px solid var(--border-color);
                        padding: 0.5rem 0.75rem;
                        border-radius: 6px;
                        font-size: 0.8rem;
                        cursor: pointer;
                    ">Cancel</button>
                </div>

                <a href="admin-panel.html" style="
                    display: block;
                    text-align: center;
                    font-size: 0.78rem;
                    color: var(--accent-tertiary);
                    text-decoration: none;
                    padding-top: 0.5rem;
                    border-top: 1px solid var(--border-color);
                ">Open Full Admin Panel →</a>
            </div>
        `;

        // Remove existing panel
        closeQuickAdminPanel();
        document.body.insertAdjacentHTML('beforeend', panelHTML);

        // Initialize panel event listeners
        initQuickAdminPanel();
    }

    // Initialize quick admin panel event listeners
    function initQuickAdminPanel() {
        const panel = document.getElementById('quickAdminPanel');
        const closeBtn = document.getElementById('closeQuickAdmin');
        const saveBtn = document.getElementById('quickSave');
        const lockBtn = document.getElementById('quickLock');
        const cancelBtn = document.getElementById('quickCancel');
        const newPasswordInput = document.getElementById('quickNewPassword');
        const passwordError = document.getElementById('quickPasswordError');

        bindEscapeClose();

        closeBtn.addEventListener('click', closeQuickAdminPanel);
        cancelBtn.addEventListener('click', closeQuickAdminPanel);

        lockBtn.addEventListener('click', function() {
            if (window.AdminAuth) {
                window.AdminAuth.setUnlocked(false);
            }
            closeQuickAdminPanel();
            showSaveFeedback('🔒 Admin panel locked');
        });

        saveBtn.addEventListener('click', function() {
            const subtitleInput = document.getElementById('quickSubtitle');
            const githubInput = document.getElementById('quickGitHub');
            const newPassword = newPasswordInput.value;

            if (newPassword.length > 0 && newPassword.length < 4) {
                passwordError.style.display = 'block';
                newPasswordInput.focus();
                return;
            }
            passwordError.style.display = 'none';

            const newSubtitle = subtitleInput.value.trim() || DEFAULT_SUBTITLE;
            const newGitHub = githubInput.value.trim() || DEFAULT_GITHUB_URL;

            applySubtitle(newSubtitle);
            applyGitHubUrl(newGitHub);
            saveConfig({
                heroSubtitle: newSubtitle,
                githubUrl: newGitHub
            });

            let message = '✅ Settings saved successfully!';
            if (newPassword.length >= 4 && window.AdminAuth && window.AdminAuth.setPassword(newPassword)) {
                newPasswordInput.value = '';
                message = '✅ Settings & password saved!';
            }

            showSaveFeedback(message);
            setTimeout(() => {
                if (panel.isConnected) {
                    closeQuickAdminPanel();
                }
            }, 2000);
        });
    }

    // Show save feedback
    function showSaveFeedback(message) {
        const feedback = document.createElement('div');
        feedback.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: var(--success);
            color: var(--bg-primary);
            padding: 0.75rem 1.25rem;
            border-radius: 6px;
            font-size: 0.875rem;
            font-weight: 500;
            z-index: 9999;
            font-family: 'Inter', sans-serif;
            box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        `;
        feedback.textContent = message || '✅ Settings saved successfully!';
        document.body.appendChild(feedback);

        setTimeout(() => {
            feedback.remove();
        }, 3000);
    }

    // =========================================
    // INITIALIZE EVERYTHING
    // =========================================

    // Initialize button handlers
    initButtonHandlers();
});