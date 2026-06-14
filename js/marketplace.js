/* ============================================
   MARKETPLACE MODULE - PFDM
   ============================================ */

const Marketplace = {
  filters: {
    category: '',
    province: '',
    city: '',
    priceMin: '',
    priceMax: '',
    isOrganic: false,
    isFresh: false,
    verifiedFarmer: false,
    bulkAvailable: false,
    search: '',
    sort: 'newest',
  },

  renderProductCard(p) {
    const farmer = LocalDB.findItem('users', p.farmer_id);
    const wishlist = LocalDB.get('wishlist', []);
    const isWished = wishlist.includes(p.id);
    const badges = [];
    if (p.is_fresh) badges.push('<span class="product-badge fresh">Fresh</span>');
    if (p.is_organic) badges.push('<span class="product-badge organic">Organic</span>');
    if (farmer?.verified) badges.push('<span class="product-badge verified">Verified</span>');

    // Pexels images for categories
    const pexelsImages = {
      fruits: 'https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg?auto=compress&cs=tinysrgb&w=400',
      vegetables: 'https://images.pexels.com/photos/2255935/pexels-photo-2255935.jpeg?auto=compress&cs=tinysrgb&w=400',
      grains: 'https://images.pexels.com/photos/326082/pexels-photo-326082.jpeg?auto=compress&cs=tinysrgb&w=400',
      dairy: 'https://images.pexels.com/photos/373894/pexels-photo-373894.jpeg?auto=compress&cs=tinysrgb&w=400',
      meat: 'https://images.pexels.com/photos/6218164/pexels-photo-6218164.jpeg?auto=compress&cs=tinysrgb&w=400',
      spices: 'https://images.pexels.com/photos/7659393/pexels-photo-7659393.jpeg?auto=compress&cs=tinysrgb&w=400',
      pulses: 'https://images.pexels.com/photos/14782868/pexels-photo-14782868.jpeg?auto=compress&cs=tinysrgb&w=400',
      oils: 'https://images.pexels.com/photos/1028425/pexels-photo-1028425.jpeg?auto=compress&cs=tinysrgb&w=400',
      honey: 'https://images.pexels.com/photos/32397/pexels-photo-32397.jpeg?auto=compress&cs=tinysrgb&w=400',
      organic: 'https://images.pexels.com/photos/2255935/pexels-photo-2255935.jpeg?auto=compress&cs=tinysrgb&w=400',
      'dry-fruits': 'https://images.pexels.com/photos/1295572/pexels-photo-1295572.jpeg?auto=compress&cs=tinysrgb&w=400',
      flowers: 'https://images.pexels.com/photos/6763662/pexels-photo-6763662.jpeg?auto=compress&cs=tinysrgb&w=400',
    };
    const catIcon = Utils.categories().find(c=>c.id===p.category)?.icon||'🌾';
    const imgUrl = pexelsImages[p.category];

    return `
      <div class="card product-card enhanced hover-lift" onclick="Router.navigate('/product/${p.id}')">
        <div class="card-img" style="position:relative;cursor:pointer">
          ${imgUrl ? `<img src="${imgUrl}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none';this.parentElement.innerHTML+='<span style=\\'font-size:3.5rem;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)\\'>${catIcon}</span>'">` : `<span style="font-size:3.5rem;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)">${catIcon}</span>`}
          ${badges.join('')}
          <button class="wishlist-btn ${isWished ? 'active' : ''}" onclick="event.stopPropagation();toggleWishlist('${p.id}',this)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="${isWished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </button>
        </div>
        <div class="card-body">
          <h3>${p.name}</h3>
          <div class="product-rating">
            ${Utils.starsHTML(p.rating)} <span class="text-xs" style="color:var(--text-tertiary)">(${p.review_count})</span>
          </div>
          <div class="product-price-row">
            <div>
              <span class="product-price">${Utils.formatPrice(p.price)}</span>
              <span class="product-unit">/${p.unit.replace('per ','')}</span>
            </div>
            <button class="add-to-cart-btn" onclick="event.stopPropagation();placeOrder('${p.id}')" title="Quick Order">+</button>
          </div>
          <div class="product-farmer">
            <div class="farmer-avatar">${Utils.initials(farmer?.name || 'F')}</div>
            <span>${farmer?.farm_name || farmer?.name || 'Unknown'} ${farmer?.verified ? '<span class="verified-dot"></span>' : ''} &bull; ${p.city}</span>
          </div>
        </div>
        <div class="card-footer">
          <span class="badge badge-${p.quantity > 100 ? 'success' : p.quantity > 20 ? 'warning' : 'danger'}">${p.quantity} ${p.unit.replace('per ','')} avail</span>
          <span class="text-xs" style="color:var(--text-tertiary)">${Utils.timeAgo(p.harvest_date)}</span>
        </div>
      </div>
    `;
  },

  renderPage() {
    const params = new URLSearchParams(window.location.hash.split('?')[1] || '');
    this.filters.search = params.get('q') || '';
    this.filters.category = params.get('category') || '';

    const products = this.getFilteredProducts();
    const categories = Utils.categories();

    Pages.setPage(`
      <section class="section" style="padding-top:24px">
        <div class="container">
          <div class="section-header" style="margin-bottom:20px">
            <div>
              <h1 class="text-2xl">Marketplace</h1>
              <p class="text-sm" style="color:var(--text-secondary)">${products.length} products found</p>
            </div>
            <div class="flex gap-8 items-center">
              <select id="sortSelect" onchange="Marketplace.filters.sort=this.value;Marketplace.renderPage()" style="width:auto;padding:8px 12px;font-size:0.85rem">
                <option value="newest" ${this.filters.sort==='newest'?'selected':''}>Newest</option>
                <option value="price-low" ${this.filters.sort==='price-low'?'selected':''}>Price: Low to High</option>
                <option value="price-high" ${this.filters.sort==='price-high'?'selected':''}>Price: High to Low</option>
                <option value="rating" ${this.filters.sort==='rating'?'selected':''}>Top Rated</option>
                <option value="popular" ${this.filters.sort==='popular'?'selected':''}>Most Popular</option>
              </select>
              <button class="btn btn-outline btn-sm" style="display:none" id="filterToggleBtn" onclick="document.getElementById('filterSidebar').style.display=document.getElementById('filterSidebar').style.display==='none'?'block':'none'">Filters</button>
            </div>
          </div>

          <div class="marketplace-layout">
            <!-- Filter Sidebar -->
            <div class="filter-sidebar" id="filterSidebar">
              <div class="card">
                <div class="filter-group">
                  <h4>Search</h4>
                  <div class="input-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                    <input type="text" id="filterSearch" value="${this.filters.search}" placeholder="Search..." onkeyup="Marketplace.filters.search=this.value;Marketplace.debounceFilter()">
                  </div>
                </div>
                <div class="filter-group">
                  <h4>Category</h4>
                  <select id="filterCategory" onchange="Marketplace.filters.category=this.value;Marketplace.applyFilters()">
                    <option value="">All Categories</option>
                    ${categories.map(c => `<option value="${c.id}" ${this.filters.category===c.id?'selected':''}>${c.icon} ${c.name}</option>`).join('')}
                  </select>
                </div>
                <div class="filter-group">
                  <h4>Location</h4>
                  <select id="filterProvince" onchange="Marketplace.filters.province=this.value;Marketplace.applyFilters()" style="margin-bottom:8px">
                    <option value="">All Provinces</option>
                    ${Utils.provinces().map(p => `<option ${this.filters.province===p?'selected':''}>${p}</option>`).join('')}
                  </select>
                  <select id="filterCity" onchange="Marketplace.filters.city=this.value;Marketplace.applyFilters()">
                    <option value="">All Cities</option>
                    ${Utils.cities().map(c => `<option ${this.filters.city===c?'selected':''}>${c}</option>`).join('')}
                  </select>
                </div>
                <div class="filter-group">
                  <h4>Price Range (Rs)</h4>
                  <div class="price-range">
                    <input type="number" id="filterPriceMin" placeholder="Min" value="${this.filters.priceMin}" onchange="Marketplace.filters.priceMin=this.value;Marketplace.applyFilters()">
                    <span>-</span>
                    <input type="number" id="filterPriceMax" placeholder="Max" value="${this.filters.priceMax}" onchange="Marketplace.filters.priceMax=this.value;Marketplace.applyFilters()">
                  </div>
                </div>
                <div class="filter-group">
                  <h4>Product Type</h4>
                  <label class="filter-option"><input type="checkbox" ${this.filters.isOrganic?'checked':''} onchange="Marketplace.filters.isOrganic=this.checked;Marketplace.applyFilters()"> Organic Products</label>
                  <label class="filter-option"><input type="checkbox" ${this.filters.isFresh?'checked':''} onchange="Marketplace.filters.isFresh=this.checked;Marketplace.applyFilters()"> Fresh Products</label>
                  <label class="filter-option"><input type="checkbox" ${this.filters.verifiedFarmer?'checked':''} onchange="Marketplace.filters.verifiedFarmer=this.checked;Marketplace.applyFilters()"> Verified Farmers</label>
                  <label class="filter-option"><input type="checkbox" ${this.filters.bulkAvailable?'checked':''} onchange="Marketplace.filters.bulkAvailable=this.checked;Marketplace.applyFilters()"> Bulk Available (100+)</label>
                </div>
                <div class="filter-actions">
                  <button class="btn btn-primary btn-sm" onclick="Marketplace.applyFilters()">Apply</button>
                  <button class="btn btn-ghost btn-sm" onclick="Marketplace.clearFilters()">Clear All</button>
                </div>
              </div>
            </div>

            <!-- Product Grid -->
            <div style="flex:1;min-width:0">
              ${products.length > 0 ? `
                <div class="product-grid">
                  ${products.map(p => this.renderProductCard(p)).join('')}
                </div>
              ` : `
                <div class="empty-state">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                  <h3>No products found</h3>
                  <p>Try adjusting your filters or search terms</p>
                  <button class="btn btn-primary" onclick="Marketplace.clearFilters()">Clear Filters</button>
                </div>
              `}
            </div>
          </div>
        </div>
      </section>
    `);
  },

  renderCategories() {
    const categories = Utils.categories();
    const products = LocalDB.getAll('products').filter(p => p.status === 'approved');

    Pages.setPage(`
      <section class="section" style="padding-top:32px">
        <div class="container">
          <div class="section-header" style="justify-content:center;text-align:center;margin-bottom:40px">
            <div><h1 class="text-3xl">Browse Categories</h1><p class="mt-8" style="color:var(--text-secondary)">Find products across all agricultural categories</p></div>
          </div>
          <div class="grid grid-3" style="gap:24px">
            ${categories.map(c => {
              const catProducts = products.filter(p => p.category === c.id);
              return `
                <a href="#/marketplace?category=${c.id}" class="card" style="padding:32px;text-align:center;text-decoration:none;color:inherit">
                  <div style="font-size:3rem;margin-bottom:16px">${c.icon}</div>
                  <h2 style="font-size:1.15rem;margin-bottom:4px">${c.name}</h2>
                  <p class="text-sm" style="color:var(--text-tertiary)">${catProducts.length} products available</p>
                  <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:4px;justify-content:center">
                    ${catProducts.slice(0, 3).map(p => `<span class="badge badge-primary text-xs">${p.name}</span>`).join('')}
                  </div>
                </a>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    `);
  },

  renderProductDetail(id) {
    const product = LocalDB.findItem('products', id);
    if (!product) { Pages.render404(); return; }

    const farmer = LocalDB.findItem('users', product.farmer_id);
    const reviews = LocalDB.getAll('reviews').filter(r => r.product_id === id);
    const comparisons = LocalDB.get('comparisons', []);

    Pages.setPage(`
      <section class="section" style="padding-top:24px">
        <div class="container">
          <!-- Breadcrumb -->
          <nav style="margin-bottom:24px;font-size:0.85rem;color:var(--text-tertiary)">
            <a href="#/" style="color:var(--text-tertiary)">Home</a> &rsaquo;
            <a href="#/marketplace" style="color:var(--text-tertiary)">Marketplace</a> &rsaquo;
            <a href="#/marketplace?category=${product.category}" style="color:var(--text-tertiary)">${Utils.categories().find(c=>c.id===product.category)?.name||product.category}</a> &rsaquo;
            <span style="color:var(--text-primary)">${product.name}</span>
          </nav>

          <div class="product-detail">
            <!-- Gallery -->
            <div class="product-gallery">
              <div class="product-main-img" style="background:linear-gradient(135deg,var(--primary-50),var(--primary-100));display:flex;align-items:center;justify-content:center">
                <span style="font-size:6rem">${Utils.categories().find(c=>c.id===product.category)?.icon||'🌾'}</span>
              </div>
            </div>

            <!-- Info -->
            <div class="product-info">
              <div class="product-meta">
                ${product.is_fresh ? '<span class="badge badge-success">Fresh</span>' : ''}
                ${product.is_organic ? '<span class="badge badge-primary">Organic</span>' : ''}
                ${farmer?.verified ? '<span class="badge badge-accent">Verified Farmer</span>' : ''}
              </div>
              <h1>${product.name}</h1>
              <div class="product-rating" style="margin-bottom:16px">
                ${Utils.starsHTML(product.rating)} <strong>${product.rating}</strong> <span style="color:var(--text-tertiary)">(${product.review_count} reviews)</span>
              </div>

              <div class="product-price-section">
                <div style="display:flex;align-items:baseline;gap:4px">
                  <span class="price">${Utils.formatPrice(product.price)}</span>
                  <span class="unit">/ ${product.unit.replace('per ','')}</span>
                </div>
                <div class="min-order">Minimum order: ${product.min_order} ${product.unit.replace('per ','')}</div>
              </div>

              <div class="product-actions">
                <div class="qty-selector">
                  <button onclick="updateQty(-1)">-</button>
                  <input type="number" id="productQty" value="${product.min_order}" min="${product.min_order}" max="${product.quantity}">
                  <button onclick="updateQty(1)">+</button>
                </div>
                <button class="btn btn-primary btn-lg" onclick="placeOrder('${product.id}')">Place Order</button>
                <button class="btn btn-outline" onclick="toggleWishlist('${product.id}')">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                  Save
                </button>
                <button class="btn btn-ghost" onclick="addToComparison('${product.id}')">Compare</button>
              </div>

              <div class="product-details-list">
                <div class="detail-item"><span class="label">Category</span><span class="value">${Utils.categories().find(c=>c.id===product.category)?.name||product.category}</span></div>
                <div class="detail-item"><span class="label">Available</span><span class="value">${product.quantity} ${product.unit.replace('per ','')}</span></div>
                <div class="detail-item"><span class="label">Harvest Date</span><span class="value">${Utils.formatDate(product.harvest_date)}</span></div>
                <div class="detail-item"><span class="label">Location</span><span class="value">${product.city}, ${product.province}</span></div>
                <div class="detail-item"><span class="label">Delivery</span><span class="value">${product.delivery.join(', ')}</span></div>
                <div class="detail-item"><span class="label">Listed</span><span class="value">${Utils.formatDate(product.harvest_date)}</span></div>
              </div>

              <!-- Farmer Info -->
              <div class="card" style="padding:20px;margin-top:20px">
                <div style="display:flex;align-items:center;gap:16px">
                  <div style="width:56px;height:56px;border-radius:var(--radius-full);background:var(--primary-100);display:flex;align-items:center;justify-content:center;font-size:1.2rem;font-weight:700;color:var(--primary-600)">${Utils.initials(farmer?.name||'F')}</div>
                  <div style="flex:1">
                    <h4 style="font-size:1rem">${farmer?.farm_name || farmer?.name || 'Unknown Farmer'}</h4>
                    <p class="text-sm" style="color:var(--text-tertiary)">${farmer?.city || ''}, ${farmer?.province || ''} ${farmer?.verified ? '&bull; <span class="badge badge-success">Verified</span>' : ''}</p>
                  </div>
                  <button class="btn btn-outline btn-sm" onclick="Chat.startConversation('${farmer?.id}','${farmer?.name}')">Chat</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Description -->
          <div style="margin-top:40px">
            <div class="tabs">
              <button class="tab active" onclick="switchTab(this,'descTab')">Description</button>
              <button class="tab" onclick="switchTab(this,'reviewsTab')">Reviews (${reviews.length})</button>
              <button class="tab" onclick="switchTab(this,'deliveryTab')">Delivery Info</button>
            </div>
            <div id="descTab" class="tab-content">
              <div class="card" style="padding:24px">
                <p style="color:var(--text-secondary);line-height:1.8">${product.description}</p>
              </div>
            </div>
            <div id="reviewsTab" class="tab-content" style="display:none">
              ${reviews.length > 0 ? reviews.map(r => `
                <div class="review-card">
                  <div class="review-header">
                    <div class="review-avatar">${Utils.initials(r.buyer_name)}</div>
                    <div>
                      <div class="review-author">${r.buyer_name} ${r.verified ? '<span class="badge badge-success" style="font-size:0.6rem">Verified Purchase</span>' : ''}</div>
                      <div class="review-date">${Utils.formatDate(r.created_at)}</div>
                    </div>
                    <div style="margin-left:auto">${Utils.starsHTML(r.rating)}</div>
                  </div>
                  <div class="review-body">${r.comment}</div>
                </div>
              `).join('') : '<div class="empty-state"><p>No reviews yet</p></div>'}
              ${Auth.isLoggedIn() ? `
                <div class="card" style="padding:24px;margin-top:16px">
                  <h4 style="margin-bottom:12px">Write a Review</h4>
                  <form onsubmit="event.preventDefault();submitReview('${product.id}','${product.farmer_id}')">
                    <div class="form-group">
                      <label>Rating</label>
                      <div style="display:flex;gap:8px;font-size:1.5rem;color:var(--accent-400);cursor:pointer" id="ratingStars">
                        ${[1,2,3,4,5].map(i => `<span onclick="setRating(${i})" data-rating="${i}">&#9733;</span>`).join('')}
                      </div>
                      <input type="hidden" id="reviewRating" value="5">
                    </div>
                    <div class="form-group">
                      <label>Your Review</label>
                      <textarea id="reviewComment" rows="3" placeholder="Share your experience..." required style="resize:vertical"></textarea>
                    </div>
                    <button type="submit" class="btn btn-primary">Submit Review</button>
                  </form>
                </div>
              ` : ''}
            </div>
            <div id="deliveryTab" class="tab-content" style="display:none">
              <div class="card" style="padding:24px">
                <h4 style="margin-bottom:16px">Available Delivery Options</h4>
                ${product.delivery.map(d => `
                  <div style="display:flex;align-items:center;gap:12px;padding:12px;border-bottom:1px solid var(--border-color)">
                    <div style="width:40px;height:40px;border-radius:var(--radius-full);background:var(--primary-100);display:flex;align-items:center;justify-content:center;color:var(--primary-600);font-size:1.2rem">
                      ${d === 'Self Delivery' ? '&#128666;' : d === 'Courier Service' ? '&#128230;' : d === 'Pickup from Farm' ? '&#127968;' : '&#128652;'}
                    </div>
                    <div><strong>${d}</strong><br><span class="text-sm" style="color:var(--text-tertiary)">${d === 'Self Delivery' ? 'Farmer delivers to your location' : d === 'Courier Service' ? 'Professional courier delivery with tracking' : d === 'Pickup from Farm' ? 'Collect directly from the farm' : 'Local transport arranged by farmer'}</span></div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Comparison -->
          ${comparisons.length > 0 ? `
            <div style="margin-top:40px">
              <h2 class="text-xl mb-16">Product Comparison</h2>
              <div class="comparison-table">
                <table>
                  <thead><tr><th>Feature</th>${comparisons.map(pid => {
                    const cp = LocalDB.findItem('products', pid);
                    return cp ? `<th>${cp.name} <span class="comparison-remove" onclick="removeComparison('${pid}')">(Remove)</span></th>` : '';
                  }).join('')}</tr></thead>
                  <tbody>
                    <tr><td>Price</td>${comparisons.map(pid => { const cp = LocalDB.findItem('products', pid); return cp ? `<td>${Utils.formatPrice(cp.price)}/${cp.unit.replace('per ','')}</td>` : ''; }).join('')}</tr>
                    <tr><td>Available</td>${comparisons.map(pid => { const cp = LocalDB.findItem('products', pid); return cp ? `<td>${cp.quantity} ${cp.unit.replace('per ','')}</td>` : ''; }).join('')}</tr>
                    <tr><td>Rating</td>${comparisons.map(pid => { const cp = LocalDB.findItem('products', pid); return cp ? `<td>${Utils.starsHTML(cp.rating)} ${cp.rating}</td>` : ''; }).join('')}</tr>
                    <tr><td>Category</td>${comparisons.map(pid => { const cp = LocalDB.findItem('products', pid); return cp ? `<td>${cp.category}</td>` : ''; }).join('')}</tr>
                    <tr><td>Organic</td>${comparisons.map(pid => { const cp = LocalDB.findItem('products', pid); return cp ? `<td>${cp.is_organic ? 'Yes' : 'No'}</td>` : ''; }).join('')}</tr>
                    <tr><td>Location</td>${comparisons.map(pid => { const cp = LocalDB.findItem('products', pid); return cp ? `<td>${cp.city}, ${cp.province}</td>` : ''; }).join('')}</tr>
                  </tbody>
                </table>
              </div>
            </div>
          ` : ''}
        </div>
      </section>
    `);
  },

  getFilteredProducts() {
    let products = LocalDB.getAll('products').filter(p => p.status === 'approved');
    const f = this.filters;

    if (f.search) {
      const q = f.search.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }
    if (f.category) products = products.filter(p => p.category === f.category);
    if (f.province) products = products.filter(p => p.province === f.province);
    if (f.city) products = products.filter(p => p.city === f.city);
    if (f.priceMin) products = products.filter(p => p.price >= Number(f.priceMin));
    if (f.priceMax) products = products.filter(p => p.price <= Number(f.priceMax));
    if (f.isOrganic) products = products.filter(p => p.is_organic);
    if (f.isFresh) products = products.filter(p => p.is_fresh);
    if (f.verifiedFarmer) {
      products = products.filter(p => {
        const farmer = LocalDB.findItem('users', p.farmer_id);
        return farmer?.verified;
      });
    }
    if (f.bulkAvailable) products = products.filter(p => p.quantity >= 100);

    // Sort
    switch (f.sort) {
      case 'price-low': products.sort((a, b) => a.price - b.price); break;
      case 'price-high': products.sort((a, b) => b.price - a.price); break;
      case 'rating': products.sort((a, b) => b.rating - a.rating); break;
      case 'popular': products.sort((a, b) => b.review_count - a.review_count); break;
      default: products.sort((a, b) => new Date(b.harvest_date) - new Date(a.harvest_date));
    }

    return products;
  },

  debounceFilter: Utils.debounce(function() { Marketplace.renderPage(); }, 300),

  applyFilters() {
    this.filters.search = document.getElementById('filterSearch')?.value || '';
    this.filters.category = document.getElementById('filterCategory')?.value || '';
    this.filters.province = document.getElementById('filterProvince')?.value || '';
    this.filters.city = document.getElementById('filterCity')?.value || '';
    this.filters.priceMin = document.getElementById('filterPriceMin')?.value || '';
    this.filters.priceMax = document.getElementById('filterPriceMax')?.value || '';
    this.renderPage();
  },

  clearFilters() {
    this.filters = { category: '', province: '', city: '', priceMin: '', priceMax: '', isOrganic: false, isFresh: false, verifiedFarmer: false, bulkAvailable: false, search: '', sort: 'newest' };
    this.renderPage();
  }
};

/* ============================================
   PRODUCT DETAIL HELPERS
   ============================================ */
function updateQty(delta) {
  const input = document.getElementById('productQty');
  if (!input) return;
  let val = parseInt(input.value) + delta;
  val = Math.max(parseInt(input.min) || 1, Math.min(parseInt(input.max) || 9999, val));
  input.value = val;
}

function toggleWishlist(productId, btnEl) {
  const wishlist = LocalDB.get('wishlist', []);
  const idx = wishlist.indexOf(productId);
  if (idx === -1) {
    wishlist.push(productId);
    Toast.show('Added to wishlist', 'success');
  } else {
    wishlist.splice(idx, 1);
    Toast.show('Removed from wishlist', 'info');
  }
  LocalDB.set('wishlist', wishlist);
  if (btnEl) {
    btnEl.classList.toggle('active');
    const svg = btnEl.querySelector('svg');
    if (svg) svg.setAttribute('fill', wishlist.includes(productId) ? 'currentColor' : 'none');
  }
}

function addToComparison(productId) {
  const comparisons = LocalDB.get('comparisons', []);
  if (comparisons.includes(productId)) {
    Toast.show('Already in comparison', 'warning');
    return;
  }
  if (comparisons.length >= 4) {
    Toast.show('Maximum 4 products for comparison', 'warning');
    return;
  }
  comparisons.push(productId);
  LocalDB.set('comparisons', comparisons);
  Toast.show('Added to comparison', 'success');
}

function removeComparison(productId) {
  const comparisons = LocalDB.get('comparisons', []).filter(id => id !== productId);
  LocalDB.set('comparisons', comparisons);
  Marketplace.renderProductDetail(Router.currentRoute.split('/').pop());
}

function placeOrder(productId) {
  if (!Auth.requireAuth(['buyer'])) return;

  const product = LocalDB.findItem('products', productId);
  if (!product) return;

  const qty = parseInt(document.getElementById('productQty')?.value || product.min_order);
  const total = qty * product.price;

  openModal(`
    <div class="modal-header">
      <h2>Confirm Order</h2>
      <button class="modal-close" onclick="closeModal()">&times;</button>
    </div>
    <div class="modal-body">
      <div style="margin-bottom:16px">
        <strong>${product.name}</strong>
        <div class="text-sm" style="color:var(--text-secondary)">${Utils.formatPrice(product.price)} x ${qty} = <strong style="color:var(--primary-600)">${Utils.formatPrice(total)}</strong></div>
      </div>
      <div class="form-group">
        <label>Delivery Address</label>
        <textarea id="orderAddress" rows="2" placeholder="Enter delivery address" required style="resize:vertical">${Auth.currentUser?.province || ''}, ${Auth.currentUser?.city || ''}</textarea>
      </div>
      <div class="form-group">
        <label>Delivery Method</label>
        <select id="orderDelivery">
          ${product.delivery.map(d => `<option>${d}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>Notes (Optional)</label>
        <input type="text" id="orderNotes" placeholder="Any special instructions">
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="confirmOrder('${productId}',${qty},${total})">Confirm Order</button>
    </div>
  `);
}

function confirmOrder(productId, qty, total) {
  const product = LocalDB.findItem('products', productId);
  const address = document.getElementById('orderAddress')?.value || '';

  const order = {
    buyer_id: Auth.currentUser.id,
    farmer_id: product.farmer_id,
    product_id: productId,
    product_name: product.name,
    quantity: qty,
    unit_price: product.price,
    total: total,
    status: 'pending',
    delivery_address: address,
  };

  LocalDB.addItem('orders', order);

  // Update product quantity
  LocalDB.updateItem('products', productId, { quantity: product.quantity - qty });

  // Add notification
  Notifs.add('order', 'Order Placed', `Your order for ${product.name} has been placed.`, Auth.currentUser.id);

  closeModal();
  Toast.show('Order placed successfully!', 'success');
  Router.navigate('/buyer/orders');
}

function switchTab(btn, tabId) {
  btn.closest('.tabs').querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.tab-content').forEach(c => c.style.display = 'none');
  document.getElementById(tabId).style.display = 'block';
}

function setRating(n) {
  document.getElementById('reviewRating').value = n;
  document.querySelectorAll('#ratingStars span').forEach((s, i) => {
    s.style.color = i < n ? 'var(--accent-400)' : 'var(--neutral-300)';
  });
}

function submitReview(productId, farmerId) {
  const rating = parseInt(document.getElementById('reviewRating').value);
  const comment = document.getElementById('reviewComment').value;
  if (!comment.trim()) return;

  LocalDB.addItem('reviews', {
    product_id: productId,
    farmer_id: farmerId,
    buyer_id: Auth.currentUser.id,
    buyer_name: Auth.currentUser.name,
    rating,
    comment: comment.trim(),
    verified: true,
  });

  Toast.show('Review submitted!', 'success');
  Marketplace.renderProductDetail(productId);
}

window.Marketplace = Marketplace;
