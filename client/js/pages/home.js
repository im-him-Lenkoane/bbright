async function renderHome() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div id="hero-section"></div>
    <div class="ad-banner">
      <div class="ad-banner__inner">
        <div><div class="ad-banner__text">🎉 Join thousands of happy families!</div><div class="ad-banner__sub">Earn loyalty points with every purchase</div></div>
        <div class="ad-banner__badges">
          <span class="ad-badge">🚚 Fast Delivery</span>
          <span class="ad-badge">💯 Quality Guaranteed</span>
          <span class="ad-badge">🏷️ Best Prices</span>
          <span class="ad-badge">💛 Loyalty Rewards</span>
        </div>
      </div>
    </div>
    <div class="cat-collapse"><div class="cat-collapse__header" onclick="toggleCatCollapse(this)"><div class="cat-collapse__title">📂 Browse by Category</div><div class="cat-collapse__arrow">▼</div></div><div class="cat-collapse__body" id="cat-body"><div class="cat-grid" id="cat-grid"></div></div></div>
    <div id="sections-wrap"></div>
    <div class="trust-strip">
      <div class="trust-strip__inner">
        <div class="trust-item"><div class="trust-item__icon">🚚</div><div><span class="trust-item__label">Fast Delivery</span><span class="trust-item__sub">Free on orders over R500</span></div></div>
        <div class="trust-item"><div class="trust-item__icon">💯</div><div><span class="trust-item__label">Quality Promise</span><span class="trust-item__sub">Every product hand-picked</span></div></div>
        <div class="trust-item"><div class="trust-item__icon">🔒</div><div><span class="trust-item__label">Secure Checkout</span><span class="trust-item__sub">SSL encrypted payments</span></div></div>
        <div class="trust-item"><div class="trust-item__icon">💛</div><div><span class="trust-item__label">Earn Rewards</span><span class="trust-item__sub">Points on every purchase</span></div></div>
      </div>
    </div>`;

  initHero();
  loadCategories();
  loadSections();
}

function initHero() {
  const slides = BB.HERO_SLIDES;
  let cur = 0;
  const el = document.getElementById('hero-section');
  el.innerHTML = `
    <div class="hero">
      ${slides.map((s,i) => `
        <div class="hero__slide ${s.bg} ${i===0?'active':''}" data-idx="${i}">
          <div class="hero__content">
            <div class="hero__text">
              <span class="hero__tag">${s.tag}</span>
              <h1 class="hero__title">${s.title}</h1>
              <p class="hero__sub">${s.sub}</p>
              <a href="${s.link}" class="btn btn-primary btn-lg" data-link>${s.cta} →</a>
            </div>
            <div class="hero__visual">${s.emoji}</div>
          </div>
        </div>`).join('')}
      <div class="hero__dots">${slides.map((_,i)=>`<div class="hero__dot ${i===0?'active':''}" onclick="goSlide(${i})"></div>`).join('')}</div>
      <button class="hero__arrow hero__arrow-prev" onclick="heroNav(-1)">‹</button>
      <button class="hero__arrow hero__arrow-next" onclick="heroNav(1)">›</button>
    </div>`;

  const interval = setInterval(() => heroNav(1), 4500);
  window._heroInterval = interval;

  window.goSlide = (n) => {
    clearInterval(window._heroInterval);
    document.querySelectorAll('.hero__slide').forEach((s,i) => s.classList.toggle('active', i===n));
    document.querySelectorAll('.hero__dot').forEach((d,i) => d.classList.toggle('active', i===n));
    cur = n;
  };
  window.heroNav = (dir) => {
    goSlide((cur + dir + slides.length) % slides.length);
  };
}

async function loadCategories() {
  const grid = document.getElementById('cat-grid');
  if (!grid) return;
  try {
    const cats = await API.categories();
    grid.innerHTML = cats.map(c => `
      <div class="cat-tile" onclick="Router.go('/shop?category=${c.id}')">
        <div class="cat-tile__icon">${c.icon||'📦'}</div>
        <div class="cat-tile__name">${c.name}</div>
      </div>`).join('');
  } catch(e) {
    grid.innerHTML = ['👶','👕','🧸','🎒','🍼','🛏','🚗','🧴'].map((e,i)=>`<div class="cat-tile"><div class="cat-tile__icon">${e}</div></div>`).join('');
  }
}

async function loadSections() {
  const wrap = document.getElementById('sections-wrap');
  if (!wrap) return;
  const sectionDefs = [
    { key: 'trending', title: '🔥 Trending Now', sub: 'What everyone is buying' },
    { key: 'newborns', title: '👶 For Newborns',  sub: 'Essentials for your newest arrival' },
    { key: 'new',      title: '✨ New Arrivals',   sub: 'Just landed in store' },
    { key: 'hot',      title: '⭐ Hot Picks',      sub: 'Our top-rated products' },
    { key: 'motorists',title: '🚗 For Motorists',  sub: 'Safe travels with baby' }
  ];
  const dummy = Array(4).fill(null).map((_,i) => ({
    id: 'demo'+i, name: ['Baby Onesie Set','Plush Teddy Bear','Car Seat Cushion','Feeding Bottle'][i],
    price: [249,189,599,99][i], avgRating: 4.5, reviewCount: [12,34,8,56][i],
    images: [], sectionTag: 'trending', status: 'active'
  }));
  try {
    const featured = await API.featured();
    sectionDefs.forEach(sec => {
      const items = featured[sec.key] || [];
      if (!items.length) return;
      wrap.innerHTML += renderSection(sec.title, sec.sub, items, '/shop?section='+sec.key);
    });
  } catch(e) {
    // Show demo data if API fails
    wrap.innerHTML = sectionDefs.slice(0,2).map(sec => renderSection(sec.title, sec.sub, dummy, '/shop')).join('');
  }
}

function renderSection(title, sub, items, link) {
  return `
    <div class="section fade-up">
      <div class="section__head">
        <div><h2 class="section__title">${title}</h2><p style="color:var(--mid);font-size:14px">${sub}</p></div>
        <a href="${link}" class="btn btn-outline btn-sm" data-link>View All →</a>
      </div>
      <div class="products-grid">${items.map(p => renderProductCard(p)).join('')}</div>
    </div>`;
}

window.toggleCatCollapse = (header) => {
  const body = document.getElementById('cat-body');
  const arrow = header.querySelector('.cat-collapse__arrow');
  body.classList.toggle('open');
  arrow.classList.toggle('open');
};

Router.register('/', () => { renderHome(); });
