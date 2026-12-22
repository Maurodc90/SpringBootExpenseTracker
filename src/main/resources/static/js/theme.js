// ===== Theme: follows the device until the user picks a theme with the button =====

const THEME_KEY = "theme";

const SUN_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

/**
 * Reads the theme the user picked earlier.
 *
 * @returns {string|null} "light", "dark", or null when nothing was saved
 */
function getSavedTheme() {
    try {
        const saved = localStorage.getItem(THEME_KEY);
        return saved === "light" || saved === "dark" ? saved : null;
    } catch (error) {
        return null;
    }
}

/**
 * Decides which theme to show: the saved choice, otherwise the device setting.
 *
 * @returns {string} "light" or "dark"
 */
function getCurrentTheme() {
    const saved = getSavedTheme();
    if (saved !== null) {
        return saved;
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * Puts the theme class on the page and updates the toggle button, if the page has one.
 *
 * @param {string} theme "light" or "dark"
 */
function applyTheme(theme) {
    document.body.classList.remove("light", "dark");
    document.body.classList.add(theme);

    const button = document.getElementById("theme-button");
    if (button !== null) {
        button.innerHTML = theme === "dark" ? SUN_ICON : MOON_ICON;
        button.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    }
}

// Runs at the top of <body>, so the right colours show before anything is drawn
applyTheme(getCurrentTheme());

document.addEventListener("DOMContentLoaded", () => {
    applyTheme(getCurrentTheme());

    const button = document.getElementById("theme-button");
    if (button !== null) {
        button.addEventListener("click", () => {
            const next = getCurrentTheme() === "dark" ? "light" : "dark";
            try {
                localStorage.setItem(THEME_KEY, next);
            } catch (error) {
                // Storage blocked: the theme still changes, it just is not remembered
            }
            applyTheme(next);
        });
    }
});

// When the device switches between light and dark and the user has not chosen, follow it
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (getSavedTheme() === null) {
        applyTheme(getCurrentTheme());
    }
});
