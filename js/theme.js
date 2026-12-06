
/* =========================================================
   PERSONAL PORTFOLIO
   THEME SWITCHER
   Version: 1.0.0

   Features:
   - Dark Mode
   - Light Mode
   - Save theme preference
   - System theme detection
   - Synchronize theme across tabs
========================================================= */


/* =========================================================
   01. THEME CONFIGURATION
========================================================= */

const THEME_CONFIG = Object.freeze({
    STORAGE_KEY: "aidil-portfolio-theme",

    DEFAULT_THEME: "dark",

    THEMES: {
        DARK: "dark",
        LIGHT: "light"
    }
});


/* =========================================================
   02. GET ELEMENTS
========================================================= */

const rootElement = document.documentElement;

const themeToggle = document.querySelector(
    "[data-theme-toggle], .theme-toggle"
);


/* =========================================================
   03. GET SAVED THEME
========================================================= */

function getSavedTheme() {

    try {

        const savedTheme = localStorage.getItem(
            THEME_CONFIG.STORAGE_KEY
        );

        if (
            savedTheme === THEME_CONFIG.THEMES.DARK ||
            savedTheme === THEME_CONFIG.THEMES.LIGHT
        ) {
            return savedTheme;
        }

    } catch (error) {

        console.warn(
            "Theme preference could not be accessed:",
            error
        );

    }

    return null;
}


/* =========================================================
   04. DETECT SYSTEM THEME
========================================================= */

function getSystemTheme() {

    if (
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: light)").matches
    ) {
        return THEME_CONFIG.THEMES.LIGHT;
    }

    return THEME_CONFIG.DEFAULT_THEME;
}


/* =========================================================
   05. SAVE THEME
========================================================= */

function saveTheme(theme) {

    try {

        localStorage.setItem(
            THEME_CONFIG.STORAGE_KEY,
            theme
        );

    } catch (error) {

        console.warn(
            "Theme preference could not be saved:",
            error
        );

    }

}


/* =========================================================
   06. UPDATE THEME ICON
========================================================= */

function updateThemeIcon(theme) {

    if (!themeToggle) return;

    const iconName =
        theme === THEME_CONFIG.THEMES.DARK
            ? "sun"
            : "moon";

    const icon = themeToggle.querySelector(
        "[data-lucide], svg"
    );

    if (icon) {

        icon.setAttribute("data-lucide", iconName);

        icon.removeAttribute("class");

    } else {

        themeToggle.innerHTML = `
            <i data-lucide="${iconName}"></i>
        `;

    }

    if (window.lucide) {

        window.lucide.createIcons();

    }

}


/* =========================================================
   07. UPDATE BUTTON ACCESSIBILITY
========================================================= */

function updateThemeButton(theme) {

    if (!themeToggle) return;

    const isDark =
        theme === THEME_CONFIG.THEMES.DARK;

    const label = isDark
        ? "Switch to light mode"
        : "Switch to dark mode";

    themeToggle.setAttribute("aria-label", label);

    themeToggle.setAttribute("title", label);

    themeToggle.setAttribute(
        "aria-pressed",
        String(isDark)
    );

}


/* =========================================================
   08. APPLY THEME
========================================================= */

function applyTheme(theme, shouldSave = true) {

    if (
        theme !== THEME_CONFIG.THEMES.DARK &&
        theme !== THEME_CONFIG.THEMES.LIGHT
    ) {
        return;
    }

    rootElement.setAttribute(
        "data-bs-theme",
        theme
    );

    updateThemeIcon(theme);

    updateThemeButton(theme);

    if (shouldSave) {

        saveTheme(theme);

    }

}


/* =========================================================
   09. INITIALIZE THEME
========================================================= */

function initializeTheme() {

    const savedTheme = getSavedTheme();

    const initialTheme =
        savedTheme || getSystemTheme();

    applyTheme(initialTheme, false);

}


/* =========================================================
   10. TOGGLE THEME
========================================================= */

function toggleTheme() {

    const currentTheme =
        rootElement.getAttribute("data-bs-theme");

    const nextTheme =
        currentTheme === THEME_CONFIG.THEMES.DARK
            ? THEME_CONFIG.THEMES.LIGHT
            : THEME_CONFIG.THEMES.DARK;

    applyTheme(nextTheme);

}


/* =========================================================
   11. THEME BUTTON EVENT
========================================================= */

if (themeToggle) {

    themeToggle.addEventListener(
        "click",
        toggleTheme
    );

}


/* =========================================================
   12. SYNCHRONIZE THEME ACROSS TABS
========================================================= */

window.addEventListener("storage", (event) => {

    if (event.key !== THEME_CONFIG.STORAGE_KEY) {
        return;
    }

    if (
        event.newValue === THEME_CONFIG.THEMES.DARK ||
        event.newValue === THEME_CONFIG.THEMES.LIGHT
    ) {

        applyTheme(event.newValue, false);

    }

});


/* =========================================================
   13. RUN THEME INITIALIZATION
========================================================= */

initializeTheme();


/* =========================================================
   END OF THEME SWITCHER
========================================================= */
