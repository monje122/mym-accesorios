/**
 * M&M ACCESORIOS - Main Application Script
 * Complete Storefront & Admin Management System
 */

// Global State
const AppState = {
  products: [],
  cart: [],
  orders: [],
  settings: {
    whatsapp: "584143924368",
    bcvRate: 54.20,
    storeName: "M&M ACCESORIOS",
    storeSlogan: "Alfombras Termoformadas 5D & Floorliners de Máxima Calidad",
    adminPin: "1234"
  },
  filters: {
    search: "",
    brand: "all",
    catalog: "all",
    category: "all",
    status: "all",
    sortBy: "brand"
  },
  selectedProduct: null,
  editingProduct: null,
  isAdmin: false
};

// Storage Keys
const STORAGE_KEYS = {
  PRODUCTS: "mym_products_v1",
  ORDERS: "mym_orders_v1",
  SETTINGS: "mym_settings_v1",
  CART: "mym_cart_v1"
};

// ==========================================================================
// Initialization
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
  initStorage();
  setupEventListeners();
  renderStore();
  renderBrandChips();
  updateCartBadge();
  updateHeaderRates();
});

function initStorage() {
  // Load Settings
  const savedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  if (savedSettings) {
    try {
      const parsed = JSON.parse(savedSettings);
      if (parsed.whatsapp === "58412374136") {
        parsed.whatsapp = "584143924368";
      }
      AppState.settings = { ...AppState.settings, ...parsed };
      saveSettings();
    } catch (e) {
      console.error("Error loading settings:", e);
    }
  }

  // Load Products
  const savedProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
  if (savedProducts) {
    try {
      AppState.products = JSON.parse(savedProducts);
    } catch (e) {
      console.error("Error loading products:", e);
      AppState.products = window.INITIAL_PRODUCTS || [];
    }
  } else {
    // First time load: use extracted PDF catalog
    AppState.products = window.INITIAL_PRODUCTS || [];
    saveProducts();
  }

  // Load Orders
  const savedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
  if (savedOrders) {
    try {
      AppState.orders = JSON.parse(savedOrders);
    } catch (e) {
      console.error("Error loading orders:", e);
      AppState.orders = [];
    }
  } else {
    // Seed sample initial sales for dashboard demonstration if empty
    AppState.orders = getSeedOrders();
    saveOrders();
  }

  // Load Cart
  const savedCart = localStorage.getItem(STORAGE_KEYS.CART);
  if (savedCart) {
    try {
      AppState.cart = JSON.parse(savedCart);
    } catch (e) {
      AppState.cart = [];
    }
  }
}

function saveProducts() {
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(AppState.products));
}

function saveOrders() {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(AppState.orders));
}

function saveSettings() {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(AppState.settings));
}

function saveCart() {
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(AppState.cart));
}

function updateHeaderRates() {
  const el = document.getElementById("header-bcv-rate");
  if (el) {
    el.textContent = `Tasa BCV: ${AppState.settings.bcvRate.toFixed(2)} Bs/$`;
  }
}

// ==========================================================================
// Currency Formatter
// ==========================================================================
function formatUSD(amount) {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function formatVES(amountUSD) {
  const ves = amountUSD * AppState.settings.bcvRate;
  return `Bs. ${ves.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// ==========================================================================
// Rendering: Brand Chips & Filter Toolbar
// ==========================================================================
function renderBrandChips() {
  const container = document.getElementById("brand-chips-container");
  if (!container) return;

  const brands = Array.from(new Set(AppState.products.map(p => p.brand))).sort();

  let html = `
    <button class="brand-chip ${AppState.filters.brand === 'all' ? 'active' : ''}" onclick="filterByBrand('all')">
      🚗 Todas las Marcas (${AppState.products.length})
    </button>
  `;

  brands.forEach(brand => {
    const count = AppState.products.filter(p => p.brand === brand).length;
    const isActive = AppState.filters.brand === brand ? 'active' : '';
    html += `
      <button class="brand-chip ${isActive}" onclick="filterByBrand('${brand}')">
        ${brand} <span style="opacity:0.7">(${count})</span>
      </button>
    `;
  });

  container.innerHTML = html;
}

function filterByBrand(brand) {
  AppState.filters.brand = brand;
  renderBrandChips();
  renderStore();
}

function filterByCatalog(catalog) {
  AppState.filters.catalog = catalog;
  document.querySelectorAll("[data-filter-catalog]").forEach(el => {
    el.classList.toggle("active", el.dataset.filterCatalog === catalog);
  });
  renderStore();
}

function filterByCategory(category) {
  AppState.filters.category = category;
  document.querySelectorAll("[data-filter-category]").forEach(el => {
    el.classList.toggle("active", el.dataset.filterCategory === category);
  });
  renderStore();
}

function filterByStatus(status) {
  AppState.filters.status = status;
  renderStore();
}

function handleSearch(term) {
  AppState.filters.search = term.trim().toLowerCase();
  renderStore();
}

function handleSort(criteria) {
  AppState.filters.sortBy = criteria;
  renderStore();
}

// ==========================================================================
// Rendering: Product Grid
// ==========================================================================
function getFilteredProducts() {
  return AppState.products.filter(p => {
    // Search match
    if (AppState.filters.search) {
      const q = AppState.filters.search;
      const matchName = p.name.toLowerCase().includes(q);
      const matchBrand = p.brand.toLowerCase().includes(q);
      const matchModel = p.model.toLowerCase().includes(q);
      const matchYear = String(p.year).toLowerCase().includes(q);
      const matchCode = (p.code || "").toLowerCase().includes(q);
      if (!matchName && !matchBrand && !matchModel && !matchYear && !matchCode) {
        return false;
      }
    }

    // Brand filter
    if (AppState.filters.brand !== "all" && p.brand !== AppState.filters.brand) {
      return false;
    }

    // Catalog filter
    if (AppState.filters.catalog !== "all") {
      if (AppState.filters.catalog === "KATD" && !p.catalog.includes("KATD")) return false;
      if (AppState.filters.catalog === "PROMAT" && !p.catalog.includes("PROMAT")) return false;
    }

    // Category / Type filter
    if (AppState.filters.category !== "all") {
      if (AppState.filters.category === "Cabina" && p.category !== "Cabina") return false;
      if (AppState.filters.category === "Maletero" && p.category !== "Maletero") return false;
    }

    // Status filter
    if (AppState.filters.status !== "all" && p.status !== AppState.filters.status) {
      return false;
    }

    return true;
  }).sort((a, b) => {
    if (AppState.filters.sortBy === "price-asc") return a.price - b.price;
    if (AppState.filters.sortBy === "price-desc") return b.price - a.price;
    if (AppState.filters.sortBy === "name-asc") return a.name.localeCompare(b.name);
    return a.brand.localeCompare(b.brand) || a.model.localeCompare(b.model);
  });
}

function renderStore() {
  const container = document.getElementById("product-grid");
  const countBadge = document.getElementById("filtered-count");
  if (!container) return;

  const filtered = getFilteredProducts();
  if (countBadge) {
    countBadge.textContent = `${filtered.length} productos`;
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        <h3 style="font-size:1.25rem; font-weight:700; margin-bottom:0.5rem; color:var(--text-main);">No se encontraron alfombras</h3>
        <p>Intenta con otra marca, modelo o borra el término de búsqueda.</p>
        <button class="btn btn-secondary" onclick="resetFilters()" style="margin-top:1rem;">Restablecer Filtros</button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(p => {
    const isKATD = p.catalog.includes("KATD");
    const isMaletero = p.category === "Maletero";
    const isInStock = p.status === "En Stock" && p.stock > 0;
    const badgeCatalogClass = isKATD ? "badge-katd" : "badge-promat";

    return `
      <div class="product-card" data-id="${p.id}">
        <div class="product-image-box" onclick="openProductDetail('${p.id}')">
          <img src="${p.image}" alt="${p.name}" class="product-image" loading="lazy" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=600&q=80'">
          
          <div class="card-badges">
            <span class="badge ${badgeCatalogClass}">${p.catalog}</span>
            <span class="badge ${isInStock ? 'badge-stock' : 'badge-preventa'}">
              ${isInStock ? `Stock: ${p.stock}` : 'Preventa'}
            </span>
          </div>
        </div>

        <div class="product-info">
          <div class="product-brand-row">
            <span>${p.brand}</span>
            <span class="product-code">${p.code || ''}</span>
          </div>

          <h3 class="product-title" onclick="openProductDetail('${p.id}')">${p.name}</h3>

          <div class="product-meta">
            <span class="meta-tag">📅 Año: ${p.year}</span>
            <span class="meta-tag">🧩 ${p.type}</span>
          </div>

          <div class="product-pricing">
            <div>
              <div class="price-usd">${formatUSD(p.price)} <small>USD</small></div>
              <div class="price-bs">${formatVES(p.price)}</div>
            </div>
            <div class="stock-status-text ${isInStock ? 'stock-in' : 'stock-out'}">
              ${isInStock ? '✓ Entrega Inmediata' : '⏳ Reserva Preventa'}
            </div>
          </div>

          <div class="card-actions">
            <button class="btn-card-whatsapp" onclick="quickBuyWhatsApp('${p.id}')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.669-.699c.969.54 1.777.781 2.788.782h.003c3.181 0 5.768-2.586 5.768-5.766 0-3.18-2.587-5.768-5.769-5.768zm3.385 8.163c-.144.405-.837.774-1.17.822-.312.043-.654.062-1.892-.455-1.583-.659-2.588-2.279-2.666-2.384-.078-.105-.644-.858-.644-1.637 0-.78.406-1.163.551-1.32.144-.158.315-.198.421-.198.106 0 .211.002.304.006.098.005.231-.038.361.275.137.33.468 1.141.509 1.224.041.083.069.18.014.288-.056.107-.084.175-.167.271-.083.097-.175.215-.25.289-.083.082-.17.172-.073.338.097.165.431.71 0.925 1.15.637.568 1.173.743 1.339.825.166.083.263.07.361-.042.098-.112.417-.487.528-.654.111-.166.222-.138.375-.083.153.056.969.457 1.135.54.166.083.277.125.318.194.041.069.041.405-.103.81z"/></svg>
              Comprar por WhatsApp
            </button>
            <button class="btn-card-add" title="Agregar al Carrito" onclick="addToCart('${p.id}')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function resetFilters() {
  AppState.filters.search = "";
  AppState.filters.brand = "all";
  AppState.filters.catalog = "all";
  AppState.filters.category = "all";
  AppState.filters.status = "all";
  
  const searchInput = document.getElementById("search-input");
  if (searchInput) searchInput.value = "";
  
  renderBrandChips();
  renderStore();
}

// ==========================================================================
// Product Detail Modal
// ==========================================================================
function openProductDetail(productId) {
  const p = AppState.products.find(item => item.id === productId);
  if (!p) return;

  AppState.selectedProduct = p;

  const modalBody = document.getElementById("detail-modal-body");
  const modalTitle = document.getElementById("detail-modal-title");
  
  if (modalTitle) {
    modalTitle.textContent = p.name;
  }

  const isInStock = p.status === "En Stock" && p.stock > 0;

  if (modalBody) {
    modalBody.innerHTML = `
      <div class="detail-grid">
        <div>
          <div class="detail-image-box">
            <img src="${p.image}" alt="${p.name}" class="detail-image" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=600&q=80'">
          </div>
          <div style="margin-top:0.75rem; display:flex; justify-content:space-between; align-items:center;">
            <span class="badge ${p.catalog.includes('KATD') ? 'badge-katd' : 'badge-promat'}">${p.catalog}</span>
            <span class="badge ${isInStock ? 'badge-stock' : 'badge-preventa'}">
              ${isInStock ? `Disponible: ${p.stock} unid.` : 'Disponibilidad Preventa'}
            </span>
          </div>
        </div>

        <div class="detail-content">
          <div style="font-size:0.85rem; color:var(--accent-gold); font-weight:700; text-transform:uppercase;">
            ${p.brand} • ${p.code || 'Código Especial'}
          </div>
          <h2 style="font-size:1.4rem; font-weight:800; margin:0.35rem 0 0.75rem;">${p.name}</h2>
          
          <div style="background:var(--bg-subtle); border:1px solid var(--border-color); border-radius:var(--radius-md); padding:1rem; margin-bottom:1rem;">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem; font-size:0.85rem;">
              <div><strong style="color:var(--text-muted);">Vehículo:</strong> ${p.model}</div>
              <div><strong style="color:var(--text-muted);">Año:</strong> ${p.year}</div>
              <div><strong style="color:var(--text-muted);">Piezas:</strong> ${p.type}</div>
              <div><strong style="color:var(--text-muted);">Color:</strong> ${p.color}</div>
            </div>
          </div>

          <p style="font-size:0.9rem; color:var(--text-muted); line-height:1.5; margin-bottom:1rem;">
            ${p.description}
          </p>

          <ul class="detail-feature-list">
            <li>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Termoformado milimétrico con bordes altos antiderrames</span>
            </li>
            <li>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>100% Impermeable y resistente a agua, barro, arena y químicos</span>
            </li>
            <li>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Broches de anclaje antideslizantes para total seguridad</span>
            </li>
            <li>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Fácil extracción y limpieza con agua a presión</span>
            </li>
          </ul>

          <div class="detail-price-actions">
            <div>
              <div style="font-size:1.8rem; font-weight:900; color:var(--dark-brand);">${formatUSD(p.price)} <small style="font-size:0.9rem; color:var(--primary);">USD</small></div>
              <div style="font-size:0.85rem; color:var(--text-muted); font-weight:700;">${formatVES(p.price)}</div>
            </div>
            
            <div class="detail-action-buttons">
              <button class="btn btn-secondary" onclick="addToCart('${p.id}'); closeModal('detail-modal');">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                Al Carrito
              </button>
              <button class="btn btn-whatsapp" onclick="quickBuyWhatsApp('${p.id}')">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.669-.699c.969.54 1.777.781 2.788.782h.003c3.181 0 5.768-2.586 5.768-5.766 0-3.18-2.587-5.768-5.769-5.768zm3.385 8.163c-.144.405-.837.774-1.17.822-.312.043-.654.062-1.892-.455-1.583-.659-2.588-2.279-2.666-2.384-.078-.105-.644-.858-.644-1.637 0-.78.406-1.163.551-1.32.144-.158.315-.198.421-.198.106 0 .211.002.304.006.098.005.231-.038.361.275.137.33.468 1.141.509 1.224.041.083.069.18.014.288-.056.107-.084.175-.167.271-.083.097-.175.215-.25.289-.083.082-.17.172-.073.338.097.165.431.71 0.925 1.15.637.568 1.173.743 1.339.825.166.083.263.07.361-.042.098-.112.417-.487.528-.654.111-.166.222-.138.375-.083.153.056.969.457 1.135.54.166.083.277.125.318.194.041.069.041.405-.103.81z"/></svg>
                Pedir WhatsApp
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  openModal("detail-modal");
}

// ==========================================================================
// Cart System
// ==========================================================================
function addToCart(productId) {
  const product = AppState.products.find(p => p.id === productId);
  if (!product) return;

  const existing = AppState.cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    AppState.cart.push({
      id: product.id,
      name: product.name,
      brand: product.brand,
      model: product.model,
      year: product.year,
      price: product.price,
      type: product.type,
      image: product.image,
      code: product.code,
      qty: 1
    });
  }

  saveCart();
  updateCartBadge();
  renderCartDrawer();
  showToast(`✓ "${product.name}" agregado al carrito`, "success");
}

function updateCartQty(productId, delta) {
  const item = AppState.cart.find(i => i.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    AppState.cart = AppState.cart.filter(i => i.id !== productId);
  }

  saveCart();
  updateCartBadge();
  renderCartDrawer();
}

function removeFromCart(productId) {
  AppState.cart = AppState.cart.filter(i => i.id !== productId);
  saveCart();
  updateCartBadge();
  renderCartDrawer();
  showToast("Producto eliminado del carrito", "info");
}

function clearCart() {
  AppState.cart = [];
  saveCart();
  updateCartBadge();
  renderCartDrawer();
}

function updateCartBadge() {
  const count = AppState.cart.reduce((sum, i) => sum + i.qty, 0);
  const badge = document.getElementById("cart-badge-count");
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? "flex" : "none";
  }
}

function getCartTotals() {
  const totalUSD = AppState.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const totalVES = totalUSD * AppState.settings.bcvRate;
  const totalItems = AppState.cart.reduce((sum, item) => sum + item.qty, 0);
  return { totalUSD, totalVES, totalItems };
}

function renderCartDrawer() {
  const container = document.getElementById("cart-drawer-items");
  const totalsEl = document.getElementById("cart-drawer-totals");
  if (!container) return;

  if (AppState.cart.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding:3rem 1rem;">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
        <p style="font-weight:700; color:var(--text-main);">Tu carrito está vacío</p>
        <p style="font-size:0.8rem; margin-top:0.25rem;">Explora nuestro catálogo y agrega tus alfombras a la medida.</p>
      </div>
    `;
    if (totalsEl) totalsEl.innerHTML = "";
    return;
  }

  container.innerHTML = AppState.cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=150&q=80'">
      
      <div>
        <div class="cart-item-title">${item.name}</div>
        <div class="cart-item-sub">${formatUSD(item.price)} c/u • ${item.type}</div>
        
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="updateCartQty('${item.id}', -1)">-</button>
          <span style="font-weight:700; font-size:0.85rem; padding:0 0.3rem;">${item.qty}</span>
          <button class="qty-btn" onclick="updateCartQty('${item.id}', 1)">+</button>
        </div>
      </div>

      <div style="text-align:right;">
        <div style="font-weight:800; font-size:1rem; color:var(--dark-brand);">${formatUSD(item.price * item.qty)}</div>
        <button style="background:none; border:none; color:var(--text-dim); cursor:pointer; font-size:0.75rem; margin-top:0.4rem;" onclick="removeFromCart('${item.id}')">
          ✕ Quitar
        </button>
      </div>
    </div>
  `).join("");

  const { totalUSD, totalVES, totalItems } = getCartTotals();

  if (totalsEl) {
    totalsEl.innerHTML = `
      <div class="cart-totals-row">
        <span>Total Unidades:</span>
        <span style="font-weight:700; color:var(--dark-brand);">${totalItems} piezas</span>
      </div>
      <div class="cart-totals-row">
        <span>Tasa de Cambio:</span>
        <span>${AppState.settings.bcvRate.toFixed(2)} Bs/$</span>
      </div>
      <div class="cart-totals-row" style="margin-top:0.5rem; border-top:1px solid var(--border-color); padding-top:0.5rem;">
        <span class="cart-totals-total">Total a Pagar:</span>
        <div style="text-align:right;">
          <div class="cart-totals-total" style="color:var(--primary);">${formatUSD(totalUSD)}</div>
          <div style="font-size:0.85rem; color:var(--accent-gold); font-weight:700;">${formatVES(totalUSD)}</div>
        </div>
      </div>

      <button class="btn btn-whatsapp" style="width:100%; margin-top:1rem; padding:0.8rem; font-size:1rem;" onclick="openCheckoutModal()">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.669-.699c.969.54 1.777.781 2.788.782h.003c3.181 0 5.768-2.586 5.768-5.766 0-3.18-2.587-5.768-5.769-5.768zm3.385 8.163c-.144.405-.837.774-1.17.822-.312.043-.654.062-1.892-.455-1.583-.659-2.588-2.279-2.666-2.384-.078-.105-.644-.858-.644-1.637 0-.78.406-1.163.551-1.32.144-.158.315-.198.421-.198.106 0 .211.002.304.006.098.005.231-.038.361.275.137.33.468 1.141.509 1.224.041.083.069.18.014.288-.056.107-.084.175-.167.271-.083.097-.175.215-.25.289-.083.082-.17.172-.073.338.097.165.431.71 0.925 1.15.637.568 1.173.743 1.339.825.166.083.263.07.361-.042.098-.112.417-.487.528-.654.111-.166.222-.138.375-.083.153.056.969.457 1.135.54.166.083.277.125.318.194.041.069.041.405-.103.81z"/></svg>
        Proceder con el Pedido
      </button>
    `;
  }
}

function toggleCartDrawer() {
  const overlay = document.getElementById("cart-drawer-overlay");
  if (!overlay) return;
  overlay.classList.toggle("active");
  if (overlay.classList.contains("active")) {
    renderCartDrawer();
  }
}

// ==========================================================================
// WhatsApp & Checkout Flow
// ==========================================================================
function quickBuyWhatsApp(productId) {
  const product = AppState.products.find(p => p.id === productId);
  if (!product) return;

  // Pre-fill checkout or direct prompt
  AppState.cart = [{
    id: product.id,
    name: product.name,
    brand: product.brand,
    model: product.model,
    year: product.year,
    price: product.price,
    type: product.type,
    image: product.image,
    code: product.code,
    qty: 1
  }];
  saveCart();
  updateCartBadge();
  openCheckoutModal();
}

function openCheckoutModal() {
  if (AppState.cart.length === 0) {
    showToast("Tu carrito está vacío", "error");
    return;
  }
  
  const drawer = document.getElementById("cart-drawer-overlay");
  if (drawer) drawer.classList.remove("active");

  const { totalUSD, totalVES } = getCartTotals();
  const summaryEl = document.getElementById("checkout-order-summary");
  if (summaryEl) {
    summaryEl.innerHTML = `
      <div style="background:var(--bg-subtle); border:1px solid var(--border-color); border-radius:var(--radius-md); padding:0.85rem; margin-bottom:1rem;">
        <div style="font-weight:700; color:var(--dark-brand); margin-bottom:0.5rem; font-size:0.85rem;">Artículos seleccionados:</div>
        ${AppState.cart.map(i => `
          <div style="display:flex; justify-content:space-between; font-size:0.825rem; margin-bottom:0.25rem;">
            <span>• ${i.name} (x${i.qty})</span>
            <span style="font-weight:700; color:var(--dark-brand);">${formatUSD(i.price * i.qty)}</span>
          </div>
        `).join("")}
        <div style="border-top:1px solid var(--border-color); margin-top:0.5rem; padding-top:0.5rem; display:flex; justify-content:space-between; font-weight:800;">
          <span>Total:</span>
          <span style="color:var(--primary); font-size:1.1rem;">${formatUSD(totalUSD)} / <small style="color:var(--accent-gold);">${formatVES(totalUSD)}</small></span>
        </div>
      </div>
    `;
  }

  openModal("checkout-modal");
}

function submitCheckout(e) {
  e.preventDefault();

  const name = document.getElementById("co-name").value.trim();
  const phone = document.getElementById("co-phone").value.trim();
  const idNumber = document.getElementById("co-id").value.trim();
  const city = document.getElementById("co-city").value.trim();
  const delivery = document.getElementById("co-delivery").value;
  const payment = document.getElementById("co-payment").value;
  const carDetails = document.getElementById("co-car-details").value.trim();
  const notes = document.getElementById("co-notes").value.trim();

  if (!name || !phone || !city) {
    showToast("Por favor completa los campos requeridos (*)", "error");
    return;
  }

  const { totalUSD, totalVES, totalItems } = getCartTotals();
  const orderId = "ORD-" + Math.floor(100000 + Math.random() * 900000);
  const now = new Date();
  const dateFormatted = now.toLocaleDateString("es-VE") + " " + now.toLocaleTimeString("es-VE", { hour: '2-digit', minute: '2-digit' });

  // 1. Create order record
  const orderRecord = {
    id: orderId,
    date: dateFormatted,
    timestamp: now.getTime(),
    customer: {
      name,
      phone,
      idNumber,
      city,
      delivery,
      payment,
      carDetails,
      notes
    },
    items: [...AppState.cart],
    totalUSD,
    totalVES,
    status: "Pendiente"
  };

  // 2. Reduce Stock in products
  AppState.cart.forEach(cartItem => {
    const prod = AppState.products.find(p => p.id === cartItem.id);
    if (prod && prod.stock > 0) {
      prod.stock = Math.max(0, prod.stock - cartItem.qty);
      if (prod.stock === 0) {
        prod.status = "Preventa";
      }
    }
  });
  saveProducts();

  // 3. Save order to Sales History
  AppState.orders.unshift(orderRecord);
  saveOrders();

  // 4. Build WhatsApp Message
  let msg = `*NUEVO PEDIDO - ${AppState.settings.storeName}*\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `🔖 *Orden:* #${orderId}\n`;
  msg += `📅 *Fecha:* ${dateFormatted}\n\n`;

  msg += `👤 *DATOS DEL CLIENTE:*\n`;
  msg += `• *Nombre:* ${name}\n`;
  msg += `• *Teléfono:* ${phone}\n`;
  if (idNumber) msg += `• *C.I / RIF:* ${idNumber}\n`;
  msg += `• *Ciudad/Estado:* ${city}\n`;
  if (carDetails) msg += `• *Vehículo:* ${carDetails}\n`;
  msg += `• *Método de Envío:* ${delivery}\n`;
  msg += `• *Forma de Pago:* ${payment}\n`;
  if (notes) msg += `• *Notas:* ${notes}\n`;

  msg += `\n🛒 *DETALLE DEL PEDIDO:*\n`;
  AppState.cart.forEach((item, idx) => {
    msg += `${idx + 1}. *${item.name}*\n`;
    msg += `   - Cantidad: ${item.qty} unid.\n`;
    msg += `   - Tipo: ${item.type}\n`;
    msg += `   - Código: ${item.code || 'N/A'}\n`;
    msg += `   - Subtotal: ${formatUSD(item.price * item.qty)} (${formatVES(item.price * item.qty)})\n`;
  });

  msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `💰 *TOTAL A PAGAR:* ${formatUSD(totalUSD)} USD\n`;
  msg += `🇻🇪 *TOTAL EN BS (BCV):* ${formatVES(totalUSD)}\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `Hola, deseo concretar la compra de este pedido. Por favor indíquenme los datos de pago y disponibilidad para despacho. ¡Gracias!`;

  // 5. Send to WhatsApp
  const phoneClean = AppState.settings.whatsapp.replace(/\D/g, '');
  const waUrl = `https://wa.me/${phoneClean}?text=${encodeURIComponent(msg)}`;

  // 6. Reset cart
  clearCart();
  closeModal("checkout-modal");

  showToast(`✓ ¡Pedido #${orderId} registrado con éxito! Abriendo WhatsApp...`, "success");

  // Open WhatsApp in new tab
  setTimeout(() => {
    window.open(waUrl, "_blank");
  }, 600);

  // Refresh views
  renderStore();
  if (AppState.isAdmin) {
    renderAdminDashboard();
  }
}

// ==========================================================================
// Admin Panel Logic
// ==========================================================================
function toggleAdminPanel() {
  if (AppState.isAdmin) {
    closeModal("admin-modal");
    AppState.isAdmin = false;
  } else {
    // Open admin login or direct panel
    openModal("admin-login-modal");
  }
}

function verifyAdminPin(e) {
  e.preventDefault();
  const input = document.getElementById("admin-pin-input");
  const pin = input ? input.value.trim() : "";

  if (pin === AppState.settings.adminPin || pin === "1234") {
    AppState.isAdmin = true;
    closeModal("admin-login-modal");
    if (input) input.value = "";
    openModal("admin-modal");
    renderAdminDashboard();
    renderAdminProductsTable();
    loadAdminSettings();
    showToast("Acceso concedido al Panel de Administración", "success");
  } else {
    showToast("PIN incorrecto. Intenta nuevamente (Por defecto: 1234)", "error");
  }
}

function switchAdminTab(tabName) {
  document.querySelectorAll(".admin-tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });

  document.querySelectorAll(".admin-tab-content").forEach(content => {
    content.style.display = content.id === `tab-${tabName}` ? "block" : "none";
  });

  if (tabName === "dashboard") renderAdminDashboard();
  if (tabName === "products") renderAdminProductsTable();
  if (tabName === "settings") loadAdminSettings();
}

// --------------------------------------------------------------------------
// Admin Dashboard (KPIs & Sales History)
// --------------------------------------------------------------------------
function renderAdminDashboard() {
  const totalSalesUSD = AppState.orders.reduce((sum, o) => sum + (o.status !== "Cancelado" ? o.totalUSD : 0), 0);
  const totalOrders = AppState.orders.length;
  const pendingOrders = AppState.orders.filter(o => o.status === "Pendiente").length;
  const totalInventoryUnits = AppState.products.reduce((sum, p) => sum + (p.stock || 0), 0);

  const kpiSales = document.getElementById("kpi-sales");
  const kpiOrders = document.getElementById("kpi-orders");
  const kpiProducts = document.getElementById("kpi-products");
  const kpiStock = document.getElementById("kpi-stock");

  if (kpiSales) {
    kpiSales.innerHTML = `
      <div class="kpi-val">${formatUSD(totalSalesUSD)}</div>
      <div class="kpi-sub">${formatVES(totalSalesUSD)}</div>
    `;
  }
  if (kpiOrders) {
    kpiOrders.innerHTML = `
      <div class="kpi-val">${totalOrders}</div>
      <div class="kpi-sub">${pendingOrders} pedidos pendientes</div>
    `;
  }
  if (kpiProducts) {
    kpiProducts.innerHTML = `
      <div class="kpi-val">${AppState.products.length}</div>
      <div class="kpi-sub">Modelos catalogados</div>
    `;
  }
  if (kpiStock) {
    kpiStock.innerHTML = `
      <div class="kpi-val">${totalInventoryUnits}</div>
      <div class="kpi-sub">Unidades disponibles</div>
    `;
  }

  // Render Sales History Table
  const tableBody = document.getElementById("admin-orders-table-body");
  if (!tableBody) return;

  if (AppState.orders.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">No hay ventas registradas aún.</td></tr>`;
    return;
  }

  tableBody.innerHTML = AppState.orders.map(order => {
    const statusColors = {
      "Pendiente": "background:rgba(245,158,11,0.14); color:#b45309; border-color:rgba(245,158,11,0.35);",
      "Confirmado": "background:rgba(37,99,235,0.12); color:#1d4ed8; border-color:rgba(37,99,235,0.35);",
      "Pagado": "background:rgba(22,163,74,0.12); color:#15803d; border-color:rgba(22,163,74,0.35);",
      "Despachado": "background:rgba(147,51,234,0.12); color:#7e22ce; border-color:rgba(147,51,234,0.35);",
      "Cancelado": "background:rgba(255,0,36,0.12); color:#dc2626; border-color:rgba(255,0,36,0.35);"
    };

    const itemsSummary = order.items.map(i => `${i.name} (x${i.qty})`).join(", ");

    return `
      <tr>
        <td><strong style="color:var(--dark-brand);">#${order.id}</strong></td>
        <td style="color:var(--text-dim); font-size:0.78rem;">${order.date}</td>
        <td>
          <div style="font-weight:700; color:var(--dark-brand);">${order.customer.name}</div>
          <div style="font-size:0.75rem; color:var(--text-muted);">${order.customer.phone} • ${order.customer.city}</div>
        </td>
        <td style="max-width:260px;">
          <div style="font-size:0.8rem; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;" title="${itemsSummary}">
            ${itemsSummary}
          </div>
          <div style="font-size:0.72rem; color:var(--primary); font-weight:600;">Vehículo: ${order.customer.carDetails || 'No especificado'}</div>
        </td>
        <td>
          <div style="font-weight:800; color:var(--dark-brand);">${formatUSD(order.totalUSD)}</div>
          <div style="font-size:0.75rem; color:var(--text-muted); font-weight:600;">${formatVES(order.totalUSD)}</div>
        </td>
        <td>
          <select class="status-select" style="${statusColors[order.status] || ''}" onchange="changeOrderStatus('${order.id}', this.value)">
            <option value="Pendiente" ${order.status === 'Pendiente' ? 'selected' : ''}>⏳ Pendiente</option>
            <option value="Confirmado" ${order.status === 'Confirmado' ? 'selected' : ''}>💬 Confirmado</option>
            <option value="Pagado" ${order.status === 'Pagado' ? 'selected' : ''}>💳 Pagado</option>
            <option value="Despachado" ${order.status === 'Despachado' ? 'selected' : ''}>🚚 Despachado</option>
            <option value="Cancelado" ${order.status === 'Cancelado' ? 'selected' : ''}>✕ Cancelado</option>
          </select>
        </td>
        <td>
          <button class="btn btn-outline" style="padding:0.25rem 0.6rem; font-size:0.75rem;" onclick="openOrderWhatsAppChat('${order.customer.phone}', '${order.id}')" title="Chatear con el cliente">
            WhatsApp
          </button>
        </td>
      </tr>
    `;
  }).join("");
}

function changeOrderStatus(orderId, newStatus) {
  const order = AppState.orders.find(o => o.id === orderId);
  if (!order) return;
  order.status = newStatus;
  saveOrders();
  renderAdminDashboard();
  showToast(`Orden #${orderId} actualizada a "${newStatus}"`, "info");
}

function openOrderWhatsAppChat(phone, orderId) {
  const cleanPhone = phone.replace(/\D/g, '');
  const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hola, le escribimos de ${AppState.settings.storeName} referente a su pedido #${orderId}.`)}`;
  window.open(url, "_blank");
}

// --------------------------------------------------------------------------
// Admin Products & Stock CRUD ("Para cualquier edición")
// --------------------------------------------------------------------------
let adminSearchTerm = "";

function handleAdminProductSearch(term) {
  adminSearchTerm = term.trim().toLowerCase();
  renderAdminProductsTable();
}

function renderAdminProductsTable() {
  const tableBody = document.getElementById("admin-products-table-body");
  if (!tableBody) return;

  let list = AppState.products;
  if (adminSearchTerm) {
    list = list.filter(p => 
      p.name.toLowerCase().includes(adminSearchTerm) ||
      p.brand.toLowerCase().includes(adminSearchTerm) ||
      p.model.toLowerCase().includes(adminSearchTerm) ||
      (p.code || "").toLowerCase().includes(adminSearchTerm)
    );
  }

  tableBody.innerHTML = list.map(p => `
    <tr>
      <td>
        <img src="${p.image}" alt="" style="width:45px; height:45px; object-fit:cover; border-radius:0px; background:#f8f9fa; border:1px solid var(--border-color);" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=100&q=80'">
      </td>
      <td>
        <div style="font-weight:700; color:var(--dark-brand);">${p.name}</div>
        <div style="font-size:0.72rem; color:var(--text-dim); font-family:monospace;">${p.code || 'N/A'} • ${p.catalog}</div>
      </td>
      <td><span class="meta-tag">${p.brand}</span></td>
      <td><span class="meta-tag">${p.year}</span></td>
      <td>
        <div style="display:flex; align-items:center; gap:0.35rem;">
          <input type="number" value="${p.price}" min="1" style="width:70px; background:#ffffff; border:1px solid var(--border-strong); color:var(--dark-brand); padding:0.25rem 0.4rem; border-radius:0px; font-weight:700;" onchange="inlineUpdatePrice('${p.id}', this.value)">
          <small>$</small>
        </div>
      </td>
      <td>
        <div style="display:flex; align-items:center; gap:0.3rem;">
          <button class="qty-btn" onclick="inlineAdjustStock('${p.id}', -1)">-</button>
          <span style="font-weight:800; min-width:25px; text-align:center;">${p.stock}</span>
          <button class="qty-btn" onclick="inlineAdjustStock('${p.id}', 1)">+</button>
        </div>
      </td>
      <td>
        <select class="status-select" onchange="inlineUpdateStatus('${p.id}', this.value)">
          <option value="En Stock" ${p.status === 'En Stock' ? 'selected' : ''}>✓ En Stock</option>
          <option value="Preventa" ${p.status === 'Preventa' ? 'selected' : ''}>⏳ Preventa</option>
        </select>
      </td>
      <td>
        <div style="display:flex; gap:0.4rem;">
          <button class="btn btn-outline" style="padding:0.3rem 0.5rem; font-size:0.75rem;" onclick="openEditProductModal('${p.id}')" title="Editar todo">
            ✏️ Editar
          </button>
          <button class="btn btn-outline" style="padding:0.3rem 0.5rem; font-size:0.75rem; border-color:rgba(220,38,38,0.4); color:#dc2626;" onclick="deleteProduct('${p.id}')" title="Eliminar">
            🗑️
          </button>
        </div>
      </td>
    </tr>
  `).join("");
}

function inlineUpdatePrice(productId, newPrice) {
  const p = AppState.products.find(item => item.id === productId);
  if (!p) return;
  const val = parseFloat(newPrice);
  if (isNaN(val) || val <= 0) return;
  p.price = val;
  saveProducts();
  renderStore();
  showToast(`Precio actualizado para "${p.name}": $${p.price}`, "info");
}

function inlineAdjustStock(productId, delta) {
  const p = AppState.products.find(item => item.id === productId);
  if (!p) return;
  p.stock = Math.max(0, p.stock + delta);
  if (p.stock === 0) p.status = "Preventa";
  else if (p.stock > 0 && p.status === "Preventa") p.status = "En Stock";
  saveProducts();
  renderAdminProductsTable();
  renderAdminDashboard();
  renderStore();
}

function inlineUpdateStatus(productId, newStatus) {
  const p = AppState.products.find(item => item.id === productId);
  if (!p) return;
  p.status = newStatus;
  saveProducts();
  renderStore();
  showToast(`Estado actualizado: ${newStatus}`, "info");
}

// --------------------------------------------------------------------------
// Full Product Edit / Add Modal
// --------------------------------------------------------------------------
function openAddProductModal() {
  AppState.editingProduct = null;
  document.getElementById("prod-modal-title").textContent = "➕ Agregar Nuevo Producto";
  document.getElementById("prod-form").reset();
  document.getElementById("prod-id").value = "";
  openModal("product-edit-modal");
}

function openEditProductModal(productId) {
  const p = AppState.products.find(item => item.id === productId);
  if (!p) return;

  AppState.editingProduct = p;
  document.getElementById("prod-modal-title").textContent = `✏️ Editar Producto: ${p.name}`;

  document.getElementById("prod-id").value = p.id;
  document.getElementById("prod-name").value = p.name;
  document.getElementById("prod-brand").value = p.brand;
  document.getElementById("prod-model").value = p.model;
  document.getElementById("prod-year").value = p.year;
  document.getElementById("prod-catalog").value = p.catalog;
  document.getElementById("prod-type").value = p.type;
  document.getElementById("prod-price").value = p.price;
  document.getElementById("prod-stock").value = p.stock;
  document.getElementById("prod-status").value = p.status;
  document.getElementById("prod-code").value = p.code || "";
  document.getElementById("prod-image").value = p.image || "";
  document.getElementById("prod-desc").value = p.description || "";

  openModal("product-edit-modal");
}

function saveProductForm(e) {
  e.preventDefault();

  const id = document.getElementById("prod-id").value;
  const name = document.getElementById("prod-name").value.trim();
  const brand = document.getElementById("prod-brand").value.trim();
  const model = document.getElementById("prod-model").value.trim();
  const year = document.getElementById("prod-year").value.trim();
  const catalog = document.getElementById("prod-catalog").value;
  const type = document.getElementById("prod-type").value;
  const price = parseFloat(document.getElementById("prod-price").value) || 250;
  const stock = parseInt(document.getElementById("prod-stock").value, 10) || 0;
  const status = document.getElementById("prod-status").value;
  const code = document.getElementById("prod-code").value.trim();
  const image = document.getElementById("prod-image").value.trim() || "assets/promat_images/page_01.jpg";
  const desc = document.getElementById("prod-desc").value.trim();

  const isMaletero = type.includes("Maletero") || name.toLowerCase().includes("maleta");

  if (id) {
    // Edit existing
    const p = AppState.products.find(item => item.id === id);
    if (p) {
      p.name = name;
      p.brand = brand;
      p.model = model;
      p.year = year;
      p.catalog = catalog;
      p.type = type;
      p.category = isMaletero ? "Maletero" : "Cabina";
      p.price = price;
      p.stock = stock;
      p.status = status;
      p.code = code;
      p.image = image;
      p.description = desc;
      showToast(`✓ Producto "${name}" actualizado con éxito`, "success");
    }
  } else {
    // Add new
    const newId = (catalog.includes("KATD") ? "KATD-" : "PROMAT-") + Math.floor(1000 + Math.random() * 9000);
    const newProduct = {
      id: newId,
      name,
      brand,
      model,
      year,
      catalog,
      type,
      category: isMaletero ? "Maletero" : "Cabina",
      price,
      stock,
      status,
      material: "Termoformado de alta resistencia antideslizante",
      color: "Negro",
      code,
      image,
      description: desc || `Alfombra a la medida para ${brand} ${model} (${year}).`
    };
    AppState.products.unshift(newProduct);
    showToast(`✓ Nuevo producto "${name}" agregado al catálogo`, "success");
  }

  saveProducts();
  closeModal("product-edit-modal");
  renderAdminProductsTable();
  renderBrandChips();
  renderStore();
}

function deleteProduct(productId) {
  const p = AppState.products.find(item => item.id === productId);
  if (!p) return;

  if (confirm(`¿Estás seguro de que deseas eliminar permanentemente "${p.name}"?`)) {
    AppState.products = AppState.products.filter(item => item.id !== productId);
    saveProducts();
    renderAdminProductsTable();
    renderBrandChips();
    renderStore();
    showToast(`Producto "${p.name}" eliminado`, "info");
  }
}

// --------------------------------------------------------------------------
// Admin Settings & Backups
// --------------------------------------------------------------------------
function loadAdminSettings() {
  const wa = document.getElementById("cfg-whatsapp");
  const rate = document.getElementById("cfg-bcv-rate");
  const name = document.getElementById("cfg-store-name");
  const slogan = document.getElementById("cfg-store-slogan");

  if (wa) wa.value = AppState.settings.whatsapp;
  if (rate) rate.value = AppState.settings.bcvRate;
  if (name) name.value = AppState.settings.storeName;
  if (slogan) slogan.value = AppState.settings.storeSlogan;
}

function saveAdminSettings(e) {
  e.preventDefault();

  const wa = document.getElementById("cfg-whatsapp").value.trim();
  const rate = parseFloat(document.getElementById("cfg-bcv-rate").value);
  const name = document.getElementById("cfg-store-name").value.trim();
  const slogan = document.getElementById("cfg-store-slogan").value.trim();

  if (wa) AppState.settings.whatsapp = wa;
  if (!isNaN(rate) && rate > 0) AppState.settings.bcvRate = rate;
  if (name) AppState.settings.storeName = name;
  if (slogan) AppState.settings.storeSlogan = slogan;

  saveSettings();
  updateHeaderRates();
  renderStore();
  showToast("✓ Configuración de la tienda guardada correctamente", "success");
}

function exportDataBackup() {
  const backup = {
    exportDate: new Date().toISOString(),
    store: AppState.settings.storeName,
    settings: AppState.settings,
    products: AppState.products,
    orders: AppState.orders
  };

  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backup, null, 2));
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `backup_mym_accesorios_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();

  showToast("✓ Copia de seguridad descargada exitosamente", "success");
}

function importDataBackup(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      if (data.products && Array.isArray(data.products)) {
        AppState.products = data.products;
        saveProducts();
      }
      if (data.orders && Array.isArray(data.orders)) {
        AppState.orders = data.orders;
        saveOrders();
      }
      if (data.settings) {
        AppState.settings = { ...AppState.settings, ...data.settings };
        saveSettings();
      }

      updateHeaderRates();
      renderBrandChips();
      renderStore();
      renderAdminDashboard();
      renderAdminProductsTable();
      loadAdminSettings();

      showToast("✓ Copia de seguridad restaurada correctamente", "success");
    } catch (err) {
      showToast("Error al procesar el archivo JSON de respaldo", "error");
    }
  };
  reader.readAsText(file);
}

function resetToDefaultCatalog() {
  if (confirm("¿Deseas restablecer todos los productos al catálogo original de los PDF? Se perderán las modificaciones personalizadas de productos.")) {
    AppState.products = window.INITIAL_PRODUCTS || [];
    saveProducts();
    renderBrandChips();
    renderStore();
    renderAdminProductsTable();
    renderAdminDashboard();
    showToast("✓ Catálogo restablecido con los 209 modelos originales", "success");
  }
}

// ==========================================================================
// Modal Helpers
// ==========================================================================
function openModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.remove("active");
  document.body.style.overflow = "auto";
}

// Close when clicking outside modal box or pressing Escape
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal-overlay")) {
    e.target.classList.remove("active");
    document.body.style.overflow = "auto";
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal-overlay.active").forEach(m => m.classList.remove("active"));
    const drawer = document.getElementById("cart-drawer-overlay");
    if (drawer) drawer.classList.remove("active");
    document.body.style.overflow = "auto";
  }
});

// ==========================================================================
// Toast Notification System
// ==========================================================================
function showToast(message, type = "info") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <div style="font-size:1.1rem;">${type === 'success' ? '✓' : (type === 'error' ? '⚠️' : 'ℹ️')}</div>
    <div style="font-size:0.875rem; font-weight:600;">${message}</div>
  `;

  container.appendChild(toast);
  setTimeout(() => toast.classList.add("show"), 10);

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ==========================================================================
// Seed Orders for Admin Demonstration
// ==========================================================================
function getSeedOrders() {
  return [
    {
      id: "ORD-942810",
      date: "24/11/2026 18:30",
      timestamp: Date.now() - 36000000,
      customer: {
        name: "Carlos Mendoza",
        phone: "+584141234567",
        idNumber: "V-18452930",
        city: "Valencia, Carabobo",
        delivery: "MRW",
        payment: "Pago Móvil",
        carDetails: "Toyota 4Runner TRD 2022",
        notes: "Por favor enviar embalado con protección"
      },
      items: [
        {
          id: "KATD-005",
          name: "Alfombras 5D Toyota 4Runner TRD 2012/2024",
          brand: "Toyota",
          model: "4Runner TRD",
          year: "2012/2024",
          price: 250,
          type: "Juego Cabina (3 Piezas)",
          image: "assets/katd_images/katd_02.jpg",
          qty: 1
        },
        {
          id: "KATD-006",
          name: "Alfombras 5D Toyota 4Runner TRD (Maletero)",
          brand: "Toyota",
          model: "4Runner TRD",
          year: "2012/2024",
          price: 86,
          type: "Bandeja Maletero (1 Pieza)",
          image: "assets/katd_images/katd_02.jpg",
          qty: 1
        }
      ],
      totalUSD: 336,
      totalVES: 336 * 54.20,
      status: "Confirmado"
    },
    {
      id: "ORD-851940",
      date: "23/11/2026 14:15",
      timestamp: Date.now() - 86400000,
      customer: {
        name: "María Eugenia Silva",
        phone: "+584249876543",
        idNumber: "V-22104958",
        city: "Caracas, Miranda",
        delivery: "Tealca",
        payment: "Zelle",
        carDetails: "Chery Tiggo 8 Pro 2024",
        notes: "Entregar en agencia Los Ruices"
      },
      items: [
        {
          id: "PROMAT-117",
          name: "Floorliner PROMAT Chery Chery Tiggo 8 Pro",
          brand: "Chery",
          model: "Tiggo 8 Pro",
          year: "2023+",
          price: 250,
          type: "Juego Cabina (3 Piezas)",
          image: "assets/promat_images/page_06.jpg",
          qty: 1
        }
      ],
      totalUSD: 250,
      totalVES: 250 * 54.20,
      status: "Despachado"
    },
    {
      id: "ORD-739120",
      date: "22/11/2026 10:45",
      timestamp: Date.now() - 172800000,
      customer: {
        name: "Alejandro Rivas",
        phone: "+584125554321",
        idNumber: "V-15893402",
        city: "Barquisimeto, Lara",
        delivery: "Zoom",
        payment: "Transferencia Bancaria",
        carDetails: "Ford Ranger 2023",
        notes: ""
      },
      items: [
        {
          id: "PROMAT-126",
          name: "Floorliner PROMAT Ford Ford Ranger",
          brand: "Ford",
          model: "Ranger",
          year: "2022+",
          price: 250,
          type: "Juego Cabina (3 Piezas)",
          image: "assets/promat_images/page_14.jpg",
          qty: 1
        }
      ],
      totalUSD: 250,
      totalVES: 250 * 54.20,
      status: "Pagado"
    }
  ];
}

// Event Listeners Setup
function setupEventListeners() {
  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => handleSearch(e.target.value));
  }

  const sortSelect = document.getElementById("sort-select");
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => handleSort(e.target.value));
  }

  const adminSearch = document.getElementById("admin-product-search");
  if (adminSearch) {
    adminSearch.addEventListener("input", (e) => handleAdminProductSearch(e.target.value));
  }
}
