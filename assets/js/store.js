/* Crystal Mountain Sample — shared catalogue + cart store (US-110..US-113).
 * Plain browser JS, no build step. Exposes window.Store.
 * Cart persists in localStorage as [{ id, qty }] so it survives page navigation. */
(function () {
  var PRODUCTS = [
    { id: 1, name: 'Amethyst Cluster', price: 89.00, description: 'Natural Brazilian amethyst cluster',
      longDescription: 'A deep violet amethyst cluster from Rio Grande do Sul, Brazil. Each cluster is hand-selected for colour and point definition and makes a striking centrepiece for a desk, shelf or meditation space. Approx. 8-10 cm wide; natural variation means every piece is unique.',
      image: 'https://i.etsystatic.com/17828597/r/il/b10c17/5725744846/il_fullxfull.5725744846_82i7.jpg' },
    { id: 2, name: 'Clear Quartz Point', price: 45.00, description: 'Polished clear quartz point',
      longDescription: 'A hand-polished clear quartz point with a crisp six-sided termination. Clear quartz is the most versatile crystal in any collection and looks beautiful catching the light on a windowsill. Approx. 7 cm tall, standing on a flat polished base.',
      image: 'https://i.etsystatic.com/17828597/r/il/562e99/7114274199/il_fullxfull.7114274199_c5yf.jpg' },
    { id: 3, name: 'Rose Quartz Heart', price: 32.00, description: 'Soft pink rose quartz heart',
      longDescription: 'A palm-sized puffy heart carved from soft pink rose quartz from Madagascar. Smooth and tactile, it makes a thoughtful gift and a calming pocket stone. Approx. 5 cm across.',
      image: 'https://i.etsystatic.com/19590129/r/il/b6c264/6418460939/il_570xN.6418460939_il3i.jpg' },
    { id: 4, name: 'Black Tourmaline', price: 28.00, description: 'Protective black tourmaline',
      longDescription: 'A raw, striated black tourmaline (schorl) specimen with natural lustre. A popular grounding stone that sits well by an entranceway or workspace. Approx. 4-6 cm long; supplied in its natural rough form.',
      image: 'https://i.ebayimg.com/images/g/0qcAAOSwg5NhuPkV/s-l1200.jpg' },
    { id: 5, name: 'Selenite Wand', price: 55.00, description: 'Charging selenite wand',
      longDescription: 'A luminous satin-spar selenite wand from Morocco with a silky, fibrous sheen. Often used to display and "charge" other crystals. Approx. 20 cm long. Keep dry: selenite is soft and water-sensitive.',
      image: 'https://i.etsystatic.com/8517529/r/il/f51bdf/2810948587/il_fullxfull.2810948587_lypi.jpg' }
  ];

  // Deterministic shipping so cart and checkout totals are predictable in tests.
  var SHIPPING = {
    standard: { label: 'Standard (3-5 business days)', price: 5.00 },
    express: { label: 'Express (1-2 business days)', price: 15.00 }
  };
  var KEY = 'crystal-mountain-cart';

  /* Site base, relative to the current page, derived from this script's own src.
   * Root pages load "assets/js/store.js" (base ""), pages in a subfolder load
   * "../assets/js/store.js" (base "../"). This lets links built in JS work both
   * at the server root and under a subpath such as GitHub Pages
   * (/crystal-ecom-sample/). */
  var SITE_BASE = (function () {
    var script = document.currentScript || document.querySelector('script[src$="assets/js/store.js"]');
    var src = script ? (script.getAttribute('src') || '') : '';
    var marker = 'assets/js/store.js';
    var i = src.indexOf(marker);
    if (i < 0 || src.charAt(0) === '/') return '';
    return src.slice(0, i);
  })();
  function url(path) {
    path = String(path || '');
    if (path.charAt(0) === '/') path = path.slice(1);
    return SITE_BASE + path;
  }
  var MAX_QTY = 99;

  function getProduct(id) {
    id = Number(id);
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return null;
  }
  function clampQty(q) {
    q = Math.floor(Number(q));
    if (!isFinite(q) || q < 0) return 0;
    return Math.min(q, MAX_QTY);
  }
  function readCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.filter(function (l) { return l && getProduct(l.id) && clampQty(l.qty) > 0; })
        .map(function (l) { return { id: Number(l.id), qty: clampQty(l.qty) }; });
    } catch (e) { return []; }
  }
  function writeCart(cart) {
    localStorage.setItem(KEY, JSON.stringify(cart));
    updateHeaderCount();
    document.dispatchEvent(new CustomEvent('cart:change'));
  }
  function addToCart(id, qty) {
    var product = getProduct(id);
    if (!product) return;
    var add = clampQty(qty === undefined ? 1 : qty);
    if (add < 1) return;
    var cart = readCart();
    var line = cart.find(function (l) { return l.id === product.id; });
    if (line) line.qty = Math.min(line.qty + add, MAX_QTY);
    else cart.push({ id: product.id, qty: add });
    writeCart(cart);
  }
  function setQty(id, qty) {
    var q = clampQty(qty);
    var cart = readCart();
    if (q < 1) cart = cart.filter(function (l) { return l.id !== Number(id); });
    else cart.forEach(function (l) { if (l.id === Number(id)) l.qty = q; });
    writeCart(cart);
  }
  function removeFromCart(id) { setQty(id, 0); }
  function clearCart() { writeCart([]); }
  function cartLines() {
    return readCart().map(function (l) {
      var p = getProduct(l.id);
      return { product: p, qty: l.qty, lineTotal: p.price * l.qty };
    });
  }
  function cartCount() { return readCart().reduce(function (s, l) { return s + l.qty; }, 0); }
  function subtotal() { return cartLines().reduce(function (s, l) { return s + l.lineTotal; }, 0); }
  function money(n) { return '$' + Number(n).toFixed(2); }
  function updateHeaderCount() {
    var count = String(cartCount());
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = count; });
  }

  window.addEventListener('storage', function (e) { if (e.key === KEY) updateHeaderCount(); });

  window.Store = {
    PRODUCTS: PRODUCTS, SHIPPING: SHIPPING, getProduct: getProduct,
    readCart: readCart, addToCart: addToCart, setQty: setQty, removeFromCart: removeFromCart,
    clearCart: clearCart, cartLines: cartLines, cartCount: cartCount, subtotal: subtotal,
    money: money, updateHeaderCount: updateHeaderCount,
    base: SITE_BASE, url: url
  };
  updateHeaderCount();
})();
