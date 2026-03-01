const Navbar = (() => {
  function render() {
    const isAdmin = State.get('user')?.role !== 'customer' && State.get('user')?.role;
    return `
<div class="topbar">🚚 Free delivery on orders over R500 &nbsp;|&nbsp; <a href="/suggest">Can't find what you need? Suggest a product →</a></div>
<nav class="navbar">
  <div class="navbar__inner">
    <a href="/" class="navbar__logo" data-link>
      <div class="navbar__logo-icon">⭐</div>
      <div class="navbar__logo-text">Brave <span>&</span> Bright</div>
    </a>
    <div class="navbar__search">
      <span class="navbar__search-icon">🔍</span>
      <input type="text" id="nav-search" placeholder="Search baby products..." autocomplete="off">
    </div>
    <div class="navbar__actions">
      ${State.isLoggedIn() ? `
        <button class="navbar__btn" id="nav-notify"><span class="icon">🔔</span><span>Alerts</span></button>
        <a href="/account" class="navbar__btn" data-link><span class="icon">👤</span><span>${State.get('user')?.firstName||'Account'}</span></a>
        ${isAdmin ? `<a href="/admin" class="navbar__btn" data-link><span class="icon">⚙️</span><span>Admin</span></a>` : ''}
      ` : `
        <a href="/login" class="navbar__btn" data-link><span class="icon">👤</span><span>Login</span></a>
      `}
      <button class="navbar__btn navbar__cart" id="nav-cart-btn">
        🛒 Cart <span class="navbar__cart-count" id="cart-count">0</span>
      </button>
    </div>
  </div>
</nav>
<div class="catbar"><div class="catbar__inner" id="catbar-pills"></div></div>`;
  }

  function init() {
    const el = document.getElementById('navbar-mount');
    if (el) el.innerHTML = render();
    updateCartCount();
    loadCategories();
    bindEvents();
  }

  function updateCartCount() {
    const el = document.getElementById('cart-count');
    if (el) el.textContent = State.Cart.count;
  }

  async function loadCategories() {
    const bar = document.getElementById('catbar-pills');
    if (!bar) return;
    bar.innerHTML = `<button class="catbar__pill active" data-link href="/shop">All</button>`;
    try {
      const cats = await API.categories();
      cats.slice(0,10).forEach(c => {
        bar.innerHTML += `<button class="catbar__pill" data-cat="${c.id}" onclick="Router.go('/shop?category=${c.id}')">${c.icon||''} ${c.name}</button>`;
      });
    } catch(e) {}
  }

  function bindEvents() {
    State.on('cart', updateCartCount);

    const cartBtn = document.getElementById('nav-cart-btn');
    if (cartBtn) cartBtn.addEventListener('click', () => CartDrawer.open());

    const search = document.getElementById('nav-search');
    if (search) {
      let timer;
      search.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (search.value.length > 1) Router.go('/shop?q=' + encodeURIComponent(search.value));
        }, 500);
      });
      search.addEventListener('keydown', e => {
        if (e.key === 'Enter') Router.go('/shop?q=' + encodeURIComponent(search.value));
      });
    }
  }

  return { init, updateCartCount };
})();
window.Navbar = Navbar;
