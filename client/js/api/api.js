const API = (() => {
  async function request(method, path, body) {
    const token = State.get('token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${BB.API_BASE}${path}`, {
      method, headers,
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
    return data;
  }
  async function upload(path, formData) {
    const token = State.get('token');
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${BB.API_BASE}${path}`, { method: 'POST', headers, body: formData });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    return data;
  }
  return {
    get: (p) => request('GET', p), post: (p,b) => request('POST',p,b),
    put: (p,b) => request('PUT',p,b), delete: (p) => request('DELETE',p), upload,
    login: (e,p) => request('POST','/auth/login',{email:e,password:p}),
    register: (d) => request('POST','/auth/register',d),
    getMe: () => request('GET','/auth/me'),
    products: (p={}) => request('GET','/products?'+new URLSearchParams(p)),
    product: (id) => request('GET',`/products/${id}`),
    featured: () => request('GET','/products/featured'),
    search: (q) => request('GET',`/products/search?q=${encodeURIComponent(q)}`),
    categories: () => request('GET','/categories'),
    createOrder: (d) => request('POST','/orders',d),
    myOrders: () => request('GET','/orders'),
    getOrder: (id) => request('GET',`/orders/${id}`),
    trackOrder: (id) => request('GET',`/orders/${id}/track`),
    cancelOrder: (id) => request('PUT',`/orders/${id}/cancel`),
    deliverySlots: () => request('GET','/delivery/slots'),
    calculateFee: (d) => request('POST','/delivery/calculate-fee',d),
    nearbyOfficers: (lat,lng) => request('GET',`/fulfillment/nearby?lat=${lat}&lng=${lng}`),
    productReviews: (id) => request('GET',`/reviews/product/${id}`),
    createReview: (d) => request('POST','/reviews',d),
    createComplaint: (d) => request('POST','/complaints',d),
    myComplaints: () => request('GET','/complaints'),
    getComplaint: (id) => request('GET',`/complaints/${id}`),
    addComplaintMsg: (id,d) => request('POST',`/complaints/${id}/message`,d),
    imageSearch: (q) => request('POST','/suggestions/image-search',{query:q}),
    aiAnalyse: (d) => request('POST','/suggestions/ai-analyse',d),
    submitSuggestion: (d) => request('POST','/suggestions',d),
    loyaltyBalance: () => request('GET','/loyalty/balance'),
    loyaltyHistory: () => request('GET','/loyalty/history'),
    addresses: () => request('GET','/addresses'),
    createAddress: (d) => request('POST','/addresses',d),
    updateAddress: (id,d) => request('PUT',`/addresses/${id}`,d),
    deleteAddress: (id) => request('DELETE',`/addresses/${id}`),
    setDefaultAddr: (id) => request('PUT',`/addresses/${id}/default`),
    notifications: () => request('GET','/notifications'),
    markAllRead: () => request('PUT','/notifications/read-all'),
    adminOrders: (p) => request('GET','/orders/admin/all?'+new URLSearchParams(p||{})),
    adminComplaints: (p) => request('GET','/complaints/admin/all?'+new URLSearchParams(p||{})),
    adminSuggestions: () => request('GET','/suggestions/admin/all'),
    updateOrderStatus: (id,s,n) => request('PUT',`/orders/${id}/status`,{status:s,note:n}),
    analytics: (t,p) => request('GET',`/analytics/${t}?`+new URLSearchParams(p||{})),
    adminInventory: () => request('GET','/inventory/overview'),
    adminOfficers: () => request('GET','/fulfillment'),
    socialAccounts: () => request('GET','/social/accounts'),
    postNow: (d) => request('POST','/social/post-now',d),
    aiComplaintSuggest: (id) => request('POST',`/complaints/${id}/ai-suggest`),
    adminDashboard: (period) => request('GET',`/analytics/dashboard?period=${period||'30d'}`),
  };
})();
window.API = API;
