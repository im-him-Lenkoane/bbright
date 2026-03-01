async function renderAccount() {
  if (!State.isLoggedIn()) return Router.go('/login?redirect=/account');
  const user = State.get('user');
  const app = document.getElementById('app');
  app.innerHTML = `
<div class="account-layout">
  <aside class="account-sidebar">
    <div class="account-sidebar__user">
      <div class="account-sidebar__avatar">${user.firstName?.charAt(0)||'U'}</div>
      <div class="account-sidebar__name">${user.firstName} ${user.lastName}</div>
      <div class="account-sidebar__email">${user.email}</div>
      <div class="account-sidebar__points">⭐ <span>${user.loyaltyPoints||0} loyalty points</span></div>
    </div>
    <nav class="account-nav">
      ${[
        { id:'orders',    icon:'📦', label:'My Orders' },
        { id:'wishlist',  icon:'❤️',  label:'Wishlist' },
        { id:'addresses', icon:'📍', label:'Addresses' },
        { id:'loyalty',   icon:'⭐',  label:'Loyalty Points' },
        { id:'complaints',icon:'💬', label:'My Complaints' },
        { id:'profile',   icon:'👤', label:'Profile Settings' },
      ].map(n=>`<div class="account-nav__item ${n.id==='orders'?'active':''}" onclick="switchPanel('${n.id}',this)"><span class="icon">${n.icon}</span>${n.label}</div>`).join('')}
      <div class="account-nav__item" onclick="logout()" style="color:var(--coral)"><span class="icon">🚪</span>Logout</div>
    </nav>
  </aside>
  <main class="account-content">
    <div class="account-panel active" id="panel-orders"></div>
    <div class="account-panel" id="panel-wishlist"></div>
    <div class="account-panel" id="panel-addresses"></div>
    <div class="account-panel" id="panel-loyalty"></div>
    <div class="account-panel" id="panel-complaints"></div>
    <div class="account-panel" id="panel-profile"></div>
  </main>
</div>`;

  loadOrders();

  window.switchPanel = (id, btn) => {
    document.querySelectorAll('.account-panel').forEach(p=>p.classList.remove('active'));
    document.querySelectorAll('.account-nav__item').forEach(n=>n.classList.remove('active'));
    document.getElementById('panel-'+id).classList.add('active');
    btn.classList.add('active');
    const loaders = { orders: loadOrders, wishlist: loadWishlist, addresses: loadAddresses, loyalty: loadLoyalty, complaints: loadComplaints, profile: loadProfile };
    loaders[id]?.();
  };

  window.logout = () => {
    State.set('token', null); State.set('user', null);
    Navbar.init(); Router.go('/');
    Toast.success('Logged out successfully');
  };
}

async function loadOrders() {
  const panel = document.getElementById('panel-orders');
  panel.innerHTML = `<h2 style="margin-bottom:20px">📦 My Orders</h2><div class="skeleton" style="height:200px;border-radius:20px"></div>`;
  try {
    const orders = await API.myOrders();
    const statusColors = { pending:'status-pending', confirmed:'status-processing', delivered:'status-delivered', cancelled:'status-cancelled' };
    panel.innerHTML = `
      <h2 style="margin-bottom:20px">📦 My Orders</h2>
      ${!orders.length ? '<div style="text-align:center;padding:60px;color:var(--mid)"><div style="font-size:60px">📦</div><p>No orders yet</p><a href="/shop" class="btn btn-coral btn-sm" data-link>Start Shopping</a></div>' : ''}
      ${orders.length ? `
      <div class="orders-table-wrap">
        <table class="orders-table">
          <thead><tr><th>Order #</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead>
          <tbody>
            ${orders.map(o=>`
            <tr>
              <td><strong>${o.orderNumber}</strong></td>
              <td>${new Date(o.createdAt).toLocaleDateString('en-ZA')}</td>
              <td>${(o.items||[]).length} item${(o.items||[]).length!==1?'s':''}</td>
              <td><strong>${BB.fmt(o.total)}</strong></td>
              <td><span class="status-badge ${statusColors[o.status]||'status-pending'}">${o.status}</span></td>
              <td><a href="/order/track/${o.id}" class="tbl-btn tbl-view" data-link>Track</a></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>` : ''}`;
  } catch(e) { panel.innerHTML = '<p style="color:var(--mid)">Could not load orders.</p>'; }
}

async function loadWishlist() {
  const panel = document.getElementById('panel-wishlist');
  panel.innerHTML = `<h2 style="margin-bottom:20px">❤️ My Wishlist</h2>`;
  const ids = State.get('wishlist') || [];
  if (!ids.length) { panel.innerHTML += '<div style="text-align:center;padding:60px;color:var(--mid)"><div style="font-size:60px">❤️</div><p>Your wishlist is empty</p><a href="/shop" class="btn btn-coral btn-sm" data-link>Browse Products</a></div>'; return; }
  panel.innerHTML += `<div class="products-grid">${ids.map(()=>`<div class="skeleton" style="height:280px;border-radius:20px"></div>`).join('')}</div>`;
  try {
    const products = await Promise.all(ids.map(id => API.product(id).catch(()=>null)));
    panel.querySelector('.products-grid').innerHTML = products.filter(Boolean).map(p=>renderProductCard(p)).join('');
  } catch(e) {}
}

async function loadAddresses() {
  const panel = document.getElementById('panel-addresses');
  panel.innerHTML = `<h2 style="margin-bottom:20px">📍 My Addresses</h2><div id="addr-list"></div><button class="btn btn-coral" style="margin-top:16px" onclick="showAddressForm()">+ Add Address</button><div id="addr-form-wrap" style="display:none;margin-top:16px"></div>`;
  try {
    const addrs = await API.addresses();
    const list = document.getElementById('addr-list');
    list.innerHTML = addrs.map(a=>`
      <div class="card card-pad" style="margin-bottom:12px;padding:16px 20px;display:flex;align-items:center;justify-content:space-between">
        <div>
          <div style="font-weight:800">${a.label} ${a.isDefault?'<span class="badge badge-mint" style="margin-left:8px">Default</span>':''}</div>
          <div style="font-size:13px;color:var(--mid)">${a.street}, ${a.suburb||''}, ${a.city}, ${a.province}</div>
        </div>
        <div>
          ${!a.isDefault?`<button class="tbl-btn tbl-view" onclick="setDefault('${a.id}')">Set Default</button>`:''}
          <button class="tbl-btn tbl-delete" onclick="deleteAddress('${a.id}')">Delete</button>
        </div>
      </div>`).join('') || '<p style="color:var(--mid)">No saved addresses yet.</p>';
  } catch(e) {}

  window.showAddressForm = () => {
    document.getElementById('addr-form-wrap').style.display='block';
    document.getElementById('addr-form-wrap').innerHTML=`
      <div class="card card-pad">
        <div class="form-grid">
          <div class="form-group form-full"><label class="form-label">Label (e.g. Home)</label><input class="form-input" id="new-label" value="Home"></div>
          <div class="form-group form-full"><label class="form-label">Street</label><input class="form-input" id="new-street" placeholder="123 Main St"></div>
          <div class="form-group"><label class="form-label">Suburb</label><input class="form-input" id="new-suburb"></div>
          <div class="form-group"><label class="form-label">City</label><input class="form-input" id="new-city"></div>
          <div class="form-group"><label class="form-label">Province</label><select class="form-select" id="new-province"><option>Gauteng</option><option>Western Cape</option><option>KwaZulu-Natal</option><option>Eastern Cape</option><option>Free State</option><option>Limpopo</option><option>Mpumalanga</option><option>North West</option><option>Northern Cape</option></select></div>
          <div class="form-group"><label class="form-label">Postal Code</label><input class="form-input" id="new-postal"></div>
        </div>
        <button class="btn btn-coral" style="margin-top:14px" onclick="saveAddress()">Save Address</button>
        <button class="btn btn-ghost" style="margin-top:14px;margin-left:8px" onclick="document.getElementById('addr-form-wrap').style.display='none'">Cancel</button>
      </div>`;
  };
  window.saveAddress = async () => {
    try {
      await API.createAddress({
        label: document.getElementById('new-label').value,
        street: document.getElementById('new-street').value,
        suburb: document.getElementById('new-suburb').value,
        city: document.getElementById('new-city').value,
        province: document.getElementById('new-province').value,
        postalCode: document.getElementById('new-postal').value,
      });
      Toast.success('Address saved!'); loadAddresses();
    } catch(e) { Toast.error(e.message); }
  };
  window.setDefault = async (id) => {
    try { await API.setDefaultAddr(id); Toast.success('Default address updated'); loadAddresses(); } catch(e) {}
  };
  window.deleteAddress = async (id) => {
    if (!confirm('Delete this address?')) return;
    try { await API.deleteAddress(id); Toast.success('Address deleted'); loadAddresses(); } catch(e) {}
  };
}

async function loadLoyalty() {
  const panel = document.getElementById('panel-loyalty');
  panel.innerHTML = `<h2 style="margin-bottom:20px">⭐ Loyalty Points</h2><div class="skeleton" style="height:200px;border-radius:20px"></div>`;
  try {
    const [balance, history] = await Promise.all([API.loyaltyBalance(), API.loyaltyHistory()]);
    panel.innerHTML = `
      <h2 style="margin-bottom:20px">⭐ Loyalty Points</h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px">
        <div class="stat-card"><div class="stat-card__label">Total Points</div><div class="stat-card__value" style="color:var(--sun)">${balance.points||0}</div></div>
        <div class="stat-card"><div class="stat-card__label">Cash Value</div><div class="stat-card__value">${BB.fmt(balance.value||0)}</div></div>
      </div>
      <h3 style="margin-bottom:14px">Transaction History</h3>
      <div class="orders-table-wrap">
        <table class="orders-table">
          <thead><tr><th>Date</th><th>Type</th><th>Points</th><th>Description</th></tr></thead>
          <tbody>
            ${(history||[]).map(t=>`
            <tr>
              <td>${new Date(t.createdAt).toLocaleDateString('en-ZA')}</td>
              <td><span class="badge ${t.type==='earn'?'badge-mint':'badge-coral'}">${t.type}</span></td>
              <td style="color:${t.points>0?'var(--mint)':'var(--coral)'}"><strong>${t.points>0?'+':''}${t.points}</strong></td>
              <td>${t.description||''}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  } catch(e) {}
}

async function loadComplaints() {
  const panel = document.getElementById('panel-complaints');
  panel.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
      <h2>💬 My Complaints</h2>
      <a href="/complaints/new" class="btn btn-coral btn-sm" data-link>+ New Complaint</a>
    </div><div class="skeleton" style="height:200px;border-radius:20px"></div>`;
  try {
    const complaints = await API.myComplaints();
    const list = panel.querySelector('.skeleton');
    list.outerHTML = '';
    panel.innerHTML += complaints.map(c=>`
      <div class="complaint-ticket" onclick="Router.go('/complaints/${c.id}')">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div style="font-weight:800">${c.ticketNumber}</div>
          <span class="status-badge status-${c.status==='open'?'open':c.status==='resolved'?'resolved':'pending'}">${c.status}</span>
        </div>
        <div style="font-size:14px;margin:4px 0">${c.subject}</div>
        <div style="font-size:12px;color:var(--mid)">${new Date(c.createdAt).toLocaleDateString('en-ZA')}</div>
      </div>`).join('') || '<div style="text-align:center;padding:40px;color:var(--mid)">No complaints yet</div>';
  } catch(e) {}
}

async function loadProfile() {
  const panel = document.getElementById('panel-profile');
  const user = State.get('user');
  panel.innerHTML = `
    <h2 style="margin-bottom:24px">👤 Profile Settings</h2>
    <div class="card card-pad">
      <div class="form-grid">
        <div class="form-group"><label class="form-label">First Name</label><input class="form-input" id="p-first" value="${user.firstName||''}"></div>
        <div class="form-group"><label class="form-label">Last Name</label><input class="form-input" id="p-last" value="${user.lastName||''}"></div>
        <div class="form-group form-full"><label class="form-label">Phone</label><input class="form-input" id="p-phone" value="${user.phone||''}"></div>
        <div class="form-group"><label class="form-label">Date of Birth</label><input class="form-input" type="date" id="p-dob" value="${user.dateOfBirth||''}"></div>
        <div class="form-group"><label class="form-label">Gender</label>
          <select class="form-select" id="p-gender">
            ${['female','male','other','prefer_not_to_say'].map(g=>`<option value="${g}" ${user.gender===g?'selected':''}>${g}</option>`).join('')}
          </select>
        </div>
      </div>
      <button class="btn btn-coral" style="margin-top:20px" onclick="saveProfile()">Save Changes</button>
    </div>`;

  window.saveProfile = async () => {
    try {
      const res = await API.put('/auth/me', {
        firstName: document.getElementById('p-first').value,
        lastName:  document.getElementById('p-last').value,
        phone:     document.getElementById('p-phone').value,
        dateOfBirth: document.getElementById('p-dob').value,
        gender:    document.getElementById('p-gender').value,
      });
      State.set('user', res); Navbar.init();
      Toast.success('Profile updated! ✅');
    } catch(e) { Toast.error(e.message); }
  };
}

Router.register('/account', renderAccount);
