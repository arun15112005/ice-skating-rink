/* ==========================================================================
   FROST — THE ART OF GLIDING
   Shared Vanilla JavaScript Across index.html, experiences.html & journal.html
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const THEME_STORAGE_KEY = "frost-theme";

  /* 0. Light (Default) & Aurora Dark Theme Switcher */
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const themeToggleLabel = document.getElementById("themeToggleLabel");
  const themeVeil = document.getElementById("theme-veil");

  const getInitialTheme = () => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch {
      // Ignore storage access errors
    }
    return "light";
  };

  let currentTheme = getInitialTheme();

  const updateThemeToggleUI = (theme) => {
    const isDark = theme === "dark";
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute("aria-pressed", String(isDark));
      themeToggleBtn.setAttribute(
        "aria-label",
        isDark ? "Switch to light snow mode" : "Switch to night northern lights mode"
      );
    }
    if (themeToggleLabel) {
      themeToggleLabel.textContent = isDark ? "Aurora Night" : "Snow Day";
    }
  };

  const applyTheme = (theme, { animate = false, originX = null, originY = null } = {}) => {
    currentTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = currentTheme;
    updateThemeToggleUI(currentTheme);

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, currentTheme);
    } catch {
      // Ignore storage access errors
    }

    if (animate && !prefersReducedMotion && themeVeil) {
      const xPct = typeof originX === "number" ? `${(originX / window.innerWidth) * 100}%` : "85%";
      const yPct = typeof originY === "number" ? `${(originY / window.innerHeight) * 100}%` : "8%";
      themeVeil.style.setProperty("--switch-x", xPct);
      themeVeil.style.setProperty("--switch-y", yPct);

      themeVeil.classList.remove("is-animating");
      void themeVeil.offsetWidth;
      themeVeil.classList.add("is-animating");

      window.setTimeout(() => {
        themeVeil.classList.remove("is-animating");
      }, 600);
    }
  };

  applyTheme(currentTheme, { animate: false });

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", (event) => {
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      const rect = themeToggleBtn.getBoundingClientRect();
      const clickX = event.clientX > 0 ? event.clientX : rect.left + rect.width / 2;
      const clickY = event.clientY > 0 ? event.clientY : rect.top + rect.height / 2;
      applyTheme(nextTheme, { animate: true, originX: clickX, originY: clickY });
    });
  }

  /* 1. Dynamic Footer Year */
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* 2. Sticky Header & Mobile Hamburger Menu */
  const siteHeader = document.getElementById("siteHeader");
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const primaryNav = document.getElementById("primaryNav");
  const navLinks = primaryNav ? primaryNav.querySelectorAll("a") : [];
  const hasHero = Boolean(document.getElementById("hero"));

  const handleHeaderScroll = () => {
    if (!siteHeader) return;
    if (!hasHero) {
      siteHeader.classList.add("scrolled");
      return;
    }
    siteHeader.classList.toggle("scrolled", window.scrollY > 40);
  };

  window.addEventListener("scroll", handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  const setMobileMenuState = (open) => {
    if (!hamburgerBtn || !primaryNav) return;
    hamburgerBtn.setAttribute("aria-expanded", String(open));
    primaryNav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };

  if (hamburgerBtn && primaryNav) {
    hamburgerBtn.addEventListener("click", () => {
      const isExpanded = hamburgerBtn.getAttribute("aria-expanded") === "true";
      setMobileMenuState(!isExpanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        setMobileMenuState(false);
      });
    });

    document.addEventListener("click", (event) => {
      const isMenuOpen = hamburgerBtn.getAttribute("aria-expanded") === "true";
      if (!isMenuOpen) return;
      if (!primaryNav.contains(event.target) && !hamburgerBtn.contains(event.target)) {
        setMobileMenuState(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 960) {
        setMobileMenuState(false);
      }
    });
  }

  /* 3. Scroll-Triggered Reveal Animations */
  const revealElements = document.querySelectorAll(".reveal");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-revealed"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* 4. Animated Statistics Counters */
  const statNumbers = document.querySelectorAll(".stat-number");
  const statsSection = document.getElementById("stats");
  let statsAnimated = false;

  const formatNumber = (num) => Math.round(num).toLocaleString("en-US");

  const animateCounters = () => {
    if (statsAnimated) return;
    statsAnimated = true;

    statNumbers.forEach((el) => {
      const target = Number(el.dataset.target || 0);
      const suffix = el.dataset.suffix || "";

      if (prefersReducedMotion) {
        el.textContent = `${formatNumber(target)}${suffix}`;
        return;
      }

      const duration = 1800;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = `${formatNumber(target * eased)}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = `${formatNumber(target)}${suffix}`;
        }
      };

      requestAnimationFrame(step);
    });
  };

  if (statsSection && statNumbers.length > 0) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      animateCounters();
    } else {
      const statsObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounters();
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      statsObserver.observe(statsSection);
    }
  }

  /* 5. Experience Filter Chips (experiences.html) */
  const filterChips = document.querySelectorAll(".filter-chip");
  const filterCards = document.querySelectorAll("#filteredExperiencesGrid .exp-card");

  if (filterChips.length > 0 && filterCards.length > 0) {
    filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const selected = chip.dataset.filter || "all";

        filterChips.forEach((c) => c.classList.toggle("is-active", c === chip));

        filterCards.forEach((card) => {
          const matches = selected === "all" || card.dataset.category === selected;
          card.classList.toggle("is-hidden", !matches);
          if (matches) {
            card.classList.add("is-revealed");
          }
        });
      });
    });
  }

  /* 6. FAQ Accordion */
  const faqTriggers = document.querySelectorAll(".faq-trigger");
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".faq-item");
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!isExpanded));
      if (item) {
        item.classList.toggle("is-open", !isExpanded);
      }
    });
  });

  /* 7. Interactive Booking Modal (Demo Only) */
  const bookingModal = document.getElementById("bookingModal");
  const modalDialog = bookingModal ? bookingModal.querySelector(".modal-dialog") : null;
  const closeModalBtn = document.getElementById("closeModalBtn");
  const openBookingBtns = document.querySelectorAll(".open-booking-btn");
  const bookingForm = document.getElementById("bookingForm");
  const bookingFormView = document.getElementById("bookingFormView");
  const bookingSuccessView = document.getElementById("bookingSuccessView");
  const successSummary = document.getElementById("successSummary");
  const bookAnotherBtn = document.getElementById("bookAnotherBtn");

  const nameInput = document.getElementById("skaterName");
  const expSelect = document.getElementById("experienceSelect");
  const dateInput = document.getElementById("preferredDate");

  const nameError = document.getElementById("nameError");
  const expError = document.getElementById("experienceError");
  const dateError = document.getElementById("dateError");

  let lastFocusedElement = null;

  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  const openNativeDatePicker = () => {
    if (!dateInput) return;
    if (typeof dateInput.showPicker === "function") {
      try {
        dateInput.showPicker();
      } catch {
        // Ignore if browser blocks programmatic showPicker without a direct gesture
      }
    }
  };

  if (dateInput) {
    dateInput.addEventListener("click", openNativeDatePicker);
    dateInput.addEventListener("focus", openNativeDatePicker);
  }

  const clearValidationErrors = () => {
    [nameInput, expSelect, dateInput].forEach((field) => {
      if (field) field.classList.remove("is-invalid");
    });
    [nameError, expError, dateError].forEach((errEl) => {
      if (errEl) errEl.textContent = "";
    });
  };

  const resetModalViews = () => {
    clearValidationErrors();
    if (bookingFormView) bookingFormView.hidden = false;
    if (bookingSuccessView) bookingSuccessView.hidden = true;
  };

  const openModal = (preselectedExperience = "First Glide") => {
    if (!bookingModal) return;
    lastFocusedElement = document.activeElement;
    resetModalViews();

    if (expSelect && preselectedExperience) {
      const exists = Array.from(expSelect.options).some((opt) => opt.value === preselectedExperience);
      if (exists) expSelect.value = preselectedExperience;
    }

    bookingModal.hidden = false;
    requestAnimationFrame(() => bookingModal.classList.add("is-visible"));
    document.body.style.overflow = "hidden";
    if (modalDialog) modalDialog.focus();
  };

  const closeModal = () => {
    if (!bookingModal || bookingModal.hidden) return;
    bookingModal.classList.remove("is-visible");

    const finishClose = () => {
      bookingModal.hidden = true;
      const navOpen = hamburgerBtn && hamburgerBtn.getAttribute("aria-expanded") === "true";
      if (!navOpen) document.body.style.overflow = "";
      if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus();
      }
    };

    if (prefersReducedMotion) finishClose();
    else setTimeout(finishClose, 260);
  };

  openBookingBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal(btn.dataset.experience || "First Glide");
    });
  });

  if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);

  if (bookingModal) {
    bookingModal.addEventListener("click", (event) => {
      if (event.target === bookingModal) closeModal();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (bookingModal && !bookingModal.hidden) closeModal();
      else if (hamburgerBtn && hamburgerBtn.getAttribute("aria-expanded") === "true") setMobileMenuState(false);
    }
  });

  if (bookingForm) {
    bookingForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clearValidationErrors();

      let isValid = true;
      const nameVal = nameInput ? nameInput.value.trim() : "";
      const expVal = expSelect ? expSelect.value.trim() : "";
      const dateVal = dateInput ? dateInput.value.trim() : "";

      if (!nameVal) {
        isValid = false;
        if (nameInput) nameInput.classList.add("is-invalid");
        if (nameError) nameError.textContent = "Please enter your name.";
      }
      if (!expVal) {
        isValid = false;
        if (expSelect) expSelect.classList.add("is-invalid");
        if (expError) expError.textContent = "Please choose an experience.";
      }
      if (!dateVal) {
        isValid = false;
        if (dateInput) dateInput.classList.add("is-invalid");
        if (dateError) dateError.textContent = "Please select a preferred date.";
      }

      if (!isValid) return;

      if (successSummary) {
        successSummary.textContent = `Thank you, ${nameVal}. Your fictional demo request for "${expVal}" on ${dateVal} is ready to preview.`;
      }
      if (bookingFormView) bookingFormView.hidden = true;
      if (bookingSuccessView) bookingSuccessView.hidden = false;
      bookingForm.reset();
    });
  }

  if (bookAnotherBtn) bookAnotherBtn.addEventListener("click", resetModalViews);

  /* 8. HTML5 Canvas Snowfall Animation */
  const canvas = document.getElementById("snow-canvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let flakes = [];
    let animationFrameId = null;

    const createFlakes = () => {
      const count = Math.min(85, Math.max(28, Math.floor((width * height) / 22000)));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 1.1 + Math.random() * 2.4,
        speedY: 0.45 + Math.random() * 1.15,
        driftX: (Math.random() - 0.5) * 0.55,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.32 + Math.random() * 0.58,
      }));
    };

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createFlakes();
    };

    const renderSnow = (time) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      const isDark = currentTheme === "dark";

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];
        flake.y += flake.speedY;
        flake.x += flake.driftX + Math.sin(time * 0.001 + flake.phase) * 0.25;

        if (flake.y > height + 10) {
          flake.y = -10;
          flake.x = Math.random() * width;
        }
        if (flake.x > width + 10) flake.x = -10;
        else if (flake.x < -10) flake.x = width + 10;

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(220, 234, 242, ${flake.alpha})`
          : `rgba(255, 255, 255, ${Math.min(0.95, flake.alpha + 0.15)})`;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(renderSnow);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    animationFrameId = requestAnimationFrame(renderSnow);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      } else if (!document.hidden && !animationFrameId) {
        animationFrameId = requestAnimationFrame(renderSnow);
      }
    });
  }
});