(function () {
  "use strict";

  const nav = document.getElementById("nav");
  const navLinks = document.querySelectorAll(".nav__link");
  const sections = document.querySelectorAll("section[id]");

  // Sticky nav shadow on scroll
  window.addEventListener("scroll", function () {
    if (window.scrollY > 10) {
      nav.classList.add("nav--scrolled");
    } else {
      nav.classList.remove("nav--scrolled");
    }
    updateActiveNav();
  });

  // Active nav link based on scroll position
  function updateActiveNav() {
    const scrollPos = window.scrollY + nav.offsetHeight + 100;
    let current = "";

    sections.forEach(function (section) {
      if (section.offsetTop <= scrollPos) {
        current = section.getAttribute("id");
      }
    });

    navLinks.forEach(function (link) {
      link.classList.remove("nav__link--active");
      if (link.getAttribute("href") === "#" + current) {
        link.classList.add("nav__link--active");
      }
    });
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (targetId === "#") return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const offset = nav.offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({ top: top, behavior: "smooth" });
    });
  });

  // Event tabs
  const tabs = document.querySelectorAll(".tab");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        t.classList.remove("tab--active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("tab--active");
      tab.setAttribute("aria-selected", "true");
    });
  });

  // Carousel navigation
  function scrollCarousel(carousel, direction) {
    const item = carousel.querySelector(".carousel__item, .event-card");
    const scrollAmount = item ? item.offsetWidth + 27 : 400;
    carousel.scrollBy({ left: scrollAmount * direction, behavior: "smooth" });
  }

  document.querySelectorAll("[data-carousel-next]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const carouselId = btn.getAttribute("data-carousel-next");
      const carousel = document.getElementById(carouselId);
      if (!carousel) return;
      scrollCarousel(carousel, 1);
    });
  });

  document.querySelectorAll("[data-carousel-prev]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const carouselId = btn.getAttribute("data-carousel-prev");
      const carousel = document.getElementById(carouselId);
      if (!carousel) return;
      scrollCarousel(carousel, -1);
    });
  });

  // Governança — seletor de gestão e troca de carrossel
  const governancaSection = document.querySelector(".governança");
  if (governancaSection) {
    const selector = governancaSection.querySelector(".governança__selector");
    const toggle = governancaSection.querySelector(".governança__selector-toggle");
    const menu = governancaSection.querySelector(".governança__selector-menu");
    const label = governancaSection.querySelector(".governança__selector-label");
    const options = governancaSection.querySelectorAll(".governança__selector-option");
    const transitionMs = 350;

    function closeMenu() {
      selector.classList.remove("governança__selector--open");
      toggle.setAttribute("aria-expanded", "false");
      setTimeout(function () {
        menu.hidden = true;
      }, 300);
    }

    function openMenu() {
      menu.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      requestAnimationFrame(function () {
        selector.classList.add("governança__selector--open");
      });
    }

    function switchGestao(gestao, optionEl) {
      const currentActive = governancaSection.querySelector(".governança__carousel-panel--active");
      const targetPanel = governancaSection.querySelector('[data-gestao-panel="' + gestao + '"]');

      if (!targetPanel || targetPanel === currentActive) {
        closeMenu();
        return;
      }

      options.forEach(function (opt) {
        opt.classList.remove("governança__selector-option--active");
        opt.setAttribute("aria-selected", "false");
      });
      optionEl.classList.add("governança__selector-option--active");
      optionEl.setAttribute("aria-selected", "true");
      label.textContent = optionEl.textContent.trim();

      if (currentActive) {
        currentActive.classList.add("governança__carousel-panel--leaving");
        currentActive.classList.remove("governança__carousel-panel--active");
        currentActive.setAttribute("aria-hidden", "true");
        currentActive.setAttribute("inert", "");
      }

      targetPanel.classList.add("governança__carousel-panel--active");
      targetPanel.setAttribute("aria-hidden", "false");
      targetPanel.removeAttribute("inert");

      setTimeout(function () {
        if (currentActive) {
          currentActive.classList.remove("governança__carousel-panel--leaving");
        }
      }, transitionMs);

      closeMenu();
    }

    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      if (selector.classList.contains("governança__selector--open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    options.forEach(function (option) {
      option.addEventListener("click", function () {
        switchGestao(option.getAttribute("data-gestao"), option);
      });
    });

    document.addEventListener("click", function (e) {
      if (!selector.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeMenu();
      }
    });
  }

  // Contact form
  const form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const btn = form.querySelector(".btn--submit");
      const originalText = btn.textContent;
      btn.textContent = "Mensagem enviada!";
      btn.disabled = true;
      setTimeout(function () {
        btn.textContent = originalText;
        btn.disabled = false;
        form.reset();
      }, 3000);
    });
  }

  updateActiveNav();
})();
