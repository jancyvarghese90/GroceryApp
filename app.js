// FreshCart Grocery Application - Application Logic
// Implements client-side state management, UI rendering, event listeners, and storage sync.

// App State
const state = {
  products: [],
  cart: [],
  user: null,
  activeCategory: 'all',
  searchQuery: '',
  maxPrice: 20,
  minRating: 0,
  sortBy: 'default',
  theme: 'light',
  orders: [],
  activeCheckoutStep: 1,
  appliedPromo: null,
  selectedProductDetail: null,
  editingProductId: null
};

// Promo Codes Database
const PROMO_CODES = {
  "FRESH20": { type: "percentage", value: 20, description: "20% off your entire order" },
  "FREE5": { type: "flat", value: 5.00, description: "$5.00 flat discount" }
};

// Shipping Fee Configuration
const SHIPPING_FEE = 4.99;
const FREE_SHIPPING_THRESHOLD = 35.00;

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
  initApp();
});

function initApp() {
  // 1. Initialize product database in LocalStorage (from products.js)
  if (typeof initDatabase === "function") {
    initDatabase();
  }
  
  // 2. Load state from storage
  state.products = getProductsFromStorage();
  state.cart = JSON.parse(localStorage.getItem("freshcart_cart")) || [];
  state.user = JSON.parse(localStorage.getItem("freshcart_current_user")) || null;
  state.theme = localStorage.getItem("freshcart_theme") || 'light';
  state.orders = JSON.parse(localStorage.getItem("freshcart_orders")) || [];
  
  // 3. Set Theme
  document.documentElement.setAttribute("data-theme", state.theme);
  updateThemeIcon();

  // 4. Set Max Price slider range based on products
  initPriceSlider();

  // 5. Initial Renderings
  renderProducts();
  renderCart();
  updateAuthUI();
  renderCategoriesList();
  
  // 6. Setup All Event Listeners
  setupEventListeners();
  
  // Initialize Lucide icons
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}

// Initialize Price Slider Max Value
function initPriceSlider() {
  const priceSlider = document.getElementById("price-filter");
  const priceVal = document.getElementById("price-val");
  if (state.products.length > 0 && priceSlider) {
    const prices = state.products.map(p => p.price);
    const maxVal = Math.ceil(Math.max(...prices));
    priceSlider.max = maxVal;
    priceSlider.value = maxVal;
    state.maxPrice = maxVal;
    if (priceVal) priceVal.textContent = `$${maxVal.toFixed(2)}`;
  }
}

// Setup Event Listeners
function setupEventListeners() {
  // Theme Toggle
  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  // Search Filter
  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value.trim();
      renderProducts();
    });
  }

  // Price Range Slider
  const priceFilter = document.getElementById("price-filter");
  if (priceFilter) {
    priceFilter.addEventListener("input", (e) => {
      state.maxPrice = parseFloat(e.target.value);
      document.getElementById("price-val").textContent = `$${state.maxPrice.toFixed(2)}`;
      renderProducts();
    });
  }

  // Rating filter
  const ratingItems = document.querySelectorAll(".rating-filter-item");
  ratingItems.forEach(item => {
    item.addEventListener("click", () => {
      const rating = parseInt(item.getAttribute("data-rating"));
      if (state.minRating === rating) {
        state.minRating = 0; // Toggle off
        item.classList.remove("active");
      } else {
        state.minRating = rating;
        ratingItems.forEach(r => r.classList.remove("active"));
        item.classList.add("active");
      }
      renderProducts();
    });
  });

  // Sort Select
  const sortSelect = document.getElementById("sort-select");
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      renderProducts();
    });
  }

  // Mobile Filters Toggle
  const filterToggleMobile = document.getElementById("mobile-filter-toggle");
  const sidebar = document.getElementById("sidebar-filters");
  if (filterToggleMobile && sidebar) {
    filterToggleMobile.addEventListener("click", () => {
      sidebar.classList.toggle("mobile-show");
    });
  }

  // Cart Drawer Triggers
  const cartBtn = document.getElementById("cart-btn");
  const cartOverlay = document.getElementById("cart-drawer-overlay");
  const closeCartBtn = document.getElementById("close-cart-btn");
  
  if (cartBtn && cartOverlay) {
    cartBtn.addEventListener("click", () => {
      cartOverlay.classList.add("open");
    });
  }
  if (closeCartBtn && cartOverlay) {
    closeCartBtn.addEventListener("click", () => {
      cartOverlay.classList.remove("open");
    });
  }
  if (cartOverlay) {
    cartOverlay.addEventListener("click", (e) => {
      if (e.target === cartOverlay) {
        cartOverlay.classList.remove("open");
      }
    });
  }

  // Promo Code Form
  const applyPromoBtn = document.getElementById("apply-promo-btn");
  if (applyPromoBtn) {
    applyPromoBtn.addEventListener("click", applyPromoCode);
  }

  // Checkout Modal triggers
  const checkoutBtn = document.getElementById("checkout-btn");
  const checkoutOverlay = document.getElementById("checkout-modal");
  const closeCheckoutBtn = document.getElementById("close-checkout-btn");
  
  if (checkoutBtn && checkoutOverlay) {
    checkoutBtn.addEventListener("click", () => {
      if (state.cart.length === 0) {
        showToast("Your cart is empty!", "warning");
        return;
      }
      // Check if user logged in, if not open Login modal first
      if (!state.user) {
        showToast("Please log in to checkout", "warning");
        openAuthModal("login");
        return;
      }
      openCheckoutWizard();
    });
  }
  if (closeCheckoutBtn && checkoutOverlay) {
    closeCheckoutBtn.addEventListener("click", () => {
      closeModal("checkout-modal");
    });
  }

  // Checkout Wizard Navigation Actions
  const btnNextStep = document.getElementById("checkout-next-btn");
  const btnPrevStep = document.getElementById("checkout-prev-btn");
  if (btnNextStep) btnNextStep.addEventListener("click", nextCheckoutStep);
  if (btnPrevStep) btnPrevStep.addEventListener("click", prevCheckoutStep);

  // Auth Modals triggers
  const userIconBtn = document.getElementById("user-icon-btn");
  const userDropdown = document.getElementById("user-dropdown");
  const authOverlay = document.getElementById("auth-modal");
  const closeAuthBtn = document.getElementById("close-auth-btn");

  if (userIconBtn && userDropdown) {
    userIconBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      userDropdown.classList.toggle("show");
    });
    document.addEventListener("click", () => {
      userDropdown.classList.remove("show");
    });
  }

  if (closeAuthBtn) {
    closeAuthBtn.addEventListener("click", () => {
      closeModal("auth-modal");
    });
  }

  // Auth tabs toggling
  const authTabBtns = document.querySelectorAll(".auth-tab-btn");
  authTabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const tab = btn.getAttribute("data-tab");
      openAuthModal(tab);
    });
  });

  // Auth Forms Submission
  const loginForm = document.getElementById("login-form-element");
  const registerForm = document.getElementById("register-form-element");
  if (loginForm) loginForm.addEventListener("submit", handleLogin);
  if (registerForm) registerForm.addEventListener("submit", handleRegister);

  // Logout trigger
  const logoutBtn = document.getElementById("dropdown-logout");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", handleLogout);
  }

  // Admin dashboard triggers
  const dropdownAdmin = document.getElementById("dropdown-admin");
  const adminOverlay = document.getElementById("admin-modal");
  const closeAdminBtn = document.getElementById("close-admin-btn");
  
  if (dropdownAdmin) {
    dropdownAdmin.addEventListener("click", () => {
      openAdminModal();
    });
  }
  if (closeAdminBtn) {
    closeAdminBtn.addEventListener("click", () => {
      closeModal("admin-modal");
    });
  }

  // Admin tabs
  const adminTabBtns = document.querySelectorAll(".admin-tab-btn");
  adminTabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const tab = btn.getAttribute("data-tab");
      switchAdminTab(tab);
    });
  });

  // Add Product Form
  const addProductForm = document.getElementById("add-product-form");
  if (addProductForm) {
    addProductForm.addEventListener("submit", handleAddNewProduct);
  }

  // Clear Filters
  const clearFiltersBtn = document.getElementById("clear-filters-btn");
  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener("click", clearFilters);
  }

  // Product detail modal trigger bindings are handled dynamically during render
  const closeDetailBtn = document.getElementById("close-detail-btn");
  if (closeDetailBtn) {
    closeDetailBtn.addEventListener("click", () => {
      closeModal("product-detail-modal");
    });
  }
}

// Render Product Grid
function renderProducts() {
  const grid = document.getElementById("products-grid");
  const countDisplay = document.getElementById("results-count");
  if (!grid) return;

  // Filter products
  let filtered = state.products.filter(p => {
    // Category match
    const catMatch = state.activeCategory === 'all' || p.category === state.activeCategory;
    // Search query match
    const searchMatch = p.name.toLowerCase().includes(state.searchQuery.toLowerCase()) || 
                        p.description.toLowerCase().includes(state.searchQuery.toLowerCase());
    // Price match
    const priceMatch = p.price <= state.maxPrice;
    // Rating match
    const ratingMatch = p.rating >= state.minRating;

    return catMatch && searchMatch && priceMatch && ratingMatch;
  });

  // Sort products
  if (state.sortBy === 'price-low') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (state.sortBy === 'price-high') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (state.sortBy === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  } else if (state.sortBy === 'popular') {
    filtered.sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0));
  }

  // Update counter
  if (countDisplay) {
    countDisplay.textContent = `${filtered.length} product${filtered.length === 1 ? '' : 's'} found`;
  }

  // Empty state check
  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-catalog" style="grid-column: 1 / -1;">
        <div class="empty-icon"><i data-lucide="search-slash"></i></div>
        <h3>No matching groceries found</h3>
        <p>Try adjusting your filters or search keywords to find what you need.</p>
        <button class="btn btn-primary btn-sm" onclick="clearFilters()">Clear Filters</button>
      </div>
    `;
    if (typeof lucide !== "undefined") lucide.createIcons();
    return;
  }

  // Draw cards
  grid.innerHTML = filtered.map(product => {
    const isOutOfStock = product.stock <= 0;
    const isPopular = product.popular;
    
    let badgeHtml = '';
    if (isOutOfStock) {
      badgeHtml = `<span class="product-card-badge out-of-stock">Out of Stock</span>`;
    } else if (isPopular) {
      badgeHtml = `<span class="product-card-badge popular">Popular</span>`;
    }

    // Star rating display
    const starsTotal = 5;
    let starsHtml = '';
    for (let i = 1; i <= starsTotal; i++) {
      if (i <= Math.floor(product.rating)) {
        starsHtml += `<i data-lucide="star" style="fill: var(--color-warning); color: var(--color-warning); width:14px; height:14px;"></i>`;
      } else if (i - 0.5 <= product.rating) {
        starsHtml += `<i data-lucide="star-half" style="fill: var(--color-warning); color: var(--color-warning); width:14px; height:14px;"></i>`;
      } else {
        starsHtml += `<i data-lucide="star" style="color: var(--text-muted); width:14px; height:14px;"></i>`;
      }
    }

    return `
      <div class="product-card" id="card-${product.id}">
        ${badgeHtml}
        <div class="product-image-container">
          <img src="${product.image}" alt="${product.name}" class="product-image" loading="lazy">
          <div class="quick-view-overlay">
            <button class="btn btn-secondary btn-sm" onclick="openProductDetails('${product.id}')">Quick View</button>
          </div>
        </div>
        <div class="product-info">
          <span class="product-category">${product.categoryLabel}</span>
          <h3 class="product-name" title="${product.name}">${product.name}</h3>
          <div class="product-meta">
            <div class="product-rating">
              ${starsHtml}
              <span class="product-reviews">(${product.reviewsCount})</span>
            </div>
          </div>
        </div>
        <div class="product-footer">
          <div class="product-price-box">
            <span class="product-price">$${product.price.toFixed(2)}</span>
            <span class="product-unit">${product.unit}</span>
          </div>
          <button class="add-to-cart-btn" onclick="handleAddToCartClick(event, '${product.id}')" ${isOutOfStock ? 'disabled' : ''} aria-label="Add to Cart">
            <i data-lucide="shopping-cart" style="width: 18px; height: 18px;"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');

  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}

// Render dynamic category item filters in sidebar and horizontal bar
function renderCategoriesList() {
  const sidebarList = document.getElementById("sidebar-category-list");
  const quickList = document.getElementById("quick-category-list");
  
  if (!sidebarList && !quickList) return;

  const categories = [
    { id: 'all', label: 'All Categories', icon: 'layout-grid' },
    { id: 'fruits-vegetables', label: 'Fruits & Veg', icon: 'apple' },
    { id: 'dairy', label: 'Dairy & Eggs', icon: 'egg' },
    { id: 'bakery', label: 'Bakery', icon: 'croissant' },
    { id: 'meat-seafood', label: 'Meat & Fish', icon: 'beef' },
    { id: 'pantry', label: 'Pantry Staples', icon: 'container' },
    { id: 'beverages', label: 'Beverages', icon: 'cup-soda' }
  ];

  // Count items per category
  const counts = { all: state.products.length };
  state.products.forEach(p => {
    counts[p.category] = (counts[p.category] || 0) + 1;
  });

  if (sidebarList) {
    sidebarList.innerHTML = categories.map(cat => {
      const count = counts[cat.id] || 0;
      const isActive = state.activeCategory === cat.id ? 'active' : '';
      return `
        <li class="filter-list-item ${isActive}" onclick="setCategoryFilter('${cat.id}')">
          <span>${cat.label}</span>
          <span class="filter-count">${count}</span>
        </li>
      `;
    }).join('');
  }

  if (quickList) {
    quickList.innerHTML = categories.map(cat => {
      const isActive = state.activeCategory === cat.id ? 'active' : '';
      return `
        <button class="cat-item-btn ${isActive}" onclick="setCategoryFilter('${cat.id}')">
          <i data-lucide="${cat.icon}" style="width:16px; height:16px;"></i>
          <span>${cat.label}</span>
        </button>
      `;
    }).join('');
  }
  
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}

// Set Active Category Filter
function setCategoryFilter(categoryId) {
  state.activeCategory = categoryId;
  
  // Close mobile filter sidebar if open
  const sidebar = document.getElementById("sidebar-filters");
  if (sidebar) sidebar.classList.remove("mobile-show");

  renderCategoriesList();
  renderProducts();
}

// Add to Cart handler triggers animation
function handleAddToCartClick(event, productId) {
  event.stopPropagation();
  addToCart(productId, 1);

  // Cart Button Shake Micro-animation
  const cartBtn = document.getElementById("cart-btn");
  if (cartBtn) {
    cartBtn.classList.remove("cart-shake-anim");
    void cartBtn.offsetWidth; // Trigger reflow to restart animation
    cartBtn.classList.add("cart-shake-anim");
    setTimeout(() => {
      cartBtn.classList.remove("cart-shake-anim");
    }, 600);
  }
}

// Add Item to state.cart
function addToCart(productId, quantity) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  if (product.stock <= 0) {
    showToast("Product is out of stock!", "danger");
    return;
  }

  const existing = state.cart.find(item => item.id === productId);
  const currentQty = existing ? existing.qty : 0;
  
  if (currentQty + quantity > product.stock) {
    showToast(`Sorry, only ${product.stock} items left in stock.`, "warning");
    return;
  }

  if (existing) {
    existing.qty += quantity;
  } else {
    state.cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      unit: product.unit,
      qty: quantity
    });
  }

  // Save and Render
  localStorage.setItem("freshcart_cart", JSON.stringify(state.cart));
  renderCart();
  showToast(`Added ${quantity} ${product.name} to cart.`);
}

// Render Drawer Cart
function renderCart() {
  const listElement = document.getElementById("cart-items-list");
  const subtotalVal = document.getElementById("cart-subtotal");
  const shippingVal = document.getElementById("cart-shipping");
  const discountVal = document.getElementById("cart-discount");
  const discountRow = document.getElementById("cart-discount-row");
  const totalVal = document.getElementById("cart-total");
  const cartBadge = document.getElementById("cart-badge");
  const cartCountLabel = document.getElementById("cart-count-label");

  if (!listElement) return;

  // Quantity sum
  const totalItems = state.cart.reduce((sum, item) => sum + item.qty, 0);
  
  // Update badge and title label
  if (cartBadge) {
    cartBadge.textContent = totalItems;
    cartBadge.classList.add("bump");
    setTimeout(() => cartBadge.classList.remove("bump"), 300);
  }
  if (cartCountLabel) {
    cartCountLabel.textContent = `${totalItems} item${totalItems === 1 ? '' : 's'}`;
  }

  if (state.cart.length === 0) {
    listElement.innerHTML = `
      <div class="empty-cart-state">
        <div class="empty-cart-icon"><i data-lucide="shopping-bag" style="width:48px; height:48px;"></i></div>
        <h3>Your shopping cart is empty</h3>
        <p>Browse our catalog and add items to your cart to begin shopping.</p>
      </div>
    `;
    subtotalVal.textContent = "$0.00";
    shippingVal.textContent = "$0.00";
    if (discountRow) discountRow.style.display = "none";
    totalVal.textContent = "$0.00";
    
    if (typeof lucide !== "undefined") lucide.createIcons();
    return;
  }

  // Draw list
  listElement.innerHTML = state.cart.map(item => {
    return `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" class="cart-item-image">
        <div class="cart-item-details">
          <h4 class="cart-item-name">${item.name}</h4>
          <span class="cart-item-unit-price">$${item.price.toFixed(2)} / ${item.unit}</span>
          <div class="cart-item-qty-actions">
            <button class="qty-btn" onclick="changeCartQty('${item.id}', -1)" aria-label="Decrease quantity">-</button>
            <span class="qty-val">${item.qty}</span>
            <button class="qty-btn" onclick="changeCartQty('${item.id}', 1)" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <div class="cart-item-right">
          <span class="cart-item-total-price">$${(item.price * item.qty).toFixed(2)}</span>
          <button class="cart-item-remove" onclick="removeFromCart('${item.id}')" aria-label="Remove item">
            <i data-lucide="trash-2" style="width: 16px; height: 16px;"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');

  // Calculations
  const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  let discount = 0;
  if (state.appliedPromo) {
    const promo = PROMO_CODES[state.appliedPromo];
    if (promo.type === "percentage") {
      discount = subtotal * (promo.value / 100);
    } else if (promo.type === "flat") {
      discount = promo.value;
    }
    // Prevent negative subtotal
    discount = Math.min(discount, subtotal);
  }

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0.00 : SHIPPING_FEE;
  const total = subtotal - discount + shipping;

  // Print results
  if (subtotalVal) subtotalVal.textContent = `$${subtotal.toFixed(2)}`;
  if (shippingVal) {
    shippingVal.textContent = shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`;
    if (shipping === 0) {
      shippingVal.style.color = "var(--color-primary)";
      shippingVal.style.fontWeight = "700";
    } else {
      shippingVal.style.color = "inherit";
      shippingVal.style.fontWeight = "normal";
    }
  }

  if (discountRow) {
    if (discount > 0) {
      discountRow.style.display = "flex";
      discountVal.textContent = `-$${discount.toFixed(2)}`;
    } else {
      discountRow.style.display = "none";
    }
  }

  if (totalVal) totalVal.textContent = `$${total.toFixed(2)}`;

  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}

// Adjust quantity
function changeCartQty(productId, delta) {
  const item = state.cart.find(i => i.id === productId);
  if (!item) return;

  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  if (item.qty + delta <= 0) {
    removeFromCart(productId);
    return;
  }

  if (item.qty + delta > product.stock) {
    showToast(`Sorry, only ${product.stock} items in stock.`, "warning");
    return;
  }

  item.qty += delta;
  localStorage.setItem("freshcart_cart", JSON.stringify(state.cart));
  renderCart();
}

// Remove from cart
function removeFromCart(productId) {
  const item = state.cart.find(i => i.id === productId);
  if (!item) return;

  state.cart = state.cart.filter(i => i.id !== productId);
  localStorage.setItem("freshcart_cart", JSON.stringify(state.cart));
  renderCart();
  showToast(`Removed ${item.name} from cart.`, "warning");
}

// Apply Promo Code
function applyPromoCode() {
  const input = document.getElementById("promo-code-input");
  const msg = document.getElementById("promo-status-msg");
  if (!input || !msg) return;

  const code = input.value.trim().toUpperCase();
  if (code === "") {
    msg.textContent = "Please enter a code";
    msg.className = "promo-status-msg error";
    return;
  }

  if (PROMO_CODES[code]) {
    state.appliedPromo = code;
    msg.textContent = `Promo code applied: ${PROMO_CODES[code].description}`;
    msg.className = "promo-status-msg success";
    input.value = "";
    renderCart();
    showToast("Discount code applied successfully!");
  } else {
    msg.textContent = "Invalid discount code";
    msg.className = "promo-status-msg error";
  }
}

// Clear Filters
function clearFilters() {
  state.searchQuery = "";
  state.activeCategory = "all";
  state.minRating = 0;
  
  const searchInput = document.getElementById("search-input");
  if (searchInput) searchInput.value = "";

  const ratingItems = document.querySelectorAll(".rating-filter-item");
  ratingItems.forEach(r => r.classList.remove("active"));

  initPriceSlider();
  renderCategoriesList();
  renderProducts();
  showToast("All filters cleared.");
}

// Toggle Theme
function toggleTheme() {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  localStorage.setItem("freshcart_theme", state.theme);
  document.documentElement.setAttribute("data-theme", state.theme);
  updateThemeIcon();
  showToast(`Switched to ${state.theme} mode.`);
}

function updateThemeIcon() {
  const themeIcon = document.getElementById("theme-icon");
  if (themeIcon) {
    if (state.theme === 'dark') {
      themeIcon.setAttribute("data-lucide", "sun");
    } else {
      themeIcon.setAttribute("data-lucide", "moon");
    }
    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  }
}

// Open Dialog Modals helper
function openModal(modalId) {
  const overlay = document.getElementById(modalId);
  if (overlay) {
    overlay.style.display = "flex";
    // Trigger transition Reflow
    void overlay.offsetHeight;
    overlay.classList.add("show");
  }
}

// Close Dialog Modals helper
function closeModal(modalId) {
  const overlay = document.getElementById(modalId);
  if (overlay) {
    overlay.classList.remove("show");
    setTimeout(() => {
      overlay.style.display = "none";
    }, 300);
  }
}

// Open Product Detail Modal (Quick View)
function openProductDetails(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  state.selectedProductDetail = product;

  // Set values
  document.getElementById("detail-image").src = product.image;
  document.getElementById("detail-image").alt = product.name;
  document.getElementById("detail-category").textContent = product.categoryLabel;
  document.getElementById("detail-name").textContent = product.name;
  document.getElementById("detail-price").textContent = `$${product.price.toFixed(2)}`;
  document.getElementById("detail-unit").textContent = `/ ${product.unit}`;
  document.getElementById("detail-description").textContent = product.description;
  
  // Stock Tag
  const stockTag = document.getElementById("detail-stock-tag");
  if (stockTag) {
    stockTag.className = "detail-stock-status";
    if (product.stock <= 0) {
      stockTag.classList.add("out-of-stock");
      stockTag.textContent = "Out of Stock";
    } else if (product.stock <= 15) {
      stockTag.classList.add("low-stock");
      stockTag.textContent = `Low Stock (${product.stock} left)`;
    } else {
      stockTag.classList.add("in-stock");
      stockTag.textContent = "In Stock";
    }
  }

  // Quick rating stars
  const detailRatingStars = document.getElementById("detail-rating-stars");
  const detailRatingValue = document.getElementById("detail-rating-value");
  if (detailRatingStars) {
    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
      if (i <= Math.floor(product.rating)) {
        starsHtml += `<i data-lucide="star" style="fill: var(--color-warning); color: var(--color-warning); width: 16px; height: 16px;"></i>`;
      } else if (i - 0.5 <= product.rating) {
        starsHtml += `<i data-lucide="star-half" style="fill: var(--color-warning); color: var(--color-warning); width: 16px; height: 16px;"></i>`;
      } else {
        starsHtml += `<i data-lucide="star" style="color: var(--text-muted); width: 16px; height: 16px;"></i>`;
      }
    }
    detailRatingStars.innerHTML = starsHtml;
  }
  if (detailRatingValue) {
    detailRatingValue.textContent = `${product.rating} (${product.reviewsCount} reviews)`;
  }

  // Nutritional Table
  const facts = product.nutritionalInfo;
  document.getElementById("nutri-cal").textContent = facts.calories;
  document.getElementById("nutri-fat").textContent = facts.fat;
  document.getElementById("nutri-carbs").textContent = facts.carbs;
  document.getElementById("nutri-prot").textContent = facts.protein;
  document.getElementById("nutri-fib").textContent = facts.fiber;

  // Quantity reset selector
  const qtyVal = document.getElementById("detail-qty-value");
  if (qtyVal) qtyVal.textContent = "1";
  
  // Set disabled state on detail add to cart button
  const detailAddBtn = document.getElementById("detail-add-btn");
  if (detailAddBtn) {
    detailAddBtn.disabled = product.stock <= 0;
  }

  openModal("product-detail-modal");
  
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}

// Adjust detail qty selectors
function changeDetailQty(delta) {
  const qtyValElement = document.getElementById("detail-qty-value");
  if (!qtyValElement || !state.selectedProductDetail) return;

  let val = parseInt(qtyValElement.textContent);
  val += delta;

  if (val < 1) val = 1;
  if (val > state.selectedProductDetail.stock) {
    showToast(`Sorry, only ${state.selectedProductDetail.stock} items left in stock.`, "warning");
    return;
  }

  qtyValElement.textContent = val;
}

function handleDetailAddToCart() {
  if (!state.selectedProductDetail) return;
  const qtyValElement = document.getElementById("detail-qty-value");
  const qty = parseInt(qtyValElement.textContent || "1");

  addToCart(state.selectedProductDetail.id, qty);
  closeModal("product-detail-modal");
}

// User Authentication Modals
function openAuthModal(tab = "login") {
  const loginForm = document.getElementById("login-form-element");
  const registerForm = document.getElementById("register-form-element");
  const tabLogin = document.getElementById("tab-login");
  const tabRegister = document.getElementById("tab-register");

  if (tab === "login") {
    loginForm.classList.add("active");
    registerForm.classList.remove("active");
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
  } else {
    loginForm.classList.remove("active");
    registerForm.classList.add("active");
    tabLogin.classList.remove("active");
    tabRegister.classList.add("active");
  }

  openModal("auth-modal");
}

// Update authentication states on headers
function updateAuthUI() {
  const userBtn = document.getElementById("user-icon-btn");
  const dropdownAdmin = document.getElementById("dropdown-admin");
  const userNameText = document.getElementById("user-display-name");

  if (!userBtn) return;

  if (state.user) {
    // User is logged in
    userBtn.innerHTML = `<span style="font-size:0.9rem; font-weight:700;">${state.user.name.charAt(0)}</span>`;
    if (userNameText) userNameText.textContent = state.user.name;
    
    // Toggle Admin option
    if (dropdownAdmin) {
      dropdownAdmin.style.display = state.user.role === "admin" ? "flex" : "none";
    }
  } else {
    // Guest User
    userBtn.innerHTML = `<i data-lucide="user" style="width:18px; height:18px;"></i>`;
    if (userNameText) userNameText.textContent = "Guest Account";
    if (dropdownAdmin) dropdownAdmin.style.display = "none";
  }

  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}

// Handle Login Form Submit
function handleLogin(e) {
  e.preventDefault();
  const emailInput = document.getElementById("login-email");
  const passInput = document.getElementById("login-password");
  const emailError = document.getElementById("login-email-error");
  const passError = document.getElementById("login-pass-error");

  if (!emailInput || !passInput) return;

  const email = emailInput.value.trim();
  const password = passInput.value.trim();

  // Reset errors
  emailError.style.display = "none";
  passError.style.display = "none";

  const users = JSON.parse(localStorage.getItem("freshcart_users")) || [];
  const foundUser = users.find(u => u.email === email);

  if (!foundUser) {
    emailError.textContent = "Email address not found.";
    emailError.style.display = "block";
    return;
  }

  if (foundUser.password !== password) {
    passError.textContent = "Incorrect password.";
    passError.style.display = "block";
    return;
  }

  // Set user state
  state.user = {
    email: foundUser.email,
    name: foundUser.name,
    role: foundUser.role || "user",
    address: foundUser.address || "",
    city: foundUser.city || "",
    zip: foundUser.zip || "",
    phone: foundUser.phone || ""
  };

  localStorage.setItem("freshcart_current_user", JSON.stringify(state.user));
  updateAuthUI();
  closeModal("auth-modal");
  showToast(`Welcome back, ${state.user.name}!`);

  // Reset inputs
  emailInput.value = "";
  passInput.value = "";
}

// Handle Register Form Submit
function handleRegister(e) {
  e.preventDefault();
  const nameInput = document.getElementById("reg-name");
  const emailInput = document.getElementById("reg-email");
  const passInput = document.getElementById("reg-password");
  const emailError = document.getElementById("reg-email-error");

  if (!nameInput || !emailInput || !passInput) return;

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passInput.value.trim();

  if (!name || !email || !password) {
    showToast("Please fill all required registration details.", "warning");
    return;
  }

  emailError.style.display = "none";
  const users = JSON.parse(localStorage.getItem("freshcart_users")) || [];
  
  if (users.some(u => u.email === email)) {
    emailError.textContent = "Email is already registered.";
    emailError.style.display = "block";
    return;
  }

  // Create new user object
  const newUser = { email, password, name, role: "user" };
  users.push(newUser);
  localStorage.setItem("freshcart_users", JSON.stringify(users));

  // Auto Login
  state.user = { email, name, role: "user", address: "", city: "", zip: "", phone: "" };
  localStorage.setItem("freshcart_current_user", JSON.stringify(state.user));
  
  updateAuthUI();
  closeModal("auth-modal");
  showToast(`Account registered! Welcome ${state.user.name}.`);

  nameInput.value = "";
  emailInput.value = "";
  passInput.value = "";
}

// Logout
function handleLogout() {
  state.user = null;
  localStorage.removeItem("freshcart_current_user");
  updateAuthUI();
  showToast("Logged out successfully.");
}

// Open Checkout Wizard Modal
function openCheckoutWizard() {
  // Pre-fill profile shipping details if exists
  if (state.user) {
    document.getElementById("ship-name").value = state.user.name || "";
    document.getElementById("ship-address").value = state.user.address || "";
    document.getElementById("ship-city").value = state.user.city || "";
    document.getElementById("ship-zip").value = state.user.zip || "";
    document.getElementById("ship-phone").value = state.user.phone || "";
  }
  
  state.activeCheckoutStep = 1;
  updateCheckoutStepUI();
  
  // Close Cart Drawer
  const cartOverlay = document.getElementById("cart-drawer-overlay");
  if (cartOverlay) cartOverlay.classList.remove("open");
  
  openModal("checkout-modal");
}

// Update Checkout Stepper UI Steps
function updateCheckoutStepUI() {
  const steps = [1, 2, 3, 4];
  
  // Update Header Nodes classes
  steps.forEach(step => {
    const node = document.getElementById(`step-node-${step}`);
    if (!node) return;
    
    node.classList.remove("active", "completed");
    if (step === state.activeCheckoutStep) {
      node.classList.add("active");
    } else if (step < state.activeCheckoutStep) {
      node.classList.add("completed");
    }
  });

  // Set Stepper header progress bar line width
  const progressBar = document.getElementById("checkout-stepper-progress");
  if (progressBar) {
    const percentage = ((state.activeCheckoutStep - 1) / 3) * 100;
    progressBar.style.width = `${percentage}%`;
  }

  // Toggle active views
  steps.forEach(step => {
    const view = document.getElementById(`checkout-step-${step}`);
    if (view) {
      view.classList.toggle("active", step === state.activeCheckoutStep);
    }
  });

  // Handle footer buttons visibility
  const btnPrev = document.getElementById("checkout-prev-btn");
  const btnNext = document.getElementById("checkout-next-btn");
  
  if (btnPrev && btnNext) {
    if (state.activeCheckoutStep === 1) {
      btnPrev.style.visibility = "hidden";
      btnNext.style.display = "inline-flex";
      btnNext.textContent = "Continue to Payment";
    } else if (state.activeCheckoutStep === 2) {
      btnPrev.style.visibility = "visible";
      btnNext.style.display = "inline-flex";
      btnNext.textContent = "Review Order";
    } else if (state.activeCheckoutStep === 3) {
      btnPrev.style.visibility = "visible";
      btnNext.style.display = "inline-flex";
      btnNext.innerHTML = `<span>Place Order</span> <i data-lucide="shield-check" style="width:16px; height:16px;"></i>`;
    } else if (state.activeCheckoutStep === 4) {
      // Order Confirmation
      btnPrev.style.display = "none";
      btnNext.style.display = "none";
    }
  }

  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}

// Next Step in Checkout
function nextCheckoutStep() {
  if (state.activeCheckoutStep === 1) {
    // Validate Shipping Form
    const name = document.getElementById("ship-name").value.trim();
    const address = document.getElementById("ship-address").value.trim();
    const city = document.getElementById("ship-city").value.trim();
    const zip = document.getElementById("ship-zip").value.trim();
    const phone = document.getElementById("ship-phone").value.trim();

    if (!name || !address || !city || !zip || !phone) {
      showToast("Please fill in all shipping details.", "warning");
      return;
    }
    
    // Save address values to user session profile temporarily
    state.user.address = address;
    state.user.city = city;
    state.user.zip = zip;
    state.user.phone = phone;

  } else if (state.activeCheckoutStep === 2) {
    // Validate Payment Form
    const cardName = document.getElementById("pay-cardname").value.trim();
    const cardNum = document.getElementById("pay-cardnumber").value.trim();
    const expDate = document.getElementById("pay-expiry").value.trim();
    const cvc = document.getElementById("pay-cvc").value.trim();

    if (!cardName || !cardNum || !expDate || !cvc) {
      showToast("Please fill in all card details.", "warning");
      return;
    }
    
    // Populate Review Order summary details
    populateOrderReview();
  } else if (state.activeCheckoutStep === 3) {
    // Place order execution
    placeOrder();
    return;
  }

  state.activeCheckoutStep++;
  updateCheckoutStepUI();
}

// Previous Step in Checkout
function prevCheckoutStep() {
  if (state.activeCheckoutStep > 1) {
    state.activeCheckoutStep--;
    updateCheckoutStepUI();
  }
}

// Populate the Order Review Step 3 details
function populateOrderReview() {
  const reviewItems = document.getElementById("review-items");
  const reviewShipTo = document.getElementById("review-shipping-address");
  const reviewPayment = document.getElementById("review-payment-method");
  
  const subtotalVal = document.getElementById("review-subtotal");
  const shippingVal = document.getElementById("review-shipping");
  const discountVal = document.getElementById("review-discount");
  const discountRow = document.getElementById("review-discount-row");
  const totalVal = document.getElementById("review-total");

  if (!reviewItems) return;

  // List products
  reviewItems.innerHTML = state.cart.map(item => {
    return `
      <div class="review-item">
        <span>${item.name} (x${item.qty})</span>
        <span class="review-item-price">$${(item.price * item.qty).toFixed(2)}</span>
      </div>
    `;
  }).join('');

  // Shipping text
  const shipAddress = `${document.getElementById("ship-name").value}, ${document.getElementById("ship-address").value}, ${document.getElementById("ship-city").value}, ZIP ${document.getElementById("ship-zip").value}`;
  if (reviewShipTo) reviewShipTo.textContent = shipAddress;

  // Payment text
  const cardNum = document.getElementById("pay-cardnumber").value.trim();
  const maskedCard = `Visa Ending in **** ${cardNum.slice(-4)}`;
  if (reviewPayment) reviewPayment.textContent = maskedCard;

  // Pricing calculations
  const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  let discount = 0;
  if (state.appliedPromo) {
    const promo = PROMO_CODES[state.appliedPromo];
    if (promo.type === "percentage") {
      discount = subtotal * (promo.value / 100);
    } else if (promo.type === "flat") {
      discount = promo.value;
    }
    discount = Math.min(discount, subtotal);
  }
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0.00 : SHIPPING_FEE;
  const total = subtotal - discount + shipping;

  subtotalVal.textContent = `$${subtotal.toFixed(2)}`;
  shippingVal.textContent = shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`;
  if (discount > 0) {
    discountRow.style.display = "flex";
    discountVal.textContent = `-$${discount.toFixed(2)}`;
  } else {
    discountRow.style.display = "none";
  }
  totalVal.textContent = `$${total.toFixed(2)}`;
}

// Finalize and place order
function placeOrder() {
  const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  let discount = 0;
  if (state.appliedPromo) {
    const promo = PROMO_CODES[state.appliedPromo];
    if (promo.type === "percentage") {
      discount = subtotal * (promo.value / 100);
    } else if (promo.type === "flat") {
      discount = promo.value;
    }
    discount = Math.min(discount, subtotal);
  }
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0.00 : SHIPPING_FEE;
  const total = subtotal - discount + shipping;
  const orderId = `FC-${Math.floor(100000 + Math.random() * 900000)}`;
  
  const order = {
    id: orderId,
    date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
    user: state.user.email,
    userName: state.user.name,
    items: [...state.cart],
    subtotal: subtotal,
    discount: discount,
    shipping: shipping,
    total: total,
    shippingAddress: {
      name: document.getElementById("ship-name").value,
      address: document.getElementById("ship-address").value,
      city: document.getElementById("ship-city").value,
      zip: document.getElementById("ship-zip").value,
      phone: document.getElementById("ship-phone").value
    }
  };

  // 1. Deduct Stock level in catalog products state
  state.cart.forEach(cartItem => {
    const product = state.products.find(p => p.id === cartItem.id);
    if (product) {
      product.stock = Math.max(0, product.stock - cartItem.qty);
    }
  });
  saveProductsToStorage(state.products);

  // 2. Add Order details to global orders
  state.orders.push(order);
  localStorage.setItem("freshcart_orders", JSON.stringify(state.orders));

  // 3. Populate final dynamic invoice receipt
  generateReceiptInvoice(order);

  // 4. Reset Cart
  state.cart = [];
  state.appliedPromo = null;
  localStorage.removeItem("freshcart_cart");
  
  // 5. Renders
  renderCart();
  renderProducts();

  // 6. Transition Step
  state.activeCheckoutStep = 4;
  updateCheckoutStepUI();
  showToast(`Order ${orderId} placed successfully!`);
}

// Draw invoice text format
function generateReceiptInvoice(order) {
  const container = document.getElementById("receipt-invoice-content");
  if (!container) return;

  const itemLines = order.items.map(item => {
    const padName = item.name.padEnd(24, '.').slice(0, 24);
    const qtyText = `x${item.qty}`.padStart(5);
    const priceText = `$${(item.price * item.qty).toFixed(2)}`.padStart(8);
    return `${padName}${qtyText}${priceText}`;
  }).join('\n');

  const invoiceText = `
========================================
             FRESHCART MOCK
             ORDER RECEIPT
========================================
Order ID: ${order.id}
Date:     ${order.date}
Client:   ${order.userName}
Phone:    ${order.shippingAddress.phone}
----------------------------------------
Item Description        Qty    Subtotal
----------------------------------------
${itemLines}
----------------------------------------
Subtotal:              ${`$${order.subtotal.toFixed(2)}`.padStart(17)}
Discount:             ${`-$${order.discount.toFixed(2)}`.padStart(17)}
Shipping Fee:          ${order.shipping === 0 ? "        FREE" : `$${order.shipping.toFixed(2)}`.padStart(17)}
----------------------------------------
TOTAL PAID:            ${`$${order.total.toFixed(2)}`.padStart(17)}
========================================
Delivery address:
${order.shippingAddress.address}
${order.shippingAddress.city}, ZIP ${order.shippingAddress.zip}
========================================
       Thank you for your purchase!
`;
  container.textContent = invoiceText;
}

// Finish Order wizard and close
function closeCheckoutReceipt() {
  closeModal("checkout-modal");
}

// --- Admin Panel Functions ---
function openAdminModal() {
  if (!state.user || state.user.role !== "admin") {
    showToast("Unauthorized Access", "danger");
    return;
  }
  
  switchAdminTab("products");
  openModal("admin-modal");
}

function switchAdminTab(tab) {
  const productTab = document.getElementById("admin-tab-products");
  const ordersTab = document.getElementById("admin-tab-orders");
  const tabBtnProd = document.getElementById("admin-tab-btn-products");
  const tabBtnOrd = document.getElementById("admin-tab-btn-orders");

  if (!productTab || !ordersTab) return;

  if (tab === "products") {
    productTab.classList.add("active");
    ordersTab.classList.remove("active");
    tabBtnProd.classList.add("active");
    tabBtnOrd.classList.remove("active");
    renderAdminProductsTable();
  } else {
    productTab.classList.remove("active");
    ordersTab.classList.add("active");
    tabBtnProd.classList.remove("active");
    tabBtnOrd.classList.add("active");
    renderAdminOrdersTable();
  }
}

// Draw Product rows inside admin manager
function renderAdminProductsTable() {
  const tbody = document.getElementById("admin-products-tbody");
  if (!tbody) return;

  tbody.innerHTML = state.products.map(p => {
    return `
      <tr>
        <td><img src="${p.image}" alt="${p.name}" class="admin-table-img"></td>
        <td><strong>${p.name}</strong><br><small style="color:var(--text-muted)">${p.categoryLabel}</small></td>
        <td>$${p.price.toFixed(2)} / ${p.unit}</td>
        <td>
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-weight:700; color: ${p.stock <= 10 ? 'var(--color-danger)' : 'inherit'}">${p.stock}</span>
            <button class="btn btn-secondary btn-sm" style="padding:2px 6px; font-size:0.75rem;" onclick="adminRestockProduct('${p.id}')">+10</button>
          </div>
        </td>
        <td>
          <div style="display:flex; gap:8px;">
            <button class="btn btn-secondary btn-sm" onclick="adminEditProduct('${p.id}')">Edit</button>
            <button class="btn btn-danger btn-sm" onclick="adminDeleteProduct('${p.id}')">Delete</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// Restock product by +10 items
function adminRestockProduct(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  product.stock += 10;
  saveProductsToStorage(state.products);
  renderAdminProductsTable();
  renderProducts();
  showToast(`Restocked ${product.name} (+10 items)`);
}

// Delete product
function adminDeleteProduct(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  if (confirm(`Are you sure you want to remove ${product.name} from catalog?`)) {
    state.products = state.products.filter(p => p.id !== productId);
    saveProductsToStorage(state.products);
    
    // Clear product from cart if there
    state.cart = state.cart.filter(i => i.id !== productId);
    localStorage.setItem("freshcart_cart", JSON.stringify(state.cart));
    
    renderAdminProductsTable();
    renderProducts();
    renderCart();
    renderCategoriesList();
    showToast(`Deleted ${product.name} from catalog.`, "warning");
  }
}

// Edit product
function adminEditProduct(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  state.editingProductId = productId;

  // Set form fields
  document.getElementById("prod-form-title").textContent = "Edit Product Details";
  document.getElementById("prod-name").value = product.name;
  document.getElementById("prod-category").value = product.category;
  document.getElementById("prod-price").value = product.price;
  document.getElementById("prod-unit").value = product.unit;
  document.getElementById("prod-stock").value = product.stock;
  document.getElementById("prod-image").value = product.image;
  document.getElementById("prod-description").value = product.description;
  document.getElementById("prod-submit-btn").textContent = "Update Product";
  
  // Show cancel edit button
  document.getElementById("cancel-edit-btn").style.display = "inline-flex";
}

// Cancel editing flow
function cancelProductEdit() {
  state.editingProductId = null;
  document.getElementById("add-product-form").reset();
  document.getElementById("prod-form-title").textContent = "Add New Product";
  document.getElementById("prod-submit-btn").textContent = "Add Product";
  document.getElementById("cancel-edit-btn").style.display = "none";
}

// Form submit to Add/Update product
function handleAddNewProduct(e) {
  e.preventDefault();

  const name = document.getElementById("prod-name").value.trim();
  const categorySelect = document.getElementById("prod-category");
  const category = categorySelect.value;
  const categoryLabel = categorySelect.options[categorySelect.selectedIndex].text;
  const price = parseFloat(document.getElementById("prod-price").value);
  const unit = document.getElementById("prod-unit").value.trim();
  const stock = parseInt(document.getElementById("prod-stock").value);
  const imageVal = document.getElementById("prod-image").value.trim();
  const description = document.getElementById("prod-description").value.trim();

  if (!name || !category || isNaN(price) || !unit || isNaN(stock) || !description) {
    showToast("Please fill in all product form details correctly.", "warning");
    return;
  }

  // Use a fallback Unsplash food image if empty image URL
  const image = imageVal || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80";

  if (state.editingProductId) {
    // Update Mode
    const product = state.products.find(p => p.id === state.editingProductId);
    if (product) {
      product.name = name;
      product.category = category;
      product.categoryLabel = categoryLabel;
      product.price = price;
      product.unit = unit;
      product.stock = stock;
      product.image = image;
      product.description = description;

      saveProductsToStorage(state.products);
      showToast(`Updated product "${name}" successfully.`);
      cancelProductEdit();
    }
  } else {
    // Create Mode
    const newId = `prod-${Date.now()}`;
    const newProduct = {
      id: newId,
      name,
      category,
      categoryLabel,
      price,
      unit,
      stock,
      image,
      rating: 4.5,
      reviewsCount: 1,
      popular: false,
      description,
      nutritionalInfo: {
        calories: "90 kcal",
        fat: "0.5g",
        carbs: "18g",
        protein: "1g",
        fiber: "2g"
      }
    };

    state.products.push(newProduct);
    saveProductsToStorage(state.products);
    showToast(`Created new product "${name}" successfully.`);
    document.getElementById("add-product-form").reset();
  }

  // Reload lists
  renderAdminProductsTable();
  renderProducts();
  renderCategoriesList();
}

// Draw Order list in admin
function renderAdminOrdersTable() {
  const tbody = document.getElementById("admin-orders-tbody");
  const countCard = document.getElementById("admin-order-count");
  const revCard = document.getElementById("admin-order-revenue");
  const itemsCard = document.getElementById("admin-order-items");

  if (!tbody) return;

  const orders = JSON.parse(localStorage.getItem("freshcart_orders")) || [];
  
  // Update admin dashboards widgets totals
  const totalRev = orders.reduce((sum, o) => sum + o.total, 0);
  const totalItems = orders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.qty, 0), 0);

  if (countCard) countCard.textContent = orders.length;
  if (revCard) revCard.textContent = `$${totalRev.toFixed(2)}`;
  if (itemsCard) itemsCard.textContent = totalItems;

  if (orders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:32px; color:var(--text-muted);">No orders placed yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = orders.slice().reverse().map(order => {
    const itemsSummary = order.items.map(i => `${i.name} (x${i.qty})`).join(', ');
    return `
      <tr>
        <td><strong>${order.id}</strong></td>
        <td>${order.date}<br><small style="color:var(--text-muted)">${order.user}</small></td>
        <td class="order-items-summary" title="${itemsSummary}">${itemsSummary}</td>
        <td>$${order.total.toFixed(2)}</td>
        <td><button class="btn btn-secondary btn-sm" style="padding:4px 8px;" onclick="viewAdminOrderReceipt('${order.id}')">Receipt</button></td>
      </tr>
    `;
  }).join('');
}

// Display receipt of a past order
function viewAdminOrderReceipt(orderId) {
  const orders = JSON.parse(localStorage.getItem("freshcart_orders")) || [];
  const order = orders.find(o => o.id === orderId);
  if (!order) return;

  // Reuse Checkout Receipt Modal for viewing admin orders receipts
  state.activeCheckoutStep = 4;
  updateCheckoutStepUI();
  generateReceiptInvoice(order);
  
  openModal("checkout-modal");
}

// Toast alerts notifier
function showToast(msg, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type === "success" ? "" : type}`;
  
  let icon = "check-circle";
  if (type === "warning") icon = "alert-triangle";
  if (type === "danger") icon = "x-circle";

  toast.innerHTML = `
    <i data-lucide="${icon}"></i>
    <span>${msg}</span>
  `;

  container.appendChild(toast);
  
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }

  // Fade out
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
    toast.style.transition = "all 0.3s ease-out";
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}
