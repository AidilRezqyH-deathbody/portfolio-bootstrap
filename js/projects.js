
/* =========================================================
   PERSONAL PORTFOLIO
   PROJECT FILTER
   Version: 2.0.0

   Features:
   - Category Filtering
   - All Projects
   - Web Development
   - IoT
   - Database
   - Animated Filtering
   - Project Counter
   - Accessibility Support
   - Animation Cancellation
   - Main.js / ScrollTrigger Integration
   - Reduced Motion Support
========================================================= */


/* =========================================================
   01. CONFIGURATION
========================================================= */

const PROJECT_CONFIG = Object.freeze({

    FILTER_SELECTOR: "[data-project-filter]",

    CARD_SELECTOR: "[data-project-card]",

    COUNTER_SELECTOR: "[data-project-count]",

    ACTIVE_CLASS: "active",

    DEFAULT_FILTER: "all",

    SHOW_DURATION: 450,

    HIDE_DURATION: 300,

    ANIMATION_DISTANCE: 12

});


/* =========================================================
   02. STATE
========================================================= */

let projectFilters = [];

let projectCards = [];

let projectCounters = [];

let currentProjectFilter = PROJECT_CONFIG.DEFAULT_FILTER;

let filterRequestId = 0;

const projectAnimations = new WeakMap();


/* =========================================================
   03. ENVIRONMENT
========================================================= */

function isProjectReducedMotion() {

    return window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

}


/* =========================================================
   04. GET ELEMENTS
========================================================= */

function collectProjectElements() {

    projectFilters = Array.from(
        document.querySelectorAll(
            PROJECT_CONFIG.FILTER_SELECTOR
        )
    );

    projectCards = Array.from(
        document.querySelectorAll(
            PROJECT_CONFIG.CARD_SELECTOR
        )
    );

    projectCounters = Array.from(
        document.querySelectorAll(
            PROJECT_CONFIG.COUNTER_SELECTOR
        )
    );

}


/* =========================================================
   05. UPDATE PROJECT COUNTER
========================================================= */

function updateProjectCounter(count) {

    projectCounters.forEach((counter) => {

        counter.textContent = count;

    });

}


/* =========================================================
   06. GET PROJECT CATEGORIES
========================================================= */

function getProjectCategories(card) {

    return (
        card.getAttribute("data-category") || ""
    )
        .toLowerCase()
        .split(",")
        .map((category) => category.trim())
        .filter(Boolean);

}


/* =========================================================
   07. CHECK PROJECT CATEGORY
========================================================= */

function matchesProjectCategory(card, selectedCategory) {

    if (
        selectedCategory === PROJECT_CONFIG.DEFAULT_FILTER
    ) {
        return true;
    }

    const categories = getProjectCategories(card);

    return categories.includes(
        selectedCategory.toLowerCase()
    );

}


/* =========================================================
   08. CANCEL CARD ANIMATION
========================================================= */

function cancelProjectAnimation(card) {

    const previousAnimation = projectAnimations.get(card);

    if (!previousAnimation) {
        return;
    }

    previousAnimation.cancel();

    projectAnimations.delete(card);

}


/* =========================================================
   09. SET CARD ACCESSIBILITY
========================================================= */

function setProjectAccessibility(card, isVisible) {

    card.setAttribute(
        "aria-hidden",
        String(!isVisible)
    );

    /*
       Inert prevents keyboard focus and interaction
       inside hidden project cards.
    */

    card.inert = !isVisible;

}



/* =========================================================
   10. SHOW PROJECT
========================================================= */

function showProject(card) {

    cancelProjectAnimation(card);

    card.dataset.projectVisible = "true";

    card.hidden = false;

    setProjectAccessibility(card, true);

    if (
        isProjectReducedMotion() ||
        typeof card.animate !== "function"
    ) {

        card.style.removeProperty("opacity");

        card.style.removeProperty("transform");

        return Promise.resolve();

    }

    const animation = card.animate(
        [
            {
                opacity: 0,
                transform: `translateY(${PROJECT_CONFIG.ANIMATION_DISTANCE}px)`
            },
            {
                opacity: 1,
                transform: "translateY(0)"
            }
        ],
        {
           duration: PROJECT_CONFIG.SHOW_DURATION,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "none"
        }
    );

    projectAnimations.set(card, animation);

    return animation.finished
        .catch(() => {})
        .then(() => {

            if (projectAnimations.get(card) === animation) {

                projectAnimations.delete(card);

            }

        });

}


/* =========================================================
   11. HIDE PROJECT
========================================================= */

function hideProject(card) {

    cancelProjectAnimation(card);

    card.dataset.projectVisible = "false";

    setProjectAccessibility(card, false);

    if (
        isProjectReducedMotion() ||
        typeof card.animate !== "function"
    ) {

        card.hidden = true;

        card.style.removeProperty("opacity");
        card.style.removeProperty("transform");

        return Promise.resolve();

    }

    const animation = card.animate(
        [
            {
                opacity: 1,
                transform: "translateY(0)"
            },
            {
                opacity: 0,
                transform: "translateY(-12px)"
            }
        ],
        {
            duration: PROJECT_CONFIG.HIDE_DURATION,
            easing: "cubic-bezier(0.4, 0, 1, 1)",
            fill: "forwards"
        }
    );

    projectAnimations.set(card, animation);

    return animation.finished
        .catch(() => {})
        .then(() => {

            /*
               Hide only if this card still belongs
               to an excluded category.
            */

            if (
                card.dataset.projectVisible === "false" &&
                projectAnimations.get(card) === animation
            ) {

                card.hidden = true;

                projectAnimations.delete(card);

                animation.cancel();

            }

        });

}

/* =========================================================
   12. UPDATE ACTIVE FILTER
========================================================= */

function updateActiveFilter(selectedButton) {

    projectFilters.forEach((button) => {

        const isActive = button === selectedButton;

        button.classList.toggle(
            PROJECT_CONFIG.ACTIVE_CLASS,
            isActive
        );

        button.setAttribute(
            "aria-pressed",
            String(isActive)
        );

    });

}


/* =========================================================
   13. DISPATCH FILTER EVENT
========================================================= */

function dispatchProjectsFiltered(category, count) {

    window.dispatchEvent(
        new CustomEvent("portfolio:projectsfiltered", {

            detail: {
                category,
                visibleCount: count
            }

        })
    );

}


/* =========================================================
   14. FILTER PROJECTS
========================================================= */

async function filterProjects(
    selectedCategory = PROJECT_CONFIG.DEFAULT_FILTER
) {

    const normalizedCategory = (
        selectedCategory || PROJECT_CONFIG.DEFAULT_FILTER
    ).trim().toLowerCase();

    currentProjectFilter = normalizedCategory;

    const requestId = ++filterRequestId;

    let visibleCount = 0;

    const animationTasks = [];

    /*
       PHASE 1:
       Determine matching and unmatched cards.
    */

    const matchingCards = [];

    const hiddenCards = [];

    projectCards.forEach((card) => {

        const shouldShow = matchesProjectCategory(
            card,
            normalizedCategory
        );

        if (shouldShow) {

            matchingCards.push(card);

            visibleCount++;

        } else {

            hiddenCards.push(card);

        }

    });

    /*
       PHASE 2:
       Animate unmatched cards out.

       Do not set card.hidden immediately.
       Let hideProject() finish its animation first.
    */

    hiddenCards.forEach((card) => {

        if (
            !card.hidden &&
            card.dataset.projectVisible !== "false"
        ) {

            animationTasks.push(
                hideProject(card)
            );

        }

    });

    /*
       PHASE 3:
       Show matching cards.

       Cancel any previous hiding animation
       if the card is selected again.
    */

    matchingCards.forEach((card) => {

        const needsShowing =
            card.hidden ||
            card.dataset.projectVisible === "false" ||
            !card.dataset.projectVisible;

        if (needsShowing) {

            animationTasks.push(
                showProject(card)
            );

        } else {

            setProjectAccessibility(card, true);

        }

    });

    /*
       PHASE 4:
       Update counter.
    */

    updateProjectCounter(visibleCount);

    /*
       PHASE 5:
       Wait for all animations.
    */

    await Promise.all(animationTasks);

    /*
       PHASE 6:
       Ignore outdated filter requests.
    */

    if (requestId !== filterRequestId) {
        return;
    }

    /*
       PHASE 7:
       Notify main.js after layout changes.
    */

    dispatchProjectsFiltered(
        normalizedCategory,
        visibleCount
    );

}

/* =========================================================
   15. INITIALIZE FILTER BUTTONS
========================================================= */

function initializeProjectFilters() {

    if (
        projectFilters.length === 0 ||
        projectCards.length === 0
    ) {
        return;
    }

    projectFilters.forEach((button) => {

        if (button.dataset.projectInitialized === "true") {
            return;
        }

        button.dataset.projectInitialized = "true";

        button.setAttribute(
            "aria-pressed",
            "false"
        );

        button.addEventListener("click", () => {

            const selectedCategory = (
                button.getAttribute("data-project-filter") ||
                PROJECT_CONFIG.DEFAULT_FILTER
            )
                .trim()
                .toLowerCase();

            updateActiveFilter(button);

            filterProjects(selectedCategory);

        });

    });

    /*
       Find the default All button.
    */

    const defaultButton = projectFilters.find(
        (button) => {

            return (
                button.getAttribute("data-project-filter") ||
                ""
            ).trim().toLowerCase() ===
            PROJECT_CONFIG.DEFAULT_FILTER;

        }
    );

    if (defaultButton) {

        updateActiveFilter(defaultButton);

    }

    /*
       Set the initial state without animation.
    */

    projectCards.forEach((card) => {

        card.hidden = false;

        card.dataset.projectVisible = "true";

        setProjectAccessibility(card, true);

    });

    currentProjectFilter = PROJECT_CONFIG.DEFAULT_FILTER;

    updateProjectCounter(projectCards.length);

}


/* =========================================================
   16. INITIALIZE PROJECT FILTER
========================================================= */

function initializeProjects() {

    collectProjectElements();

    initializeProjectFilters();

}


/* =========================================================
   17. RUN APPLICATION
========================================================= */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeProjects,
        {
            once: true
        }
    );

} else {

    initializeProjects();

}


/* =========================================================
   END OF PROJECT FILTER
========================================================= */
