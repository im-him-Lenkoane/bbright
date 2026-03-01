// ══════════════════════════════════════════
// BRAVE & BRIGHT CO. — ADMIN PANEL ROUTER
// ══════════════════════════════════════════

function requireAdmin() {
  const user = State.get('user');
  if (!State.isLoggedIn() || !user || user.role === 'customer') {
    Router.go('/login');
    return false;
  }
  return true;
}

function adminShell(activeSection) {
  const user = State.get('user');
  const isSuperAdmin = user?.role === 'super_admin';
  const isOfficer = user?.role === 'fulfillment_officer';

  const nav = [
    { id: 'dashboard',    icon: '📊', label: 'Dashboard',     roles: ['super_admin','product_admin','fulfillment_officer'] },
    { id: 'products',     icon: '📦', label: 'Products',      roles: ['super_admin','product_admin'] },
    { id: 'categories',   icon: '📂', label: 'Categories',    roles: ['super_admin','product_admin'] },
    { id: 'orders',       icon: '🛍️',  label: 'Orders',        roles: ['super_admin','product_admin','fulfillment_officer'] },
    { id: 'inventory',    icon: '📋', label: 'Inventory',     roles: ['super_admin','product_admin','fulfillment_officer'] },
    { id: 'fulfillment',  icon: '🗺️',  label: 'Fulfillment',   roles: ['super_admin','product_admin'] },
    { id: 'complaints',   icon: '💬', label: 'Complaints',    roles: ['super_admin','product_admin'] },
    { id: 'suggestions',  icon: '🔍', label: 'Suggestions',   roles: ['super_admin','product_admin'] },
    { id: 'reviews',      icon: '⭐', label: 'Reviews',       roles: ['super_admin','product_admin'] },
    { id: 'analytics',    icon: '📈', label: 'Analytics',     roles: ['super_admin','product_admin'] },
    { id: 'social',       icon: '📱', label: 'Social Media',  roles: ['super_admin','product_admin'] },
    { id: 'loyalty',      icon: '🏆', label: 'Loyalty',       roles: ['super_admin','product_admin'] },
    { id: 'users',        icon: '👥', label: 'Admin Users',   roles: ['super_admin'] },
    { id: 'settings',     icon: '⚙️',  label: 'Settings',      roles: ['super_admin'] },
  ].filter(n => n.roles.includes(user?.role));

  return `
<div class="admin-layout">
  <aside class="admin-sidebar">
    <div class="admin-logo">
      <div class="admin-logo__text">⭐ Brave & Bright</div>
      <div class="admin-logo__sub">Admin Panel · ${user?.firstName}</div>
    </div>
    <nav class="admin-nav">
      <div class="admin-nav__section">
        ${nav.map(n=>`
        <div class="admin-nav__item ${n.id===activeSection?'active':''}" onclick="adminGo('${n.id}')">
          <span class="icon">${n.icon}</span>${n.label}
        </div>`).join('')}
      </div>
      <div class="admin-nav__section" style="border-top:1px solid rgba(255,255,255,0.08);margin-top:auto">
        <a href="/" class="admin-nav__item" data-link><span class="icon">🏪</span>View Store</a>
        <div class="admin-nav__item" onclick="adminLogout()" style="color:rgba(255,100,80,0.8)"><span class="icon">🚪</span>Logout</div>
      </div>
    </nav>
  </aside>
  <main class="admin-main" id="admin-content"></main>
</div>`;
}

function renderAdmin({ params }) {
  if (!requireAdmin()) return;
  const section = params.section || 'dashboard';
  document.getElementById('app').innerHTML = adminShell(section);
  const loaders = {
    dashboard:   adminDashboard,
    products:    adminProducts,
    categories:  adminCategories,
    orders:      adminOrders,
    inventory:   adminInventory,
    fulfillment: adminFulfillment,
    complaints:  adminComplaints,
    suggestions: adminSuggestions,
    analytics:   adminAnalytics,
    social:      adminSocial,
    users:       adminUsers,
    settings:    adminSettings,
  };
  (loaders[section] || adminDashboard)();

  setTimeout(() => {
    document.querySelectorAll('[data-link]').forEach(el => {
      el.addEventListener('click', e => { e.preventDefault(); Router.go(el.getAttribute('href')); });
    });
  }, 50);
}

window.adminGo = (section) => Router.go('/admin/' + section);
window.adminLogout = () => { State.set('token', null); State.set('user', null); Router.go('/login'); };

Router.register('/admin', (ctx) => renderAdmin({params:{section:'dashboard'}}));
Router.register('/admin/:section', renderAdmin);
