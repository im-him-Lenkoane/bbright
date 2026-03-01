async function adminOrders() {
  const c = document.getElementById('admin-content');
  c.innerHTML = `
    <div class="admin-topbar">
      <div><div class="admin-page-title">🛍️ Orders</div><div class="admin-page-sub">Manage all customer orders</div></div>
    </div>
    <div class="admin-table-wrap">
      <div class="admin-table-head">
        <div class="admin-table-title" id="ord-count">Loading...</div>
        <div style="display:flex;gap:10px">
          <select class="sort-select" id="ord-status" onchange="loadAdminOrders()">
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="dispatched">Dispatched</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>
      <table class="admin-table">
        <thead><tr><th>Order #</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
        <tbody id="ord-tbody"></tbody>
      </table>
    </div>
    <div class="modal-overlay" id="ord-modal">
      <div class="modal">
        <div class="modal-head"><div class="modal-title" id="ord-modal-title">Update Order</div><button class="modal-close" onclick="document.getElementById('ord-modal').classList.remove('open')">✕</button></div>
        <div id="ord-modal-body"></div>
      </div>
    </div>`;

  window.loadAdminOrders = async () => {
    const tbody = document.getElementById('ord-tbody');
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:30px;color:var(--mid)">Loading...</td></tr>`;
    try {
      const status = document.getElementById('ord-status')?.value;
      const { data: orders } = await API.adminOrders(status ? { status } : {});
      document.getElementById('ord-count').textContent = `${(orders||[]).length} orders`;
      const statusColor = { pending:'status-pending', confirmed:'status-processing', processing:'status-processing', dispatched:'status-processing', out_for_delivery:'status-processing', delivered:'status-delivered', cancelled:'status-cancelled' };
      tbody.innerHTML = (orders||[]).map(o=>`
        <tr>
          <td><strong>${o.orderNumber}</strong></td>
          <td>${o.customer?.firstName||''} ${o.customer?.lastName||''}<div style="font-size:11px;color:var(--mid)">${o.customer?.email||''}</div></td>
          <td style="text-align:center">${o.items?.length||'?'}</td>
          <td><strong>${BB.fmt(o.total)}</strong></td>
          <td><span class="badge badge-sky">${o.payment?.method||'—'}</span></td>
          <td><span class="status-badge ${statusColor[o.status]||'status-pending'}">${o.status}</span></td>
          <td style="font-size:12px">${new Date(o.createdAt).toLocaleDateString('en-ZA')}</td>
          <td>
            <button class="tbl-btn tbl-view" onclick="viewOrder('${o.id}','${o.orderNumber}','${o.status}')">Update</button>
          </td>
        </tr>`).join('') || `<tr><td colspan="8" style="text-align:center;padding:30px;color:var(--mid)">No orders found</td></tr>`;
    } catch(e) { tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:20px;color:var(--soft)">Could not load orders</td></tr>`; }
  };

  window.viewOrder = (id, num, currentStatus) => {
    document.getElementById('ord-modal-title').textContent = `Order ${num}`;
    document.getElementById('ord-modal-body').innerHTML = `
      <div class="form-group" style="margin-bottom:16px">
        <label class="form-label">Update Status</label>
        <select class="form-select" id="new-ord-status">
          ${['pending','confirmed','processing','dispatched','out_for_delivery','delivered','cancelled'].map(s=>`<option value="${s}" ${s===currentStatus?'selected':''}>${s}</option>`).join('')}
        </select>
      </div>
      <div class="form-group" style="margin-bottom:20px">
        <label class="form-label">Note for customer</label>
        <input class="form-input" id="ord-note" placeholder="e.g. Your order has been handed to the courier">
      </div>
      <button class="btn btn-coral btn-block" id="ord-update-btn" onclick="updateOrderStatus('${id}')">Update Status →</button>`;
    document.getElementById('ord-modal').classList.add('open');
  };

  window.updateOrderStatus = async (id) => {
    const status = document.getElementById('new-ord-status').value;
    const note = document.getElementById('ord-note').value;
    const btn = document.getElementById('ord-update-btn');
    btn.classList.add('btn-loading'); btn.disabled = true;
    try {
      await API.updateOrderStatus(id, status, note);
      document.getElementById('ord-modal').classList.remove('open');
      Toast.success('Order status updated! ✅');
      loadAdminOrders();
    } catch(e) { Toast.error(e.message||'Could not update order'); }
    btn.classList.remove('btn-loading'); btn.disabled = false;
  };

  loadAdminOrders();
}
