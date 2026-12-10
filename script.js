/**
 * Yuvaganesh K — Portfolio Scripts
 * Theme persistence, accessible mobile drawer, project filtering, scroll spy, and email copy.
 */

(function () {
  "use strict";

  const THEME_STORAGE_KEY = "yk-portfolio-theme";
  const root = document.documentElement;

  /* --------------------------------------------------------------------------
     Theme Toggle (Light / Dark)
     -------------------------------------------------------------------------- */
  const themeBtn = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");
  const sunIcon = document.getElementById("icon-sun");
  const moonIcon = document.getElementById("icon-moon");

  function applyTheme(theme) {
    const isDark = theme === "dark";
    root.setAttribute("data-theme", theme);

    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(isDark));
      themeBtn.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }
    if (themeLabel) {
      themeLabel.textContent = isDark ? "Light" : "Dark";
    }
    if (sunIcon && moonIcon) {
      sunIcon.style.display = isDark ? "block" : "none";
      moonIcon.style.display = isDark ? "none" : "block";
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") {
      applyTheme(saved);
      return;
    }
    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  }

  initTheme();

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_STORAGE_KEY, next);
      applyTheme(next);
    });
  }

  /* --------------------------------------------------------------------------
     Mobile Navigation Drawer
     -------------------------------------------------------------------------- */
  const menuBtn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-drawer");

  function setDrawerOpen(open) {
    if (!menuBtn || !drawer) return;
    drawer.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => {
      const isOpen = drawer.classList.contains("open");
      setDrawerOpen(!isOpen);
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("open")) {
        setDrawerOpen(false);
        menuBtn.focus();
      }
    });
  }

  /* --------------------------------------------------------------------------
     Project Category Filter
     -------------------------------------------------------------------------- */
  const filterButtons = document.querySelectorAll("[data-filter]");
  const projectCards = document.querySelectorAll(".project-card[data-category]");
  const compactRows = document.querySelectorAll(".compact-row[data-category]");
  const otherWrap = document.getElementById("other-projects-wrap");
  const primaryGrid = document.getElementById("primary-projects-grid");

  function filterProjects(category) {
    filterButtons.forEach((btn) => {
      const active = btn.getAttribute("data-filter") === category;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    let visiblePrimary = 0;
    projectCards.forEach((card) => {
      const match =
        category === "all" || card.getAttribute("data-category") === category;
      card.classList.toggle("is-hidden", !match);
      if (match) visiblePrimary += 1;
    });

    if (primaryGrid) {
      primaryGrid.style.display = visiblePrimary > 0 ? "grid" : "none";
    }

    let visibleOther = 0;
    compactRows.forEach((row) => {
      const match =
        category === "all" || row.getAttribute("data-category") === category;
      row.classList.toggle("is-hidden", !match);
      if (match) visibleOther += 1;
    });

    if (otherWrap) {
      otherWrap.style.display = visibleOther > 0 ? "block" : "none";
      otherWrap.style.marginTop = visiblePrimary > 0 ? "2.5rem" : "0";
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterProjects(btn.getAttribute("data-filter") || "all");
    });
  });

  /* --------------------------------------------------------------------------
     Copy Email Action
     -------------------------------------------------------------------------- */
  const copyEmailBtns = document.querySelectorAll("[data-copy-email]");
  const EMAIL_ADDRESS = "yuvaganeshstark@gmail.com";

  copyEmailBtns.forEach((btn) => {
    const defaultText = btn.textContent.trim();
    let resetTimer = null;

    btn.addEventListener("click", async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(EMAIL_ADDRESS);
        } else {
          const temp = document.createElement("textarea");
          temp.value = EMAIL_ADDRESS;
          temp.setAttribute("readonly", "");
          temp.style.position = "absolute";
          temp.style.left = "-9999px";
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          document.body.removeChild(temp);
        }
        btn.textContent = "Copied";
      } catch {
        window.location.href = `mailto:${EMAIL_ADDRESS}`;
        return;
      }

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        btn.textContent = defaultText;
      }, 2000);
    });
  });

  /* --------------------------------------------------------------------------
     Active Navigation Link (Scroll Spy)
     -------------------------------------------------------------------------- */
  const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );

    sections.forEach((sec) => spyObserver.observe(sec));
  }

  /* --------------------------------------------------------------------------
     Subtle Section Reveal
     -------------------------------------------------------------------------- */
  const revealNodes = document.querySelectorAll(".reveal");
  const reducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealNodes.forEach((el) => el.classList.add("in-view"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    revealNodes.forEach((el) => revealObserver.observe(el));
  }
})();
