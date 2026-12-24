/* US-110: Home page product discovery. Renders the product grid; card image/name link to the PDP. */
(function () {
  var container = document.getElementById('products');
  container.innerHTML = Store.PRODUCTS.map(function (p) {
    var url = Store.url('product/?id=' + p.id);
    return '<div class="product" data-testid="product-' + p.id + '">' +
      '<a href="' + url + '" tabindex="-1" aria-hidden="true" data-testid="card-image-link-' + p.id + '"><img src="' + p.image + '" alt="' + p.name + '" data-testid="card-image-' + p.id + '"></a>' +
      '<h3><a href="' + url + '" data-testid="card-link-' + p.id + '">' + p.name + '</a></h3>' +
      '<p>' + p.description + '</p>' +
      '<div class="price" data-testid="card-price-' + p.id + '">' + Store.money(p.price) + '</div>' +
      '<button type="button" data-add-id="' + p.id + '" aria-label="Add to Cart" data-testid="add-to-cart-' + p.id + '">Add to Cart</button>' +
      '</div>';
  }).join('');
  container.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-add-id]');
    if (btn) Store.addToCart(Number(btn.getAttribute('data-add-id')), 1);
  });
  // Shop link: smooth-scroll (CSS) and move focus to the grid for keyboard users.
  document.querySelectorAll('a[href="#products"]').forEach(function (a) {
    a.addEventListener('click', function () { setTimeout(function () { container.focus({ preventScroll: true }); }, 0); });
  });
})();
