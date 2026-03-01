async function adminDashboard() {
  const c = document.getElementById('admin-content');
  c.innerHTML = `
    <div class="admin-topbar">
      <div><div class="admin-page-title">📊 Dashboard</div><div class="admin-page-sub">Welcome back! Here's what's happening.</div></div>
      <div class="admin-actions">
        <select class="sort-select" id="period-sel" onchange="reloadDash(this.value)">
          <option value="7d">Last 7 days</option>
          <option value="30d" selected>Last 30 days</option>
          <option value="90d">Last 90 days</option>
          <option value="1y">Last year</option>
        </select>
      </div>
    </div>
    <div class="stats-grid" id="stats-grid">
      ${Array(4).fill(`<div class="skeleton" style="height:100px;border-radius:20px"></div>`).join('')}
    </div>
    <div class="analytics-grid">
      <div class="chart-card"><div class="chart-card__title">💰 Daily Revenue</div><div id="revenue-chart"><div class="skeleton" style="height:220px;border-radius:14px"></div></div></div>
      <div class="chart-card"><div class="chart-card__title">📦 Orders by Status</div><div id="status-chart"><div class="skeleton" style="height:220px;border-radius:14px"></div></div></div>
    </div>
    <div class="analytics-grid">
      <div class="chart-card"><div class="chart-card__title">👶 Age Group Breakdown</div><div id="age-chart"></div></div>
      <div class="chart-card"><div class="chart-card__title">🌿 Sales by Season</div><div id="season-chart"></div></div>
    </div>
    <div class="admin-table-wrap" style="margin-top:24px">
      <div class="admin-table-head"><div class="admin-table-title">🛍️ Recent Orders</div><button class="btn btn-outline btn-sm" onclick="adminGo('orders')">View All →</button></div>
      <div id="recent-orders-table"></div>
    </div>`;

  const period = document.getElementById('period-sel')?.value || '30d';
  window.reloadDash = async (p) => {
    try {
      const data = await API.adminDashboard(p);
      document.getElementById('stats-grid').innerHTML = `
        <div class="stat-card"><div class="stat-card__label">Total Revenue</div><div class="stat-card__value">${BB.fmt(data.totalRevenue||0)}</div><div class="stat-card__change up">📈 This period</div></div>
        <div class="stat-card"><div class="stat-card__label">Total Orders</div><div class="stat-card__value">${data.totalOrders||0}</div></div>
        <div class="stat-card"><div class="stat-card__label">New Customers</div><div class="stat-card__value">${data.totalCustomers||0}</div></div>
        <div class="stat-card"><div class="stat-card__label">Avg Order Value</div><div class="stat-card__value">${BB.fmt(data.avgOrderValue||0)}</div></div>`;
      // Revenue chart
      const daily = data.dailyRevenue || [];
      const max = Math.max(...daily.map(d=>parseFloat(d.revenue)||0), 1);
      document.getElementById('revenue-chart').innerHTML = `
        <div style="display:flex;align-items:flex-end;gap:4px;height:200px;padding-bottom:20px;position:relative">
          ${daily.slice(-20).map(d=>`
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px">
            <div style="flex:1;width:100%;background:linear-gradient(to top,var(--coral),var(--sun));border-radius:4px 4px 0 0;min-height:4px;height:${Math.max(4,(parseFloat(d.revenue)||0)/max*160)}px;cursor:pointer" title="${BB.fmt(d.revenue)}"></div>
            <div style="font-size:9px;color:var(--mid);white-space:nowrap">${(d.date||'').slice(5)}</div>
          </div>`).join('')}
        </div>`;
    } catch(e) {
      document.getElementById('stats-grid').innerHTML = `
        <div class="stat-card"><div class="stat-card__label">Revenue</div><div class="stat-card__value" style="font-size:22px">Connect API</div></div>`.repeat(4);
    }
  };

  reloadDash('30d');

  // Age group chart
  try {
    const ageData = await API.analytics('age-groups');
    const ageGroups = ageData.byAgeGroup || [
      {customerAgeGroup:'25-29',revenue:45000},{customerAgeGroup:'30-34',revenue:62000},{customerAgeGroup:'35-44',revenue:38000}
    ];
    const maxAge = Math.max(...ageGroups.map(a=>parseFloat(a.revenue)||0), 1);
    document.getElementById('age-chart').innerHTML = `
      <div style="display:flex;flex-direction:column;gap:10px;margin-top:8px">
        ${ageGroups.map(a=>`
        <div>
          <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px">
            <span style="font-weight:700">${a.customerAgeGroup||'Unknown'}</span>
            <span style="color:var(--mid)">${BB.fmt(a.revenue||0)}</span>
          </div>
          <div style="height:10px;background:var(--light);border-radius:var(--r-full)">
            <div style="height:100%;width:${Math.max(4,(parseFloat(a.revenue)||0)/maxAge*100)}%;background:linear-gradient(90deg,var(--coral),var(--sun));border-radius:var(--r-full)"></div>
          </div>
        </div>`).join('')}
      </div>`;
  } catch(e) {
    document.getElementById('age-chart').innerHTML = '<p style="color:var(--mid)">Age data unavailable</p>';
  }

  // Season chart
  try {
    const seasData = await API.analytics('seasons');
    const seasons = seasData.bySeason || [];
    const colours = {Summer:'#FFD84D',Autumn:'#FF7A5C',Winter:'#5BB8F5',Spring:'#7EDBA8'};
    const maxS = Math.max(...seasons.map(s=>parseInt(s.orders)||0), 1);
    document.getElementById('season-chart').innerHTML = `
      <div style="display:flex;align-items:flex-end;gap:16px;height:160px;padding:0 12px">
        ${seasons.map(s=>`
        <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px">
          <div style="width:100%;background:${colours[s.season]||'var(--mint)'};border-radius:8px 8px 0 0;min-height:8px;height:${Math.max(8,(parseInt(s.orders)||0)/maxS*130)}px" title="${s.season}: ${s.orders} orders"></div>
          <div style="font-size:11px;font-weight:700">${s.season||'?'}</div>
          <div style="font-size:10px;color:var(--mid)">${s.orders||0} orders</div>
        </div>`).join('')}
      </div>`;
  } catch(e) {
    document.getElementById('season-chart').innerHTML = '<p style="color:var(--mid)">Season data unavailable</p>';
  }

  // Recent orders
  try {
    const { data: orders } = await API.adminOrders({ limit: 8 });
    document.getElementById('recent-orders-table').innerHTML = `
      <table class="admin-table">
        <thead><tr><th>Order #</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th><th></th></tr></thead>
        <tbody>
          ${(orders||[]).map(o=>`
          <tr>
            <td><strong>${o.orderNumber}</strong></td>
            <td>${o.customer?.firstName||''} ${o.customer?.lastName||''}</td>
            <td><strong>${BB.fmt(o.total)}</strong></td>
            <td><span class="status-badge status-${o.status==='delivered'?'delivered':o.status==='pending'?'pending':'processing'}">${o.status}</span></td>
            <td>${new Date(o.createdAt).toLocaleDateString('en-ZA')}</td>
            <td><button class="tbl-btn tbl-view" onclick="adminGo('orders')">View</button></td>
          </tr>`).join('')}
        </tbody>
      </table>`;
  } catch(e) {
    document.getElementById('recent-orders-table').innerHTML = '<p style="padding:16px;color:var(--mid)">Could not load recent orders</p>';
  }
}
