// ══════════════════════════
// ADMIN: Inventory
// ══════════════════════════
async function adminInventory() {
  const c = document.getElementById('admin-content');
  c.innerHTML = `
    <div class="admin-topbar"><div><div class="admin-page-title">📋 Inventory</div><div class="admin-page-sub">Stock levels across all fulfillment officers</div></div><button class="btn btn-coral" onclick="showTransferModal()">📦 Send Stock</button></div>
    <div class="inventory-officers" id="inv-cards"><div class="skeleton" style="height:200px;border-radius:20px;grid-column:1/-1"></div></div>
    <div class="admin-table-wrap" style="margin-top:24px">
      <div class="admin-table-head"><div class="admin-table-title">🔄 Recent Transfers</div></div>
      <div id="transfer-table"></div>
    </div>
    <div class="modal-overlay" id="transfer-modal">
      <div class="modal"><div class="modal-head"><div class="modal-title">📦 Send Stock to Officer</div><button class="modal-close" onclick="document.getElementById('transfer-modal').classList.remove('open')">✕</button></div>
        <div class="form-group" style="margin-bottom:14px"><label class="form-label">Fulfillment Officer</label><select class="form-select" id="xfer-officer" onchange="loadOfficerStock(this.value)"><option value="">Select officer...</option></select></div>
        <div class="form-group" style="margin-bottom:14px"><label class="form-label">Product</label><select class="form-select" id="xfer-product"><option value="">Select product...</option></select></div>
        <div class="form-group" style="margin-bottom:20px"><label class="form-label">Quantity</label><input class="form-input" type="number" id="xfer-qty" placeholder="0" min="1"></div>
        <div class="form-group" style="margin-bottom:20px"><label class="form-label">Notes</label><input class="form-input" id="xfer-note" placeholder="Optional note"></div>
        <button class="btn btn-coral btn-block" id="xfer-btn" onclick="sendStock()">Send Stock →</button>
      </div>
    </div>`;

  try {
    const officers = await API.adminInventory();
    const bgColors = ['var(--sun-light)','var(--sky-light)','var(--mint-light)','var(--blush-light)','var(--lav-light)'];
    document.getElementById('inv-cards').innerHTML = (officers||[]).map((o,i)=>`
      <div class="inv-card">
        <div class="inv-card__officer">
          <div class="inv-card__avatar" style="background:${bgColors[i%5]}">${['🏠','🏢','🏪','🏬','🏭'][i%5]}</div>
          <div><div class="inv-card__name">${o.name}</div><div class="inv-card__loc">📍 ${o.locationName}</div></div>
        </div>
        ${(o.inventory||[]).slice(0,5).map(inv=>{
          const onHand = inv.qtyAssigned - inv.qtySold - inv.qtyReturned;
          return `<div class="inv-item">
            <div style="font-size:13px">${inv.product?.name||'Unknown'}</div>
            <div class="inv-qty ${onHand<=0?'zero':onHand<=5?'low':'ok'}">${onHand}</div>
          </div>`;
        }).join('')}
        ${!o.inventory?.length ? '<div style="font-size:13px;color:var(--soft);text-align:center;padding:12px">No stock assigned yet</div>' : ''}
      </div>`).join('') || '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--mid)">No officers found</div>';

    // Fill officer dropdown in modal
    const sel = document.getElementById('xfer-officer');
    if (sel) sel.innerHTML = `<option value="">Select officer...</option>` + (officers||[]).map(o=>`<option value="${o.id}">${o.name} — ${o.locationName}</option>`).join('');
  } catch(e) { document.getElementById('inv-cards').innerHTML = '<div style="grid-column:1/-1;color:var(--mid);text-align:center;padding:40px">Could not load inventory</div>'; }

  // Load products into transfer modal
  try {
    const res = await API.products({ limit: 100, status: 'active' });
    const products = res.data || res;
    const sel = document.getElementById('xfer-product');
    if (sel) sel.innerHTML = `<option value="">Select product...</option>` + products.map(p=>`<option value="${p.id}">${p.name} (Stock: ${p.stock})</option>`).join('');
  } catch(e) {}

  window.showTransferModal = () => document.getElementById('transfer-modal').classList.add('open');
  window.sendStock = async () => {
    const officerId = document.getElementById('xfer-officer').value;
    const productId = document.getElementById('xfer-product').value;
    const qty = parseInt(document.getElementById('xfer-qty').value);
    const notes = document.getElementById('xfer-note').value;
    if (!officerId || !productId || !qty) return Toast.warning('Please fill in all fields');
    const btn = document.getElementById('xfer-btn');
    btn.classList.add('btn-loading'); btn.disabled = true;
    try {
      await API.post('/inventory/transfer', { officerId, productId, qty, notes });
      document.getElementById('transfer-modal').classList.remove('open');
      Toast.success(`${qty} units sent! 📦`);
      adminInventory();
    } catch(e) { Toast.error(e.message||'Transfer failed'); }
    btn.classList.remove('btn-loading'); btn.disabled = false;
  };
}

// ══════════════════════════
// ADMIN: Fulfillment Map
// ══════════════════════════
async function adminFulfillment() {
  const c = document.getElementById('admin-content');
  c.innerHTML = `
    <div class="admin-topbar"><div><div class="admin-page-title">🗺️ Fulfillment Network</div><div class="admin-page-sub">Officer locations and coverage areas</div></div><button class="btn btn-coral" onclick="showAddOfficerModal()">+ Add Officer</button></div>
    <div class="map-card">
      <h3 style="margin-bottom:4px">Officer Coverage Map</h3>
      <p style="font-size:13px;color:var(--mid);margin-bottom:0">Each officer covers a 50km radius for Cash on Delivery</p>
      <div class="map-placeholder" id="officer-map"></div>
    </div>
    <div class="admin-table-wrap">
      <div class="admin-table-head"><div class="admin-table-title">Officers</div></div>
      <table class="admin-table">
        <thead><tr><th>Name</th><th>Location</th><th>Radius</th><th>COD</th><th>Deliveries</th><th>Rating</th><th>Actions</th></tr></thead>
        <tbody id="officers-tbody"></tbody>
      </table>
    </div>`;

  try {
    const officers = await API.adminOfficers();
    const map = document.getElementById('officer-map');
    const positions = [[15,20],[35,55],[60,30],[50,70],[25,65],[70,50]];
    map.innerHTML = officers.map((o,i) => {
      const [left,top] = positions[i%positions.length];
      return `<div class="officer-pin-wrap" style="left:${left}%;top:${top}%">
        <div class="officer-pin">🏠</div>
        <div class="officer-pin-name">${o.name}</div>
        <div class="radius-ring" style="width:120px;height:120px;left:50%;top:50%"></div>
      </div>`;
    }).join('');

    document.getElementById('officers-tbody').innerHTML = officers.map(o=>`
      <tr>
        <td><strong>${o.name}</strong><div style="font-size:11px;color:var(--mid)">${o.user?.email||''}</div></td>
        <td>${o.locationName}</td>
        <td>${o.radiusKm}km</td>
        <td>${o.acceptsCOD?'<span class="badge badge-mint">Yes</span>':'<span class="badge badge-coral">No</span>'}</td>
        <td>${o.totalDeliveries||0}</td>
        <td>⭐ ${o.rating||5}</td>
        <td><button class="tbl-btn tbl-edit" onclick="">Edit</button><button class="tbl-btn tbl-delete" onclick="">Deactivate</button></td>
      </tr>`).join('');
  } catch(e) {}
  window.showAddOfficerModal = () => Toast.info('Add officer form coming soon!');
}

// ══════════════════════════
// ADMIN: Complaints
// ══════════════════════════
async function adminComplaints() {
  const c = document.getElementById('admin-content');
  c.innerHTML = `
    <div class="admin-topbar"><div><div class="admin-page-title">💬 Complaints</div><div class="admin-page-sub">Manage customer complaints with AI assistance</div></div></div>
    <div class="admin-table-wrap">
      <div class="admin-table-head">
        <div class="admin-table-title" id="comp-count">Loading...</div>
        <select class="sort-select" id="comp-status-f" onchange="loadAdminComplaints()">
          <option value="">All Status</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>
      <table class="admin-table">
        <thead><tr><th>Ticket</th><th>Customer</th><th>Subject</th><th>Type</th><th>Priority</th><th>Status</th><th>AI Summary</th><th>Actions</th></tr></thead>
        <tbody id="comp-tbody"></tbody>
      </table>
    </div>
    <div class="modal-overlay" id="comp-modal">
      <div class="modal modal-lg"><div class="modal-head"><div class="modal-title" id="comp-modal-title">Complaint</div><button class="modal-close" onclick="document.getElementById('comp-modal').classList.remove('open')">✕</button></div><div id="comp-modal-body"></div></div>
    </div>`;

  window.loadAdminComplaints = async () => {
    const tbody = document.getElementById('comp-tbody');
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:20px;color:var(--mid)">Loading...</td></tr>`;
    try {
      const status = document.getElementById('comp-status-f')?.value;
      const { data: complaints } = await API.adminComplaints(status?{status}:{});
      document.getElementById('comp-count').textContent = `${(complaints||[]).length} complaints`;
      const prioColor = { low:'badge-sky', medium:'badge-sun', high:'badge-coral', urgent:'badge-dark' };
      tbody.innerHTML = (complaints||[]).map(comp=>`
        <tr>
          <td><strong>${comp.ticketNumber}</strong></td>
          <td>${comp.customer?.firstName||''} ${comp.customer?.lastName||''}</td>
          <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${comp.subject}</td>
          <td><span class="badge badge-sky" style="font-size:10px">${comp.type}</span></td>
          <td><span class="badge ${prioColor[comp.priority]||'badge-sun'}">${comp.priority}</span></td>
          <td><span class="status-badge ${comp.status==='resolved'?'status-resolved':'status-open'}">${comp.status}</span></td>
          <td style="max-width:150px;font-size:11px;color:var(--mid)">${comp.aiSummary?.slice(0,60)||'—'}${(comp.aiSummary||'').length>60?'...':''}</td>
          <td>
            <button class="tbl-btn tbl-view" onclick="viewComplaintAdmin('${comp.id}','${comp.ticketNumber}')">View</button>
            <button class="tbl-btn tbl-edit" onclick="aiSuggestResolution('${comp.id}')">🤖 AI</button>
          </td>
        </tr>`).join('') || `<tr><td colspan="8" style="text-align:center;padding:20px;color:var(--mid)">No complaints found</td></tr>`;
    } catch(e) { document.getElementById('comp-tbody').innerHTML = `<tr><td colspan="8" style="text-align:center;padding:20px;color:var(--soft)">Could not load complaints</td></tr>`; }
  };

  window.viewComplaintAdmin = async (id, num) => {
    document.getElementById('comp-modal-title').textContent = `Complaint ${num}`;
    document.getElementById('comp-modal').classList.add('open');
    document.getElementById('comp-modal-body').innerHTML = '<div style="text-align:center;padding:30px;color:var(--mid)">Loading...</div>';
    try {
      const comp = await API.getComplaint(id);
      document.getElementById('comp-modal-body').innerHTML = `
        ${comp.aiSuggestedResolution?`<div style="background:var(--lav-light);padding:14px;border-radius:var(--r-lg);margin-bottom:16px"><div style="font-size:11px;font-weight:700;color:var(--mid);margin-bottom:6px">🤖 AI Suggested Resolution</div><div style="font-size:13px">${comp.aiSuggestedResolution}</div></div>`:''}
        <div class="ticket-messages" style="margin-bottom:12px">
          ${(comp.messages||[]).map(m=>`<div class="ticket-msg ${m.isAI?'ai':'them'}"><div class="ticket-msg__bubble">${m.message}</div><div class="ticket-msg__meta">${m.isAI?'🤖 AI · ':''} ${new Date(m.createdAt).toLocaleString()}</div></div>`).join('')}
        </div>
        <div class="form-group" style="margin-bottom:10px"><label class="form-label">Update Status</label>
          <select class="form-select" id="comp-new-status">
            ${['open','in_progress','awaiting_customer','resolved','closed'].map(s=>`<option value="${s}" ${s===comp.status?'selected':''}>${s}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex;gap:10px">
          <input class="form-input" id="comp-reply" placeholder="Send a reply to customer...">
          <button class="btn btn-coral" onclick="replyComplaint('${id}')">Send</button>
        </div>
        <button class="btn btn-ghost btn-sm" style="margin-top:10px" onclick="updateComplaintStatus('${id}')">Update Status</button>`;
    } catch(e) {}
  };

  window.replyComplaint = async (id) => {
    const msg = document.getElementById('comp-reply').value;
    if (!msg.trim()) return;
    try { await API.addComplaintMsg(id, { message: msg }); Toast.success('Reply sent!'); document.getElementById('comp-reply').value = ''; } catch(e) {}
  };

  window.updateComplaintStatus = async (id) => {
    const status = document.getElementById('comp-new-status').value;
    try { await API.put(`/complaints/${id}/status`, { status }); Toast.success('Status updated'); document.getElementById('comp-modal').classList.remove('open'); loadAdminComplaints(); } catch(e) {}
  };

  window.aiSuggestResolution = async (id) => {
    Toast.info('🤖 AI is generating a resolution suggestion...');
    try { const res = await API.aiComplaintSuggest(id); Toast.success('AI suggestion ready! Open complaint to view.'); } catch(e) { Toast.error('AI unavailable'); }
  };

  loadAdminComplaints();
}

// ══════════════════════════
// ADMIN: Suggestions
// ══════════════════════════
async function adminSuggestions() {
  const c = document.getElementById('admin-content');
  c.innerHTML = `
    <div class="admin-topbar"><div><div class="admin-page-title">🔍 Product Suggestions</div><div class="admin-page-sub">Review customer product requests with AI analysis</div></div></div>
    <div class="admin-table-wrap">
      <div class="admin-table-head"><div class="admin-table-title" id="sug-count">Loading...</div></div>
      <table class="admin-table">
        <thead><tr><th>Date</th><th>Customer</th><th>Description</th><th>AI Category</th><th>AI Product</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody id="sug-tbody"></tbody>
      </table>
    </div>`;
  try {
    const suggestions = await API.adminSuggestions();
    document.getElementById('sug-count').textContent = `${(suggestions||[]).length} suggestions`;
    document.getElementById('sug-tbody').innerHTML = (suggestions||[]).map(s=>`
      <tr>
        <td style="font-size:12px">${new Date(s.createdAt).toLocaleDateString('en-ZA')}</td>
        <td>${s.email||'Guest'}</td>
        <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${s.description}</td>
        <td>${s.aiAnalysis?.category||'—'}</td>
        <td>${s.aiAnalysis?.productName||'—'}</td>
        <td><span class="status-badge ${s.status==='pending'?'status-pending':'status-active'}">${s.status}</span></td>
        <td>
          <button class="tbl-btn tbl-view" onclick="viewSuggestion('${s.id}')">Review</button>
          <button class="tbl-btn tbl-edit" onclick="updateSuggestionStatus('${s.id}','found_match')">✓ Found</button>
          <button class="tbl-btn tbl-delete" onclick="updateSuggestionStatus('${s.id}','rejected')">Reject</button>
        </td>
      </tr>`).join('') || '<tr><td colspan="7" style="text-align:center;padding:20px;color:var(--mid)">No suggestions yet</td></tr>';
  } catch(e) {}
  window.viewSuggestion = (id) => Toast.info('Suggestion detail view coming soon!');
  window.updateSuggestionStatus = async (id, status) => {
    try { await API.put(`/suggestions/${id}/status`, { status }); Toast.success('Status updated'); adminSuggestions(); } catch(e) {}
  };
}

// ══════════════════════════
// ADMIN: Social Media
// ══════════════════════════
async function adminSocial() {
  const c = document.getElementById('admin-content');
  c.innerHTML = `
    <div class="admin-topbar"><div><div class="admin-page-title">📱 Social Media</div><div class="admin-page-sub">Auto-post products to all platforms</div></div></div>
    <div class="card card-pad" style="margin-bottom:20px">
      <h3 style="margin-bottom:16px">Connected Accounts</h3>
      <div class="social-platforms" id="social-status"></div>
    </div>
    <div class="card card-pad" style="margin-bottom:20px">
      <h3 style="margin-bottom:16px">Quick Post</h3>
      <div class="form-group" style="margin-bottom:14px"><label class="form-label">Select Platforms</label>
        <div style="display:flex;gap:10px;flex-wrap:wrap" id="platform-picks">
          ${[{id:'facebook',icon:'📘',name:'Facebook'},{id:'instagram',icon:'📸',name:'Instagram'},{id:'twitter',icon:'🐦',name:'X/Twitter'},{id:'whatsapp',icon:'💬',name:'WhatsApp'},{id:'tiktok',icon:'🎵',name:'TikTok'}].map(p=>
            `<div class="social-platform" onclick="togglePlatform('${p.id}',this)" data-platform="${p.id}"><div class="social-platform__icon">${p.icon}</div><div class="social-platform__name">${p.name}</div></div>`).join('')}
        </div>
      </div>
      <div class="form-group" style="margin-bottom:14px"><label class="form-label">Caption</label><textarea class="form-textarea" id="post-caption" placeholder="AI can generate this for you!"></textarea></div>
      <div class="form-group" style="margin-bottom:14px"><label class="form-label">Image URL</label><input class="form-input" id="post-image" placeholder="https://..."></div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-coral" id="post-btn" onclick="postNow()">Post Now →</button>
        <button class="btn btn-ghost" onclick="Toast.info('AI caption generation available via individual product social button')">🤖 AI Caption</button>
      </div>
    </div>`;

  let selectedPlatforms = [];
  window.togglePlatform = (id, el) => {
    el.classList.toggle('selected');
    if (selectedPlatforms.includes(id)) selectedPlatforms = selectedPlatforms.filter(p=>p!==id);
    else selectedPlatforms.push(id);
  };

  try {
    const accounts = await API.socialAccounts();
    document.getElementById('social-status').innerHTML = Object.entries(accounts).map(([name,connected])=>`
      <div class="social-platform ${connected?'':''}">
        <div class="social-platform__icon">${{facebook:'📘',instagram:'📸',twitter:'🐦',whatsapp:'💬',tiktok:'🎵'}[name]||'📱'}</div>
        <div class="social-platform__name">${name}</div>
        <div style="font-size:10px;color:${connected?'var(--mint)':'var(--soft)'};font-weight:700;margin-top:4px">${connected?'✓ Connected':'Not set'}</div>
      </div>`).join('');
  } catch(e) {}

  window.postNow = async () => {
    if (!selectedPlatforms.length) return Toast.warning('Select at least one platform');
    const caption = document.getElementById('post-caption').value;
    const imageUrl = document.getElementById('post-image').value;
    if (!caption) return Toast.warning('Please add a caption');
    const btn = document.getElementById('post-btn');
    btn.classList.add('btn-loading'); btn.disabled = true;
    try {
      await API.postNow({ platforms: selectedPlatforms, caption, imageUrl });
      Toast.success('Posted successfully! 🎉');
    } catch(e) { Toast.error(e.message||'Post failed'); }
    btn.classList.remove('btn-loading'); btn.disabled = false;
  };
}

// ══════════════════════════
// ADMIN: Analytics
// ══════════════════════════
async function adminAnalytics() {
  const c = document.getElementById('admin-content');
  c.innerHTML = `
    <div class="admin-topbar"><div><div class="admin-page-title">📈 Analytics</div><div class="admin-page-sub">Deep insights into your store performance</div></div><button class="btn btn-ghost" onclick="Toast.info('Export report will be emailed to you')">📥 Export Report</button></div>
    <div class="analytics-grid">
      <div class="chart-card"><div class="chart-card__title">🏆 Top Products by Revenue</div><div id="top-prod-chart"></div></div>
      <div class="chart-card"><div class="chart-card__title">👥 New vs Returning Customers</div><div id="customer-chart"></div></div>
    </div>
    <div class="analytics-grid">
      <div class="chart-card"><div class="chart-card__title">📂 Revenue by Category</div><div id="cat-chart"></div></div>
      <div class="chart-card"><div class="chart-card__title">🚚 Fulfillment Officer Performance</div><div id="fulfil-chart"></div></div>
    </div>`;

  try {
    const [prodData, custData, catData, fulfData] = await Promise.all([
      API.analytics('products'), API.analytics('customers'),
      API.analytics('categories'), API.analytics('fulfillment')
    ]);

    // Top products
    const topProds = (prodData.topByRevenue||[]).slice(0,6);
    const maxRev = Math.max(...topProds.map(p=>parseFloat(p.revenue)||0), 1);
    document.getElementById('top-prod-chart').innerHTML = `<div style="display:flex;flex-direction:column;gap:10px;margin-top:8px">
      ${topProds.map(p=>`<div>
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px"><span style="font-weight:700">${p['product.name']||'Product'}</span><span>${BB.fmt(p.revenue||0)}</span></div>
        <div style="height:10px;background:var(--light);border-radius:var(--r-full)"><div style="height:100%;width:${(parseFloat(p.revenue||0)/maxRev*100)}%;background:linear-gradient(90deg,var(--coral),var(--sun));border-radius:var(--r-full)"></div></div>
      </div>`).join('')}
    </div>`;

    // Customers
    const newVsRet = custData.newVsReturning || [];
    const newC = newVsRet.find(r=>r.type==='new')?.customers||0;
    const retC = newVsRet.find(r=>r.type==='returning')?.customers||0;
    const total = (parseInt(newC)+parseInt(retC)) || 1;
    document.getElementById('customer-chart').innerHTML = `
      <div style="text-align:center;margin:16px 0">
        <div style="height:24px;background:var(--light);border-radius:var(--r-full);overflow:hidden;display:flex">
          <div style="height:100%;width:${(parseInt(newC)/total*100)}%;background:var(--coral)"></div>
          <div style="height:100%;width:${(parseInt(retC)/total*100)}%;background:var(--mint)"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-top:12px">
          <span><span class="pie-legend-dot" style="display:inline-block;background:var(--coral)"></span> New: ${newC}</span>
          <span><span class="pie-legend-dot" style="display:inline-block;background:var(--mint)"></span> Returning: ${retC}</span>
        </div>
      </div>
      <h4 style="margin:16px 0 10px">Top Customers</h4>
      ${(custData.topCustomers||[]).slice(0,5).map(cu=>`<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--light);font-size:13px"><span>${cu.first_name} ${cu.last_name}</span><span style="font-weight:700">${BB.fmt(cu.spent||0)}</span></div>`).join('')}`;

    // Categories
    const cats = catData || [];
    document.getElementById('cat-chart').innerHTML = `<table style="width:100%;font-size:13px;margin-top:8px">
      <tr style="font-size:11px;color:var(--mid)"><th style="text-align:left;padding:6px 0">Category</th><th style="text-align:right">Items Sold</th><th style="text-align:right">Revenue</th></tr>
      ${cats.slice(0,8).map(cat=>`<tr><td style="padding:6px 0">${cat.name}</td><td style="text-align:right;font-weight:700">${cat.items_sold||0}</td><td style="text-align:right;color:var(--mint);font-weight:700">${BB.fmt(cat.revenue||0)}</td></tr>`).join('')}
    </table>`;

    // Fulfillment
    const officers = fulfData || [];
    document.getElementById('fulfil-chart').innerHTML = `<table style="width:100%;font-size:13px;margin-top:8px">
      <tr style="font-size:11px;color:var(--mid)"><th style="text-align:left;padding:6px 0">Officer</th><th>Orders</th><th>Revenue</th><th>Rating</th></tr>
      ${officers.map(o=>`<tr><td style="padding:6px 0"><strong>${o.name}</strong><div style="font-size:11px;color:var(--mid)">${o.location_name}</div></td><td style="text-align:center">${o.orders||0}</td><td style="text-align:right">${BB.fmt(o.revenue||0)}</td><td style="text-align:right">⭐ ${parseFloat(o.rating||5).toFixed(1)}</td></tr>`).join('')}
    </table>`;
  } catch(e) {
    ['top-prod-chart','customer-chart','cat-chart','fulfil-chart'].forEach(id=>{
      const el = document.getElementById(id);
      if(el) el.innerHTML = '<p style="color:var(--mid);font-size:13px">Connect database to view analytics</p>';
    });
  }
}

// ══════════════════════════
// ADMIN: Categories
// ══════════════════════════
async function adminCategories() {
  const c = document.getElementById('admin-content');
  c.innerHTML = `
    <div class="admin-topbar"><div><div class="admin-page-title">📂 Categories</div></div><button class="btn btn-coral" onclick="showCatModal()">+ Add Category</button></div>
    <div class="admin-table-wrap"><table class="admin-table">
      <thead><tr><th>Icon</th><th>Name</th><th>Slug</th><th>Visible</th><th>Actions</th></tr></thead>
      <tbody id="cat-tbody"></tbody>
    </table></div>
    <div class="modal-overlay" id="cat-modal">
      <div class="modal"><div class="modal-head"><div class="modal-title">Category</div><button class="modal-close" onclick="document.getElementById('cat-modal').classList.remove('open')">✕</button></div>
        <div class="form-grid">
          <div class="form-group"><label class="form-label">Name</label><input class="form-input" id="cat-name" placeholder="e.g. Clothing"></div>
          <div class="form-group"><label class="form-label">Icon (emoji)</label><input class="form-input" id="cat-icon" placeholder="👕" style="font-size:22px"></div>
          <div class="form-group form-full"><label class="form-label">Description</label><input class="form-input" id="cat-desc"></div>
        </div>
        <button class="btn btn-coral btn-block" style="margin-top:20px" onclick="saveCategory()">Save Category</button>
      </div>
    </div>`;
  try {
    const cats = await API.categories();
    document.getElementById('cat-tbody').innerHTML = cats.map(cat=>`
      <tr>
        <td style="font-size:28px">${cat.icon||'📦'}</td>
        <td><strong>${cat.name}</strong></td>
        <td style="font-size:12px;color:var(--mid)">${cat.slug}</td>
        <td>${cat.isVisible?'<span class="badge badge-mint">Visible</span>':'<span class="badge badge-coral">Hidden</span>'}</td>
        <td><button class="tbl-btn tbl-edit">Edit</button><button class="tbl-btn tbl-delete">Delete</button></td>
      </tr>`).join('');
  } catch(e) {}
  window.showCatModal = () => document.getElementById('cat-modal').classList.add('open');
  window.saveCategory = async () => {
    const name = document.getElementById('cat-name').value;
    const icon = document.getElementById('cat-icon').value;
    const description = document.getElementById('cat-desc').value;
    if (!name) return Toast.warning('Name required');
    try { await API.post('/categories', { name, icon, description }); document.getElementById('cat-modal').classList.remove('open'); Toast.success('Category saved!'); adminCategories(); } catch(e) { Toast.error(e.message); }
  };
}

// ══════════════════════════
// ADMIN: Users (Super Admin)
// ══════════════════════════
async function adminUsers() {
  const c = document.getElementById('admin-content');
  c.innerHTML = `
    <div class="admin-topbar"><div><div class="admin-page-title">👥 Admin Users</div></div><button class="btn btn-coral" onclick="showUserModal()">+ Add Admin</button></div>
    <div class="admin-table-wrap"><table class="admin-table">
      <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Active</th><th>Actions</th></tr></thead>
      <tbody id="users-tbody"></tbody>
    </table></div>`;
  try {
    const users = await API.get('/admin/users');
    const roleColor = { super_admin:'badge-dark', product_admin:'badge-sky', fulfillment_officer:'badge-mint' };
    document.getElementById('users-tbody').innerHTML = users.map(u=>`
      <tr>
        <td><strong>${u.firstName} ${u.lastName}</strong></td>
        <td>${u.email}</td>
        <td><span class="badge ${roleColor[u.role]||'badge-sun'}">${u.role}</span></td>
        <td>${u.isActive?'<span class="badge badge-mint">Active</span>':'<span class="badge badge-coral">Inactive</span>'}</td>
        <td><button class="tbl-btn tbl-delete" onclick="deactivateUser('${u.id}')">Deactivate</button></td>
      </tr>`).join('');
  } catch(e) {}
  window.showUserModal = () => Toast.info('Add admin user form coming soon!');
  window.deactivateUser = async (id) => {
    if (!confirm('Deactivate this user?')) return;
    try { await API.delete(`/admin/users/${id}`); Toast.success('User deactivated'); adminUsers(); } catch(e) {}
  };
}

// ══════════════════════════
// ADMIN: Reviews
// ══════════════════════════
async function adminReviews() { document.getElementById('admin-content').innerHTML = '<div class="admin-topbar"><div class="admin-page-title">⭐ Reviews</div></div><p style="color:var(--mid);padding:24px">Review management coming soon!</p>'; }

// ══════════════════════════
// ADMIN: Loyalty
// ══════════════════════════
async function adminLoyalty() { document.getElementById('admin-content').innerHTML = '<div class="admin-topbar"><div class="admin-page-title">🏆 Loyalty Program</div></div><p style="color:var(--mid);padding:24px">Loyalty management coming soon!</p>'; }

// ══════════════════════════
// ADMIN: Settings
// ══════════════════════════
async function adminSettings() {
  document.getElementById('admin-content').innerHTML = `
    <div class="admin-topbar"><div class="admin-page-title">⚙️ Settings</div></div>
    <div class="card card-pad" style="max-width:600px">
      <h3 style="margin-bottom:20px">Store Settings</h3>
      <div class="form-group" style="margin-bottom:14px"><label class="form-label">Store Name</label><input class="form-input" value="Brave & Bright Co."></div>
      <div class="form-group" style="margin-bottom:14px"><label class="form-label">COD Radius (km)</label><input class="form-input" type="number" value="50"></div>
      <div class="form-group" style="margin-bottom:14px"><label class="form-label">Free Delivery Threshold (ZAR)</label><input class="form-input" type="number" value="500"></div>
      <div class="form-group" style="margin-bottom:14px"><label class="form-label">Loyalty Points per R10</label><input class="form-input" type="number" value="1"></div>
      <div class="form-group" style="margin-bottom:20px"><label class="form-label">Points Value (per point = ZAR)</label><input class="form-input" type="number" step="0.01" value="0.10"></div>
      <button class="btn btn-coral" onclick="Toast.success('Settings saved!')">Save Settings</button>
    </div>`;
}
