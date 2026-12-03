document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mainNav = document.getElementById("mainNav");
  const navLinks = document.querySelectorAll(".nav-link");
  const yearSpan = document.getElementById("currentYear");

  if (yearSpan) {
    yearSpan.textContent = String(new Date().getFullYear());
  }

  // Sticky header shadow
  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY > 12) {
        header?.classList.add("scrolled");
      } else {
        header?.classList.remove("scrolled");
      }
    },
    { passive: true }
  );

  // Mobile navigation toggle
  mobileMenuBtn?.addEventListener("click", () => {
    const isOpen = mainNav?.classList.toggle("open");
    mobileMenuBtn.setAttribute("aria-expanded", String(Boolean(isOpen)));
  });

  // Close mobile nav & update active pill on click
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.forEach((item) => item.classList.remove("active"));
      link.classList.add("active");
      mainNav?.classList.remove("open");
      mobileMenuBtn?.setAttribute("aria-expanded", "false");
    });
  });

  // Highlight nav link based on scroll position
  const sections = document.querySelectorAll("main section[id]");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        navLinks.forEach((link) => {
          const matches = link.getAttribute("href") === `#${id}`;
          link.classList.toggle("active", matches);
        });
      });
    },
    { rootMargin: "-40% 0px -50% 0px" }
  );
  sections.forEach((section) => observer.observe(section));

  // Enrollment Modal
  const enrollDialog = document.getElementById("enrollDialog");
  const closeEnrollBtn = document.getElementById("closeEnrollBtn");
  const modalCourseSelect = document.getElementById("modalCourse");
  const modalEnrollForm = document.getElementById("modalEnrollForm");
  const modalFeedback = document.getElementById("modalFeedback");

  function openEnrollModal(courseName) {
    if (!enrollDialog) return;
    if (courseName && modalCourseSelect) {
      const optionExists = Array.from(modalCourseSelect.options).some(
        (opt) => opt.value === courseName
      );
      if (optionExists) {
        modalCourseSelect.value = courseName;
      }
    }
    if (modalFeedback) {
      modalFeedback.textContent = "";
      modalFeedback.className = "form-feedback";
    }
    enrollDialog.showModal();
  }

  document.querySelectorAll("[data-open-enroll]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openEnrollModal(trigger.getAttribute("data-course"));
    });
    if (trigger.getAttribute("role") === "button") {
      trigger.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openEnrollModal(trigger.getAttribute("data-course"));
        }
      });
    }
  });

  closeEnrollBtn?.addEventListener("click", () => enrollDialog?.close());
  enrollDialog?.addEventListener("click", (event) => {
    if (event.target === enrollDialog) {
      enrollDialog.close();
    }
  });

  // Enrollment form -> WhatsApp integration
  const WHATSAPP_NUMBER = "918970143193";

  function handleFormSubmit(form, feedbackEl) {
    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        if (feedbackEl) {
          feedbackEl.textContent = "Please enter a valid name and 10-digit phone number.";
          feedbackEl.className = "form-feedback error";
        }
        return;
      }

      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const course = String(data.get("course") || "Driving Course");
      const slot = String(data.get("slot") || "preferred slot");

      const message = [
        "Hello Trimukha Driving School, I would like to enroll:",
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Course: ${course}`,
        `Preferred Slot: ${slot}`,
      ].join("\n");

      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");

      if (feedbackEl) {
        feedbackEl.textContent = `Opening WhatsApp for ${name} (${course} – ${slot}). If it didn't open, `;
        const link = document.createElement("a");
        link.href = whatsappUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "click here to send on WhatsApp";
        link.style.textDecoration = "underline";
        link.style.fontWeight = "700";
        feedbackEl.appendChild(link);
        feedbackEl.appendChild(document.createTextNode("."));
        feedbackEl.className = "form-feedback success";
      }
      form.reset();
    });
  }

  handleFormSubmit(modalEnrollForm, modalFeedback);

  // Gallery Lightbox
  const lightboxDialog = document.getElementById("lightboxDialog");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const closeLightboxBtn = document.getElementById("closeLightboxBtn");

  document.querySelectorAll("[data-lightbox]").forEach((item) => {
    item.addEventListener("click", () => {
      const src = item.getAttribute("data-lightbox");
      const caption = item.getAttribute("data-caption") || "";
      if (lightboxImg && src) {
        lightboxImg.src = src;
        lightboxImg.alt = caption;
      }
      if (lightboxCaption) {
        lightboxCaption.textContent = caption;
      }
      lightboxDialog?.showModal();
    });
  });

  closeLightboxBtn?.addEventListener("click", () => lightboxDialog?.close());
  lightboxDialog?.addEventListener("click", (event) => {
    if (event.target === lightboxDialog) {
      lightboxDialog.close();
    }
  });

  // Course card hover video playback
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  document.querySelectorAll(".course-card-video").forEach((card) => {
    const video = card.querySelector(".course-hover-video");
    if (!video) return;

    card.addEventListener("mouseenter", () => {
      if (prefersReducedMotion.matches) return;
      video.play().catch(() => {});
    });

    card.addEventListener("mouseleave", () => {
      video.pause();
    });
  });
});
