async function renderCheckout() {
  if (!State.isLoggedIn()) return Router.go('/login?redirect=/checkout');
  const items = State.Cart.items;
  if (!items.length) { Router.go('/shop'); return; }

  let deliveryType = 'normal', paymentMethod = 'card', selectedAddress = null, selectedDate = '', selectedSlot = '';
  let savedAddresses = [], slots = [];

  const app = document.getElementById('app');
  app.innerHTML = `
<div style="max-width:1100px;margin:0 auto;padding:32px 24px">
  <h1 style="margin-bottom:24px">🛒 Checkout</h1>
  <div class="checkout-layout">
    <div>
      <!-- Delivery Address -->
      <div class="checkout-block">
        <div class="checkout-block__title">📍 Delivery Address</div>
        <div class="saved-addresses" id="saved-addr-list"></div>
        <button class="btn btn-outline btn-sm" id="new-addr-btn" onclick="toggleNewAddr()">+ Add New Address</button>
        <div id="new-addr-form" style="display:none;margin-top:16px">
          <div class="form-grid">
            <div class="form-group form-full"><label class="form-label">Street Address</label><input class="form-input" id="addr-street" placeholder="123 Main Street"></div>
            <div class="form-group"><label class="form-label">Suburb</label><input class="form-input" id="addr-suburb" placeholder="Sandton"></div>
            <div class="form-group"><label class="form-label">City</label><input class="form-input" id="addr-city" placeholder="Johannesburg"></div>
            <div class="form-group"><label class="form-label">Province</label>
              <select class="form-select" id="addr-province">
                <option>Gauteng</option><option>Western Cape</option><option>KwaZulu-Natal</option><option>Eastern Cape</option><option>Limpopo</option><option>Mpumalanga</option><option>Free State</option><option>North West</option><option>Northern Cape</option>
              </select>
            </div>
            <div class="form-group"><label class="form-label">Postal Code</label><input class="form-input" id="addr-postal" placeholder="2196"></div>
          </div>
          <div class="form-group" style="margin-top:10px"><label class="form-label">Delivery Instructions (optional)</label><textarea class="form-textarea" id="addr-notes" placeholder="Buzz #4B, leave at gate..." rows="2"></textarea></div>
        </div>
      </div>

      <!-- Delivery Options -->
      <div class="checkout-block">
        <div class="checkout-block__title">🚚 Delivery Method</div>
        <div class="delivery-options" id="delivery-opts">
          ${BB.DELIVERY_OPTIONS.map(o=>`
          <div class="delivery-option ${o.type==='normal'?'active':''}" onclick="selectDelivery('${o.type}',this)" data-type="${o.type}">
            <div class="delivery-option__icon">${o.icon}</div>
            <div class="delivery-option__info">
              <div class="delivery-option__label">${o.label}</div>
              <div class="delivery-option__desc">${o.desc}</div>
            </div>
            <div class="delivery-option__fee ${o.fee===0?'free':''}">${o.fee===0?'FREE':BB.fmt(o.fee)}</div>
          </div>`).join('')}
        </div>
        <div id="scheduled-picker" style="display:none;margin-top:16px">
          <label class="form-label">Select Date</label>
          <input class="form-input" type="date" id="delivery-date" style="width:200px;margin-bottom:12px" onchange="loadSlots(this.value)">
          <div id="slots-wrap"></div>
        </div>
      </div>

      <!-- Payment -->
      <div class="checkout-block">
        <div class="checkout-block__title">💳 Payment Method</div>
        <div class="payment-grid">
          ${BB.PAYMENT_METHODS.map(m=>`
          <div class="payment-option ${m.id==='card'?'active':''}" onclick="selectPayment('${m.id}',this)">
            <div class="payment-option__icon">${m.icon}</div>
            <div class="payment-option__name">${m.label}</div>
          </div>`).join('')}
        </div>
        <div class="cod-notice" id="cod-notice">
          ⚠️ <span>Cash on Delivery is only available within 50km of our fulfillment officers.</span>
        </div>
        ${State.get('user')?.loyaltyPoints > 0 ? `
        <div style="margin-top:16px;background:var(--sun-light);padding:14px;border-radius:var(--r-md)">
          <div class="check-label">
            <input type="checkbox" id="use-loyalty" onchange="updateSummary()">
            <label for="use-loyalty">Use loyalty points (${State.get('user').loyaltyPoints} pts = ${BB.fmt(State.get('user').loyaltyPoints * 0.1)} discount)</label>
          </div>
        </div>` : ''}
      </div>
    </div>

    <!-- Summary -->
    <div>
      <div class="order-summary-card">
        <h3 style="margin-bottom:20px">🧾 Order Summary</h3>
        ${items.map(i=>`
        <div class="summary-item">
          <span>${i.name} ×${i.qty}</span>
          <span>${BB.fmt(i.price*i.qty)}</span>
        </div>`).join('')}
        <div class="summary-item"><span>Subtotal</span><span id="sum-sub">${BB.fmt(State.Cart.subtotal)}</span></div>
        <div class="summary-item"><span>Delivery</span><span id="sum-del">Calculating...</span></div>
        <div class="summary-item"><span>Loyalty Discount</span><span id="sum-loy" style="color:var(--mint)">-R0.00</span></div>
        <div class="summary-total"><span>Total</span><span id="sum-total">...</span></div>
        <button class="btn btn-coral btn-block btn-lg" style="margin-top:20px" id="place-btn" onclick="placeOrder()">Place Order →</button>
        <div style="text-align:center;margin-top:12px;font-size:12px;color:var(--soft)">
          🔒 Secure checkout · SSL encrypted
        </div>
        <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
          ${BB.PAYMENT_METHODS.map(m=>`<span title="${m.label}" style="font-size:20px">${m.icon}</span>`).join('')}
        </div>
      </div>
    </div>
  </div>
</div>`;

  // Load saved addresses
  try {
    savedAddresses = await API.addresses();
    const list = document.getElementById('saved-addr-list');
    if (savedAddresses.length) {
      list.innerHTML = savedAddresses.map(a=>`
        <div class="address-option ${a.isDefault?'active':''}" onclick="selectAddr('${a.id}',this)" data-id="${a.id}">
          <div class="address-option__icon">📍</div>
          <div>
            <div class="address-option__label">${a.label}</div>
            <div class="address-option__text">${a.street}, ${a.suburb||''}, ${a.city}, ${a.province}</div>
          </div>
        </div>`).join('');
      const def = savedAddresses.find(a=>a.isDefault) || savedAddresses[0];
      if (def) selectedAddress = def;
    }
  } catch(e) {}

  updateSummary();

  window.selectDelivery = (type, el) => {
    deliveryType = type;
    document.querySelectorAll('.delivery-option').forEach(d=>d.classList.remove('active'));
    el.classList.add('active');
    document.getElementById('scheduled-picker').style.display = type==='scheduled' ? 'block' : 'none';
    updateSummary();
  };
  window.selectPayment = (id, el) => {
    paymentMethod = id;
    document.querySelectorAll('.payment-option').forEach(p=>p.classList.remove('active'));
    el.classList.add('active');
    document.getElementById('cod-notice').classList.toggle('show', id==='cod');
    updateSummary();
  };
  window.selectAddr = (id, el) => {
    selectedAddress = savedAddresses.find(a=>a.id===id);
    document.querySelectorAll('.address-option').forEach(a=>a.classList.remove('active'));
    el.classList.add('active');
  };
  window.toggleNewAddr = () => {
    const f = document.getElementById('new-addr-form');
    f.style.display = f.style.display==='none' ? 'block' : 'none';
  };
  window.loadSlots = async (date) => {
    selectedDate = date;
    const wrap = document.getElementById('slots-wrap');
    wrap.innerHTML = '<div class="form-label">Select Time Slot</div><div class="slots-grid">' +
      ['08:00–12:00','12:00–16:00','16:00–19:00'].map(s=>`<div class="time-slot" onclick="selectSlot('${s}',this)">${s}</div>`).join('') + '</div>';
  };
  window.selectSlot = (s, el) => {
    selectedSlot = s;
    document.querySelectorAll('.time-slot').forEach(t=>t.classList.remove('active'));
    el.classList.add('active');
  };
  window.updateSummary = () => {
    const sub = State.Cart.subtotal;
    const fee = deliveryType==='express' ? (sub>=500?0:99) : deliveryType==='scheduled' ? 49 : 0;
    const pts = document.getElementById('use-loyalty')?.checked ? (State.get('user')?.loyaltyPoints||0) : 0;
    const loyDiscount = pts * 0.1;
    const total = Math.max(0, sub + fee - loyDiscount);
    document.getElementById('sum-del').textContent = fee===0 ? 'FREE 🎉' : BB.fmt(fee);
    document.getElementById('sum-loy').textContent = loyDiscount > 0 ? `-${BB.fmt(loyDiscount)}` : '-R0.00';
    document.getElementById('sum-total').textContent = BB.fmt(total);
  };
  window.placeOrder = async () => {
    const btn = document.getElementById('place-btn');
    const isNewAddr = document.getElementById('new-addr-form').style.display !== 'none';
    let deliveryAddress = null;
    if (isNewAddr) {
      deliveryAddress = {
        street: document.getElementById('addr-street').value,
        suburb: document.getElementById('addr-suburb').value,
        city:   document.getElementById('addr-city').value,
        province: document.getElementById('addr-province').value,
        postalCode: document.getElementById('addr-postal').value,
        instructions: document.getElementById('addr-notes').value
      };
      if (!deliveryAddress.street || !deliveryAddress.city) return Toast.warning('Please complete your delivery address');
    } else if (!selectedAddress) {
      return Toast.warning('Please select a delivery address');
    }
    const pts = document.getElementById('use-loyalty')?.checked ? (State.get('user')?.loyaltyPoints||0) : 0;
    btn.classList.add('btn-loading'); btn.disabled = true;
    try {
      const orderData = {
        items: State.Cart.items.map(i=>({ productId: i.id, variantId: i.variantId, quantity: i.qty })),
        addressId: selectedAddress?.id || null,
        deliveryAddress: deliveryAddress || null,
        deliveryType, paymentMethod,
        loyaltyPointsToUse: pts,
        scheduledDate: selectedDate || null,
        scheduledTimeSlot: selectedSlot || null
      };
      const order = await API.createOrder(orderData);
      State.Cart.clear();
      // Handle payment redirect
      if (['payfast','ozow'].includes(paymentMethod)) {
        try {
          const pay = await API.post('/payments/initiate', { orderId: order.id, method: paymentMethod });
          if (pay.redirectUrl) { window.location.href = pay.redirectUrl; return; }
        } catch(e) {}
      }
      Router.go('/order/success?id=' + order.id);
    } catch(e) {
      Toast.error(e.message || 'Could not place order');
      btn.classList.remove('btn-loading'); btn.disabled = false;
    }
  };
}

function renderOrderSuccess({ query }) {
  const id = query.get('id');
  document.getElementById('app').innerHTML = `
<div class="success-page">
  <div class="success-icon">🎉</div>
  <h1>Order Placed!</h1>
  <p style="color:var(--mid);font-size:17px;margin:12px 0 28px">Thank you for shopping with Brave & Bright Co.! Your little one is going to love their new items ❤️</p>
  <div style="background:white;border-radius:var(--r-xl);padding:24px;box-shadow:var(--shadow-md);margin-bottom:24px">
    <div style="font-size:14px;color:var(--mid);margin-bottom:4px">Order Reference</div>
    <div style="font-family:var(--font-display);font-size:22px;font-weight:800">${id ? 'Tracking your order...' : 'See your orders in account'}</div>
  </div>
  <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">
    ${id ? `<a href="/order/track/${id}" class="btn btn-coral" data-link>📦 Track Order</a>` : ''}
    <a href="/account" class="btn btn-outline" data-link>👤 My Account</a>
    <a href="/shop" class="btn btn-ghost" data-link>Continue Shopping</a>
  </div>
  <div style="margin-top:32px;font-size:14px;color:var(--mid)">A confirmation email has been sent to <strong>${State.get('user')?.email||'your email'}</strong></div>
</div>`;
}

function renderTrackOrder({ params }) {
  const id = params.id;
  const app = document.getElementById('app');
  app.innerHTML = `<div style="max-width:700px;margin:40px auto;padding:0 24px"><div class="tracking-card"><div style="font-size:13px;color:var(--mid);margin-bottom:4px">Tracking Order</div><h2 id="track-num">Loading...</h2><div id="track-body" style="margin-top:24px">Loading tracking info...</div></div></div>`;
  loadTracking(id);
}

async function loadTracking(id) {
  try {
    const data = await API.trackOrder(id);
    const steps = [
      { key:'pending',          label:'Order Placed',       icon:'📋' },
      { key:'confirmed',        label:'Order Confirmed',     icon:'✅' },
      { key:'processing',       label:'Preparing Your Order',icon:'📦' },
      { key:'dispatched',       label:'Dispatched',          icon:'🚚' },
      { key:'out_for_delivery', label:'Out for Delivery',    icon:'🏃' },
      { key:'delivered',        label:'Delivered',           icon:'🎉' }
    ];
    const currentIdx = steps.findIndex(s=>s.key===data.status);
    document.getElementById('track-body').innerHTML = `
      <div class="tracking-steps">
        ${steps.map((s,i) => `
          <div class="tracking-step ${i<currentIdx?'done':i===currentIdx?'current':''}">
            <div class="tracking-step__dot">${i<=currentIdx?s.icon:'○'}</div>
            ${i<steps.length-1?`<div class="tracking-step__line"></div>`:''}
            <div class="tracking-step__info">
              <div class="tracking-step__label">${s.label}</div>
              ${data.trackingUpdates?.find(u=>u.status===s.key) ? `<div class="tracking-step__time">${new Date(data.trackingUpdates.find(u=>u.status===s.key).timestamp).toLocaleString()}</div>` : ''}
            </div>
          </div>`).join('')}
      </div>
      ${data.officer ? `<div style="background:var(--light);border-radius:var(--r-lg);padding:16px;margin-top:16px"><strong>Officer:</strong> ${data.officer.name} — ${data.officer.locationName}</div>` : ''}`;
  } catch(e) {
    document.getElementById('track-body').innerHTML = '<p style="color:var(--mid)">Could not load tracking information.</p>';
  }
}

Router.register('/checkout', renderCheckout);
Router.register('/order/success', renderOrderSuccess);
Router.register('/order/track/:id', renderTrackOrder);
window.renderCheckout = renderCheckout;
