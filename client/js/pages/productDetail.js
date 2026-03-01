async function renderProductDetail({ params }) {
  const app = document.getElementById('app');
  app.innerHTML = `<div style="max-width:1280px;margin:40px auto;padding:0 24px"><div class="skeleton" style="height:500px;border-radius:28px"></div></div>`;
  try {
    const p = await API.product(params.id);
    const imgs = p.images || [];
    const sizes = [...new Set((p.variants||[]).map(v=>v.size).filter(Boolean))];
    const colours = [...new Set((p.variants||[]).map(v=>({colour:v.colour,hex:v.colourHex})).filter(v=>v.colour).map(JSON.stringify))].map(JSON.parse);
    const reviews = p.reviews || [];
    const mainImg = imgs[0]?.url;
    let selectedVariant = null, selectedSize = null, selectedColour = null, qty = 1;

    app.innerHTML = `
<div class="product-detail">
  <nav style="font-size:13px;color:var(--mid);margin-bottom:20px">
    <a href="/" data-link>Home</a> / <a href="/shop" data-link>Shop</a> / ${p.category?.name||'Products'} / <span style="color:var(--dark)">${p.name}</span>
  </nav>
  <div class="product-detail__grid">
    <div class="product-gallery">
      <div class="product-gallery__main" id="main-img">
        ${mainImg ? `<img src="${mainImg}" alt="${p.name}" id="main-img-el">` : '<span style="font-size:140px">👶</span>'}
      </div>
      <div class="product-gallery__thumbs">
        ${imgs.map((img,i) => `<div class="product-gallery__thumb${i===0?' active':''}" onclick="switchImg('${img.url}',this)"><img src="${img.url}" alt=""></div>`).join('')}
        ${!imgs.length ? '<div class="product-gallery__thumb active">👶</div>' : ''}
      </div>
    </div>
    <div class="product-info">
      ${p.brand ? `<div style="color:var(--coral);font-size:13px;font-weight:700;margin-bottom:6px">${p.brand}</div>` : ''}
      <h1 class="product-info__title">${p.name}</h1>
      <div class="product-info__rating">
        <span style="color:var(--sun);font-size:18px">${'★'.repeat(Math.round(p.avgRating||0))}${'☆'.repeat(5-Math.round(p.avgRating||0))}</span>
        <span>${(p.avgRating||0).toFixed(1)}</span>
        <span>(${p.reviewCount||0} reviews)</span>
        ${p.salesCount ? `<span>· ${p.salesCount} sold</span>` : ''}
      </div>
      <div class="product-info__price">
        ${BB.fmt(p.price)}
        ${p.comparePrice ? `<span class="old">${BB.fmt(p.comparePrice)}</span>` : ''}
      </div>

      ${sizes.length ? `
      <div class="product-info__option-label">Size</div>
      <div class="size-options" id="size-opts">
        ${sizes.map(s => `<button class="size-btn" onclick="selectSize('${s}',this)">${s}</button>`).join('')}
      </div>` : ''}

      ${colours.length ? `
      <div class="product-info__option-label">Colour</div>
      <div class="colour-options" id="colour-opts">
        ${colours.map(c => `<div class="colour-dot" style="background:${c.hex||'#ccc'}" title="${c.colour}" onclick="selectColour('${c.colour}',this)"></div>`).join('')}
      </div>` : ''}

      <div class="product-info__qty">
        <label>Qty:</label>
        <div class="qty-control">
          <button class="qty-btn" onclick="changeQty(-1)">−</button>
          <span class="qty-num" id="qty-display">1</span>
          <button class="qty-btn" onclick="changeQty(1)">+</button>
        </div>
      </div>

      <div class="product-info__actions">
        <button class="btn btn-coral btn-lg product-info__add" onclick="addToCart()" ${p.status==='out_of_stock'?'disabled':''}>
          ${p.status==='out_of_stock'?'Out of Stock':'🛒 Add to Cart'}
        </button>
        <button class="btn btn-outline product-info__wish btn-icon-round" onclick="toggleWish(this,'${p.id}')">
          ${State.Wishlist.has(p.id)?'❤️':'🤍'}
        </button>
      </div>

      <div class="product-info__delivery">
        🚚 <strong>Free delivery</strong> on orders over R500<br>
        ⚡ Express delivery available (1 business day)<br>
        📅 Scheduled delivery: choose your date & time<br>
        💵 Cash on Delivery available within 50km of our officers
      </div>

      ${p.ageRange ? `<div style="margin-top:16px;background:var(--sun-light);padding:10px 14px;border-radius:var(--r-md);font-size:13px"><strong>Age Range:</strong> ${p.ageRange}</div>` : ''}
    </div>
  </div>

  <div class="product-tabs" style="margin-top:40px">
    <div class="product-tabs__nav">
      <button class="product-tab-btn active" onclick="switchTab('desc',this)">Description</button>
      <button class="product-tab-btn" onclick="switchTab('reviews',this)">Reviews (${reviews.length})</button>
      ${p.brand ? `<button class="product-tab-btn" onclick="switchTab('brand',this)">About Brand</button>` : ''}
    </div>
    <div class="product-tab active" id="tab-desc">
      <div style="font-size:15px;line-height:1.8;color:var(--dark)">${p.description || 'No description available.'}</div>
      ${p.tags?.length ? `<div style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap">${p.tags.map(t=>`<span class="badge badge-sky">#${t}</span>`).join('')}</div>` : ''}
    </div>
    <div class="product-tab" id="tab-reviews">
      <div id="reviews-list">
        ${reviews.length ? reviews.map(r => `
          <div style="padding:16px 0;border-bottom:1px solid var(--light)">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
              <div style="width:36px;height:36px;border-radius:50%;background:var(--sun-light);display:flex;align-items:center;justify-content:center;font-weight:700">${(r.customer?.firstName||'A').charAt(0)}</div>
              <div>
                <div style="font-weight:700;font-size:14px">${r.customer?.firstName||'Customer'}</div>
                <div style="color:var(--sun);font-size:14px">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</div>
              </div>
              ${r.isVerifiedPurchase ? `<span class="badge badge-mint">✓ Verified Purchase</span>` : ''}
            </div>
            ${r.title ? `<div style="font-weight:700;margin-bottom:4px">${r.title}</div>` : ''}
            <div style="font-size:14px;color:var(--dark)">${r.body||''}</div>
          </div>`).join('') :
          `<div style="text-align:center;padding:40px;color:var(--soft)"><div style="font-size:40px">💬</div><p>No reviews yet. Be the first!</p></div>`}
      </div>
      ${State.isLoggedIn() ? `
      <div style="margin-top:24px;background:var(--light);padding:24px;border-radius:var(--r-lg)">
        <h4 style="margin-bottom:16px">Write a Review</h4>
        <div style="display:flex;gap:6px;margin-bottom:12px" id="star-pick">
          ${[1,2,3,4,5].map(n=>`<span style="font-size:28px;cursor:pointer" onclick="pickStar(${n})" data-star="${n}">☆</span>`).join('')}
        </div>
        <input class="form-input" id="rev-title" placeholder="Review title" style="margin-bottom:10px">
        <textarea class="form-textarea" id="rev-body" placeholder="Share your experience..."></textarea>
        <button class="btn btn-coral" style="margin-top:12px" onclick="submitReview('${p.id}')">Submit Review</button>
      </div>` : `<div style="text-align:center;padding:20px;color:var(--mid)"><a href="/login" class="btn btn-outline btn-sm" data-link>Login to review</a></div>`}
    </div>
    ${p.brand ? `<div class="product-tab" id="tab-brand"><p>Brand: <strong>${p.brand}</strong></p></div>` : ''}
  </div>
</div>`;

    // Functions
    window.switchImg = (url, btn) => {
      document.getElementById('main-img').innerHTML = `<img src="${url}" alt="" style="width:100%;height:100%;object-fit:contain;padding:20px">`;
      document.querySelectorAll('.product-gallery__thumb').forEach(t=>t.classList.remove('active'));
      btn.classList.add('active');
    };
    window.selectSize = (s, btn) => {
      selectedSize = s;
      document.querySelectorAll('#size-opts .size-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
    };
    window.selectColour = (c, dot) => {
      selectedColour = c;
      document.querySelectorAll('#colour-opts .colour-dot').forEach(d=>d.classList.remove('active'));
      dot.classList.add('active');
    };
    window.changeQty = (d) => {
      qty = Math.max(1, qty + d);
      document.getElementById('qty-display').textContent = qty;
    };
    window.addToCart = () => {
      const variant = p.variants?.find(v => v.size===selectedSize && (!selectedColour || v.colour===selectedColour));
      State.Cart.add(p, variant, qty);
      Toast.success(`${p.name} added to cart! 🛒`);
    };
    window.switchTab = (tab, btn) => {
      document.querySelectorAll('.product-tab').forEach(t=>t.classList.remove('active'));
      document.querySelectorAll('.product-tab-btn').forEach(b=>b.classList.remove('active'));
      document.getElementById('tab-'+tab).classList.add('active');
      btn.classList.add('active');
    };
    let pickedStar = 5;
    window.pickStar = (n) => {
      pickedStar = n;
      document.querySelectorAll('#star-pick span').forEach((s,i) => s.textContent = i < n ? '★' : '☆');
    };
    window.submitReview = async (productId) => {
      const rating = pickedStar;
      const title = document.getElementById('rev-title')?.value;
      const body = document.getElementById('rev-body')?.value;
      if (!body) return Toast.warning('Please write your review');
      try {
        await API.createReview({ productId, rating, title, body });
        Toast.success('Review submitted! ✅');
      } catch(e) { Toast.error(e.message); }
    };

  } catch(e) {
    app.innerHTML = `<div style="text-align:center;padding:80px"><h2>Product not found</h2><a href="/shop" class="btn btn-coral" data-link>Back to Shop</a></div>`;
  }
}

Router.register('/product/:id', renderProductDetail);
