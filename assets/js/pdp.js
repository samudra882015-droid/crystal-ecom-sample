/* US-111: Product detail page. Route: /product/?id=<id> (static-host equivalent of /product/:id). */
(function () {
  var root = document.getElementById('pdp-root');
  var id = new URLSearchParams(location.search).get('id');
  var p = Store.getProduct(id);
  if (!p) {
    document.title = 'Product not found | Crystal Mountain Sample';
    root.innerHTML = '<div class="panel empty-state" data-testid="pdp-not-found"><h1>Product not found</h1>' +
      '<p>We couldn\'t find that crystal.</p><a class="button" href="' + Store.url('#products') + '" data-testid="back-to-shop">Back to shop</a></div>';
    return;
  }
  document.title = p.name + ' | Crystal Mountain Sample';
  var related = Store.PRODUCTS.filter(function (r) { return r.id !== p.id; }).slice(0, 4);
  root.innerHTML =
    '<p><a href="' + Store.url('#products') + '" data-testid="back-to-shop">&larr; Back to shop</a></p>' +
    '<article class="pdp" data-testid="pdp-' + p.id + '">' +
      '<img class="pdp-image" src="' + p.image + '" alt="' + p.name + '" data-testid="pdp-image">' +
      '<div class="panel">' +
        '<h1 data-testid="pdp-name">' + p.name + '</h1>' +
        '<div class="price" data-testid="pdp-price">' + Store.money(p.price) + '</div>' +
        '<p data-testid="pdp-short-description"><strong>' + p.description + '</strong></p>' +
        '<p data-testid="pdp-description">' + p.longDescription + '</p>' +
        '<div class="qty-row"><label for="pdp-qty">Quantity</label>' +
          '<input id="pdp-qty" type="number" min="1" max="99" step="1" value="1" inputmode="numeric" data-testid="pdp-qty"></div>' +
        '<div class="actions">' +
          '<button type="button" id="pdp-add" data-testid="pdp-add-to-cart">Add to Cart</button>' +
          '<button type="button" id="pdp-buy" class="secondary" data-testid="pdp-buy-now">Buy Now</button>' +
        '</div>' +
        '<p class="status-msg" role="status" data-testid="pdp-status"></p>' +
      '</div>' +
    '</article>' +
    '<section class="related" aria-labelledby="related-heading" data-testid="related-products">' +
      '<h2 id="related-heading">You may also like</h2><ul>' +
      related.map(function (r) {
        return '<li><a href="' + Store.url('product/?id=' + r.id) + '" data-testid="related-' + r.id + '">' +
          '<img src="' + r.image + '" alt="" aria-hidden="true"><span>' + r.name + '</span></a> ' +
          '<span class="price">' + Store.money(r.price) + '</span></li>';
      }).join('') + '</ul></section>';

  var qtyInput = document.getElementById('pdp-qty');
  function qty() {
    var q = Math.floor(Number(qtyInput.value));
    if (!isFinite(q) || q < 1) q = 1;
    if (q > 99) q = 99;
    qtyInput.value = String(q);
    return q;
  }
  document.getElementById('pdp-add').addEventListener('click', function () {
    var q = qty();
    Store.addToCart(p.id, q);
    document.querySelector('[data-testid="pdp-status"]').textContent = 'Added ' + q + ' \u00d7 ' + p.name + ' to your cart.';
  });
  document.getElementById('pdp-buy').addEventListener('click', function () {
    Store.addToCart(p.id, qty());
    location.href = Store.url('checkout/');
  });
})();
