const State = (() => {
  let _state = {
    user: JSON.parse(localStorage.getItem('bb_user') || 'null'),
    token: localStorage.getItem('bb_token') || null,
    cart: JSON.parse(localStorage.getItem('bb_cart') || '[]'),
    wishlist: JSON.parse(localStorage.getItem('bb_wishlist') || '[]'),
  };
  const listeners = {};
  function get(key) { return key ? _state[key] : _state; }
  function set(key, value) {
    _state[key] = value;
    if (key === 'user')    localStorage.setItem('bb_user',    JSON.stringify(value));
    if (key === 'token')   localStorage.setItem('bb_token',   value || '');
    if (key === 'cart')    localStorage.setItem('bb_cart',    JSON.stringify(value));
    if (key === 'wishlist')localStorage.setItem('bb_wishlist',JSON.stringify(value));
    (listeners[key] || []).forEach(fn => fn(value));
  }
  function on(key, fn) { if (!listeners[key]) listeners[key] = []; listeners[key].push(fn); }
  function isLoggedIn() { return !!_state.token && !!_state.user; }

  const Cart = {
    get items() { return _state.cart; },
    get count() { return _state.cart.reduce((s,i) => s + i.qty, 0); },
    get subtotal() { return _state.cart.reduce((s,i) => s + i.price * i.qty, 0); },
    add(product, variant, qty=1) {
      const key = `${product.id}${variant ? '-'+variant.id : ''}`;
      const ex = _state.cart.find(i => i.key === key);
      if (ex) { ex.qty += qty; set('cart', [..._state.cart]); }
      else {
        set('cart', [..._state.cart, {
          key, id: product.id, variantId: variant?.id || null,
          name: product.name, price: parseFloat(variant?.price || product.price),
          image: product.images?.[0]?.url || null, emoji: '📦',
          variant: variant ? `${variant.size||''} ${variant.colour||''}`.trim() : '', qty
        }]);
      }
    },
    remove(key) { set('cart', _state.cart.filter(i => i.key !== key)); },
    updateQty(key, qty) {
      if (qty <= 0) return Cart.remove(key);
      const item = _state.cart.find(i => i.key === key);
      if (item) { item.qty = qty; set('cart', [..._state.cart]); }
    },
    clear() { set('cart', []); }
  };

  const Wishlist = {
    has(id) { return _state.wishlist.includes(id); },
    toggle(id) {
      const has = _state.wishlist.includes(id);
      set('wishlist', has ? _state.wishlist.filter(x=>x!==id) : [..._state.wishlist, id]);
      return !has;
    }
  };

  return { get, set, on, isLoggedIn, Cart, Wishlist };
})();
window.State = State;
