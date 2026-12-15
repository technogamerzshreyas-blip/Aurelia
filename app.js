/* ==========================================================================
   AURELIA JEWELS — APPLICATION LOGIC
   ==========================================================================
   Handles:
   - Shared header, mobile drawer, footer, and cart badge synchronization
   - localStorage persistence for Cart ('aurelia_cart') & Orders ('aurelia_orders')
   - Home, Shop, Product Detail, Cart, Checkout (WhatsApp), and Orders pages
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    CART: 'aurelia_cart',
    ORDERS: 'aurelia_orders'
  };

  /* --------------------------------------------------------------------------
     UTILITY HELPERS
     -------------------------------------------------------------------------- */

  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatPrice(amount) {
    const num = Number(amount) || 0;
    return `${SITE_CONFIG.currencySymbol}${num.toLocaleString(SITE_CONFIG.currencyLocale)}`;
  }

  function formatDate(isoString) {
    try {
      return new Date(isoString).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoString;
    }
  }

  // Offline / broken-image fallback: generates a crisp luxury SVG placeholder
  window.getLuxuryFallback = function (label = 'Aurelia Jewels') {
    const safeLabel = String(label).slice(0, 28).replace(/[<>&"']/g, '');
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 600 750">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FAF7F2"/>
            <stop offset="100%" stop-color="#EDE4D3"/>
          </linearGradient>
        </defs>
        <rect width="600" height="750" fill="url(#bg)"/>
        <rect x="28" y="28" width="544" height="694" fill="none" stroke="#C9A24B" stroke-width="1.5" opacity="0.65"/>
        <circle cx="300" cy="330" r="68" fill="none" stroke="#C9A24B" stroke-width="2"/>
        <polygon points="300,275 335,330 300,385 265,330" fill="none" stroke="#C9A24B" stroke-width="1.5"/>
        <text x="300" y="455" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1F1E1C" letter-spacing="4">AURELIA JEWELS</text>
        <text x="300" y="492" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#6E6961">${safeLabel}</text>
      </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  };

  window.handleImageFallback = function (img) {
    if (!img) return;
    const step = Number(img.dataset.fbStep || '0');
    const localFlat = img.dataset.altPath;
    const remoteUrl = img.dataset.fallbackUrl;

    if (step === 0 && localFlat) {
      img.dataset.fbStep = '1';
      img.src = localFlat;
      return;
    }
    if (step <= 1 && remoteUrl) {
      img.dataset.fbStep = '2';
      img.src = remoteUrl;
      return;
    }
    img.onerror = null;
    img.dataset.fbStep = '3';
    img.src = window.getLuxuryFallback(img.alt || 'Aurelia Jewels');
  };

  function repairBrokenImages() {
    document.querySelectorAll('img').forEach((img) => {
      img.addEventListener('error', () => window.handleImageFallback(img));
      if (img.complete && img.naturalWidth === 0) {
        window.handleImageFallback(img);
      }
    });
  }

  function getMaterialDotClass(material) {
    const slug = String(material || '').toLowerCase().replace(/\s+/g, '');
    if (slug === 'gold') return 'swatch-dot--gold';
    if (slug === 'silver') return 'swatch-dot--silver';
    if (slug === 'rosegold') return 'swatch-dot--rosegold';
    return 'swatch-dot--pearl';
  }

  /* --------------------------------------------------------------------------
     CART & ORDER STATE (localStorage)
     -------------------------------------------------------------------------- */

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage quota or private mode fallback: fail gracefully
    }
  }

  function getCart() {
    const data = readStorage(STORAGE_KEYS.CART, []);
    return Array.isArray(data) ? data : [];
  }

  function saveCart(cart) {
    writeStorage(STORAGE_KEYS.CART, cart);
    updateCartBadges();
  }

  function getCartCount() {
    return getCart().reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  }

  function calculateTotals(cart) {
    const subtotal = cart.reduce(
      (sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0),
      0
    );
    const shipping =
      subtotal === 0
        ? 0
        : subtotal >= SITE_CONFIG.freeShippingThreshold
          ? 0
          : SITE_CONFIG.shippingFlatRate;
    const total = subtotal + shipping;
    return { subtotal, shipping, total };
  }

  function buildVariantKey(id, material, size) {
    return `${id}__${material}__${size}`;
  }

  function addToCart(productId, material, size, qty = 1) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return false;

    const chosenMaterial = material || product.material;
    const chosenSize = size || (product.sizes && product.sizes[0]) || 'One Size';
    const quantity = Math.max(1, Number(qty) || 1);
    const key = buildVariantKey(product.id, chosenMaterial, chosenSize);

    const cart = getCart();
    const existing = cart.find((item) => item.key === key);

    if (existing) {
      existing.qty += quantity;
    } else {
      cart.push({
        key,
        id: product.id,
        name: product.name,
        category: product.category,
        material: chosenMaterial,
        size: chosenSize,
        price: product.price,
        image: product.image,
        qty: quantity
      });
    }

    saveCart(cart);
    showToast(`Added "${product.name}" (${chosenMaterial}) to your bag.`, {
      label: 'View Cart',
      href: 'cart.html'
    });
    return true;
  }

  function updateCartItemQty(key, delta) {
    const cart = getCart();
    const idx = cart.findIndex((item) => item.key === key);
    if (idx === -1) return;

    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) {
      cart.splice(idx, 1);
    }
    saveCart(cart);
  }

  function removeCartItem(key) {
    const cart = getCart().filter((item) => item.key !== key);
    saveCart(cart);
  }

  function getOrders() {
    const data = readStorage(STORAGE_KEYS.ORDERS, []);
    return Array.isArray(data) ? data : [];
  }

  function saveOrders(orders) {
    writeStorage(STORAGE_KEYS.ORDERS, orders);
  }

  function buildWhatsAppUrl(order) {
    const digitsOnlyPhone = String(SITE_CONFIG.whatsappNumber || '').replace(/\D/g, '');
    const itemLines = order.items
      .map(
        (item, index) =>
          `${index + 1}. ${item.name} (${item.material}, ${item.size}) x ${item.qty} — ${formatPrice(
            item.price * item.qty
          )}`
      )
      .join('\n');

    const shippingText = order.shipping === 0 ? 'Complimentary' : formatPrice(order.shipping);
    const notesLine = order.customer.notes ? `\nNotes: ${order.customer.notes}` : '';

    const message = [
      `*New Order — ${SITE_CONFIG.fullBrandName}*`,
      `Order ID: ${order.id}`,
      '',
      '*Items:*',
      itemLines,
      '',
      `Subtotal: ${formatPrice(order.subtotal)}`,
      `Shipping: ${shippingText}`,
      `*Total: ${formatPrice(order.total)}*`,
      '',
      '*Customer Details:*',
      `Name: ${order.customer.name}`,
      `Phone: ${order.customer.phone}`,
      `Address: ${order.customer.address}${notesLine}`
    ].join('\n');

    return `https://wa.me/${digitsOnlyPhone}?text=${encodeURIComponent(message)}`;
  }

  function createOrder(customer, cart) {
    const { subtotal, shipping, total } = calculateTotals(cart);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const order = {
      id: `AUR-${Date.now().toString().slice(-4)}${randomSuffix}`,
      createdAt: new Date().toISOString(),
      status: 'Pending',
      customer,
      items: cart.map((item) => ({ ...item })),
      subtotal,
      shipping,
      total
    };

    const orders = getOrders();
    orders.unshift(order);
    saveOrders(orders);
    saveCart([]);
    return order;
  }

  function advanceOrderStatus(orderId) {
    const flow = ['Pending', 'Confirmed', 'Delivered'];
    const orders = getOrders();
    const target = orders.find((o) => o.id === orderId);
    if (!target) return null;

    const currentIdx = flow.indexOf(target.status);
    if (currentIdx === -1) {
      target.status = 'Pending';
    } else if (currentIdx < flow.length - 1) {
      target.status = flow[currentIdx + 1];
    }
    saveOrders(orders);
    return target;
  }

  /* --------------------------------------------------------------------------
     TOAST NOTIFICATIONS
     -------------------------------------------------------------------------- */

  function ensureToastContainer() {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, action = null) {
    const container = ensureToastContainer();
    const toast = document.createElement('div');
    toast.className = 'toast';

    const textSpan = document.createElement('span');
    textSpan.textContent = message;
    toast.appendChild(textSpan);

    if (action && action.href) {
      const link = document.createElement('a');
      link.className = 'toast__action';
      link.href = action.href;
      link.textContent = action.label;
      toast.appendChild(link);
    }

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  /* --------------------------------------------------------------------------
     SHARED HEADER, MOBILE DRAWER & FOOTER
     -------------------------------------------------------------------------- */

  function renderSharedChrome() {
    const currentPage = document.body.dataset.page || '';

    const announcementEl = document.getElementById('announcementBar');
    if (announcementEl) {
      announcementEl.innerHTML = `<p>${escapeHTML(SITE_CONFIG.announcement)}</p>`;
    }

    const headerEl = document.getElementById('siteHeader');
    if (headerEl) {
      const navItems = [
        { key: 'home', label: 'Home', href: 'index.html' },
        { key: 'shop', label: 'Shop', href: 'shop.html' },
        { key: 'orders', label: 'Orders', href: 'orders.html' }
      ];

      headerEl.innerHTML = `
        <div class="container header-inner">
          <button type="button" class="hamburger-btn" id="openDrawerBtn" aria-label="Open menu" aria-expanded="false">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>

          <a href="index.html" class="brand-logo" aria-label="${escapeHTML(SITE_CONFIG.fullBrandName)} Home">
            <span class="brand-logo__title">${escapeHTML(SITE_CONFIG.brandName)}</span>
            <span class="brand-logo__sub">${escapeHTML(SITE_CONFIG.brandSub)}</span>
          </a>

          <nav class="desktop-nav" aria-label="Primary navigation">
            ${navItems
              .map(
                (item) =>
                  `<a href="${item.href}" class="nav-link ${
                    currentPage === item.key ? 'is-active' : ''
                  }">${item.label}</a>`
              )
              .join('')}
          </nav>

          <div class="header-actions">
            <a href="cart.html" class="cart-link" aria-label="Shopping bag">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
              <span class="cart-link__label">Bag</span>
              <span class="cart-badge" data-cart-badge>0</span>
            </a>
          </div>
        </div>
      `;
    }

    const drawerRoot = document.getElementById('mobileDrawerRoot');
    if (drawerRoot) {
      drawerRoot.innerHTML = `
        <div class="mobile-drawer-backdrop" id="drawerBackdrop"></div>
        <aside class="mobile-drawer" id="mobileDrawer" aria-label="Mobile menu">
          <div class="mobile-drawer__head">
            <span class="brand-logo">
              <span class="brand-logo__title">${escapeHTML(SITE_CONFIG.brandName)}</span>
              <span class="brand-logo__sub">${escapeHTML(SITE_CONFIG.brandSub)}</span>
            </span>
            <button type="button" class="mobile-drawer__close" id="closeDrawerBtn" aria-label="Close menu">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          <nav class="mobile-drawer__links" aria-label="Mobile navigation">
            <a href="index.html" class="mobile-drawer__link ${currentPage === 'home' ? 'is-active' : ''}">Home <span>&rarr;</span></a>
            <a href="shop.html" class="mobile-drawer__link ${currentPage === 'shop' ? 'is-active' : ''}">Shop All <span>&rarr;</span></a>
            <a href="cart.html" class="mobile-drawer__link ${currentPage === 'cart' ? 'is-active' : ''}">Shopping Bag <span>&rarr;</span></a>
            <a href="orders.html" class="mobile-drawer__link ${currentPage === 'orders' ? 'is-active' : ''}">My Orders <span>&rarr;</span></a>
          </nav>
          <div class="mobile-drawer__cats">
            <p class="mobile-drawer__cat-title">Collections</p>
            ${CATEGORIES.map(
              (cat) =>
                `<a href="shop.html?category=${encodeURIComponent(
                  cat.name
                )}" class="mobile-drawer__cat-link">${escapeHTML(cat.name)}</a>`
            ).join('')}
          </div>
        </aside>
      `;

      const openBtn = document.getElementById('openDrawerBtn');
      const closeBtn = document.getElementById('closeDrawerBtn');
      const drawer = document.getElementById('mobileDrawer');
      const backdrop = document.getElementById('drawerBackdrop');

      const setDrawerState = (open) => {
        drawer.classList.toggle('is-open', open);
        backdrop.classList.toggle('is-open', open);
        document.body.style.overflow = open ? 'hidden' : '';
        if (openBtn) openBtn.setAttribute('aria-expanded', String(open));
      };

      if (openBtn) openBtn.addEventListener('click', () => setDrawerState(true));
      if (closeBtn) closeBtn.addEventListener('click', () => setDrawerState(false));
      if (backdrop) backdrop.addEventListener('click', () => setDrawerState(false));
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') setDrawerState(false);
      });
    }

    const footerEl = document.getElementById('siteFooter');
    if (footerEl) {
      footerEl.innerHTML = `
        <div class="container">
          <div class="footer-grid">
            <div class="footer-brand">
              <div class="brand-logo">
                <span class="brand-logo__title">${escapeHTML(SITE_CONFIG.brandName)}</span>
                <span class="brand-logo__sub">${escapeHTML(SITE_CONFIG.brandSub)}</span>
              </div>
              <p>Thoughtfully crafted demi-fine jewelry, heirloom watches, and sculpted leather accessories designed for radiant everyday wear.</p>
              <div class="social-links" aria-label="Social media">
                <a href="${escapeHTML(SITE_CONFIG.social.instagram)}" target="_blank" rel="noopener" class="social-link" aria-label="Instagram">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                  </svg>
                </a>
                <a href="${escapeHTML(SITE_CONFIG.social.pinterest)}" target="_blank" rel="noopener" class="social-link" aria-label="Pinterest">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M8 20l4-9"></path>
                    <path d="M10.7 14c.4 1.1 1.4 1.8 2.6 1.8 2.2 0 3.7-2.1 3.7-4.7 0-2.8-2.1-4.8-5-4.8-3.3 0-5.4 2.2-5.4 5 0 1.2.4 2.2 1.2 2.8"></path>
                  </svg>
                </a>
                <a href="${escapeHTML(SITE_CONFIG.social.facebook)}" target="_blank" rel="noopener" class="social-link" aria-label="Facebook">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                  </svg>
                </a>
              </div>
            </div>

            <div class="footer-col">
              <h4>Boutique</h4>
              <ul class="footer-links">
                <li><a href="shop.html">All Jewelry &amp; Accessories</a></li>
                <li><a href="shop.html?category=Rings">Rings</a></li>
                <li><a href="shop.html?category=Necklaces">Necklaces</a></li>
                <li><a href="shop.html?category=Watches">Watches</a></li>
                <li><a href="shop.html?category=Bags%20%26%20Accessories">Bags &amp; Accessories</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h4>Client Care</h4>
              <ul class="footer-links">
                <li><a href="cart.html">Shopping Bag</a></li>
                <li><a href="orders.html">Track &amp; Manage Orders</a></li>
                <li><a href="mailto:${escapeHTML(SITE_CONFIG.email)}">${escapeHTML(SITE_CONFIG.email)}</a></li>
                <li><span>${escapeHTML(SITE_CONFIG.phoneDisplay)}</span></li>
                <li><span>${escapeHTML(SITE_CONFIG.city)}</span></li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom">
            <span>&copy; ${new Date().getFullYear()} ${escapeHTML(SITE_CONFIG.fullBrandName)}. All rights reserved.</span>
            <span>Handcrafted Elegance &bull; Direct WhatsApp Concierge</span>
          </div>
        </div>
      `;
    }

    // Sticky header elevation on scroll
    window.addEventListener(
      'scroll',
      () => {
        if (!headerEl) return;
        headerEl.classList.toggle('is-scrolled', window.scrollY > 12);
      },
      { passive: true }
    );

    updateCartBadges();
  }

  function updateCartBadges() {
    const count = getCartCount();
    document.querySelectorAll('[data-cart-badge]').forEach((badge) => {
      badge.textContent = count;
      badge.classList.toggle('is-empty', count === 0);
    });
  }

  /* --------------------------------------------------------------------------
     SHARED PRODUCT CARD RENDERER
     -------------------------------------------------------------------------- */

  function renderProductCardHTML(product) {
    const badgeHTML = product.isNew
      ? '<span class="product-card__badge product-card__badge--gold">New</span>'
      : product.isBestSeller
        ? '<span class="product-card__badge">Best Seller</span>'
        : '';

    const detailHref = `product.html?id=${encodeURIComponent(product.id)}`;

    return `
      <article class="product-card">
        <a href="${detailHref}" class="product-card__media">
          <img
            src="${escapeHTML(product.image)}"
            alt="${escapeHTML(product.name)}"
            loading="lazy"
            onerror="this.onerror=null;this.src=window.getLuxuryFallback(this.alt)"
          />
          ${badgeHTML}
        </a>
        <div class="product-card__body">
          <span class="product-card__meta">${escapeHTML(product.category)} &bull; ${escapeHTML(
      product.material
    )}</span>
          <h3 class="product-card__title">
            <a href="${detailHref}">${escapeHTML(product.name)}</a>
          </h3>
          <div class="product-card__footer">
            <span class="product-card__price">${formatPrice(product.price)}</span>
            <button
              type="button"
              class="product-card__quick-add"
              data-quick-add="${escapeHTML(product.id)}"
              aria-label="Add ${escapeHTML(product.name)} to cart"
            >
              + Add
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function bindQuickAddButtons(root = document) {
    root.querySelectorAll('[data-quick-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-quick-add');
        const product = PRODUCTS.find((p) => p.id === id);
        if (!product) return;
        const defaultSize = (product.sizes && product.sizes[0]) || 'One Size';
        addToCart(product.id, product.material, defaultSize, 1);
      });
    });
  }

  /* --------------------------------------------------------------------------
     PAGE 1: HOME (index.html)
     -------------------------------------------------------------------------- */

  function initHomePage() {
    const collectionsEl = document.getElementById('featuredCollections');
    if (collectionsEl) {
      collectionsEl.innerHTML = CATEGORIES.map((cat) => {
        const count = PRODUCTS.filter((p) => p.category === cat.name).length;
        return `
          <a href="shop.html?category=${encodeURIComponent(cat.name)}" class="collection-card">
            <img
              src="${escapeHTML(cat.image)}"
              alt="${escapeHTML(cat.name)} collection"
              loading="lazy"
              onerror="this.onerror=null;this.src=window.getLuxuryFallback(this.alt)"
            />
            <div class="collection-card__overlay">
              <span class="collection-card__count">${count} Pieces</span>
              <h3 class="collection-card__title">${escapeHTML(cat.name)}</h3>
            </div>
          </a>
        `;
      }).join('');
    }

    const newArrivalsEl = document.getElementById('newArrivalsGrid');
    if (newArrivalsEl) {
      const items = PRODUCTS.filter((p) => p.isNew).slice(0, 4);
      newArrivalsEl.innerHTML = items.map(renderProductCardHTML).join('');
      bindQuickAddButtons(newArrivalsEl);
    }

    const bestSellersEl = document.getElementById('bestSellersGrid');
    if (bestSellersEl) {
      const items = PRODUCTS.filter((p) => p.isBestSeller).slice(0, 4);
      bestSellersEl.innerHTML = items.map(renderProductCardHTML).join('');
      bindQuickAddButtons(bestSellersEl);
    }

    const newsletterForm = document.getElementById('newsletterForm');
    const newsletterMsg = document.getElementById('newsletterMsg');
    if (newsletterForm && newsletterMsg) {
      newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const emailInput = newsletterForm.querySelector('input[type="email"]');
        const email = emailInput ? emailInput.value.trim() : '';
        if (!email) return;
        newsletterMsg.textContent = `Thank you for joining the Aurelia Circle, ${email}. Your 10% welcome privilege awaits.`;
        newsletterForm.reset();
      });
    }
  }

  /* --------------------------------------------------------------------------
     PAGE 2: SHOP (shop.html)
     -------------------------------------------------------------------------- */

  function initShopPage() {
    const pillsEl = document.getElementById('categoryPills');
    const searchInput = document.getElementById('shopSearch');
    const materialSelect = document.getElementById('materialFilter');
    const sortSelect = document.getElementById('priceSort');
    const gridEl = document.getElementById('shopProductsGrid');
    const countEl = document.getElementById('shopResultsCount');
    const resetBtn = document.getElementById('resetFiltersBtn');

    if (!gridEl) return;

    const params = new URLSearchParams(window.location.search);
    const state = {
      category: params.get('category') || 'All',
      material: params.get('material') || 'All',
      search: params.get('q') || '',
      sort: params.get('sort') || 'featured'
    };

    // Populate category pills
    const allCategories = ['All', ...CATEGORIES.map((c) => c.name)];
    if (!allCategories.includes(state.category)) state.category = 'All';

    function renderPills() {
      pillsEl.innerHTML = allCategories
        .map(
          (cat) => `
          <button
            type="button"
            class="filter-pill ${state.category === cat ? 'is-active' : ''}"
            data-cat="${escapeHTML(cat)}"
          >
            ${escapeHTML(cat)}
          </button>
        `
        )
        .join('');

      pillsEl.querySelectorAll('[data-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.category = btn.getAttribute('data-cat');
          renderPills();
          applyFilters();
        });
      });
    }

    // Populate material select options
    if (materialSelect) {
      materialSelect.innerHTML = [
        '<option value="All">All Materials</option>',
        ...MATERIALS.map(
          (mat) => `<option value="${escapeHTML(mat)}">${escapeHTML(mat)}</option>`
        )
      ].join('');
      materialSelect.value = MATERIALS.includes(state.material) ? state.material : 'All';
      materialSelect.addEventListener('change', () => {
        state.material = materialSelect.value;
        applyFilters();
      });
    }

    if (searchInput) {
      searchInput.value = state.search;
      searchInput.addEventListener('input', () => {
        state.search = searchInput.value.trim();
        applyFilters();
      });
    }

    if (sortSelect) {
      sortSelect.value = state.sort;
      sortSelect.addEventListener('change', () => {
        state.sort = sortSelect.value;
        applyFilters();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.category = 'All';
        state.material = 'All';
        state.search = '';
        state.sort = 'featured';
        if (searchInput) searchInput.value = '';
        if (materialSelect) materialSelect.value = 'All';
        if (sortSelect) sortSelect.value = 'featured';
        renderPills();
        applyFilters();
      });
    }

    function applyFilters() {
      const q = state.search.toLowerCase();
      let filtered = PRODUCTS.filter((product) => {
        const matchCat = state.category === 'All' || product.category === state.category;
        const matchMat =
          state.material === 'All' ||
          product.material === state.material ||
          (Array.isArray(product.materials) && product.materials.includes(state.material));
        const matchSearch =
          !q ||
          product.name.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q) ||
          product.material.toLowerCase().includes(q) ||
          product.description.toLowerCase().includes(q);
        return matchCat && matchMat && matchSearch;
      });

      if (state.sort === 'price-asc') {
        filtered = [...filtered].sort((a, b) => a.price - b.price);
      } else if (state.sort === 'price-desc') {
        filtered = [...filtered].sort((a, b) => b.price - a.price);
      }

      if (countEl) {
        countEl.textContent = `Showing ${filtered.length} ${
          filtered.length === 1 ? 'piece' : 'pieces'
        }`;
      }

      if (filtered.length === 0) {
        gridEl.innerHTML = `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <h3>No pieces match your selection</h3>
            <p>Try clearing a filter or searching by category, metal finish, or style.</p>
            <button type="button" class="btn btn--outline btn--sm" id="inlineResetBtn">Reset Filters</button>
          </div>
        `;
        const inlineBtn = document.getElementById('inlineResetBtn');
        if (inlineBtn && resetBtn) {
          inlineBtn.addEventListener('click', () => resetBtn.click());
        }
        return;
      }

      gridEl.innerHTML = filtered.map(renderProductCardHTML).join('');
      bindQuickAddButtons(gridEl);
    }

    renderPills();
    applyFilters();
  }

  /* --------------------------------------------------------------------------
     PAGE 3: PRODUCT DETAIL (product.html)
     -------------------------------------------------------------------------- */

  function initProductPage() {
    const container = document.getElementById('productDetailContainer');
    const relatedGrid = document.getElementById('relatedProductsGrid');
    const breadcrumbName = document.getElementById('breadcrumbProduct');
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const idParam = params.get('id');
    const product = idParam ? PRODUCTS.find((p) => p.id === idParam) : PRODUCTS[0];

    if (!product) {
      container.innerHTML = `
        <div class="empty-state">
          <h2>Piece Not Found</h2>
          <p>The piece you are looking for may have moved or sold out.</p>
          <a href="shop.html" class="btn btn--primary">Browse Collection</a>
        </div>
      `;
      return;
    }

    document.title = `${product.name} | ${SITE_CONFIG.fullBrandName}`;
    if (breadcrumbName) breadcrumbName.textContent = product.name;

    const galleryImages =
      Array.isArray(product.images) && product.images.length > 0
        ? product.images
        : [product.image];
    const materialOptions =
      Array.isArray(product.materials) && product.materials.length > 0
        ? product.materials
        : [product.material];
    const sizeOptions =
      Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes : ['One Size'];

    let selectedMaterial = product.material;
    let selectedSize = sizeOptions[0];
    let quantity = 1;

    container.innerHTML = `
      <div class="product-detail">
        <div class="gallery">
          <div class="gallery__main">
            <img
              id="mainGalleryImage"
              src="${escapeHTML(galleryImages[0])}"
              alt="${escapeHTML(product.name)}"
              onerror="this.onerror=null;this.src=window.getLuxuryFallback(this.alt)"
            />
          </div>
          <div class="gallery__thumbs" id="galleryThumbs">
            ${galleryImages
              .map(
                (src, idx) => `
              <button
                type="button"
                class="gallery__thumb ${idx === 0 ? 'is-active' : ''}"
                data-thumb-src="${escapeHTML(src)}"
                aria-label="View angle ${idx + 1}"
              >
                <img
                  src="${escapeHTML(src)}"
                  alt="${escapeHTML(product.name)} thumbnail ${idx + 1}"
                  onerror="this.onerror=null;this.src=window.getLuxuryFallback(this.alt)"
                />
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="product-info">
          <div>
            <span class="eyebrow">${escapeHTML(product.category)}</span>
            <h1 class="product-info__title">${escapeHTML(product.name)}</h1>
          </div>

          <div>
            <p class="product-info__price">${formatPrice(product.price)}</p>
            <p class="product-info__tax">Inclusive of all taxes &bull; Free shipping over ${formatPrice(
              SITE_CONFIG.freeShippingThreshold
            )}</p>
          </div>

          <p class="product-info__desc">${escapeHTML(product.description)}</p>

          <div class="option-group">
            <div class="option-group__label">Material <span id="selectedMaterialLabel">${escapeHTML(
              selectedMaterial
            )}</span></div>
            <div class="option-chips" id="materialOptions">
              ${materialOptions
                .map(
                  (mat) => `
                <button
                  type="button"
                  class="option-chip ${mat === selectedMaterial ? 'is-selected' : ''}"
                  data-material="${escapeHTML(mat)}"
                >
                  <span class="swatch-dot ${getMaterialDotClass(mat)}"></span>
                  ${escapeHTML(mat)}
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="option-group">
            <div class="option-group__label">Size <span id="selectedSizeLabel">${escapeHTML(
              selectedSize
            )}</span></div>
            <div class="option-chips" id="sizeOptions">
              ${sizeOptions
                .map(
                  (sz) => `
                <button
                  type="button"
                  class="option-chip ${sz === selectedSize ? 'is-selected' : ''}"
                  data-size="${escapeHTML(sz)}"
                >
                  ${escapeHTML(sz)}
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="purchase-row">
            <div class="qty-stepper" aria-label="Quantity selector">
              <button type="button" id="qtyDec" aria-label="Decrease quantity">&minus;</button>
              <span id="qtyValue">1</span>
              <button type="button" id="qtyInc" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" id="addToCartBtn" class="btn btn--primary" style="flex: 1;">
              Add to Cart
            </button>
          </div>

          <ul class="product-assurances">
            <li>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
              Hypoallergenic &amp; tarnish-resistant signature finish
            </li>
            <li>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="3" y="8" width="18" height="13" rx="2"></rect>
                <path d="M12 8v13"></path>
                <path d="M3 12h18"></path>
              </svg>
              Arrives in an Aurelia ivory keepsake box
            </li>
            <li>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
              </svg>
              Seamless WhatsApp checkout &amp; concierge support
            </li>
          </ul>
        </div>
      </div>
    `;

    // Gallery thumbnail switching
    const mainImg = document.getElementById('mainGalleryImage');
    const thumbBtns = container.querySelectorAll('[data-thumb-src]');
    thumbBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        mainImg.src = btn.getAttribute('data-thumb-src');
        thumbBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
      });
    });

    // Material selection
    const materialBtns = container.querySelectorAll('[data-material]');
    const materialLabel = document.getElementById('selectedMaterialLabel');
    materialBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedMaterial = btn.getAttribute('data-material');
        if (materialLabel) materialLabel.textContent = selectedMaterial;
        materialBtns.forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
      });
    });

    // Size selection
    const sizeBtns = container.querySelectorAll('[data-size]');
    const sizeLabel = document.getElementById('selectedSizeLabel');
    sizeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedSize = btn.getAttribute('data-size');
        if (sizeLabel) sizeLabel.textContent = selectedSize;
        sizeBtns.forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
      });
    });

    // Quantity stepper
    const qtyValueEl = document.getElementById('qtyValue');
    document.getElementById('qtyDec').addEventListener('click', () => {
      quantity = Math.max(1, quantity - 1);
      qtyValueEl.textContent = quantity;
    });
    document.getElementById('qtyInc').addEventListener('click', () => {
      quantity += 1;
      qtyValueEl.textContent = quantity;
    });

    // Add to Cart
    document.getElementById('addToCartBtn').addEventListener('click', () => {
      addToCart(product.id, selectedMaterial, selectedSize, quantity);
    });

    // Related Products
    if (relatedGrid) {
      const sameCategory = PRODUCTS.filter(
        (p) => p.category === product.category && p.id !== product.id
      );
      const others = PRODUCTS.filter(
        (p) => p.category !== product.category && p.id !== product.id
      );
      const related = [...sameCategory, ...others].slice(0, 4);
      relatedGrid.innerHTML = related.map(renderProductCardHTML).join('');
      bindQuickAddButtons(relatedGrid);
    }
  }

  /* --------------------------------------------------------------------------
     PAGE 4: CART (cart.html)
     -------------------------------------------------------------------------- */

  function initCartPage() {
    const root = document.getElementById('cartRoot');
    if (!root) return;

    function render() {
      const cart = getCart();
      if (cart.length === 0) {
        root.innerHTML = `
          <div class="empty-state">
            <h2>Your Shopping Bag is Empty</h2>
            <p>Explore our curated rings, pearl necklaces, timepieces, and sculptural accessories.</p>
            <a href="shop.html" class="btn btn--primary">Explore the Collection</a>
          </div>
        `;
        return;
      }

      const { subtotal, shipping, total } = calculateTotals(cart);
      const remainingForFree = Math.max(0, SITE_CONFIG.freeShippingThreshold - subtotal);
      const progressPct = Math.min(
        100,
        Math.round((subtotal / SITE_CONFIG.freeShippingThreshold) * 100)
      );

      const meterText =
        remainingForFree === 0
          ? 'You have unlocked <strong>complimentary insured shipping</strong>!'
          : `Add <strong>${formatPrice(
              remainingForFree
            )}</strong> more to unlock complimentary shipping.`;

      root.innerHTML = `
        <div class="shipping-meter">
          <p class="shipping-meter__text">${meterText}</p>
          <div class="shipping-meter__track">
            <div class="shipping-meter__fill" style="width: ${progressPct}%"></div>
          </div>
        </div>

        <div class="split-layout">
          <div class="panel-card">
            <div class="cart-list">
              ${cart
                .map(
                  (item) => `
                <div class="cart-item">
                  <a href="product.html?id=${encodeURIComponent(item.id)}" class="cart-item__img">
                    <img
                      src="${escapeHTML(item.image)}"
                      alt="${escapeHTML(item.name)}"
                      onerror="this.onerror=null;this.src=window.getLuxuryFallback(this.alt)"
                    />
                  </a>
                  <div class="cart-item__info">
                    <div class="cart-item__top">
                      <div>
                        <a href="product.html?id=${encodeURIComponent(
                          item.id
                        )}" class="cart-item__title">${escapeHTML(item.name)}</a>
                        <p class="cart-item__variants">${escapeHTML(item.material)} &bull; Size: ${escapeHTML(
                    item.size
                  )}</p>
                      </div>
                      <strong>${formatPrice(item.price * item.qty)}</strong>
                    </div>

                    <div class="cart-item__bottom">
                      <div class="qty-stepper" aria-label="Item quantity">
                        <button type="button" data-qty-dec="${escapeHTML(
                          item.key
                        )}" aria-label="Decrease quantity">&minus;</button>
                        <span>${item.qty}</span>
                        <button type="button" data-qty-inc="${escapeHTML(
                          item.key
                        )}" aria-label="Increase quantity">+</button>
                      </div>
                      <button type="button" class="cart-item__remove" data-remove="${escapeHTML(
                        item.key
                      )}">Remove</button>
                    </div>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <aside class="panel-card summary-box summary-sticky">
            <h2>Order Summary</h2>
            <div class="summary-rows">
              <div class="summary-row">
                <span>Subtotal (${getCartCount()} items)</span>
                <span>${formatPrice(subtotal)}</span>
              </div>
              <div class="summary-row">
                <span>Shipping</span>
                <span>${shipping === 0 ? 'Complimentary' : formatPrice(shipping)}</span>
              </div>
              <div class="summary-row summary-row--total">
                <span>Total</span>
                <span>${formatPrice(total)}</span>
              </div>
            </div>
            <a href="checkout.html" class="btn btn--gold btn--full">Proceed to Checkout</a>
            <a href="shop.html" class="btn btn--outline btn--full" style="margin-top: 0.65rem;">Continue Shopping</a>
          </aside>
        </div>
      `;

      root.querySelectorAll('[data-qty-dec]').forEach((btn) => {
        btn.addEventListener('click', () => {
          updateCartItemQty(btn.getAttribute('data-qty-dec'), -1);
          render();
        });
      });

      root.querySelectorAll('[data-qty-inc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          updateCartItemQty(btn.getAttribute('data-qty-inc'), 1);
          render();
        });
      });

      root.querySelectorAll('[data-remove]').forEach((btn) => {
        btn.addEventListener('click', () => {
          removeCartItem(btn.getAttribute('data-remove'));
          render();
        });
      });
    }

    render();
  }

  /* --------------------------------------------------------------------------
     PAGE 5: CHECKOUT (checkout.html)
     -------------------------------------------------------------------------- */

  function initCheckoutPage() {
    const root = document.getElementById('checkoutRoot');
    if (!root) return;

    const cart = getCart();
    if (cart.length === 0) {
      root.innerHTML = `
        <div class="empty-state">
          <h2>Your Bag is Empty</h2>
          <p>Add your favorite jewelry or accessories to your bag before checking out.</p>
          <a href="shop.html" class="btn btn--primary">Browse Collection</a>
        </div>
      `;
      return;
    }

    const { subtotal, shipping, total } = calculateTotals(cart);

    root.innerHTML = `
      <div class="split-layout">
        <section class="panel-card">
          <h2 class="serif" style="font-size: 1.45rem; margin-bottom: 1rem;">Delivery &amp; Concierge Details</h2>
          <form id="checkoutForm" class="form-grid" novalidate>
            <div class="form-group">
              <label for="custName">Full Name *</label>
              <input id="custName" name="name" type="text" class="form-control" placeholder="e.g. Ananya Sharma" required />
              <span class="form-error" id="errName"></span>
            </div>

            <div class="form-group">
              <label for="custPhone">Phone / WhatsApp Number *</label>
              <input id="custPhone" name="phone" type="tel" class="form-control" placeholder="e.g. +91 98765 43210" required />
              <span class="form-error" id="errPhone"></span>
            </div>

            <div class="form-group">
              <label for="custAddress">Full Delivery Address *</label>
              <textarea id="custAddress" name="address" rows="3" class="form-control" placeholder="House / Flat No., Street, Landmark, City, PIN Code" required></textarea>
              <span class="form-error" id="errAddress"></span>
            </div>

            <div class="form-group">
              <label for="custNotes">Order Notes (Optional)</label>
              <textarea id="custNotes" name="notes" rows="2" class="form-control" placeholder="Gift wrap request, ring sizing note, or preferred delivery time"></textarea>
            </div>

            <button type="submit" class="btn btn--gold btn--full" style="margin-top: 0.35rem;">
              Complete Order via WhatsApp (${formatPrice(total)})
            </button>
          </form>
        </section>

        <aside class="panel-card summary-box summary-sticky">
          <h2>Your Selection</h2>
          <div class="checkout-mini-items">
            ${cart
              .map(
                (item) => `
              <div class="checkout-mini-item">
                <img
                  src="${escapeHTML(item.image)}"
                  alt="${escapeHTML(item.name)}"
                  onerror="this.onerror=null;this.src=window.getLuxuryFallback(this.alt)"
                />
                <div class="checkout-mini-item__details">
                  <div class="checkout-mini-item__name">${escapeHTML(item.name)}</div>
                  <div class="checkout-mini-item__sub">${escapeHTML(item.material)} &bull; ${escapeHTML(
                  item.size
                )} &times; ${item.qty}</div>
                </div>
                <strong>${formatPrice(item.price * item.qty)}</strong>
              </div>
            `
              )
              .join('')}
          </div>

          <div class="summary-rows">
            <div class="summary-row">
              <span>Subtotal</span>
              <span>${formatPrice(subtotal)}</span>
            </div>
            <div class="summary-row">
              <span>Shipping</span>
              <span>${shipping === 0 ? 'Complimentary' : formatPrice(shipping)}</span>
            </div>
            <div class="summary-row summary-row--total">
              <span>Total</span>
              <span>${formatPrice(total)}</span>
            </div>
          </div>
        </aside>
      </div>
    `;

    const form = document.getElementById('checkoutForm');
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('custName').value.trim();
      const phone = document.getElementById('custPhone').value.trim();
      const address = document.getElementById('custAddress').value.trim();
      const notes = document.getElementById('custNotes').value.trim();

      const errName = document.getElementById('errName');
      const errPhone = document.getElementById('errPhone');
      const errAddress = document.getElementById('errAddress');

      errName.textContent = '';
      errPhone.textContent = '';
      errAddress.textContent = '';

      let valid = true;
      if (name.length < 2) {
        errName.textContent = 'Please enter your full name.';
        valid = false;
      }
      if (phone.replace(/\D/g, '').length < 7) {
        errPhone.textContent = 'Please enter a valid phone number.';
        valid = false;
      }
      if (address.length < 8) {
        errAddress.textContent = 'Please enter your complete delivery address.';
        valid = false;
      }

      if (!valid) return;

      const order = createOrder({ name, phone, address, notes }, getCart());
      const whatsappUrl = buildWhatsAppUrl(order);

      // Open WhatsApp in a new tab while keeping the confirmation screen visible
      window.open(whatsappUrl, '_blank', 'noopener');

      root.innerHTML = `
        <div class="panel-card confirmation-card">
          <div class="confirmation-card__icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <span class="eyebrow">Order Saved</span>
          <h2 class="serif" style="font-size: 1.85rem; margin-bottom: 0.6rem;">Thank You, ${escapeHTML(
            order.customer.name
          )}</h2>
          <p style="color: var(--color-muted); max-width: 460px; margin: 0 auto 1rem;">
            Your order <strong>${escapeHTML(order.id)}</strong> for <strong>${formatPrice(
        order.total
      )}</strong> has been recorded. Send the pre-filled WhatsApp message if it did not open automatically.
          </p>
          <div class="confirmation-card__actions">
            <a href="${escapeHTML(
              whatsappUrl
            )}" target="_blank" rel="noopener" class="btn btn--gold">
              Open WhatsApp Message
            </a>
            <a href="orders.html" class="btn btn--primary">View My Orders</a>
            <a href="shop.html" class="btn btn--outline">Continue Shopping</a>
          </div>
        </div>
      `;
    });
  }

  /* --------------------------------------------------------------------------
     PAGE 6: ORDERS (orders.html)
     -------------------------------------------------------------------------- */

  function initOrdersPage() {
    const root = document.getElementById('ordersRoot');
    if (!root) return;

    function getStatusBadgeClass(status) {
      if (status === 'Confirmed') return 'status-badge--confirmed';
      if (status === 'Delivered') return 'status-badge--delivered';
      return 'status-badge--pending';
    }

    function getNextButtonLabel(status) {
      if (status === 'Pending') return 'Mark Confirmed';
      if (status === 'Confirmed') return 'Mark Delivered';
      return 'Delivered ✓';
    }

    function render() {
      const orders = getOrders();
      if (orders.length === 0) {
        root.innerHTML = `
          <div class="empty-state">
            <h2>No Saved Orders Yet</h2>
            <p>Once you place an order through checkout, it will appear here so you can track and update its status.</p>
            <a href="shop.html" class="btn btn--primary">Start Shopping</a>
          </div>
        `;
        return;
      }

      root.innerHTML = `
        <div class="orders-list">
          ${orders
            .map((order) => {
              const isDelivered = order.status === 'Delivered';
              const whatsappUrl = buildWhatsAppUrl(order);

              return `
              <article class="order-card">
                <div class="order-card__head">
                  <div>
                    <h2 class="order-card__id">Order ${escapeHTML(order.id)}</h2>
                    <p class="order-card__date">${escapeHTML(formatDate(order.createdAt))}</p>
                  </div>
                  <span class="status-badge ${getStatusBadgeClass(order.status)}">${escapeHTML(
                order.status
              )}</span>
                </div>

                <div class="order-card__items">
                  ${order.items
                    .map(
                      (item) => `
                    <div class="order-card__item-row">
                      <span>${escapeHTML(item.name)} <span style="color: var(--color-muted);">(${escapeHTML(
                        item.material
                      )}, ${escapeHTML(item.size)} &times; ${item.qty})</span></span>
                      <span>${formatPrice(item.price * item.qty)}</span>
                    </div>
                  `
                    )
                    .join('')}
                </div>

                <div class="order-card__customer">
                  <strong>${escapeHTML(order.customer.name)}</strong> &bull; ${escapeHTML(
                order.customer.phone
              )}<br />
                  ${escapeHTML(order.customer.address)}
                  ${
                    order.customer.notes
                      ? `<br /><em>Note: ${escapeHTML(order.customer.notes)}</em>`
                      : ''
                  }
                </div>

                <div class="order-card__foot">
                  <div class="order-card__total">
                    Total: ${formatPrice(order.total)}
                    <span style="font-size: 0.78rem; font-weight: 400; color: var(--color-muted);">
                      (${order.shipping === 0 ? 'Complimentary shipping' : `incl. ${formatPrice(order.shipping)} shipping`})
                    </span>
                  </div>

                  <div class="order-card__actions">
                    <a href="${escapeHTML(
                      whatsappUrl
                    )}" target="_blank" rel="noopener" class="btn btn--ghost btn--sm">
                      WhatsApp Summary
                    </a>
                    <button
                      type="button"
                      class="btn ${isDelivered ? 'btn--ghost' : 'btn--primary'} btn--sm"
                      data-advance-order="${escapeHTML(order.id)}"
                      ${isDelivered ? 'disabled style="opacity: 0.6; cursor: default;"' : ''}
                    >
                      ${getNextButtonLabel(order.status)}
                    </button>
                  </div>
                </div>
              </article>
            `;
            })
            .join('')}
        </div>
      `;

      root.querySelectorAll('[data-advance-order]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-advance-order');
          const updated = advanceOrderStatus(id);
          if (updated) {
            showToast(`Order ${updated.id} updated to ${updated.status}.`);
            render();
          }
        });
      });
    }

    render();
  }

  /* --------------------------------------------------------------------------
     BOOTSTRAP
     -------------------------------------------------------------------------- */

  document.addEventListener('DOMContentLoaded', () => {
    renderSharedChrome();

    const page = document.body.dataset.page;
    if (page === 'home') initHomePage();
    else if (page === 'shop') initShopPage();
    else if (page === 'product') initProductPage();
    else if (page === 'cart') initCartPage();
    else if (page === 'checkout') initCheckoutPage();
    else if (page === 'orders') initOrdersPage();

    repairBrokenImages();
  });
})();
