document.addEventListener("DOMContentLoaded", () => {
  const html = document.documentElement;
  const navbar = document.getElementById("navbar");
  const scrollProgress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const langToggle = document.getElementById("langToggle");
  const langLabel = document.getElementById("langLabel");
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const serviceSelect = document.getElementById("serviceSelect");
  const serviceWhatsApp = document.getElementById("serviceWhatsApp");
  const inquiryForm = document.getElementById("inquiryForm");
  const inquirySubmit = document.getElementById("inquirySubmit");
  const formStatus = document.getElementById("formStatus");
  const clientName = document.getElementById("clientName");
  const clientContact = document.getElementById("clientContact");
  const clientDetails = document.getElementById("clientDetails");

  const WHATSAPP_NUMBER = "970567690523";
  let formStatusKey = "";

  const FORM_MESSAGES = {
    ar: {
      submit: "إرسال الطلب عبر واتساب",
      opened: "تم تجهيز بياناتك وفتح واتساب — اضغط إرسال داخل التطبيق ليصلني طلبك فوراً."
    },
    en: {
      submit: "Send Inquiry on WhatsApp",
      opened: "Your details are ready in WhatsApp — tap Send in the app to complete your request."
    }
  };

  // 1. إدارة المظهر (نهاري / ليلي)
  let currentTheme = localStorage.getItem("dana_theme") || "light";
  applyTheme(currentTheme);

  themeToggle?.addEventListener("click", () => {
    currentTheme = currentTheme === "light" ? "dark" : "light";
    localStorage.setItem("dana_theme", currentTheme);
    applyTheme(currentTheme);
  });

  function applyTheme(theme) {
    html.setAttribute("data-theme", theme);
    if (themeIcon) themeIcon.textContent = theme === "dark" ? "☀" : "☾";
  }

  // 2. إدارة اللغة (عربي / إنجليزي)
  let currentLang = localStorage.getItem("dana_lang") || "ar";
  applyLanguage(currentLang);

  langToggle?.addEventListener("click", () => {
    currentLang = currentLang === "ar" ? "en" : "ar";
    localStorage.setItem("dana_lang", currentLang);
    applyLanguage(currentLang);
  });

  function applyLanguage(lang) {
    html.setAttribute("lang", lang);
    html.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    if (langLabel) langLabel.textContent = lang === "ar" ? "EN" : "AR";

    document.querySelectorAll("[data-ar][data-en]").forEach((el) => {
      el.textContent = el.getAttribute(`data-${lang}`);
    });
    document.querySelectorAll("[data-placeholder-ar][data-placeholder-en]").forEach((el) => {
      el.setAttribute("placeholder", el.getAttribute(`data-placeholder-${lang}`));
    });

    updateServiceWhatsApp();
    renderFormStatus();
  }

  // 3. ربط الخدمة المختارة برسالة واتساب
  function getSelectedServiceLabel() {
    if (!serviceSelect) return "";
    const option = serviceSelect.options[serviceSelect.selectedIndex];
    return currentLang === "en"
      ? option?.getAttribute("data-en") || option?.textContent || ""
      : option?.getAttribute("data-ar") || option?.value || "";
  }

  function updateServiceWhatsApp() {
    if (!serviceSelect || !serviceWhatsApp) return;
    const serviceName = getSelectedServiceLabel();

    const msg =
      currentLang === "en"
        ? `Hello Dana Design, I would like to inquire about: ${serviceName}. Could you share pricing and project details?`
        : `مرحباً دانا ديزاين، أرغب بالاستفسار عن خدمة: ${serviceName}. ممكن تفاصيل التنفيذ والتسعير؟`;

    serviceWhatsApp.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  }

  serviceSelect?.addEventListener("change", updateServiceWhatsApp);

  // 4. إرسال بيانات النموذج مرتّبة مباشرة إلى واتساب
  function setFormStatus(key, type) {
    formStatusKey = key;
    if (!formStatus) return;
    formStatus.className = "form-status";
    if (!key) {
      formStatus.textContent = "";
      return;
    }
    formStatus.textContent = FORM_MESSAGES[currentLang][key] || "";
    if (type) formStatus.classList.add(`is-${type}`);
  }

  function renderFormStatus() {
    if (formStatus && formStatusKey) {
      formStatus.textContent = FORM_MESSAGES[currentLang][formStatusKey] || "";
    }
    if (inquirySubmit) {
      inquirySubmit.textContent = FORM_MESSAGES[currentLang].submit;
    }
  }

  inquiryForm?.addEventListener("submit", (e) => {
    e.preventDefault();

    const honeypot = inquiryForm.querySelector('input[name="_gotcha"]');
    if (honeypot?.value) return;

    const name = (clientName?.value || "").trim();
    const contact = (clientContact?.value || "").trim();
    const details = (clientDetails?.value || "").trim();
    const service = getSelectedServiceLabel();

    const lines =
      currentLang === "en"
        ? [
            "Hello Dana Design, I have a new project inquiry:",
            `• Name: ${name}`,
            `• Contact: ${contact}`,
            `• Service: ${service}`,
            ...(details ? [`• Details: ${details}`] : [])
          ]
        : [
            "مرحباً دانا ديزاين، عندي طلب تصميم جديد من الموقع:",
            `• الاسم: ${name}`,
            `• وسيلة التواصل: ${contact}`,
            `• الخدمة: ${service}`,
            ...(details ? [`• التفاصيل: ${details}`] : [])
          ];

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    const popup = window.open(waUrl, "_blank");
    if (popup) {
      popup.opener = null;
    } else {
      window.location.href = waUrl;
    }

    inquiryForm.reset();
    updateServiceWhatsApp();
    setFormStatus("opened", "success");
  });

  // 5. قائمة الجوال
  menuToggle?.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
    });
  });

  // 6. شريط التقدم + تمييز الرابط النشط + زر العودة للأعلى
  const sections = document.querySelectorAll("section[id], main[id]");
  const navItems = document.querySelectorAll(".nav-link");

  window.addEventListener(
    "scroll",
    () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

      if (scrollProgress) scrollProgress.style.width = `${pct}%`;
      navbar?.classList.toggle("scrolled", scrollTop > 16);
      backToTop?.classList.toggle("visible", scrollTop > 480);

      let activeId = "hero";
      sections.forEach((sec) => {
        if (scrollTop >= sec.offsetTop - 160) activeId = sec.id;
      });
      navItems.forEach((item) => {
        item.classList.toggle("active", item.getAttribute("href") === `#${activeId}`);
      });
    },
    { passive: true }
  );

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // 7. فلترة معرض الأعمال
  const filterBtns = document.querySelectorAll(".filter-btn");
  const categoryBlocks = document.querySelectorAll(".category-block");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.dataset.filter;
      categoryBlocks.forEach((block) => {
        const match = filter === "all" || block.dataset.category === filter;
        block.classList.toggle("is-hidden", !match);
      });
    });
  });

  // 8. نافذة معاينة الأعمال (Lightbox) مع التنقل بالأسهم
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxSub = document.getElementById("lightboxSub");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");

  const allCards = Array.from(document.querySelectorAll(".work-card"));
  let visibleCards = allCards;
  let activeIndex = 0;

  function openLightbox(card) {
    visibleCards = allCards.filter((c) => !c.closest(".category-block")?.classList.contains("is-hidden"));
    activeIndex = Math.max(0, visibleCards.indexOf(card));
    renderLightboxItem();
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function renderLightboxItem() {
    const card = visibleCards[activeIndex];
    if (!card) return;
    const img = card.querySelector("img");
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxTitle.textContent = card.getAttribute(`data-title-${currentLang}`) || img.alt;
    lightboxSub.textContent = card.getAttribute(`data-sub-${currentLang}`) || "";
    lightboxCounter.textContent = `${activeIndex + 1} / ${visibleCards.length}`;
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lightboxImg.src = "";
  }

  function stepLightbox(delta) {
    if (!visibleCards.length) return;
    activeIndex = (activeIndex + delta + visibleCards.length) % visibleCards.length;
    renderLightboxItem();
  }

  allCards.forEach((card) => {
    card.addEventListener("click", () => openLightbox(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(card);
      }
    });
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxPrev?.addEventListener("click", () => stepLightbox(-1));
  lightboxNext?.addEventListener("click", () => stepLightbox(1));
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox?.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(currentLang === "ar" ? 1 : -1);
    if (e.key === "ArrowRight") stepLightbox(currentLang === "ar" ? -1 : 1);
  });

  // 9. عدادات الإحصائيات عند الظهور
  const statNumbers = document.querySelectorAll(".stat-number");
  if ("IntersectionObserver" in window && statNumbers.length) {
    const statsObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const raw = el.getAttribute("data-count") || el.textContent.replace(/[^\d]/g, "");
          const target = parseInt(raw, 10) || 0;
          const duration = 1400;
          const start = performance.now();

          const animate = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(target * eased).toLocaleString();
            if (progress < 1) requestAnimationFrame(animate);
          };

          requestAnimationFrame(animate);
          observer.unobserve(el);
        });
      },
      { threshold: 0.35 }
    );

    statNumbers.forEach((el) => statsObserver.observe(el));
  }

  // 10. الظهور المتدرج للأقسام
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }
});