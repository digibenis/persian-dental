/* =========================================================
   Persian Dental — interactions
   Header state · mobile menu · active nav · reveal on scroll
   before/after sliders · FAQ accordion · form validation
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /* ---------- 1. Header shadow + back-to-top ---------- */
  const header = $("#siteHeader");
  const toTop = $("#toTop");
  const onScroll = () => {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("scrolled", y > 8);
    if (toTop) toTop.classList.toggle("show", y > 650);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 2. Mobile menu ---------- */
  const navToggle = $("#navToggle");
  const mobileNav = $("#mobileNav");

  const setMenu = (open) => {
    if (!navToggle || !mobileNav) return;
    mobileNav.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "بستن منو" : "باز کردن منو");
  };

  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", () => {
      setMenu(!mobileNav.classList.contains("open"));
    });
    mobileNav.addEventListener("click", (e) => {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenu(false);
    });
    document.addEventListener("click", (e) => {
      if (
        mobileNav.classList.contains("open") &&
        !mobileNav.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        setMenu(false);
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 1020) setMenu(false);
    });
  }

  /* ---------- 3. Active nav link while scrolling ---------- */
  const navLinks = $$(".nav a[href^='#'], .mobile-nav a[href^='#']:not(.btn)");
  const sections = $$("main section[id]");

  const setActive = (id) => {
    navLinks.forEach((a) => {
      const isActive = a.getAttribute("href") === "#" + id;
      a.classList.toggle("active", isActive);
      if (isActive) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  };

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((s) => navObserver.observe(s));
  }

  /* ---------- 4. Reveal on scroll ---------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- 5. Before / after sliders ---------- */
  $$(".ba").forEach((box) => {
    const range = $(".ba-range", box);
    if (!range) return;
    const update = () => {
      box.style.setProperty("--pos", range.value + "%");
    };
    range.addEventListener("input", update);
    update();
  });

  /* ---------- 6. FAQ accordion ---------- */
  const faqItems = $$(".faq-item");
  faqItems.forEach((item) => {
    const btn = $(".faq-btn", item);
    if (!btn) return;
    btn.addEventListener("click", () => {
      const willOpen = !item.classList.contains("open");
      faqItems.forEach((other) => {
        other.classList.remove("open");
        const b = $(".faq-btn", other);
        if (b) b.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- 7. Service links preselect the service ---------- */
  $$("[data-service]").forEach((link) => {
    link.addEventListener("click", () => {
      const value = link.getAttribute("data-service");
      $$("select.js-service").forEach((select) => {
        const exists = Array.from(select.options).some((o) => o.value === value);
        if (!exists) return;
        select.value = value;
        const field = select.closest(".field");
        if (field) {
          field.classList.remove("invalid");
          const err = $(".field-error", field);
          if (err) err.textContent = "";
          select.removeAttribute("aria-invalid");
        }
      });
    });
  });

  /* ---------- 8. Forms: simple validation + fake success ---------- */
  const toEnglishDigits = (str) =>
    String(str)
      .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));

  const toPersianDigits = (str) =>
    String(str).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

  const PHONE_RE = /^09\d{9}$/;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const getError = (field) => {
    const rule = field.getAttribute("data-validate");
    if (!rule) return "";
    const raw = (field.value || "").trim();

    if (rule === "name") {
      if (!raw) return "لطفاً نام و نام خانوادگی را وارد کنید.";
      if (raw.length < 3) return "نام باید حداقل ۳ حرف باشد.";
      return "";
    }
    if (rule === "phone") {
      if (!raw) return "لطفاً شماره تماس را وارد کنید.";
      const digits = toEnglishDigits(raw).replace(/[\s\-()]/g, "");
      if (!PHONE_RE.test(digits))
        return "شماره موبایل معتبر نیست. مثال: ۰۹۱۲۱۲۳۴۵۶۷";
      return "";
    }
    if (rule === "select") {
      if (!raw) return "لطفاً یک گزینه انتخاب کنید.";
      return "";
    }
    if (rule === "email-optional") {
      if (!raw) return "";
      if (!EMAIL_RE.test(raw)) return "فرمت ایمیل درست نیست. مثال: name@example.com";
      return "";
    }
    return "";
  };

  const validateField = (field) => {
    const msg = getError(field);
    const wrap = field.closest(".field");
    if (!wrap) return !msg;
    const err = $(".field-error", wrap);
    if (err) err.textContent = msg;
    wrap.classList.toggle("invalid", Boolean(msg));
    if (msg) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    return !msg;
  };

  $$("form.js-form").forEach((form) => {
    const fields = $$("[data-validate]", form);
    const successPanel = $("#" + form.id.replace("Form", "Success"));
    const successText = $("#" + form.id.replace("Form", "SuccessText"));

    fields.forEach((field) => {
      field.addEventListener("blur", () => validateField(field));
      field.addEventListener("input", () => {
        if (field.closest(".field").classList.contains("invalid")) validateField(field);
      });
      field.addEventListener("change", () => {
        if (field.closest(".field").classList.contains("invalid")) validateField(field);
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let firstInvalid = null;
      fields.forEach((field) => {
        const ok = validateField(field);
        if (!ok && !firstInvalid) firstInvalid = field;
      });
      if (firstInvalid) {
        firstInvalid.focus({ preventScroll: true });
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      const data = {};
      $$("input, select, textarea", form).forEach((el) => {
        if (el.name) data[el.name] = el.value.trim();
      });

      if (successText && successPanel) {
        const phoneText = toPersianDigits(data.phone);
        if (form.id === "fullForm") {
          const doctor = data.doctor ? ` با ${data.doctor}` : "";
          const timeText = toPersianDigits(String(data.time || "").replace(/[()]/g, "").trim());
          successText.textContent = `${data.name} عزیز، درخواست شما برای «${data.service}»${doctor} در روز ${data.day}، ساعت ${timeText} ثبت شد. همکاران ما در ساعات کاری با شماره ${phoneText} تماس می‌گیرند.`;
        } else {
          const dayText = data.day === "اولین وقت آزاد" ? "اولین وقت آزاد" : `روز ${data.day}`;
          successText.textContent = `${data.name} عزیز، درخواست شما برای «${data.service}» در ${dayText} ثبت شد. همکاران ما در ساعات کاری با شماره ${phoneText} تماس می‌گیرند.`;
        }
        form.hidden = true;
        successPanel.hidden = false;
        successPanel.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  });

  /* Reset buttons inside success panels */
  $$("[data-reset-form]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const form = $(btn.getAttribute("data-reset-form"));
      if (!form) return;
      const successPanel = $("#" + form.id.replace("Form", "Success"));
      form.reset();
      $$(".field", form).forEach((wrap) => {
        wrap.classList.remove("invalid");
        const err = $(".field-error", wrap);
        if (err) err.textContent = "";
      });
      $$("[aria-invalid]", form).forEach((el) => el.removeAttribute("aria-invalid"));
      if (successPanel) successPanel.hidden = true;
      form.hidden = false;
      const first = $("input, select, textarea", form);
      if (first) first.focus({ preventScroll: true });
      form.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });
})();
