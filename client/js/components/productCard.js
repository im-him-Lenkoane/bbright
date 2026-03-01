function renderProductCard(p) {
  const img = p.images?.[0]?.url;
  const isWished = State.Wishlist.has(p.id);
  const isOOS = p.status === 'out_of_stock';
  const tagMap = { trending:'🔥 Trending', new:'✨ New', hot:'⭐ Hot', sale:'🏷️ Sale' };
  const stars = '★'.repeat(Math.round(p.avgRating||0)) + '☆'.repeat(5-Math.round(p.avgRating||0));
  return `
<div class="product-card fade-up" onclick="Router.go('/product/${p.id}')">
  <div class="product-card__img" style="background:${['#FFF3C4','#DCF0FF','#FFE8EF','#D4F5E5'][Math.floor(Math.random()*4)]}">
    ${img ? `<img src="${img}" alt="${p.name}" loading="lazy">` : '<span style="font-size:80px">👶</span>'}
    ${p.sectionTag && p.sectionTag!=='none' ? `<div class="product-card__tag"><span class="badge badge-coral">${tagMap[p.sectionTag]||''}</span></div>` : ''}
    <button class="product-card__wish ${isWished?'active':''}" onclick="event.stopPropagation();toggleWish(this,'${p.id}')" aria-label="Add to wishlist">${isWished?'❤️':'🤍'}</button>
    ${isOOS ? `<div class="product-card__oos"><span class="badge badge-dark">Out of Stock</span></div>` : ''}
  </div>
  <div class="product-card__body">
    <div class="product-card__name">${p.name}</div>
    <div class="product-card__meta">
      <span class="product-card__stars" style="color:var(--sun)">${stars}</span>
      <span>(${p.reviewCount||0})</span>
      ${p.ageRange ? `<span>· ${p.ageRange}</span>` : ''}
    </div>
    <div class="product-card__bottom">
      <div>
        <div class="product-card__price">${BB.fmt(p.price)}</div>
        ${p.comparePrice ? `<span class="product-card__old">${BB.fmt(p.comparePrice)}</span>` : ''}
      </div>
      ${!isOOS ? `<button class="product-card__add" onclick="event.stopPropagation();quickAdd('${p.id}')" aria-label="Add to cart">+</button>` : ''}
    </div>
  </div>
</div>`;
}

async function quickAdd(id) {
  try {
    const product = await API.product(id);
    State.Cart.add(product);
    Toast.success(`${product.name} added to cart! 🛒`);
  } catch(e) { Toast.error('Could not add to cart'); }
}

function toggleWish(btn, id) {
  const added = State.Wishlist.toggle(id);
  btn.textContent = added ? '❤️' : '🤍';
  btn.classList.toggle('active', added);
  Toast.info(added ? 'Added to wishlist ❤️' : 'Removed from wishlist');
}

window.renderProductCard = renderProductCard;
window.quickAdd = quickAdd;
window.toggleWish = toggleWish;
