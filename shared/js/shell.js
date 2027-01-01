/* Shared ManualKit Shell: helpers, icons, theme, router, scroll, lightbox, toast */
window.ManualKit = window.ManualKit || {};

(() => {
  const MK = window.ManualKit;

  const ICONS = {
    overview: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    structure: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    operations: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z"/>',
    maintenance: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3 17.7V21h3.3l6.3-6.3a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    safety: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    troubleshooting: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    specs: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'
  };

  MK.escapeHtml = (str) => String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

  MK.highlight = (text, kw) => {
    if (!kw) return MK.escapeHtml(text);
    const re = new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    let out = "", last = 0, m;
    while ((m = re.exec(text))) {
      out += MK.escapeHtml(text.slice(last, m.index)) + "<mark>" + MK.escapeHtml(m[0]) + "</mark>";
      last = m.index + m[0].length;
      if (!m[0].length) re.lastIndex++;
    }
    return out + MK.escapeHtml(text.slice(last));
  };

  MK.formatKeyChips = (text, cls = "key-chip") =>
    text.replace(/「([^」]+)」/g, `<span class="${cls}">$1</span>`);

  let toastTimer = null;
  MK.showToast = (message, actionLabel, onAction) => {
    const toastEl = document.getElementById("appToast");
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.innerHTML = "";
    const span = document.createElement("span");
    span.textContent = message;
    toastEl.appendChild(span);
    if (actionLabel && typeof onAction === "function") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "app-toast-btn";
      btn.textContent = actionLabel;
      btn.addEventListener("click", () => {
        toastEl.classList.remove("show");
        onAction();
      });
      toastEl.appendChild(btn);
    }
    toastEl.classList.add("show");
    if (!actionLabel) {
      toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3600);
    }
  };

  MK.initShell = (options = {}) => {
    const viewNames = options.viewNames || {
      overview: "总览与向导",
      structure: "结构指南",
      operations: "操作指南",
      maintenance: "清洁与维护",
      safety: "安全指引",
      troubleshooting: "故障排除",
      specs: "规格参数"
    };
    const themeStorageKey = options.themeStorageKey || "manual_theme";
    const baseTitle = document.title;
    let suppressHistory = false;

    // 1. Inject inline SVG icons
    document.querySelectorAll("[data-icon]").forEach((el) => {
      const d = ICONS[el.dataset.icon];
      if (d) {
        el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
      }
    });

    // 2. Hash Router
    const viewFromHash = () => {
      const v = decodeURIComponent(location.hash.replace(/^#/, ""));
      return Object.prototype.hasOwnProperty.call(viewNames, v) ? v : "overview";
    };

    const switchView = (viewName) => {
      document.querySelectorAll(".view").forEach((el) => {
        el.classList.toggle("active", el.id === "view-" + viewName);
      });
      const nav = document.querySelector(".nav-bar");
      document.querySelectorAll(".nav-tab").forEach((btn) => {
        const isActive = btn.dataset.view === viewName;
        btn.classList.toggle("active", isActive);
        if (isActive) {
          btn.setAttribute("aria-current", "page");
          if (nav) {
            nav.scrollTo({
              left: btn.offsetLeft - nav.offsetLeft - (nav.clientWidth - btn.offsetWidth) / 2,
              behavior: "smooth"
            });
          }
        } else {
          btn.removeAttribute("aria-current");
        }
      });

      document.title = viewName === "overview" ? baseTitle : `${viewNames[viewName]} · ${baseTitle}`;
      if (!suppressHistory) {
        const target = viewName === "overview" ? "" : "#" + viewName;
        if (location.hash !== target) {
          try { history.pushState(null, "", target || location.pathname + location.search); } catch (e) {}
        }
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });
    document.querySelectorAll("[data-jump]").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (el.tagName === "A") {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
        }
        switchView(el.dataset.jump);
      });
    });

    window.addEventListener("popstate", () => {
      suppressHistory = true;
      switchView(viewFromHash());
      suppressHistory = false;
    });
    suppressHistory = true;
    switchView(viewFromHash());
    suppressHistory = false;

    // 3. Theme Toggle
    const root = document.documentElement;
    const themeBtn = document.getElementById("themeBtn");
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    const applyTheme = (t) => {
      root.setAttribute("data-theme", t);
      if (metaTheme) metaTheme.setAttribute("content", t === "dark" ? "#121211" : "#F6F5F0");
      if (themeBtn) themeBtn.setAttribute("aria-label", t === "dark" ? "切换到浅色模式" : "切换到深色模式");
    };
    applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
        try { localStorage.setItem(themeStorageKey, next); } catch (e) {}
      });
    }

    // 4. Header Scroll Shadow & Back-to-Top
    const header = document.querySelector(".site-header");
    const toTop = document.getElementById("toTopBtn");
    let ticking = false;
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      if (header) header.classList.toggle("scrolled", y > 4);
      if (toTop) toTop.classList.toggle("show", y > 480);
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    if (toTop) toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    onScroll();

    // 5. Image Lightbox
    const lightbox = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightboxImg");
    const lbCap = document.getElementById("lightboxCap");
    const closeLightbox = () => {
      if (!lightbox) return;
      lightbox.classList.remove("open");
      if (lbImg) lbImg.removeAttribute("src");
      document.body.style.overflow = "";
    };
    if (lightbox) {
      document.addEventListener("click", (e) => {
        const img = e.target.closest(".art-frame img, .mode-diagram img");
        if (!img) return;
        const holder = img.closest(".mode-diagram, .card, .cover-banner");
        const capEl = holder && holder.querySelector(".mode-diagram-caption span, h2, h1");
        lbImg.src = img.src;
        lbImg.alt = img.alt || "";
        lbCap.textContent = img.alt || (capEl ? capEl.textContent.trim() : "");
        lightbox.classList.add("open");
        document.body.style.overflow = "hidden";
      });
      lightbox.addEventListener("click", closeLightbox);
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
      });
    }

    return { switchView };
  };
})();
