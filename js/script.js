(function () {
  'use strict';

  // Guard against double-inclusion
  if (window.__CAMPUS_MART_T3__) return;
  window.__CAMPUS_MART_T3__ = true;

  /* ----------------------------------------------------------
   * Configuration
   * -------------------------------------------------------- */
  var STORAGE_KEY = 'campusMartCart';   // localStorage key
  var DEFAULT_CURRENCY = '₦';            // used when no symbol found
  var QTY_MIN = 1;

  // Grey placeholder image (inline SVG — no external file needed)
  var PLACEHOLDER_IMAGE = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">' +
    '<rect width="400" height="400" fill="#edf0f4"/>' +
    '<g fill="none" stroke="#9aa4b2" stroke-width="14">' +
    '<rect x="118" y="140" width="164" height="126" rx="14"/>' +
    '<circle cx="200" cy="204" r="34"/></g>' +
    '<text x="200" y="318" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#8b95a5">No image</text>' +
    '</svg>'
  );

  var DESC_FALLBACK = 'No description available yet — check back soon!';

  /* ----------------------------------------------------------
   * Small helpers
   * -------------------------------------------------------- */
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function slugify(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64);
  }

  function isAddButton(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.hasAttribute('data-add-to-cart')) return true;
    var cls = typeof el.className === 'string' ? el.className : '';
    if (/\b(add-to-cart|add_to_cart|btn-add|js-add-to-cart)\b/i.test(cls)) return true;
    return /add\s*to\s*cart/i.test((el.textContent || '').trim());
  }

  function attr(el, name) {
    if (!el || el.nodeType !== 1 || !el.hasAttribute(name)) return null;
    var v = (el.getAttribute(name) || '').trim();
    return v === '' ? null : v;
  }

  /* ----------------------------------------------------------
   * Price parsing: "₦2,500.00", "N1500", "$12.50", "2500"
   * allowBare = accept a plain number (only from price-looking
   * elements / data-price attrs, never from free card text)
   * -------------------------------------------------------- */
  function parsePrice(text, allowBare) {
    if (text == null) return null;
    var s = String(text);
    if (!s.trim()) return null;

    // Currency symbol (or "N" directly before digits) + amount
    var m = s.match(/(₦|\$|£|€|¥|₹|GH₵|gh₵)\s*([\d][\d,]*(?:\.\d{1,2})?)/);
    if (m) return { amount: parseFloat(m[2].replace(/,/g, '')), currency: m[1] };

    m = s.match(/(?:^|[\s(])N\s?([\d][\d,]*(?:\.\d{1,2})?)/);
    if (m) return { amount: parseFloat(m[1].replace(/,/g, '')), currency: DEFAULT_CURRENCY };

    if (allowBare) {
      m = s.match(/([\d][\d,]*(?:\.\d{1,2})?)/);
      if (m) return { amount: parseFloat(m[1].replace(/,/g, '')), currency: null };
    }
    return null;
  }

  function formatMoney(amount, currency) {
    var sym = currency || DEFAULT_CURRENCY;
    var value = Number(amount) || 0;
    var negative = value < 0;
    var parts = Math.abs(value).toFixed(2).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    var num = parts.join('.');
    var attached = /^[₦$£€¥₹]$/.test(sym);   // symbols glued to the number
    return (negative ? '-' : '') + (attached ? sym + num : sym + ' ' + num);
  }

  /* ----------------------------------------------------------
   * Safe image src: allow http(s), data:image, blob, relative
   * paths; everything else falls back to the placeholder
   * -------------------------------------------------------- */
  function safeImageSrc(src) {
    if (!src) return PLACEHOLDER_IMAGE;
    src = String(src).trim();
    if (!src) return PLACEHOLDER_IMAGE;
    if (/^(https?:|data:image\/|blob:)/i.test(src)) return src;
    if (/^[a-z][a-z0-9+.-]*:/i.test(src)) return PLACEHOLDER_IMAGE; // javascript: etc.
    return src; // relative path like "images/notebook.jpg"
  }

  /* ----------------------------------------------------------
   * Cart state (localStorage)
   * Item shape: { id, name, price, currency, qty, image,
   *               description, priceUnknown? }
   * -------------------------------------------------------- */
  function readCart() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.items)) return [];
      return parsed.items.filter(function (it) { return it && it.id; }).map(function (it) {
        return {
          id: String(it.id),
          name: String(it.name || 'Untitled product'),
          price: Number(it.price) || 0,
          currency: it.currency || DEFAULT_CURRENCY,
          qty: Math.max(QTY_MIN, parseInt(it.qty, 10) || 1),
          image: it.image || '',
          description: it.description || '',
          priceUnknown: !!it.priceUnknown
        };
      });
    } catch (err) {
      return [];
    }
  }

  function writeCart(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: items }));
    } catch (err) { /* private mode / quota — fail quietly */ }

    document.dispatchEvent(new CustomEvent('campus-mart:cart-updated', {
      detail: { items: items, count: countQty(items), total: sumTotal(items) }
    }));

    updateBadges();
    renderCartPage();
  }

  function countQty(items) {
    return items.reduce(function (n, it) { return n + it.qty; }, 0);
  }

  function sumTotal(items) {
    return items.reduce(function (n, it) { return n + (it.price || 0) * it.qty; }, 0);
  }

  function findItem(items, id) {
    for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
    return null;
  }

  function addToCart(product, qty) {
    var items = readCart();
    var existing = findItem(items, product.id);
    if (existing) {
      existing.qty += qty || 1;
      if (!existing.image && product.image) existing.image = product.image;
      if (!existing.description && product.description) existing.description = product.description;
      if (existing.priceUnknown && product.price != null && !product.priceUnknown) {
        existing.price = product.price;
        existing.currency = product.currency || existing.currency;
        existing.priceUnknown = false;
      }
    } else {
      items.push({
        id: product.id,
        name: product.name,
        price: Number(product.price) || 0,
        currency: product.currency || DEFAULT_CURRENCY,
        qty: Math.max(QTY_MIN, qty || 1),
        image: product.image || '',
        description: product.description || '',
        priceUnknown: !!product.priceUnknown || product.price == null
      });
    }
    writeCart(items);
    return items;
  }

  function updateQuantity(id, delta) {
    var items = readCart();
    var item = findItem(items, String(id));
    if (!item) return items;
    item.qty = Math.max(QTY_MIN, item.qty + (delta || 0));
    writeCart(items);
    return items;
  }

  function removeItem(id) {
    var items = readCart().filter(function (it) { return it.id !== String(id); });
    writeCart(items);
    return items;
  }

  function clearCart() {
    writeCart([]);
    return [];
  }

  /* ----------------------------------------------------------
   * Product extraction — data-* attributes first, then DOM
   * fallbacks (headings, .price elements, card text, <img>)
   * -------------------------------------------------------- */
  var SCOPE_SEL = [
    '[data-product]', '[data-product-id]', '[data-product-name]', '[data-product-info]',
    '.product-card', '.product-item', '.product', '.product-tile',
    '.product-box', '.product-container', 'article.product'
  ].join(', ');

  var PRICE_SEL = '[data-price], .price, .product-price, .item-price, .amount, [itemprop="price"]';
  var DESC_SEL  = '[data-description], .product-description, .product-desc, .description, [itemprop="description"]';
  var NAME_SEL  = '.product-title, .product-name, .product-heading, .item-title, h1, h2, h3, h4, h5, [itemprop="name"]';

  function hasProductData(el) {
    return ['data-product', 'data-product-id', 'data-product-name', 'data-name', 'data-price']
      .some(function (a) { return el.hasAttribute(a); });
  }

  function hasAddButton(root) {
    if (!root || !root.querySelectorAll) return false;
    var controls = qsa('button, a, [role="button"], .btn', root);
    for (var i = 0; i < controls.length; i++) if (isAddButton(controls[i])) return true;
    return false;
  }

  // Container around a product heading/image: explicit class first,
  // then walk up (max 4 levels) until we hit something that holds
  // an Add-to-Cart button — covers class-less <li>/<div> cards.
  function findDetailsScope(el) {
    var s = el.closest ? el.closest(SCOPE_SEL) : null;
    if (s && (hasAddButton(s) || hasProductData(s))) return s;

    var node = el.parentElement;
    var depth = 0;
    while (node && node !== document.body && depth < 4) {
      if (hasAddButton(node) || hasProductData(node)) return node;
      node = node.parentElement;
      depth++;
    }
    return null;
  }

  function findAddScope(btn) {
    var s = btn.closest ? btn.closest(SCOPE_SEL) : null;
    if (s) return s;
    var node = btn.parentElement;
    var depth = 0;
    while (node && node !== document.body && depth < 4) {
      if (hasAddButton(node) && (hasProductData(node) || node.querySelector(NAME_SEL + ', ' + PRICE_SEL + ', img'))) {
        return node;
      }
      node = node.parentElement;
      depth++;
    }
    return btn; // last resort: the button itself carries the data
  }

  function firstText(root, sel) {
    if (!root) return null;
    var el = root.querySelector(sel);
    if (!el) return null;
    var t = (el.textContent || '').trim();
    return t || null;
  }

  function extractProduct(el, scope) {
    scope = scope || (isAddButton(el) ? findAddScope(el) : (findDetailsScope(el) || el)) || el;

    var name =
      attr(el, 'data-name') || attr(el, 'data-product-name') ||
      attr(scope, 'data-name') || attr(scope, 'data-product-name') ||
      firstText(scope, NAME_SEL) ||
      (isAddButton(el) ? null : (el.textContent || '').trim()) ||
      'Untitled product';

    // Price: data attrs → price elements → currency symbol in text
    var price = parsePrice(attr(el, 'data-price') || attr(el, 'data-product-price') || '', true) ||
                parsePrice(attr(scope, 'data-price') || attr(scope, 'data-product-price') || '', true) ||
                parsePrice(firstText(scope, PRICE_SEL), true) ||
                parsePrice((el.textContent || '') + ' ' + (scope.textContent || ''), false);

    var description =
      attr(el, 'data-description') || attr(el, 'data-desc') ||
      attr(scope, 'data-description') || attr(scope, 'data-desc') ||
      firstText(scope, DESC_SEL) || null;

    var image =
      attr(el, 'data-image') || attr(el, 'data-img') || attr(el, 'data-src') ||
      attr(scope, 'data-image') || attr(scope, 'data-img') || attr(scope, 'data-src') ||
      (function () {
        var img = scope.querySelector ? scope.querySelector('img') : null;
        return img ? (img.getAttribute('src') || '') : '';
      })() || '';

    var id =
      attr(el, 'data-id') || attr(el, 'data-product-id') ||
      attr(scope, 'data-id') || attr(scope, 'data-product-id') ||
      slugify(name) || 'item';

    return {
      id: id,
      name: name,
      price: price ? price.amount : null,
      currency: price ? (price.currency || DEFAULT_CURRENCY) : DEFAULT_CURRENCY,
      priceUnknown: !price,
      description: description || '',
      image: image || ''
    };
  }

  /* ----------------------------------------------------------
   * Navigation badge (cart count)
   * -------------------------------------------------------- */
  var BADGE_SEL = '[data-cart-count], .t3-cart-badge, .cart-count, #cart-count';

  function ensureBadge() {
    if (qs(BADGE_SEL)) return;
    var link = qs('nav a[href="cart.html"], nav a[href*="cart"], header a[href*="cart"], a[href="cart.html"]');
    if (!link || link.querySelector('span')) return;
    var badge = document.createElement('span');
    badge.className = 't3-cart-badge';
    badge.setAttribute('data-cart-count', '');
    link.appendChild(badge);
  }

  function updateBadges() {
    var count = countQty(readCart());
    qsa(BADGE_SEL).forEach(function (el) {
      el.textContent = String(count);
      el.classList.toggle('t3-cart-badge--zero', count === 0);
    });
  }

  function bumpBadges() {
    qsa(BADGE_SEL).forEach(function (el) {
      el.classList.remove('t3-bump');
      // force reflow so the animation restarts
      void el.offsetWidth;
      el.classList.add('t3-bump');
      setTimeout(function () { el.classList.remove('t3-bump'); }, 500);
    });
  }

  /* ----------------------------------------------------------
   * Cart page rendering (cart.html)
   * -------------------------------------------------------- */
  function bindImageFallbacks(root) {
    qsa('img', root).forEach(function (img) {
      img.addEventListener('error', function handler() {
        img.removeEventListener('error', handler);
        if (img.src !== PLACEHOLDER_IMAGE) img.src = PLACEHOLDER_IMAGE;
      });
    });
  }

  function cartRowHtml(item) {
    var lineTotal = (item.price || 0) * item.qty;
    var unitPrice = item.priceUnknown
      ? 'Price TBD'
      : formatMoney(item.price, item.currency) + ' each';
    var line = item.priceUnknown ? '—' : formatMoney(lineTotal, item.currency);
    var imgSrc = safeImageSrc(item.image);
    var minusDisabled = item.qty <= QTY_MIN ? ' disabled' : '';

    return '' +
      '<li class="t3-cart-item" data-id="' + escapeHtml(item.id) + '">' +
        '<div class="t3-cart-item__media">' +
          '<img src="' + escapeHtml(imgSrc) + '" alt="' + escapeHtml(item.name) + '">' +
        '</div>' +
        '<div class="t3-cart-item__info">' +
          '<p class="t3-cart-item__name">' + escapeHtml(item.name) + '</p>' +
          '<p class="t3-cart-item__unit">' + escapeHtml(unitPrice) + '</p>' +
        '</div>' +
        '<div class="t3-cart-item__qty">' +
          '<button type="button" class="t3-qty-btn" data-action="decrease" data-id="' + escapeHtml(item.id) + '"' + minusDisabled +
            ' aria-label="Decrease quantity of ' + escapeHtml(item.name) + '">&minus;</button>' +
          '<span class="t3-qty-value" aria-live="polite">' + item.qty + '</span>' +
          '<button type="button" class="t3-qty-btn" data-action="increase" data-id="' + escapeHtml(item.id) + '"' +
            ' aria-label="Increase quantity of ' + escapeHtml(item.name) + '">+</button>' +
        '</div>' +
        '<div class="t3-cart-item__line">' + escapeHtml(line) + '</div>' +
        '<button type="button" class="t3-cart-item__remove" data-action="remove" data-id="' + escapeHtml(item.id) + '"' +
          ' aria-label="Remove ' + escapeHtml(item.name) + ' from cart">&times;</button>' +
      '</li>';
  }

  function renderCartPage() {
    var list = qs('[data-cart-items]') || document.getElementById('cart-items');
    if (!list) return; // not on the cart page

    // Remember focus so +/- clicks don't lose their place
    var active = document.activeElement;
    var focusAction = active && active.getAttribute ? active.getAttribute('data-action') : null;
    var focusId = active && active.getAttribute ? active.getAttribute('data-id') : null;

    var items = readCart();
    var isEmpty = items.length === 0;

    var emptyEl = qs('[data-cart-empty]');
    var contentEl = qs('[data-cart-content]');
    if (emptyEl) emptyEl.hidden = !isEmpty;
    if (contentEl) contentEl.hidden = isEmpty;

    list.innerHTML = items.map(cartRowHtml).join('');
    bindImageFallbacks(list);

    var countEl = qs('[data-cart-items-count]');
    if (countEl) countEl.textContent = String(countQty(items));

    var totalEl = qs('[data-cart-total]');
    if (totalEl) {
      var currency = items.length ? items[0].currency : DEFAULT_CURRENCY;
      totalEl.textContent = formatMoney(sumTotal(items), currency);
    }

    if (focusAction && focusId) {
      var candidates = qsa('[data-action]', list);
      for (var i = 0; i < candidates.length; i++) {
        if (candidates[i].getAttribute('data-action') === focusAction &&
            candidates[i].getAttribute('data-id') === focusId) {
          candidates[i].focus();
          break;
        }
      }
    }
  }

  /* ----------------------------------------------------------
   * Product details modal (injected on demand)
   * -------------------------------------------------------- */
  var modalProduct = null;
  var lastFocused = null;

  function ensureModal() {
    var modal = document.getElementById('t3-product-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.className = 't3-modal';
    modal.id = 't3-product-modal';
    modal.hidden = true;
    modal.innerHTML =
      '<div class="t3-modal__backdrop" data-modal-close></div>' +
      '<div class="t3-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="t3-modal-title">' +
        '<button type="button" class="t3-modal__close" data-modal-close aria-label="Close product details">&times;</button>' +
        '<div class="t3-modal__media">' +
          '<img id="t3-modal-img" alt="">' +
          '<span class="t3-modal__image-note" hidden>No product image yet</span>' +
        '</div>' +
        '<div class="t3-modal__body">' +
          '<p class="t3-modal__eyebrow">Product details</p>' +
          '<h2 id="t3-modal-title"></h2>' +
          '<p class="t3-modal__price"></p>' +
          '<p class="t3-modal__desc"></p>' +
          '<button type="button" class="t3-btn t3-btn--primary t3-modal__add" data-add-to-cart>Add to Cart</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    modal.addEventListener('error', function (ev) {
      if (ev.target && ev.target.tagName === 'IMG') hideModalImage();
    }, true);
    bindImageFallbacks(modal);

    return modal;
  }

  function hideModalImage() {
    var img = document.getElementById('t3-modal-img');
    var note = qs('.t3-modal__image-note');
    if (img) img.hidden = true;
    if (note) note.hidden = false;
  }

  function showModalImage(src) {
    var img = document.getElementById('t3-modal-img');
    var note = qs('.t3-modal__image-note');
    if (!img) return;
    img.onerror = hideModalImage;
    img.src = safeImageSrc(src);
    var broken = !src || img.src === PLACEHOLDER_IMAGE;
    img.hidden = broken;
    if (note) note.hidden = !broken;
  }

  function openModal(product) {
    var modal = ensureModal();
    modalProduct = product;

    var title = document.getElementById('t3-modal-title');
    var priceEl = qs('.t3-modal__price', modal);
    var descEl = qs('.t3-modal__desc', modal);
    var addBtn = qs('.t3-modal__add', modal);

    if (title) title.textContent = product.name;
    if (priceEl) {
      priceEl.textContent = product.priceUnknown ? 'Price coming soon' : formatMoney(product.price, product.currency);
      priceEl.classList.toggle('t3-modal__price--tbd', product.priceUnknown);
    }
    if (descEl) descEl.textContent = product.description || DESC_FALLBACK;

    // Prefill the modal's Add-to-Cart button with exact product data
    if (addBtn) {
      addBtn.setAttribute('data-id', product.id);
      addBtn.setAttribute('data-name', product.name);
      if (!product.priceUnknown) addBtn.setAttribute('data-price', String(product.price));
      addBtn.setAttribute('data-image', product.image || '');
      addBtn.setAttribute('data-description', product.description || '');
    }

    showModalImage(product.image);

    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('t3-modal-open');
    var closeBtn = qs('.t3-modal__close', modal);
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    var modal = document.getElementById('t3-product-modal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('t3-modal-open');
    modalProduct = null;
    if (lastFocused && lastFocused.focus) lastFocused.focus();
    lastFocused = null;
  }

  /* ----------------------------------------------------------
   * Add-to-cart feedback (button text flash + badge bump)
   * -------------------------------------------------------- */
  function flashAdded(btn) {
    var original = btn.textContent;
    if (!/add/i.test(original)) return;
    btn.textContent = 'Added ✓';
    btn.classList.add('t3-added-flash');
    clearTimeout(btn.__t3FlashTimer);
    btn.__t3FlashTimer = setTimeout(function () {
      btn.textContent = original;
      btn.classList.remove('t3-added-flash');
    }, 1200);
  }

  function handleAdd(btn) {
    var product = extractProduct(btn, findAddScope(btn));
    addToCart(product, 1);
    flashAdded(btn);
    bumpBadges();
  }

  /* ----------------------------------------------------------
   * Event delegation — works on any page, any card markup
   * -------------------------------------------------------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || typeof t.closest !== 'function') return;

    // --- modal close (backdrop / × / data-modal-close) ---
    if (t.closest('[data-modal-close]')) {
      e.preventDefault();
      closeModal();
      return;
    }

    // --- Add to Cart (explicit data attr, known classes, or label) ---
    var addBtn = t.closest('[data-add-to-cart]');
    if (!addBtn) {
      var candidates = t.closest('button, a, [role="button"], .btn');
      if (candidates && isAddButton(candidates)) addBtn = candidates;
    }
    if (addBtn) {
      e.preventDefault();
      handleAdd(addBtn);
      return;
    }

    // --- cart page row actions (+ / − / remove / clear) ---
    var actionEl = t.closest('[data-action]');
    if (actionEl && actionEl.closest('[data-cart-items], #cart-items, .t3-cart-items')) {
      e.preventDefault();
      var action = actionEl.getAttribute('data-action');
      var id = actionEl.getAttribute('data-id');
      if (action === 'increase') updateQuantity(id, 1);
      else if (action === 'decrease') updateQuantity(id, -1);
      else if (action === 'remove') removeItem(id);
      return;
    }

    if (t.closest('[data-clear-cart]')) {
      e.preventDefault();
      if (readCart().length === 0) return;
      if (window.confirm('Remove all items from your cart?')) clearCart();
      return;
    }

    // --- product details modal trigger (never on the cart page itself) ---
    var detailsEl = t.closest('[data-view-details]');
    if (!detailsEl) {
      // clicking a product's image/title opens details (never on links/buttons)
      if (t.closest('a, button, [role="button"]')) return;
      if (t.closest('[data-cart-items], #cart-items, .t3-cart-items')) return;
      var isTitle = t.closest(NAME_SEL + ', img, [data-view-details]');
      if (!isTitle) return;
      detailsEl = findDetailsScope(t);
      if (!detailsEl) return;
    }
    e.preventDefault();
    openModal(extractProduct(detailsEl, detailsEl));
  });

  // ESC closes the modal
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.keyCode === 27) closeModal();
  });

  // Keep badge/cart in sync across browser tabs
  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY || e.key === null) {
      updateBadges();
      renderCartPage();
    }
  });

  /* ----------------------------------------------------------
   * Init
   * -------------------------------------------------------- */
  function init() {
    ensureBadge();
    updateBadges();
    renderCartPage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* ----------------------------------------------------------
   * Public API (for debugging / other teams' scripts)
   *   CampusMartCart.getItems()
   *   CampusMartCart.addItem({name, price, ...})
   *   CampusMartCart.updateQuantity(id, delta)
   *   CampusMartCart.removeItem(id)
   *   CampusMartCart.clear()
   *   CampusMartCart.getTotal()
   *   CampusMartCart.openProductDetails(product)
   * -------------------------------------------------------- */
  window.CampusMartCart = {
    getItems: readCart,
    addItem: function (product, qty) { return addToCart(product, qty || 1); },
    updateQuantity: updateQuantity,
    removeItem: removeItem,
    clear: clearCart,
    getTotal: function () { return sumTotal(readCart()); },
    openProductDetails: openModal,
    formatMoney: formatMoney
  };
})();
