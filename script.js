const yearNode = document.getElementById("year");
if (yearNode) yearNode.textContent = new Date().getFullYear();

// Theme management
const body = document.body;
const themeToggle = document.querySelector(".theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');

const getPreferredTheme = () => {
  const storedTheme = localStorage.getItem("portfolio-theme");
  if (storedTheme === "dark" || storedTheme === "light") return storedTheme;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
};

const applyTheme = (theme) => {
  body.dataset.theme = theme;
  const isLight = theme === "light";
  if (themeToggle) {
    themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  }
  if (themeMeta) {
    themeMeta.setAttribute("content", isLight ? "#f4f7fc" : "#080b12");
  }
  localStorage.setItem("portfolio-theme", theme);
};

if (themeToggle) {
  applyTheme(getPreferredTheme());
  themeToggle.addEventListener("click", () => {
    const nextTheme = body.dataset.theme === "light" ? "dark" : "light";
    applyTheme(nextTheme);
  });
}

// Scroll progress bar & header elevation
const scrollProgress = document.querySelector(".scroll-progress");
const siteHeader = document.querySelector(".site-header");
const updateScrollState = () => {
  const scrollTop = window.scrollY;
  if (scrollProgress) {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0;
    scrollProgress.style.width = `${percent}%`;
  }
  if (siteHeader) {
    siteHeader.classList.toggle("is-scrolled", scrollTop > 18);
  }
};
window.addEventListener("scroll", updateScrollState, { passive: true });
updateScrollState();

// Rotating hero role
const rotatingWords = [
  "Software Developer",
  "Frontend Developer",
  "React & React Native Dev",
  ".NET & Angular Developer"
];

const heroWord = document.querySelector(".hero-word");
if (heroWord) {
  let activeIndex = 0;
  const cycleWord = () => {
    heroWord.textContent = rotatingWords[activeIndex];
    heroWord.classList.remove("is-visible");
    void heroWord.offsetWidth;
    heroWord.classList.add("is-visible");
    activeIndex = (activeIndex + 1) % rotatingWords.length;
  };

  cycleWord();
  setInterval(cycleWord, 2200);
}

// Scroll reveal & staggered child animations
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealTargets = document.querySelectorAll("[data-reveal]");

const applyStaggerDelays = (container) => {
  container.querySelectorAll("[data-stagger]").forEach((group) => {
    [...group.children].forEach((child, index) => {
      child.style.transitionDelay = `${Math.min(index * 70, 420)}ms`;
      setTimeout(() => {
        child.style.transitionDelay = "";
      }, 900);
    });
  });
};

if (revealTargets.length) {
  revealTargets.forEach((item) => item.classList.add("reveal"));

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            applyStaggerDelays(entry.target);
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    revealTargets.forEach((item) => revealObserver.observe(item));
  } else {
    revealTargets.forEach((item) => item.classList.add("is-visible"));
  }
}

// Active nav state
const header = document.querySelector(".site-header");
const navLinks = document.querySelectorAll(".desktop-nav a");
const sections = [...navLinks]
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if (sections.length && header) {
  const setActiveNav = () => {
    const offset = window.scrollY + 180;
    let currentSection = sections[0];

    sections.forEach((section) => {
      if (offset >= section.offsetTop) currentSection = section;
    });

    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${currentSection.id}`;
      link.classList.toggle("active", isActive);
    });
  };

  setActiveNav();
  window.addEventListener("scroll", setActiveNav, { passive: true });
}

// Mobile nav drawer
const navToggle = document.querySelector(".nav-toggle");
const desktopNav = document.querySelector(".desktop-nav");
const closeNav = () => {
  if (!desktopNav || !navToggle) return;
  desktopNav.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
  document.body.classList.remove("nav-open");
};

if (navToggle && desktopNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = desktopNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("nav-open", isOpen);
  });

  navLinks.forEach((link) => link.addEventListener("click", closeNav));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNav();
  });
}

// Project category filtering
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

if (filterButtons.length && projectCards.length) {
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.filter;

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });

      projectCards.forEach((card) => {
        const matches = selected === "all" || card.dataset.category === selected;
        card.classList.remove("is-entering");
        card.classList.toggle("is-hidden", !matches);
        if (matches && !prefersReducedMotion) {
          void card.offsetWidth;
          card.classList.add("is-entering");
        }
      });
    });
  });
}

// Card spotlight hover glow on desktop
if (!prefersReducedMotion && !window.matchMedia("(pointer: coarse)").matches) {
  const spotlightCards = document.querySelectorAll(
    ".about-panel, .stat-card, .skill-group, .timeline-content, .project-card, .education-card, .contact-panel"
  );
  spotlightCards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
      card.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
    });
  });
}

// One-click copy for contact details
document.querySelectorAll(".copy-btn[data-copy]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const value = btn.dataset.copy;
    if (!value || !navigator.clipboard) return;

    try {
      await navigator.clipboard.writeText(value);
      const icon = btn.querySelector("i");
      btn.classList.add("copied");
      if (icon) icon.className = "fa-solid fa-check";

      setTimeout(() => {
        btn.classList.remove("copied");
        if (icon) icon.className = "fa-regular fa-copy";
      }, 1800);
    } catch {
      // Clipboard access denied silently
    }
  });
});

// Subtle pointer cursor on desktop
const cursorDot = document.querySelector(".cursor-dot");
const cursorRing = document.querySelector(".cursor-ring");
if (cursorDot && cursorRing && !window.matchMedia("(pointer: coarse)").matches) {
  document.addEventListener("pointermove", (event) => {
    cursorDot.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
    cursorRing.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
  });

  document
    .querySelectorAll(".button, .project-card, .skill-group, .mail-link, .nav-cta, .brand, .filter-btn")
    .forEach((element) => {
      element.addEventListener("pointerenter", () => {
        cursorDot.classList.add("is-active");
        cursorRing.classList.add("is-active");
      });

      element.addEventListener("pointerleave", () => {
        cursorDot.classList.remove("is-active");
        cursorRing.classList.remove("is-active");
      });
    });
}

// Contact form handling
const contactForm = document.getElementById("contact-form");
const formStatus = document.querySelector(".form-status");
const emailjsConfig = {
  serviceId: "service_xxxxxxx",
  templateId: "template_xxxxxxx",
  publicKey: "public_xxxxxxx"
};

const setStatus = (message, isError = false) => {
  if (!formStatus) return;
  formStatus.textContent = message;
  formStatus.classList.toggle("error", isError);
};

const fallbackMailto = (name, email, projectType, message) => {
  const subject = encodeURIComponent(`Portfolio enquiry: ${projectType || "Project opportunity"}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nProject type: ${projectType}\n\nMessage:\n${message}`);
  window.location.href = `mailto:sanchitsnarwat@gmail.com?subject=${subject}&body=${body}`;
};

if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const name = (formData.get("user_name") || "").toString().trim();
    const email = (formData.get("user_email") || "").toString().trim();
    const projectType = (formData.get("project_type") || "").toString().trim();
    const message = (formData.get("message") || "").toString().trim();

    if (!name || !email || !projectType || !message) {
      setStatus("Please complete all fields before sending your message.", true);
      return;
    }

    const isEmailJsConfigured =
      window.emailjs &&
      emailjsConfig.serviceId &&
      emailjsConfig.templateId &&
      emailjsConfig.publicKey &&
      !emailjsConfig.serviceId.includes("xxxxx") &&
      !emailjsConfig.templateId.includes("xxxxx") &&
      !emailjsConfig.publicKey.includes("xxxxx");

    try {
      if (isEmailJsConfigured) {
        emailjs.init({ publicKey: emailjsConfig.publicKey });
        await emailjs.send(emailjsConfig.serviceId, emailjsConfig.templateId, {
          from_name: name,
          reply_to: email,
          project_type: projectType,
          message,
          to_email: "sanchitsnarwat@gmail.com"
        });

        setStatus("Thanks! Your message was sent successfully.");
        contactForm.reset();
        return;
      }

      setStatus("Opening your email client...");
      fallbackMailto(name, email, projectType, message);
    } catch {
      fallbackMailto(name, email, projectType, message);
    }
  });
}
