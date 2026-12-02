/**
 * Bharat Sharma — Personal Portfolio Interactivity
 */

const PROJECTS_DATA = {
  ecommerce: {
    category: "Featured • MERN Stack",
    title: "Full-Stack E-Commerce Web Application",
    summary:
      "Developed a full-stack e-commerce platform using the MERN stack (MongoDB, Express.js, React, and Node.js) with end-to-end client-server communication.",
    highlights: [
      "Modular React frontend for browsing products and managing cart state.",
      "Express.js and Node.js backend structured around REST APIs.",
      "MongoDB data persistence for products, user accounts, and order flows.",
    ],
    stack: ["MongoDB", "Express.js", "React", "Node.js", "REST APIs"],
  },
  portfolio: {
    category: "Responsive UI • Week 1",
    title: "Personal Portfolio Website",
    summary:
      "A responsive personal portfolio built from scratch using semantic HTML5, CSS3 Grid/Flexbox, and vanilla JavaScript without external UI frameworks.",
    highlights: [
      "Mobile-first responsive layout with accessible navigation drawer and keyboard support.",
      "Persistent dark/light theme switcher and interactive skill/project filters.",
      "Client-side contact form validation, clipboard copy action, and project detail modal.",
    ],
    stack: ["HTML5", "CSS3", "JavaScript (ES6+)", "Responsive Design"],
  },
};

function initThemeToggle() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("portfolio-theme");

  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  } else if (window.matchMedia("(prefers-color-scheme: light)").matches) {
    root.setAttribute("data-theme", "light");
  }

  toggleBtn?.addEventListener("click", () => {
    const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", nextTheme);
    localStorage.setItem("portfolio-theme", nextTheme);
  });
}

function initMobileMenu() {
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  if (!navToggle || !navMenu) return;

  const setOpen = (isOpen) => {
    navMenu.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  };

  navToggle.addEventListener("click", () => {
    const currentlyOpen = navToggle.getAttribute("aria-expanded") === "true";
    setOpen(!currentlyOpen);
  });

  navMenu.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.classList.contains("open")) {
      setOpen(false);
      navToggle.focus();
    }
  });
}

function initScrollSpy() {
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-link");
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        navLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
        });
      });
    },
    { rootMargin: "-40% 0px -50% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

function setupFilterGroup({ buttonSelector, itemSelector, filterAttr, categoryAttr }) {
  const buttons = document.querySelectorAll(buttonSelector);
  const items = document.querySelectorAll(itemSelector);
  if (!buttons.length || !items.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute(filterAttr);

      buttons.forEach((other) => {
        const isActive = other === btn;
        other.classList.toggle("active", isActive);
        other.setAttribute("aria-selected", String(isActive));
      });

      items.forEach((item) => {
        const matches = selected === "all" || item.getAttribute(categoryAttr) === selected;
        item.hidden = !matches;
      });
    });
  });
}

function initProjectModal() {
  const modal = document.getElementById("project-modal");
  const closeBtn = document.getElementById("modal-close");
  const categoryEl = document.getElementById("modal-category");
  const titleEl = document.getElementById("modal-title");
  const summaryEl = document.getElementById("modal-summary");
  const highlightsEl = document.getElementById("modal-highlights");
  const stackEl = document.getElementById("modal-stack");
  if (!modal || !closeBtn) return;

  let lastTrigger = null;

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
    lastTrigger?.focus();
  };

  const openModal = (projectId, trigger) => {
    const project = PROJECTS_DATA[projectId];
    if (!project) return;

    lastTrigger = trigger;
    categoryEl.textContent = project.category;
    titleEl.textContent = project.title;
    summaryEl.textContent = project.summary;

    highlightsEl.replaceChildren(
      ...project.highlights.map((text) => {
        const li = document.createElement("li");
        li.textContent = text;
        return li;
      })
    );

    stackEl.replaceChildren(
      ...project.stack.map((tech) => {
        const span = document.createElement("span");
        span.className = "tag";
        span.textContent = tech;
        return span;
      })
    );

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  };

  document.querySelectorAll(".view-project-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal(btn.getAttribute("data-project-id"), btn);
    });
  });

  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) closeModal();
  });
}

function initCopyEmail() {
  const copyBtn = document.getElementById("copy-email-btn");
  const emailLink = document.getElementById("contact-email-link");
  if (!copyBtn || !emailLink) return;

  copyBtn.addEventListener("click", async () => {
    const emailText = emailLink.textContent.trim();
    try {
      await navigator.clipboard.writeText(emailText);
      copyBtn.textContent = "Copied!";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 2000);
    } catch {
      copyBtn.textContent = "Select & Copy";
    }
  });
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");
  if (!form || !statusEl) return;

  const validators = [
    {
      id: "name",
      errorId: "name-error",
      check: (val) => (val.length >= 2 ? "" : "Please enter at least 2 characters for your name."),
    },
    {
      id: "email",
      errorId: "email-error",
      check: (val) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? "" : "Please enter a valid email address.",
    },
    {
      id: "subject",
      errorId: "subject-error",
      check: (val) => (val.length >= 3 ? "" : "Please enter a brief subject."),
    },
    {
      id: "message",
      errorId: "message-error",
      check: (val) => (val.length >= 10 ? "" : "Please write at least 10 characters in your message."),
    },
  ];

  const validateField = ({ id, errorId, check }) => {
    const input = document.getElementById(id);
    const errorEl = document.getElementById(errorId);
    if (!input || !errorEl) return true;

    const message = check(input.value.trim());
    errorEl.textContent = message;
    input.setAttribute("aria-invalid", String(Boolean(message)));
    return !message;
  };

  validators.forEach((rule) => {
    const input = document.getElementById(rule.id);
    input?.addEventListener("input", () => validateField(rule));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const isValid = validators.every(validateField);

    if (!isValid) {
      statusEl.textContent = "Please fix the highlighted fields before sending.";
      statusEl.className = "form-status error";
      return;
    }

    const senderName = document.getElementById("name").value.trim();
    statusEl.textContent = `Thanks, ${senderName}! Your message has been validated and prepared (connect a backend or Formspree endpoint to receive live emails).`;
    statusEl.className = "form-status success";
    form.reset();
  });
}

function initScrollReveal() {
  const targets = document.querySelectorAll(".reveal");
  if (!targets.length) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  targets.forEach((el) => observer.observe(el));
}

document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  initThemeToggle();
  initMobileMenu();
  initScrollSpy();
  setupFilterGroup({
    buttonSelector: "[data-skill-filter]",
    itemSelector: "[data-skill-category]",
    filterAttr: "data-skill-filter",
    categoryAttr: "data-skill-category",
  });
  setupFilterGroup({
    buttonSelector: "[data-project-filter]",
    itemSelector: "[data-project-category]",
    filterAttr: "data-project-filter",
    categoryAttr: "data-project-category",
  });
  initProjectModal();
  initCopyEmail();
  initContactForm();
  initScrollReveal();
});
