/* US-112: Cart page. Route: /cart/ */
(function () {
  var root = document.getElementById('cart-root');
  function render() {
    var lines = Store.cartLines();
    if (lines.length === 0) {
      root.innerHTML = '<div class="panel empty-state" data-testid="cart-empty">' +
        '<p>Your cart is empty</p>' +
        '<a class="button" href="' + Store.url('#products') + '" data-testid="continue-shopping">Continue shopping</a></div>';
      return;
    }
    var sub = Store.subtotal();
    var ship = Store.SHIPPING.standard.price;
    root.innerHTML = '<div class="cart-layout">' +
      '<section class="panel" aria-label="Cart items"><ul style="list-style:none;padding:0;margin:0" data-testid="cart-lines">' +
      lines.map(function (l) {
        var p = l.product;
        return '<li class="cart-line" data-testid="cart-line-' + p.id + '">' +
          '<img src="' + p.image + '" alt="' + p.name + '" data-testid="line-thumb-' + p.id + '">' +
          '<a href="' + Store.url('product/?id=' + p.id) + '" data-testid="line-name-' + p.id + '">' + p.name + '</a>' +
          '<span data-testid="line-unit-price-' + p.id + '">' + Store.money(p.price) + '</span>' +
          '<span class="qty-control">' +
            '<button type="button" data-act="dec" data-id="' + p.id + '" aria-label="Decrease quantity of ' + p.name + '" data-testid="line-dec-' + p.id + '">&minus;</button>' +
            '<input type="number" min="1" max="99" value="' + l.qty + '" aria-label="Quantity for ' + p.name + '" data-id="' + p.id + '" data-testid="line-qty-' + p.id + '">' +
            '<button type="button" data-act="inc" data-id="' + p.id + '" aria-label="Increase quantity of ' + p.name + '" data-testid="line-inc-' + p.id + '">+</button>' +
          '</span>' +
          '<strong data-testid="line-total-' + p.id + '">' + Store.money(l.lineTotal) + '</strong>' +
          '<button type="button" class="secondary" data-act="remove" data-id="' + p.id + '" aria-label="Remove ' + p.name + '" data-testid="line-remove-' + p.id + '">Remove</button>' +
        '</li>';
      }).join('') + '</ul></section>' +
      '<aside class="panel" aria-label="Order summary" data-testid="cart-summary">' +
        '<h2>Summary</h2>' +
        '<div class="summary-row"><span>Subtotal</span><span data-testid="cart-subtotal">' + Store.money(sub) + '</span></div>' +
        '<div class="summary-row"><span>Shipping (standard, flat rate)</span><span data-testid="cart-shipping">' + Store.money(ship) + '</span></div>' +
        '<div class="summary-row total"><span>Estimated total</span><span data-testid="cart-estimated-total">' + Store.money(sub + ship) + '</span></div>' +
        '<p><a class="button" href="' + Store.url('checkout/') + '" role="button" data-testid="proceed-to-checkout">Proceed to Checkout</a></p>' +
        '<p><a href="' + Store.url('#products') + '" data-testid="continue-shopping">Continue shopping</a></p>' +
      '</aside></div>';
  }
  root.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-act]');
    if (!btn) return;
    var id = Number(btn.getAttribute('data-id'));
    var line = Store.readCart().find(function (l) { return l.id === id; });
    if (!line) return;
    var act = btn.getAttribute('data-act');
    if (act === 'inc') Store.setQty(id, line.qty + 1);
    else if (act === 'dec') Store.setQty(id, Math.max(1, line.qty - 1));
    else if (act === 'remove') Store.removeFromCart(id);
    render();
    var again = root.querySelector('[data-testid="line-' + act + '-' + id + '"]');
    if (again) again.focus();
  });
  root.addEventListener('change', function (e) {
    var input = e.target.closest('input[data-id]');
    if (!input) return;
    var q = Math.floor(Number(input.value));
    Store.setQty(Number(input.getAttribute('data-id')), isFinite(q) && q >= 1 ? q : 1);
    render();
  });
  window.addEventListener('storage', render);
  render();
})();
