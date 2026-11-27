(function () {
  "use strict";

  const STORAGE_KEY_CONFIG = "ashish_pc_services_config_v1";
  const STORAGE_KEY_CART = "ashish_pc_services_cart_v1";
  const STORAGE_KEY_INQUIRIES = "ashish_pc_services_inquiries_v1";

  let siteConfig = loadConfig();
  let selectedServiceIds = loadJson(STORAGE_KEY_CART, []);
  let inquiries = loadJson(STORAGE_KEY_INQUIRIES, []);
  let activeCategory = "All";
  let searchQuery = "";
  let adminUnlocked = false;

  // ---------- Helpers ----------
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function loadConfig() {
    const base = deepClone(window.DEFAULT_SITE_CONFIG);
    const saved = loadJson(STORAGE_KEY_CONFIG, null);
    if (!saved || !saved.brand || !Array.isArray(saved.services)) {
      return base;
    }
    return {
      brand: { ...base.brand, ...saved.brand },
      services: saved.services
    };
  }

  function saveConfig() {
    saveJson(STORAGE_KEY_CONFIG, siteConfig);
  }

  function formatPrice(amount) {
    const num = Number(amount) || 0;
    return `${siteConfig.brand.currencySymbol || "₹"}${num.toLocaleString("en-IN")}`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showAdminToast(message) {
    const toast = document.getElementById("adminToast");
    toast.textContent = message;
    toast.classList.remove("hidden");
    clearTimeout(showAdminToast._timer);
    showAdminToast._timer = setTimeout(() => {
      toast.classList.add("hidden");
    }, 2600);
  }

  // ---------- Render Brand & Static Texts ----------
  function renderBrand() {
    const b = siteConfig.brand;
    document.title = `${b.title} — Online PC Software & Optimization`;
    document.getElementById("navBrandName").textContent = b.shortName;
    document.getElementById("heroBadge").textContent = b.badge;
    document.getElementById("heroTitle").textContent = b.title;
    document.getElementById("heroOwnerName").textContent = b.ownerName;
    document.getElementById("heroTagline").textContent = b.tagline;
    document.getElementById("heroRemoteTools").textContent = b.remoteTools;
    document.getElementById("formOwnerName").textContent = b.ownerName;
    document.getElementById("contactPhone").textContent = b.phoneDisplay;
    document.getElementById("contactEmail").textContent = b.email;
    document.getElementById("contactHours").textContent = b.workingHours;
    document.getElementById("footerYear").textContent = new Date().getFullYear();
    document.getElementById("footerBrand").textContent = b.title;
    document.getElementById("footerOwner").textContent = b.ownerName;
  }

  // ---------- Render Categories & Services ----------
  function getActiveServices() {
    return siteConfig.services.filter((s) => s.active !== false);
  }

  function renderCategories() {
    const container = document.getElementById("categoryFilters");
    const activeServices = getActiveServices();
    const categories = ["All", ...new Set(activeServices.map((s) => s.category))];
    if (!categories.includes(activeCategory)) {
      activeCategory = "All";
    }

    container.innerHTML = "";
    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-pill${cat === activeCategory ? " active" : ""}`;
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderCategories();
        renderServices();
      });
      container.appendChild(btn);
    });
  }

  function renderServices() {
    const grid = document.getElementById("servicesGrid");
    const q = searchQuery.trim().toLowerCase();

    const filtered = getActiveServices().filter((svc) => {
      const matchCat = activeCategory === "All" || svc.category === activeCategory;
      const matchQuery =
        !q ||
        svc.name.toLowerCase().includes(q) ||
        svc.description.toLowerCase().includes(q) ||
        svc.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="cart-empty" style="grid-column: 1 / -1;">No matching PC service found. Try clearing your search or selecting "All".</div>`;
      return;
    }

    grid.innerHTML = "";
    filtered.forEach((svc) => {
      const isSelected = selectedServiceIds.includes(svc.id);
      const card = document.createElement("article");
      card.className = `service-card${isSelected ? " selected" : ""}`;

      const oldPriceHtml =
        svc.oldPrice && Number(svc.oldPrice) > Number(svc.price)
          ? `<span class="price-old">${escapeHtml(formatPrice(svc.oldPrice))}</span>`
          : "";

      const popularHtml = svc.popular
        ? `<span class="popular-badge">Popular</span>`
        : "";

      card.innerHTML = `
        <div>
          <div class="service-top">
            <div class="service-icon">${escapeHtml(svc.icon || "💻")}</div>
            <div class="badge-row">
              ${popularHtml}
              <span class="cat-badge">${escapeHtml(svc.category)}</span>
            </div>
          </div>
          <h3 class="service-title">${escapeHtml(svc.name)}</h3>
          <p class="service-desc">${escapeHtml(svc.description)}</p>
        </div>

        <div>
          <div class="service-meta">
            <span>⏱ ${escapeHtml(svc.duration || "Online Session")}</span>
            <span>🌐 Remote Support</span>
          </div>
          <div class="service-footer" style="margin-top: 14px;">
            <div class="price-block">
              <span class="price-now">${escapeHtml(formatPrice(svc.price))}</span>
              ${oldPriceHtml}
            </div>
            <button type="button" class="btn ${isSelected ? "btn-outline" : "btn-primary"} btn-sm" data-select-id="${escapeHtml(svc.id)}">
              ${isSelected ? "✓ Selected" : "+ Select"}
            </button>
          </div>
        </div>
      `;

      card.querySelector("[data-select-id]").addEventListener("click", () => {
        toggleServiceSelection(svc.id);
      });

      grid.appendChild(card);
    });
  }

  // ---------- Cart / Selected Services ----------
  function toggleServiceSelection(id) {
    if (selectedServiceIds.includes(id)) {
      selectedServiceIds = selectedServiceIds.filter((item) => item !== id);
    } else {
      selectedServiceIds.push(id);
    }
    saveJson(STORAGE_KEY_CART, selectedServiceIds);
    renderServices();
    renderCart();
  }

  function getSelectedServices() {
    const activeMap = new Map(getActiveServices().map((s) => [s.id, s]));
    return selectedServiceIds.map((id) => activeMap.get(id)).filter(Boolean);
  }

  function renderCart() {
    const selected = getSelectedServices();
    // Clean stale IDs if a service was deleted/disabled
    if (selected.length !== selectedServiceIds.length) {
      selectedServiceIds = selected.map((s) => s.id);
      saveJson(STORAGE_KEY_CART, selectedServiceIds);
    }

    const container = document.getElementById("cartItems");
    const navCount = document.getElementById("navCartCount");
    const countText = document.getElementById("cartCountText");
    const totalEl = document.getElementById("cartTotalPrice");

    navCount.textContent = String(selected.length);
    countText.textContent = String(selected.length);

    const total = selected.reduce((sum, s) => sum + (Number(s.price) || 0), 0);
    totalEl.textContent = formatPrice(total);

    if (selected.length === 0) {
      container.innerHTML = `<div class="cart-empty">Abhi koi service select nahi ki hai. Upar se "+ Select" click karein ya direct problem likh kar connect karein.</div>`;
      return;
    }

    container.innerHTML = "";
    selected.forEach((svc) => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <div class="cart-item-info">
          <strong>${escapeHtml(svc.icon || "💻")} ${escapeHtml(svc.name)}</strong>
          <span>${escapeHtml(formatPrice(svc.price))} • ${escapeHtml(svc.duration || "Online")}</span>
        </div>
        <button type="button" class="cart-remove" title="Remove service" aria-label="Remove service">✕</button>
      `;
      row.querySelector(".cart-remove").addEventListener("click", () => {
        toggleServiceSelection(svc.id);
      });
      container.appendChild(row);
    });
  }

  // ---------- Booking Form & WhatsApp Connect ----------
  function buildBookingMessage() {
    const name = document.getElementById("clientName").value.trim();
    const phone = document.getElementById("clientPhone").value.trim();
    const os = document.getElementById("clientOs").value;
    const remoteApp = document.getElementById("remoteApp").value;
    const issue = document.getElementById("issueDetails").value.trim();
    const selected = getSelectedServices();
    const total = selected.reduce((sum, s) => sum + (Number(s.price) || 0), 0);

    const serviceLines =
      selected.length > 0
        ? selected.map((s, idx) => `${idx + 1}. ${s.name} (${formatPrice(s.price)})`).join("\n")
        : "General PC Software Consultation";

    return [
      `Hello ${siteConfig.brand.ownerName}, mujhe ${siteConfig.brand.shortName} se online PC support chahiye:`,
      ``,
      `*Name:* ${name || "Not provided"}`,
      `*Phone:* ${phone || "Not provided"}`,
      `*Windows:* ${os}`,
      `*Remote App:* ${remoteApp}`,
      ``,
      `*Selected Services:*`,
      serviceLines,
      `*Estimated Total:* ${formatPrice(total)}`,
      ``,
      `*PC Problem:* ${issue || "Not provided"}`
    ].join("\n");
  }

  function showBookingFeedback(msg) {
    const banner = document.getElementById("bookingFeedback");
    banner.textContent = msg;
    banner.classList.remove("hidden");
  }

  function handleBookingSubmit(e) {
    e.preventDefault();
    const name = document.getElementById("clientName").value.trim();
    const phone = document.getElementById("clientPhone").value.trim();
    const os = document.getElementById("clientOs").value;
    const remoteApp = document.getElementById("remoteApp").value;
    const issue = document.getElementById("issueDetails").value.trim();
    const selected = getSelectedServices();
    const total = selected.reduce((sum, s) => sum + (Number(s.price) || 0), 0);

    inquiries.unshift({
      id: Date.now(),
      createdAt: new Date().toLocaleString("en-IN"),
      name,
      phone,
      os,
      remoteApp,
      issue,
      services: selected.map((s) => `${s.name} (${formatPrice(s.price)})`),
      total: formatPrice(total)
    });
    if (inquiries.length > 50) inquiries = inquiries.slice(0, 50);
    saveJson(STORAGE_KEY_INQUIRIES, inquiries);
    renderInquiries();

    const text = buildBookingMessage();
    const waDigits = String(siteConfig.brand.whatsappNumber || "").replace(/\D/g, "");
    if (waDigits.length >= 8) {
      const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(text)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
      showBookingFeedback("Request save ho gayi hai aur WhatsApp chat open ho rahi hai! Agar pop-up block hua ho to 'Copy Request Details' click karein.");
    } else {
      showBookingFeedback("Request save ho gayi hai! Admin settings me valid WhatsApp number set karne par direct WhatsApp chat open hogi.");
    }
  }

  async function handleCopyBooking() {
    const text = buildBookingMessage();
    try {
      await navigator.clipboard.writeText(text);
      showBookingFeedback("Booking summary clipboard par copy ho gaya hai! Ab aap ise WhatsApp ya Email par paste kar sakte hain.");
    } catch {
      showBookingFeedback("Copy karne ke liye details manually select karein.");
    }
  }

  // ---------- Modals & Admin Panel ----------
  function openModal(id) {
    document.getElementById(id).classList.remove("hidden");
  }

  function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
  }

  function requestAdminAccess() {
    if (adminUnlocked) {
      openAdminDashboard();
      return;
    }
    document.getElementById("adminPinInput").value = "";
    document.getElementById("pinError").classList.add("hidden");
    openModal("pinModal");
    setTimeout(() => document.getElementById("adminPinInput").focus(), 50);
  }

  function openAdminDashboard() {
    renderAdminServices();
    populateSettingsForm();
    renderInquiries();
    openModal("adminModal");
  }

  function renderAdminServices() {
    const list = document.getElementById("adminServicesList");
    list.innerHTML = "";

    siteConfig.services.forEach((svc, index) => {
      const row = document.createElement("div");
      row.className = "admin-service-row";
      row.innerHTML = `
        <div class="admin-row-grid">
          <div class="form-group">
            <label>Service Name</label>
            <input type="text" data-field="name" value="${escapeHtml(svc.name)}" />
          </div>
          <div class="form-group">
            <label>Category</label>
            <input type="text" data-field="category" value="${escapeHtml(svc.category)}" />
          </div>
          <div class="form-group">
            <label>Charge (${escapeHtml(siteConfig.brand.currencySymbol)})</label>
            <input type="number" min="0" data-field="price" value="${Number(svc.price) || 0}" />
          </div>
          <div class="form-group">
            <label>Old Price (${escapeHtml(siteConfig.brand.currencySymbol)})</label>
            <input type="number" min="0" data-field="oldPrice" value="${Number(svc.oldPrice) || 0}" />
          </div>
          <div class="form-group">
            <label>Duration</label>
            <input type="text" data-field="duration" value="${escapeHtml(svc.duration || "")}" />
          </div>
        </div>

        <div class="form-group">
          <label>Description</label>
          <textarea rows="2" data-field="description">${escapeHtml(svc.description)}</textarea>
        </div>

        <div class="admin-row-bottom">
          <div class="toggle-group">
            <label class="checkbox-label">
              <input type="checkbox" data-field="active" ${svc.active !== false ? "checked" : ""} />
              Show on Website
            </label>
            <label class="checkbox-label">
              <input type="checkbox" data-field="popular" ${svc.popular ? "checked" : ""} />
              Popular Badge
            </label>
          </div>
          <div class="admin-row-actions">
            <button type="button" class="btn btn-primary btn-sm" data-save-row>Save Changes</button>
            <button type="button" class="btn btn-danger" data-delete-row>Delete</button>
          </div>
        </div>
      `;

      row.querySelector("[data-save-row]").addEventListener("click", () => {
        const updated = {
          ...svc,
          name: row.querySelector('[data-field="name"]').value.trim() || svc.name,
          category: row.querySelector('[data-field="category"]').value.trim() || "General",
          price: Math.max(0, Number(row.querySelector('[data-field="price"]').value) || 0),
          oldPrice: Math.max(0, Number(row.querySelector('[data-field="oldPrice"]').value) || 0),
          duration: row.querySelector('[data-field="duration"]').value.trim(),
          description: row.querySelector('[data-field="description"]').value.trim(),
          active: row.querySelector('[data-field="active"]').checked,
          popular: row.querySelector('[data-field="popular"]').checked
        };
        siteConfig.services[index] = updated;
        saveConfig();
        renderCategories();
        renderServices();
        renderCart();
        showAdminToast(`Updated "${updated.name}" (${formatPrice(updated.price)})`);
      });

      row.querySelector("[data-delete-row]").addEventListener("click", () => {
        if (!confirm(`Delete service "${svc.name}"?`)) return;
        siteConfig.services.splice(index, 1);
        saveConfig();
        renderAdminServices();
        renderCategories();
        renderServices();
        renderCart();
        showAdminToast(`Deleted "${svc.name}"`);
      });

      list.appendChild(row);
    });
  }

  function populateSettingsForm() {
    const b = siteConfig.brand;
    document.getElementById("setBrandTitle").value = b.title;
    document.getElementById("setShortName").value = b.shortName;
    document.getElementById("setOwnerName").value = b.ownerName;
    document.getElementById("setBadge").value = b.badge;
    document.getElementById("setTagline").value = b.tagline;
    document.getElementById("setWhatsapp").value = b.whatsappNumber;
    document.getElementById("setPhoneDisplay").value = b.phoneDisplay;
    document.getElementById("setEmail").value = b.email;
    document.getElementById("setWorkingHours").value = b.workingHours;
    document.getElementById("setCurrency").value = b.currencySymbol;
    document.getElementById("setAdminPin").value = b.adminPin;
  }

  function renderInquiries() {
    document.getElementById("inquiryBadgeCount").textContent = String(inquiries.length);
    const list = document.getElementById("inquiriesList");
    if (inquiries.length === 0) {
      list.innerHTML = `<div class="cart-empty">Abhi tak koi customer booking request save nahi hui hai.</div>`;
      return;
    }

    list.innerHTML = "";
    inquiries.forEach((inq) => {
      const card = document.createElement("div");
      card.className = "inquiry-item";
      card.innerHTML = `
        <div class="inquiry-head">
          <strong>${escapeHtml(inq.name)} (${escapeHtml(inq.phone)})</strong>
          <span>${escapeHtml(inq.createdAt)}</span>
        </div>
        <p><strong>Windows:</strong> ${escapeHtml(inq.os)} • <strong>Remote App:</strong> ${escapeHtml(inq.remoteApp)} • <strong>Estimate:</strong> ${escapeHtml(inq.total)}</p>
        <p><strong>Services:</strong> ${escapeHtml((inq.services || []).join(", ") || "General Consultation")}</p>
        <p><strong>Issue:</strong> ${escapeHtml(inq.issue)}</p>
      `;
      list.appendChild(card);
    });
  }

  function downloadUpdatedConfigFile() {
    const content = `/**\n * Generated from Ashish PC Solutions & Services Admin Panel\n */\nwindow.DEFAULT_SITE_CONFIG = ${JSON.stringify(siteConfig, null, 2)};\n`;
    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "services-data.js";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showAdminToast("services-data.js downloaded!");
  }

  // ---------- Event Wiring ----------
  function bindEvents() {
    document.getElementById("serviceSearch").addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderServices();
    });

    document.getElementById("clearCartBtn").addEventListener("click", () => {
      selectedServiceIds = [];
      saveJson(STORAGE_KEY_CART, selectedServiceIds);
      renderServices();
      renderCart();
    });

    document.getElementById("bookingForm").addEventListener("submit", handleBookingSubmit);
    document.getElementById("copyBookingBtn").addEventListener("click", handleCopyBooking);

    ["openAdminBtn", "quickAdminBtn", "footerAdminBtn"].forEach((btnId) => {
      document.getElementById(btnId).addEventListener("click", requestAdminAccess);
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.getAttribute("data-close-modal")));
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.add("hidden");
      });
    });

    document.getElementById("pinForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const entered = document.getElementById("adminPinInput").value.trim();
      if (entered === String(siteConfig.brand.adminPin)) {
        adminUnlocked = true;
        closeModal("pinModal");
        openAdminDashboard();
      } else {
        document.getElementById("pinError").classList.remove("hidden");
      }
    });

    document.querySelectorAll(".admin-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".admin-tab").forEach((t) => t.classList.remove("active"));
        document.querySelectorAll(".admin-pane").forEach((p) => p.classList.remove("active"));
        tab.classList.add("active");
        document.getElementById(tab.getAttribute("data-admin-tab")).classList.add("active");
      });
    });

    document.getElementById("toggleNewServiceBtn").addEventListener("click", () => {
      document.getElementById("newServiceForm").classList.toggle("hidden");
    });

    document.getElementById("cancelNewServiceBtn").addEventListener("click", () => {
      document.getElementById("newServiceForm").classList.add("hidden");
    });

    document.getElementById("newServiceForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("newSvcName").value.trim();
      const category = document.getElementById("newSvcCat").value.trim() || "General";
      const price = Math.max(0, Number(document.getElementById("newSvcPrice").value) || 0);
      const oldPrice = Math.max(0, Number(document.getElementById("newSvcOldPrice").value) || 0);
      const duration = document.getElementById("newSvcDuration").value.trim() || "20–30 Mins";
      const icon = document.getElementById("newSvcIcon").value.trim() || "💻";
      const description = document.getElementById("newSvcDesc").value.trim();

      siteConfig.services.push({
        id: `svc-${Date.now()}`,
        name,
        category,
        price,
        oldPrice,
        duration,
        popular: false,
        active: true,
        icon,
        description
      });
      saveConfig();
      e.target.reset();
      document.getElementById("newSvcIcon").value = "💻";
      document.getElementById("newServiceForm").classList.add("hidden");
      renderAdminServices();
      renderCategories();
      renderServices();
      showAdminToast(`Added "${name}" (${formatPrice(price)})`);
    });

    document.getElementById("brandSettingsForm").addEventListener("submit", (e) => {
      e.preventDefault();
      siteConfig.brand = {
        ...siteConfig.brand,
        title: document.getElementById("setBrandTitle").value.trim(),
        shortName: document.getElementById("setShortName").value.trim(),
        ownerName: document.getElementById("setOwnerName").value.trim(),
        badge: document.getElementById("setBadge").value.trim(),
        tagline: document.getElementById("setTagline").value.trim(),
        whatsappNumber: document.getElementById("setWhatsapp").value.trim(),
        phoneDisplay: document.getElementById("setPhoneDisplay").value.trim(),
        email: document.getElementById("setEmail").value.trim(),
        workingHours: document.getElementById("setWorkingHours").value.trim(),
        currencySymbol: document.getElementById("setCurrency").value.trim() || "₹",
        adminPin: document.getElementById("setAdminPin").value.trim() || "1234"
      };
      saveConfig();
      renderBrand();
      renderServices();
      renderCart();
      renderAdminServices();
      showAdminToast("Website & contact settings saved!");
    });

    document.getElementById("clearInquiriesBtn").addEventListener("click", () => {
      inquiries = [];
      saveJson(STORAGE_KEY_INQUIRIES, inquiries);
      renderInquiries();
      showAdminToast("Inquiry log cleared.");
    });

    document.getElementById("downloadConfigBtn").addEventListener("click", downloadUpdatedConfigFile);

    document.getElementById("resetDefaultBtn").addEventListener("click", () => {
      if (!confirm("Reset all services, prices, and brand settings back to defaults?")) return;
      siteConfig = deepClone(window.DEFAULT_SITE_CONFIG);
      saveConfig();
      renderBrand();
      renderCategories();
      renderServices();
      renderCart();
      renderAdminServices();
      populateSettingsForm();
      showAdminToast("Reset to default configuration.");
    });
  }

  // ---------- Init ----------
  renderBrand();
  renderCategories();
  renderServices();
  renderCart();
  renderInquiries();
  bindEvents();
})();
