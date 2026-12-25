/* =========================================================
   TOKO CLAIRE — SCRIPT.JS
   Logika interaktif: navigasi, katalog, keranjang (localStorage),
   FAQ, testimoni, socials, dan checkout WhatsApp.
   ========================================================= */

const CART_STORAGE_KEY = "toko_claire_cart_v1";

const state = {
  currentView: "home",
  selectedCategory: "Semua",
  searchQuery: "",
  cart: []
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
  toast.classList.add("show");

  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove("show");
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
    console.warn("Gagal memuat keranjang dari localStorage:", err);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
  } catch (err) {
    console.warn("Gagal menyimpan keranjang ke localStorage:", err);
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

/* ================= INISIALISASI BRANDING ================= */
function applyStoreBranding() {
  document.title = `${STORE_CONFIG.storeName} — Aplikasi Premium Digital Boutique`;

  const addressEl = document.getElementById("storeAddressText");
  const taglineEl = document.getElementById("storeTagline");
  const headingEl = document.getElementById("homeHeading");
  const welcomeEl = document.getElementById("heroWelcomeText");
  const footerNameEl = document.getElementById("footerStoreName");
  const yearEl = document.getElementById("currentYear");

  if (addressEl) addressEl.textContent = STORE_CONFIG.addressBarText;
  if (taglineEl) taglineEl.textContent = STORE_CONFIG.tagline;
  if (headingEl) headingEl.textContent = STORE_CONFIG.storeName;
  if (welcomeEl) welcomeEl.textContent = STORE_CONFIG.welcomeText;
  if (footerNameEl) footerNameEl.textContent = STORE_CONFIG.storeName;
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ================= NAVIGASI HALAMAN ================= */
function navigateTo(viewName) {
  const targetId = `view-${viewName}`;
  const targetSection = document.getElementById(targetId);
  if (!targetSection) return;

  state.currentView = viewName;

  document.querySelectorAll(".page-view").forEach((section) => {
    section.classList.toggle("active", section.id === targetId);
  });

  document.querySelectorAll(".pill-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.nav === viewName);
  });

  document.querySelectorAll(".bottom-nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.nav === viewName);
  });

  if (viewName === "cart") {
    renderCart();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ================= PRICELIST: KATEGORI, PENCARIAN & KARTU ================= */
function renderCategories() {
  const container = document.getElementById("categoryFilterBar");
  if (!container) return;

  const categories = ["Semua", ...new Set(PRODUCTS.map((p) => p.category))];

  container.innerHTML = categories
    .map((cat) => {
      const activeClass = state.selectedCategory === cat ? "active" : "";
      return `<button type="button" class="chip-btn ${activeClass}" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`;
    })
    .join("");

  container.querySelectorAll(".chip-btn").forEach((btn) => {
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
    const matchCategory =
      state.selectedCategory === "Semua" || product.category === state.selectedCategory;

    const planNames = product.plans.map((pl) => pl.label.toLowerCase()).join(" ");
    const matchSearch =
      !q ||
      product.name.toLowerCase().includes(q) ||
      product.category.toLowerCase().includes(q) ||
      product.description.toLowerCase().includes(q) ||
      planNames.includes(q);

    return matchCategory && matchSearch;
  });
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  const emptyState = document.getElementById("emptyProductState");
  if (!grid) return;

  const filtered = getFilteredProducts();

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
          (plan) =>
            `<option value="${escapeHtml(plan.id)}" data-price="${plan.price}">${escapeHtml(
              plan.label
            )} — ${formatRupiah(plan.price)}</option>`
        )
        .join("");

      const thumbHtml = product.image
        ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" />`
        : `<span aria-hidden="true">${escapeHtml(product.emoji || "✨")}</span>`;

      return `
        <article class="product-card" data-product-id="${escapeHtml(product.id)}">
          <div class="product-card-top">
            <div class="product-thumb">${thumbHtml}</div>
            <div class="product-meta">
              <span class="product-category-tag">${escapeHtml(product.category)}</span>
              <h3 class="product-name">${escapeHtml(product.name)}</h3>
            </div>
          </div>

          <p class="product-desc">${escapeHtml(product.description)}</p>

          <div class="plan-select-wrap">
            <label for="plan-${escapeHtml(product.id)}">Pilih Paket &amp; Durasi</label>
            <select class="plan-select" id="plan-${escapeHtml(product.id)}">
              ${optionsHtml}
            </select>
          </div>

          <div class="product-card-bottom">
            <div class="product-price-wrap">
              <span class="price-label">Harga Paket</span>
              <span class="product-price" id="price-${escapeHtml(product.id)}">${formatRupiah(
                firstPlan.price
              )}</span>
            </div>
            <button type="button" class="btn-add-cart" data-add-product="${escapeHtml(product.id)}">
              + Keranjang
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  // Listener perubahan paket -> update harga otomatis
  grid.querySelectorAll(".plan-select").forEach((select) => {
    select.addEventListener("change", (e) => {
      const card = e.target.closest(".product-card");
      const productId = card.dataset.productId;
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product) return;

      const selectedPlan = product.plans.find((pl) => pl.id === e.target.value) || product.plans[0];
      const priceEl = document.getElementById(`price-${productId}`);
      if (priceEl) {
        priceEl.textContent = formatRupiah(selectedPlan.price);
      }
    });
  });

  // Listener tambah ke keranjang
  grid.querySelectorAll(".btn-add-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const productId = btn.dataset.addProduct;
      addToCart(productId);
    });
  });
}

/* ================= KERANJANG BELANJA ================= */
function addToCart(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const selectEl = document.getElementById(`plan-${productId}`);
  const plan =
    (selectEl && product.plans.find((pl) => pl.id === selectEl.value)) || product.plans[0];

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
  showToast(`${product.name} (${plan.duration}) masuk keranjang!`);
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
        <div class="cart-item-card" data-key="${escapeHtml(item.key)}">
          <div class="cart-item-header">
            <div>
              <div class="cart-item-title">${escapeHtml(item.productName)}</div>
              <div class="cart-item-plan">${escapeHtml(item.planLabel)} · ${formatRupiah(item.price)}/item</div>
            </div>
            <button type="button" class="btn-remove-item" data-remove="${escapeHtml(item.key)}">Hapus</button>
          </div>

          <div class="cart-item-footer">
            <div class="qty-control">
              <button type="button" class="qty-btn" data-dec="${escapeHtml(item.key)}" aria-label="Kurangi jumlah">−</button>
              <span class="qty-value">${item.qty}</span>
              <button type="button" class="qty-btn" data-inc="${escapeHtml(item.key)}" aria-label="Tambah jumlah">+</button>
            </div>
            <div class="cart-item-subtotal">${formatRupiah(subtotal)}</div>
          </div>
        </div>
      `;
    })
    .join("");

  if (totalEl) {
    totalEl.textContent = formatRupiah(getTotalCartPrice());
  }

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
    showToast("Silakan isi nama pembeli terlebih dahulu.");
    if (nameInput) nameInput.focus();
    return;
  }

  const lines = state.cart.map((item, idx) => {
    const subtotal = item.price * item.qty;
    return `${idx + 1}. ${item.productName} - ${item.planLabel} x${item.qty} = ${formatRupiah(subtotal)}`;
  });

  const totalText = formatRupiah(getTotalCartPrice());

  const message = [
    `Halo Admin ${STORE_CONFIG.storeName}! Saya ingin konfirmasi pesanan:`,
    "",
    `Nama Pembeli: ${buyerName}`,
    "Daftar Pesanan:",
    ...lines,
    `Total Estimasi: ${totalText}`,
    `Catatan: ${buyerNote || "-"}`,
    "",
    "Catatan: Pesanan belum dibayar, mohon info stok & cara pembayaran."
  ].join("\n");

  const waUrl = getWhatsAppUrl(message);
  window.open(waUrl, "_blank", "noopener,noreferrer");
}

/* ================= INFO, FAQ, TESTIMONI & SOCIALS ================= */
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
          <button type="button" class="faq-question" aria-expanded="false">
            <span>${escapeHtml(faq.question)}</span>
            <span class="faq-icon" aria-hidden="true">+</span>
          </button>
          <div class="faq-answer">${escapeHtml(faq.answer)}</div>
        </div>
      `
    ).join("");

    faqContainer.querySelectorAll(".faq-question").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        const isOpen = item.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(isOpen));
      });
    });
  }
}

function renderTestimonials() {
  const grid = document.getElementById("testimonialGrid");
  if (!grid) return;

  grid.innerHTML = TESTIMONIALS.map((t) => {
    const stars = "★".repeat(Math.max(1, Math.min(5, Number(t.stars) || 5)));
    return `
      <article class="testimonial-card">
        <div class="testimonial-top">
          <h3 class="testimonial-name">${escapeHtml(t.name)}</h3>
          <span class="testimonial-stars" aria-label="${t.stars} bintang">${stars}</span>
        </div>
        <p class="testimonial-text">"${escapeHtml(t.text)}"</p>
        <span class="testimonial-product">${escapeHtml(t.product)}</span>
      </article>
    `;
  }).join("");
}

function renderSocials() {
  const container = document.getElementById("socialsContainer");
  if (!container) return;

  container.innerHTML = SOCIALS.map(
    (s) => `
      <a
        class="social-link-card ${escapeHtml(s.cardClass || "card-sage")}"
        href="${escapeHtml(s.url)}"
        target="_blank"
        rel="noopener noreferrer"
      >
        <div class="social-left">
          <span class="social-icon" aria-hidden="true">${escapeHtml(s.icon)}</span>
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

/* ================= EVENT LISTENERS GLOBAL ================= */
function bindGlobalEvents() {
  // Semua tombol navigasi (header, pill nav, home grid, bottom nav)
  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.addEventListener("click", () => {
      const target = el.dataset.nav;
      if (target) navigateTo(target);
    });
  });

  // Tombol Chat Admin di Home & Bottom Nav
  const openChat = () => {
    const url = getWhatsAppUrl(STORE_CONFIG.defaultChatMessage);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const homeChatBtn = document.getElementById("homeChatAdminBtn");
  const bottomChatBtn = document.getElementById("bottomChatBtn");
  if (homeChatBtn) homeChatBtn.addEventListener("click", openChat);
  if (bottomChatBtn) bottomChatBtn.addEventListener("click", openChat);

  // Pencarian produk
  const searchInput = document.getElementById("productSearchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderProducts();
    });
  }

  // Form checkout & kosongkan keranjang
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
  bindGlobalEvents();
});
