async function adminProducts() {
  const c = document.getElementById('admin-content');
  c.innerHTML = `
    <div class="admin-topbar">
      <div><div class="admin-page-title">📦 Products</div><div class="admin-page-sub">Manage your product catalogue</div></div>
      <div class="admin-actions">
        <button class="btn btn-ghost btn-sm" onclick="showBulkImport()">📥 Bulk Import</button>
        <button class="btn btn-coral" onclick="showProductModal()">+ Add Product</button>
      </div>
    </div>
    <div class="admin-table-wrap">
      <div class="admin-table-head">
        <div class="admin-table-title" id="prod-count">Loading...</div>
        <div style="display:flex;gap:10px">
          <input class="form-input" id="prod-search" placeholder="Search products..." style="width:220px" oninput="searchProducts(this.value)">
          <select class="sort-select" id="prod-status" onchange="loadAdminProducts()">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="out_of_stock">Out of Stock</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>
      <table class="admin-table">
        <thead><tr><th>Product</th><th>SKU</th><th>Price</th><th>Stock</th><th>Status</th><th>Sales</th><th>Actions</th></tr></thead>
        <tbody id="prod-tbody"></tbody>
      </table>
    </div>
    <!-- Product Modal -->
    <div class="modal-overlay" id="prod-modal">
      <div class="modal modal-lg">
        <div class="modal-head">
          <div class="modal-title" id="prod-modal-title">Add Product</div>
          <button class="modal-close" onclick="closeProdModal()">✕</button>
        </div>
        <form id="prod-form" onsubmit="event.preventDefault();saveProduct()">
          <div class="form-grid">
            <div class="form-group form-full"><label class="form-label">Product Name *</label><input class="form-input" name="name" required placeholder="e.g. Soft Baby Onesie Set"></div>
            <div class="form-group"><label class="form-label">Category</label><select class="form-select" name="categoryId" id="prod-cat-sel"></select></div>
            <div class="form-group"><label class="form-label">Brand</label><input class="form-input" name="brand" placeholder="Brand name"></div>
            <div class="form-group"><label class="form-label">Price (ZAR) *</label><input class="form-input" type="number" step="0.01" name="price" required></div>
            <div class="form-group"><label class="form-label">Compare Price</label><input class="form-input" type="number" step="0.01" name="comparePrice"></div>
            <div class="form-group"><label class="form-label">Cost Price</label><input class="form-input" type="number" step="0.01" name="costPrice"></div>
            <div class="form-group"><label class="form-label">Stock Qty</label><input class="form-input" type="number" name="stock" value="0"></div>
            <div class="form-group"><label class="form-label">Low Stock Alert</label><input class="form-input" type="number" name="lowStockThreshold" value="5"></div>
            <div class="form-group"><label class="form-label">Status</label><select class="form-select" name="status"><option value="draft">Draft</option><option value="active">Active</option><option value="out_of_stock">Out of Stock</option></select></div>
            <div class="form-group"><label class="form-label">Section Tag</label><select class="form-select" name="sectionTag"><option value="none">None</option><option value="trending">🔥 Trending</option><option value="new">✨ New</option><option value="hot">⭐ Hot</option><option value="sale">🏷️ Sale</option></select></div>
            <div class="form-group"><label class="form-label">Age Range</label><input class="form-input" name="ageRange" placeholder="e.g. 0–6 months"></div>
            <div class="form-group"><label class="form-label">Gender</label><select class="form-select" name="gender"><option value="unisex">Unisex</option><option value="boys">Boys</option><option value="girls">Girls</option></select></div>
            <div class="form-group form-full"><label class="form-label">Short Description</label><input class="form-input" name="shortDescription" placeholder="One-line product summary"></div>
            <div class="form-group form-full"><label class="form-label">Full Description</label><textarea class="form-textarea" name="description" rows="4"></textarea></div>
            <div class="form-group form-full"><label class="form-label">Tags (comma-separated)</label><input class="form-input" name="tags" placeholder="soft, organic, newborn"></div>
          </div>
          <input type="hidden" name="id" id="prod-id-field">
          <div style="display:flex;gap:12px;margin-top:20px;justify-content:flex-end">
            <button type="button" class="btn btn-ghost" onclick="closeProdModal()">Cancel</button>
            <button type="submit" class="btn btn-coral" id="prod-save-btn">Save Product</button>
          </div>
        </form>
      </div>
    </div>`;

  // Load categories for select
  try {
    const cats = await API.categories();
    document.getElementById('prod-cat-sel').innerHTML = `<option value="">No Category</option>` + cats.map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
  } catch(e){}

  window.loadAdminProducts = async (search='') => {
    const tbody = document.getElementById('prod-tbody');
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:30px"><div class="skeleton" style="height:200px"></div></td></tr>`;
    try {
      const status = document.getElementById('prod-status')?.value;
      const params = { limit: 50 };
      if (status) params.status = status;
      if (search) params.search = search;
      const res = await API.products(params);
      const products = res.data || res;
      document.getElementById('prod-count').textContent = `${products.length} products`;
      tbody.innerHTML = products.map(p=>`
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:12px">
              <div style="width:44px;height:44px;border-radius:10px;background:var(--light);display:flex;align-items:center;justify-content:center;font-size:22px;overflow:hidden;flex-shrink:0">
                ${p.images?.[0]?.url ? `<img src="${p.images[0].url}" style="width:100%;height:100%;object-fit:cover">` : '👶'}
              </div>
              <div>
                <div style="font-weight:700;font-size:13px">${p.name}</div>
                <div style="font-size:11px;color:var(--mid)">${p.category?.name||''}</div>
              </div>
            </div>
          </td>
          <td style="font-size:12px;color:var(--mid)">${p.sku}</td>
          <td><strong>${BB.fmt(p.price)}</strong>${p.comparePrice?`<div style="font-size:11px;text-decoration:line-through;color:var(--soft)">${BB.fmt(p.comparePrice)}</div>`:''}</td>
          <td><span style="font-weight:700;color:${p.stock<=p.lowStockThreshold?'var(--coral)':'var(--mint)'}">${p.stock}</span></td>
          <td><span class="status-badge ${p.status==='active'?'status-active':p.status==='draft'?'status-draft':'status-oos'}">${p.status}</span></td>
          <td>${p.salesCount||0}</td>
          <td>
            <button class="tbl-btn tbl-edit" onclick="editProduct(${JSON.stringify(p).replace(/"/g,'&quot;')})">Edit</button>
            <button class="tbl-btn tbl-delete" onclick="archiveProduct('${p.id}','${p.name}')">Archive</button>
          </td>
        </tr>`).join('');
    } catch(e) { tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:20px;color:var(--mid)">Could not load products</td></tr>`; }
  };

  let searchTimer;
  window.searchProducts = (val) => { clearTimeout(searchTimer); searchTimer = setTimeout(()=>loadAdminProducts(val), 400); };

  window.showProductModal = () => {
    document.getElementById('prod-modal').classList.add('open');
    document.getElementById('prod-modal-title').textContent = 'Add Product';
    document.getElementById('prod-form').reset();
    document.getElementById('prod-id-field').value = '';
  };
  window.closeProdModal = () => document.getElementById('prod-modal').classList.remove('open');

  window.editProduct = (p) => {
    document.getElementById('prod-modal').classList.add('open');
    document.getElementById('prod-modal-title').textContent = 'Edit Product';
    const form = document.getElementById('prod-form');
    ['name','brand','price','comparePrice','costPrice','stock','lowStockThreshold','status','sectionTag','ageRange','gender','shortDescription','description'].forEach(k=>{
      if(form[k]) form[k].value = p[k]||'';
    });
    if(form['categoryId']) form['categoryId'].value = p.categoryId||'';
    if(form['tags']) form['tags'].value = (p.tags||[]).join(', ');
    document.getElementById('prod-id-field').value = p.id;
  };

  window.saveProduct = async () => {
    const form = document.getElementById('prod-form');
    const btn = document.getElementById('prod-save-btn');
    const id = document.getElementById('prod-id-field').value;
    const data = { name: form.name.value, brand: form.brand.value, price: form.price.value, comparePrice: form.comparePrice.value, costPrice: form.costPrice.value, stock: form.stock.value, lowStockThreshold: form.lowStockThreshold.value, status: form.status.value, sectionTag: form.sectionTag.value, ageRange: form.ageRange.value, gender: form.gender.value, shortDescription: form.shortDescription.value, description: form.description.value, categoryId: form.categoryId.value, tags: JSON.stringify(form.tags.value.split(',').map(t=>t.trim()).filter(Boolean)) };
    btn.classList.add('btn-loading'); btn.disabled = true;
    try {
      if (id) { await API.put(`/products/${id}`, data); Toast.success('Product updated!'); }
      else { await API.post('/products', data); Toast.success('Product created! ✅'); }
      closeProdModal(); loadAdminProducts();
    } catch(e) { Toast.error(e.message||'Could not save product'); }
    btn.classList.remove('btn-loading'); btn.disabled = false;
  };

  window.archiveProduct = async (id, name) => {
    if (!confirm(`Archive "${name}"?`)) return;
    try { await API.put(`/products/${id}/status`, { status: 'archived' }); Toast.success('Product archived'); loadAdminProducts(); }
    catch(e) { Toast.error(e.message); }
  };

  window.showBulkImport = () => Toast.info('Bulk import via CSV coming soon!');

  loadAdminProducts();
}
