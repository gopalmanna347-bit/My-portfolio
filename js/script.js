
document.addEventListener("DOMContentLoaded", () => {
  // 1. Current year in footer
  const yearElement = document.getElementById("current-year");
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // 2. Sticky navbar scroll state
  const navbar = document.getElementById("navbar");

  const syncNavbar = () => {
    if (!navbar) return;
    navbar.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  syncNavbar();
  window.addEventListener("scroll", syncNavbar, { passive: true });

  // 3. Mobile navigation menu
  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const iconOpen = document.getElementById("menu-icon-open");
  const iconClose = document.getElementById("menu-icon-close");

  const setMenuOpen = (open) => {
    if (!menuToggle || !mobileMenu || !iconOpen || !iconClose) return;

    mobileMenu.classList.toggle("is-open", open);
    mobileMenu.setAttribute("aria-hidden", String(!open));
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );

    iconOpen.hidden = open;
    iconClose.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
  };

  menuToggle?.addEventListener("click", () => {
    const isOpen = mobileMenu?.classList.contains("is-open");
    setMenuOpen(!isOpen);
  });

  document.querySelectorAll("[data-mobile-link]").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileMenu?.classList.contains("is-open")) {
      setMenuOpen(false);
      menuToggle?.focus();
    }
  });

  // 4. Scroll reveal animation
  const revealItems = document.querySelectorAll(".reveal");

  const revealAboveFold = () => {
    revealItems.forEach((element) => {
      if (element.getBoundingClientRect().top <= window.innerHeight * 0.95) {
        element.classList.add("is-visible");
      }
    });
  };

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (
            entry.isIntersecting ||
            entry.boundingClientRect.top < window.innerHeight
          ) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );

    revealItems.forEach((element) => revealObserver.observe(element));
    revealAboveFold();
    window.addEventListener("hashchange", revealAboveFold);
  } else {
    revealItems.forEach((element) => element.classList.add("is-visible"));
  }

  // 5. Highlight the navigation link for the visible section
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll("[data-nav-link]");

  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const sectionId = entry.target.getAttribute("id");

            navLinks.forEach((link) => {
              link.classList.toggle(
                "is-active",
                link.getAttribute("href") === `#${sectionId}`
              );
            });
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // 6. Skills category filter
  const filterTabs = document.querySelectorAll("[data-skill-filter]");
  const skillCards = document.querySelectorAll("[data-skill-category]");

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const selectedCategory = tab.getAttribute("data-skill-filter");

      filterTabs.forEach((item) => {
        const isActive = item === tab;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });

      skillCards.forEach((card) => {
        const cardCategory = card.getAttribute("data-skill-category");
        const shouldShow =
          selectedCategory === "all" || cardCategory === selectedCategory;

        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });

  // 7. Contact form validation and Netlify submission
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  contactForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!(contactForm instanceof HTMLFormElement) || !formStatus) return;

    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!name || !email || !message) {
      formStatus.textContent = "Please complete all fields before sending.";
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      formStatus.textContent = "Please enter a valid email address.";
      return;
    }

    formStatus.textContent = "Sending message...";

    try {
      const encodedData = new URLSearchParams(formData).toString();

      const response = await fetch("/", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: encodedData
      });

      if (!response.ok) {
        throw new Error("Netlify form submission failed.");
      }

      formStatus.textContent = "Thank you! Your message has been sent.";
      contactForm.reset();
    } catch (error) {
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\n\n${message}`
      );

      formStatus.textContent =
        "Netlify form could not be reached. Opening your email app instead.";

      window.location.href =
        `mailto:gopalmanna347@gmail.com?subject=${subject}&body=${body}`;
    }
  });
});
