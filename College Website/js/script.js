/* ==========================================================================
   GCET Jammu - Shared Website Interactions (js/script.js)
   Demonstrates: DOM Manipulation, Events (click, mouseover, submit), localStorage
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // 0. Hero Slider on Homepage
  const heroSlider = document.getElementById("heroSlider");
  const heroTitle = document.getElementById("heroSlideTitle");
  const heroMotto = document.getElementById("heroSlideMotto");
  const heroPrevBtn = document.getElementById("heroPrevBtn");
  const heroNextBtn = document.getElementById("heroNextBtn");
  const heroDots = document.querySelectorAll(".hero-dot");
  const heroSearchToggle = document.getElementById("heroSearchToggle");

  if (heroSlider && heroTitle && heroMotto) {
    const slides = [
      {
        img: "https://gcetj.ac.in/photos/college-building/adm.jpg",
        title: "GCET <span>Jammu</span>",
        motto: "LEARN \u2022 INNOVATE \u2022 EXCEL"
      },
      {
        img: "https://jkalerts.com/wp-content/uploads//2016/08/GCET-JAMMU.jpg",
        title: "Engineering <span>Excellence</span>",
        motto: "QUALITY EDUCATION \u2022 MODERN LABS"
      },
      {
        img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRCpf-FoOV3LHU15hZ_zsBLK-cZhD39T379GO1yoU3CLA&s=10",
        title: "Future <span>Ready</span>",
        motto: "RESEARCH \u2022 PLACEMENTS \u2022 GROWTH"
      }
    ];

    let currentSlide = 0;

    const showSlide = (index) => {
      currentSlide = (index + slides.length) % slides.length;
      const slide = slides[currentSlide];
      heroSlider.style.backgroundImage = `url('${slide.img}')`;
      heroTitle.innerHTML = slide.title;
      heroMotto.textContent = slide.motto;
      heroDots.forEach((dot, i) => dot.classList.toggle("active", i === currentSlide));
    };

    if (heroPrevBtn) heroPrevBtn.addEventListener("click", () => showSlide(currentSlide - 1));
    if (heroNextBtn) heroNextBtn.addEventListener("click", () => showSlide(currentSlide + 1));
    heroDots.forEach((dot) => {
      dot.addEventListener("click", () => showSlide(Number(dot.dataset.slide)));
    });
  }

  if (heroSearchToggle) {
    heroSearchToggle.addEventListener("click", () => {
      const term = prompt("Search GCET Jammu (e.g. admission, faculty, gallery, login, contact):");
      if (!term) return;
      const q = term.trim().toLowerCase();
      if (q.includes("login") || q.includes("portal")) window.location.href = "login.html";
      else if (q.includes("admi")) window.location.href = "admission.html";
      else if (q.includes("facul")) window.location.href = "faculty.html";
      else if (q.includes("gall")) window.location.href = "gallery.html";
      else if (q.includes("about")) window.location.href = "about.html";
      else if (q.includes("contact")) window.location.href = "contact.html";
      else alert(`No direct page match for "${term}".`);
    });
  }

  // 1. Light / Dark Mode Toggle (persisted in localStorage)
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const savedTheme = localStorage.getItem("gcetTheme");

  const applyTheme = (mode) => {
    if (mode === "dark") {
      document.body.classList.add("dark-mode");
      if (themeToggleBtn) themeToggleBtn.textContent = "Light Mode";
    } else {
      document.body.classList.remove("dark-mode");
      if (themeToggleBtn) themeToggleBtn.textContent = "Dark Mode";
    }
  };

  applyTheme(savedTheme === "dark" ? "dark" : "light");

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const isDark = document.body.classList.contains("dark-mode");
      const nextTheme = isDark ? "light" : "dark";
      localStorage.setItem("gcetTheme", nextTheme);
      applyTheme(nextTheme);
    });
  }

  // 2. Mobile Navigation Menu Toggle
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mainNavLinks = document.getElementById("mainNavLinks");

  if (mobileMenuBtn && mainNavLinks) {
    mobileMenuBtn.addEventListener("click", () => {
      const isOpen = mainNavLinks.classList.toggle("open");
      mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // 3. Live Date & Time
  const liveDateTimeEl = document.getElementById("liveDateTime");
  if (liveDateTimeEl) {
    const updateDateTime = () => {
      const now = new Date();
      liveDateTimeEl.textContent = now.toLocaleString("en-IN", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      });
    };
    updateDateTime();
    setInterval(updateDateTime, 1000);
  }

  // 4. Show / Hide Additional College Information
  const toggleInfoBtn = document.getElementById("toggleCollegeInfoBtn");
  const extraInfoBox = document.getElementById("extraCollegeInfo");

  if (toggleInfoBtn && extraInfoBox) {
    toggleInfoBtn.addEventListener("click", () => {
      const isHidden = extraInfoBox.classList.toggle("hidden");
      toggleInfoBtn.textContent = isHidden ? "Show More Info" : "Hide Extra Info";
    });
  }

  // 5. Interactive Photo Gallery Lightbox
  const galleryItems = document.querySelectorAll(".gallery-item");
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const closeLightboxBtn = document.getElementById("closeLightboxBtn");

  if (galleryItems.length > 0 && lightboxModal && lightboxImg && lightboxCaption) {
    galleryItems.forEach((item) => {
      item.addEventListener("click", () => {
        const img = item.querySelector("img");
        if (!img) return;
        lightboxImg.src = img.src;
        lightboxCaption.textContent = item.dataset.caption || img.alt;
        lightboxModal.classList.remove("hidden");
      });
    });

    const closeLightbox = () => lightboxModal.classList.add("hidden");

    if (closeLightboxBtn) {
      closeLightboxBtn.addEventListener("click", closeLightbox);
    }

    lightboxModal.addEventListener("click", (event) => {
      if (event.target === lightboxModal) closeLightbox();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeLightbox();
    });
  }

  // 6. Mouseover Event on Feature Cards
  const featureCards = document.querySelectorAll(".feature-card");
  featureCards.forEach((card) => {
    card.addEventListener("mouseover", () => {
      card.style.boxShadow = "0 8px 22px rgba(8, 127, 140, 0.22)";
    });
    card.addEventListener("mouseout", () => {
      card.style.boxShadow = "";
    });
  });

  // 7. Header Search Form
  const searchForm = document.getElementById("headerSearchForm");
  const searchInput = document.getElementById("headerSearchInput");
  if (searchForm && searchInput) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const query = searchInput.value.trim().toLowerCase();
      if (!query) return;

      if (query.includes("login") || query.includes("portal")) {
        window.location.href = "login.html";
      } else if (query.includes("admi")) {
        window.location.href = "admission.html";
      } else if (query.includes("facul")) {
        window.location.href = "faculty.html";
      } else if (query.includes("gall")) {
        window.location.href = "gallery.html";
      } else if (query.includes("about")) {
        window.location.href = "about.html";
      } else if (query.includes("contact")) {
        window.location.href = "contact.html";
      } else {
        alert(`No direct page match for "${searchInput.value.trim()}". Try: admission, faculty, gallery, login, or contact.`);
      }
    });
  }

  // 8. Contact Form Demo Handler
  const contactForm = document.getElementById("contactForm");
  const contactStatus = document.getElementById("contactStatus");
  if (contactForm && contactStatus) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      contactStatus.textContent = "Thank you! Your message has been recorded.";
      contactStatus.className = "alert alert-success";
      contactForm.reset();
    });
  }

  // 9. Back to Top Button
  const backToTopBtn = document.getElementById("backToTopBtn");
  if (backToTopBtn) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 250) {
        backToTopBtn.classList.add("show");
      } else {
        backToTopBtn.classList.remove("show");
      }
    });

    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
});
