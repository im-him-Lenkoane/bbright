const CartDrawer = (() => {
  let overlay, drawer;

  function renderItems() {
    const items = State.Cart.items;
    if (!items.length) return `<div class="cart-drawer__empty"><div class="cart-drawer__empty-icon">🛒</div><p>Your cart is empty</p><a href="/shop" class="btn btn-coral btn-sm" style="margin-top:14px" data-link>Start Shopping</a></div>`;
    return items.map(item => `
      <div class="cart-item">
        <div class="cart-item__img">${item.image ? `<img src="${item.image}" alt="${item.name}">` : item.emoji}</div>
        <div class="cart-item__info">
          <div class="cart-item__name">${item.name}</div>
          ${item.variant ? `<div class="cart-item__variant">${item.variant}</div>` : ''}
          <div class="cart-item__price">${BB.fmt(item.price * item.qty)}</div>
          <div class="qty-control" style="margin-top:6px">
            <button class="qty-btn" onclick="State.Cart.updateQty('${item.key}', ${item.qty-1})">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-btn" onclick="State.Cart.updateQty('${item.key}', ${item.qty+1})">+</button>
            <button class="qty-btn" onclick="State.Cart.remove('${item.key}')" style="margin-left:6px;color:var(--coral)">🗑</button>
          </div>
        </div>
      </div>`).join('');
  }

  function update() {
    const body = document.getElementById('cart-body');
    const foot = document.getElementById('cart-foot');
    if (!body) return;
    body.innerHTML = renderItems();
    if (foot) {
      const sub = State.Cart.subtotal;
      const fee = sub >= 500 ? 0 : 50;
      foot.innerHTML = `
        <div class="cart-total-row"><span>Subtotal</span><span>${BB.fmt(sub)}</span></div>
        ${fee ? `<div style="font-size:13px;color:var(--mid);margin-bottom:10px">+ Delivery: ${BB.fmt(fee)} (Free over R500)</div>` : '<div style="font-size:13px;color:var(--mint);font-weight:700;margin-bottom:10px">✅ Free delivery!</div>'}
        <button class="btn btn-coral btn-block btn-lg" onclick="CartDrawer.checkout()">Checkout → ${BB.fmt(sub + fee)}</button>`;
    }
    // rebind links
    drawer.querySelectorAll('[data-link]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); close(); Router.go(a.getAttribute('href')); }));
  }

  function open() {
    overlay.classList.add('open'); drawer.classList.add('open');
    document.body.style.overflow = 'hidden';
    update();
  }

  function close() {
    overlay.classList.remove('open'); drawer.classList.remove('open');
    document.body.style.overflow = '';
  }

  function checkout() {
    if (!State.Cart.items.length) return Toast.warning('Your cart is empty!');
    if (!State.isLoggedIn()) { close(); Router.go('/login?redirect=/checkout'); return; }
    close(); Router.go('/checkout');
  }

  function init() {
    overlay = document.createElement('div');
    overlay.className = 'drawer-overlay';
    overlay.addEventListener('click', close);

    drawer = document.createElement('div');
    drawer.className = 'cart-drawer';
    drawer.innerHTML = `
      <div class="cart-drawer__head">
        <div class="cart-drawer__title">🛒 Your Cart</div>
        <button class="modal-close" onclick="CartDrawer.close()">✕</button>
      </div>
      <div class="cart-drawer__body" id="cart-body"></div>
      <div class="cart-drawer__foot" id="cart-foot"></div>`;

    document.body.appendChild(overlay);
    document.body.appendChild(drawer);
    State.on('cart', update);
  }

  return { init, open, close, checkout };
})();
window.CartDrawer = CartDrawer;
