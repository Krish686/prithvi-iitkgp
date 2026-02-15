// ===========================
// THEME SWITCHER
// ===========================
(function() {
    const themeBtn = document.getElementById('themeToggle');
    const html = document.documentElement;

    // 1. Load saved theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    html.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    // 2. Icon Updater
    function updateThemeIcon(theme) {
        if (!themeBtn) return;
        themeBtn.innerHTML = theme === 'light' 
            ? '<i class="fas fa-sun" aria-hidden="true"></i>' 
            : '<i class="fas fa-moon" aria-hidden="true"></i>';
    }

    // 3. Click Listener
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const current = html.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            html.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
            updateThemeIcon(next);

            // Dispatch event for Earth.js to pick up
            window.dispatchEvent(new CustomEvent('themeChanged', { detail: next }));
        });
    }
})();