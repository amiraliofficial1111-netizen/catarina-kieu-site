(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");
  const year = document.getElementById("year");

  if (year) year.textContent = String(new Date().getFullYear());

  const navLinks = [...(nav?.querySelectorAll("a") || [])];
  const parts = location.pathname.replace(/\/+$/, "").split("/").filter(Boolean);
  const leaf = (parts[parts.length - 1] || "").toLowerCase();
  const pageKey =
    !leaf || leaf === "index.html"
      ? "home"
      : leaf === "about-the-book"
        ? "about-book"
        : leaf === "about-the-author"
          ? "author"
          : leaf === "series"
            ? "series"
            : leaf === "contact"
              ? "contact"
              : "home";

  const setActiveNav = () => {
    navLinks.forEach((link) => {
      if (link.classList.contains("btn")) {
        link.classList.remove("is-active");
        return;
      }
      const key = link.getAttribute("data-nav");
      link.classList.toggle("is-active", key === pageKey);
    });
  };

  setActiveNav();

  /* Sticky header shadow */
  const onScroll = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const menuLabel = (open) => {
    const dict = window.SiteI18n?.translations?.[localStorage.getItem("site-lang") || "en"];
    if (dict) return open ? dict["nav.closeMenu"] : dict["nav.openMenu"];
    return open ? "Close menu" : "Open menu";
  };

  /* Mobile nav */
  toggle?.addEventListener("click", () => {
    const open = nav?.classList.toggle("is-open");
    header?.classList.toggle("menu-open", Boolean(open));
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", menuLabel(Boolean(open)));
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      nav?.classList.remove("is-open");
      header?.classList.remove("menu-open");
      toggle?.setAttribute("aria-expanded", "false");
      toggle?.setAttribute("aria-label", menuLabel(false));
    });
  });

  /* FAQ: only one open at a time */
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  /* Contact form */
  const contactForm = document.getElementById("contact-form");
  const contactStatus = document.getElementById("contact-status");
  if (contactForm) {
    const t = (key) =>
      window.SiteI18n?.translations?.[localStorage.getItem("site-lang") || "en"]?.[key] ||
      window.SiteI18n?.translations?.en?.[key] ||
      "";

    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = contactForm.querySelector("#contact-name");
      const email = contactForm.querySelector("#contact-email");
      const subject = contactForm.querySelector("#contact-subject");
      const message = contactForm.querySelector("#contact-message");
      const fields = [name, email, subject, message];

      fields.forEach((f) => f.classList.remove("is-invalid"));
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
      let ok = true;
      fields.forEach((f) => {
        if (!f.value.trim() || (f === email && !emailOk)) {
          f.classList.add("is-invalid");
          ok = false;
        }
      });

      if (!contactStatus) return;
      contactStatus.hidden = false;

      if (!ok) {
        contactStatus.textContent = t("contact.error") || "Please complete all required fields with a valid email.";
        contactStatus.classList.add("is-error");
        return;
      }

      contactStatus.classList.remove("is-error");
      contactStatus.textContent = t("contact.success") || "Thank you. Your message is ready to send.";

      const body = [
        `${t("contact.mailBodyName") || "Name:"} ${name.value.trim()}`,
        `${t("contact.mailBodyEmail") || "Email:"} ${email.value.trim()}`,
        "",
        message.value.trim(),
      ].join("\n");
      const mailto = `mailto:hello@catarinakieu.com?subject=${encodeURIComponent(subject.value.trim())}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
      contactForm.reset();
    });
  }

  /* Scroll reveal */
  const revealTargets = document.querySelectorAll(
    ".pillar, .featured-visual, .featured-copy, .author-portrait, .author-bio, .series-book, .reader-exp, .faq, .contact-page-inner"
  );

  revealTargets.forEach((el) => el.classList.add("will-reveal"));

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  }
})();
