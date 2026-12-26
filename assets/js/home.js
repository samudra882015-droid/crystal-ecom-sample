/* US-110: Home page product discovery. Renders the product grid; card image/name link to the PDP.
 * Design polish: category tag + category filtering (filters only hide/show cards; all cards stay in the DOM). */
(function () {
  var container = document.getElementById('products');
  var CATEGORIES = {
    1: { key: 'amethyst', label: 'Amethyst' },
    2: { key: 'quartz', label: 'Quartz' },
    3: { key: 'rose', label: 'Rose Quartz' },
    4: { key: 'tourmaline', label: 'Tourmaline' },
    5: { key: 'selenite', label: 'Selenite' }
  };
  container.innerHTML = Store.PRODUCTS.map(function (p) {
    var url = Store.url('product/?id=' + p.id);
    var cat = CATEGORIES[p.id] || { key: 'other', label: 'Crystal' };
    return '<article class="product" data-testid="product-' + p.id + '" data-category="' + cat.key + '">' +
      '<a class="card-media" href="' + url + '" tabindex="-1" aria-hidden="true" data-testid="card-image-link-' + p.id + '"><img src="' + p.image + '" alt="' + p.name + '" data-testid="card-image-' + p.id + '"></a>' +
      '<div class="card-body">' +
      '<p class="card-category">' + cat.label + '</p>' +
      '<div class="card-heading">' +
      '<h3><a href="' + url + '" data-testid="card-link-' + p.id + '">' + p.name + '</a></h3>' +
      '<div class="price" data-testid="card-price-' + p.id + '">' + Store.money(p.price) + '</div>' +
      '</div>' +
      '<p class="card-desc">' + p.description + '</p>' +
      '<div class="card-actions">' +
      '<button type="button" data-add-id="' + p.id + '" aria-label="Add to Cart" data-testid="add-to-cart-' + p.id + '">Add to Cart</button>' +
      '</div>' +
      '</div>' +
      '</article>';
  }).join('');
  container.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-add-id]');
    if (btn) Store.addToCart(Number(btn.getAttribute('data-add-id')), 1);
  });
  // Shop link: smooth-scroll (CSS) and move focus to the grid for keyboard users.
  document.querySelectorAll('a[href="#products"]').forEach(function (a) {
    a.addEventListener('click', function () { setTimeout(function () { container.focus({ preventScroll: true }); }, 0); });
  });

  // Category filters: toggle visibility of cards by data-category.
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('.filter-btn[data-filter]'));
  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');
      filterButtons.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      container.querySelectorAll('.product').forEach(function (card) {
        card.hidden = !(filter === 'all' || card.getAttribute('data-category') === filter);
      });
    });
  });
})();
