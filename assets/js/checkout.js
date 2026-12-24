/* US-113: Checkout. Route: /checkout/  Demo only: no real payment processing. */
(function () {
  var form = document.getElementById('checkout-form');
  var placeBtn = document.getElementById('place-order');
  var RULES = {
    fullName: { label: 'Full name', test: function (v) { return v.length >= 2; }, invalid: 'Enter your full name' },
    email: { label: 'Email', test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }, invalid: 'Enter a valid email address' },
    address: { label: 'Street address', test: function (v) { return v.length >= 3; }, invalid: 'Enter a valid street address' },
    city: { label: 'City', test: function (v) { return v.length >= 2; }, invalid: 'Enter a valid city' },
    postcode: { label: 'Postcode', test: function (v) { return /^[A-Za-z0-9 -]{3,10}$/.test(v); }, invalid: 'Enter a valid postcode' },
    country: { label: 'Country', test: function (v) { return v.length > 0; }, invalid: 'Select a country' },
    cardName: { label: 'Name on card', test: function (v) { return v.length >= 2; }, invalid: 'Enter the name on the card' },
    cardNumber: { label: 'Card number', test: function (v) { return /^\d{13,19}$/.test(v.replace(/[\s-]/g, '')); }, invalid: 'Enter a valid card number (13-19 digits)' },
    cardExpiry: { label: 'Expiry', test: function (v) { return /^(0[1-9]|1[0-2])\/\d{2}$/.test(v); }, invalid: 'Enter expiry as MM/YY' },
    cardCvc: { label: 'CVC', test: function (v) { return /^\d{3,4}$/.test(v); }, invalid: 'Enter a 3 or 4 digit CVC' }
  };
  var touched = {};

  function errorFor(name) {
    var el = form.elements[name];
    var v = (el.value || '').trim();
    var rule = RULES[name];
    if (!v) return rule.label + ' is required';
    return rule.test(v) ? '' : rule.invalid;
  }
  function showError(name) {
    var msg = errorFor(name);
    document.getElementById(name + '-error').textContent = msg;
    form.elements[name].setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }
  function formValid() {
    return Object.keys(RULES).every(function (n) { return !errorFor(n); });
  }
  function delivery() {
    var checked = form.querySelector('input[name="delivery"]:checked');
    return Store.SHIPPING[checked ? checked.value : 'standard'];
  }
  function refresh() {
    placeBtn.disabled = !(formValid() && Store.cartCount() > 0);
  }
  function renderSummary() {
    var lines = Store.cartLines();
    var empty = lines.length === 0;
    document.getElementById('checkout-empty').hidden = !empty;
    document.getElementById('checkout-main').hidden = empty;
    document.getElementById('summary-lines').innerHTML = lines.map(function (l) {
      return '<li class="summary-line" data-testid="summary-line-' + l.product.id + '"><span>' + l.product.name +
        ' &times; <span data-testid="summary-qty-' + l.product.id + '">' + l.qty + '</span></span>' +
        '<span data-testid="summary-line-total-' + l.product.id + '">' + Store.money(l.lineTotal) + '</span></li>';
    }).join('');
    var sub = Store.subtotal();
    var ship = delivery().price;
    document.querySelector('[data-testid="checkout-subtotal"]').textContent = Store.money(sub);
    document.querySelector('[data-testid="checkout-shipping"]').textContent = Store.money(ship);
    document.querySelector('[data-testid="checkout-total"]').textContent = Store.money(sub + ship);
    refresh();
  }

  Object.keys(RULES).forEach(function (name) {
    var el = form.elements[name];
    el.addEventListener('blur', function () { touched[name] = true; showError(name); });
    el.addEventListener('input', function () { if (touched[name]) showError(name); refresh(); });
    el.addEventListener('change', function () { if (touched[name]) showError(name); refresh(); });
  });
  form.querySelectorAll('input[name="delivery"]').forEach(function (r) { r.addEventListener('change', renderSummary); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstInvalid = null;
    Object.keys(RULES).forEach(function (name) {
      touched[name] = true;
      if (!showError(name) && !firstInvalid) firstInvalid = form.elements[name];
    });
    if (firstInvalid) {
      document.getElementById('form-error').textContent = 'Please fix the highlighted fields.';
      firstInvalid.focus();
      return;
    }
    if (Store.cartCount() === 0) return;
    var orderNumber = 'CM-' + String(Math.floor(100000 + Math.random() * 900000));
    document.getElementById('order-number').textContent = orderNumber;
    document.getElementById('confirm-email').textContent = form.elements.email.value.trim();
    Store.clearCart();
    document.getElementById('checkout-main').hidden = true;
    document.getElementById('checkout-empty').hidden = true;
    document.getElementById('order-confirmation').hidden = false;
    document.title = 'Order confirmed | Crystal Mountain Sample';
  });

  renderSummary();
})();
