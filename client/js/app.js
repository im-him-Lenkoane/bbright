// ══════════════════════════════════════════
// BRAVE & BRIGHT CO. — APP BOOT
// ══════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  // Init persistent components
  Navbar.init();
  CartDrawer.init();

  // Register all routes
  Router.register('/',                 renderHome);
  Router.register('/shop',             renderShop);
  Router.register('/product/:id',      renderProductDetail);
  Router.register('/login',            renderLogin);
  Router.register('/register',         renderRegister);
  Router.register('/checkout',         renderCheckout);
  Router.register('/order/success',    renderOrderSuccess);
  Router.register('/order/track/:id',  renderTrackOrder);
  Router.register('/account',          renderAccount);
  Router.register('/complaints/new',   renderNewComplaint);
  Router.register('/complaints/:id',   renderComplaintDetail);
  Router.register('/suggest',          renderSuggest);
  Router.register('/admin',            (ctx) => renderAdmin({ params: { section: 'dashboard' } }));
  Router.register('/admin/:section',   renderAdmin);

  // Static info pages
  const staticPage = (title, content) => () => {
    document.getElementById('app').innerHTML = `<div class="container-sm" style="padding:60px 24px"><h1>${title}</h1><div style="margin-top:24px;line-height:1.8;color:var(--dark)">${content}</div></div>`;
  };
  Router.register('/about',   staticPage('👋 About Us', '<p>Brave & Bright Co. is a proudly South African baby store dedicated to quality, safety, and joy. We believe every little one deserves the best start in life.</p><p style="margin-top:16px">Our curated range of clothing, toys, feeding essentials, and accessories is hand-picked for quality and safety. We partner with local fulfillment officers across SA to bring your orders right to your door.</p>'));
  Router.register('/contact', staticPage('📞 Contact Us', '<p><strong>Email:</strong> hello@bravebright.co.za</p><p><strong>Phone:</strong> 0800 BRIGHT</p><p><strong>Hours:</strong> Mon–Fri 8am–5pm</p>'));
  Router.register('/faq',     staticPage('❓ FAQ', '<p><strong>Do you offer free delivery?</strong><br>Yes! Orders over R500 qualify for free standard delivery.</p><p style="margin-top:12px"><strong>What is Cash on Delivery?</strong><br>COD is available within 50km of our fulfillment officers. Select COD at checkout to check availability in your area.</p><p style="margin-top:12px"><strong>How do loyalty points work?</strong><br>You earn 1 point for every R10 spent. 10 points = R1 discount on your next order.</p>'));
  Router.register('/terms',   staticPage('📄 Terms & Conditions', '<p>By using Brave & Bright Co., you agree to our terms of service. All products are subject to availability. Prices are in South African Rand (ZAR) and include VAT.</p>'));
  Router.register('/privacy', staticPage('🔒 Privacy Policy', '<p>We take your privacy seriously. Your personal information is encrypted and never sold to third parties. We use industry-standard SSL encryption for all transactions.</p>'));

  // Start the router
  Router.init();

  // Remove page loader
  const loader = document.getElementById('page-loader');
  if (loader) loader.style.opacity = '0', setTimeout(() => loader.remove(), 400);
});
