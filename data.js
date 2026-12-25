/* =========================================================
   TOKO CLAIRE — SCRIPT.JS (REVISI V2)
   Logika interaktif: navigasi, katalog, modal detail,
   keranjang (localStorage), FAQ, link testimoni Telegram,
   socials, dan checkout WhatsApp.
   ========================================================= */

const CART_STORAGE_KEY = "toko_claire_cart_v2";

const state = {
  currentView: "home",
  selectedCategory: "Semua",
  searchQuery: "",
  cart: [],
  modalProductId: null,
  modalPlanId: null
};

/* ================= UTILITAS ================= */
function formatRupiah(amount) {
  return "Rp" + Number(amount || 0).toLocaleString("id-ID");
}

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function showToast(message) {
  const toast = document.getElementById("toastMessage");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");

  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2200);
}

function getWhatsAppUrl(message) {
  const cleanNumber = String(STORE_CONFIG.whatsappNumber || "").replace(/\D/g, "");
  const encoded = encodeURIComponent(message || STORE_CONFIG.defaultChatMessage);
  return `https://wa.me/${cleanNumber}?text=${encoded}`;
}

/* ================= LOCALSTORAGE KERANJANG ================= */
function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn("Gagal memuat keranjang:", err);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
  } catch (err) {
    console.warn("Gagal menyimpan keranjang:", err);
  }
}

function getTotalCartQty() {
  return state.cart.reduce((sum, item) => sum + item.qty, 0);
}

function getTotalCartPrice() {
  return state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function updateCartBadges() {
  const totalQty = getTotalCartQty();
  const headerBadge = document.getElementById("headerCartBadge");
  const bottomBadge = document.getElementById("bottomCartBadge");
  const homeCount = document.getElementById("homeCartCount");

  if (headerBadge) headerBadge.textContent = totalQty;
  if (bottomBadge) bottomBadge.textContent = totalQty;
  if (homeCount) homeCount.textContent = totalQty;
}

/* ================= BRANDING ================= */
function applyStoreBranding() {
  document.title = `${STORE_CONFIG.storeName} — Toko Aplikasi Premium`;

  const addressEl = document.getElementById("storeAddressText");
  const taglineEl = document.getElementById("storeTagline");
  const headingEl = document.getElementById("homeTitle");
  const welcomeEl = document.getElementById("heroWelcomeText");
  const footerNameEl = document.getElementById("footerStoreName");
  const yearEl = document.getElementById("currentYear");
  const statEl = document.getElementById("catalogCountStat");

  if (addressEl) addressEl.textContent = STORE_CONFIG.addressBarText;
  if (taglineEl) taglineEl.textContent = STORE_CONFIG.tagline;
  if (headingEl) headingEl.textContent = STORE_CONFIG.storeName;
  if (welcomeEl) welcomeEl.textContent = STORE_CONFIG.welcomeText;
  if (footerNameEl) footerNameEl.textContent = STORE_CONFIG.storeName;
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  if (statEl) statEl.textContent = `${PRODUCTS.length}+`;
}

/* ================= NAVIGASI ================= */
function navigateTo(viewName) {
  const targetId = `view-${viewName}`;
  const targetSection = document.getElementById(targetId);
  if (!targetSection) return;

  state.currentView = viewName;

  document.querySelectorAll(".view-section").forEach((section) => {
    section.classList.toggle("is-active", section.id === targetId);
  });

  document.querySelectorAll(".tab-pill").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.nav === viewName);
  });

  document.querySelectorAll(".bnav-btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.nav === viewName);
  });

  if (viewName === "cart") {
    renderCart();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ================= PRICELIST ================= */
function renderCategories() {
  const bar = document.getElementById("categoryFilterBar");
  if (!bar) return;

  const categories = ["Semua", ...new Set(PRODUCTS.map((p) => p.category))];

  bar.innerHTML = categories
    .map((cat) => {
      const active = state.selectedCategory === cat ? "is-active" : "";
      return `<button type="button" class="cat-chip ${active}" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`;
    })
    .join("");

  bar.querySelectorAll(".cat-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedCategory = btn.dataset.category;
      renderCategories();
      renderProducts();
    });
  });
}

function getFilteredProducts() {
  const q = state.searchQuery.trim().toLowerCase();

  return PRODUCTS.filter((product) => {
    const matchCat =
      state.selectedCategory === "Semua" || product.category === state.selectedCategory;
    const planText = product.plans.map((pl) => pl.label.toLowerCase()).join(" ");
    const matchSearch =
      !q ||
      product.name.toLowerCase().includes(q) ||
      product.category.toLowerCase().includes(q) ||
      product.description.toLowerCase().includes(q) ||
      planText.includes(q);

    return matchCat && matchSearch;
  });
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  const emptyState = document.getElementById("emptyProductState");
  const countEl = document.getElementById("productResultCount");
  if (!grid) return;

  const filtered = getFilteredProducts();

  if (countEl) {
    countEl.textContent = `Menampilkan ${filtered.length} dari ${PRODUCTS.length} aplikasi`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = "";
    if (emptyState) emptyState.hidden = false;
    return;
  }

  if (emptyState) emptyState.hidden = true;

  grid.innerHTML = filtered
    .map((product) => {
      const firstPlan = product.plans[0];
      const optionsHtml = product.plans
        .map(
          (pl) =>
            `<option value="${escapeHtml(pl.id)}">${escapeHtml(pl.label)} — ${formatRupiah(pl.price)}</option>`
        )
        .join("");

      const frameHtml = product.image
        ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" />`
        : `<span class="product-glyph" aria-hidden="true">${escapeHtml(product.glyph || "APP")}</span>`;

      return `
        <article class="product-card" data-product-id="${escapeHtml(product.id)}">
          <div class="product-top">
            <div class="product-frame">${frameHtml}</div>
            <div class="product-head-meta">
              <span class="product-cat-pill">${escapeHtml(product.category)}</span>
              <h3 class="product-title">${escapeHtml(product.name)}</h3>
            </div>
          </div>

          <p class="product-desc">${escapeHtml(product.description)}</p>

          <div class="product-select-group">
            <label for="plan-${escapeHtml(product.id)}">Paket &amp; Durasi</label>
            <select class="product-select" id="plan-${escapeHtml(product.id)}">
              ${optionsHtml}
            </select>
          </div>

          <div class="product-bottom">
            <div class="product-price-box">
              <span class="price-caption">Harga Paket</span>
              <span class="price-value" id="price-${escapeHtml(product.id)}">${formatRupiah(
                firstPlan.price
              )}</span>
            </div>
            <div class="product-actions">
              <button type="button" class="btn-detail" data-detail-id="${escapeHtml(product.id)}">
                Detail
              </button>
              <button type="button" class="btn-add" data-add-id="${escapeHtml(product.id)}">
                + Keranjang
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  grid.querySelectorAll(".product-select").forEach((select) => {
    select.addEventListener("change", (e) => {
      const card = e.target.closest(".product-card");
      const productId = card.dataset.productId;
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product) return;

      const plan = product.plans.find((pl) => pl.id === e.target.value) || product.plans[0];
      const priceEl = document.getElementById(`price-${productId}`);
      if (priceEl) priceEl.textContent = formatRupiah(plan.price);
    });
  });

  grid.querySelectorAll("[data-add-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const productId = btn.dataset.addId;
      const selectEl = document.getElementById(`plan-${productId}`);
      addToCart(productId, selectEl ? selectEl.value : null);
    });
  });

  grid.querySelectorAll("[data-detail-id]").forEach((btn) => {
    btn.addEventListener("click", () => openProductModal(btn.dataset.detailId));
  });
}

/* ================= MODAL DETAIL PRODUK ================= */
function openProductModal(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  const modal = document.getElementById("productModal");
  if (!product || !modal) return;

  state.modalProductId = product.id;
  state.modalPlanId = product.plans[0].id;

  document.getElementById("modalProductCategory").textContent = product.category;
  document.getElementById("modalProductTitle").textContent = product.name;
  document.getElementById("modalProductDesc").textContent = product.description;

  const planList = document.getElementById("modalPlanList");
  planList.innerHTML = product.plans
    .map((pl, idx) => {
      const selected = idx === 0 ? "is-selected" : "";
      return `
        <button type="button" class="modal-plan-option ${selected}" data-plan-id="${escapeHtml(pl.id)}">
          <span>${escapeHtml(pl.label)}</span>
          <strong>${formatRupiah(pl.price)}</strong>
        </button>
      `;
    })
    .join("");

  planList.querySelectorAll(".modal-plan-option").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.modalPlanId = btn.dataset.planId;
      planList.querySelectorAll(".modal-plan-option").forEach((b) => {
        b.classList.toggle("is-selected", b === btn);
      });
    });
  });

  modal.hidden = false;
}

function closeProductModal() {
  const modal = document.getElementById("productModal");
  if (modal) modal.hidden = true;
  state.modalProductId = null;
  state.modalPlanId = null;
}

/* ================= KERANJANG ================= */
function addToCart(productId, planId = null) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const plan = product.plans.find((pl) => pl.id === planId) || product.plans[0];
  const key = `${product.id}__${plan.id}`;
  const existing = state.cart.find((item) => item.key === key);

  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      key,
      productId: product.id,
      productName: product.name,
      planId: plan.id,
      planLabel: plan.label,
      duration: plan.duration,
      price: plan.price,
      qty: 1
    });
  }

  saveCart();
  updateCartBadges();
  showToast(`${product.name} (${plan.duration}) ditambahkan!`);
}

function changeCartQty(key, delta) {
  const item = state.cart.find((i) => i.key === key);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    state.cart = state.cart.filter((i) => i.key !== key);
  }

  saveCart();
  updateCartBadges();
  renderCart();
}

function removeCartItem(key) {
  state.cart = state.cart.filter((i) => i.key !== key);
  saveCart();
  updateCartBadges();
  renderCart();
  showToast("Item dihapus dari keranjang.");
}

function clearCart() {
  state.cart = [];
  saveCart();
  updateCartBadges();
  renderCart();
  showToast("Keranjang dikosongkan.");
}

function renderCart() {
  const container = document.getElementById("cartItemsContainer");
  const emptyState = document.getElementById("emptyCartState");
  const checkoutSection = document.getElementById("checkoutSection");
  const totalQtyEl = document.getElementById("cartTotalQtyText");
  const totalEl = document.getElementById("cartTotalText");

  if (!container) return;

  if (state.cart.length === 0) {
    container.innerHTML = "";
    if (emptyState) emptyState.hidden = false;
    if (checkoutSection) checkoutSection.hidden = true;
    return;
  }

  if (emptyState) emptyState.hidden = true;
  if (checkoutSection) checkoutSection.hidden = false;

  container.innerHTML = state.cart
    .map((item) => {
      const subtotal = item.price * item.qty;
      return `
        <div class="cart-card" data-key="${escapeHtml(item.key)}">
          <div class="cart-card-top">
            <div>
              <div class="cart-card-name">${escapeHtml(item.productName)}</div>
              <div class="cart-card-plan">${escapeHtml(item.planLabel)} · ${formatRupiah(item.price)}/item</div>
            </div>
            <button type="button" class="btn-remove" data-remove="${escapeHtml(item.key)}">Hapus</button>
          </div>

          <div class="cart-card-bottom">
            <div class="qty-stepper">
              <button type="button" data-dec="${escapeHtml(item.key)}" aria-label="Kurangi jumlah">−</button>
              <span>${item.qty}</span>
              <button type="button" data-inc="${escapeHtml(item.key)}" aria-label="Tambah jumlah">+</button>
            </div>
            <div class="cart-subtotal">${formatRupiah(subtotal)}</div>
          </div>
        </div>
      `;
    })
    .join("");

  if (totalQtyEl) totalQtyEl.textContent = `${getTotalCartQty()} item`;
  if (totalEl) totalEl.textContent = formatRupiah(getTotalCartPrice());

  container.querySelectorAll("[data-inc]").forEach((btn) => {
    btn.addEventListener("click", () => changeCartQty(btn.dataset.inc, 1));
  });
  container.querySelectorAll("[data-dec]").forEach((btn) => {
    btn.addEventListener("click", () => changeCartQty(btn.dataset.dec, -1));
  });
  container.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => removeCartItem(btn.dataset.remove));
  });
}

/* ================= CHECKOUT WHATSAPP ================= */
function handleCheckoutSubmit(event) {
  event.preventDefault();

  if (state.cart.length === 0) {
    showToast("Keranjang masih kosong!");
    return;
  }

  const nameInput = document.getElementById("buyerNameInput");
  const noteInput = document.getElementById("buyerNoteInput");

  const buyerName = (nameInput ? nameInput.value : "").trim();
  const buyerNote = (noteInput ? noteInput.value : "").trim();

  if (!buyerName) {
    showToast("Isi nama pembeli terlebih dahulu.");
    if (nameInput) nameInput.focus();
    return;
  }

  const lines = state.cart.map((item, idx) => {
    const subtotal = item.price * item.qty;
    return `${idx + 1}. ${item.productName} - ${item.planLabel} x${item.qty} = ${formatRupiah(subtotal)}`;
  });

  const message = [
    `Halo Admin ${STORE_CONFIG.storeName}! Saya mau konfirmasi pesanan:`,
    "",
    `Nama Pembeli: ${buyerName}`,
    "Daftar Pesanan:",
    ...lines,
    `Total Estimasi: ${formatRupiah(getTotalCartPrice())}`,
    `Catatan: ${buyerNote || "-"}`,
    "",
    "Catatan: Pesanan belum dibayar, mohon info stok & cara pembayaran."
  ].join("\n");

  window.open(getWhatsAppUrl(message), "_blank", "noopener,noreferrer");
}

/* ================= INFO, FAQ, TESTIMONI TELEGRAM & SOCIALS ================= */
function renderInfoPage() {
  const orderList = document.getElementById("howToOrderList");
  const termsList = document.getElementById("termsList");
  const faqContainer = document.getElementById("faqContainer");

  if (orderList) {
    orderList.innerHTML = HOW_TO_ORDER.map((step) => `<li>${escapeHtml(step)}</li>`).join("");
  }

  if (termsList) {
    termsList.innerHTML = TERMS_AND_WARRANTY.map((term) => `<li>${escapeHtml(term)}</li>`).join("");
  }

  if (faqContainer) {
    faqContainer.innerHTML = FAQS.map(
      (faq, idx) => `
        <div class="faq-item" id="faq-${idx}">
          <button type="button" class="faq-trigger" aria-expanded="false">
            <span>${escapeHtml(faq.question)}</span>
            <span class="faq-plus" aria-hidden="true">+</span>
          </button>
          <div class="faq-body">${escapeHtml(faq.answer)}</div>
        </div>
      `
    ).join("");

    faqContainer.querySelectorAll(".faq-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        const isOpen = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(isOpen));
      });
    });
  }
}

function renderTestimonials() {
  const grid = document.getElementById("testimonialGrid");
  if (!grid) return;

  grid.innerHTML = TESTIMONIALS.map(
    (item) => `
      <a
        class="social-card ${escapeHtml(item.cardClass || "card-sage")}"
        href="${escapeHtml(item.url)}"
        target="_blank"
        rel="noopener noreferrer"
      >
        <div class="social-left">
          <span class="social-badge" aria-hidden="true">TG</span>
          <div>
            <div class="social-title">${escapeHtml(item.title)}</div>
            <div class="social-handle">${escapeHtml(item.handle)}</div>
            <div class="cart-card-plan" style="margin-top:3px;">${escapeHtml(item.description || "")}</div>
          </div>
        </div>
        <span aria-hidden="true">↗</span>
      </a>
    `
  ).join("");
}

function renderSocials() {
  const container = document.getElementById("socialsContainer");
  if (!container) return;

  container.innerHTML = SOCIALS.map(
    (s) => `
      <a
        class="social-card ${escapeHtml(s.cardClass || "card-sage")}"
        href="${escapeHtml(s.url)}"
        target="_blank"
        rel="noopener noreferrer"
      >
        <div class="social-left">
          <span class="social-badge" aria-hidden="true">${escapeHtml(s.badge || "LINK")}</span>
          <div>
            <div class="social-title">${escapeHtml(s.name)}</div>
            <div class="social-handle">${escapeHtml(s.handle)}</div>
          </div>
        </div>
        <span aria-hidden="true">↗</span>
      </a>
    `
  ).join("");
}

/* ================= EVENT LISTENERS ================= */
function bindEvents() {
  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.addEventListener("click", () => {
      if (el.dataset.nav) navigateTo(el.dataset.nav);
    });
  });

  const openChat = () => {
    window.open(getWhatsAppUrl(STORE_CONFIG.defaultChatMessage), "_blank", "noopener,noreferrer");
  };

  const homeChatBtn = document.getElementById("homeChatAdminBtn");
  const bottomChatBtn = document.getElementById("bottomChatBtn");
  if (homeChatBtn) homeChatBtn.addEventListener("click", openChat);
  if (bottomChatBtn) bottomChatBtn.addEventListener("click", openChat);

  const searchInput = document.getElementById("productSearchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const resetFilterBtn = document.getElementById("resetFilterBtn");

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      if (clearSearchBtn) clearSearchBtn.hidden = !state.searchQuery.trim();
      renderProducts();
    });
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener("click", () => {
      state.searchQuery = "";
      if (searchInput) searchInput.value = "";
      clearSearchBtn.hidden = true;
      renderProducts();
    });
  }

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener("click", () => {
      state.selectedCategory = "Semua";
      state.searchQuery = "";
      if (searchInput) searchInput.value = "";
      if (clearSearchBtn) clearSearchBtn.hidden = true;
      renderCategories();
      renderProducts();
    });
  }

  const closeModalBtn = document.getElementById("closeModalBtn");
  const productModal = document.getElementById("productModal");
  const modalAddCartBtn = document.getElementById("modalAddCartBtn");

  if (closeModalBtn) closeModalBtn.addEventListener("click", closeProductModal);
  if (productModal) {
    productModal.addEventListener("click", (e) => {
      if (e.target === productModal) closeProductModal();
    });
  }
  if (modalAddCartBtn) {
    modalAddCartBtn.addEventListener("click", () => {
      if (state.modalProductId) {
        addToCart(state.modalProductId, state.modalPlanId);
        closeProductModal();
      }
    });
  }

  const checkoutForm = document.getElementById("checkoutForm");
  const clearCartBtn = document.getElementById("clearCartBtn");
  if (checkoutForm) checkoutForm.addEventListener("submit", handleCheckoutSubmit);
  if (clearCartBtn) clearCartBtn.addEventListener("click", clearCart);
}

/* ================= STARTUP ================= */
document.addEventListener("DOMContentLoaded", () => {
  state.cart = loadCart();
  applyStoreBranding();
  renderCategories();
  renderProducts();
  renderCart();
  renderInfoPage();
  renderTestimonials();
  renderSocials();
  updateCartBadges();
  bindEvents();
});
