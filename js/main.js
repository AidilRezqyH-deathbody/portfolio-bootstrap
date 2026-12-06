
/* =========================================================
   AIDIL REZQY - PERSONAL PORTFOLIO
   MAIN JAVASCRIPT
   Version: 2.1.0

   Features:
   - GSAP Animation
   - ScrollTrigger
   - Lenis Smooth Scrolling
   - Hero Animation
   - Section Heading Animation
   - Card Reveal Animation
   - Typing Animation
   - Active Navbar
   - Navbar Scroll State
   - Back To Top
   - Mobile Navigation
   - Smooth Anchor Navigation
   - Language Change Support
   - Project Filter Refresh
   - Reduced Motion Support
========================================================= */


/* =========================================================
   01. CONFIGURATION
========================================================= */

const MAIN_CONFIG = Object.freeze({

    SELECTORS: {
        navbar: ".navbar",
        navLinks: ".navbar .nav-link",
        sections: "main section[id]",

        backToTop: ".back-to-top",

        year: "[data-current-year], #currentYear",

        sectionHeadings: ".section-heading",

        heroTitle: ".hero-title",

        heroGreeting: ".hero-greeting",
        heroBadge: ".availability-badge",
        heroSubtitle: ".hero-subtitle",
        heroDescription: ".hero-description",
        heroMeta: ".hero-meta span",
        heroSocialLinks: ".social-links .social-link",
        heroImage: ".hero-image-wrapper",

       cards: [
    ".about-card",
    ".about-info-card",
    ".skill-card",
    ".project-item",
    ".creative-feature-card",
    ".creative-video-card",
    ".education-card",
    ".achievement-card",
    ".contact-info-panel",
    ".contact-form-card"
].join(", ")

    },

    SCROLL: {
        offset: 120,
        navbarThreshold: 40,
        backToTopThreshold: 400
    },

    LENIS: {
        duration: 1.15,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 1,
        touchMultiplier: 1
    },

   ANIMATION: {
    revealStart: "top 84%",

    heroDuration: 0.8,

    wordDuration: 0.75,
    wordStagger: 0.09,

    cardDuration: 0.9,
    cardStagger: 0.12,

    headingDuration: 0.85,
    headingStagger: 0.05
}

});


/* =========================================================
   02. GLOBAL VARIABLES
========================================================= */

let lenis = null;

let gsapAvailable = false;

let scrollTriggerAvailable = false;

let reducedMotion = false;

const animatedCards = new Set();

const headingTimelines = new WeakMap();


/* =========================================================
   03. DOM UTILITIES
========================================================= */

const $ = (selector, parent = document) => {
    return parent.querySelector(selector);
};

const $$ = (selector, parent = document) => {
    return Array.from(parent.querySelectorAll(selector));
};


/* =========================================================
   04. ENVIRONMENT CHECK
========================================================= */

function checkEnvironment() {

    reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    gsapAvailable = typeof window.gsap !== "undefined";

    scrollTriggerAvailable =
        gsapAvailable &&
        typeof window.ScrollTrigger !== "undefined";

}


/* =========================================================
   05. REGISTER GSAP
========================================================= */

function registerGSAP() {

    if (!gsapAvailable) {
        return;
    }

    if (
        scrollTriggerAvailable &&
        window.ScrollTrigger
    ) {

        window.gsap.registerPlugin(
            window.ScrollTrigger
        );

    }

}


/* =========================================================
   06. INITIALIZE LENIS
========================================================= */

function initializeLenis() {

    if (reducedMotion) {
        return;
    }

    if (typeof window.Lenis === "undefined") {
        return;
    }

    try {

        lenis = new Lenis({
            duration: MAIN_CONFIG.LENIS.duration,
            smoothWheel: MAIN_CONFIG.LENIS.smoothWheel,
            syncTouch: MAIN_CONFIG.LENIS.syncTouch,
            wheelMultiplier: MAIN_CONFIG.LENIS.wheelMultiplier,
            touchMultiplier: MAIN_CONFIG.LENIS.touchMultiplier
        });

        lenis.on("scroll", () => {

            if (scrollTriggerAvailable) {
                ScrollTrigger.update();
            }

            updateScrollInterface();

        });

        if (gsapAvailable) {

            gsap.ticker.add((time) => {

                lenis.raf(time * 1000);

            });

            gsap.ticker.lagSmoothing(0);

        } else {

            function raf(time) {

                lenis.raf(time);

                requestAnimationFrame(raf);

            }

            requestAnimationFrame(raf);

        }

    } catch (error) {

        console.error(
            "[Portfolio] Lenis initialization failed:",
            error
        );

        lenis = null;

    }

}


/* =========================================================
   07. WORD SPLITTING
========================================================= */

function splitWords(element) {

    if (!element) {
        return [];
    }

    /*
       Avoid wrapping the same element repeatedly.
    */

    const existingWords = $$(".gsap-word", element);

    if (existingWords.length > 0) {
        return existingWords;
    }

    const walker = document.createTreeWalker(
        element,
        NodeFilter.SHOW_TEXT,
        {
            acceptNode(node) {

                if (!node.textContent.trim()) {
                    return NodeFilter.FILTER_REJECT;
                }

                /*
                   Preserve decorative punctuation,
                   including the hero brand dot.
                */

                if (node.parentElement.closest(".brand-dot")) {
                    return NodeFilter.FILTER_REJECT;
                }

                return NodeFilter.FILTER_ACCEPT;

            }
        }
    );

    const textNodes = [];

    while (walker.nextNode()) {
        textNodes.push(walker.currentNode);
    }

    const words = [];

    textNodes.forEach((textNode) => {

        const fragment = document.createDocumentFragment();

        const parts = textNode.textContent.split(/(\s+)/);

        parts.forEach((part) => {

            if (!part) {
                return;
            }

            if (/^\s+$/.test(part)) {

                fragment.appendChild(
                    document.createTextNode(part)
                );

                return;

            }

            const mask = document.createElement("span");

            mask.className = "word-mask";

            const word = document.createElement("span");

            word.className = "gsap-word";

            word.textContent = part;

            mask.appendChild(word);

            fragment.appendChild(mask);

            words.push(word);

        });

        textNode.parentNode.replaceChild(
            fragment,
            textNode
        );

    });

    return words;

}


/* =========================================================
   08. HERO ANIMATION
========================================================= */

function initializeHeroAnimation() {

    if (!gsapAvailable || reducedMotion) {
        return;
    }

    const hero = $(".hero-section") || $("header");

    if (!hero) {
        return;
    }

    const badge = $(
        MAIN_CONFIG.SELECTORS.heroBadge,
        hero
    );

    const greeting = $(
        MAIN_CONFIG.SELECTORS.heroGreeting,
        hero
    );

    const title = $(
        MAIN_CONFIG.SELECTORS.heroTitle,
        hero
    );

    const subtitle = $(
        MAIN_CONFIG.SELECTORS.heroSubtitle,
        hero
    );

    const description = $(
        MAIN_CONFIG.SELECTORS.heroDescription,
        hero
    );

    const meta = $$(
        MAIN_CONFIG.SELECTORS.heroMeta,
        hero
    );

    const socialLinks = $$(
        MAIN_CONFIG.SELECTORS.heroSocialLinks,
        hero
    );

    const image = $(
        MAIN_CONFIG.SELECTORS.heroImage,
        hero
    );

    const titleWords = splitWords(title);

    const timeline = gsap.timeline({
        defaults: {
            ease: "power3.out"
        }
    });

    if (badge) {

        timeline.fromTo(
            badge,
            {
                opacity: 0,
                y: 18
            },
            {
                opacity: 1,
                y: 0,
                duration: 0.55
            }
        );

    }

    if (greeting) {

        timeline.fromTo(
            greeting,
            {
                opacity: 0,
                y: 20
            },
            {
                opacity: 1,
                y: 0,
                duration: 0.6
            },
            "-=0.25"
        );

    }

    if (titleWords.length > 0) {

        gsap.set(titleWords, {
            yPercent: 110,
            opacity: 0
        });

        timeline.to(
            titleWords,
            {
                yPercent: 0,
                opacity: 1,
                duration: MAIN_CONFIG.ANIMATION.wordDuration,
                stagger: MAIN_CONFIG.ANIMATION.wordStagger,
                ease: "power4.out"
            },
            "-=0.25"
        );

    } else if (title) {

        timeline.fromTo(
            title,
            {
                opacity: 0,
                y: 25
            },
            {
                opacity: 1,
                y: 0,
                duration: 0.7
            },
            "-=0.25"
        );

    }

    if (subtitle) {

        timeline.fromTo(
            subtitle,
            {
                opacity: 0,
                y: 20
            },
            {
                opacity: 1,
                y: 0,
                duration: 0.65
            },
            "-=0.35"
        );

    }

    if (description) {

        timeline.fromTo(
            description,
            {
                opacity: 0,
                y: 20
            },
            {
                opacity: 1,
                y: 0,
                duration: 0.65
            },
            "-=0.35"
        );

    }

    if (meta.length > 0) {

        timeline.fromTo(
            meta,
            {
                opacity: 0,
                y: 15
            },
            {
                opacity: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.1
            },
            "-=0.3"
        );

    }

    if (socialLinks.length > 0) {

        timeline.fromTo(
            socialLinks,
            {
                opacity: 0,
                y: 15
            },
            {
                opacity: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.1
            },
            "-=0.3"
        );

    }

    if (image) {

        timeline.fromTo(
            image,
            {
                opacity: 0,
                scale: 0.94,
                y: 25
            },
            {
                opacity: 1,
                scale: 1,
                y: 0,
                duration: 0.9,
                ease: "power3.out"
            },
            "-=0.65"
        );

    }

}


/* =========================================================
   09. SECTION HEADING ANIMATION
========================================================= */

function initializeSectionHeadings() {

    if (!gsapAvailable || reducedMotion) {
        return;
    }

    const headings = $$(MAIN_CONFIG.SELECTORS.sectionHeadings);

    headings.forEach((heading) => {

        /*
           Kill the previous timeline and ScrollTrigger
           before rebuilding translated heading text.
        */

        const previousTimeline = headingTimelines.get(heading);

        if (previousTimeline) {

            if (previousTimeline.scrollTrigger) {
                previousTimeline.scrollTrigger.kill();
            }

            previousTimeline.kill();

            headingTimelines.delete(heading);

        }

        const title = $("h2", heading);

        const description = $("p", heading);

        if (!title) {
            return;
        }

        /*
           Restore the original heading text before
           splitting it again after language changes.
        */

        /*
   The language switcher already updates the heading text.
   Split the latest translated text directly.
        */

        const words = splitWords(title);

        const timeline = gsap.timeline({
            scrollTrigger: scrollTriggerAvailable
                ? {
                    trigger: heading,
                    start: MAIN_CONFIG.ANIMATION.revealStart,
                    once: true
                }
                : undefined
        });

        if (words.length > 0) {

            gsap.set(words, {
                yPercent: 110,
                opacity: 0
            });

            timeline.to(
                words,
                {
                    yPercent: 0,
                    opacity: 1,
                    duration: MAIN_CONFIG.ANIMATION.headingDuration,
                    stagger: MAIN_CONFIG.ANIMATION.headingStagger,
                    ease: "power4.out"
                }
            );

        }

        if (description) {

    timeline.fromTo(
        description,
        {
            opacity: 0
        },
        {
            opacity: 1,
            duration: 0.75,
            ease: "power3.out"
        },
        "-=0.35"
    );

}

        headingTimelines.set(heading, timeline);

    });

}



/* =========================================================
   10. CARD REVEAL ANIMATION
========================================================= */


function initializeCardReveal() {

    if (!gsapAvailable || reducedMotion) {
        return;
    }

    animatedCards.clear();

    const cards = $$(MAIN_CONFIG.SELECTORS.cards).filter((card) => {
        return !card.closest(".modal");
    });

    cards.forEach((card, index) => {

        animatedCards.add(card);

        gsap.fromTo(
            card,
            {
                opacity: 0
            },
            {
                opacity: 1,
                duration: MAIN_CONFIG.ANIMATION.cardDuration,
                delay: (index % 3) * 0.08,
                ease: "power3.out",
                clearProps: "opacity",

                scrollTrigger: scrollTriggerAvailable
                    ? {
                        trigger: card,
                        start: MAIN_CONFIG.ANIMATION.revealStart,
                        once: true
                    }
                    : undefined
            }
        );

    });

}



/* =========================================================
   11. GENERIC REVEAL ANIMATION
========================================================= */


function initializeGenericReveal() {

    if (!gsapAvailable || reducedMotion) {
        return;
    }

    const elements = $$("[data-reveal], .reveal");

    elements.forEach((element) => {

        if (
            element.matches(MAIN_CONFIG.SELECTORS.sectionHeadings) ||
            element.matches(MAIN_CONFIG.SELECTORS.cards) ||
            element.closest(".hero-section") ||
            element.closest(".modal")
        ) {
            return;
        }

        gsap.fromTo(
            element,
            {
                opacity: 0
            },
            {
                opacity: 1,
                duration: 0.85,
                ease: "power3.out",
                clearProps: "opacity",

                scrollTrigger: scrollTriggerAvailable
                    ? {
                        trigger: element,
                        start: MAIN_CONFIG.ANIMATION.revealStart,
                        once: true
                    }
                    : undefined
            }
        );

    });

}


/* =========================================================
   12. TYPING ANIMATION
========================================================= */

function initializeTypingAnimation() {

    const typingElements = $$("[data-typing]");

    typingElements.forEach((element) => {

        const words = element.dataset.typing
            .split(",")
            .map((word) => word.trim())
            .filter(Boolean);

        if (words.length === 0) {
            return;
        }

        if (element.dataset.typingInitialized === "true") {
            return;
        }

        element.dataset.typingInitialized = "true";

        if (reducedMotion) {

            element.textContent = words[0];

            return;

        }

        let wordIndex = 0;

        let charIndex = 0;

        let deleting = false;

        const typeSpeed = 90;

        const deleteSpeed = 45;

        const pauseDuration = 1500;

        function type() {

            const currentWord = words[wordIndex];

            if (!deleting) {

                element.textContent = currentWord.substring(
                    0,
                    charIndex + 1
                );

                charIndex++;

                if (charIndex === currentWord.length) {

                    deleting = true;

                    setTimeout(type, pauseDuration);

                    return;

                }

                setTimeout(type, typeSpeed);

            } else {

                element.textContent = currentWord.substring(
                    0,
                    charIndex - 1
                );

                charIndex--;

                if (charIndex === 0) {

                    deleting = false;

                    wordIndex = (wordIndex + 1) % words.length;

                    setTimeout(type, 350);

                    return;

                }

                setTimeout(type, deleteSpeed);

            }

        }

        type();

    });

}


/* =========================================================
   13. NAVBAR SCROLL STATE
========================================================= */

function updateNavbarState() {

    const navbar = $(MAIN_CONFIG.SELECTORS.navbar);

    if (!navbar) {
        return;
    }

    const isScrolled = window.scrollY >
        MAIN_CONFIG.SCROLL.navbarThreshold;

    navbar.classList.toggle(
        "scrolled",
        isScrolled
    );

}


/* =========================================================
   14. ACTIVE NAVBAR
========================================================= */

function updateActiveNavbar() {

    const sections = $$(MAIN_CONFIG.SELECTORS.sections);

    const navLinks = $$(MAIN_CONFIG.SELECTORS.navLinks);

    if (sections.length === 0 || navLinks.length === 0) {
        return;
    }

    let currentSection = "";

    const scrollPosition =
        window.scrollY + MAIN_CONFIG.SCROLL.offset + 20;

    sections.forEach((section) => {

        const sectionTop = section.offsetTop;

        const sectionBottom =
            sectionTop + section.offsetHeight;

        if (
            scrollPosition >= sectionTop &&
            scrollPosition < sectionBottom
        ) {

            currentSection = section.id;

        }

    });

    if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 5
    ) {

        currentSection = sections[sections.length - 1].id;

    }

    navLinks.forEach((link) => {

        const href = link.getAttribute("href");

        const isActive = href === `#${currentSection}`;

        link.classList.toggle("active", isActive);

        if (isActive) {

            link.setAttribute("aria-current", "page");

        } else {

            link.removeAttribute("aria-current");

        }

    });

}


/* =========================================================
   15. BACK TO TOP
========================================================= */

function updateBackToTop() {

    const button = $(MAIN_CONFIG.SELECTORS.backToTop);

    if (!button) {
        return;
    }

    const isVisible =
        window.scrollY >
        MAIN_CONFIG.SCROLL.backToTopThreshold;

    button.classList.toggle(
        "visible",
        isVisible
    );

}


/* =========================================================
   16. UPDATE SCROLL INTERFACE
========================================================= */

function updateScrollInterface() {

    updateNavbarState();

    updateActiveNavbar();

    updateBackToTop();

}


/* =========================================================
   17. BACK TO TOP INTERACTION
========================================================= */

function initializeBackToTop() {

    const button = $(MAIN_CONFIG.SELECTORS.backToTop);

    if (!button) {
        return;
    }

    if (button.dataset.initialized === "true") {
        return;
    }

    button.dataset.initialized = "true";

    button.addEventListener("click", (event) => {

        event.preventDefault();

        if (lenis) {

            lenis.scrollTo(0, {
                duration: MAIN_CONFIG.LENIS.duration
            });

        } else {

            window.scrollTo({
                top: 0,
                behavior: reducedMotion ? "auto" : "smooth"
            });

        }

    });

}


/* =========================================================
   18. MOBILE NAVIGATION
========================================================= */

function initializeMobileNavigation() {

   const navbarCollapse = $("#mainNavbar");

    const navLinks = $$(MAIN_CONFIG.SELECTORS.navLinks);

    if (!navbarCollapse) {
        return;
    }

    navLinks.forEach((link) => {

        if (link.dataset.mobileNavInitialized === "true") {
            return;
        }

        link.dataset.mobileNavInitialized = "true";

        link.addEventListener("click", () => {

            if (
                window.innerWidth >= 992 ||
                !window.bootstrap
            ) {
                return;
            }

            const collapseInstance =
    bootstrap.Collapse.getOrCreateInstance(
        navbarCollapse
    );

collapseInstance.hide();

        });

    });

}


/* =========================================================
   19. SMOOTH ANCHOR NAVIGATION
========================================================= */

function initializeSmoothAnchors() {

    const anchors = $$('a[href^="#"]');

    anchors.forEach((anchor) => {

        if (anchor.dataset.smoothInitialized === "true") {
            return;
        }

        anchor.dataset.smoothInitialized = "true";

        /*
           Ignore Bootstrap controls and modal links.
        */

        if (
            anchor.hasAttribute("data-bs-toggle") ||
            anchor.closest(".modal")
        ) {
            return;
        }

        anchor.addEventListener("click", (event) => {

            const href = anchor.getAttribute("href");

            if (!href || href === "#") {
                return;
            }

            let targetId;

            try {

                targetId = decodeURIComponent(
                    href.slice(1)
                );

            } catch (error) {

                return;

            }

            const target = document.getElementById(targetId);

            if (!target) {
                return;
            }

            event.preventDefault();

            if (lenis) {

                lenis.scrollTo(target, {
                    offset: -MAIN_CONFIG.SCROLL.offset,
                    duration: MAIN_CONFIG.LENIS.duration
                });

            } else {

                const targetPosition =
                    target.getBoundingClientRect().top +
                    window.scrollY -
                    MAIN_CONFIG.SCROLL.offset;

                window.scrollTo({

                    top: targetPosition,

                    behavior: reducedMotion ? "auto" : "smooth"

                });

            }

            if (history.replaceState) {

                history.replaceState(
                    null,
                    "",
                    href
                );

            }

        });

    });

}


/* =========================================================
   20. FOOTER YEAR
========================================================= */

function initializeFooterYear() {

    const yearElements = $$(MAIN_CONFIG.SELECTORS.year);

    const currentYear = new Date().getFullYear();

    yearElements.forEach((element) => {

        element.textContent = currentYear;

    });

}


/* =========================================================
   21. LANGUAGE CHANGE SUPPORT
========================================================= */

function initializeLanguageSupport() {

    window.addEventListener(
        "portfolio:languagechange",
        () => {

            /*
               Rebuild section heading animations
               after the language script updates text.
            */

            if (gsapAvailable && !reducedMotion) {

                initializeSectionHeadings();

                if (scrollTriggerAvailable) {
                    ScrollTrigger.refresh();
                }

            }

        }
    );

}


/* =========================================================
   22. PROJECT FILTER SUPPORT
========================================================= */

function initializeProjectFilterRefresh() {

    window.addEventListener(
        "portfolio:projectsfiltered",
        () => {

            requestAnimationFrame(() => {

                if (scrollTriggerAvailable) {

                    ScrollTrigger.refresh();

                }

                updateScrollInterface();

            });

        }
    );

}


/* =========================================================
   23. NATIVE SCROLL FALLBACK
========================================================= */

function initializeNativeScrollFallback() {

    /*
       Only install the native listener when Lenis
       is unavailable. This avoids duplicate handlers.
    */

    if (lenis) {
        return;
    }

    window.addEventListener(
        "scroll",
        updateScrollInterface,
        {
            passive: true
        }
    );

}


/* =========================================================
   24. WINDOW RESIZE SUPPORT
========================================================= */

function initializeResizeSupport() {

    let resizeTimeout = null;

    window.addEventListener("resize", () => {

        clearTimeout(resizeTimeout);

        resizeTimeout = setTimeout(() => {

            if (scrollTriggerAvailable) {

                ScrollTrigger.refresh();

            }

            updateScrollInterface();

        }, 200);

    });

}


/* =========================================================
   25. REFRESH SCROLL TRIGGER
========================================================= */

function refreshScrollTrigger() {

    if (!scrollTriggerAvailable) {
        return;
    }

    const refresh = () => {

        window.ScrollTrigger.refresh();

    };

    if (document.readyState === "complete") {

        refresh();

    } else {

        window.addEventListener(
            "load",
            refresh,
            {
                once: true
            }
        );

    }

}


/* =========================================================
   26. INITIALIZE PORTFOLIO
========================================================= */

function initializeMain() {

    checkEnvironment();

    registerGSAP();

    initializeLenis();

    initializeHeroAnimation();

    initializeSectionHeadings();

    initializeCardReveal();

    initializeGenericReveal();

    initializeTypingAnimation();

    initializeBackToTop();

    initializeMobileNavigation();

    initializeSmoothAnchors();

    initializeFooterYear();

    initializeLanguageSupport();

    initializeProjectFilterRefresh();

    initializeNativeScrollFallback();

    initializeResizeSupport();

    updateScrollInterface();

    refreshScrollTrigger();

}


/* =========================================================
   27. DOM READY
========================================================= */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeMain,
        {
            once: true
        }
    );

} else {

    initializeMain();

}


/* =========================================================
   END OF MAIN.JS
========================================================= */
