async function renderShop({ query }) {
  const app = document.getElementById('app');
  const categoryId = query.get('category') || '';
  const section = query.get('section') || '';
  const q = query.get('q') || '';
  const sort = query.get('sort') || 'createdAt';
  const order = query.get('order') || 'DESC';

  app.innerHTML = `
    <div class="listing-layout">
      <aside class="filter-panel">
        <div class="filter-panel__title">🎛 Filter</div>
        <div class="filter-section">
          <div class="filter-section__label">Category</div>
          <div id="cat-filters" class="filter-tags"></div>
        </div>
        <div class="filter-section">
          <div class="filter-section__label">Price Range</div>
          <div class="price-range">
            <input class="form-input" type="number" id="min-price" placeholder="Min" style="width:90px">
            <span style="color:var(--mid)">—</span>
            <input class="form-input" type="number" id="max-price" placeholder="Max" style="width:90px">
          </div>
        </div>
        <div class="filter-section">
          <div class="filter-section__label">Age Group</div>
          <div class="filter-tags">
            ${['Newborn','0–3m','3–6m','6–12m','1–2yr','2–3yr','3–5yr','5–6yr'].map(a=>
              `<button class="filter-tag" onclick="applyFilter('ageRange','${a}',this)">${a}</button>`).join('')}
          </div>
        </div>
        <div class="filter-section">
          <div class="filter-section__label">Gender</div>
          <div class="filter-tags">
            ${['Boys','Girls','Unisex'].map(g=>
              `<button class="filter-tag" onclick="applyFilter('gender','${g.toLowerCase()}',this)">${g}</button>`).join('')}
          </div>
        </div>
        <div style="margin-top:16px">
          <button class="btn btn-outline btn-block" onclick="clearFilters()">Clear All Filters</button>
        </div>
      </aside>
      <main>
        <div class="listing-toolbar">
          <div class="listing-count" id="listing-count">Loading products...</div>
          <div style="display:flex;gap:10px;align-items:center">
            <select class="sort-select" id="sort-sel" onchange="changeSort(this.value)">
              <option value="createdAt-DESC">Newest First</option>
              <option value="salesCount-DESC">Best Selling</option>
              <option value="price-ASC">Price: Low → High</option>
              <option value="price-DESC">Price: High → Low</option>
              <option value="avgRating-DESC">Top Rated</option>
            </select>
          </div>
        </div>
        <div class="products-grid" id="products-grid"></div>
        <div id="pagination-wrap" style="text-align:center;margin-top:32px"></div>
      </main>
    </div>`;

  const activeFilters = { categoryId, section, q, minPrice:'', maxPrice:'', ageRange:'', gender:'' };
  let currentPage = 1;

  async function load() {
    const grid = document.getElementById('products-grid');
    const countEl = document.getElementById('listing-count');
    grid.innerHTML = Array(8).fill(`<div class="skeleton" style="height:320px;border-radius:20px"></div>`).join('');
    try {
      const params = {};
      if (activeFilters.categoryId) params.category = activeFilters.categoryId;
      if (activeFilters.q) params.search = activeFilters.q;
      if (activeFilters.minPrice) params.minPrice = activeFilters.minPrice;
      if (activeFilters.maxPrice) params.maxPrice = activeFilters.maxPrice;
      if (activeFilters.ageRange) params.ageRange = activeFilters.ageRange;
      if (activeFilters.gender) params.gender = activeFilters.gender;
      params.sort = sort; params.order = order;
      params.page = currentPage; params.limit = 24;

      const res = await API.products(params);
      const items = res.data || res;
      const total = res.pagination?.total || items.length;
      countEl.textContent = `${total} product${total!==1?'s':''} found`;
      grid.innerHTML = items.length ? items.map(p => renderProductCard(p)).join('') :
        `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--mid)"><div style="font-size:60px">🔍</div><h3>No products found</h3><p>Try adjusting your filters</p></div>`;

      if (res.pagination && res.pagination.totalPages > 1) {
        const p = res.pagination;
        let pages = '';
        for (let i=1; i<=p.totalPages; i++) {
          pages += `<button class="btn ${i===p.page?'btn-coral':'btn-ghost'} btn-sm" onclick="goPage(${i})" style="min-width:38px">${i}</button>`;
        }
        document.getElementById('pagination-wrap').innerHTML = `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${pages}</div>`;
      }
    } catch(e) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--soft)"><div style="font-size:60px">⚠️</div><p>Could not load products. Please try again.</p></div>`;
    }
  }

  // Load categories into filter
  try {
    const cats = await API.categories();
    document.getElementById('cat-filters').innerHTML = cats.map(c =>
      `<button class="filter-tag ${c.id===categoryId?'active':''}" onclick="applyFilter('categoryId','${c.id}',this)">${c.icon||''} ${c.name}</button>`
    ).join('');
  } catch(e) {}

  window.applyFilter = (key, val, btn) => {
    document.querySelectorAll(`.filter-section .filter-tag`).forEach(b => { if(b.parentNode === btn.parentNode) b.classList.remove('active'); });
    btn.classList.toggle('active');
    activeFilters[key] = btn.classList.contains('active') ? val : '';
    currentPage = 1; load();
  };
  window.clearFilters = () => {
    Object.keys(activeFilters).forEach(k => activeFilters[k]='');
    document.querySelectorAll('.filter-tag').forEach(b=>b.classList.remove('active'));
    currentPage = 1; load();
  };
  window.changeSort = (val) => {
    const [s,o] = val.split('-');
    Router.go(`/shop?sort=${s}&order=${o}`);
  };
  window.goPage = (n) => { currentPage = n; load(); window.scrollTo(0,200); };

  load();
}

Router.register('/shop', renderShop);
